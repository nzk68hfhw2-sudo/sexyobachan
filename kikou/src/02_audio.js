// ---- audio: everything is synthesized with Web Audio (no audio files) ---------
var AU = { ctx: null, master: null, sfxG: null, bgmG: null, nbuf: null, on: false, song: null, wantSong: null, nextT: 0, step: 0, duck: 1 };

function audioInit() {
  if (AU.ctx) { if (AU.ctx.state !== 'running') { try { AU.ctx.resume(); } catch (e) {} } return; }
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try {
    var c = AU.ctx = new AC();
    AU.master = c.createGain(); AU.master.gain.value = 0.9;
    var comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
    AU.master.connect(comp); comp.connect(c.destination);
    AU.sfxG = c.createGain(); AU.sfxG.connect(AU.master);
    AU.bgmG = c.createGain(); AU.bgmG.connect(AU.master);
    var n = c.sampleRate * 1.5, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    AU.nbuf = b; AU.on = true;
    applyVolumes();
    if (c.state !== 'running') c.resume();
  } catch (e) { AU.on = false; }
}
function applyVolumes() {
  if (!AU.on) return;
  AU.sfxG.gain.value = SAVE.settings.sfx;
  AU.bgmG.gain.value = SAVE.settings.bgm * 0.5;
}
function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

function tone(f, dur, o) {
  if (!AU.on) return; o = o || {};
  var c = AU.ctx, t = (o.t || c.currentTime) + (o.delay || 0);
  var os = c.createOscillator(), g = c.createGain();
  os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t);
  if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(1, o.to), t + dur);
  var v = (o.vol == null ? 0.2 : o.vol);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.att || 0.006));
  if (o.hold) g.gain.setValueAtTime(v, t + o.hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  os.connect(g); g.connect(o.dest || AU.sfxG); os.start(t); os.stop(t + dur + 0.05);
  return os;
}
function noiseBurst(dur, o) {
  if (!AU.on) return; o = o || {};
  var c = AU.ctx, t = (o.t || c.currentTime) + (o.delay || 0);
  var s = c.createBufferSource(); s.buffer = AU.nbuf; s.loop = true;
  var f = c.createBiquadFilter(); f.type = o.ftype || 'bandpass'; f.frequency.setValueAtTime(o.freq || 1000, t); f.Q.value = o.q || 1;
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  var g = c.createGain(), v = (o.vol == null ? 0.2 : o.vol);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.att || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(o.dest || AU.sfxG);
  s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
// distance attenuation relative to the player/camera (v: 0..1)
function volAt(x, z, range) {
  if (typeof PL === 'undefined' || !PL) return 1;
  var d = Math.sqrt(dist2(x, z, PL.x, PL.z));
  return clamp(1 - d / (range || 30), 0, 1);
}

// a silly formant "voice": used for the player's shout and NPC reactions
function voice(o) {
  if (!AU.on) return; o = o || {};
  var c = AU.ctx, t = c.currentTime + (o.delay || 0), dur = o.dur || 0.8, f0 = o.f || 240, v = o.vol == null ? 0.35 : o.vol;
  var out = c.createGain(); out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(v, t + 0.03);
  out.gain.setValueAtTime(v, t + dur * 0.7); out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  out.connect(AU.sfxG);
  var os = c.createOscillator(); os.type = 'sawtooth';
  os.frequency.setValueAtTime(f0, t);
  os.frequency.linearRampToValueAtTime(f0 * (o.bend || 1.3), t + dur * 0.35);
  os.frequency.linearRampToValueAtTime(f0 * (o.end || 0.8), t + dur);
  var lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = o.vib || 9; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f0 * (o.vibAmt == null ? 0.06 : o.vibAmt), t + dur);
  lfo.connect(lg); lg.connect(os.frequency);
  var fm = o.formants || [[800, 1], [1250, 0.6], [2600, 0.25]];
  for (var i = 0; i < fm.length; i++) {
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fm[i][0]; bp.Q.value = 7;
    var g = c.createGain(); g.gain.value = fm[i][1] * 2.2;
    os.connect(bp); bp.connect(g); g.connect(out);
  }
  os.start(t); os.stop(t + dur + 0.05); lfo.start(t); lfo.stop(t + dur + 0.05);
  if (o.rasp) noiseBurst(dur, { vol: v * 0.25, freq: 1500, q: 0.7, delay: o.delay || 0 });
}
var FORM = {
  a: [[800, 1], [1250, 0.6], [2600, 0.25]], e: [[500, 1], [1900, 0.6], [2600, 0.3]], i: [[300, 1], [2300, 0.5], [3000, 0.3]],
  o: [[450, 1], [850, 0.7], [2500, 0.2]], u: [[330, 1], [1100, 0.5], [2300, 0.2]]
};

var SFX = {
  ui: function () { tone(880, 0.07, { type: 'triangle', vol: 0.15 }); tone(1320, 0.09, { type: 'triangle', vol: 0.12, delay: 0.05 }); },
  back: function () { tone(660, 0.07, { type: 'triangle', vol: 0.13 }); tone(440, 0.1, { type: 'triangle', vol: 0.12, delay: 0.05 }); },
  step: function (v) { noiseBurst(0.06, { vol: 0.05 * (v || 1), freq: 500 + Math.random() * 300, q: 1.2 }); },
  jump: function () { tone(280, 0.18, { type: 'square', to: 620, vol: 0.09 }); },
  land: function () { noiseBurst(0.1, { vol: 0.12, freq: 260, q: 0.8 }); tone(110, 0.1, { to: 60, vol: 0.15 }); },
  shout: function (hi) {
    var k = pick(['a', 'a', 'e', 'o']); var f = (hi ? 330 : 210) + Math.random() * 120;
    voice({ f: f, dur: 1.0, formants: FORM[k], bend: 1.25 + Math.random() * 0.4, end: 0.7 + Math.random() * 0.5, vib: 7 + Math.random() * 6, vibAmt: 0.09, rasp: true, vol: 0.4 });
    voice({ f: f * 1.5, dur: 0.9, formants: FORM.a, bend: 1.3, end: 1.1, vib: 11, vibAmt: 0.12, vol: 0.12, delay: 0.05 });
  },
  laughBig: function () { for (var i = 0; i < 6; i++) voice({ f: 180 + i * 14, dur: 0.16, formants: FORM.a, bend: 1.1, end: 0.9, vibAmt: 0, vol: 0.3, delay: i * 0.19 }); },
  shutter: function (v) { noiseBurst(0.03, { vol: 0.18 * v, freq: 3500, q: 2 }); noiseBurst(0.05, { vol: 0.14 * v, freq: 2000, q: 2, delay: 0.07 }); },
  pop: function (p) { tone(520 * (p || 1), 0.09, { type: 'triangle', to: 900 * (p || 1), vol: 0.12 }); },
  coin: function () { tone(988, 0.08, { type: 'square', vol: 0.08 }); tone(1319, 0.25, { type: 'square', vol: 0.08, delay: 0.07 }); },
  fanfare: function () { var n = [72, 76, 79, 84, 79, 84]; for (var i = 0; i < n.length; i++) tone(mtof(n[i]), i === 5 ? 0.5 : 0.13, { type: 'square', vol: 0.1, delay: i * 0.1 }); },
  rankup: function () { var n = [60, 64, 67, 72, 76, 79, 84]; for (var i = 0; i < n.length; i++) { tone(mtof(n[i]), 0.3, { type: 'triangle', vol: 0.16, delay: i * 0.07 }); tone(mtof(n[i] + 12), 0.3, { type: 'square', vol: 0.04, delay: i * 0.07 }); } },
  whistle: function (v) { v = v == null ? 1 : v; var o = tone(2300, 0.5, { type: 'sine', vol: 0.16 * v, hold: 0.4 }); if (o) { var c = AU.ctx, l = c.createOscillator(), g = c.createGain(); l.frequency.value = 38; g.gain.value = 180; l.connect(g); g.connect(o.frequency); l.start(); l.stop(c.currentTime + 0.6); } noiseBurst(0.5, { vol: 0.04 * v, freq: 2400, q: 3 }); },
  honk: function (v) { v = v == null ? 1 : v; tone(392, 0.35, { type: 'square', vol: 0.08 * v, hold: 0.3 }); tone(494, 0.35, { type: 'square', vol: 0.08 * v, hold: 0.3 }); },
  splash: function () { noiseBurst(0.45, { vol: 0.22, freq: 900, to: 3000, q: 0.6 }); noiseBurst(0.2, { vol: 0.15, freq: 300, q: 0.8 }); },
  bell: function () { // shrine bell: jangly
    for (var i = 0; i < 5; i++) { var f = 900 + Math.random() * 1600; tone(f, 0.5, { type: 'triangle', vol: 0.07, delay: i * 0.035 }); tone(f * 2.76, 0.3, { type: 'sine', vol: 0.04, delay: i * 0.035 }); }
    noiseBurst(0.12, { vol: 0.08, freq: 3000, q: 1.5 });
  },
  kick: function (v) { v = v == null ? 1 : v; tone(160, 0.1, { to: 70, vol: 0.2 * v }); noiseBurst(0.05, { vol: 0.1 * v, freq: 1200, q: 1 }); },
  can: function (v) { v = v == null ? 1 : v; tone(1400 + Math.random() * 500, 0.12, { type: 'square', vol: 0.05 * v }); tone(2300 + Math.random() * 500, 0.08, { type: 'triangle', vol: 0.05 * v, delay: 0.02 }); },
  bonk: function () { tone(220, 0.22, { type: 'triangle', to: 90, vol: 0.3 }); noiseBurst(0.08, { vol: 0.2, freq: 700, q: 1 }); },
  flap: function (v) { for (var i = 0; i < 5; i++) noiseBurst(0.05, { vol: 0.1 * (v == null ? 1 : v), freq: 1400, q: 1.5, delay: i * 0.07 + Math.random() * 0.02 }); },
  coo: function (v) { tone(520, 0.14, { to: 420, vol: 0.05 * v, type: 'sine' }); tone(470, 0.2, { to: 380, vol: 0.05 * v, type: 'sine', delay: 0.16 }); },
  gasp: function (v, p) { voice({ f: 300 * (p || 1), dur: 0.22, formants: FORM.e, bend: 1.6, end: 1.7, vibAmt: 0, vol: 0.2 * v }); },
  scream: function (v, p) { voice({ f: 520 * (p || 1), dur: 0.55, formants: FORM.a, bend: 1.3, end: 0.9, vib: 14, vibAmt: 0.05, vol: 0.2 * v }); },
  laugh: function (v, p) { for (var i = 0; i < 4; i++) voice({ f: (340 - i * 22) * (p || 1), dur: 0.11, formants: FORM.a, bend: 1.05, end: 0.9, vibAmt: 0, vol: 0.16 * v, delay: i * 0.13 }); },
  grumble: function (v) { for (var i = 0; i < 3; i++) voice({ f: 120 + Math.random() * 30, dur: 0.16, formants: FORM.o, bend: 1.1, end: 0.8, vibAmt: 0, vol: 0.2 * v, delay: i * 0.2 }); },
  talk: function (v, p) { for (var i = 0; i < 3; i++) voice({ f: (230 + Math.random() * 90) * (p || 1), dur: 0.08, formants: FORM[pick(['a', 'e', 'i', 'o', 'u'])], bend: 1, end: 1, vibAmt: 0, vol: 0.12 * v, delay: i * 0.09 }); },
  clap: function (v) { for (var i = 0; i < 4; i++) noiseBurst(0.04, { vol: 0.14 * v, freq: 1800, q: 1.2, delay: i * 0.16 }); },
  swoosh: function () { noiseBurst(0.3, { vol: 0.12, freq: 500, to: 2500, q: 1.2 }); },
  slide: function () { noiseBurst(0.7, { vol: 0.14, freq: 1800, to: 500, q: 0.9 }); },
  dizzy: function () { tone(900, 0.6, { type: 'sine', to: 300, vol: 0.1 }); tone(1100, 0.6, { type: 'sine', to: 400, vol: 0.08, delay: 0.1 }); },
  fail: function () { tone(330, 0.2, { type: 'sawtooth', vol: 0.1 }); tone(262, 0.2, { type: 'sawtooth', vol: 0.1, delay: 0.2 }); tone(196, 0.5, { type: 'sawtooth', vol: 0.1, delay: 0.4 }); },
  success: function () { tone(523, 0.12, { type: 'square', vol: 0.1 }); tone(659, 0.12, { type: 'square', vol: 0.1, delay: 0.1 }); tone(784, 0.3, { type: 'square', vol: 0.1, delay: 0.2 }); },
  siren: function () { tone(650, 0.4, { type: 'square', vol: 0.06, hold: 0.35 }); tone(480, 0.4, { type: 'square', vol: 0.06, hold: 0.35, delay: 0.4 }); },
  wear: function () { tone(300, 0.1, { type: 'triangle', to: 600, vol: 0.14 }); noiseBurst(0.08, { vol: 0.08, freq: 900 }); },
  thump: function () { tone(90, 0.18, { to: 50, vol: 0.3 }); },
  wing: function () { noiseBurst(0.12, { vol: 0.12, freq: 700, to: 1500, q: 1 }); },
  chime: function () { // evening chime (original little tune)
    var n = [67, 64, 67, 72, 71, 67, 69, 67], t = 0;
    for (var i = 0; i < n.length; i++) { tone(mtof(n[i]), 1.1, { type: 'sine', vol: 0.13, delay: t }); tone(mtof(n[i]) * 2, 0.8, { type: 'sine', vol: 0.03, delay: t }); t += (i % 4 === 3) ? 0.9 : 0.45; }
  },
  creak: function () { tone(180, 0.25, { type: 'sawtooth', to: 240, vol: 0.04 }); },
  combo: function (n) { tone(mtof(72 + Math.min(n, 12)), 0.12, { type: 'square', vol: 0.09 }); tone(mtof(79 + Math.min(n, 12)), 0.16, { type: 'square', vol: 0.07, delay: 0.06 }); }
};

// ---- BGM: tiny step sequencer -------------------------------------------------
// melody entries: [step(16th), midi note, length in steps]
var SONGS = {
  town: {
    bpm: 124, bars: 8, chords: [[48, 0], [48, 0], [53, 0], [55, 0], [57, 1], [53, 0], [48, 0], [55, 0]],
    mel: [
      [0, 76, 2], [2, 79, 2], [4, 76, 2], [6, 72, 2], [8, 74, 1], [9, 76, 3], [12, 67, 3],
      [16, 72, 2], [18, 72, 1], [19, 74, 1], [20, 76, 2], [22, 79, 2], [24, 81, 2], [26, 79, 2], [28, 76, 3],
      [32, 77, 2], [34, 81, 2], [36, 77, 2], [38, 72, 2], [40, 74, 1], [41, 77, 3], [44, 69, 3],
      [48, 79, 2], [50, 77, 2], [52, 74, 2], [54, 71, 2], [56, 67, 1], [57, 69, 1], [58, 71, 1], [59, 74, 1], [60, 79, 3],
      [64, 81, 2], [66, 76, 2], [68, 81, 2], [70, 76, 2], [72, 84, 2], [74, 83, 2], [76, 81, 3],
      [80, 77, 1], [81, 79, 1], [82, 81, 2], [84, 84, 2], [86, 81, 2], [88, 77, 4], [92, 72, 3],
      [96, 76, 3], [99, 79, 3], [102, 84, 2], [104, 83, 2], [106, 79, 2], [108, 76, 2], [110, 74, 2],
      [112, 74, 2], [114, 67, 2], [116, 71, 2], [118, 74, 2], [120, 79, 4], [126, 67, 2]
    ]
  },
  chase: {
    bpm: 172, bars: 4, chords: [[45, 1], [45, 1], [41, 0], [40, 0]], arp: true,
    mel: [[0, 81, 2], [3, 84, 2], [6, 88, 2], [8, 86, 2], [11, 84, 2], [14, 81, 2], [16, 81, 2], [19, 84, 2], [22, 88, 2], [24, 91, 2], [26, 88, 2], [28, 86, 4],
      [32, 84, 2], [35, 81, 2], [38, 77, 2], [40, 84, 2], [43, 81, 2], [46, 77, 2], [48, 83, 2], [51, 80, 2], [54, 76, 2], [56, 80, 2], [58, 83, 2], [60, 88, 4]]
  },
  title: { bpm: 100, bars: 8, soft: true },
  result: { bpm: 88, bars: 8, soft: true }
};
SONGS.title.chords = SONGS.result.chords = SONGS.town.chords;
SONGS.title.mel = SONGS.result.mel = SONGS.town.mel;
(function () { for (var k in SONGS) { var s = SONGS[k], m = {}; for (var i = 0; i < s.mel.length; i++) m[s.mel[i][0]] = s.mel[i]; s.melMap = m; } })();

function setSong(name) { AU.wantSong = name; }
function audioUpdate() {
  if (!AU.on) return;
  var c = AU.ctx;
  if (AU.wantSong !== AU.songName) {
    AU.songName = AU.wantSong; AU.song = SONGS[AU.songName] || null; AU.step = 0; AU.nextT = c.currentTime + 0.08;
  }
  var s = AU.song; if (!s) return;
  if (AU.nextT < c.currentTime - 0.5) AU.nextT = c.currentTime + 0.05; // tab was in background
  var sd = 60 / s.bpm / 4, total = s.bars * 16;
  while (AU.nextT < c.currentTime + 0.2) {
    var st = AU.step % total, bar = Math.floor(st / 16), b = st % 16, ch = s.chords[bar], t = AU.nextT, D = AU.bgmG;
    var root = ch[0], third = ch[1] ? 3 : 4;
    if (s.arp) { // chase: driving eighth-note bass + arpeggio
      if (b % 2 === 0) tone(mtof(root - 12 + (b % 8 === 6 ? 7 : 0)), sd * 1.8, { type: 'sawtooth', vol: 0.16, t: t, dest: D });
      var ar = [0, third, 7, 12, 7, third, 12, 7][b % 8];
      tone(mtof(root + 12 + ar), sd * 0.9, { type: 'square', vol: 0.045, t: t, dest: D });
      if (b % 8 === 0) { tone(150, 0.12, { to: 50, vol: 0.3, t: t, dest: D }); }
      if (b % 8 === 4) noiseBurst(0.1, { vol: 0.14, freq: 1800, q: 0.8, t: t, dest: D });
      if (b % 2 === 1) noiseBurst(0.03, { vol: 0.05, freq: 7000, q: 1, t: t, dest: D });
    } else { // oom-pah
      if (b % 8 === 0) tone(mtof(root - 12), sd * 3, { type: 'triangle', vol: 0.3, t: t, dest: D });
      if (b % 8 === 4) tone(mtof(root - 5), sd * 3, { type: 'triangle', vol: 0.26, t: t, dest: D });
      if (b % 4 === 2) {
        tone(mtof(root + 12), sd * 1.2, { type: 'square', vol: 0.03, t: t, dest: D });
        tone(mtof(root + 12 + third), sd * 1.2, { type: 'square', vol: 0.03, t: t, dest: D });
        tone(mtof(root + 19), sd * 1.2, { type: 'square', vol: 0.03, t: t, dest: D });
      }
      if (!s.soft) {
        if (b % 8 === 0) tone(140, 0.12, { to: 50, vol: 0.22, t: t, dest: D });
        if (b % 8 === 4) noiseBurst(0.08, { vol: 0.08, freq: 1700, q: 0.8, t: t, dest: D });
        if (b % 4 === 2) noiseBurst(0.03, { vol: 0.035, freq: 6500, q: 1, t: t, dest: D });
      }
    }
    var m = s.melMap[st];
    if (m) {
      var len = m[2] * sd * 0.95, f = mtof(m[1]);
      tone(f, Math.max(len, 0.12), { type: s.arp ? 'sawtooth' : 'square', vol: s.arp ? 0.07 : (s.soft ? 0.05 : 0.065), t: t, dest: D });
      tone(f * 2, Math.max(len * 0.6, 0.08), { type: 'sine', vol: 0.03, t: t, dest: D });
    }
    AU.step++; AU.nextT += sd;
  }
}
