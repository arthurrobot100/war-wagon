// Drawings. Nothing here changes the game.
import { SEATS } from './rules.js';

export const INK = '#1a1526';
export const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
export const box = (g, f, x, y, w, h, r = 0) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const dot = (g, f, x, y, r) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const poly = (g, f, ...p) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
export const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
export const partColour = hp => hp > 85 ? '#4f9e5a' : hp > 45 ? '#d99a2b' : '#c93a3a';

/* The road at night, with the ground at y = 0 and up as negative y. */
export function forest(g, w, h, s, cx, ground, dist) {
  const sky = g.createLinearGradient(0, 0, 0, ground); sky.addColorStop(0, '#171d42'); sky.addColorStop(1, '#3a4478');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) dot(g, '#ffffffaa', rnd(i) * w, rnd(i + 99) * ground * .7, .6 + rnd(i + 7));
  dot(g, '#f4e7b0', w * .78, h * .2, 22 * s); dot(g, '#e0cf8e', w * .78 + 7 * s, h * .2 - 5 * s, 5 * s);
  for (const [speed, size, gap, a, b] of [[.18, .8, 62, '#24365c', '#24365c'], [.45, 1.15, 92, '#17423f', '#245b50']]) {
    const off = dist * speed, from = Math.floor((off - cx / s) / gap) - 1, to = Math.ceil((off + (w - cx) / s) / gap) + 1;
    for (let i = from; i <= to; i++) {
      const x = cx + (i * gap + rnd(i + size * 50) * 30 - off) * s, t = (110 + rnd(i * 3 + 1) * 70) * size * s, y = ground - 10 * s;
      poly(g, a, x - t * .28, y, x, y - t, x + t * .28, y); poly(g, b, x - t * .2, y - t * .38, x, y - t, x + t * .2, y - t * .38);
    }
  }
  box(g, '#35553a', 0, ground - 14 * s, w, h); box(g, '#5d4e42', 0, ground - 5 * s, w, h);
  const from = Math.floor((dist - cx / s) / 70) - 1, to = Math.ceil((dist + (w - cx) / s) / 70) + 1;
  for (let i = from; i <= to; i++) {
    const x = cx + (i * 70 + rnd(i) * 40 - dist) * s;
    box(g, '#76654f', x, ground + (10 + rnd(i + 5) * 34) * s, (18 + rnd(i + 2) * 22) * s, 5 * s, 3 * s);
    if (i % 12 === 0) { line(g, '#8a6a42', 5 * s, x, ground - 8 * s, x, ground - 48 * s); dot(g, '#ffd77a33', x, ground - 54 * s, 24 * s); dot(g, '#ffd77a', x, ground - 54 * s, 6 * s); }
  }
}

function crossbow(g, side, aim, colour, here, sharp) {
  g.save(); g.translate(side * 88, -128); box(g, '#6d7680', -11, -8, 22, 20, 3);
  g.globalAlpha = here ? 1 : .35; g.translate(0, -12); g.scale(side, 1); g.rotate(-aim);
  box(g, INK, -22, -6, 58, 12, 4); box(g, colour, -20, -4, 54, 8, 3);
  g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(8, 0, 27, -1.15, 1.15); g.stroke(); g.strokeStyle = colour; g.lineWidth = 5; g.stroke();
  const a = 1.15, x = 8 + 27 * Math.cos(a), y = 27 * Math.sin(a); line(g, '#f4f4f4', 1.5, x, -y, -12, 0, x, y); if (sharp) line(g, '#8fdcff77', 9, -8, 0, 34, 0); line(g, sharp ? '#dff6ff' : '#ffe9a0', sharp ? 4 : 3, -12, 0, 32, 0);
  g.restore();
}

/* The whole wagon, centred on x = 0 with its wheels on y = 0. */
export function wagon(g, v) {
  const roll = v.dist / 26;
  [[-110, 0], [-36.7, 1], [36.7, 2]].forEach(([x, i]) => {
    const hp = v.hp[i]; box(g, INK, x - 1.5, -104, 76.4, 84, 3); box(g, i % 2 ? '#8a5a34' : '#80522f', x + 1, -101, 71.4, 78, 2);
    for (let k = 1; k < 4; k++) line(g, '#5f3c22', 1.5, x + 3, -101 + k * 19.5, x + 70, -101 + k * 19.5);
    if (hp < 75) line(g, INK, 3, x + 14, -96, x + 24, -78, x + 16, -64, x + 28, -46);
    if (hp < 50) { line(g, INK, 3, x + 62, -92, x + 50, -72, x + 58, -52); poly(g, '#2a1a12', x + 44, -44, x + 58, -50, x + 64, -34, x + 50, -28); }
    if (hp < 30) poly(g, '#2a1a12', x + 22, -88, x + 38, -94, x + 44, -78, x + 30, -70);
    box(g, partColour(hp), x + 4, -27, 66 * hp / 100, 4, 2);
  });
  box(g, INK, -16, -90, 32, 32, 4); box(g, '#ffd77a', -13, -87, 26, 26, 2); line(g, INK, 3, 0, -87, 0, -61); line(g, INK, 3, -13, -74, 13, -74);
  poly(g, INK, -124, -101, -108, -131, 108, -131, 124, -101); poly(g, '#c9b28a', -118, -104, -105, -128, 105, -128, 118, -104); line(g, '#a48c63', 2, -110, -114, 110, -114);
  for (const x of [-76, 0, 76]) {
    dot(g, INK, x, -22, 24); dot(g, '#6b4526', x, -22, 21.5); dot(g, '#b98a55', x, -22, 15.5);
    for (let k = 0; k < 4; k++) { const a = roll + k * Math.PI / 4; line(g, '#5b3b22', 3, x - 17 * Math.cos(a), -22 - 17 * Math.sin(a), x + 17 * Math.cos(a), -22 + 17 * Math.sin(a)); }
    dot(g, '#d9d9d9', x, -22, 4.5);
  }
  crossbow(g, 1, v.aim.front, SEATS.front.colour, v.seats.front?.on, v.sharps?.[0] > 0); crossbow(g, -1, v.aim.back, SEATS.back.colour, v.seats.back?.on, v.sharps?.[1] > 0);
  v.hp.forEach((hp, i) => { if (hp < 35 && v.phase === 'ride') flames(g, -73.4 + i * 73.4, -58, 1 - hp / 50, v.clock + i); });
}

/* Bolts, splinters and sparks, drawn over everything else on the road. */
export function bits(g, v) {
  for (const b of v.bolts) { const l = Math.hypot(b.vx, b.vy) / 20; if (b.sharp) line(g, '#8fdcff66', 9, b.x, -b.y, b.x - b.vx / l, -b.y + b.vy / l); line(g, b.sharp ? '#dff6ff' : '#ffe9a0', b.sharp ? 4.5 : 3.5, b.x, -b.y, b.x - b.vx / l, -b.y + b.vy / l); }
  for (const p of v.puffs) { g.globalAlpha = Math.min(1, p.t * 2); const c = { dust: ['#b8a58c', 7], spark: ['#ffe08a', 3], wood: ['#c08a52', 3.5], heal: ['#8df0a0', 4] }[p.k] || ['#fff', 3]; dot(g, c[0], p.x, -p.y, c[1]); } g.globalAlpha = 1;
  for (const f of v.flying) { const e = f.t * f.t; gem(g, f.k, f.x * (1 - e), -(f.y + (90 - f.y) * e + Math.sin(f.t * 3.1) * 40), 1 - f.t * .4); }
}
export function flames(g, x, y, size, t) {
  for (let k = 0; k < 5; k++) { const h = (26 + Math.sin(t * 9 + k * 2.1) * 9) * (.7 + size), a = x - 26 + k * 13, w = 9 + size * 4; g.fillStyle = k % 2 ? '#ff8a2a' : '#ffb63d'; g.beginPath(); g.moveTo(a - w, y); g.quadraticCurveTo(a - w, y - h * .5, a + Math.sin(t * 7 + k) * 5, y - h); g.quadraticCurveTo(a + w, y - h * .5, a + w, y); g.fill(); }
}
export function gem(g, k, x, y, s = 1) {
  dot(g, ['#dfe7ef33', '#7be08a33', '#b7a4ff44'][k], x, y, 19 * s);
  if (k === 0) { dot(g, INK, x, y, 10.5 * s); dot(g, '#dfe7ef', x, y, 8.5 * s); dot(g, '#aab6c2', x, y, 5 * s); }
  else if (k === 1) { line(g, '#3f8f4c', 3 * s, x, y + 11 * s, x, y - 2 * s); for (const a of [-1, 0, 1]) { g.save(); g.translate(x, y - 1 * s); g.rotate(a * .9); g.fillStyle = '#7be08a'; g.beginPath(); g.ellipse(0, -7 * s, 4 * s, 7.5 * s, 0, 0, 7); g.fill(); g.restore(); } }
  else { poly(g, INK, x, y - 13 * s, x + 11 * s, y - 2 * s, x, y + 13 * s, x - 11 * s, y - 2 * s); poly(g, '#b7a4ff', x, y - 10 * s, x + 8 * s, y - 2 * s, x, y + 10 * s, x - 8 * s, y - 2 * s); poly(g, '#e6deff', x, y - 10 * s, x + 8 * s, y - 2 * s, x, y); }
}
/* A wolf at x, feet on the road, facing the wagon. */
export function wolf(g, w, fallen) {
  const big = w.k === 'd', s = big ? 1.55 : 1, face = w.x > 0 ? -1 : 1, body = w.flash > 0 ? '#ffffff' : big ? '#4a3a4e' : '#77727f', dark = big ? '#33273a' : '#5a5562';
  g.save(); g.translate(w.x + face * (w.lunge || 0) * 24, -(w.lunge || 0) * 10); g.scale(face * s, s);
  if (fallen) { g.globalAlpha = Math.min(1, w.t * 1.5); g.translate(0, -8); g.rotate((1.1 - w.t) * -2.4); }
  const run = fallen ? 0 : w.biting ? Math.sin(w.step * .4) * .15 : 1, a = Math.sin(w.step || 0) * run, b = Math.cos(w.step || 0) * run;
  for (const [x, k, c] of [[-20, a, dark], [16, b, dark], [-14, -a, body], [21, -b, body]]) { line(g, INK, 9, x, -18, x + k * 11, -2 + Math.min(0, k) * 4); line(g, c, 5.5, x, -18, x + k * 11, -2 + Math.min(0, k) * 4); }
  const shape = () => { g.beginPath(); for (const [x, y] of [[-26, -28], [-48, -36 - b * 4], [-30, -20], [-24, -13], [14, -13], [24, -17], [34, -22], [52, -20 + a], [54, -26], [38, -37], [35, -48], [27, -38], [12, -33], [-8, -31]]) g.lineTo(x, y); g.closePath(); };
  shape(); g.fillStyle = body; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
  if (!fallen) dot(g, '#ff5a4e', 38, -30, 2.6); poly(g, '#fff', 45, -21, 47, -15, 50, -21); g.restore();
  if (!fallen && w.hp < w.full) { const l = big ? 54 : 34, y = big ? -92 : -62; box(g, INK, w.x - l / 2 - 2, y - 2, l + 4, 8, 3); box(g, '#ff7a6e', w.x - l / 2, y, l * Math.max(0, w.hp) / w.full, 4, 2); }
}
/* A dwarf standing at x, y. */
export function dwarf(g, x, y, s, colour, t, o = {}) {
  const hop = Math.abs(Math.sin(t * 3)) * (o.lively ? 4 : 1.2); g.save(); g.translate(x, y - hop * s); g.scale(s * (o.flip ? -1 : 1), s);
  box(g, INK, -16, -9, 14, 11, 4); box(g, INK, 3, -9, 14, 11, 4); box(g, INK, -21, -46, 42, 42, 13); box(g, colour, -18, -43, 36, 36, 11); box(g, '#3b2a22', -18, -19, 36, 6); box(g, '#ffd77a', -4, -20, 8, 8, 2);
  const wave = o.wave ? -2.3 + Math.sin(t * 8) * .3 : .5 + Math.sin(t * 2) * .08; g.save(); g.translate(17, -36); g.rotate(wave); line(g, INK, 13, 0, 0, 0, 19); line(g, colour, 8.5, 0, 0, 0, 17); dot(g, '#e8b48c', 0, 20, 5); g.restore();
  line(g, INK, 13, -17, -34, -21, -17); line(g, colour, 8.5, -17, -34, -21, -18); dot(g, '#e8b48c', -21, -15, 5);
  box(g, INK, -17, -72, 34, 30, 12); box(g, '#e8b48c', -14.5, -69, 29, 24, 10);
  poly(g, INK, -19, -58, 19, -58, 16, -36, 0, -20 , -16, -36); const beard = o.beard || '#b5552e'; poly(g, beard, -16, -56, 16, -56, 13, -37, 0, -24, -13, -37); if (o.talk && Math.sin(t * 11) > 0) dot(g, '#5a2318', 0, -49, 4); else line(g, '#7a3a22', 2, -5, -50, 5, -50);
  if (t % 3.4 > .13) { dot(g, INK, -6, -61, 2.2); dot(g, INK, 6, -61, 2.2); } else { line(g, INK, 1.8, -8, -61, -4, -61); line(g, INK, 1.8, 4, -61, 8, -61); } dot(g, '#d9976e', 0, -57, 4.5);
  poly(g, '#f4e7b0', -16, -70, -30, -86, -11, -78); poly(g, '#f4e7b0', 16, -70, 30, -86, 11, -78); poly(g, INK, -21, -65, -16, -82, 0, -92, 16, -82, 21, -65); poly(g, '#9aa3ad', -17, -67, -13, -80, 0, -88, 13, -80, 17, -67); box(g, '#dfe5ea', -20, -70, 40, 6, 2);
  g.restore();
}

/* Inside the wagon, where the three workbenches will go. */
export function cabin(g, w, h, dist, jolt) {
  const s = Math.min(w / 560, h / 300);
  g.fillStyle = '#4a2f22'; g.fillRect(0, 0, w, h);
  for (let y = 0, i = 0; y < h; y += 44 * s, i++) { box(g, i % 2 ? '#53362a' : '#4d3226', 0, y, w, 42 * s); }
  box(g, '#33201a', 0, h - 52 * s, w, 52 * s); box(g, '#5f4030', 0, h - 56 * s, w, 7 * s);
  const sway = Math.sin(dist / 55) * .12 + jolt * Math.sin(dist / 6) * .25, lx = w / 2 + Math.sin(sway) * 62 * s, ly = Math.cos(sway) * 62 * s;
  dot(g, '#ffd77a14', lx, ly, 200 * s); dot(g, '#ffd77a1c', lx, ly, 110 * s); line(g, INK, 3 * s, w / 2, 0, lx, ly); box(g, INK, lx - 13 * s, ly - 4 * s, 26 * s, 34 * s, 5 * s); box(g, '#ffd77a', lx - 9 * s, ly + 2 * s, 18 * s, 22 * s, 3 * s);
  const by = h - 60 * s;
  ['Dwarves', 'Potions', 'Runes'].forEach((n, i) => {
    const x = w / 2 + (i - 1) * 176 * s;
    box(g, INK, x - 72 * s, by - 62 * s, 144 * s, 15 * s, 3 * s); box(g, '#a9713f', x - 70 * s, by - 60 * s, 140 * s, 11 * s, 2 * s);
    for (const k of [-58, 48]) box(g, '#6b4526', x + k * s, by - 48 * s, 10 * s, 52 * s);
    const y = by - 62 * s;
    if (i === 0) { poly(g, '#f4e7b0', x - 20 * s, y - 14 * s, x - 38 * s, y - 34 * s, x - 14 * s, y - 28 * s); poly(g, '#f4e7b0', x + 20 * s, y - 14 * s, x + 38 * s, y - 34 * s, x + 14 * s, y - 28 * s); poly(g, '#d9822b', x - 24 * s, y - 6 * s, x - 20 * s, y - 28 * s, x, y - 42 * s, x + 20 * s, y - 28 * s, x + 24 * s, y - 6 * s); box(g, '#d9d9d9', x - 27 * s, y - 8 * s, 54 * s, 8 * s, 2 * s); }
    if (i === 1) [['#e2585f', -34], ['#4a9be0', 0], ['#63c06b', 34]].forEach(([c, k]) => { box(g, '#e8e2d2', x + (k - 4) * s, y - 38 * s, 8 * s, 16 * s, 2 * s); dot(g, '#e8e2d2', x + k * s, y - 14 * s, 14 * s); dot(g, c, x + k * s, y - 13 * s, 11 * s); });
    if (i === 2) { box(g, '#6d7680', x - 26 * s, y - 50 * s, 52 * s, 50 * s, 6 * s); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) box(g, (r + q) % 2 ? '#ffe08a' : '#dfe3e6', x + (-20 + q * 14) * s, y + (-44 + r * 14) * s, 12 * s, 12 * s, 2 * s); }
    g.fillStyle = '#f3e6cc'; g.font = `600 ${Math.max(13, 16 * s)}px system-ui, sans-serif`; g.textAlign = 'center'; g.fillText(n, x, by - 18 * s);
  });
}

/* Fit a canvas to its box at the screen's sharpness. Returns the size in CSS pixels. */
export function fit(cv) {
  const r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * q), h = Math.round(r.height * q);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); return [g, r.width, r.height];
}
