// The victory ending: a few scenes after the vampire lord falls. Each screen plays it at its own pace.
import { SEATS } from './rules.js';
import { INK, rnd, box, dot, poly, line, wagon, dwarf, flames, fit } from './looks.js';

export const ENDING = [
  'You did it! The vampire lord turns to ash at his own gate, and the sun comes up over the Hollowwood.',
  'The mountain gates swing open. Everyone in the hold has come out to cheer you home.',
  'One little spark goes into the great forge. The fire roars, and the curse is broken.',
  'One by one, every hearth is lit again. Even the mountain looks happy.',
  'Tonight there is a feast, and the best seats are saved for the crew of the war wagon.',
];
export const SCENE = 9;      // seconds for each
export const sceneAt = t => Math.min(ENDING.length, Math.floor(t / SCENE));   // one past the last is the thank you

/* what each player did, for the last screen */
export function deeds(o) {
  const n = k => Math.max(0, Math.round(+o.tally?.[k] || 0)), some = (c, one, many = one + 's') => c ? `${c} ${c === 1 ? one : many}` : '';
  const row = (who, ...list) => { const did = list.filter(Boolean); return did.length ? `${who}: ${did.join(', ')}` : ''; };
  return [row('Front crossbow', some(n('downfront'), 'enemy stopped', 'enemies stopped'), some(n('grabfront'), 'treasure hooked', 'treasures hooked')), row('Back crossbow', some(n('downback'), 'enemy stopped', 'enemies stopped'), some(n('grabback'), 'treasure hooked', 'treasures hooked')),
    row('Inside the wagon', some(n('fix'), 'repair'), some(n('pour'), 'potion'), some(n('solved') + n('charged'), 'rune puzzle'), some(n('cast'), 'spell'), some(n('used'), 'dwarf ability', 'dwarf abilities'))].filter(Boolean);
}

/* what it cost, and what was left */
export function tolls(o) {
  const h = (o.hurt || []).map(n => Math.round(+n || 0)), l = o.stash || [], why = { w: 'wolves', d: 'dire wolves', a: 'armored wolves', b: 'bats', fire: 'fire', rocks: 'rocks', v: 'the vampire lord' }, top = Object.entries(o.causes || {}).filter(([k, n]) => why[k] && n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${why[k]} ${Math.round(n)}`);
  return [h.length === 3 ? `Damage taken: ${h[0] + h[1] + h[2]} (back ${h[0]}, middle ${h[1]}, front ${h[2]})` : '', top.length ? `Mostly from: ${top.join(', ')}` : '', l.length === 3 ? `Left over: ${l[0] | 0} silver, ${l[1] | 0} herbs, ${l[2] | 0} moonstones` : ''].filter(Boolean);
}

const whole = { hp: [100, 100, 100], aim: { front: .6, back: .6 }, fires: [], most: 100, seats: { front: { on: 1 }, back: { on: 1 } }, clock: 0 }, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const COATS = ['#d9822b', '#4f9e5a', '#4a7fc0', '#7b5ea8', '#c9554a', '#3f9a96'], BEARDS = ['#b5552e', '#d9b45a', '#8a8f98', '#5b3b2a', '#e3ddd0'];
const sky = (g, w, h, a, b, c) => { const f = g.createLinearGradient(0, 0, 0, h * .8); f.addColorStop(0, a); f.addColorStop(.6, b); f.addColorStop(1, c || b); g.fillStyle = f; g.fillRect(0, 0, w, h); };
const stars = (g, w, h) => { for (let i = 0; i < 60; i++) dot(g, '#ffffff99', rnd(i) * w, rnd(i + 50) * h * .6, .6 + rnd(i + 9)); };
const crowd = (g, from, to, y, s, t, seed = 0) => { for (let x = from, i = seed; x <= to; x += 46 * s, i++) dwarf(g, x + rnd(i) * 12, y + rnd(i + 4) * 10, s * (.9 + rnd(i + 8) * .2), COATS[i % 6], t * (1.1 + rnd(i) * .5) + i * 1.7, { lively: true, wave: i % 3 !== 0, talk: i % 2 === 0, flip: rnd(i + 2) < .5, beard: BEARDS[i % 5] }); };
const crew = (g, x, y, s, t, gap = 74) => [['back', BEARDS[1]], ['inside', BEARDS[2]], ['front', BEARDS[0]]].forEach(([k, beard], i) => dwarf(g, x + (i - 1) * gap, y, s, SEATS[k].colour, t + i * 1.3, { wave: true, talk: i === 1, flip: i === 0, beard, lively: true }));
const confetti = (g, w, h, s, t) => { for (let i = 0; i < 70; i++) { const y = ((rnd(i) + t * (.09 + rnd(i + 3) * .08)) % 1) * h * 1.1 - 20, x = rnd(i + 40) * w + Math.sin(t * 2 + i) * 14 * s; g.save(); g.translate(x, y); g.rotate(t * 3 + i); box(g, ['#ffd77a', '#8df0a0', '#a9e2ff', '#ff9d8a', '#d9b8ff'][i % 5], -4 * s, -2.5 * s, 8 * s, 5 * s, 1); g.restore(); } };
function fireworks(g, w, h, s, t) {
  for (let i = 0; i < 5; i++) { const q = t / 1.9 + i * .37, n = Math.floor(q), k = q - n, id = n * 5 + i, x = w * (.12 + rnd(id) * .76), y = h * (.1 + rnd(id + 7) * .26), c = ['#ffd77a', '#ff9d8a', '#a9e2ff', '#8df0a0', '#d9b8ff'][id % 5];
    if (k < .25) { line(g, '#fff6d8aa', 2 * s, x, h * .6 + (y - h * .6) * (k / .25), x, h * .6 + (y - h * .6) * (k / .25) + 14 * s); continue; } const b = (k - .25) / .75; g.globalAlpha = 1 - b; for (let j = 0; j < 16; j++) { const a = j * Math.PI / 8, r = 62 * s * Math.sqrt(b) * (j % 2 ? 1 : .62); dot(g, c, x + Math.cos(a) * r, y + Math.sin(a) * r + 22 * s * b * b, 3.2 * s); } g.globalAlpha = 1; }
}

export function drawEnding(cv, view, time) {
  const [g, w, h] = fit(cv); if (!w || !h) return; const n = sceneAt(time), t = time - n * SCENE, c = view.clock, s = Math.min(w / 600, h / 385), cx = w / 2, by = h * .64, into = (y, f) => { g.save(); g.translate(cx, y); g.scale(s, s); f(); g.restore(); };
  if (n === 0) {
    const up = ease(t / 5); sky(g, w, h, up > .5 ? '#3a5a9a' : '#24305f', '#d98a6a', '#ffd9a0'); g.globalAlpha = 1 - up; g.fillStyle = '#1a0814'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    const sx = cx - 120 * s, sy = by - (up * 105 - 20) * s; g.save(); g.translate(sx, sy); g.rotate(c * .06); for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); poly(g, `rgba(255,236,170,${.2 * up})`, 0, 0, 900 * s, -60 * s, 900 * s, 60 * s); } g.restore(); dot(g, '#ffe9a066', sx, sy, 62 * s); dot(g, '#fff1b8', sx, sy, 42 * s);
    into(by, () => { for (const [x, bw, bh] of [[110, 40, 120], [158, 30, 165], [196, 60, 135], [258, 28, 180]]) { box(g, '#3a2038', x, -bh, bw, bh + 20); poly(g, '#3a2038', x - 5, -bh, x + bw / 2, -bh - 38, x + bw + 5, -bh); } });
    box(g, '#4a6a3c', 0, by - 8 * s, w, h); box(g, '#8a6a48', 0, by + 4 * s, w, h);
    into(by + 16 * s, () => { g.save(); g.translate(-105, 0); g.scale(.92, .92); wagon(g, { ...whole, dist: 0, clock: c }); g.restore(); dwarf(g, -185, -117, .62, SEATS.back.colour, c, { wave: true, lively: true, beard: BEARDS[1] }); dwarf(g, -25, -117, .62, SEATS.front.colour, c + 1, { wave: true, lively: true, flip: true });
      // his cloak, falling to ash that blows away, and his crown left behind
      const gone = ease(t / 4); for (let i = 0; i < 60; i++) { const k = Math.max(0, Math.min(1, (t - rnd(i) * 2.6) / 3)); g.globalAlpha = 1 - k; dot(g, i % 4 ? '#2a0f1a' : '#ff6a4a', 150 + (rnd(i + 5) - .5) * 52 + k * k * 170, -8 - rnd(i + 9) * 92 * (1 - gone * .4) - k * 40, 5 + rnd(i + 2) * 6); } g.globalAlpha = 1; poly(g, '#f6c445', 132, -2, 128, -22, 139, -13, 148, -26, 157, -13, 168, -22, 164, -2); });
  } else if (n === 1) {
    sky(g, w, h, '#4d86c9', '#a9d3ee', '#e9f3e0'); dot(g, '#fff1b8', w * .16, h * .16, 26 * s); const open = ease(t / 2.5);
    into(by, () => { poly(g, '#7d8aa8', -460, 40, -230, -170, -60, 40); poly(g, '#69769a', -90, 40, 150, -262, 430, 40); poly(g, '#f2f7fb', 98, -196, 150, -262, 208, -198, 182, -184, 158, -200, 128, -180);
      box(g, INK, 84, -112, 132, 140, 62); box(g, '#ffc766', 91, -105, 118, 134, 56); box(g, '#ffe6a8', 112, -70, 76, 100, 38); const dw = 59 * (1 - open * .82); box(g, '#6b4526', 91, -84, dw, 114, 4); box(g, '#6b4526', 209 - dw, -84, dw, 114, 4);
      for (const x of [68, 232]) { box(g, INK, x - 3, -132, 6, 150); poly(g, x < 100 ? '#c9554a' : '#4a7fc0', x, -132, x + 34, -122 + Math.sin(c * 4 + x) * 4, x, -108); } });
    box(g, '#5f9a4c', 0, by + 6 * s, w, h); box(g, '#b8935a', 0, by + 24 * s, w, h);
    into(by + 24 * s, () => crowd(g, -10, 270, -6, .72, c)); const roll = Math.min(t, 6), x = -330 + 235 * (1 - (1 - roll / 6) ** 2); into(by + 44 * s, () => { g.save(); g.translate(x, 0); g.scale(.86, .86); wagon(g, { ...whole, dist: x, clock: c }); dwarf(g, -80, -128, .62, SEATS.back.colour, c, { wave: true, lively: true, beard: BEARDS[1] }); dwarf(g, 0, -128, .62, SEATS.inside.colour, c + 2, { wave: true, talk: true, lively: true, beard: BEARDS[2] }); dwarf(g, 80, -128, .62, SEATS.front.colour, c + 1, { wave: true, lively: true, flip: true }); g.restore(); }); confetti(g, w, h, s, t);
  } else if (n === 2) {
    const lit = ease((t - 2.6) / 1.6); sky(g, w, h, '#1b1626', '#2c2233'); g.globalAlpha = lit; sky(g, w, h, '#5a2a1c', '#a8522a', '#e08a3a'); g.globalAlpha = 1;
    for (let i = -4; i <= 4; i++) { box(g, '#00000033', cx + i * 92 * s - 13 * s, 0, 26 * s, by); } box(g, '#2a2028', 0, by, w, h);
    into(by, () => { if (lit > 0) for (const r of [230, 160, 100]) dot(g, `rgba(255,180,70,${.13 * lit})`, 0, -70, r + Math.sin(c * 9 + r) * 6); box(g, INK, -92, -150, 184, 166, 26); box(g, '#5b5560', -86, -144, 172, 160, 22); for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) box(g, '#6d6673', -80 + q * 42 + (r % 2) * 6, -138 + r * 38, 34, 30, 5); box(g, INK, -58, -104, 116, 110, 48); box(g, lit > .3 ? '#ff8a2a' : '#17121c', -51, -97, 102, 104, 43); if (lit > 0) { g.save(); g.scale(1.25, 1.5 * lit); flames(g, 0, 3, 1.3, c); g.restore(); }
      const k = ease(t / 2.4), sx = -190 + 190 * k, sy = -72 - Math.sin(k * Math.PI) * 62 + 30 * k; if (t < 3) { dot(g, '#ffb63d33', sx, sy, 34); dot(g, '#ffd77a', sx, sy, 11); dot(g, '#fff6d8', sx, sy, 5.5); }
      if (lit > 0) for (let i = 0; i < 34; i++) { const q = (c * (.35 + rnd(i) * .3) + rnd(i + 6)) % 1, a = (rnd(i + 11) - .5) * 2; g.globalAlpha = lit * (1 - q); dot(g, i % 2 ? '#ffe08a' : '#ff9a3a', a * (50 + q * 190), -60 - q * 190 + q * q * 60, 2 + rnd(i) * 2.6); } g.globalAlpha = 1; });
    into(by + 30 * s, () => { crew(g, -205, 0, 1, c, 58); if (lit > .2) crowd(g, 130, 290, 2, .95, c, 3); else for (let i = 0; i < 4; i++) dwarf(g, 138 + i * 48, 2, .95, COATS[(i + 3) % 6], c + i, { beard: BEARDS[(i + 3) % 5], flip: true }); });
  } else if (n === 3) {
    sky(g, w, h, '#1b2558', '#5a4a8a', '#e08f7a'); stars(g, w, h); fireworks(g, w, h, s, t);
    into(by, () => { poly(g, '#39407a', -430, 40, -250, -120, -90, 40); poly(g, '#39407a', 100, 40, 260, -130, 440, 40); poly(g, '#4a5694', -265, 40, 0, -262, 265, 40); poly(g, '#eef4fb', -56, -198, 0, -262, 56, -198, 28, -180, 4, -202, -26, -178);
      // the windows of the hold, lighting up as a smile
      const lights = [[-52, -148], [-40, -162], [-28, -148], [28, -148], [40, -162], [52, -148]]; for (let i = 0; i <= 10; i++) { const a = Math.PI * (.12 + i * .076); lights.push([Math.cos(a) * 92, -122 + Math.sin(a) * 66]); } for (const p of [[-150, 8], [-182, 22], [150, 8], [182, 22], [0, -128]]) lights.push(p);
      lights.forEach(([x, y], i) => { const on = t > .5 + i * .19; if (on) dot(g, `rgba(255,190,80,${.2 + Math.sin(c * 5 + i) * .05})`, x, y, 19); box(g, INK, x - 7.5, y - 9, 15, 18, 6); box(g, on ? '#ffd36a' : '#232a55', x - 5, y - 6.5, 10, 13, 4); });
      if (t > 4) for (const x of [-70, 70]) { g.globalAlpha = Math.min(1, t - 4) * .4; dot(g, '#ff9d8a', x, -124, 15); g.globalAlpha = 1; } });
    box(g, '#3f7048', 0, by + 8 * s, w, h); into(by + 34 * s, () => { crowd(g, -285, -120, 0, .8, c, 1); crowd(g, 130, 290, 0, .8, c, 7); crew(g, 0, 6, .95, c, 62); });
  } else if (n === 4) {
    sky(g, w, h, '#4a2a20', '#7a4a2c', '#9a6236'); for (let i = -4; i <= 4; i++) box(g, '#3a2018', cx + i * 100 * s - 7 * s, 0, 14 * s, by); for (let i = 0; i < 9; i++) { const x = w * (i + .5) / 9, y = (34 + Math.sin(i * 1.9) * 8) * s; line(g, '#2a1610', 2 * s, x, 0, x, y); dot(g, '#ffd77a33', x, y + 8 * s, (30 + Math.sin(c * 6 + i) * 2) * s); dot(g, '#ffe9a0', x, y + 8 * s, 7 * s); }
    box(g, '#5a3622', 0, by, w, h); into(by - 34 * s, () => { crowd(g, -280, -130, 6, .8, c, 2); crowd(g, 145, 290, 6, .8, c, 9); box(g, '#c93a3a', -128, -150, 256, 46, 6); box(g, '#ffd77a', -122, -144, 244, 34, 4); g.fillStyle = INK; g.font = '800 19px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HEROES OF THE ROAD', 0, -126); crew(g, 0, 4, 1.08, c, 84); });
    into(by, () => { box(g, INK, -290, -28, 580, 26, 6); box(g, '#8a5a34', -286, -25, 572, 19, 4); for (const x of [-250, 250]) { box(g, INK, x - 9, -4, 18, 44); } for (let i = 0; i < 9; i++) { const x = -250 + i * 62; if (i % 3 === 0) { g.fillStyle = INK; g.beginPath(); g.ellipse(x, -34, 27, 13, 0, 0, 7); g.fill(); g.fillStyle = '#c47a3a'; g.beginPath(); g.ellipse(x, -36, 23, 10, 0, 0, 7); g.fill(); line(g, '#f1dfae', 3, x - 10, -40, x + 8, -42); } else if (i % 3 === 1) { box(g, INK, x - 11, -53, 22, 27, 4); box(g, '#b98a55', x - 8, -50, 16, 21, 3); box(g, '#fff6e0', x - 10, -56, 20, 9, 5); } else { for (const [a, b, q] of [[-9, -32, '#c93a3a'], [9, -32, '#7fb04a'], [0, -43, '#e0a03a']]) { dot(g, INK, x + a, b, 9.5); dot(g, q, x + a, b, 7.5); } } } }); confetti(g, w, h, s, t);
  } else {
    sky(g, w, h, '#12162f', '#343c6e', '#6a5a86'); stars(g, w, h); dot(g, '#f4e7b0', w * .84, h * .15, 24 * s); const y = h * .33;
    g.save(); g.translate(cx, y); g.scale(s, s); poly(g, '#262c58', -420, 60, -230, -92, -50, 60); poly(g, '#2d3466', -60, 60, 150, -130, 380, 60); for (let i = 0; i < 14; i++) dot(g, '#ffd36a', 78 + rnd(i) * 150, -44 + rnd(i + 5) * 84, 2.6); box(g, '#2f4a3a', -1000, 46, 2000, 900); g.save(); g.translate(-120, 62); g.scale(.72, .72); wagon(g, { ...whole, dist: 0, clock: c }); g.restore();
    dot(g, `rgba(255,182,61,${.12 + Math.sin(c * 5) * .02})`, 92, 50, 105); g.save(); g.translate(92, 66); g.scale(.62, .62); line(g, '#6b4526', 9, -26, 2, 26, -4); flames(g, 0, 0, .8, c); g.restore(); [['back', 30, false, BEARDS[1]], ['inside', 154, true, BEARDS[2]], ['front', 204, true, BEARDS[0]]].forEach(([k, x, flip, beard], i) => dwarf(g, x, 70, .74, SEATS[k].colour, c + i, { flip, beard, wave: i === 1 && t % 6 < 3 })); g.restore();
  }
  const k = Math.min(1, t / .6); if (k < 1) { g.fillStyle = n ? `rgba(16,12,26,${1 - k})` : `rgba(255,250,235,${1 - k})`; g.fillRect(0, 0, w, h); }
}
