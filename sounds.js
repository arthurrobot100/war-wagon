// Every sound, made on the spot, so there are no sound files to load.
// Sounds come from the left or right to match where things happen. Inside the wagon,
// anything outdoors is muffled until the keeper peeks out.
let ac, master, out, muffle, fireGain, wheelGain, on = true;
try { on = localStorage.getItem('ww-sound') !== 'off'; } catch {}

export function startSound() {          // must be called from a tap or a click
  if (!ac) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = on ? .8 : 0;
    const squash = ac.createDynamicsCompressor(); master.connect(squash); squash.connect(ac.destination);
    muffle = ac.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 20000; muffle.connect(master); out = muffle;
    fireGain = loop(1500, .7, master); wheelGain = loop(130, 1.2, muffle);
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
  shoot: (x, sharp) => { tone(vary(sharp ? 420 : 300), 90, .13, .22, 'triangle', side(x)); burst(sharp ? 3800 : 2200, .07, .14, side(x)); },
  hit: x => { burst(500, .1, .4, side(x)); tone(vary(170), 70, .12, .3, 'square', side(x)); },
  down: (x, big) => { tone(vary(big ? 380 : 720), big ? 120 : 260, big ? .55 : .3, .22, 'sawtooth', side(x)); },
  bite: (x, big) => { tone(vary(big ? 75 : 120), 50, .3, .35, 'sawtooth', side(x)); burst(big ? 500 : 1100, .16, .4, side(x)); },
  rock: () => { tone(95, 38, .4, .7, 'sine', 0, master); burst(260, .3, .55, 0, master); },
  hammer: () => { tone(vary(900), 620, .06, .16, 'square', 0, master); burst(2600, .04, .18, 0, master); },
  grab: k => [[880, 1320], [660, 880], [990, 1660]][k].forEach((f, i) => tone(f, f, .22, .16, 'sine', 0, master, i * .07)),
  bolts: () => [0, .16, .32].forEach(w => { tone(1450, 1380, .3, .14, 'triangle', 0, master, w); burst(4000, .04, .2, 0, master, w); }),
  potion: () => [0, .08, .16, .26].forEach((w, i) => tone(300 + i * 90, 520 + i * 120, .14, .18, 'sine', 0, master, w)),
  no: () => tone(170, 130, .16, .12, 'square', 0, master),
  howl: () => { tone(300, 560, .7, .13, 'triangle', -.5); tone(560, 330, 1.2, .12, 'triangle', -.5, out, .65); tone(260, 480, .8, .08, 'triangle', .6, out, .9); tone(480, 290, 1.1, .07, 'triangle', .6, out, 1.6); },
  bell: () => { tone(740, 730, .5, .2, 'triangle', 0, master); tone(1480, 1470, .3, .07, 'sine', 0, master); },
  won: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .6, .18, 'triangle', 0, master, i * .16)),
  lost: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, f * .97, .7, .2, 'triangle', 0, master, i * .28)); burst(300, 1, .5, 0, master); },
  page: () => tone(520, 780, .18, .08, 'sine', 0, master),
};
export function play(name, ...a) { if (!ac || !on || ac.state !== 'running') return; try { S[name](...a); } catch {} }

let bellAt = 0;
/* the steady sounds: wheels, fire, and a warning bell when a part is nearly gone */
export function steady(view, muffled) {
  if (!ac) return; const t = ac.currentTime, low = Math.min(...view.hp), riding = view.phase === 'ride';
  muffle.frequency.setTargetAtTime(muffled ? 750 : 20000, t, .08);
  wheelGain.gain.setTargetAtTime(view.moving ? .28 : 0, t, .3);
  fireGain.gain.setTargetAtTime(riding && low < 35 ? (.05 + (35 - low) / 35 * .2) * (.5 + Math.random()) : view.phase === 'camp' ? .035 * (.4 + Math.random()) : 0, t, .05);
  if (riding && low < 22 && t > bellAt) { bellAt = t + 1.5; play('bell'); }
}
