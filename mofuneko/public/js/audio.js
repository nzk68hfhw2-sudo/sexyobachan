// All sounds are synthesised with Web Audio (no audio files).
let ac = null, master = null, enabled = true, primed = false;
let purrNode = null;

export function setSoundEnabled(v) {
  enabled = v;
  if (!v) stopPurr();
}
export function unlockAudio() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ac = new C();
    master = ac.createGain();
    master.gain.value = 0.55;
    master.connect(ac.destination);
  }
  // iOS puts the context in 'interrupted' after the app was in the background,
  // so resume from any state that is not running.
  if (ac.state !== 'running') ac.resume().catch(() => {});
  // iOS only fully unlocks audio once a sound is started inside a tap
  if (!primed) {
    try {
      const b = ac.createBuffer(1, 1, 22050);
      const s = ac.createBufferSource();
      s.buffer = b;
      s.connect(ac.destination);
      s.start(0);
      primed = true;
    } catch {}
  }
}
const ready = () => enabled && ac && ac.state === 'running';

function env(g, t0, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
}
function tone(freq, dur, { type = 'sine', vol = 0.2, at = 0, slide = 0 } = {}) {
  if (!ready()) return;
  const t0 = ac.currentTime + at;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t0 + dur);
  env(g, t0, 0.01, vol, dur);
  o.connect(g).connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur, { vol = 0.15, freq = 2000, q = 1, at = 0, type = 'bandpass' } = {}) {
  if (!ready()) return;
  const t0 = ac.currentTime + at;
  const len = Math.ceil(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ac.createGain(); env(g, t0, 0.005, vol, dur);
  src.connect(f).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  pop: () => tone(660, 0.09, { type: 'sine', vol: 0.18, slide: 1.5 }),
  tap: () => tone(880, 0.06, { type: 'triangle', vol: 0.12 }),
  coin: () => { tone(988, 0.08, { type: 'square', vol: 0.06 }); tone(1319, 0.2, { type: 'square', vol: 0.06, at: 0.07 }); },
  brush: () => noise(0.12, { vol: 0.06, freq: 3500, q: 0.7 }),
  munch: () => { for (let i = 0; i < 3; i++) noise(0.05, { vol: 0.12, freq: 900 + Math.random() * 600, q: 2, at: i * 0.11 }); },
  levelUp: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { type: 'triangle', vol: 0.14, at: i * 0.1 })),
  fanfare: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.18, { type: 'square', vol: 0.05, at: i * 0.08 })),
  bad: () => tone(300, 0.25, { type: 'sawtooth', vol: 0.06, slide: 0.6 }),
  sparkle: () => [1568, 2093, 2637].forEach((f, i) => tone(f, 0.12, { vol: 0.06, at: i * 0.05 })),
  bell: () => { tone(1760, 0.6, { vol: 0.08 }); tone(2637, 0.4, { vol: 0.04, at: 0.01 }); },
  door: () => { tone(523, 0.15, { type: 'triangle', vol: 0.12 }); tone(392, 0.3, { type: 'triangle', vol: 0.12, at: 0.15 }); },
};

// Cat voice: a pitch-bent oscillator through two formant filters
export function meow({ pitch = 1, kind = 'normal' } = {}) {
  if (!ready()) return;
  const t0 = ac.currentTime;
  const dur = kind === 'short' ? 0.28 : kind === 'long' ? 0.75 : 0.5;
  const base = 520 * pitch * (kind === 'sad' ? 0.85 : 1);
  const o = ac.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(base * 0.8, t0);
  o.frequency.linearRampToValueAtTime(base * (kind === 'sad' ? 1.1 : 1.45), t0 + dur * 0.35);
  o.frequency.linearRampToValueAtTime(base * (kind === 'happy' ? 1.2 : 0.75), t0 + dur);
  const f1 = ac.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 6;
  f1.frequency.setValueAtTime(700, t0); f1.frequency.linearRampToValueAtTime(1400, t0 + dur * 0.4); f1.frequency.linearRampToValueAtTime(800, t0 + dur);
  const f2 = ac.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 8;
  f2.frequency.setValueAtTime(2200, t0); f2.frequency.linearRampToValueAtTime(3000, t0 + dur * 0.4);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.06);
  g.gain.setValueAtTime(0.45, t0 + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  const mix = ac.createGain(); mix.gain.value = 0.35;
  o.connect(f1).connect(g); o.connect(f2).connect(g);
  g.connect(mix).connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

// Purr: low rumble = filtered noise amplitude-modulated at ~25Hz
export function startPurr() {
  if (!ready() || purrNode) return;
  const len = ac.sampleRate * 2;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180;
  const am = ac.createGain(); am.gain.value = 0;
  const lfo = ac.createOscillator(); lfo.frequency.value = 24;
  const lfoG = ac.createGain(); lfoG.gain.value = 0.5;
  const out = ac.createGain(); out.gain.value = 0.0001;
  out.gain.exponentialRampToValueAtTime(0.9, ac.currentTime + 0.4);
  lfo.connect(lfoG).connect(am.gain);
  src.connect(lp).connect(am).connect(out).connect(master);
  src.start(); lfo.start();
  purrNode = { src, lfo, out };
}
export function stopPurr() {
  if (!purrNode || !ac) return;
  const p = purrNode; purrNode = null;
  p.out.gain.cancelScheduledValues(ac.currentTime);
  p.out.gain.setValueAtTime(p.out.gain.value || 0.5, ac.currentTime);
  p.out.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.5);
  setTimeout(() => { try { p.src.stop(); p.lfo.stop(); } catch {} }, 600);
}
export const isPurring = () => !!purrNode;

export function vibrate(ms = 10) { try { navigator.vibrate?.(ms); } catch {} }
