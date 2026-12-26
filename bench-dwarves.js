// The dwarves bench: three stations with four slots each. Tap a dwarf, then tap a slot.
import { DWARVES, FORGE, REPAIRS, HEALER, SPELLS, BOW } from './rules.js';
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

const MAKES = [null, ['Sharp', `hits ${BOW.damage[1]} times as hard`, '1 silver'], ['Frost', 'hits twice as hard and slows', '1 silver, 1 herb'], ['Fire', 'hits twice as hard and bursts', '2 silver']];
const ABOUT = ['Turns silver into better bolts for both crossbows', 'Heals the shooters, so they stay on their feet', 'Puts out fires, then mends the worst part'];

export function dwarvesBench(root, input) {
  let picked = 0, view = null, key = '';
  root.innerHTML = `<div class="making" hidden><span>The forge makes</span>${[1, 2, 3].map(k => `<button data-make="${k}"><b>${MAKES[k][0]}</b><small>uses ${MAKES[k][2]}</small></button>`).join('')}</div>` + DWARVES.stations.map((n, at) => `<div class="station"><div class="sign"><b>${ICONS[at]}${n}</b><span class="about">${ABOUT[at]}</span><span class="now" data-info="${at}"></span></div>${Array.from({ length: DWARVES.slots }, (_, k) => `<button class="slot" data-at="${at}" data-slot="${k}"></button>`).join('')}</div>`).join('');
  const slots = [...root.querySelectorAll('.slot')], infos = [...root.querySelectorAll('[data-info]')], making = root.querySelector('.making'), kinds = [...root.querySelectorAll('[data-make]')];
  kinds.forEach(b => b.onclick = () => { input.make = +b.dataset.make; play('swap'); });
  root.onclick = e => {
    const b = e.target.closest('.slot'); if (!b || !view) return; const at = +b.dataset.at, slot = +b.dataset.slot, here = view.dwarves.find(d => d.at === at && d.slot === slot);
    if (!picked) { if (here) { picked = here.id; play('swap'); } }
    else if (here?.id === picked) picked = 0;
    else { input.moves.push([nextCount(), picked, at, slot]); if (input.moves.length > 10) input.moves.shift(); const d = view.dwarves.find(d => d.id === picked); if (d) { if (here) { here.at = d.at; here.slot = d.slot; } d.at = at; d.slot = slot; d.busy = DWARVES.walk; } play('step'); picked = 0; }
    key = ''; draw(view);
  };
  const work = at => view.dwarves.filter(d => d.at === at && d.busy <= 0).reduce((n, d) => n + DWARVES.work[d.stars[at]], 0) * (1 + .15 * view.has('tea')) * (view.swift > 0 ? SPELLS.swiftTimes : 1);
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
    making.hidden = !v.open('ammo'); root.classList.toggle('four', !making.hidden); kinds.forEach(b => b.setAttribute('aria-pressed', +b.dataset.make === input.make));
    const f = work(0), cost = FORGE.costs[v.open('ammo') ? input.make : 1], short = cost.findIndex((n, k) => v.stash[k] < n);
    const t = [!f ? 'No one here' : v.forge > 0 ? `${MAKES[v.forging][0]} bolts in ${Math.ceil(v.forge / f)}s` : short >= 0 ? `Needs ${['silver', 'herbs', 'moonstones'][short]}` : 'Ready', work(1) ? `Heals ${(work(1) * HEALER.heals).toFixed(1)} a second` : 'No one here', work(2) ? v.fires.some(x => x > 0) ? 'Fighting the fire' : `Mends ${(work(2) * REPAIRS.heals).toFixed(1)} a second` : 'No one here'];
    infos.forEach((e, i) => { if (e.textContent !== t[i]) e.textContent = t[i]; });
  }
  return {
    draw, get hint() { return picked ? 'Now tap a slot' : 'Tap a dwarf, then a slot. The bars fill as they learn'; },
    status: v => DWARVES.stations.map((_, at) => v.dwarves.filter(d => d.at === at).length),
  };
}
