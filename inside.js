// The wagon keeper's screen: the strip that always stays on top, Peek, and the room below it.
import { PARTS, WAGON } from './rules.js';
import { cabin, fit, partColour } from './looks.js';
import { drawRoof } from './roof.js';

export function insideScreen(root, input) {
  let peeking = false;
  const parts = [...root.querySelectorAll('[data-part]')], peek = root.querySelector('#peek'), cv = root.querySelector('#room'), note = root.querySelector('#note');
  const road = root.querySelector('#road i'), hint = root.querySelector('#hint');
  let noteT = 0;
  parts.forEach((b, i) => b.onclick = () => { input.fixes[i]++; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); });
  peek.onclick = () => {
    peeking = !peeking; peek.setAttribute('aria-pressed', peeking); peek.querySelector('span').textContent = peeking ? 'Back in' : 'Peek';
    cv.setAttribute('aria-label', peeking ? 'The view outside the wagon' : 'Inside the wagon');
  };
  return (view, dt) => {
    parts.forEach((b, i) => {
      const hp = Math.round(view.hp[i]);
      if (b.dataset.hp !== String(hp)) { b.dataset.hp = hp; b.style.background = partColour(hp); b.querySelector('small').textContent = hp >= WAGON.startHealth ? 'Good' : hp + '%'; b.setAttribute('aria-label', `${PARTS[i]}: ${hp} percent. Tap to repair`); }
    });
    root.querySelector('#mfront').classList.toggle('off', !view.seats.front?.on); root.querySelector('#mback').classList.toggle('off', !view.seats.back?.on);
    road.style.width = (view.road * 100).toFixed(1) + '%';
    for (const e of view.news.splice(0)) { note.textContent = e.k === 'bump' ? `Bump! The ${PARTS[e.part].toLowerCase()} took a knock` : `${PARTS[e.part]} repaired`; noteT = 3; }
    if (noteT > 0 && (noteT -= dt) <= 0) note.textContent = '';
    hint.hidden = !view.hp.some(h => h <= 85);
    if (peeking) drawRoof(cv, view, 'inside'); else { const [g, w, h] = fit(cv); if (w && h) cabin(g, w, h, view.dist, view.jolt); }
  };
}
