// Join codes, and passing updates between the three players.
//
// Players find each other through a public message relay. Then each one tries to open a direct
// link to the host. If the home network will not allow that, the relay carries the game instead,
// so everyone can still play. Relay messages are encrypted with a key made from the join code.
import mqtt from './vendor/mqtt.js';
import { NET, SEATS, VERSION } from './rules.js';

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I, L, O, 0 or 1: easy to mix up
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const test = new URLSearchParams(local ? location.search : '');
const RELAYS = test.get('relay') ? [test.get('relay')] : NET.relays;
const NO_DIRECT = test.has('nodirect');

export const randomId = (n = 10) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => LETTERS[b % LETTERS.length]).join('');
export const newCode = () => randomId(5);
export const cleanCode = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const now = () => performance.now() / 1000;

/* A steady timer that keeps going when the tab is in the background. */
export function ticker(ms, fn) {
  const src = URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`], { type: 'text/javascript' }));
  const w = new Worker(src); w.onmessage = fn;
  return () => { w.terminate(); URL.revokeObjectURL(src); };
}

async function keysFor(code) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('war-wagon-v1'), iterations: 200000 }, base, 384));
  return {
    key: await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']),
    room: 'warwagon/' + [...bits.slice(32)].map(b => b.toString(16).padStart(2, '0')).join(''),
  };
}

class Relay {
  constructor(keys, inbox, onMessage, onStatus) {
    this.keys = keys; this.seen = new Set(); this.count = Date.now(); this.me = randomId(6);
    this.links = RELAYS.map(url => {
      const c = mqtt.connect(url, { clientId: 'ww' + randomId(14), reconnectPeriod: 2500, connectTimeout: 9000, keepalive: 30, clean: true, queueQoSZero: false });
      c.on('connect', () => { c.subscribe(`${keys.room}/${inbox}`, () => onStatus(this.up)); });
      c.on('close', () => onStatus(this.up));
      c.on('error', () => {});
      c.on('message', (_, bytes) => this.open(bytes, onMessage));
      return c;
    });
  }
  get up() { return this.links.some(c => c.connected); }
  async open(bytes, onMessage) {
    if (bytes.length > 30000) return;
    try {
      const raw = new Uint8Array(bytes);
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, this.keys.key, raw.slice(12));
      const m = JSON.parse(new TextDecoder().decode(plain));
      if (this.seen.has(m.u)) return;            // the same message through the other relay
      this.seen.add(m.u);
      if (this.seen.size > 600) this.seen = new Set([...this.seen].slice(-300));
      onMessage(m.d);
    } catch { /* not one of ours */ }
  }
  async send(to, d) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const text = new TextEncoder().encode(JSON.stringify({ u: this.me + this.count++, d }));
    const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.keys.key, text));
    const out = new Uint8Array(12 + body.length); out.set(iv); out.set(body, 12);
    for (const c of this.links) if (c.connected) c.publish(`${this.keys.room}/${to}`, out);
  }
  close() { this.links.forEach(c => c.end(true)); }
}

/* One direct link. "live" only while messages are really arriving on it. */
class Direct {
  constructor(onMessage) { this.onMessage = onMessage; this.heard = -99; this.pc = new RTCPeerConnection({ iceServers: [{ urls: NET.stun }] }); }
  use(dc) {
    this.dc = dc;
    dc.onopen = () => { this.heard = now(); };
    dc.onmessage = e => {
      if (typeof e.data !== 'string' || e.data.length > 30000) return;
      this.heard = now();
      let d; try { d = JSON.parse(e.data); } catch { return; }
      this.onMessage(d);
    };
  }
  get live() { return this.dc?.readyState === 'open' && now() - this.heard < 3; }
  send(d) { try { if (this.dc.bufferedAmount < 200000) this.dc.send(JSON.stringify(d)); } catch {} }
  // wait for the addresses to be collected, so one message each way is enough
  ready() {
    return new Promise(done => {
      if (this.pc.iceGatheringState === 'complete') return done();
      const t = setTimeout(done, 1800);
      this.pc.onicegatheringstatechange = () => { if (this.pc.iceGatheringState === 'complete') { clearTimeout(t); done(); } };
    });
  }
  close() { try { this.pc.close(); } catch {} }
}

/* ---- the host: everyone talks to this computer ---- */
export async function host(code, on, mine = 'front') {
  const players = new Map();           // id -> {id, seat, heard, rtt, direct}
  const keys = await keysFor(code);
  const relay = new Relay(keys, 'host', receive, on.status);

  const say = (p, d) => p.direct?.live ? p.direct.send(d) : relay.send(p.id, d);
  const inSeat = seat => [...players.values()].find(p => p.seat === seat);

  function receive(d) {
    if (!d || typeof d !== 'object' || typeof d.id !== 'string' || d.id.length > 20) return;
    let p = players.get(d.id);
    if (d.k === 'hello') {
      if (!SEATS[d.seat]) return;
      if (d.v !== VERSION) { relay.send(d.id, { k: 'version' }); return; }
      if (d.seat === mine) { relay.send(d.id, { k: 'taken' }); return; }
      const other = inSeat(d.seat);
      if (other && other.id !== d.id) {
        if (now() - other.heard < NET.quietAfter) { relay.send(d.id, { k: 'taken' }); return; }
        other.direct?.close(); players.delete(other.id);
      }
      if (!p) { p = { id: d.id, lastQ: 0 }; players.set(d.id, p); }
      if (p.seat !== d.seat) { p.seat = d.seat; on.join(d.seat, d.input); }
      p.heard = now();
      relay.send(d.id, { k: 'welcome', seat: d.seat });
      return;
    }
    if (!p) { relay.send(d.id, { k: 'who' }); return; }   // the host page was reloaded: ask them to say hello again
    p.heard = now();
    if (d.k === 'offer') answer(p, d);
    else if (d.k === 'bye') { p.direct?.close(); players.delete(p.id); }
    else if (d.k === 'in' && d.q > p.lastQ) {
      p.lastQ = d.q;
      if (Number.isFinite(d.t)) { const r = Date.now() - d.t; if (r >= 0 && r < 20000) p.rtt = p.rtt == null ? r : p.rtt * .8 + r * .2; }
      on.input(p.seat, d.input);
    }
  }
  async function answer(p, d) {
    if (NO_DIRECT) return;
    try {
      p.direct?.close();
      const link = p.direct = new Direct(m => { if (m?.id === p.id) receive(m); });
      link.pc.ondatachannel = e => link.use(e.channel);
      await link.pc.setRemoteDescription({ type: 'offer', sdp: String(d.sdp) });
      await link.pc.setLocalDescription(await link.pc.createAnswer());
      await link.ready();
      relay.send(p.id, { k: 'answer', n: d.n, sdp: link.pc.localDescription.sdp });
    } catch { /* the relay carries on */ }
  }
  return {
    seats() {
      const out = {};
      for (const [id, p] of players) {
        const quiet = now() - p.heard;
        if (quiet > NET.giveUpAfter) { p.direct?.close(); players.delete(id); continue; }
        out[p.seat] = { on: quiet < NET.quietAfter, via: p.direct?.live ? 'direct' : 'relay', ms: p.rtt == null ? null : Math.round(p.rtt) };
      }
      return out;
    },
    send(state) { for (const p of players.values()) say(p, { k: 'state', q: Date.now(), s: state }); },
    get up() { return relay.up; },
    close() { for (const p of players.values()) { say(p, { k: 'closed' }); setTimeout(() => p.direct?.close(), 300); } setTimeout(() => relay.close(), 400); },
  };
}

/* ---- the other two ---- */
export async function join(code, seat, id, input, on) {
  const keys = await keysFor(code);
  let stage = 'finding', since = now(), heard = -99, lastQ = 0, hostTime = null, hostAt = 0, direct = null, tries = 0, nextTry = 0, n = 0, closed = false, lastHello = -99;
  const relay = new Relay(keys, id, receive, on.status);

  function receive(d) {
    if (closed || !d || typeof d !== 'object') return;
    if (d.k === 'welcome') { heard = now(); if (stage !== 'in') { stage = 'in'; nextTry = now(); tries = 0; on.welcome(seat); } }
    else if (d.k === 'taken' && stage === 'finding') { on.fail('taken'); stop(); }
    else if (d.k === 'version') { on.fail('version'); stop(); }
    else if (d.k === 'who') { if (now() - lastHello > 1) hello(); }
    else if (d.k === 'closed') { on.fail('closed'); stop(); }
    else if (d.k === 'answer' && direct && d.n === n) direct.pc.setRemoteDescription({ type: 'answer', sdp: String(d.sdp) }).catch(() => {});
    else if (d.k === 'state' && d.q > lastQ) { lastQ = d.q; heard = now(); hostTime = d.q; hostAt = Date.now(); if (stage === 'in') on.state(d.s); }
  }
  function hello() { lastHello = now(); relay.send('host', { k: 'hello', v: VERSION, id, seat, input: input() }); }
  async function tryDirect() {
    tries++; nextTry = now() + Math.min(60, 8 * tries); n++;
    try {
      direct?.close();
      const link = direct = new Direct(receive), mine = n;
      link.use(link.pc.createDataChannel('game'));
      await link.pc.setLocalDescription(await link.pc.createOffer());
      await link.ready();
      if (mine === n && !closed) relay.send('host', { k: 'offer', id, n: mine, sdp: link.pc.localDescription.sdp });
    } catch { /* the relay carries on */ }
  }
  let beat = 0;
  const end = ticker(1000 / NET.updatesPerSecond, () => {
    if (closed) return;
    const t = now();
    if (stage === 'finding') {
      if (relay.up && t - lastHello > 1.2) hello();
      if (t - since > NET.joinTimeout) { on.fail(relay.up ? 'nobody' : 'offline'); stop(); }
      return;
    }
    const quiet = t - heard > NET.quietAfter;
    on.quiet(quiet);
    if (quiet) { if (t - lastHello > 2) hello(); }
    const live = direct?.live;
    if (live) tries = 0;
    else if (!NO_DIRECT && !quiet && t > nextTry && relay.up) tryDirect();
    // the host's own clock comes back with the time we held it, so the host can measure the delay
    const m = { k: 'in', id, q: Date.now(), t: hostTime == null ? null : hostTime + (Date.now() - hostAt), input: input() };
    if (live) direct.send(m); else if (beat++ % 2 === 0) relay.send('host', m);
  });
  function stop() { if (closed) return; closed = true; end(); direct?.close(); setTimeout(() => relay.close(), 300); }
  return {
    leave() { if (!closed) { relay.send('host', { k: 'bye', id }); stop(); } },
    get via() { return direct?.live ? 'direct' : 'relay'; },
  };
}
export const seatName = s => SEATS[s]?.name || '';
