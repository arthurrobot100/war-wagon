// Bots: they fill empty places in the crew. A bot plays through the same inputs as a person, and sees only what a player's screen would show.
import { SHOP, SAVE } from './shop.js';
import { BOW, BREW, FORGE, HOOK, REPAIR, SCENT, SPELLS, ENEMIES, DWARVES, REST, RUNES } from './rules.js';
import { View } from './view.js';
import { emptyInput, nextCount, clamp, elected } from './world.js';

/* react: seconds to notice something new. wobble: how far off the aim is. pause: extra seconds between shots. taps, gems and rune: how quick the keeper is */
export const SKILLS = [
  { name: 'Rookies', react: .5, wobble: .07, pause: .45, taps: 3.2, gems: .75, rune: 34, turn: 5 },
  { name: 'Steady', react: .38, wobble: .05, pause: .28, taps: 3.7, gems: .88, rune: 29, turn: 6 },
  { name: 'Sharpshooters', react: .28, wobble: .036, pause: .16, taps: 4.2, gems: 1.05, rune: 24, turn: 7 },
];
const LIKES = { bow: ['string', 'head', 'twin', 'cold', 'wind'], keeper: ['tea', 'hammer', 'bands', 'recruit', 'whet', 'bottle'] };
const noise = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;

export class Bot {
  constructor(seat, skill = 1) { this.seat = seat; this.skill = SKILLS[skill] || SKILLS[1]; this.input = emptyInput(); this.view = new View(seat); this.side = seat === 'front' ? 1 : -1; this.ready = this.hookReady = 0; this.mark = null; this.think = 0; this.err = 0; this.gems = this.tapT = this.work = this.moveT = this.restT = this.wanderT = this.castT = this.useT = 0; this.spent = false; this.solving = ''; }
  /* called at the host's own pace, with the same update everyone else gets */
  step(dt, state) {
    const v = this.view; v.apply(state); if (v.paused) return; v.news.length = v.heard.length = v.struck.length = v.booms.length = 0; v.step(dt, this.input);
    if (v.phase === 'rest') { this.camp(dt); return; } this.restT = 0; this.rolled = false; if (v.phase !== 'ride') return;
    if (this.seat === 'inside') this.keep(dt); else this.shoot(dt);
  }
  camp(dt) {
    const v = this.view, r = v.rest, me = v.mine; if (!r) return; this.restT += dt; if (this.restT < 2.5) return;
    if (r.got[me] < 0 && r.of[me].length) { const like = LIKES[this.seat === 'inside' ? 'keeper' : 'bow'], best = r.of[me].findIndex(a => like.includes(a)); if (best < 0 && !this.rolled && v.stash[0] >= REST.reroll + 6) { this.rolled = true; this.input.rolls++; this.restT = 1; return; } this.input.choose = [nextCount(), best < 0 ? 0 : best]; this.restT = 1.5; }
    else {
      // a bot votes with the people, once they all have. A crew of bots makes up its own mind
      const folk = ['front', 'back', 'inside'].map((s, i) => v.seats[s]?.on && !v.seats[s].bot ? i : -1).filter(i => i >= 0), votes = [0, 1, 2].map(i => folk.includes(i) ? r.job[i] : -1); if (folk.some(i => votes[i] < 0)) return;
      const low = Math.min(...v.hp) < v.most * .5, sells = k => SHOP[r.items[k]] && r.spare >= SHOP[r.items[k]].cost + 5, want = folk.length ? elected(votes) : low && r.items[0] === 'repair' && sells(0) ? 0 : [2, 1, 0].find(sells) ?? SAVE;
      if (r.job[me] !== want) { this.input.job = [nextCount(), want]; this.restT = 1.5; return; }
    }
    if (r.got[me] >= 0 && !r.ready[me]) { this.input.ready = [nextCount(), 1]; this.restT = 1.5; }
  }

  /* a crossbow */
  aimAt(x, y, vx, speed, drop) {      // where to point so the bolt and the target meet
    const s = this.side; let t = .5, a = 0; for (let k = 0; k < 5; k++) { const dx = (x + vx * t - s * 88) * s, dy = y - 140 + .5 * drop * t * t; a = Math.atan2(dy, dx); t = Math.max(.05, (Math.hypot(dx, dy) - 30) / speed); }
    if (a < BOW.lowest) a = a < -Math.PI / 2 - .2 ? BOW.highest : BOW.lowest; return [clamp(a, BOW.lowest, BOW.highest), t];
  }
  worth(e) {                          // lower is more urgent
    const s = this.side, d = Math.abs(e.x); if (e.k === 'v') return 210; if (e.k === 'b') return d > 330 ? 999 : e.carrying ? 90 : 165; if (e.k === 'i') return e.x * s > 0 && d < 400 ? 225 : 999; if (e.k === 's') return e.x * s > 0 && d < 400 ? e.drawing ? 165 : 235 : 999; if (e.k === 'f' || e.k === 'r') return e.x * s > 0 && d > 135 ? 245 : 999; if (Math.sign(e.x) !== s || d > 410) return 999; return d - (e.biting ? 60 : 0);
  }
  shoot(dt) {
    const v = this.view, inp = this.input; this.ready -= dt; this.hookReady -= dt; if (v.down[v.mine] > 0) { this.mark = null; return; }
    // look around now and then, and pick what matters most
    if ((this.think -= dt) <= 0 || !v.foes.get(this.mark?.id) || this.mark.hp <= 0) {
      let best = null, score = 900; for (const e of v.foes.values()) { if (e.hp <= 0) continue; const w = this.worth(e) + (e === this.mark ? -25 : 0) + (e.sh && !(v.ammo[v.mine][e.sh] > 0) ? 500 : 0); if (w < score) { score = w; best = e; } }
      if (best !== this.mark) { this.mark = best; this.ready = Math.max(this.ready, this.skill.react * (.6 + Math.random() * .8)); } this.think = .3; this.err = noise() * this.skill.wobble * 2.1;
    }
    const end = this.seat === 'front' ? 2 : 0, wet = v.fires[end] > 0 ? end : v.fires[1] > 0 ? 1 : -1;
    const near = [...v.foes.values()].filter(e => e.hp > 0 && !ENEMIES[e.k].fly && Math.sign(e.x) === this.side && Math.abs(e.x) < 235).length;
    inp.pump = wet >= 0 && !near && !(this.mark && (this.mark.st === 'dive' || this.worth(this.mark) < 170)) ? 1 : 0; if (inp.pump) return;      // a quiet moment and a fire: man the pump
    if (this.hookReady <= 0 && !v.hook) {
      const c = v.crate; if (c && c.left[v.mine] > 0 && c.x * this.side > 75 && Math.abs(c.x) < 380 && near < 3 && Math.random() < dt * 2.4) { v.throwHook(c.x - 14 + noise() * 12, 18 + noise() * 8); this.hookReady = HOOK.reload + .5; this.ready = Math.max(this.ready, .3); return; }
      const stone = near < 3 && v.sky.find(u => u.k === v.callRune && u.x * this.side > 130 && Math.abs(u.x) < 365); if (stone && Math.random() < dt * 1.1) { v.throwHook(stone.x, stone.y, stone.id); this.hookReady = HOOK.reload + .6; this.ready = Math.max(this.ready, .3); return; }
      const rock = v.rocks.find(r => Math.sign(r.x) === this.side && Math.abs(r.x) < 370 && Math.abs(r.x) > 150), loot = near < 4 && v.loot.find(l => Math.sign(l.x) === this.side && Math.abs(l.x) < 370);
      if (rock && Math.random() < dt * 3.2) { const x = rock.x - Math.sign(rock.x) * rock.v * .22; v.throwHook(x + noise() * 14, 16 + noise() * 10); this.hookReady = HOOK.reload + .45; this.ready = Math.max(this.ready, .3); }
      else if (loot && Math.random() < dt * 2.6) { v.throwHook(loot.x + noise() * 16, loot.y + noise() * 12); this.hookReady = HOOK.reload + .45; this.ready = Math.max(this.ready, .3); }
    }
    const e = this.mark; if (!e) return; const K = ENEMIES[e.k], tall = K.fly ? 0 : e.k === 's' ? 34 : 22 * K.big, vx = e.k === 'v' ? 0 : e.k === 'b' ? (Math.abs(e.x) > 60 ? -Math.sign(e.x) * (e.v || 0) * .9 : 0) : K.shot ? -Math.sign(e.x) * 95 : e.k === 'i' ? 0 : e.biting || e.k === 's' ? -Math.sign(e.x) * (e.v || 0) : -Math.sign(e.x) * (e.v || 60);
    const [a] = this.aimAt(e.x, e.y + tall, vx, BOW.boltSpeed, BOW.gravity), goal = clamp(a + this.err, BOW.lowest, BOW.highest); inp.aim += clamp(goal - inp.aim, -this.skill.turn * dt, this.skill.turn * dt);
    if (this.ready > 0 || Math.abs(goal - inp.aim) > .05) return;
    const ammo = v.ammo[v.mine], crowd = [...v.foes.values()].filter(o => o !== e && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) < BOW.splash).length;
    if (v.energy < .32) this.spent = true; else if (v.energy > .85) this.spent = false; const hard = e.k === 'd' || e.k === 'a' || e.k === 'v', close = !K.fly && Math.abs(e.x) < 230;
    if (e.sh && !(ammo[e.sh] > 0)) return;
    const use = e.sh ? e.sh : ammo[3] > 0 && (crowd > 1 || e.k === 'v') ? 3 : ammo[2] > 0 && !e.cold && (e.k === 'd' || e.k === 'a' || (close && ammo[1] < 1)) ? 2 : ammo[1] > 0 && (hard || e.k === 's' || (!K.fly && (close || this.spent || ammo[1] > 14))) ? 1 : 0;
    if (!use && this.spent && !(close && e.biting)) return;      // catch his breath
    v.use = inp.use = use;
    v.fire(inp.aim); inp.shots++; this.err = noise() * this.skill.wobble * 2.1; this.ready = BOW.reload * BOW.string ** v.has('string') * (v.haste > 0 ? BREW.haste.reload : 1) + this.skill.pause * Math.random() * 1.6;
  }

  /* the keeper: one pair of hands, so repairs, potions and runes have to share */
  keep(dt) {
    const v = this.view, inp = this.input, low = Math.min(...v.hp), hot = Math.max(...v.fires), busy = hot > 0 || low < v.most * .8, foes = [...v.foes.values()].filter(e => e.hp > 0).length;
    if (busy && (this.tapT += dt * this.skill.taps) >= 1) { this.tapT--; const worst = v.hp.indexOf(low), fire = v.fires.indexOf(hot); let part = low < 30 && !(v.fires[worst] > 0) ? worst : hot > 0 ? fire : worst; if (Math.random() < .08) part = Math.random() * 3 | 0; if (v.fires[part] > 0 || v.hp[part] < v.most) inp.taps[part]++; }
    let hands = dt * (busy ? .4 : 1);
    // the fork puzzle, then moonstones to help the spells along
    const f = v.fork, job = f && !f.solved && (f.lit || v.stash[2] > 0) ? 'f' + f.id : '';
    if (f && !f.lit && !f.solved && v.stash[2] > 0) inp.light = f.id;
    if (job !== this.solving) { this.solving = job; this.work = 0; }
    if (job) { this.work += hands; hands = 0; if (f.lit && this.work > this.skill.rune * (.85 + (f.id % 10) * .03)) inp.solved = f.id; }
    if (v.callRune >= 0 && v.stash[2] >= RUNES.fill + (v.open('forks') && !v.boss ? 1 : 0) && (this.castT -= dt) <= 0) { inp.fills++; this.castT = 2; }
    // potions
    this.gems = Math.min(this.full, this.gems + hands * this.skill.gems); this.burstT = (this.burstT || 0) - hands;
    if (this.burstT <= 0 && this.gems < this.full * .6 && v.stash[1] >= v.limit(1) - 3) { inp.bursts++; this.gems = Math.min(this.full, this.gems + 11); this.burstT = 2.5; }
    if (this.gems >= this.full && v.stash[1] >= BREW.herbs) { const spare = v.stash[1] >= v.limit(1) - 1, bubbled = [...v.foes.values()].filter(e => e.sh && e.hp > 0).length, k = low < 55 || bubbled > 2 ? 0 : hot > 4 || foes > 8 ? 2 : foes > 5 ? 1 : spare ? low < v.most * .9 ? 0 : 1 : -1; if (k >= 0) { inp.brew[k]++; this.gems = 0; } }
    // spells are cast when they will help
    if ((this.wanderT -= dt) <= 0) {
      this.wanderT = .8; const boss = v.boss; const list = [...v.foes.values()].filter(e => e.hp > 0), air = list.filter(e => ENEMIES[e.k].fly).length, ground = list.length - air; if (v.charge && (ground > 6 || boss)) inp.casts[1]++; else if (v.charge && !(v.ward > 0) && air > 4) inp.casts[0]++; else if (v.charge && (v.stash[0] > 6 || low < 60)) inp.casts[2]++;
      if (v.scent?.of === 2 && v.stash[2] <= v.limit(2) + 6) inp.buys++;
      const least = k => Math.min(v.ammo[0][k], v.ammo[1][k]); const lack = [...v.needs(0), ...v.needs(1)].find(k => v.canMake(k) && v.stash[0] >= FORGE.costs[k]); inp.make = lack ? lack : least(1) < 10 ? 1 : v.canMake(3) && v.stash[0] >= FORGE.costs[3] && least(3) < 20 ? 3 : least(1) < 24 ? 1 : v.canMake(2) && least(2) < 8 ? 2 : least(1) < 30 ? 1 : v.canMake(3) ? 3 : 1;
    }
    // the dwarves' abilities: each one takes a look and a tap
    if ((this.useT -= dt) <= 0) {
      this.useT = .5 + this.skill.react * 2; const crew = Math.min(...v.crew), down = v.down.some(d => d > 0), can = [v.stash[0] >= FORGE.costs[inp.make] && Math.min(v.ammo[0][inp.make], v.ammo[1][inp.make]) < FORGE.most - 6, down || crew < 62 || (crew < 85 && Math.min(...v.energies) < .3), low < v.most * .66 || (hot > 6 && low < v.most * .85)], k = [2, 1, 0].find(k => v.able[k] >= 1 && can[k]);
      if (k != null) inp.uses[k]++;
    }
    // dwarves go where the need is
    if ((this.moveT -= dt) <= 0) {
      this.moveT = 5; const n = [0, 1, 2].map(k => v.dwarves.filter(d => d.at === k).length), hurt = Math.min(...v.crew) < 60, want = low < v.most * .5 && n[2] < 3 ? 2 : hurt && n[1] < 2 ? 1 : v.stash[0] > 8 && n[0] < 2 ? 0 : n[2] < 2 ? 2 : -1;
      if (want >= 0) { const d = v.dwarves.filter(d => d.at !== want && !(d.busy > 0) && n[d.at] > 1 && v.able[d.at] < 2).sort((a, b) => b.stars[want] - a.stars[want])[0], slot = [0, 1, 2, 3].find(k => !v.dwarves.some(o => o.at === want && o.slot === k)); if (d && slot != null) inp.moves = [[nextCount(), d.id, want, slot]]; }
    }
  }
  get full() { return BREW.gems - 6 * this.view.has('bottle', 2); }
}
