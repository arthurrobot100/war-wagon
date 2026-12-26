// The runes bench: small number puzzles. Solve one before a fork for the safe road, or to cast a spell.
import { SPELLS } from './rules.js';
import { nextCount } from './world.js';
import { INK, box, line, fit } from './looks.js';
import { play } from './sounds.js';

const N = 5, clue = a => { const o = []; let n = 0; for (const v of [...a, 0]) if (v === 1) n++; else if (n) { o.push(n); n = 0; } return o.length ? o : [0]; };
const ALL = Array.from({ length: 1 << N }, (_, m) => Array.from({ length: N }, (_, i) => m >> i & 1)), col = (g, c) => g.map(r => r[c]);
/* Can it be finished by logic alone, one line at a time? If not, deal another. */
function fair(rows, cols) {
  const g = Array.from({ length: N }, () => Array(N).fill(-1));
  const push = (known, want) => { const fits = ALL.filter(a => String(clue(a)) === String(want) && a.every((v, i) => known[i] < 0 || known[i] === v)); return known.map((_, i) => fits.every(a => a[i] === fits[0][i]) ? fits[0][i] : -1); };
  for (let moved = true; moved;) { moved = false; for (let i = 0; i < N; i++) { push(g[i], rows[i]).forEach((v, c) => { if (v !== g[i][c]) { g[i][c] = v; moved = true; } }); push(col(g, i), cols[i]).forEach((v, r) => { if (v !== g[r][i]) { g[r][i] = v; moved = true; } }); } }
  return g.every(r => r.every(v => v >= 0));
}
export function puzzle() { for (;;) { const g = Array.from({ length: N }, () => Array.from({ length: N }, () => Math.random() < .58 ? 1 : 0)), rows = g.map(clue), cols = g.map((_, c) => clue(col(g, c))); if (rows.concat(cols).filter(c => c[0] === 0).length < 2 && fair(rows, cols)) return { rows, cols, answer: g }; } }

export function runesBench(root, input) {
  const cv = root.querySelector('canvas'), start = root.querySelector('#light'), why = root.querySelector('#runewhy'), modes = [...root.querySelectorAll('[data-mode]')], play1 = root.querySelector('#runeplay'), wait = root.querySelector('#runewait'), side = root.querySelector('#runeside'), spells = [...root.querySelectorAll('[data-spell]')], book = root.querySelector('#spellbook'), other = root.querySelector('#runeother'), carry = root.querySelector('#runecarry'), time = root.querySelector('#runetime');
  const castAt = [0, 0, 0]; let want = '', last = '', solvedAt = 0;        // the puzzle in her hands: 'c0' to 'c2' for a spell, 'f' for the fork, or nothing
  root.querySelector('#runeback').onclick = () => { want = ''; play('swap'); }; other.onclick = () => { if (want === 'f') want = last; else { last = want; want = 'f'; if (!view?.fork?.lit) start.onclick(); } play('swap'); }; carry.onclick = () => { want = 'f'; play('swap'); };
  let p = puzzle(), marks = [], key = '', kept = new Map(), mode = 1, view = null, geo = null, brush = null, done = '';
  const how = root.querySelector('#how'), hint = root.querySelector('#runehint'); root.querySelector('#howb').onclick = () => { how.hidden = false; }; root.querySelector('#howok').onclick = () => { how.hidden = true; };
  hint.onclick = () => { for (const wrongFirst of [true, false]) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const want = p.answer[r][c], m = marks[r][c]; if (wrongFirst ? (m === 1 && !want) || (m === 2 && want) : want && m !== 1) { marks[r][c] = want ? 1 : 2; shown = [r, c, performance.now()]; play('mark'); check(); return; } } };
  let shown = null, paid = [];
  // in a real run, help costs moonstones: one fills in a whole line
  const buy = root.querySelector('#runebuy'), afford = () => view.stash[2] - (paid = paid.filter(t => performance.now() - t < 400)).length > 0;
  buy.onclick = () => {
    if (!view || !key || done === key) return; if (!afford()) { play('no'); return; }
    const need = p.answer.map((row, r) => row.filter((a, c) => (marks[r][c] === 1) !== !!a).length), r = need.indexOf(Math.max(...need)); if (!need[r]) return; paid.push(performance.now()); input.buys++;
    p.answer[r].forEach((a, c) => { marks[r][c] = a ? 1 : 2; }); play('grab', 2); check();
  };
  modes.forEach(b => b.onclick = () => { mode = +b.dataset.mode; modes.forEach(o => o.setAttribute('aria-pressed', o === b)); });
  start.onclick = () => { if (view?.fork && view.stash[2] > 0) { input.light = view.fork.id; want = 'f'; play('grab', 2); } else play('no'); };
  spells.forEach((b, i) => { b.innerHTML = `<b>${SPELLS.names[i]}</b><small>${SPELLS.about[i]}</small><em></em>`; b.onclick = () => {
    if (!view) return; if (view.charges[i]) { if (performance.now() - castAt[i] > 900) { castAt[i] = performance.now(); input.casts[i]++; } return; }
    if (view.runes[i]) { want = 'c' + i; play('swap'); } else if (view.stash[2] > 0 && view.holding < SPELLS.holds) { input.charm = [nextCount(), i]; want = 'c' + i; play('grab', 2); } else play('no');
  }; });
  const cell = e => { if (!geo) return null; const b = cv.getBoundingClientRect(), c = Math.floor((e.clientX - b.left - geo.x) / geo.s), r = Math.floor((e.clientY - b.top - geo.y) / geo.s); return r >= 0 && c >= 0 && r < N && c < N ? [r, c] : null; };
  const paint = e => { const q = cell(e); if (!q || brush == null || done === key) return; if (marks[q[0]][q[1]] !== brush) { marks[q[0]][q[1]] = brush; play('mark'); check(); } };
  cv.onpointerdown = e => { const q = cell(e); if (!q) return; try { cv.setPointerCapture(e.pointerId); } catch {} brush = marks[q[0]][q[1]] === mode ? 0 : mode; paint(e); }; cv.onpointermove = e => { if (brush != null) paint(e); }; cv.onpointerup = cv.onpointercancel = () => { brush = null; };
  const on = a => a.map(v => v === 1 ? 1 : 0), rowOk = i => String(clue(on(marks[i]))) === String(p.rows[i]), colOk = i => String(clue(on(col(marks, i)))) === String(p.cols[i]);
  function check() { if (!key || done === key || ![0, 1, 2, 3, 4].every(i => rowOk(i) && colOk(i))) return; done = key; solvedAt = performance.now(); if (key[0] === 'c') { input.charged = +key.slice(1); want = view?.fork?.lit && !view.fork.solved ? 'f' : ''; } else { input.solved = +key.slice(1); play('solved'); } }
  return {
    get answer() { return p.answer; },
    draw(v) {
      view = v; const f = v.fork, sp = want[0] === 'c' ? +want[1] : -1, now = sp >= 0 && v.runes[sp] ? 'c' + v.runes[sp] : want === 'f' && f?.lit && !(f.solved && performance.now() - solvedAt > 1500) ? 'f' + f.id : ''; if (now && now !== key) { key = now; if (!kept.has(now)) kept.set(now, { p: puzzle(), marks: Array.from({ length: N }, () => Array(N).fill(0)) }); ({ p, marks } = kept.get(now)); done = now[0] === 'f' && f.solved ? now : ''; }   // every unfinished puzzle is kept just as it was left
      play1.hidden = !now; wait.hidden = !!now; hint.hidden = !v.practice; buy.classList.toggle('ready', v.stash[2] > 0); if (!now) how.hidden = true; start.hidden = !f || f.lit; carry.hidden = !(f?.lit && !f.solved); book.hidden = !v.open('spells'); const rich = v.stash[2] > 0; start.classList.toggle('ready', rich); spells.forEach((b, i) => { const ready = v.charges[i], half = v.runes[i], t = ready ? 'Charged: tap to cast' : half ? 'Half done: tap to keep going' : v.holding >= SPELLS.holds ? 'You can only hold two' : '1 moonstone to start'; b.classList.toggle('charged', !!ready); b.classList.toggle('ready', !!half || (rich && !ready && v.holding < SPELLS.holds)); if (b.lastChild.textContent !== t) b.lastChild.textContent = t; });
      const secs = f && !f.solved ? Math.max(0, Math.ceil(f.left)) : null, o = sp >= 0 ? secs != null && (f.lit || rich) ? f.lit ? 'Do the fork instead' : 'Do the fork instead: 1 moonstone' : '' : last && v.runes[+last[1]] ? `Back to ${SPELLS.names[+last[1]]}` : ''; other.hidden = !o; other.classList.toggle('hot', sp >= 0); if (o && other.textContent !== o) other.textContent = o;
      time.hidden = secs == null; time.classList.toggle('last', secs != null && secs <= 15); const ts = secs == null ? '' : `Fork in ${secs}`; if (time.textContent !== ts) time.textContent = ts;
      const text = f?.solved ? 'The runes are solved, and the safe road is yours' : f?.lit ? `Your fork puzzle is waiting. The road splits in ${Math.max(0, Math.ceil(f.left))} seconds` : f ? rich ? `A fork in ${Math.max(0, Math.ceil(f.left))} seconds. Spend a moonstone and solve the runes for the safe road` : 'A fork is coming, but you need a moonstone' : v.way === 1 ? 'You are on the safe road: fewer enemies' : v.way === 2 ? 'You are on the rough road: more enemies, more loot' : v.open('spells') ? 'You can hold two of these three. Solve one to charge it, then keep it until you need it' : v.open('forks') ? 'The runes are asleep. They wake when a fork is near' : 'The runes are asleep until night 2'; if (why.textContent !== text) why.textContent = text;
      if (!now) return; const st = now[0] === 'c' ? `Charging ${SPELLS.names[sp]}. ${SPELLS.about[sp]}` : done === key ? 'Solved! The safe road is yours' : 'Solve it for the safe road'; if (side.textContent !== st) side.textContent = st;
      const [g, w, h] = fit(cv); if (!w || !h) return; const s = Math.min(w / (N + 1.9), h / (N + 1.5)), ox = (w - s * (N + 1.9)) / 2 + s * 1.8, oy = (h - s * (N + 1.5)) / 2 + s * 1.4; geo = { s, x: ox, y: oy }; g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${s * .4}px system-ui, sans-serif`;
      for (let i = 0; i < N; i++) {
        g.fillStyle = colOk(i) ? '#7be08a' : '#f8efdc'; p.cols[i].forEach((n, k, a) => g.fillText(n, ox + (i + .5) * s, oy - s * (.32 + (a.length - 1 - k) * .42))); g.fillStyle = rowOk(i) ? '#7be08a' : '#f8efdc'; p.rows[i].forEach((n, k, a) => g.fillText(n, ox - s * (.35 + (a.length - 1 - k) * .48), oy + (i + .53) * s));
        for (let c = 0; c < N; c++) { const x = ox + c * s, y = oy + i * s, m = marks[i][c]; box(g, INK, x + 1, y + 1, s - 2, s - 2, s * .12); box(g, m === 1 ? done === key ? '#8df0a0' : '#ffd77a' : '#d8d2e0', x + 3, y + 3, s - 6, s - 6, s * .1); if (shown && shown[0] === i && shown[1] === c && performance.now() - shown[2] < 1500) { g.strokeStyle = '#7be08a'; g.lineWidth = 4; g.strokeRect(x + 4, y + 4, s - 8, s - 8); } if (m === 2) { line(g, '#6d5f7d', s * .07, x + s * .32, y + s * .32, x + s * .68, y + s * .68); line(g, '#6d5f7d', s * .07, x + s * .68, y + s * .32, x + s * .32, y + s * .68); } }
      }
    },
    get hint() { return 'Each number is a run of filled squares, in order, with a gap between runs'; },
    status: v => v.fork && !v.fork.solved ? Math.max(0, Math.ceil(v.fork.left)) : null,
  };
}
