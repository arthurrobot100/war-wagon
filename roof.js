// The view from outside: what the two crossbows see, and what Peek shows.
// The front sees further ahead and the back sees further behind, so they have to call things out.
import { BOW, BREW, HOOK } from './rules.js';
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

/* Mouse or finger: move to aim, press to fire (hold to keep firing).
   Right or middle click throws the hook, and so does pressing right on a piece of loot. */
export function crossbowControls(cv, seat, input, view, on) {
  let held = false, tapped = false, ready = 0, hookReady = 0, want = null; const side = seat === 'front' ? 1 : -1;
  const spot = e => { const r = cv.getBoundingClientRect(), { s, cx, ground } = place(r.width, r.height, seat); return [(e.clientX - r.left - cx) / s, (ground + 16 * s - (e.clientY - r.top)) / s]; };
  const aim = e => { const [x, y] = spot(e); input.aim = Math.min(BOW.highest, Math.max(BOW.lowest, Math.atan2(y - 140, Math.max((x - side * 88) * side, 1)))); };
  const onLoot = ([x, y]) => view.loot.some(l => Math.hypot(x - l.x, y - l.y) < 30) && ![...view.wolves.values()].some(w => w.hp > 0 && Math.abs(w.x - x) < 45 && y < 70);
  cv.onpointermove = aim; cv.oncontextmenu = e => e.preventDefault(); cv.onmousedown = e => { if (e.button) e.preventDefault(); };
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch {} aim(e); const p = spot(e); if (e.button || onLoot(p)) want = p; else { held = true; tapped = true; } };
  cv.onpointerup = cv.onpointercancel = e => { if (!e.buttons) held = false; };
  return dt => {
    ready -= dt; hookReady -= dt; if (view.phase !== 'ride' || view.down[view.mine] > 0) { tapped = held = false; want = null; return; }
    if (want && hookReady <= 0 && !view.hook) { hookReady = HOOK.reload; view.throwHook(...want); on.hook(); } want = null;
    if ((held || tapped) && ready <= 0) { tapped = false; ready = BOW.reload * (view.haste > 0 ? BREW.haste.reload : 1); input.shots++; on.fire(input.aim); }
  };
}
