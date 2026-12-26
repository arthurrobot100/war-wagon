// The dwarves bench: three stations with four slots each. Tap a dwarf, then tap a slot.
import { DWARVES, FORGE, REPAIRS, HEALER, BOW } from './rules.js';
import { nextHit } from './world.js';
import { play } from './sounds.js';

const TRADES = [['Smith', '#d9822b'], ['Healer', '#4f9e5a'], ['Mender', '#4a7fc0'], ['Beginner', '#a9a3b5']];
const helmet = c => `<svg viewBox="0 0 64 40" aria-hidden="true"><g stroke="#1a1526" stroke-width="2.5" stroke-linejoin="round"><path d="M17 20 3 5l17 6zM47 20 61 5l-17 6z" fill="#f4e7b0"/><path d="M14 30l4-17 14-10 14 10 4 17z" fill="${c}"/><rect x="11" y="28" width="42" height="7" rx="2" fill="#dfe5ea"/></g></svg>`;
const stars = n => '★'.repeat(n) + '<s>' + '★'.repeat(3 - n) + '</s>';

const ABOUT = [`Turns silver into sharp bolts, which hit ${BOW.sharp / BOW.basic} times as hard`, 'Heals the shooters, so they are not knocked down', 'Mends the most damaged part of the wagon'];

export function dwarvesBench(root, input) {
  let picked = 0, view = null, key = '';
  root.innerHTML = DWARVES.stations.map((n, at) => `<div class="station"><div class="sign"><b>${n}</b><span class="about">${ABOUT[at]}</span><span class="now" data-info="${at}"></span></div>${Array.from({ length: DWARVES.slots }, (_, k) => `<button class="slot" data-at="${at}" data-slot="${k}"></button>`).join('')}</div>`).join('');
  const slots = [...root.querySelectorAll('.slot')], infos = [...root.querySelectorAll('[data-info]')];
  root.onclick = e => {
    const b = e.target.closest('.slot'); if (!b || !view) return; const at = +b.dataset.at, slot = +b.dataset.slot, here = view.dwarves.find(d => d.at === at && d.slot === slot);
    if (!picked) { if (here) { picked = here.id; play('swap'); } }
    else if (here?.id === picked) picked = 0;
    else { input.moves.push([nextHit(), picked, at, slot]); if (input.moves.length > 10) input.moves.shift(); const d = view.dwarves.find(d => d.id === picked); if (d) { if (here) { here.at = d.at; here.slot = d.slot; } d.at = at; d.slot = slot; d.busy = DWARVES.walk; } hold = 6; play('step'); picked = 0; }
    key = ''; draw(view);
  };
  let hold = 0;       // keep showing her own move until the host has heard about it
  const work = at => view.dwarves.filter(d => d.at === at && d.busy <= 0).reduce((n, d) => n + DWARVES.work[d.stars[at]], 0);
  function draw(v) {
    view = v; const k = JSON.stringify([picked, v.dwarves.map(d => [d.id, d.at, d.slot, d.busy > 0, d.stars])]);
    if (k !== key) {
      key = k;
      for (const b of slots) {
        const at = +b.dataset.at, d = v.dwarves.find(d => d.at === at && d.slot === +b.dataset.slot);
        b.className = 'slot' + (d ? ' full' : '') + (d && d.id === picked ? ' picked' : '') + (picked && (!d || d.id !== picked) ? ' open' : '') + (d?.busy > 0 ? ' busy' : '');
        b.innerHTML = d ? `${helmet(TRADES[d.trade]?.[1] || '#a9a3b5')}<span class="stars">${stars(d.stars[at])}</span>` : '';
        b.setAttribute('aria-label', d ? `${TRADES[d.trade]?.[0]}, ${d.stars[at]} stars at ${DWARVES.stations[at]}` : `Empty ${DWARVES.stations[at]} slot`);
      }
    }
    const f = work(0), t = [f ? v.forge > 0 ? `Bolts in ${Math.ceil(v.forge / f)}s` : v.stash[0] < FORGE.silver ? 'Needs silver' : 'Ready' : v.stash[0] ? 'No one here' : 'Empty',
      work(1) ? `Heals shooters ${(work(1) * HEALER.heals).toFixed(1)}/s` : 'No one here', work(2) ? `Mends ${(work(2) * REPAIRS.heals).toFixed(1)}/s` : 'No one here'];
    infos.forEach((e, i) => { if (e.textContent !== t[i]) e.textContent = t[i]; });
  }
  return {
    draw, get hint() { return picked ? 'Now tap a slot' : 'Tap a dwarf, then a slot. More stars means faster work'; },
    status: v => DWARVES.stations.map((_, at) => v.dwarves.filter(d => d.at === at).length),
  };
}
