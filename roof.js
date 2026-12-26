// The view from outside: what the two crossbows see, and what Peek shows.
import { BOW } from './rules.js';
import { forest, wagon, fit } from './looks.js';

const place = (w, h, seat) => ({ s: Math.min(w / 540, h / 300), cx: w * (seat === 'front' ? .4 : seat === 'back' ? .6 : .5), ground: h * .82 });

export function drawRoof(cv, view, seat) {
  const [g, w, h] = fit(cv); if (!w || !h) return;
  const { s, cx, ground } = place(w, h, seat);
  forest(g, w, h, s, cx, ground, view.dist);
  g.save(); g.translate(cx, ground + 16 * s - Math.abs(Math.sin(view.dist / 17)) * 1.4 * s - Math.abs(Math.sin(view.jolt * 9)) * view.jolt * 9 * s); g.scale(s, s); g.rotate(Math.sin(view.jolt * 8) * view.jolt * .025);
  wagon(g, view); g.restore();
}

/* Mouse or finger: move to aim, press to fire (hold to keep firing). */
export function crossbowControls(cv, seat, input, fire) {
  let held = false, ready = 0;
  const aim = e => {
    const r = cv.getBoundingClientRect(), { s, cx, ground } = place(r.width, r.height, seat), side = seat === 'front' ? 1 : -1;
    const x = ((e.clientX - r.left - cx) / s - side * 88) * side, y = (ground + 16 * s - (e.clientY - r.top)) / s - 140;
    input.aim = Math.min(BOW.highest, Math.max(BOW.lowest, Math.atan2(y, Math.max(x, 1))));
  };
  cv.onpointermove = aim;
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); aim(e); held = true; };
  cv.onpointerup = cv.onpointercancel = () => { held = false; };
  let tapped = false; cv.addEventListener('pointerdown', () => { tapped = true; });
  return dt => { ready -= dt; if ((held || tapped) && ready <= 0) { tapped = false; ready = BOW.reload; input.shots++; fire(input.aim); } };
}
