/* ============================================================
   効果音（音源ファイルなし。すべてその場で合成。BGM・ループ音は無し）
   どの音も1.5秒以内に鳴り終わる
   ============================================================ */
var AU = { ctx: null, ok: false, muted: false, master: null, rev: null, noise: null, kotoData: [], kotoBuf: [] };
// 琴の音階：平調子（ソ・ラ・シ♭・レ・ミ♭）を下から一段ずつ
var KOTO_F = [196.00, 220.00, 233.08, 293.66, 311.13, 392.00, 440.00, 466.16, 587.33, 622.25, 783.99, 880.00, 932.33, 1174.66, 1244.51, 1567.98];
var KOTO_SR = 44100;

// 琴の一音（弦をはじく物理モデル：カープラス・ストロング法）
function kotoPluck(freq, seed) {
  var sr = KOTO_SR, dur = 0.95, n = Math.floor(sr * dur), out = new Float32Array(n), r = rng(1000 + seed);
  var s = freq > 700 ? 0.28 : freq > 350 ? 0.4 : 0.5;         // 弦の中の「なまり」具合（高い音ほど弱く）
  var period = sr / freq, N = Math.floor(period - s - 0.05), dl = period - N - s, C = (1 - dl) / (1 + dl);
  var buf = new Float32Array(N), tmp = new Float32Array(N), i, lp = 0, bright = freq > 500 ? 0.75 : 0.6, pk = Math.max(1, Math.round(N * 0.14));
  for (i = 0; i < N; i++) { lp += bright * ((r() * 2 - 1) - lp); tmp[i] = lp; }
  for (i = 0; i < N; i++) buf[i] = tmp[i] - 0.86 * tmp[(i - pk + N) % N];  // 爪ではじく位置
  var t60 = 1.5 - 0.75 * Math.min(1, Math.log(freq / 196) / Math.log(8)), rho = Math.pow(0.001, 1 / (freq * t60));
  var idx = 0, prev = 0, x1 = 0, y1 = 0, o, f, ap, peak = 0;
  for (i = 0; i < n; i++) {
    o = buf[idx];
    f = rho * ((1 - s) * o + s * prev); prev = o;
    ap = C * f + x1 - C * y1; x1 = f; y1 = ap;
    buf[idx] = ap; idx++; if (idx >= N) idx = 0;
    out[i] = o;
  }
  for (i = 0; i < 260; i++) out[i] += (r() * 2 - 1) * 0.5 * Math.pow(1 - i / 260, 3); // 爪が当たる音
  var fade = Math.floor(sr * 0.05);
  for (i = 0; i < n; i++) { if (i > n - fade) out[i] *= (n - i) / fade; if (Math.abs(out[i]) > peak) peak = Math.abs(out[i]); }
  if (peak > 0) for (i = 0; i < n; i++) out[i] *= 0.9 / peak;
  return out;
}
// 起動後の手のあいた時間に、1音ずつ先に作っておく
function auPrecompute() {
  var i = 0;
  (function step() {
    if (i >= KOTO_F.length) return;
    if (!AU.kotoData[i]) AU.kotoData[i] = kotoPluck(KOTO_F[i], i);
    i++; setTimeout(step, 14);
  })();
}
function kotoBuffer(i) {
  i = clamp(i, 0, KOTO_F.length - 1);
  if (AU.kotoBuf[i]) return AU.kotoBuf[i];
  if (!AU.kotoData[i]) AU.kotoData[i] = kotoPluck(KOTO_F[i], i);
  try {
    var b = AU.ctx.createBuffer(1, AU.kotoData[i].length, KOTO_SR);
    b.getChannelData(0).set(AU.kotoData[i]);
    AU.kotoBuf[i] = b;
  } catch (e) { return null; }
  return AU.kotoBuf[i];
}

// 最初に画面へ触れたあとで呼ぶ（スタートボタン）
function auInit() {
  if (AU.ctx) { auResume(); return; }
  var AC = W.AudioContext || W.webkitAudioContext;
  if (!AC) return;
  var c;
  try { c = new AC(); } catch (e) { return; }
  try {
    AU.ctx = c;
    AU.master = c.createGain();
    AU.master.gain.value = AU.muted ? 0 : CONFIG.MASTER_VOLUME;
    var cp = c.createDynamicsCompressor(); // 音が重なっても割れないように
    try { cp.threshold.value = -16; cp.knee.value = 12; cp.ratio.value = 8; cp.attack.value = 0.003; cp.release.value = 0.16; } catch (e1) { }
    AU.master.connect(cp); cp.connect(c.destination);
    var i, sr = c.sampleRate, r = rng(5);
    var nb = c.createBuffer(1, sr, sr), nd = nb.getChannelData(0);
    for (i = 0; i < sr; i++) nd[i] = r() * 2 - 1;
    AU.noise = nb;
    try { // 短い残響（座敷の空気感）
      var len = Math.floor(sr * 0.42), ir = c.createBuffer(2, len, sr), ch, d, lp;
      for (ch = 0; ch < 2; ch++) {
        d = ir.getChannelData(ch); lp = 0;
        for (i = 0; i < len; i++) { lp += 0.45 * ((r() * 2 - 1) - lp); d[i] = lp * Math.pow(1 - i / len, 2.8) * (i < sr * 0.003 ? 0 : 1); }
      }
      AU.rev = c.createConvolver(); AU.rev.buffer = ir;
      var rg = c.createGain(); rg.gain.value = 0.6;
      AU.rev.connect(rg); rg.connect(AU.master);
    } catch (e2) { AU.rev = null; }
    AU.ok = true;
  } catch (e3) { AU.ok = false; }
  auResume();
}
function auResume() {
  try { if (AU.ctx && AU.ctx.state !== 'running' && AU.ctx.resume) AU.ctx.resume(); } catch (e) { }
}
function auMute(m) {
  AU.muted = m;
  try { if (AU.ok) AU.master.gain.setTargetAtTime(m ? 0 : CONFIG.MASTER_VOLUME, AU.ctx.currentTime, 0.015); } catch (e) { }
}
function auReady() { if (!AU.ok || AU.muted) return false; auResume(); return true; }

/* ---- 音の部品 ---- */
function aOut(wet) {
  var c = AU.ctx, g = c.createGain();
  g.connect(AU.master);
  if (wet && AU.rev) { var s = c.createGain(); s.gain.value = wet; g.connect(s); s.connect(AU.rev); }
  return g;
}
function aEnv(p, t, att, peak, dec) {
  p.setValueAtTime(0.0001, t);
  p.linearRampToValueAtTime(peak, t + att);
  p.exponentialRampToValueAtTime(0.0001, t + att + dec);
}
function aTone(dest, type, f0, f1e, t, att, peak, dec, glide) {
  var c = AU.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1e && f1e !== f0) o.frequency.exponentialRampToValueAtTime(f1e, t + (glide || dec));
  aEnv(g.gain, t, att, peak, dec);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + att + dec + 0.04);
}
function aNoise(dest, ftype, freq, q, t, att, peak, dec, fEnd) {
  var c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = AU.noise; f.type = ftype; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (fEnd) f.frequency.exponentialRampToValueAtTime(fEnd, t + att + dec);
  aEnv(g.gain, t, att, peak, dec);
  s.connect(f); f.connect(g); g.connect(dest);
  s.start(t, Math.random() * 0.4); s.stop(t + att + dec + 0.04);
}
function aKoto(i, t, vol, wet) {
  var b = kotoBuffer(i); if (!b) return;
  var c = AU.ctx, s = c.createBufferSource(), o = aOut(wet == null ? 0.3 : wet);
  s.buffer = b; o.gain.value = vol; s.connect(o); s.start(t);
}
function aTaiko(t, vel, long2) {
  var o = aOut(0.22), dec = long2 ? 0.62 : 0.2;
  aTone(o, 'sine', 172, 60, t, 0.002, 0.7 * vel, dec, 0.09);
  aTone(o, 'triangle', 262, 96, t, 0.002, 0.3 * vel, dec * 0.45, 0.07);
  aTone(o, 'sine', 380, 190, t, 0.002, 0.2 * vel, dec * 0.3, 0.06);   // 小さなスピーカーでも聞こえる中域
  aNoise(o, 'lowpass', 1300, 0.8, t, 0.001, 0.6 * vel, 0.032);
  aNoise(o, 'bandpass', 330, 1.2, t, 0.001, 0.5 * vel, 0.13);
}
function aSuzu(t) {
  var o = aOut(0.3), k, j, fs = [4180, 5630, 7040, 8420], offs = [0, 0.05, 0.11];
  for (k = 0; k < 3; k++) {
    for (j = 0; j < fs.length; j++) aTone(o, 'sine', fs[j] * (1 + (Math.random() - .5) * 0.03), null, t + offs[k], 0.001, 0.045, 0.16 + Math.random() * 0.12);
    aNoise(o, 'bandpass', 7600, 7, t + offs[k], 0.001, 0.3, 0.05);
  }
}

/* ---- 効果音 ---- */
var SFX = {
  // 札を配る：紙がこすれる「シャッ」
  deal: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.06);
    aNoise(o, 'bandpass', 2400 + Math.random() * 500, 0.9, t, 0.005, 0.62, 0.065, 5600);
    aNoise(o, 'highpass', 6000, 0.7, t, 0.004, 0.14, 0.04);
  },
  // 拍子木「カン」
  clap: function (vel) {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.4), d = 1 + (Math.random() - .5) * 0.012; vel = vel || 1;
    aNoise(o, 'highpass', 2600, 0.7, t, 0.001, 0.7 * vel, 0.012);
    aTone(o, 'sine', 1180 * d, 1150 * d, t, 0.001, 0.62 * vel, 0.17);
    aTone(o, 'sine', 2385 * d, null, t, 0.001, 0.34 * vel, 0.09);
    aTone(o, 'sine', 3640 * d, null, t, 0.001, 0.18 * vel, 0.06);
    aTone(o, 'triangle', 590 * d, null, t, 0.001, 0.18 * vel, 0.05);
  },
  // 読み札が出る「トン」
  ton: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.1);
    aTone(o, 'sine', 215, 128, t, 0.002, 0.34, 0.085, 0.06);
    aTone(o, 'sine', 430, 300, t, 0.002, 0.12, 0.05, 0.04);
    aNoise(o, 'lowpass', 900, 0.7, t, 0.001, 0.2, 0.03);
  },
  // 正解：畳の札をたたく「パシッ」＋琴（step が上がるほど音階が上がる）＋速取りは鈴
  hit: function (step, fast) {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.16);
    aNoise(o, 'bandpass', 1900, 0.8, t, 0.001, 1.25, 0.036);
    aNoise(o, 'highpass', 4600, 0.7, t, 0.001, 0.4, 0.02);
    aTone(o, 'sine', 152, 70, t, 0.001, 0.6, 0.11, 0.07);
    aTone(o, 'triangle', 310, 170, t, 0.001, 0.28, 0.07, 0.05);
    aKoto(step, t + 0.012, 0.62);
    if (fast) aSuzu(t + 0.035);
  },
  // お手つき：低い「ブッ」＋太鼓のふち「カッ」
  miss: function () {
    if (!auReady()) return; var c = AU.ctx, t = c.currentTime, o = aOut(0.08);
    var os = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    os.type = 'sawtooth'; os.frequency.setValueAtTime(96, t); os.frequency.exponentialRampToValueAtTime(66, t + 0.16);
    f.type = 'lowpass'; f.frequency.value = 540; f.Q.value = 1;
    aEnv(g.gain, t, 0.004, 0.95, 0.17);
    os.connect(f); f.connect(g); g.connect(o); os.start(t); os.stop(t + 0.24);
    aNoise(o, 'bandpass', 1150, 3, t, 0.001, 1.1, 0.03);
    aTone(o, 'triangle', 640, 600, t, 0.001, 0.36, 0.04);
    aTone(o, 'sine', 1520, null, t, 0.001, 0.16, 0.025);
  },
  // 終了：太鼓「ドドン」
  end: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime;
    aTaiko(t, 0.75, false); aTaiko(t + 0.17, 1, true);
  },
  // 結果の数字：小銭「チャリ」
  coin: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.16), fs = [3800, 4700, 5900, 7300, 8800], k;
    for (k = 0; k < 2; k++) aTone(o, 'sine', fs[Math.floor(Math.random() * fs.length)] * (1 + (Math.random() - .5) * 0.08), null, t + k * 0.012, 0.001, 0.15, 0.05 + Math.random() * 0.06);
    aNoise(o, 'highpass', 6200, 0.7, t, 0.001, 0.1, 0.014);
  },
  // 称号の判子：重い「ドン」
  stamp: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.2);
    aTone(o, 'sine', 124, 46, t, 0.002, 0.9, 0.34, 0.1);
    aTone(o, 'triangle', 250, 120, t, 0.002, 0.42, 0.16, 0.08);
    aTone(o, 'sine', 470, 300, t, 0.001, 0.2, 0.05, 0.04);
    aNoise(o, 'lowpass', 700, 0.8, t, 0.001, 1.0, 0.05);
  },
  // 高得点：琴をさらりと流す（高い弦から低い弦へ）
  gliss: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, k;
    for (k = 0; k < 12; k++) aKoto(12 - k, t + k * 0.042, 0.2 + k * 0.012, 0.4);
  },
  // ボタン：木をたたく「コト」
  btn: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.1);
    aTone(o, 'sine', 560, 520, t, 0.001, 0.46, 0.045);
    aTone(o, 'sine', 1340, null, t, 0.001, 0.2, 0.022);
    aNoise(o, 'bandpass', 2000, 1, t, 0.001, 0.4, 0.008);
  }
};
