// Every sound, made on the spot, so there are no sound files to load.
// Sounds come from the left or right to match where things happen. Inside the wagon,
// anything outdoors is muffled until the keeper peeks out.
let ac, master, out, muffle, wheelGain, rainGain, on = true;
try { on = localStorage.getItem('ww-sound') !== 'off'; } catch {}

export function startSound() {          // must be called from a tap or a click
  if (!ac) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = on ? .8 : 0;
    const squash = ac.createDynamicsCompressor(); master.connect(squash); squash.connect(ac.destination);
    muffle = ac.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 20000; muffle.connect(master); out = muffle;
    wheelGain = loop(130, 1.2, muffle); rainGain = loop(900, .4, muffle);
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
addEventListener('pointerdown', () => { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); });
export const soundOn = () => on;
export function toggleSound() { on = !on; try { localStorage.setItem('ww-sound', on ? 'on' : 'off'); } catch {} startSound(); if (master) master.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .02); return on; }

let hiss;
function noise() { if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const n = ac.createBufferSource(); n.buffer = hiss; n.loop = true; return n; }
function loop(freq, q, to) { const n = noise(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = freq > 500 ? 'bandpass' : 'lowpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; n.connect(f); f.connect(g); g.connect(to); n.start(); return g; }
function shape(vol, len, pan, to, wait = 0) { const t = ac.currentTime + wait, g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.9, Math.min(.9, pan)); g.connect(p); p.connect(to); } else g.connect(to); return [g, t]; }
function tone(f1, f2, len, vol, type = 'sine', pan = 0, to = out, wait = 0) { const [g, t] = shape(vol, len, pan, to, wait), o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); o.connect(g); o.start(t); o.stop(t + len + .02); }
function burst(freq, len, vol, pan = 0, to = out, wait = 0, q = 1) { const [g, t] = shape(vol, len, pan, to, wait), n = noise(), f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; n.connect(f); f.connect(g); n.start(t, Math.random()); n.stop(t + len + .02); }
const vary = v => v * (.93 + Math.random() * .14), side = x => x / 260;

const S = {
  shoot: (x, type, power = 1) => { if (!type && power < .75) { tone(vary(130 + power * 120), 70, .16, .2 * (.5 + power * .5), 'triangle', side(x)); burst(700, .1, .08, side(x)); if (power < .4 && Math.random() < .5) { burst(480, .16, .1, side(x), out, .1); burst(330, .2, .08, side(x), out, .28); } return; } tone(vary([300, 420, 520, 240][type] || 300), 90, .13, .22, 'triangle', side(x)); burst([2200, 3800, 5200, 1200][type] || 2200, .07, .14, side(x)); if (type === 3) burst(700, .25, .2, side(x)); },
  hit: (x, clink) => { if (clink) { tone(2300, 2100, .12, .12, 'square', side(x)); return; } burst(500, .1, .4, side(x)); tone(vary(170), 70, .12, .3, 'square', side(x)); },
  draw: x => { tone(170, 330, 1.1, .07, 'sawtooth', side(x)); }, loose: x => { tone(vary(520), 180, .16, .16, 'triangle', side(x)); burst(2600, .1, .12, side(x)); },
  throw: x => { burst(650, .45, .3, side(x)); tone(240, 420, .35, .08, 'sawtooth', side(x)); }, splash: x => { burst(420, .3, .5, side(x)); tone(130, 60, .25, .3, 'sine', side(x)); }, snuff: x => burst(3400, .14, .16, side(x)), spoiled: x => { tone(620, 300, .12, .14, 'square', side(x)); },
  arrow: mine => { burst(900, .09, mine ? .6 : .25, 0, master); tone(vary(210), 110, .25, mine ? .35 : .12, 'sawtooth', 0, master, .03); }, healed: () => [523, 659, 784].forEach((f, i) => tone(f, f * 1.02, .35, .13, 'sine', 0, master, i * .07)), braced: () => [0, .1, .2].forEach(w => { tone(1150, 980, .2, .18, 'square', 0, master, w); burst(3000, .05, .25, 0, master, w); }), able: () => [784, 1175].forEach((f, i) => tone(f, f, .22, .1, 'triangle', 0, master, i * .1)),
  blast: x => { burst(260, .55, .8, side(x)); burst(1400, .18, .35, side(x)); tone(110, 38, .5, .5, 'sine', side(x)); }, pop: x => { tone(480, 1250, .11, .2, 'sine', side(x)); burst(3000, .12, .2, side(x), out, .05); },
  yank: x => { burst(500, .1, .45, side(x)); tone(180, 90, .16, .22, 'square', side(x)); }, pump: () => { burst(1800 + Math.random() * 900, .24, .16, 0, master); tone(240, 330, .12, .05, 'sine', 0, master); },
  hook: x => { burst(3200, .12, .16, side(x)); tone(900, 1500, .12, .06, 'sine', side(x)); },
  bat: x => { tone(vary(2500), 3600, .07, .07, 'sawtooth', side(x)); tone(vary(2900), 2000, .09, .06, 'sawtooth', side(x), out, .06); },
  fire: () => { burst(500, .5, .6, 0, master); burst(1300, .35, .35, 0, master, .06); }, hiss: () => burst(4200, .09, .13, 0, master), out: () => { burst(3600, .5, .25, 0, master); tone(700, 300, .2, .06, 'sine', 0, master); },
  steal: () => [900, 700, 520].forEach((f, i) => tone(f, f * .9, .1, .13, 'square', 0, master, i * .07)), pack: s => { for (let k = 0; k < 3; k++) { tone(280 + k * 50, 540 + k * 40, .5, .13, 'triangle', s * .8, master, k * .25); tone(540 + k * 40, 300, .8, .12, 'triangle', s * .8, master, k * .25 + .45); } },
  boss: () => { tone(90, 45, 1.6, .5, 'sawtooth', 0, master); tone(135, 62, 1.6, .3, 'square', 0, master, .1); burst(300, 1.2, .4, 0, master); }, claw: () => { burst(1800, .16, .4, 0, master); tone(200, 60, .3, .4, 'sawtooth', 0, master); },
  cast: k => { if (k === 1) { burst(900, .7, .8, 0, master); tone(120, 40, .9, .6, 'sawtooth', 0, master); } else [523, 784, 1047, 1568].forEach((f, i) => tone(f, f * 1.01, .5, .12, 'sine', 0, master, i * .06)); }, chose: () => [660, 990].forEach((f, i) => tone(f, f, .25, .13, 'triangle', 0, master, i * .1)),
  down: (x, big) => { tone(vary(big ? 380 : 720), big ? 120 : 260, big ? .55 : .3, .22, 'sawtooth', side(x)); },
  bite: (x, big) => { tone(vary(big ? 75 : 120), 50, .3, .35, 'sawtooth', side(x)); burst(big ? 500 : 1100, .16, .4, side(x)); },
  rock: () => { tone(95, 38, .4, .7, 'sine', 0, master); burst(260, .3, .55, 0, master); },
  cleared: () => { tone(150, 320, .18, .3, 'triangle', 0, master); burst(700, .12, .35, 0, master); },
  hammer: () => { tone(vary(900), 620, .06, .16, 'square', 0, master); burst(2600, .04, .18, 0, master); },
  grab: k => [[880, 1320], [660, 880], [990, 1660]][k].forEach((f, i) => tone(f, f, .22, .16, 'sine', 0, master, i * .07)),
  bolts: () => [0, .16, .32].forEach(w => { tone(1450, 1380, .3, .14, 'triangle', 0, master, w); burst(4000, .04, .2, 0, master, w); }),
  burst: () => { tone(260, 1100, .22, .2, 'triangle', 0, master, 0); [0, .05, .1].forEach((w, i) => tone(700 + i * 220, 900 + i * 260, .1, .12, 'sine', 0, master, w)); },
  potion: () => [0, .08, .16, .26].forEach((w, i) => tone(300 + i * 90, 520 + i * 120, .14, .18, 'sine', 0, master, w)),
  swap: () => tone(420, 560, .07, .1, 'sine', 0, master),
  match: n => tone(520 + Math.min(6, n) * 90, 700 + Math.min(6, n) * 110, .16, .15, 'triangle', 0, master),
  ready: () => [660, 880, 1100].forEach((f, i) => tone(f, f, .2, .14, 'triangle', 0, master, i * .09)),
  mark: () => tone(300, 260, .05, .1, 'triangle', 0, master),
  solved: () => [587, 740, 880, 1175].forEach((f, i) => tone(f, f, .3, .15, 'sine', 0, master, i * .1)),
  fork: () => [0, .3].forEach(w => { tone(392, 392, .4, .2, 'triangle', 0, master, w); tone(588, 588, .4, .1, 'triangle', 0, master, w); }),
  fell: () => { tone(320, 70, .6, .3, 'sawtooth', 0, master); burst(200, .3, .5, 0, master, .45); },
  up: () => [330, 494].forEach((f, i) => tone(f, f, .18, .16, 'triangle', 0, master, i * .1)),
  step: () => [0, .09].forEach(w => burst(420, .05, .25, 0, master, w)),
  no: () => tone(170, 130, .16, .12, 'square', 0, master),
  howl: () => { tone(300, 560, .7, .13, 'triangle', -.5); tone(560, 330, 1.2, .12, 'triangle', -.5, out, .65); tone(260, 480, .8, .08, 'triangle', .6, out, .9); tone(480, 290, 1.1, .07, 'triangle', .6, out, 1.6); },
  bell: () => { tone(740, 730, .5, .2, 'triangle', 0, master); tone(1480, 1470, .3, .07, 'sine', 0, master); },
  won: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .6, .18, 'triangle', 0, master, i * .16)),
  forge: () => { burst(420, 2.4, .5, 0, master); [131, 196, 262, 392, 523].forEach((f, i) => tone(f, f * 1.01, 1.6, .15, 'triangle', 0, master, 2.6 + i * .12)); },
  lost: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, f * .97, .7, .2, 'triangle', 0, master, i * .28)); burst(300, 1, .5, 0, master); },
  page: () => tone(520, 780, .18, .08, 'sine', 0, master),
};
export function play(name, ...a) { if (!ac || !on || ac.state !== 'running') return; try { S[name](...a); } catch {} }

/* A fire is separate pops and snaps with gaps between them, never a steady hiss. */
let popAt = 0, flare = 0;
function crackle(size, t) {
  if (!size || !on || ac.state !== 'running') { popAt = t; return; }
  if (popAt < t - .5) popAt = t;
  while (popAt < t + .1) {
    const wait = Math.max(0, popAt - t), r = Math.random(), pan = Math.random() * .8 - .4;
    if (r < .72) burst(1400 + Math.random() * 2600, .008 + Math.random() * .014, size * (.08 + Math.random() ** 3 * .5), pan, master, wait, 1.5);          // a small tick
    else if (r < .95) burst(600 + Math.random() * 900, .025 + Math.random() * .03, size * (.25 + Math.random() * .4), pan, master, wait, 1.2);            // a pop
    else { burst(420, .07, size * .9, pan, master, wait, .9); burst(2600, .02, size * .6, pan, master, wait + .012, 1); flare = 5 + Math.random() * 6; }     // a log snaps, then a flurry
    popAt += flare > 0 ? .012 + Math.random() * .04 : (.04 + Math.random() ** 2 * .42) / (.5 + size); flare--;
  }
}

let bellAt = 0;
/* the steady sounds: wheels, fire, and a warning bell when a part is nearly gone */
export function steady(view, muffled) {
  if (!ac) return; const t = ac.currentTime, low = Math.min(...view.hp), heat = Math.max(0, ...(view.fires || [])), riding = view.phase === 'ride';
  muffle.frequency.setTargetAtTime(muffled ? 750 : 20000, t, .08);
  wheelGain.gain.setTargetAtTime(view.moving ? .28 : 0, t, .3);
  crackle(riding && heat ? .4 + heat / 10 * .6 : view.phase === 'camp' || view.phase === 'rest' ? .16 : 0, t); rainGain.gain.setTargetAtTime(riding && view.night === 5 && !view.practice ? .014 : 0, t, .5);
  if (riding && low < 22 && t > bellAt) { bellAt = t + 1.5; play('bell'); }
}
