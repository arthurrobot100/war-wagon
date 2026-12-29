// What each player's screen knows: it follows the host's updates and fills in the movement between them.
// A crossbow's own hits are decided on its own screen, so a slow connection never costs a shot.
import { SHOP } from './shop.js';
import { WAGON, NIGHTS, UNLOCK, ENEMIES, BOW, STAMINA, ARCHERS, RUNES, SPELLS, CRATE, BREW, SCENT, strength, HOOK, PRACTICE, STORY, SHOOTER } from './rules.js';
import { boltDamage, nextCount, clamp, num, list } from './world.js';
import { ARTIFACTS } from './artifacts.js';

const three = [0, 1, 2], GEAR = { hx: 36, hy: 24, cy: 24 };
/* how big a target each enemy is */
const target = k => k === 's' ? { hx: 21, hy: 33, cy: 32 } : k === 'f' ? { hx: 24, hy: 24, cy: 0 } : k === 'r' ? { hx: 26, hy: 18, cy: 0 } : k === 'v' ? { hx: 40, hy: 46, cy: 0 } : ENEMIES[k].fly ? { hx: 23, hy: 20, cy: 0 } : { hx: GEAR.hx * ENEMIES[k].big, hy: GEAR.hy * ENEMIES[k].big, cy: GEAR.cy * ENEMIES[k].big };

const HUES = ['#fff3c9', '#ffffff', '#6cc4ff', '#ff9a4a'];      // the damage numbers, for each kind of bolt

export class View {
  constructor(seat) {
    this.seat = seat; this.phase = 'camp'; this.dist = 0; this.target = null; this.hp = [100, 100, 100]; this.most = 100; this.aim = { front: .1, back: .1 }; this.want = { front: .1, back: .1 }; this.seats = {};
    this.bolts = []; this.puffs = []; this.foes = new Map(); this.loot = []; this.gone = new Map(); this.flying = []; this.fallen = []; this.stash = [0, 0, 0]; this.ammo = [[0, 0, 0, 0], [0, 0, 0, 0]]; this.used = []; this.use = 1; this.shot = 0;
    this.jolt = 0; this.lastEvent = 0; this.news = []; this.heard = []; this.struck = []; this.night = 1; this.nightT = 0; this.storyT = 0; this.banner = 0; this.over = null; this.clock = 0; this.zaps = []; this.flash = 0; this.level = 0; this.nums = []; this.blasts = []; this.booms = []; this.popped = 0;
    this.practice = this.paused = false; this.dwarves = []; this.able = [0, 0, 0]; this.braced = [0, 0, 0]; this.plates = [0, 0, 0]; this.kept = {}; this.tonight = {}; this.fizzles = 0; this.energy = 1; this.energies = [1, 1]; this.tiredAt = -9; this.hurtT = [0, 0]; this.crank = { front: 0, back: 0 }; this.crew = [100, 100]; this.down = [0, 0]; this.boosts = [0, 0, 0, 0]; this.fork = null; this.way = 0; this.wayT = 0; this.wayLook = 0; this.wayMix = 0; this.shout = null; this.frostMix = 0; this.runes = [0, 0, 0]; this.charges = [0, 0, 0]; this.fires = [0, 0, 0]; this.pack = 0; this.scent = null; this.arts = [[], [], []]; this.rest = null; this.hook = null; this.hooked = 0; this.rocks = []; this.sky = []; this.charge = 0; this.recipe = []; this.gotRunes = 0; this.runesHooked = 0; this.crate = null; this.pumps = [-1, -1]; this.cratePulls = 0; this.flung = []; this.rocksHooked = 0;
  }
  get moving() { return !this.paused && (this.phase === 'ride' || this.phase === 'story'); }
  get mine() { return this.seat === 'front' ? 0 : this.seat === 'back' ? 1 : 2; }
  get road() { return clamp(this.nightT / this.length, 0, 1); }
  get length() { return this.practice ? PRACTICE.length : NIGHTS.seconds; }
  get left() { return Math.max(0, Math.ceil(this.length - this.nightT)); }
  get loaded() { return this.use && this.ammo[this.mine]?.[this.use] > 0 ? this.use : 0; }
  get boss() { for (const e of this.foes.values()) if (e.k === 'v') return e; return null; }
  limit(k) { return Math.round(SCENT.limit[k] * (this.kept.shelves ? SHOP.shelves.limit : 1)); }
  get haste() { return this.boosts[0]; } get frost() { return this.boosts[1]; } get ward() { return this.boosts[2]; } get swift() { return this.boosts[3]; }
  /* the next rune to call, and whether the shooters must be told by the game because nobody inside can say it */
  get callRune() { return this.open('spells') && this.charge < SPELLS.holds ? this.recipe[this.gotRunes] ?? -1 : -1; }
  get told() { const i = this.seats?.inside; return this.callRune >= 0 && !(i?.on && !i.bot); }
  canMake(k) { return k === 1 || this.open(k === 2 ? 'ammo' : 'fireBolts'); }
  open(what) { return this.practice || this.night >= UNLOCK[what]; }
  has(id, who = this.mine) { let n = 0; for (const a of this.arts[who] || []) if (a === id) n++; return n; }
  /* the kinds of bolt a shooter needs for a bubble on his side, but has run out of */
  needs(b) { const s = b ? -1 : 1, out = []; if (this.phase === 'ride') for (const e of this.foes.values()) if (e.sh && e.hp > 0 && Math.sign(e.x) === s && !(this.ammo[b][e.sh] > 0) && !out.includes(e.sh)) out.push(e.sh); return out; }
  count(side) { let n = 0; for (const e of this.foes.values()) if (e.hp > 0 && (side === 0 ? e.k === 'b' : !ENEMIES[e.k].fly && Math.sign(e.x) === side)) n++; return n; }

  apply(s) {
    if (!s || !Array.isArray(s.hp)) return; const d = num(s.d), first = this.target === null;
    if (first) { this.dist = d; this.lastEvent = Math.max(0, ...list(s.ev).map(e => num(e.id))); }
    this.target = d; this.most = num(s.mx, 100); this.hp = three.map(k => clamp(num(s.hp[k], 100), 0, this.most)); this.want = { front: num(s.aim?.[0], .1), back: num(s.aim?.[1], .1) }; this.seats = s.seats || {};
    if (this.phase !== s.ph) { this.phase = ['camp', 'story', 'ride', 'rest', 'over'].includes(s.ph) ? s.ph : 'camp'; this.foes.clear(); this.fallen = []; this.bolts = []; this.hook = null; }
    this.night = num(s.n, 1); this.level = clamp(num(s.lv) | 0, 0, 3); this.nightT = num(s.nt); if (first || Math.abs(this.storyT - num(s.st)) > .5) this.storyT = num(s.st);
    this.stash = three.map(k => num(s.s?.[k])); this.over = s.over && typeof s.over === 'object' ? s.over : null; this.practice = !!s.p; this.paused = !!s.pz; this.fires = three.map(k => num(s.fi?.[k])); this.pack = num(s.pk); this.scent = Array.isArray(s.sc) ? { of: clamp(num(s.sc[0]) | 0, 0, 2), left: Math.max(0, Math.ceil(num(s.sc[1]))), side: num(s.sc[2]) < 0 ? -1 : 1, size: num(s.sc[3]) } : null;
    this.plates = three.map(k => num(s.pl?.[k])); this.kept = s.kp && typeof s.kp === 'object' ? s.kp : {}; this.tonight = s.tn && typeof s.tn === 'object' ? s.tn : {}; this.fizzles = num(s.fz); this.able = three.map(k => clamp(num(s.ab?.[k]), 0, 1)); this.braced = three.map(k => num(s.br?.[k])); this.energies = [0, 1].map(k => k === this.mine ? this.energy : clamp(num(s.en?.[k], 1), 0, 1)); this.crew = [0, 1].map(k => num(s.cr?.[k], 100)); this.down = [0, 1].map(k => num(s.dn?.[k])); this.boosts = [0, 1, 2, 3].map(k => num(s.bo?.[k]));
    this.arts = three.map(k => list(s.ar?.[k]).filter(a => ARTIFACTS[a]).slice(0, 40));
    this.dwarves = list(s.dw).filter(Array.isArray).slice(0, 12).map(([id, trade, at, slot, busy, a, b, c, x, y, z]) => ({ id, trade: num(trade), at: num(at), slot: num(slot), busy: num(busy), stars: [a, b, c].map(v => clamp(num(v, 1) | 0, 1, 3)), xp: [x, y, z].map(v => clamp(num(v), 0, 1)) }));
    this.fork = Array.isArray(s.fk) ? { id: num(s.fk[0]), lit: !!s.fk[1], solved: !!s.fk[2], left: num(s.fk[3]) } : null; this.way = num(s.rd?.[0]); this.wayT = num(s.rd?.[1]); this.charge = num(s.ch); this.recipe = list(s.rc).slice(0, RUNES.length).map(k => clamp(num(k) | 0, 0, 3)); this.gotRunes = clamp(num(s.rc?.[RUNES.length]) | 0, 0, RUNES.length - 1);
    this.sky = list(s.rn).slice(0, 12).filter(Array.isArray).map(([id, k, x, y]) => { const was = this.sky.find(u => u.id === id); return { id, k: clamp(num(k) | 0, 0, 3), x: was ? was.x + (num(x) - was.x) * .4 : num(x), y: num(y) }; }).filter(u => !(this.gone.get(u.id) > this.clock));
    this.rest = s.rs && typeof s.rs === 'object' ? { t: num(s.rs.t), ready: three.map(k => !!s.rs.rd?.[k]), of: three.map(k => list(s.rs.of?.[k]).filter(a => ARTIFACTS[a])), got: three.map(k => num(s.rs.got?.[k], -1)), job: three.map(k => num(s.rs.job?.[k], -1)), part: num(s.rs.sh?.[0], -1), dwarf: num(s.rs.sh?.[1]), spare: num(s.rs.sh?.[2]), items: list(s.rs.sh?.[3]).filter(k => SHOP[k]) } : null;
    // bolts already loosed here, but not yet counted by the host
    this.used = this.used.filter(u => this.clock - u[1] < .5); this.ammo = [0, 1].map(b => [0, 1, 2, 3].map(k => num(s.am?.[b]?.[k]))); if (this.remote && this.mine < 2) for (const [k] of this.used) this.ammo[this.mine][k] = Math.max(0, this.ammo[this.mine][k] - 1);
    const here = new Set();
    for (const a of list(s.e).slice(0, 120)) {
      if (!Array.isArray(a) || !ENEMIES[a[1]]) continue; const [id, k, x, y, hp, flags, v, sh] = a; here.add(id); let e = this.foes.get(id);
      if (!e) { e = { id, k, x: num(x), y: num(y), hp: num(hp), full: k === 'v' ? ENEMIES.v.health : num(hp, 1), lunge: 0, hold: 0, step: id * 1.7, flash: 0 }; this.foes.set(id, e); }
      e.sh = this.clock < (e.popHold || 0) ? 0 : clamp(num(sh) | 0, 0, 3); e.want = num(x); e.wantY = num(y); e.v = num(v); e.biting = !!(flags & 1); e.cold = !!(flags & 2) || this.boosts[1] > 0; e.carrying = !!(flags & 4); e.lit = !!(flags & 8); e.drawing = flags & 16 ? (e.drawing || this.clock) : 0; e.hp = this.clock < e.hold ? Math.min(e.hp, num(hp)) : num(hp);
    }
    for (const id of this.foes.keys()) if (!here.has(id)) this.foes.delete(id);
    this.loot = list(s.l).slice(0, 60).filter(Array.isArray).map(([id, k, x, y, t]) => ({ id, k: clamp(num(k) | 0, 0, 2), x: num(x), y: num(y), t: num(t) })).filter(l => !(this.gone.get(l.id) > this.clock));
    { const c = list(s.sup), was = this.crate; this.crate = c.length === 4 && s.ph === 'ride' ? { id: c[0], x: was?.id === c[0] ? was.x + (num(c[1]) - was.x) * .5 : num(c[1]), left: [num(c[2]), num(c[3])], shake: was?.shake || 0 } : null; } this.pumps = [0, 1].map(k => num(s.pu?.[k], -1));
    this.rocks = list(s.rk).slice(0, 12).filter(Array.isArray).map(([id, x, v]) => { const was = this.rocks.find(r => r.id === id); return { id, x: was ? was.x + (num(x) - was.x) * .5 : num(x), v: num(v) }; }).filter(r => !(this.gone.get(r.id) > this.clock));
    for (const e of list(s.ev)) if (num(e.id) > this.lastEvent) { this.lastEvent = e.id; this.show(e); }
  }
  show(e) {
    const part = three.includes(e.part) ? e.part : null, x = num(e.x), y = num(e.y);
    if (e.k === 'bolt') { if (e.who !== this.seat) { this.bolt(e.who === 'front' ? 'front' : 'back', num(e.a), clamp(num(e.s) | 0, 0, 3), false, strength(num(e.p, 1))); this.heard.push([e.who === 'front' ? 100 : -100, num(e.s), strength(num(e.p, 1))]); } return; }
    if (e.k === 'cover') { if (e.who !== this.seat) this.cover(e.who === 'front' ? 'back' : 'front', clamp(num(e.s) | 0, 0, 3), false, strength(num(e.p, 1))); return; }
    if (e.k === 'rune') { if (e.who) { this.burst(x, y, 'spark', e.ok ? 12 : 5); this.number(x, y + 20, e.ok ? `${num(e.got)} of ${RUNES.length}` : 'Wrong rune!', e.ok ? '#ffd77a' : '#ff8a6a'); } if (!e.ok) this.shout = { text: 'Wrong rune! Start over', c: '#ff8a6a', t: 2.4 }; }
    if (e.k === 'charged') this.shout = { text: 'A spell is charged!', c: '#cfb8ff', t: 2.6 };
    if (e.k === 'pull') { if (this.crate) this.crate.shake = 1; this.burst(x, 26, 'wood', 6); this.number(x, 62, e.left ? `${num(e.left)} to go` : 'Half done!', e.who === 'front' ? '#ffb45e' : '#8fc8ff'); }
    if (e.k === 'opened') { this.burst(x, 24, 'wood', 22); this.burst(x, 24, 'spark', 14); list(e.got).slice(0, 3).forEach((n, k) => { for (let i = 0; i < Math.min(6, num(n)); i++) this.flying.push({ k, x: x + (Math.random() - .5) * 50, y: 24 + Math.random() * 24, t: -i * .07 }); }); this.shout = { text: 'Supplies!', c: '#ffd77a', t: 2.2 }; }
    if (e.k === 'fizzle' && part !== null) this.puff(part, 'steam', 12); if (e.k === 'bought') this.bought = e.of === 'plate' ? `The ${['back', 'middle', 'front'][part ?? 1]} has armor plating!` : SHOP[e.of]?.done || '';
    if (e.k === 'bump' && part !== null) { this.jolt = 1; this.puff(part, 'dust', 9); } if (e.k === 'fix' && part !== null) this.puff(part, 'spark', 4); if ((e.k === 'douse' || e.k === 'out') && part !== null) this.puff(part, 'steam', e.k === 'out' ? 12 : 4);
    if (e.k === 'bite' && part !== null) { const w = this.foes.get(e.w); if (w) w.lunge = 1; e.kind = w?.k; this.jolt = Math.max(this.jolt, w?.k === 'd' ? .7 : .2); this.puff(part, 'wood', 4); }
    if (e.k === 'arrow') { const b = e.who === 'back' ? 1 : 0; this.hurtT[b] = .5; this.burst(b ? -92 : 92, 158, 'wood', 6); if (b === this.mine) this.energy = Math.max(0, this.energy - ARCHERS.tires); }
    if (e.k === 'healed') { this.energy = 1; for (const s of [1, -1]) for (let i = 0; i < 9; i++) this.puffs.push({ k: 'heal', x: s * 92 + (Math.random() - .5) * 50, y: 140 + Math.random() * 40, vx: (Math.random() - .5) * 50, vy: 40 + Math.random() * 60, t: .9 }); }
    if (e.k === 'pop' && e.who !== this.seat) this.burst(x, y + 24, 'bubble', 12);
    if (e.k === 'braced' && part !== null) { this.puff(part, 'heal', 10); this.puff(part, 'spark', 8); }
    if (e.k === 'splash' && part !== null) { this.jolt = Math.max(this.jolt, .35); this.burst(x, y, 'flame', 12); } if (e.k === 'snuff') this.burst(x, y, e.d === 'f' ? 'flame' : 'wood', 7); if (e.k === 'spoiled') this.burst(x, y, 'spark', 5);
    if (e.k === 'claw' && part !== null) { this.zaps.push({ x, y, tx: -73 + part * 73, ty: 60, c: '#ff4a5e', t: .4 }); this.jolt = .8; this.puff(part, 'wood', 8); }
    if (e.k === 'down') { this.downs = (this.downs || []).filter(d => d.at === this.clock); this.downs.push({ x, y, at: this.clock }); if (ENEMIES[e.d]?.fly) this.burst(x, y, e.d === 'i' ? 'spark' : 'bat', 9); else this.fallen.push({ x, k: ENEMIES[e.d] ? e.d : 'w', t: 1.1 }); }
    if (e.k === 'cleared' && e.who !== this.seat) this.fling(x); if (e.k === 'grab') this.flying.push({ k: clamp(num(e.l) | 0, 0, 2), x, y, t: 0 }); if (e.k === 'night') { this.banner = 5.5; this.bought = ''; } if (e.k === 'pour' && !e.what) three.forEach(p => this.puff(p, 'heal', 8));
    if (e.k === 'cast') this.shout = { text: ['Ward! Safe from the air', 'Storm!', 'Swift hands!'][e.which], c: ['#dff1ff', '#cfe4ff', '#ffd77a'][e.which], t: 3 }; if (e.k === 'pour') this.shout = { text: ['Mended! Bubbles gone', 'Fast, piercing bolts!', 'Frost! They slow down'][e.what], c: ['#8df0a0', '#ffd77a', '#a9e2ff'][e.what], t: 3 };
    if (e.k === 'dome') this.burst(x, y, 'ice', 12);
    if (e.k === 'cast' && e.which === 1) { this.flash = 1; for (const f of [...[...this.foes.values()].filter(f => !ENEMIES[f.k].fly || f.k === 'v'), ...(this.downs || []).filter(d => d.at === this.clock)]) this.zaps.push({ x: f.x + 30, y: 330, tx: f.x, ty: f.y + 20, c: '#cfe4ff', t: .45 }); for (const f of [...[...this.foes.values()].filter(f => !ENEMIES[f.k].fly || f.k === 'v'), ...(this.downs || []).filter(d => d.at === this.clock)]) this.number(f.x, f.y + 40, SPELLS.storm * (f.k === 'v' ? 3 : 1), '#cfe4ff'); }
    this.news.push(e);
  }
  fling(x) { this.flung.push({ x, y: 14, vx: Math.sign(x) * 210, vy: 250, t: 1.3, a: x / 14 }); this.burst(x, 10, 'dust', 6); }
  burst(x, y, k, n) { for (let i = 0; i < n; i++) this.puffs.push({ k, x, y, vx: (Math.random() - .5) * 170, vy: (Math.random() - .2) * 110, t: .5 }); }
  puff(part, k, n) { for (let i = 0; i < n; i++) this.puffs.push({ k, x: -73.4 + part * 73.4 + (Math.random() - .5) * 60, y: k === 'dust' ? 0 : 30 + Math.random() * 60, vx: (Math.random() - .5) * 90, vy: 20 + Math.random() * 60, t: .7 }); }
  bolt(who, a, type, mine, power = 1) { this.crank[who] = .5; const s = who === 'front' ? 1 : -1; const v = BOW.boltSpeed * (type ? 1 : .72 + .28 * power); this.bolts.push({ who, type, mine, power, left: mine && type !== 3 ? (this.haste > 0 ? BREW.haste.pierce : 0) : 0, done: [], x: s * (88 + Math.cos(a) * 30), y: 140 + Math.sin(a) * 30, vx: s * Math.cos(a) * v, vy: Math.sin(a) * v, t: 2.2 }); }
  fire(a) {
    const type = this.phase === 'ride' ? this.loaded : 0; if (type) { this.ammo[this.mine][type]--; this.used.push([type, this.clock]); } const power = type ? 1 : strength(this.energy); this.power = power; if (!type && this.phase === 'ride') { this.energy = Math.max(0, this.energy - STAMINA.shot * BOW.string ** this.has('string') * (this.has('wind') ? .5 : 1)); this.tiredAt = this.clock; } this.bolt(this.seat, a, type, true, power);
    if (this.has('twin') && ++this.shot % 3 === 0) { this.bolt(this.seat, a + .1, type, true, power); this.bolt(this.seat, a - .1, type, true, power); }
    if (this.has('bond') && this.down[1 - this.mine] > 0) this.cover(this.mine ? 'front' : 'back', type, true, power); return type;
  }
  /* the Oath ring: a fallen shooter's crossbow finds its own mark, whatever is nearest that this bolt can hurt */
  cover(who, type, mine, power) {
    const s = who === 'front' ? 1 : -1, v = BOW.boltSpeed * (type ? 1 : .72 + .28 * power), can = [...this.foes.values()].filter(e => e.hp > 0 && e.x * s > 0 && !ENEMIES[e.k].shot && !(e.sh && e.sh !== type)); if (!can.length) return;
    const e = can.reduce((a, e) => Math.abs(e.x) < Math.abs(a.x) ? e : a), vx = e.biting || ENEMIES[e.k].fly ? 0 : -s * (e.v || 0); let t = .4, a = 0;
    for (let k = 0; k < 5; k++) { const dx = (e.x + vx * t - s * 88) * s, dy = e.y + target(e.k).cy - 140 + .5 * BOW.gravity * t * t; a = Math.atan2(dy, dx); t = Math.max(.05, (Math.hypot(dx, dy) - 30) / v); }
    this.bolt(who, a, type, mine, power);
  }
  touching(b) { for (const e of this.foes.values()) { if (e.hp <= 0 || b.done.includes(e.id)) continue; const T = target(e.k); if (((b.x - e.x) / T.hx) ** 2 + ((b.y - e.y - T.cy) / T.hy) ** 2 < 1) return e; } return null; }
  report(input, id, type, power = 1) { input.hits.push([nextCount(), id, type, Math.round(power * 100) / 100]); if (input.hits.length > 24) input.hits.shift(); }
  /* damage numbers float off whatever was hit. A tired dwarf's are small and gray */
  number(x, y, n, c, weak) { this.nums.push({ x: x + (Math.random() - .5) * 22, y, n, c, weak, t: .85 }); if (this.nums.length > 50) this.nums.shift(); }
  wound(input, e, type, power = 1) {
    const top = e.y + (ENEMIES[e.k].fly ? 26 : 52 * (ENEMIES[e.k].big || 1));
    if (e.sh && e.sh !== type) { e.ring = .3; this.number(e.x, top, 'Blocked', '#d9d2e6', true); this.report(input, e.id, type, power); return; }
    if (e.sh) { e.sh = 0; e.popHold = this.clock + 1.2; this.popped++; this.burst(e.x, e.y + 24, 'bubble', 14); this.booms.push(['pop', e.x]); }
    const n = boltDamage(e.k, type, this.has('head'), power, this.haste > 0, this.tonight.stone > 0); if (!ENEMIES[e.k].shot) this.number(e.x, top, n, HUES[type], !type && power < .75);
    this.report(input, e.id, type, power); e.hp -= n; e.hold = this.clock + 1.2; e.flash = .12; if (e.hp <= 0 && ENEMIES[e.k].fly && e.k !== 'v') e.hp = 0;
  }
  /* a Fire bolt goes off wherever it lands, and catches everything near */
  blast(b, input, hit) {
    this.blasts.push({ x: b.x, y: b.y, t: .5 }); this.burst(b.x, b.y, 'flame', 22); this.burst(b.x, b.y, 'spark', 12); this.booms.push(['blast', b.x]);
    if (b.mine) for (const o of this.foes.values()) if (o !== hit && o.hp > 0 && Math.hypot(o.x - b.x, o.y + target(o.k).cy - b.y) < BOW.splash) this.wound(input, o, 3);
  }
  strike(b, input) {
    const e = this.touching(b);
    if (e) {
      const closed = !!e.sh && e.sh !== b.type; e.flash = closed ? 0 : .12; this.struck.push([b.x, closed || (e.k === 'a' && b.type === 0)]); b.done.push(e.id); this.burst(b.x, b.y, b.type === 2 ? 'ice' : 'spark', 5);
      if (b.mine) this.wound(input, e, b.type, b.power); else if (closed) e.ring = .3; if (b.type === 3) { this.blast(b, input, e); return true; } return closed || b.left-- <= 0;
    }
    if (b.mine) for (const l of this.loot) if (Math.hypot(b.x - l.x, b.y - l.y) < 24) { this.report(input, l.id, b.type); this.gone.set(l.id, this.clock + 2); this.loot = this.loot.filter(o => o !== l); break; }
    return false;
  }
  /* The hook flies straight at the pointer, passes enemies by, and brings back loot. */
  throwHook(x, y, rune = 0) { const s = this.seat === 'front' ? 1 : -1, d = Math.hypot(x - s * 88, y - 140) || 1; this.hook = { x: s * 88, y: 140, vx: (x - s * 88) / d * HOOK.speed, vy: (y - 140) / d * HOOK.speed, out: Math.min(d + 45, 480), back: false, rune }; }
  flyHook(dt, input) {
    const h = this.hook, s = this.seat === 'front' ? 1 : -1, all = this.has('magnet'); if (h.back) { h.x += (s * 88 - h.x) * Math.min(1, dt * 14); h.y += (140 - h.y) * Math.min(1, dt * 14); if (Math.abs(h.x - s * 88) < 12) this.hook = null; return; }
    // thrown at a rune, the hook goes for that one and nothing else. No other throw ever takes a rune
    if (h.rune) {
      const u = this.sky.find(u => u.id === h.rune); if (!u || (h.out -= HOOK.speed * dt) < -120) { h.back = true; return; } const d = Math.hypot(u.x - h.x, u.y - h.y), q = HOOK.speed * dt;
      if (d <= q + 6) { h.x = u.x; h.y = u.y; this.report(input, u.id, 0); this.gone.set(u.id, this.clock + 2); this.sky = this.sky.filter(o => o !== u); this.runesHooked++; h.back = true; } else { h.x += (u.x - h.x) / d * q; h.y += (u.y - h.y) / d * q; } return;
    }
    for (let k = 0; k < 4 && !h.back; k++) {
      const q = dt / 4; h.x += h.vx * q; h.y += h.vy * q; h.out -= HOOK.speed * q;
      for (const l of this.loot.filter(l => Math.hypot(h.x - l.x, h.y - l.y) < HOOK.reach * (all ? 1.8 : 1))) { this.report(input, l.id, 0); this.gone.set(l.id, this.clock + 2); this.loot = this.loot.filter(o => o !== l); this.hooked++; if (!all) { h.back = true; break; } }
      const k = this.rocks.find(r => Math.hypot(h.x - r.x, h.y - 16) < HOOK.reach + 6); if (k) { this.report(input, k.id, 0); this.gone.set(k.id, this.clock + 2); this.rocks = this.rocks.filter(r => r !== k); this.rocksHooked++; this.fling(k.x); this.news.push({ k: 'cleared' }); h.back = true; }
      if (!h.back && this.crate?.left[this.mine] > 0 && Math.hypot(h.x - this.crate.x, h.y - 18) < HOOK.reach + 8) { this.report(input, this.crate.id, 0); this.crate.shake = 1; this.crate.left[this.mine]--; this.cratePulls++; this.news.push({ k: 'yank', x: this.crate.x }); h.back = true; }
      if (h.out <= 0 || h.y < 0) h.back = true;
    }
  }
  step(dt, input) {
    if (this.paused) return;
    this.clock += dt; const speed = this.moving ? WAGON.speed : 0; this.dist += speed * dt; if (this.phase === 'story') this.storyT += dt; if (this.phase === 'ride') this.nightT += dt * .5;
    if (this.target !== null) { this.target += speed * dt; const gap = this.target - this.dist; if (Math.abs(gap) > 400) this.dist = this.target; else this.dist += gap * Math.min(1, dt * 4); }
    for (const k of ['front', 'back']) this.aim[k] = k === this.seat ? input.aim : this.aim[k] + (this.want[k] - this.aim[k]) * Math.min(1, dt * 14);
    for (const e of this.foes.values()) { if (e.v && !e.biting && this.phase === 'ride') { const m = Math.sign(e.want) * e.v * dt; e.x -= m; e.want -= m; } e.x += (e.want - e.x) * Math.min(1, dt * 9); e.y += (e.wantY - e.y) * Math.min(1, dt * 9); e.step += dt * (e.k === 'd' ? 8 : 11) * (e.cold ? .5 : 1); e.lunge = Math.max(0, e.lunge - dt * 3); e.flash = Math.max(0, e.flash - dt); }
    if (this.crate) { if (this.phase === 'ride') this.crate.x -= CRATE.speed * dt; this.crate.shake = Math.max(0, this.crate.shake - dt * 4); }
    if (this.phase === 'ride') for (const u of this.sky) u.x -= Math.sign(u.x) * RUNES.speed * dt;
    if (this.phase === 'ride') for (const r of this.rocks) r.x -= Math.sign(r.x) * r.v * dt; for (const f of this.flung) { f.t -= dt; f.vy -= 480 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += Math.sign(f.vx) * dt * 9; } this.flung = this.flung.filter(f => f.t > 0);
    if (this.hook) this.flyHook(dt, input);
    for (const b of this.bolts) for (let k = 0; k < 3 && b.t > 0; k++) { const q = dt / 3; b.t -= q; b.vy -= BOW.gravity * q; b.x += b.vx * q; b.y += b.vy * q; if (this.phase === 'ride' && this.strike(b, input)) b.t = 0; else if (b.y < 2) { b.t = 0; if (b.type === 3 && this.phase === 'ride') this.blast(b, input); } }   // short steps, so a fast bolt cannot jump over a wolf
    this.bolts = this.bolts.filter(b => b.t > 0);
    for (const p of this.puffs) { p.t -= dt; p.vy -= (p.k === 'steam' ? -40 : 90) * dt; p.y += p.vy * dt; p.x += p.vx * dt; } this.puffs = this.puffs.filter(p => p.t > 0); for (const f of this.flying) f.t += dt * 2; this.flying = this.flying.filter(f => f.t < 1);
    for (const f of this.fallen) { f.t -= dt; f.x -= WAGON.speed * dt * .8; } this.fallen = this.fallen.filter(f => f.t > 0); for (const n of this.nums) { n.t -= dt; n.y += 46 * dt; } this.nums = this.nums.filter(n => n.t > 0); for (const b of this.blasts) b.t -= dt; this.blasts = this.blasts.filter(b => b.t > 0); for (const e of this.foes.values()) if (e.ring > 0) e.ring -= dt; for (const z of this.zaps) z.t -= dt; this.zaps = this.zaps.filter(z => z.t > 0);
    if (this.way && this.way !== this.wayLook) { this.wayLook = this.way; this.wayMix = 0; } this.wayMix = clamp(this.wayMix + (this.way ? dt : -dt) / 1.5, 0, 1); if (!this.wayMix && !this.way) this.wayLook = 0;
    this.frostMix = clamp(this.frostMix + (this.frost > 0 ? dt * 2 : -dt), 0, 1); if (this.shout && (this.shout.t -= dt) <= 0) this.shout = null;
    if (this.mine < 2) { if (this.clock - this.tiredAt > STAMINA.rest || this.phase !== 'ride') this.energy = Math.min(1, this.energy + STAMINA.refill * dt); input.energy = Math.round(this.energy * 100) / 100; this.energies[this.mine] = this.energy; } this.hurtT = this.hurtT.map(t => Math.max(0, t - dt)); for (const k of ['front', 'back']) this.crank[k] = Math.max(0, this.crank[k] - dt); for (const e of this.foes.values()) if (e.drawing) e.drawClock = this.clock;
    this.jolt = Math.max(0, this.jolt - dt * 2.2); this.banner = Math.max(0, this.banner - dt); this.flash = Math.max(0, this.flash - dt * 2);
  }
}
