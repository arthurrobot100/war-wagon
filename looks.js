// Drawings. Nothing here changes the game.
import { SEATS } from './rules.js';

const INK = '#1a1526';
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const box = (g, f, x, y, w, h, r = 0) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const dot = (g, f, x, y, r) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const poly = (g, f, ...p) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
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

function crossbow(g, side, aim, colour, here) {
  g.save(); g.translate(side * 88, -128); box(g, '#6d7680', -11, -8, 22, 20, 3);
  g.globalAlpha = here ? 1 : .35; g.translate(0, -12); g.scale(side, 1); g.rotate(-aim);
  box(g, INK, -22, -6, 58, 12, 4); box(g, colour, -20, -4, 54, 8, 3);
  g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(8, 0, 27, -1.15, 1.15); g.stroke(); g.strokeStyle = colour; g.lineWidth = 5; g.stroke();
  const a = 1.15, x = 8 + 27 * Math.cos(a), y = 27 * Math.sin(a); line(g, '#f4f4f4', 1.5, x, -y, -12, 0, x, y); line(g, '#ffe9a0', 3, -12, 0, 32, 0);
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
  crossbow(g, 1, v.aim.front, SEATS.front.colour, v.seats.front?.on); crossbow(g, -1, v.aim.back, SEATS.back.colour, v.seats.back?.on);
  for (const b of v.bolts) { const l = Math.hypot(b.vx, b.vy) / 20; line(g, '#ffe9a0', 4, b.x, -b.y, b.x - b.vx / l, -b.y + b.vy / l); }
  for (const p of v.puffs) { g.globalAlpha = Math.min(1, p.t * 2); const x = -73.4 + p.part * 73.4 + p.x * 60; p.k === 'dust' ? dot(g, '#b8a58c', x, -p.y, 7) : dot(g, '#ffe08a', x, -p.y, 3); } g.globalAlpha = 1;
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
