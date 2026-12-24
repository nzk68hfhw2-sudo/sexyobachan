// ---------------------------------------------------------------------------
// Sound effects — 100% synthesized with the Web Audio API (no files, no BGM).
// Every sound is layered (noise + oscillators + filters + envelopes) and is
// re-randomized a little on every call so nothing repeats exactly.
//   sfx.unlock()  must be called from a user gesture (iPhone).
// ---------------------------------------------------------------------------
import { clamp, clamp01, lerp } from './util.js';

let ctx = null, realtime = true;
let mixBus = null, revIn = null, outGain = null;
let volume = 0.8, muted = false, primed = false, iosTag = null;
let cache = {};
const voices = [];          // active one-shot buses (oldest first)
const loops = new Set();
const lastPlay = {};
const MAX_VOICES = 26;
const MASTER = 0.95;

const R = (a, b) => a + (b - a) * Math.random();
const jit = (p) => 1 + (Math.random() * 2 - 1) * p;
const pickR = (a) => a[Math.floor(Math.random() * a.length)];
const semi = (s) => Math.pow(2, s / 12);

// ---- context / master graph ------------------------------------------------
function makeContext() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  let c = null;
  try { c = new AC({ latencyHint: 'interactive' }); } catch (e) { c = new AC(); }
  return c;
}
function initGraph(c) {
  ctx = c; cache = {}; voices.length = 0; loops.clear(); for (const k in lastPlay) delete lastPlay[k];
  realtime = typeof c.startRendering !== 'function';
  mixBus = c.createGain(); mixBus.gain.value = 1;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -13; comp.knee.value = 9; comp.ratio.value = 7; comp.attack.value = 0.003; comp.release.value = 0.14;
  outGain = c.createGain(); outGain.gain.value = muted ? 0 : volume * MASTER;
  mixBus.connect(comp); comp.connect(outGain); outGain.connect(c.destination);
  // small-room reverb from a generated impulse
  revIn = c.createGain(); revIn.gain.value = 1;
  try {
    const conv = c.createConvolver(); conv.buffer = impulse(0.85);
    const rg = c.createGain(); rg.gain.value = 0.85;
    revIn.connect(conv); conv.connect(rg); rg.connect(mixBus);
  } catch (e) { /* no reverb */ }
}
function impulse(sec) {
  const sr = ctx.sampleRate, n = Math.floor(sr * sec), buf = ctx.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch); let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n, w = Math.random() * 2 - 1;
      lp += (w - lp) * lerp(0.75, 0.12, t);                 // gets darker as it decays
      d[i] = lp * Math.pow(1 - t, 2.6) * 0.9;
    }
    for (let k = 0; k < 6; k++) {                           // a few early reflections
      const at = Math.floor(sr * R(0.006, 0.05)); if (at < n) d[at] += R(-0.6, 0.6);
    }
  }
  return buf;
}
function ok() { return !!ctx && ctx.state !== 'closed'; }

function nbuf(type) {
  const key = 'n' + type; if (cache[key]) return cache[key];
  const sr = ctx.sampleRate, n = Math.floor(sr * 2), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  if (type === 'p') {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
  } else if (type === 'b') {
    let l = 0; for (let i = 0; i < n; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; }
  } else for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return (cache[key] = buf);
}
// sample & hold random control signal (used as an LFO-ish modulator). uni: 0..1 instead of -1..1
function shBuf(rate, smoothing, uni, sharp) {
  const key = 'sh' + rate + '_' + smoothing + (uni ? 'u' : '') + (sharp ? 's' : ''); if (cache[key]) return cache[key];
  const sr = ctx.sampleRate, n = Math.floor(sr * 2), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  const step = Math.max(1, Math.floor(sr / rate)), k = 1 - clamp(smoothing, 0, 0.9995);
  let v = 0, cur = 0;
  for (let i = 0; i < n; i++) {
    if (i % step === 0) { let r = Math.random(); if (sharp) r = Math.pow(r, sharp); cur = uni ? r : r * 2 - 1; }
    v += (cur - v) * k; d[i] = v;
  }
  return (cache[key] = buf);
}

// ---- panner (StereoPanner or L/R gains) --------------------------------------
function mkPan(p) {
  p = clamp(p || 0, -1, 1);
  if (ctx.createStereoPanner) {
    const n = ctx.createStereoPanner(); n.pan.value = p;
    return { in: n, out: n, set(v, t) { n.pan.setTargetAtTime(clamp(v, -1, 1), t, 0.04); } };
  }
  const inp = ctx.createGain(), l = ctx.createGain(), r = ctx.createGain(), m = ctx.createChannelMerger(2);
  const lg = (v) => Math.cos((v + 1) * Math.PI / 4), rg = (v) => Math.sin((v + 1) * Math.PI / 4);
  l.gain.value = lg(p); r.gain.value = rg(p);
  inp.connect(l); inp.connect(r); l.connect(m, 0, 0); r.connect(m, 0, 1);
  return { in: inp, out: m, set(v, t) { v = clamp(v, -1, 1); l.gain.setTargetAtTime(lg(v), t, 0.04); r.gain.setTargetAtTime(rg(v), t, 0.04); } };
}

// A "bus" is one sound instance: out -> pan -> master (+ reverb send)
function bus(o, rv, noJit) {
  o = o || {};
  const t = ctx.currentTime + 0.004 + Math.max(0, o.delay || 0);
  const out = ctx.createGain(); out.gain.value = clamp(o.vol == null ? 1 : o.vol, 0, 1.5);
  const pan = mkPan(o.pan);
  out.connect(pan.in); pan.out.connect(mixBus);
  let send = null;
  if (rv !== 0 && revIn) { send = ctx.createGain(); send.gain.value = rv == null ? 0.1 : rv; pan.out.connect(send); send.connect(revIn); }
  return { t, out, pan, send, pitch: clamp(o.pitch || 1, 0.25, 4) * (noJit ? 1 : jit(0.03)), end: 0, o, srcs: [] };
}
function rev(b, v) { if (b.send) b.send.gain.value = v; }
function killBus(b, fade) {
  try {
    const t = ctx.currentTime; b.out.gain.cancelScheduledValues(t); b.out.gain.setTargetAtTime(0, t, Math.max(0.005, (fade || 0.03) / 3));
    const done = () => { try { for (const s of b.srcs) { try { s.stop(); } catch (e) {} } b.out.disconnect(); b.pan.out.disconnect(); if (b.send) b.send.disconnect(); } catch (e) {} };
    if (realtime) setTimeout(done, ((fade || 0.03) + 0.05) * 1000); else done();
  } catch (e) {}
}
function finish(b) {
  voices.push(b);
  while (voices.length > MAX_VOICES) killBus(voices.shift(), 0.03);
  if (!realtime) return;
  const ms = (Math.max(0, b.t - ctx.currentTime) + b.end + 0.3) * 1000;
  setTimeout(() => {
    const i = voices.indexOf(b); if (i >= 0) voices.splice(i, 1);
    try { b.out.disconnect(); b.pan.out.disconnect(); if (b.send) b.send.disconnect(); } catch (e) {}
  }, ms);
}

// ---- synthesis primitives ----------------------------------------------------
function envAD(p, t, a, peak, d, h) {
  p.setValueAtTime(0.0001, t);
  p.linearRampToValueAtTime(Math.max(0.0002, peak), t + a);
  if (h) p.setValueAtTime(Math.max(0.0002, peak), t + a + h);
  p.exponentialRampToValueAtTime(0.0001, t + a + (h || 0) + d);
}
// oscillator note. p: {w,f,f2,ft,t,a,d,h,g, cut,cut2,q,ftype, vib:[rate,depthRatio], dest}
function tone(b, p) {
  const t = b.t + (p.t || 0), a = p.a == null ? 0.003 : p.a, dur = a + (p.h || 0) + p.d;
  const f = Math.min(19000, Math.max(8, p.f * b.pitch));
  if (p.f * b.pitch > 19000) return null;
  const o = ctx.createOscillator(); o.type = p.w || 'sine';
  o.frequency.setValueAtTime(f, t);
  if (p.f2) o.frequency.exponentialRampToValueAtTime(Math.min(19000, Math.max(8, p.f2 * b.pitch)), t + (p.ft || dur));
  if (p.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = p.vib[0]; lg.gain.value = f * p.vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.03); }
  const g = ctx.createGain(); envAD(g.gain, t, a, p.g, p.d, p.h);
  let last = o;
  if (p.cut) {
    const fl = ctx.createBiquadFilter(); fl.type = p.ftype || 'lowpass'; fl.Q.value = p.q || 0.7;
    fl.frequency.setValueAtTime(p.cut, t); if (p.cut2) fl.frequency.exponentialRampToValueAtTime(p.cut2, t + dur);
    o.connect(fl); last = fl;
  }
  last.connect(g); g.connect(p.dest || b.out);
  o.start(t); o.stop(t + dur + 0.03);
  b.end = Math.max(b.end, (p.t || 0) + dur);
  return o;
}
// filtered noise burst. p: {type:'w'|'p'|'b', t,a,d,h,g, f,f2,q,ftype, lp, rate, dest}
function nz(b, p) {
  const t = b.t + (p.t || 0), a = p.a == null ? 0.002 : p.a, dur = a + (p.h || 0) + p.d;
  const s = ctx.createBufferSource(); s.buffer = nbuf(p.type || 'w'); s.loop = true; s.playbackRate.value = p.rate || 1;
  const g = ctx.createGain(); envAD(g.gain, t, a, p.g, p.d, p.h);
  let last = s;
  if (p.f) {
    const fl = ctx.createBiquadFilter(); fl.type = p.ftype || 'bandpass'; fl.Q.value = p.q || 1;
    const k = Math.sqrt(b.pitch);
    fl.frequency.setValueAtTime(Math.min(18000, p.f * k), t); if (p.f2) fl.frequency.exponentialRampToValueAtTime(Math.min(18000, p.f2 * k), t + dur);
    last.connect(fl); last = fl;
  }
  if (p.lp) { const l2 = ctx.createBiquadFilter(); l2.type = 'lowpass'; l2.frequency.value = p.lp; last.connect(l2); last = l2; }
  last.connect(g); g.connect(p.dest || b.out);
  s.start(t, Math.random() * 1.7); s.stop(t + dur + 0.03);
  b.end = Math.max(b.end, (p.t || 0) + dur);
  return s;
}
const BELL = [[1, 1, 1], [2.76, 0.5, 0.62], [5.4, 0.26, 0.36], [8.93, 0.12, 0.2]];
// shop decoration: timbre of the door bell and the service bell. 0 = the original brass bell (all factors 1, BELL partials)
const BELLS = [
  { f: 1, d: 1, g: 1 },
  { f: 1.5, d: 1.7, g: 0.9, parts: [[1, 1, 1], [2.41, 0.3, 0.55], [4.13, 0.16, 0.3], [6.2, 0.06, 0.18]] },   // glass wind chime
  { f: 0.31, d: 0.13, g: 1.9, w: 'triangle', parts: [[1, 1, 1], [2.13, 0.45, 0.6], [3.3, 0.18, 0.35]] },       // wood block: ぽく
  { f: 0.42, d: 2.6, g: 1.25, parts: [[1, 1, 1], [1.004, 0.6, 0.95], [2.71, 0.4, 0.7], [5.15, 0.14, 0.4]] },   // singing bowl: ごーん
];
let BT = BELLS[0];
const CHIME = [[1, 1, 1], [2.0, 0.35, 0.7], [3.01, 0.22, 0.45], [4.2, 0.1, 0.3]];
function bell(b, p) {
  for (const pr of p.parts || BELL) tone(b, { w: p.w || 'sine', f: p.f * pr[0] * (pr[0] === 1 ? 1 : jit(0.004)), t: p.t, a: p.a || 0.002, d: p.d * pr[2], g: p.g * pr[1] });
}
// cluster of tiny noise bursts (crunch / crackle / grains)
function crackle(b, p) {
  for (let i = 0; i < p.n; i++) {
    const tt = (p.t || 0) + (i === 0 ? 0 : Math.random() * p.span);
    nz(b, { t: tt, f: R(p.f0, p.f1), q: p.q || 1.4, a: 0.001, d: (p.d || 0.012) * R(0.7, 1.4), g: p.g * R(0.55, 1), ftype: p.ftype });
  }
}
// buzzy "lip" pulse train through a resonant filter — the heart of every rude noise
function fart(b, p) {
  const t = b.t + (p.t || 0), dur = p.dur, n = Math.max(2, Math.floor(dur / 0.011));
  const o = ctx.createOscillator(); o.type = 'sawtooth';
  const sub = ctx.createOscillator(); sub.type = 'square';
  for (let i = 0; i <= n; i++) {
    const k = i / n, f = Math.max(18, lerp(p.f0, p.f1 == null ? p.f0 : p.f1, k) * b.pitch * (1 + (Math.random() * 2 - 1) * (p.jit || 0.06)));
    o.frequency.setValueAtTime(f, t + k * dur); sub.frequency.setValueAtTime(f * 0.5, t + k * dur);
  }
  const fl = ctx.createBiquadFilter(); fl.type = p.ftype || 'lowpass'; fl.Q.value = p.q || 3;
  fl.frequency.setValueAtTime(p.cut0 || 600, t); fl.frequency.linearRampToValueAtTime(p.cutm || p.cut1 || p.cut0 || 600, t + dur * 0.45); fl.frequency.linearRampToValueAtTime(p.cut1 || p.cut0 || 600, t + dur);
  const sg = ctx.createGain(); sg.gain.value = p.sub == null ? 0.35 : p.sub;
  const sput = ctx.createGain(); sput.gain.setValueAtTime(1, t);
  if (p.sput) { const m = Math.floor(dur * p.sput); for (let i = 1; i <= m; i++) sput.gain.setValueAtTime(Math.random() < 0.35 ? R(0.05, 0.3) : R(0.7, 1), t + (i / (m + 1)) * dur * jit(0.1)); }
  const g = ctx.createGain(); envAD(g.gain, t, p.a || 0.004, p.g, p.rel || dur * 0.35, dur * 0.65);
  o.connect(fl); sub.connect(sg); sg.connect(fl); fl.connect(sput); sput.connect(g); g.connect(p.dest || b.out);
  o.start(t); sub.start(t); o.stop(t + dur * 1.1 + 0.05); sub.stop(t + dur * 1.1 + 0.05);
  b.end = Math.max(b.end, (p.t || 0) + dur * 1.1);
}
// wet squelch: swept band noise chopped into sticky micro bursts
function squelch(b, t, g, f0, f1, dur) {
  nz(b, { type: 'p', t, f: f0, f2: f1, q: 2.2, a: 0.006, d: dur, g: g * 1.6 });
  crackle(b, { t: t + 0.01, n: 3, span: dur * 0.8, f0: f1, f1: f0 * 1.3, g: g * 0.7, d: 0.01, q: 3 });
  tone(b, { t: t + dur * 0.3, f: R(380, 520), f2: R(700, 900), d: 0.03, g: g * 0.25 });
}

// ---- material hits -------------------------------------------------------------
function vesselHit(b, mat, t, s) {
  switch (mat) {
    case 'waffle':
      crackle(b, { t, n: 6, span: 0.065, f0: 1700, f1: 4800, g: 0.55 * s, d: 0.016 });
      nz(b, { t, f: 620, q: 2, d: 0.055, g: 0.32 * s }); nz(b, { t: t + 0.03, f: 2600, q: 0.8, d: 0.05, g: 0.16 * s }); break;
    case 'paper':
      tone(b, { t, f: 440, f2: 300, d: 0.05, g: 0.5 * s }); nz(b, { t, f: 950, q: 3.5, d: 0.03, g: 0.32 * s });
      nz(b, { t: t + 0.004, f: 2400, q: 1, d: 0.012, g: 0.12 * s }); break;
    case 'glass':
      bell(b, { t, f: 2650 * jit(0.03), d: 0.5, g: 0.26 * s }); nz(b, { t, f: 5200, ftype: 'highpass', d: 0.006, g: 0.22 * s });
      tone(b, { t, f: 2650 * 1.007, d: 0.4, g: 0.08 * s }); break;
    case 'ceramic':
      tone(b, { t, f: 980, d: 0.1, g: 0.36 * s }); tone(b, { t, f: 980 * 2.32, d: 0.06, g: 0.16 * s });
      tone(b, { t, f: 235, f2: 180, d: 0.05, g: 0.32 * s }); nz(b, { t, f: 3200, q: 1, d: 0.006, g: 0.2 * s }); break;
    case 'squish':
      tone(b, { t, w: 'triangle', f: 175, f2: 105, d: 0.17, g: 0.42 * s, cut: 380, cut2: 900, q: 4 });
      nz(b, { type: 'p', t, f: 900, f2: 420, q: 2.5, a: 0.02, d: 0.15, g: 0.5 * s }); tone(b, { t: t + 0.09, f: 300, f2: 480, d: 0.04, g: 0.12 * s }); break;
    case 'pot':
      tone(b, { t, f: 178, f2: 104, d: 0.1, g: 0.62 * s }); tone(b, { t: t + 0.055, f: 150, f2: 98, d: 0.07, g: 0.3 * s });
      nz(b, { type: 'p', t, f: 420, q: 2, d: 0.06, g: 0.5 * s }); tone(b, { t, f: 640, d: 0.05, g: 0.09 * s }); nz(b, { t, f: 1800, q: 3, d: 0.02, g: 0.1 * s }); break;
    default: // cone: light crisp
      crackle(b, { t, n: 2, span: 0.016, f0: 3600, f1: 6800, g: 0.5 * s, d: 0.013 });
      nz(b, { t, f: 1300, q: 5, d: 0.035, g: 0.2 * s }); nz(b, { t, f: 7000, ftype: 'highpass', d: 0.02, g: 0.1 * s });
  }
}
function topHit(b, mat, t, s) {
  switch (mat) {
    case 'hard': tone(b, { t, f: 1120, d: 0.03, g: 0.3 * s }); tone(b, { t, f: 2900, d: 0.018, g: 0.12 * s }); tone(b, { t, f: 265, f2: 200, d: 0.04, g: 0.3 * s }); nz(b, { t, f: 3000, d: 0.005, g: 0.15 * s }); break;
    case 'cream': nz(b, { type: 'p', t, f: 950, f2: 480, q: 2, a: 0.02, d: 0.09, g: 0.55 * s }); tone(b, { t: t + 0.01, f: 200, f2: 270, d: 0.06, g: 0.2 * s }); break;
    case 'leaf': nz(b, { t, f: 4200, ftype: 'highpass', d: 0.012, g: 0.13 * s }); tone(b, { t, f: 1500, d: 0.02, g: 0.08 * s }); break;
    case 'wet': nz(b, { t, f: 1700, q: 1, d: 0.022, g: 0.4 * s }); squelch(b, t + 0.012, 0.22 * s, 1400, 600, 0.07); tone(b, { t, f: 175, f2: 120, d: 0.045, g: 0.3 * s }); break;
    case 'crunch': crackle(b, { t, n: 4, span: 0.04, f0: 2400, f1: 5200, g: 0.42 * s, d: 0.012 }); nz(b, { t, f: 420, q: 2, d: 0.035, g: 0.25 * s }); break;
    case 'teeth': {
      const n = 4 + Math.floor(Math.random() * 3); let tt = t, gap = R(0.05, 0.065);
      for (let i = 0; i < n; i++) {
        const f = (i % 2 ? 1750 : 1420) * jit(0.04), gg = s * (0.32 - i * 0.03);
        tone(b, { t: tt, f, d: 0.022, g: gg }); tone(b, { t: tt, f: f * 2.4, d: 0.012, g: gg * 0.35 });
        nz(b, { t: tt, f: 900, q: 4, d: 0.02, g: gg * 0.8 }); nz(b, { t: tt, f: 4000, d: 0.004, g: gg * 0.5 });
        tt += gap; gap *= 0.86;
      } break;
    }
    case 'ojisan': {
      tone(b, { t, f: 240, f2: 170, d: 0.05, g: 0.2 * s }); nz(b, { type: 'p', t, f: 600, ftype: 'lowpass', d: 0.04, g: 0.25 * s });
      speak(b, { pitch: R(100, 125), speed: 1, timbre: 'gruff' }, [{ d: 0.13, p0: 1.08, p1: 0.88, v: 'o', g: 0.75 * s }], t + 0.03, { keepRev: 1 }); break;
    }
    case 'crisp': crackle(b, { t, n: 3, span: 0.022, f0: 3200, f1: 6500, g: 0.36 * s, d: 0.011 }); nz(b, { t, f: 3000, q: 1, d: 0.02, g: 0.1 * s }); break;
    case 'pick': tone(b, { t, f: 2050, d: 0.02, g: 0.13 * s }); nz(b, { t, f: 3500, d: 0.006, g: 0.14 * s }); break;
    case 'metal': {
      const f = 3100 * jit(0.05), parts = [[1, 1, 1], [1.41, 0.7, 0.8], [1.87, 0.5, 0.6], [2.53, 0.3, 0.4]];
      bell(b, { t, f, d: 0.3, g: 0.2 * s, parts }); nz(b, { t, f: 6000, d: 0.004, g: 0.2 * s });
      bell(b, { t: t + R(0.08, 0.1), f: f * 1.02, d: 0.2, g: 0.09 * s, parts }); bell(b, { t: t + R(0.14, 0.16), f: f * 1.03, d: 0.12, g: 0.04 * s, parts }); break;
    }
    case 'wood': tone(b, { t, f: 720, f2: 600, d: 0.04, g: 0.32 * s }); nz(b, { t, f: 1250, q: 4, d: 0.025, g: 0.3 * s }); break;
    default: tone(b, { t, f: 265, f2: 180, d: 0.06, g: 0.42 * s }); nz(b, { type: 'p', t, f: 700, ftype: 'lowpass', d: 0.045, g: 0.4 * s }); // soft: ぽふ
  }
}
function grain(b, mat, t, s) {
  switch (mat) {
    case 'chip': tone(b, { t, f: R(2500, 4200), d: 0.012, g: 0.16 * s }); nz(b, { t, f: R(4000, 7000), d: 0.006, g: 0.2 * s }); break;
    case 'crumb': nz(b, { t, f: R(1200, 2500), q: 1.5, d: R(0.014, 0.03), g: 0.38 * s }); break;
    case 'pop': tone(b, { t, f: R(4200, 7500), d: 0.008, g: 0.14 * s }); nz(b, { t, f: R(5000, 9000), d: 0.005, g: 0.24 * s }); break;
    case 'nut': tone(b, { t, f: R(900, 1600), d: 0.018, g: 0.2 * s }); nz(b, { t, f: R(1800, 2600), q: 2, d: 0.012, g: 0.25 * s }); break;
    case 'soft': tone(b, { t, f: R(230, 300), f2: R(160, 190), d: 0.05, g: 0.3 * s }); nz(b, { type: 'p', t, f: 600, ftype: 'lowpass', d: 0.035, g: 0.28 * s }); break;
    case 'wet': nz(b, { type: 'p', t, f: R(1300, 1700), f2: R(500, 700), q: 2.5, a: 0.005, d: 0.06, g: 0.6 * s }); break;
    case 'rubber': tone(b, { t, w: 'triangle', f: R(150, 210), f2: R(330, 400), ft: 0.05, d: 0.16, g: 0.3 * s, vib: [R(24, 32), 0.12] }); nz(b, { t, f: 1500, q: 2, d: 0.008, g: 0.12 * s }); break;
    case 'stone': tone(b, { t, f: R(1800, 3100), d: 0.014, g: 0.2 * s }); tone(b, { t, f: R(280, 360), d: 0.02, g: 0.22 * s }); nz(b, { t, f: R(2500, 4500), q: 1, d: 0.008, g: 0.3 * s }); break;
    default: nz(b, { t, f: R(4000, 8000), ftype: 'highpass', d: R(0.006, 0.014), g: 0.26 * s }); // crisp
  }
}
const sparkle = (b, t, n, f0, f1, g, gap) => { for (let i = 0; i < n; i++) tone(b, { t: t + i * gap * jit(0.2), f: lerp(f0, f1, n > 1 ? i / (n - 1) : 0) * jit(0.03), d: R(0.09, 0.2), g: g * R(0.6, 1) }); };

// ---- one-shot sound table ----------------------------------------------------
const NOJIT = { star: 1, unlock: 1, start: 1, gold: 1, rare: 1 };
const RATE = { sprinkleHit: 0.028, popcandy: 0.018, money: 0.02, drip: 0.04, tap: 0.02, buttLand: 0.05, wobble: 0.12, buttGiggle: 0.16 };
const REV = { step: 0.22, hop: 0.2, doorbell: 0.3, servebell: 0.3, gold: 0.6, rare: 0.45, unlock: 0.3, start: 0.28, newzukan: 0.3, happy: 0.28, star: 0.25, doorSlam: 0.3, thud: 0.2, register: 0.18, coin: 0.2, steam: 0.3, sprinkleHit: 0, money: 0.04, tap: 0.05, topple: 0.25 };

const SOUNDS = {
  // ---------- UI ----------
  tap(b) { tone(b, { f: 880, f2: 640, d: 0.05, g: 0.26 }); tone(b, { w: 'triangle', f: 1760, d: 0.02, g: 0.06 }); nz(b, { f: 3200, ftype: 'highpass', d: 0.012, g: 0.1 }); },
  tab(b) { tone(b, { f: 540, f2: 410, d: 0.07, g: 0.3 }); tone(b, { w: 'triangle', f: 1080, d: 0.03, g: 0.1 }); nz(b, { f: 1500, q: 3, d: 0.02, g: 0.18 }); tone(b, { t: 0.05, f: 760, d: 0.05, g: 0.1 }); },
  open(b) { tone(b, { f: 400, f2: 820, d: 0.13, g: 0.22 }); tone(b, { w: 'triangle', f: 800, f2: 1640, d: 0.1, g: 0.06 }); nz(b, { type: 'p', f: 1800, f2: 5200, q: 1.2, a: 0.02, d: 0.12, g: 0.22 }); },
  close(b) { tone(b, { f: 720, f2: 340, d: 0.11, g: 0.22 }); nz(b, { type: 'p', f: 4200, f2: 1300, q: 1.2, a: 0.01, d: 0.1, g: 0.2 }); },
  error(b) { for (let i = 0; i < 2; i++) { tone(b, { t: i * 0.11, w: 'square', f: i ? 156 : 196, d: 0.09, h: 0.02, g: 0.2, cut: 900 }); tone(b, { t: i * 0.11, w: 'sawtooth', f: (i ? 156 : 196) * 1.5, d: 0.07, g: 0.06, cut: 1200 }); } },
  buy(b) { bell(b, { f: 1318, d: 0.25, g: 0.22, parts: CHIME }); bell(b, { t: 0.075, f: 1760, d: 0.35, g: 0.24, parts: CHIME }); nz(b, { f: 6000, ftype: 'highpass', d: 0.05, g: 0.06 }); SOUNDS.coin(b, { t: 0.02, s: 0.5 }); },
  locked(b) { for (let i = 0; i < 3; i++) nz(b, { t: i * 0.045 * jit(0.2), f: R(2200, 2900), q: 5, d: 0.016, g: 0.3 }); tone(b, { f: 185, f2: 140, d: 0.06, g: 0.35 }); tone(b, { t: 0.05, f: 1250, d: 0.04, g: 0.06 }); },
  page(b) {
    nz(b, { type: 'b', f: 520, f2: 1250, q: 1.5, a: 0.03, d: 0.14, g: 1.2 }); nz(b, { type: 'b', t: 0.14, f: 1250, f2: 600, q: 1.5, a: 0.01, d: 0.12, g: 0.9 });
    nz(b, { type: 'p', f: 2600, q: 2, a: 0.04, d: 0.2, g: 0.14 });
    tone(b, { t: 0.27, f: 150, f2: 90, d: 0.07, g: 0.5 }); nz(b, { t: 0.27, f: 2400, q: 3, d: 0.012, g: 0.3 }); bell(b, { t: 0.275, f: 3300, d: 0.12, g: 0.03 });
  },
  toggle(b, o) { const up = !o || o.v == null || o.v > 0.5; tone(b, { f: up ? 620 : 520, f2: up ? 900 : 380, d: 0.05, g: 0.24 }); nz(b, { f: 2600, q: 3, d: 0.01, g: 0.2 }); },
  start(b) {
    nz(b, { type: 'p', f: 900, f2: 4500, q: 0.9, a: 0.08, d: 0.25, g: 0.2 });
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => bell(b, { t: 0.06 + i * 0.075, f, d: i === 3 ? 0.6 : 0.3, g: 0.2, parts: CHIME }));
    sparkle(b, 0.38, 5, 3000, 5200, 0.04, 0.03);
  },
  whoosh(b) { nz(b, { type: 'p', f: 320 * jit(0.15), f2: 950, q: 0.9, a: 0.12, d: 0.08, g: 0.3 }); nz(b, { type: 'p', t: 0.17, f: 950, f2: 380, q: 0.9, a: 0.02, d: 0.2, g: 0.26 }); },
  ticket(b) {
    nz(b, { f: 3200, ftype: 'highpass', a: 0.004, d: 0.035, g: 0.2 }); nz(b, { t: 0.05, f: 2400, f2: 4800, q: 1.2, a: 0.01, d: 0.07, g: 0.24 });
    crackle(b, { t: 0.03, n: 5, span: 0.1, f0: 2800, f1: 6500, g: 0.16, d: 0.008 }); tone(b, { t: 0.12, f: 300, f2: 220, d: 0.03, g: 0.1 });
  },
  money(b) { const f = R(1900, 2400); tone(b, { f, d: 0.03, g: 0.13 }); tone(b, { w: 'triangle', f: f * 1.5, d: 0.02, g: 0.05 }); },

  // ---------- shop ----------
  // (BT: the bell chosen in the shop decoration - pitch, ring time, partials, wave; the default leaves every value as it was)
  doorbell(b) {
    const f = 2080 * jit(0.02) * BT.f, strikes = [[0, 1], [0.15, 0.85], [0.33, 0.55], [0.46, 0.3]];
    for (const st of strikes) {
      const t = st[0] * jit(0.08), ff = f * (Math.random() < 0.5 ? 1 : 1.26);
      bell(b, { t, f: ff, d: 0.7 * BT.d, g: 0.17 * st[1] * BT.g, parts: BT.parts, w: BT.w }); tone(b, { t, f: ff * 1.005, d: 0.6 * BT.d, g: 0.05 * st[1] });
      nz(b, { t, f: 5000, ftype: 'highpass', d: 0.006, g: 0.1 * st[1] });
    }
  },
  servebell(b) {
    const f = 2350 * jit(0.012) * BT.f;
    nz(b, { f: 1200, q: 2, d: 0.012, g: 0.3 }); tone(b, { f: 320, f2: 220, d: 0.03, g: 0.25 });
    bell(b, { t: 0.012, f, d: 1.5 * BT.d, g: 0.3 * BT.g, parts: BT.parts, w: BT.w }); tone(b, { t: 0.012, f: f * 1.0045, d: 1.4 * BT.d, g: 0.16 }); tone(b, { t: 0.012, f: f * 2.005, d: 0.8 * BT.d, g: 0.05 });
    nz(b, { t: 0.012, f: 7000, ftype: 'highpass', d: 0.01, g: 0.12 });
  },
  register(b) {
    for (let i = 0; i < 2; i++) { const t = i * 0.06; nz(b, { t, f: R(1800, 2600), q: 2, d: 0.014, g: 0.4 }); tone(b, { t, f: 210, f2: 150, d: 0.04, g: 0.4 }); }
    bell(b, { t: 0.13, f: 1830 * jit(0.01), d: 0.7, g: 0.28 }); tone(b, { t: 0.13, f: 1830 * 1.006, d: 0.6, g: 0.1 });
    nz(b, { type: 'b', t: 0.2, f: 420, f2: 900, q: 1.4, a: 0.04, d: 0.24, g: 1.3 }); nz(b, { type: 'p', t: 0.2, f: 2200, q: 2, a: 0.05, d: 0.2, g: 0.12 });
    tone(b, { t: 0.47, f: 130, f2: 75, d: 0.09, g: 0.6 }); nz(b, { t: 0.47, f: 1500, q: 1.5, d: 0.02, g: 0.3 });
    for (let i = 0; i < 4; i++) tone(b, { t: 0.49 + i * R(0.02, 0.045), f: R(3800, 6200), d: 0.05, g: 0.05 });
  },
  coin(b, o) {
    const t0 = (o && o.t) || 0, s = (o && o.s) || 1, f = 4150 * jit(0.05), parts = [[1, 1, 1], [1.47, 0.7, 0.8], [1.88, 0.4, 0.6]];
    [[0, 1], [0.075, 0.5], [0.125, 0.25]].forEach((h) => { bell(b, { t: t0 + h[0] * jit(0.1), f: f * (1 + h[0] * 0.2), d: 0.24, g: 0.16 * h[1] * s, parts }); nz(b, { t: t0 + h[0], f: 7000, ftype: 'highpass', d: 0.004, g: 0.12 * h[1] * s }); });
  },
  star(b, o) {
    const i = clamp(Math.round((o && o.i) || 0), 0, 6), f = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3][i];
    bell(b, { f, d: 0.45, g: 0.26, parts: CHIME }); tone(b, { w: 'triangle', f: f * 2, d: 0.12, g: 0.06 });
    sparkle(b, 0.02, 3, f * 2, f * 3, 0.035, 0.028); nz(b, { f: 7000, ftype: 'highpass', a: 0.002, d: 0.06, g: 0.05 });
    tone(b, { f: f / 2, f2: f / 2.2, d: 0.08, g: 0.1 });
  },
  unlock(b) {
    [784, 1046.5, 1318.5, 1568].forEach((f, i) => { bell(b, { t: i * 0.085, f, d: 0.3, g: 0.2, parts: CHIME }); tone(b, { t: i * 0.085, w: 'triangle', f: f / 2, d: 0.12, g: 0.08 }); });
    [1046.5, 1318.5, 1568, 2093].forEach((f) => { bell(b, { t: 0.4, f, d: 0.75, g: 0.13, parts: CHIME }); tone(b, { t: 0.4, f: f * 1.004, d: 0.6, g: 0.04 }); });
    tone(b, { t: 0.4, w: 'triangle', f: 261.6, d: 0.4, g: 0.14 });
    nz(b, { t: 0.4, f: 6500, ftype: 'highpass', a: 0.01, d: 0.5, g: 0.07 }); sparkle(b, 0.45, 7, 2600, 5600, 0.035, 0.04);
  },
  newzukan(b) { sparkle(b, 0, 6, 2000, 4600, 0.07, 0.03); bell(b, { t: 0.17, f: 2637, d: 0.5, g: 0.12, parts: CHIME }); nz(b, { f: 6000, ftype: 'highpass', a: 0.02, d: 0.25, g: 0.07 }); },
  rare(b) {
    tone(b, { f: 110, f2: 70, d: 0.3, g: 0.4 }); nz(b, { type: 'b', f: 300, ftype: 'lowpass', d: 0.2, g: 0.8 });
    sparkle(b, 0.05, 9, 1500, 5200, 0.05, 0.035);
    bell(b, { t: 0.38, f: 1318.5, d: 1.0, g: 0.16, parts: CHIME }); bell(b, { t: 0.38, f: 1975.5, d: 1.0, g: 0.14, parts: CHIME }); bell(b, { t: 0.5, f: 2637, d: 0.9, g: 0.1, parts: CHIME });
    nz(b, { t: 0.36, f: 7000, ftype: 'highpass', a: 0.02, d: 0.7, g: 0.06 });
  },
  happy(b) { const sc = [1568, 1760, 2093, 2349, 2637, 3136]; let k = Math.floor(R(0, 3)); for (let i = 0; i < 3; i++) { bell(b, { t: i * 0.055, f: sc[k], d: 0.3, g: 0.1, parts: CHIME }); k += 1 + Math.floor(R(0, 2)); if (k >= sc.length) k = sc.length - 1; } nz(b, { f: 7000, ftype: 'highpass', a: 0.01, d: 0.15, g: 0.035 }); },
  fail(b) {
    tone(b, { w: 'triangle', f: 392, f2: 330, d: 0.2, h: 0.05, g: 0.24, vib: [6, 0.012] }); tone(b, { t: 0.24, w: 'triangle', f: 294, f2: 196, d: 0.38, h: 0.06, g: 0.24, vib: [5, 0.02] });
    tone(b, { t: 0.24, w: 'sawtooth', f: 147, f2: 98, d: 0.35, g: 0.07, cut: 600 }); nz(b, { type: 'p', t: 0.3, f: 900, f2: 300, q: 1, a: 0.05, d: 0.3, g: 0.1 });
  },
  thud(b) {
    tone(b, { f: 92, f2: 42, d: 0.26, g: 0.85 }); nz(b, { type: 'b', f: 320, ftype: 'lowpass', d: 0.2, g: 1.6 }); nz(b, { type: 'p', f: 800, q: 0.8, d: 0.06, g: 0.4 });
    tone(b, { t: 0.19, f: 80, f2: 45, d: 0.14, g: 0.35 }); nz(b, { type: 'p', t: 0.19, f: 600, q: 0.8, d: 0.05, g: 0.2 });
    crackle(b, { t: 0.05, n: 3, span: 0.2, f0: 1500, f1: 3000, g: 0.08, d: 0.02 });
  },
  // customer footsteps (soft shoe on tile) and the little hop onto the stool
  step(b) { tone(b, { f: 170, f2: 95, d: 0.05, g: 0.3 }); nz(b, { type: 'p', f: 1100, ftype: 'lowpass', d: 0.035, g: 0.35 }); nz(b, { f: 2600, q: 1.2, d: 0.01, g: 0.08 }); },
  hop(b) { tone(b, { f: 260, f2: 520, d: 0.09, g: 0.3 }); tone(b, { t: 0.16, f: 150, f2: 80, d: 0.07, g: 0.45 }); nz(b, { type: 'p', t: 0.16, f: 700, ftype: 'lowpass', d: 0.05, g: 0.5 }); },
  stomp(b) { tone(b, { f: 125, f2: 58, d: 0.11, g: 0.7 }); nz(b, { type: 'p', f: 520, ftype: 'lowpass', d: 0.07, g: 0.7 }); nz(b, { f: 1800, q: 1.5, d: 0.012, g: 0.18 }); },
  doorSlam(b) {
    nz(b, { type: 'p', f: 900, ftype: 'lowpass', d: 0.13, g: 1.4 }); tone(b, { f: 74, f2: 38, d: 0.32, g: 0.85 }); nz(b, { f: 2400, q: 1.2, d: 0.02, g: 0.5 });
    for (const t of [0.07, 0.13, 0.2]) nz(b, { t: t * jit(0.15), f: R(1900, 2600), q: 4, d: 0.03, g: 0.22 });
    for (let i = 0; i < 5; i++) { const t = 0.05 + i * R(0.04, 0.09); bell(b, { t, f: 2080 * pickR([1, 1.26, 1.5]) * jit(0.02), d: 0.3, g: 0.07 * (1 - i * 0.15) }); }
  },

  // ---------- vessel / scoop ----------
  vessel(b, o) { nz(b, { type: 'p', f: 700, f2: 1600, q: 1, a: 0.02, d: 0.05, g: 0.07 }); vesselHit(b, o && o.mat, 0.03, 0.8); },
  scoopDone(b) {
    tone(b, { f: 300, f2: 840, ft: 0.05, d: 0.055, g: 0.5 }); tone(b, { t: 0.062, f: 640, f2: 330, d: 0.05, g: 0.22 });
    nz(b, { f: 1500, q: 2, d: 0.012, g: 0.2 }); nz(b, { t: 0.01, f: 5500, ftype: 'highpass', a: 0.01, d: 0.07, g: 0.05 });
  },
  land(b, o) {
    tone(b, { f: 185, f2: 115, d: 0.085, g: 0.5 }); nz(b, { type: 'p', f: 560, ftype: 'lowpass', d: 0.06, g: 0.6 });
    vesselHit(b, o && o.mat, 0.006, 1.2);
  },
  plop(b) {
    tone(b, { f: 225, f2: 108, d: 0.095, g: 0.6 }); nz(b, { type: 'p', f: 620, ftype: 'lowpass', d: 0.055, g: 0.7 });
    tone(b, { t: 0.065, f: 310, f2: 200, d: 0.03, g: 0.16 }); nz(b, { type: 'p', t: 0.06, f: 1250, q: 2, d: 0.018, g: 0.28 });
  },
  splat(b) {
    nz(b, { type: 'p', f: 950, q: 0.8, d: 0.07, g: 1.3 }); tone(b, { f: 135, f2: 58, d: 0.14, g: 0.7 }); nz(b, { f: 3200, q: 1, d: 0.018, g: 0.3 });
    squelch(b, 0.035, 0.42, 1900, 480, 0.19); crackle(b, { t: 0.06, n: 4, span: 0.16, f0: 800, f1: 2400, g: 0.2, d: 0.014, q: 3 });
  },
  slabDrop(b) {
    nz(b, { f: 1550, q: 0.9, d: 0.026, g: 0.6 }); tone(b, { f: 205, f2: 135, d: 0.065, g: 0.5 }); nz(b, { type: 'p', f: 500, ftype: 'lowpass', d: 0.05, g: 0.5 });
    tone(b, { f: 1900 * jit(0.05), d: 0.06, g: 0.03 }); squelch(b, 0.03, 0.1, 1200, 600, 0.05);
  },
  mixin(b, o) {
    const mat = (o && o.mat) || 'crisp';
    const n = { chip: 8, crumb: 7, pop: 9, nut: 6, soft: 3, wet: 3, crisp: 9, rubber: 3, stone: 6 }[mat] || 7;
    const span = (mat === 'soft' || mat === 'wet' || mat === 'rubber') ? 0.16 : 0.22;
    for (let i = 0; i < n; i++) grain(b, mat, Math.pow(i / n, 0.8) * span * jit(0.25), 1 - i / n * 0.45);
    nz(b, { type: 'p', f: 1200, q: 0.8, a: 0.03, d: 0.12, g: 0.07 }); // the "handful" whoosh
    if (mat === 'pop') for (let i = 0; i < 5; i++) grain(b, 'pop', R(0.25, 0.75), R(0.5, 1));
  },
  popcandy(b) { const n = Math.random() < 0.3 ? 2 : 1; for (let i = 0; i < n; i++) { const t = i * R(0.02, 0.05); nz(b, { t, f: R(5000, 9500), ftype: 'highpass', a: 0.0005, d: 0.005, g: 0.4 }); tone(b, { t, f: R(5200, 9000), d: 0.007, g: 0.12 }); nz(b, { t, f: R(2200, 3200), q: 3, d: 0.004, g: 0.2 }); } },

  // ---------- soft serve ----------
  lever(b) {
    nz(b, { f: 2500, q: 2, d: 0.02, g: 0.45 }); tone(b, { f: 310, f2: 175, d: 0.075, g: 0.55 });
    bell(b, { f: 1250 * jit(0.03), d: 0.18, g: 0.09, parts: [[1, 1, 1], [1.51, 0.7, 0.8], [2.44, 0.4, 0.5]] });
    nz(b, { t: 0.07, f: 1800, q: 3, d: 0.015, g: 0.25 }); tone(b, { t: 0.07, f: 220, f2: 150, d: 0.05, g: 0.3 });
  },
  softStart(b) {
    tone(b, { w: 'sawtooth', f: 62, f2: 96, d: 0.1, h: 0.12, a: 0.03, g: 0.24, cut: 380 }); tone(b, { f: 124, f2: 192, d: 0.1, h: 0.1, a: 0.03, g: 0.08 });
    nz(b, { type: 'p', t: 0.05, f: 650, f2: 1300, q: 2.2, a: 0.03, d: 0.14, g: 0.5 }); tone(b, { t: 0.1, f: 260, f2: 420, d: 0.05, g: 0.1 });
  },
  softEnd(b) {
    tone(b, { f: 520, f2: 1450, ft: 0.06, d: 0.065, a: 0.008, g: 0.3 }); nz(b, { type: 'p', f: 1400, f2: 3200, q: 3, a: 0.01, d: 0.06, g: 0.3 });
    tone(b, { t: 0.085, f: 880, f2: 240, d: 0.075, g: 0.48 }); nz(b, { t: 0.085, f: 1100, q: 2, d: 0.012, g: 0.25 });
    tone(b, { t: 0.17, f: 2400 * jit(0.04), d: 0.09, g: 0.07 }); tone(b, { t: 0.17, f: 3600, d: 0.05, g: 0.03 });
  },
  overflow(b) {
    for (let i = 0; i < 3; i++) { const t = i * 0.11 * jit(0.15); tone(b, { t, f: 310 - i * 45, f2: 120, d: 0.11, g: 0.4 }); squelch(b, t + 0.01, 0.25, 1500 - i * 200, 450, 0.1); }
    tone(b, { t: 0.02, w: 'triangle', f: 660, f2: 440, d: 0.12, g: 0.08 });
  },

  // ---------- the machine in the back ----------
  buttCharge(b, o) {
    const dur = clamp((o && o.dur) || 0.9, 0.25, 4), t = b.t;
    // (1) low belly rumble that climbs, with a wobble that speeds up: ぎゅるるる…
    const g1 = ctx.createGain(); g1.gain.setValueAtTime(0.0001, t); g1.gain.linearRampToValueAtTime(0.5, t + dur * 0.9); g1.gain.linearRampToValueAtTime(0.0001, t + dur);
    const am = ctx.createGain(); am.gain.value = 0.6; const lfo = ctx.createOscillator(), ld = ctx.createGain(); lfo.type = 'triangle';
    lfo.frequency.setValueAtTime(8, t); lfo.frequency.exponentialRampToValueAtTime(22, t + dur); ld.gain.value = 0.4; lfo.connect(ld); ld.connect(am.gain);
    const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.setValueAtTime(36 * b.pitch, t); o1.frequency.exponentialRampToValueAtTime(74 * b.pitch, t + dur);
    const f1 = ctx.createBiquadFilter(); f1.type = 'lowpass'; f1.Q.value = 3; f1.frequency.setValueAtTime(170, t); f1.frequency.exponentialRampToValueAtTime(460, t + dur);
    o1.connect(f1); f1.connect(am); am.connect(g1); g1.connect(b.out);
    // (2) rubber creak: stick-slip squeak rising in pitch ぎゅぅぅ
    const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.setValueAtTime(190 * b.pitch, t); o2.frequency.exponentialRampToValueAtTime(520 * b.pitch, t + dur);
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 9; f2.frequency.setValueAtTime(420, t); f2.frequency.exponentialRampToValueAtTime(1250, t + dur);
    const slip = ctx.createGain(); slip.gain.value = 0;
    const ss = ctx.createBufferSource(); ss.buffer = shBuf(34, 0.2, true, 2); ss.loop = true; ss.playbackRate.setValueAtTime(0.7, t); ss.playbackRate.linearRampToValueAtTime(1.7, t + dur); ss.connect(slip.gain);
    const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(0.5, t + dur * 0.85); g2.gain.linearRampToValueAtTime(0.0001, t + dur);
    o2.connect(f2); f2.connect(slip); slip.connect(g2); g2.connect(b.out);
    [o1, o2, lfo].forEach((x) => { x.start(t); x.stop(t + dur + 0.03); }); ss.start(t, Math.random()); ss.stop(t + dur + 0.03);
    // (3) tummy gurgles
    const n = Math.max(2, Math.round(dur * 5));
    for (let i = 0; i < n; i++) { const tt = R(0.03, dur * 0.9), f = R(130, 240); tone(b, { t: tt, f, f2: f * R(1.5, 2.2), d: R(0.04, 0.08), g: 0.22 * (0.4 + tt / dur) }); }
    // (4) pressure hiss building to the end
    nz(b, { type: 'p', f: 1200, f2: 3800, q: 1.2, a: dur * 0.92, d: dur * 0.06, g: 0.14 });
    b.end = Math.max(b.end, dur);
  },
  buttStart(b, o) {
    const s = 0.5 + 0.5 * ((o && o.v) == null ? 0.8 : o.v), v = Math.floor(Math.random() * 5);
    if (v === 0) {            // ぷっ
      fart(b, { f0: 118, f1: 84, dur: 0.085, g: 1.5 * s, cut0: 900, cut1: 500, q: 2.5, jit: 0.04 }); nz(b, { type: 'p', f: 1500, q: 1, d: 0.04, g: 0.6 * s }); tone(b, { f: 150, f2: 70, d: 0.06, g: 0.4 * s });
    } else if (v === 1) {     // ぶりっ
      fart(b, { f0: 80, f1: 66, dur: 0.17, g: 0.65 * s, cut0: 480, cutm: 1250, cut1: 420, q: 4, jit: 0.12, sput: 45 });
      crackle(b, { t: 0.03, n: 4, span: 0.12, f0: 1400, f1: 2600, g: 0.2 * s, d: 0.01, q: 3 });
    } else if (v === 2) {     // ぷぅ〜っ↑
      fart(b, { f0: 175, f1: 330, dur: 0.24, g: 1.5 * s, cut0: 800, cut1: 1300, q: 5, ftype: 'bandpass', jit: 0.03, sub: 0.15 });
      tone(b, { t: 0.24, f: 700, f2: 250, d: 0.04, g: 0.2 * s });
    } else if (v === 3) {     // ぼふっ
      tone(b, { f: 66, f2: 44, d: 0.13, g: 0.7 * s }); nz(b, { type: 'p', f: 700, ftype: 'lowpass', a: 0.006, d: 0.11, g: 0.9 * s });
      fart(b, { f0: 60, f1: 50, dur: 0.09, g: 0.35 * s, cut0: 350, cut1: 250, q: 2, jit: 0.1 });
    } else {                  // ぷ・ぷりっ (two-part)
      fart(b, { f0: 130, f1: 110, dur: 0.045, g: 0.5 * s, cut0: 900, cut1: 700, q: 2.5 });
      fart(b, { t: 0.09, f0: 96, f1: 70, dur: 0.14, g: 0.6 * s, cut0: 520, cutm: 1100, cut1: 450, q: 4, jit: 0.1, sput: 38 });
    }
    squelch(b, 0.02, 0.12 * s, 1500, 600, 0.08);
  },
  buttLand(b) {
    tone(b, { f: 152 * jit(0.08), f2: 68, d: 0.13, g: 0.65 }); nz(b, { type: 'p', f: 500, ftype: 'lowpass', d: 0.085, g: 0.8 });
    squelch(b, 0.065, 0.3, 1350, 480, 0.13); tone(b, { t: 0.1, f: R(380, 460), f2: R(680, 760), d: 0.03, g: 0.1 });
  },
  buttEnd(b) {
    // ぷすぅ〜…
    nz(b, { type: 'p', f: 2600, f2: 850, q: 1.6, a: 0.015, d: 0.46, g: 0.4 });
    fart(b, { f0: 290, f1: 140, dur: 0.33, g: 0.16, cut0: 1300, cut1: 600, q: 7, ftype: 'bandpass', jit: 0.05, sub: 0, sput: 22, rel: 0.25 });
    tone(b, { f: 620, f2: 380, d: 0.03, g: 0.14 });
    // …ぽふ
    const t = R(0.54, 0.62);
    nz(b, { type: 'p', t, f: 750, ftype: 'lowpass', a: 0.006, d: 0.1, g: 0.75 }); tone(b, { t, f: 125, f2: 78, d: 0.085, g: 0.45 }); nz(b, { type: 'p', t: t + 0.01, f: 2200, q: 0.8, a: 0.02, d: 0.12, g: 0.07 });
  },
  buttJiggle(b, o) {
    const s = 0.5 + 0.5 * ((o && o.v) == null ? 0.8 : o.v), t = b.t, dur = 0.38 * jit(0.12), f = 84 * b.pitch * jit(0.06);
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(); o2.type = 'triangle';
    o1.frequency.setValueAtTime(f * 1.9, t); o1.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    o2.frequency.setValueAtTime(f * 3.8, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.06);
    const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = R(12, 15); lg.gain.setValueAtTime(f * 0.3, t); lg.gain.exponentialRampToValueAtTime(f * 0.02, t + dur);
    l.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    const g = ctx.createGain(); envAD(g.gain, t, 0.004, 0.65 * s, dur);
    const tr = ctx.createGain(); tr.gain.value = 0.75; const tl = ctx.createGain(); tl.gain.setValueAtTime(0.3, t); tl.gain.exponentialRampToValueAtTime(0.01, t + dur); l.connect(tl); tl.connect(tr.gain);
    const g2 = ctx.createGain(); g2.gain.value = 0.18;
    o1.connect(tr); o2.connect(g2); g2.connect(tr); tr.connect(g); g.connect(b.out);
    [o1, o2, l].forEach((x) => { x.start(t); x.stop(t + dur + 0.05); });
    nz(b, { type: 'p', f: 800, q: 1.2, d: 0.022, g: 0.25 * s });
    b.end = Math.max(b.end, dur);
  },
  steam(b) {
    nz(b, { type: 'p', f: 1700 * jit(0.1), f2: 3600, q: 0.8, a: 0.16, d: 0.75, g: 0.2, lp: 6000 }); nz(b, { f: 6000, ftype: 'highpass', a: 0.2, d: 0.5, g: 0.02 });
    tone(b, { f: 420, f2: 520, a: 0.1, d: 0.4, g: 0.012 });
  },
  gold(b) {
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => {
      tone(b, { t: i * 0.04, f, a: 0.07, d: 1.4, g: 0.085 }); tone(b, { t: i * 0.04, f: f * 1.006, a: 0.09, d: 1.3, g: 0.07 }); tone(b, { t: i * 0.04, w: 'triangle', f: f / 2, a: 0.1, d: 0.9, g: 0.04 });
    });
    sparkle(b, 0.05, 12, 2400, 7200, 0.04, 0.045); sparkle(b, 0.7, 6, 6000, 3200, 0.025, 0.06);
    nz(b, { f: 7500, ftype: 'highpass', a: 0.1, d: 1.2, g: 0.05 }); tone(b, { f: 130.8, a: 0.05, d: 0.8, g: 0.12 });
  },

  // ---------- the machine in the back: small gags (tickle / annoy / gauge zones) ----------
  buttGiggle(b, o) {            // うひひっ: a few bouncing chirps, higher the more it is tickled
    const v = (o && o.v) || 0, n = 3 + Math.floor(Math.random() * 3), f0 = R(500, 620) * (1 + v * 0.45); let t = 0;
    for (let i = 0; i < n; i++) {
      const f = f0 * (1 + 0.13 * Math.sin(i * 2.1 + v * 3)) * (1 - i * 0.035), d = R(0.05, 0.075);
      tone(b, { t, w: 'triangle', f, f2: f * 1.45, d, g: 0.3 * (1 - i * 0.1), vib: [R(28, 36), 0.05] });
      tone(b, { t, w: 'square', f: f * 0.5, f2: f * 0.72, d: d * 0.8, g: 0.05, cut: 1400 });
      nz(b, { type: 'p', t, f: 1800, q: 2, d: 0.02, g: 0.07 }); t += d + R(0.02, 0.04);
    }
    tone(b, { t, f: f0 * 0.7, f2: f0 * 0.45, d: 0.09, g: 0.12 });
  },
  buttPuff(b) {                 // ぷぅ〜
    fart(b, { f0: 210, f1: 390, dur: 0.42, g: 1.1, cut0: 900, cut1: 1500, q: 6, ftype: 'bandpass', jit: 0.025, sub: 0.1 });
    nz(b, { type: 'p', t: 0.05, f: 1400, f2: 500, q: 0.8, a: 0.08, d: 0.5, g: 0.22 });
    tone(b, { t: 0.44, f: 660, f2: 300, d: 0.06, g: 0.16 }); sparkle(b, 0.3, 4, 1800, 3200, 0.03, 0.06);
  },
  buttHmph(b, o) {              // むっ: grumpier with every tap
    const v = (o && o.v) || 0;
    fart(b, { f0: 92 + v * 40, f1: 70 + v * 30, dur: 0.12, g: 0.5, cut0: 500, cut1: 320, q: 3, jit: 0.1 });
    tone(b, { w: 'sawtooth', f: 240 + v * 160, f2: 420 + v * 260, d: 0.09, g: 0.12, cut: 900, cut2: 1600, q: 6, ftype: 'bandpass' });
    nz(b, { type: 'p', f: 700, ftype: 'lowpass', d: 0.05, g: 0.3 });
  },
  buttSulk(b) {                 // ぷいっ … and the lever locks
    fart(b, { f0: 300, f1: 430, dur: 0.07, g: 0.9, cut0: 1200, cut1: 1600, q: 5, ftype: 'bandpass', jit: 0.03, sub: 0 });
    fart(b, { t: 0.1, f0: 260, f1: 120, dur: 0.2, g: 0.8, cut0: 1100, cut1: 500, q: 5, ftype: 'bandpass', jit: 0.04, sub: 0.2 });
    nz(b, { type: 'p', t: 0.34, f: 2200, f2: 600, q: 1.2, a: 0.02, d: 0.4, g: 0.2 });
    tone(b, { t: 0.36, f: 170, f2: 90, d: 0.07, g: 0.5 }); nz(b, { t: 0.36, f: 2400, q: 4, d: 0.015, g: 0.3 });
  },
  buttOk(b) {                   // in a good mood again: ぷ・ぷっ♪
    fart(b, { f0: 190, f1: 230, dur: 0.06, g: 0.8, cut0: 900, cut1: 1100, q: 4, ftype: 'bandpass', jit: 0.03, sub: 0.1 });
    fart(b, { t: 0.1, f0: 270, f1: 350, dur: 0.1, g: 0.8, cut0: 1100, cut1: 1500, q: 4, ftype: 'bandpass', jit: 0.03, sub: 0.1 });
    bell(b, { t: 0.2, f: 1568, d: 0.3, g: 0.1, parts: CHIME });
  },
  buttIdle(b) {                 // きゅるる: its tummy, when left alone
    const n = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) { const t = i * R(0.05, 0.08), f = R(140, 230) * (1 + i * 0.08); tone(b, { t, f, f2: f * R(1.5, 2.1), d: R(0.04, 0.07), g: 0.16 }); }
    nz(b, { type: 'b', f: 300, f2: 600, q: 1.4, a: 0.05, d: 0.3, g: 0.6 });
  },
  buttThin(b) {                 // ぴすぅ…: not enough pressure
    fart(b, { f0: 420, f1: 610, dur: 0.3, g: 0.5, cut0: 1500, cut1: 2300, q: 8, ftype: 'bandpass', jit: 0.05, sub: 0, sput: 26 });
    nz(b, { type: 'p', f: 3000, f2: 1200, q: 1.4, a: 0.02, d: 0.35, g: 0.25 }); tone(b, { t: 0.3, f: 500, f2: 260, d: 0.08, g: 0.12 });
  },
  buttGloss(b) {                // つやーん: a proud, shiny one
    bell(b, { f: 1568, d: 0.5, g: 0.14, parts: CHIME }); bell(b, { t: 0.09, f: 2349, d: 0.7, g: 0.14, parts: CHIME });
    sparkle(b, 0.05, 7, 2600, 6200, 0.04, 0.035); nz(b, { f: 7000, ftype: 'highpass', a: 0.05, d: 0.5, g: 0.04 });
    fart(b, { t: 0.02, f0: 150, f1: 190, dur: 0.07, g: 0.5, cut0: 800, cut1: 1000, q: 3, jit: 0.03 });
  },
  buttBurst(b) {                // どばぁっ: far too much pressure
    fart(b, { f0: 70, f1: 44, dur: 0.42, g: 1.3, cut0: 420, cutm: 1300, cut1: 300, q: 4, jit: 0.14, sput: 40 });
    tone(b, { f: 88, f2: 40, d: 0.3, g: 0.8 }); nz(b, { type: 'p', f: 600, ftype: 'lowpass', a: 0.01, d: 0.3, g: 1 });
    squelch(b, 0.12, 0.4, 1700, 450, 0.2); crackle(b, { t: 0.15, n: 6, span: 0.3, f0: 700, f1: 2400, g: 0.25, d: 0.014, q: 3 });
  },
  gauge(b, o) {                 // the needle crosses into a zone: 1 tick, 2 ding (now!), 3 rattle (too much)
    const z = (o && o.z) || 1;
    if (z === 2) { bell(b, { f: 1760, d: 0.35, g: 0.2, parts: CHIME }); tone(b, { w: 'triangle', f: 3520, d: 0.06, g: 0.05 }); }
    else if (z === 3) for (let i = 0; i < 3; i++) { tone(b, { t: i * 0.07, w: 'square', f: 330, d: 0.04, g: 0.14, cut: 1400 }); nz(b, { t: i * 0.07, f: 2600, q: 4, d: 0.012, g: 0.2 }); }
    else { tone(b, { f: 880, d: 0.03, g: 0.12 }); nz(b, { f: 3000, q: 3, d: 0.008, g: 0.12 }); }
  },
  // ---------- shop decoration ----------
  paint(b) {                    // しゃっ・しゃっ・ぽん
    nz(b, { type: 'p', f: 900, f2: 3200, q: 1.1, a: 0.05, d: 0.14, g: 0.3 }); nz(b, { type: 'p', t: 0.16, f: 2800, f2: 1100, q: 1.1, a: 0.03, d: 0.12, g: 0.2 });
    tone(b, { t: 0.3, f: 780, f2: 1240, d: 0.07, g: 0.2 }); sparkle(b, 0.34, 3, 2200, 3600, 0.035, 0.04);
  },

  // ---------- toppings ----------
  pickup(b) { tone(b, { f: 500, f2: 930, d: 0.06, g: 0.2 }); nz(b, { f: 2600, q: 1.5, d: 0.012, g: 0.14 }); nz(b, { type: 'p', f: 900, f2: 2200, q: 1, a: 0.015, d: 0.04, g: 0.08 }); },
  place(b, o) { topHit(b, (o && o.mat) || 'soft', 0, 1); },
  stick(b, o) {
    const mat = (o && o.mat) || 'pick';
    nz(b, { f: 3200, f2: 650, q: 1.6, a: 0.003, d: 0.075, g: 0.5 }); tone(b, { f: 210, f2: 120, d: 0.055, g: 0.32 }); nz(b, { type: 'p', t: 0.02, f: 900, q: 2, d: 0.03, g: 0.2 });
    if (mat === 'metal') { for (let i = 0; i < 3; i++) { const t = 0.05 + i * 0.075; tone(b, { t, w: 'sawtooth', f: 1500 + i * 260, f2: 2100 + i * 260, d: 0.05, g: 0.07, cut: 2600, ftype: 'bandpass', q: 8 }); nz(b, { t, f: 3800, q: 5, d: 0.03, g: 0.1 }); } bell(b, { t: 0.02, f: 3300 * jit(0.04), d: 0.15, g: 0.07 }); }
    else if (mat === 'wood') topHit(b, 'wood', 0.02, 0.5);
    else if (mat === 'crunch' || mat === 'crisp') topHit(b, mat, 0.015, 0.75);
    else if (mat === 'teeth' || mat === 'ojisan' || mat === 'wet' || mat === 'cream' || mat === 'hard') topHit(b, mat, 0.03, 0.6);
    else { tone(b, { t: 0.045, f: 1900, d: 0.02, g: 0.06 }); }
  },
  sprinkleHit(b, o) {
    const mat = (o && o.mat) || 'sugar', s = (o && o.v) == null ? 1 : 0.4 + 0.6 * o.v;
    if (mat === 'nut') { nz(b, { f: R(1900, 2600), q: 2, a: 0.001, d: 0.01, g: 0.16 * s }); }
    else if (mat === 'powder') nz(b, { f: R(4500, 6500), ftype: 'highpass', a: 0.004, d: 0.014, g: 0.05 * s });
    else if (mat === 'flake') nz(b, { f: R(2600, 3600), q: 1.5, a: 0.003, d: 0.014, g: 0.08 * s });
    else nz(b, { f: R(6000, 9500), q: 2.5, a: 0.0008, d: 0.006, g: 0.16 * s });
  },
  miss(b) {
    const f = R(560, 680); let t = 0, gap = 0.1, g = 0.34;
    for (let i = 0; i < 4; i++) { tone(b, { t, f: f * (1 + i * 0.05), f2: f * 0.85, d: 0.04, g }); nz(b, { t, f: 1400, q: 3, d: 0.014, g: g * 0.8 }); t += gap; gap *= 0.62; g *= 0.55; }
    nz(b, { type: 'b', t: 0.22, f: 500, q: 1, a: 0.02, d: 0.18, g: 0.5 }); // rolling away
  },

  // ---------- stack ----------
  wobble(b) {
    const t0 = 0, f = R(560, 680);
    tone(b, { t: t0, w: 'sawtooth', f, f2: f * 1.22, d: 0.12, h: 0.05, a: 0.03, g: 0.09, cut: f * 1.5, cut2: f * 2.2, ftype: 'bandpass', q: 9, vib: [29, 0.03] });
    tone(b, { t: 0.17, w: 'sawtooth', f: f * 1.2, f2: f * 0.95, d: 0.13, a: 0.02, g: 0.06, cut: f * 1.8, cut2: f * 1.3, ftype: 'bandpass', q: 9, vib: [25, 0.03] });
    nz(b, { type: 'p', f: 350, f2: 600, q: 1, a: 0.08, d: 0.18, g: 0.07 });
  },
  topple(b) {
    tone(b, { f: 1350 * jit(0.05), f2: 340, d: 0.1, h: 0.42, ft: 0.52, a: 0.03, g: 0.17, vib: [9, 0.018] }); tone(b, { w: 'triangle', f: 2700, f2: 680, d: 0.1, h: 0.35, ft: 0.5, a: 0.03, g: 0.03 });
    nz(b, { type: 'p', f: 2600, f2: 600, q: 2, a: 0.05, d: 0.45, g: 0.2 });
  },
  drip(b) {
    const f = R(820, 1050);
    nz(b, { f: 3000, q: 2, d: 0.004, g: 0.12 }); tone(b, { t: 0.004, f, f2: f * 1.9, ft: 0.035, d: 0.04, g: 0.24 });
    tone(b, { t: 0.055, f: f * 0.6, f2: f * 0.42, d: 0.03, g: 0.08 }); nz(b, { type: 'p', t: 0.05, f: 500, ftype: 'lowpass', d: 0.02, g: 0.12 });
  },
};

// ---- looping (held) sounds ---------------------------------------------------
function lsrc(b, buf, rate, offsetRandom) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate || 1; s.start(b.t, offsetRandom === false ? 0 : Math.random() * 1.8); b.srcs.push(s); return s; }
function losc(b, type, f) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(b.t); b.srcs.push(o); return o; }
function flt(type, f, q) { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q || 0.7; return n; }
function gn(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
function chain() { for (let i = 0; i < arguments.length - 1; i++) arguments[i].connect(arguments[i + 1]); return arguments[arguments.length - 1]; }
const tgt = (p, v, t, tc) => p.setTargetAtTime(v, t, tc || 0.05);

// each returns apply(v, pitch, t) -> output level
const LOOPS = {
  scrape(b) {
    const bp = flt('bandpass', 2200, 0.8), grit = gn(0.25), mod = lsrc(b, shBuf(55, 0.25, true, 1.6), 1), md = gn(1.1);
    mod.connect(md); md.connect(grit.gain);
    chain(lsrc(b, nbuf('w')), bp, grit, gn(0.55), b.out);
    chain(lsrc(b, nbuf('b')), flt('lowpass', 340, 0.7), gn(1.1), b.out);
    const hi = gn(0.05); chain(lsrc(b, nbuf('w')), flt('highpass', 6500, 0.7), hi, grit);
    return (v, p, t) => { tgt(bp.frequency, (1400 + v * 2400) * p, t); tgt(mod.playbackRate, 0.45 + v * 1.7, t); tgt(hi.gain, 0.03 + v * 0.1, t); return Math.pow(v, 0.8) * 0.6; };
  },
  mixSquish(b) {
    const bp = flt('bandpass', 900, 2.6), pulse = gn(0.35);
    const lfo = losc(b, 'triangle', 4), ld = gn(480), la = gn(0.3); lfo.connect(ld); ld.connect(bp.frequency); lfo.connect(la); la.connect(pulse.gain);
    const sticky = gn(0.3), sm = lsrc(b, shBuf(16, 0.35, true, 2.2), 1), sd = gn(1.4); sm.connect(sd); sd.connect(sticky.gain);
    chain(lsrc(b, nbuf('p')), bp, pulse, gn(1.5), b.out);
    const bp2 = flt('bandpass', 1900, 4); chain(lsrc(b, nbuf('p')), bp2, sticky, gn(0.8), b.out);
    const scr = gn(0.02); chain(lsrc(b, nbuf('w')), flt('bandpass', 4600, 6), scr, b.out);
    chain(lsrc(b, nbuf('b')), flt('lowpass', 260, 0.7), gn(0.7), b.out);
    return (v, p, t) => { tgt(lfo.frequency, 2.5 + v * 4.5, t); tgt(sm.playbackRate, 0.5 + v * 1.4, t); tgt(bp.Q, 2 + v * 2, t); tgt(scr.gain, 0.01 + v * 0.05, t); tgt(bp2.frequency, (1500 + v * 900) * p, t); return Math.pow(v, 0.75) * 0.62; };
  },
  ribbon(b) {
    const bp = flt('bandpass', 1900, 4.5), lfo = losc(b, 'sine', 9), ld = gn(260); lfo.connect(ld); ld.connect(bp.frequency);
    const bub = gn(0.5), sm = lsrc(b, shBuf(24, 0.4, true, 1.5), 1), sd = gn(0.8); sm.connect(sd); sd.connect(bub.gain);
    chain(lsrc(b, nbuf('p')), bp, bub, gn(1.3), b.out);
    chain(lsrc(b, nbuf('w')), flt('bandpass', 5200, 3), gn(0.03), b.out);
    const bur = losc(b, 'sine', 290), bg = gn(0.0), bm = lsrc(b, shBuf(11, 0.5, true, 3), 1), bd = gn(0.05); bm.connect(bd); bd.connect(bg.gain); chain(bur, bg, b.out);
    return (v, p, t) => { tgt(bp.frequency, (1500 + v * 1100) * p, t); tgt(lfo.frequency, 7 + v * 6, t); tgt(bur.frequency, (240 + v * 140) * p, t); return Math.pow(v, 0.8) * 0.5; };
  },
  softHum(b) {
    const lp = flt('lowpass', 300, 1.2), am = gn(0.85), lfo = losc(b, 'sine', 11.5), ld = gn(0.12); lfo.connect(ld); ld.connect(am.gain);
    const o1 = losc(b, 'sawtooth', 55), o2 = losc(b, 'sawtooth', 110.6), o3 = losc(b, 'sine', 165.5);
    chain(o1, lp); chain(o2, gn(0.4), lp); chain(o3, gn(0.25), lp); chain(lp, am, gn(0.55), b.out);
    chain(lsrc(b, nbuf('p')), flt('bandpass', 780, 1.2), gn(0.12), b.out);
    chain(lsrc(b, nbuf('w')), flt('bandpass', 3100, 7), gn(0.012), b.out);
    return (v, p, t) => { [[o1, 55], [o2, 110.6], [o3, 165.5]].forEach((x) => tgt(x[0].frequency, x[1] * p * (0.92 + v * 0.1), t, 0.12)); tgt(lfo.frequency, 9 + v * 4, t); return v * 0.3; };
  },
  softFlow(b) {
    const bp = flt('bandpass', 560, 1.4), lfo = losc(b, 'sine', 6.5), ld = gn(170); lfo.connect(ld); ld.connect(bp.frequency);
    const w = gn(0.7), la = gn(0.22); lfo.connect(la); la.connect(w.gain);
    chain(lsrc(b, nbuf('p')), bp, w, gn(1.5), b.out);
    const body = losc(b, 'sawtooth', 92), bf = flt('bandpass', 340, 2.5); chain(body, bf, gn(0.16), b.out);
    const st = gn(0.2), sm = lsrc(b, shBuf(20, 0.4, true, 2), 1), sd = gn(0.6); sm.connect(sd); sd.connect(st.gain);
    chain(lsrc(b, nbuf('p')), flt('bandpass', 1700, 3), st, gn(0.35), b.out);
    return (v, p, t) => { tgt(bp.frequency, (460 + v * 300) * p, t); tgt(lfo.frequency, 5 + v * 4, t); tgt(body.frequency, (84 + v * 18) * p, t); return Math.pow(v, 0.8) * 0.55; };
  },
  buttFlow(b, o) {
    const turbo = !!(o && o.turbo), base = turbo ? 54 : 64;
    // (1) ぶりぶり: jittery buzz, chopped by an irregular sputter
    const buzz = losc(b, 'sawtooth', base), sub = losc(b, 'square', base / 2);
    const pj = lsrc(b, shBuf(30, 0.3, false), 1), pd = gn(turbo ? 16 : 11), pd2 = gn(turbo ? 8 : 5.5); pj.connect(pd); pd.connect(buzz.frequency); pj.connect(pd2); pd2.connect(sub.frequency);
    const lp = flt('lowpass', 620, 4), cm = lsrc(b, shBuf(9, 0.6, false), 1), cd = gn(260); cm.connect(cd); cd.connect(lp.frequency);
    const sput = gn(0.18), sm = lsrc(b, shBuf(26, 0.15, true, 1.8), 1), sd = gn(1.5); sm.connect(sd); sd.connect(sput.gain);
    chain(buzz, lp); chain(sub, gn(0.4), lp); chain(lp, sput, gn(turbo ? 0.6 : 0.5), b.out);
    // (2) にちにち: sticky wet crackle
    const bp = flt('bandpass', 1500, 4.5), wm = lsrc(b, shBuf(19, 0.3, false), 1), wd = gn(650); wm.connect(wd); wd.connect(bp.frequency);
    const wet = gn(0.15), wm2 = lsrc(b, shBuf(38, 0.1, true, 3), 1), wd2 = gn(1.8); wm2.connect(wd2); wd2.connect(wet.gain);
    chain(lsrc(b, nbuf('p')), bp, wet, gn(0.8), b.out);
    // (3) soft low body
    chain(lsrc(b, nbuf('b')), flt('lowpass', 240, 0.8), gn(0.7), b.out);
    // (4) turbo: an extra squeaky overtone and more air
    let sq = null;
    if (turbo) { sq = losc(b, 'sawtooth', 410); const sj = gn(60); pj.connect(sj); sj.connect(sq.frequency); const sg = gn(0.0), sgm = gn(0.09); sm.connect(sgm); sgm.connect(sg.gain); chain(sq, flt('bandpass', 950, 7), sg, b.out); chain(lsrc(b, nbuf('p')), flt('bandpass', 2600, 1), gn(0.07), b.out); }
    const st = { v: 0.7 };
    // (5) bubbles popping (timer driven, realtime only)
    let timer = null;
    if (realtime) timer = setInterval(() => {
      try {
        if (st.v < 0.06 || Math.random() > 0.3 + st.v * 0.35) return;
        const bb = { t: ctx.currentTime + 0.01, out: b.out, pitch: 1, end: 0 }, f = R(140, 380);
        tone(bb, { f, f2: f * R(1.6, 2.4), d: R(0.025, 0.05), g: 0.16 * (0.5 + st.v) });
        if (Math.random() < 0.3) fart(bb, { t: 0.02, f0: R(80, 120), f1: R(60, 90), dur: R(0.04, 0.09), g: 0.25 * st.v, cut0: 700, cut1: 450, q: 3, jit: 0.1 });
      } catch (e) {}
    }, turbo ? 60 : 85);
    const apply = (v, p, t) => {
      st.v = v;
      tgt(buzz.frequency, (base + v * 16) * p, t, 0.08); tgt(sub.frequency, (base + v * 16) * p / 2, t, 0.08);
      tgt(sm.playbackRate, 0.5 + v * (turbo ? 2 : 1.3), t); tgt(wm2.playbackRate, 0.6 + v * 1.2, t); tgt(lp.frequency, 480 + v * 420, t);
      if (sq) tgt(sq.frequency, (360 + v * 160) * p, t);
      return Math.pow(v, 0.75) * (turbo ? 0.85 : 0.7);
    };
    apply.dispose = () => { if (timer) clearInterval(timer); };
    return apply;
  },
  shake(b, o) {
    const mat = (o && o.mat) || 'sugar';
    const cfg = { sugar: [5600, 1.4, 0.5, 9000], nut: [2400, 1.6, 0.6, 5000], powder: [7200, 0.8, 0.22, 12000], flake: [3200, 1, 0.3, 7000] }[mat] || [5600, 1.4, 0.5, 9000];
    const bp = flt('bandpass', cfg[0], cfg[1]), sh = gn(0.35), lfo = losc(b, 'sine', 8), ld = gn(0.35); lfo.connect(ld); ld.connect(sh.gain);
    const rat = gn(0.5), rm = lsrc(b, shBuf(mat === 'nut' ? 40 : 90, 0.1, true, 2), 1), rd = gn(1.2); rm.connect(rd); rd.connect(rat.gain);
    chain(lsrc(b, nbuf('w')), bp, flt('lowpass', cfg[3], 0.7), rat, sh, gn(cfg[2] * 2), b.out);
    if (mat === 'nut' || mat === 'sugar') chain(lsrc(b, nbuf('p')), flt('bandpass', mat === 'nut' ? 900 : 1500, 2), sh);   // container body
    return (v, p, t) => { tgt(lfo.frequency, 6 + v * 7, t); tgt(bp.frequency, cfg[0] * p * (0.9 + v * 0.25), t); tgt(rm.playbackRate, 0.6 + v, t); return Math.pow(v, 0.8) * 0.5; };
  },
  pour(b, o) {
    const mat = (o && o.mat) || 'sauce';
    if (mat === 'thin') {            // しょうゆ: thin trickle
      const bp = flt('bandpass', 2600, 1.6), bub = gn(0.4), sm = lsrc(b, shBuf(42, 0.2, true, 1.5), 1), sd = gn(1); sm.connect(sd); sd.connect(bub.gain);
      const fm = lsrc(b, shBuf(14, 0.5, false), 1), fd = gn(700); fm.connect(fd); fd.connect(bp.frequency);
      chain(lsrc(b, nbuf('w')), bp, bub, gn(0.5), b.out); chain(lsrc(b, nbuf('p')), flt('bandpass', 900, 2), gn(0.12), b.out);
      return (v, p, t) => { tgt(bp.frequency, (2200 + v * 1200) * p, t); tgt(sm.playbackRate, 0.6 + v, t); return Math.pow(v, 0.8) * 0.4; };
    }
    if (mat === 'mayo') {            // ぶちゅ〜
      const bp = flt('bandpass', 950, 5), sq = gn(0.4), sm = lsrc(b, shBuf(22, 0.3, true, 2), 1), sd = gn(1.2); sm.connect(sd); sd.connect(sq.gain);
      chain(lsrc(b, nbuf('p')), bp, sq, gn(1.6), b.out);
      const buzz = losc(b, 'sawtooth', 108), pj = lsrc(b, shBuf(28, 0.3, false), 1), pd = gn(14); pj.connect(pd); pd.connect(buzz.frequency);
      const bg = gn(0), bgm = gn(0.5); sm.connect(bgm); bgm.connect(bg.gain); chain(buzz, flt('lowpass', 700, 3), bg, gn(0.35), b.out);
      return (v, p, t) => { tgt(bp.frequency, (800 + v * 500) * p, t); tgt(buzz.frequency, (96 + v * 30) * p, t); tgt(sm.playbackRate, 0.5 + v * 1.3, t); return Math.pow(v, 0.8) * 0.5; };
    }
    // thick sauce: low glug + sticky ribbon
    const bp = flt('bandpass', 620, 2.2), lfo = losc(b, 'sine', 5), ld = gn(180); lfo.connect(ld); ld.connect(bp.frequency);
    const gl = gn(0.55), la = gn(0.3); lfo.connect(la); la.connect(gl.gain);
    chain(lsrc(b, nbuf('p')), bp, gl, gn(1.5), b.out);
    const st = gn(0.2), sm = lsrc(b, shBuf(18, 0.35, true, 2), 1), sd = gn(0.8); sm.connect(sd); sd.connect(st.gain);
    chain(lsrc(b, nbuf('p')), flt('bandpass', 1600, 3.5), st, gn(0.5), b.out);
    return (v, p, t) => { tgt(bp.frequency, (520 + v * 320) * p, t); tgt(lfo.frequency, 4 + v * 4, t); tgt(sm.playbackRate, 0.6 + v, t); return Math.pow(v, 0.8) * 0.5; };
  },
};
const LOOP_REV = { softHum: 0.12, scrape: 0.06, buttFlow: 0.1 };
// loudness balance (measured after the master chain)
const TRIM = { whoosh: 2.4, 'vessel/cone': 1.9, 'vessel/waffle': 2, 'vessel/undefined': 1.9, 'mixin/chip': 1.6, 'mixin/crumb': 2, 'mixin/pop': 1.6, 'mixin/nut': 1.5, 'mixin/wet': 4.5, steam: 2.6,
  'place/cream': 1.7, 'place/leaf': 2, 'place/crunch': 1.9, 'place/crisp': 2, 'place/pick': 2, 'sprinkleHit/sugar': 1.7, 'sprinkleHit/undefined': 1.7, 'sprinkleHit/nut': 3, 'sprinkleHit/flake': 2.6, 'sprinkleHit/powder': 1.3, wobble: 13, topple: 1.5, happy: 1.4, newzukan: 1.4,
  pickup: 1.3, ticket: 1.4, toggle: 1.2, close: 1.2, softStart: 1.2 };
const LTRIM = { ribbon: 2.3, softFlow: 2.1, 'pour/sauce': 2.1, 'pour/thin': 1.3, 'pour/mayo': 1.5, 'shake/powder': 1.3, 'shake/flake': 1.3, softHum: 0.9 };
const NOOP = { set() {}, stop() {} };
let onErr = null, hear = null;
const E = (e) => { if (onErr) { try { onErr(e); } catch (x) {} } };

function startLoop(name, o) {
  const def = LOOPS[name]; if (!def) return NOOP;
  o = o || {};
  const b = bus(o, LOOP_REV[name] == null ? 0.08 : LOOP_REV[name], true);
  const vol = clamp(o.vol == null ? 1 : o.vol, 0, 1.5) * (LTRIM[name + '/' + o.mat] || LTRIM[name] || 1);
  b.out.gain.value = 0;
  const apply = def(b, o);
  const st = { v: clamp01(o.v == null ? 0.7 : o.v), pitch: clamp(o.pitch || 1, 0.25, 4), dead: false };
  const push = (tc) => { const t = Math.max(ctx.currentTime, b.t); const lvl = apply(st.v, st.pitch, t); b.out.gain.setTargetAtTime(lvl * vol, t, tc || 0.045); };
  push(0.03);
  const h = {
    set(p) {
      if (st.dead || !p) return;
      try {
        if (p.v != null) st.v = clamp01(p.v);
        if (p.pitch != null) st.pitch = clamp(p.pitch, 0.25, 4);
        if (p.pan != null) b.pan.set(p.pan, ctx.currentTime);
        push();
      } catch (e) { E(e); }
    },
    stop(fade) {
      if (st.dead) return; st.dead = true; loops.delete(h);
      try { if (apply.dispose) apply.dispose(); } catch (e) {}
      killBus(b, fade == null ? 0.08 : Math.max(0.01, fade));
    },
  };
  loops.add(h);
  if (loops.size > 10) { const first = loops.values().next().value; if (first && first !== h) first.stop(0.05); }
  return h;
}

// ---- customer voices (formant babble; never real words) -----------------------
const VOW = { a: [800, 1250], i: [300, 2300], u: [340, 1200], e: [520, 1900], o: [500, 880], n: [260, 1050] };
const VKEYS = ['a', 'i', 'u', 'e', 'o'];
const TIMBRE = {
  soft: { w: 'triangle', w2: 'sawtooth', mix2: 0.22, q: 5, fs: 1, breath: 0.05, vib: [5.5, 0.012], rev: 0.14, lvl: 1 },
  nasal: { w: 'sawtooth', q: 9, fs: 1.08, nasal: 1, breath: 0.02, vib: [6, 0.015], rev: 0.1, lvl: 0.95 },
  gruff: { w: 'sawtooth', w2: 'square', mix2: 0.3, sub: 0.5, q: 4, fs: 0.84, am: [41, 0.5, 'sine'], breath: 0.09, vib: [4.5, 0.01], rev: 0.1, lvl: 0.8 },
  squeak: { w: 'square', w2: 'triangle', mix2: 0.5, q: 6, fs: 1.45, breath: 0.02, vib: [8, 0.02], rev: 0.1, lvl: 0.6, tempo: 1.15 },
  bird: { w: 'triangle', w2: 'sine', mix2: 0.6, q: 2.5, fs: 1.15, am: [23, 0.9, 'sine'], rev: 0.2, lvl: 1.3, bird: 1 },
  robot: { w: 'square', q: 8, fs: 1, ring: 62, step: 1, rev: 0.08, lvl: 0.68 },
  ghost: { w: 'sine', w2: 'triangle', mix2: 0.35, q: 3, fs: 0.95, vib: [4.2, 0.06], breath: 0.28, rev: 0.7, lvl: 0.85, tempo: 0.62, legato: 1 },
  kappa: { w: 'sawtooth', q: 10, fs: 1.3, am: [27, 1, 'square'], rev: 0.1, lvl: 1.7, kero: 1 },
};
const rv = () => pickR(VKEYS);
function phrase(kind, n) {
  const S = [];
  switch (kind) {
    case 'hello': S.push({ d: 0.11, p0: 1.08, p1: 1.36, v: 'a', gap: 0.03 }, { d: 0.22, p0: 1.3, p1: 1.0, v: 'o' }); break;
    case 'happy': S.push({ d: 0.08, p0: 1.18, p1: 1.3, v: 'a', gap: 0.03 }, { d: 0.08, p0: 1.4, p1: 1.52, v: 'i', gap: 0.03 }, { d: 0.28, p0: 1.6, p1: 1.95, v: 'a' }); break;
    case 'wow': S.push({ d: 0.28, p0: 0.9, p1: 1.62, v: 'u', v2: 'a', leg: 1 }, { d: 0.32, p0: 1.62, p1: 1.32, v: 'a' }); break;
    case 'yum': S.push({ d: 0.3, p0: 0.92, p1: 1.18, v: 'n', leg: 1 }, { d: 0.3, p0: 1.22, p1: 1.0, v: 'a' }); break;
    case 'hmm': S.push({ d: 0.24, p0: 0.86, p1: 0.97, v: 'n', leg: 1, g: 0.8 }, { d: 0.3, p0: 0.97, p1: 0.8, v: 'n', g: 0.8 }); break;
    case 'eh': S.push({ d: 0.17, p0: 1.0, p1: 1.65, v: 'e' }); break;
    case 'sad': S.push({ d: 0.26, p0: 1.0, p1: 0.85, v: 'u', gap: 0.06, g: 0.8 }, { d: 0.42, p0: 0.8, p1: 0.6, v: 'o', g: 0.8 }); break;
    case 'angry': for (let i = 0; i < 4; i++) S.push({ d: i === 3 ? 0.22 : 0.09, p0: R(0.82, 0.95), p1: R(0.7, 0.8), v: pickR(['a', 'o', 'a']), gap: 0.035, g: 1.35, rough: 1, con: 1 }); break;
    case 'scream': S.push({ d: 0.1, p0: 1.5, p1: 2.1, v: 'i', leg: 1, g: 1.2 }, { d: 0.8, p0: 2.1, p1: 2.65, v: 'a', g: 1.3, noise: 0.5, vibX: 3 }); break;
    case 'gasp': S.push({ d: 0.16, p0: 1.3, p1: 1.3, v: 'i', g: 0.0, inhale: 1, gap: 0 }, { d: 0.08, p0: 1.8, p1: 2.25, v: 'i', g: 0.9 }); break;
    case 'laugh': { const m = 4 + Math.floor(R(0, 3)); for (let i = 0; i < m; i++) S.push({ d: 0.07, p0: 1.45 - i * 0.08, p1: 1.3 - i * 0.08, v: i % 2 ? 'a' : 'e', gap: 0.055, con: 1 }); break; }
    case 'faint': S.push({ d: 0.5, p0: 1.3, p1: 0.9, v: 'e', v2: 'u', leg: 1, vibX: 2 }, { d: 0.65, p0: 0.9, p1: 0.42, v: 'u', g: 0.7, vibX: 4, fade: 1 }); break;
    case 'rave': { for (let i = 0; i < 5; i++) S.push({ d: 0.06, p0: 1.1 + i * 0.13, p1: 1.2 + i * 0.13, v: i % 2 ? 'i' : 'a', gap: 0.025 }); S.push({ d: 0.2, p0: 1.8, p1: 2.15, v: 'a', leg: 1, g: 1.15 }, { d: 0.3, p0: 2.15, p1: 1.9, v: 'a', g: 1.15, vibX: 2 }); break; }
    default: { // talk
      n = clamp(Math.round(n || 8), 1, 40); const q = Math.random() < 0.25; let drift = 0;
      for (let i = 0; i < n; i++) {
        drift = clamp(drift + R(-2.2, 2.2), -4, 5);
        const last = i === n - 1, p0 = semi(drift + (last ? (q ? 3 : -3) : 0));
        S.push({ d: R(0.055, 0.11) * (last ? 1.5 : 1), p0, p1: p0 * (last ? (q ? 1.25 : 0.85) : R(0.94, 1.08)), v: rv(), gap: (i % 4 === 3 && Math.random() < 0.5) ? R(0.08, 0.14) : R(0.012, 0.04), con: Math.random() < 0.4 ? 1 : 0, g: R(0.8, 1) });
      }
    }
  }
  return S;
}
// reshape a phrase for the non-human voices
function reshape(S, T) {
  if (T.bird) {      // くるっ くるっ ぽー
    const out = [], m = Math.max(1, Math.round(S.length / 2.5));
    for (let i = 0; i < m; i++) {
      const hi = S[Math.min(S.length - 1, i * 2)].p0;
      out.push({ d: 0.15, p0: 0.95 * Math.sqrt(hi), p1: 1.1 * Math.sqrt(hi), v: 'u', gap: 0.03, am: 1 });
      if (i === m - 1 || Math.random() < 0.5) out.push({ d: 0.3, p0: 1.16 * Math.sqrt(hi), p1: 0.86 * Math.sqrt(hi), v: 'o', gap: 0.09, am: 0 });
    }
    return out;
  }
  if (T.kero) {      // ケロケロ
    const out = [];
    for (const s of S) { const d = Math.min(0.12, Math.max(0.06, s.d * 0.6)); out.push({ d, p0: s.p0, p1: s.p0 * 1.05, v: 'e', gap: 0.012, g: s.g }, { d, p0: s.p0 * 0.84, p1: s.p0 * 0.8, v: 'o', gap: (s.gap || 0.03) + 0.03, g: s.g }); if (out.length > 26) break; }
    return out;
  }
  if (T.step) { const sc = [0, 2, 4, 7, 9, 12, 14]; for (const s of S) { const st = Math.round(12 * Math.log2(Math.max(0.3, s.p0))); let best = 0; for (const k of [-12, 0, 12]) for (const x of sc) if (Math.abs(x + k - st) < Math.abs(best - st)) best = x + k; s.p0 = s.p1 = semi(best); s.leg = 0; if (!s.gap) s.gap = 0.02; } }
  if (T.legato) for (const s of S) { if (s.gap && s.gap < 0.06) { s.gap = 0; s.leg = 1; } }
  return S;
}
// render syllables. returns total duration (s)
function speak(b, profile, S, t0, K) {
  const T = TIMBRE[profile.timbre] || TIMBRE.soft, sp = clamp(profile.speed || 1, 0.4, 2.2) * (T.tempo || 1);
  const f0 = clamp(profile.pitch || 220, 60, 900) * b.pitch, fs = T.fs * lerp(0.92, 1.42, clamp01((f0 - 90) / 430));
  const lvl = 0.3 * (T.lvl || 1);
  let t = b.t + (t0 || 0); const tStart = t;
  let total = 0; for (const s of S) total += (s.d + (s.gap || 0)) / sp;
  const tEnd = t + total + 0.06;
  // source
  const oscs = [], src = gn(1);
  const add = (type, mult, g) => { const o = ctx.createOscillator(); o.type = type; const gg = gn(g); o.connect(gg); gg.connect(src); oscs.push([o, mult]); };
  add(T.w, 1, 1); if (T.w2) add(T.w2, 1.006, T.mix2 || 0.3); if (T.sub) add('sine', 0.5, T.sub);
  let node = src;
  // tremolo / croak gate
  let amDepth = null;
  if (T.am) {
    const ag = gn(1 - T.am[1] * 0.5), l = ctx.createOscillator(); l.type = T.am[2] || 'sine'; l.frequency.value = T.am[0] * jit(0.08);
    amDepth = gn(T.am[1] * 0.5); l.connect(amDepth); amDepth.connect(ag.gain); l.start(tStart); l.stop(tEnd); node.connect(ag); node = ag;
  }
  if (T.ring) {
    const dry = gn(0.45), rg = gn(0), l = ctx.createOscillator(); l.type = 'sine'; l.frequency.value = T.ring * jit(0.1); l.connect(rg.gain); l.start(tStart); l.stop(tEnd);
    const sum = gn(1); node.connect(dry); node.connect(rg); dry.connect(sum); rg.connect(sum); node = sum;
  }
  const env = gn(0.0001); node.connect(env);
  // formants
  const F1 = flt('bandpass', 600, T.q), F2 = flt('bandpass', 1500, T.q * 1.2), F3 = flt('bandpass', Math.min(9000, 2900 * fs), 6);
  const g1 = gn(1.0), g2 = gn(0.7), g3 = gn(0.16), outg = gn(lvl * 2.2);
  env.connect(F1); F1.connect(g1); g1.connect(outg); env.connect(F2); F2.connect(g2); g2.connect(outg); env.connect(F3); F3.connect(g3); g3.connect(outg);
  if (T.nasal) { const N = flt('bandpass', 1050, 14); env.connect(N); chain(N, gn(0.9), outg); }
  chain(env, flt('lowpass', Math.max(500, f0 * 2.2), 0.7), gn(0.22), outg);
  outg.connect(b.out);
  // vibrato
  let vibG = null;
  if (T.vib) { const l = ctx.createOscillator(); l.frequency.value = T.vib[0] * jit(0.1); vibG = gn(f0 * T.vib[1]); l.connect(vibG); for (const x of oscs) vibG.connect(x[0].frequency); l.start(tStart); l.stop(tEnd); }
  // breath / consonant noise
  const ns = ctx.createBufferSource(); ns.buffer = nbuf('w'); ns.loop = true;
  const nf = flt('bandpass', Math.min(9000, 2600 * fs), 1.2), ng = gn(0.0001); chain(ns, nf, ng, b.out); ns.start(tStart, Math.random()); ns.stop(tEnd);
  const breath = T.breath || 0.03;
  let prevLeg = false;
  for (let i = 0; i < S.length; i++) {
    const s = S[i], d = s.d / sp, gap = (s.gap || 0) / sp, g = (s.g == null ? 1 : s.g);
    const va = VOW[s.v] || VOW.a, vb = VOW[s.v2 || s.v] || va;
    const att = Math.min(d * 0.3, T.legato ? 0.06 : 0.018), rel = Math.min(d * 0.4, T.legato ? 0.12 : 0.03);
    for (const x of oscs) {
      const p = x[0].frequency; p.setValueAtTime(Math.max(20, f0 * s.p0 * x[1]), t);
      if (!T.step) p.exponentialRampToValueAtTime(Math.max(20, f0 * s.p1 * x[1]), t + d);
    }
    if (!prevLeg) { env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(Math.max(0.0002, g), t + att); }
    else env.gain.linearRampToValueAtTime(Math.max(0.0002, g), t + att);
    if (s.fade) env.gain.linearRampToValueAtTime(0.0001, t + d);
    else if (s.leg) env.gain.setValueAtTime(Math.max(0.0002, g), t + d);
    else { env.gain.setValueAtTime(Math.max(0.0002, g), t + d - rel); env.gain.linearRampToValueAtTime(0.0001, t + d); }
    F1.frequency.setValueAtTime(va[0] * fs, t); F1.frequency.linearRampToValueAtTime(vb[0] * fs, t + d);
    F2.frequency.setValueAtTime(Math.min(9000, va[1] * fs), t); F2.frequency.linearRampToValueAtTime(Math.min(9000, vb[1] * fs), t + d);
    if (amDepth && T.bird) amDepth.gain.setValueAtTime(s.am === 0 ? 0 : T.am[1] * 0.5, t);
    if (vibG && s.vibX) { vibG.gain.setValueAtTime(f0 * T.vib[1], t); vibG.gain.linearRampToValueAtTime(f0 * T.vib[1] * s.vibX * s.p1, t + d); }
    // noise: breathiness, consonant ticks, screams, inhales
    const nb = breath * g + (s.noise || 0) * 0.25 + (s.rough ? 0.06 : 0);
    if (s.inhale) { ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(0.32, t + d * 0.85); ng.gain.linearRampToValueAtTime(0.0001, t + d); nf.frequency.setValueAtTime(1200 * fs, t); nf.frequency.exponentialRampToValueAtTime(Math.min(9000, 4200 * fs), t + d); }
    else {
      nf.frequency.setValueAtTime(Math.min(9000, (s.con ? R(2200, 4200) : 2600) * fs), t);
      ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(Math.max(0.0002, s.con ? 0.14 * g : nb), t + 0.006);
      ng.gain.linearRampToValueAtTime(Math.max(0.0002, nb), t + Math.min(d, 0.03)); ng.gain.setValueAtTime(Math.max(0.0002, nb), t + d * 0.8); ng.gain.linearRampToValueAtTime(0.0001, t + d);
    }
    prevLeg = !!s.leg && gap === 0;
    t += d + gap;
  }
  for (const x of oscs) { x[0].start(tStart); x[0].stop(tEnd); }
  if (K && K.rev != null) rev(b, K.rev); else if (!K || !K.keepRev) rev(b, T.rev);
  b.end = Math.max(b.end, (t0 || 0) + total + 0.08);
  return total;
}

// ---- iOS helpers -----------------------------------------------------------------
function iosSession() {
  try { if (navigator.audioSession) { navigator.audioSession.type = 'playback'; return; } } catch (e) {}
  try {
    // older iOS: a looping silent <audio> (built in memory) keeps Web Audio audible with the ringer switch off
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios) return;
    if (!iosTag) {
      const n = 2000, buf = new ArrayBuffer(44 + n), dv = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
      w(0, 'RIFF'); dv.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, 'data'); dv.setUint32(40, n, true);
      for (let i = 0; i < n; i++) dv.setUint8(44 + i, 128);
      iosTag = document.createElement('audio'); iosTag.setAttribute('playsinline', ''); iosTag.loop = true; iosTag.preload = 'auto';
      iosTag.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    }
    const p = iosTag.play(); if (p && p.catch) p.catch(() => {});
  } catch (e) {}
}

// ---- "reasons to play" sounds: ★5 combo, regulars, daily goals, the day's receipt, rare events -----------------
// (register and coin of a combo are the ordinary ones, played with a rising `pitch`)
Object.assign(SOUNDS, {
  // sparkle layer of a combo from x3 on; o.i = combo count
  comboUp(b, o) { const f = 1568 * semi(Math.min((o.i || 3) - 3, 7) * 2); sparkle(b, 0, 5, f, f * 2, 0.06, 0.04); bell(b, { t: 0.2, f: f * 2, d: 0.5, g: 0.12, parts: CHIME }); nz(b, { f: 7500, ftype: 'highpass', a: 0.02, d: 0.3, g: 0.05 }); },
  // a running combo ends: the air goes out
  comboBreak(b) { tone(b, { w: 'triangle', f: 700, f2: 150, d: 0.55, g: 0.2, vib: [11, 0.04] }); nz(b, { type: 'p', f: 3000, f2: 400, q: 1.2, a: 0.02, d: 0.5, g: 0.16 }); tone(b, { t: 0.5, f: 110, f2: 70, d: 0.08, g: 0.3 }); },
  // a regular says 「いつもの」: two cosy notes, like a favourite door chime
  usual(b) { [659.3, 523.3].forEach((f, i) => { bell(b, { t: i * 0.19, f, d: 0.6, g: 0.2, parts: CHIME }); tone(b, { t: i * 0.19, w: 'triangle', f: f / 2, d: 0.25, g: 0.1 }); }); },
  // おもいだす: a notebook is flipped open
  peek(b) { nz(b, { type: 'b', f: 700, f2: 1900, q: 1.5, a: 0.02, d: 0.1, g: 1 }); nz(b, { f: 3600, ftype: 'highpass', t: 0.09, d: 0.03, g: 0.14 }); tone(b, { t: 0.1, f: 520, f2: 780, d: 0.07, g: 0.12 }); },
  // きおくボーナス: "that's it!"
  memory(b) { [784, 1046.5, 1568].forEach((f, i) => bell(b, { t: i * 0.07, f, d: 0.35, g: 0.18, parts: CHIME })); sparkle(b, 0.22, 6, 2400, 5000, 0.045, 0.035); tone(b, { t: 0.2, w: 'triangle', f: 392, d: 0.3, g: 0.1 }); },
  // a daily goal is reached: rubber stamp + a bright fifth
  goal(b) { tone(b, { f: 170, f2: 70, d: 0.09, g: 0.7 }); nz(b, { type: 'p', f: 900, ftype: 'lowpass', d: 0.05, g: 0.7 }); bell(b, { t: 0.1, f: 1174.7, d: 0.5, g: 0.2, parts: CHIME }); bell(b, { t: 0.19, f: 1760, d: 0.7, g: 0.2, parts: CHIME }); sparkle(b, 0.3, 4, 3000, 4800, 0.035, 0.04); },
  // its reward is taken: coins poured into a tin
  claim(b) { for (let i = 0; i < 4; i++) SOUNDS.coin(b, { t: i * 0.07 * jit(0.2), s: 0.7 }); tone(b, { t: 0.05, f: 230, f2: 160, d: 0.05, g: 0.3 }); bell(b, { t: 0.3, f: 2093, d: 0.5, g: 0.14, parts: CHIME }); },
  // receipt printer: dot-matrix lines, paper feed, tear
  printer(b) {
    for (let i = 0; i < 12; i++) { const t = i * 0.1; nz(b, { t, f: i % 2 ? 2500 : 2000, q: 7, a: 0.004, d: 0.06, g: 0.5 }); tone(b, { t, w: 'square', f: i % 2 ? 196 : 174, d: 0.05, g: 0.05, cut: 900 }); nz(b, { type: 'b', t: t + 0.065, f: 500, q: 1, d: 0.03, g: 0.5 }); }
    nz(b, { type: 'p', t: 1.24, f: 1500, f2: 5600, q: 1.5, a: 0.01, d: 0.13, g: 0.4 }); tone(b, { t: 1.36, f: 240, f2: 150, d: 0.04, g: 0.2 });
  },
  // rush order: seconds running out (o.last: time is up)
  tick(b, o) { if (o.last) { tone(b, { w: 'square', f: 233, f2: 185, d: 0.3, g: 0.14, cut: 1000 }); tone(b, { w: 'square', f: 247, f2: 196, d: 0.3, g: 0.1, cut: 1000 }); } else { tone(b, { f: 1250, f2: 900, d: 0.03, g: 0.3 }); nz(b, { f: 2800, q: 4, d: 0.012, g: 0.3 }); } },
  // the walk-in's coin: dropped on the counter, spins down
  coinDrop(b) { let t = 0, g = 1; for (let i = 0; i < 7; i++) { bell(b, { t, f: 3900 * jit(0.03), d: 0.16, g: 0.14 * g, parts: [[1, 1, 1], [1.47, 0.7, 0.8]] }); nz(b, { t, f: 6500, ftype: 'highpass', d: 0.004, g: 0.1 * g }); t += 0.16 * Math.pow(0.66, i); g *= 0.8; } tone(b, { f: 300, f2: 200, d: 0.03, g: 0.2 }); },
  // ---- entrances of the rare events ----
  // critic: a throat is cleared, a pencil taps the notebook
  ev_critic(b) { for (let i = 0; i < 2; i++) { tone(b, { t: i * 0.2, w: 'sawtooth', f: i ? 139 : 165, f2: i ? 123 : 150, d: 0.13, g: 0.22, cut: 700, vib: [28, 0.05] }); nz(b, { type: 'p', t: i * 0.2, f: 600, q: 1, d: 0.1, g: 0.2 }); } for (let i = 0; i < 3; i++) { tone(b, { t: 0.5 + i * 0.09, f: 1900, f2: 1300, d: 0.02, g: 0.2 }); nz(b, { t: 0.5 + i * 0.09, f: 3200, q: 3, d: 0.01, g: 0.25 }); } },
  // rush: a wind-up alarm clock
  ev_rush(b) { for (let i = 0; i < 14; i++) bell(b, { t: i * 0.045, f: i % 2 ? 2793 : 2637, d: 0.07, g: 0.11 }); nz(b, { f: 5000, ftype: 'highpass', a: 0.01, d: 0.6, g: 0.04 }); },
  // power cut: everything winds down (o.up: and comes back)
  ev_dark(b, o) {
    if (o.up) { tone(b, { w: 'sawtooth', f: 45, f2: 120, d: 0.5, a: 0.3, g: 0.14, cut: 500 }); for (let i = 0; i < 3; i++) nz(b, { t: 0.2 + i * 0.11, f: 4200, q: 5, d: 0.02, g: 0.3 }); bell(b, { t: 0.55, f: 1568, d: 0.5, g: 0.12, parts: CHIME }); return; }
    nz(b, { f: 2600, q: 3, d: 0.015, g: 0.6 }); tone(b, { w: 'sawtooth', f: 330, f2: 32, d: 0.9, h: 0.05, g: 0.2, cut: 1400, cut2: 180 }); tone(b, { f: 120, f2: 30, d: 1, g: 0.3 }); tone(b, { t: 0.95, f: 70, f2: 40, d: 0.12, g: 0.5 });
  },
  // rich customer: a glissando of small gold bells, coins on top
  ev_rich(b) { for (let i = 0; i < 9; i++) bell(b, { t: i * 0.05, f: 3136 * semi(-i * 2), d: 0.4, g: 0.09, parts: CHIME }); SOUNDS.coin(b, { t: 0.42 }); SOUNDS.coin(b, { t: 0.52, s: 0.6 }); },
  // passer-by: a puff of outside air and one puzzled wood block
  ev_pass(b) { nz(b, { type: 'p', f: 500, f2: 1400, q: 0.8, a: 0.15, d: 0.3, g: 0.22 }); tone(b, { t: 0.42, f: 880, f2: 820, d: 0.06, g: 0.3 }); tone(b, { t: 0.42, w: 'triangle', f: 1790, d: 0.03, g: 0.1 }); tone(b, { t: 0.6, f: 660, f2: 700, d: 0.09, g: 0.22 }); },
});
Object.assign(REV, { comboUp: 0.3, usual: 0.3, memory: 0.3, goal: 0.25, ev_rich: 0.35, ev_dark: 0.3, coinDrop: 0.2 });
Object.assign(NOJIT, { comboUp: 1, usual: 1, memory: 1, goal: 1 });

// ---- public API ----------------------------------------------------------------------
export const sfx = {
  unlock() {
    try {
      if (!ctx) { const c = makeContext(); if (!c) return false; initGraph(c); }
      if (!realtime) return true;
      if (ctx.state !== 'running' && ctx.resume) { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
      if (!primed || ctx.state !== 'running') {
        const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0);
        iosSession(); primed = true;
      }
      return ctx.state === 'running';
    } catch (e) { return false; }
  },
  setVolume(v) { volume = clamp01(+v || 0); try { if (ok()) outGain.gain.setTargetAtTime(muted ? 0 : volume * MASTER, ctx.currentTime, 0.02); } catch (e) {} },
  setMute(m) { muted = !!m; try { if (ok()) outGain.gain.setTargetAtTime(muted ? 0 : volume * MASTER, ctx.currentTime, 0.02); } catch (e) {} },
  isMuted() { return muted; },
  suspend() { try { if (ok() && realtime && ctx.suspend) { const p = ctx.suspend(); if (p && p.catch) p.catch(() => {}); } if (iosTag) iosTag.pause(); } catch (e) {} },
  resume() { try { if (ok() && realtime && ctx.resume) { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } if (iosTag && primed) { const q = iosTag.play(); if (q && q.catch) q.catch(() => {}); } } catch (e) {} },
  play(name, opts) {
    try {
      const fn = SOUNDS[name]; if (!fn || !ok()) return;
      const now = ctx.currentTime, gap = RATE[name];
      if (gap) { if (lastPlay[name] != null && now - lastPlay[name] < gap && now >= lastPlay[name]) return; lastPlay[name] = now; }
      if (name === 'sprinkleHit' && voices.length > MAX_VOICES - 8) return;
      const b = bus(opts, REV[name], !!NOJIT[name]);
      const tr = TRIM[name + '/' + (opts ? opts.mat : undefined)] || TRIM[name]; if (tr) b.out.gain.value *= tr;
      fn(b, opts || {});
      finish(b);
      if (hear) hear(name);
      return b; // (only for sfx.stop)
    } catch (e) { E(e); }
  },
  // cut a one-shot short (b: what play() returned)
  stop(b, fade) { try { if (b && ok()) { const i = voices.indexOf(b); if (i >= 0) { voices.splice(i, 1); killBus(b, fade || 0.06); } } } catch (e) { E(e); } },
  loop(name, opts) {
    try { if (!ok()) return NOOP; const h = startLoop(name, opts); if (hear && h !== NOOP) hear(name); return h; } catch (e) { E(e); return NOOP; }
  },
  // sound book: fn(name | voice profile) is called for every sound that was really started; all names of the tables
  onHear(fn) { hear = fn; },
  names: () => ({ play: Object.keys(SOUNDS), loop: Object.keys(LOOPS) }),
  // shop decoration: which bell hangs at the door and stands on the counter (0 = the original)
  setBell(i) { BT = BELLS[i] || BELLS[0]; },
  voice(profile, kind, opts) {
    try {
      profile = profile || {}; opts = opts || {};
      const T = TIMBRE[profile.timbre] || TIMBRE.soft;
      const S = reshape(phrase(kind || 'talk', opts.n), T);
      const sp = clamp(profile.speed || 1, 0.4, 2.2) * (T.tempo || 1);
      let total = 0; for (const s of S) total += (s.d + (s.gap || 0)) / sp;
      if (!ok()) return { duration: total };
      const b = bus(opts, T.rev, true);
      b.pitch = clamp(opts.pitch || 1, 0.25, 4) * jit(0.025);
      const dur = speak(b, profile, S, 0, {});
      if (kind === 'scream') rev(b, Math.max(T.rev, 0.35));
      finish(b);
      if (hear) hear(profile);
      return { duration: dur + Math.max(0, opts.delay || 0) };
    } catch (e) { E(e); return { duration: 0.4 }; }
  },
  // test hooks (render with an OfflineAudioContext, list names): debug build only
  _debug: !__ICE_DEBUG__ ? null : {
    useContext(c) { initGraph(c); primed = true; },
    onError(fn) { onErr = fn; },
    names: () => ({ play: Object.keys(SOUNDS), loop: Object.keys(LOOPS), voice: ['talk', 'hello', 'happy', 'wow', 'yum', 'hmm', 'eh', 'sad', 'angry', 'scream', 'gasp', 'laugh', 'faint', 'rave'], timbre: Object.keys(TIMBRE) }),
    state: () => ({ ctx: !!ctx, state: ctx && ctx.state, voices: voices.length, loops: loops.size }),
  },
};
