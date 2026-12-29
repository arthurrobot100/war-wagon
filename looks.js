// Drawings. Nothing here changes the game.
import { SEATS, ENEMIES, ARCHERS } from './rules.js';

export const INK = '#1a1526';
export const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
export const box = (g, f, x, y, w, h, r = 0) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const dot = (g, f, x, y, r) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const poly = (g, f, ...p) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
export const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
export const partColour = hp => hp > 85 ? '#4f9e5a' : hp > 45 ? '#d99a2b' : '#c93a3a';

/* Each night has its own sky, trees and weather. */
const SCENES = [
  { sky: ['#171d42', '#3a4478'], far: '#24365c', tree: ['#17423f', '#245b50'], grass: '#35553a', road: '#5d4e42', stone: '#76654f', moon: '#f4e7b0' },
  { sky: ['#1a1a38', '#4a4270'], far: '#2d2f57', tree: ['#252a4a', '#363c66'], grass: '#34424a', road: '#4e4650', stone: '#6a6070', moon: '#dfe4f4', mist: '#8f93c0' },
  { sky: ['#0f2530', '#2c5a62'], far: '#1c4148', tree: ['#12403a', '#1f6350'], grass: '#2f5f43', road: '#57503f', stone: '#756c50', moon: '#e9f3c8' },
  { sky: ['#2a1220', '#8a3b2c'], far: '#4a1f2a', tree: ['#1f1418', '#3a1d1d'], grass: '#4a2a22', road: '#4b3a34', stone: '#6d5040', moon: '#ffb27a', weather: 'embers' },
  { sky: ['#0d1320', '#2b3a4c'], far: '#1a2838', tree: ['#10272c', '#1a3c40'], grass: '#26433a', road: '#3d3f44', stone: '#585c62', weather: 'rain' },
  { sky: ['#16284a', '#6d8ab4'], far: '#4a668f', tree: ['#2b4a66', '#dfeaf4'], grass: '#c9d8e6', road: '#8b98a8', stone: '#b9c6d4', moon: '#ffffff', weather: 'snow' },
  { sky: ['#1a0814', '#5c1626'], far: '#33101f', tree: ['#14090f', '#2a0f1a'], grass: '#2c1a24', road: '#3c3038', stone: '#5a4650', moon: '#e0393f', castle: 1 },
];
/* The road, with the ground at y = 0 and up as negative y. */
export function forest(g, w, h, s, cx, ground, dist, night = 1, clock = 0) {
  const S = SCENES[(night - 1) % SCENES.length] || SCENES[0], sky = g.createLinearGradient(0, 0, 0, ground); sky.addColorStop(0, S.sky[0]); sky.addColorStop(1, S.sky[1]); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  if (S.moon) { for (let i = 0; i < 40; i++) dot(g, '#ffffff99', rnd(i) * w, rnd(i + 99) * ground * .7, .6 + rnd(i + 7)); dot(g, S.moon, w * .78, h * .2, 22 * s); dot(g, '#00000018', w * .78 + 7 * s, h * .2 - 5 * s, 5 * s); }
  if (S.castle) { const x = w * .5 - ((dist * .02) % 60) * s, y = ground; for (const [dx, bw, bh] of [[-110, 40, 120], [-62, 30, 165], [-24, 60, 135], [40, 28, 190], [78, 44, 128]]) { box(g, '#12060d', x + dx * s, y - bh * s, bw * s, bh * s); poly(g, '#12060d', x + (dx - 5) * s, y - bh * s, x + (dx + bw / 2) * s, y - (bh + 38) * s, x + (dx + bw + 5) * s, y - bh * s); if (bh > 125) dot(g, '#ff5a3a', x + (dx + bw / 2) * s, y - (bh - 22) * s, 3.2 * s); } }
  for (const [speed, size, gap, a, b] of [[.18, .8, 62, S.far, S.far], [.45, 1.15, 92, S.tree[0], S.tree[1]]]) {
    const off = dist * speed, from = Math.floor((off - cx / s) / gap) - 1, to = Math.ceil((off + (w - cx) / s) / gap) + 1;
    for (let i = from; i <= to; i++) { const x = cx + (i * gap + rnd(i + size * 50) * 30 - off) * s, t = (110 + rnd(i * 3 + 1) * 70) * size * s, y = ground - 10 * s; poly(g, a, x - t * .28, y, x, y - t, x + t * .28, y); poly(g, b, x - t * .2, y - t * .38, x, y - t, x + t * .2, y - t * .38); }
    if (S.mist) { g.globalAlpha = .13; for (let i = 0; i < 4; i++) box(g, S.mist, -w * .2 + ((i * w * .4 + dist * speed * -.6 * s + clock * 6) % (w * 1.4) + w * 1.4) % (w * 1.4) - w * .4, ground - (34 + i * 20) * s, w * .6, 26 * s, 13 * s); g.globalAlpha = 1; }
  }
  box(g, S.grass, 0, ground - 14 * s, w, h); box(g, S.road, 0, ground - 5 * s, w, h);
  const from = Math.floor((dist - cx / s) / 70) - 1, to = Math.ceil((dist + (w - cx) / s) / 70) + 1;
  for (let i = from; i <= to; i++) { const x = cx + (i * 70 + rnd(i) * 40 - dist) * s; box(g, S.stone, x, ground + (10 + rnd(i + 5) * 34) * s, (18 + rnd(i + 2) * 22) * s, 5 * s, 3 * s); if (i % 12 === 0) { line(g, '#8a6a42', 5 * s, x, ground - 8 * s, x, ground - 48 * s); dot(g, '#ffd77a33', x, ground - 54 * s, 24 * s); dot(g, '#ffd77a', x, ground - 54 * s, 6 * s); } }
}
/* After a fork, everyone can see which road they are on. Rough: blood-red ground, thorns and ruts. Safe: a golden road lined with lanterns. k fades it in and out. */
export function roadside(g, w, h, s, cx, ground, dist, way, k, clock) {
  if (!(k > 0) || !way) return; const rough = way === 2; g.save(); g.globalAlpha = k;
  const haze = g.createLinearGradient(0, 0, 0, ground); haze.addColorStop(0, rough ? '#8a122000' : '#ffd77a00'); haze.addColorStop(1, rough ? '#a81a2a88' : '#ffd77a3d'); g.fillStyle = haze; g.fillRect(0, 0, w, ground);
  box(g, rough ? '#3a1118' : '#5f8a3c', 0, ground - 14 * s, w, h); box(g, rough ? '#5e2622' : '#b8935a', 0, ground - 5 * s, w, h);
  const each = (gap, f) => { const from = Math.floor((dist - cx / s) / gap) - 1, to = Math.ceil((dist + (w - cx) / s) / gap) + 1; for (let i = from; i <= to; i++) f(cx + (i * gap + rnd(i + gap) * gap * .4 - dist) * s, i); };
  if (rough) {
    each(46, (x, i) => { const y = ground + (6 + rnd(i + 5) * 38) * s, r = (16 + rnd(i + 2) * 26) * s; g.fillStyle = '#2f0f12'; g.beginPath(); g.ellipse(x, y, r, 4 * s, 0, 0, 7); g.fill(); line(g, '#8a4236', 1.5 * s, x - r * .8, y + 4 * s, x + r * .8, y + 4 * s); });
    each(118, (x, i) => { const y = ground - 8 * s, t = (34 + rnd(i) * 26) * s, d = rnd(i + 3) < .5 ? -1 : 1; line(g, '#1d070c', 6 * s, x, y, x + d * t * .25, y - t * .6, x + d * t * .1, y - t); line(g, '#1d070c', 3.5 * s, x + d * t * .2, y - t * .5, x + d * t * .62, y - t * .85); line(g, '#1d070c', 3 * s, x + d * t * .12, y - t * .75, x - d * t * .3, y - t * 1.02); });
  } else {
    each(38, (x, i) => box(g, i % 2 ? '#cfae76' : '#a07d48', x, ground + (8 + rnd(i + 5) * 34) * s, (20 + rnd(i + 2) * 12) * s, 6 * s, 3 * s));
    each(125, (x, i) => { line(g, '#7a5a34', 5 * s, x, ground - 8 * s, x, ground - 50 * s); dot(g, '#ffd77a40', x, ground - 56 * s, (26 + Math.sin(clock * 5 + i) * 2) * s); dot(g, '#fff0b8', x, ground - 56 * s, 7 * s); });
  }
  g.restore();
}
/* Rain, snow and embers, in front of everything. */
export function weather(g, w, h, night, dist, clock, flash) {
  const kind = SCENES[(night - 1) % SCENES.length]?.weather;
  if (kind === 'rain') { g.strokeStyle = '#b9cbe055'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 80; i++) { const y = ((rnd(i) + clock * (1.5 + rnd(i + 3) * .5)) % 1) * h * 1.1, x = ((rnd(i + 40) * 1.2 - clock * .25 - y / h * .12) % 1.2 + 1.2) % 1.2 * w; g.moveTo(x, y); g.lineTo(x - 5, y + 20); } g.stroke(); const l = clock % 11; if (l < .12 || (l > .22 && l < .3)) { g.fillStyle = '#dfe9ff55'; g.fillRect(0, 0, w, h); } }
  if (kind === 'snow') for (let i = 0; i < 60; i++) { const y = ((rnd(i) + clock * (.1 + rnd(i + 3) * .1)) % 1) * h, x = ((rnd(i + 40) * 1.2 - clock * .1 + Math.sin(clock + i) * .01) % 1.2 + 1.2) % 1.2 * w; dot(g, '#ffffffcc', x, y, 1.2 + rnd(i + 9) * 2); }
  if (kind === 'embers') for (let i = 0; i < 26; i++) { const y = h - ((rnd(i) + clock * (.08 + rnd(i + 3) * .1)) % 1) * h, x = ((rnd(i + 40) * 1.2 - clock * .06 + Math.sin(clock * 2 + i) * .012) % 1.2 + 1.2) % 1.2 * w; dot(g, i % 2 ? '#ff9a3acc' : '#ffc46acc', x, y, 1 + rnd(i + 9) * 1.6); }
  if (flash > 0) { g.fillStyle = `rgba(215,230,255,${flash * .55})`; g.fillRect(0, 0, w, h); }
}

export const BOLT = ['#ffe9a0', '#eef4fa', '#58b8ff', '#ff8a3a'];
function crossbow(g, side, aim, colour, here, type) {
  g.save(); g.translate(side * 88, -128); box(g, '#6d7680', -11, -8, 22, 20, 3);
  g.globalAlpha = here ? 1 : .35; g.translate(0, -12); g.scale(side, 1); g.rotate(-aim);
  box(g, INK, -22, -6, 58, 12, 4); box(g, colour, -20, -4, 54, 8, 3);
  g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(8, 0, 27, -1.15, 1.15); g.stroke(); g.strokeStyle = colour; g.lineWidth = 5; g.stroke();
  const a = 1.15, x = 8 + 27 * Math.cos(a), y = 27 * Math.sin(a); line(g, '#f4f4f4', 1.5, x, -y, -12, 0, x, y); if (type) line(g, BOLT[type] + '66', 9, -8, 0, 34, 0); line(g, BOLT[type] || BOLT[0], type ? 4 : 3, -12, 0, 32, 0);
  g.restore();
}

/* The whole wagon, centred on x = 0 with its wheels on y = 0. */
/* The dwarf behind each crossbow. He cranks between shots, and goes red, sweats and slumps as he tires. */
function shooter(g, v, s, k, i) {
  const down = v.down?.[i] > 0, e = v.energies[i], tired = Math.max(0, Math.min(1, (.62 - e) / .62)), hurt = v.hurtT?.[i] > 0, crank = v.crank?.[k] || 0, t = v.clock * (1 + tired * 1.4) + i * 2;
  g.save(); g.translate(s * 56, -127); if (down) { g.translate(-s * 8, -10); g.rotate(-s * 1.5); } else { g.rotate(s * tired * .16); g.translate(hurt ? -s * 4 : 0, Math.abs(Math.sin(v.clock * (3 + tired * 5))) * tired * 2.5); g.scale(1, 1 - tired * .1); }
  dwarf(g, 0, 0, .66, SEATS[k].colour, down ? 1 : t, { flip: s < 0, beard: i ? '#d9b45a' : '#b5552e', face: hurt ? '#ff8a7a' : tired > .15 ? mixed(tired) : 0, arm: down ? .5 : -1.35 + Math.sin(crank * 18) * .7, talk: tired > .55, lively: false });
  if (!down && tired > .3) for (let n = 0; n < 3; n++) { const q = (v.clock * 1.3 + n / 3) % 1; g.globalAlpha = (1 - q) * Math.min(1, tired * 1.4); dot(g, INK, (n - 1) * 15, -58 - q * 16 + q * q * 34, 3.8); dot(g, '#9fdcff', (n - 1) * 15, -58 - q * 16 + q * q * 34, 2.6); } g.globalAlpha = 1;
  if (down) for (let n = 0; n < 3; n++) { const a = v.clock * 4 + n * 2.1; g.save(); g.rotate(s * 1.5); dot(g, '#ffd77a', Math.cos(a) * 15 - s * 44, -8 + Math.sin(a) * 5, 2.6); g.restore(); }
  g.restore();
}
const mixed = k => `rgb(${232 + k * 10 | 0},${180 - k * 88 | 0},${140 - k * 62 | 0})`;
/* armor bolted on at the camp's shop: one band of steel for each time it was bought */
function plating(g, x, n) { for (let i = 0; i < n; i++) { const y = -58 + i * 15; box(g, INK, x + 1, y, 71, 13, 3); box(g, '#7f8fa3', x + 3, y + 2, 67, 9, 2); box(g, '#b9c6d6', x + 3, y + 2, 67, 3, 2); for (const q of [9, 27, 45, 63]) dot(g, '#46525f', x + q, y + 7.5, 1.9); } }
/* iron plates over a part the repair crew has braced */
function brace(g, x, left, t) {
  g.globalAlpha = Math.min(1, left * 2); for (const y of [-97, -66]) { box(g, INK, x + 2, y, 69, 18, 4); box(g, '#aeb9c6', x + 4, y + 2, 65, 14, 3); box(g, '#dfe7ef', x + 4, y + 2, 65, 4, 2); for (const q of [10, 36, 62]) dot(g, '#5d6875', x + q, y + 9, 2.6); }
  g.strokeStyle = '#8fd8ff'; g.lineWidth = 3; g.globalAlpha *= .55 + Math.sin(t * 9) * .3; g.strokeRect(x, -104, 73, 82); g.globalAlpha = 1;
}
export function wagon(g, v) {
  const roll = v.dist / 26;
  [[-110, 0], [-36.7, 1], [36.7, 2]].forEach(([x, i]) => {
    const hp = v.hp[i] / (v.most || 100) * 100; box(g, INK, x - 1.5, -104, 76.4, 84, 3); box(g, i % 2 ? '#8a5a34' : '#80522f', x + 1, -101, 71.4, 78, 2);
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
  if (v.energies) for (const [s, k, i] of [[1, 'front', 0], [-1, 'back', 1]]) if (v.seats[k]?.on) shooter(g, v, s, k, i);
  (v.plates || []).forEach((n, i) => { if (n > 0) plating(g, -110 + i * 73.4, n); });
  (v.braced || []).forEach((b, i) => { if (b > 0) brace(g, -110 + i * 73.4, b, v.clock); });
  crossbow(g, 1, v.aim.front, SEATS.front.colour, v.seats.front?.on, v.load?.[0] || 0); crossbow(g, -1, v.aim.back, SEATS.back.colour, v.seats.back?.on, v.load?.[1] || 0);
  if (v.haste > 0) for (const s of [1, -1]) { dot(g, `rgba(255,215,122,${.28 + Math.sin(v.clock * 14) * .1})`, s * 96, -142, 40); for (let i = 0; i < 4; i++) { const k = (v.clock * 3 + i / 4) % 1; line(g, `rgba(255,240,190,${1 - k})`, 3, s * (70 - k * 34), -160 + i * 11, s * (52 - k * 34), -160 + i * 11); } }
  if (v.swift > 0) {      // the workshop is going flat out: a blazing window, flying sparks and chimney smoke
    dot(g, `rgba(255,170,60,${.35 + Math.sin(v.clock * 22) * .15})`, 0, -74, 46); box(g, '#fff2c0', -13, -87, 26, 26, 2); const arm = Math.sin(v.clock * 30) * 7; line(g, INK, 4, -7, -62, arm, -76); box(g, INK, arm - 6, -82, 12, 7, 2);
    for (let i = 0; i < 12; i++) { const k = (v.clock * 1.6 + rnd(i)) % 1, a = rnd(i + 20) * 6.28; dot(g, i % 2 ? '#ffe08a' : '#ff9a3a', Math.cos(a) * 72 * k, -74 - Math.sin(a) * 48 * k + 34 * k * k, 3.6 * (1 - k)); }
    for (let i = 0; i < 5; i++) { const k = (v.clock * .7 + i / 5) % 1; dot(g, `rgba(225,215,230,${.5 * (1 - k)})`, -k * 60 + Math.sin(i * 9) * 6, -134 - k * 74, 7 + k * 14); }
  }
  (v.fires || []).forEach((f, i) => { if (f > 0) flames(g, -73.4 + i * 73.4, -52, f / 9, v.clock + i); });
  if (v.ward > 0) { g.globalAlpha = .22 + Math.sin(v.clock * 6) * .06; g.fillStyle = '#9fd4ff'; g.beginPath(); g.ellipse(0, -36, 172, 168, 0, Math.PI, 0); g.closePath(); g.fill(); g.globalAlpha = .9; g.strokeStyle = '#dff1ff'; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1; }
}

/* Bolts, splinters and sparks, drawn over everything else on the road. */
/* the number that floats off a hit */
function numbers(g, v) {
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const n of v.nums || []) { const big = n.weak ? 13 : Math.min(27, 15 + (+n.n || 0) * 1.3), t = typeof n.n === 'number' ? String(Math.round(n.n * 10) / 10) : n.n; g.globalAlpha = Math.min(1, n.t * 2.4); g.font = `800 ${big}px system-ui, sans-serif`; g.lineWidth = 4.5; g.strokeStyle = '#1a1526'; g.strokeText(t, n.x, -n.y); g.fillStyle = n.weak ? '#b9b1c6' : n.c; g.fillText(t, n.x, -n.y); } g.globalAlpha = 1;
}
/* A bubble shows its color and the sign of the bolt that breaks it: a point for Sharp, a snowflake for Frost, a flame for Fire. */
export function sign(g, k, x, y, r) {
  dot(g, INK, x, y, r + 2.5); dot(g, ['', '#8d9aa8', '#1f6fb0', '#c4501a'][k], x, y, r); const c = '#fff', q = r * .62;
  if (k === 1) { line(g, c, r * .26, x - q, y + q, x + q * .5, y - q * .5); poly(g, c, x + q, y - q, x + q * .05, y - q * .62, x + q * .62, y - q * .05); }
  else if (k === 2) for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + Math.PI / 6; line(g, c, r * .2, x - Math.cos(a) * q, y - Math.sin(a) * q, x + Math.cos(a) * q, y + Math.sin(a) * q); }
  else { poly(g, c, x - q * .7, y + q * .5, x - q * .55, y - q * .3, x - q * .15, y + q * .05, x + q * .1, y - q, x + q * .7, y + q * .1, x + q * .5, y + q * .8, x - q * .3, y + q * .85); }
}
function bubble(g, e, t) {
  const c = BOLT[e.sh], big = e.k === 'd' ? 1.55 : 1, r = (e.k === 's' ? 47 : 43) * big + Math.sin(t * 5 + e.id) * 1.5, y = -(e.k === 's' ? 42 : 27 * big), hit = e.ring > 0;
  const f = g.createRadialGradient(e.x - r * .3, y - r * .35, r * .1, e.x, y, r); f.addColorStop(0, '#ffffff44'); f.addColorStop(.55, c + '22'); f.addColorStop(1, c + (hit ? 'ee' : '88')); g.fillStyle = f; g.beginPath(); g.arc(e.x, y, r, 0, 7); g.fill();
  g.strokeStyle = '#1a152688'; g.lineWidth = 7; g.stroke(); g.strokeStyle = c; g.lineWidth = hit ? 6 : 3.5; g.stroke(); g.strokeStyle = '#ffffffcc'; g.lineWidth = 3; g.beginPath(); g.arc(e.x, y, r - 7, 3.7, 4.5); g.stroke(); sign(g, e.sh, e.x, y - r - 3, 12);
}
export function bits(g, v) {
  if (v.hook) { const s = v.seat === 'front' ? 1 : -1, h = v.hook; line(g, '#1a1526', 4, s * 88, -140, h.x, -h.y); line(g, '#d8c19a', 2, s * 88, -140, h.x, -h.y); dot(g, INK, h.x, -h.y, 7); g.strokeStyle = '#dfe5ea'; g.lineWidth = 3.5; g.beginPath(); g.arc(h.x, -h.y, 7, 0, 4.4); g.stroke(); }
  for (const b of v.bolts) { const l = Math.hypot(b.vx, b.vy) / 20; if (b.type) line(g, BOLT[b.type] + '66', 9, b.x, -b.y, b.x - b.vx / l, -b.y + b.vy / l); const p = b.type ? 1 : b.power ?? 1, wob = (1 - p) * Math.sin(v.clock * 40 + b.x * .1) * 5; g.globalAlpha = .45 + .55 * p; line(g, BOLT[b.type || 0], b.type ? 4.5 : 1.6 + 1.9 * p, b.x, -b.y + wob, b.x - b.vx / l * (.6 + .4 * p), -b.y + b.vy / l * (.6 + .4 * p) - wob); g.globalAlpha = 1; }
  for (const p of v.puffs) { g.globalAlpha = Math.min(1, p.t * 2); const c = { dust: ['#b8a58c', 7], spark: ['#ffe08a', 3], wood: ['#c08a52', 3.5], heal: ['#8df0a0', 4], steam: ['#e6eef5', 5], ice: ['#a9e2ff', 3.5], flame: ['#ff8a2a', 6], bat: ['#6b3a5a', 4], bubble: ['#e8f6ff', 4.5] }[p.k] || ['#fff', 3]; dot(g, c[0], p.x, -p.y, c[1]); } g.globalAlpha = 1;
  for (const b of v.blasts || []) { const k = 1 - b.t / .5, r = 88 * (1 - (1 - k) ** 3); g.globalAlpha = 1 - k; dot(g, '#ff7a1f66', b.x, -b.y, r); dot(g, '#ffd77a88', b.x, -b.y, r * .62); dot(g, '#fff6d8', b.x, -b.y, r * .3 * (1 - k)); g.strokeStyle = '#ffd77a'; g.lineWidth = 7 * (1 - k) + 1; g.beginPath(); g.arc(b.x, -b.y, r, 0, 7); g.stroke(); } g.globalAlpha = 1;
  for (const z of v.zaps || []) { g.globalAlpha = Math.min(1, z.t * 3); const n = 6, p = []; for (let i = 0; i <= n; i++) p.push(z.x + (z.tx - z.x) * i / n + (i && i < n ? (rnd(i + Math.floor(z.t * 30)) - .5) * 34 : 0), -(z.y + (z.ty - z.y) * i / n)); line(g, z.c + '55', 11, ...p); line(g, z.c, 3.5, ...p); } g.globalAlpha = 1;
  for (const f of v.flying) { const e = f.t * f.t; gem(g, f.k, f.x * (1 - e), -(f.y + (90 - f.y) * e + Math.sin(f.t * 3.1) * 40), 1 - f.t * .4); }
  numbers(g, v);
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
/* A rock on the road, turning as it comes. */
/* a rune stone. Each has its own shape as well as its own color, so it can be called either way */
export const RUNE_COLOURS = ['#ff7466', '#79c0ff', '#ffd45e', '#7fe08d'];
export function rune(g, k, x, y, s = 1, glow = 1) {
  const c = RUNE_COLOURS[k]; g.save(); g.translate(x, y); g.scale(s, s); if (glow) { dot(g, c + '2e', 0, 0, 27); dot(g, c + '33', 0, 0, 22); }
  poly(g, INK, -9, -19, 9, -19, 19, -8, 17, 11, 7, 19, -9, 19, -19, 8, -17, -9); poly(g, '#4a4460', -8, -16, 8, -16, 16, -7, 14, 9, 6, 16, -8, 16, -16, 7, -14, -8);
  if (k === 0) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(g, c, 2.6, Math.cos(a) * 7.5, Math.sin(a) * 7.5, Math.cos(a) * 11.5, Math.sin(a) * 11.5); } dot(g, c, 0, 0, 5.6); }
  else if (k === 1) { dot(g, c, -1, 0, 9.5); dot(g, '#4a4460', 4, -2.5, 8); }
  else if (k === 2) { const p = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 4.6 : 11; p.push(Math.cos(a) * q, Math.sin(a) * q); } poly(g, c, ...p); }
  else { g.rotate(.6); g.fillStyle = c; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(11, -2, 0, 9); g.quadraticCurveTo(-11, -2, 0, -12); g.fill(); line(g, '#2c6b3a', 2, 0, -6, 0, 12); }
  g.restore();
}
/* the supply crate, on its own little wheels, with a mark for every pull. They turn green once done */
export function supplies(g, c, t) {
  g.save(); g.translate(c.x + Math.sin(t * 60) * c.shake * 3, 0); g.rotate(Math.sin(t * 47) * c.shake * .07);
  for (const x of [-15, 15]) { dot(g, INK, x, -5, 7.5); dot(g, '#b98a55', x, -5, 5); }
  box(g, INK, -26, -44, 52, 38, 4); box(g, '#c08a4a', -23.5, -41.5, 47, 33, 2); for (const y of [-31, -20]) line(g, '#8a5f30', 2, -23, y, 23, y); line(g, '#e0ab66', 5, -20, -12, 20, -38); g.strokeStyle = '#8a5f30'; g.lineWidth = 3; g.strokeRect(-22, -40, 44, 30);
  box(g, INK, -8, -32, 16, 14, 3); dot(g, '#ffd77a', 0, -25, 4.5); g.restore();
  // a row of pulls for each shooter, in his own color: the back's on the left, the front's on the right
  c.left.forEach((n, who) => { for (let i = 0; i < 4; i++) { const x = c.x + (who ? -7 - i * 9 : 7 + i * 9); dot(g, INK, x, -56, 4.6); dot(g, i < n ? who ? '#4a9ae0' : '#f2952e' : '#6fd07e', x, -56, 3.1); } });
}
/* water from a shooter's pump, falling on the fire below */
export function water(g, seat, part, t) {
  const sx = seat ? -60 : 60, ex = -73.4 + part * 73.4; for (let i = 0; i < 16; i++) { const k = (t * 1.7 + i / 16) % 1, x = sx + (ex - sx) * k + Math.sin(i * 7) * 6 * k, y = -142 - Math.sin(k * Math.PI) * 26 + 84 * k * k; dot(g, i % 3 ? '#8fd8ffcc' : '#e6f7ffdd', x, y, 4.4 - k * 1.2); }
  for (let i = 0; i < 4; i++) { const k = (t * .9 + i / 4) % 1; dot(g, `rgba(235,242,250,${.4 * (1 - k)})`, ex + Math.sin(i * 5 + t) * 16, -70 - k * 50, 7 + k * 9); }
}
export function boulder(g, x, y, turn, s = 1) {
  g.save(); g.translate(x, -y); g.scale(s, s); g.rotate(turn); const p = [-19, 5, -15, -11, -3, -18, 12, -14, 19, -1, 14, 12, 1, 18, -13, 15]; poly(g, INK, ...p.map(v => v * 1.17)); poly(g, '#8f8a96', ...p); poly(g, '#aca7b3', -15, -11, -3, -18, 12, -14, 3, -5, -9, -2); poly(g, '#6e6975', 14, 12, 1, 18, -13, 15, -2, 8); line(g, '#5d5864', 2, 3, -5, 8, 3, 5, 10); g.restore();
}
/* Any enemy. Ground ones stand on the road and face the wagon. */
export function foe(g, e, fallen) { if (e.k === 'b') bat(g, e); else if (e.k === 'i') wisp(g, e); else if (e.k === 'v') lord(g, e); else if (e.k === 's') archer(g, e, fallen); else if (e.k === 'f') { fireball(g, e); return; } else if (e.k === 'r') { arrow(g, e); return; } else { if (e.lit && !fallen) { const b = e.k === 'd' ? 1.5 : 1; dot(g, '#ff8a2a2e', e.x, -26 * b, 44 * b); flames(g, e.x - Math.sign(e.x) * -6, -30 * b, .55 * b, (e.step || 0) * .12); } wolf(g, e, fallen); } if (e.cold && !fallen) ice(g, e); if (e.sh && !fallen) bubble(g, e, (e.step || 0) * .1); }
/* anything slowed by frost, from a bolt or a potion, wears ice */
function ice(g, e) {
  const big = e.k === 'v' ? 2.6 : e.k === 'd' ? 1.7 : e.k === 'b' || e.k === 'i' ? .8 : 1, y = -e.y - (ENEMIES[e.k].fly ? 0 : 20 * big); dot(g, '#a9e2ff33', e.x, y, 34 * big);
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + e.id, r = (17 + (i % 2) * 9) * big, x = e.x + Math.cos(a) * r, q = y + Math.sin(a) * r * .7, k = 5 * Math.sqrt(big); for (let j = 0; j < 3; j++) { const b = j * Math.PI / 3 + e.step * .1; line(g, '#f2fbff', 1.8, x - Math.cos(b) * k, q - Math.sin(b) * k, x + Math.cos(b) * k, q + Math.sin(b) * k); } }
}
/* which way something in the air is heading, from how it last moved */
function heading(e) { const dx = e.x - (e.px ?? e.x + (e.x > 0 ? 1 : -1)), dy = e.y - (e.py ?? e.y); if (Math.hypot(dx, dy) > .4) { e.turn = Math.atan2(-dy, dx); e.px = e.x; e.py = e.y; } return e.turn ?? (e.x > 0 ? Math.PI : 0); }
function fireball(g, e) {
  const a = heading(e); g.save(); g.translate(e.x, -e.y); dot(g, '#ff7a2a33', 0, 0, 25); g.rotate(a); const k = Math.sin(e.step * 2) * 4;
  poly(g, '#ff7a1f', 9, -9, -32 - k, -3, -18, 0, -38 + k, 4, 9, 9); poly(g, '#ffd77a', 6, -5, -18 + k, 0, 6, 5); dot(g, INK, 0, 0, 12); dot(g, '#ff8a2a', 0, 0, 10); dot(g, '#fff0b8', 2, 0, 5.5); g.restore();
}
function arrow(g, e) { g.save(); g.translate(e.x, -e.y); g.rotate(heading(e)); line(g, '#ff5a4e55', 11, -26, 0, 14, 0); line(g, INK, 6.5, -22, 0, 14, 0); line(g, '#efe6d2', 3.2, -22, 0, 14, 0); poly(g, INK, 23, 0, 10, -8, 10, 8); poly(g, '#ff7a6e', 20, 0, 12, -5, 12, 5); poly(g, '#d9d2e6', -18, 0, -29, -6, -25, 0, -29, 6); g.restore(); }
/* A skeleton with a longbow. Its eyes glow and the ring fills as it draws. */
function archer(g, e, fallen) {
  const face = e.x > 0 ? -1 : 1, bone = e.flash > 0 ? '#fff' : e.cold ? '#a8dcf8' : '#ece4d0', k = e.drawing && !fallen ? Math.min(1, Math.max(0, e.drawClock - e.drawing) / ARCHERS.draws) : 0, walk = e.v && !fallen ? Math.sin(e.step) : 0;
  g.save(); g.translate(e.x, 0); g.scale(face, 1); if (fallen) { g.globalAlpha = Math.min(1, e.t * 1.5); g.rotate((1.1 - e.t) * -1.6); }
  const limb = (c, w, ...p) => { line(g, INK, w + 4, ...p); line(g, c, w, ...p); };
  limb(bone, 4, -3, -28, -7 - walk * 7, -14, -8 - walk * 9, -1); limb(bone, 4, 4, -28, 6 + walk * 7, -14, 5 + walk * 9, -1); poly(g, INK, -13, -53, 12, -53, 15, -22, 2, -27, -12, -20); poly(g, e.flash > 0 ? '#fff' : '#5a3f74', -10, -50, 9, -50, 11, -27, 2, -31, -9, -25);
  line(g, bone, 2.4, -6, -45, 7, -45); line(g, bone, 2.4, -5, -39, 7, -39);
  const pull = 13 * k; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(9, -44, 23, -1.25, 1.25); g.stroke(); g.strokeStyle = '#a8763f'; g.lineWidth = 3.5; g.stroke(); const bx = 9 + 23 * Math.cos(1.25), by = 23 * Math.sin(1.25); line(g, '#f4f4f4', 1.5, bx, -44 - by, bx - 4 - pull, -44, bx, -44 + by); if (k) { line(g, INK, 5, bx - 4 - pull, -44, 38, -44); line(g, '#ff9a8a', 2.6, bx - 4 - pull, -44, 38, -44); }
  limb(bone, 3.5, 4, -47, 30, -44); limb(bone, 3.5, -5, -47, -9 - pull * .5, -39, bx - 5 - pull, -44);
  dot(g, INK, 1, -63, 12); dot(g, bone, 1, -64, 9.5); box(g, bone, -3, -58, 9, 6, 2); if (k) dot(g, '#ff3a3a66', 5, -65, 7 + k * 5); dot(g, k ? '#ff3a3a' : INK, 5, -65, 2.9); dot(g, k ? '#ff3a3a' : INK, -2, -65, 2.4); poly(g, INK, -13, -66, -9, -80, 4, -79, 13, -68); poly(g, '#7d6a94', -9, -68, -6, -77, 3, -76, 9, -69);
  g.restore(); if (k) { g.strokeStyle = '#1a1526aa'; g.lineWidth = 7; g.beginPath(); g.arc(e.x, -46, 45, 0, 7); g.stroke(); g.strokeStyle = '#ff5a4e'; g.lineWidth = 4; g.beginPath(); g.arc(e.x, -46, 45, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.stroke(); }
  if (!fallen && e.hp < e.full) bar(g, e.x, -98, 34, e.hp / e.full);
}
function bar(g, x, y, l, part) { box(g, INK, x - l / 2 - 2, y - 2, l + 4, 8, 3); box(g, '#ff7a6e', x - l / 2, y, l * Math.max(0, part), 4, 2); }
function bat(g, e) {
  if (e.lit) { const x = e.x, t = -e.y + 14, k = Math.sin(e.step * 1.3) * 4; dot(g, '#ff8a2a2e', x, t, 34); poly(g, '#ff7a1f', x - 13, t - 8, x - 9, t + 16 + k, x - 3, t + 8, x + 1, t + 27 - k, x + 6, t + 9, x + 11, t + 17 + k, x + 13, t - 8); poly(g, '#ffe08a', x - 6, t - 6, x - 2, t + 9, x + 1, t + 14 - k, x + 7, t - 6); }
  const f = Math.sin(e.step * 1.7) * 13, c = e.flash > 0 ? '#fff' : e.cold ? '#5fb0e6' : e.carrying ? '#8a6a2e' : '#6b3a5a', y = -e.y; const wing = (d, k) => poly(g, d, e.x, y - 4 * k, e.x - 14, y - 12 - f * .4, e.x - 36, y - 8 - f, e.x - 27, y + 3 - f * .4, e.x - 15, y + 6, e.x, y + 13 * k, e.x + 15, y + 6, e.x + 27, y + 3 - f * .4, e.x + 36, y - 8 - f, e.x + 14, y - 12 - f * .4);
  g.lineJoin = 'round'; wing(INK, 1.4); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); wing(c, 1); dot(g, c, e.x, y - 2, 9); poly(g, c, e.x - 8, y - 8, e.x - 6, y - 17, e.x - 1, y - 10); poly(g, c, e.x + 8, y - 8, e.x + 6, y - 17, e.x + 1, y - 10); dot(g, '#ffd23e', e.x - 3.5, y - 4, 2.2); dot(g, '#ffd23e', e.x + 3.5, y - 4, 2.2); if (e.carrying) dot(g, '#ffe9a0', e.x, y + 15, 6); if (e.cold) dot(g, '#a9e2ff55', e.x, y, 20);
}
function wisp(g, e) { const y = -e.y + Math.sin(e.step * .5) * 5, r = 11 + Math.sin(e.step) * 1.5; dot(g, '#ff7a2a22', e.x, y, r * 3.2); dot(g, '#ff8a2a55', e.x, y, r * 1.9); poly(g, '#ff7a1f', e.x - r, y + 2, e.x - r * .3, y - r * 2.3, e.x + r * .2, y - r * 1.1, e.x + r * .7, y - r * 1.8, e.x + r, y + 2); dot(g, e.flash > 0 ? '#fff' : '#ff7a1f', e.x, y + 2, r); dot(g, '#ffe08a', e.x, y + 4, r * .6); dot(g, INK, e.x - 3.5, y + 2, 1.9); dot(g, INK, e.x + 3.5, y + 2, 1.9); }
/* The vampire lord: a cloak with wings, a pale mask and a crown. */
function lord(g, e) {
  g.save(); g.translate(e.x, -e.y); g.scale(.86, .86); const x = 0, y = 0, f = Math.sin(e.step * .35) * 12, c = e.flash > 0 ? '#fff' : '#3a0f1e'; dot(g, '#e0393f1c', x, y, 92);
  g.lineJoin = 'round'; poly(g, INK, x - 10, y - 22, x - 52, y - 52 - f, x - 96, y - 22 - f, x - 74, y - 6 - f * .5, x - 60, y + 12, x - 40, y + 6, x - 24, y + 30, x, y + 62, x + 24, y + 30, x + 40, y + 6, x + 60, y + 12, x + 74, y - 6 - f * .5, x + 96, y - 22 - f, x + 52, y - 52 - f, x + 10, y - 22); g.strokeStyle = '#e0393f'; g.lineWidth = 2.5; g.stroke();
  poly(g, c, x - 20, y - 16, x - 30, y + 34, x - 10, y + 26, x, y + 56, x + 10, y + 26, x + 30, y + 34, x + 20, y - 16); poly(g, '#8c1c2e', x - 22, y - 12, x - 26, y - 38, x - 8, y - 20, x + 8, y - 20, x + 26, y - 38, x + 22, y - 12); dot(g, INK, x, y - 30, 16.5); dot(g, e.flash > 0 ? '#fff' : '#e8dfe6', x, y - 30, 14); poly(g, INK, x - 14, y - 36, x, y - 27, x + 14, y - 36, x + 12, y - 46, x - 12, y - 46);
  dot(g, '#ff3a3a', x - 5.5, y - 29, 2.8); dot(g, '#ff3a3a', x + 5.5, y - 29, 2.8); poly(g, '#fff', x - 4, y - 21, x - 2.5, y - 15, x - 1, y - 21); poly(g, '#fff', x + 4, y - 21, x + 2.5, y - 15, x + 1, y - 21); poly(g, '#f6c445', x - 13, y - 42, x - 15, y - 56, x - 7, y - 49, x, y - 60, x + 7, y - 49, x + 15, y - 56, x + 13, y - 42); if (e.cold) dot(g, '#a9e2ff33', x, y, 60); g.restore();
}
/* A wolf at x, feet on the road, facing the wagon. */
function wolf(g, w, fallen) {
  const big = w.k === 'd', arm = w.k === 'a', s = big ? 1.55 : arm ? 1.12 : 1, face = w.x > 0 ? -1 : 1, body = w.flash > 0 ? '#ffffff' : w.cold ? big ? '#4f8fc4' : '#7cc4f0' : big ? '#4a3a4e' : '#77727f', dark = w.cold ? big ? '#33689a' : '#4d93c4' : big ? '#33273a' : '#5a5562';
  g.save(); g.translate(w.x + face * (w.lunge || 0) * 24, -(w.lunge || 0) * 10); g.scale(face * s, s); if (fallen) { g.globalAlpha = Math.min(1, w.t * 1.5); g.translate(0, -8); g.rotate((1.1 - w.t) * -2.4); }
  const run = fallen ? 0 : w.biting ? Math.sin(w.step * .4) * .15 : 1, a = Math.sin(w.step || 0) * run, b = Math.cos(w.step || 0) * run;
  for (const [x, k, c] of [[-20, a, dark], [16, b, dark], [-14, -a, body], [21, -b, body]]) { line(g, INK, 9, x, -18, x + k * 11, -2 + Math.min(0, k) * 4); line(g, c, 5.5, x, -18, x + k * 11, -2 + Math.min(0, k) * 4); }
  g.beginPath(); for (const [x, y] of [[-26, -28], [-48, -36 - b * 4], [-30, -20], [-24, -13], [14, -13], [24, -17], [34, -22], [52, -20 + a], [54, -26], [38, -37], [35, -48], [27, -38], [12, -33], [-8, -31]]) g.lineTo(x, y); g.closePath(); g.fillStyle = body; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
  if (arm) { for (const x of [-22, -7, 8]) { poly(g, INK, x - 2, -36, x + 16, -37, x + 17, -16, x - 1, -16); poly(g, '#c3ccd6', x, -34, x + 14, -35, x + 15, -18, x + 1, -18); } poly(g, INK, 26, -43, 42, -41, 48, -31, 28, -28); poly(g, '#c3ccd6', 28, -40, 41, -38, 45, -32, 30, -30); }
  if (!fallen) dot(g, '#ff5a4e', 38, -30, 2.6); poly(g, '#fff', 45, -21, 47, -15, 50, -21); g.restore(); if (!fallen && w.hp < w.full) bar(g, w.x, big ? -92 : -64, big ? 54 : 34, w.hp / w.full);
}
/* A dwarf standing at x, y. */
export function dwarf(g, x, y, s, colour, t, o = {}) {
  const hop = Math.abs(Math.sin(t * 3)) * (o.lively ? 4 : 1.2); g.save(); g.translate(x, y - hop * s); g.scale(s * (o.flip ? -1 : 1), s);
  box(g, INK, -16, -9, 14, 11, 4); box(g, INK, 3, -9, 14, 11, 4); box(g, INK, -21, -46, 42, 42, 13); box(g, colour, -18, -43, 36, 36, 11); box(g, '#3b2a22', -18, -19, 36, 6); box(g, '#ffd77a', -4, -20, 8, 8, 2);
  const skin = o.face || '#e8b48c', wave = o.arm != null ? o.arm : o.wave ? -2.3 + Math.sin(t * 8) * .3 : .5 + Math.sin(t * 2) * .08; g.save(); g.translate(17, -36); g.rotate(wave); line(g, INK, 13, 0, 0, 0, 19); line(g, colour, 8.5, 0, 0, 0, 17); dot(g, skin, 0, 20, 5); g.restore();
  line(g, INK, 13, -17, -34, -21, -17); line(g, colour, 8.5, -17, -34, -21, -18); dot(g, skin, -21, -15, 5);
  box(g, INK, -17, -72, 34, 30, 12); box(g, skin, -14.5, -69, 29, 24, 10);
  poly(g, INK, -19, -58, 19, -58, 16, -36, 0, -20 , -16, -36); const beard = o.beard || '#b5552e'; poly(g, beard, -16, -56, 16, -56, 13, -37, 0, -24, -13, -37); if (o.talk && Math.sin(t * 11) > 0) dot(g, '#5a2318', 0, -49, 4); else line(g, '#7a3a22', 2, -5, -50, 5, -50);
  if (t % 3.4 > .13) { dot(g, INK, -6, -61, 2.2); dot(g, INK, 6, -61, 2.2); } else { line(g, INK, 1.8, -8, -61, -4, -61); line(g, INK, 1.8, 4, -61, 8, -61); } dot(g, '#d9976e', 0, -57, 4.5);
  poly(g, '#f4e7b0', -16, -70, -30, -86, -11, -78); poly(g, '#f4e7b0', 16, -70, 30, -86, 11, -78); poly(g, INK, -21, -65, -16, -82, 0, -92, 16, -82, 21, -65); poly(g, '#9aa3ad', -17, -67, -13, -80, 0, -88, 13, -80, 17, -67); box(g, '#dfe5ea', -20, -70, 40, 6, 2);
  g.restore();
}

/* Fit a canvas to its box at the screen's sharpness. Returns the size in CSS pixels. */
export function fit(cv) {
  const r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * q), h = Math.round(r.height * q);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); return [g, r.width, r.height];
}
