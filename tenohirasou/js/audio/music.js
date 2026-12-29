// Background music and ambience, all synthesised. A tiny step sequencer plays hand-written tunes:
// every track is a chord line, a melody written in scale degrees, and a few accompaniment patterns.
import { Audio } from './engine.js';
import { TRACKS } from './tracks.js';

const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], mixo: [0, 2, 4, 5, 7, 9, 10], dorian: [0, 2, 3, 5, 7, 9, 10], yo: [0, 2, 5, 7, 9] };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const degree = (scale, key, d) => { const n = scale.length, i = d - 1; return key + scale[((i % n) + n) % n] + 12 * Math.floor(i / n); };

// ---- parsing: text -> events, once per track
function parse(tr) {
  if (tr._p) return tr._p;
  const scale = SCALES[tr.scale || 'major'], harm = SCALES[tr.harm || (scale.length === 7 ? tr.scale || 'major' : 'major')];
  const steps = tr.steps || 8, bars = tr.lead.length, chords = tr.chords.split(/\s+/);
  const P = { steps, bars, stepDur: 60 / tr.bpm / (tr.div || 2), lead: [], chord: [], onsets: [] };
  for (let b = 0; b < bars; b++) {
    // chord tones for each half of the bar
    const cs = chords[b % chords.length].split('/').map((c) => {
      const r = parseInt(c, 10), t = [degree(harm, tr.key, r), degree(harm, tr.key, r + 2), degree(harm, tr.key, r + 4)];
      if (tr.power) { t[1] = t[0] + 7; t[2] = t[0] + 12; }
      if (tr.sevenths) t.push(degree(harm, tr.key, r + 6));
      return t;
    });
    P.chord.push(cs);
    const tk = tr.lead[b].trim().split(/\s+/), ev = [];
    for (let s = 0; s < steps; s++) {
      const m = /^(\d)('*)(,*)$/.exec(tk[s] || '.');
      if (!m) continue;
      let len = 1; while (s + len < steps && tk[s + len] === '-') len++;
      const midi = degree(scale, tr.key, +m[1]) + 12 * (m[2].length - m[3].length + (tr.leadOct || 0));
      ev.push({ s, midi, len }); P.onsets.push({ t: b * steps + s, midi, len });
    }
    P.lead.push(ev);
  }
  const pat = (str) => (str ? str.trim().split(/\s+/) : null);
  P.comp = pat(tr.comp); P.bass = pat(tr.bass); P.drums = (tr.drums || []).map(pat);
  let br = tr.key; while (br > 50) br -= 12; while (br < 38) br += 12;
  P.bassShift = br - tr.key;
  return (tr._p = P);
}

// ---- instruments (work on any BaseAudioContext, so tracks can also be rendered offline)
const noiseOf = new WeakMap();
function noiseBuf(c) {
  let b = noiseOf.get(c); if (b) return b;
  b = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = b.getChannelData(0); let s = 987654321;
  for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = s / 0x3fffffff - 1; }
  noiseOf.set(c, b); return b;
}
function osc(c, type, f, t, stop) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(stop); return o; }
function ping(c, out, type, f, t, vol, decay, attack = 0.004) {         // a struck sound: fast in, long tail
  const g = c.createGain(), o = osc(c, type, f, t, t + decay + 0.05);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  o.connect(g); g.connect(out);
}
function held(c, out, type, f, t, dur, vol, { attack = 0.03, release = 0.09, lp = 0, vib = 0, scoop = 0, detune = 0 } = {}) {
  const g = c.createGain(), end = t + dur + release, o = osc(c, type, f, t, end + 0.05);
  if (detune) o.detune.setValueAtTime(detune, t);
  if (scoop) { o.frequency.setValueAtTime(f * scoop, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); }
  if (vib) { const l = osc(c, 'sine', 5.6, t, end + 0.05), lg = c.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * vib, t + Math.min(0.3, dur)); l.connect(lg); lg.connect(o.frequency); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setValueAtTime(vol, t + Math.max(attack, dur)); g.gain.linearRampToValueAtTime(0.0001, end);
  if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); fl.connect(g); } else o.connect(g);
  g.connect(out);
}
function hit(c, out, t, dur, vol, freq, type = 'bandpass', q = 1) {
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noiseBuf(c); f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, (t * 7.13) % 0.8); s.stop(t + dur + 0.02);
}
const INST = {
  mallet(c, o, f, t, d, v) { ping(c, o, 'sine', f, t, v, Math.max(0.32, d * 1.1)); ping(c, o, 'sine', f * 4, t, v * 0.22, 0.07, 0.002); },
  kalimba(c, o, f, t, d, v) { ping(c, o, 'sine', f, t, v, Math.max(0.6, d * 1.4)); ping(c, o, 'sine', f * 2, t, v * 0.26, 0.16, 0.002); ping(c, o, 'sine', f * 5.4, t, v * 0.05, 0.05, 0.002); },
  musicbox(c, o, f, t, d, v) { ping(c, o, 'sine', f, t, v, Math.max(1.0, d * 1.5)); ping(c, o, 'sine', f * 3, t, v * 0.16, 0.5, 0.002); ping(c, o, 'sine', f * 5.6, t, v * 0.05, 0.12, 0.002); },
  whistle(c, o, f, t, d, v) { held(c, o, 'triangle', f, t, d * 0.9, v, { attack: 0.04, lp: 2400, vib: 0.006 }); },
  fue(c, o, f, t, d, v) { held(c, o, 'sine', f, t, d * 0.86, v, { attack: 0.025, vib: 0.008, scoop: 0.94 }); hit(c, o, t, 0.06, v * 0.25, f * 2, 'bandpass', 3); },
  soft(c, o, f, t, d, v) { held(c, o, 'square', f, t, Math.min(d * 0.7, 0.3), v * 0.55, { attack: 0.006, release: 0.07, lp: 1700 }); },
  pluck(c, o, f, t, d, v) {
    const g = c.createGain(), fl = c.createBiquadFilter(), s = osc(c, 'sawtooth', f, t, t + 0.5);
    fl.type = 'lowpass'; fl.Q.value = 1; fl.frequency.setValueAtTime(2600, t); fl.frequency.exponentialRampToValueAtTime(600, t + 0.14);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    s.connect(fl); fl.connect(g); g.connect(o);
  },
  bass(c, o, f, t, d, v) { held(c, o, 'triangle', f, t, Math.max(0.08, d * 0.8), v, { attack: 0.008, release: 0.08, lp: 520 }); },
  pad(c, o, f, t, d, v) { held(c, o, 'triangle', f, t, d, v * 0.5, { attack: 0.28, release: 0.5, lp: 1300, detune: 6 }); held(c, o, 'triangle', f, t, d, v * 0.5, { attack: 0.28, release: 0.5, lp: 1300, detune: -6 }); },
};
const DRUM = {
  k(c, o, t, v) { const g = c.createGain(), s = osc(c, 'sine', 130, t, t + 0.2); s.frequency.exponentialRampToValueAtTime(44, t + 0.12); g.gain.setValueAtTime(v * 1.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); s.connect(g); g.connect(o); },
  h(c, o, t, v) { hit(c, o, t, 0.03, v * 0.5, 7000, 'highpass'); },
  s(c, o, t, v) { hit(c, o, t, 0.07, v * 0.6, 4200, 'bandpass', 0.8); },
  n(c, o, t, v) { hit(c, o, t, 0.11, v * 0.9, 1900, 'bandpass', 0.7); ping(c, o, 'triangle', 190, t, v * 0.5, 0.07, 0.002); },
  w(c, o, t, v) { ping(c, o, 'triangle', 880, t, v * 0.9, 0.05, 0.002); },
  r(c, o, t, v) { ping(c, o, 'triangle', 1320, t, v * 0.6, 0.035, 0.002); },
  t(c, o, t, v) { const g = c.createGain(), s = osc(c, 'sine', 105, t, t + 0.4); s.frequency.exponentialRampToValueAtTime(58, t + 0.22); g.gain.setValueAtTime(v * 1.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34); s.connect(g); g.connect(o); hit(c, o, t, 0.04, v * 0.6, 500, 'lowpass'); },
  b(c, o, t, v) { ping(c, o, 'sine', 2093, t, v * 0.5, 0.3, 0.002); ping(c, o, 'sine', 2093 * 2.7, t, v * 0.14, 0.12, 0.002); },
  c(c, o, t, v) { for (let i = 0; i < 3; i++) hit(c, o, t + i * 0.011, 0.05, v * 0.55, 1500, 'bandpass', 1.2); },
};

// outputs of one playing track: a dry path, and a "room" path with a soft echo for the tune
function makeOut(c, dest) {
  const dry = c.createGain(), lead = c.createGain(), dl = c.createDelay(0.6), fb = c.createGain(), wet = c.createGain();
  dl.delayTime.value = 0.27; fb.gain.value = 0.26; wet.gain.value = 0.2;
  dry.connect(dest); lead.connect(dest); lead.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(dest);
  return { dry, lead, nodes: [dry, lead, dl, fb, wet] };
}

// Schedule one step (index counts from the start of the loop) at time t.
export function scheduleStep(c, out, tr, index, t) {
  const P = parse(tr), n = P.steps, step = index % n, bar = Math.floor(index / n) % P.bars, sd = P.stepDur, V = tr.vol || {};
  if (tr.swing && step % 2) t += sd * tr.swing;
  const half = P.chord[bar], ch = half[half.length > 1 && step >= n / 2 ? 1 : 0];
  for (const e of P.lead[bar]) if (e.s === step) (INST[tr.inst] || INST.mallet)(c, out.lead, hz(e.midi), t, e.len * sd, V.lead ?? 0.17);
  if (P.comp) {
    const k = P.comp[step % P.comp.length], inst = INST[tr.compInst || 'pluck'], v = V.comp ?? 0.06, len = (tr.compLen || 1) * sd;
    if (k === 'x') ch.forEach((m, i) => inst(c, out.dry, hz(m), t + i * 0.012, len, v));
    else if (k !== '.' && k !== '-') { const i = +k; inst(c, out.dry, hz(i >= ch.length ? ch[0] + 12 : ch[i]), t, len, v * 1.25); }
  }
  if (P.bass) { const k = P.bass[step % P.bass.length]; if (k !== '.' && k !== '-') { let len = 1; while (P.bass[(step + len) % P.bass.length] === '-' && len < n) len++; INST.bass(c, out.dry, hz(ch[+k % ch.length] + P.bassShift), t, len * sd, V.bass ?? 0.16); } }
  for (const lane of P.drums) { const k = lane[step % lane.length]; if (DRUM[k]) DRUM[k](c, out.dry, t, V.drums ?? 0.09); }
}
// Lay a whole loop out at once (tests, offline rendering).
export function renderLoop(c, dest, tr, t0 = 0.05, loops = 1) {
  const P = parse(tr), out = makeOut(c, dest);
  for (let i = 0; i < P.steps * P.bars * loops; i++) scheduleStep(c, out, tr, i, t0 + i * P.stepDur);
  return P.steps * P.bars * loops * P.stepDur;
}
export const trackInfo = (id) => { const tr = TRACKS[id]; if (!tr) return null; const P = parse(tr); return { bars: P.bars, steps: P.steps, stepDur: P.stepDur, loop: P.bars * P.steps * P.stepDur, onsets: P.onsets, notes: P.onsets.length }; };

// ---- the player
export const Music = {
  want: null, cur: null, timer: 0,
  // Start (or keep) a track. Returns the audio-clock time at which its first bar begins, or null while audio is still locked.
  play(id, { restart = false, delay = 0.12, once = false } = {}) {
    this.want = id ? { id, delay, once } : null;
    if (!id) { this._fade(0.5); return null; }
    if (!TRACKS[id] || !Audio.ready) return null;
    if (this.cur && this.cur.id === id && !restart) return this.cur.t0;
    this._fade(0.45);
    const c = Audio.ctx, g = c.createGain(), now = c.currentTime;
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(1, now + Math.max(0.05, Math.min(0.4, delay)));
    g.connect(Audio.bus.bgm);
    this.cur = { id, tr: TRACKS[id], g, out: makeOut(c, g), index: 0, t0: now + delay, next: now + delay, once };
    if (!this.timer) this.timer = setInterval(() => this._tick(), 40);
    this._tick();
    return this.cur.t0;
  },
  stop(fade = 0.5) { this.want = null; this._fade(fade); },
  _fade(sec) {
    const k = this.cur; if (!k) return; this.cur = null;
    const c = Audio.ctx, now = c.currentTime;
    try { k.g.gain.cancelScheduledValues(now); k.g.gain.setValueAtTime(Math.max(0.0001, k.g.gain.value), now); k.g.gain.exponentialRampToValueAtTime(0.0001, now + sec); } catch (e) { /* context gone */ }
    setTimeout(() => { try { k.g.disconnect(); for (const n of k.out.nodes) n.disconnect(); } catch (e) { /* already gone */ } }, sec * 1000 + 900);
  },
  _tick() {
    const k = this.cur; if (!k || !Audio.ready || document.hidden) return;
    const c = Audio.ctx, P = parse(k.tr), total = P.steps * P.bars;
    if (k.next < c.currentTime - 0.05) { if (k.index === 0) k.t0 = c.currentTime + 0.06; k.next = c.currentTime + 0.06; }      // fell behind (tab was asleep): pick the tune up from here
    while (k.next < c.currentTime + 0.22) {
      if (k.once && k.index >= total) { this.cur = null; this._fade(0); setTimeout(() => { try { k.g.disconnect(); } catch (e) { /* gone */ } }, 3000); return; }
      try { scheduleStep(c, k.out, k.tr, k.index, k.next); } catch (e) { /* music must never break the game */ }
      k.index++; k.next += P.stepDur;
    }
  },
  // audio became available (first tap), or the tab came back
  kick() { if (this.want && (!this.cur || this.cur.id !== this.want.id)) this.play(this.want.id, this.want); Ambience.kick(); },
  get id() { return this.cur ? this.cur.id : null; },
};

// ---- ambience: the air of a place (sea, birds, night insects, a cafe, a fountain)
const AMB = {
  sea: { bed: [420, 0.5, 0.05, 0.14, 0.11] },                              // bed: [filter Hz, Q, base gain, swell gain, swells per second]
  fountain: { bed: [2300, 0.6, 0.035, 0.008, 0.7] },
  cafe: { bed: [330, 0.4, 0.022, 0.006, 0.23], events: 'clink', every: [2.5, 6] },
  birds: { events: 'chirp', every: [1.6, 5] },
  night: { events: 'cricket', every: [0.9, 2.6] },
};
const EVENT = {
  chirp(c, o) { const t = c.currentTime + 0.02, f = 2300 + Math.random() * 1700, n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const g = c.createGain(), s = osc(c, 'sine', f, t + i * 0.11, t + i * 0.11 + 0.1); s.frequency.exponentialRampToValueAtTime(f * (Math.random() < 0.5 ? 1.35 : 0.78), t + i * 0.11 + 0.07); g.gain.setValueAtTime(0.0001, t + i * 0.11); g.gain.exponentialRampToValueAtTime(0.05, t + i * 0.11 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.11 + 0.09); s.connect(g); g.connect(o); } },
  cricket(c, o) { const t = c.currentTime + 0.02, f = 4100 + Math.random() * 500; for (let i = 0; i < 4; i++) ping(c, o, 'sine', f, t + i * 0.055, 0.022, 0.035, 0.004); },
  clink(c, o) { const t = c.currentTime + 0.02, f = 1900 + Math.random() * 900; ping(c, o, 'sine', f, t, 0.02, 0.25, 0.002); ping(c, o, 'sine', f * 2.4, t, 0.008, 0.09, 0.002); },
};
export const Ambience = {
  want: [], live: [], timers: [],
  set(kinds = []) {
    kinds = kinds.filter((k) => AMB[k]);
    if (kinds.join() === this.want.join() && (this.live.length || !Audio.ready)) return;
    this.want = kinds; this._clear();
    if (!Audio.ready) return;
    const c = Audio.ctx, now = c.currentTime;
    for (const id of kinds) {
      const A = AMB[id], g = c.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(1, now + 1.2); g.connect(Audio.bus.amb);
      const L = { g, nodes: [] };
      if (A.bed) {
        const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        s.buffer = noiseBuf(c); s.loop = true; f.type = 'bandpass'; f.frequency.value = A.bed[0]; f.Q.value = A.bed[1];
        v.gain.value = A.bed[2] + A.bed[3]; l.frequency.value = A.bed[4]; lg.gain.value = A.bed[3];
        l.connect(lg); lg.connect(v.gain); s.connect(f); f.connect(v); v.connect(g); s.start(); l.start();
        L.nodes.push(s, l);
      }
      if (A.events) {
        const again = () => { L.timer = setTimeout(() => { if (L.dead) return; if (Audio.ready && !document.hidden) { try { EVENT[A.events](Audio.ctx, g); } catch (e) { /* quiet */ } } again(); }, (A.every[0] + Math.random() * (A.every[1] - A.every[0])) * 1000); };
        again();
      }
      this.live.push(L);
    }
  },
  _clear() {
    for (const L of this.live) {
      L.dead = true; clearTimeout(L.timer);
      try { const now = Audio.ctx.currentTime; L.g.gain.cancelScheduledValues(now); L.g.gain.setValueAtTime(Math.max(0.0001, L.g.gain.value), now); L.g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6); } catch (e) { /* gone */ }
      setTimeout(() => { for (const n of L.nodes) { try { n.stop(); } catch (e) { /* stopped */ } } try { L.g.disconnect(); } catch (e) { /* gone */ } }, 800);
    }
    this.live = [];
  },
  kick() { if (this.want.length && !this.live.length) { const w = this.want; this.want = []; this.set(w); } },
};
export const AMBIENCE_KINDS = Object.keys(AMB);
export const INSTRUMENTS = Object.keys(INST), DRUMS = Object.keys(DRUM);
export { TRACKS };

Audio.onRunning(() => Music.kick());
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) Music.kick(); });
