// The wagon keeper's screen: the strip that always stays on top, Peek, and three workbenches.
// One bench is open at a time. The others wait exactly as they were left.
import { PARTS, WAGON, REPAIR } from './rules.js';
import { partColour } from './looks.js';
import { drawRoof } from './roof.js';
import { play } from './sounds.js';
import { dwarvesBench } from './bench-dwarves.js';
import { potionsBench } from './bench-potions.js';
import { runesBench } from './bench-runes.js';

export function insideScreen(root, input) {
  let peeking = false, open = 0, noteT = 0, view = null, tapped = [];
  const $ = q => root.querySelector(q), $$ = q => [...root.querySelectorAll(q)], parts = $$('[data-part]'), peek = $('#peek'), cv = $('#room'), note = $('#note'), road = $('#road i'), tabs = $$('[data-bench]'), rooms = $$('.bench');
  const benches = [dwarvesBench(rooms[0], input), potionsBench(rooms[1], input), runesBench(rooms[2], input)];
  const say = t => { note.textContent = t; noteT = 3.5; };
  parts.forEach((b, i) => b.onclick = () => {
    const t = performance.now(); tapped = tapped.filter(x => t - x < 1000);
    if (view?.hp[i] < WAGON.health && tapped.length < REPAIR.tapsPerSecond + 1) { tapped.push(t); input.taps[i]++; play('hammer'); }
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
      if (e.k === 'bump') say(`Rocks! The ${PARTS[e.part].toLowerCase()} took a knock`);
      if (e.k === 'grab') { const b = $$('[data-have]')[e.l]; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
      if (e.k === 'made') say('Sharp bolts sent up to the roof'); if (e.k === 'star') say(`A dwarf got better at ${['the forge', 'healing', 'repairs'][e.at]}`);
      if (e.k === 'pour') say(['Every part is mended a little', 'The crossbows are firing faster', 'The wolves are slowed by frost'][e.what]);
      if (e.k === 'fork') say('A fork is coming. Check the runes'); if (e.k === 'road') say(e.safe ? 'You took the safe road' : 'You took the rough road');
      if (e.k === 'fell') say(`The ${who} shooter is down!`); if (e.k === 'up') say(`The ${who} shooter is back up`);
    },
    draw(v, dt) {
      view = v;
      parts.forEach((b, i) => {
        const hp = Math.ceil(v.hp[i]), n = i === 1 ? 0 : v.wolvesAt(i ? 1 : -1), key = hp + '/' + n;
        if (b.dataset.key === key) return; b.dataset.key = key; b.style.background = partColour(hp); b.classList.toggle('low', hp < 35);
        b.querySelector('small').textContent = hp >= WAGON.health ? 'Good' : hp + '%'; const badge = b.querySelector('em'); if (badge) { badge.hidden = !n; badge.textContent = n + (n === 1 ? ' wolf' : ' wolves'); }
        b.setAttribute('aria-label', `${PARTS[i]}: ${hp} percent${n ? `, ${n} wolves` : ''}. Tap to repair`);
      });
      [['#mfront', 'front', 0], ['#mback', 'back', 1]].forEach(([q, k, i]) => { const m = $(q), t = v.down[i] > 0 ? 'Down!' : Math.round(v.crew[i]) + '%'; m.classList.toggle('off', !v.seats[k]?.on); m.classList.toggle('down', v.down[i] > 0 || v.crew[i] < 35); text(m, t); });
      road.style.width = (v.road * 100).toFixed(1) + '%';
      benches[0].status(v).forEach((n, i) => text(tabs[0].querySelectorAll('b')[i], n)); tabs[1].querySelector('.mini i').style.width = benches[1].status() * 100 + '%'; tabs[1].classList.toggle('alert', benches[1].status() >= 1 && v.stash[1] >= 2);
      const f = benches[2].status(v); text(tabs[2].querySelector('small'), f == null ? v.fork?.solved ? 'Solved' : 'Asleep' : `Fork: ${f}s`); tabs[2].classList.toggle('alert', f != null);
      $$('[data-have]').forEach((e, i) => text(e, v.stash[i]));
      const boost = v.haste > 0 ? `Fast crossbows: ${Math.ceil(v.haste)}s` : v.frost > 0 ? `Frost: ${Math.ceil(v.frost)}s` : '';
      if (noteT > 0) noteT -= dt; if (noteT <= 0) text(note, boost || (peeking ? 'Tap Back in when you have seen enough' : benches[open].hint));
      if (peeking) drawRoof(cv, v, 'inside'); else benches[open].draw(v);
    },
  };
}
