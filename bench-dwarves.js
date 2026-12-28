// The dwarves bench: three stations with four slots each. Tap a dwarf, then tap a slot.
import { SHOP } from './shop.js';
import { DWARVES, FORGE, ABILITY, SPELLS } from './rules.js';
import { nextCount } from './world.js';
import { play } from './sounds.js';

const TRADES = [['Smith', '#d9822b'], ['Healer', '#4f9e5a'], ['Mender', '#4a7fc0'], ['Beginner', '#a9a3b5']];
const helmet = c => `<svg viewBox="0 0 64 40" aria-hidden="true"><g stroke="#1a1526" stroke-width="2.5" stroke-linejoin="round"><path d="M17 20 3 5l17 6zM47 20 61 5l-17 6z" fill="#f4e7b0"/><path d="M14 30l4-17 14-10 14 10 4 17z" fill="${c}"/><rect x="11" y="28" width="42" height="7" rx="2" fill="#dfe5ea"/></g></svg>`;
// One picture for each skill, in the station's own colour, used on the signs and on every dwarf.
const ICONS = [
  '<path d="M4 5h11l4 3v3H4z"/><path d="M8 11h4v11H8z"/>',
  '<path d="M12 22c-1-5-1-8 0-11 1 3 1 6 0 11z"/><path d="M12 13C5 13 3 9 3 4c6 0 9 3 9 9zM12 13c7 0 9-4 9-9-6 0-9 3-9 9z"/>',
  '<path d="M21 7a5.5 5.5 0 0 1-7.6 5L6.5 21a2.2 2.2 0 0 1-3.4-2.8L11 10.4A5.5 5.5 0 0 1 17.500 2.600l-3 3 .7 3 3 .7 2.500-2.800z"/>',
].map((p, i) => `<svg class="ic ic${i}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`);
// the bar under a skill fills as the dwarf learns; a full skill shows a full bar
const skills = (d, at) => `<span class="skills">${d.stars.map((n, i) => `<span class="sk${i}${i === at ? ' now' : ''}">${ICONS[i]}<b>${n}</b><i class="${n >= 3 ? 'top' : ''}"><u data-xp="${i}"></u></i></span>`).join('')}</span>`;

const MAKES = [null, 'Sharp', 'Frost', 'Fire'], KNOWN = ['', 'hit one thing hardest', 'nearly stop what they hit', 'blow up a whole crowd'];
const ABOUT = [`${FORGE.gives} bolts for each crossbow`, `+${ABILITY.heals} health and full strength for both shooters`, `+${ABILITY.braces} to the weakest part, and nothing hurts it for ${ABILITY.bracedFor}s`];

export function dwarvesBench(root, input) {
  let picked = 0, view = null, key = '';
  root.innerHTML = `<div class="making" hidden><span>The forge makes</span>${[1, 2, 3].map(k => `<button data-make="${k}"><b>${MAKES[k]}: ${FORGE.costs[k]} silver</b><small></small></button>`).join('')}</div>` + DWARVES.stations.map((n, at) => `<div class="station"><div class="sign"><b>${ICONS[at]}${n}<em class="rate" data-rate="${at}"></em></b><span class="about">${ABOUT[at]}</span><button class="use" data-use="${at}"><i></i><b></b></button></div>${Array.from({ length: DWARVES.slots }, (_, k) => `<button class="slot" data-at="${at}" data-slot="${k}"></button>`).join('')}</div>`).join('');
  const slots = [...root.querySelectorAll('.slot')], uses = [...root.querySelectorAll('[data-use]')], rates = [...root.querySelectorAll('[data-rate]')], making = root.querySelector('.making'), kinds = [...root.querySelectorAll('[data-make]')];
  kinds.forEach(b => b.onclick = () => { input.make = +b.dataset.make; play('swap'); });
  let usedAt = [0, 0, 0];
  const blocked = at => { if (at) return ''; const m = view.canMake(input.make) ? input.make : 1; return view.stash[0] < FORGE.costs[m] ? `Needs ${FORGE.costs[m]} silver` : Math.min(view.ammo[0][m], view.ammo[1][m]) >= FORGE.most ? `Roof is full of ${MAKES[m]}` : ''; };
  uses.forEach((b, at) => b.onclick = () => { if (!view || !(view.able[at] >= 1) || blocked(at) || performance.now() - usedAt[at] < 600) { play('no'); return; } usedAt[at] = performance.now(); input.uses[at]++; play('swap'); });
  root.onclick = e => {
    const b = e.target.closest('.slot'); if (!b || !view) return; const at = +b.dataset.at, slot = +b.dataset.slot, here = view.dwarves.find(d => d.at === at && d.slot === slot);
    if (!picked) { if (here) { picked = here.id; play('swap'); } }
    else if (here?.id === picked) picked = 0;
    else { input.moves.push([nextCount(), picked, at, slot]); if (input.moves.length > 10) input.moves.shift(); const d = view.dwarves.find(d => d.id === picked); if (d) { if (here) { here.at = d.at; here.slot = d.slot; } d.at = at; d.slot = slot; d.busy = DWARVES.walk; } play('step'); picked = 0; }
    key = ''; draw(view);
  };
  const work = at => view.dwarves.filter(d => d.at === at && d.busy <= 0).reduce((n, d) => n + DWARVES.work[d.stars[at]], 0) * (1 + .25 * view.has('tea')) * (view.swift > 0 ? SPELLS.swiftTimes : 1) * (view.tonight.coffee ? SHOP.coffee.speed : 1);
  /* how long a full charge takes there, with one dwarf added or taken away */
  const wait = (at, plus, minus) => { const n = view.dwarves.filter(d => d.at === at && d !== minus).concat(plus || []).reduce((n, d) => n + DWARVES.work[d.stars[at]], 0) * (1 + .25 * view.has('tea')) * (view.swift > 0 ? SPELLS.swiftTimes : 1) * (view.tonight.coffee ? SHOP.coffee.speed : 1); return n ? `${Math.round(ABILITY.work[at] / n)}s` : 'never'; };
  function draw(v) {
    view = v; const k = JSON.stringify([picked, v.dwarves.map(d => [d.id, d.at, d.slot, d.busy > 0, d.stars])]);
    if (k !== key) {
      key = k;
      for (const b of slots) {
        const at = +b.dataset.at, d = v.dwarves.find(d => d.at === at && d.slot === +b.dataset.slot);
        b.className = 'slot' + (d ? ' full' : '') + (d && d.id === picked ? ' picked' : '') + (picked && (!d || d.id !== picked) ? ' open' : '') + (d?.busy > 0 ? ' busy' : '');
        b.innerHTML = d ? `${helmet(TRADES[d.trade]?.[1] || '#a9a3b5')}${skills(d, at)}` : '';
        b.setAttribute('aria-label', d ? `${TRADES[d.trade]?.[0]}: forge ${d.stars[0]}, healing ${d.stars[1]}, repairs ${d.stars[2]}. Working at ${DWARVES.stations[at]}` : `Empty ${DWARVES.stations[at]} slot`);
      }
    }
    for (const b of slots) { const d = v.dwarves.find(d => d.at === +b.dataset.at && d.slot === +b.dataset.slot); if (d) b.querySelectorAll('[data-xp]').forEach((u, i) => { const w = Math.round(d.xp[i] * 100) + '%'; if (u.style.width !== w) u.style.width = w; }); }
    const mover = v.dwarves.find(d => d.id === picked);
    rates.forEach((e, at) => { const now = wait(at), then = mover ? mover.at === at ? wait(at, null, mover) : wait(at, mover) : now, t = then !== now ? `${now} \u2192 ${then}` : now === 'never' ? 'no dwarf' : `every ${now}`, c = 'rate' + (then === now ? '' : mover.at === at ? ' worse' : ' better'); if (e.textContent !== t) e.textContent = t; if (e.className !== c) e.className = c; });
    making.hidden = false; root.classList.add('four'); const lack = [v.needs(0), v.needs(1)]; if (!v.canMake(input.make)) input.make = 1; kinds.forEach(b => { b.hidden = !v.canMake(+b.dataset.make); const m = +b.dataset.make, t = `Front ${v.ammo[0][m]}, back ${v.ammo[1][m]}`, l = b.lastChild; b.setAttribute('aria-pressed', m === input.make); b.classList.toggle('wanted', lack[0].includes(m) || lack[1].includes(m)); if (l.textContent !== t) l.textContent = t; });
    uses.forEach((b, at) => {
      const n = v.able[at], rate = work(at), stop = blocked(at), full = n >= 1, t = full ? stop || [`Send ${FORGE.gives + SHOP.anvil.bolts * (v.kept.anvil || 0) + 4 * v.has('whet', 2)} ${MAKES[input.make]}`, 'Heal the shooters', 'Fix the weakest part'][at] : rate ? `Ready in ${Math.max(1, Math.ceil((1 - n) * ABILITY.work[at] / rate))}s` : 'No one here';
      b.classList.toggle('ready', full && !stop); const w = Math.round(n * 100) + '%', i = b.firstChild, l = b.lastChild; if (i.style.width !== w) i.style.width = w; if (l.textContent !== t) l.textContent = t;
    });
  }
  return {
    draw, get hint() { return picked ? 'Tap a slot to move him. Green waits get shorter, red ones longer' : view?.canMake(2) ? `${MAKES[input.make]} bolts ${KNOWN[input.make]}. Tap a full button to use it` : 'Tap a full button to use it. More dwarves at a job fill it faster'; },
    status: v => { view = v; return DWARVES.stations.map((_, at) => ({ n: v.able[at], ready: v.able[at] >= 1 && !blocked(at) })); },
  };
}
