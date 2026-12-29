// The potions bench: swap two gems to line up three. Full bar plus herbs makes a potion.
import { BREW } from './rules.js';
import { INK, box, dot, poly, fit } from './looks.js';
import { play } from './sounds.js';

const COLS = 8, ROWS = 5, KINDS = 5, any = () => Math.random() * KINDS | 0;
function gemShape(g, k, x, y, r) {
  const draw = (f, r) => [() => dot(g, f, x, y, r), () => poly(g, f, x, y - r * 1.25, x + r * 1.1, y, x, y + r * 1.25, x - r * 1.1, y), () => poly(g, f, x - r * 1.15, y + r * .9, x, y - r * 1.15, x + r * 1.15, y + r * .9), () => box(g, f, x - r * .95, y - r * .95, r * 1.9, r * 1.9, r * .25), () => poly(g, f, x - r * .6, y - r, x + r * .6, y - r, x + r * 1.15, y, x + r * .6, y + r, x - r * .6, y + r, x - r * 1.15, y)][k]();
  draw(INK, r * 1.14); draw(['#e2585f', '#4a9be0', '#63c06b', '#f6c445', '#b08cf0'][k], r); g.globalAlpha *= .35; dot(g, '#fff', x - r * .25, y - r * .3, r * .22); g.globalAlpha = 1;
}

/* a burst gem wears a glowing ring and arrows pointing along its row */
function burstMark(g, x, y, s, t) {
  g.lineWidth = s * .06; g.strokeStyle = '#fff6d0'; g.globalAlpha = .65 + .35 * Math.sin(t / 160); g.beginPath(); g.arc(x, y, s * .42, 0, 7); g.stroke(); g.globalAlpha = 1;
  for (const d of [-1, 1]) { poly(g, INK, x + d * s * .33, y, x + d * s * .06, y - s * .2, x + d * s * .06, y + s * .2); poly(g, '#fff', x + d * s * .27, y, x + d * s * .09, y - s * .13, x + d * s * .09, y + s * .13); }
}

export function potionsBench(root, input) {
  const cv = root.querySelector('canvas'), bar = root.querySelector('.fill i'), label = root.querySelector('.fill span'), pours = [...root.querySelectorAll('[data-pour]')];
  const about = [`+${BREW.mend} to every part, and washes off every bubble`, `Faster bolts that pierce ${BREW.haste.pierce} more enemies, for ${BREW.haste.lasts} seconds`, `Slows enemies for ${BREW.frost.lasts} seconds, and puts out every fire`];
  pours.forEach((b, i) => { b.querySelector('small').textContent = about[i]; b.append(document.createElement('u')); }); const peak = [0, 0, 0]; const need = () => BREW.gems - 6 * (view?.has('bottle') || 0);
  let grid = [], charge = 0, busy = 0, next = null, picked = null, chain = 0, view = null, geo = null, last = 0, from = null, blasts = [];
  const at = (r, c) => grid[r]?.[c], make = (k, r, c) => ({ k, x: c, y: r, out: 0 });
  function runs() {
    const hit = new Set(); let bonus = 0;
    for (const [dr, dc] of [[0, 1], [1, 0]]) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const k = at(r, c)?.k; if (k == null || at(r - dr, c - dc)?.k === k) continue; let n = 1; while (at(r + dr * n, c + dc * n)?.k === k) n++;
      if (n >= 3) { for (let i = 0; i < n; i++) hit.add((r + dr * i) * COLS + c + dc * i); if (n > 3) bonus += (n - 3) * 2; }
    }
    return [hit, bonus];
  }
  const swap = (a, b) => { const t = grid[a[0]][a[1]]; grid[a[0]][a[1]] = grid[b[0]][b[1]]; grid[b[0]][b[1]] = t; };
  function canMove() { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (const [y, x] of [[r, c + 1], [r + 1, c]]) if (at(y, x)) { swap([r, c], [y, x]); const ok = runs()[0].size; swap([r, c], [y, x]); if (ok) return true; } return false; }
  const bursts = () => grid.flat().filter(q => q.burst && !q.out).length;
  // a new burst gem always goes where one swap can set it off
  function addBurst() {
    const able = new Set(); for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (const [y, x] of [[r, c + 1], [r + 1, c]]) if (at(y, x)) { swap([r, c], [y, x]); for (const i of runs()[0]) { const q = grid[i / COLS | 0][i % COLS]; if (!q.burst) able.add(q); } swap([r, c], [y, x]); }
    const q = [...able][Math.random() * able.size | 0]; if (q) { q.burst = 1; q.pop = 1; } return !!q;
  }
  function deal() { const had = bursts(); do { grid = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => { const g = make(any(), r, c); g.y = r - ROWS - 1; return g; })); while (runs()[0].size) for (const i of runs()[0]) grid[i / COLS | 0][i % COLS].k = any(); } while (!canMove()); for (let i = 0; i < had; i++) addBurst(); }
  deal();
  function settle() {
    const [hit, bonus] = runs(); if (!hit.size) { chain = 0; if (!canMove()) deal(); return; }
    // a burst gem takes its whole row with it, and sets off any other burst gem there (a Set keeps going over what is added)
    let burst = false; for (const i of hit) { const r = i / COLS | 0; if (!grid[r][i % COLS].burst) continue; burst = true; blasts.push({ r, t: 1 }); for (let c = 0; c < COLS; c++) hit.add(r * COLS + c); }
    chain++; const was = charge; charge = Math.min(need(), charge + hit.size + bonus); play(burst ? 'burst' : 'match', chain); if (was < need() && charge >= need()) play('ready');
    for (const i of hit) grid[i / COLS | 0][i % COLS].out = 1;
    busy = .17; next = () => {
      for (let c = 0; c < COLS; c++) { const keep = []; for (let r = ROWS - 1; r >= 0; r--) if (!grid[r][c].out) keep.push(grid[r][c]); let up = 1; for (let r = ROWS - 1; r >= 0; r--) grid[r][c] = keep.shift() || make(any(), -up++, c); }
      busy = .24; next = settle;
    };
  }
  function trySwap(a, b) {
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== 1) return false; swap(a, b); play('swap'); picked = null; busy = .15;
    next = () => { if (runs()[0].size) settle(); else { swap(a, b); busy = .13; next = null; play('no'); } }; return true;
  }
  const cell = e => { if (!geo) return null; const b = cv.getBoundingClientRect(), c = Math.floor((e.clientX - b.left - geo.x) / geo.s), r = Math.floor((e.clientY - b.top - geo.y) / geo.s); return at(r, c) ? [r, c] : null; };
  cv.onpointerdown = e => { const p = cell(e); if (!p || busy > 0) return; try { cv.setPointerCapture(e.pointerId); } catch {} if (picked && trySwap(picked, p)) return; picked = picked && picked[0] === p[0] && picked[1] === p[1] ? null : p; from = p; };
  cv.onpointermove = e => { if (!from || busy > 0) return; const p = cell(e); if (p && (p[0] !== from[0] || p[1] !== from[1])) { const f = from; from = null; trySwap(f, p); } };
  cv.onpointerup = cv.onpointercancel = () => { from = null; };
  pours.forEach((b, i) => b.onclick = () => { if (charge < need() || !view || view.stash[1] < BREW.herbs) { play('no'); return; } charge = 0; input.brew[i]++; });
  const fresh = root.querySelector('#reshuffle'); let paidAt = -999;
  fresh.onclick = () => { if (!view || busy > 0) return; if (view.stash[2] < 1 || performance.now() - paidAt < 400) { play('no'); return; } paidAt = performance.now(); input.buys++; picked = null; chain = 0; deal(); busy = .3; next = null; play('grab', 2); };   // the bar keeps what it had
  const more = root.querySelector('#burst'); let burstAt = -999;
  more.onclick = () => { if (!view || busy > 0) return; if (view.stash[1] < BREW.burst || bursts() >= BREW.bursts || performance.now() - burstAt < 600 || !addBurst()) { play('no'); return; } burstAt = performance.now(); input.bursts++; play('grab', 1); };
  return {
    get bursts() { return grid.flatMap((r, y) => r.flatMap((q, x) => q.burst ? [[y, x]] : [])); }, get charge() { return charge; },
    get board() { return grid.map(r => r.map(q => q.k)); }, get canMove() { return canMove(); },
    draw(v) {
      view = v; const t = performance.now(), dt = Math.min(.05, (t - last) / 1000); last = t; if (busy > 0 && (busy -= dt) <= 0) { const f = next; next = null; f?.(); }
      const [g, w, h] = fit(cv); if (!w || !h) return; const s = Math.min(w / COLS, h / ROWS), ox = (w - s * COLS) / 2, oy = (h - s * ROWS) / 2; geo = { s, x: ox, y: oy }; g.clearRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(ox, oy, s * COLS, s * ROWS); g.clip();
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) box(g, (r + c) % 2 ? '#33243f' : '#2c1f38', ox + c * s, oy + r * s, s, s);
      if (picked) box(g, '#7a62a0', ox + picked[1] * s + 2, oy + picked[0] * s + 2, s - 4, s - 4, 8);
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const q = grid[r][c], e = Math.min(1, dt * 17); q.x += (c - q.x) * e; q.y += (r - q.y) * e; if (q.out) q.out = Math.max(.01, q.out - dt * 6); gemShape(g, q.k, ox + (q.x + .5) * s, oy + (q.y + .5) * s, s * .33 * (q.out || 1)); if (q.burst) burstMark(g, ox + (q.x + .5) * s, oy + (q.y + .5) * s, s * (q.out || 1) * (1 + .5 * (q.pop = Math.max(0, (q.pop || 0) - dt * 3))), t); }
      blasts = blasts.filter(b => (b.t -= dt * 3) > 0); for (const b of blasts) { g.globalAlpha = b.t; box(g, '#fff6d0', ox, oy + (b.r + .5 - .4 * b.t) * s, s * COLS, s * .8 * b.t); g.globalAlpha = 1; }
      g.restore();
      const full = charge >= need(), herbs = v.stash[1] >= BREW.herbs; bar.style.width = charge / need() * 100 + '%'; const l = full ? herbs ? 'Ready: choose a potion' : `Ready, but needs ${BREW.herbs} herbs` : `${charge} of ${need()} gems`; if (label.textContent !== l) label.textContent = l; pours.forEach((b, i) => {
        // a running potion says how long it has left, right on its own button
        const left = i ? v.boosts[i - 1] : 0, on = left > 0; b.classList.toggle('ready', full && herbs); b.classList.toggle('running', on); peak[i] = on ? Math.max(peak[i], left) : 0;
        const say = on ? `Working: ${Math.ceil(left)} seconds left` : about[i], small = b.querySelector('small'); if (small.textContent !== say) small.textContent = say; b.querySelector('u').style.width = on ? left / peak[i] * 100 + '%' : '0';
      }); fresh.classList.toggle('ready', v.stash[2] > 0); const most = bursts() >= BREW.bursts, says = most ? 'Match a burst gem first' : `Burst gem: ${BREW.burst} herbs`; if (more.textContent !== says) more.textContent = says; more.classList.toggle('ready', !most && v.stash[1] >= BREW.burst + BREW.herbs);
    },
    get hint() { return `Swap two gems to line up three. Each potion uses ${BREW.herbs} herbs. Burst gems clear a whole row, and you can line some up for later`; }, status: () => charge / need(),
  };
}
