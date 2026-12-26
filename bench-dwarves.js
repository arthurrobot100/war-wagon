// The dwarves bench: three stations with four slots each. Tap a dwarf, then tap a slot.
import { DWARVES, FORGE, REPAIRS, HEALER, BOW } from './rules.js';
import { nextHit } from './world.js';
import { play } from './sounds.js';

const TRADES = [['Smith', '#d9822b'], ['Healer', '#4f9e5a'], ['Mender', '#4a7fc0'], ['Beginner', '#a9a3b5']];
const helmet = c => `<svg viewBox="0 0 64 40" aria-hidden="true"><g stroke="#1a1526" stroke-width="2.5" stroke-linejoin="round"><path d="M17 20 3 5l17 6zM47 20 61 5l-17 6z" fill="#f4e7b0"/><path d="M14 30l4-17 14-10 14 10 4 17z" fill="${c}"/><rect x="11" y="28" width="42" height="7" rx="2" fill="#dfe5ea"/></g></svg>`;
// One picture for each skill, in the station's own colour, used on the signs and on every dwarf.
const ICONS = [
  '<path d="M4 5h11l4 3v3H4z"/><path d="M8 11h4v11H8z"/>',
  '<path d="M12 22c-1-5-1-8 0-11 1 3 1 6 0 11z"/><path d="M12 13C5 13 3 9 3 4c6 0 9 3 9 9zM12 13c7 0 9-4 9-9-6 0-9 3-9 9z"/>',
  '<path d="M21 7a5.5 5.5 0 0 1-7.6 5L6.5 21a2.2 2.2 0 0 1-3.4-2.8L11 10.4A5.5 5.5 0 0 1 17.500 2.600l-3 3 .7 3 3 .7 2.500-2.800z"/>',
].map((p, i) => `<svg class="ic ic${i}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`);
const skills = (stars, at) => `<span class="skills">${stars.map((n, i) => `<span class="sk${i}${i === at ? ' now' : ''}">${ICONS[i]}<b>${n}</b></span>`).join('')}</span>`;

const ABOUT = [`Turns silver into sharp bolts, which hit ${BOW.sharp / BOW.basic} times as hard`, 'Heals the shooters, so they are not knocked down', 'Mends the most damaged part of the wagon'];

export function dwarvesBench(root, input) {
  let picked = 0, view = null, key = '';
  root.innerHTML = DWARVES.stations.map((n, at) => `<div class="station"><div class="sign"><b>${ICONS[at]}${n}</b><span class="about">${ABOUT[at]}</span><span class="now" data-info="${at}"></span></div>${Array.from({ length: DWARVES.slots }, (_, k) => `<button class="slot" data-at="${at}" data-slot="${k}"></button>`).join('')}</div>`).join('');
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
        b.innerHTML = d ? `${helmet(TRADES[d.trade]?.[1] || '#a9a3b5')}${skills(d.stars, at)}` : '';
        b.setAttribute('aria-label', d ? `${TRADES[d.trade]?.[0]}: forge ${d.stars[0]}, healing ${d.stars[1]}, repairs ${d.stars[2]}. Working at ${DWARVES.stations[at]}` : `Empty ${DWARVES.stations[at]} slot`);
      }
    }
    const f = work(0), t = [f ? v.forge > 0 ? `Bolts in ${Math.ceil(v.forge / f)}s` : v.stash[0] < FORGE.silver ? 'Needs silver' : 'Ready' : v.stash[0] ? 'No one here' : 'Empty',
      work(1) ? `Heals shooters ${(work(1) * HEALER.heals).toFixed(1)}/s` : 'No one here', work(2) ? `Mends ${(work(2) * REPAIRS.heals).toFixed(1)}/s` : 'No one here'];
    infos.forEach((e, i) => { if (e.textContent !== t[i]) e.textContent = t[i]; });
  }
  return {
    draw, get hint() { return picked ? 'Now tap a slot' : 'Tap a dwarf, then a slot. Higher numbers work faster'; },
    status: v => DWARVES.stations.map((_, at) => v.dwarves.filter(d => d.at === at).length),
  };
}
