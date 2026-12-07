// =============================================================================
// Audio engine: master chain (compressor + limiter), buses, procedural reverb,
// ducking, SFX synthesis cached through OfflineAudioContext, loops, 3D panning
// =============================================================================
var AUD = { ctx: null, ready: false, buf: {}, loops: {}, duckN: 0 };
function audioUnlock() {
  if (AUD.ctx) { if (AUD.ctx.state === 'suspended') AUD.ctx.resume(); return; }
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  var ctx;
  try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AC(); } catch (e2) { return; } }
  AUD.ctx = ctx;
  // silent buffer kick (iOS)
  try { var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch (e) { }
  var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 3.5; comp.attack.value = 0.006; comp.release.value = 0.22;
  var lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
  var master = ctx.createGain(); master.gain.value = 0.9;
  master.connect(comp); comp.connect(lim); lim.connect(ctx.destination);
  AUD.master = master;
  AUD.bgm = ctx.createGain(); AUD.bgmDuck = ctx.createGain(); AUD.bgm.connect(AUD.bgmDuck); AUD.bgmDuck.connect(master);
  AUD.sfx = ctx.createGain(); AUD.sfx.connect(master);
  AUD.amb = ctx.createGain(); AUD.amb.connect(master);
  // reverbs: salon room & big dark space
  AUD.rvRoom = ctx.createConvolver(); AUD.rvRoom.buffer = makeIR(ctx, 1.4, 2.6, 0.012); var rg = ctx.createGain(); rg.gain.value = 0.55; AUD.rvRoom.connect(rg); rg.connect(master);
  AUD.rvDark = ctx.createConvolver(); AUD.rvDark.buffer = makeIR(ctx, 3.8, 1.6, 0.03); var dg = ctx.createGain(); dg.gain.value = 0.6; AUD.rvDark.connect(dg); dg.connect(master);
  AUD.sendRoom = ctx.createGain(); AUD.sendRoom.gain.value = 1; AUD.sendRoom.connect(AUD.rvRoom);
  AUD.sendDark = ctx.createGain(); AUD.sendDark.gain.value = 1; AUD.sendDark.connect(AUD.rvDark);
  applyVolumes();
  AUD.ready = true;
  buildSfxCache();
  if (typeof MUSIC !== 'undefined') MUSIC.init();
}
function applyVolumes() {
  if (!AUD.ctx) return; var s = SAVE.settings, t = AUD.ctx.currentTime;
  AUD.bgm.gain.setTargetAtTime(Math.pow(s.bgm, 1.6) * 0.8, t, 0.05);
  AUD.sfx.gain.setTargetAtTime(Math.pow(s.sfx, 1.4), t, 0.05);
  AUD.amb.gain.setTargetAtTime(Math.pow(s.sfx, 1.4) * 0.7, t, 0.05);
}
function makeIR(ctx, dur, decay, pre) {
  var sr = ctx.sampleRate, n = Math.floor(sr * dur), b = ctx.createBuffer(2, n, sr);
  for (var c = 0; c < 2; c++) {
    var d = b.getChannelData(c), lp = 0;
    for (var i = 0; i < n; i++) {
      var t = i / sr; if (t < pre) { d[i] = 0; continue; }
      var env = Math.pow(1 - (t - pre) / (dur - pre), decay);
      var w = Math.random() * 2 - 1; lp = lp + (w - lp) * (0.25 + 0.6 * (1 - t / dur)); // darker tail
      d[i] = lp * env * (t < pre + 0.03 ? 1.6 : 1) * 0.6;
    }
  }
  return b;
}
function duck(on) {
  if (!AUD.ctx) return; AUD.duckN = Math.max(0, AUD.duckN + (on ? 1 : -1));
  AUD.bgmDuck.gain.setTargetAtTime(AUD.duckN > 0 ? 0.45 : 1, AUD.ctx.currentTime, on ? 0.08 : 0.4);
}

// ---- synthesis helpers (work on any BaseAudioContext) ------------------------------------
function noiseBuf(ctx, dur, type) {
  var n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), b0 = 0, b1 = 0, b2 = 0, br = 0;
  for (var i = 0; i < n; i++) {
    var w = Math.random() * 2 - 1;
    if (type === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18; }
    else if (type === 'brown') { br = (br + 0.02 * w) / 1.02; d[i] = br * 3.5; }
    else d[i] = w;
  }
  return b;
}
var NOISE_CACHE = {};
function noiseSrc(ctx, type, dur) { var k = (type || 'white') + (dur || 2); var key = ctx === AUD.ctx ? k : null; var b = key && NOISE_CACHE[key] ? NOISE_CACHE[key] : noiseBuf(ctx, dur || 2, type); if (key) NOISE_CACHE[key] = b; var s = ctx.createBufferSource(); s.buffer = b; return s; }
function env(g, t, a, peak, d, sus, r, end) {
  // ADSR-ish on a gain param
  g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(peak, t + a);
  if (d) g.setTargetAtTime(sus * peak, t + a, d / 3);
  if (end != null) { g.setValueAtTime(g.value || sus * peak, end); g.setTargetAtTime(0.0001, end, r / 3); }
}
function osc(ctx, type, f, t0, t1, dest, gainV) {
  var o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0);
  var g = ctx.createGain(); g.gain.value = gainV == null ? 1 : gainV; o.connect(g); g.connect(dest); o.start(t0); o.stop(t1); return { o: o, g: g };
}
function bp(ctx, f, q, dest) { var b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; if (dest) b.connect(dest); return b; }
function flt(ctx, type, f, q, dest) { var b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; if (dest) b.connect(dest); return b; }
function shaper(ctx, amt) { var w = ctx.createWaveShaper(), n = 1024, c = new Float32Array(n); for (var i = 0; i < n; i++) { var x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(x * amt) / Math.tanh(amt); } w.curve = c; w.oversample = '2x'; return w; }

// ---- offline-rendered SFX recipes ------------------------------------------------------------
// each recipe: function(ctx, out, v) with v = variant seed; rendered into buffers (N variants)
var SFX_RECIPES = {
  uiTap: [0.12, 3, function (c, o, v) { var t = 0.005; var a = osc(c, 'sine', 880 + v * 60, t, t + 0.1, o, 0); a.o.frequency.exponentialRampToValueAtTime(520, t + 0.08); env(a.g.gain, t, 0.004, 0.5, 0.05, 0.0, 0.02); var n = noiseSrc(c, 'white', 0.05); var g = c.createGain(); n.connect(flt(c, 'highpass', 3000, 0.7, g)); g.connect(o); env(g.gain, t, 0.001, 0.08, 0.02, 0, 0.01); n.start(t); }],
  uiTick: [0.06, 3, function (c, o, v) { var a = osc(c, 'triangle', 2400 + v * 200, 0, 0.05, o, 0); env(a.g.gain, 0, 0.001, 0.25, 0.02, 0, 0.01); }],
  uiOpen: [0.4, 1, function (c, o) { [660, 990].forEach(function (f, i) { var t = i * 0.07; var a = osc(c, 'sine', f, t, t + 0.3, o, 0); env(a.g.gain, t, 0.005, 0.32, 0.2, 0, 0.1); var b = osc(c, 'sine', f * 2.01, t, t + 0.2, o, 0); env(b.g.gain, t, 0.003, 0.08, 0.1, 0, 0.05); }); }],
  uiBack: [0.35, 1, function (c, o) { [740, 494].forEach(function (f, i) { var t = i * 0.07; var a = osc(c, 'sine', f, t, t + 0.25, o, 0); env(a.g.gain, t, 0.005, 0.28, 0.15, 0, 0.1); }); }],
  uiNo: [0.3, 1, function (c, o) { [0, 0.11].forEach(function (t) { var a = osc(c, 'square', 196, t, t + 0.09, flt(c, 'lowpass', 900, 0.7, o), 0); env(a.g.gain, t, 0.003, 0.12, 0.05, 0, 0.02); }); }],
  sparkle: [1.2, 2, function (c, o, v) { var notes = [1568, 2093, 2637, 3136, 4186]; notes.forEach(function (f, i) { var t = i * 0.05 + v * 0.01; var a = osc(c, 'sine', f * (1 + v * 0.002), t, t + 0.9, o, 0); env(a.g.gain, t, 0.002, 0.12, 0.6, 0, 0.2); var b = osc(c, 'sine', f * 2.76, t, t + 0.4, o, 0); env(b.g.gain, t, 0.001, 0.03, 0.2, 0, 0.1); }); }],
  brushDip: [0.7, 3, function (c, o, v) {
    // glass bottle tink + brush wiped on the neck
    var t = 0.01; [2380, 5230, 7480].forEach(function (f, i) { var a = osc(c, 'sine', f * (1 + v * 0.01), t, t + 0.6, o, 0); env(a.g.gain, t, 0.001, [0.09, 0.04, 0.015][i], 0.5 - i * 0.12, 0, 0.1); });
    var n = noiseSrc(c, 'pink', 0.5), g = c.createGain(); n.connect(bp(c, 3800, 1.4, g)); g.connect(o); g.gain.setValueAtTime(0, 0.12); g.gain.linearRampToValueAtTime(0.22, 0.2); g.gain.linearRampToValueAtTime(0.0, 0.42); n.start(0.1);
  }],
  brushStroke: [0.4, 3, function (c, o, v) { var n = noiseSrc(c, 'pink', 0.5), g = c.createGain(); n.connect(bp(c, 4200 + v * 500, 1.2, g)); g.connect(o); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.3, 0.05); g.gain.linearRampToValueAtTime(0, 0.35); n.start(0); }],
  oil: [0.6, 2, function (c, o, v) { var a = osc(c, 'sine', 900 + v * 80, 0.01, 0.25, o, 0); a.o.frequency.exponentialRampToValueAtTime(380, 0.12); env(a.g.gain, 0.01, 0.003, 0.25, 0.08, 0, 0.05); var n = noiseSrc(c, 'pink', 0.4), g = c.createGain(); n.connect(flt(c, 'lowpass', 1500, 2, g)); g.connect(o); env(g.gain, 0.15, 0.03, 0.18, 0.2, 0, 0.1); n.start(0.14); }],
  drip: [0.5, 3, function (c, o, v) { var a = osc(c, 'sine', 1400 + v * 200, 0.0, 0.2, o, 0); a.o.frequency.exponentialRampToValueAtTime(600, 0.06); env(a.g.gain, 0, 0.002, 0.22, 0.06, 0, 0.03); }],
  stickerPeel: [0.45, 2, function (c, o, v) { var n = noiseSrc(c, 'white', 0.5), f = bp(c, 1500, 3), g = c.createGain(); n.connect(f); f.connect(g); g.connect(o); f.frequency.setValueAtTime(1200, 0); f.frequency.exponentialRampToValueAtTime(5500 + v * 500, 0.35); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.25, 0.04); g.gain.linearRampToValueAtTime(0.0, 0.38); n.start(0); for (var i = 0; i < 8; i++) { var t = 0.03 + i * 0.04; var k = noiseSrc(c, 'white', 0.02), kg = c.createGain(); k.connect(flt(c, 'highpass', 4000, 1, kg)); kg.connect(o); env(kg.gain, t, 0.001, 0.08 * Math.random(), 0.01, 0, 0.005); k.start(t); } }],
  stickerStick: [0.3, 2, function (c, o) { var a = osc(c, 'sine', 180, 0, 0.12, o, 0); env(a.g.gain, 0, 0.003, 0.3, 0.05, 0, 0.02); var n = noiseSrc(c, 'pink', 0.2), g = c.createGain(); n.connect(flt(c, 'lowpass', 2200, 0.7, g)); g.connect(o); env(g.gain, 0, 0.002, 0.15, 0.05, 0, 0.02); n.start(0); }],
  tweezer: [0.2, 3, function (c, o, v) { [6200, 9400].forEach(function (f, i) { var a = osc(c, 'sine', f * (1 + v * 0.02), 0, 0.15, o, 0); env(a.g.gain, 0, 0.0005, 0.08 / (i + 1), 0.05, 0, 0.02); }); var n = noiseSrc(c, 'white', 0.02), g = c.createGain(); n.connect(flt(c, 'highpass', 5000, 1, g)); g.connect(o); env(g.gain, 0, 0.0005, 0.2, 0.006, 0, 0.003); n.start(0); }],
  partPlace: [0.6, 3, function (c, o, v) { var n = noiseSrc(c, 'white', 0.02), g = c.createGain(); n.connect(flt(c, 'bandpass', 3500, 2, g)); g.connect(o); env(g.gain, 0, 0.0005, 0.3, 0.008, 0, 0.004); n.start(0); [3520, 4699].forEach(function (f, i) { var t = 0.03 + i * 0.05; var a = osc(c, 'sine', f * (1 + v * 0.03), t, t + 0.4, o, 0); env(a.g.gain, t, 0.002, 0.06, 0.25, 0, 0.1); }); }],
  capClick: [0.2, 2, function (c, o) { [0, 0.05].forEach(function (t, i) { var n = noiseSrc(c, 'white', 0.03), g = c.createGain(); n.connect(bp(c, i ? 2500 : 1800, 3, g)); g.connect(o); env(g.gain, t, 0.0005, 0.35, 0.01, 0, 0.006); n.start(t); }); }],
  ledOn: [0.5, 1, function (c, o) { var n = noiseSrc(c, 'white', 0.03), g = c.createGain(); n.connect(bp(c, 2000, 2, g)); g.connect(o); env(g.gain, 0, 0.0005, 0.4, 0.01, 0, 0.005); n.start(0); var a = osc(c, 'sine', 1320, 0.05, 0.45, o, 0); env(a.g.gain, 0.05, 0.01, 0.07, 0.2, 0, 0.1); var b = osc(c, 'sine', 1760, 0.12, 0.5, o, 0); env(b.g.gain, 0.12, 0.01, 0.06, 0.2, 0, 0.1); }],
  ledDone: [1.0, 1, function (c, o) { [1760, 2217, 2637].forEach(function (f, i) { var t = i * 0.12; var a = osc(c, 'sine', f, t, t + 0.5, o, 0); env(a.g.gain, t, 0.003, 0.12, 0.3, 0, 0.1); }); }],
  shutter: [0.5, 2, function (c, o) { [0, 0.06].forEach(function (t, i) { var n = noiseSrc(c, 'white', 0.05), g = c.createGain(); n.connect(bp(c, i ? 3200 : 2200, 1.5, g)); g.connect(o); env(g.gain, t, 0.0005, 0.55, 0.02, 0, 0.01); n.start(t); var a = osc(c, 'sine', 140, t, t + 0.06, o, 0); env(a.g.gain, t, 0.001, 0.3, 0.02, 0, 0.01); }); }],
  flash: [0.6, 1, function (c, o) { var a = osc(c, 'sine', 3000, 0, 0.55, o, 0); a.o.frequency.exponentialRampToValueAtTime(9000, 0.5); env(a.g.gain, 0, 0.05, 0.025, 0.4, 0, 0.1); }],
  chime: [2.2, 1, function (c, o) { [[1318, 0], [1046, 0.28], [1568, 0.56]].forEach(function (p) { [1, 2.4, 3.9].forEach(function (m, i) { var a = osc(c, 'sine', p[0] * m, p[1], p[1] + 1.6, o, 0); env(a.g.gain, p[1], 0.002, [0.2, 0.06, 0.03][i], 1.2 - i * 0.3, 0, 0.2); }); }); }],
  register: [1.0, 1, function (c, o) { var n = noiseSrc(c, 'brown', 0.3), g = c.createGain(); n.connect(flt(c, 'lowpass', 600, 1, g)); g.connect(o); env(g.gain, 0, 0.005, 0.6, 0.1, 0, 0.05); n.start(0); [2637, 3520].forEach(function (f, i) { var t = 0.18 + i * 0.03; var a = osc(c, 'sine', f, t, t + 0.8, o, 0); env(a.g.gain, t, 0.001, 0.16, 0.6, 0, 0.1); }); }],
  coin: [0.6, 3, function (c, o, v) { [1975, 2637].forEach(function (f, i) { var t = i * 0.08; var a = osc(c, 'square', f * (1 + v * 0.01), t, t + 0.3, flt(c, 'lowpass', 5000, 0.7, o), 0); env(a.g.gain, t, 0.001, 0.07, 0.2, 0, 0.05); }); }],
  stamp: [0.4, 1, function (c, o) { var a = osc(c, 'sine', 95, 0, 0.2, o, 0); env(a.g.gain, 0, 0.002, 0.6, 0.08, 0, 0.03); var n = noiseSrc(c, 'pink', 0.1), g = c.createGain(); n.connect(flt(c, 'lowpass', 1800, 1, g)); g.connect(o); env(g.gain, 0, 0.001, 0.3, 0.03, 0, 0.01); n.start(0); }],
  page: [0.6, 3, function (c, o, v) { var n = noiseSrc(c, 'white', 0.6), f = bp(c, 2500, 0.8), g = c.createGain(); n.connect(f); f.connect(g); g.connect(o); f.frequency.setValueAtTime(1500, 0); f.frequency.linearRampToValueAtTime(4500 + v * 400, 0.3); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.2, 0.08); g.gain.linearRampToValueAtTime(0, 0.45); n.start(0); }],
  pop: [0.25, 3, function (c, o, v) { var a = osc(c, 'sine', 500 + v * 80, 0, 0.15, o, 0); a.o.frequency.exponentialRampToValueAtTime(1100, 0.05); env(a.g.gain, 0, 0.002, 0.3, 0.05, 0, 0.02); }],
  knock: [0.8, 2, function (c, o, v) { [0, 0.22, 0.44].forEach(function (t) { var a = osc(c, 'sine', 120 + v * 10, t, t + 0.12, o, 0); a.o.frequency.exponentialRampToValueAtTime(70, t + 0.1); env(a.g.gain, t, 0.002, 0.7, 0.05, 0, 0.02); var n = noiseSrc(c, 'brown', 0.1), g = c.createGain(); n.connect(flt(c, 'lowpass', 900, 1, g)); g.connect(o); env(g.gain, t, 0.001, 0.4, 0.03, 0, 0.01); n.start(t); }); }],
  heartbeat: [1.0, 1, function (c, o) { [0, 0.28].forEach(function (t, i) { var a = osc(c, 'sine', 58, t, t + 0.25, o, 0); a.o.frequency.exponentialRampToValueAtTime(38, t + 0.2); env(a.g.gain, t, 0.01, i ? 0.6 : 0.9, 0.1, 0, 0.05); }); }],
  crack: [0.5, 3, function (c, o, v) { for (var i = 0; i < 4; i++) { var t = i * 0.035 + Math.random() * 0.02; var n = noiseSrc(c, 'white', 0.02), g = c.createGain(); n.connect(bp(c, 1800 + Math.random() * 2200, 4, g)); g.connect(o); env(g.gain, t, 0.0003, 0.5, 0.01, 0, 0.004); n.start(t); } var a = osc(c, 'sine', 220, 0, 0.08, o, 0); env(a.g.gain, 0, 0.001, 0.3, 0.03, 0, 0.01); }],
  static: [1.2, 2, function (c, o) { var n = noiseSrc(c, 'white', 1.2), g = c.createGain(); n.connect(flt(c, 'bandpass', 3000, 0.5, g)); g.connect(o); g.gain.setValueAtTime(0.0, 0); for (var i = 0; i < 24; i++) g.gain.setValueAtTime(Math.random() < 0.6 ? 0.35 : 0.05, i * 0.05); g.gain.linearRampToValueAtTime(0, 1.15); n.start(0); }],
  whoosh: [0.9, 2, function (c, o, v) { var n = noiseSrc(c, 'pink', 1), f = bp(c, 400, 1.2), g = c.createGain(); n.connect(f); f.connect(g); g.connect(o); f.frequency.setValueAtTime(300, 0); f.frequency.exponentialRampToValueAtTime(2500, 0.5); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.5, 0.4); g.gain.linearRampToValueAtTime(0, 0.85); n.start(0); }],
  stinger: [3.5, 2, function (c, o, v) {
    // dissonant hit: detuned saw cluster + sub drop + noise burst
    var d = shaper(c, 3), g = c.createGain(); d.connect(g); g.connect(o); env(g.gain, 0, 0.005, 0.55, 1.2, 0.0, 0.8);
    var lp = flt(c, 'lowpass', 6000, 0.8, d); lp.frequency.setValueAtTime(7000, 0); lp.frequency.exponentialRampToValueAtTime(400, 2.5);
    [110, 116.5, 155.6, 164.8, 233.1, 246.9, 329.6, 349.2].forEach(function (f) { var a = osc(c, 'sawtooth', f * (1 + (Math.random() - 0.5) * 0.01), 0, 3.2, lp, 0.12); a.o.frequency.exponentialRampToValueAtTime(f * 0.94, 3); });
    var s = osc(c, 'sine', 70, 0, 2, o, 0); s.o.frequency.exponentialRampToValueAtTime(28, 1.8); env(s.g.gain, 0, 0.005, 0.9, 1.0, 0, 0.5);
    var n = noiseSrc(c, 'white', 1.0), ng = c.createGain(); n.connect(flt(c, 'highpass', 1500, 0.7, ng)); ng.connect(o); env(ng.gain, 0, 0.002, 0.45, 0.3, 0, 0.2); n.start(0);
  }],
  riser: [2.0, 1, function (c, o) { var n = noiseSrc(c, 'white', 2), f = bp(c, 300, 2), g = c.createGain(); n.connect(f); f.connect(g); g.connect(o); f.frequency.setValueAtTime(200, 0); f.frequency.exponentialRampToValueAtTime(6000, 1.9); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.35, 1.9); g.gain.linearRampToValueAtTime(0, 2.0); n.start(0); [220, 233].forEach(function (fq) { var a = osc(c, 'sawtooth', fq, 0, 2, flt(c, 'lowpass', 1800, 1, o), 0); a.o.frequency.exponentialRampToValueAtTime(fq * 2.5, 1.95); env(a.g.gain, 0, 1.8, 0.08, 0, 1, 0.05); }); }],
  breath: [1.6, 2, function (c, o, v) { var n = noiseSrc(c, 'pink', 1.6), f1 = bp(c, 900, 2), f2 = bp(c, 1800, 3), g = c.createGain(); n.connect(f1); n.connect(f2); f1.connect(g); f2.connect(g); g.connect(o); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.4, 0.5); g.gain.linearRampToValueAtTime(0.05, 0.9); g.gain.linearRampToValueAtTime(0.3, 1.2); g.gain.linearRampToValueAtTime(0, 1.55); n.start(0); }],
  whisper: [2.4, 3, function (c, o, v) { var n = noiseSrc(c, 'white', 2.4); var fs = [[700, 1200, 2600], [300, 2200, 3000], [500, 900, 2500], [400, 1900, 2700]]; var g = c.createGain(); g.connect(o); var bank = []; for (var i = 0; i < 3; i++) { var b = bp(c, 1000, 6); n.connect(b); b.connect(g); bank.push(b); } for (var s = 0; s < 9; s++) { var t = s * 0.24, F = fs[Math.floor(Math.random() * 4)]; bank.forEach(function (b, k) { b.frequency.setTargetAtTime(F[k], t, 0.03); }); g.gain.setTargetAtTime(Math.random() < 0.2 ? 0.02 : 0.5, t, 0.02); g.gain.setTargetAtTime(0.05, t + 0.15, 0.03); } g.gain.setTargetAtTime(0, 2.2, 0.05); n.start(0); }],
  thud: [0.8, 2, function (c, o, v) { var a = osc(c, 'sine', 80, 0, 0.6, o, 0); a.o.frequency.exponentialRampToValueAtTime(35, 0.5); env(a.g.gain, 0, 0.002, 1.0, 0.3, 0, 0.1); var n = noiseSrc(c, 'brown', 0.3), g = c.createGain(); n.connect(flt(c, 'lowpass', 500, 1, g)); g.connect(o); env(g.gain, 0, 0.001, 0.7, 0.1, 0, 0.05); n.start(0); }],
  glass: [1.5, 2, function (c, o, v) { for (var i = 0; i < 14; i++) { var t = Math.random() * 0.25, f = 2500 + Math.random() * 7000; var a = osc(c, 'sine', f, t, t + 0.6, o, 0); env(a.g.gain, t, 0.001, 0.08, 0.3 + Math.random() * 0.4, 0, 0.1); } var n = noiseSrc(c, 'white', 0.3), g = c.createGain(); n.connect(flt(c, 'highpass', 3000, 1, g)); g.connect(o); env(g.gain, 0, 0.001, 0.5, 0.1, 0, 0.05); n.start(0); }],
  phoneVibe: [0.9, 1, function (c, o) { [0, 0.45].forEach(function (t) { var a = osc(c, 'sawtooth', 160, t, t + 0.35, flt(c, 'lowpass', 400, 2, o), 0); env(a.g.gain, t, 0.01, 0.35, 0.3, 1, 0.02); var lfo = c.createOscillator(); lfo.frequency.value = 28; var lg = c.createGain(); lg.gain.value = 0.15; lfo.connect(lg); lg.connect(a.g.gain); lfo.start(t); lfo.stop(t + 0.35); }); }],
  ring: [2.0, 1, function (c, o) { for (var k = 0; k < 2; k++) { var t0 = k * 1.0; [[1046, 0], [1318, 0.12], [1568, 0.24], [1318, 0.36], [1046, 0.48], [1318, 0.6]].forEach(function (p) { var t = t0 + p[1]; var a = osc(c, 'square', p[0], t, t + 0.11, flt(c, 'lowpass', 3500, 0.7, o), 0); env(a.g.gain, t, 0.003, 0.08, 0.05, 0.6, 0.02, t + 0.1); }); } }],
  scream: [2.6, 3, function (c, o, v) { screamRecipe(c, o, v); }],
  scream2: [1.8, 2, function (c, o, v) { screamRecipe(c, o, v + 3, true); }],
  laugh: [2.2, 2, function (c, o, v) { laughRecipe(c, o, v); }],
  nya: [0.9, 3, function (c, o, v) { nyaRecipe(c, o, v, 0); }],
  nyaOdd1: [1.1, 2, function (c, o, v) { nyaRecipe(c, o, v, 1); }],
  nyaOdd2: [1.6, 2, function (c, o, v) { nyaRecipe(c, o, v, 2); }],
  nyaOdd3: [2.2, 1, function (c, o, v) { nyaRecipe(c, o, v, 3); }],
  footstep: [0.4, 3, function (c, o, v) { var n = noiseSrc(c, 'brown', 0.3), g = c.createGain(); n.connect(flt(c, 'lowpass', 700 + v * 100, 1, g)); g.connect(o); env(g.gain, 0, 0.004, 0.6, 0.06, 0, 0.03); n.start(0); var a = osc(c, 'sine', 90, 0, 0.1, o, 0); env(a.g.gain, 0, 0.002, 0.3, 0.04, 0, 0.02); }],
  door: [1.6, 1, function (c, o) { var n = noiseSrc(c, 'brown', 1.2), f = bp(c, 300, 6), g = c.createGain(); n.connect(f); f.connect(g); g.connect(o); f.frequency.setValueAtTime(260, 0); f.frequency.linearRampToValueAtTime(520, 0.9); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.5, 0.3); g.gain.linearRampToValueAtTime(0.0, 1.0); n.start(0); var a = osc(c, 'sine', 70, 1.05, 1.4, o, 0); env(a.g.gain, 1.05, 0.002, 0.6, 0.1, 0, 0.05); }]
};
function screamRecipe(c, o, v, short) {
  // formant-filtered glottal source with tremor, voice cracks, breath; distortion
  var dur = short ? 1.6 : 2.4, f0 = 520 + v * 60;
  var src = c.createOscillator(); src.type = 'sawtooth';
  var p = src.frequency; p.setValueAtTime(f0 * 0.7, 0); p.exponentialRampToValueAtTime(f0 * 1.25, 0.12); p.linearRampToValueAtTime(f0 * 1.1, dur * 0.5); p.exponentialRampToValueAtTime(f0 * 0.6, dur);
  for (var k = 0; k < 6; k++) { var tk = 0.2 + Math.random() * (dur - 0.4); p.setValueAtTime(f0 * (1.6 + Math.random() * 0.5), tk); p.setValueAtTime(f0 * (1.05 + Math.random() * 0.2), tk + 0.03 + Math.random() * 0.04); }
  var vib = c.createOscillator(); vib.frequency.value = 7.5 + v; var vg = c.createGain(); vg.gain.value = f0 * 0.06; vib.connect(vg); vg.connect(src.frequency);
  var trem = c.createOscillator(); trem.frequency.value = 13; var tg = c.createGain(); tg.gain.value = 0.25;
  var amp = c.createGain(); amp.gain.value = 0;
  trem.connect(tg); tg.connect(amp.gain);
  var dist = shaper(c, 2.5); src.connect(dist);
  var mix = c.createGain(); mix.gain.value = 0.9;
  // vowel "a" -> "i"
  [[850, 610, 9], [1650, 1900, 10], [2900, 2850, 12], [3800, 3900, 14]].forEach(function (F, i) {
    var b = bp(c, F[0], F[2]); dist.connect(b); var bg = c.createGain(); bg.gain.value = [1.0, 0.7, 0.45, 0.25][i]; b.connect(bg); bg.connect(mix);
    b.frequency.setValueAtTime(F[0], 0); b.frequency.linearRampToValueAtTime(F[1], dur * 0.8);
  });
  var br = noiseSrc(c, 'white', dur), bf = bp(c, 2500, 0.7), bgn = c.createGain(); br.connect(bf); bf.connect(bgn); bgn.connect(mix); bgn.gain.value = 0.35;
  mix.connect(amp); amp.connect(o);
  amp.gain.setValueAtTime(0, 0); amp.gain.linearRampToValueAtTime(0.75, 0.05); amp.gain.linearRampToValueAtTime(0.6, dur * 0.6); amp.gain.linearRampToValueAtTime(0, dur);
  src.start(0); vib.start(0); trem.start(0); br.start(0); src.stop(dur); vib.stop(dur); trem.stop(dur);
  // low roar layer
  var roar = c.createOscillator(); roar.type = 'sawtooth'; roar.frequency.setValueAtTime(95, 0); roar.frequency.linearRampToValueAtTime(70, dur);
  var rl = flt(c, 'lowpass', 400, 3), rg = c.createGain(); var rsh = shaper(c, 4); roar.connect(rsh); rsh.connect(rl); rl.connect(rg); rg.connect(o); env(rg.gain, 0, 0.03, 0.4, dur * 0.5, 0.3, 0.3, dur - 0.3); roar.start(0); roar.stop(dur);
}
function laughRecipe(c, o, v) {
  // child-like "ha ha ha" pitched, reversed-feel envelope
  var n = 6, t = 0;
  for (var i = 0; i < n; i++) {
    var d = 0.16 + Math.random() * 0.06, f0 = 380 + v * 40 - i * 12;
    var s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f0 * 1.15, t); s.frequency.linearRampToValueAtTime(f0 * 0.85, t + d);
    var g = c.createGain(); g.gain.value = 0; [[800, 8], [1300, 9], [2600, 11]].forEach(function (F) { var b = bp(c, F[0], F[1]); s.connect(b); b.connect(g); });
    var nz = noiseSrc(c, 'white', 0.3), ng = c.createGain(); nz.connect(bp(c, 1500, 1, ng)); ng.connect(g); ng.gain.value = 0.5;
    g.connect(o); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.6, t + 0.02); g.gain.linearRampToValueAtTime(0, t + d);
    s.start(t); s.stop(t + d + 0.02); nz.start(t); nz.stop(t + d);
    t += d + 0.06;
  }
}
function nyaRecipe(c, o, v, odd) {
  // cat "nya": nasal onset + formant glide, pitch rise-fall; odd -> lower, distorted, slower
  var pitch = [1.0, 0.82, 0.62, 0.42][odd], dur = [0.55, 0.75, 1.2, 1.9][odd];
  var f0 = (620 + v * 40) * pitch;
  var s = c.createOscillator(); s.type = 'sawtooth';
  var p = s.frequency; p.setValueAtTime(f0 * 0.85, 0); p.linearRampToValueAtTime(f0 * 1.25, dur * 0.35); p.exponentialRampToValueAtTime(f0 * 0.7, dur);
  if (odd >= 2) { var lf = c.createOscillator(); lf.frequency.value = 9; var lg = c.createGain(); lg.gain.value = f0 * 0.08; lf.connect(lg); lg.connect(s.frequency); lf.start(0); lf.stop(dur); }
  var src = s;
  if (odd >= 1) { var sh = shaper(c, 1 + odd * 2); s.connect(sh); src = sh; }
  var g = c.createGain(); g.gain.value = 0;
  var forms = [[[350, 900], 6], [[1200, 1700], 8], [[2600, 2900], 10]];
  forms.forEach(function (F, i) { var b = bp(c, F[0][0], F[1]); src.connect(b); var bg = c.createGain(); bg.gain.value = [1, 0.8, 0.4][i]; b.connect(bg); bg.connect(g); b.frequency.setValueAtTime(F[0][0] * pitch, 0); b.frequency.linearRampToValueAtTime(F[0][1] * pitch, dur * 0.3); b.frequency.linearRampToValueAtTime(F[0][0] * pitch * 1.1, dur); });
  g.connect(o);
  g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.18, 0.04); g.gain.linearRampToValueAtTime(0.5, dur * 0.25); g.gain.linearRampToValueAtTime(0.35, dur * 0.7); g.gain.linearRampToValueAtTime(0, dur);
  s.start(0); s.stop(dur);
}

function renderRecipe(name, variant) {
  var R = SFX_RECIPES[name]; if (!R) return Promise.resolve(null);
  var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return Promise.resolve(null);
  var sr = 44100, len = Math.ceil(R[0] * sr);
  var oc; try { oc = new OAC(2, len, sr); } catch (e) { return Promise.resolve(null); }
  var out = oc.createGain(); out.connect(oc.destination);
  try { R[2](oc, out, variant); } catch (e) { console.warn('sfx', name, e); return Promise.resolve(null); }
  return new Promise(function (res) {
    var p = oc.startRendering();
    if (p && p.then) p.then(res, function () { res(null); }); else oc.oncomplete = function (e) { res(e.renderedBuffer); };
  });
}
function buildSfxCache() {
  var names = Object.keys(SFX_RECIPES), i = 0;
  // render a few at a time to avoid jank
  function nextBatch() {
    var batch = names.slice(i, i + 4); i += 4; if (!batch.length) { AUD.cached = true; return; }
    Promise.all(batch.map(function (n) { var N = SFX_RECIPES[n][1], ps = []; for (var k = 0; k < N; k++) ps.push(renderRecipe(n, k)); return Promise.all(ps).then(function (bs) { AUD.buf[n] = bs.filter(Boolean); }); })).then(function () { setTimeout(nextBatch, 16); });
  }
  nextBatch();
}

// ---- SFX playback -----------------------------------------------------------------
var SFX = {
  play: function (name, o) {
    if (!AUD.ready) return null;
    o = o || {};
    if (name === 'nya') { var od = o.odd || 0; name = od >= 3 ? 'nyaOdd3' : od >= 2 ? 'nyaOdd2' : od >= 1 ? 'nyaOdd1' : 'nya'; }
    var list = AUD.buf[name]; if (!list || !list.length) return null;
    var ctx = AUD.ctx, s = ctx.createBufferSource(); s.buffer = list[Math.floor(Math.random() * list.length)];
    s.playbackRate.value = (o.rate || 1) * (1 + (o.vary == null ? 0.04 : o.vary) * (Math.random() * 2 - 1));
    var g = ctx.createGain(); g.gain.value = o.vol == null ? 1 : o.vol;
    var node = g;
    if (o.pos && ctx.createPanner) { var pn = ctx.createPanner(); pn.panningModel = 'HRTF'; pn.distanceModel = 'inverse'; pn.refDistance = 0.4; pn.rolloffFactor = 1.2; setPannerPos(pn, o.pos); g.connect(pn); node = pn; }
    else if (o.pan != null && ctx.createStereoPanner) { var sp = ctx.createStereoPanner(); sp.pan.value = o.pan; g.connect(sp); node = sp; }
    s.connect(g); node.connect(o.bus || AUD.sfx);
    var wet = o.wet == null ? 0.18 : o.wet; if (wet > 0) { var w = ctx.createGain(); w.gain.value = wet; node.connect(w); w.connect(o.dark ? AUD.sendDark : AUD.sendRoom); }
    s.start(ctx.currentTime + (o.delay || 0));
    return s;
  },
  // continuous loops with live parameters: brush, file, rub, rain, led, hum
  loop: function (name, level) {
    if (!AUD.ready) return; var L = AUD.loops[name];
    if (!L) L = AUD.loops[name] = makeLoop(name); if (!L) return;
    L.set(level == null ? 1 : level);
  },
  stopLoop: function (name) { var L = AUD.loops[name]; if (L) L.set(0); }
};
function setPannerPos(pn, p) { var cam = RENDER.cam; var v = V3(p[0], p[1], p[2]); if (cam) v.applyMatrix4(cam.matrixWorldInverse); if (pn.positionX) { pn.positionX.value = v.x; pn.positionY.value = v.y; pn.positionZ.value = v.z; } else pn.setPosition(v.x, v.y, v.z); }
function makeLoop(name) {
  var ctx = AUD.ctx, out = ctx.createGain(); out.gain.value = 0;
  var bus = name === 'rain' || name === 'street' || name === 'hum' ? AUD.amb : AUD.sfx;
  out.connect(bus);
  var rv = ctx.createGain(); rv.gain.value = 0.12; out.connect(rv); rv.connect(AUD.sendRoom);
  var params = {};
  switch (name) {
    case 'brush': {
      var n = noiseSrc(ctx, 'pink', 3); n.loop = true;
      var b1 = bp(ctx, 3600, 0.9), b2 = bp(ctx, 7000, 1.4), wet = flt(ctx, 'lowpass', 900, 3);
      var g1 = ctx.createGain(), g2 = ctx.createGain(), g3 = ctx.createGain(); g1.gain.value = 0.55; g2.gain.value = 0.18; g3.gain.value = 0.25;
      n.connect(b1); b1.connect(g1); g1.connect(out); n.connect(b2); b2.connect(g2); g2.connect(out); n.connect(wet); wet.connect(g3); g3.connect(out);
      var pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      n.start(); params.f = b1; break;
    }
    case 'file': {
      var n = noiseSrc(ctx, 'white', 3); n.loop = true;
      var b1 = bp(ctx, 2600, 1.6), b2 = bp(ctx, 5200, 2.2), g1 = ctx.createGain(), g2 = ctx.createGain(); g1.gain.value = 0.5; g2.gain.value = 0.3;
      var am = ctx.createGain(); am.gain.value = 0.6; var lfo = ctx.createOscillator(); lfo.type = 'triangle'; lfo.frequency.value = 7; var lg = ctx.createGain(); lg.gain.value = 0.4; lfo.connect(lg); lg.connect(am.gain); lfo.start();
      n.connect(b1); b1.connect(g1); g1.connect(am); n.connect(b2); b2.connect(g2); g2.connect(am); am.connect(out);
      n.start(); params.lfo = lfo; params.f = b1; break;
    }
    case 'rub': {
      var n = noiseSrc(ctx, 'pink', 3); n.loop = true; var b = bp(ctx, 1200, 0.8), g = ctx.createGain(); g.gain.value = 0.6; n.connect(b); b.connect(g); g.connect(out); n.start(); params.f = b; break;
    }
    case 'rain': {
      var n = noiseSrc(ctx, 'pink', 4); n.loop = true; var lp = flt(ctx, 'lowpass', 2400, 0.5), hp = flt(ctx, 'highpass', 300, 0.5), g = ctx.createGain(); g.gain.value = 0.35; n.connect(lp); lp.connect(hp); hp.connect(g); g.connect(out); n.start();
      // droplets on the pane
      var drops = noiseSrc(ctx, 'white', 4); drops.loop = true; var db = bp(ctx, 5000, 3), dg = ctx.createGain(); dg.gain.value = 0;
      drops.connect(db); db.connect(dg); dg.connect(out); drops.start();
      params.tick = function () { var t = ctx.currentTime; for (var i = 0; i < 6; i++) { var tt = t + Math.random() * 0.5; dg.gain.setValueAtTime(0.08 + Math.random() * 0.12, tt); dg.gain.setTargetAtTime(0, tt + 0.004, 0.01); } };
      params.iv = setInterval(params.tick, 500);
      break;
    }
    case 'hum': { var o1 = ctx.createOscillator(); o1.frequency.value = 50; var o2 = ctx.createOscillator(); o2.frequency.value = 100; var o3 = ctx.createOscillator(); o3.frequency.value = 7800; var g = ctx.createGain(); g.gain.value = 0.15; var g3 = ctx.createGain(); g3.gain.value = 0.006; o1.connect(g); o2.connect(g); o3.connect(g3); g.connect(out); g3.connect(out); o1.start(); o2.start(); o3.start(); break; }
    case 'drone': { var o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 41; var o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = 41.6; var lp = flt(ctx, 'lowpass', 160, 2); var g = ctx.createGain(); g.gain.value = 0.5; o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(out); var w = ctx.createGain(); w.gain.value = 0.3; g.connect(w); w.connect(AUD.sendDark); o1.start(); o2.start(); break; }
    default: return null;
  }
  var L = {
    level: 0,
    set: function (v) {
      var t = ctx.currentTime; L.level = v;
      out.gain.setTargetAtTime(v * (name === 'rain' ? 0.6 : 1), t, v > 0 ? 0.03 : 0.08);
      if (params.f && (name === 'brush' || name === 'file' || name === 'rub')) params.f.frequency.setTargetAtTime((name === 'file' ? 2200 : name === 'rub' ? 900 : 3000) + v * 2200, t, 0.05);
      if (params.lfo) params.lfo.frequency.setTargetAtTime(4 + v * 9, t, 0.05);
    }
  };
  return L;
}
