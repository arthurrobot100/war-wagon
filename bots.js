// Bots: they fill empty places in the crew. A bot plays through the same inputs as a person, and sees only what a player's screen would show.
import { BOW, BREW, HOOK, SHOOTER, REPAIR, SCENT, ENEMIES, DWARVES, REST } from './rules.js';
import { View } from './view.js';
import { emptyInput, nextCount, clamp } from './world.js';

/* react: seconds to notice something new. wobble: how far off the aim is. pause: extra seconds between shots. taps, gems and rune: how quick the keeper is */
export const SKILLS = [
  { name: 'Rookies', react: .5, wobble: .07, pause: .45, taps: 3.2, gems: .75, rune: 34, turn: 5 },
  { name: 'Steady', react: .38, wobble: .05, pause: .28, taps: 3.7, gems: .88, rune: 29, turn: 6 },
  { name: 'Sharpshooters', react: .28, wobble: .036, pause: .16, taps: 4.2, gems: 1.05, rune: 24, turn: 7 },
];
const LIKES = { bow: ['string', 'head', 'pierce', 'twin', 'magnet', 'cold'], keeper: ['tea', 'hammer', 'bands', 'recruit', 'whet', 'bottle'] };
const noise = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;

export class Bot {
  constructor(seat, skill = 1) { this.seat = seat; this.skill = SKILLS[skill] || SKILLS[1]; this.input = emptyInput(); this.view = new View(seat); this.side = seat === 'front' ? 1 : -1; this.ready = this.hookReady = 0; this.mark = null; this.think = 0; this.err = 0; this.gems = this.tapT = this.work = this.moveT = this.restT = this.wanderT = this.castT = 0; this.solving = ''; }
  /* called at the host's own pace, with the same update everyone else gets */
  step(dt, state) {
    const v = this.view; v.apply(state); if (v.paused) return; v.news.length = v.heard.length = v.struck.length = 0; v.step(dt, this.input);
    if (v.phase === 'rest') { this.camp(dt); return; } this.restT = 0; if (v.phase !== 'ride') return;
    if (this.seat === 'inside') this.keep(dt); else this.shoot(dt);
  }
  camp(dt) {
    const v = this.view, r = v.rest, me = v.mine; if (!r) return; this.restT += dt; if (this.restT < 2.5) return;
    if (r.got[me] < 0 && r.of[me].length) { const like = LIKES[this.seat === 'inside' ? 'keeper' : 'bow'], best = r.of[me].findIndex(a => like.includes(a)); this.input.choose = [nextCount(), best < 0 ? 0 : best]; this.restT = 1.5; }
    else if (r.job[me] < 0) { this.input.job = [nextCount(), Math.min(...v.hp) < v.most * .8 ? 0 : this.seat === 'inside' ? 3 : this.seat === 'front' ? 1 : 2]; this.restT = 1.5; }
  }

  /* a crossbow */
  aimAt(x, y, vx, speed, drop) {      // where to point so the bolt and the target meet
    const s = this.side; let t = .5, a = 0; for (let k = 0; k < 5; k++) { const dx = (x + vx * t - s * 88) * s, dy = y - 140 + .5 * drop * t * t; a = Math.atan2(dy, dx); t = Math.max(.05, (Math.hypot(dx, dy) - 30) / speed); }
    if (a < BOW.lowest) a = a < -Math.PI / 2 - .2 ? BOW.highest : BOW.lowest; return [clamp(a, BOW.lowest, BOW.highest), t];
  }
  worth(e) {                          // lower is more urgent
    const s = this.side, d = Math.abs(e.x); if (e.k === 'v') return 210; if (e.k === 'b') return d > 330 ? 999 : e.carrying ? 90 : 165; if (e.k === 'i') return d > 380 ? 999 : (e.x * s > -60 ? .55 : 1.3) * d + 20; if (Math.sign(e.x) !== s || d > 410) return 999; return d - (e.biting ? 60 : 0);
  }
  shoot(dt) {
    const v = this.view, inp = this.input; this.ready -= dt; this.hookReady -= dt; if (v.down[v.mine] > 0) { this.mark = null; return; }
    // look around now and then, and pick what matters most
    if ((this.think -= dt) <= 0 || !v.foes.get(this.mark?.id) || this.mark.hp <= 0) {
      let best = null, score = 900; for (const e of v.foes.values()) { if (e.hp <= 0) continue; const w = this.worth(e) + (e === this.mark ? -25 : 0); if (w < score) { score = w; best = e; } }
      if (best !== this.mark) { this.mark = best; this.ready = Math.max(this.ready, this.skill.react * (.6 + Math.random() * .8)); } this.think = .3; this.err = noise() * this.skill.wobble * 2.1;
    }
    const near = [...v.foes.values()].filter(e => e.hp > 0 && !ENEMIES[e.k].fly && Math.sign(e.x) === this.side && Math.abs(e.x) < 235).length;
    if (this.hookReady <= 0 && !v.hook) {
      const rock = v.rocks.find(r => Math.sign(r.x) === this.side && Math.abs(r.x) < 370 && Math.abs(r.x) > 150), loot = near < 4 && v.loot.find(l => Math.sign(l.x) === this.side && Math.abs(l.x) < 370);
      if (rock && Math.random() < dt * 3.2) { const x = rock.x - Math.sign(rock.x) * rock.v * .22; v.throwHook(x + noise() * 14, 16 + noise() * 10); this.hookReady = HOOK.reload + .45; this.ready = Math.max(this.ready, .3); }
      else if (loot && Math.random() < dt * 2.6) { v.throwHook(loot.x + noise() * 16, loot.y + noise() * 12); this.hookReady = HOOK.reload + .45; this.ready = Math.max(this.ready, .3); }
    }
    const e = this.mark; if (!e) return; const K = ENEMIES[e.k], tall = K.fly ? 0 : 22 * K.big, vx = e.k === 'v' ? 0 : e.k === 'b' ? (Math.abs(e.x) > 60 ? -Math.sign(e.x) * (e.v || 0) * .9 : 0) : e.biting ? 0 : -Math.sign(e.x) * (e.v || 60);
    const [a] = this.aimAt(e.x, e.y + tall, vx, BOW.boltSpeed, BOW.gravity), goal = clamp(a + this.err, BOW.lowest, BOW.highest); inp.aim += clamp(goal - inp.aim, -this.skill.turn * dt, this.skill.turn * dt);
    if (this.ready > 0 || Math.abs(goal - inp.aim) > .05) return;
    const ammo = v.ammo[v.mine], crowd = [...v.foes.values()].filter(o => o !== e && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) < BOW.splash).length;
    const use = ammo[3] > 0 && (crowd > 0 || e.k === 'v') ? 3 : ammo[2] > 0 && !e.cold && (e.k === 'd' || e.k === 'a') ? 2 : ammo[1] > 0 && (!K.fly || e.k === 'v') ? 1 : 0; v.use = inp.use = use;
    v.fire(inp.aim); inp.shots++; this.err = noise() * this.skill.wobble * 2.1; this.ready = BOW.reload * .85 ** v.has('string') * (v.haste > 0 ? BREW.haste.reload : 1) * (v.has('bond') && v.down[1 - v.mine] > 0 ? .5 : 1) + this.skill.pause * Math.random() * 1.6;
  }

  /* the keeper: one pair of hands, so repairs, potions and runes have to share */
  keep(dt) {
    const v = this.view, inp = this.input, low = Math.min(...v.hp), hot = Math.max(...v.fires), busy = hot > 0 || low < v.most * .8, foes = [...v.foes.values()].filter(e => e.hp > 0).length;
    if (busy && (this.tapT += dt * this.skill.taps) >= 1) { this.tapT--; const worst = v.hp.indexOf(low), fire = v.fires.indexOf(hot); let part = low < 30 && !(v.fires[worst] > 0) ? worst : hot > 0 ? fire : worst; if (Math.random() < .08) part = Math.random() * 3 | 0; if (v.fires[part] > 0 || v.hp[part] < v.most) inp.taps[part]++; }
    let hands = dt * (busy ? .4 : 1);
    // runes: the fork first, then spells
    const f = v.fork, half = [1, 0, 2].find(k => v.runes[k]), job = f && !f.solved && (f.lit || v.stash[2] > 0) ? 'f' + f.id : half != null ? 'c' + v.runes[half] : '';
    if (f && !f.lit && !f.solved && v.stash[2] > 0) inp.light = f.id;
    if (job !== this.solving) { this.solving = job; this.work = 0; }
    const runes = job && (job[0] === 'f' || v.stash[1] < BREW.herbs || this.gems >= this.full); if (runes) { this.work += hands; hands = 0; if (this.work > this.skill.rune * (.85 + (parseInt(job.slice(1)) % 10) * .03)) { if (job[0] === 'f') { if (f.lit) inp.solved = f.id; } else inp.charged = +job.slice(1); } }
    if (!job && v.open('spells') && v.stash[2] > (v.open('forks') && !v.boss ? 1 : 0)) { const k = [1, 0, 2].find(k => !v.charges[k] && !v.runes[k]); if (k != null && (this.castT -= dt) <= 0) { inp.charm = [nextCount(), k]; this.castT = 1.5; } }
    // potions
    this.gems = Math.min(this.full, this.gems + hands * this.skill.gems);
    if (this.gems >= this.full && v.stash[1] >= BREW.herbs) { const spare = v.stash[1] >= SCENT.limit[1] - 1, k = low < 55 ? 0 : hot > 4 || foes > 8 ? 2 : foes > 5 ? 1 : spare ? low < v.most * .9 ? 0 : 1 : -1; if (k >= 0) { inp.brew[k]++; this.gems = 0; } }
    // spells are cast when they will help
    if ((this.wanderT -= dt) <= 0) {
      this.wanderT = .8; const boss = v.boss; if (v.charges[1] && (foes > 8 || boss)) inp.casts[1]++; else if (v.charges[0] && (low < 32 || (low < 60 && foes > 9))) inp.casts[0]++; else if (v.charges[2] && (v.stash[0] > 6 || low < 60)) inp.casts[2]++;
      if (v.scent?.of === 2 && v.stash[2] <= SCENT.limit[2] + 6) inp.buys++;
      const least = k => Math.min(v.ammo[0][k], v.ammo[1][k]); inp.make = !v.open('ammo') ? 1 : least(1) < 8 ? 1 : v.stash[0] >= 2 && least(3) < 25 ? 3 : least(2) < 12 && v.stash[1] > 3 ? 2 : v.stash[0] >= 2 && least(3) < 38 ? 3 : 1;
    }
    // dwarves go where the need is
    if ((this.moveT -= dt) <= 0) {
      this.moveT = 5; const n = [0, 1, 2].map(k => v.dwarves.filter(d => d.at === k).length), hurt = Math.min(...v.crew) < 55, want = v.stash[0] > 5 && n[0] < 1 + (v.dwarves.length >> 1) ? 0 : hurt && n[1] < 2 ? 1 : v.stash[0] < 2 && n[2] < 2 ? 2 : -1;
      if (want >= 0) { const d = v.dwarves.filter(d => d.at !== want && !(d.busy > 0) && n[d.at] > (d.at === 0 && v.stash[0] < 2 ? 0 : 1)).sort((a, b) => b.stars[want] - a.stars[want])[0], slot = [0, 1, 2, 3].find(k => !v.dwarves.some(o => o.at === want && o.slot === k)); if (d && slot != null) inp.moves = [[nextCount(), d.id, want, slot]]; }
    }
  }
  get full() { return BREW.gems - 5 * this.view.has('bottle', 2); }
}
