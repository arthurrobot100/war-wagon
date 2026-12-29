// The record of a run: what the host can download from the end screen. No names and nothing about anyone's computer, just the game.
import { VERSION, NIGHTS, PARTS, ROADS, SPELLS } from './rules.js';
import { SHOP } from './shop.js';
import { ARTIFACTS } from './artifacts.js';

const SEATS = ['front', 'back', 'inside'], BOLTS = ['basic', 'sharp', 'frost', 'fire'], LOOT = ['silver', 'herbs', 'moonstones'], POTIONS = ['Mend', 'Haste', 'Frost'], JOBS = ['forge', 'healer', 'repairs'], KINDS = { w: 'wolves', d: 'dire wolves', a: 'armored wolves', b: 'bats', i: 'wisps', s: 'archers', v: 'vampire lord' }, CAUSES = { ...KINDS, rocks: 'rocks', fire: 'fire' };
const EVERY = 5;                                   // seconds between the lines of the timeline
const zero = keys => Object.fromEntries(keys.map(k => [k, 0])), add = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; }, clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, part = p => PARTS[p]?.toLowerCase(), r = Math.round;
const shooters = make => ({ front: make(), back: make() });

export const blankLog = () => ({ nights: [], next: 0 });
const now = w => w.log?.nights[w.log.nights.length - 1];
const wagon = w => Object.fromEntries(w.hp.map((h, i) => [part(i), r(h)])), stash = w => Object.fromEntries(w.stash.map((n, i) => [LOOT[i], n]));

function begin(w) {
  w.log.next = 0; w.log.nights.push({
    night: w.night, name: NIGHTS.list[w.night - 1]?.name, start: { wagon: wagon(w), stash: stash(w), dwarves: w.dwarves.map(d => `${JOBS[d.at]}, stars ${d.stars.join('/')}`) },
    kills: { front: {}, back: {}, other: {} }, shots: shooters(() => zero(BOLTS)), hits: shooters(() => zero(BOLTS)), blockedByBubbles: { front: 0, back: 0 }, loot: shooters(() => zero(LOOT)), falls: { front: 0, back: 0 }, crates: { came: 0, opened: 0, pulls: { front: 0, back: 0 } }, firesPumpedOut: { front: 0, back: 0 }, runes: { right: { front: 0, back: 0 }, wrong: { front: 0, back: 0 } },
    damage: { back: {}, middle: {}, front: {} }, lowest: { back: 999, middle: 999, front: 999, frontShooter: 100, backShooter: 100 }, firesStarted: { back: 0, middle: 0, front: 0 },
    inside: { repairTaps: 0, fireTaps: 0, forged: zero(BOLTS.slice(1)), potions: zero(POTIONS), abilities: zero(JOBS), spells: zero(SPELLS.names), puzzlesSolved: 0, spellsCharged: 0, runesFilledIn: 0, burstGems: 0, moonstonesForHelp: 0 }, events: [], timeline: [],
  });
}
/* something happened: called for every event in the game, so it only keeps what is worth reading later */
export function note(w, e) {
  if (w.practice || !w.log) return; if (e.k === 'night') { begin(w); return; } const n = now(w); if (!n) return; const say = t => { if (n.events.length < 400) n.events.push(`${clock(w.t)} ${t}`); }, who = e.who === 'front' || e.who === 'back' ? e.who : null, I = n.inside;
  if (e.k === 'rest') n.end = { wagon: wagon(w), stash: stash(w) };
  if (e.k === 'down') add(n.kills[who || 'other'], KINDS[e.d] || e.d); else if (e.k === 'bolt' && who) add(n.shots[who], BOLTS[e.s]); else if (e.k === 'grab' && who) add(n.loot[who], LOOT[e.l]);
  else if (e.k === 'supply') { n.crates.came++; say('a supply crate rolls by'); } else if (e.k === 'pull' && who) n.crates.pulls[who]++; else if (e.k === 'opened') { n.crates.opened++; say('supply crate opened'); } else if (e.k === 'missed') say(`supply crate gone, ${e.left} pulls short`);
  else if (e.k === 'out' && who) { n.firesPumpedOut[who]++; say(`${who} shooter pumps out the fire at the ${part(e.part)}`); }
  else if (e.k === 'fix') I.repairTaps++; else if (e.k === 'douse' || e.k === 'out') { I.fireTaps++; if (e.k === 'out') say(`fire out at the ${part(e.part)}`); }
  else if (e.k === 'fire') { n.firesStarted[part(e.part)]++; say(`fire starts at the ${part(e.part)}`); } else if (e.k === 'fizzle') say(`a fire at the ${part(e.part)} fizzles out`);
  else if (e.k === 'made') { add(I.forged, BOLTS[e.what]); say(`forge sends up ${BOLTS[e.what]} bolts`); } else if (e.k === 'used') I.abilities[JOBS[e.at]]++; else if (e.k === 'healed') say('healer patches up both shooters'); else if (e.k === 'braced') say(`repairs brace the ${part(e.part)}`);
  else if (e.k === 'pour') { I.potions[POTIONS[e.what]]++; say(`${POTIONS[e.what]} potion`); } else if (e.k === 'cast') { I.spells[SPELLS.names[e.which]]++; say(`${SPELLS.names[e.which]} cast`); } else if (e.k === 'solved') { I.puzzlesSolved++; say('fork puzzle solved'); } else if (e.k === 'charged') { I.spellsCharged++; say('a spell is charged'); } else if (e.k === 'rune') { if (!who) I.runesFilledIn++; else { n.runes[e.ok ? 'right' : 'wrong'][who]++; if (!e.ok) say(`${who} shooter hooks the wrong rune`); } }
  else if (e.k === 'fell') { n.falls[e.who]++; say(`${e.who} shooter knocked down`); } else if (e.k === 'up') say(`${e.who} shooter back up`);
  else if (e.k === 'fork') say('a fork is coming'); else if (e.k === 'road') { n.road = e.safe ? 'safe' : 'rough'; say(`took the ${n.road} road`); } else if (e.k === 'pack') say(`pack coming: ${e.side === 2 ? 'both ends' : e.side > 0 ? 'front' : 'back'}`); else if (e.k === 'boss') say('the vampire lord arrives');
  else if (e.k === 'scent') say(`wolves smell the ${LOOT[e.of]}`); else if (e.k === 'lostscent') say('they lose the scent'); else if (e.k === 'found') say(`${e.n} wolves followed the ${LOOT[e.of]} to the ${e.side > 0 ? 'front' : 'back'}`); else if (e.k === 'steal') say(`a bat steals ${LOOT[e.l]}`);
  else if (e.k === 'reroll') { n.rerolls ??= []; n.rerolls.push(e.who); }
}
export function hurtNote(w, p, why, n) { const o = now(w); if (o) add(o.damage[part(p)], CAUSES[why] || why, n); }
export function hitNote(w, seat, type, blocked) { const n = now(w); if (!n || !n.hits[seat]) return; if (blocked) n.blockedByBubbles[seat]++; else n.hits[seat][BOLTS[type]]++; }
export function helpNote(w, gems, lines) { const n = now(w); if (!n) return; n.inside.burstGems += gems; n.inside.moonstonesForHelp += lines; }
/* called as the night rolls on */
export function tick(w) {
  const n = now(w); if (!n) return; const L = n.lowest; w.hp.forEach((h, i) => { L[part(i)] = Math.min(L[part(i)], r(h)); }); L.frontShooter = Math.min(L.frontShooter, r(w.crew.front)); L.backShooter = Math.min(L.backShooter, r(w.crew.back));
  if (w.t < w.log.next) return; w.log.next = w.t + EVERY; const near = s => w.foes.filter(e => e.hp > 0 && Math.sign(e.x) === s).length, bolts = s => w.ammo[s].slice(1).join('/');
  n.timeline.push([clock(w.t), w.hp.map(r).join('/'), w.fires.map(f => f > 0 ? 'fire' : '-').join('/'), `${r(w.crew.front)}/${r(w.crew.back)}`, `${near(1)}/${near(-1)}`, bolts('front'), bolts('back'), w.stash.join('/')].join(' | '));
}
/* what everyone chose at camp, noted just before the wagon sets off */
export function campNote(w, bought) {
  const n = now(w); if (!n || w.practice) return; const name = s => ARTIFACTS[w.offers[s]?.[w.chosen[s]]]?.name || 'ran out of time';
  n.camp = { forSale: w.shop.items.map(k => `${SHOP[k].name}, ${SHOP[k].cost} silver`), offered: Object.fromEntries(SEATS.map(s => [s, w.offers[s].map(k => ARTIFACTS[k].name)])), picked: Object.fromEntries(SEATS.map(s => [s, name(s)])), votes: Object.fromEntries(SEATS.map(s => [s, w.jobs[s] == null ? 'none' : SHOP[w.shop.items[w.jobs[s]]]?.name || 'Save the silver'])), bought: bought ? SHOP[bought.of].name + (bought.part != null ? ` (${part(bought.part)})` : '') : 'nothing' };
}

/* the whole file */
export function runFile(w, seats, skill, at = new Date()) {
  const o = w.over, two = n => String(n).padStart(2, '0'), day = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`, time = `${two(at.getHours())}${two(at.getMinutes())}`, total = (k, s) => w.log.nights.reduce((n, x) => n + Object.values(x[k][s]).reduce((a, b) => a + b, 0), 0), whole = x => JSON.parse(JSON.stringify(x, (k, v) => typeof v === 'number' ? r(v * 10) / 10 : v));
  const nights = w.log.nights.map(n => ({ ...n, end: n.end || { wagon: wagon(w), stash: stash(w) } }));
  const data = {
    game: 'War Wagon', version: VERSION, finished: `${day} ${time.slice(0, 2)}:${time.slice(2)}`, road: ROADS[w.level]?.name, startedOnNight: w.log.nights[0]?.night,
    result: o.won ? 'won' : 'lost', night: o.night, ...(o.won ? {} : { fellAt: part(o.part), because: CAUSES[o.why] || o.why, secondsLeft: o.left }), minutes: r(w.log.nights.length ? (w.log.nights.length - 1) * NIGHTS.seconds / 6 + w.t / 6 : 0) / 10,
    seats: Object.fromEntries(SEATS.map(s => { const p = seats[s]; return [s, p?.bot ? `bot (${['Rookie', 'Steady', 'Sharpshooter'][skill] || 'Steady'})` : p?.on ? `person${p.host ? ', hosting' : p.ms != null ? `, ${p.via} ${p.ms} ms` : ''}` : 'empty']; })),
    totals: { enemiesStopped: o.kills, ...Object.fromEntries(['front', 'back'].map(s => [s, { stopped: total('kills', s), shots: total('shots', s), hits: total('hits', s), looted: total('loot', s), falls: nights.reduce((n, x) => n + x.falls[s], 0) }])), damage: Object.fromEntries((o.hurt || []).map((n, i) => [part(i), n])), damageFrom: Object.fromEntries(Object.entries(o.causes || {}).map(([k, n]) => [CAUSES[k] || k, n])), leftOver: stash(w) },
    artifacts: Object.fromEntries(SEATS.map(s => [s, w.arts[s].map(k => ARTIFACTS[k].name)])),
    timelineColumns: 'time | wagon back/middle/front | fires back/middle/front | shooter health front/back | enemies front/back | front bolts sharp/frost/fire | back bolts sharp/frost/fire | silver/herbs/moonstones',
    notes: 'Hits can be higher than shots, because one bolt can go through several enemies or explode.', nights,
  };
  return { name: `war-wagon-${day}-${time}-${o.won ? 'won' : 'night-' + o.night}.json`, text: JSON.stringify(whole(data), null, 2) };
}
