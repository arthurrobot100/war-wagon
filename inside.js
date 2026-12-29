// The wagon keeper's screen: the strip that always stays on top, Peek, and three workbenches.
// One bench is open at a time. The others wait exactly as they were left.
import { SHOP } from './shop.js';
import { PARTS, REPAIR, SCENT, LOOT, RUNES } from './rules.js';
import { partColour } from './looks.js';
import { drawRoof } from './roof.js';
import { play } from './sounds.js';
import { dwarvesBench } from './bench-dwarves.js';
import { potionsBench } from './bench-potions.js';
import { runesBench } from './bench-runes.js';

export function insideScreen(root, input) {
  let peeking = false, open = 0, noteT = 0, view = null, tapped = [], warned = [false, false], wanted = [0, 0];
  const $ = q => root.querySelector(q), $$ = q => [...root.querySelectorAll(q)], parts = $$('[data-part]'), peek = $('#peek'), cv = $('#room'), note = $('#note'), sayRow = $('#say'), road = $('#road i'), tabs = $$('[data-bench]'), rooms = $$('.bench');
  const benches = [dwarvesBench(rooms[0], input), potionsBench(rooms[1], input), runesBench(rooms[2], input)];
  const say = t => { note.textContent = t; noteT = 3.5; };
  parts.forEach((b, i) => b.onclick = () => {
    const t = performance.now(); tapped = tapped.filter(x => t - x < 1000);
    if (view && (view.hp[i] < view.most || view.fires[i] > 0) && tapped.length < REPAIR.tapsPerSecond + 1) { tapped.push(t); input.taps[i]++; play(view.fires[i] > 0 ? 'hiss' : 'hammer'); }
    b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
  });
  function show() {
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', !peeking && i === open)); rooms.forEach((r, i) => { r.hidden = peeking || i !== open; }); cv.hidden = !peeking;
    peek.setAttribute('aria-pressed', peeking); $('#peek span').textContent = peeking ? 'Back in' : 'Peek';
  }
  tabs.forEach((b, i) => b.onclick = () => { open = i; peeking = false; play('swap'); show(); }); peek.onclick = () => { peeking = !peeking; show(); }; show();
  const text = (e, t) => { if (e.textContent !== String(t)) e.textContent = t; };
  return {
    get peeking() { return peeking; }, benches,
    news(e) {
      const who = e.who === 'front' ? 'front' : 'back';
      if (e.k === 'bump') say(`Rocks! The ${PARTS[e.part].toLowerCase()} took a hit`);
      if (e.k === 'grab') { const b = $$('[data-have]')[e.l]; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
      if (e.k === 'made') say(`${['', 'Sharp', 'Frost', 'Fire'][e.what]} bolts sent up to the roof`); if (e.k === 'healed') say('Both shooters are patched up and rested'); if (e.k === 'braced') say(`The ${PARTS[e.part].toLowerCase()} is fixed and braced`); if (e.k === 'star') say(`A dwarf got better at ${['the forge', 'healing', 'repairs'][e.at]}`);
      if (e.k === 'supply') say('A supply crate is rolling by. The shooters can hook it'); if (e.k === 'opened') say(`The shooters opened a supply crate: ${LOOT.map((n, k) => e.got?.[k] ? `${e.got[k]} ${e.got[k] === 1 ? n.replace(/s$/, '') : n}` : '').filter(Boolean).join(' and ')}`);
      if (e.k === 'fizzle') say(`Fireproof! That fire fizzled out${e.left ? `. ${e.left} more to go` : ', but it was the last one'}`); if (e.k === 'bought') { say(e.of === 'plate' ? 'New armor plating is on' : SHOP[e.of]?.done || ''); noteT = 5; }
      if (e.k === 'pour') say(['Every part is patched up, and the bubbles are gone', 'Fast bolts that go right through enemies', 'Frost: enemies slowed and fires out'][e.what]); if (e.k === 'charged') { say('A spell is charged! Open Runes and pick one when you need it'); noteT = 5; } if (e.k === 'rune' && !(e.ok && !e.got) && !(e.ok && e.got >= RUNES.length)) say(e.ok ? `Got the ${RUNES.names[e.of]}! Now call the ${RUNES.names[view?.callRune] || 'next one'}` : `Wrong rune! They hooked a ${RUNES.names[e.of]}. Start again with the ${RUNES.names[view?.callRune] || 'first one'}`); if (e.k === 'cast') say(['A ward covers the wagon. Nothing in the air gets through', 'Lightning strikes everything on the ground', 'The dwarves are a blur'][e.which]);
      if (e.k === 'fork') { say('A fork is coming! Tap Runes to find the safe road'); noteT = 9; } if (e.k === 'road') say(e.safe ? 'You took the safe road' : 'You took the rough road'); if (e.k === 'fire') say(`Fire at the ${PARTS[e.part].toLowerCase()}! Tap it out`); if (e.k === 'steal') say(`A bat stole ${['silver', 'herbs', 'a moonstone'][e.l]}! Shoot it to get it back`);
      if (e.k === 'lostscent') say(`They lost the scent of your ${LOOT[e.of]}`); if (e.k === 'found') { say(view?.practice ? `In a real run, ${e.n} wolves would be here now` : `${e.n} wolves followed your ${LOOT[e.of]} to the ${e.side > 0 ? 'front' : 'back'}!`); noteT = 6; }
      if (e.k === 'pack') say(e.side === 2 ? 'Packs are coming at both ends!' : `A pack is coming at the ${e.side > 0 ? 'front' : 'back'}!`); if (e.k === 'fell') say(`The ${who} shooter is down!`); if (e.k === 'up') say(`The ${who} shooter is back up`); if (e.k === 'boss') say('The vampire lord is here');
    },
    draw(v, dt) {
      view = v;
      parts.forEach((b, i) => {
        const hp = Math.ceil(v.hp[i] / v.most * 100), n = v.count(i - 1), fire = v.fires[i] > 0, safe = Math.ceil(v.braced[i]), plates = v.plates[i], key = [hp, n, fire, safe, plates, v.pumps.includes(i)].join('/'), what = i === 1 ? n === 1 ? ' bat' : ' bats' : n === 1 ? ' wolf' : ' wolves';
        if (b.dataset.key === key) return; b.dataset.key = key; b.style.background = partColour(hp); b.classList.toggle('low', hp < 30); b.classList.toggle('fire', fire); b.classList.toggle('braced', safe > 0);
        b.querySelector('small').textContent = safe > 0 ? `Braced ${safe}s: ${hp}%` : fire && v.pumps.includes(i) ? `Water on it! ${hp}%` : fire ? `On fire! ${hp}%` : (hp >= 100 ? 'Good' : hp + '%') + (plates ? ', plated' : ''); b.querySelector('u').style.width = hp + '%'; const badge = b.querySelector('em'); badge.hidden = !n; badge.textContent = n + what;
        b.setAttribute('aria-label', `${PARTS[i]}: ${hp} percent${fire ? ', on fire' : ''}${n ? `, ${n}${what}` : ''}. Tap to ${fire ? 'put it out' : 'repair'}`);
      });
      [['#mfront', 'front', 0], ['#mback', 'back', 1]].forEach(([q, k, i]) => { const m = $(q), t = v.down[i] > 0 ? 'Down!' : `${Math.round(v.crew[i])}%${v.energies[i] < .3 ? ' tired' : ''}`; m.classList.toggle('off', !v.seats[k]?.on); m.classList.toggle('down', v.down[i] > 0 || v.crew[i] < 35); text(m, t); });
      v.crew.forEach((c, i) => { if (c < 45 && !(v.down[i] > 0) && !warned[i] && v.seats[i ? 'back' : 'front']?.on) { warned[i] = true; say(`The ${i ? 'back' : 'front'} shooter is badly hurt! The healer can help`); noteT = 5; } if (c > 65) warned[i] = false; });
      // what each shooter has left, right beside his health
      [['#qfront', 0], ['#qback', 1]].forEach(([q, i]) => { const e = $(q), lack = v.needs(i); e.querySelectorAll('i').forEach((b, k) => { const n = v.ammo[i][k + 1]; b.hidden = !v.canMake(k + 1); text(b, n); b.classList.toggle('low', n < 4); b.classList.toggle('want', lack.includes(k + 1)); }); if (lack.length && !(wanted[i] > 0)) { wanted[i] = 9; say(`The ${i ? 'back' : 'front'} shooter needs ${lack.map(k => ['', 'Sharp', 'Frost', 'Fire'][k]).join(' and ')} bolts!`); noteT = 5; play('ready'); } wanted[i] = Math.max(0, wanted[i] - dt); });
      road.style.width = (v.road * 100).toFixed(1) + '%';
      const jobs = benches[0].status(v); jobs.forEach((j, i) => { const b = tabs[0].querySelectorAll('.gauge i')[i], w = Math.round(j.n * 100) + '%'; if (b.style.height !== w) b.style.height = w; b.parentNode.classList.toggle('ready', j.ready); }); tabs[0].classList.toggle('alert', jobs.some(j => j.ready)); tabs[1].querySelector('.mini i').style.width = benches[1].status() * 100 + '%'; tabs[1].classList.toggle('alert', benches[1].status() >= 1 && v.stash[1] >= 2);
      text($('#running'), ['Haste', 'Frost'].map((n, i) => v.boosts[i] > 0 ? `${n} ${Math.ceil(v.boosts[i])}s` : '').filter(Boolean).join(', '));
      const f = benches[2].status(v); text(tabs[2].querySelector('small'), f != null ? `Fork in ${f}s` : v.callRune >= 0 ? `Call: ${RUNES.names[v.callRune]}` : v.charge ? 'Spells ready' : v.fork?.solved ? 'Solved' : 'Asleep'); tabs[2].classList.toggle('urgent', f != null); tabs[2].classList.toggle('alert', f == null && v.charge > 0); tabs[2].classList.toggle('last', f != null && f <= 15);
      const limits = v.practice || v.night >= SCENT.night; $$('[data-have]').forEach((e, i) => { text(e, limits ? `${v.stash[i]}/${v.limit(i)}` : v.stash[i]); e.parentNode.classList.toggle('full', limits && v.stash[i] >= v.limit(i)); e.parentNode.classList.toggle('scent', v.scent?.of === i); });
const c = v.scent, how = c && ['send up bolts', 'brew potions or buy burst gems', v.open('spells') || v.fork ? 'fill in runes or buy a new gem board' : 'buy a new gem board'][c.of]; sayRow.classList.toggle('scent', !!c);
      const boost = ['Fast crossbows', 'Frost', 'Ward', 'Swift hands'].map((n, i) => v.boosts[i] > 0 ? `${n}: ${Math.ceil(v.boosts[i])}s` : '').filter(Boolean).join(', ');
      if (noteT > 0) noteT -= dt; if (c) text(note, `Wolves smell your ${LOOT[c.of]}! ${c.size} here in ${c.left}s. Get down to ${v.limit(c.of)}: ${how}`); else if (noteT <= 0) text(note, boost || (peeking ? 'Tap Back in when you have seen enough' : benches[open].hint));
      if (peeking) drawRoof(cv, v, 'inside'); else benches[open].draw(v);
    },
  };
}
