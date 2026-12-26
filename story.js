// The camp where everyone gathers, and the short story that plays before the first night.
import { SEATS, STORY } from './rules.js';
import { INK, rnd, box, dot, poly, line, forest, wagon, dwarf, flames, fit } from './looks.js';

export const TEXT = [
  'Deep in the mountain, the forges of the dwarf hold have gone cold. A vampire lord has cursed them.',
  'One spark of the great forge survived. Carry it home, and it can light every hearth and break the curse.',
  'But the only road runs through the Hollowwood, and his wolves hunt anything that carries light.',
  'Seven nights to the castle gate. Keep the wagon whole. Keep the spark lit.',
];
export const panelAt = t => Math.min(TEXT.length - 1, Math.floor(t / STORY.secondsEach));
const whole = { hp: [100, 100, 100], aim: { front: .15, back: .15 }, fires: [], most: 100, seats: { front: { on: 1 }, back: { on: 1 } }, clock: 0 };
const night = (g, w, h) => { const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, '#12162f'); a.addColorStop(1, '#343c6e'); g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) dot(g, '#ffffff99', rnd(i) * w, rnd(i + 50) * h * .6, .6 + rnd(i + 9)); };
const spark = (g, x, y, r, t) => { dot(g, '#ffb63d22', x, y, r * (3.4 + Math.sin(t * 6) * .4)); dot(g, '#ffb63d55', x, y, r * 2); dot(g, '#ffd77a', x, y, r); dot(g, '#fff6d8', x, y, r * .5); };
const bat = (g, x, y, s, t) => { const f = Math.sin(t * 9) * 14; poly(g, '#0a0a14', x, y, x - 20 * s, y - 18 * s, x - 62 * s, y - (12 + f) * s, x - 40 * s, y + 4 * s, x - 20 * s, y + 8 * s, x, y + 22 * s, x + 20 * s, y + 8 * s, x + 40 * s, y + 4 * s, x + 62 * s, y - (12 + f) * s, x + 20 * s, y - 18 * s); dot(g, '#ff4a40', x - 6 * s, y, 3 * s); dot(g, '#ff4a40', x + 6 * s, y, 3 * s); };

export function drawCamp(cv, view) {
  const [g, w, h] = fit(cv); if (!w || !h) return; const s = Math.min(w / 640, h / 320), cx = w / 2, ground = h * .74, t = view.clock;
  forest(g, w, h, s, cx, ground, 40, view.phase === 'rest' ? view.night : 1, t);
  g.save(); g.translate(cx - 150 * s, ground + 14 * s); g.scale(s * .95, s * .95); wagon(g, { ...whole, dist: 0, seats: view.seats, clock: t, hp: view.hp, most: view.most }); g.restore();
  g.save(); g.translate(cx + 130 * s, ground + 44 * s); g.scale(s, s);
  dot(g, '#ffb63d14', 0, -20, 170 + Math.sin(t * 5) * 6); dot(g, '#ffb63d1c', 0, -20, 90 + Math.sin(t * 7) * 5); line(g, INK, 12, -26, 2, 26, -6); line(g, '#6b4526', 7, -26, 2, 26, -6); line(g, INK, 12, -26, -6, 26, 2); line(g, '#7d5230', 7, -26, -6, 26, 2); flames(g, 0, 0, .8, t);
  [['front', -78], ['back', 78], ['inside', 150]].forEach(([k, x], i) => { const p = view.seats[k]; if (p?.on) dwarf(g, x, 6 + (i === 2 ? -6 : 0), .95, SEATS[k].colour, t + i * 1.3, { flip: x > 0, beard: ['#b5552e', '#d9b45a', '#8a8f98'][i], lively: false }); else { g.globalAlpha = .35; box(g, INK, x - 20, -14, 40, 18, 7); box(g, '#7d5230', x - 17, -11, 34, 12, 5); g.globalAlpha = 1; } });
  g.restore();
}

export function drawStory(cv, view) {
  const [g, w, h] = fit(cv); if (!w || !h) return; const n = panelAt(view.storyT), t = view.storyT - n * STORY.secondsEach, s = Math.min(w / 600, h / 330), cx = w / 2, by = h * .72, k = Math.min(1, t / .5);
  if (n === 0) {
    night(g, w, h); dot(g, '#c93a3a', cx + 150 * s, h * .2, 26 * s);
    g.save(); g.translate(cx, by); g.scale(s, s); poly(g, '#1c2140', -420, 40, -210, -150, -90, -60, 40, 40); poly(g, '#0f1226', -280, 40, 0, -230, 280, 40); poly(g, '#2b3260', -52, -180, 0, -230, 48, -184, 18, -170, -8, -186, -26, -168);
    box(g, INK, -34, -58, 68, 100, 30); box(g, '#3a2a22', -28, -52, 56, 94, 26);
    [[-110, -30], [-70, -70], [70, -66], [112, -26], [-40, -110], [42, -112]].forEach(([x, y], i) => { const lit = t < 1 + i * .75; box(g, INK, x - 10, y - 12, 20, 24, 8); box(g, lit ? '#ffb63d' : '#171b35', x - 7, y - 9, 14, 18, 6); if (lit) dot(g, '#ffb63d22', x, y, 26); });
    dwarf(g, -190, 46, 1, '#7b5ea8', view.clock, { talk: t > 1, beard: '#c9ccd2', wave: t > 4 }); g.restore();
    bat(g, cx + (220 - t * 34) * s, (h * .24) + Math.sin(t * 1.4) * 18 * s, 1.1 * s, t);
  } else if (n === 1) {
    night(g, w, h); box(g, '#2c2436', 0, by - 8 * s, w, h); box(g, '#3a3046', 0, by, w, h);
    g.save(); g.translate(cx, by + 22 * s); g.scale(s, s); g.save(); g.translate(130, 0); g.scale(.95, .95); wagon(g, { ...whole, dist: 0, clock: t }); g.restore();
    const x = -240 + Math.min(1, t / 5) * 175, y = -52 - Math.abs(Math.sin(t * 5)) * 3 * (t < 5 ? 1 : 0); dwarf(g, x - 42, 6, 1, '#d9822b', view.clock * 1.4, { lively: t < 5 }); dwarf(g, x + 42, 6, 1, '#4f9e5a', view.clock * 1.4 + 1, { lively: t < 5, flip: true, beard: '#d9b45a' });
    box(g, INK, x - 22, y - 34, 44, 50, 6); box(g, '#4b4256', x - 18, y - 30, 36, 42, 4); spark(g, x, y - 10, 11, t); line(g, INK, 4, x - 10, y - 34, x, y - 46, x + 10, y - 34); g.restore();
  } else if (n === 2) {
    forest(g, w, h, s * 1.25, cx, by, 300); g.fillStyle = '#0a0d1c99'; g.fillRect(0, 0, w, by);
    for (let i = 0; i < 9; i++) { const on = Math.sin(view.clock * (1 + rnd(i)) + i * 2) > -.75 && t > i * .45; if (!on) continue; const x = cx + (-250 + i * 62 + rnd(i + 3) * 24) * s, y = by - (26 + rnd(i + 8) * 70) * s; dot(g, '#ff5a4e', x - 6 * s, y, 3.2 * s); dot(g, '#ff5a4e', x + 6 * s, y, 3.2 * s); }
    g.save(); g.translate(cx, by + 34 * s); g.scale(s, s); dwarf(g, -60, 0, 1.1, '#4a7fc0', view.clock, { talk: t > .8, wave: t > 2 }); dwarf(g, 34, 6, 1.05, '#d9822b', view.clock * 2.2, { lively: true, flip: true, beard: '#d9b45a' }); spark(g, 82, -30, 9, t); g.restore();
  } else {
    forest(g, w, h, s, cx, by, view.dist); g.save(); g.translate(cx, by + 16 * s - Math.abs(Math.sin(view.dist / 17)) * 1.4 * s); g.scale(s, s); wagon(g, { ...whole, dist: view.dist, clock: t }); g.save(); dwarf(g, -40, -128, .62, '#4a9be0', view.clock, { wave: true, beard: '#d9b45a' }); dwarf(g, 38, -128, .62, '#f2952e', view.clock + 1, { talk: true }); g.restore(); spark(g, 0, -74, 7, view.clock); g.restore();
  }
  if (k < 1) { g.fillStyle = `rgba(16,12,26,${1 - k})`; g.fillRect(0, 0, w, h); }
}
