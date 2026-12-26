// The one true wagon. Only the host's computer runs World; everyone, the host included,
// draws a View, which follows the updates and fills in the movement between them.
//
// Distances are measured from the middle of the wagon: plus is ahead (front), minus is behind (back).
import { WAGON, NIGHTS, WOLVES, ROCKS, REPAIR, BOW, DROPS, MAKE, STORY, PARTS } from './rules.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const num = (v, d = 0) => Number.isFinite(v) ? v : d;
const list = v => Array.isArray(v) ? v : [];
const r1 = v => Math.round(v * 10) / 10;
export const STORY_PANELS = 4;

let hitCount = Date.now();             // always goes up, even after a page reload
export const nextHit = () => ++hitCount;
export const emptyInput = () => ({ aim: .1, shots: 0, hits: [], taps: [0, 0, 0], make: [0, 0] });
export function cleanInput(i) {
  return {
    aim: clamp(num(i?.aim, .1), BOW.lowest, BOW.highest), shots: num(i?.shots),
    hits: list(i?.hits).slice(-14).filter(h => Array.isArray(h) && Number.isFinite(h[0]) && Number.isFinite(h[1])),
    taps: [0, 1, 2].map(k => num(i?.taps?.[k])), make: [0, 1].map(k => num(i?.make?.[k])),
  };
}
const kindOf = k => k === 'd' ? WOLVES.dire : WOLVES.wolf;

export class World {
  constructor(saved) {
    this.aim = { front: .1, back: .1 }; this.last = {}; this.lastHit = {}; this.events = []; this.nextId = 1; this.time = 0; this.dist = 0;
    this.phase = 'camp'; this.fresh();
    if (saved?.phase) { Object.assign(this, saved); this.nextId += 50; this.events = []; this.last = {}; this.lastHit = {}; }
  }
  fresh() {
    this.night = 1; this.t = 0; this.hp = [1, 1, 1].map(() => WAGON.health); this.wolves = []; this.loot = []; this.stash = [0, 0, 0]; this.sharp = { front: 0, back: 0 }; this.credit = { front: 0, back: 0 };
    this.spawnAt = NIGHTS.rest; this.rockAt = ROCKS.firstAfter; this.tapRoom = REPAIR.tapsPerSecond; this.hurt = [0, 0, 0]; this.kills = 0; this.over = null; this.storyT = 0;
  }
  save() { const { events, last, lastHit, ...rest } = this; return rest; }
  event(e) { this.events.push({ ...e, id: this.nextId++, at: this.time }); }

  /* what the host's buttons do */
  setOff() { if (this.phase === 'camp') { this.fresh(); this.phase = 'story'; } }
  skipStory() { if (this.phase === 'story') this.ride(); }
  again() { if (this.phase === 'over') { this.fresh(); this.ride(); } }
  toCamp() { this.fresh(); this.phase = 'camp'; }
  ride() { this.phase = 'ride'; this.t = 0; this.event({ k: 'night' }); }

  /* what a player did. Counts only go up, so a lost message is caught by the next one. */
  sit(seat, input) { this.last[seat] = cleanInput(input); this.lastHit[seat] = Math.max(0, ...this.last[seat].hits.map(h => h[0])); }
  input(seat, raw) {
    const i = cleanInput(raw), was = this.last[seat] || i, more = (a, b, most) => clamp(a - b, 0, most);
    this.last[seat] = i;
    if (seat === 'front' || seat === 'back') {
      this.aim[seat] = i.aim;
      for (let k = more(i.shots, was.shots, 8); k > 0; k--) {
        const s = this.phase === 'ride' && this.sharp[seat] > 0; if (s) { this.sharp[seat]--; this.credit[seat]++; }
        this.event({ k: 'bolt', who: seat, a: i.aim, s: s ? 1 : 0 });
      }
      for (const [n, id, s] of i.hits) { if (n <= (this.lastHit[seat] || 0)) continue; this.lastHit[seat] = n; this.hit(seat, id, s); }
    } else if (seat === 'inside' && this.phase === 'ride') {
      i.taps.forEach((n, part) => { for (let k = more(n, was.taps[part], 6); k > 0; k--) this.tap(part); });
      i.make.forEach((n, what) => { if (n > was.make[what]) this.make(what); });
    }
  }
  hit(seat, id, sharp) {
    if (this.phase !== 'ride') return;
    const w = this.wolves.find(w => w.id === id && w.hp > 0);
    if (w) {
      const s = sharp && this.credit[seat] > 0; if (s) this.credit[seat]--;
      w.hp -= s ? BOW.sharp : BOW.basic; if (w.st === 'run') w.x += Math.sign(w.x) * 7;
      if (w.hp <= 0) { this.kills++; this.event({ k: 'down', x: r1(w.x), d: w.k }); for (let n = w.k === 'd' ? 2 : 1; n > 0; n--) if (Math.random() < kindOf(w.k).drops) this.drop(w.x + (n - 1) * 26 * Math.sign(w.x)); }
      return;
    }
    const l = this.loot.find(l => l.id === id);
    if (l) { this.loot = this.loot.filter(o => o !== l); this.stash[l.k]++; this.event({ k: 'grab', x: r1(l.x), y: l.y, l: l.k }); }
  }
  drop(x) { const q = Math.random(), k = q < DROPS.silver ? 0 : q < DROPS.silver + DROPS.herbs ? 1 : 2; this.loot.push({ id: this.nextId++, k, x: Math.sign(x) * Math.max(165, Math.abs(x)), y: 34, t: DROPS.stays }); }
  tap(part) {
    if (this.tapRoom < 1 || this.hp[part] >= WAGON.health) return;
    this.tapRoom--; this.hp[part] = Math.min(WAGON.health, this.hp[part] + REPAIR.heals * (this.hp[part] < REPAIR.rescueBelow ? REPAIR.rescueTimes : 1)); this.event({ k: 'fix', part });
  }
  make(what) {
    const m = what ? MAKE.potion : MAKE.bolts; if (this.stash[m.needs] < m.costs) return; this.stash[m.needs] -= m.costs;
    if (what) this.hp = this.hp.map(h => Math.min(WAGON.health, h + m.mends)); else for (const s of ['front', 'back']) this.sharp[s] += m.gives;
    this.event({ k: 'made', what });
  }
  damage(part, n, why) {
    if (this.over) return;
    this.hurt[part] += Math.min(n, this.hp[part]); this.hp[part] = Math.max(0, this.hp[part] - n);
    if (this.hp[part] <= 0) { this.over = { won: false, part, why, night: this.night, kills: this.kills, hurt: this.hurt.map(Math.round) }; this.phase = 'over'; this.wolves.forEach(w => { w.st = 'run'; }); }
  }
  step(dt) {
    this.time += dt; this.events = this.events.filter(e => this.time - e.at < 1.5);
    if (this.phase === 'ride' || this.phase === 'story') this.dist += WAGON.speed * dt;
    if (this.phase === 'story') { this.storyT += dt; if (this.storyT > STORY.secondsEach * STORY_PANELS) this.ride(); }
    if (this.phase !== 'ride') return;
    this.t += dt; this.tapRoom = Math.min(REPAIR.tapsPerSecond, this.tapRoom + REPAIR.tapsPerSecond * dt);
    this.hp = this.hp.map(h => Math.min(WAGON.health, h + WAGON.autoRepair * dt));
    for (const l of this.loot) { l.t -= dt; l.x += Math.sign(l.x) * 12 * dt; } this.loot = this.loot.filter(l => l.t > 0);
    if (this.t > this.rockAt) { this.rockAt = this.t + ROCKS.minGap + Math.random() * (ROCKS.maxGap - ROCKS.minGap); const part = Math.random() < ROCKS.middleChance ? 1 : Math.random() < .5 ? 0 : 2; this.event({ k: 'bump', part }); this.damage(part, ROCKS.damage, 'rocks'); }
    if (this.t > this.spawnAt && this.t < NIGHTS.seconds - 8) this.spawn();
    this.wolves = this.wolves.filter(w => w.hp > 0);
    for (const w of this.wolves) {
      const K = kindOf(w.k), side = Math.sign(w.x), stop = WOLVES.bitesAt + (w.id % 4) * 13;
      if (w.st === 'run') { w.x -= side * w.v * dt; if (Math.abs(w.x) <= stop) { w.st = 'bite'; w.b = K.biteEvery * .6; } }
      else if ((w.b -= dt) <= 0) {
        w.b = K.biteEvery; const part = side > 0 ? 2 : 0; this.event({ k: 'bite', w: w.id, part });
        this.damage(part, K.bite, w.k === 'd' ? 'dire' : 'wolves'); if (K.shakesMiddle) this.damage(1, K.shakesMiddle, 'dire');
        if (this.phase !== 'ride') return;
      }
    }
    if (this.t >= NIGHTS.seconds) {
      if (this.night >= NIGHTS.count) { this.phase = 'over'; this.over = { won: true, night: this.night, kills: this.kills, hurt: this.hurt.map(Math.round) }; return; }
      this.night++; this.t = 0; this.spawnAt = NIGHTS.rest; this.rockAt = ROCKS.firstAfter; this.wolves = []; this.event({ k: 'night' });
    }
  }
  spawn() {
    const n = this.night - 1, push = this.t > NIGHTS.seconds * .66 ? WOLVES.lastPush : 1;
    this.spawnAt = this.t + WOLVES.every * WOLVES.fasterEachNight ** n * push * (.7 + Math.random() * .6);
    const one = off => {
      const k = Math.random() < WOLVES.direChance * n ? 'd' : 'w', side = Math.random() < .5 ? -1 : 1;
      this.wolves.push({ id: this.nextId++, k, x: side * (WOLVES.startsAt + off), hp: kindOf(k).health, v: kindOf(k).speed * (.85 + Math.random() * .3) + n * 3, st: 'run', b: 0 });
    };
    one(0); if (Math.random() < WOLVES.pairChance * (n - 1)) one(40);
  }
  state(seats) {
    return {
      ph: this.phase, d: r1(this.dist), hp: this.hp.map(r1), aim: [this.aim.front, this.aim.back], n: this.night, nt: r1(this.t), st: r1(this.storyT),
      w: this.wolves.map(w => [w.id, w.k, r1(w.x), w.hp, w.st === 'bite' ? 1 : 0, Math.round(w.v)]), l: this.loot.map(l => [l.id, l.k, r1(l.x), l.y, r1(l.t)]),
      s: this.stash, sh: [this.sharp.front, this.sharp.back], over: this.over, ev: this.events.map(({ at, ...e }) => e), seats,
    };
  }
}

export class View {
  constructor(seat) {
    this.seat = seat; this.phase = 'camp'; this.dist = 0; this.target = null; this.hp = [100, 100, 100]; this.aim = { front: .1, back: .1 }; this.want = { front: .1, back: .1 }; this.seats = {};
    this.bolts = []; this.puffs = []; this.wolves = new Map(); this.loot = []; this.gone = new Map(); this.flying = []; this.fallen = []; this.stash = [0, 0, 0]; this.sharp = 0; this.sharps = [0, 0]; this.sharpUsed = [];
    this.jolt = 0; this.lastEvent = 0; this.news = []; this.heard = []; this.struck = []; this.night = 1; this.nightT = 0; this.storyT = 0; this.banner = 0; this.over = null; this.clock = 0;
  }
  get moving() { return this.phase === 'ride' || this.phase === 'story'; }
  apply(s) {
    if (!s || !Array.isArray(s.hp)) return;
    const d = num(s.d), first = this.target === null;
    if (first) { this.dist = d; this.lastEvent = Math.max(0, ...list(s.ev).map(e => num(e.id))); }
    this.target = d; this.hp = [0, 1, 2].map(k => clamp(num(s.hp[k], 100), 0, 100));
    this.want = { front: num(s.aim?.[0], .1), back: num(s.aim?.[1], .1) }; this.seats = s.seats || {};
    if (this.phase !== s.ph) { this.phase = ['camp', 'story', 'ride', 'over'].includes(s.ph) ? s.ph : 'camp'; if (this.phase === 'ride') { this.wolves.clear(); this.fallen = []; } }
    this.night = num(s.n, 1); this.nightT = num(s.nt); if (first || Math.abs(this.storyT - num(s.st)) > .5) this.storyT = num(s.st);
    this.stash = [0, 1, 2].map(k => num(s.s?.[k])); this.over = s.over && typeof s.over === 'object' ? s.over : null;
    this.sharpUsed = this.sharpUsed.filter(t => this.clock - t < .5); this.sharp = Math.max(0, num(s.sh?.[this.seat === 'back' ? 1 : 0]) - (this.sharpUsed.length && this.seat !== 'front' ? this.sharpUsed.length : 0));
    this.sharps = [num(s.sh?.[0]), num(s.sh?.[1])]; if (this.seat !== 'inside') this.sharps[this.seat === 'back' ? 1 : 0] = this.sharp;
    const here = new Set();
    for (const a of list(s.w).slice(0, 80)) {
      if (!Array.isArray(a)) continue; const [id, k, x, hp, biting, v] = a; here.add(id); let w = this.wolves.get(id);
      if (!w) { w = { id, k: k === 'd' ? 'd' : 'w', x: num(x), hp: num(hp), full: kindOf(k).health, lunge: 0, hold: 0, step: id * 1.7 }; this.wolves.set(id, w); }
      w.want = num(x); w.v = num(v, 70); w.biting = !!biting; w.hp = this.clock < w.hold ? Math.min(w.hp, num(hp)) : num(hp);
    }
    for (const id of this.wolves.keys()) if (!here.has(id)) this.wolves.delete(id);
    this.loot = list(s.l).slice(0, 60).filter(Array.isArray).map(([id, k, x, y, t]) => ({ id, k: clamp(num(k) | 0, 0, 2), x: num(x), y: num(y), t: num(t) })).filter(l => !(this.gone.get(l.id) > this.clock));
    for (const e of list(s.ev)) if (num(e.id) > this.lastEvent) { this.lastEvent = e.id; this.show(e); }
  }
  show(e) {
    const part = [0, 1, 2].includes(e.part) ? e.part : null;
    if (e.k === 'bolt') { if (e.who !== this.seat) { this.bolt(e.who === 'front' ? 'front' : 'back', num(e.a), !!e.s, false); this.heard.push([e.who === 'front' ? 100 : -100, !!e.s]); } return; }
    if (e.k === 'bump' && part !== null) { this.jolt = 1; this.puff(part, 'dust', 9); }
    if (e.k === 'fix' && part !== null) this.puff(part, 'spark', 5);
    if (e.k === 'bite' && part !== null) { const w = this.wolves.get(e.w); if (w) w.lunge = 1; this.jolt = Math.max(this.jolt, w?.k === 'd' ? .7 : .22); this.puff(part, 'wood', 4); }
    if (e.k === 'down') this.fallen.push({ x: num(e.x), k: e.d === 'd' ? 'd' : 'w', t: 1.1 });
    if (e.k === 'grab') this.flying.push({ k: clamp(num(e.l) | 0, 0, 2), x: num(e.x), y: num(e.y), t: 0 });
    if (e.k === 'night') this.banner = 4;
    if (e.k === 'made' && e.what) [0, 1, 2].forEach(p => this.puff(p, 'heal', 8));
    this.news.push(e);
  }
  puff(part, k, n) { for (let i = 0; i < n; i++) this.puffs.push({ k, x: -73.4 + part * 73.4 + (Math.random() - .5) * 60, y: k === 'dust' ? 0 : 30 + Math.random() * 50, vx: (Math.random() - .5) * 90, vy: 20 + Math.random() * 60, t: .7 }); }
  bolt(who, a, sharp, mine) { const s = who === 'front' ? 1 : -1; this.bolts.push({ who, sharp, mine, x: s * (88 + Math.cos(a) * 30), y: 140 + Math.sin(a) * 30, vx: s * Math.cos(a) * BOW.boltSpeed, vy: Math.sin(a) * BOW.boltSpeed, t: 2.2 }); }
  fire(a) { const s = this.phase === 'ride' && this.sharp > 0; if (s) { this.sharp--; this.sharpUsed.push(this.clock); this.sharps[this.seat === 'back' ? 1 : 0] = this.sharp; } this.bolt(this.seat, a, s, true); }
  // A crossbow's own hits are decided on its own screen, so a slow connection never costs a shot.
  strike(b, input) {
    const report = id => { input.hits.push([nextHit(), id, b.sharp ? 1 : 0]); if (input.hits.length > 14) input.hits.shift(); };
    for (const w of this.wolves.values()) {
      if (w.hp <= 0) continue; const big = w.k === 'd' ? 1.55 : 1;
      if (((b.x - w.x) / (36 * big)) ** 2 + ((b.y - 24 * big) / (24 * big)) ** 2 < 1) {
        report(w.id); w.hp -= b.sharp ? BOW.sharp : BOW.basic; w.hold = this.clock + 1.2; w.flash = .12; this.struck.push(b.x);
        for (let i = 0; i < 5; i++) this.puffs.push({ k: 'spark', x: b.x, y: b.y, vx: (Math.random() - .5) * 120, vy: Math.random() * 80, t: .35 }); return true;
      }
    }
    for (const l of this.loot) if (Math.hypot(b.x - l.x, b.y - l.y) < 24) { report(l.id); this.gone.set(l.id, this.clock + 2); this.loot = this.loot.filter(o => o !== l); return false; }
    return false;
  }
  touches(b) { for (const w of this.wolves.values()) { const big = w.k === 'd' ? 1.55 : 1; if (w.hp > 0 && ((b.x - w.x) / (36 * big)) ** 2 + ((b.y - 24 * big) / (24 * big)) ** 2 < 1) { w.flash = .12; this.struck.push(b.x); return true; } } return false; }
  step(dt, input) {
    this.clock += dt; const speed = this.moving ? WAGON.speed : 0; this.dist += speed * dt; if (this.phase === 'story') this.storyT += dt;
    if (this.target !== null) { this.target += speed * dt; const gap = this.target - this.dist; if (Math.abs(gap) > 400) this.dist = this.target; else this.dist += gap * Math.min(1, dt * 4); }
    for (const k of ['front', 'back']) this.aim[k] = k === this.seat ? input.aim : this.aim[k] + (this.want[k] - this.aim[k]) * Math.min(1, dt * 14);
    for (const w of this.wolves.values()) { if (!w.biting && this.phase === 'ride') { w.x -= Math.sign(w.x) * w.v * dt; w.want -= Math.sign(w.want) * w.v * dt; } w.x += (w.want - w.x) * Math.min(1, dt * 8); w.step += dt * (w.k === 'd' ? 8 : 11); w.lunge = Math.max(0, w.lunge - dt * 3); w.flash = Math.max(0, (w.flash || 0) - dt); }
    for (const b of this.bolts) {
      // short steps, so a fast bolt cannot jump over a wolf
      for (let k = 0; k < 3 && b.t > 0; k++) { const q = dt / 3; b.t -= q; b.vy -= BOW.gravity * q; b.x += b.vx * q; b.y += b.vy * q; if (b.y < 2 || (this.phase === 'ride' && (b.mine ? this.strike(b, input) : this.touches(b)))) b.t = 0; }
    }
    this.bolts = this.bolts.filter(b => b.t > 0);
    for (const p of this.puffs) { p.t -= dt; p.vy -= 90 * dt; p.y += p.vy * dt; p.x += p.vx * dt; } this.puffs = this.puffs.filter(p => p.t > 0);
    for (const f of this.flying) f.t += dt * 2; this.flying = this.flying.filter(f => f.t < 1);
    for (const f of this.fallen) { f.t -= dt; f.x -= WAGON.speed * dt * .8; } this.fallen = this.fallen.filter(f => f.t > 0);
    this.jolt = Math.max(0, this.jolt - dt * 2.2); this.banner = Math.max(0, this.banner - dt);
  }
  get road() { return clamp(this.nightT / NIGHTS.seconds, 0, 1); }
  wolvesAt(side) { let n = 0; for (const w of this.wolves.values()) if (w.hp > 0 && Math.sign(w.x) === side) n++; return n; }
}

export function endText(o) {
  if (o.won) return { title: 'The spark is home', text: 'You brought the last forge spark to the castle gate. The curse breaks, and the hearths burn again.' };
  const why = { rocks: 'broke on the rocks', wolves: 'was torn apart by wolves', dire: 'was smashed by a dire wolf' }[o.why] || 'gave way';
  return { title: 'The spark went out', text: `The ${(PARTS[o.part] || 'wagon').toLowerCase()} ${why} on night ${num(o.night, 1)}.` };
}
