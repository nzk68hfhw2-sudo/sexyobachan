// =============================================================================
// Procedural music (all original; the yubikiri warabe-uta melody is traditional)
// Tracks: title / salon_a / salon_b / salon_night / strange / ending + jingles
// Files in BGM_FILES override a track when present (m4a in /audio).
// =============================================================================
var MUSIC = {
  cur: null, tracks: {}, files: {}, fileChecked: {}, detuneC: 0, wobble: 1, sched: null, lookahead: 0.25,
  init: function () {
    var ctx = AUD.ctx;
    MUSIC.input = ctx.createGain();
    // tape wobble: modulated delay line
    var dl = ctx.createDelay(0.05); dl.delayTime.value = 0.012;
    var l1 = ctx.createOscillator(); l1.frequency.value = 0.55; var g1 = ctx.createGain(); g1.gain.value = 0.0016; l1.connect(g1); g1.connect(dl.delayTime); l1.start();
    var l2 = ctx.createOscillator(); l2.frequency.value = 6.3; var g2 = ctx.createGain(); g2.gain.value = 0.00012; l2.connect(g2); g2.connect(dl.delayTime); l2.start();
    MUSIC.wobG = g1;
    MUSIC.lp = flt(ctx, 'lowpass', 9000, 0.5);
    MUSIC.input.connect(dl); dl.connect(MUSIC.lp); MUSIC.lp.connect(AUD.bgm);
    var rs = ctx.createGain(); rs.gain.value = 0.32; MUSIC.lp.connect(rs); rs.connect(AUD.sendRoom);
    MUSIC.darkSend = ctx.createGain(); MUSIC.darkSend.gain.value = 0; MUSIC.lp.connect(MUSIC.darkSend); MUSIC.darkSend.connect(AUD.sendDark);
    // vinyl crackle bus
    var cr = ctx.createBufferSource(); cr.buffer = crackleBuf(ctx); cr.loop = true; MUSIC.crG = ctx.createGain(); MUSIC.crG.gain.value = 0; cr.connect(MUSIC.crG); MUSIC.crG.connect(AUD.bgm); cr.start();
    MUSIC.sched = setInterval(MUSIC.pump, 30);
    MUSIC.checkFiles();
    if (MUSIC.pending) { var p = MUSIC.pending; MUSIC.pending = null; MUSIC.play(p.name, p.o); }
  },
  checkFiles: function () {
    Object.keys(BGM_FILES).forEach(function (k) {
      if (MUSIC.fileChecked[k]) return; MUSIC.fileChecked[k] = 1;
      try {
        fetch(assetURL(BGM_FILES[k]), { cache: 'force-cache' }).then(function (r) {
          var ct = (r.headers.get('content-type') || '').toLowerCase();
          if (!r.ok || ct.indexOf('html') >= 0 || ct.indexOf('text') >= 0) return null;
          return r.arrayBuffer();
        }).then(function (ab) {
          if (!ab || ab.byteLength < 1000) return;
          AUD.ctx.decodeAudioData(ab, function (b) { MUSIC.files[k] = b; if (MUSIC.cur && MUSIC.cur.name === k && !MUSIC.cur.file) MUSIC.play(k, { fade: 1.5, force: true }); }, function () { });
        }).catch(function () { });
      } catch (e) { }
    });
  },
  play: function (name, o) {
    o = o || {};
    if (!AUD.ready || !MUSIC.input) { MUSIC.pending = { name: name, o: o }; return; }
    if (MUSIC.cur && MUSIC.cur.name === name && !o.force && !MUSIC.cur.stopping) return;
    var ctx = AUD.ctx, t = ctx.currentTime, fade = o.fade == null ? 1.2 : o.fade;
    MUSIC.stop({ fade: o.hard ? 0.02 : fade });
    var g = ctx.createGain(); g.gain.value = 0.0001; g.connect(MUSIC.input);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + Math.max(0.05, fade));
    var T = TRACKS[name];
    var st = { name: name, g: g, bar: 0, next: t + 0.1, R: rng(o.seed || (Date.now() & 0xffff)), T: T, vars: {} };
    if (MUSIC.files[name]) {
      var s = ctx.createBufferSource(); s.buffer = MUSIC.files[name]; s.loop = name !== 'result'; s.connect(g); s.start(t + 0.05); st.file = s;
    }
    if (T) { MUSIC.lp.frequency.setTargetAtTime(T.lp || 9000, t, 0.3); MUSIC.crG.gain.setTargetAtTime((T.crackle || 0) * 0.05, t, 0.5); MUSIC.wobG.gain.setTargetAtTime(0.0016 * (T.wob == null ? 1 : T.wob) * MUSIC.wobble, t, 0.5); }
    MUSIC.cur = st;
  },
  stop: function (o) {
    o = o || {}; var st = MUSIC.cur; if (!st) return; var ctx = AUD.ctx; if (!ctx) return;
    var t = ctx.currentTime, f = o.fade == null ? 1 : o.fade;
    st.stopping = true;
    st.g.gain.cancelScheduledValues(t); st.g.gain.setValueAtTime(Math.max(0.0001, st.g.gain.value), t); st.g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.02, f));
    if (st.file) try { st.file.stop(t + f + 0.05); } catch (e) { }
    var gg = st.g; setTimeout(function () { try { gg.disconnect(); } catch (e) { } }, (f + 0.5) * 1000);
    MUSIC.cur = null;
    MUSIC.crG.gain.setTargetAtTime(0, t, 0.3);
  },
  // horror omen: pitch sag & wobble (works for files too, via playbackRate)
  setDetune: function (cents, wob) {
    MUSIC.detuneC = cents; if (!AUD.ctx) return; var t = AUD.ctx.currentTime;
    if (MUSIC.cur && MUSIC.cur.file) MUSIC.cur.file.playbackRate.setTargetAtTime(Math.pow(2, cents / 1200), t, 0.8);
    MUSIC.wobG.gain.setTargetAtTime(0.0016 * (wob || 1), t, 0.5);
    MUSIC.darkSend.gain.setTargetAtTime(cents < -50 ? 0.5 : 0, t, 0.5);
    MUSIC.lp.frequency.setTargetAtTime(cents < -50 ? 2500 : ((MUSIC.cur && MUSIC.cur.T && MUSIC.cur.T.lp) || 9000), t, 0.6);
  },
  jingle: function (name) {
    if (!AUD.ready || !MUSIC.input) return;
    var J = JINGLES[name]; if (!J) return;
    var ctx = AUD.ctx, t = ctx.currentTime + 0.05, g = ctx.createGain(); g.gain.value = 0.9; g.connect(AUD.bgmDuck);
    var rs = ctx.createGain(); rs.gain.value = 0.3; g.connect(rs); rs.connect(AUD.sendRoom);
    J(t, g);
  },
  pump: function () {
    var st = MUSIC.cur; if (!st || !st.T || st.file || st.stopping) return;
    var ctx = AUD.ctx, T = st.T;
    if (ctx.state !== 'running') return;
    var spb = 60 / T.bpm, barDur = spb * (T.beats || 4);
    if (st.next < ctx.currentTime - 0.5) st.next = ctx.currentTime + 0.05; // recover from stalls
    while (st.next < ctx.currentTime + MUSIC.lookahead) {
      if (T.end && st.bar >= T.end) { st.stopping = true; return; }
      var evs = T.bar(st.bar, st.R, st);
      for (var i = 0; i < evs.length; i++) {
        var e = evs[i], beat = e[0];
        if (T.swing && Math.abs(beat * 2 - Math.round(beat * 2)) < 1e-3 && Math.round(beat * 2) % 2 === 1) beat += T.swing * 0.5;
        var tt = st.next + beat * spb;
        try { playInst(e[1], e[2], tt, e[3] * spb, e[4] == null ? 0.7 : e[4], st.g, T); } catch (er) { }
      }
      st.next += barDur; st.bar++;
    }
  }
};
function crackleBuf(ctx) {
  var sr = ctx.sampleRate, n = sr * 3, b = ctx.createBuffer(2, n, sr);
  for (var c = 0; c < 2; c++) { var d = b.getChannelData(c), lp = 0; for (var i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.08; d[i] = lp * 0.25; if (Math.random() < 0.0004) { var a = (Math.random() * 0.8 + 0.2) * (Math.random() < 0.5 ? -1 : 1); for (var k = 0; k < 30 && i + k < n; k++) d[i + k] += a * Math.exp(-k / 4); } } }
  return b;
}
function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
// ---- instruments ------------------------------------------------------------------------
function playInst(inst, note, t, dur, vel, out, T) {
  var ctx = AUD.ctx, det = MUSIC.detuneC + (T && T.detune ? (Math.random() - 0.5) * T.detune : 0);
  var f = mtof(note) * Math.pow(2, det / 1200);
  var g, o, o2, m, mg, fl;
  switch (inst) {
    case 'ep': // FM electric piano
      g = ctx.createGain(); g.connect(out);
      o = ctx.createOscillator(); o.frequency.value = f; m = ctx.createOscillator(); m.frequency.value = f; mg = ctx.createGain(); mg.gain.setValueAtTime(f * 1.6 * vel, t); mg.gain.exponentialRampToValueAtTime(f * 0.1, t + 0.6);
      m.connect(mg); mg.connect(o.frequency);
      var tine = ctx.createOscillator(); tine.frequency.value = f * 4.0; var tg = ctx.createGain(); tg.gain.setValueAtTime(0.05 * vel, t); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); tine.connect(tg); tg.connect(g);
      o.connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * vel, t + 0.006); g.gain.exponentialRampToValueAtTime(0.05 * vel, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.6, dur) + 0.6);
      var e = t + Math.max(0.6, dur) + 0.7; o.start(t); m.start(t); tine.start(t); o.stop(e); m.stop(e); tine.stop(t + 0.3); break;
    case 'pad':
      g = ctx.createGain(); fl = flt(ctx, 'lowpass', 1100, 0.6, g); g.connect(out);
      [-7, 7].forEach(function (c) { var x = ctx.createOscillator(); x.type = 'sawtooth'; x.frequency.value = f * Math.pow(2, c / 1200); x.connect(fl); x.start(t); x.stop(t + dur + 1.3); });
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035 * vel, t + 0.5); g.gain.setValueAtTime(0.035 * vel, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.2); break;
    case 'bass':
      g = ctx.createGain(); fl = flt(ctx, 'lowpass', 520, 1.2, g); g.connect(out);
      o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(fl); o2 = ctx.createOscillator(); o2.frequency.value = f; o2.connect(g);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32 * vel, t + 0.012); g.gain.exponentialRampToValueAtTime(0.16 * vel, t + 0.25); g.gain.setValueAtTime(0.16 * vel, t + dur * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
      o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1); break;
    case 'pluck': case 'lead':
      g = ctx.createGain(); fl = flt(ctx, 'lowpass', 3000, inst === 'lead' ? 2 : 4, g); g.connect(out);
      o = ctx.createOscillator(); o.type = inst === 'lead' ? 'square' : 'sawtooth'; o.frequency.value = f; o.connect(fl);
      if (inst === 'lead') { var vb = ctx.createOscillator(); vb.frequency.value = 5.5; var vbg = ctx.createGain(); vbg.gain.setValueAtTime(0, t); vbg.gain.linearRampToValueAtTime(f * 0.012, t + 0.25); vb.connect(vbg); vbg.connect(o.frequency); vb.start(t); vb.stop(t + dur + 0.2); }
      fl.frequency.setValueAtTime(inst === 'lead' ? 2600 : 3800, t); fl.frequency.exponentialRampToValueAtTime(inst === 'lead' ? 1400 : 500, t + 0.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((inst === 'lead' ? 0.05 : 0.08) * vel, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + (inst === 'lead' ? dur + 0.1 : 0.45));
      o.start(t); o.stop(t + dur + 0.5); break;
    case 'bell': case 'mbox':
      g = ctx.createGain(); g.connect(out);
      var parts = inst === 'mbox' ? [[1, 1], [3.0, 0.3], [6.1, 0.12]] : [[1, 1], [2.76, 0.4], [5.4, 0.18], [8.9, 0.06]];
      var dec = inst === 'mbox' ? 1.4 : 0.9;
      parts.forEach(function (p, i) { var x = ctx.createOscillator(); x.frequency.value = f * p[0] * (1 + (Math.random() - 0.5) * 0.002); var xg = ctx.createGain(); xg.gain.setValueAtTime(0.0001, t); xg.gain.linearRampToValueAtTime(p[1] * 0.12 * vel, t + 0.003); xg.gain.exponentialRampToValueAtTime(0.0001, t + dec / (1 + i * 0.8)); x.connect(xg); xg.connect(g); x.start(t); x.stop(t + dec + 0.1); });
      break;
    case 'piano':
      g = ctx.createGain(); g.connect(out);
      [[1, 1, 2.2], [2, 0.35, 1.2], [3, 0.15, 0.7], [4.02, 0.06, 0.4]].forEach(function (p) { var x = ctx.createOscillator(); x.type = 'sine'; x.frequency.value = f * p[0]; var xg = ctx.createGain(); xg.gain.setValueAtTime(0.0001, t); xg.gain.linearRampToValueAtTime(p[1] * 0.13 * vel, t + 0.004); xg.gain.exponentialRampToValueAtTime(0.0001, t + p[2] * (note < 60 ? 1.6 : 1.1)); x.connect(xg); xg.connect(g); x.start(t); x.stop(t + 3); });
      break;
    case 'kick':
      g = ctx.createGain(); g.connect(out); o = ctx.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); o.connect(g);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.7 * vel, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.start(t); o.stop(t + 0.4); break;
    case 'snare': case 'clap': case 'hat': case 'ohat': case 'rim': case 'shaker':
      g = ctx.createGain(); g.connect(out);
      var nz = noiseSrc(ctx, 'white', 1); var hp;
      if (inst === 'hat' || inst === 'ohat' || inst === 'shaker') { hp = flt(ctx, 'highpass', inst === 'shaker' ? 5000 : 7500, 0.7); }
      else if (inst === 'rim') { hp = bp(ctx, 1700, 6); }
      else { hp = bp(ctx, inst === 'clap' ? 1400 : 1900, 0.8); }
      nz.connect(hp); hp.connect(g);
      var dd = inst === 'ohat' ? 0.28 : inst === 'hat' ? 0.05 : inst === 'shaker' ? 0.08 : inst === 'rim' ? 0.04 : 0.18;
      var amp = { snare: 0.28, clap: 0.3, hat: 0.07, ohat: 0.06, rim: 0.2, shaker: 0.05 }[inst] * vel;
      if (inst === 'clap') { [0, 0.012, 0.024].forEach(function (k) { g.gain.setValueAtTime(amp, t + k); g.gain.exponentialRampToValueAtTime(amp * 0.2, t + k + 0.01); }); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); }
      else { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(amp, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dd); }
      nz.start(t, Math.random() * 0.5); nz.stop(t + dd + 0.05);
      if (inst === 'snare') { var tn = ctx.createOscillator(); tn.frequency.value = 190; var tng = ctx.createGain(); tng.gain.setValueAtTime(0.12 * vel, t); tng.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); tn.connect(tng); tng.connect(out); tn.start(t); tn.stop(t + 0.12); }
      break;
  }
}
// ---- composition helpers -------------------------------------------------------------
function chordEv(ch, t, d, inst, vel, spread) { return ch.map(function (n, i) { return [t + (spread ? i * spread : 0), inst, n, d, vel]; }); }
function scaleNotes(root, kind) { var iv = kind === 'minor' ? [0, 2, 3, 5, 7, 8, 10] : kind === 'penta' ? [0, 2, 4, 7, 9] : [0, 2, 4, 5, 7, 9, 11]; var out = []; for (var o = -2; o < 4; o++) iv.forEach(function (x) { out.push(root + o * 12 + x); }); return out; }
function nearestIn(list, n) { var b = list[0]; list.forEach(function (x) { if (Math.abs(x - n) < Math.abs(b - n)) b = x; }); return b; }
function motif(R, len, density) {
  // rhythmic skeleton: positions in 8ths over 'len' beats with degrees
  var m = []; for (var s = 0; s < len * 2; s++) if (R() < density || s === 0) m.push({ s: s / 2, deg: Math.floor(R() * 5) - 1, d: R() < 0.3 ? 1 : 0.5 });
  return m;
}
function melodyFrom(mot, chord, scale, base, vel, inst, shift) {
  return mot.map(function (x) { var target = base + (x.deg + (shift || 0)) * 2; var n = (x.s % 1 === 0) ? nearestIn(chord.map(function (c) { var k = c; while (k < target - 6) k += 12; while (k > target + 6) k -= 12; return k; }), target) : nearestIn(scale, target); return [x.s, inst, n, x.d, vel * (x.s % 1 === 0 ? 1 : 0.8)]; });
}
function lofiDrums(R, v, half) {
  var E = [];
  E.push([0, 'kick', 0, 0.2, 0.9]); E.push([v === 1 ? 1.5 : 2.5, 'kick', 0, 0.2, 0.7]); if (R() < 0.4) E.push([3.5, 'kick', 0, 0.2, 0.5]);
  E.push([1, half ? 'rim' : 'snare', 0, 0.2, 0.8]); E.push([3, 'snare', 0, 0.2, 0.85]); if (R() < 0.3) E.push([3.75, 'snare', 0, 0.1, 0.25]);
  for (var i = 0; i < 8; i++) E.push([i / 2, i === 7 && R() < 0.3 ? 'ohat' : 'hat', 0, 0.1, (i % 2 ? 0.55 : 0.85) * (0.8 + R() * 0.3)]);
  return E;
}
var YUBI = [ // yubikiri melody (traditional): [beat, midi-offset from G, dur]
  [0, 0, 0.5], [0.5, 0, 0.5], [1, 0, 0.5], [1.5, 2, 0.5], [2, 0, 1], [3, -3, 1],
  [4, 0, 0.5], [4.5, 0, 0.5], [5, 0, 0.5], [5.5, 2, 0.5], [6, 0, 0.5], [6.5, -3, 1.5],
  [8, 0, 0.5], [8.5, 2, 0.5], [9, 0, 1], [10, -3, 2],
  [12, -5, 1], [13, -3, 1], [14, 0, 2],
  [16, 0, 0.5], [16.5, 2, 0.5], [17, 0, 0.5], [17.5, -3, 0.5], [18, -5, 2.5]
];
var TRACKS = {
  title: { bpm: 120, lp: 12000, crackle: 0, wob: 0.4, beats: 4,
    bar: function (b, R, st) {
      var prog = [[60, 64, 67, 71], [55, 59, 62, 66], [57, 60, 64, 67], [53, 57, 60, 64]], ch = prog[b % 4], E = [];
      var root = ch[0] - 12;
      [0, 1, 2, 3].forEach(function (q) { E.push([q, 'bass', root, 0.45, 0.8]); E.push([q + 0.5, 'bass', root + 12, 0.3, 0.55]); });
      E.push([0, 'kick', 0, 0.2, 0.9], [1, 'clap', 0, 0.2, 0.8], [2, 'kick', 0, 0.2, 0.9], [3, 'clap', 0, 0.2, 0.8]); if (b % 2) E.push([2.5, 'kick', 0, 0.2, 0.6]);
      for (var i = 0; i < 8; i++) E.push([i / 2, 'shaker', 0, 0.1, i % 2 ? 0.9 : 0.5]);
      for (var i = 0; i < 4; i++) E = E.concat(chordEv(ch.slice(1).map(function (n) { return n + 12; }), i + 0.5, 0.25, 'pluck', 0.5));
      if (!st.vars.mA) { st.vars.mA = motif(rng(11), 4, 0.55); st.vars.mB = motif(rng(23), 4, 0.6); }
      var sec = Math.floor(b / 4) % 4, mot = sec === 2 ? st.vars.mB : st.vars.mA;
      if (b >= 4 || R() < 1) E = E.concat(melodyFrom(mot, ch, scaleNotes(60, 'major'), 79, 0.8, 'lead', (b % 4 === 3) ? 1 : 0));
      if (b % 4 === 0) E.push([0, 'bell', 84, 1, 0.5], [0.75, 'bell', 88, 1, 0.4]);
      return E;
    } },
  salon_a: { bpm: 88, swing: 0.18, lp: 5600, crackle: 1, wob: 1, beats: 4,
    bar: function (b, R, st) {
      var prog = [[58, 62, 65, 69], [57, 60, 64, 67], [55, 58, 62, 65, 69], [60, 64, 70, 74]], ch = prog[b % 4], E = [];
      E = E.concat(chordEv(ch, 0, 1.6, 'ep', 0.55, 0.02)); E = E.concat(chordEv(ch.slice(1), 2.5, 1.2, 'ep', 0.4, 0.015));
      var r = ch[0] - 24; E.push([0, 'bass', r, 1.4, 0.9], [1.5, 'bass', r + 7, 0.5, 0.6], [2.5, 'bass', r + 12, 0.9, 0.7], [3.5, 'bass', r + 10, 0.4, 0.5]);
      E = E.concat(lofiDrums(R, b % 4 === 3 ? 1 : 0, b % 8 < 2));
      if (!st.vars.mA) { st.vars.mA = motif(rng(3 + (st.R() * 99 | 0)), 4, 0.35); st.vars.mB = motif(rng(7 + (st.R() * 99 | 0)), 4, 0.42); }
      var sec = Math.floor(b / 8) % 3; if (b % 8 >= 2) { var mot = (sec === 1 && b % 8 >= 4) ? st.vars.mB : st.vars.mA; E = E.concat(melodyFrom(mot, ch, scaleNotes(53, 'major'), 77, 0.55, 'bell')); }
      if (b % 16 === 15) { st.vars.mA = motif(rng((st.R() * 999) | 0), 4, 0.35); }
      if (b % 8 === 0) E.push([0, 'pad', ch[1] + 12, 3.8, 0.6], [0, 'pad', ch[3] + 12, 3.8, 0.6]);
      return E;
    } },
  salon_b: { bpm: 92, swing: 0.14, lp: 6000, crackle: 1, wob: 0.9, beats: 4,
    bar: function (b, R, st) {
      var prog = [[62, 65, 69, 72, 76], [55, 59, 65, 69], [60, 64, 67, 71, 74], [57, 61, 64, 67, 70]], ch = prog[b % 4], E = [];
      [0, 0.75, 1.5, 2.5, 3.25].forEach(function (p, i) { if (i === 0 || R() < 0.75) E = E.concat(chordEv(ch.slice(1, 4), p, 0.5, 'ep', i ? 0.38 : 0.55, 0.01)); });
      var r = ch[0] - 24; E.push([0, 'bass', r, 0.7, 0.9], [0.75, 'bass', r, 0.3, 0.5], [2, 'bass', r + 7, 0.7, 0.75], [3, 'bass', r + 5, 0.5, 0.6], [3.5, 'bass', r + 4, 0.4, 0.5]);
      E = E.concat(lofiDrums(R, b % 2, false));
      if (!st.vars.mA) { st.vars.mA = motif(rng(41 + (st.R() * 99 | 0)), 4, 0.4); st.vars.mB = motif(rng(57 + (st.R() * 99 | 0)), 4, 0.3); }
      if (b % 8 >= 4) E = E.concat(melodyFrom(b % 16 >= 12 ? st.vars.mB : st.vars.mA, ch, scaleNotes(60, 'major'), 76, 0.5, 'pluck'));
      if (b % 16 === 15) st.vars.mB = motif(rng((st.R() * 999) | 0), 4, 0.35);
      if (b % 4 === 0) E.push([0, 'pad', ch[2] + 12, 3.9, 0.5]);
      return E;
    } },
  salon_night: { bpm: 70, swing: 0.1, lp: 3800, crackle: 1.4, wob: 2.2, detune: 18, beats: 4,
    bar: function (b, R, st) {
      var prog = [[57, 60, 64, 71], [53, 57, 60, 64], [50, 53, 57, 60], [52, 56, 59, 62]], ch = prog[b % 4], E = [];
      E = E.concat(chordEv(ch, 0, 3.6, 'ep', 0.42, 0.06));
      E.push([0, 'bass', ch[0] - 24, 3.5, 0.7]);
      E.push([0, 'kick', 0, 0.2, 0.55], [2.5, 'kick', 0, 0.2, 0.35], [2, 'rim', 0, 0.1, 0.5]);
      for (var i = 0; i < 4; i++) E.push([i + 0.5, 'hat', 0, 0.1, 0.35]);
      if (b % 4 === 2) { var sc = scaleNotes(57, 'minor'); for (var k = 0; k < 3; k++) E.push([1 + k * 0.75, 'bell', nearestIn(sc, 76 - k * 3), 0.7, 0.35]); }
      if (b % 8 === 0) E.push([0, 'pad', ch[0] + 12, 7.5, 0.5], [0, 'pad', ch[2] + 12, 7.5, 0.4]);
      return E;
    } },
  strange: { bpm: 64, lp: 2600, crackle: 0.6, wob: 3.5, detune: 45, beats: 4, end: 7,
    bar: function (b, R) {
      // distant detuned music box playing yubikiri, then silence
      var E = []; var base = 67 - 3;
      YUBI.forEach(function (n) { var bb = Math.floor(n[0] / 4); if (bb !== b) return; if (R() < 0.08) return; E.push([n[0] - bb * 4, 'mbox', base + n[1] + 12, n[2], 0.55]); });
      if (b === 0) E.push([0, 'pad', 43, 14, 0.5], [0, 'pad', 44, 14, 0.35]);
      return E;
    } },
  ending: { bpm: 66, lp: 7000, crackle: 0.5, wob: 0.6, beats: 4,
    bar: function (b, R) {
      var prog = [[55, 59, 62], [52, 55, 59], [48, 52, 55, 59], [50, 54, 57]], ch = prog[b % 4], E = [];
      E = E.concat(chordEv(ch, 0, 3.6, 'piano', 0.5, 0.08)); E.push([0, 'piano', ch[0] - 12, 3.6, 0.55]);
      var bars = 5; var bb = b % bars;
      YUBI.forEach(function (n) { var k = Math.floor(n[0] / 4); if (k !== bb) return; E.push([n[0] - k * 4, 'mbox', 67 + n[1] + 12, n[2], 0.5]); });
      return E;
    } }
};
var JINGLES = {
  happy: function (t, g) { var n = [72, 76, 79, 84, 88]; n.forEach(function (m, i) { playInst('bell', m, t + i * 0.09, 0.4, 0.9, g); }); [60, 64, 67, 72].forEach(function (m) { playInst('ep', m, t + 0.45, 1.5, 0.6, g); }); playInst('bell', 91, t + 0.6, 1, 0.6, g); },
  normal: function (t, g) { [72, 76, 79].forEach(function (m, i) { playInst('bell', m, t + i * 0.12, 0.4, 0.7, g); }); [60, 64, 67].forEach(function (m) { playInst('ep', m, t + 0.36, 1.2, 0.5, g); }); },
  sad: function (t, g) { [72, 69, 65, 64].forEach(function (m, i) { playInst('ep', m, t + i * 0.22, 0.6, 0.6, g); }); [53, 57, 60].forEach(function (m) { playInst('ep', m, t + 0.9, 1.6, 0.4, g); }); },
  photo: function (t, g) { [84, 88, 91, 96].forEach(function (m, i) { playInst('bell', m, t + i * 0.06, 0.3, 0.7, g); }); },
  day: function (t, g) { [67, 72, 76, 79, 84].forEach(function (m, i) { playInst('mbox', m, t + i * 0.16, 0.6, 0.8, g); }); },
  shop: function (t, g) { [76, 79, 84].forEach(function (m, i) { playInst('bell', m, t + i * 0.08, 0.3, 0.8, g); }); },
  yubi: function (t, g) { YUBI.forEach(function (n) { playInst('mbox', 67 + n[1] + 12, t + n[0] * 0.42, n[2] * 0.42, 0.6, g); }); }
};
