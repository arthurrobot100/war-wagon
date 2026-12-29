// The view from outside: what the two crossbows see, and what Peek shows.
// The front sees further ahead and the back sees further behind, so they have to call things out.
import { BOW, BREW, HOOK, RUNES } from './rules.js';
import { forest, roadside, weather, wagon, foe, gem, poly, rune, supplies, water, boulder, bits, fit } from './looks.js';

const place = (w, h, seat) => ({ s: Math.min(w / (seat === 'inside' ? 720 : 540), h / 300), cx: w * (seat === 'front' ? .32 : seat === 'back' ? .68 : .5), ground: h * .82 });

export function drawRoof(cv, view, seat) {
  const [g, w, h] = fit(cv); if (!w || !h) return;
  const { s, cx, ground } = place(w, h, seat);
  forest(g, w, h, s, cx, ground, view.dist, view.night, view.clock); roadside(g, w, h, s, cx, ground, view.dist, view.wayLook, view.wayMix, view.clock);
  if (view.frostMix > 0) { g.save(); g.globalAlpha = view.frostMix; const f = g.createLinearGradient(0, h * .3, 0, h); f.addColorStop(0, '#a9e2ff00'); f.addColorStop(1, '#a9e2ff99'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.restore(); }
  const jolt = Math.abs(Math.sin(view.jolt * 9)) * view.jolt * 9 * s;
  g.save(); g.translate(cx, ground + 16 * s); g.scale(s, s);
  for (const f of view.fallen) foe(g, f, true);
  g.save(); g.translate(0, -Math.abs(Math.sin(view.dist / 17)) * 1.4 - jolt / s); g.rotate(Math.sin(view.jolt * 8) * view.jolt * .025); wagon(g, view); g.restore();
  view.pumps.forEach((p, k) => { if (p >= 0) water(g, k, p, view.clock); });
  for (const e of view.foes.values()) if (e.hp > 0) foe(g, e);
  if (view.crate) { g.save(); g.translate(0, 9); supplies(g, view.crate, view.clock); if (seat !== 'inside' && view.crate.left[view.mine] > 0 && Math.sin(view.clock * 9) > -.2 && Math.abs(view.crate.x) > 70) { g.strokeStyle = '#ffd77a'; g.lineWidth = 3; g.setLineDash([7, 6]); g.beginPath(); g.arc(view.crate.x, -26, 38, 0, 7); g.stroke(); g.setLineDash([]); } g.restore(); }
  for (const r of view.rocks) { boulder(g, r.x, 16, (r.x > 0 ? 0 : 1) * r.x / 17 + r.id, 1); if (seat !== 'inside' && Math.sin(view.clock * 9) > -.2) { g.strokeStyle = '#ffd77a'; g.lineWidth = 3; g.setLineDash([7, 6]); g.beginPath(); g.arc(r.x, -16, 28, 0, 7); g.stroke(); g.setLineDash([]); } }
  for (const f of view.flung) boulder(g, f.x, f.y, f.a, 1);
  if (seat !== 'inside') {      // whoever is inside must not see them, even when peeking: the shooters have to say what is out there
    for (const u of view.sky) { g.globalAlpha = Math.min(1, (Math.abs(u.x) - RUNES.to) / 25, (RUNES.from + 8 - Math.abs(u.x)) / 16); if (g.globalAlpha > 0) rune(g, u.k, u.x, -u.y - Math.sin(view.clock * 2.2 + u.id) * 4, 1.15); g.globalAlpha = 1; }
    if (view.told && view.phase === 'ride') { g.fillStyle = '#1a1526ee'; g.beginPath(); g.roundRect(-30, -112, 60, 58, 12); g.fill(); poly(g, '#1a1526ee', -8, -55, 8, -55, 0, -45); rune(g, view.callRune, 0, -83, 1.05); }
  }
  for (const l of view.loot) if (l.t > 2 || Math.sin(view.clock * 16) > -.3) gem(g, l.k, l.x, -l.y - Math.sin(view.clock * 4 + l.id) * 4, 1.15);
  bits(g, view); const shout = view.shout; if (shout) { g.globalAlpha = Math.min(1, shout.t * 1.5); g.font = '800 21px system-ui, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#1a1526'; const y = -196 - (3 - shout.t) * 4; g.strokeText(shout.text, 0, y); g.fillStyle = shout.c; g.fillText(shout.text, 0, y); g.globalAlpha = 1; } g.restore(); weather(g, w, h, view.night, view.dist, view.clock, view.flash);
}

/* Mouse or finger: move to aim, press to fire (hold to keep firing).
   Right or middle click throws the hook, and so does pressing right on a piece of loot. */
const turn = (up, out) => { const a = Math.atan2(up, out); return out < 0 && up < 0 ? BOW.highest : a; };   // over the roof, but never down through it
export function crossbowControls(cv, seat, input, view, on) {
  let held = false, tapped = false, ready = 0, hookReady = 0, want = null; const side = seat === 'front' ? 1 : -1;
  const spot = e => { const r = cv.getBoundingClientRect(), { s, cx, ground } = place(r.width, r.height, seat); return [(e.clientX - r.left - cx) / s, (ground + 16 * s - (e.clientY - r.top)) / s]; };
  const aim = e => { const [x, y] = spot(e); input.aim = Math.min(BOW.highest, Math.max(BOW.lowest, turn(y - 140, (x - side * 88) * side))); };
  const runeAt = ([x, y]) => view.sky.filter(u => u.x * side > 0).map(u => [Math.hypot(x - u.x, y - u.y), u.id]).sort((a, b) => a[0] - b[0]).filter(q => q[0] < 36)[0]?.[1] || 0;
  const clear = x => ![...view.foes.values()].some(e => e.hp > 0 && Math.abs(e.x - x) < 45);
  const onLoot = ([x, y]) => (view.crate?.left[view.mine] > 0 && Math.hypot(x - view.crate.x, y - 18) < 36 && clear(x)) || view.rocks.some(r => Math.hypot(x - r.x, y - 16) < 30) || view.loot.some(l => Math.hypot(x - l.x, y - l.y) < 30) && ![...view.foes.values()].some(e => e.hp > 0 && Math.abs(e.x - x) < 45 && Math.abs(e.y + 24 - y) < 48);
  cv.onpointermove = aim; cv.oncontextmenu = e => e.preventDefault(); cv.onmousedown = e => { if (e.button) e.preventDefault(); };
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch {} aim(e); const p = spot(e), stone = e.button || e.pointerType === 'touch' ? runeAt(p) : 0; if (stone) want = [...p, stone]; else if (e.button || onLoot(p)) want = p; else { held = true; tapped = true; } };
  cv.onpointerup = cv.onpointercancel = e => { if (!e.buttons) held = false; };
  return dt => {
    ready -= dt; hookReady -= dt; if (view.phase !== 'ride' || view.paused || view.down[view.mine] > 0) { tapped = held = false; want = null; return; }
    if (input.pump) { tapped = false; want = null; return; }      // both hands on the pump
    if (want && hookReady <= 0 && !view.hook) { hookReady = HOOK.reload; view.throwHook(...want); on.hook(); } want = null;
    if ((held || tapped) && ready <= 0) { tapped = false; ready = BOW.reload * BOW.string ** view.has('string') * (view.haste > 0 ? BREW.haste.reload : 1); input.shots++; on.fire(input.aim); }
  };
}
