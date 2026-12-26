// The wagon keeper's screen: the strip that always stays on top, Peek, and the room below it.
import { PARTS, WAGON, MAKE, REPAIR } from './rules.js';
import { cabin, fit, partColour } from './looks.js';
import { drawRoof } from './roof.js';
import { play } from './sounds.js';

export function insideScreen(root, input) {
  let peeking = false, noteT = 0;
  const $ = q => root.querySelector(q), parts = [...root.querySelectorAll('[data-part]')], peek = $('#peek'), cv = $('#room'), note = $('#note'), road = $('#road i'), makes = [...root.querySelectorAll('[data-make]')];
  let view = null, tapped = [];
  parts.forEach((b, i) => b.onclick = () => {
    const t = performance.now(); tapped = tapped.filter(x => t - x < 1000);
    if (view?.hp[i] < WAGON.health && tapped.length < REPAIR.tapsPerSecond + 1) { tapped.push(t); input.taps[i]++; play('hammer'); }
    b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
  });
  makes.forEach((b, i) => b.onclick = () => { const m = i ? MAKE.potion : MAKE.bolts; if (view && view.stash[m.needs] >= m.costs) input.make[i]++; else { play('no'); say(i ? 'Not enough herbs' : 'Not enough silver'); } });
  const say = t => { note.textContent = t; noteT = 3; };
  const setPeek = p => { peeking = p; peek.setAttribute('aria-pressed', p); $('#peek span').textContent = p ? 'Back in' : 'Peek'; cv.setAttribute('aria-label', p ? 'The view outside the wagon' : 'Inside the wagon'); };
  peek.onclick = () => setPeek(!peeking); setPeek(false);
  return {
    get peeking() { return peeking; },
    news(e) {
      if (e.k === 'bump') say(`Rocks! The ${PARTS[e.part].toLowerCase()} took a knock`);
      if (e.k === 'grab') say(['Silver', 'Herbs', 'A moonstone'][e.l] + ' came aboard');
      if (e.k === 'made') say(e.what ? 'Potion poured: every part is stronger' : 'Sharp bolts sent up to the roof');
    },
    draw(v, dt) {
      view = v;
      parts.forEach((b, i) => {
        const hp = Math.ceil(v.hp[i]), n = i === 1 ? 0 : v.wolvesAt(i ? 1 : -1), key = hp + '/' + n;
        if (b.dataset.key === key) return; b.dataset.key = key; b.style.background = partColour(hp); b.classList.toggle('low', hp < 35);
        b.querySelector('small').textContent = hp >= WAGON.health ? 'Good' : hp + '%'; const badge = b.querySelector('em'); if (badge) { badge.hidden = !n; badge.textContent = n + (n === 1 ? ' wolf' : ' wolves'); }
        b.setAttribute('aria-label', `${PARTS[i]}: ${hp} percent${n ? `, ${n} wolves` : ''}. Tap to repair`);
      });
      $('#mfront').classList.toggle('off', !v.seats.front?.on); $('#mback').classList.toggle('off', !v.seats.back?.on); road.style.width = (v.road * 100).toFixed(1) + '%';
      makes.forEach((b, i) => { const m = i ? MAKE.potion : MAKE.bolts, have = v.stash[m.needs], t = `${Math.min(have, 99)} ${i ? 'herbs' : 'silver'}, needs ${m.costs}`; b.classList.toggle('ready', have >= m.costs); const e = b.querySelector('small'); if (e.textContent !== t) e.textContent = t; });
      const ms = $('#moon'); if (ms.textContent !== String(v.stash[2])) ms.textContent = v.stash[2];
      if (noteT > 0 && (noteT -= dt) <= 0) note.textContent = '';
      if (peeking) drawRoof(cv, v, 'inside'); else { const [g, w, h] = fit(cv); if (w && h) cabin(g, w, h, v.dist, v.jolt); }
    },
  };
}
