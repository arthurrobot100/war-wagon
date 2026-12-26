// The view from outside: what the two crossbows see, and what Peek shows.
// The front sees further ahead and the back sees further behind, so they have to call things out.
import { BOW } from './rules.js';
import { forest, wagon, wolf, gem, bits, fit } from './looks.js';

const place = (w, h, seat) => ({ s: Math.min(w / (seat === 'inside' ? 720 : 540), h / 300), cx: w * (seat === 'front' ? .32 : seat === 'back' ? .68 : .5), ground: h * .82 });

export function drawRoof(cv, view, seat) {
  const [g, w, h] = fit(cv); if (!w || !h) return;
  const { s, cx, ground } = place(w, h, seat);
  forest(g, w, h, s, cx, ground, view.dist);
  const jolt = Math.abs(Math.sin(view.jolt * 9)) * view.jolt * 9 * s;
  g.save(); g.translate(cx, ground + 16 * s); g.scale(s, s);
  for (const f of view.fallen) wolf(g, f, true);
  g.save(); g.translate(0, -Math.abs(Math.sin(view.dist / 17)) * 1.4 - jolt / s); g.rotate(Math.sin(view.jolt * 8) * view.jolt * .025); wagon(g, view); g.restore();
  for (const w of view.wolves.values()) if (w.hp > 0) wolf(g, w);
  for (const l of view.loot) if (l.t > 2 || Math.sin(view.clock * 16) > -.3) gem(g, l.k, l.x, -l.y - Math.sin(view.clock * 4 + l.id) * 4, 1.15);
  bits(g, view); g.restore();
}

/* Mouse or finger: move to aim, press to fire (hold to keep firing). */
export function crossbowControls(cv, seat, input, fire, active) {
  let held = false, tapped = false, ready = 0;
  const aim = e => {
    const r = cv.getBoundingClientRect(), { s, cx, ground } = place(r.width, r.height, seat), side = seat === 'front' ? 1 : -1;
    const x = ((e.clientX - r.left - cx) / s - side * 88) * side, y = (ground + 16 * s - (e.clientY - r.top)) / s - 140;
    input.aim = Math.min(BOW.highest, Math.max(BOW.lowest, Math.atan2(y, Math.max(x, 1))));
  };
  cv.onpointermove = aim;
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); aim(e); held = true; tapped = true; };
  cv.onpointerup = cv.onpointercancel = () => { held = false; };
  return dt => { ready -= dt; if (!active()) { tapped = false; return; } if ((held || tapped) && ready <= 0) { tapped = false; ready = BOW.reload; input.shots++; fire(input.aim); } };
}
