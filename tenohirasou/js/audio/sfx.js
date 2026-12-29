// Synthesised sound effects. Soft, round, "clay tapped with a fingertip" palette.
import { Audio } from './engine.js';

function tone(freq, dur, { type = 'sine', vol = 0.3, slide = 0, attack = 0.004, delay = 0, bus = 'sfx' } = {}) {
  const c = Audio.ctx;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(Audio.bus[bus]);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur, { vol = 0.2, freq = 2000, q = 1, type = 'bandpass', slide = 0, delay = 0 } = {}) {
  const c = Audio.ctx;
  const t = c.currentTime + delay;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = Audio.noise();
  f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (slide) f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(Audio.bus.sfx);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}

const SOUNDS = {
  tap() { tone(520, 0.09, { slide: 0.55, vol: 0.32 }); noise(0.03, { vol: 0.1, freq: 2600, q: 0.7 }); },
  tab() { tone(660, 0.08, { slide: 0.7, vol: 0.26 }); tone(990, 0.06, { vol: 0.1, delay: 0.02 }); },
  select() { tone(700, 0.07, { vol: 0.24 }); tone(1050, 0.1, { vol: 0.2, delay: 0.05 }); },
  back() { tone(480, 0.1, { slide: 0.6, vol: 0.26 }); },
  tick() { tone(1200, 0.025, { vol: 0.07, type: 'triangle' }); },
  toggle() { tone(600, 0.06, { vol: 0.22, type: 'triangle' }); },
  open() { tone(400, 0.14, { slide: 1.8, vol: 0.22 }); noise(0.12, { vol: 0.06, freq: 900, slide: 3 }); },
  close() { tone(620, 0.12, { slide: 0.5, vol: 0.2 }); },
  pop() { tone(300, 0.12, { slide: 2.6, vol: 0.3 }); noise(0.04, { vol: 0.12, freq: 3000 }); },
  whoosh() { noise(0.28, { vol: 0.14, freq: 500, q: 0.8, slide: 5 }); },
  dice() { for (let i = 0; i < 5; i++) noise(0.03, { vol: 0.16, freq: 2200 + i * 300, q: 2, delay: i * 0.045 }); tone(880, 0.12, { vol: 0.2, delay: 0.26 }); },
  error() { tone(200, 0.16, { type: 'triangle', vol: 0.28, slide: 0.8 }); tone(150, 0.2, { type: 'triangle', vol: 0.24, delay: 0.1, slide: 0.8 }); },
  success() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { vol: 0.24, delay: i * 0.085, type: 'triangle' })); },
  fanfare() {
    [[523, 0], [523, 0.12], [523, 0.24], [698, 0.36], [659, 0.62], [784, 0.74], [1047, 0.9]].forEach(([f, d]) => {
      tone(f, 0.26, { vol: 0.22, delay: d, type: 'triangle' }); tone(f / 2, 0.26, { vol: 0.12, delay: d });
    });
    noise(0.5, { vol: 0.05, freq: 6000, delay: 0.9, type: 'highpass' });
  },
  coin() { tone(1175, 0.07, { vol: 0.2, type: 'triangle' }); tone(1568, 0.18, { vol: 0.22, type: 'triangle', delay: 0.06 }); noise(0.05, { vol: 0.06, freq: 5200, q: 3 }); },
  coins() { [0, 0.07, 0.14, 0.24].forEach((d, i) => { tone(1047 + i * 130, 0.09, { vol: 0.17, type: 'triangle', delay: d }); noise(0.03, { vol: 0.05, freq: 5000, q: 3, delay: d }); }); tone(1760, 0.3, { vol: 0.16, type: 'triangle', delay: 0.32 }); },
  cloth() { noise(0.16, { vol: 0.16, freq: 1400, q: 0.6, slide: 2.4 }); tone(440, 0.08, { vol: 0.12, slide: 1.5, delay: 0.05 }); },
  shutter() { noise(0.035, { vol: 0.3, freq: 3200, q: 1.2 }); noise(0.05, { vol: 0.22, freq: 1800, q: 1.5, delay: 0.09 }); tone(1500, 0.03, { vol: 0.08, delay: 0.09 }); },
  heart() { tone(784, 0.1, { vol: 0.2 }); tone(988, 0.1, { vol: 0.2, delay: 0.09 }); tone(1319, 0.26, { vol: 0.2, delay: 0.18 }); },
  copy() { tone(880, 0.06, { vol: 0.2 }); tone(1320, 0.09, { vol: 0.18, delay: 0.06 }); },
  // play corner
  count() { tone(660, 0.12, { vol: 0.22, type: 'triangle' }); },
  start() { tone(880, 0.3, { vol: 0.24, type: 'triangle' }); tone(1320, 0.3, { vol: 0.14, delay: 0.02 }); },
  hit() { tone(880, 0.07, { vol: 0.2, type: 'triangle' }); tone(1320, 0.1, { vol: 0.16, delay: 0.04 }); },
  great() { tone(988, 0.06, { vol: 0.2, type: 'triangle' }); tone(1319, 0.06, { vol: 0.2, type: 'triangle', delay: 0.05 }); tone(1976, 0.16, { vol: 0.16, delay: 0.1 }); },
  miss() { tone(240, 0.14, { type: 'triangle', vol: 0.24, slide: 0.6 }); noise(0.06, { vol: 0.08, freq: 500 }); },
  flip() { noise(0.05, { vol: 0.16, freq: 1800, q: 0.8, slide: 2 }); tone(500, 0.05, { vol: 0.1, slide: 1.4 }); },
  match() { tone(784, 0.09, { vol: 0.2, type: 'triangle' }); tone(1175, 0.18, { vol: 0.2, type: 'triangle', delay: 0.08 }); },
  catch() { tone(420, 0.09, { slide: 2.2, vol: 0.24 }); noise(0.03, { vol: 0.08, freq: 2400 }); },
  yuck() { tone(300, 0.2, { type: 'sawtooth', vol: 0.1, slide: 0.5 }); tone(180, 0.22, { type: 'triangle', vol: 0.2, slide: 0.7, delay: 0.05 }); },
  drop() { tone(180, 0.12, { vol: 0.3, slide: 0.5 }); noise(0.06, { vol: 0.12, freq: 300, type: 'lowpass' }); },
  bonk() { tone(150, 0.1, { type: 'triangle', vol: 0.3, slide: 0.7 }); noise(0.04, { vol: 0.1, freq: 900 }); },
  timeup() { [784, 659, 523].forEach((f, i) => tone(f, 0.2, { vol: 0.22, delay: i * 0.14, type: 'triangle' })); },
  medal() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.3, { vol: 0.2, delay: i * 0.07, type: 'triangle' })); noise(0.4, { vol: 0.04, freq: 7000, delay: 0.25, type: 'highpass' }); },
  stamp() { tone(140, 0.1, { vol: 0.3, slide: 0.6 }); noise(0.05, { vol: 0.16, freq: 600, type: 'lowpass' }); },
  drum() { tone(100, 0.26, { vol: 0.34, slide: 0.55 }); noise(0.04, { vol: 0.1, freq: 400, type: 'lowpass' }); },
  timer() { tone(1568, 0.04, { vol: 0.1, type: 'triangle' }); },
  bye() { [659, 587, 494, 392].forEach((f, i) => tone(f, 0.28, { vol: 0.2, delay: i * 0.13, type: 'triangle' })); },
};

let lastTick = 0;
export function sfx(name) {
  if (!Audio.ensure() || !Audio.ready) return;
  if (name === 'tick') { const n = performance.now(); if (n - lastTick < 45) return; lastTick = n; }
  const f = SOUNDS[name];
  if (f) { try { f(); } catch (e) { /* audio must never break the game */ } }
}
export const SFX_NAMES = Object.keys(SOUNDS);
