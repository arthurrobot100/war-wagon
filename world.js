// The one true wagon. Only the host's computer runs World; everyone, the host included,
// draws a View (view.js), which follows the updates and fills in the movement between them.
//
// Distances are measured from the middle of the wagon: plus is ahead (front), minus is behind (back).
import { SHOP, LASTS, SAVE } from './shop.js';
import { VERSION, WAGON, NIGHTS, BUBBLES, ROADS, EMBERS, HOWLING, WITCHING, SCENT, UNLOCK, ENEMIES, WISPS, ARCHERS, WOLVES, ROCKS, SPARKS, FIRE, REPAIR, BOW, STAMINA, DROPS, STORY, CRATE, PUMP, RUNES, DWARVES, ABILITY, FORGE, SHOOTER, BREW, FORK, SPELLS, REST, PRACTICE } from './rules.js';
import { blankLog, note, hurtNote, hitNote, helpNote, campNote, tick } from './log.js';
import { ARTIFACTS, forSeat } from './artifacts.js';

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const num = (v, d = 0) => Number.isFinite(v) ? v : d;
export const list = v => Array.isArray(v) ? v : [];
const r1 = v => Math.round(v * 10) / 10, rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export const STORY_PANELS = 4;
const BOWS = ['front', 'back'], ALL = ['front', 'back', 'inside'];

let counter = Date.now();             // always goes up, even after a page reload
export const nextCount = () => ++counter;
export const emptyInput = () => ({ aim: .1, use: 1, shots: 0, hits: [], taps: [0, 0, 0], moves: [], brew: [0, 0, 0], light: 0, solved: 0, make: 1, fills: 0, casts: [0, 0, 0], uses: [0, 0, 0], energy: 1, buys: 0, bursts: 0, choose: [0, 0], job: [0, 0], ready: [0, 0], rolls: 0, pump: 0 });
export function cleanInput(i) {
  const pair = v => [num(v?.[0]), num(v?.[1])], rows = (v, n) => list(v).slice(-n).filter(m => Array.isArray(m) && m.every(Number.isFinite));
  return {
    aim: clamp(num(i?.aim, .1), BOW.lowest, BOW.highest), use: clamp(num(i?.use) | 0, 0, 3), shots: num(i?.shots), hits: rows(i?.hits, 24),
    taps: [0, 1, 2].map(k => num(i?.taps?.[k])), brew: [0, 1, 2].map(k => num(i?.brew?.[k])), moves: rows(i?.moves, 10), light: num(i?.light), solved: num(i?.solved),
    make: clamp(num(i?.make, 1) | 0, 1, 3), fills: num(i?.fills), buys: num(i?.buys), bursts: num(i?.bursts), casts: [0, 1, 2].map(k => num(i?.casts?.[k])), uses: [0, 1, 2].map(k => num(i?.uses?.[k])), energy: clamp(num(i?.energy, 1), 0, 1), choose: pair(i?.choose), job: pair(i?.job), ready: pair(i?.ready), rolls: num(i?.rolls), pump: i?.pump ? 1 : 0,
  };
}
/* The damage of one bolt, worked out the same way on every screen. */
/* Which shop item a vote picks. votes: front, back, inside, with -1 for none. Two alike win; otherwise the keeper decides, then the front. */
export function elected(votes) { const v = votes.filter(n => n >= 0), two = v.find((n, i) => v.indexOf(n) !== i); return two ?? [votes[2], votes[0], votes[1]].find(n => n >= 0) ?? SAVE; }
/* A spell that lasts has to be nearly over before it can be cast again */
export const stillRunning = (k, ward, swift) => k === 0 ? ward > SPELLS.ward * SPELLS.again : k === 2 && swift > SPELLS.swift * SPELLS.again;
export function boltDamage(kind, type, heavy, power = 1, haste = false, stone = false) { return BOW.damage[type] * (haste ? BREW.haste.damage : 1) * (stone ? SHOP.stone.damage : 1) * (type === 0 ? clamp(power, STAMINA.weakest, 1) : 1) * (1 + BOW.heavy * heavy) * (type === 0 ? ENEMIES[kind]?.basicTimes || 1 : 1); }

export class World {
  constructor(saved) {
    this.aim = { front: .1, back: .1 }; this.last = {}; this.lastHit = {}; this.events = []; this.nextId = 1; this.time = 0; this.dist = 0; this.here = { front: true };
    this.phase = 'camp'; this.ver = VERSION; this.level = 0; this.fresh();
    if (saved?.phase && saved.ver === VERSION) { Object.assign(this, saved); this.nextId += 50; this.events = []; this.last = {}; this.lastHit = {}; }
  }
  fresh() {
    this.paused = false;     this.night = 1; this.practice = this.solo = false; this.arts = { front: [], back: [], inside: [] }; this.hp = [1, 1, 1].map(() => WAGON.health); this.stash = [3, 2, 0]; this.over = null; this.storyT = 0;
    this.ammo = { front: [0, 0, 0, 0], back: [0, 0, 0, 0] }; this.credit = { front: [0, 0, 0, 0], back: [0, 0, 0, 0] }; this.make = 1; this.able = [0, 0, 0]; this.energy = { front: 1, back: 1 }; this.crew = { front: SHOOTER.health, back: SHOOTER.health }; this.down = { front: 0, back: 0 };
    this.log = blankLog(); this.plates = [0, 0, 0]; this.fizzles = 0; this.kept = {}; this.tonight = {}; this.coming = {}; this.lastSold = []; this.hurtBefore = [0, 0, 0];
    this.hurt = [0, 0, 0]; this.causes = {}; this.kills = this.cleared = 0; this.tally = {}; this.dwarves = []; for (const d of DWARVES.start) this.join(d.trade, d.stars, d.at); this.offers = null; this.charge = 0; this.newRecipe(); this.dusk();
  }
  /* everything that starts again each night */
  dusk() {
    this.crate = null; this.crates = CRATE.at.map(t => t + rand(-CRATE.jitter, CRATE.jitter)); this.pumps = { front: 0, back: 0 };
    this.hurtBefore = [...this.hurt]; this.sky = []; this.runeAt = { front: rand(4, 6), back: rand(6, 9) }; this.callAt = 6;
    this.t = 0; this.foes = []; this.loot = []; this.rocks = []; this.fires = [0, 0, 0]; this.spawnAt = NIGHTS.rest; this.rockAt = ROCKS.firstAfter; this.tapRoom = REPAIR.tapsPerSecond; this.packs = 0; this.pack = null; this.boss = false; this.braced = [0, 0, 0]; this.wispAt = 4; this.archerAt = 9; this.scent = null; this.scentAt = SCENT.firstAt;
    this.haste = this.frost = this.ward = this.swift = 0; this.fork = null; this.road = this.roadT = 0; this.lootAt = 1; this.fireAt = 14; for (const s of BOWS) { this.crew[s] = Math.max(this.crew[s], SHOOTER.health * .7); this.down[s] = 0; }
  }
  save() { const { events, last, lastHit, here, ...rest } = this; return rest; }
  event(e) { note(this, e); this.tally[e.k] = (this.tally[e.k] || 0) + 1; if (e.who) this.tally[e.k + e.who] = (this.tally[e.k + e.who] || 0) + 1; this.events.push({ ...e, id: this.nextId++, at: this.time }); }
  has(seat, id) { let n = 0; for (const a of this.arts[seat]) if (a === id) n++; return n; }
  open(what) { return this.practice || this.night >= UNLOCK[what]; }
  get most() { return WAGON.health + 25 * this.has('inside', 'bands') + SHOP.walls.health * (this.kept?.walls || 0); }
  get plan() { return NIGHTS.list[clamp(this.night, 1, NIGHTS.list.length) - 1]; }
  join(trade, stars, at) { let slot = 0; while (this.dwarves.some(d => d.at === at && d.slot === slot)) if (++slot >= DWARVES.slots) { slot = 0; at = (at + 1) % 3; if (this.dwarves.length >= 12) return; } this.dwarves.push({ id: this.nextId++, trade, stars: [...stars], at, slot, busy: 0, xp: [0, 0, 0] }); }

  /* what the host's buttons do */
  setOff(night = 1, level = 0) {
    if (this.phase !== 'camp') return; this.level = clamp(level | 0, 0, ROADS.length - 1); this.fresh(); this.night = clamp(night | 0, 1, NIGHTS.list.length);
    if (this.night > 1) { for (let n = 1; n < this.night; n++) { for (const s of ALL) this.gain(s, pick(this.offer(s))); } this.stash = [6, 4, 1]; this.train(60 * (this.night - 1)); this.hp = this.hp.map(() => this.most); }
    this.phase = 'story'; if (this.night > 1) this.ride();
  }
  seeEnding() { if (this.phase === 'camp') { this.fresh(); this.win(); } }
  skipStory() { if (this.phase === 'story') this.ride(); }
  again(harder) { if (this.phase === 'over') { if (harder) this.level = Math.min(ROADS.length - 1, this.level + 1); this.fresh(); this.ride(); } }
  startPractice(solo) { this.fresh(); this.practice = true; this.solo = !!solo; this.stash = [2, 2, 1]; this.rockAt = 5; this.phase = 'ride'; this.event({ k: 'night' }); }
  toCamp() { this.fresh(); this.phase = 'camp'; }
  ride() { this.phase = 'ride'; this.tonight = this.coming || {}; this.coming = {}; this.dusk(); this.stash[2] += this.has('inside', 'lantern'); this.event({ k: 'night' }); }

  /* what a player did. Counts only go up, so a lost message is caught by the next one. */
  sit(seat, input) { const i = this.last[seat] = cleanInput(input); this.lastHit[seat] = Math.max(0, ...i.hits.map(h => h[0]), ...i.moves.map(m => m[0])); }
  input(seat, raw) {
    const i = cleanInput(raw), was = this.last[seat] || i, more = (a, b, most) => clamp(a - b, 0, most); this.last[seat] = i; if (this.paused) return;
    if (this.phase === 'rest') { this.choices(seat, i, was); return; }
    if (seat === 'front' || seat === 'back') {
      this.aim[seat] = i.aim; this.energy[seat] = i.energy; this.pumps[seat] = i.pump;
      for (let k = more(i.shots, was.shots, 8); k > 0; k--) {
        const type = this.phase === 'ride' && i.use && this.ammo[seat][i.use] > 0 ? i.use : 0; if (type) { this.ammo[seat][type]--; this.credit[seat][type] = Math.min(90, this.credit[seat][type] + (type === 3 ? 12 : 7) * (this.covers(seat) ? 2 : 1)); }
        this.event({ k: 'bolt', who: seat, a: i.aim, s: type, p: Math.round(i.energy * 100) / 100 });
        if (this.covers(seat)) this.event({ k: 'cover', who: seat, s: type, p: Math.round(i.energy * 100) / 100 });
      }
      for (const [n, id, type, power] of i.hits) { if (n <= (this.lastHit[seat] || 0)) continue; this.lastHit[seat] = n; this.hit(seat, id, type | 0, power); }
    } else if (seat === 'inside' && this.phase === 'ride') {
      i.taps.forEach((n, part) => { for (let k = more(n, was.taps[part], 6); k > 0; k--) this.tap(part); });
      for (const [n, id, at, slot] of i.moves) { if (n <= (this.lastHit.inside || 0)) continue; this.lastHit.inside = n; this.move(id, at, slot); }
      i.brew.forEach((n, what) => { if (n > was.brew[what]) this.pour(what); }); this.make = this.canMake(i.make) ? i.make : 1;
      i.uses.forEach((n, at) => { if (n > was.uses[at]) this.use(at); });
      if (this.fork && i.light === this.fork.id && !this.fork.lit && this.stash[2] > 0) { this.stash[2]--; this.fork.lit = true; }
      if (this.fork?.lit && i.solved === this.fork.id && !this.fork.solved) { this.fork.solved = true; this.event({ k: 'solved' }); }
      // spells: a moonstone or two fills in the next rune without the shooters
      for (let k = more(i.fills, was.fills, 3); k > 0; k--) if (this.open('spells') && this.charge < SPELLS.holds && this.stash[2] >= RUNES.fill) { this.stash[2] -= RUNES.fill; this.rune(null, this.recipe[this.gotRunes]); }
      helpNote(this, Math.min(this.stash[1] / BREW.burst | 0, more(i.bursts, was.bursts, 5)), Math.min(this.stash[2], more(i.buys, was.buys, 5))); this.stash[2] = Math.max(0, this.stash[2] - more(i.buys, was.buys, 5)); this.stash[1] = Math.max(0, this.stash[1] - BREW.burst * more(i.bursts, was.bursts, 5));
      i.casts.forEach((n, k) => { if (n > was.casts[k] && this.charge > 0 && !stillRunning(k, this.ward, this.swift)) { this.charge--; this.cast(k); } });
    }
  }
  canMake(k) { return k === 1 || this.open(k === 2 ? 'ammo' : 'fireBolts'); }
  hit(seat, id, type, power = 1) {
    if (this.phase !== 'ride') return; const e = this.foes.find(e => e.id === id && e.hp > 0);
    if (e) { const t = type > 0 && type < 4 && this.credit[seat][type] > 0 ? type : 0; if (t) this.credit[seat][t]--; if (e.sh) { if (t !== e.sh) { hitNote(this, seat, t, true); return; } this.event({ k: 'pop', x: r1(e.x), y: r1(e.y), of: e.sh, who: seat }); e.sh = 0; } const p = t ? 1 : clamp(num(power, 1), STAMINA.weakest, 1); if (!ENEMIES[e.k].shot) hitNote(this, seat, t);
      if (t === 2) { e.chill = BOW.chill; e.slow = BOW.frosted; } else if (t === 0 && this.has(seat, 'cold') && !(e.chill > 0 && e.slow < BOW.wintry)) { e.chill = Math.max(e.chill, BOW.chill * p); e.slow = BOW.wintry; }
      if (e.st === 'draw') { e.st = 'stand'; e.b = ARCHERS.spoiled * (t === 2 ? 2 : 1); this.event({ k: 'spoiled', x: r1(e.x), y: 50 }); } if (!ENEMIES[e.k].fly && e.st === 'run') e.x += Math.sign(e.x) * 6; this.strike(e, boltDamage(e.k, t, this.has(seat, 'head'), p, this.haste > 0, this.tonight.stone > 0), seat); return; }
    const k = this.rocks.find(r => r.id === id); if (k) { this.rocks = this.rocks.filter(r => r !== k); this.cleared++; this.event({ k: 'cleared', x: r1(k.x), who: seat }); return; }
    if (this.crate?.id === id) { this.pull(seat); return; }
    const u = this.sky.find(u => u.id === id); if (u) { this.sky = this.sky.filter(o => o !== u); this.rune(seat, u.k, u.x, u.y); return; }
    const l = this.loot.find(l => l.id === id);
    if (l) { this.loot = this.loot.filter(o => o !== l); this.stash[l.k]++; if (type > 0 && type < 4 && this.credit[seat][type] >= 7) { this.credit[seat][type] -= 7; this.ammo[seat][type]++; } const tar = this.has(seat, 'tar'), end = seat === 'front' ? 2 : 0; if (tar) this.hp[end] = Math.min(this.most, this.hp[end] + 4 * tar); this.event({ k: 'grab', x: r1(l.x), y: l.y, l: l.k, who: seat }); }
  }
  strike(e, n, seat) {
    e.hp = Math.round((e.hp - n) * 100) / 100; if (e.hp >= .1) return; e.hp = 0;   // a sliver of health counts as none, or a wolf could bite while every screen shows it gone
    if (ENEMIES[e.k].shot) { this.event({ k: 'snuff', x: r1(e.x), y: r1(e.y), d: e.k }); return; }
    this.kills++; this.event({ k: 'down', x: r1(e.x), y: r1(e.y), d: e.k, who: seat }); if (e.k === 'v') { this.win(); return; } if (e.got != null) this.drop(e.x, e.got);
    const K = ENEMIES[e.k], more = 1 + .75 * (seat ? this.has(seat, 'luck') : 0); for (let n = (K.count || 1) + (this.road === 2 && !K.fly ? FORK.roughLoot : 0); n > 0; n--) if (Math.random() < K.drops * more * NIGHTS.drops[this.night - 1]) this.drop(e.x + (n - 1) * 26 * (Math.sign(e.x) || 1));
  }
  drop(x, k) { if (k == null) { const q = Math.random(); k = q < DROPS.silver ? 0 : q < DROPS.silver + DROPS.herbs ? 1 : 2; } this.loot.push({ id: this.nextId++, k, x: (Math.sign(x) || 1) * clamp(Math.abs(x), 170, 330), y: 34, t: DROPS.stays * (this.kept.hooks ? SHOP.hooks.stays : 1) }); }

  /* the wagon keeper's hands */
  tap(part) {
    if (this.tapRoom < 1) return;
    if (this.fires[part] > 0) { this.tapRoom--; this.fires[part] = Math.max(0, this.fires[part] - FIRE.tap); this.event({ k: this.fires[part] ? 'douse' : 'out', part }); return; }
    if (this.hp[part] >= this.most) return; this.tapRoom--; this.hp[part] = Math.min(this.most, this.hp[part] + REPAIR.heals * (1 + .5 * this.has('inside', 'hammer')) * (this.hp[part] < REPAIR.rescueBelow ? REPAIR.rescueTimes : 1)); this.event({ k: 'fix', part });
  }
  move(id, at, slot) {
    const d = this.dwarves.find(d => d.id === id); if (!d || !DWARVES.stations[at] || !(slot >= 0 && slot < DWARVES.slots) || (d.at === at && d.slot === slot)) return;
    const o = this.dwarves.find(o => o.at === at && o.slot === slot), walk = this.has('inside', 'boots') ? 0 : DWARVES.walk; if (o) { if (o.at !== d.at) o.busy = walk; o.at = d.at; o.slot = d.slot; } if (d.at !== at) d.busy = walk; d.at = at; d.slot = slot;
  }
  pour(what) {
    if (this.stash[1] < BREW.herbs) return; this.stash[1] -= BREW.herbs; const long = 1 + .5 * this.has('inside', 'brew');
    if (what === 0) { this.hp = this.hp.map(h => Math.min(this.most, h + BREW.mend)); for (const e of this.foes) if (e.sh && e.hp > 0) { this.event({ k: 'pop', x: r1(e.x), y: r1(e.y), of: e.sh, who: '' }); e.sh = 0; } } else if (what === 1) this.haste = BREW.haste.lasts * long; else { this.frost = BREW.frost.lasts * long; this.fires = [0, 0, 0]; }
    for (const s of BOWS) this.ammo[s][1] = Math.min(FORGE.most, this.ammo[s][1] + 4 * this.has('inside', 'parcel')); this.event({ k: 'pour', what });
  }
  cast(which) { if (which === 0) this.ward = SPELLS.ward; else if (which === 2) this.swift = SPELLS.swift; else for (const e of [...this.foes]) if (e.hp > 0 && (!ENEMIES[e.k].fly || e.k === 'v')) { e.sh = 0; this.strike(e, SPELLS.storm * (e.k === 'v' ? 3 : 1)); } this.event({ k: 'cast', which }); }
  working(at) { let n = 0; for (const d of this.dwarves) if (d.at === at && d.busy <= 0) n += DWARVES.work[d.stars[at]]; return n * (1 + .25 * this.has('inside', 'tea')) * (this.swift > 0 ? SPELLS.swiftTimes : 1) * (this.tonight.coffee ? SHOP.coffee.speed : 1); }
  learn(d, secs) { const at = d.at; if (d.stars[at] >= 3) return; d.xp[at] += secs; if (d.xp[at] >= DWARVES.learn[d.stars[at]]) { d.xp[at] = 0; d.stars[at]++; this.event({ k: 'star', at }); } }
  train(secs) { for (const d of this.dwarves) this.learn(d, secs); }
  /* each station charges its ability. Dwarves learn while they work, so a full charge left waiting teaches them nothing */
  crewWork(dt) {
    const quick = this.has('inside', 'boots') ? 2 : 1;
    for (const d of this.dwarves) { if (d.busy > 0) { d.busy -= dt; continue; } if (this.able[d.at] < 1) this.learn(d, dt * quick); }
    this.able.forEach((n, at) => { if (n < 1 && (this.able[at] = Math.min(1, n + this.working(at) * dt / ABILITY.work[at])) >= 1) this.event({ k: 'able', at }); });
    this.braced = this.braced.map(b => Math.max(0, b - dt));
    for (const s of BOWS) if (this.down[s] > 0 && (this.down[s] -= dt) <= 0) this.stand(s);
    for (const k of ['haste', 'frost', 'ward', 'swift']) this[k] = Math.max(0, this[k] - dt);
  }
  stand(s) { this.down[s] = 0; this.crew[s] = SHOOTER.backWith; this.event({ k: 'up', who: s }); }
  /* the keeper taps a full ability */
  use(at) {
    if (!(this.able[at] >= 1)) return;
    if (at === 0) {
      const cost = FORGE.costs[this.make]; if (this.stash[0] < cost || Math.min(...BOWS.map(s => this.ammo[s][this.make])) >= FORGE.most) return; this.stash[0] -= cost;
      for (const s of BOWS) this.ammo[s][this.make] = Math.min(FORGE.most, this.ammo[s][this.make] + FORGE.gives + SHOP.anvil.bolts * (this.kept.anvil || 0) + 4 * this.has('inside', 'whet')); this.event({ k: 'made', what: this.make });
    } else if (at === 1) { for (const s of BOWS) { if (this.down[s] > 0) this.stand(s); else this.crew[s] = Math.min(SHOOTER.health, this.crew[s] + ABILITY.heals); this.energy[s] = 1; } this.event({ k: 'healed' }); }
    else { const p = this.hp.indexOf(Math.min(...this.hp)); this.hp[p] = Math.min(this.most, this.hp[p] + ABILITY.braces); this.fires[p] = 0; this.braced[p] = ABILITY.bracedFor; this.event({ k: 'braced', part: p }); }
    this.able[at] = 0; this.event({ k: 'used', at });
  }

  /* harm */
  damage(part, n, why) {
    if (this.over || this.braced[part] > 0 || (this.ward > 0 && why === 'v')) return; if (this.practice) { this.hp[part] = Math.max(8, this.hp[part] - n); return; }
    n *= SHOP.plate.takes ** this.plates[part] * (why === 'b' && this.tonight.nets ? SHOP.nets.takes : 1); const took = Math.min(n, this.hp[part]); hurtNote(this, part, why, took); this.hurt[part] += took; this.causes[why] = (this.causes[why] || 0) + took; this.hp[part] -= took;
    if (this.hp[part] <= 0) { this.over = { won: false, part, why, night: this.night, kills: this.kills, hurt: this.hurt.map(Math.round), left: Math.max(0, Math.round(NIGHTS.seconds - this.t)), ...this.sums() }; this.phase = 'over'; }
  }
  wound(s, n) { if (this.down[s] > 0) return; this.crew[s] -= n * .5 ** this.has(s, 'hide') * (this.tonight.supper ? SHOP.supper.takes : 1); if (this.crew[s] <= 0) { this.crew[s] = 0; this.down[s] = SHOOTER.downFor; this.event({ k: 'fell', who: s }); if (this.has(s === 'front' ? 'back' : 'front', 'wind')) this.braced[s === 'front' ? 2 : 0] = SHOOTER.downFor; } }
  covers(s) { return this.has(s, 'bond') > 0 && this.down[s === 'front' ? 'back' : 'front'] > 0 && !(this.down[s] > 0); }
  /* did that bite start a fire? */
  spark(part, e) { if (this.fires[part] > 0) return; if (Math.random() < (e.lit ? SPARKS.flaming : SPARKS[e.k] || 0) * (this.hp[part] < this.most / 2 ? SPARKS.damaged : 1)) { this.ignite(part); e.lit = false; } }
  ignite(part) {
    if (this.braced[part] > 0) return; if (this.fizzles > 0 && !(this.fires[part] > 0)) { this.fizzles--; this.event({ k: 'fizzle', part, left: this.fizzles }); return; }
    this.fires[part] = Math.max(this.fires[part], FIRE.starts); this.event({ k: 'fire', part }); }
  sums() { const t = this.tally, keep = {}; for (const k of ['downfront', 'downback', 'grabfront', 'grabback', 'fix', 'pour', 'cast', 'charged', 'solved', 'used']) keep[k] = t[k] || 0; return { tally: keep, stash: [...this.stash], causes: Object.fromEntries(Object.entries(this.causes).map(([k, n]) => [k, Math.round(n)])), level: this.level }; }
  win() { this.phase = 'over'; this.over = { won: true, night: this.night, kills: this.kills, hurt: this.hurt.map(Math.round), ...this.sums() }; }

  step(dt) {
    if (this.paused) return; this.time += dt; this.events = this.events.filter(e => this.time - e.at < 1.5); if (this.phase === 'ride' || this.phase === 'story') this.dist += WAGON.speed * dt;
    if (this.phase === 'story') { this.storyT += dt; if (this.storyT > STORY.secondsEach * STORY_PANELS) this.ride(); }
    if (this.phase === 'rest') { this.restStep(dt); return; } if (this.phase !== 'ride') return;
    this.t += dt; this.tapRoom = Math.min(REPAIR.tapsPerSecond, this.tapRoom + REPAIR.tapsPerSecond * dt); this.crewWork(dt); this.roads(dt);
    for (const l of this.loot) { l.t -= dt; l.x += Math.sign(l.x) * 12 * dt; } this.loot = this.loot.filter(l => l.t > 0);
    this.fires.forEach((f, p) => { if (f > 0) { this.fires[p] = Math.min(FIRE.most, f + FIRE.grows * dt); this.damage(p, f * FIRE.hurts * (this.has('inside', 'sand') ? .5 : 1) * dt, 'fire'); } }); if (this.phase !== 'ride') return;
    this.pump(dt); this.runeStones(dt); if (!this.practice) { tick(this); this.supplies(dt); } this.smell(dt); if (this.practice) { this.practiceStep(dt); return; }
    if (this.t > this.rockAt) { this.rockAt = this.t + rand(ROCKS.minGap, ROCKS.maxGap); this.rock(); } this.roll(dt); if (this.phase !== 'ride') return;
    const lastNight = this.night === UNLOCK.boss, late = !lastNight && this.t > NIGHTS.seconds - 8;
    if (this.t > this.spawnAt && !late) { const push = this.t > NIGHTS.seconds * .66 && !lastNight ? NIGHTS.lastPush : 1; this.spawnAt = this.t + this.plan.every * push * (this.road === 1 ? FORK.safe : this.road === 2 ? FORK.rough : 1) * rand(.7, 1.3); const k = this.choose(); this.spawn(k); if (k === 'b') this.spawn(k); }
    const road = this.road === 1 ? FORK.safe : this.road === 2 ? FORK.rough : 1, out = k => this.foes.filter(e => e.k === k && e.hp > 0).length;
    for (const [k, plan, when] of [['i', this.plan.wisps, 'wispAt'], ['s', this.plan.archers, 'archerAt']]) if (plan && !late && this.t > this[when]) { if (out(k) < plan[1]) { this.spawn(k, this.lone(k)); this[when] = this.t + plan[0] * road * rand(.75, 1.25); } else this[when] = this.t + 1.5; }
    const at = NIGHTS.packsAt[this.packs]; if (this.plan.pack && at && this.t > at - NIGHTS.packWarn) { if (!this.pack) { this.pack = { side: this.night >= UNLOCK.bothEnds || this.level > 1 ? 2 : pick([-1, 1]) }; this.event({ k: 'pack', side: this.pack.side }); } if (this.t > at) { for (let k = 0; k < Math.round(this.plan.pack * (this.level > 1 ? HOWLING : 1)); k++) this.pack.side === 2 ? this.spawn(this.packKind(k), k % 2 ? 1 : -1, (k >> 1) * NIGHTS.packGap) : this.spawn(this.packKind(k), this.pack.side, k * NIGHTS.packGap); this.packs++; this.pack = null; } }
    if (lastNight && !this.boss && this.t > ENEMIES.v.comesAt) { this.boss = true; this.foes.push({ id: this.nextId++, k: 'v', x: 300, y: 300, hp: ENEMIES.v.health, st: 'fly', b: 5, age: 0, turn: 0, chill: 0 }); this.event({ k: 'boss' }); }
    for (const e of this.foes) { if (e.hp > 0) this.foe(e, dt); if (this.phase !== 'ride') return; } this.foes = this.foes.filter(e => e.hp > 0);
    if (this.t >= NIGHTS.seconds && !lastNight) this.rest();
  }
  /* a big stash draws a pack, with time to spend it first */
  limit(k) { return Math.round(SCENT.limit[k] * (this.kept.shelves ? SHOP.shelves.limit : 1)); }
  above(k) { return this.stash[k] - this.limit(k); }
  scentSize() { return this.scent ? Math.min(SCENT.most + this.night, SCENT.least + Math.max(0, this.above(this.scent.of))) : 0; }
  smell(dt) {
    if (!this.practice && this.night < SCENT.night) return; const c = this.scent;
    if (!c) {
      const end = this.practice ? PRACTICE.length : NIGHTS.seconds, lands = this.t + SCENT.warn; if (this.t < this.scentAt || this.boss || lands > end - 10) return;
      if (!this.practice && this.plan.pack && (this.pack || NIGHTS.packsAt.some(p => Math.abs(p - lands) < SCENT.clearOfPacks))) return;
      const useless = k => k === 0 && !this.open('ammo') && Math.min(...BOWS.map(s => this.ammo[s][1])) >= FORGE.most, k = [0, 1, 2].filter(k => this.above(k) > 0 && !useless(k)).sort((a, b) => this.above(b) / this.limit(b) - this.above(a) / this.limit(a))[0];
      if (k != null) { this.scent = { of: k, left: SCENT.warn, side: pick([-1, 1]) }; this.event({ k: 'scent', of: k }); } return;
    }
    if (this.above(c.of) <= 0) { this.scent = null; this.scentAt = this.t + SCENT.lostAgain; this.event({ k: 'lostscent', of: c.of }); return; }
    if ((c.left -= dt) > 0) return; const n = this.scentSize(); if (!this.practice) for (let k = 0; k < n; k++) this.spawn(this.packKind(k), c.side, k * NIGHTS.packGap);
    this.scent = null; this.scentAt = this.t + SCENT.again; this.event({ k: 'found', of: c.of, n, side: c.side });
  }
  /* the runes: to be called in the right order, and new every time */
  newRecipe() { const n = RUNES.names.length; do this.recipe = Array.from({ length: RUNES.length }, () => Math.random() * n | 0); while (this.recipe.every(k => k === this.recipe[0])); this.gotRunes = 0; }
  runeStones(dt) {
    for (const u of this.sky) u.x -= Math.sign(u.x) * RUNES.speed * dt; this.sky = this.sky.filter(u => Math.abs(u.x) > RUNES.to);
    if (!this.open('spells') || this.charge >= SPELLS.holds) { this.sky = []; return; }
    for (const s of BOWS) if (this.t > this.runeAt[s]) {
      this.runeAt[s] = this.t + rand(...RUNES.every); const next = this.recipe[this.gotRunes], others = RUNES.names.map((_, k) => k).filter(k => k !== next);
      this.sky.push({ id: this.nextId++, k: Math.random() < RUNES.wanted ? next : pick(others), x: (s === 'front' ? 1 : -1) * RUNES.from, y: rand(RUNES.low, RUNES.high) });
    }
  }
  /* a rune was hooked, or she filled it in herself (seat is null) */
  rune(seat, k, x = 0, y = 150) {
    if (this.charge >= SPELLS.holds) return; const ok = k === this.recipe[this.gotRunes]; this.gotRunes = ok ? this.gotRunes + 1 : 0; this.event({ k: 'rune', who: seat || '', of: k, x: r1(x), y: r1(y), ok, got: this.gotRunes });
    if (this.gotRunes >= RUNES.length) { this.charge++; this.newRecipe(); this.event({ k: 'charged' }); }
  }
  /* the supply crate: it comes from ahead, passes the whole wagon and is gone */
  supplies(dt) {
    if (!this.crate) { if (this.crates.length && this.t > this.crates[0]) { this.crates.shift(); this.crate = { id: this.nextId++, x: CRATE.startsAt, left: BOWS.map(s => this.here[s] ? CRATE.pulls : 0) }; this.event({ k: 'supply' }); } return; }
    if ((this.crate.x -= CRATE.speed * dt) < -CRATE.startsAt) { this.event({ k: 'missed', left: this.crate.left[0] + this.crate.left[1] }); this.crate = null; }
  }
  pull(seat) {
    const c = this.crate, i = BOWS.indexOf(seat); if (!(c.left[i] > 0)) return; c.left[i]--; this.event({ k: 'pull', who: seat, x: r1(c.x), left: c.left[i] }); if (c.left.some(n => n > 0)) return;
    const herbs = Math.random() < .5, got = [CRATE.silver, herbs ? CRATE.herbs : 0, herbs ? 0 : CRATE.moonstones]; got.forEach((n, k) => { this.stash[k] += n; }); this.crate = null; this.event({ k: 'opened', x: r1(c.x), got });
  }
  /* which fire a shooter's pump reaches: his own end, or the middle once that is out. -1 for none */
  pumpsAt(s) { const end = s === 'front' ? 2 : 0; return !this.pumps[s] || this.down[s] > 0 || !this.here[s] ? -1 : this.fires[end] > 0 ? end : this.fires[1] > 0 ? 1 : -1; }
  pump(dt) { for (const s of BOWS) { const p = this.pumpsAt(s); if (p < 0) continue; this.fires[p] = Math.max(0, this.fires[p] - PUMP.water * dt); this.tally['pump' + s] = (this.tally['pump' + s] || 0) + dt; if (!this.fires[p]) this.event({ k: 'out', part: p, who: s }); } }
  rock() {
    const n = s => this.foes.filter(e => !ENEMIES[e.k].fly && Math.sign(e.x) === s).length + (this.pack?.side === s || this.scent?.side === s ? 9 : 0), gap = n(1) - n(-1), quiet = gap ? -Math.sign(gap) : pick([1, -1]);
    const side = Math.random() < ROCKS.quietSide ? quiet : -quiet; this.rocks.push({ id: this.nextId++, x: side * WOLVES.startsAt, v: side > 0 ? ROCKS.ahead : ROCKS.behind });
  }
  roll(dt) {
    for (const r of this.rocks) {
      r.x -= Math.sign(r.x) * r.v * dt; if (Math.abs(r.x) > ROCKS.hitsAt) continue; r.gone = true;
      const part = Math.random() < ROCKS.middleChance ? 1 : pick([0, 2]); this.event({ k: 'bump', part }); this.damage(part, this.practice ? PRACTICE.rockDamage : ROCKS.damage, 'rocks');
      if (Math.random() < (this.open('fire') ? ROCKS.lanternLater : ROCKS.lantern)) this.ignite(part); for (const s of BOWS) this.wound(s, SHOOTER.rock);
    }
    this.rocks = this.rocks.filter(r => !r.gone);
  }
  choose() { let q = Math.random(); for (const [k, n] of Object.entries(this.plan.mix)) if ((q -= n) < 0) return k; return 'w'; }
  /* from the armored nights on, packs bring armor with them */
  /* wisps and archers go to whichever side has fewer of them */
  lone(k) { const n = s => this.foes.filter(e => e.k === k && Math.sign(e.x) === s).length, gap = n(1) - n(-1); return gap ? -Math.sign(gap) : pick([1, -1]); }
  packKind(k) { return this.night >= UNLOCK.armor && k % 4 === 1 ? 'a' : 'w'; }
  spawn(k, side = Math.random() < .5 ? -1 : 1, off = 0) {
    const K = ENEMIES[k], e = { id: this.nextId++, k, x: side * (WOLVES.startsAt + off), y: 0, hp: Math.round(K.health * NIGHTS.tougher[this.night - 1] * ROADS[this.level].tougher * 10) / 10, v: K.speed * rand(.86, 1.16) + (this.night - 1) * NIGHTS.faster, st: 'run', b: 0, chill: 0 };
    if (k === 'b') { e.y = rand(190, 235); e.st = 'in'; e.tx = rand(-50, 50); e.lit = this.level > 0 || Math.random() < SPARKS.flamingBats; } if (k === 'i') { e.y = rand(130, 195); e.x = side * 480; e.st = 'in'; e.home = [side * rand(...WISPS.stays), e.y]; e.age = rand(0, 6); } if (k === 's') { e.x = side * 455; e.home = [side * rand(...ARCHERS.stays), 0]; } if ('wd'.includes(k) && this.level > 0 && Math.random() < EMBERS) e.lit = true;
    if (!K.fly && Math.random() < this.bubbling) { e.sh = pick([1, 2, 3].filter(b => this.canMake(b))); e.fade = 0; } this.foes.push(e); return e;
  }
  get bubbling() { const n = BUBBLES.chance; return this.level > 2 ? WITCHING * n[Math.max(2, this.night - 1)] * (this.night > 1) : n[this.night - 1]; }
  /* something thrown or shot: it flies to its mark in a set time, and can be shot down on the way */
  throw(k, from, x, y, over, flight, part) { this.foes.push({ id: this.nextId++, k, x: from.x, y: from.y, hp: ENEMIES[k].health, st: 'fly', v: 0, b: 0, chill: 0, age: 0, flight, from: [from.x, from.y], to: [x, y], over, part }); }
  foe(e, dt) {
    const K = ENEMIES[e.k], side = Math.sign(e.x) || 1; if (e.chill > 0) e.chill -= dt; if (e.sh && (e.fade += dt) > BUBBLES.lasts) e.sh = 0; const q = dt * (this.frost > 0 ? BREW.frost.slow : 1) * (e.chill > 0 ? e.slow ?? .5 : 1);
    if (e.k === 's') { this.archer(e, side, q); return; }
    if (K.shot) { this.flying(e, q); return; }
    if (!K.fly) {
      if (e.st === 'run') { e.x -= side * e.v * q; if (Math.abs(e.x) <= WOLVES.bitesAt + (e.id % 4) * 13) { e.st = 'bite'; e.b = K.every * .6; } }
      else if ((e.b -= q) <= 0) { e.b = K.every; const part = side > 0 ? 2 : 0, s = side > 0 ? 'front' : 'back'; this.event({ k: 'bite', w: e.id, part }); this.damage(part, K.bite, e.k); this.spark(part, e); if (K.shakes) this.damage(1, K.shakes, e.k); this.wound(s, e.k === 'd' ? SHOOTER.direBite : SHOOTER.bite); const th = this.has(s, 'thorns'); if (th) this.strike(e, th, s); }
    } else if (e.k === 'b') {
      if (e.st === 'in') { e.x += clamp(e.tx - e.x, -e.v * q, e.v * q); e.y += (215 - e.y) * q; if (Math.abs(e.x - e.tx) < 3) { e.st = 'hover'; e.b = rand(...K.hover); } }
      else if (e.st === 'hover') { e.y += (215 - e.y) * q * 3; if ((e.b -= q) <= 0) e.st = 'dive'; }
      else if (e.st === 'dive') { e.y -= K.dive * q; if (this.ward > 0 && e.y <= 190) { this.event({ k: 'dome', x: r1(e.x), y: 190 }); this.strike(e, 99); } else if (e.y <= 140) { e.y = 140; this.event({ k: 'bite', w: e.id, part: 1 }); this.damage(1, K.bite, 'b'); if (!this.tonight.nets) this.spark(1, e); const have = this.stash.flatMap((n, k) => n > 0 ? [k] : []); if (this.open('steal') && !this.tonight.nets && have.length && Math.random() < .5) { e.got = pick(have); this.stash[e.got]--; e.st = 'flee'; this.event({ k: 'steal', l: e.got }); } else { e.st = 'rise'; e.tx = rand(-50, 50); } } }
      else if (e.st === 'rise') { e.y += 170 * q; if (e.y > 210) { e.st = 'in'; } }
      else { e.x += (e.tx < 0 ? -1 : 1) * e.v * .8 * q; e.y += 26 * q; if (Math.abs(e.x) > 470) e.hp = 0; }
    } else if (e.k === 'i') {
      e.age += q; const x = e.home[0] + (e.st === 'in' ? 0 : Math.sin(e.age * .9) * 30), y = e.home[1] + Math.sin(e.age * 1.7) * 14; e.x += clamp(x - e.x, -e.v * q, e.v * q); e.y += clamp(y - e.y, -90 * q, 90 * q);
      if (e.st === 'in') { if (Math.abs(x - e.x) < 4) { e.st = 'hover'; e.b = WISPS.first; } }
      else if ((e.b -= q) <= 0) { e.b = rand(...WISPS.every); const part = Math.random() < .5 ? 1 : side > 0 ? 2 : 0; this.throw('f', e, (part - 1) * 73, 72, 42, WISPS.flight, part); this.event({ k: 'throw', x: r1(e.x), y: r1(e.y) }); }
    } else {
      e.age += q; e.x += (Math.sin(e.age * .42) * 235 - e.x) * Math.min(1, q * 1.5); e.y += (174 + Math.sin(e.age * 1.3) * 14 - e.y) * Math.min(1, q * 1.5);
      if ((e.b -= q) <= 0) { e.b = K.every * (e.hp < K.health / 2 ? .75 : 1); const part = e.x < -45 ? 0 : e.x > 45 ? 2 : 1; e.turn = (e.turn + 1) % 4; if (e.turn === 1) { this.spawn('b', side); this.spawn('b', -side); this.event({ k: 'call' }); } else if (e.turn === 3) { if (!(this.ward > 0)) this.ignite(part); } else if (this.ward > 0) this.event({ k: 'dome', x: r1(e.x), y: r1(e.y) }); else { this.event({ k: 'claw', part, x: r1(e.x), y: r1(e.y) }); this.damage(part, K.bite, 'v'); } }
    }
  }
  archer(e, side, q) {
    if (e.st === 'run') { e.x -= side * e.v * q; if (Math.abs(e.x) <= Math.abs(e.home[0])) { e.st = 'stand'; e.b = ARCHERS.waits * .5; } return; }
    if ((e.b -= q) > 0) return; const s = side > 0 ? 'front' : 'back';
    if (e.st === 'stand') { e.st = 'draw'; e.b = ARCHERS.draws; this.event({ k: 'draw', x: r1(e.x), y: 40 }); return; }
    e.st = 'stand'; e.b = ARCHERS.waits * rand(.8, 1.3); this.throw('r', { x: e.x - side * 14, y: 46 }, side * 92, 152, 34, ARCHERS.flight, s); this.event({ k: 'loose', x: r1(e.x), y: 46 });
  }
  flying(e, q) {
    e.age += q; const k = Math.min(1, e.age / e.flight); e.x = e.from[0] + (e.to[0] - e.from[0]) * k; e.y = e.from[1] + (e.to[1] - e.from[1]) * k + Math.sin(k * Math.PI) * e.over; if (k < 1) return; e.hp = 0;
    if (this.ward > 0) { this.event({ k: 'dome', x: r1(e.x), y: r1(e.y) }); return; }      // fireballs and arrows burst on the ward
    if (e.k === 'f') { this.event({ k: 'splash', part: e.part, x: r1(e.x), y: r1(e.y) }); this.damage(e.part, WISPS.damage, 'fire'); if (this.phase === 'ride' && Math.random() < WISPS.lights) this.ignite(e.part); return; }
    if (this.down[e.part] > 0 || this.ward > 0) return; this.event({ k: 'arrow', who: e.part }); this.wound(e.part, ARCHERS.hurts);
  }
  roads(dt) {
    const at = this.practice ? PRACTICE : FORK; if (this.roadT > 0 && (this.roadT -= dt) <= 0) this.road = this.roadT = 0; if (!this.open('forks') || this.night === UNLOCK.boss) return;
    if (!this.fork && this.t >= at.warnAt && this.t < at.choiceAt) { this.fork = { id: this.nextId++, lit: false, solved: false }; this.event({ k: 'fork' }); }   // every fork has its own puzzle; spells are the ones that wait
    if (this.fork && this.t >= at.choiceAt) { this.road = this.fork.solved ? 1 : 2; this.roadT = this.practice ? 15 : FORK.lasts; this.fork = null; this.event({ k: 'road', safe: this.road === 1 ? 1 : 0 }); }
  }
  practiceStep(dt) {
    if (this.solo && this.t > this.callAt) { this.callAt = this.t + RUNES.practice; if (this.charge < SPELLS.holds) this.rune(pick(BOWS), this.recipe[this.gotRunes]); }
    if (this.t > this.lootAt) { this.lootAt = this.t + PRACTICE.lootEvery; const q = Math.random(), k = this.stash[2] < 1 && Math.random() < .3 ? 2 : q < .48 ? 0 : q < .9 ? 1 : 2; if (this.stash[k] < 20) { this.stash[k]++; this.event({ k: 'grab', x: Math.random() < .5 ? -190 : 190, y: 34, l: k }); } }
    if (this.t > this.rockAt) { this.rockAt = this.t + PRACTICE.rockEvery * rand(.7, 1.3); this.rock(); if (this.solo) this.wound(pick(BOWS), 10); } this.roll(dt);
    if (this.t > this.fireAt) { this.fireAt = this.t + PRACTICE.fireEvery; this.ignite(Math.random() * 3 | 0); }
    if (this.solo) for (const s of BOWS) for (let k = 1; k < 4; k++) if (this.ammo[s][k] > 0 && Math.random() < dt * .12) this.ammo[s][k]--;
    if (this.t >= PRACTICE.length) this.rest();
  }

  /* the camp between nights: one artifact and one job each */
  /* silver nobody has promised to an artifact they picked */
  spare(but) { return this.stash[0] - ALL.reduce((n, s) => n + (s !== but && ARTIFACTS[this.offers[s]?.[this.chosen[s]]]?.silver || 0), 0); }
  offer(seat, old = []) { let can = forSeat(seat).filter(k => this.has(seat, k) < ARTIFACTS[k].most && !(ARTIFACTS[k].silver > this.stash[0]) && !((k === 'recruit' || k === 'master') && this.dwarves.length >= 10)), out = []; if (can.filter(k => !old.includes(k)).length >= 3) can = can.filter(k => !old.includes(k)); while (out.length < 3 && can.length) out.push(can.splice(Math.random() * can.length | 0, 1)[0]); return out; }
  rest() { this.phase = 'rest'; this.foes = []; this.loot = []; this.rocks = []; this.fires = [0, 0, 0]; this.fork = null; this.hp = this.hp.map(h => Math.min(this.most, h + REST.mends)); this.restT = REST.seconds; this.offers = {}; this.chosen = {}; this.jobs = {}; this.ready = {}; this.goT = null; for (const s of ALL) this.offers[s] = this.offer(s); this.stock(); this.event({ k: 'rest' }); }
  gain(seat, id) {
    if (!ARTIFACTS[id]) return; this.arts[seat].push(id); if (ARTIFACTS[id].silver) this.stash[0] = Math.max(0, this.stash[0] - ARTIFACTS[id].silver);
    if (id === 'recruit') this.join(3, [1, 1, 1], 2); if (id === 'master') { const t = Math.random() * 3 | 0; this.join(t, [0, 1, 2].map(k => k === t ? 3 : 1), t); } if (id === 'bands') this.hp = this.hp.map(h => h + 25);
  }
  /* What is for sale tonight: one thing of each kind, and not what was here last night. Plating goes on the part that was hurt most, and training to the dwarf with the most to learn where he stands. */
  stock() {
    const took = this.hurt.map((n, k) => n - this.hurtBefore[k]), bare = [0, 1, 2].filter(k => this.plates[k] < SHOP.plate.most), raw = this.dwarves.filter(d => d.stars[d.at] < 3);
    this.shop = { items: [], part: bare.length ? bare.reduce((a, k) => took[k] - this.plates[k] * 1e3 > took[a] - this.plates[a] * 1e3 ? k : a) : -1, dwarf: raw.length ? raw.reduce((a, d) => d.stars[d.at] < a.stars[a.at] ? d : a).id : 0 };
    this.shop.items = Object.keys(LASTS).map(l => { const all = Object.keys(SHOP).filter(k => SHOP[k].lasts === l && this.fits(k)), fresh = all.filter(k => !this.lastSold.includes(k)); return pick(fresh.length ? fresh : all); }); this.lastSold = [...this.shop.items];
  }
  /* would it do anything? */
  fits(k) { return k === 'plate' ? this.shop.part >= 0 : k === 'master' ? this.shop.dwarf > 0 : k === 'storm' ? this.charge < SPELLS.holds : !(this.kept[k] >= SHOP[k].most); }
  sells(j) { const k = this.shop.items[j]; return j === SAVE || (!!SHOP[k] && this.spare() >= SHOP[k].cost && !!this.fits(k)); }
  /* silver just went, so a vote for something that costs too much now is taken back */
  recount() { for (const s of ALL) if (this.jobs[s] != null && !this.sells(this.jobs[s])) { delete this.jobs[s]; this.ready[s] = false; } }
  buy(j) { const k = this.shop.items[j]; if (j === SAVE || !this.sells(j)) return; this.stash[0] -= SHOP[k].cost; this.supply(k); this.bought = { k: 'bought', of: k, part: k === 'plate' ? this.shop.part : null }; }
  supply(k) {
    const J = SHOP[k]; if (J.lasts === 'night') { this.coming[k] = 1; return; } if (J.lasts === 'run') this.kept[k] = (this.kept[k] || 0) + 1;
    if (k === 'repair') { this.hp = this.hp.map(() => this.most); this.fizzles = J.fizzles; }
    else if (k === 'crate') { const n = this.practice ? 9 : this.night + 1; for (const s of BOWS) for (const b of [1, ...(n >= UNLOCK.ammo ? [2] : []), ...(n >= UNLOCK.fireBolts ? [3] : [])]) this.ammo[s][b] = Math.min(FORGE.most, this.ammo[s][b] + J.bolts); }
    else if (k === 'trader') { this.stash[1] += J.herbs; this.stash[2] += J.moons; } else if (k === 'storm') this.charge = Math.min(SPELLS.holds, this.charge + 1);
    else if (k === 'plate') this.plates[this.shop.part]++; else if (k === 'walls') this.hp = this.hp.map(h => h + J.health);
    else if (k === 'master') { const d = this.dwarves.find(d => d.id === this.shop.dwarf); if (d) { d.stars[d.at] = 3; d.xp[d.at] = 0; } }
  }
  choices(seat, i, was) {
    // nothing counts until the wagon sets off, so a pick can be changed right up to then. Changing one means saying ready again
    if (i.rolls > was.rolls && this.spare(seat) >= REST.reroll) { this.stash[0] -= REST.reroll; this.offers[seat] = this.offer(seat, this.offers[seat]); delete this.chosen[seat]; this.ready[seat] = false; this.event({ k: 'reroll', who: seat }); this.recount(); return; }
    const want = ARTIFACTS[this.offers[seat][i.choose[1]]];
    if (i.choose[0] > was.choose[0] && want && this.spare(seat) >= (want.silver || 0) && this.chosen[seat] !== i.choose[1]) { this.chosen[seat] = i.choose[1]; this.ready[seat] = false; this.recount(); }
    if (i.job[0] > was.job[0] && this.sells(i.job[1]) && this.jobs[seat] !== i.job[1]) { this.jobs[seat] = i.job[1]; this.ready[seat] = false; }
    if (i.ready[0] > was.ready[0]) this.ready[seat] = i.ready[1] === 1 && this.picked(seat);
  }
  picked(s) { return (this.chosen[s] != null || !this.offers[s].length) && this.jobs[s] != null; }
  restStep(dt) {
    this.restT -= dt; this.goT = ALL.every(s => !this.here[s] || this.ready[s]) ? (this.goT ?? REST.setOff) - dt : null; if (this.restT > 0 && (this.goT ?? 1) > 0) return;
    // the shop first, while it can still see what is promised, then everyone's artifact. Silver is never spent for someone who did not choose
    this.bought = null; this.buy(elected(ALL.map(s => this.jobs[s] ?? -1)));
    campNote(this, this.bought); for (const s of ALL) { const free = this.offers[s].filter(k => !ARTIFACTS[k].silver), id = this.offers[s][this.chosen[s]] || (free.length ? pick(free) : ''); this.gain(s, id); }
    if (!this.practice) this.night++; else this.night = 1; this.rockAt = 5; this.ride(); if (this.practice) this.rockAt = 5; if (this.bought) this.event(this.bought); this.bought = null;
  }
  state(seats) {
    const T = this.practice ? PRACTICE : FORK;
    return {
      ph: this.phase, pz: this.paused ? 1 : 0, p: this.practice ? 1 : 0, d: r1(this.dist), hp: this.hp.map(r1), mx: this.most, aim: [this.aim.front, this.aim.back], n: this.night, lv: this.level, nt: r1(this.t), st: r1(this.storyT), ar: ALL.map(s => this.arts[s]),
      e: this.foes.map(e => [e.id, e.k, r1(e.x), r1(e.y), e.hp > 0 ? Math.max(.1, r1(e.hp)) : 0, (e.st === 'bite' || e.st === 'dive' ? 1 : 0) + (e.chill > 0 ? 2 : 0) + (e.got != null ? 4 : 0) + (e.lit ? 8 : 0) + (e.st === 'draw' ? 16 : 0), ENEMIES[e.k].fly || (e.k === 's' && e.st !== 'run') ? 0 : Math.round(e.v * (this.frost > 0 ? BREW.frost.slow : 1) * (e.chill > 0 ? e.slow ?? .5 : 1)), e.sh || 0]),
      l: this.loot.map(l => [l.id, l.k, r1(l.x), l.y, r1(l.t)]), rk: this.rocks.map(r => [r.id, r1(r.x), r.v]), s: this.stash, am: [this.ammo.front, this.ammo.back], fi: this.fires.map(r1), pk: this.pack ? this.pack.side : 0, sc: this.scent ? [this.scent.of, r1(this.scent.left), this.scent.side, this.scentSize()] : null,
      dw: this.dwarves.map(d => [d.id, d.trade, d.at, d.slot, r1(Math.max(0, d.busy)), ...d.stars, ...d.xp.map((x, k) => d.stars[k] >= 3 ? 1 : Math.round(x / DWARVES.learn[d.stars[k]] * 100) / 100)]), ab: this.able.map(n => Math.round(n * 1000) / 1000), br: this.braced.map(r1), pl: this.plates, fz: this.fizzles, sup: this.crate ? [this.crate.id, r1(this.crate.x), ...this.crate.left] : null, pu: BOWS.map(s => this.pumpsAt(s)), kp: this.kept, tn: this.tonight, en: BOWS.map(s => Math.round(this.energy[s] * 100) / 100), cr: [this.crew.front, this.crew.back].map(Math.round), dn: [r1(this.down.front), r1(this.down.back)],
      bo: [r1(this.haste), r1(this.frost), r1(this.ward), r1(this.swift)], fk: this.fork ? [this.fork.id, this.fork.lit ? 1 : 0, this.fork.solved ? 1 : 0, r1(T.choiceAt - this.t)] : null, rd: [this.road, r1(this.roadT)], rn: this.sky.map(u => [u.id, u.k, r1(u.x), r1(u.y)]), rc: [...this.recipe, this.gotRunes], ch: this.charge,
      rs: this.phase === 'rest' ? { t: Math.ceil(Math.max(0, Math.min(this.restT, this.goT ?? 99))), rd: ALL.map(s => this.ready[s] ? 1 : 0), of: ALL.map(s => this.offers[s]), got: ALL.map(s => this.chosen[s] ?? -1), job: ALL.map(s => this.jobs[s] ?? -1), sh: [this.shop.part, this.shop.dwarf, this.spare(), this.shop.items] } : null, over: this.over, ev: this.events.map(({ at, ...e }) => e), seats,
    };
  }
}

export function endText(o) {
  if (o.won) return { title: 'Thank you for playing', text: 'The spark is home, and the mountain is warm again. The wagon is ready whenever you are.' };
  const why = { rocks: 'broke on the rocks', fire: 'burned down', w: 'was torn apart by wolves', d: 'was smashed by a dire wolf', a: 'was broken by armored wolves', b: 'was picked apart by bats', v: 'was destroyed by the vampire lord' }[o.why] || 'gave way';
  return { title: 'The spark went out', text: `The ${['back', 'middle', 'front'][o.part] || 'wagon'} ${why} on night ${num(o.night, 1)}${o.left > 0 && o.night < UNLOCK.boss ? `, with ${o.left} seconds left` : ''}.` };
}
