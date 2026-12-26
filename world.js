// The one true wagon. Only the host's computer runs World; everyone, the host included,
// draws a View, which follows the updates and fills in the movement between them.
import { WAGON, BUMPS, REPAIR, BOW } from './rules.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const num = (v, d = 0) => Number.isFinite(v) ? v : d;
export const emptyInput = () => ({ aim: 0.35, shots: 0, fixes: [0, 0, 0] });
export function cleanInput(i) {
  return { aim: clamp(num(i?.aim, .35), BOW.lowest, BOW.highest), shots: num(i?.shots), fixes: [0, 1, 2].map(k => num(i?.fixes?.[k])) };
}

export class World {
  constructor(saved) {
    this.dist = num(saved?.dist); this.hp = [0, 1, 2].map(k => clamp(num(saved?.hp?.[k], WAGON.startHealth), WAGON.lowestHealth, WAGON.startHealth));
    this.aim = { front: .35, back: .35 }; this.last = {}; this.events = []; this.nextEvent = num(saved?.nextEvent, 1); this.time = 0; this.bumpAt = BUMPS.firstAfter;
  }
  save() { return { dist: this.dist, hp: this.hp, nextEvent: this.nextEvent + 50 }; }
  event(e) { this.events.push({ ...e, id: this.nextEvent++, at: this.time }); }
  // A player's counts at the moment they sit down, so nothing old is replayed.
  sit(seat, input) { this.last[seat] = cleanInput(input); }
  input(seat, raw) {
    const i = cleanInput(raw), was = this.last[seat] || i;
    if (seat === 'front' || seat === 'back') {
      this.aim[seat] = i.aim;
      for (let k = clamp(i.shots - was.shots, 0, 3); k >= 1; k--) this.event({ k: 'bolt', who: seat, a: i.aim });
    } else if (seat === 'inside') {
      i.fixes.forEach((n, part) => { for (let k = clamp(n - was.fixes[part], 0, 3); k >= 1; k--) this.repair(part); });
    }
    this.last[seat] = i;
  }
  repair(part) { this.hp[part] = Math.min(WAGON.startHealth, this.hp[part] + REPAIR.heals); this.event({ k: 'fix', part }); }
  step(dt) {
    this.time += dt; this.dist += WAGON.speed * dt;
    if (this.time > this.bumpAt) {
      this.bumpAt = this.time + BUMPS.minGap + Math.random() * (BUMPS.maxGap - BUMPS.minGap);
      const part = Math.random() * 3 | 0;
      this.hp[part] = Math.max(WAGON.lowestHealth, this.hp[part] - BUMPS.damage);
      this.event({ k: 'bump', part });
    }
    this.events = this.events.filter(e => this.time - e.at < 1.5);
  }
  state(seats) {
    return { d: Math.round(this.dist * 10) / 10, hp: this.hp, aim: [this.aim.front, this.aim.back], ev: this.events.map(({ at, ...e }) => e), seats };
  }
}

export class View {
  constructor(seat) { this.seat = seat; this.dist = 0; this.target = null; this.hp = [100, 100, 100]; this.aim = { front: .35, back: .35 }; this.want = { front: .35, back: .35 }; this.seats = {}; this.bolts = []; this.puffs = []; this.jolt = 0; this.lastEvent = 0; this.news = []; }
  apply(s) {
    if (!s || !Array.isArray(s.hp)) return;
    const d = num(s.d);
    if (this.target === null) { this.dist = d; this.lastEvent = Math.max(0, ...(s.ev || []).map(e => num(e.id))); }
    this.target = d; this.hp = [0, 1, 2].map(k => clamp(num(s.hp[k], 100), 0, 100));
    this.want = { front: num(s.aim?.[0], .35), back: num(s.aim?.[1], .35) }; this.seats = s.seats || {};
    for (const e of (s.ev || [])) {
      if (!(num(e.id) > this.lastEvent)) continue;
      this.lastEvent = e.id; this.show(e);
    }
  }
  show(e) {
    if (e.k === 'bolt') { if (e.who !== this.seat) this.bolt(e.who, num(e.a, .35)); }
    else if (e.k === 'bump' && e.part in [0, 0, 0]) { this.jolt = 1; for (let i = 0; i < 9; i++) this.puffs.push({ part: e.part, x: Math.random() - .5, y: 0, vx: (Math.random() - .5) * 60, vy: 20 + Math.random() * 50, t: .8, k: 'dust' }); this.news.push(e); }
    else if (e.k === 'fix' && e.part in [0, 0, 0]) { for (let i = 0; i < 8; i++) this.puffs.push({ part: e.part, x: Math.random() - .5, y: 60, vx: (Math.random() - .5) * 90, vy: 20 + Math.random() * 60, t: .6, k: 'spark' }); this.news.push(e); }
  }
  bolt(who, a) { const s = who === 'front' ? 1 : -1; this.bolts.push({ who, x: s * (88 + Math.cos(a) * 30), y: 140 + Math.sin(a) * 30, vx: s * Math.cos(a) * BOW.boltSpeed, vy: Math.sin(a) * BOW.boltSpeed, t: 2.2 }); }
  step(dt, mine) {
    this.dist += WAGON.speed * dt;
    if (this.target !== null) {
      this.target += WAGON.speed * dt; const gap = this.target - this.dist;
      if (Math.abs(gap) > 400) this.dist = this.target; else this.dist += gap * Math.min(1, dt * 4);
    }
    for (const k of ['front', 'back']) this.aim[k] = k === this.seat ? mine.aim : this.aim[k] + (this.want[k] - this.aim[k]) * Math.min(1, dt * 14);
    for (const b of this.bolts) { b.t -= dt; b.vy -= BOW.gravity * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < 2) b.t = 0; }
    this.bolts = this.bolts.filter(b => b.t > 0);
    for (const p of this.puffs) { p.t -= dt; p.vy -= 90 * dt; p.y += p.vy * dt; p.x += p.vx * dt / 70; }
    this.puffs = this.puffs.filter(p => p.t > 0); this.jolt = Math.max(0, this.jolt - dt * 2.2);
  }
  get road() { return (this.dist % WAGON.roadLength) / WAGON.roadLength; }
}
