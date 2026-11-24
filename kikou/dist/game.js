/*! 奇行シミュレーター3D — game.js (single-file build). See source.txt */
(function(){
"use strict";

// ===== 00_boot.js =====
// ---------------------------------------------------------------------------
// 奇行シミュレーター3D
// 画像・音声ファイルは一切使わない（テクスチャも音もすべてコードで生成）。
// 必要な外部ファイルは three.js (cdnjs r128) と Google Fonts だけ。
// ---------------------------------------------------------------------------
var THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
var GAME_VERSION = '1.0.0';
var TEST_MODE = /[?&]kktest/.test(location.search);

var ROOT, UI, CANVAS_HOST;

// ---- diagnostics overlay --------------------------------------------------
function showFatal(title, detail) {
  try {
    var d = document.getElementById('kk-fatal');
    if (!d) {
      d = document.createElement('div'); d.id = 'kk-fatal';
      d.style.cssText = 'position:fixed;left:16px;right:16px;top:calc(env(safe-area-inset-top,0px) + 120px);z-index:2147483647;background:#1a0606;color:#ffdede;border:2px solid #c22;padding:14px;font:13px/1.5 monospace;white-space:pre-wrap;border-radius:6px;max-height:60vh;overflow:auto;';
      (document.body || document.documentElement).appendChild(d);
    }
    d.textContent = '[奇行シミュレーター3D] ' + title + '\n' + (detail || '') + '\n\nUA: ' + navigator.userAgent;
  } catch (e) {}
}
var BOOT_ERRORS = [];
window.addEventListener('error', function (e) {
  var msg = (e && e.message) || 'error';
  BOOT_ERRORS.push(msg + ' @' + (e.lineno || ''));
  if (!window.__kkReady) showFatal('起動中にエラーが起きました', msg + '\n' + (e.filename || '') + ':' + (e.lineno || ''));
});

// ---- page setup -----------------------------------------------------------
function setupPage() {
  var head = document.head || document.getElementsByTagName('head')[0] || document.documentElement;
  try {
    var vp = document.querySelector('meta[name=viewport]');
    if (!vp) { vp = document.createElement('meta'); vp.name = 'viewport'; head.appendChild(vp); }
    vp.content = 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
  } catch (e) {}
  try {
    var pre = document.createElement('link'); pre.rel = 'preconnect'; pre.href = 'https://fonts.gstatic.com'; pre.crossOrigin = 'anonymous'; head.appendChild(pre);
    var lk = document.createElement('link'); lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=M+PLUS+Rounded+1c:wght@500;800&display=swap';
    head.appendChild(lk);
  } catch (e) {}

  var st = document.createElement('style'); st.id = 'kk-style'; st.textContent = BASE_CSS + '\n' + UI_CSS; head.appendChild(st);

  ROOT = document.createElement('div'); ROOT.id = 'kk-root';
  CANVAS_HOST = document.createElement('div'); CANVAS_HOST.id = 'kk-canvas';
  UI = document.createElement('div'); UI.id = 'kk-ui';
  ROOT.appendChild(CANVAS_HOST); ROOT.appendChild(UI);
  if (typeof window.KK_TOP_PAD === 'number') ROOT.style.setProperty('--top-safe', 'calc(env(safe-area-inset-top,0px) + ' + window.KK_TOP_PAD + 'px)');
  (document.body || document.documentElement).appendChild(ROOT);
  try { document.documentElement.classList.add('kk-lock'); document.body.classList.add('kk-lock'); } catch (e) {}

  // block page zoom / scroll / context menus / text selection
  var stop = function (e) { e.preventDefault(); };
  ['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu', 'selectstart', 'dragstart'].forEach(function (n) {
    ROOT.addEventListener(n, stop, { passive: false });
  });
  document.addEventListener('gesturestart', stop, { passive: false });
  ROOT.addEventListener('touchmove', function (e) { if (!(e.target.closest && e.target.closest('input'))) e.preventDefault(); }, { passive: false });
  var lastTouchEnd = 0;
  ROOT.addEventListener('touchend', function (e) {
    var t = Date.now();
    if (t - lastTouchEnd < 320 && !(e.target.closest && e.target.closest('input,select,.kk-scroll'))) e.preventDefault();
    lastTouchEnd = t;
  }, { passive: false });
}

var BASE_CSS = [
  'html.kk-lock,body.kk-lock{margin:0;padding:0;overflow:hidden;height:100%;background:#000;overscroll-behavior:none;}',
  '#kk-root{position:fixed;left:0;top:0;right:0;bottom:0;width:100%;height:100%;background:#9fd3ff;overflow:hidden;z-index:2147480000;',
  ' touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;',
  ' --top-safe:calc(env(safe-area-inset-top,0px) + 110px);--bot-safe:calc(env(safe-area-inset-bottom,0px) + 12px);',
  ' font-family:"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic",system-ui,sans-serif;font-weight:800;color:#fff;}',
  '#kk-root *{box-sizing:border-box;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;}',
  '#kk-canvas{position:absolute;left:0;top:0;right:0;bottom:0;}',
  '#kk-canvas canvas{display:block;width:100%;height:100%;touch-action:none;}',
  '#kk-ui{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;overflow:hidden;}',
  '#kk-ui .pe{pointer-events:auto;}'
].join('\n');

// ---- load three.js (cdnjs r128) ---------------------------------------------
var THREE;
function loadThree(cb) {
  if (window.THREE && window.THREE.REVISION === '128') { THREE = window.THREE; return cb(); }
  var prev = window.THREE;
  var s = document.createElement('script');
  s.src = THREE_URL; s.async = true; s.crossOrigin = 'anonymous';
  var to = setTimeout(function () { showFatal('three.js の読み込みがタイムアウトしました', THREE_URL); }, 20000);
  s.onload = function () {
    clearTimeout(to);
    THREE = window.THREE;
    if (prev && prev !== THREE) { window.THREE = prev; }
    if (!THREE) return showFatal('three.js を読み込めましたが THREE がありません', THREE_URL);
    cb();
  };
  s.onerror = function () { clearTimeout(to); showFatal('three.js を読み込めませんでした (cdnjs)', THREE_URL + '\nネット接続やブロック設定を確認してください。'); };
  (document.head || document.documentElement).appendChild(s);
}


// ===== 01_util.js =====
// ---- math / rng / storage helpers -------------------------------------------
var PI = Math.PI, TAU = Math.PI * 2;
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function damp(a, b, k, dt) { return lerp(a, b, 1 - Math.exp(-k * dt)); }
function angDiff(a, b) { var d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }
function dampAng(a, b, k, dt) { return a + angDiff(a, b) * (1 - Math.exp(-k * dt)); }
function dist2(ax, az, bx, bz) { var dx = ax - bx, dz = az - bz; return dx * dx + dz * dz; }
function now() { return performance.now() / 1000; }
function rnd(a, b) { return a + (b - a) * Math.random(); }
function rndi(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function chance(p) { return Math.random() < p; }
function fmt(n) { return Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

function makeRNG(seed) {
  var s = seed >>> 0 || 1;
  var r = function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.range = function (a, b) { return a + (b - a) * r(); };
  r.int = function (a, b) { return a + Math.floor(r() * (b - a + 1)); };
  r.pick = function (arr) { return arr[Math.floor(r() * arr.length)]; };
  r.chance = function (p) { return r() < p; };
  return r;
}
var WR = makeRNG(20261124); // seeded: the town looks the same every time

function hash2(x, y) { var h = x * 374761393 + y * 668265263; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) {
  var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  var a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

// ---- persistent save (all wrapped in try/catch) ----------------------------
var SAVE_KEY = 'kikou_sim3d_v1';
var SAVE = {
  totalKP: 0, bestDay: 0, days: 0, bestCombo: 0, arrests: 0, escapes: 0, talks: 0,
  zukan: {}, seenActs: {}, hat: 'none', hats: { none: 1 }, tutDone: 0, rankSeen: 0,
  settings: { bgm: 0.6, sfx: 0.9, sens: 1.0, quality: 'AUTO', invertY: false }
};
function loadSave() {
  try {
    var t = window.localStorage && localStorage.getItem(SAVE_KEY);
    if (t) {
      var o = JSON.parse(t);
      for (var k in o) if (k !== 'settings') SAVE[k] = o[k];
      if (o.settings) for (var s in o.settings) SAVE.settings[s] = o.settings[s];
    }
  } catch (e) {}
}
function writeSave() { try { if (window.localStorage) localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) {} }
function resetSave() {
  var st = SAVE.settings;
  SAVE = { totalKP: 0, bestDay: 0, days: 0, bestCombo: 0, arrests: 0, escapes: 0, talks: 0, zukan: {}, seenActs: {}, hat: 'none', hats: { none: 1 }, tutDone: 0, rankSeen: 0, settings: st };
  writeSave();
}

// ---- small DOM helpers -------------------------------------------------------
function el(tag, cls, html, parent) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
function onTap(e, fn) {
  e.classList.add('pe');
  e.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
  e.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); fn(ev); });
}
// button that fires on press (no click delay) — used for in-game action buttons
function onPress(e, down, up) {
  e.classList.add('pe');
  e.addEventListener('pointerdown', function (ev) {
    ev.stopPropagation(); ev.preventDefault();
    try { e.setPointerCapture(ev.pointerId); } catch (er) {}
    e.classList.add('on'); down(ev);
  }, { passive: false });
  var end = function (ev) { if (!e.classList.contains('on')) return; e.classList.remove('on'); if (up) up(ev); };
  e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end); e.addEventListener('lostpointercapture', end);
}

// scroll a list by dragging it (the page itself never scrolls, so lists are moved by hand,
// with a little momentum). A drag also swallows the click that would follow it.
function dragScroll(e, horiz) {
  var st = null, raf = 0;
  function pos(ev) { return horiz ? ev.clientX : ev.clientY; }
  function get() { return horiz ? e.scrollLeft : e.scrollTop; }
  function set(v) { if (horiz) e.scrollLeft = v; else e.scrollTop = v; }
  e.addEventListener('pointerdown', function (ev) {
    if (ev.target && /INPUT|SELECT/.test(ev.target.tagName)) return;
    cancelAnimationFrame(raf); st = { id: ev.pointerId, p: pos(ev), s: get(), moved: false, v: 0, lp: pos(ev), lt: performance.now() };
  });
  e.addEventListener('pointermove', function (ev) {
    if (!st || st.id !== ev.pointerId) return;
    var d = pos(ev) - st.p;
    if (!st.moved && Math.abs(d) > 7) { st.moved = true; try { e.setPointerCapture(ev.pointerId); } catch (er) {} }
    if (st.moved) { set(st.s - d); var t = performance.now(), dt = Math.max(1, t - st.lt); st.v = 0.6 * st.v + 0.4 * (pos(ev) - st.lp) / dt; st.lp = pos(ev); st.lt = t; ev.preventDefault(); }
  }, { passive: false });
  var end = function (ev) {
    if (!st || st.id !== ev.pointerId) return;
    var v = st.moved && performance.now() - st.lt < 80 ? st.v : 0, was = st.moved; st = null;
    if (was) { e._dragT = performance.now(); }
    if (Math.abs(v) > 0.15) { var last = performance.now(); (function glide() { var t = performance.now(), dt = t - last; last = t; set(get() - v * dt); v *= Math.pow(0.995, dt); if (Math.abs(v) > 0.03) raf = requestAnimationFrame(glide); })(); }
  };
  e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
  e.addEventListener('click', function (ev) { if (e._dragT && performance.now() - e._dragT < 350) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  if (horiz) e.addEventListener('wheel', function (ev) { e.scrollLeft += ev.deltaY || ev.deltaX; ev.preventDefault(); }, { passive: false });
}

// ---- timers driven by game time ------------------------------------------------
var TIMERS = [];
function after(sec, fn) { TIMERS.push({ t: sec, fn: fn }); }
function updateTimers(dt) {
  for (var i = TIMERS.length - 1; i >= 0; i--) {
    var tm = TIMERS[i]; tm.t -= dt;
    if (tm.t <= 0) { TIMERS.splice(i, 1); try { tm.fn(); } catch (e) { console.error(e); } }
  }
}


// ===== 02_audio.js =====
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


// ===== 03_tex.js =====
// ---- procedural textures (canvas) ----------------------------------------------
var FONT_D = '"Dela Gothic One","Hiragino Sans","Yu Gothic","IPAGothic",sans-serif';
var FONT_R = '"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","IPAGothic",sans-serif';
var TEXCACHE = {};
function canvasTex(w, h, draw, repeat) {
  var c = document.createElement('canvas'); c.width = w; c.height = h;
  var g = c.getContext('2d'); draw(g, w, h);
  var t = new THREE.CanvasTexture(c);
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4; t.encoding = THREE.sRGBEncoding;
  return t;
}
function speckle(g, w, h, n, cols, s0, s1) {
  for (var i = 0; i < n; i++) {
    g.fillStyle = cols[i % cols.length]; var s = s0 + Math.random() * (s1 - s0);
    g.fillRect(Math.random() * w, Math.random() * h, s, s);
  }
}
function groundTex(kind) {
  if (TEXCACHE['g' + kind]) return TEXCACHE['g' + kind];
  var t = canvasTex(256, 256, function (g, w, h) {
    g.scale(2, 2); w = 128; h = 128;
    if (kind === 'asphalt') { g.fillStyle = '#5b5e66'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#676a73', '#50535b', '#6f727a', '#4a4d55'], 1, 2.5); }
    else if (kind === 'walk') { g.fillStyle = '#b9b4a8'; g.fillRect(0, 0, w, h); speckle(g, w, h, 400, ['#c3beb2', '#aea99d'], 1, 3); g.strokeStyle = '#9a958a'; g.lineWidth = 2; for (var i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }
    else if (kind === 'tile') { for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) { g.fillStyle = ((x + y) % 2) ? '#e6d3b0' : '#d9c39c'; g.fillRect(x * 32, y * 32, 32, 32); } speckle(g, w, h, 300, ['#ead9b8', '#cfb98f'], 1, 3); g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 1; for (var j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(j * 32, 0); g.lineTo(j * 32, h); g.moveTo(0, j * 32); g.lineTo(w, j * 32); g.stroke(); } }
    else if (kind === 'brick') { g.fillStyle = '#c98f6b'; g.fillRect(0, 0, w, h); for (var r = 0; r < 8; r++) for (var c2 = 0; c2 < 5; c2++) { g.fillStyle = ['#c98a66', '#d39a76', '#bd805d', '#cf9370'][(r * 3 + c2 * 5 + (r * c2) % 3) % 4]; g.fillRect(c2 * 32 - (r % 2) * 16 + 1, r * 16 + 1, 30, 14); } }
    else if (kind === 'grass') { g.fillStyle = '#6fb04c'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1300, ['#7abb55', '#63a343', '#82c45d', '#5c9a3e'], 1, 3); }
    else if (kind === 'dirt') { g.fillStyle = '#c9a877'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#d3b384', '#bd9c6c', '#c2a172'], 1, 3); }
    else if (kind === 'sand') { g.fillStyle = '#ead9a4'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#f1e2b3', '#dfcd95'], 1, 2); }
    else if (kind === 'stone') { g.fillStyle = '#a9aaa6'; g.fillRect(0, 0, w, h); speckle(g, w, h, 500, ['#b4b5b1', '#9c9d99'], 1, 3); g.strokeStyle = '#85867f'; g.lineWidth = 2; g.strokeRect(1, 1, 62, 126); g.strokeRect(65, -63, 62, 126); g.strokeRect(65, 65, 62, 126); }
    else if (kind === 'water') { g.fillStyle = '#4fb6e8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; for (var k = 0; k < 14; k++) { var x0 = Math.random() * w, y0 = Math.random() * h; g.beginPath(); g.arc(x0, y0, 5 + Math.random() * 9, 0.2, 2.2); g.stroke(); } }
  }, true);
  TEXCACHE['g' + kind] = t; return t;
}
// building wall: one floor (3m) x 4m with two windows
function wallTex(base, win, kind) {
  var key = 'w' + base + win + kind; if (TEXCACHE[key]) return TEXCACHE[key];
  var t = canvasTex(128, 96, function (g, w, h) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 150, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.05)'], 2, 5);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, h - 4, w, 4);
    for (var i = 0; i < 2; i++) {
      var x = 12 + i * 64, y = 20, ww = 40, hh = 46;
      if (kind === 1) { hh = 30; y = 28; }
      g.fillStyle = '#e9e6dd'; g.fillRect(x - 3, y - 3, ww + 6, hh + 6);
      var gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, win); gr.addColorStop(1, '#dff3ff');
      g.fillStyle = gr; g.fillRect(x, y, ww, hh);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + 4, y + hh); g.lineTo(x + 18, y); g.lineTo(x + 26, y); g.lineTo(x + 12, y + hh); g.fill();
      g.fillStyle = '#e9e6dd'; g.fillRect(x + ww / 2 - 1, y, 2, hh);
      if (kind === 2) { g.fillStyle = '#c9c4b8'; g.fillRect(x - 5, y + hh + 2, ww + 10, 8); for (var b = 0; b < 6; b++) g.fillRect(x - 4 + b * 9.5, y + hh - 12, 2, 14); }
    }
  }, true);
  TEXCACHE[key] = t; return t;
}
function fitText(g, text, maxW, size, font, bold) {
  var s = size; g.font = (bold ? '900 ' : '') + s + 'px ' + font;
  while (g.measureText(text).width > maxW && s > 8) { s -= 2; g.font = (bold ? '900 ' : '') + s + 'px ' + font; }
  return s;
}
// shop sign / poster. opts: {bg, fg, sub, border, vertical, w, h, icon}
function signTex(text, o) {
  o = o || {}; var W = o.w || 256, H = o.h || 64;
  return canvasTex(W, H, function (g, w, h) {
    g.fillStyle = o.bg || '#fff'; g.fillRect(0, 0, w, h);
    if (o.stripe) { g.fillStyle = o.stripe; for (var i = -h; i < w; i += 28) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + 14, h); g.lineTo(i + 14 + h, 0); g.lineTo(i + h, 0); g.fill(); } }
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = Math.max(4, h * 0.07); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); }
    g.fillStyle = o.fg || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (o.vertical) {
      var n = text.length, ch = Math.min((h - 16) / n, w * 0.8); g.font = '900 ' + ch * 0.92 + 'px ' + FONT_D;
      for (var k = 0; k < n; k++) g.fillText(text[k], w / 2, 8 + ch * (k + 0.5) + (h - 16 - ch * n) / 2);
    } else {
      var hasSub = !!o.sub, sz = fitText(g, text, w * 0.9, h * (hasSub ? 0.5 : 0.66), FONT_D, true);
      if (o.outline) { g.strokeStyle = o.outline; g.lineWidth = sz * 0.16; g.lineJoin = 'round'; g.strokeText(text, w / 2, h * (hasSub ? 0.4 : 0.53)); }
      g.fillText(text, w / 2, h * (hasSub ? 0.4 : 0.53));
      if (hasSub) { fitText(g, o.sub, w * 0.9, h * 0.22, FONT_R, true); g.fillStyle = o.subFg || o.fg || '#222'; g.fillText(o.sub, w / 2, h * 0.8); }
    }
  });
}
function vendTex(body, accent) {
  return canvasTex(128, 256, function (g, w, h) {
    g.fillStyle = body; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4f8fb'; g.fillRect(10, 14, w - 20, 120);
    var cols = ['#e33', '#2a6', '#27c', '#f90', '#a3c', '#111', '#fc0', '#0bb'];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) {
      g.fillStyle = cols[(r * 5 + c * 3) % cols.length]; g.fillRect(15 + c * 17, 20 + r * 39, 11, 24);
      g.fillStyle = '#fff'; g.fillRect(15 + c * 17, 27 + r * 39, 11, 5);
      g.fillStyle = (r + c) % 3 ? '#36c' : '#e33'; g.fillRect(16 + c * 17, 47 + r * 39, 9, 5);
    }
    g.fillStyle = accent; g.fillRect(10, 142, w - 20, 26);
    g.fillStyle = '#fff'; g.font = '900 16px ' + FONT_D; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('つめた〜い', w / 2, 156);
    g.fillStyle = '#222'; g.fillRect(82, 176, 30, 18); g.fillStyle = '#9f9'; g.fillRect(85, 179, 24, 6);
    g.fillStyle = '#111'; g.fillRect(22, 212, w - 44, 26); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(24, 214, w - 48, 8);
  });
}
// ---- faces -----------------------------------------------------------------------
// drawn on a 256x128 canvas wrapped around a sphere; the face centre is at u=0.25 (x=64)
function faceTex(skin, style, expr) {
  var key = 'f' + skin + '_' + style + '_' + expr; if (TEXCACHE[key]) return TEXCACHE[key];
  var t = canvasTex(256, 128, function (g, w, h) {
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    g.translate(64, 66); g.scale(1.28, 1.28); g.translate(-64, -66);
    var cx = 64, ey = 60, ex = 15;
    g.lineCap = 'round'; g.lineJoin = 'round';
    // cheeks
    if (style === 3 || style === 6 || expr === 'laugh') { g.fillStyle = 'rgba(255,90,90,.35)'; g.beginPath(); g.arc(cx - 22, ey + 14, 6, 0, TAU); g.arc(cx + 22, ey + 14, 6, 0, TAU); g.fill(); }
    if (style === 4) { g.strokeStyle = 'rgba(90,50,30,.45)'; g.lineWidth = 1.5; for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(cx - 14, ey - 22 + i * 4); g.quadraticCurveTo(cx, ey - 24 + i * 4, cx + 14, ey - 22 + i * 4); g.stroke(); } }
    // eyes
    g.fillStyle = '#1b1b1f'; g.strokeStyle = '#1b1b1f'; g.lineWidth = 3;
    function eye(x, y, kind) {
      if (kind === 'dot') { g.beginPath(); g.arc(x, y, 3.6, 0, TAU); g.fill(); }
      else if (kind === 'wide') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 7.5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1b1b1f'; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); }
      else if (kind === 'arc') { g.beginPath(); g.arc(x, y + 3, 5.5, PI * 1.1, PI * 1.9); g.stroke(); }
      else if (kind === 'line') { g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.stroke(); }
      else if (kind === 'big') { g.beginPath(); g.ellipse(x, y, 4.2, 5.6, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 1.5, y - 2, 1.6, 0, TAU); g.fill(); g.fillStyle = '#1b1b1f'; }
      else if (kind === 'x') { g.beginPath(); g.moveTo(x - 5, y - 5); g.lineTo(x + 5, y + 5); g.moveTo(x + 5, y - 5); g.lineTo(x - 5, y + 5); g.stroke(); }
      else if (kind === 'spiral') { g.lineWidth = 2; g.beginPath(); for (var a = 0; a < 14; a += 0.3) { var r = a * 0.55; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); g.lineWidth = 3; }
    }
    var ek = style === 2 ? 'line' : (style === 3 || style === 6) ? 'big' : 'dot';
    if (expr === 'shock' || expr === 'scared') ek = 'wide';
    if (expr === 'laugh') ek = 'arc';
    if (expr === 'dizzy') ek = 'spiral';
    if (expr === 'dead') ek = 'x';
    if (expr === 'derp') { eye(cx - ex, ey - 3, 'wide'); eye(cx + ex, ey + 2, 'dot'); }
    else { eye(cx - ex, ey, ek); eye(cx + ex, ey, ek); }
    // brows
    g.lineWidth = style === 4 ? 4.5 : 3; g.strokeStyle = style === 4 ? '#eee' : '#2a2224';
    var bl = 0, br = 0;
    if (expr === 'angry') { bl = 5; br = 5; } if (expr === 'worry' || expr === 'scared') { bl = -4; br = -4; } if (expr === 'derp') { bl = -5; br = 4; }
    var by = ey - 13 - ((expr === 'shock' || expr === 'scared') ? 5 : 0);
    if (style !== 3 || expr !== 'neutral') {
      g.beginPath(); g.moveTo(cx - ex - 7, by - bl * 0.6); g.lineTo(cx - ex + 6, by + bl); g.stroke();
      g.beginPath(); g.moveTo(cx + ex + 7, by - br * 0.6); g.lineTo(cx + ex - 6, by + br); g.stroke();
    }
    // glasses
    if (style === 1) { g.strokeStyle = '#222'; g.lineWidth = 2.5; g.strokeRect(cx - ex - 9, ey - 8, 18, 15); g.strokeRect(cx + ex - 9, ey - 8, 18, 15); g.beginPath(); g.moveTo(cx - ex + 9, ey); g.lineTo(cx + ex - 9, ey); g.stroke(); }
    if (style === 5) { g.fillStyle = '#111'; g.fillRect(cx - ex - 10, ey - 7, 20, 12); g.fillRect(cx + ex - 10, ey - 7, 20, 12); g.fillRect(cx - ex, ey - 5, ex * 2, 3); }
    // mouth
    g.strokeStyle = '#3a1d1d'; g.fillStyle = '#7a2020'; g.lineWidth = 3; var my = ey + 24;
    if (expr === 'neutral') { g.beginPath(); g.moveTo(cx - 6, my); g.quadraticCurveTo(cx, my + 3, cx + 6, my); g.stroke(); }
    else if (expr === 'smile') { g.beginPath(); g.moveTo(cx - 10, my - 2); g.quadraticCurveTo(cx, my + 8, cx + 10, my - 2); g.stroke(); }
    else if (expr === 'shock') { g.beginPath(); g.ellipse(cx, my + 2, 6, 8, 0, 0, TAU); g.fill(); }
    else if (expr === 'scared') { g.beginPath(); g.ellipse(cx, my + 3, 10, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 7, my - 5, 14, 3); }
    else if (expr === 'laugh') { g.beginPath(); g.moveTo(cx - 12, my - 4); g.quadraticCurveTo(cx, my + 16, cx + 12, my - 4); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 8, my - 4, 16, 3); }
    else if (expr === 'angry') { g.beginPath(); g.moveTo(cx - 9, my + 4); g.quadraticCurveTo(cx, my - 5, cx + 9, my + 4); g.stroke(); }
    else if (expr === 'worry') { g.beginPath(); g.moveTo(cx - 6, my + 2); g.quadraticCurveTo(cx - 2, my - 2, cx + 2, my + 2); g.quadraticCurveTo(cx + 4, my + 4, cx + 7, my + 1); g.stroke(); }
    else if (expr === 'derp') { g.beginPath(); g.moveTo(cx - 12, my - 4); g.quadraticCurveTo(cx - 2, my + 14, cx + 13, my - 7); g.closePath(); g.fill(); g.fillStyle = '#f08a9a'; g.beginPath(); g.ellipse(cx + 4, my + 7, 5, 7, 0.3, 0, TAU); g.fill(); }
    else if (expr === 'dizzy') { g.beginPath(); for (var q = 0; q <= 4; q++) g.lineTo(cx - 10 + q * 5, my + (q % 2 ? 3 : -2)); g.stroke(); }
    else if (expr === 'dead') { g.beginPath(); g.moveTo(cx - 7, my); g.lineTo(cx + 7, my); g.stroke(); g.fillStyle = '#f08a9a'; g.beginPath(); g.ellipse(cx + 5, my + 5, 4, 6, 0, 0, TAU); g.fill(); }
    else if (expr === 'yell') { g.beginPath(); g.ellipse(cx, my + 3, 12, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#f08a9a'; g.beginPath(); g.ellipse(cx, my + 9, 7, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 8, my - 8, 16, 3); }
    if (style === 4) { g.strokeStyle = '#eee'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 12, my - 7); g.quadraticCurveTo(cx, my - 12, cx + 12, my - 7); g.stroke(); }
    if (style === 7) { g.strokeStyle = '#2a2224'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 10, my - 8); g.lineTo(cx + 10, my - 8); g.stroke(); }
    // nose
    g.strokeStyle = 'rgba(120,70,50,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 1, ey + 8); g.lineTo(cx + 2, ey + 12); g.lineTo(cx - 1, ey + 13); g.stroke();
  });
  TEXCACHE[key] = t; return t;
}
function blobTex() {
  if (TEXCACHE.blob) return TEXCACHE.blob;
  var t = canvasTex(64, 64, function (g) { var gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  TEXCACHE.blob = t; return t;
}
function ringTex() {
  if (TEXCACHE.ring) return TEXCACHE.ring;
  var t = canvasTex(128, 128, function (g) { g.strokeStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.arc(64, 64, 54, 0, TAU); g.stroke(); g.lineWidth = 3; g.globalAlpha = 0.6; g.beginPath(); g.arc(64, 64, 40, 0, TAU); g.stroke(); });
  TEXCACHE.ring = t; return t;
}
function dotTex() {
  if (TEXCACHE.dot) return TEXCACHE.dot;
  var t = canvasTex(32, 32, function (g) { var gr = g.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  TEXCACHE.dot = t; return t;
}


// ===== 04_render.js =====
// ---- renderer / scene / sky / static-geometry batching / collision grid ---------
var RENDER = { w: 0, h: 0, pr: 1, renderer: null, scene: null, camera: null, sun: null, hemi: null, sky: null, shadows: true, fpsAvg: 60, autoT: 0 };

function initRender() {
  var r;
  try { r = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { showFatal('WebGL を開始できませんでした', String(e && e.message)); throw e; }
  RENDER.renderer = r;
  r.outputEncoding = THREE.sRGBEncoding;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  CANVAS_HOST.appendChild(r.domElement);
  var sc = RENDER.scene = new THREE.Scene();
  sc.fog = new THREE.Fog(0xbfe3ff, 60, 210);
  RENDER.camera = new THREE.PerspectiveCamera(62, 1, 0.3, 420);
  RENDER.hemi = new THREE.HemisphereLight(0xdfefff, 0x8f8a78, 0.62); sc.add(RENDER.hemi);
  var sun = RENDER.sun = new THREE.DirectionalLight(0xfff3dd, 0.95);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  var sh = sun.shadow.camera; sh.left = -34; sh.right = 34; sh.top = 34; sh.bottom = -34; sh.near = 1; sh.far = 160;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
  sc.add(sun); sc.add(sun.target);
  // sky dome (gradient shader, colours driven by time of day)
  var skyMat = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color(0x3d8fe8) }, bot: { value: new THREE.Color(0xcfeaff) }, sunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, sunCol: { value: new THREE.Color(0xfff6d0) } },
    vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 top;uniform vec3 bot;uniform vec3 sunDir;uniform vec3 sunCol;varying vec3 vP;void main(){float h=clamp(vP.y*1.25+0.08,0.0,1.0);vec3 c=mix(bot,top,pow(h,0.6));float s=max(dot(normalize(vP),normalize(sunDir)),0.0);c+=sunCol*(pow(s,350.0)*1.5+pow(s,10.0)*0.22);gl_FragColor=vec4(c,1.0);}',
    side: THREE.BackSide, depthWrite: false, fog: false
  });
  RENDER.sky = new THREE.Mesh(new THREE.SphereGeometry(380, 24, 12), skyMat); RENDER.sky.frustumCulled = false; sc.add(RENDER.sky);
  // clouds
  var cm = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.92 });
  RENDER.cloudMat = cm; RENDER.clouds = new THREE.Group();
  var cg = new THREE.SphereGeometry(1, 8, 6);
  for (var i = 0; i < 14; i++) {
    var c = new THREE.Group(), n = 3 + Math.floor(WR() * 3);
    for (var j = 0; j < n; j++) { var m = new THREE.Mesh(cg, cm); m.position.set(j * 9 - n * 4.5 + WR() * 3, WR() * 3, WR() * 5); m.scale.set(9 + WR() * 6, 4 + WR() * 2.5, 6 + WR() * 4); c.add(m); }
    var a = WR() * TAU, d = 150 + WR() * 150; c.position.set(Math.cos(a) * d, 70 + WR() * 50, Math.sin(a) * d); c.rotation.y = WR() * TAU;
    RENDER.clouds.add(c);
  }
  sc.add(RENDER.clouds);
  window.addEventListener('resize', resizeRender); window.addEventListener('orientationchange', function () { setTimeout(resizeRender, 300); });
  applyQuality(); resizeRender();
}
function qualityLevel() {
  var q = SAVE.settings.quality;
  if (q === 'AUTO') return RENDER.autoLevel || 'MEDIUM';
  return q;
}
function applyQuality() {
  var q = qualityLevel(), dpr = window.devicePixelRatio || 1;
  RENDER.pr = q === 'LOW' ? Math.min(dpr, 1) : q === 'MEDIUM' ? Math.min(dpr, 1.5) : Math.min(dpr, 2);
  RENDER.shadows = q !== 'LOW';
  if (RENDER.sun) { RENDER.sun.castShadow = RENDER.shadows; var ms = q === 'HIGH' ? 2048 : 1024; if (RENDER.sun.shadow.mapSize.x !== ms) { RENDER.sun.shadow.mapSize.set(ms, ms); if (RENDER.sun.shadow.map) { RENDER.sun.shadow.map.dispose(); RENDER.sun.shadow.map = null; } } }
  if (RENDER.renderer) { RENDER.renderer.setPixelRatio(RENDER.pr); RENDER.renderer.shadowMap.needsUpdate = true; }
}
function resizeRender() {
  var w = ROOT.clientWidth || window.innerWidth, h = ROOT.clientHeight || window.innerHeight;
  RENDER.w = w; RENDER.h = h;
  RENDER.renderer.setPixelRatio(RENDER.pr); RENDER.renderer.setSize(w, h, false);
  RENDER.camera.aspect = w / h;
  RENDER.camera.fov = w < h ? 68 : 58; // a bit wider in portrait
  RENDER.camera.updateProjectionMatrix();
}
// automatic quality: watch the frame rate and step down / up
function autoQuality(dt) {
  RENDER.fpsAvg = lerp(RENDER.fpsAvg, 1 / Math.max(dt, 0.001), 0.03);
  if (SAVE.settings.quality !== 'AUTO') return;
  RENDER.autoT += dt; if (RENDER.autoT < 4) return; RENDER.autoT = 0;
  var lv = RENDER.autoLevel || 'MEDIUM', nl = lv;
  if (RENDER.fpsAvg < 34) nl = lv === 'HIGH' ? 'MEDIUM' : 'LOW';
  else if (RENDER.fpsAvg > 57 && !RENDER.autoDropped) nl = lv === 'LOW' ? 'MEDIUM' : 'HIGH';
  if (nl !== lv) { if (RENDER.fpsAvg < 34) RENDER.autoDropped = true; RENDER.autoLevel = nl; applyQuality(); resizeRender(); }
}

// time of day: t 0 (morning) .. 1 (dusk)
var SKY_KEYS = [
  { t: 0.0, top: 0x4a9bea, bot: 0xd8eeff, sun: 0xfff1d8, si: 0.8, hi: 0.6, fog: 0xcbe6ff, el: 0.75, az: -0.9 },
  { t: 0.45, top: 0x2f86e6, bot: 0xc6e6ff, sun: 0xffffff, si: 0.86, hi: 0.62, fog: 0xc2e2ff, el: 1.15, az: -0.1 },
  { t: 0.75, top: 0x4d8fd8, bot: 0xffe2b8, sun: 0xffe2b0, si: 0.82, hi: 0.56, fog: 0xf2dcc0, el: 0.6, az: 0.8 },
  { t: 1.0, top: 0x5b5fa8, bot: 0xff9a5c, sun: 0xff9c5a, si: 0.7, hi: 0.5, fog: 0xf0a878, el: 0.22, az: 1.25 }
];
var _c1, _c2;
function setTimeOfDay(t) {
  if (!_c1) { _c1 = new THREE.Color(); _c2 = new THREE.Color(); }
  t = clamp(t, 0, 1); var i = 0; while (i < SKY_KEYS.length - 2 && t > SKY_KEYS[i + 1].t) i++;
  var a = SKY_KEYS[i], b = SKY_KEYS[i + 1], k = clamp((t - a.t) / (b.t - a.t), 0, 1);
  var u = RENDER.sky.material.uniforms;
  u.top.value.copy(_c1.setHex(a.top)).lerp(_c2.setHex(b.top), k);
  u.bot.value.copy(_c1.setHex(a.bot)).lerp(_c2.setHex(b.bot), k);
  RENDER.sun.color.copy(_c1.setHex(a.sun)).lerp(_c2.setHex(b.sun), k);
  u.sunCol.value.copy(RENDER.sun.color);
  RENDER.sun.intensity = lerp(a.si, b.si, k); RENDER.hemi.intensity = lerp(a.hi, b.hi, k);
  RENDER.scene.fog.color.copy(_c1.setHex(a.fog)).lerp(_c2.setHex(b.fog), k);
  RENDER.cloudMat.color.copy(_c1.setHex(0xffffff)).lerp(RENDER.scene.fog.color, 0.35);
  var el = lerp(a.el, b.el, k), az = lerp(a.az, b.az, k);
  RENDER.sunDir = RENDER.sunDir || new THREE.Vector3();
  RENDER.sunDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az) * 0.8 + 0.25).normalize();
  u.sunDir.value.copy(RENDER.sunDir);
}
function updateSun(px, pz) {
  var s = RENDER.sun, d = RENDER.sunDir; if (!d) return;
  // snap the shadow frustum to texels so shadows do not swim
  var sx = Math.round(px / 2) * 2, sz = Math.round(pz / 2) * 2;
  s.target.position.set(sx, 0, sz); s.position.set(sx + d.x * 80, d.y * 80, sz + d.z * 80); s.target.updateMatrixWorld();
  RENDER.sky.position.set(px, 0, pz);
}

// ---- static geometry batching (vertex-coloured, merged per 40m cell) --------------
var BATCH = {}, _bm = null, _bn = null, _bv = null, _bcol = null;
var _unitBox = null;
function bAddGeom(geom, m4, color, shade) {
  if (!_bm) { _bn = new THREE.Matrix3(); _bv = new THREE.Vector3(); _bcol = new THREE.Color(); }
  var g = geom.index ? geom.toNonIndexed() : geom;
  var p = g.attributes.position.array, n = g.attributes.normal.array;
  var e = m4.elements, key = Math.floor((e[12] + 200) / 40) + '_' + Math.floor((e[14] + 200) / 40);
  var b = BATCH[key] || (BATCH[key] = { pos: [], nor: [], col: [] });
  _bn.getNormalMatrix(m4); _bcol.set(color);
  if (shade) { var k = 1 + (WR() - 0.5) * shade; _bcol.r *= k; _bcol.g *= k; _bcol.b *= k; }
  _bcol.convertSRGBToLinear();
  for (var i = 0; i < p.length; i += 3) {
    _bv.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(m4); b.pos.push(_bv.x, _bv.y, _bv.z);
    _bv.set(n[i], n[i + 1], n[i + 2]).applyMatrix3(_bn).normalize(); b.nor.push(_bv.x, _bv.y, _bv.z);
    b.col.push(_bcol.r, _bcol.g, _bcol.b);
  }
  if (g !== geom) g.dispose();
}
var _M = null, _Q = null, _E = null, _S = null, _P = null;
function mat4(x, y, z, sx, sy, sz, rx, ry, rz) {
  if (!_M) { _M = new THREE.Matrix4(); _Q = new THREE.Quaternion(); _E = new THREE.Euler(); _S = new THREE.Vector3(); _P = new THREE.Vector3(); }
  _E.set(rx || 0, ry || 0, rz || 0, 'YXZ'); _Q.setFromEuler(_E); _P.set(x, y, z); _S.set(sx, sy, sz);
  return _M.compose(_P, _Q, _S);
}
// box with its bottom at y
function bBox(x, y, z, sx, sy, sz, col, ry, shade) {
  if (!_unitBox) _unitBox = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  bAddGeom(_unitBox, mat4(x, y + sy / 2, z, sx, sy, sz, 0, ry || 0, 0), col, shade);
}
// box given by centre and full rotation
function bBoxR(x, y, z, sx, sy, sz, col, rx, ry, rz) {
  if (!_unitBox) _unitBox = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  bAddGeom(_unitBox, mat4(x, y, z, sx, sy, sz, rx, ry, rz), col);
}
function bCyl(x, y, z, rTop, rBot, h, col, seg, rx, rz) {
  var g = new THREE.CylinderGeometry(rTop, rBot, h, seg || 10);
  bAddGeom(g, mat4(x, y + h / 2, z, 1, 1, 1, rx || 0, 0, rz || 0), col); g.dispose();
}
function bCylR(x, y, z, r, len, col, rx, ry, rz, seg) { // cylinder by centre + rotation
  var g = new THREE.CylinderGeometry(r, r, len, seg || 8);
  bAddGeom(g, mat4(x, y, z, 1, 1, 1, rx, ry, rz), col); g.dispose();
}
function bSph(x, y, z, r, col, sy, sx, sz, shade) {
  var g = new THREE.SphereGeometry(r, 9, 7);
  bAddGeom(g, mat4(x, y, z, sx || 1, sy || 1, sz || 1, 0, WR() * 6, 0), col, shade); g.dispose();
}
var STATIC_MAT = null;
function finalizeBatches(parent) {
  STATIC_MAT = STATIC_MAT || new THREE.MeshLambertMaterial({ vertexColors: true });
  for (var k in BATCH) {
    var b = BATCH[k], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.nor), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(b.col), 3));
    g.computeBoundingSphere();
    var m = new THREE.Mesh(g, STATIC_MAT); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false;
    parent.add(m);
  }
  BATCH = {};
}

// ---- collision -----------------------------------------------------------------
// static axis-aligned boxes in a uniform grid; dynamic ones (cars, cart) in DYN.
var COLS = [], CGRID = {}, CCELL = 8, DYN = [];
var WORLD = { minx: -78, maxx: 78, minz: -80, maxz: 57 };
var STEP_H = 0.45;
function addCol(minx, minz, maxx, maxz, y0, y1, tag) {
  var c = { minx: minx, minz: minz, maxx: maxx, maxz: maxz, y0: y0, y1: y1, tag: tag || '' };
  COLS.push(c);
  for (var gx = Math.floor(minx / CCELL); gx <= Math.floor(maxx / CCELL); gx++)
    for (var gz = Math.floor(minz / CCELL); gz <= Math.floor(maxz / CCELL); gz++) {
      var k = gx + '_' + gz; (CGRID[k] || (CGRID[k] = [])).push(c);
    }
  return c;
}
// solid box: draws and collides. (x,z) centre, y bottom.
function solidBox(x, y, z, sx, sy, sz, col, tag, shade) {
  bBox(x, y, z, sx, sy, sz, col, 0, shade);
  return addCol(x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2, y, y + sy, tag);
}
function colCyl(x, z, r, y0, y1, tag) { return addCol(x - r * 0.8, z - r * 0.8, x + r * 0.8, z + r * 0.8, y0, y1, tag); }
var _near = [];
function colsNear(x, z, r) {
  _near.length = 0;
  var x0 = Math.floor((x - r) / CCELL), x1 = Math.floor((x + r) / CCELL), z0 = Math.floor((z - r) / CCELL), z1 = Math.floor((z + r) / CCELL);
  for (var gx = x0; gx <= x1; gx++) for (var gz = z0; gz <= z1; gz++) {
    var l = CGRID[gx + '_' + gz]; if (!l) continue;
    for (var i = 0; i < l.length; i++) if (_near.indexOf(l[i]) < 0) _near.push(l[i]);
  }
  for (var j = 0; j < DYN.length; j++) if (DYN[j].active) _near.push(DYN[j]);
  return _near;
}
var GROUND_HIT = null;
function groundAt(x, z, feetY, r) {
  var l = colsNear(x, z, r || 0.1), best = 0; GROUND_HIT = null; r = r || 0;
  for (var i = 0; i < l.length; i++) {
    var c = l[i];
    if (c.pass) continue;
    if (x > c.minx - r && x < c.maxx + r && z > c.minz - r && z < c.maxz + r && c.y1 <= feetY + STEP_H && c.y1 > best) { best = c.y1; GROUND_HIT = c; }
  }
  return best;
}
// push a circle out of the boxes that overlap its vertical span. returns true if it touched something.
var HIT_COL = null;
function resolveXZ(p, r, feetY, height, ignore) {
  var hit = false; HIT_COL = null;
  for (var it = 0; it < 2; it++) {
    var l = colsNear(p.x, p.z, r + 0.2);
    for (var i = 0; i < l.length; i++) {
      var c = l[i];
      if (c === ignore || c.pass) continue;
      if (c.y1 <= feetY + STEP_H || c.y0 >= feetY + height) continue;
      var nx = clamp(p.x, c.minx, c.maxx), nz = clamp(p.z, c.minz, c.maxz), dx = p.x - nx, dz = p.z - nz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      hit = true; HIT_COL = c;
      if (d2 > 1e-8) { var d = Math.sqrt(d2), k = (r - d) / d; p.x += dx * k; p.z += dz * k; }
      else { // centre is inside: push out along the shallowest axis
        var a = p.x - c.minx, b = c.maxx - p.x, e = p.z - c.minz, f = c.maxz - p.z, m = Math.min(a, b, e, f);
        if (m === a) p.x = c.minx - r; else if (m === b) p.x = c.maxx + r; else if (m === e) p.z = c.minz - r; else p.z = c.maxz + r;
      }
    }
  }
  if (p.x < WORLD.minx) { p.x = WORLD.minx; hit = true; } if (p.x > WORLD.maxx) { p.x = WORLD.maxx; hit = true; }
  if (p.z < WORLD.minz) { p.z = WORLD.minz; hit = true; } if (p.z > WORLD.maxz) { p.z = WORLD.maxz; hit = true; }
  return hit;
}
function solidAt(x, y, z) {
  var l = colsNear(x, z, 0.1);
  for (var i = 0; i < l.length; i++) { var c = l[i]; if (!c.pass && !c.thin && x > c.minx && x < c.maxx && z > c.minz && z < c.maxz && y > c.y0 && y < c.y1) return true; }
  return false;
}
function ceilAt(x, z, y0, y1) { // lowest underside between y0 and y1
  var l = colsNear(x, z, 0.1), best = 1e9;
  for (var i = 0; i < l.length; i++) { var c = l[i]; if (!c.pass && x > c.minx && x < c.maxx && z > c.minz && z < c.maxz && c.y0 >= y0 && c.y0 < y1 && c.y0 < best) best = c.y0; }
  return best;
}
// is the straight line between two ground points free of tall obstacles?
function clearLine(ax, az, bx, bz) {
  var d = Math.sqrt(dist2(ax, az, bx, bz)), n = Math.ceil(d / 1.2);
  for (var i = 1; i < n; i++) { var k = i / n; if (solidAt(lerp(ax, bx, k), 1.0, lerp(az, bz, k))) return false; }
  return true;
}


// ===== 05_world.js =====
// ---- the town: 奇行町 (Kikō-chō) -------------------------------------------------
// x: west(-) → east(+)   z: north(-) → south(+)   1 unit = 1 m
var WORLD_G = null;          // THREE.Group holding all static meshes
var INTERACT = [];           // things with a context action
var NODES = {}, NODE_LIST = []; // pedestrian waypoint graph
var SPOT = {
  fountain: { x: 0, z: 24, r: 4.3 }, statue: { x: -13, z: 14 }, saisen: { x: 0, z: -72.2 }, koban: { x: 24, z: -6.2 },
  pond: { x: -44, z: 43, r: 4.6 }, slide: { x: -62, z: 18 }, swing: { x: -50, z: 15.5 }, booth: { x: -21, z: 38.5 }
};
var PROP_SPAWN = [];         // dynamic props: {type,x,z}
var PIGEON_HOME = [{ x: -9, z: 31, n: 6 }, { x: -37, z: 26, n: 7 }, { x: 4, z: -64, n: 4 }];
var SWING = null, FOUNTAIN_FX = null, WATER_MATS = [];

// textured quads merged per texture
var TBATCH = {};
function tQuad(tex, ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, u, v) {
  var k = tex.uuid, b = TBATCH[k] || (TBATCH[k] = { tex: tex, pos: [], uv: [], nor: [] });
  var ux = bx - ax, uy = by - ay, uz = bz - az, vx = dx - ax, vy = dy - ay, vz = dz - az;
  var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
  b.pos.push(ax, ay, az, bx, by, bz, cx, cy, cz, ax, ay, az, cx, cy, cz, dx, dy, dz);
  b.uv.push(0, 0, u, 0, u, v, 0, 0, u, v, 0, v);
  for (var i = 0; i < 6; i++) b.nor.push(nx, ny, nz);
}
function tWall(tex, x0, z0, x1, z1, y0, y1, tw, th) {
  var len = Math.sqrt((x1 - x0) * (x1 - x0) + (z1 - z0) * (z1 - z0));
  tQuad(tex, x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y1, z0, Math.max(1, Math.round(len / tw)), Math.max(1, Math.round((y1 - y0) / th)));
}
function tFloor(tex, x0, z0, x1, z1, y, tile) {
  tQuad(tex, x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0, (x1 - x0) / tile, (z1 - z0) / tile);
}
function finalizeTBatches(parent) {
  for (var k in TBATCH) {
    var b = TBATCH[k], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.nor), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(b.uv), 2));
    var mat = new THREE.MeshLambertMaterial({ map: b.tex });
    if (b.tex.isGround) { mat.polygonOffset = true; mat.polygonOffsetFactor = -b.tex.layer; mat.polygonOffsetUnits = -b.tex.layer * 2; }
    var m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = !b.tex.isGround; m.matrixAutoUpdate = false;
    if (b.tex.isGround) m.renderOrder = -10 + b.tex.layer;
    parent.add(m);
  }
  TBATCH = {};
}
var GLAYER = { walk: 0, asphalt: 1, brick: 2, tile: 2, grass: 2, dirt: 3, stone: 4, sand: 4 };
function ground(kind, x0, z0, x1, z1, tile) {
  var t = groundTex(kind); t.isGround = true; t.layer = GLAYER[kind] || 0;
  tFloor(t, x0, z0, x1, z1, 0.004 * t.layer, tile || 4);
}
function building(x0, z0, x1, z1, h, base, win, kind, roofCol) {
  var t = wallTex(base, win || '#7fb7e6', kind || 0);
  tWall(t, x0, z1, x1, z1, 0, h, 4, 3); tWall(t, x1, z0, x0, z0, 0, h, 4, 3);
  tWall(t, x1, z1, x1, z0, 0, h, 4, 3); tWall(t, x0, z0, x0, z1, 0, h, 4, 3);
  bBox((x0 + x1) / 2, h, (z0 + z1) / 2, x1 - x0 + 0.4, 0.35, z1 - z0 + 0.4, roofCol || 0x8a8d92);
  addCol(x0, z0, x1, z1, 0, h + 0.35, 'bld');
}
function addSign(tex, x, y, z, w, h, ry, lit) {
  var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshLambertMaterial({ map: tex }));
  m.position.set(x, y, z); m.rotation.y = ry || 0; m.matrixAutoUpdate = false; m.updateMatrix(); WORLD_G.add(m); return m;
}
function addNode(id, x, z) { var n = { id: id, x: x, z: z, e: [] }; NODES[id] = n; NODE_LIST.push(n); return n; }
function link() { for (var i = 0; i < arguments.length - 1; i++) { var a = NODES[arguments[i]], b = NODES[arguments[i + 1]]; a.e.push(b); b.e.push(a); } }

// ---- small prefabs ---------------------------------------------------------------
function tree(x, z, s, kind) {
  s = s || 1;
  bCyl(x, 0, z, 0.22 * s, 0.32 * s, 2.6 * s, 0x7a5a3a, 7);
  var c = kind === 1 ? 0x2f7d3c : kind === 2 ? 0xf4a9c4 : 0x4c9a3f;
  bSph(x, 3.6 * s, z, 2.0 * s, c, 0.85, 1, 1, 0.14);
  bSph(x + 1.0 * s, 3.0 * s, z + 0.4 * s, 1.4 * s, c, 0.85, 1, 1, 0.14);
  bSph(x - 0.9 * s, 3.1 * s, z - 0.6 * s, 1.5 * s, c, 0.85, 1, 1, 0.14);
  colCyl(x, z, 0.4 * s, 0, 2.6 * s, 'tree');
}
function bush(x, z, s) { bSph(x, 0.45 * s, z, 0.9 * s, 0x3f8f3a, 0.7, 1, 1, 0.15); }
function lamp(x, z) {
  bCyl(x, 0, z, 0.07, 0.1, 4.2, 0x3b4048, 6); bBox(x, 4.2, z, 0.5, 0.12, 0.5, 0x3b4048); bSph(x, 4.05, z, 0.22, 0xfff6c8);
  colCyl(x, z, 0.14, 0, 4.2, 'pole');
}
function pole(x, z) { bCyl(x, 0, z, 0.13, 0.16, 8, 0x8b8f93, 6); bBox(x, 7.2, z, 1.8, 0.12, 0.12, 0x6d7074); bBox(x, 6.6, z, 1.2, 0.1, 0.1, 0x6d7074); bCyl(x + 0.25, 5.6, z, 0.22, 0.22, 0.6, 0x9da1a6, 8); colCyl(x, z, 0.2, 0, 8, 'pole'); }
function bench(x, z, ry, label) {
  var along = Math.abs(Math.sin(ry || 0)) > 0.5; // true: long axis on z
  var sx = along ? 0.55 : 1.9, sz = along ? 1.9 : 0.55;
  bBox(x, 0.42, z, sx, 0.08, sz, 0xb07a45);
  var bx = along ? (Math.sin(ry) > 0 ? -0.26 : 0.26) : 0, bz = along ? 0 : (Math.cos(ry || 0) > 0 ? -0.26 : 0.26);
  bBox(x + bx, 0.5, z + bz, along ? 0.07 : 1.9, 0.5, along ? 1.9 : 0.07, 0xa06c3b);
  var lx = along ? 0 : 0.8, lz = along ? 0.8 : 0;
  bBox(x - lx, 0, z - lz, 0.1, 0.42, 0.1, 0x3b4048); bBox(x + lx, 0, z + lz, 0.1, 0.42, 0.1, 0x3b4048);
  addCol(x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2, 0, 0.5, 'bench');
  INTERACT.push({ type: 'bench', x: x, z: z, r: 1.6, label: 'ベンチで寝る', ry: along ? 0 : PI / 2, y: 0.5 });
}
function trashCan(x, z, col) {
  bCyl(x, 0, z, 0.36, 0.3, 0.95, col || 0x4d8f5b, 10); bCyl(x, 0.95, z, 0.39, 0.39, 0.06, 0x2f3338, 10);
  colCyl(x, z, 0.36, 0, 1.0, 'trash');
  INTERACT.push({ type: 'trash', x: x, z: z, r: 1.5, label: 'ゴミ箱に入る' });
}
function vending(x, z, ry, body, accent) {
  var dx = Math.abs(Math.sin(ry)) > 0.5;
  bBox(x, 0, z, dx ? 0.75 : 1.05, 1.9, dx ? 1.05 : 0.75, body);
  var fx = Math.sin(ry) * 0.385, fz = Math.cos(ry) * 0.385;
  addSign(vendTex('#' + ('000000' + body.toString(16)).slice(-6), accent), x + fx, 0.95, z + fz, 0.97, 1.82, ry, true);
  addCol(x - (dx ? 0.38 : 0.53), z - (dx ? 0.53 : 0.38), x + (dx ? 0.38 : 0.53), z + (dx ? 0.53 : 0.38), 0, 1.9, 'vend');
  INTERACT.push({ type: 'vend', x: x + Math.sin(ry) * 1.3, z: z + Math.cos(ry) * 1.3, r: 1.5, label: '自販機を拝む', face: ry + PI, vx: x, vz: z });
}
function fenceLine(x0, z0, x1, z1, h, col) {
  var len = Math.sqrt((x1 - x0) * (x1 - x0) + (z1 - z0) * (z1 - z0)), horiz = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  bBox(cx, h - 0.12, cz, horiz ? len : 0.07, 0.08, horiz ? 0.07 : len, col); bBox(cx, h * 0.45, cz, horiz ? len : 0.05, 0.06, horiz ? 0.05 : len, col);
  var n = Math.round(len / 1.5);
  for (var i = 0; i <= n; i++) bBox(lerp(x0, x1, i / n), 0, lerp(z0, z1, i / n), 0.09, h, 0.09, col);
  var c = addCol(Math.min(x0, x1) - 0.08, Math.min(z0, z1) - 0.08, Math.max(x0, x1) + 0.08, Math.max(z0, z1) + 0.08, 0, h, 'fence'); c.thin = true;
}
function wallLine(x0, z0, x1, z1, h, col, th) {
  th = th || 0.3; var horiz = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  var sx = horiz ? Math.abs(x1 - x0) : th, sz = horiz ? th : Math.abs(z1 - z0);
  solidBox((x0 + x1) / 2, 0, (z0 + z1) / 2, sx, h, sz, col, 'wall'); bBox((x0 + x1) / 2, h, (z0 + z1) / 2, sx + 0.12, 0.08, sz + 0.12, 0x77797c);
}
function house(x0, z0, x1, z1, wallCol, roofCol, doorSide) {
  var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, h = 5.2;
  var t = wallTex(wallCol, '#8fc3ea', 1);
  tWall(t, x0, z1, x1, z1, 0, h, 4, 2.6); tWall(t, x1, z0, x0, z0, 0, h, 4, 2.6); tWall(t, x1, z1, x1, z0, 0, h, 4, 2.6); tWall(t, x0, z0, x0, z1, 0, h, 4, 2.6);
  // gabled roof (two slabs) with the ridge along the longer side
  var ridgeX = w >= d, half = (ridgeX ? d : w) / 2 + 0.5, rise = 1.9, sl = Math.sqrt(half * half + rise * rise), ang = Math.atan2(rise, half);
  if (ridgeX) { bBoxR(cx, h + rise / 2, cz - half / 2, w + 0.8, 0.16, sl, roofCol, ang, 0, 0); bBoxR(cx, h + rise / 2, cz + half / 2, w + 0.8, 0.16, sl, roofCol, -ang, 0, 0); bBox(cx, h, cz, w - 0.05, rise * 0.92, 0.3, parseInt(wallCol.slice(1), 16)); }
  else { bBoxR(cx - half / 2, h + rise / 2, cz, sl, 0.16, d + 0.8, roofCol, 0, 0, ang); bBoxR(cx + half / 2, h + rise / 2, cz, sl, 0.16, d + 0.8, roofCol, 0, 0, -ang); bBox(cx, h, cz, 0.3, rise * 0.92, d - 0.05, parseInt(wallCol.slice(1), 16)); }
  addCol(x0, z0, x1, z1, 0, h + rise, 'bld');
  // door
  var dx = doorSide === 'W' ? x0 - 0.03 : doorSide === 'E' ? x1 + 0.03 : cx, dz = doorSide === 'S' ? z1 + 0.03 : doorSide === 'N' ? z0 - 0.03 : cz;
  if (doorSide === 'W' || doorSide === 'E') bBox(dx, 0, dz, 0.08, 2.1, 1.0, 0x6b4a2e); else bBox(dx, 0, dz, 1.0, 2.1, 0.08, 0x6b4a2e);
}
function shopFrontTex(o) {
  return canvasTex(256, 96, function (g, w, h) {
    g.fillStyle = o.inside || '#3b3028'; g.fillRect(0, 0, w, h);
    var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,200,.35)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    var cols = o.goods || ['#e44', '#fc3', '#4b6', '#39d', '#f8a', '#fff'];
    for (var r = 0; r < 3; r++) {
      g.fillStyle = '#8a6a48'; g.fillRect(6, 24 + r * 22, 170, 4);
      for (var x = 8; x < 172; x += 9 + (r * 3 + x) % 5) { g.fillStyle = cols[(x * 7 + r * 3) % cols.length]; var hh = 8 + (x * 13 + r * 5) % 9; g.fillRect(x, 24 + r * 22 - hh, 7, hh); }
    }
    g.fillStyle = '#d7ecf5'; g.fillRect(188, 14, 58, 82); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(194, 20, 10, 70);
    g.strokeStyle = '#555'; g.lineWidth = 3; g.strokeRect(188, 14, 58, 82); g.beginPath(); g.moveTo(217, 14); g.lineTo(217, 96); g.stroke();
    g.fillStyle = o.frame || '#555'; g.fillRect(0, 0, w, 7); g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h); g.fillRect(180, 0, 5, h);
  });
}
// a shop in the arcade. side: -1 west row (faces east), +1 east row (faces west)
function shop(side, z0, name, sub, o) {
  var L = 9.6, z1 = z0 - L, zc = (z0 + z1) / 2, xf = side * 4, xb = side * 14, xc = side * 9, h = o.h || 6.4;
  var t = wallTex(o.wall, '#9cc7e8', 1);
  // back + sides (front is the shop face)
  tWall(t, Math.min(xf, xb), z0, Math.max(xf, xb), z0, 0, h, 4, 3.2); tWall(t, Math.max(xf, xb), z1, Math.min(xf, xb), z1, 0, h, 4, 3.2);
  if (side < 0) tWall(t, xb, z1, xb, z0, 0, h, 4, 3.2); else tWall(t, xb, z0, xb, z1, 0, h, 4, 3.2);
  if (side < 0) tWall(t, xf, z0, xf, z1, 2.9, h, 4, 3.5); else tWall(t, xf, z1, xf, z0, 2.9, h, 4, 3.5);
  bBox(xc, h, zc, 10.3, 0.3, L + 0.1, o.roof || 0x80838a);
  addCol(Math.min(xf, xb), z1, Math.max(xf, xb), z0, 0, h + 0.3, 'bld');
  var ry = side < 0 ? PI / 2 : -PI / 2;
  addSign(shopFrontTex(o), xf - side * 0.03, 1.45, zc, L - 0.1, 2.9, ry, false);
  // awning (sloped) + sign board
  bBoxR(xf - side * 0.75, 3.05, zc, 1.7, 0.1, L - 0.3, o.awning, 0, 0, side * 0.32);
  bBox(xf - side * 0.12, 3.5, zc, 0.24, 1.25, L - 0.6, o.board || 0xffffff);
  addSign(signTex(name, { bg: o.signBg, fg: o.signFg, sub: sub, border: o.signBorder, w: 512, h: 80 }), xf - side * 0.25, 4.12, zc, L - 0.9, 1.1, ry, true);
  addCol(Math.min(xf, xf - side * 1.55), z1 + 0.2, Math.max(xf, xf - side * 1.55), z0 - 0.2, 2.8, 3.0, 'awning');
}
function crate(x, y, z, s, col) { return solidBox(x, y, z, s, s, s, col || 0xc49a5a, 'crate', 0.1); }
function goodsStand(x, z, sx, sz, cols) {
  solidBox(x, 0, z, sx, 0.7, sz, 0xb98c56, 'stand');
  var nx = Math.max(1, Math.round(sx / 0.42)), nz = Math.max(1, Math.round(sz / 0.42));
  for (var i = 0; i < nx; i++) for (var j = 0; j < nz; j++) bSph(x - sx / 2 + (i + 0.5) * sx / nx, 0.78, z - sz / 2 + (j + 0.5) * sz / nz, 0.16, cols[(i * 3 + j * 5) % cols.length], 0.8);
}

// ---- cars (also used for moving traffic) ------------------------------------------
var CAR_GEO = null;
function buildCarMesh(color, truck) {
  if (!CAR_GEO) CAR_GEO = { box: new THREE.BoxGeometry(1, 1, 1), wheel: new THREE.CylinderGeometry(0.3, 0.3, 0.22, 12) };
  var g = new THREE.Group();
  var body = new THREE.MeshLambertMaterial({ color: color }), dark = new THREE.MeshLambertMaterial({ color: 0x22252a }), glass = new THREE.MeshLambertMaterial({ color: 0x9fd0ea }), lightM = new THREE.MeshBasicMaterial({ color: 0xfff3b0 }), red = new THREE.MeshBasicMaterial({ color: 0xdd2222 });
  function part(mat, sx, sy, sz, x, y, z) { var m = new THREE.Mesh(CAR_GEO.box, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; }
  // forward = +z (local)
  part(body, 1.5, 0.62, 3.4, 0, 0.62, 0);
  if (truck) { part(body, 1.5, 0.75, 1.15, 0, 1.28, 1.05); part(glass, 1.42, 0.42, 0.06, 0, 1.36, 1.64); part(body, 1.5, 0.22, 2.1, 0, 1.04, -0.6); part(dark, 1.36, 0.02, 1.96, 0, 1.16, -0.6); }
  else { part(body, 1.5, 0.68, 2.9, 0, 1.26, -0.15); part(glass, 1.42, 0.44, 0.06, 0, 1.3, 1.31); part(glass, 1.42, 0.4, 0.06, 0, 1.3, -1.61); part(glass, 1.52, 0.4, 2.2, 0, 1.3, -0.15); }
  part(lightM, 0.3, 0.16, 0.05, -0.5, 0.72, 1.71); part(lightM, 0.3, 0.16, 0.05, 0.5, 0.72, 1.71);
  part(red, 0.26, 0.14, 0.05, -0.52, 0.72, -1.71); part(red, 0.26, 0.14, 0.05, 0.52, 0.72, -1.71);
  part(dark, 1.54, 0.14, 3.44, 0, 0.36, 0);
  var ws = [[-0.72, 1.1], [0.72, 1.1], [-0.72, -1.1], [0.72, -1.1]];
  for (var i = 0; i < 4; i++) { var w = new THREE.Mesh(CAR_GEO.wheel, dark); w.rotation.z = PI / 2; w.position.set(ws[i][0], 0.3, ws[i][1]); g.add(w); }
  return g;
}
function parkedCar(x, z, ry, color, truck) {
  var g = buildCarMesh(color, truck); g.position.set(x, 0, z); g.rotation.y = ry; WORLD_G.add(g);
  var alongZ = Math.abs(Math.cos(ry)) > 0.5, hx = alongZ ? 0.78 : 1.72, hz = alongZ ? 1.72 : 0.78;
  addCol(x - hx, z - hz, x + hx, z + hz, 0, truck ? 1.17 : 1.6, 'pcar');
  if (truck) { var fz = Math.cos(ry) * 1.05, fx = Math.sin(ry) * 1.05; addCol(x + fx - (alongZ ? 0.78 : 0.6), z + fz - (alongZ ? 0.6 : 0.78), x + fx + (alongZ ? 0.78 : 0.6), z + fz + (alongZ ? 0.6 : 0.78), 0, 1.66, 'pcar'); }
}

// ---- build everything ---------------------------------------------------------------
function buildWorld() {
  WORLD_G = new THREE.Group(); RENDER.scene.add(WORLD_G);
  var i, j;

  // ===== ground =====
  ground('walk', -130, -130, 130, 110, 4);
  ground('asphalt', -130, -4, 130, 4, 4);
  ground('asphalt', 44, -52, 50, -4, 4); ground('asphalt', -46, -40, -40, -4, 4);
  ground('asphalt', -74, -44, -46, -24, 4); ground('asphalt', 28, 9, 60, 27, 4);
  ground('asphalt', -18, -58, -14, -7, 4); ground('asphalt', 14, -58, 18, -7, 4); ground('asphalt', -46, -42, -18, -36, 4);
  ground('brick', -4, -58, 4, -7, 4);
  ground('tile', -24, 7, 24, 42, 4);
  ground('grass', -74, 9, -28, 54, 5);
  ground('dirt', -74, 20, -28, 24, 4); ground('dirt', -53, 9, -49, 20, 4); ground('dirt', -40, 24, -36, 40, 4);
  ground('sand', -70, 27, -64, 33, 3);
  ground('dirt', -16, -80, 16, -58, 4); ground('stone', -2, -76, 2, -58, 2);
  ground('grass', -78, -80, -16, -60, 5); ground('grass', 16, -80, 78, -60, 5);

  // curbs & road paint
  bBox(0, 0, -4.1, 260, 0.12, 0.25, 0xa3a39c); bBox(0, 0, 4.1, 260, 0.12, 0.25, 0xa3a39c);
  for (i = -126; i < 130; i += 6) { if (Math.abs(i) < 5 || Math.abs(i + 43) < 5 || Math.abs(i - 47) < 5) continue; bBox(i, 0.012, 0, 3, 0.012, 0.16, 0xf2f2ee); }
  var cw = [0, -43, 47];
  for (j = 0; j < cw.length; j++) for (i = -3; i <= 3; i++) bBox(cw[j] + i * 0.9, 0.012, 0, 0.5, 0.012, 7.2, 0xf2f2ee);
  for (i = -22; i > -40; i -= 4) bBox(-43, 0.012, i, 0.14, 0.012, 2, 0xf2f2ee);
  for (i = -12; i > -50; i -= 4) bBox(47, 0.012, i, 0.14, 0.012, 2, 0xf2f2ee);
  // parking bays
  for (i = 0; i < 6; i++) bBox(34 + i * 4.4, 0.012, 12, 0.12, 0.012, 5, 0xf2f2ee);
  for (i = 0; i < 6; i++) bBox(-72 + i * 4.6, 0.012, -27, 0.12, 0.012, 5, 0xf2f2ee);

  // ===== main road furniture =====
  for (i = -72; i <= 72; i += 24) { if (Math.abs(i) < 6) continue; pole(i + 3, -7.25); }
  for (i = -66; i <= 66; i += 22) { if (Math.abs(i) < 8 || Math.abs(i + 44) < 6 || Math.abs(i - 44) < 6) continue; lamp(i, 7.2); }
  // traffic lights at the central crosswalk
  var tl = [[4.2, -4.6], [-4.2, 4.6]];
  for (i = 0; i < 2; i++) { bCyl(tl[i][0], 0, tl[i][1], 0.09, 0.11, 3.4, 0x4a4f57, 6); bBox(tl[i][0], 2.6, tl[i][1], 0.34, 0.8, 0.3, 0x2b2e33); bSph(tl[i][0], 3.18, tl[i][1] + (i ? -0.16 : 0.16), 0.11, 0xee3333); bSph(tl[i][0], 2.84, tl[i][1] + (i ? -0.16 : 0.16), 0.11, 0x22cc66); colCyl(tl[i][0], tl[i][1], 0.14, 0, 3.4, 'pole'); }
  // red post box, bus stop
  solidBox(8, 0, 6.6, 0.5, 1.15, 0.5, 0xd8322a, 'post'); bBox(8, 1.15, 6.6, 0.56, 0.1, 0.56, 0xb82720); bBox(8, 0.78, 6.34, 0.3, 0.05, 0.03, 0x222222);
  bCyl(-60, 0, -6.6, 0.05, 0.05, 2.5, 0x666a70, 6); bCyl(-60, 2.5, -6.6, 0.42, 0.42, 0.06, 0x2a6fd6, 12, PI / 2, 0); colCyl(-60, -6.6, 0.12, 0, 2.5, 'pole');
  addSign(signTex('バス', { bg: '#2a6fd6', fg: '#fff', w: 128, h: 128 }), -60, 2.53, -6.56, 0.6, 0.6, 0, true);
  bench(-57, -6.7, 0);
  solidBox(-57, 2.3, -7.2, 4, 0.1, 1.6, 0x7fb6d6, 'roof'); bCyl(-58.9, 0, -7.9, 0.05, 0.05, 2.3, 0x666a70, 6); bCyl(-55.1, 0, -7.9, 0.05, 0.05, 2.3, 0x666a70, 6);

  // ===== shopping arcade (north of the road) =====
  // gate
  solidBox(-4.5, 0, -8.2, 0.6, 5.6, 0.6, 0xd8453a, 'gate'); solidBox(4.5, 0, -8.2, 0.6, 5.6, 0.6, 0xd8453a, 'gate');
  var gc = solidBox(0, 4.6, -8.2, 9.6, 1.4, 0.5, 0xfdf3d6, 'gate');
  bBox(0, 6.0, -8.2, 10.4, 0.25, 0.9, 0xd8453a);
  var gateT = signTex('奇妙銀座商店街', { bg: '#fdf3d6', fg: '#c8281e', w: 512, h: 80, border: '#e7a81c' });
  addSign(gateT, 0, 5.3, -7.93, 9.0, 1.25, 0, true); addSign(gateT, 0, 5.3, -8.47, 9.0, 1.25, PI, true);
  var W = [
    ['やおや ネギ一番', '新鮮やさい・くだもの', { wall: '#e9dfc4', awning: 0x3f9b4a, signBg: '#2f8a3c', signFg: '#fff', inside: '#4a3a26', goods: ['#e44', '#f90', '#6b3', '#fd4', '#a5d', '#fff'] }],
    ['鮮魚 魚辰', '活きがいいよ！', { wall: '#dfe7ee', awning: 0x2b6fc2, signBg: '#fff', signFg: '#1b4f9c', signBorder: '#1b4f9c', inside: '#2c4458', goods: ['#9cd', '#e77', '#ccd', '#f9b', '#58a'] }],
    ['珍文堂書店', '本・雑誌・謎の古書', { wall: '#d9c7a8', awning: 0x7a4a2c, signBg: '#3a2a1c', signFg: '#f3e2b8', inside: '#3a2c20', goods: ['#a33', '#353', '#235', '#963', '#eee', '#532'] }],
    ['純喫茶 まぼろし', 'COFFEE & ナポリタン', { wall: '#c8a98a', awning: 0x8d2a2a, signBg: '#5a1c1c', signFg: '#ffe9b0', inside: '#2a1a16', goods: ['#b85', '#fff', '#d44', '#863'] }],
    ['奇の湯', '天然(?)温泉・サウナ', { wall: '#e6dccf', awning: 0x5a3f9c, signBg: '#fff', signFg: '#5a3f9c', signBorder: '#5a3f9c', inside: '#3a3448', goods: ['#fff', '#fd6', '#9cf'], h: 7.4 }]
  ];
  var E = [
    ['クスリのヘンテコ', 'くすり・日用品', { wall: '#f1ead9', awning: 0xf08a1c, signBg: '#f08a1c', signFg: '#fff', inside: '#e9eef0', goods: ['#e55', '#3a8', '#39d', '#fc3', '#fff', '#f7a'] }],
    ['ベーカリー こむぎ', '焼きたてパン', { wall: '#eed9b6', awning: 0xc98b3f, signBg: '#fff6e0', signFg: '#8a5320', signBorder: '#c98b3f', inside: '#5a4028', goods: ['#d9a35a', '#c28a45', '#eac27a', '#f4d9a0'] }],
    ['デンキのピカリ', '家電・修理・電球1個から', { wall: '#e3e6ea', awning: 0xf5d21f, signBg: '#f5d21f', signFg: '#d8232a', inside: '#1e2530', goods: ['#4cf', '#fff', '#888', '#f55', '#5f8'] }],
    ['バーバー山田', 'カット ¥1,800', { wall: '#eef2f5', awning: 0x2a5fb0, signBg: '#fff', signFg: '#2a5fb0', signBorder: '#d8232a', inside: '#cfd8dc', goods: ['#fff', '#9bd', '#567'] }],
    ['だがし ふしぎ屋', 'あたり付き！', { wall: '#e5d2b0', awning: 0xd8322a, signBg: '#d8322a', signFg: '#fff59a', inside: '#4a3020', goods: ['#f44', '#fd3', '#4c6', '#39f', '#f7c', '#f90', '#fff'] }]
  ];
  for (i = 0; i < 5; i++) { shop(-1, -10 - i * 9.6, W[i][0], W[i][1], W[i][2]); shop(1, -10 - i * 9.6, E[i][0], E[i][1], E[i][2]); }
  // 八百屋 stands (with takeable leeks)
  goodsStand(-3.3, -12.4, 1.1, 2.2, [0xe5442e, 0xf39a1e, 0xf6d743]); goodsStand(-3.3, -16.6, 1.1, 2.2, [0x6dbb3c, 0x9a59c7, 0xe5442e]);
  solidBox(-3.4, 0, -14.5, 0.6, 0.8, 0.6, 0x7a9cc0, 'stand');
  for (i = 0; i < 5; i++) { bCylR(-3.4 + (i - 2) * 0.09, 1.15, -14.5 + (i % 2) * 0.1, 0.035, 0.9, 0xf4f4e6, 0.12 * (i - 2), 0, 0.1 * (i - 2), 6); bCylR(-3.4 + (i - 2) * 0.12, 1.75, -14.5 + (i % 2) * 0.1, 0.045, 0.5, 0x4d9c3a, 0.2 * (i - 2), 0, 0.14 * (i - 2), 6); }
  INTERACT.push({ type: 'leek', x: -2.6, z: -14.5, r: 1.5, label: 'ネギを手に取る' });
  // fish shop ice boxes, book wagon, cafe sign, sweets shop gacha
  solidBox(-3.3, 0, -22, 1.2, 0.6, 2.6, 0xdfeef5, 'stand'); for (i = 0; i < 4; i++) bSph(-3.3, 0.66, -23 + i * 0.65, 0.22, [0x8fb6d6, 0xe98a8a, 0xb8c2cc, 0xf2a7b5][i], 0.4, 1.0, 1.6);
  solidBox(-3.3, 0, -31.5, 1.0, 0.85, 2.4, 0x7a5232, 'stand'); for (i = 0; i < 8; i++) bBox(-3.3, 0.85, -32.5 + i * 0.28, 0.7, 0.3 + (i % 3) * 0.06, 0.2, [0xa33a3a, 0x355e3a, 0x2c4a7a, 0xd9b44a][i % 4]);
  solidBox(-3.5, 0, -38.2, 0.5, 1.1, 0.6, 0x3a2a1c, 'stand'); addSign(signTex('モーニング', { bg: '#3a2a1c', fg: '#ffe9b0', sub: '8:00〜11:00', w: 128, h: 128 }), -3.24, 0.62, -38.2, 0.56, 0.86, PI / 2, false);
  bCyl(-9, 7.4, -53, 0.55, 0.7, 6.5, 0xb8b0a4, 10);
  solidBox(3.4, 0, -12.5, 0.8, 1.3, 1.6, 0xffffff, 'stand'); for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) bBox(3.0, 0.2 + i * 0.4, -13.1 + j * 0.4, 0.06, 0.3, 0.3, [0xe55555, 0x33aa88, 0x3399dd, 0xffcc33][(i + j) % 4]);
  solidBox(3.3, 0, -22.5, 1.1, 0.75, 2.0, 0xc79a5e, 'stand'); for (i = 0; i < 5; i++) bSph(3.3, 0.84, -23.3 + i * 0.4, 0.17, 0xd9a35a, 0.7, 1.4, 1);
  solidBox(3.4, 0, -31.5, 0.9, 1.4, 1.4, 0x30343c, 'stand'); bBox(2.93, 0.5, -31.5, 0.04, 0.7, 1.1, 0x6fd0ff);
  // barber pole
  bCyl(3.6, 0, -40.5, 0.14, 0.14, 0.6, 0xdddddd, 8); for (i = 0; i < 6; i++) bCyl(3.6, 0.6 + i * 0.2, -40.5, 0.12, 0.12, 0.2, [0xd8232a, 0xffffff, 0x2a5fb0][i % 3], 8); bSph(3.6, 1.9, -40.5, 0.17, 0xdddddd); colCyl(3.6, -40.5, 0.18, 0, 2, 'pole');
  solidBox(3.4, 0, -50.5, 0.7, 1.3, 0.7, 0xd8322a, 'stand'); bSph(3.4, 1.55, -50.5, 0.36, 0xdff3ff); solidBox(3.4, 0, -51.5, 0.7, 1.3, 0.7, 0x2a6fd6, 'stand'); bSph(3.4, 1.55, -51.5, 0.36, 0xdff3ff);
  bench(0, -29, 0); bench(0, -45, PI);
  // string flags across the street
  for (j = 0; j < 9; j++) { var fz = -11.5 - j * 5.6; bBox(0, 5.55, fz, 8, 0.03, 0.03, 0x555555); for (i = 0; i < 9; i++) bBoxR(-3.6 + i * 0.9, 5.3, fz, 0.34, 0.44, 0.02, [0xe5442e, 0xf6d743, 0x3f9b4a, 0x2a6fd6, 0xffffff][(i + j) % 5], 0, 0, PI / 4 * 0); }
  // back alleys: trash, crates
  trashCan(-16.8, -14); trashCan(-16.8, -15.2, 0x3d6fa8); crate(-15, 0, -30, 0.9); crate(-15, 0, -31, 0.9, 0xb98a4a); crate(-15, 0.9, -30.5, 0.8);
  trashCan(16.8, -26); crate(15, 0, -44, 0.9); crate(15.1, 0, -45, 0.9, 0xb98a4a);
  solidBox(-17.2, 0, -48, 0.8, 1.1, 1.4, 0x9ea4aa, 'ac'); solidBox(17.2, 0, -36, 0.8, 1.1, 1.4, 0x9ea4aa, 'ac');

  // ===== shrine =====
  wallLine(-78, -59.5, -16, -59.5, 1.7, 0xb9b6ad); wallLine(16, -59.5, 78, -59.5, 1.7, 0xb9b6ad);
  wallLine(-16, -80, -16, -59.5, 1.3, 0xb9b6ad); wallLine(16, -80, 16, -59.5, 1.3, 0xb9b6ad);
  // torii
  bCyl(-3, 0, -60, 0.3, 0.36, 5.4, 0xd8382c, 10); bCyl(3, 0, -60, 0.3, 0.36, 5.4, 0xd8382c, 10); colCyl(-3, -60, 0.4, 0, 5.4, 'torii'); colCyl(3, -60, 0.4, 0, 5.4, 'torii');
  bBox(0, 4.3, -60, 7.4, 0.36, 0.36, 0xd8382c); bBox(0, 5.3, -60, 9.0, 0.42, 0.55, 0xd8382c); bBox(0, 5.72, -60, 9.6, 0.2, 0.7, 0x2a2a2e); bBox(0, 4.66, -60, 0.7, 0.64, 0.12, 0x2a2a2e);
  addSign(signTex('奇行神社', { bg: '#2a2a2e', fg: '#e8c75a', vertical: true, w: 64, h: 128 }), 0, 4.98, -59.93, 0.5, 0.6, 0, true);
  // lanterns, komainu (guardian dogs... sort of)
  var lx = [-5, 5];
  for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) { var sxp = lx[i], szp = -63 - j * 5; solidBox(sxp, 0, szp, 0.6, 0.3, 0.6, 0x9c9d98, 'lant'); bCyl(sxp, 0.3, szp, 0.16, 0.2, 1.1, 0x9c9d98, 6); bBox(sxp, 1.4, szp, 0.5, 0.45, 0.5, 0xfff0b8); bCyl(sxp, 1.85, szp, 0, 0.5, 0.35, 0x8a8b86, 4); colCyl(sxp, szp, 0.3, 0, 2.2, 'lant'); }
  for (i = 0; i < 2; i++) { var kx = i ? 3.6 : -3.6; solidBox(kx, 0, -70, 0.9, 0.8, 1.2, 0xa9aaa5, 'koma'); bSph(kx, 1.15, -70.1, 0.4, 0x9a9b96, 1.0, 1, 1.3); bSph(kx, 1.62, -69.75, 0.3, 0x9a9b96); bSph(kx - 0.2, 1.86, -69.8, 0.1, 0x9a9b96); bSph(kx + 0.2, 1.86, -69.8, 0.1, 0x9a9b96); bCyl(kx - 0.16, 0.8, -69.6, 0.07, 0.08, 0.55, 0x9a9b96, 6); bCyl(kx + 0.16, 0.8, -69.6, 0.07, 0.08, 0.55, 0x9a9b96, 6); addCol(kx - 0.4, -70.5, kx + 0.4, -69.5, 0.8, 1.9, 'koma'); }
  // main hall
  solidBox(0, 0, -77, 11, 0.7, 5.6, 0x9c9d98, 'hall'); solidBox(0, 0, -73.9, 4.4, 0.35, 0.9, 0xa9aaa5, 'hall');
  solidBox(0, 0.7, -77.6, 9, 3.4, 4, 0x8a4a2e, 'hall'); bBox(0, 0.7, -75.55, 3.4, 2.6, 0.1, 0x3a2418); bBox(-0.86, 0.7, -75.5, 0.06, 2.6, 0.06, 0xe8c75a); bBox(0.86, 0.7, -75.5, 0.06, 2.6, 0.06, 0xe8c75a);
  for (i = 0; i < 4; i++) { var px = [-4.2, -1.9, 1.9, 4.2][i]; bCyl(px, 0.7, -74.7, 0.17, 0.17, 3.4, 0xb8382c, 8); }
  bBoxR(0, 5.2, -75.3, 12.4, 0.22, 4.4, 0x39434a, 0.5, 0, 0); bBoxR(0, 5.2, -78.9, 12.4, 0.22, 4.4, 0x39434a, -0.5, 0, 0); bBox(0, 4.1, -77.1, 11, 1.1, 3.2, 0x8a4a2e); bBox(0, 6.15, -77.1, 12.8, 0.26, 0.5, 0x2a3136);
  addCol(-6.2, -80, 6.2, -73.4, 4.0, 6.4, 'hallroof');
  // offering box + bell
  solidBox(0, 0.35, -73.4, 1.6, 0.85, 0.8, 0x6a4a2a, 'saisen'); for (i = 0; i < 6; i++) bBox(-0.62 + i * 0.25, 1.2, -73.4, 0.07, 0.03, 0.74, 0x3a2a18);
  addSign(signTex('奉納', { bg: '#6a4a2a', fg: '#e8c75a', w: 128, h: 64 }), 0, 0.82, -72.99, 0.9, 0.42, 0, false);
  bCyl(0, 1.3, -73.0, 0.035, 0.035, 2.4, 0xd8382c, 5); bSph(0, 3.72, -73.0, 0.2, 0xe8c75a); bBox(0, 3.9, -73.4, 0.2, 0.12, 1.2, 0x6a4a2a);
  INTERACT.push({ type: 'bell', x: 0, z: -72.0, r: 1.5, label: '鈴を鳴らしまくる', face: PI });
  // shrine trees
  var st = [[-12, -64], [-13, -72], [-10, -78], [12, -64], [13, -72], [10, -78], [-8, -68], [8, -68]];
  for (i = 0; i < st.length; i++) tree(st[i][0], st[i][1], 1.4, 1);
  for (i = 0; i < 26; i++) { var tx = WR.range(-76, 76), tz = WR.range(-79, -62); if (Math.abs(tx) < 18) continue; tree(tx, tz, 1.1 + WR() * 0.7, WR() < 0.7 ? 1 : 0); }

  // ===== north-west block =====
  building(-38, -36, -18, -12, 18, '#e8e2d5', '#8dbfe6', 2, 0x8f9299);
  addSign(signTex('メゾン奇行', { bg: '#e8e2d5', fg: '#7a5a3a', w: 256, h: 48 }), -28, 2.6, -11.96, 5, 0.9, 0, false);
  building(-74, -22, -50, -10, 14, '#c9d3dc', '#6aa6d8', 0, 0x70757c);
  addSign(signTex('奇行商事', { bg: '#1d3a66', fg: '#fff', sub: 'KIKO TRADING Co.', w: 256, h: 64 }), -62, 12.2, -9.95, 9, 2.2, 0, false);
  bBox(-62, 0, -9.9, 3, 2.6, 0.12, 0x9fd0ea);
  building(-62, -58, -18, -42, 9, '#d9c9b0', '#8dbfe6', 2, 0x8a7f72);
  // parking lot + warehouse you can climb
  parkedCar(-69.7, -27.2, 0, 0xe8e8e8); parkedCar(-60.5, -27.4, PI, 0x3a6fd0, true); parkedCar(-51.3, -27, 0, 0xd8a52a);
  building(-74, -58, -64, -46, 3.4, '#b8bcc2', '#7fa9c9', 1, 0x6f747a);
  crate(-63.3, 0, -47, 1.0); crate(-63.3, 0, -48.1, 1.0, 0xb98a4a); crate(-63.4, 1.0, -47.6, 0.9); crate(-62.2, 0, -47.4, 0.8, 0xd0a868);
  solidBox(-63.3, 0, -50.2, 1.1, 2.0, 1.6, 0x4a7fb5, 'cont'); solidBox(-63.3, 0, -52.6, 1.1, 2.8, 2.6, 0xc05a3a, 'cont');
  addSign(signTex('月極駐車場', { bg: '#fff', fg: '#1b4f9c', sub: '無断駐車 罰金一万円', subFg: '#d8232a', w: 256, h: 96, border: '#1b4f9c' }), -46.4, 1.6, -34, 2.6, 1.0, -PI / 2, false);
  bCyl(-46.3, 0, -35.2, 0.04, 0.04, 2.1, 0x777777, 5); bCyl(-46.3, 0, -32.8, 0.04, 0.04, 2.1, 0x777777, 5);
  fenceLine(-74, -44.2, -64.5, -44.2, 1.4, 0x8a8f96); fenceLine(-46.2, -44, -46.2, -40.5, 1.4, 0x8a8f96);
  wallLine(-78, -44, -74.2, -44, 2, 0xb9b6ad);
  vending(-39.4, -10.5, -PI / 2, 0x2a6fd6, '#1b4f9c');
  trashCan(-39.5, -39); tree(-48, -9.5, 0.9); tree(-76, -8.5, 0.9);

  // ===== north-east block =====
  // koban (police box)
  solidBox(24, 0, -12, 8, 3.6, 8, 0xf4f1e8, 'koban'); bBox(24, 3.6, -12, 8.6, 0.3, 8.6, 0x5a6470);
  bBox(24, 0, -7.95, 2.2, 2.3, 0.1, 0x9fd0ea); bBox(21.4, 1.0, -7.95, 1.6, 1.1, 0.1, 0x9fd0ea); bBox(26.6, 1.0, -7.95, 1.6, 1.1, 0.1, 0x9fd0ea);
  addSign(signTex('交番', { bg: '#f4f1e8', fg: '#1d3a66', sub: 'KOBAN', w: 256, h: 96 }), 24, 3.0, -7.94, 3.2, 1.0, 0, true);
  bSph(24, 3.9, -8.2, 0.24, 0xe8231c); bCyl(24, 3.6, -8.2, 0.07, 0.07, 0.2, 0x333333, 6);
  solidBox(19.3, 0, -7.6, 0.9, 1.3, 0.12, 0x2f6b3a, 'board'); addSign(signTex('この顔にピンときたら', { bg: '#fff', fg: '#d8232a', sub: '（あなたです）', w: 256, h: 128, border: '#2f6b3a' }), 19.3, 0.78, -7.53, 0.8, 0.9, 0, false);
  building(18, -40, 40, -20, 12, '#d8dde3', '#6aa6d8', 0, 0x767b82);
  addSign(signTex('ビジネスホテル ねむい', { bg: '#243a5c', fg: '#ffe9a0', w: 512, h: 64 }), 29, 10.4, -19.95, 12, 1.5, 0, false);
  house(32, -17, 42, -9.5, '#f0e6d2', 0x7a4a3a, 'S');
  vending(30.4, -8.3, 0, 0xd8322a, '#b3201c'); vending(29.2, -8.3, 0, 0xffffff, '#2a6fd6');
  house(52, -18, 64, -9.5, '#e6eef2', 0x44566a, 'W'); house(52, -31, 64, -21, '#f3e6c4', 0x8a3f2f, 'W');
  house(52, -43, 64, -33.5, '#e9e2ee', 0x55506a, 'W'); house(52, -56, 64, -46, '#e2efdc', 0x4f6a4a, 'W');
  house(20, -56, 42, -44, '#efe1cf', 0x6a4a3a, 'E');
  building(66, -40, 78, -9, 15, '#e3d6c6', '#8dbfe6', 2, 0x8f8478);
  wallLine(44, -52.4, 50, -52.4, 1.8, 0xb9b6ad); wallLine(42.2, -44, 43.8, -44, 1.5, 0xb9b6ad, 0.2);
  // garbage station
  trashCan(51.2, -20.2, 0x3d6fa8); trashCan(51.2, -32.6); solidBox(43.4, 0, -42, 0.9, 0.5, 1.6, 0x6f8fd0, 'bags'); bSph(43.4, 0.7, -42.3, 0.4, 0xf4f4f4, 0.8); bSph(43.5, 0.7, -41.6, 0.38, 0xf4f4f4, 0.8);
  addSign(signTex('燃えるゴミ 月・木', { bg: '#fff', fg: '#1d3a66', w: 256, h: 64, border: '#3f9b4a' }), 43.5, 1.5, -43.84, 1.3, 0.4, 0, false);
  pole(43.4, -30); pole(50.6, -8.6);
  bCyl(45.2, 0, -8, 0.04, 0.04, 2.3, 0x888888, 5); addSign(signTex('止まれ', { bg: '#d8232a', fg: '#fff', w: 128, h: 96 }), 45.2, 2.4, -7.95, 0.7, 0.55, 0, true);
  tree(70, -50, 1.1); tree(74, -45, 0.9); bush(68, -43, 1); bush(72, -55, 1.2);

  // ===== plaza + station (south) =====
  // fountain
  var F = SPOT.fountain, rg = new THREE.TorusGeometry(4.75, 0.42, 6, 28); bAddGeom(rg, mat4(F.x, 0.38, F.z, 1, 1, 1.2, PI / 2, 0, 0), 0xc9c6bd); rg.dispose();
  for (i = 0; i < 24; i++) { var a = i / 24 * TAU, c0 = addCol(F.x + Math.cos(a) * 4.75 - 0.5, F.z + Math.sin(a) * 4.75 * 1.0 - 0.5, F.x + Math.cos(a) * 4.75 + 0.5, F.z + Math.sin(a) * 4.75 + 0.5, 0, 0.72, 'rim'); c0.thin = true; }
  bCyl(F.x, 0, F.z, 4.6, 4.6, 0.12, 0x7fb9d6, 24);
  bCyl(F.x, 0, F.z, 0.9, 1.1, 1.3, 0xc9c6bd, 12); bCyl(F.x, 1.3, F.z, 1.9, 0.5, 0.3, 0xd4d1c8, 14); bCyl(F.x, 1.6, F.z, 0.35, 0.45, 1.0, 0xc9c6bd, 10); bCyl(F.x, 2.6, F.z, 1.0, 0.3, 0.22, 0xd4d1c8, 12); bSph(F.x, 3.05, F.z, 0.3, 0xc9c6bd);
  colCyl(F.x, F.z, 1.1, 0, 1.6, 'fpillar'); colCyl(F.x, F.z, 0.5, 1.6, 2.8, 'fpillar');
  var wt = groundTex('water'), wm = new THREE.MeshLambertMaterial({ map: wt, transparent: true, opacity: 0.82 }); WATER_MATS.push(wm);
  var wg = new THREE.CircleGeometry(4.5, 24); var wmesh = new THREE.Mesh(wg, wm); wmesh.rotation.x = -PI / 2; wmesh.position.set(F.x, 0.42, F.z); WORLD_G.add(wmesh);
  var uv = wg.attributes.uv; for (i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 3);
  // statue
  var S = SPOT.statue; solidBox(S.x, 0, S.z, 1.7, 0.3, 1.7, 0xa9aaa5, 'ped'); solidBox(S.x, 0.3, S.z, 1.3, 1.1, 1.3, 0xb9bab5, 'ped');
  addSign(signTex('初代町長', { bg: '#3a3a3a', fg: '#e8c75a', sub: '「人と違うことをしなさい」', w: 256, h: 96 }), S.x, 0.9, S.z + 0.66, 1.0, 0.5, 0, false);
  buildStatue(S.x, 1.4, S.z);
  // clock
  bCyl(13, 0, 14, 0.12, 0.16, 4.4, 0x3b4048, 8); solidBox(13, 4.4, 14, 1.0, 1.0, 0.4, 0x3b4048, 'clock'); colCyl(13, 14, 0.2, 0, 4.4, 'pole');
  var clockT = canvasTex(128, 128, function (g) { g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 5; g.stroke(); for (var q = 0; q < 12; q++) { var an = q / 12 * TAU; g.beginPath(); g.moveTo(64 + Math.cos(an) * 46, 64 + Math.sin(an) * 46); g.lineTo(64 + Math.cos(an) * 54, 64 + Math.sin(an) * 54); g.stroke(); } g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 28); g.stroke(); g.beginPath(); g.moveTo(64, 64); g.lineTo(88, 76); g.stroke(); });
  var ck = addSign(clockT, 13, 4.9, 14.21, 0.9, 0.9, 0, true); ck.material.transparent = true; var ck2 = addSign(clockT, 13, 4.9, 13.79, 0.9, 0.9, PI, true); ck2.material.transparent = true;
  // benches, planters, lamps, bins
  bench(-8, 12, PI); bench(8, 12, PI); bench(-9.5, 36, 0); bench(9.5, 36, 0); bench(-19, 22, PI / 2); bench(19, 26, -PI / 2);
  var pl = [[-21, 11], [21, 11], [-21, 33], [21, 34], [-14, 39.5], [14, 39.5]];
  for (i = 0; i < pl.length; i++) { solidBox(pl[i][0], 0, pl[i][1], 2.4, 0.55, 2.4, 0xc7b79a, 'planter'); bBox(pl[i][0], 0.55, pl[i][1], 2.1, 0.06, 2.1, 0x5a4630); for (j = 0; j < 7; j++) bSph(pl[i][0] + WR.range(-0.8, 0.8), 0.72, pl[i][1] + WR.range(-0.8, 0.8), 0.24, [0xf25c7a, 0xffd23f, 0xffffff, 0xf58fd0, 0xff8a3d][j % 5], 0.8); bSph(pl[i][0], 0.62, pl[i][1], 0.9, 0x4c9a3f, 0.35); }
  lamp(-22.5, 20); lamp(22.5, 22); lamp(-6, 40.5); lamp(6, 40.5); lamp(-12, 8.2); lamp(12, 8.2);
  trashCan(16.5, 38.5); trashCan(-16, 9.2, 0x3d6fa8);
  // phone booth (costume change)
  var B = SPOT.booth; bBox(B.x, 0, B.z, 1.2, 0.1, 1.2, 0x55606a); bBox(B.x, 2.4, B.z, 1.3, 0.25, 1.3, 0x3f9b6a);
  for (i = 0; i < 4; i++) bBox(B.x + (i % 2 ? 0.56 : -0.56), 0.1, B.z + (i < 2 ? 0.56 : -0.56), 0.1, 2.3, 0.1, 0x3f9b6a);
  bBox(B.x, 0.1, B.z - 0.56, 1.1, 2.3, 0.04, 0xbfe6f2); bBox(B.x - 0.56, 0.1, B.z, 0.04, 2.3, 1.1, 0xbfe6f2); bBox(B.x + 0.56, 0.1, B.z, 0.04, 2.3, 1.1, 0xbfe6f2);
  bBox(B.x, 1.0, B.z - 0.4, 0.4, 0.5, 0.25, 0x6fcf8a);
  addCol(B.x - 0.62, B.z - 0.62, B.x + 0.62, B.z - 0.5, 0, 2.6, 'booth'); addCol(B.x - 0.62, B.z - 0.62, B.x - 0.5, B.z + 0.62, 0, 2.6, 'booth'); addCol(B.x + 0.5, B.z - 0.62, B.x + 0.62, B.z + 0.62, 0, 2.6, 'booth');
  addSign(signTex('でんわ', { bg: '#3f9b6a', fg: '#fff', w: 128, h: 32 }), B.x, 2.52, B.z + 0.66, 1.1, 0.22, 0, true);
  INTERACT.push({ type: 'booth', x: B.x, z: B.z + 0.5, r: 1.4, label: '電話ボックスで変身' });
  // station
  building(-22, 43, 22, 56, 8, '#efe6d6', '#7fb7e6', 0, 0x9a6a4a);
  bBox(0, 0, 42.95, 9, 3.4, 0.14, 0x33373d); bBox(0, 0, 42.9, 8.4, 3.1, 0.14, 0x1c1f24);
  for (i = 0; i < 4; i++) bBox(-3 + i * 2, 0, 42.7, 0.5, 1.0, 0.9, 0xc9cdd2);
  solidBox(0, 3.6, 41.6, 14, 0.25, 3.2, 0xb8674a, 'canopy'); bCyl(-6.5, 0, 40.3, 0.12, 0.12, 3.6, 0x55606a, 8); bCyl(6.5, 0, 40.3, 0.12, 0.12, 3.6, 0x55606a, 8); colCyl(-6.5, 40.3, 0.16, 0, 3.6, 'pole'); colCyl(6.5, 40.3, 0.16, 0, 3.6, 'pole');
  addSign(signTex('奇行町駅', { bg: '#1d3a66', fg: '#fff', sub: 'Kikōchō Station', w: 512, h: 128 }), 0, 5.6, 42.94, 11, 2.4, PI, true);
  bBox(0, 8.35, 49.5, 5, 2.2, 5, 0xefe6d6); bBoxR(0, 11.1, 49.5, 4.2, 4.2, 4.2, 0x9a6a4a, 0.62, PI / 4, 0.0);
  addSign(signTex('きっぷ', { bg: '#2f8a3c', fg: '#fff', w: 128, h: 48 }), -9, 2.6, 42.94, 2, 0.7, PI, true); bBox(-9, 0.6, 42.9, 3, 1.7, 0.12, 0x9aa3ad);
  // railway behind the station (scenery)
  bBox(0, 0, 62, 260, 0.5, 8, 0x8b8377); bBox(0, 0.5, 60.6, 260, 0.1, 0.12, 0x555555); bBox(0, 0.5, 62.4, 260, 0.1, 0.12, 0x555555);
  for (i = -120; i < 124; i += 16) bCyl(i, 0.5, 65, 0.12, 0.12, 6, 0x6d7074, 6);
  wallLine(-78, 57.3, -22, 57.3, 2.2, 0xa9a69c); wallLine(22, 57.3, 78, 57.3, 2.2, 0xa9a69c);
  tree(-26, 44, 1.0, 2); tree(26, 46, 1.0, 2); tree(-26, 52, 0.9, 2); tree(26.5, 53, 0.9, 2); tree(26.5, 33, 1.0);

  // ===== park (south-west) =====
  var PK = { x0: -74, x1: -28, z0: 9, z1: 54 }, fc = 0x3f7a55;
  fenceLine(PK.x0, PK.z0, -54.5, PK.z0, 1.0, fc); fenceLine(-47.5, PK.z0, PK.x1, PK.z0, 1.0, fc);
  fenceLine(PK.x1, PK.z0, PK.x1, 21, 1.0, fc); fenceLine(PK.x1, 29, PK.x1, PK.z1, 1.0, fc);
  fenceLine(PK.x0, PK.z1, PK.x1, PK.z1, 1.0, fc); fenceLine(PK.x0, PK.z0, PK.x0, PK.z1, 1.0, fc);
  solidBox(-28, 0, 20.6, 0.5, 1.3, 0.5, 0xa9aaa5, 'gatep'); solidBox(-28, 0, 29.4, 0.5, 1.3, 0.5, 0xa9aaa5, 'gatep');
  addSign(signTex('なかよし公園', { bg: '#a9aaa5', fg: '#2a2a2a', vertical: true, w: 48, h: 160 }), -27.74, 0.7, 29.4, 0.36, 1.1, PI / 2, false);
  // slide: ladder on the west, chute to the east
  var SL = SPOT.slide;
  solidBox(SL.x, 1.7, SL.z, 1.5, 0.12, 1.3, 0xf2c230, 'slideTop');
  for (i = 0; i < 4; i++) { bCyl(SL.x + (i % 2 ? 0.68 : -0.68), 0, SL.z + (i < 2 ? 0.58 : -0.58), 0.06, 0.06, 2.7, 0x3a7bd5, 6); }
  bBox(SL.x, 2.6, SL.z - 0.58, 1.4, 0.07, 0.07, 0x3a7bd5); bBox(SL.x, 2.6, SL.z + 0.58, 1.4, 0.07, 0.07, 0x3a7bd5);
  bBoxR(SL.x + 2.75, 0.95, SL.z, 4.6, 0.1, 1.0, 0xe5533c, 0, 0, -0.40); bBoxR(SL.x + 2.75, 1.13, SL.z - 0.52, 4.6, 0.3, 0.06, 0xc9442f, 0, 0, -0.40); bBoxR(SL.x + 2.75, 1.13, SL.z + 0.52, 4.6, 0.3, 0.06, 0xc9442f, 0, 0, -0.40);
  bBoxR(SL.x - 1.25, 0.9, SL.z - 0.4, 0.07, 2.1, 0.07, 0x3a7bd5, 0, 0, -0.42); bBoxR(SL.x - 1.25, 0.9, SL.z + 0.4, 0.07, 2.1, 0.07, 0x3a7bd5, 0, 0, -0.42);
  for (i = 0; i < 5; i++) bBox(SL.x - 1.62 + i * 0.19, 0.3 + i * 0.33, SL.z, 0.08, 0.05, 0.8, 0x9aa3ad);
  addCol(SL.x - 0.8, SL.z - 0.7, SL.x + 4.9, SL.z + 0.7, 0, 0.5, 'slide').pass = true;
  INTERACT.push({ type: 'slide', x: SL.x - 2.2, z: SL.z, r: 1.7, label: '滑り台を頭から滑る' });
  INTERACT.push({ type: 'slide', x: SL.x + 5.0, z: SL.z, r: 1.6, label: '滑り台を頭から滑る' });
  // swings
  var SW = SPOT.swing;
  bCylR(SW.x, 2.6, SW.z, 0.07, 4.2, 0x3a7bd5, 0, 0, PI / 2, 8);
  for (i = 0; i < 2; i++) { var ex = SW.x + (i ? 2.1 : -2.1); bBoxR(ex, 1.3, SW.z - 0.7, 0.08, 2.95, 0.08, 0x3a7bd5, 0.5, 0, 0); bBoxR(ex, 1.3, SW.z + 0.7, 0.08, 2.95, 0.08, 0x3a7bd5, -0.5, 0, 0); colCyl(ex, SW.z, 0.2, 0, 2.6, 'pole'); }
  SWING = []; var chM = new THREE.MeshLambertMaterial({ color: 0x8a8f96 }), seatM = new THREE.MeshLambertMaterial({ color: 0xe5533c });
  for (i = 0; i < 2; i++) {
    var pv = new THREE.Group(); pv.position.set(SW.x + (i ? 0.9 : -0.9), 2.6, SW.z);
    var c1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.0, 0.03), chM); c1.position.set(-0.28, -1.0, 0); var c2 = c1.clone(); c2.position.x = 0.28;
    var seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.26), seatM); seat.position.y = -2.0; seat.castShadow = true;
    pv.add(c1); pv.add(c2); pv.add(seat); WORLD_G.add(pv); SWING.push({ pivot: pv, a: 0, v: 0, x: pv.position.x, z: SW.z });
  }
  INTERACT.push({ type: 'swing', x: SW.x - 0.9, z: SW.z + 1.2, r: 1.8, label: 'ブランコを全力でこぐ' });
  // sandbox, jungle gym, pond, toilet, benches
  for (i = 0; i < 4; i++) { var hz = i < 2; bBox(hz ? -67 : (i === 2 ? -70.1 : -63.9), 0, hz ? (i ? 33.1 : 26.9) : 30, hz ? 6.4 : 0.2, 0.22, hz ? 0.2 : 6.4, 0xb9b6ad); }
  bSph(-66, 0.1, 29, 0.5, 0xdcc98e, 0.6); bBox(-68.4, 0.05, 31.2, 0.3, 0.3, 0.3, 0xe5533c, 0.5); bCyl(-65, 0.05, 31.6, 0.12, 0.16, 0.3, 0x3a7bd5, 8);
  var JG = { x: -66, z: 42 };
  for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) bCyl(JG.x - 1.2 + i * 1.2, 0, JG.z - 1.2 + j * 1.2, 0.045, 0.045, 2.4, [0xe5533c, 0xf2c230, 0x3a7bd5][(i + j) % 3], 5);
  for (var lv = 1; lv <= 2; lv++) for (i = 0; i < 3; i++) { bBox(JG.x, lv * 1.2 - 0.03, JG.z - 1.2 + i * 1.2, 2.5, 0.06, 0.06, 0x3fae6a); bBox(JG.x - 1.2 + i * 1.2, lv * 1.2 - 0.03, JG.z, 0.06, 0.06, 2.5, 0x3fae6a); }
  addCol(JG.x - 1.3, JG.z - 1.3, JG.x + 1.3, JG.z + 1.3, 0, 1.2, 'gym'); addCol(JG.x - 0.7, JG.z - 0.7, JG.x + 0.7, JG.z + 0.7, 1.2, 2.4, 'gym');
  var PD = SPOT.pond; bCyl(PD.x, 0, PD.z, 5.2, 5.4, 0.1, 0x8a8b86, 18);
  var pm = new THREE.Mesh(new THREE.CircleGeometry(4.8, 20), wm); pm.rotation.x = -PI / 2; pm.position.set(PD.x, 0.12, PD.z); WORLD_G.add(pm);
  for (i = 0; i < 11; i++) { var pa = i / 11 * TAU + 0.2; bSph(PD.x + Math.cos(pa) * 5.1, 0.12, PD.z + Math.sin(pa) * 5.1, 0.45 + WR() * 0.25, 0x9a9b96, 0.6, 1, 1, 0.12); }
  bSph(PD.x + 1.5, 0.14, PD.z - 1, 0.5, 0x4c9a3f, 0.08); bSph(PD.x - 2, 0.14, PD.z + 1.4, 0.4, 0x4c9a3f, 0.08); bSph(PD.x - 1.9, 0.2, PD.z + 1.4, 0.1, 0xf58fd0);
  solidBox(-71, 0, 49.5, 5, 3, 6, 0xdfe5e0, 'wc'); bBox(-71, 3, 49.5, 5.6, 0.25, 6.6, 0x4a6a8a); bBox(-68.45, 0, 48, 0.1, 2.1, 0.9, 0x2a6fd6); bBox(-68.45, 0, 51, 0.1, 2.1, 0.9, 0xd8456a);
  addSign(signTex('トイレ', { bg: '#fff', fg: '#333', w: 128, h: 48 }), -68.44, 2.5, 49.5, 1.6, 0.5, PI / 2, false);
  bench(-40, 18, 0); bench(-56, 26.5, 0); bench(-33.5, 34, PI / 2); bench(-52, 46, 0);
  bCyl(-31, 0, 44, 0.2, 0.26, 0.9, 0xa9aaa5, 8); bCyl(-31, 0.9, 44, 0.3, 0.3, 0.06, 0x8a8b86, 8); colCyl(-31, 44, 0.26, 0, 1, 'tap');
  trashCan(-30, 30.5); lamp(-46, 24.6); lamp(-60, 24.6); lamp(-37, 44);
  var pt = [[-72, 12, 1.2], [-66, 11.5, 1], [-58, 12, 1.1, 2], [-44, 11.5, 1, 2], [-34, 12, 1.2], [-31, 17, 0.9, 2], [-72, 22, 1], [-72, 36, 1.3], [-58, 34, 1.2, 2], [-52, 39, 1], [-60, 50, 1.3], [-48, 51.5, 1, 2], [-36, 51, 1.2], [-31, 50, 1], [-45, 29, 1.1], [-66, 49, 1.0, 2], [-34, 39, 0.8]];
  for (i = 0; i < pt.length; i++) tree(pt[i][0], pt[i][1], pt[i][2], pt[i][3] || 0);
  for (i = 0; i < 12; i++) bush(WR.range(-73, -30), WR() < 0.5 ? WR.range(10.2, 11.5) : WR.range(52, 53.4), 0.8 + WR() * 0.5);
  building(-78.5, 8, -75, 56, 7, '#d6cfc2', '#8dbfe6', 1, 0x7d7468);

  // ===== convenience store (south-east) =====
  building(36, 28, 58, 42, 4.4, '#f4f4f0', '#bfe6f2', 1, 0x8f9499);
  bBox(47, 0, 27.93, 18, 3.0, 0.1, 0xcfeaf5); bBox(47, 0, 27.9, 2.6, 2.6, 0.12, 0xe9f6fb); for (i = 0; i < 7; i++) bBox(38.6 + i * 2.8, 0, 27.9, 0.12, 3.0, 0.14, 0x777b80);
  bBox(47, 3.1, 27.75, 22.2, 1.2, 0.3, 0xffffff); bBox(47, 3.1, 27.58, 22.2, 0.28, 0.06, 0x2f9b4a); bBox(47, 3.95, 27.58, 22.2, 0.2, 0.06, 0xf08a1c);
  addSign(signTex('ヘンナーマート', { bg: '#fff', fg: '#2f9b4a', w: 512, h: 64 }), 47, 3.55, 27.58, 9, 0.62, PI, true);
  var cs = canvasTex(256, 96, function (g, w, h) { g.fillStyle = '#eaf4f8'; g.fillRect(0, 0, w, h); for (var r = 0; r < 3; r++) { g.fillStyle = '#b8c2c8'; g.fillRect(0, 26 + r * 24, w, 3); for (var x = 4; x < w; x += 10) { g.fillStyle = ['#e44', '#fc3', '#4b6', '#39d', '#f8a', '#fff', '#f90', '#a6d'][(x * 3 + r * 5) % 8]; g.fillRect(x, 26 + r * 24 - 14, 8, 14); } } });
  addSign(cs, 47, 1.5, 27.86, 17.6, 2.9, PI, true);
  solidBox(32, 0, 9.6, 0.5, 7, 0.5, 0x8a8f96, 'pole'); bBox(32, 7, 9.6, 3.2, 2.0, 0.5, 0xffffff);
  var poleT = signTex('ヘンナーマート', { bg: '#2f9b4a', fg: '#fff', sub: '24じかん', w: 256, h: 160 }); addSign(poleT, 32, 8.0, 9.33, 3.0, 1.8, PI, true); addSign(poleT, 32, 8.0, 9.87, 3.0, 1.8, 0, true);
  parkedCar(51.6, 12.2, 0, 0xc23a3a); parkedCar(42.8, 12.4, PI, 0xf2f2f2, true);
  trashCan(39, 27.2, 0x3d6fa8); trashCan(40, 27.2); trashCan(41, 27.2, 0xc9a23a);
  vending(56.5, 27.2, PI, 0xffffff, '#d8322a');
  fenceLine(60.2, 9, 60.2, 27, 1.0, 0x8a8f96); wallLine(28, 27.5, 28, 42, 1.6, 0xb9b6ad); wallLine(28, 42, 36, 42, 1.6, 0xb9b6ad);
  for (i = 0; i < 5; i++) bBox(35.3 + i * 4.4, 0, 9.6, 1.8, 0.14, 0.3, 0xd8d8d0);
  building(62, 12, 78, 44, 16, '#dcd3e0', '#8dbfe6', 2, 0x847d8a);
  solidBox(27, 0, 44.5, 0.4, 1.0, 0.4, 0xb9b6ad, 'ped'); tree(31.5, 33, 1.0); tree(26.5, 10, 0.9); bush(29.5, 30.5, 1);
  // cart corral
  bBox(33.4, 0.9, 23.2, 0.06, 0.06, 3.2, 0x9aa3ad); bBox(35.4, 0.9, 23.2, 0.06, 0.06, 3.2, 0x9aa3ad); for (i = 0; i < 4; i++) bCyl(i % 2 ? 33.4 : 35.4, 0, i < 2 ? 21.7 : 24.7, 0.04, 0.04, 0.9, 0x9aa3ad, 5);
  addSign(signTex('カートおきば', { bg: '#2f9b4a', fg: '#fff', w: 256, h: 48 }), 34.4, 1.25, 24.72, 1.9, 0.36, PI, false);

  // ===== scenery beyond the playable area =====
  var bc = ['#d9d2c5', '#cdd6de', '#e6dccb', '#d5cadb', '#c9d8cf', '#e2d2c2'];
  for (i = 0; i < 9; i++) { var bz0 = -78 + i * 15; building(-100, bz0, -82, bz0 + 13, 9 + ((i * 7) % 5) * 3.5, bc[i % 6], '#8dbfe6', i % 3, 0x80838a); building(82, bz0, 100, bz0 + 13, 8 + ((i * 5) % 5) * 3.5, bc[(i + 2) % 6], '#8dbfe6', (i + 1) % 3, 0x80838a); }
  for (i = 0; i < 12; i++) { var bx0 = -110 + i * 19; building(bx0, 70, bx0 + 16, 86, 10 + ((i * 3) % 6) * 3, bc[(i + 1) % 6], '#8dbfe6', i % 3, 0x80838a); }
  wallLine(78.6, -80, 78.6, -7.5, 2.4, 0xb9b6ad); wallLine(78.6, 7.5, 78.6, 57, 2.4, 0xb9b6ad); wallLine(-78.9, -80, -78.9, -7.5, 2.4, 0xb9b6ad);
  // edge-of-town signs + overpasses that hide where the traffic comes from
  for (i = 0; i < 2; i++) {
    var rx = i ? 79.5 : -79.5, sg = i ? 1 : -1;
    for (j = 0; j < 9; j++) bBox(rx, 0.014, -3.6 + j * 0.9, 0.5, 0.012, 0.45, j % 2 ? 0xf2c230 : 0x222222);
    bCyl(rx, 0, -7.4, 0.05, 0.05, 2.6, 0x777777, 5); addSign(signTex('この先 ふつうの町', { bg: '#fff', fg: '#d8232a', sub: '(奇行できません)', w: 256, h: 96, border: '#d8232a' }), rx - sg * 0.1, 2.3, -7.4, 2.6, 1.0, -sg * PI / 2, false);
    bBox(sg * 119, 5.2, 0, 22, 7, 30, 0xb5ada0); bBox(sg * 119, 12.2, 0, 23, 0.4, 31, 0x80838a); bBox(sg * 119, 0, -9.5, 22, 5.2, 11, 0xa8a094); bBox(sg * 119, 0, 9.5, 22, 5.2, 11, 0xa8a094);
    bBox(sg * 116, 0, 0, 14, 5.2, 8, 0x14161a); bBox(sg * 108.2, 4.6, 0, 0.5, 0.9, 8.2, 0xf2c230);
  }
  for (i = 0; i < 16; i++) { var hx = -120 + i * 16; bSph(hx, -6, -108 - (i % 3) * 8, 26 + (i % 4) * 5, i % 2 ? 0x4a8f45 : 0x5a9f4d, 0.7); }

  // ===== dynamic prop spawns =====
  PROP_SPAWN.push({ type: 'cone', x: -47.5, z: -25.5 }, { type: 'cone', x: -47.5, z: -30 }, { type: 'cone', x: -56, z: -43 }, { type: 'cone', x: 36, z: 16.5 }, { type: 'cone', x: 38.2, z: 17 }, { type: 'cone', x: 5.6, z: 6.3 }, { type: 'cone', x: -5.6, z: -6.3 }, { type: 'cone', x: 45.2, z: -22 });
  PROP_SPAWN.push({ type: 'can', x: -16.3, z: -13 }, { type: 'can', x: 15.6, z: -27 }, { type: 'can', x: 38.6, z: 26 }, { type: 'can', x: -29.2, z: 31.5 }, { type: 'can', x: 17.6, z: 37.6 }, { type: 'can', x: 30, z: -6.9 }, { type: 'can', x: 44.5, z: -41 });
  PROP_SPAWN.push({ type: 'ball', x: -56, z: 34 }, { type: 'ball', x: -41, z: 31 }, { type: 'ball', x: 8, z: 28 });
  PROP_SPAWN.push({ type: 'cart', x: 34.4, z: 22.4 }, { type: 'cart', x: 34.4, z: 24.0 });

  // ===== pedestrian waypoints =====
  var nd = [['n0', -70, -5.5], ['n1', -43, -5.5], ['n2', -20, -5.5], ['n3', 0, -5.5], ['n4', 24, -5.5], ['n5', 47, -5.5], ['n6', 70, -5.5],
    ['s0', -70, 5.5], ['s1', -51, 5.5], ['s2', -43, 5.5], ['s3', -26, 5.7], ['s4', 0, 5.5], ['s5', 27, 5.5], ['s6', 47, 5.5], ['s7', 70, 5.5],
    ['a1', 0, -12], ['a2', 0.6, -24], ['a3', -0.6, -36], ['a4', 0.5, -48], ['a5', 0, -57], ['h1', 0, -65], ['h2', 0, -70.8],
    ['p1', 0, 10], ['p2', -12, 18.5], ['p3', 12.5, 18.5], ['p4', -11, 32], ['p5', 11, 32], ['p6', 0, 38.5], ['p7', -22, 25], ['p8', 22.5, 17],
    ['k1', -31, 25], ['k2', -42, 22], ['k3', -56, 22], ['k4', -60, 38], ['k5', -38, 36], ['k6', -51, 12],
    ['c1', 27, 13], ['c2', 46, 25.5], ['c3', 32, 19],
    ['r1', 47, -14], ['r2', 47, -30], ['r3', 47, -47], ['w1', -43, -16], ['w2', -43, -34], ['w3', -57, -34]];
  for (i = 0; i < nd.length; i++) addNode(nd[i][0], nd[i][1], nd[i][2]);
  link('n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'); link('s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7');
  link('n1', 's2'); link('n3', 's4'); link('n5', 's6');
  link('n3', 'a1', 'a2', 'a3', 'a4', 'a5', 'h1', 'h2');
  link('s4', 'p1', 'p2', 'p4', 'p6', 'p5', 'p3', 'p1'); link('p2', 'p7', 'p4'); link('p3', 'p8', 'p5'); link('s3', 'p7'); link('p7', 'k1', 'k2', 'k3', 'k4', 'k5', 'k1'); link('k2', 'k6', 's1'); link('k3', 'k6');
  link('p8', 'c1', 'c3', 'c2'); link('s5', 'c1');
  link('n5', 'r1', 'r2', 'r3'); link('n1', 'w1', 'w2', 'w3');
  NODES.n1.cross = NODES.s2.cross = NODES.n3.cross = NODES.s4.cross = NODES.n5.cross = NODES.s6.cross = true;

  finalizeBatches(WORLD_G); finalizeTBatches(WORLD_G);
}

// bronze statue of the first mayor (striking a questionable pose)
function buildStatue(x, y, z) {
  var c = 0x7a6a3c, d = 0x6a5c33;
  bCyl(x - 0.14, y, z, 0.09, 0.1, 0.85, d, 7); bCyl(x + 0.14, y, z, 0.09, 0.1, 0.85, d, 7);
  bCyl(x, y + 0.85, z, 0.2, 0.24, 0.62, c, 8); bSph(x, y + 1.72, z, 0.21, c);
  bCylR(x + 0.42, y + 1.62, z, 0.065, 0.7, c, 0, 0, -0.75, 7);  // left arm up-out
  bCylR(x - 0.36, y + 1.2, z + 0.2, 0.065, 0.62, c, 0.9, 0, 0.5, 7); // right arm on hip-ish
  bCyl(x, y + 1.9, z, 0.24, 0.24, 0.05, d, 10); bCyl(x, y + 1.95, z, 0.15, 0.15, 0.2, d, 10); // hat
}

// ---- zones ---------------------------------------------------------------------------
var ZONES = {
  road: '車道', plaza: '駅前広場', fountain: '噴水', park: '公園', arcade: '商店街', shrine: '神社', store: 'コンビニ',
  koban: '交番前', homes: '住宅街', lot: '駐車場', alley: '路地裏', high: '高い所', street: '歩道', pond: '池'
};
function zoneAt(x, z, y) {
  if (dist2(x, z, SPOT.fountain.x, SPOT.fountain.z) < SPOT.fountain.r * SPOT.fountain.r) return 'fountain';
  if (dist2(x, z, SPOT.pond.x, SPOT.pond.z) < SPOT.pond.r * SPOT.pond.r) return 'pond';
  if (y > 2.6) return 'high';
  if (z > -4 && z < 4) return 'road';
  if (dist2(x, z, SPOT.koban.x, SPOT.koban.z) < 64) return 'koban';
  if (z <= -58 && Math.abs(x) < 16) return 'shrine';
  if (Math.abs(x) < 4.2 && z < -7 && z > -58) return 'arcade';
  if (x > -24 && x < 24 && z > 7 && z < 43) return 'plaza';
  if (x > -74 && x < -28 && z > 9 && z < 54) return 'park';
  if (x > 28 && x < 60 && z > 9 && z < 28) return 'store';
  if (x > 43 && x < 51 && z < -7) return 'homes';
  if (x > -74 && x < -46 && z < -24 && z > -46) return 'lot';
  if ((Math.abs(x) > 14 && Math.abs(x) < 18 && z < -7 && z > -58) || (x < -18 && x > -46 && z < -36 && z > -42)) return 'alley';
  return 'street';
}
function inWater(x, z, y) {
  var f = SPOT.fountain; if (y < 0.5 && dist2(x, z, f.x, f.z) < 4.3 * 4.3 && dist2(x, z, f.x, f.z) > 1.2 * 1.2) return 'fountain';
  var p = SPOT.pond; if (y < 0.3 && dist2(x, z, p.x, p.z) < p.r * p.r) return 'pond';
  return null;
}
function updateWorldFx(dt, t) {
  for (var i = 0; i < WATER_MATS.length; i++) { var m = WATER_MATS[i].map; m.offset.x = t * 0.03; m.offset.y = Math.sin(t * 0.5) * 0.05; }
}


// ===== 06_rig.js =====
// ---- humanoid rig: a tiny hierarchical puppet with procedural poses -----------------
// facing = +z (local). left side = +x.
var RG = null, MATC = {};
function lamb(col) { return MATC[col] || (MATC[col] = new THREE.MeshLambertMaterial({ color: col })); }
function rigGeo() {
  if (RG) return RG;
  var g = {};
  g.torso = new THREE.CylinderGeometry(0.2, 0.165, 0.5, 9); g.torso.translate(0, 0.27, 0); g.torso.scale(1, 1, 0.72);
  g.pelvis = new THREE.CylinderGeometry(0.17, 0.16, 0.2, 9); g.pelvis.translate(0, -0.03, 0); g.pelvis.scale(1, 1, 0.75);
  g.skirt = new THREE.CylinderGeometry(0.17, 0.3, 0.44, 10); g.skirt.translate(0, -0.2, 0); g.skirt.scale(1, 1, 0.85);
  g.head = new THREE.SphereGeometry(0.24, 16, 12);
  g.cap = new THREE.SphereGeometry(0.212, 14, 8, 0, TAU, 0, PI * 0.45);
  g.ball = new THREE.SphereGeometry(1, 10, 8);
  g.box = new THREE.BoxGeometry(1, 1, 1);
  g.cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  g.cone = new THREE.CylinderGeometry(0.04, 1, 1, 10);
  g.upper = new THREE.CylinderGeometry(0.06, 0.052, 0.3, 7); g.upper.translate(0, -0.15, 0);
  g.fore = new THREE.LatheGeometry([new THREE.Vector2(0.001, 0), new THREE.Vector2(0.05, 0), new THREE.Vector2(0.044, -0.24), new THREE.Vector2(0.062, -0.29), new THREE.Vector2(0.055, -0.345), new THREE.Vector2(0.001, -0.37)].reverse(), 7);
  g.thigh = new THREE.CylinderGeometry(0.088, 0.07, 0.42, 7); g.thigh.translate(0, -0.21, 0);
  g.shin = new THREE.CylinderGeometry(0.066, 0.052, 0.4, 7); g.shin.translate(0, -0.2, 0);
  g.foot = new THREE.BoxGeometry(0.12, 0.08, 0.26); g.foot.translate(0, -0.42, 0.06);
  g.blob = new THREE.PlaneGeometry(1.1, 1.1); g.blob.rotateX(-PI / 2);
  RG = g; return g;
}
var POSE_KEYS = ['hy', 'hz', 'hx', 'hrx', 'hry', 'hrz', 'spx', 'spy', 'spz', 'hdx', 'hdy', 'hdz', 'aLx', 'aLy', 'aLz', 'eL', 'aRx', 'aRy', 'aRz', 'eR', 'lLx', 'lLz', 'kL', 'lRx', 'lRz', 'kR'];
function newPose() { var p = {}; for (var i = 0; i < POSE_KEYS.length; i++) p[POSE_KEYS[i]] = 0; p.aLz = p.aRz = 0.14; return p; }
function resetPose(p) { for (var i = 0; i < POSE_KEYS.length; i++) p[POSE_KEYS[i]] = 0; p.aLz = p.aRz = 0.14; }

var SKINS = ['#f6d3b3', '#eec39a', '#d9a577', '#fbe0c8'];
function makeRig(o) {
  o = o || {}; var G = rigGeo(), R = { o: o };
  var skin = o.skin || SKINS[0], skinHex = parseInt(skin.slice(1), 16);
  var mShirt = lamb(o.shirt == null ? 0xffffff : o.shirt), mPants = lamb(o.pants == null ? 0x2b3a55 : o.pants), mShoe = lamb(o.shoes == null ? 0x222222 : o.shoes), mSkin = lamb(skinHex), mHair = lamb(o.hair == null ? 0x1e1a18 : o.hair);
  var sleeve = o.sleeve === 'short' ? mSkin : mShirt, legM = o.shorts ? mSkin : mPants;
  var cast = !!o.cast;
  function mesh(geo, mat, parent, x, y, z) { var m = new THREE.Mesh(geo, mat); if (x != null) m.position.set(x, y, z); m.castShadow = cast; parent.add(m); return m; }
  R.root = new THREE.Group();
  R.hips = new THREE.Group(); R.hips.rotation.order = 'YXZ'; R.root.add(R.hips);
  mesh(G.pelvis, o.skirt ? mShirt : mPants, R.hips);
  if (o.skirt) mesh(G.skirt, lamb(o.skirtCol == null ? o.pants : o.skirtCol), R.hips);
  R.spine = new THREE.Group(); R.hips.add(R.spine);
  var torso = mesh(G.torso, mShirt, R.spine); if (o.fat) torso.scale.set(o.fat, 1, o.fat * 1.1);
  if (o.tie != null) { var tie = mesh(G.box, lamb(o.tie), R.spine, 0, 0.36, 0.142); tie.scale.set(0.05, 0.26, 0.02); }
  if (o.jacket != null) { var jk = mesh(G.torso, lamb(o.jacket), R.spine); jk.scale.set(1.08, 1.0, 1.06); jk.position.z = -0.012; var sh = mesh(G.box, mShirt, R.spine, 0, 0.36, 0.13); sh.scale.set(0.13, 0.3, 0.03); }
  if (o.apron != null) { var ap = mesh(G.box, lamb(o.apron), R.spine, 0, 0.2, 0.135); ap.scale.set(0.3, 0.42, 0.03); }
  if (o.bag != null) { var bg = mesh(G.box, lamb(o.bag), R.spine, 0, 0.26, -0.2); bg.scale.set(0.3, 0.36, 0.14); }
  R.neck = new THREE.Group(); R.neck.position.y = 0.52; R.spine.add(R.neck);
  R.headMat = new THREE.MeshLambertMaterial({ map: faceTex(skin, o.face || 0, 'neutral') });
  R.head = mesh(G.head, R.headMat, R.neck, 0, 0.21, 0);
  R.hatSlot = new THREE.Group(); R.hatSlot.position.y = 0.21; R.hatSlot.scale.setScalar(1.2); R.neck.add(R.hatSlot);
  R.hairG = new THREE.Group(); R.hairG.position.y = 0.21; R.hairG.scale.setScalar(1.2); R.neck.add(R.hairG);
  var hs = o.hairStyle || 0, hm, cap;
  function capMesh(tilt) { cap = mesh(G.cap, mHair, R.hairG); cap.rotation.x = (tilt == null ? -0.35 : tilt) - 0.22; return cap; }
  if (hs === 0) capMesh();
  else if (hs === 1) { capMesh(-0.3); hm = mesh(G.cyl, mHair, R.hairG, 0, -0.1, -0.1); hm.scale.set(0.19, 0.34, 0.12); }
  else if (hs === 2) { capMesh(); hm = mesh(G.ball, mHair, R.hairG, 0, 0.22, -0.06); hm.scale.set(0.09, 0.09, 0.09); }
  else if (hs === 3) { hm = mesh(G.cyl, mHair, R.hairG, 0, -0.02, -0.03); hm.scale.set(0.205, 0.09, 0.2); }
  else if (hs === 4) { hm = mesh(G.ball, mHair, R.hairG, 0, 0.07, -0.04); hm.scale.set(0.25, 0.21, 0.24); }
  else if (hs === 5) { capMesh(-0.15); cap.material = lamb(o.capCol == null ? 0xe5533c : o.capCol); hm = mesh(G.box, cap.material, R.hairG, 0, 0.09, 0.2); hm.scale.set(0.24, 0.025, 0.2); }
  else if (hs === 6) { capMesh(); hm = mesh(G.ball, mHair, R.hairG, 0.21, 0.0, -0.04); hm.scale.set(0.07, 0.1, 0.07); hm = mesh(G.ball, mHair, R.hairG, -0.21, 0.0, -0.04); hm.scale.set(0.07, 0.1, 0.07); }
  else if (hs === 7) { // police cap
    capMesh(-0.3); var pc = lamb(0x1d2f55); hm = mesh(G.cyl, pc, R.hairG, 0, 0.17, 0); hm.scale.set(0.215, 0.09, 0.215); hm = mesh(G.box, lamb(0x111111), R.hairG, 0, 0.13, 0.19); hm.scale.set(0.26, 0.02, 0.16); hm = mesh(G.ball, lamb(0xe8c75a), R.hairG, 0, 0.17, 0.215); hm.scale.set(0.035, 0.035, 0.012);
  } else if (hs === 8) { capMesh(-0.3); hm = mesh(G.ball, mHair, R.hairG, 0, 0.02, -0.25); hm.scale.set(0.07, 0.16, 0.07); hm.rotation.x = 0.5; }
  // arms
  function arm(side) {
    var sh = new THREE.Group(); sh.position.set(side * 0.255, 0.45, 0); R.spine.add(sh);
    mesh(G.upper, sleeve, sh);
    var elb = new THREE.Group(); elb.position.y = -0.3; sh.add(elb);
    mesh(G.fore, o.sleeve === 'long' ? mShirt : mSkin, elb);
    if (o.sleeve === 'long') { var hd = mesh(G.ball, mSkin, elb, 0, -0.31, 0); hd.scale.set(0.058, 0.066, 0.058); }
    var hand = new THREE.Group(); hand.position.y = -0.33; elb.add(hand);
    return { sh: sh, el: elb, hand: hand };
  }
  R.aL = arm(1); R.aR = arm(-1);
  function leg(side) {
    var hp = new THREE.Group(); hp.position.set(side * 0.1, -0.04, 0); R.hips.add(hp);
    mesh(G.thigh, legM, hp);
    var kn = new THREE.Group(); kn.position.y = -0.42; hp.add(kn);
    mesh(G.shin, (o.shorts || o.skirt) ? mSkin : mPants, kn); mesh(G.foot, mShoe, kn);
    return { hp: hp, kn: kn };
  }
  R.lL = leg(1); R.lR = leg(-1);
  // props
  R.phone = mesh(G.box, lamb(0x15171c), R.aR.hand, 0, -0.03, 0.03); R.phone.scale.set(0.075, 0.15, 0.015); R.phone.visible = false;
  if (o.cane) { var cn = mesh(G.cyl, lamb(0x6a4a2a), R.aR.hand, 0, -0.3, 0.02); cn.scale.set(0.014, 0.75, 0.014); }
  R.blob = new THREE.Mesh(G.blob, RIG_BLOB || (RIG_BLOB = new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false })));
  R.blob.position.y = 0.03; R.blob.renderOrder = 2; R.root.add(R.blob);
  R.scale = o.scale || 1; R.root.scale.setScalar(R.scale);
  R.pose = newPose(); R.cur = newPose(); R.face = 'neutral'; R.t = Math.random() * 10; R.snap = true;
  R.skin = skin; R.faceStyle = o.face || 0;
  return R;
}
var RIG_BLOB = null;
function rigFace(R, expr) { if (R.face === expr) return; R.face = expr; R.headMat.map = faceTex(R.skin, R.faceStyle, expr); }
function rigApply(R, dt, rate) {
  var c = R.cur, p = R.pose, k = R.snap ? 1 : 1 - Math.exp(-(rate || 14) * dt), i, key; R.snap = false;
  for (i = 0; i < POSE_KEYS.length; i++) { key = POSE_KEYS[i]; c[key] += (p[key] - c[key]) * k; }
  R.hips.position.set(c.hx, 0.88 + c.hy, c.hz); R.hips.rotation.set(c.hrx, c.hry, c.hrz);
  R.spine.rotation.set(c.spx, c.spy, c.spz); R.neck.rotation.set(c.hdx, c.hdy, c.hdz);
  R.aL.sh.rotation.set(-c.aLx, c.aLy, c.aLz); R.aL.el.rotation.x = -c.eL;
  R.aR.sh.rotation.set(-c.aRx, -c.aRy, -c.aRz); R.aR.el.rotation.x = -c.eR;
  R.lL.hp.rotation.set(-c.lLx, 0, c.lLz); R.lL.kn.rotation.x = c.kL;
  R.lR.hp.rotation.set(-c.lRx, 0, -c.lRz); R.lR.kn.rotation.x = c.kR;
}

// ---- poses --------------------------------------------------------------------------
// t: seconds on the character's own clock. s: phase for locomotion (advances with distance).
function gait(p, s, amp, knee, arm, elbow) {
  var a = Math.sin(s), c = Math.cos(s);
  p.lLx = a * amp; p.lRx = -a * amp; p.kL = Math.max(0, c) * knee + 0.05; p.kR = Math.max(0, -c) * knee + 0.05;
  p.aLx = -a * arm; p.aRx = a * arm; p.eL = p.eR = elbow; p.spy = a * 0.08; p.hy = Math.cos(s * 2) * 0.025 * amp;
}
var ANIM = {
  idle: function (p, t) { p.spx = Math.sin(t * 1.8) * 0.02; p.eL = p.eR = 0.12; p.hdy = Math.sin(t * 0.5) * 0.12; },
  walk: function (p, t, s) { gait(p, s, 0.52, 0.8, 0.45, 0.25); },
  oldwalk: function (p, t, s) { gait(p, s, 0.3, 0.45, 0.15, 0.3); p.spx = 0.3; p.hdx = -0.2; p.aRx = 0.5; p.eR = 0.5; },
  run: function (p, t, s) { gait(p, s, 0.95, 1.5, 0.95, 1.35); p.hrx = 0.2; p.hy -= 0.03; },
  air: function (p, t) { p.aLz = p.aRz = 1.9 + Math.sin(t * 20) * 0.2; p.lLx = 0.7; p.kL = 1.2; p.lRx = -0.3; p.kR = 0.7; p.spx = -0.1; },
  crawl: function (p, t, s) {
    var a = Math.sin(s), c = Math.cos(s);
    p.hrx = 1.42; p.hy = -0.69; p.hry = a * 0.14; p.hdx = -1.0; p.spz = a * 0.1;
    p.aLx = 2.5 + a * 0.5; p.aRx = 2.5 - a * 0.5; p.aLz = 0.55; p.aRz = 0.55; p.eL = 1.0 - a * 0.6; p.eR = 1.0 + a * 0.6;
    p.lLx = 0.15 + Math.max(0, -a) * 0.5; p.lRx = 0.15 + Math.max(0, a) * 0.5; p.lLz = 0.3 + Math.max(0, -a) * 0.4; p.lRz = 0.3 + Math.max(0, a) * 0.4; p.kL = Math.max(0, -a) * 1.2; p.kR = Math.max(0, a) * 1.2;
  },
  swim: function (p, t, s) {
    ANIM.crawl(p, t, t * 7); p.hy = -0.55; p.aLx = 1.6 + Math.sin(t * 7) * 1.5; p.aRx = 1.6 - Math.sin(t * 7) * 1.5; p.eL = p.eR = 0.2; p.kL = Math.max(0, Math.sin(t * 16)) * 0.8; p.kR = Math.max(0, -Math.sin(t * 16)) * 0.8; p.lLz = p.lRz = 0.1;
  },
  spin: function (p, t) { p.aLz = p.aRz = 1.5; p.lRx = 0.5; p.kR = 1.5; p.lRz = 0.5; p.hdz = 0.2; p.hy = Math.sin(t * 8) * 0.03; p.spx = -0.08; },
  dogeza: function (p, t) {
    var b = Math.max(0, Math.sin(t * 9)) * 0.28;
    p.hy = -0.6; p.hz = -0.1; p.hrx = 1.3 - b; p.lLx = p.lRx = 2.42 - b; p.kL = p.kR = 2.55; p.lLz = p.lRz = 0.12;
    p.aLx = p.aRx = 2.5; p.aLz = p.aRz = 0.3; p.eL = p.eR = 0.5; p.hdx = 0.3 - b;
  },
  tpose: function (p, t) { p.aLz = p.aRz = PI / 2; p.hy = 0.04; },
  bridge: function (p, t, s) {
    var a = Math.sin(s);
    p.hry = PI; p.hrx = -1.32; p.hy = -0.3 + Math.cos(s * 2) * 0.02; p.hdx = -1.15;
    p.aLx = -1.45 + a * 0.35; p.aRx = -1.45 - a * 0.35; p.aLz = p.aRz = 0.25; p.eL = Math.max(0, -a) * 0.5; p.eR = Math.max(0, a) * 0.5;
    p.lLx = 0.15 - a * 0.35; p.lRx = 0.15 + a * 0.35; p.kL = 1.42 - a * 0.3; p.kR = 1.42 + a * 0.3; p.lLz = p.lRz = 0.22;
  },
  hop: function (p, t) {
    var a = Math.sin(t * 7.5), c = Math.cos(t * 7.5);
    p.hx = a * 0.85; p.hy = -0.16 + Math.abs(c) * 0.2; p.hrz = -c * 0.22; p.spx = 0.3;
    p.lLz = 0.3 + Math.max(0, c) * 0.5; p.lRz = 0.3 + Math.max(0, -c) * 0.5; p.kL = 0.7; p.kR = 0.7; p.lLx = p.lRx = 0.45;
    p.aLz = 0.9 + c * 0.5; p.aRz = 0.9 - c * 0.5; p.eL = p.eR = 0.9;
  },
  dive: function (p, t) { p.hrx = 1.5; p.hy = -0.66; p.aLx = p.aRx = 3.0; p.aLz = p.aRz = 0.12; p.hdx = -1.0; p.lLx = 0.1; p.lRx = 0.02; p.kL = 0.2 + Math.sin(t * 25) * 0.15; p.kR = 0.2 - Math.sin(t * 25) * 0.15; },
  dead: function (p, t) {
    var tw = (t % 2.4) < 0.18 ? 0.35 : 0;
    p.hrx = -1.52; p.hy = -0.74; p.aLz = 1.25; p.aRz = 0.9; p.eR = 0.5; p.lLz = 0.32; p.lRz = 0.2; p.kR = tw; p.lRx = tw * 0.6; p.hdy = 0.5; p.hdx = -0.1;
  },
  ninja: function (p, t, s) { gait(p, s, 1.0, 1.6, 0, 0.1); p.hrx = 0.62; p.hdx = -0.5; p.aLx = p.aRx = -1.25; p.aLz = p.aRz = 0.3; p.hy -= 0.06; },
  moon: function (p, t, s) {
    var a = Math.sin(s), c = Math.cos(s);
    p.lLx = a * 0.42; p.lRx = -a * 0.42; p.kL = Math.max(0, -c) * 0.75; p.kR = Math.max(0, c) * 0.75; p.hy = -0.03;
    p.aLx = a * 0.25; p.aRx = -a * 0.25; p.eL = p.eR = 0.5; p.hdx = 0.25; p.spx = 0.06; p.hry = a * 0.12; p.aLz = p.aRz = 0.2;
  },
  laugh: function (p, t) {
    var s = Math.sin(t * 17);
    p.lLz = p.lRz = 0.34; p.aLz = p.aRz = 0.95; p.aLx = p.aRx = -0.2; p.eL = p.eR = 2.1; p.aLy = p.aRy = -1.1;
    p.hrx = -0.22; p.spx = -0.1 + s * 0.035; p.hdx = -0.45 + s * 0.05; p.hy = s * 0.012;
  },
  worm: function (p, t) {
    var a = (Math.sin(t * 4.2) + 1) / 2; // 0 flat .. 1 arched
    p.hrx = 1.45 - a * 0.75; p.hy = -0.7 + a * 0.52; p.spx = a * 1.25; p.hdx = -0.9 + a * 0.5; p.hz = -a * 0.2;
    p.aLx = p.aRx = 2.7 - a * 1.6; p.aLz = p.aRz = 0.15; p.lLx = p.lRx = a * 1.45; p.kL = p.kR = 0.05;
  },
  fly: function (p, t) { var s = Math.sin(t * 15); p.hrx = 0.55; p.aLz = p.aRz = 1.45 + s * 0.85; p.eL = p.eR = 0.3 - s * 0.2; p.lLx = -0.35; p.lRx = -0.2; p.kL = 0.3; p.kR = 0.5; p.hdx = -0.45; },
  dance: function (p, t) {
    var k = Math.floor(t / 3.6) % 3, b = t * 8.4, s = Math.sin(b), c = Math.cos(b);
    if (k === 0) { // pumping
      p.aLx = 2.7 + s * 0.4; p.aRx = 2.7 - s * 0.4; p.eL = 0.6 + s * 0.6; p.eR = 0.6 - s * 0.6; p.aLz = p.aRz = 0.3;
      p.hrz = s * 0.2; p.hx = s * 0.1; p.hy = -0.08 + Math.abs(c) * 0.08; p.kL = p.kR = 0.5; p.lLx = p.lRx = 0.25; p.hdz = -s * 0.25; p.spz = -s * 0.15;
    } else if (k === 1) { // sideways wave + knee lifts
      p.aLz = 1.4 + s * 0.5; p.aRz = 1.4 - s * 0.5; p.eL = 1.2 + c * 0.6; p.eR = 1.2 - c * 0.6; p.aLx = p.aRx = 0.3;
      p.lLx = Math.max(0, s) * 1.3; p.kL = Math.max(0, s) * 1.6; p.lRx = Math.max(0, -s) * 1.3; p.kR = Math.max(0, -s) * 1.6; p.hy = Math.abs(s) * 0.06; p.hry = s * 0.4; p.hdy = -s * 0.4;
    } else { // wiggle
      p.spz = Math.sin(b * 0.5) * 0.45; p.hrz = -Math.sin(b * 0.5) * 0.35; p.hx = Math.sin(b * 0.5) * 0.16; p.aLx = p.aRx = 3.0; p.aLz = 0.35 + s * 0.3; p.aRz = 0.35 - s * 0.3; p.eL = p.eR = 0.5 + c * 0.4;
      p.kL = p.kR = 0.6 + c * 0.3; p.lLx = p.lRx = 0.3 + c * 0.15; p.hy = -0.1; p.hdz = Math.sin(b * 0.5) * 0.3;
    }
  },
  shout: function (p, t) { var s = Math.sin(t * 30) * 0.03; p.hrx = -0.2; p.spx = -0.22 + s; p.hdx = -0.42; p.aLx = p.aRx = 1.5; p.aLz = p.aRz = 0.75; p.eL = p.eR = 2.05; p.aLy = p.aRy = -0.6; p.lLz = p.lRz = 0.25; p.kL = p.kR = 0.2; p.lLx = p.lRx = 0.1; },
  worship: function (p, t) { var b = (Math.sin(t * 6) + 1) / 2; p.spx = 0.25 + b * 0.75; p.hrx = 0.1 + b * 0.25; p.hdx = 0.2; p.aLx = p.aRx = 1.25; p.aLz = p.aRz = -0.3; p.eL = p.eR = 1.5; p.kL = p.kR = 0.15 + b * 0.2; p.lLx = p.lRx = 0.08 + b * 0.1; },
  bell: function (p, t) { var s = Math.sin(t * 16); p.aLx = 2.5 + s * 0.35; p.aRx = 2.5 + s * 0.35; p.aLz = p.aRz = -0.12; p.eL = p.eR = 0.5 - s * 0.4; p.hy = -0.05 + s * 0.05; p.kL = p.kR = 0.3 - s * 0.2; p.lLx = p.lRx = 0.15; p.hdx = -0.5; p.spz = s * 0.06; },
  sit: function (p, t) { p.hy = -0.38; p.lLx = p.lRx = 1.45; p.kL = p.kR = 1.4; p.aLx = p.aRx = 1.0; p.aLz = p.aRz = 0.45; p.eL = p.eR = 0.9; },
  swingpose: function (p, t, s) { // s = swing angle
    p.hy = 0; p.lLx = p.lRx = 0.2 + s * 0.2; p.kL = p.kR = 0.15 + Math.max(0, -s) * 1.2; p.aLx = p.aRx = 2.2; p.aLz = p.aRz = 0.5; p.eL = p.eR = 0.4; p.hrx = -s * 0.35; p.hdx = -0.2;
  },
  hide: function (p, t) { p.hy = -0.5; p.lLx = p.lRx = 2.0; p.kL = p.kR = 2.5; p.aLx = p.aRx = 0.9; p.eL = p.eR = 2.2; p.spx = 0.4; p.hdx = 0.3; },
  popout: function (p, t) { p.aLz = p.aRz = 2.5; p.eL = p.eR = 0.2; p.hdx = -0.3; p.spx = -0.15; p.hy = 0.0; p.lLx = p.lRx = 0.4; p.kL = p.kR = 0.8; },
  surf: function (p, t) { p.hy = -0.14; p.lLz = p.lRz = 0.35; p.kL = p.kR = 0.55; p.lLx = p.lRx = 0.3; p.aLz = 1.5 + Math.sin(t * 5) * 0.25; p.aRz = 1.5 - Math.sin(t * 5) * 0.25; p.hrz = Math.sin(t * 5) * 0.1; p.hry = 0.9; p.hdy = -0.9; },
  tumble: function (p, t) { p.hrx = t * 11; p.hy = -0.45; p.lLx = p.lRx = 1.6; p.kL = p.kR = 2.0; p.aLx = p.aRx = 1.0; p.eL = p.eR = 1.8; p.spx = 0.5; },
  dizzy: function (p, t) { p.hrz = Math.sin(t * 3.3) * 0.28; p.hx = Math.sin(t * 3.3) * 0.2; p.hrx = Math.cos(t * 2.7) * 0.18; p.aLz = 0.5 + Math.sin(t * 5) * 0.3; p.aRz = 0.5 - Math.sin(t * 5) * 0.3; p.kL = p.kR = 0.35; p.lLx = p.lRx = 0.18; p.hdz = Math.sin(t * 4) * 0.4; },
  getup: function (p, t) { p.hy = -0.45; p.hrx = 0.7; p.kL = 1.9; p.lLx = 1.6; p.kR = 2.3; p.lRx = 0.6; p.aLx = p.aRx = 0.9; p.eL = p.eR = 0.4; },
  wearcone: function (p, t) { p.aLx = p.aRx = 2.9; p.aLz = p.aRz = -0.1; p.eL = p.eR = 1.0; p.hdx = -0.1; },
  // --- NPC reactions ---
  stare: function (p, t) { p.aRx = 1.1; p.eR = 2.3; p.aRz = -0.2; p.aLx = 0.5; p.eL = 1.5; p.aLz = -0.3; p.hdz = 0.15; p.spx = 0.05; p.hrz = 0.05; },
  film: function (p, t) { p.aRx = 1.5; p.eR = 0.75; p.aRz = -0.1; p.aLx = 1.45; p.eL = 0.9; p.aLz = -0.2; p.hdx = 0.05; p.hy = Math.sin(t * 2) * 0.01; },
  nlaugh: function (p, t) { var s = Math.sin(t * 18); p.spx = 0.32 + s * 0.05; p.aLx = 0.7; p.eL = 1.7; p.aLz = -0.3; p.aRx = 1.4; p.eR = 0.3; p.aRz = 0.1; p.hdx = -0.2 + s * 0.06; p.hy = s * 0.012; p.kL = p.kR = 0.2; p.lLx = p.lRx = 0.1; },
  flee: function (p, t, s) { gait(p, s, 1.0, 1.5, 0, 0); p.hrx = 0.25; p.aLx = p.aRx = 0.3; p.aLz = 2.5 + Math.sin(t * 22) * 0.35; p.aRz = 2.5 - Math.sin(t * 22) * 0.35; p.eL = p.eR = 0.4; },
  scold: function (p, t) { var s = Math.sin(t * 13); p.aRx = 1.45 + s * 0.18; p.eR = 0.15; p.aRz = 0.0; p.aLz = 0.8; p.eL = 1.9; p.aLy = -1.0; p.spx = 0.14; p.hdx = 0.05 + s * 0.04; },
  clap: function (p, t) { var s = Math.sin(t * 20); p.aLx = p.aRx = 1.25; p.eL = p.eR = 1.2; p.aLz = -0.12 + Math.max(0, s) * 0.3; p.aRz = -0.12 + Math.max(0, s) * 0.3; p.hy = Math.abs(Math.sin(t * 6)) * 0.03; },
  worry: function (p, t) { p.spx = 0.35; p.hdx = 0.25; p.aLx = p.aRx = 1.2; p.eL = p.eR = 2.0; p.aLz = p.aRz = -0.2; p.kL = p.kR = 0.3; p.lLx = p.lRx = 0.15; p.hx = Math.sin(t * 3) * 0.03; },
  call: function (p, t) { p.aRx = 0.55; p.eR = 2.55; p.aRz = 0.35; p.aRy = 0.3; p.hdz = -0.12; p.aLx = 0.3; p.eL = 0.6; p.hdy = Math.sin(t * 1.5) * 0.3; },
  cower: function (p, t) { var s = Math.sin(t * 30) * 0.015; p.hy = -0.42 + s; p.lLx = p.lRx = 1.9; p.kL = p.kR = 2.3; p.spx = 0.5; p.aLx = p.aRx = 2.6; p.eL = p.eR = 2.0; p.aLz = p.aRz = 0.3; p.hdx = 0.4; },
  whistle: function (p, t) { p.aRx = 1.3; p.eR = 2.4; p.aRz = -0.25; p.aLx = 1.5; p.eL = 0.1; p.aLz = 0.0; p.hrx = 0.1; },
  salute: function (p, t) { p.aRz = 1.35; p.eR = 2.3; p.aRx = 0.2; p.aRy = -0.4; },
  grab: function (p, t) { p.aLx = p.aRx = 1.4; p.eL = p.eR = 0.3; p.aLz = p.aRz = -0.1; p.hrx = 0.15; },
  bow: function (p, t) { p.spx = 0.9; p.hrx = 0.2; p.hdx = 0.3; p.aLz = p.aRz = 0.1; },
  peck: function (p, t) { p.spx = 0.6; p.hdx = 0.5; }
};
function animPose(R, name, t, s) { resetPose(R.pose); (ANIM[name] || ANIM.idle)(R.pose, t, s || 0); }

// ---- hats (player cosmetics; some NPC use) --------------------------------------------
var HATS = {
  none: { name: 'なし', mult: 1.0 },
  cone: { name: 'カラーコーン', mult: 1.2 },
  bag: { name: '紙袋', mult: 1.15 },
  afro: { name: 'アフロ', mult: 1.15 },
  tono: { name: 'ちょんまげ', mult: 1.25 },
  hato: { name: 'ハトの頭', mult: 1.35 }
};
function setHat(R, id) {
  var s = R.hatSlot, G = rigGeo(), m; while (s.children.length) s.remove(s.children[0]);
  R.hairG.visible = !(id === 'bag' || id === 'afro' || id === 'hato' || id === 'tono');
  R.head.visible = id !== 'hato';
  function add(geo, col, x, y, z, sx, sy, sz) { m = new THREE.Mesh(geo, lamb(col)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; s.add(m); return m; }
  if (id === 'cone') { add(G.cone, 0xf2662a, 0, 0.36, 0, 0.26, 0.62, 0.26); add(G.box, 0xf2662a, 0, 0.06, 0, 0.5, 0.03, 0.5); add(G.cyl, 0xffffff, 0, 0.36, 0, 0.142, 0.1, 0.142); }
  else if (id === 'bag') { add(G.box, 0xc9a26a, 0, 0.04, 0, 0.46, 0.56, 0.44); add(G.box, 0x1b1b1f, 0.085, 0.03, 0.222, 0.07, 0.07, 0.01); add(G.box, 0x1b1b1f, -0.085, 0.03, 0.222, 0.07, 0.07, 0.01); add(G.box, 0xb08a55, 0, 0.3, 0, 0.47, 0.03, 0.45); }
  else if (id === 'afro') { add(G.ball, 0x1e1a18, 0, 0.1, -0.05, 0.36, 0.33, 0.35); }
  else if (id === 'tono') { add(G.cap, 0x1e1a18, 0, 0, 0, 1.02, 0.5, 1.02).position.y = 0.0; m.scale.set(1.02, 0.5, 1.02); add(G.ball, 0x1e1a18, 0, 0.0, -0.05, 0.215, 0.12, 0.2).position.y = -0.02; add(G.cyl, 0x1e1a18, 0, 0.23, 0.02, 0.035, 0.2, 0.035).rotation.x = 1.25; add(G.ball, 0x1e1a18, 0, 0.2, -0.1, 0.05, 0.05, 0.05); }
  else if (id === 'hato') { add(G.ball, 0x8f9aa8, 0, 0.02, 0, 0.23, 0.25, 0.23); add(G.cone, 0xe9a23a, 0, 0.0, 0.3, 0.07, 0.2, 0.07).rotation.x = PI / 2; add(G.ball, 0xf08a1c, 0.12, 0.08, 0.17, 0.05, 0.05, 0.03); add(G.ball, 0xf08a1c, -0.12, 0.08, 0.17, 0.05, 0.05, 0.03); add(G.ball, 0x111111, 0.125, 0.08, 0.19, 0.022, 0.022, 0.02); add(G.ball, 0x111111, -0.125, 0.08, 0.19, 0.022, 0.022, 0.02); add(G.cyl, 0x4e9a7a, 0, -0.17, 0, 0.17, 0.1, 0.17); }
  R.hat = id;
}


// ===== 07_input.js =====
// ---- input: touch (stick + look drag + buttons), keyboard, mouse -----------------
var INPUT = {
  mx: 0, mz: 0, stickMag: 0, lookDX: 0, lookDY: 0, keys: {}, pressed: {}, jumpHeld: false,
  stick: null, look: null, enabled: false, pointerLocked: false, lastTouchTime: 0, stickEl: null
};
function press(a) { INPUT.pressed[a] = true; }
function consume(a) { var v = INPUT.pressed[a]; INPUT.pressed[a] = false; return !!v; }
function clearPressed() { INPUT.pressed = {}; INPUT.lookDX = 0; INPUT.lookDY = 0; }
function isTouchDevice() { return INPUT.lastTouchTime > 0 || ('ontouchstart' in window && navigator.maxTouchPoints > 0); }

function initInput() {
  var host = CANVAS_HOST;
  var stickEl = el('div', 'kk-stick', '<div class="knob"></div>', UI); stickEl.style.display = 'none';
  INPUT.stickEl = stickEl;
  host.addEventListener('pointerdown', function (e) {
    audioInit();
    if (!INPUT.enabled) return;
    if (e.pointerType === 'mouse') {
      if (!INPUT.pointerLocked) {
        INPUT.mdrag = { x: e.clientX, y: e.clientY };
        if (host.requestPointerLock && !isTouchDevice()) { try { var pr = host.requestPointerLock(); if (pr && pr.catch) pr.catch(function () {}); } catch (er) {} }
      } else if (e.button === 0) press('act');
      return;
    }
    INPUT.lastTouchTime = now();
    var w = RENDER.w;
    if (e.clientX < w * 0.45 && !INPUT.stick) {
      INPUT.stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY };
      stickEl.style.display = 'block'; stickEl.style.left = (e.clientX - 60) + 'px'; stickEl.style.top = (e.clientY - 60) + 'px';
      stickEl.firstChild.style.transform = 'translate(0px,0px)';
    } else if (!INPUT.look) {
      INPUT.look = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
    try { host.setPointerCapture(e.pointerId); } catch (er) {}
    e.preventDefault();
  }, { passive: false });
  host.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') {
      if (INPUT.pointerLocked && INPUT.enabled) { INPUT.lookDX += e.movementX || 0; INPUT.lookDY += e.movementY || 0; }
      else if (INPUT.mdrag && INPUT.enabled && (e.buttons & 1)) { INPUT.lookDX += (e.clientX - INPUT.mdrag.x) * 1.4; INPUT.lookDY += (e.clientY - INPUT.mdrag.y) * 1.4; INPUT.mdrag.x = e.clientX; INPUT.mdrag.y = e.clientY; }
      return;
    }
    var s = INPUT.stick;
    if (s && s.id === e.pointerId) {
      var dx = e.clientX - s.ox, dy = e.clientY - s.oy, d = Math.sqrt(dx * dx + dy * dy), R = 56;
      if (d > R * 1.5) { s.ox += dx * (1 - R * 1.5 / d); s.oy += dy * (1 - R * 1.5 / d); stickEl.style.left = (s.ox - 60) + 'px'; stickEl.style.top = (s.oy - 60) + 'px'; dx = e.clientX - s.ox; dy = e.clientY - s.oy; d = Math.sqrt(dx * dx + dy * dy); }
      var k = Math.min(1, d / R);
      INPUT.mx = d > 6 ? dx / d * k : 0; INPUT.mz = d > 6 ? dy / d * k : 0; INPUT.stickMag = d > 6 ? k : 0;
      var kx = Math.min(d, R) * (d ? dx / d : 0), ky = Math.min(d, R) * (d ? dy / d : 0);
      stickEl.firstChild.style.transform = 'translate(' + kx + 'px,' + ky + 'px)';
    }
    var l = INPUT.look;
    if (l && l.id === e.pointerId) { INPUT.lookDX += (e.clientX - l.x) * 1.7; INPUT.lookDY += (e.clientY - l.y) * 1.7; l.x = e.clientX; l.y = e.clientY; }
  });
  var end = function (e) {
    if (e.pointerType === 'mouse') INPUT.mdrag = null;
    if (INPUT.stick && INPUT.stick.id === e.pointerId) { INPUT.stick = null; INPUT.mx = INPUT.mz = 0; INPUT.stickMag = 0; stickEl.style.display = 'none'; }
    if (INPUT.look && INPUT.look.id === e.pointerId) INPUT.look = null;
  };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end); host.addEventListener('lostpointercapture', end);
  document.addEventListener('pointerlockchange', function () { INPUT.pointerLocked = document.pointerLockElement === host; });
  window.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    var k = e.key.toLowerCase();
    if (!INPUT.keys[k]) {
      audioInit();
      if (k === ' ') press('jump');
      if (k === 'e' || k === 'enter') press('interact');
      if (k === 'f') press('act');
      if (k === 'q') press('prev');
      if (k === 'r' || k === 'tab') press('next');
      if (k === 'escape' || k === 'p') press('pause');
      if (k >= '0' && k <= '9') press('slot' + k);
    }
    INPUT.keys[k] = true;
    if (['tab', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { INPUT.keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', function () { INPUT.keys = {}; INPUT.jumpHeld = false; });
}
function releaseStick() { INPUT.stick = null; INPUT.look = null; INPUT.mx = INPUT.mz = 0; INPUT.stickMag = 0; if (INPUT.stickEl) INPUT.stickEl.style.display = 'none'; }
function readMove() {
  var K = INPUT.keys, x = INPUT.mx, z = INPUT.mz;
  var kx = (K['d'] || K['arrowright'] ? 1 : 0) - (K['a'] || K['arrowleft'] ? 1 : 0);
  var kz = (K['s'] || K['arrowdown'] ? 1 : 0) - (K['w'] || K['arrowup'] ? 1 : 0);
  if (kx || kz) { var l = Math.sqrt(kx * kx + kz * kz); x = kx / l; z = kz / l; if (K['shift']) { x *= 0.45; z *= 0.45; } }
  return { x: x, z: z, mag: Math.min(1, Math.sqrt(x * x + z * z)), jumpHeld: !!(K[' '] || INPUT.jumpHeld) };
}


// ===== 08_kikou.js =====
// ---- 奇行 (weird behaviour) definitions, scoring, combo, ranks, 図鑑 ------------------
// vibe: how bystanders read it → scary / funny / pity / cool
var ACTS = [
  { id: 'shout', name: '奇声', icon: '📢', kind: 'inst', dur: 1.15, kp: 34, vibe: 'scary', rank: 0, anim: 'shout', loud: 22, desc: '腹の底から意味のない声を出す。' },
  { id: 'dance', name: '謎ダンス', icon: '💃', kind: 'hold', move: 0, kps: 14, vibe: 'funny', rank: 0, anim: 'dance', desc: '振り付けは、その場で考える。' },
  { id: 'dogeza', name: '土下座', icon: '🙇', kind: 'hold', move: 0, kps: 12, vibe: 'pity', rank: 0, anim: 'dogeza', desc: '誰に、何を謝っているのか。' },
  { id: 'crawl', name: '匍匐前進', icon: '🐛', kind: 'hold', move: 1.7, kps: 11, vibe: 'pity', rank: 0, anim: 'crawl', low: true, desc: '町は戦場。' },
  { id: 'spin', name: '高速回転', icon: '🌀', kind: 'hold', move: 2.6, kps: 16, vibe: 'funny', rank: 1, anim: 'spin', desc: '回りすぎると目が回る。' },
  { id: 'hop', name: '反復横跳び', icon: '👟', kind: 'hold', move: 0, kps: 16, vibe: 'funny', rank: 1, anim: 'hop', desc: '体力測定は突然に。' },
  { id: 'tpose', name: 'Tポーズ滑走', icon: '🧍', kind: 'hold', move: 4.4, kps: 14, vibe: 'scary', rank: 2, anim: 'tpose', desc: '足を動かさずに移動する。' },
  { id: 'dead', name: '死んだふり', icon: '💀', kind: 'hold', move: 0, kps: 12, vibe: 'pity', rank: 2, anim: 'dead', low: true, desc: '車道でやると車が止まる。' },
  { id: 'dive', name: 'ヘッドスライディング', icon: '⚾', kind: 'inst', dur: 1.25, kp: 46, vibe: 'funny', rank: 3, anim: 'dive', low: true, desc: 'セーフ！（何が？）' },
  { id: 'bridge', name: 'ブリッジ歩き', icon: '🕷', kind: 'hold', move: 3.3, kps: 21, vibe: 'scary', rank: 3, anim: 'bridge', low: true, desc: '頭から先に進む。こわい。' },
  { id: 'ninja', name: '忍者走り', icon: '💨', kind: 'hold', move: 8.4, kps: 9, vibe: 'cool', rank: 4, anim: 'ninja', desc: '速い。警官より速い。' },
  { id: 'moon', name: 'ムーンウォーク', icon: '🌙', kind: 'hold', move: 2.8, kps: 18, vibe: 'cool', rank: 4, anim: 'moon', desc: '前を向いたまま後ろへ。' },
  { id: 'laugh', name: '仁王立ち高笑い', icon: '😈', kind: 'hold', move: 0, kps: 20, vibe: 'scary', rank: 5, anim: 'laugh', desc: '高い所でやると映える。' },
  { id: 'worm', name: 'シャクトリムシ', icon: '🐌', kind: 'hold', move: 1.3, kps: 24, vibe: 'funny', rank: 5, anim: 'worm', low: true, desc: '尺を取りながら進む。' },
  { id: 'fly', name: '羽ばたき飛行', icon: '🕊', kind: 'hold', move: 5.2, kps: 26, vibe: 'cool', rank: 6, anim: 'fly', desc: 'ジャンプ連打で、本当に飛べる。' }
];
// context actions (started with the interact button)
var XACTS = {
  nap: { id: 'nap', name: 'ベンチで寝る', kps: 8, vibe: 'pity', anim: 'dead' },
  worship: { id: 'worship', name: '自販機を拝む', kps: 16, vibe: 'funny', anim: 'worship' },
  bell: { id: 'bell', name: '鈴を鳴らしまくる', kps: 15, vibe: 'scary', anim: 'bell' },
  bath: { id: 'bath', name: '入浴', kps: 9, vibe: 'funny', anim: null },
  cart: { id: 'cart', name: 'カート暴走', kps: 15, vibe: 'scary', anim: 'surf' },
  surf: { id: 'surf', name: 'カーサーフィン', kps: 24, vibe: 'cool', anim: 'surf' },
  swing: { id: 'swing', name: 'ブランコ全力こぎ', kps: 14, vibe: 'funny', anim: 'swingpose' },
  slide: { id: 'slide', name: '頭から滑り台', kps: 30, vibe: 'funny', anim: 'dive' },
  hide: { id: 'hide', name: 'ゴミ箱に潜伏', kps: 0, vibe: 'pity', anim: 'hide' }
};
var ACT_BY_ID = {};
(function () { for (var i = 0; i < ACTS.length; i++) ACT_BY_ID[ACTS[i].id] = ACTS[i]; for (var k in XACTS) ACT_BY_ID[k] = XACTS[k]; })();

var RANKS = [
  { name: '一般人', kp: 0 }, { name: 'ちょっと変な人', kp: 600 }, { name: '不審者', kp: 2500 }, { name: '町の変人', kp: 7000 },
  { name: '名物奇人', kp: 16000 }, { name: '奇行師範', kp: 35000 }, { name: '伝説の奇人', kp: 70000 }, { name: '奇行神', kp: 150000 }
];
function rankOf(kp) { var r = 0; for (var i = 0; i < RANKS.length; i++) if (kp >= RANKS[i].kp) r = i; return r; }
function totalKP() { return SAVE.totalKP + (GAME.mode === 'title' ? 0 : GAME.kp); }
function curRank() { return rankOf(totalKP()); }
function actUnlocked(a) { return curRank() >= a.rank; }
var HAT_UNLOCK = { none: 0, bag: 1, afro: 3, tono: 5 }; // by rank; cone & hato are found in town

// ---- 図鑑 (achievements) ---------------------------------------------------------------
var ZUKAN = [
  { id: 'first', name: 'デビュー', hint: '人前で奇声をあげる', kp: 100 },
  { id: 'dancer', name: 'ストリートダンサー', hint: '5人以上に見られながら踊る', kp: 200 },
  { id: 'sorry', name: '誠意', hint: '警官の目の前で土下座する', kp: 300 },
  { id: 'traffic', name: '交通整理', hint: '車道で死んだふりをして車を止める', kp: 300 },
  { id: 'soldier', name: '路上の匍匐兵', hint: '匍匐前進で車道を渡りきる', kp: 250 },
  { id: 'bath', name: 'いい湯だな', hint: '噴水に10秒つかる', kp: 200 },
  { id: 'fdance', name: '噴水の主', hint: '噴水の中で踊る', kp: 300 },
  { id: 'sacrilege', name: '罰当たり', hint: '神社の賽銭箱の前でブリッジ歩き', kp: 400 },
  { id: 'bell', name: '参拝ガチ勢', hint: '神社の鈴を20回鳴らす', kp: 200 },
  { id: 'hatoking', name: 'ハトの王', hint: 'ハト5羽以上の前で踊り続ける', kp: 400, gift: 'hato' },
  { id: 'hatofoe', name: 'ハトの敵', hint: '奇声でハトを一度に5羽飛ばす', kp: 150 },
  { id: 'cone', name: 'コーンヘッド', hint: 'カラーコーンをかぶる', kp: 150 },
  { id: 'jack', name: 'びっくり箱', hint: 'ゴミ箱から飛び出して人を驚かす', kp: 300 },
  { id: 'vend', name: '自販機教', hint: '自動販売機を拝む', kp: 150 },
  { id: 'convert', name: '布教成功', hint: '拝んでいると誰かが一緒に拝みだす', kp: 500 },
  { id: 'statue', name: '銅像その2', hint: '銅像の隣でTポーズのまま5秒', kp: 300 },
  { id: 'mob', name: 'フラッシュモブ', hint: '5人以上が一緒に奇行をはじめる', kp: 800 },
  { id: 'viral', name: 'バズった', hint: '同時に8人に撮影される', kp: 600 },
  { id: 'roof', name: '屋根の上の奇人', hint: '高い所で仁王立ち高笑い', kp: 500 },
  { id: 'surf', name: 'カーサーファー', hint: '走っている車の上に5秒乗る', kp: 500 },
  { id: 'cart', name: '暴走カート', hint: 'コンビニのカートに乗って100m走る', kp: 300 },
  { id: 'slide', name: '逆転の発想', hint: '滑り台を頭から滑る', kp: 150 },
  { id: 'swing', name: '大車輪', hint: 'ブランコをこぎ続けて一回転する', kp: 500 },
  { id: 'excuse', name: '言い逃れの達人', hint: '職務質問を言い訳で切り抜ける', kp: 400 },
  { id: 'escape', name: '逃亡者', hint: '警官に追われて逃げ切る', kp: 500 },
  { id: 'regular', name: '常連さん', hint: '通算3回、交番に連行される', kp: 300 },
  { id: 'combo10', name: 'コンボマスター', hint: '10コンボを達成する', kp: 500 },
  { id: 'day10k', name: '一日一万', hint: '1日で10,000KPかせぐ', kp: 1000 },
  { id: 'nap', name: '青空ベッド', hint: 'ベンチで寝て、誰かに心配される', kp: 200 },
  { id: 'leek', name: 'ネギの舞', hint: 'ネギを持ったまま踊る', kp: 250 },
  { id: 'yokai', name: '商店街の妖怪', hint: '商店街をブリッジ歩きで40m進む', kp: 500 },
  { id: 'flight', name: '人力飛行', hint: '羽ばたいて10mより高く飛ぶ', kp: 800 },
  { id: 'change', name: '変身', hint: '電話ボックスで見た目を変える', kp: 100 },
  { id: 'crowd', name: '全員集合', hint: '同時に12人に見られる', kp: 800 },
  { id: 'lonely', name: '無観客公演', hint: '誰も見ていない場所で20秒踊り続ける', kp: 200 },
  { id: 'dizzy', name: '三半規管の限界', hint: '回りすぎて倒れる', kp: 150 },
  { id: 'kick', name: '缶けり', hint: '空き缶を10回蹴とばす', kp: 150 },
  { id: 'pond', name: '鯉の気持ち', hint: '公園の池で泳ぐ（匍匐前進）', kp: 300 },
  { id: 'allacts', name: '奇行コンプリート', hint: '15種類の奇行をすべて人前で披露する', kp: 2000 },
  { id: 'god', name: '奇行神', hint: '最高ランクに到達する', kp: 5000 }
];
var ZUKAN_BY_ID = {};
(function () { for (var i = 0; i < ZUKAN.length; i++) ZUKAN_BY_ID[ZUKAN[i].id] = ZUKAN[i]; })();
function zukan(id) {
  if (SAVE.zukan[id] || GAME.mode !== 'play') return;
  var z = ZUKAN_BY_ID[id]; if (!z) return;
  SAVE.zukan[id] = 1; GAME.newZukan.push(id);
  if (z.gift && !SAVE.hats[z.gift]) { SAVE.hats[z.gift] = 1; after(2.6, function () { toast('🎁 「' + HATS[z.gift].name + '」を手に入れた！（電話ボックスで変身）', 'gift'); }); }
  addKP(z.kp, null, true);
  toast('📖 図鑑「' + z.name + '」達成！ +' + fmt(z.kp) + 'KP', 'zukan'); SFX.fanfare();
  writeSave();
}
function zukanCount() { var n = 0; for (var k in SAVE.zukan) if (ZUKAN_BY_ID[k]) n++; return n; }

// ---- scoring -----------------------------------------------------------------------------
var FRESH = {};
var KIK = { cur: null, t: 0, lastId: null, watch: 0, popAcc: 0, popT: 0, tags: [], lonelyT: 0 };
function freshOf(id) { return FRESH[id] == null ? 1 : FRESH[id]; }
function comboMult() { return 1 + 0.15 * Math.max(0, GAME.combo - 1); }
// zone / situation bonuses → {m: multiplier, tags: []}
function contextBonus(def) {
  var m = 1, tags = [], z = PL.zone;
  if (z === 'road') { m *= 1.5; tags.push('車道'); }
  else if (z === 'shrine') { m *= 1.3; tags.push('神社'); }
  else if (z === 'fountain' && def.id !== 'bath') { m *= 1.5; tags.push('噴水'); }
  else if (z === 'pond') { m *= 1.5; tags.push('池'); }
  else if (z === 'high') { m *= 1.5; tags.push('高所'); }
  if (KIK.policeNear) { m *= 2; tags.push('警官の前'); }
  if (PL.hat && PL.hat !== 'none') { m *= HATS[PL.hat].mult; tags.push(HATS[PL.hat].name); }
  if (PL.item === 'leek') { m *= 1.15; tags.push('ネギ'); }
  return { m: m, tags: tags };
}
function addKP(v, label, silent) {
  if (GAME.mode !== 'play' && GAME.mode !== 'talk') return;
  var before = curRank();
  GAME.kp += v; if (GAME.kp < 0) GAME.kp = 0;
  if (!silent && label) popup('+' + fmt(v) + ' ' + label, 'big');
  var r = curRank();
  if (r > before) onRankUp(r);
  if (GAME.kp >= 10000) zukan('day10k');
}
function startCombo(def) {
  if (def.id === 'hide' || !def.kps && !def.kp) return;
  if (GAME.comboT > 0 && KIK.lastId && KIK.lastId !== def.id) {
    GAME.combo++; GAME.comboT = Math.max(GAME.comboT, 5);
    if (GAME.combo >= 2) { SFX.combo(GAME.combo); hudComboBump(); }
    if (GAME.combo > GAME.maxCombo) GAME.maxCombo = GAME.combo;
    if (GAME.combo >= 10) zukan('combo10');
  } else if (GAME.comboT <= 0) GAME.combo = 1;
  KIK.lastId = def.id;
}
// instant actions pay out once
function payInstant(def) {
  var W = npcWitness(def, 0.5), wm = W.n === 0 ? 0.2 : 0.6 + 0.4 * Math.min(W.n, 12), cb = contextBonus(def);
  var g = def.kp * wm * freshOf(def.id) * comboMult() * cb.m;
  FRESH[def.id] = Math.max(0.25, freshOf(def.id) - 0.22);
  if (W.n > 0) { GAME.comboT = 7; noteAct(def, W.n); }
  addKP(g); popup('+' + fmt(g) + (W.n ? '' : ' (無観客)'), W.n ? 'mid' : 'dim');
  bookStats(def, g, W.n); KIK.tags = cb.tags; KIK.tagT = 1.5;
}
function noteAct(def, n) {
  if (ACT_BY_ID[def.id] && def.rank != null && !GAME.seenActs[def.id]) {
    GAME.seenActs[def.id] = 1; SAVE.seenActs[def.id] = 1;
    var c = 0; for (var i = 0; i < ACTS.length; i++) if (SAVE.seenActs[ACTS[i].id]) c++;
    if (c >= ACTS.length) zukan('allacts');
  }
}
function bookStats(def, g, n) {
  var s = GAME.stats; s.byAct[def.id] = (s.byAct[def.id] || 0) + g; s.byZone[PL.zone] = (s.byZone[PL.zone] || 0) + g;
  if (n > s.maxWatch) s.maxWatch = n;
}
function kikouUpdate(dt) {
  var id, def = PL.kik;
  for (id in FRESH) if (!def || def.id !== id) FRESH[id] = Math.min(1, FRESH[id] + dt * 0.03);
  if (GAME.comboT > 0) { GAME.comboT -= dt; if (GAME.comboT <= 0) { GAME.combo = 0; KIK.lastId = null; } }
  if (KIK.tagT > 0) KIK.tagT -= dt;
  KIK.watch = 0; KIK.policeNear = false;
  if (!def) { KIK.cur = null; KIK.lonelyT = 0; flushPop(dt, true); return; }
  if (KIK.cur !== def) { KIK.cur = def; KIK.t = 0; }
  KIK.t += dt;
  if (def.kind === 'inst' || !def.kps) { npcWitness(def, dt); return; }
  var W = npcWitness(def, dt); KIK.watch = W.n; KIK.policeNear = W.police;
  var wm = W.n === 0 ? 0.2 : 0.6 + 0.4 * Math.min(W.n, 12), cb = contextBonus(def);
  var g = def.kps * dt * wm * freshOf(def.id) * comboMult() * cb.m;
  FRESH[def.id] = Math.max(0.25, freshOf(def.id) - dt * 0.05);
  if (W.n > 0) { GAME.comboT = 7; noteAct(def, W.n); KIK.lonelyT = 0; }
  else if (def.id === 'dance') { KIK.lonelyT += dt; if (KIK.lonelyT > 20) zukan('lonely'); }
  addKP(g); bookStats(def, g, W.n);
  KIK.popAcc += g; KIK.tags = cb.tags; KIK.tagT = 0.5;
  flushPop(dt, false);
  // situation achievements
  if (W.n >= 12) zukan('crowd');
  if (def.id === 'dance' && W.n >= 5) zukan('dancer');
  if (def.id === 'dance' && PL.zone === 'fountain') zukan('fdance');
  if (def.id === 'dance' && PL.item === 'leek' && W.n > 0) zukan('leek');
  if (def.id === 'dogeza' && W.police) zukan('sorry');
  if (def.id === 'laugh' && PL.zone === 'high') zukan('roof');
  if (def.id === 'bridge' && dist2(PL.x, PL.z, SPOT.saisen.x, SPOT.saisen.z) < 16) zukan('sacrilege');
  if (def.id === 'tpose' && dist2(PL.x, PL.z, SPOT.statue.x, SPOT.statue.z) < 9 && PL.speed < 0.3) { KIK.statueT = (KIK.statueT || 0) + dt; if (KIK.statueT > 5) zukan('statue'); } else KIK.statueT = 0;
  if (def.id === 'crawl' && PL.zone === 'pond') zukan('pond');
}
function flushPop(dt, force) {
  KIK.popT += dt;
  if ((KIK.popT > 0.7 || force) && KIK.popAcc >= 1) { popup('+' + fmt(KIK.popAcc), KIK.watch ? 'mid' : 'dim'); KIK.popAcc = 0; KIK.popT = 0; }
  if (force) KIK.popT = 0;
}
// ---- suspicion / wanted level --------------------------------------------------------------
function addSus(v) {
  if (GAME.mode !== 'play') return;
  var before = GAME.stars;
  GAME.sus = clamp(GAME.sus + v, 0, 100);
  GAME.stars = GAME.sus >= 90 ? 3 : GAME.sus >= 60 ? 2 : GAME.sus >= 30 ? 1 : 0;
  if (GAME.stars > before) { onStarsUp(GAME.stars); if (GAME.stars > GAME.peakStars) GAME.peakStars = GAME.stars; }
  if (GAME.stars === 0 && before > 0) onStarsCleared(before);
}
function onRankUp(r) {
  SFX.rankup();
  var un = []; for (var i = 0; i < ACTS.length; i++) if (ACTS[i].rank === r) un.push(ACTS[i].name);
  for (var h in HAT_UNLOCK) if (HAT_UNLOCK[h] === r && r > 0) { SAVE.hats[h] = 1; un.push('かぶりもの「' + HATS[h].name + '」'); }
  showBanner('ランクアップ！', '「' + RANKS[r].name + '」', un.length ? '新しい奇行：' + un.join('・') : '');
  GAME.rankUps.push(r);
  buildActBar();
  if (r >= RANKS.length - 1) after(3, function () { zukan('god'); });
}


// ===== 09_player.js =====
// ---- player ----------------------------------------------------------------------------
var PL = null;
var P_R = 0.34, P_H = 1.7, GRAV = 23, JUMP_V = 8.9, RUN_SPD = 6.2;
var _pp = { x: 0, z: 0 };

function initPlayer() {
  var rig = makeRig({ shirt: 0xffffff, tie: 0xd8322a, pants: 0x2b3a55, shoes: 0x1d1d1d, hair: 0x1e1a18, hairStyle: 0, face: 0, sleeve: 'long', cast: true });
  RENDER.scene.add(rig.root);
  PL = {
    rig: rig, x: 0, y: 0, z: 9.5, vx: 0, vy: 0, vz: 0, yaw: PI, camYaw: PI, camPitch: 0.3, camDist: 5.6, camX: 0, camY: 3, camZ: 14,
    onGround: true, act: null, actT: 0, ctx: null, ctxIt: null, kik: null, script: null, stun: 0, stunAnim: null,
    hat: 'none', item: null, speed: 0, ph: 0, t: 0, spinA: 0, spinT: 0, hidden: false, zone: 'plaza', water: null, waterT: 0,
    cart: null, cartSpd: 0, cartDist: 0, ride: null, surfT: 0, tiltX: 0, airT: 0, bridgeDist: 0, crawlZ0: null, fallY: 0, bathOn: false
  };
  // leek prop in the right hand
  var G = rigGeo(), lk = new THREE.Group();
  var w = new THREE.Mesh(G.cyl, lamb(0xf4f4e6)); w.scale.set(0.03, 0.55, 0.03); w.position.y = 0.2; lk.add(w);
  var gr = new THREE.Mesh(G.cyl, lamb(0x4d9c3a)); gr.scale.set(0.04, 0.4, 0.04); gr.position.y = 0.66; lk.add(gr);
  var g2 = new THREE.Mesh(G.cyl, lamb(0x5aae45)); g2.scale.set(0.03, 0.3, 0.03); g2.position.set(0.05, 0.7, 0); g2.rotation.z = -0.3; lk.add(g2);
  lk.rotation.x = PI; lk.visible = false; rig.aR.hand.add(lk); PL.leekMesh = lk;
  setPlayerHat(SAVE.hat || 'none');
}
function setPlayerHat(id) { if (!HATS[id]) id = 'none'; PL.hat = id; setHat(PL.rig, id); }
function resetPlayer(x, z, yaw) {
  PL.x = x; PL.z = z; PL.y = groundAt(x, z, 3); PL.vx = PL.vy = PL.vz = 0; PL.yaw = yaw; PL.camYaw = yaw; PL.camPitch = 0.3;
  PL.act = PL.ctx = PL.kik = PL.script = null; PL.stun = 0; PL.hidden = false; PL.cart = null; PL.cartSpd = 0; PL.ride = null; PL.tiltX = 0; PL.spinA = 0; PL.spinT = 0;
  PL.rig.snap = true; PL.rig.root.visible = true; PL.onGround = true;
  var cd = PL.camDist; PL.camX = x - Math.sin(yaw) * cd; PL.camZ = z - Math.cos(yaw) * cd; PL.camY = PL.y + 3;
}
function stopAct() { if (PL.act && PL.act.kind === 'hold') flushPop(0, true); PL.act = null; PL.spinT = 0; PL.crawlZ0 = null; hudActState(); }
function endCtx(silent) {
  var c = PL.ctx, it = PL.ctxIt; if (!c) return;
  PL.ctx = null; PL.ctxIt = null; PL.hidden = false;
  if (c.id === 'nap') { PL.y = 0.5; PL.vy = 3; }
  if (c.id === 'hide' && !silent) { PL.script = { type: 'popout', t: 0 }; PL.vy = 6.5; SFX.swoosh(); npcStartle(PL.x, PL.z, 6); }
  hudActState();
}
// perform one of the 奇行 from the action bar
function doAct(a) {
  if (GAME.mode !== 'play' || PL.stun > 0 || PL.script || !a || !actUnlocked(a)) return;
  if (PL.cart) leaveCart();
  if (PL.ctx) endCtx(true);
  if (a.kind === 'hold') {
    if (PL.act === a) { stopAct(); return; }
    if (PL.act) stopAct();
    PL.act = a; PL.actT = 0; startCombo(a);
    if (a.id === 'crawl') PL.crawlZ0 = PL.z;
    if (a.id === 'laugh') SFX.laughBig();
    if (a.id === 'fly' && PL.onGround) { PL.vy = 6; PL.onGround = false; SFX.wing(); }
    if (a.id === 'dead') SFX.thump();
  } else {
    if (PL.act && PL.act.kind === 'inst') return;
    if (PL.act) stopAct();
    PL.act = a; PL.actT = 0; startCombo(a);
    if (a.id === 'shout') { SFX.shout(PL.hat === 'hato'); fxRing(PL.x, PL.y + 0.1, PL.z, 0xffe066, 9); fxRing(PL.x, PL.y + 1.2, PL.z, 0xffffff, 6); scarePigeons(PL.x, PL.z, 11, true); camShake(0.25); if (KIK) after(0.05, function () { payInstant(a); if (npcWitness(a, 0).n > 0) zukan('first'); }); }
    if (a.id === 'dive') { var sp = 9.5; PL.vx = Math.sin(PL.yaw) * sp; PL.vz = Math.cos(PL.yaw) * sp; if (PL.onGround) { PL.vy = 3.6; PL.onGround = false; } SFX.swoosh(); after(0.05, function () { payInstant(a); }); }
  }
  hudActState();
}
function startCtx(def, it) {
  if (PL.act) stopAct(); if (PL.cart) leaveCart();
  PL.ctx = def; PL.ctxIt = it; PL.vx = PL.vz = PL.vy = 0; KIK.t = 0;
  if (def.id === 'nap') { PL.x = it.x; PL.z = it.z; PL.y = it.y; PL.yaw = it.ry + PI / 2; SFX.thump(); }
  else if (def.id === 'hide') { PL.x = it.x; PL.z = it.z; PL.hidden = true; SFX.can(1.5); SFX.thump(); }
  else { PL.x = it.x; PL.z = it.z; PL.yaw = it.face; }
  if (def.id === 'worship') zukan('vend');
  startCombo(def); hudActState();
}
function stunPlayer(sec, anim) { if (PL.act) stopAct(); if (PL.ctx) endCtx(true); PL.stun = sec; PL.stunAnim = anim || 'tumble'; PL.stunT = 0; hudActState(); }

// ---- context interaction -------------------------------------------------------------------
var NEAR_IT = null;
function findInteract() {
  if (PL.script || PL.stun > 0) return null;
  if (PL.cart) return { type: 'leavecart', label: 'カートから降りる' };
  if (PL.ctx) return { type: 'endctx', label: PL.ctx.id === 'hide' ? '飛び出す！' : 'やめる' };
  var best = null, bd = 1e9, i, d;
  for (i = 0; i < INTERACT.length; i++) {
    var it = INTERACT[i]; d = dist2(PL.x, PL.z, it.x, it.z);
    if (d < it.r * it.r && d < bd && Math.abs(PL.y - (it.gy || 0)) < 1.3) { bd = d; best = it; }
  }
  var p = nearestProp(PL.x, PL.z, 1.7);
  if (p && p.d2 < bd && Math.abs(PL.y - p.p.y) < 1.2) { best = p.p.type === 'cone' ? { type: 'cone', label: 'カラーコーンをかぶる', prop: p.p } : { type: 'cart', label: 'カートに乗る', prop: p.p }; }
  if (best && best.type === 'leek' && PL.item === 'leek') return { type: 'leek', label: 'ネギを戻す' };
  return best;
}
function doInteract() {
  var it = NEAR_IT; if (!it || GAME.mode !== 'play') return;
  if (it.type === 'endctx') return endCtx();
  if (it.type === 'leavecart') return leaveCart(true);
  if (!PL.onGround && it.type !== 'cart') return;
  if (it.type === 'bench') startCtx(XACTS.nap, it);
  else if (it.type === 'trash') startCtx(XACTS.hide, it);
  else if (it.type === 'vend') startCtx(XACTS.worship, it);
  else if (it.type === 'bell') { startCtx(XACTS.bell, it); PL.bellT = 0; }
  else if (it.type === 'leek') { PL.item = PL.item === 'leek' ? null : 'leek'; PL.leekMesh.visible = PL.item === 'leek'; SFX.wear(); if (PL.item) toast('ネギを手に入れた。なぜか誇らしい。'); }
  else if (it.type === 'booth') openHatMenu();
  else if (it.type === 'cone') { removeProp(it.prop, 40); setPlayerHat('cone'); SAVE.hats.cone = 1; SAVE.hat = 'cone'; SFX.wear(); zukan('cone'); stunPlayer(0.5, 'wearcone'); writeSave(); }
  else if (it.type === 'cart') rideCart(it.prop);
  else if (it.type === 'slide') { if (PL.act) stopAct(); PL.script = { type: 'slide', t: 0 }; }
  else if (it.type === 'swing') { if (PL.act) stopAct(); PL.script = { type: 'swing', t: 0, amp: 0.25, ph: 0, loop: 0 }; startCombo(XACTS.swing); }
  hudActState();
}
function rideCart(p) { if (PL.act) stopAct(); if (PL.ctx) endCtx(true); PL.cart = p; p.ridden = true; PL.cartSpd = 0; PL.x = p.x; PL.z = p.z; PL.yaw = p.yaw; PL.y = p.y; SFX.can(1); startCombo(XACTS.cart); hudActState(); }
function leaveCart(hop) {
  var p = PL.cart; if (!p) return; PL.cart = null; p.ridden = false;
  p.vx = Math.sin(PL.yaw) * PL.cartSpd; p.vz = Math.cos(PL.yaw) * PL.cartSpd; p.yaw = PL.yaw;
  if (hop) { PL.vy = 6; PL.onGround = false; PL.x -= Math.sin(PL.yaw) * 0.7; PL.z -= Math.cos(PL.yaw) * 0.7; }
  PL.cartSpd = 0; hudActState();
}

// ---- main update ------------------------------------------------------------------------------
function updatePlayer(dt) {
  var p = PL, mv = readMove(), i;
  p.t += dt; p.kik = null; p.rig.root.visible = true;
  // camera look
  var sens = 0.0042 * SAVE.settings.sens;
  p.camYaw -= INPUT.lookDX * sens; p.camPitch = clamp(p.camPitch + INPUT.lookDY * sens * (SAVE.settings.invertY ? -1 : 1), -0.35, 1.25);
  INPUT.lookDX = INPUT.lookDY = 0;
  var K = INPUT.keys; if (K['arrowleft'] && K['shift']) p.camYaw += dt * 2; if (K['arrowright'] && K['shift']) p.camYaw -= dt * 2;
  var fx = Math.sin(p.camYaw), fz = Math.cos(p.camYaw);
  var wx = fx * (-mv.z) + (-fz) * mv.x, wz = fz * (-mv.z) + fx * mv.x, mag = mv.mag;
  var jump = consume('jump'), wantAct = consume('act'), inter = consume('interact');
  if (wantAct) { doAct(ACT_SEL); }
  for (i = 0; i <= 9; i++) if (consume('slot' + i)) { var idx = i === 0 ? 9 : i - 1, lst = unlockedActs(); if (lst[idx]) { selectAct(lst[idx]); doAct(lst[idx]); } }
  if (consume('next')) cycleAct(1); if (consume('prev')) cycleAct(-1);
  NEAR_IT = findInteract();
  if (inter) doInteract();

  var prevY = p.y, anim = 'idle', animS = 0, face = 'smile', a = p.act;

  if (p.script) { updateScript(dt, mv, jump); return finishPlayer(dt); }

  if (p.stun > 0) {
    p.stun -= dt; p.stunT += dt; mag = 0; jump = false; anim = p.stunAnim; animS = 0;
    face = p.stunAnim === 'dizzy' ? 'dizzy' : 'derp';
    p.vx = damp(p.vx, 0, 3, dt); p.vz = damp(p.vz, 0, 3, dt);
    if (p.stun <= 0 && p.stunAnim === 'tumble') { p.stun = 0.35; p.stunAnim = 'getup'; }
  }
  else if (p.ctx) {
    var c = p.ctx; anim = c.anim; face = c.id === 'nap' ? 'dead' : c.id === 'hide' ? 'neutral' : 'derp';
    if (mag > 0.55 || jump) { endCtx(); }
    else {
      p.kik = c.kps ? c : null; if (c.id === 'hide') p.kik = c;
      if (c.id === 'bell') { p.bellT -= dt; if (p.bellT <= 0) { p.bellT = 0.24; SFX.bell(); GAME.bells++; if (GAME.bells >= 20) zukan('bell'); } }
      p.vx = p.vz = 0; p.vy = 0; p.speed = 0; p.onGround = true; if (c.id === 'nap') p.y = p.ctxIt.y + 0.1;
      p.zone = zoneAt(p.x, p.z, p.y); finishAnim(anim, 0, face, dt); return finishPlayer(dt, true);
    }
    mag = 0; jump = false;
  }
  else if (p.cart) { updateCart(dt, mv, wx, wz, jump); anim = 'surf'; face = 'yell'; if (p.cart && Math.abs(p.cartSpd) > 3) p.kik = XACTS.cart; finishAnim(anim, 0, face, dt); return finishPlayer(dt); }

  // ---- action-specific movement ----
  var spd = RUN_SPD * mag, accel = p.onGround ? 14 : 5, faceMove = true, dirX = wx, dirZ = wz;
  if (p.water === 'fountain') spd *= 0.7;
  if (a && p.stun <= 0) {
    p.actT += dt; face = 'derp'; anim = a.anim;
    if (a.kind === 'hold') {
      p.kik = a;
      if (a.move === 0) {
        if (mag > 0.6 || jump) { stopAct(); a = null; anim = 'idle'; face = 'smile'; }
        else { spd = 0; jump = false; if (a.id === 'dead') face = 'dead'; if (a.id === 'laugh') { face = 'laugh'; if (Math.floor(p.actT / 2.6) !== Math.floor((p.actT - dt) / 2.6)) SFX.laughBig(); } }
      } else {
        spd = a.move * mag; animS = 1;
        if (a.low && jump) { stopAct(); a = null; jump = false; }
        else if (a.id === 'spin') {
          p.spinA += dt * 17; p.spinT += dt; faceMove = false;
          if (p.spinT > 6.5) { stunPlayer(2.6, 'dizzy'); SFX.dizzy(); zukan('dizzy'); popup('目が回った…', 'dim'); a = null; }
          else if (p.spinT > 4.5) face = 'dizzy';
        }
        else if (a.id === 'moon') { faceMove = false; if (mag > 0.1) p.yaw = dampAng(p.yaw, Math.atan2(-wx, -wz), 10, dt); }
        else if (a.id === 'worm') { spd *= 0.4 + 1.6 * Math.max(0, Math.cos(p.t * 4.2)); }
        else if (a.id === 'fly') {
          if (jump) { p.vy = Math.min(p.vy + 6.5, 7.5); p.onGround = false; jump = false; SFX.wing(); }
          if (!p.onGround) { if (p.vy < -2.2) p.vy = damp(p.vy, -2.2, 6, dt); spd = a.move * Math.max(mag, 0.35); if (mag < 0.1) { dirX = Math.sin(p.yaw); dirZ = Math.cos(p.yaw); } }
          if (p.y > 10) zukan('flight');
        }
        else if (a.id === 'bridge') { if (p.zone === 'arcade') { p.bridgeDist += p.speed * dt; if (p.bridgeDist > 40) zukan('yokai'); } }
        else if (a.id === 'crawl') { if (p.crawlZ0 != null && ((p.crawlZ0 < -4.2 && p.z > 4.2) || (p.crawlZ0 > 4.2 && p.z < -4.2))) zukan('soldier'); if (p.water) anim = 'swim'; }
        else if (a.id === 'tpose') { faceMove = mag > 0.1; }
      }
    } else { // instant
      if (a.id === 'shout') { spd *= 0.4; face = 'yell'; }
      if (a.id === 'dive') { spd = -1; face = 'yell'; if (p.onGround) { p.vx = damp(p.vx, 0, 2.2, dt); p.vz = damp(p.vz, 0, 2.2, dt); if (Math.random() < dt * 30) fxDust(p.x, p.y, p.z); } }
      if (p.actT >= a.dur) { p.act = null; a = null; hudActState(); }
    }
  }
  if (!a && p.stun <= 0 && !p.ctx) {
    // automatic "situations"
    if (p.water === 'fountain' && p.onGround) { p.kik = XACTS.bath; p.waterT += dt; if (p.waterT > 10) zukan('bath'); if (!p.bathOn) { p.bathOn = true; startCombo(XACTS.bath); } }
    else p.bathOn = false;
    if (p.ride && p.ride.car && Math.abs(p.ride.car.spd) > 2.5) { p.kik = XACTS.surf; anim = 'surf'; face = 'yell'; p.surfT += dt; if (p.surfT > 5) zukan('surf'); if (!p.surfOn) { p.surfOn = true; startCombo(XACTS.surf); } }
    else { p.surfOn = false; if (!p.ride) p.surfT = 0; }
  }
  // ---- velocity ----
  if (spd >= 0 && p.stun <= 0) {
    var tx = 0, tz = 0; if (mag > 0.02 || (a && a.id === 'fly' && !p.onGround)) { var l = Math.sqrt(dirX * dirX + dirZ * dirZ) || 1; tx = dirX / l * spd; tz = dirZ / l * spd; }
    p.vx = damp(p.vx, tx, accel, dt); p.vz = damp(p.vz, tz, accel, dt);
    if (faceMove && (tx || tz)) p.yaw = dampAng(p.yaw, Math.atan2(tx, tz), 12, dt);
  }
  if (jump && p.onGround && p.stun <= 0) { p.vy = JUMP_V; p.onGround = false; SFX.jump(); }
  movePlayer(dt);
  // ---- animation pick ----
  if (p.stun > 0 || (a && anim)) { /* keep */ }
  else if (anim === 'surf') { /* keep */ }
  else if (!p.onGround && p.airT > 0.12) anim = 'air';
  else if (p.speed > 3.6) { anim = 'run'; animS = 1; }
  else if (p.speed > 0.35) { anim = 'walk'; animS = 1; }
  if (a && a.move > 0 && a.kind === 'hold') animS = 1;
  if (animS) { var rate = anim === 'run' || anim === 'ninja' ? 1.55 : anim === 'crawl' ? 5.5 : anim === 'bridge' ? 3.2 : anim === 'moon' ? 3.0 : 2.5; var pp = p.ph; p.ph += p.speed * dt * rate; if (p.onGround && Math.floor(pp / PI) !== Math.floor(p.ph / PI) && (anim === 'run' || anim === 'walk' || anim === 'ninja')) { if (p.water) { SFX.splash(); fxSplash(p.x, 0.45, p.z, 5); } else SFX.step(anim === 'walk' ? 0.6 : 1); } }
  finishAnim(anim, p.ph, face, dt);
  finishPlayer(dt);
}
function movePlayer(dt) {
  var p = PL, lowH = (p.act && p.act.low) ? 0.7 : P_H;
  // ride on moving things
  if (p.ride && p.onGround) { p.x += p.ride.dx || 0; p.z += p.ride.dz || 0; }
  var ox = p.x, oz = p.z;
  p.x += p.vx * dt; p.z += p.vz * dt;
  _pp.x = p.x; _pp.z = p.z;
  var hit = resolveXZ(_pp, P_R, p.y, lowH); p.x = _pp.x; p.z = _pp.z;
  if (hit && p.act && p.act.id === 'dive' && p.speed > 5) { stunPlayer(1.1, 'tumble'); SFX.bonk(); camShake(0.3); fxStars(p.x, p.y + 1.2, p.z); p.vx *= -0.3; p.vz *= -0.3; }
  p.speed = Math.sqrt((p.x - ox) * (p.x - ox) + (p.z - oz) * (p.z - oz)) / Math.max(dt, 1e-4);
  // vertical
  p.vy -= GRAV * dt; if (p.vy < -30) p.vy = -30;
  var ny = p.y + p.vy * dt;
  if (p.vy > 0) { var cl = ceilAt(p.x, p.z, p.y + 1.0, ny + P_H + 0.05); if (cl < 1e8) { ny = Math.min(ny, cl - P_H - 0.02); p.vy = 0; } }
  var g = groundAt(p.x, p.z, Math.max(p.y, ny), P_R * 0.6), gh = GROUND_HIT;
  if (ny <= g) {
    if (!p.onGround && p.vy < -4) { SFX.land(); if (p.vy < -13) { fxDust(p.x, g, p.z); camShake(0.15); } if (p.water) { SFX.splash(); fxSplash(p.x, 0.45, p.z, 14); } }
    ny = g; p.vy = 0; p.onGround = true; p.airT = 0; p.ride = gh && gh.dyn ? gh : null;
  } else { if (ny - g > 0.06) { p.onGround = false; p.airT += dt; p.ride = null; } else { ny = g; p.vy = 0; } }
  p.y = ny;
  var w = inWater(p.x, p.z, p.y); if (w && !p.water) { SFX.splash(); fxSplash(p.x, 0.45, p.z, 16); } if (!w) p.waterT = 0; p.water = w;
  p.zone = zoneAt(p.x, p.z, p.y);
}
function finishAnim(anim, s, face, dt) {
  var p = PL, R = p.rig;
  animPose(R, anim, p.stun > 0 ? p.stunT : p.t, s);
  if (p.item === 'leek' && (anim === 'idle' || anim === 'walk' || anim === 'run' || anim === 'dance' || anim === 'air')) { R.pose.aRx = 2.9 + Math.sin(p.t * 9) * (anim === 'dance' ? 0.4 : 0.05); R.pose.aRz = 0.1; R.pose.eR = 0.1; }
  rigFace(R, face);
  rigApply(R, dt, anim === 'tumble' ? 60 : 14);
}
function finishPlayer(dt, skipMove) {
  var p = PL, R = p.rig;
  if (!p.act || p.act.id !== 'spin') p.spinA = dampAng(p.spinA, 0, 8, dt);
  R.root.position.set(p.x, p.y + (p.ctx && p.ctx.id === 'hide' ? 0.12 : 0), p.z);
  R.root.rotation.set(p.tiltX, p.yaw + p.spinA, 0, 'YXZ');
  R.blob.visible = !RENDER.shadows; R.blob.position.y = 0.03;
  if (p.water === 'fountain') R.blob.visible = false;
  updateCamera(dt);
}
function unlockedActs() { var l = []; for (var i = 0; i < ACTS.length; i++) if (actUnlocked(ACTS[i])) l.push(ACTS[i]); return l; }
var ACT_SEL = ACTS[0];
function selectAct(a) { ACT_SEL = a; hudActState(); }
function cycleAct(d) { var l = unlockedActs(), i = l.indexOf(ACT_SEL); i = (i + d + l.length) % l.length; selectAct(l[i]); SFX.pop(1.2); scrollActBar(); }

// ---- cart ----------------------------------------------------------------------------------------
function updateCart(dt, mv, wx, wz, jump) {
  var p = PL, c = p.cart;
  if (jump) { leaveCart(true); return; }
  var mag = mv.mag;
  if (mag > 0.1) { var want = Math.atan2(wx, wz), df = angDiff(p.yaw, want); p.yaw += clamp(df, -2.4 * dt, 2.4 * dt); if (Math.abs(df) < 1.6) p.cartSpd = damp(p.cartSpd, 10 * mag, 1.2, dt); else p.cartSpd = damp(p.cartSpd, 0, 3, dt); }
  else p.cartSpd = damp(p.cartSpd, 0, 0.5, dt);
  var ox = p.x, oz = p.z;
  p.x += Math.sin(p.yaw) * p.cartSpd * dt; p.z += Math.cos(p.yaw) * p.cartSpd * dt;
  _pp.x = p.x; _pp.z = p.z; var hit = resolveXZ(_pp, 0.5, p.y, 1.2, c.col); p.x = _pp.x; p.z = _pp.z;
  p.speed = Math.sqrt((p.x - ox) * (p.x - ox) + (p.z - oz) * (p.z - oz)) / Math.max(dt, 1e-4);
  p.cartDist += p.speed * dt; if (p.cartDist > 100) zukan('cart');
  if (Math.random() < dt * p.cartSpd * 1.5) SFX.can(0.25);
  var g = groundAt(p.x, p.z, p.y + 0.2, 0.2); p.vy -= GRAV * dt; p.y += p.vy * dt; if (p.y <= g) { p.y = g; p.vy = 0; p.onGround = true; }
  p.zone = zoneAt(p.x, p.z, p.y); p.water = inWater(p.x, p.z, p.y);
  if (hit && p.cartSpd > 5.5 && p.speed < p.cartSpd * 0.6) { // crash!
    var s = p.cartSpd; leaveCart(false); c.vx = -Math.sin(p.yaw) * 3; c.vz = -Math.cos(p.yaw) * 3; c.vy = 4; c.spin = 6;
    p.vx = Math.sin(p.yaw) * s * 0.7; p.vz = Math.cos(p.yaw) * s * 0.7; p.vy = 6.5; p.onGround = false; p.y += 0.3;
    stunPlayer(1.5, 'tumble'); SFX.bonk(); SFX.can(1.5); camShake(0.45); fxStars(p.x, p.y + 1.3, p.z);
    var W = npcWitness(XACTS.cart, 1); addKP(60 * (0.5 + W.n * 0.5), 'クラッシュ！');
    return;
  }
  c.x = p.x; c.z = p.z; c.y = p.y; c.yaw = p.yaw;
  if (p.water === 'fountain') { leaveCart(false); stunPlayer(1.2, 'tumble'); SFX.splash(); fxSplash(p.x, 0.5, p.z, 24); addKP(120, '噴水にダイブ！'); }
}

// ---- scripted bits (slide / swing / popout) -----------------------------------------------------------
function updateScript(dt, mv, jump) {
  var p = PL, s = p.script, R = p.rig; s.t += dt; p.vx = p.vz = 0; p.kik = null;
  if (s.type === 'popout') {
    p.vy -= GRAV * dt; p.y += p.vy * dt; var g = groundAt(p.x, p.z, p.y + 1.2, 0.2); if (p.y < g && p.vy < 0) { p.y = g; p.vy = 0; }
    animPose(R, 'popout', p.t, 0); rigFace(R, 'yell'); rigApply(R, dt, 30);
    if (s.t > 0.75) { p.script = null; p.x += Math.sin(p.yaw) * 0.9; p.z += Math.cos(p.yaw) * 0.9; _pp.x = p.x; _pp.z = p.z; resolveXZ(_pp, P_R, 0, P_H); p.x = _pp.x; p.z = _pp.z; p.y = 0; }
    return;
  }
  if (s.type === 'slide') {
    var SL = SPOT.slide;
    if (s.t < 0.55) { p.x = SL.x; p.z = SL.z; p.y = 1.82; p.yaw = PI / 2; animPose(R, 'wearcone', p.t, 0); rigFace(R, 'smile'); if (!s.snd) { s.snd = 1; SFX.jump(); R.snap = true; } }
    else if (s.t < 1.75) {
      var k = (s.t - 0.55) / 1.2, e = k * k; p.x = lerp(SL.x + 0.6, SL.x + 5.3, e); p.y = lerp(2.05, 0.25, e); p.z = SL.z; p.tiltX = 0.4;
      animPose(R, 'dive', p.t, 0); rigFace(R, 'yell'); p.kik = XACTS.slide; if (!s.snd2) { s.snd2 = 1; SFX.slide(); startCombo(XACTS.slide); }
    } else {
      p.script = null; p.tiltX = 0; p.y = 0; p.vx = 5; p.vz = 0; stunPlayer(0.7, 'tumble'); fxDust(p.x, 0, p.z); SFX.land(); zukan('slide');
      var W = npcWitness(XACTS.slide, 1); addKP(40 * (0.5 + 0.5 * W.n) * comboMult(), '頭から滑り台'); return;
    }
    rigApply(R, dt, 20); p.zone = 'park'; return;
  }
  if (s.type === 'swing') {
    var sw = SWING[0], L = 2.0;
    if (jump || mv.mag > 0.7 && s.t > 0.6 && !s.loop) { // hop off
      var v = Math.cos(s.ph) * s.amp * 2.6 * L; p.script = null; p.tiltX = 0; p.vz = v; p.vy = 4; p.onGround = false; sw.a = 0; sw.pivot.rotation.x = 0; return;
    }
    var a;
    if (!s.loop) {
      s.amp = Math.min(3.05, s.amp + dt * 0.42); s.ph += dt * 2.6; a = Math.sin(s.ph) * s.amp;
      if (s.amp >= 3.05 && Math.sin(s.ph) > 0.98) { s.loop = 1; s.la = a; SFX.swoosh(); }
      if (Math.floor(s.ph / PI) !== Math.floor((s.ph - dt * 2.6) / PI)) SFX.creak();
    } else { s.la += dt * 9; a = s.la; if (a > 3.05 + TAU * 1.0) { // released at the top of the arc
        p.script = null; p.tiltX = 0; p.vz = 10; p.vx = 0; p.vy = 9; p.onGround = false; p.y += 0.3; sw.a = 0; sw.pivot.rotation.x = 0; stunPlayer(1.6, 'tumble'); SFX.shout(true); camShake(0.3); zukan('swing');
        var W2 = npcWitness(XACTS.swing, 1); addKP(150 * (0.6 + 0.4 * W2.n), '大車輪！'); return;
      } }
    sw.pivot.rotation.x = -a;
    p.x = sw.x; p.z = sw.z + Math.sin(a) * L; p.y = 2.6 - Math.cos(a) * L + 0.03; p.yaw = 0; p.tiltX = -a;
    p.kik = XACTS.swing; animPose(R, 'swingpose', p.t, Math.cos(s.ph)); rigFace(R, s.amp > 2 ? 'yell' : 'derp'); rigApply(R, dt, 20); p.zone = 'park'; p.onGround = false;
  }
}

// ---- camera -----------------------------------------------------------------------------------------
var CAMSH = 0;
function camShake(v) { CAMSH = Math.max(CAMSH, v); }
function updateCamera(dt) {
  var p = PL, cam = RENDER.camera, portrait = RENDER.w < RENDER.h;
  var dist = (portrait ? 6.4 : 5.4) + (p.cart ? 1.5 : 0) + (p.script && p.script.type === 'swing' ? 2 : 0);
  var ty = p.y + 1.35 + (p.act && p.act.low ? -0.5 : 0), tx = p.x, tz = p.z;
  var cp = Math.cos(p.camPitch), sp = Math.sin(p.camPitch), dx = -Math.sin(p.camYaw) * cp, dy = sp, dz = -Math.cos(p.camYaw) * cp;
  // pull the camera in if something is between it and the player
  var d = dist, n = 14;
  for (var i = 1; i <= n; i++) { var k = i / n * dist; var cx = tx + dx * k, cy = ty + dy * k, cz = tz + dz * k; if (cy < 0.25) { d = Math.max(0.8, k - dist / n); break; } if (solidAt(cx, cy, cz)) { d = Math.max(0.8, k - dist / n * 1.2); break; } }
  p.camDist = d < p.camDist ? d : damp(p.camDist, d, 5, dt);
  var X = tx + dx * p.camDist, Y = Math.max(ty + dy * p.camDist, 0.3), Z = tz + dz * p.camDist;
  if (CAMSH > 0) { X += (Math.random() - 0.5) * CAMSH; Y += (Math.random() - 0.5) * CAMSH; CAMSH = Math.max(0, CAMSH - dt * 1.2); }
  cam.position.set(X, Y, Z); cam.lookAt(tx, ty + (portrait ? 0.35 : 0.15), tz);
  updateSun(p.x, p.z);
}


// ===== 10_props.js =====
// ---- effects, kickable props, shopping carts, traffic, pigeons ---------------------------
// merged vertex-coloured geometry from [geometry, matrix4-args, colour] parts
function buildMerged(parts) {
  var pos = [], nor = [], col = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3(), c = new THREE.Color();
  for (var i = 0; i < parts.length; i++) {
    var g = parts[i][0].index ? parts[i][0].toNonIndexed() : parts[i][0], a = parts[i][1], m = mat4(a[0], a[1], a[2], a[3], a[4], a[5], a[6] || 0, a[7] || 0, a[8] || 0);
    n3.getNormalMatrix(m); c.set(parts[i][2]).convertSRGBToLinear();
    var p = g.attributes.position.array, n = g.attributes.normal.array;
    for (var j = 0; j < p.length; j += 3) { v.set(p[j], p[j + 1], p[j + 2]).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.set(n[j], n[j + 1], n[j + 2]).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
  }
  var bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); bg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); bg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
  return bg;
}
var VC_MAT = null;
function vcMat() { return VC_MAT || (VC_MAT = new THREE.MeshLambertMaterial({ vertexColors: true })); }

// ---- particles + rings -----------------------------------------------------------------------
var FX = { n: 160, i: 0, parts: [], pts: null, rings: [] };
function initFx() {
  var g = new THREE.BufferGeometry(), pos = new Float32Array(FX.n * 3), col = new Float32Array(FX.n * 3);
  for (var i = 0; i < FX.n; i++) { pos[i * 3 + 1] = -100; FX.parts.push({ life: 0, vx: 0, vy: 0, vz: 0, g: 0 }); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var m = new THREE.PointsMaterial({ size: 0.34, map: dotTex(), transparent: true, depthWrite: false, vertexColors: true, sizeAttenuation: true });
  FX.pts = new THREE.Points(g, m); FX.pts.frustumCulled = false; RENDER.scene.add(FX.pts);
  var rg = new THREE.PlaneGeometry(1, 1); rg.rotateX(-PI / 2);
  for (var j = 0; j < 5; j++) { var r = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, depthWrite: false, opacity: 0 })); r.visible = false; RENDER.scene.add(r); FX.rings.push({ m: r, t: 1, max: 8 }); }
}
var _fc = null;
function fxPart(x, y, z, vx, vy, vz, color, life, grav) {
  _fc = _fc || new THREE.Color();
  var i = FX.i = (FX.i + 1) % FX.n, p = FX.parts[i], pa = FX.pts.geometry.attributes.position.array, ca = FX.pts.geometry.attributes.color.array;
  pa[i * 3] = x; pa[i * 3 + 1] = y; pa[i * 3 + 2] = z; _fc.set(color); ca[i * 3] = _fc.r; ca[i * 3 + 1] = _fc.g; ca[i * 3 + 2] = _fc.b;
  p.vx = vx; p.vy = vy; p.vz = vz; p.life = life; p.g = grav == null ? 9 : grav;
  FX.pts.geometry.attributes.color.needsUpdate = true;
}
function fxDust(x, y, z) { for (var i = 0; i < 7; i++) fxPart(x + rnd(-0.3, 0.3), y + 0.15, z + rnd(-0.3, 0.3), rnd(-1.5, 1.5), rnd(0.5, 1.8), rnd(-1.5, 1.5), 0xd8cdb8, rnd(0.4, 0.7), 2); }
function fxSplash(x, y, z, n) { for (var i = 0; i < n; i++) fxPart(x + rnd(-0.3, 0.3), y, z + rnd(-0.3, 0.3), rnd(-2.2, 2.2), rnd(2, 5.5), rnd(-2.2, 2.2), i % 2 ? 0xcdeeff : 0xffffff, rnd(0.5, 0.9), 11); }
function fxStars(x, y, z) { for (var i = 0; i < 10; i++) fxPart(x, y, z, rnd(-2.5, 2.5), rnd(1, 4), rnd(-2.5, 2.5), 0xffe14a, rnd(0.5, 0.9), 6); }
function fxFeathers(x, y, z) { for (var i = 0; i < 4; i++) fxPart(x, y, z, rnd(-1, 1), rnd(0.5, 2), rnd(-1, 1), 0xe6ebf2, rnd(0.8, 1.3), 2.5); }
function fxNotes(x, y, z) { fxPart(x + rnd(-0.4, 0.4), y, z + rnd(-0.4, 0.4), rnd(-0.4, 0.4), rnd(1.2, 2), rnd(-0.4, 0.4), pick([0xff6fae, 0x6fd0ff, 0xffe14a, 0x8ef08a]), 0.9, -0.5); }
function fxRing(x, y, z, color, max) {
  var r = FX.rings[0]; for (var i = 1; i < FX.rings.length; i++) if (FX.rings[i].t > r.t) r = FX.rings[i];
  r.t = 0; r.max = max || 8; r.m.visible = true; r.m.position.set(x, y, z); r.m.material.color.set(color);
}
function updateFx(dt) {
  var pa = FX.pts.geometry.attributes.position.array, any = false;
  for (var i = 0; i < FX.n; i++) {
    var p = FX.parts[i]; if (p.life <= 0) continue; any = true;
    p.life -= dt; p.vy -= p.g * dt; pa[i * 3] += p.vx * dt; pa[i * 3 + 1] += p.vy * dt; pa[i * 3 + 2] += p.vz * dt;
    if (p.life <= 0) pa[i * 3 + 1] = -100;
  }
  if (any) FX.pts.geometry.attributes.position.needsUpdate = true;
  for (var j = 0; j < FX.rings.length; j++) {
    var r = FX.rings[j]; if (r.t >= 1) { r.m.visible = false; continue; }
    r.t += dt * 1.6; var s = 0.5 + smooth(r.t) * r.max * 2; r.m.scale.set(s, 1, s); r.m.material.opacity = (1 - r.t) * 0.85;
  }
}

// ---- kickable props ------------------------------------------------------------------------------
var PROPS = [], KICKS = 0;
function coneGeo() { var G = rigGeo(); return buildMerged([[G.cone, [0, 0.36, 0, 0.2, 0.68, 0.2], 0xf2662a], [G.box, [0, 0.02, 0, 0.44, 0.04, 0.44], 0xf2662a], [G.cyl, [0, 0.38, 0, 0.115, 0.1, 0.115], 0xffffff]]); }
function cartGeo() {
  var G = rigGeo(), s = 0xb9c0c8, parts = [];
  parts.push([G.box, [0, 0.42, 0, 0.56, 0.03, 0.9], s], [G.box, [0.28, 0.66, 0, 0.03, 0.5, 0.9], s], [G.box, [-0.28, 0.66, 0, 0.03, 0.5, 0.9], s], [G.box, [0, 0.66, 0.45, 0.56, 0.5, 0.03], s], [G.box, [0, 0.66, -0.45, 0.56, 0.5, 0.03], s]);
  parts.push([G.box, [0, 1.02, -0.56, 0.62, 0.04, 0.04], 0x2f9b4a], [G.box, [0.27, 0.92, -0.5, 0.03, 0.26, 0.03], s], [G.box, [-0.27, 0.92, -0.5, 0.03, 0.26, 0.03], s]);
  parts.push([G.box, [0.24, 0.22, 0.36, 0.03, 0.4, 0.03], s], [G.box, [-0.24, 0.22, 0.36, 0.03, 0.4, 0.03], s], [G.box, [0.24, 0.22, -0.36, 0.03, 0.4, 0.03], s], [G.box, [-0.24, 0.22, -0.36, 0.03, 0.4, 0.03], s]);
  var w = [[0.24, 0.36], [-0.24, 0.36], [0.24, -0.36], [-0.24, -0.36]]; for (var i = 0; i < 4; i++) parts.push([G.cyl, [w[i][0], 0.07, w[i][1], 0.07, 0.05, 0.07, 0, 0, PI / 2], 0x22252a]);
  return buildMerged(parts);
}
function spawnProps() {
  var G = rigGeo(), cg = coneGeo(), kg = cartGeo(), canG = new THREE.CylinderGeometry(0.055, 0.055, 0.17, 8), ballG = new THREE.SphereGeometry(0.2, 12, 9);
  for (var i = 0; i < PROP_SPAWN.length; i++) {
    var s = PROP_SPAWN[i], m, r = 0.25;
    if (s.type === 'cone') { m = new THREE.Mesh(cg, vcMat()); r = 0.24; }
    else if (s.type === 'cart') { m = new THREE.Mesh(kg, vcMat()); r = 0.5; }
    else if (s.type === 'can') { m = new THREE.Mesh(canG, lamb(pick([0xd8322a, 0x2a6fd6, 0x2f9b4a, 0xf2c230]))); r = 0.09; }
    else { m = new THREE.Mesh(ballG, lamb(pick([0xffffff, 0xf2c230, 0xff7aa8]))); r = 0.2; }
    m.castShadow = true; RENDER.scene.add(m);
    var p = { type: s.type, x: s.x, y: 0, z: s.z, vx: 0, vy: 0, vz: 0, yaw: s.type === 'cart' ? PI : Math.random() * 6, spin: 0, roll: 0, r: r, mesh: m, home: s, rest: true, gone: 0, ridden: false, tip: 0 };
    if (s.type === 'cart') { p.col = { minx: 0, maxx: 0, minz: 0, maxz: 0, y0: 0, y1: 1.0, dyn: true, active: true, thin: true, tag: 'cart' }; DYN.push(p.col); }
    PROPS.push(p);
  }
}
function resetProps() { for (var i = 0; i < PROPS.length; i++) { var p = PROPS[i]; p.x = p.home.x; p.z = p.home.z; p.y = 0; p.vx = p.vy = p.vz = 0; p.gone = 0; p.rest = true; p.ridden = false; p.tip = 0; p.yaw = p.type === 'cart' ? PI : p.yaw; p.mesh.visible = true; } KICKS = 0; }
function removeProp(p, respawn) { p.gone = respawn || 30; p.mesh.visible = false; }
function nearestProp(x, z, r) {
  var best = null, bd = r * r;
  for (var i = 0; i < PROPS.length; i++) { var p = PROPS[i]; if (p.gone > 0 || p.ridden || (p.type !== 'cone' && p.type !== 'cart')) continue; var d = dist2(x, z, p.x, p.z); if (d < bd) { bd = d; best = p; } }
  return best ? { p: best, d2: bd } : null;
}
function kickProp(p, vx, vz, up) {
  p.vx = vx; p.vz = vz; p.vy = up; p.rest = false; p.spin = rnd(-8, 8);
  if (p.type === 'can') { SFX.can(volAt(p.x, p.z, 25)); if (PL && dist2(p.x, p.z, PL.x, PL.z) < 4) { KICKS++; if (KICKS >= 10) zukan('kick'); } }
  else SFX.kick(volAt(p.x, p.z, 25) * 0.7);
}
var _pr = { x: 0, z: 0 };
function updateProps(dt) {
  for (var i = 0; i < PROPS.length; i++) {
    var p = PROPS[i];
    if (p.gone > 0) { p.gone -= dt; if (p.gone <= 0) { p.x = p.home.x; p.z = p.home.z; p.y = 0; p.vx = p.vy = p.vz = 0; p.mesh.visible = true; p.rest = true; } continue; }
    if (p.ridden) { p.mesh.position.set(p.x, p.y, p.z); p.mesh.rotation.set(0, p.yaw, 0); if (p.col) p.col.active = false; continue; }
    // player contact
    var dx = p.x - PL.x, dz = p.z - PL.z, d2 = dx * dx + dz * dz, rr = p.r + P_R;
    if (p.type !== 'cart' && d2 < rr * rr && Math.abs(PL.y - p.y) < 0.9 && PL.speed > 0.8 && !PL.ctx) {
      var d = Math.sqrt(d2) || 0.01, k = (PL.act && PL.act.id === 'dive') ? 1.8 : 1.25, sp = Math.max(PL.speed, 2.5) * k;
      kickProp(p, dx / d * sp * 0.5 + PL.vx * 0.7 * k, dz / d * sp * 0.5 + PL.vz * 0.7 * k, 2 + PL.speed * 0.35);
      p.x = PL.x + dx / d * (rr + 0.02); p.z = PL.z + dz / d * (rr + 0.02);
    }
    if (p.type === 'cart' && !p.rest && Math.abs(p.vx) + Math.abs(p.vz) > 3) npcDodge(p.x, p.z, 2.2);
    if (!p.rest) {
      p.vy -= GRAV * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt;
      _pr.x = p.x; _pr.z = p.z;
      if (resolveXZ(_pr, p.r, p.y, 0.4, p.col)) { var nx = _pr.x - p.x, nz = _pr.z - p.z, nl = Math.sqrt(nx * nx + nz * nz); if (nl > 1e-4) { nx /= nl; nz /= nl; var vn = p.vx * nx + p.vz * nz; if (vn < 0) { p.vx -= 1.6 * vn * nx; p.vz -= 1.6 * vn * nz; if (vn < -3) (p.type === 'can' ? SFX.can : SFX.kick)(volAt(p.x, p.z, 20) * 0.6); } } p.x = _pr.x; p.z = _pr.z; }
      var g = groundAt(p.x, p.z, p.y + 0.1, 0);
      if (inWater(p.x, p.z, p.y) === 'fountain' && p.y <= 0.4 && p.type !== 'cart') { g = 0.36; p.vx *= 1 - dt * 3; p.vz *= 1 - dt * 3; }
      if (p.y <= g) {
        p.y = g; if (p.vy < -2.5) { p.vy = -p.vy * 0.42; if (p.type === 'can') SFX.can(volAt(p.x, p.z, 20) * 0.5); } else p.vy = 0;
        var fr = p.type === 'ball' ? 0.8 : p.type === 'cart' ? 0.9 : 3.2; p.vx *= Math.max(0, 1 - fr * dt); p.vz *= Math.max(0, 1 - fr * dt); p.spin *= Math.max(0, 1 - 3 * dt);
        if (p.vx * p.vx + p.vz * p.vz < 0.03 && Math.abs(p.vy) < 0.1) { p.rest = true; p.vx = p.vz = 0; p.spin = 0; }
      }
      p.yaw += p.spin * dt; p.roll += Math.sqrt(p.vx * p.vx + p.vz * p.vz) * dt / Math.max(p.r, 0.1);
    }
    var m = p.mesh; m.position.set(p.x, p.y + (p.type === 'ball' ? 0.2 : p.type === 'can' ? 0.055 : 0), p.z);
    if (p.type === 'can') m.rotation.set(PI / 2, p.yaw, p.roll, 'YXZ');
    else if (p.type === 'ball') m.rotation.set(p.roll, p.yaw, 0);
    else if (p.type === 'cone') { var tip = p.rest ? p.tip : (p.tip = Math.min(1.45, p.tip + dt * 6)); m.rotation.set(tip, p.yaw, 0, 'YXZ'); if (tip > 0.5) m.position.y += 0.2; }
    else m.rotation.set(0, p.yaw, 0);
    if (p.col) { p.col.active = true; p.col.minx = p.x - 0.42; p.col.maxx = p.x + 0.42; p.col.minz = p.z - 0.42; p.col.maxz = p.z + 0.42; p.col.y0 = p.y; p.col.y1 = p.y + 1.0; }
  }
}

// ---- traffic ---------------------------------------------------------------------------------------
var CARS = [];
function spawnCars() {
  var defs = [[-90, 1, 0xf2f2f2], [10, 1, 0xd8a52a], [70, -1, 0x3a6fd0], [-30, -1, 0xc23a3a], [-150, 1, 0x6fbf73], [130, -1, 0x8a8f96]];
  for (var i = 0; i < defs.length; i++) {
    var d = defs[i], mesh = buildCarMesh(d[2], false); RENDER.scene.add(mesh);
    var c = { x: d[0], z: d[1] > 0 ? -2 : 2, dir: d[1], spd: 8, max: 7.5 + (i % 3), mesh: mesh, blockedT: 0, honkT: 0, x0: d[0] };
    c.col = { minx: 0, maxx: 0, minz: c.z - 0.8, maxz: c.z + 0.8, y0: 0, y1: 1.6, dyn: true, active: true, car: c, dx: 0, dz: 0, tag: 'car' };
    DYN.push(c.col); CARS.push(c);
  }
}
function resetCars() { for (var i = 0; i < CARS.length; i++) { CARS[i].x = CARS[i].x0; CARS[i].spd = 8; CARS[i].blockedT = 0; } }
var CAR_LINES = ['あぶないよ！', 'どいてくれ〜！', 'ちょっと！？', '何やってんの！', 'ひぃっ…', '警察よぶよ！'];
function updateCars(dt) {
  var i, j;
  for (i = 0; i < CARS.length; i++) {
    var c = CARS[i], stopD = 3.2 + c.spd * 0.75, block = false, byPlayer = false, ahead;
    // obstacles ahead in my lane: player, NPCs, other cars, carts
    if (PL && GAME.mode !== 'title' && PL.ride !== c.col && Math.abs(PL.z - c.z) < 1.5 && PL.y < 1.3) { ahead = (PL.x - c.x) * c.dir; if (ahead > 0.5 && ahead < stopD) { block = true; byPlayer = true; } }
    for (j = 0; j < NPCS.length && !block; j++) { var n = NPCS[j]; if (Math.abs(n.z - c.z) < 1.4) { ahead = (n.x - c.x) * c.dir; if (ahead > 0.5 && ahead < stopD) block = true; } }
    for (j = 0; j < CARS.length && !block; j++) { var o = CARS[j]; if (o !== c && o.dir === c.dir) { ahead = (o.x - c.x) * c.dir; if (ahead > 0 && ahead < stopD + 3.6) block = true; } }
    for (j = 0; j < PROPS.length && !block; j++) { var p = PROPS[j]; if (p.type === 'cart' && !p.ridden && Math.abs(p.z - c.z) < 1.3) { ahead = (p.x - c.x) * c.dir; if (ahead > 0.5 && ahead < stopD) block = true; } }
    c.spd = block ? Math.max(0, c.spd - 26 * dt) : Math.min(c.max, c.spd + 3.2 * dt);
    if (block && c.spd < 0.5) {
      c.blockedT += dt; c.honkT -= dt;
      if (byPlayer && c.blockedT > 0.8) {
        if (c.honkT <= 0) { c.honkT = 2.6 + Math.random(); SFX.honk(volAt(c.x, c.z, 40)); sayAt(c.x + c.dir * 0.6, 1.9, c.z, pick(CAR_LINES), 1.8); addSus(5); addKP(25 * comboMult(), '車を止めた'); }
        if (PL.act && PL.act.id === 'dead') zukan('traffic');
      }
    } else { c.blockedT = 0; }
    var ox = c.x; c.x += c.dir * c.spd * dt;
    if (c.x * c.dir > 116) { c.x = -c.dir * 116; ox = c.x; }
    c.mesh.position.set(c.x, 0, c.z); c.mesh.rotation.y = c.dir > 0 ? PI / 2 : -PI / 2;
    c.col.minx = c.x - 1.72; c.col.maxx = c.x + 1.72; c.col.dx = c.x - ox; c.col.active = Math.abs(c.x) < 100;
  }
}

// ---- pigeons ----------------------------------------------------------------------------------------
var PIGEONS = [], PG_LISTEN = 0, PG_LT = 0;
function spawnPigeons() {
  var G = rigGeo();
  var body = buildMerged([[G.ball, [0, 0.14, 0, 0.1, 0.085, 0.15], 0x8f9aa8], [G.ball, [0, 0.25, 0.1, 0.055, 0.06, 0.055], 0x7a8696], [G.cone, [0, 0.245, 0.165, 0.018, 0.05, 0.018, PI / 2], 0xe9a23a], [G.ball, [0, 0.19, 0.07, 0.062, 0.05, 0.06], 0x4e9a7a], [G.box, [0, 0.14, -0.15, 0.08, 0.015, 0.1], 0x5c6672], [G.cyl, [0.03, 0.03, 0, 0.008, 0.06, 0.008], 0xe07a6a], [G.cyl, [-0.03, 0.03, 0, 0.008, 0.06, 0.008], 0xe07a6a]]);
  var wing = new THREE.BoxGeometry(0.22, 0.012, 0.14); wing.translate(0.11, 0, 0);
  for (var h = 0; h < PIGEON_HOME.length; h++) for (var i = 0; i < PIGEON_HOME[h].n; i++) {
    var H = PIGEON_HOME[h], g = new THREE.Group(), b = new THREE.Mesh(body, vcMat()); g.rotation.order = 'YXZ'; b.castShadow = true; g.add(b);
    var wl = new THREE.Mesh(wing, lamb(0x7f8a98)), wr = new THREE.Mesh(wing, lamb(0x7f8a98)); wl.position.set(0.05, 0.17, 0); wr.position.set(-0.05, 0.17, 0); wr.scale.x = -1; g.add(wl); g.add(wr);
    RENDER.scene.add(g);
    PIGEONS.push({ g: g, wl: wl, wr: wr, home: H, x: H.x + rnd(-3, 3), y: 0, z: H.z + rnd(-3, 3), yaw: rnd(0, 6), st: 'walk', t: rnd(0, 3), tx: H.x, tz: H.z, vx: 0, vy: 0, vz: 0, ph: rnd(0, 6) });
  }
}
function resetPigeons() { for (var i = 0; i < PIGEONS.length; i++) { var p = PIGEONS[i]; p.x = p.home.x + rnd(-3, 3); p.z = p.home.z + rnd(-3, 3); p.y = 0; p.st = 'walk'; p.t = rnd(0, 3); } }
function scarePigeons(x, z, r, byShout) {
  var n = 0;
  for (var i = 0; i < PIGEONS.length; i++) {
    var p = PIGEONS[i]; if (p.st === 'fly') continue;
    var d2 = dist2(x, z, p.x, p.z); if (d2 > r * r) continue;
    var d = Math.sqrt(d2) || 1, a = Math.atan2(p.x - x, p.z - z) + rnd(-0.6, 0.6);
    p.st = 'fly'; p.t = rnd(7, 12); p.vx = Math.sin(a) * rnd(4, 6); p.vz = Math.cos(a) * rnd(4, 6); p.vy = rnd(4, 6); n++;
    if (n < 4) fxFeathers(p.x, p.y + 0.3, p.z);
  }
  if (n) { SFX.flap(volAt(x, z, 30)); if (byShout && n >= 5) zukan('hatofoe'); }
  return n;
}
function updatePigeons(dt) {
  var listen = 0, holdStill = PL.kik && PL.kik.kps && PL.speed < 0.5 && !PL.hidden && (PL.act || PL.ctx);
  for (var i = 0; i < PIGEONS.length; i++) {
    var p = PIGEONS[i], dp2 = dist2(p.x, p.z, PL.x, PL.z); p.t -= dt; p.ph += dt;
    if (p.st !== 'fly') {
      if (dp2 < 9 && PL.speed > 2.6 && Math.abs(PL.y - p.y) < 2) { scarePigeons(PL.x, PL.z, 4.5); }
      for (var c = 0; c < CARS.length; c++) if (Math.abs(CARS[c].x - p.x) < 3 && Math.abs(CARS[c].z - p.z) < 1.5) scarePigeons(p.x, p.z, 2);
    }
    if (p.st === 'fly') {
      p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt;
      if (p.t > 2.5) { p.vy = damp(p.vy, p.y > 7 ? 0 : 2.5, 2, dt); var ca = Math.atan2(p.vx, p.vz) + dt * 0.7, sp = 5.5; p.vx = Math.sin(ca) * sp; p.vz = Math.cos(ca) * sp; if (dist2(p.x, p.z, p.home.x, p.home.z) > 900) { var ha = Math.atan2(p.home.x - p.x, p.home.z - p.z); p.vx = Math.sin(ha) * sp; p.vz = Math.cos(ha) * sp; } }
      else { // come home and land
        var hx = p.home.x + Math.sin(i * 2.4) * 3, hz = p.home.z + Math.cos(i * 2.4) * 3, k = Math.max(p.t, 0.05);
        p.vx = (hx - p.x) / k; p.vz = (hz - p.z) / k; p.vy = (0 - p.y) / k;
        if (p.t <= 0.06) { p.st = 'walk'; p.y = 0; p.t = rnd(1, 3); p.x = hx; p.z = hz; }
      }
      p.yaw = Math.atan2(p.vx, p.vz);
      var f = Math.sin(p.ph * 26) * 0.9; p.wl.rotation.z = f; p.wr.rotation.z = -f; p.wl.visible = p.wr.visible = true; p.g.rotation.x = 0;
    } else {
      p.wl.visible = p.wr.visible = false;
      var gather = holdStill && dp2 < 81 && PL.y < 1;
      if (gather) {
        var d = Math.sqrt(dp2), ring = 2.0 + (i % 4) * 0.45; p.yaw = dampAng(p.yaw, Math.atan2(PL.x - p.x, PL.z - p.z), 6, dt);
        if (d > ring + 0.3) { p.x += Math.sin(p.yaw) * 1.1 * dt; p.z += Math.cos(p.yaw) * 1.1 * dt; } else if (d < 5) listen++;
        p.g.rotation.x = Math.sin(p.ph * 9 + i) * 0.12;
      } else {
        if (p.t <= 0) { p.t = rnd(1.5, 4.5); p.tx = p.home.x + rnd(-4, 4); p.tz = p.home.z + rnd(-4, 4); p.peck = Math.random() < 0.5; if (Math.random() < 0.04) SFX.coo(volAt(p.x, p.z, 14)); }
        var dd = dist2(p.x, p.z, p.tx, p.tz);
        if (dd > 0.1 && !p.peck) { p.yaw = dampAng(p.yaw, Math.atan2(p.tx - p.x, p.tz - p.z), 5, dt); p.x += Math.sin(p.yaw) * 0.7 * dt; p.z += Math.cos(p.yaw) * 0.7 * dt; p.g.rotation.x = Math.sin(p.ph * 14) * 0.1; }
        else p.g.rotation.x = Math.max(0, Math.sin(p.ph * 7)) * 0.7;
      }
      p.y = 0;
    }
    p.g.position.set(p.x, p.y, p.z); p.g.rotation.y = p.yaw;
  }
  PG_LISTEN = listen;
  if (listen >= 5 && PL.act && PL.act.id === 'dance') { PG_LT += dt; if (PG_LT > 4) zukan('hatoking'); } else PG_LT = 0;
}


// ===== 11_npc.js =====
// ---- townspeople + police ----------------------------------------------------------------
var NPCS = [], POLICE = [];
var RX = ['stare', 'film', 'laugh', 'flee', 'scold', 'join', 'call', 'clap', 'worry', 'ignore'];
//                 stare film laugh flee scold join call clap worry ignore
var NTYPE = {
  salary: { n: 'サラリーマン', w: [4, 1, 1, 1.5, 0.5, 0.15, 1.0, 0.3, 1, 3], spd: 1.6, pitch: 0.8 },
  ol: { n: '会社員', w: [3, 2.5, 2, 2, 0.2, 0.25, 1.0, 0.5, 1.5, 2], spd: 1.5, pitch: 1.35 },
  oba: { n: 'おばちゃん', w: [3, 0.5, 2.5, 0.5, 2.5, 0.6, 1.2, 1, 2.5, 0.5], spd: 1.2, pitch: 1.15 },
  student: { n: '学生', w: [1.5, 5, 3.5, 1, 0, 1.6, 0.3, 1.5, 0.5, 0.5], spd: 1.5, pitch: 1.1 },
  kid: { n: 'こども', w: [1, 0, 4, 1.5, 0, 5, 0, 2, 0.5, 0], spd: 1.9, pitch: 1.7 },
  elder: { n: 'おじいさん', w: [3, 0, 1, 0.3, 4, 0.3, 1, 1, 2, 1], spd: 0.8, pitch: 0.7 },
  tourist: { n: '観光客', w: [1, 6, 2, 0.5, 0, 1, 0, 3, 0.3, 0], spd: 1.2, pitch: 1.0 },
  youth: { n: '若者', w: [1, 4, 4, 0.5, 0, 2.5, 0.1, 2, 0.3, 1], spd: 1.5, pitch: 1.0 }
};
var VIBE = {
  scary: [1, 0.8, 0.3, 3, 1.5, 0.2, 2.5, 0.1, 0.3, 1],
  funny: [1, 1.5, 2.5, 0.3, 0.7, 1.5, 0.3, 1, 0.2, 0.6],
  pity: [2, 0.8, 0.5, 0.3, 1, 0.3, 1, 0.1, 3, 2],
  cool: [1.5, 2, 0.7, 0.1, 0.3, 1, 0.1, 3, 0.1, 0.5]
};
var JOINABLE = { dance: 1, hop: 1, spin: 1, dogeza: 1, worship: 1, tpose: 1, laugh: 1, crawl: 1, moon: 1, fly: 1, worm: 1, bridge: 1 };
var WATCHING = { stare: 1, film: 1, laugh: 1, scold: 1, join: 1, clap: 1, worry: 1, call: 1 };
var LINES = {
  stare: ['…えっ？', 'なにあれ…', '（二度見）', 'えぇ…', 'どういうこと…？', '見ちゃダメ…でも見ちゃう'],
  film: ['撮っとこ', 'これはバズる', '動画まわしてます', 'SNSにあげよ', '#奇行町'],
  laugh: ['あはははは！', 'なにそれ〜！', 'ウケる', 'お腹いたい', 'ぶはっ'],
  flee: ['ひぃぃ！', 'こわいこわいこわい', 'キャーッ！', '関わっちゃダメだ！', 'にげろー！'],
  scold: ['こらっ！', 'やめなさい！', '恥を知りなさい！', 'いい大人が！', '親の顔が見たい'],
  join: ['わたしもやる！', 'まぜてー！', 'なんか楽しくなってきた', 'こうですか！？', '体が勝手に…！'],
  call: ['もしもし警察ですか', '変な人がいます…', '通報しますね'],
  called: ['通報しました'],
  clap: ['おお〜！', 'ブラボー！', 'すごい！', 'キレがある', '8888'],
  worry: ['大丈夫ですか！？', '救急車よびます？', 'お、おい君…', 'しっかりして！'],
  ignore: ['（見てない見てない）', '（目を合わせるな）', '（急ごう）', '…'],
  joinend: ['たのしかった！', 'いい汗かいた', '我に返った…', 'また明日もやろう'],
  bump: ['うわっ', 'ちょっと！', 'おっと'],
  startle: ['ぎゃあああ！', 'うわああ！？', 'ひゃっ！！', 'ゴミ箱がしゃべった！']
};
var TLINES = {
  kid: { stare: ['ママ、あのひとなにしてるの？', 'へんなのー'], join: ['ぼくもやるー！', 'ママ見てー！'], laugh: ['あははは！へんなのー！'] },
  elder: { scold: ['けしからん！', '最近の若いもんは…', 'わしの若い頃は…いや、おらんかった'], clap: ['ほっほっ、元気じゃのう'] },
  oba: { stare: ['あらやだ', 'ちょっと奥さん見て'], laugh: ['あらやだ〜！おっかし〜'], worry: ['あんた大丈夫！？アメちゃん食べる？'] },
  tourist: { film: ['Oh! ジャパニーズ キコウ！', 'Amazing!!', 'So cool!'], clap: ['Wow! ニンジャ！？', 'Bravo!'] },
  youth: { film: ['やば、ストーリーあげよ', 'マジでやってる'], laugh: ['草', 'やばすぎ'] },
  salary: { ignore: ['（会議に遅れる…）', '（疲れてるのかな、俺）'] }
};
function lineFor(n, key) { var t = TLINES[n.type]; if (t && t[key] && Math.random() < 0.6) return pick(t[key]); return pick(LINES[key]); }

function npcLook(type) {
  var o = { skin: pick(SKINS), face: 0, hairStyle: 0 }, f;
  if (type === 'salary') { var jc = pick([0x2b3a55, 0x3a3f4a, 0x55585f, 0x26303a]); o.jacket = jc; o.pants = jc; o.shirt = 0xffffff; o.tie = pick([0xd8322a, 0x2a6fd6, 0x2f9b4a, 0xe8c75a]); o.sleeve = 'long'; o.face = pick([0, 1, 2, 7]); o.hair = 0x1e1a18; }
  else if (type === 'ol') { o.shirt = pick([0xf6e9f0, 0xe6f0fa, 0xfff6dc]); o.skirt = true; o.pants = pick([0x2b3a55, 0x55414f, 0x333333]); o.hairStyle = pick([1, 8, 2]); o.hair = pick([0x2a1c14, 0x4a2e1c, 0x1e1a18]); o.face = 3; o.sleeve = 'long'; o.shoes = 0x55414f; }
  else if (type === 'oba') { o.shirt = pick([0x9a4fb0, 0xd86a8a, 0xc98a2a, 0x3f9b8a]); o.pants = pick([0x5a4a3a, 0x3a3a4a]); o.apron = pick([0xfff2c8, 0xf6d5e0, null]); if (o.apron == null) delete o.apron; o.hairStyle = 4; o.hair = pick([0x6a4a2a, 0x5a3a5a, 0x3a2a1c]); o.face = 6; o.fat = 1.2; o.sleeve = 'short'; }
  else if (type === 'student') { f = chance(0.5); if (f) { o.shirt = 0xf4f4f4; o.skirt = true; o.pants = 0x24365a; o.skirtCol = 0x24365a; o.tie = 0xc8322a; o.hairStyle = pick([6, 8, 1]); o.face = 3; } else { o.jacket = 0x1c1e26; o.shirt = 0xffffff; o.pants = 0x1c1e26; o.hairStyle = 0; o.face = pick([0, 1]); } o.sleeve = 'long'; o.bag = pick([0x2a2a2a, 0x24365a, 0x6a2a2a]); o.hair = 0x1e1a18; o.scale = 0.93; }
  else if (type === 'kid') { o.shirt = pick([0xf2c230, 0x4ab0e8, 0xff7a9a, 0x7ad06a]); o.pants = pick([0x2a4a8a, 0x8a4a2a]); o.shorts = true; o.sleeve = 'short'; o.hairStyle = 5; o.capCol = pick([0xf2c230, 0xe5533c, 0x3a7bd5]); o.bag = pick([0xd8322a, 0x1e1e1e]); o.face = 3; o.scale = 0.66; o.shoes = 0xffffff; }
  else if (type === 'elder') { o.shirt = pick([0xb8ad98, 0x8a9a8a, 0xa8a0b8]); o.pants = 0x5a5548; o.hairStyle = 3; o.hair = 0xe2e2e2; o.face = 4; o.cane = true; o.scale = 0.9; o.sleeve = 'long'; }
  else if (type === 'tourist') { o.shirt = pick([0xff6f61, 0x40c0b0, 0xffd23f]); o.pants = 0xd8c8a0; o.shorts = true; o.sleeve = 'short'; o.hairStyle = 5; o.capCol = 0xffffff; o.face = 5; o.bag = 0x3a5a3a; o.hair = pick([0xd8b060, 0x8a5a2a]); o.scale = 1.05; o.skin = pick(['#fbe0c8', '#d9a577']); }
  else { o.shirt = pick([0x8a5cf0, 0xf05c8a, 0x2ac0a0, 0x222222, 0xf0a030]); o.pants = pick([0x2a2a2a, 0x3a4a7a]); o.hairStyle = pick([0, 4, 8]); o.hair = pick([0xd8b060, 0xe86a9a, 0x1e1a18, 0x8ad0e8]); o.face = pick([0, 2]); o.sleeve = 'long'; }
  return o;
}
function makeNPC(type, node) {
  var rig = makeRig(npcLook(type)); RENDER.scene.add(rig.root);
  var T = NTYPE[type] || NTYPE.salary;
  var n = {
    type: type, T: T, rig: rig, x: node.x, z: node.z, y: 0, yaw: Math.random() * 6, node: node, prev: null, ox: rnd(-1.1, 1.1), oz: rnd(-1.1, 1.1),
    st: 'walk', t: 0, ph: Math.random() * 6, spd: T.spd * rnd(0.9, 1.15), notice: 0, bored: {}, cool: 0, sayT: 0, stuck: 0, lx: node.x, lz: node.z,
    h: 1.9 * (rig.scale || 1), idleT: 0, at: Math.random() * 10, seen: false, joinAnim: null, pitch: T.pitch * rnd(0.92, 1.1), counted: false
  };
  rig.root.position.set(n.x, 0, n.z);
  return n;
}
function spawnNPCs() {
  var list = ['salary', 'salary', 'salary', 'salary', 'salary', 'ol', 'ol', 'ol', 'oba', 'oba', 'oba', 'oba', 'student', 'student', 'student', 'student', 'kid', 'kid', 'kid', 'elder', 'elder', 'elder', 'tourist', 'tourist', 'youth', 'youth', 'ol', 'student', 'kid', 'oba', 'youth', 'tourist', 'salary', 'student'];
  for (var i = 0; i < list.length; i++) NPCS.push(makeNPC(list[i], NODE_LIST[(i * 7 + 3) % NODE_LIST.length]));
  for (var j = 0; j < 2; j++) {
    var rig = makeRig({ skin: SKINS[j], shirt: 0x2f4f8f, pants: 0x1d2f55, hairStyle: 7, face: 7, sleeve: 'long', tie: 0x1d2f55, shoes: 0x111111 }); RENDER.scene.add(rig.root); rig.root.visible = false;
    POLICE.push({ type: 'police', rig: rig, x: SPOT.koban.x + j * 1.2, z: SPOT.koban.z, y: 0, yaw: 0, st: 'off', t: 0, ph: 0, spd: 0, h: 1.95, sayT: 0, path: null, pathT: 0, sees: false, lostT: 0, idx: j, at: 0, pitch: 0.75 });
  }
}
function resetNPCs() {
  for (var i = 0; i < NPCS.length; i++) {
    var n = NPCS[i], nd = NODE_LIST[(i * 7 + 3 + GAME.day * 5) % NODE_LIST.length];
    n.x = nd.x + n.ox; n.z = nd.z + n.oz; n.node = pick(nd.e); n.prev = nd; n.st = 'walk'; n.t = 0; n.notice = 0; n.bored = {}; n.cool = 0; n.rig.phone.visible = false; n.rig.snap = true; n.counted = false;
  }
  for (var j = 0; j < POLICE.length; j++) { POLICE[j].st = 'off'; POLICE[j].rig.root.visible = false; }
}
function say(n, text, dur) { if (n.sayT > 0) return; n.sayT = (dur || 2.2) + 0.6; bubble(n, text, dur || 2.2); }

// ---- pathing helpers ---------------------------------------------------------------------------
function nearestNode(x, z) {
  var best = null, bd = 1e9, b2 = null, d2 = 1e9;
  for (var i = 0; i < NODE_LIST.length; i++) { var nd = NODE_LIST[i], d = dist2(x, z, nd.x, nd.z); if (d < bd) { b2 = best; d2 = bd; best = nd; bd = d; } else if (d < d2) { b2 = nd; d2 = d; } }
  if (best && b2 && !clearLine(x, z, best.x, best.z) && clearLine(x, z, b2.x, b2.z)) return b2;
  return best;
}
function bfsPath(a, b) {
  if (a === b) return [a];
  var q = [a], from = {}, i = 0; from[a.id] = a;
  while (i < q.length) { var c = q[i++]; if (c === b) break; for (var j = 0; j < c.e.length; j++) { var e = c.e[j]; if (!from[e.id]) { from[e.id] = c; q.push(e); } } }
  if (!from[b.id]) return [a];
  var path = [b], cur = b; while (cur !== a) { cur = from[cur.id]; path.unshift(cur); }
  return path;
}
var _np = { x: 0, z: 0 };
function npcMove(n, tx, tz, speed, dt, collide) {
  var dx = tx - n.x, dz = tz - n.z, d = Math.sqrt(dx * dx + dz * dz);
  if (d < 0.05) return d;
  var want = Math.atan2(dx, dz); n.yaw = dampAng(n.yaw, want, 8, dt);
  var step = Math.min(d, speed * dt);
  n.x += dx / d * step; n.z += dz / d * step; n.ph += step * (speed > 3 ? 1.6 : 2.6) / (n.rig.scale || 1);
  if (collide) { _np.x = n.x; _np.z = n.z; resolveXZ(_np, 0.3, 0, 1.6); n.x = _np.x; n.z = _np.z; }
  return d;
}

// ---- reactions -----------------------------------------------------------------------------------
function chooseReaction(n, def) {
  var w = n.T.w, v = VIBE[def.vibe] || VIBE.funny, r = curRank(), tot = 0, ws = [], i;
  for (i = 0; i < RX.length; i++) {
    var x = w[i] * v[i], k = RX[i];
    if (k === 'film') x *= 1 + 0.15 * r; if (k === 'join') x *= (1 + 0.3 * r) * (JOINABLE[def.anim] ? 1 : 0); if (k === 'clap') x *= 1 + 0.2 * r;
    if (k === 'flee' || k === 'call') x *= Math.max(0.3, 1 - 0.09 * r);
    if (k === 'worry' && def.vibe !== 'pity') x = 0;
    if (k === 'call' && GAME.stars >= 2) x *= 0.3;
    if (k === 'join' && (def.id === 'crawl' || def.id === 'bridge' || def.id === 'worm') && n.type !== 'kid' && n.type !== 'youth') x = 0;
    ws.push(x); tot += x;
  }
  var rr = Math.random() * tot;
  for (i = 0; i < RX.length; i++) { rr -= ws[i]; if (rr <= 0) return RX[i]; }
  return 'stare';
}
function startReaction(n, kind, def) {
  n.st = kind; n.t = 0; n.rdef = def; n.notice = 0; n.rig.phone.visible = false; n.counted = false;
  var vol = volAt(n.x, n.z, 26);
  if (kind === 'stare') { n.dur = rnd(2.5, 4.5); say(n, lineFor(n, 'stare')); if (vol > 0.3) SFX.gasp(vol * 0.6, n.pitch); }
  else if (kind === 'film') { n.dur = rnd(5, 9); n.rig.phone.visible = true; say(n, lineFor(n, 'film')); SFX.shutter(vol); GAME.stats.filmed++; }
  else if (kind === 'laugh') { n.dur = rnd(3, 5); say(n, lineFor(n, 'laugh')); SFX.laugh(vol * 0.8, n.pitch); }
  else if (kind === 'flee') { n.dur = rnd(4.5, 6.5); say(n, lineFor(n, 'flee'), 1.6); SFX.scream(vol * 0.8, n.pitch); addSus(6); GAME.stats.fled++; n.node = fleeNode(n); n.prev = null; }
  else if (kind === 'scold') { n.dur = rnd(4, 6); say(n, lineFor(n, 'scold')); SFX.grumble(vol); addSus(3); }
  else if (kind === 'join') { n.dur = 22; n.joinAnim = def.anim; say(n, lineFor(n, 'join')); SFX.talk(vol, n.pitch); GAME.stats.joined++; }
  else if (kind === 'call') { n.dur = 3.6; n.rig.phone.visible = true; say(n, lineFor(n, 'call'), 3); SFX.talk(vol, n.pitch); }
  else if (kind === 'clap') { n.dur = rnd(3, 5); say(n, lineFor(n, 'clap')); SFX.clap(vol); }
  else if (kind === 'worry') { n.dur = rnd(4.5, 6.5); say(n, lineFor(n, 'worry')); SFX.gasp(vol * 0.6, n.pitch); if (def.id === 'nap') zukan('nap'); }
  else if (kind === 'ignore') { n.dur = 3; if (chance(0.5)) say(n, lineFor(n, 'ignore')); }
  GAME.stats.reacted++;
}
function endReaction(n) {
  if (n.rdef) n.bored[n.rdef.id] = GAME.time + (n.st === 'join' ? 6 : 16);
  if (n.st === 'call') { say(n, pick(LINES.called), 1.8); addSus(26); toast('🚨 通報された！', 'warn'); GAME.lastSeenX = PL.x; GAME.lastSeenZ = PL.z; }
  if (n.st === 'join') say(n, pick(LINES.joinend));
  var again = n.st === 'stare' && PL.kik && chance(0.45) && dist2(n.x, n.z, PL.x, PL.z) < 196;
  n.rig.phone.visible = false; n.cool = 1.5; n.notice = 0;
  if (again) { var k = chooseReaction(n, PL.kik); if (k !== 'stare' && k !== 'ignore') return startReaction(n, k, PL.kik); }
  n.st = 'walk'; n.t = 0;
  if (!n.node) n.node = nearestNode(n.x, n.z);
}
function fleeNode(n) { // neighbour (or nearest node) that leads away from the player
  var base = nearestNode(n.x, n.z), best = base, bd = dist2(base.x, base.z, PL.x, PL.z);
  for (var i = 0; i < base.e.length; i++) { var e = base.e[i], d = dist2(e.x, e.z, PL.x, PL.z); if (d > bd) { bd = d; best = e; } }
  return best;
}
// called every frame while the player is doing something odd. returns the audience.
var _wit = { n: 0, police: false, film: 0, join: 0 };
function npcWitness(def, dt) {
  var n = 0, film = 0, join = 0, i, burst = def.kind === 'inst', R = def.loud || 15, R2 = R * R;
  _wit.police = false;
  if (PL.hidden) { _wit.n = 0; _wit.film = 0; _wit.join = 0; return _wit; }
  for (i = 0; i < NPCS.length; i++) {
    var p = NPCS[i], d2 = dist2(p.x, p.z, PL.x, PL.z);
    if (WATCHING[p.st] && d2 < 400) { n++; if (p.st === 'film') film++; if (p.st === 'join') join++; continue; }
    if (p.st === 'flee' && p.t < 1.5) { n++; continue; }
    if (p.st !== 'walk' && p.st !== 'idle') continue;
    if (d2 > R2 || p.cool > 0 || Math.abs(PL.y - p.y) > 9) continue;
    if (p.bored[def.id] && p.bored[def.id] > GAME.time) continue;
    var d = Math.sqrt(d2), rate = d < 6 ? 1.7 : lerp(1.7, 0.45, (d - 6) / (R - 6));
    var facing = Math.cos(angDiff(p.yaw, Math.atan2(PL.x - p.x, PL.z - p.z)));
    if (facing < 0 && d > 5 && !def.loud) rate *= 0.3;
    if (burst) { if (dt > 0 && (d < R * 0.6 || chance(0.7))) p.notice = 1; }
    else p.notice += rate * dt * (0.8 + 0.15 * Math.min(GAME.combo, 6));
    if (p.notice >= 1) { startReaction(p, chooseReaction(p, def), def); if (WATCHING[p.st]) n++; }
  }
  for (i = 0; i < POLICE.length; i++) { var c = POLICE[i]; if (c.st !== 'off' && c.sees && dist2(c.x, c.z, PL.x, PL.z) < 144) { _wit.police = true; n++; } }
  _wit.n = n; _wit.film = film; _wit.join = join;
  if (film >= 8) zukan('viral'); if (join >= 5) zukan('mob'); if (join >= 1 && def.id === 'worship') zukan('convert');
  if (film > GAME.stats.maxFilm) GAME.stats.maxFilm = film; if (join > GAME.stats.maxJoin) GAME.stats.maxJoin = join;
  return _wit;
}
// jack-in-the-box: jump out of a trash can
function npcStartle(x, z, r) {
  var c = 0;
  for (var i = 0; i < NPCS.length; i++) { var n = NPCS[i]; if (dist2(n.x, n.z, x, z) < r * r && n.st !== 'flee') { startReaction(n, 'flee', XACTS.hide); n.sayT = 0; say(n, pick(LINES.startle), 1.6); c++; } }
  if (c) { addKP(70 * c * comboMult(), 'びっくり箱！ ×' + c); zukan('jack'); GAME.comboT = 7; camShake(0.2); }
  scarePigeons(x, z, 8);
}
function npcDodge(x, z, r) {
  for (var i = 0; i < NPCS.length; i++) { var n = NPCS[i]; if ((n.st === 'walk' || n.st === 'idle' || n.st === 'stare') && dist2(n.x, n.z, x, z) < r * r) { startReaction(n, 'flee', XACTS.cart); n.dur = 2.2; } }
}

// ---- per-frame update --------------------------------------------------------------------------------
function updateNPCs(dt) {
  var i, j, pa = PL.kik;
  for (i = 0; i < NPCS.length; i++) {
    var n = NPCS[i], R = n.rig, d2p = dist2(n.x, n.z, PL.x, PL.z), near = d2p < 2500;
    n.t += dt; n.at += dt; if (n.cool > 0) n.cool -= dt; if (n.sayT > 0) n.sayT -= dt;
    var anim = 'idle', face = 'neutral', toP = Math.atan2(PL.x - n.x, PL.z - n.z), s = 0;
    if (n.st === 'walk') {
      var nd = n.node, d = npcMove(n, nd.x + n.ox, nd.z + n.oz, n.spd, dt, near);
      anim = n.type === 'elder' ? 'oldwalk' : 'walk'; s = n.ph;
      if (d < 0.6) { // arrived → next node
        var opts = nd.e, nx = opts[Math.floor(Math.random() * opts.length)];
        if (opts.length > 1 && nx === n.prev) nx = opts[(opts.indexOf(nx) + 1) % opts.length];
        n.prev = nd; n.node = nx;
        if (!nd.cross && chance(0.22)) { n.st = 'idle'; n.t = 0; n.dur = rnd(2, 6); }
      }
      // stuck?
      n.stuck += dt; if (n.stuck > 2.5) { if (dist2(n.x, n.z, n.lx, n.lz) < 0.3) { n.node = n.prev || nearestNode(n.x, n.z); n.ox = rnd(-0.8, 0.8); n.oz = rnd(-0.8, 0.8); } n.lx = n.x; n.lz = n.z; n.stuck = 0; }
      // get out of the way of a fast player / cart
      if (d2p < 5 && (PL.cart ? Math.abs(PL.cartSpd) > 4 : false)) { startReaction(n, 'flee', XACTS.cart); n.dur = 2.5; }
      else if (d2p < 0.5 && PL.speed > 4 && n.sayT <= 0) { say(n, pick(LINES.bump), 1.2); }
    }
    else if (n.st === 'idle') { anim = 'idle'; if (n.t > n.dur) { n.st = 'walk'; } if (n.type === 'student' || n.type === 'youth') { anim = 'film'; R.phone.visible = true; face = 'neutral'; } }
    else if (n.st === 'stare') { anim = 'stare'; face = 'shock'; n.yaw = dampAng(n.yaw, toP, 7, dt); if (n.t > n.dur) endReaction(n); }
    else if (n.st === 'film') { anim = 'film'; face = 'smile'; n.yaw = dampAng(n.yaw, toP, 7, dt); if (near && chance(dt * 0.35)) SFX.shutter(volAt(n.x, n.z, 20) * 0.7); if (n.t > n.dur || d2p > 500) endReaction(n); }
    else if (n.st === 'laugh') { anim = 'nlaugh'; face = 'laugh'; n.yaw = dampAng(n.yaw, toP, 7, dt); if (n.t > n.dur) endReaction(n); }
    else if (n.st === 'clap') { anim = 'clap'; face = 'laugh'; n.yaw = dampAng(n.yaw, toP, 7, dt); if (n.t > n.dur) endReaction(n); }
    else if (n.st === 'call') { anim = 'call'; face = 'worry'; n.yaw = dampAng(n.yaw, toP + 0.8, 5, dt); if (n.t > n.dur) endReaction(n); }
    else if (n.st === 'ignore') { anim = 'walk'; s = n.ph; face = 'worry'; npcMove(n, n.node.x + n.ox, n.node.z + n.oz, n.spd * 1.7, dt, near); if (n.t > n.dur) { n.bored[n.rdef.id] = GAME.time + 10; n.st = 'walk'; } }
    else if (n.st === 'flee') {
      anim = 'flee'; s = n.ph; face = 'scared';
      var fd = npcMove(n, n.node.x + n.ox, n.node.z + n.oz, 5.2, dt, near);
      if (fd < 0.8) { var b = n.node, bd = dist2(b.x, b.z, PL.x, PL.z), bn = b; for (j = 0; j < b.e.length; j++) { var e = b.e[j], ed = dist2(e.x, e.z, PL.x, PL.z); if (ed > bd) { bd = ed; bn = e; } } if (bn === b) { n.t = n.dur + 1; } else { n.prev = b; n.node = bn; } }
      if (n.t > n.dur) { n.bored[n.rdef.id] = GAME.time + 14; n.cool = 4; n.st = 'walk'; }
    }
    else if (n.st === 'scold' || n.st === 'worry') {
      face = n.st === 'scold' ? 'angry' : 'worry'; var dd = Math.sqrt(d2p);
      if (dd > 2.2 && dd < 16 && Math.abs(PL.y - n.y) < 1.5) { npcMove(n, PL.x, PL.z, n.spd * 1.6, dt, true); anim = n.type === 'elder' ? 'oldwalk' : 'walk'; s = n.ph; }
      else { anim = n.st; n.yaw = dampAng(n.yaw, toP, 7, dt); if (n.st === 'scold' && near && chance(dt * 0.4)) SFX.grumble(volAt(n.x, n.z, 20) * 0.7); }
      if (n.t > n.dur) { endReaction(n); n.node = nearestNode(n.x, n.z); }
    }
    else if (n.st === 'join') {
      face = 'laugh'; anim = n.joinAnim; n.yaw = dampAng(n.yaw, PL.yaw, 5, dt);
      var cur = pa ? pa.anim : null;
      if (cur !== n.joinAnim || n.t > n.dur || d2p > 260) endReaction(n);
      else if (near && chance(dt * 0.8)) fxNotes(n.x, n.h + 0.2, n.z);
    }
    // push apart from the player a little
    if (d2p < 0.36 && !PL.hidden && Math.abs(PL.y - n.y) < 1.2) { var pd = Math.sqrt(d2p) || 0.01; n.x += (n.x - PL.x) / pd * (0.6 - pd) * 0.5; n.z += (n.z - PL.z) / pd * (0.6 - pd) * 0.5; }
    R.root.visible = d2p < 16900;
    if (R.root.visible) {
      R.root.position.set(n.x, n.y, n.z); R.root.rotation.y = n.yaw;
      if (d2p < 4900) { animPose(R, anim, anim === n.joinAnim && n.st === 'join' ? PL.t : n.at, s); rigFace(R, face); rigApply(R, dt, 12); }
    }
  }
  // separation between neighbours (cheap: only those close to the player matter visually)
  for (i = 0; i < NPCS.length; i++) { var a = NPCS[i]; if (a.st !== 'walk') continue; for (j = i + 1; j < NPCS.length; j++) { var c = NPCS[j], dx = c.x - a.x, dz = c.z - a.z, q = dx * dx + dz * dz; if (q < 0.49 && q > 1e-4) { var l = Math.sqrt(q), k = (0.7 - l) * 0.5 / l; a.x -= dx * k; a.z -= dz * k; if (c.st === 'walk') { c.x += dx * k; c.z += dz * k; } } } }
  updatePolice(dt);
}

// ---- police ----------------------------------------------------------------------------------------------
var COP_LINES = { see: ['ちょっと君！', 'そこの人、止まりなさい', '何をしているんだね'], chase: ['待ちなさーい！', '止まれー！', 'こらーっ！'], lost: ['見失った…', 'どこへ行った…？', '逃げ足だけは速いな…'], roof: ['降りてきなさい！', '危ないから降りなさい！'], idle: ['…異常なし', '平和だなあ'], back: ['本官は交番に戻る'] };
function onStarsUp(s) {
  if (s === 1) { toast('★ 警官が様子を見に来る', 'warn'); SFX.whistle(0.5); }
  else if (s === 2) { toast('★★ 追跡開始！ 逃げろ！', 'warn'); SFX.whistle(1); setSong('chase'); }
  else if (s === 3) { toast('★★★ 応援が来た！', 'warn'); SFX.whistle(1); SFX.siren(); }
  hudStars();
}
function onStarsCleared(before) {
  setSong('town'); hudStars();
  if (GAME.chased) { GAME.chased = false; SAVE.escapes++; addKP(300 * GAME.peakStars * comboMult(), '逃げ切った！'); zukan('escape'); SFX.success(); }
  else toast('警戒がとけた');
  GAME.peakStars = 0;
  for (var i = 0; i < POLICE.length; i++) if (POLICE[i].st !== 'off') { POLICE[i].st = 'return'; POLICE[i].sayT = 0; say(POLICE[i], pick(COP_LINES.lost)); }
}
function copActive(c) { return c.st !== 'off'; }
function updatePolice(dt) {
  var stars = GAME.stars, anySees = false, i;
  for (i = 0; i < POLICE.length; i++) {
    var c = POLICE[i], R = c.rig; c.t += dt; c.at += dt; if (c.sayT > 0) c.sayT -= dt;
    var need = stars >= (i === 0 ? 1 : 3);
    if (c.st === 'off') {
      if (need && GAME.mode === 'play') { c.st = 'go'; c.x = SPOT.koban.x + i * 1.4 - 0.7; c.z = SPOT.koban.z; c.y = 0; c.path = null; c.pathT = 0; c.lostT = 0; R.root.visible = true; R.snap = true; c.sayT = 0; }
      else continue;
    }
    var d2 = dist2(c.x, c.z, PL.x, PL.z), d = Math.sqrt(d2), anim = 'idle', s = 0, face = 'angry';
    c.sees = !PL.hidden && d < 24 && Math.abs(PL.y - c.y) < 12 && (d < 4 || clearLine(c.x, c.z, PL.x, PL.z));
    if (c.sees) { anySees = true; c.lostT = 0; GAME.lastSeenX = PL.x; GAME.lastSeenZ = PL.z; } else c.lostT += dt;
    if (c.st === 'return') {
      var hd = copGoto(c, SPOT.koban.x, SPOT.koban.z, 2.4, dt); anim = 'walk'; s = c.ph; face = 'neutral';
      if (need) c.st = 'go';
      else if (hd < 1.2) { c.st = 'off'; R.root.visible = false; continue; }
    } else {
      var chase = stars >= 2, spd = chase ? (stars >= 3 ? 6.0 : 5.6) : 2.7;
      var tx = c.sees || chase && c.lostT < 3 ? PL.x : (GAME.lastSeenX == null ? PL.x : GAME.lastSeenX), tz = c.sees || chase && c.lostT < 3 ? PL.z : (GAME.lastSeenZ == null ? PL.z : GAME.lastSeenZ);
      var up = PL.y - c.y > 1.3 && d < 3.5;
      if (chase) {
        GAME.chased = true;
        if (up) { anim = 'scold'; c.yaw = dampAng(c.yaw, Math.atan2(PL.x - c.x, PL.z - c.z), 8, dt); if (c.sayT <= 0) say(c, pick(COP_LINES.roof)); }
        else { copGoto(c, tx, tz, spd, dt); anim = 'run'; s = c.ph; if (c.sayT <= 0 && c.sees && chance(dt * 0.5)) { say(c, pick(COP_LINES.chase), 1.5); SFX.whistle(volAt(c.x, c.z, 40) * 0.7); } }
        if (c.sees && d < 1.25 && Math.abs(PL.y - c.y) < 1.4 && !PL.script && GAME.mode === 'play') { startTalk(c); return; }
      } else { // ★1: come and watch
        if (d > 5 || !c.sees) { var gd = copGoto(c, tx, tz, spd, dt); anim = 'walk'; s = c.ph; if (gd < 1.5 && !c.sees) { anim = 'idle'; c.yaw += dt * 1.2; } }
        else { anim = 'stare'; c.yaw = dampAng(c.yaw, Math.atan2(PL.x - c.x, PL.z - c.z), 6, dt); }
        if (c.sees && d < 14 && PL.kik && PL.kik.kps) { addSus(dt * 9); if (c.sayT <= 0) { say(c, pick(COP_LINES.see)); SFX.whistle(volAt(c.x, c.z, 30) * 0.5); } }
      }
    }
    R.root.position.set(c.x, c.y, c.z); R.root.rotation.y = c.yaw;
    animPose(R, anim, c.at, s); rigFace(R, face); rigApply(R, dt, 14);
  }
  // suspicion over time
  if (GAME.mode !== 'play') return;
  var odd = PL.kik && PL.kik.kps && KIK.watch > 0;
  if (stars >= 2) { if (anySees) addSus(dt * 1.5); else addSus(-dt * (PL.hidden ? 9 : 5)); }
  else if (!odd && !anySees) addSus(-dt * (PL.hidden ? 5 : 1.6));
  else if (!odd && anySees && stars === 1) addSus(-dt * 0.8);
}
// walk toward a point: straight if nothing is in the way, otherwise along the waypoint graph
function copGoto(c, tx, tz, spd, dt) {
  var d = Math.sqrt(dist2(c.x, c.z, tx, tz));
  c.pathT -= dt;
  if (c.pathT <= 0) {
    c.pathT = 0.4;
    if (d < 30 && clearLine(c.x, c.z, tx, tz)) c.path = null;
    else { var a = nearestNode(c.x, c.z), b = nearestNode(tx, tz); c.path = bfsPath(a, b); if (c.path.length > 1 && dist2(c.x, c.z, c.path[1].x, c.path[1].z) < dist2(c.path[0].x, c.path[0].z, c.path[1].x, c.path[1].z)) c.path.shift(); }
  }
  if (c.path && c.path.length) { var nd = c.path[0]; if (dist2(c.x, c.z, nd.x, nd.z) < 1.2 && c.path.length > 1) { c.path.shift(); nd = c.path[0]; } if (c.path.length === 1 && dist2(c.x, c.z, nd.x, nd.z) < 1.2) npcMove(c, tx, tz, spd, dt, true); else npcMove(c, nd.x, nd.z, spd, dt, true); }
  else npcMove(c, tx, tz, spd, dt, true);
  return d;
}


// ===== 12_ui.js =====
// ---- UI: HUD, action bar, bubbles, popups, screens ----------------------------------------
// Layout rules: nothing in the top (safe-area + 110px) band, buttons >= 56px, 16px side margins.
var UI_CSS = [
  '.kk-f{font-family:"Dela Gothic One","Hiragino Sans","Yu Gothic",sans-serif;font-weight:400;}',
  '.kk-ol{text-shadow:-2px -2px 0 #1b1b1f,2px -2px 0 #1b1b1f,-2px 2px 0 #1b1b1f,2px 2px 0 #1b1b1f,0 3px 0 #1b1b1f;}',
  '.kk-stick{position:absolute;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.16);border:3px solid rgba(255,255,255,.55);pointer-events:none;}',
  '.kk-stick .knob{position:absolute;left:32px;top:32px;width:56px;height:56px;border-radius:50%;background:rgba(255,255,255,.75);border:3px solid #1b1b1f;}',
  '#kk-hud{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;transition:opacity .25s;}',
  '#kk-hud.off{opacity:0;visibility:hidden;}',
  '.kk-top{position:absolute;top:calc(var(--top-safe) + 4px);left:16px;right:16px;display:flex;align-items:flex-start;justify-content:space-between;gap:8px;}',
  '.kk-kp{background:#1b1b1f;border:3px solid #ffd23f;border-radius:14px;padding:4px 10px 6px;min-width:128px;box-shadow:0 4px 0 rgba(0,0,0,.35);}',
  '.kk-kp .rank{font-size:11px;color:#ffd23f;white-space:nowrap;line-height:1.3;}',
  '.kk-kp .num{font-size:24px;line-height:1.05;color:#fff;white-space:nowrap;}',
  '.kk-kp .num small{font-size:11px;color:#ffd23f;margin-left:3px;}',
  '.kk-kp .bar{height:5px;background:#3a3a44;border-radius:3px;margin-top:3px;overflow:hidden;}.kk-kp .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff7a3d,#ffd23f);}',
  '.kk-mid{display:flex;flex-direction:column;align-items:center;gap:3px;flex:1;min-width:0;}',
  '.kk-clock{background:rgba(255,255,255,.92);color:#1b1b1f;border:3px solid #1b1b1f;border-radius:12px;padding:2px 10px;font-size:17px;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.3);}',
  '.kk-clock.end{background:#ff5a4a;color:#fff;animation:kkblink .6s infinite;}',
  '.kk-stars{font-size:20px;letter-spacing:2px;color:#ff3b30;height:24px;white-space:nowrap;}',
  '.kk-stars.on{animation:kkblink .5s infinite;}',
  '@keyframes kkblink{50%{opacity:.45}}',
  '.kk-btn{display:flex;align-items:center;justify-content:center;border:3px solid #1b1b1f;background:#fff;color:#1b1b1f;border-radius:16px;box-shadow:0 4px 0 #1b1b1f;font-family:inherit;font-weight:800;cursor:pointer;padding:0;margin:0;-webkit-appearance:none;appearance:none;}',
  '.kk-btn:active,.kk-btn.on{transform:translateY(3px);box-shadow:0 1px 0 #1b1b1f;}',
  '.kk-pause{width:56px;height:56px;font-size:22px;flex:none;}',
  '.kk-sub{position:absolute;left:16px;top:calc(var(--top-safe) + 72px);display:flex;flex-direction:column;gap:6px;align-items:flex-start;}',
  '.kk-map{width:104px;height:104px;border-radius:50%;border:3px solid #1b1b1f;background:#cfd6c8;box-shadow:0 3px 0 rgba(0,0,0,.3);overflow:hidden;}',
  '.kk-map canvas{width:100%;height:100%;display:block;}',
  '.kk-combo{font-size:20px;color:#ffd23f;opacity:0;transition:opacity .2s;white-space:nowrap;transform-origin:left center;}',
  '.kk-combo.show{opacity:1;}.kk-combo.bump{animation:kkbump .25s;}',
  '.kk-combo .cb{display:block;width:92px;height:5px;background:rgba(0,0,0,.5);border-radius:3px;margin-top:2px;overflow:hidden;}.kk-combo .cb i{display:block;height:100%;background:#ffd23f;}',
  '@keyframes kkbump{0%{transform:scale(1.5)}100%{transform:scale(1)}}',
  '.kk-eye{font-size:14px;background:rgba(27,27,31,.78);border-radius:10px;padding:2px 9px;white-space:nowrap;opacity:0;transition:opacity .2s;}',
  '.kk-eye.show{opacity:1;}.kk-eye b{color:#ffd23f;}',
  '.kk-hint{position:absolute;right:16px;top:calc(var(--top-safe) + 72px);max-width:58%;background:rgba(27,27,31,.78);border-radius:10px;padding:5px 9px;font-size:12px;line-height:1.35;text-align:left;}',
  '.kk-hint b{color:#ffd23f;display:block;font-size:10px;}',
  '.kk-toasts{position:absolute;left:16px;right:16px;top:calc(var(--top-safe) + 126px);display:flex;flex-direction:column;align-items:flex-end;gap:5px;}',
  '.kk-toast{background:#fff;color:#1b1b1f;border:3px solid #1b1b1f;border-radius:12px;padding:6px 12px;font-size:13px;box-shadow:0 3px 0 rgba(0,0,0,.35);animation:kktin .25s;max-width:64%;text-align:left;}',
  '.kk-toast.zukan{background:#ffd23f;}.kk-toast.warn{background:#ff5a4a;color:#fff;}.kk-toast.gift{background:#8ef0b0;}.kk-toast.out{opacity:0;transform:translateX(30px);transition:all .3s;}',
  '@keyframes kktin{0%{opacity:0;transform:translateX(40px)}100%{opacity:1;transform:none}}',
  '.kk-pops{position:absolute;left:50%;top:40%;width:0;height:0;}',
  '.kk-pop{position:absolute;left:0;top:0;white-space:nowrap;font-size:22px;color:#fff;transform:translate(-50%,0);animation:kkpop 1s forwards;}',
  '.kk-pop.mid{color:#ffd23f;font-size:24px;}.kk-pop.big{color:#ff8a3d;font-size:28px;animation-duration:1.5s;}.kk-pop.dim{color:#cfd3da;font-size:17px;}',
  '@keyframes kkpop{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}15%{opacity:1;transform:translate(-50%,0) scale(1.15)}30%{transform:translate(-50%,-6px) scale(1)}100%{opacity:0;transform:translate(-50%,-70px) scale(1)}}',
  '.kk-tags{position:absolute;left:50%;top:calc(40% + 34px);transform:translateX(-50%);display:flex;gap:4px;white-space:nowrap;opacity:0;transition:opacity .2s;}',
  '.kk-tags.show{opacity:1;}.kk-tags span{background:#ff5a8a;border:2px solid #1b1b1f;border-radius:8px;padding:0 6px;font-size:11px;}',
  '.kk-bub{position:absolute;left:0;top:0;background:#fff;color:#1b1b1f;border:2.5px solid #1b1b1f;border-radius:12px;padding:3px 9px;font-size:13px;white-space:nowrap;transform:translate(-50%,-100%);display:none;will-change:transform;}',
  '.kk-bub:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#1b1b1f;border-bottom:0;}',
  '.kk-bub.cop{background:#dbe8ff;}',
  '.kk-banner{position:absolute;left:16px;right:16px;top:calc(var(--top-safe) + 214px);text-align:center;pointer-events:none;opacity:0;transform:scale(.6);transition:all .3s cubic-bezier(.2,1.6,.4,1);}',
  '.kk-banner.show{opacity:1;transform:scale(1);}',
  '.kk-banner .a{font-size:22px;color:#fff;}.kk-banner .b{font-size:38px;color:#ffd23f;line-height:1.2;}.kk-banner .c{display:inline-block;margin-top:6px;font-size:13px;background:#1b1b1f;border-radius:10px;padding:4px 10px;}',
  // bottom controls
  '.kk-bar{position:absolute;left:0;right:0;bottom:calc(var(--bot-safe) + 2px);height:74px;overflow-x:auto;overflow-y:hidden;white-space:nowrap;padding:4px 16px;scrollbar-width:none;text-align:center;touch-action:none;}',
  '.kk-bar::-webkit-scrollbar{display:none;}',
  '.kk-chip{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;vertical-align:top;width:62px;height:62px;margin-right:6px;border:3px solid #1b1b1f;border-radius:14px;background:#fff;color:#1b1b1f;box-shadow:0 4px 0 #1b1b1f;position:relative;}',
  '.kk-chip i{font-style:normal;font-size:24px;line-height:1.1;}.kk-chip span{font-size:9px;line-height:1.1;max-width:58px;overflow:hidden;white-space:nowrap;}',
  '.kk-chip.sel{background:#ffd23f;}.kk-chip.act{background:#ff5a4a;color:#fff;transform:translateY(3px);box-shadow:0 1px 0 #1b1b1f;}',
  '.kk-chip.lock{background:#8d9099;color:#4a4d55;box-shadow:0 4px 0 #4a4d55;border-color:#4a4d55;}',
  '.kk-chip .fr{position:absolute;left:5px;right:5px;bottom:3px;height:3px;background:#d8dbe0;border-radius:2px;overflow:hidden;}.kk-chip .fr b{display:block;height:100%;background:#2fbf6a;}',
  '.kk-chip .key{position:absolute;left:3px;top:1px;font-size:9px;color:#8d9099;}',
  '.kk-do{position:absolute;right:16px;bottom:calc(var(--bot-safe) + 88px);width:88px;height:88px;border-radius:50%;flex-direction:column;background:#ffd23f;font-size:11px;line-height:1.15;}',
  '.kk-do i{font-style:normal;font-size:30px;line-height:1;}.kk-do.act{background:#ff5a4a;color:#fff;}',
  '.kk-jump{position:absolute;right:114px;bottom:calc(var(--bot-safe) + 84px);width:66px;height:66px;border-radius:50%;font-size:12px;flex-direction:column;}',
  '.kk-jump i{font-style:normal;font-size:20px;line-height:1;}',
  '.kk-int{position:absolute;right:16px;bottom:calc(var(--bot-safe) + 188px);min-height:56px;padding:0 16px;border-radius:28px;background:#8ef0b0;font-size:14px;display:none;white-space:nowrap;}',
  '.kk-int.show{display:flex;}.kk-int kbd{font:inherit;background:#1b1b1f;color:#fff;border-radius:6px;padding:0 6px;margin-right:6px;font-size:12px;}',
  '.kk-keys{position:absolute;left:16px;bottom:calc(var(--bot-safe) + 84px);font-size:11px;line-height:1.5;background:rgba(27,27,31,.6);border-radius:10px;padding:6px 10px;text-align:left;}',
  // screens
  '.kk-scr{position:absolute;left:0;top:0;right:0;bottom:0;display:none;flex-direction:column;align-items:center;justify-content:center;padding:calc(var(--top-safe) + 8px) 16px calc(var(--bot-safe) + 8px);pointer-events:auto;text-align:center;}',
  '.kk-scr.show{display:flex;}.kk-scr.dim{background:rgba(20,22,30,.62);}',
  '.kk-card{background:#fffdf4;color:#1b1b1f;border:4px solid #1b1b1f;border-radius:20px;box-shadow:0 8px 0 rgba(0,0,0,.4);padding:16px;width:100%;max-width:430px;max-height:100%;display:flex;flex-direction:column;}',
  '.kk-card h2{margin:0 0 8px;font-size:22px;font-weight:400;}',
  '.kk-scroll{overflow-y:auto;touch-action:none;flex:1;min-height:0;}',
  '.kk-big{min-height:58px;padding:0 18px;font-size:18px;width:100%;margin-top:10px;}',
  '.kk-big.y{background:#ffd23f;}.kk-big.r{background:#ff5a4a;color:#fff;}.kk-big.g{background:#8ef0b0;}.kk-big small{font-size:11px;margin-left:8px;opacity:.75;}',
  '.kk-logo{font-size:44px;line-height:1.05;color:#ffd23f;transform:rotate(-4deg);margin-bottom:2px;}',
  '.kk-logo span{display:block;}.kk-logo .l2{color:#fff;font-size:34px;}.kk-logo .l3{display:inline-block;background:#ff5a4a;color:#fff;border:4px solid #1b1b1f;border-radius:14px;padding:0 12px;font-size:36px;transform:rotate(6deg);text-shadow:none;margin-top:2px;}',
  '.kk-tag{font-size:13px;margin:8px 0 6px;background:#1b1b1f;border-radius:10px;padding:3px 12px;}',
  '.kk-menu{width:100%;max-width:340px;display:flex;flex-direction:column;align-items:center;}',
  '.kk-title{justify-content:space-between;}.kk-ttop{display:flex;flex-direction:column;align-items:center;}.kk-title .kk-big{min-height:56px;margin-top:8px;}',
  '@media (orientation:landscape){.kk-title{flex-direction:row;justify-content:space-around;align-items:center;}.kk-title .kk-menu{max-width:300px;}}',
  '.kk-foot{font-size:11px;margin-top:10px;opacity:.9;background:rgba(27,27,31,.6);border-radius:10px;padding:3px 10px;}',
  '.kk-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:2px dashed #d9d3c2;font-size:14px;text-align:left;}',
  '.kk-row input[type=range]{width:55%;height:32px;accent-color:#ff5a4a;}',
  '.kk-seg{display:flex;gap:4px;}.kk-seg button{min-width:52px;min-height:44px;font-size:11px;border-radius:10px;box-shadow:0 3px 0 #1b1b1f;}.kk-seg button.sel{background:#ffd23f;}',
  '.kk-z{display:flex;gap:8px;align-items:center;padding:7px 2px;border-bottom:2px dashed #d9d3c2;text-align:left;}',
  '.kk-z .ic{width:34px;height:34px;border-radius:10px;border:3px solid #1b1b1f;display:flex;align-items:center;justify-content:center;font-size:17px;background:#e6e2d6;flex:none;}',
  '.kk-z.done .ic{background:#ffd23f;}.kk-z .nm{font-size:14px;}.kk-z .ht{font-size:11px;color:#6a6d75;font-weight:500;}.kk-z .pt{margin-left:auto;font-size:11px;color:#c0452c;white-space:nowrap;}',
  '.kk-z:not(.done) .nm{color:#8d9099;}',
  '.kk-news{background:#f4efe1;border:3px solid #1b1b1f;border-radius:6px;padding:8px 10px;text-align:left;margin-bottom:8px;}',
  '.kk-news .hd{display:flex;justify-content:space-between;border-bottom:3px double #1b1b1f;font-size:11px;padding-bottom:2px;margin-bottom:5px;}',
  '.kk-news .hl{font-size:21px;line-height:1.2;}.kk-news .sb{font-size:12px;margin-top:4px;font-weight:500;line-height:1.45;}',
  '.kk-st{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;font-size:13px;text-align:left;margin:4px 0;}',
  '.kk-st div{display:flex;justify-content:space-between;border-bottom:2px dashed #d9d3c2;padding:3px 0;}.kk-st b{color:#c0452c;}',
  '.kk-tot{font-size:30px;color:#c0452c;line-height:1.1;}.kk-tot small{font-size:13px;color:#1b1b1f;}',
  '.kk-rb{height:14px;background:#e0dbcc;border:3px solid #1b1b1f;border-radius:9px;overflow:hidden;margin:4px 0 2px;}.kk-rb i{display:block;height:100%;background:linear-gradient(90deg,#ff7a3d,#ffd23f);transition:width 1.2s;}',
  '.kk-talk{position:absolute;left:16px;right:16px;bottom:calc(var(--bot-safe) + 10px);max-width:460px;margin:0 auto;}',
  '.kk-cop{display:flex;gap:10px;align-items:center;text-align:left;font-size:15px;margin-bottom:4px;}.kk-cop i{font-style:normal;font-size:38px;}',
  '.kk-hats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px;}',
  '.kk-hats button{min-height:72px;flex-direction:column;font-size:12px;border-radius:14px;}.kk-hats button i{font-style:normal;font-size:24px;}.kk-hats button.sel{background:#ffd23f;}.kk-hats button.lock{background:#b9bcc4;color:#666;}',
  '.kk-how{text-align:left;font-size:14px;line-height:1.6;font-weight:500;}.kk-how b{color:#c0452c;font-weight:800;}',
  '.kk-fade{position:absolute;left:0;top:0;right:0;bottom:0;background:#000;opacity:0;pointer-events:none;transition:opacity .35s;}.kk-fade.on{opacity:1;}',
  '@media (orientation:landscape) and (max-height:520px){.kk-hint{display:none;}.kk-toasts{top:calc(var(--top-safe) + 4px);right:84px;left:40%;}.kk-toast{max-width:100%;font-size:12px;}.kk-banner{top:calc(var(--top-safe) + 64px);}.kk-banner .b{font-size:28px;}.kk-sub{flex-direction:row;align-items:center;}.kk-card{padding:10px;}.kk-keys{display:none !important;}.kk-hint{max-width:34%;}.kk-map{width:84px;height:84px;}.kk-logo{font-size:32px;}.kk-logo .l2{font-size:24px;}.kk-logo .l3{font-size:26px;}.kk-big{min-height:56px;margin-top:6px;}.kk-do{bottom:calc(var(--bot-safe) + 84px);}.kk-int{bottom:calc(var(--bot-safe) + 96px);right:200px;}}'
].join('\n');

var HUD = {}, SCR = {}, BUBS = [], TOUCH_UI = false;
function initUI() {
  var h = HUD.root = el('div', 'off', '', UI); h.id = 'kk-hud';
  var top = el('div', 'kk-top', '', h);
  HUD.kp = el('div', 'kk-kp', '<div class="rank"></div><div class="num kk-f">0<small>KP</small></div><div class="bar"><i></i></div>', top);
  var mid = el('div', 'kk-mid', '', top);
  HUD.clock = el('div', 'kk-clock kk-f', '9:00', mid); HUD.stars = el('div', 'kk-stars kk-ol', '', mid);
  HUD.pause = el('button', 'kk-btn kk-pause', '⏸', top); onTap(HUD.pause, function () { pauseGame(); });
  var sub = el('div', 'kk-sub', '', h);
  HUD.map = el('div', 'kk-map', '<canvas width="208" height="208"></canvas>', sub); HUD.mapC = HUD.map.firstChild.getContext('2d');
  HUD.combo = el('div', 'kk-combo kk-f kk-ol', '', sub); HUD.eye = el('div', 'kk-eye', '', sub);
  HUD.hint = el('div', 'kk-hint', '', h);
  HUD.toasts = el('div', 'kk-toasts', '', h);
  HUD.pops = el('div', 'kk-pops kk-f kk-ol', '', h); HUD.tags = el('div', 'kk-tags', '', h);
  HUD.bubs = el('div', '', '', h);
  for (var i = 0; i < 8; i++) BUBS.push({ el: el('div', 'kk-bub', '', HUD.bubs), t: 0, who: null });
  HUD.banner = el('div', 'kk-banner kk-f kk-ol', '<div class="a"></div><div class="b"></div><div class="c"></div>', UI);
  HUD.bar = el('div', 'kk-bar kk-scroll pe', '', h);
  HUD.bar.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  HUD.doBtn = el('button', 'kk-btn kk-do', '', h); onPress(HUD.doBtn, function () { audioInit(); press('act'); });
  HUD.jump = el('button', 'kk-btn kk-jump', '<i>⤴</i>ジャンプ', h); onPress(HUD.jump, function () { press('jump'); INPUT.jumpHeld = true; }, function () { INPUT.jumpHeld = false; });
  HUD.int = el('button', 'kk-btn kk-int', '', h); onPress(HUD.int, function () { press('interact'); });
  HUD.keys = el('div', 'kk-keys', 'WASD 移動 ／ マウスドラッグ 視点 ／ Space ジャンプ<br>1〜0・F 奇行 ／ Q,R 選択 ／ E 調べる ／ Esc ポーズ', h);
  HUD.fade = el('div', 'kk-fade', '', UI);
  buildScreens();
  dragScroll(HUD.bar, true);
  var sl = UI.querySelectorAll('.kk-scr .kk-scroll'); for (var q = 0; q < sl.length; q++) dragScroll(sl[q], false);
}
function showScreen(name) { for (var k in SCR) SCR[k].classList.toggle('show', k === name); HUD.fadeTimer = 0; }
function fadeTo(on) { HUD.fade.classList.toggle('on', !!on); }

// ---- action bar ---------------------------------------------------------------------------------
function buildActBar() {
  var b = HUD.bar; b.innerHTML = ''; HUD.chips = [];
  var r = curRank(), n = 0;
  for (var i = 0; i < ACTS.length; i++) (function (a) {
    var un = r >= a.rank;
    var c = el('div', 'kk-chip pe' + (un ? '' : ' lock'), '<i>' + (un ? a.icon : '🔒') + '</i><span>' + (un ? a.name : RANKS[a.rank].name) + '</span>' + (un ? '<div class="fr"><b></b></div>' : ''), b);
    if (un) { n++; if (n <= 10) el('span', 'key', String(n % 10), c); }
    var sx = 0, moved = false;
    c.addEventListener('pointerdown', function (e) { sx = e.clientX; moved = false; });
    c.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - sx) > 10) moved = true; });
    c.addEventListener('click', function (e) { e.stopPropagation(); audioInit(); if (moved) return; if (!un) { toast('🔒 ランク「' + RANKS[a.rank].name + '」で解放（' + fmt(RANKS[a.rank].kp) + 'KP）'); SFX.back(); return; } selectAct(a); doAct(a); });
    HUD.chips.push({ el: c, a: a, fr: un ? c.querySelector('.fr b') : null });
  })(ACTS[i]);
  if (!actUnlocked(ACT_SEL)) ACT_SEL = ACTS[0];
  hudActState();
}
function scrollActBar() { for (var i = 0; i < HUD.chips.length; i++) if (HUD.chips[i].a === ACT_SEL) { var e = HUD.chips[i].el; HUD.bar.scrollLeft = e.offsetLeft - HUD.bar.clientWidth / 2 + 31; } }
function hudActState() {
  if (!HUD.chips) return;
  for (var i = 0; i < HUD.chips.length; i++) { var c = HUD.chips[i]; c.el.classList.toggle('sel', c.a === ACT_SEL); c.el.classList.toggle('act', !!PL && PL.act === c.a); }
  var active = PL && PL.act && PL.act.kind === 'hold' && PL.act === ACT_SEL;
  HUD.doBtn.innerHTML = '<i>' + ACT_SEL.icon + '</i>' + (active ? 'やめる' : ACT_SEL.name.length > 6 ? ACT_SEL.name.slice(0, 6) + '…' : ACT_SEL.name);
  HUD.doBtn.classList.toggle('act', !!active);
}
function hudComboBump() { var c = HUD.combo; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
function hudStars() { var s = GAME.stars; HUD.stars.textContent = s ? '★★★'.slice(0, s) + '☆☆☆'.slice(0, 3 - s) : ''; HUD.stars.classList.toggle('on', s >= 2); }

// ---- toasts / popups / banner / bubbles -------------------------------------------------------------
function toast(text, cls) {
  if (!HUD.toasts) return;
  while (HUD.toasts.children.length >= 2) HUD.toasts.removeChild(HUD.toasts.firstChild);
  var t = el('div', 'kk-toast ' + (cls || ''), text, HUD.toasts);
  setTimeout(function () { t.classList.add('out'); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 320); }, cls === 'zukan' || cls === 'gift' ? 3600 : 2600);
}
var POP_N = 0;
function popup(text, cls) {
  if (!HUD.pops || HUD.pops.children.length > 7) return;
  var p = el('div', 'kk-pop ' + (cls || ''), text, HUD.pops); POP_N++;
  p.style.left = ((POP_N % 3) - 1) * 34 + 'px'; p.style.top = (cls === 'big' ? -46 : (POP_N % 2) * 12) + 'px';
  setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, cls === 'big' ? 1500 : 1000);
}
var BANNER_T = null;
function showBanner(a, b, c) {
  var e = HUD.banner; e.children[0].textContent = a; e.children[1].textContent = b; e.children[2].textContent = c || ''; e.children[2].style.display = c ? 'inline-block' : 'none';
  e.classList.add('show'); clearTimeout(BANNER_T); BANNER_T = setTimeout(function () { e.classList.remove('show'); }, 3200);
}
function bubble(who, text, dur) {
  var b = null, i;
  for (i = 0; i < BUBS.length; i++) if (BUBS[i].who === who) { b = BUBS[i]; break; }
  if (!b) for (i = 0; i < BUBS.length; i++) if (BUBS[i].t <= 0) { b = BUBS[i]; break; }
  if (!b) { b = BUBS[0]; for (i = 1; i < BUBS.length; i++) if (BUBS[i].t < b.t) b = BUBS[i]; }
  b.who = who; b.t = dur || 2.2; b.el.textContent = text; b.el.classList.toggle('cop', who.type === 'police');
}
function sayAt(x, y, z, text, dur) { bubble({ x: x, y: 0, z: z, h: y, fixed: true }, text, dur); }
var _bv = null;
function updateBubbles(dt) {
  _bv = _bv || new THREE.Vector3(); var cam = RENDER.camera, w = RENDER.w, h = RENDER.h;
  for (var i = 0; i < BUBS.length; i++) {
    var b = BUBS[i]; if (b.t <= 0) { if (b.who) { b.who = null; b.el.style.display = 'none'; } continue; }
    b.t -= dt; var o = b.who;
    _bv.set(o.x, (o.y || 0) + o.h + 0.12, o.z); var dist = _bv.distanceTo(cam.position); _bv.project(cam);
    if (_bv.z > 1 || dist > 34 || Math.abs(_bv.x) > 1.1 || Math.abs(_bv.y) > 1.1) { b.el.style.display = 'none'; continue; }
    var sx = (_bv.x * 0.5 + 0.5) * w, sy = (-_bv.y * 0.5 + 0.5) * h, sc = clamp(1.25 - dist / 30, 0.6, 1.1);
    b.el.style.display = 'block'; b.el.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) translate(-50%,-100%) scale(' + sc.toFixed(2) + ')';
    b.el.style.opacity = b.t < 0.3 ? b.t / 0.3 : 1;
  }
}

// ---- minimap ---------------------------------------------------------------------------------------------
var MAPBASE = null, MAP_S = 2.2; // px per metre
function buildMapBase() {
  var c = document.createElement('canvas'); c.width = Math.ceil(164 * MAP_S); c.height = Math.ceil(146 * MAP_S); var g = c.getContext('2d');
  function R(col, x0, z0, x1, z1) { g.fillStyle = col; g.fillRect((x0 + 82) * MAP_S, (z0 + 84) * MAP_S, (x1 - x0) * MAP_S, (z1 - z0) * MAP_S); }
  R('#cfcabd', -82, -84, 82, 62); R('#70747c', -82, -4, 82, 4); R('#70747c', 44, -52, 50, -4); R('#70747c', -46, -40, -40, -4); R('#70747c', -74, -44, -46, -24); R('#70747c', 28, 9, 60, 27);
  R('#dba17c', -4, -58, 4, -7); R('#ecdcb8', -24, 7, 24, 42); R('#86c267', -74, 9, -28, 54); R('#c9b083', -16, -80, 16, -58); R('#78b060', -78, -80, -16, -60); R('#78b060', 16, -80, 78, -60);
  g.fillStyle = '#5fc0ee'; g.beginPath(); g.arc((0 + 82) * MAP_S, (24 + 84) * MAP_S, 4.6 * MAP_S, 0, TAU); g.fill(); g.beginPath(); g.arc((SPOT.pond.x + 82) * MAP_S, (SPOT.pond.z + 84) * MAP_S, 4.8 * MAP_S, 0, TAU); g.fill();
  for (var i = 0; i < COLS.length; i++) { var k = COLS[i]; if (k.tag === 'bld' || k.tag === 'koban' || k.tag === 'wc') R(k.tag === 'koban' ? '#5a7fd0' : '#8a8478', k.minx, k.minz, k.maxx, k.maxz); else if (k.tag === 'tree') { g.fillStyle = '#3f8f3a'; g.beginPath(); g.arc((k.minx + k.maxx) / 2 * MAP_S + 82 * MAP_S, (k.minz + k.maxz) / 2 * MAP_S + 84 * MAP_S, 1.6 * MAP_S, 0, TAU); g.fill(); } }
  g.fillStyle = '#d8382c'; g.fillRect((-4 + 82) * MAP_S, (-61 + 84) * MAP_S, 8 * MAP_S, 1.5 * MAP_S);
  MAPBASE = c;
}
function drawMap() {
  var g = HUD.mapC, S = 208, c = S / 2, sc = 1.5;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#b9b4a8'; g.fillRect(0, 0, S, S);
  g.translate(c, c); g.rotate(PL.camYaw - PI); g.scale(sc, sc); g.translate(-(PL.x + 82) * MAP_S, -(PL.z + 84) * MAP_S);
  g.drawImage(MAPBASE, 0, 0);
  function dot(x, z, r, col) { g.fillStyle = col; g.beginPath(); g.arc((x + 82) * MAP_S, (z + 84) * MAP_S, r, 0, TAU); g.fill(); }
  for (var i = 0; i < NPCS.length; i++) { var n = NPCS[i]; dot(n.x, n.z, 2.6, WATCHING[n.st] ? '#ffd23f' : n.st === 'flee' ? '#ff5a4a' : '#ffffff'); }
  for (i = 0; i < CARS.length; i++) dot(CARS[i].x, CARS[i].z, 3, '#33363c');
  for (i = 0; i < POLICE.length; i++) if (POLICE[i].st !== 'off') dot(POLICE[i].x, POLICE[i].z, 4.2, (Math.floor(now() * 4) % 2) ? '#2a5fff' : '#ff3b30');
  g.setTransform(1, 0, 0, 1, c, c); g.rotate(PL.camYaw - PL.yaw);
  g.fillStyle = '#ff3b30'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.stroke(); g.fill();
}

// ---- per-frame HUD -------------------------------------------------------------------------------------------
var HUD_T = 0, HINT_I = 0, HINT_T = 0, KP_SHOWN = -1;
function updateHUD(dt) {
  HUD_T += dt; updateBubbles(dt);
  var kp = Math.floor(GAME.kp);
  if (kp !== KP_SHOWN) { KP_SHOWN = kp; HUD.kp.children[1].firstChild.nodeValue = fmt(kp); }
  var c = GAME.combo, ce = HUD.combo;
  if (c >= 2) { ce.classList.add('show'); ce.innerHTML = c + ' COMBO <small>×' + comboMult().toFixed(2) + '</small><span class="cb"><i style="width:' + clamp(GAME.comboT / 7 * 100, 0, 100).toFixed(0) + '%"></i></span>'; } else ce.classList.remove('show');
  if (PL.kik && PL.kik.kps) { HUD.eye.classList.add('show'); HUD.eye.innerHTML = KIK.watch > 0 ? '👁 <b>' + KIK.watch + '</b>人が見ている' : '👁 だれも見ていない…'; } else HUD.eye.classList.remove('show');
  var tg = KIK.tagT > 0 && KIK.tags && KIK.tags.length;
  HUD.tags.classList.toggle('show', !!tg); if (tg) { var s = KIK.tags.join('|'); if (s !== HUD.tagStr) { HUD.tagStr = s; HUD.tags.innerHTML = '<span>' + KIK.tags.join('</span><span>') + '</span>'; } }
  var it = NEAR_IT; if (it !== HUD.lastIt) { HUD.lastIt = it; HUD.int.classList.toggle('show', !!it); if (it) HUD.int.innerHTML = (TOUCH_UI ? '' : '<kbd>E</kbd>') + it.label; }
  if (Math.floor(HUD_T * 12) !== Math.floor((HUD_T - dt) * 12)) drawMap();
  if (Math.floor(HUD_T * 2) !== Math.floor((HUD_T - dt) * 2)) { // twice a second
    var tot = totalKP(), r = rankOf(tot), nx = RANKS[r + 1];
    HUD.kp.children[0].textContent = RANKS[r].name; HUD.kp.children[2].firstChild.style.width = (nx ? clamp((tot - RANKS[r].kp) / (nx.kp - RANKS[r].kp) * 100, 0, 100) : 100) + '%';
    if (GAME.free) { HUD.clock.textContent = 'フリー'; HUD.clock.classList.remove('end'); }
    else { var m = 9 * 60 + GAME.time / GAME.dayLen * 9 * 60, hh = Math.floor(m / 60), mm = Math.floor(m % 60 / 10) * 10; HUD.clock.textContent = GAME.day + '日目 ' + hh + ':' + (mm < 10 ? '0' : '') + mm; HUD.clock.classList.toggle('end', GAME.dayLen - GAME.time < 30); }
    for (var i = 0; i < HUD.chips.length; i++) if (HUD.chips[i].fr) HUD.chips[i].fr.style.width = (freshOf(HUD.chips[i].a.id) * 100).toFixed(0) + '%';
    var touch = isTouchDevice(); if (touch !== TOUCH_UI || HUD.keysInit == null) { TOUCH_UI = touch; HUD.keysInit = 1; HUD.keys.style.display = touch ? 'none' : 'block'; HUD.lastIt = undefined; }
    HINT_T -= 0.5; if (HINT_T <= 0) nextHint();
  }
}
function nextHint() {
  HINT_T = 9; var todo = [], r = curRank();
  for (var i = 0; i < ZUKAN.length; i++) if (!SAVE.zukan[ZUKAN[i].id]) todo.push(ZUKAN[i]);
  if (!todo.length) { HUD.hint.innerHTML = '<b>📖 奇行図鑑</b>コンプリート！'; return; }
  var z = todo[Math.min(todo.length - 1, (HINT_I++) % Math.min(todo.length, 6))];
  HUD.hint.innerHTML = '<b>📖 つぎの奇行（' + zukanCount() + '/' + ZUKAN.length + '）</b>' + z.hint;
}

// ---- screens ---------------------------------------------------------------------------------------------------
function bigBtn(parent, html, cls, fn) { var b = el('button', 'kk-btn kk-big ' + (cls || ''), html, parent); onTap(b, function () { audioInit(); SFX.ui(); fn(); }); return b; }
function buildScreens() {
  var s;
  // title
  s = SCR.title = el('div', 'kk-scr kk-title', '', UI);
  var tt = el('div', 'kk-ttop', '', s);
  el('div', 'kk-logo kk-f kk-ol', '<span>奇行</span><span class="l2">シミュレーター</span><span class="l3">3D</span>', tt);
  el('div', 'kk-tag', '〜 人前でやるほど、えらい 〜', tt);
  var m = el('div', 'kk-menu', '', s);
  HUD.tStart = bigBtn(m, '▶ はじめる', 'y', function () { startGame(false); });
  HUD.tFree = bigBtn(m, '🕊 フリーモード<small>時間無制限</small>', '', function () { startGame(true); });
  HUD.tZukan = bigBtn(m, '📖 奇行図鑑', '', function () { openZukan('title'); });
  bigBtn(m, '⚙ せってい', '', function () { openSettings('title'); });
  HUD.tFoot = el('div', 'kk-foot', '', m);
  // how to play
  s = SCR.how = el('div', 'kk-scr dim', '', UI); var c = el('div', 'kk-card', '<h2 class="kk-f">あそびかた</h2>', s);
  HUD.howBody = el('div', 'kk-how kk-scroll', '', c);
  bigBtn(c, 'わかった（わかってない）', 'y', function () { SAVE.tutDone = 1; writeSave(); showScreen(null); beginDay(); });
  // pause
  s = SCR.pause = el('div', 'kk-scr dim', '', UI); c = el('div', 'kk-card', '<h2 class="kk-f">ひとやすみ</h2>', s);
  bigBtn(c, '▶ つづける', 'y', function () { resumeGame(); });
  bigBtn(c, '📖 奇行図鑑', '', function () { openZukan('pause'); });
  bigBtn(c, '⚙ せってい', '', function () { openSettings('pause'); });
  HUD.pEnd = bigBtn(c, '🌇 今日はもう帰る', '', function () { showScreen(null); endDay(); });
  bigBtn(c, '🏠 タイトルへ', 'r', function () { toTitle(true); });
  // settings
  s = SCR.settings = el('div', 'kk-scr dim', '', UI); c = el('div', 'kk-card', '<h2 class="kk-f">せってい</h2>', s);
  var body = el('div', 'kk-scroll', '', c);
  function slider(label, key, min, max, cb) { var r = el('div', 'kk-row', '<span>' + label + '</span>', body), i = el('input', 'pe', '', r); i.type = 'range'; i.min = min; i.max = max; i.step = 0.05; i.value = SAVE.settings[key]; i.addEventListener('input', function () { SAVE.settings[key] = +i.value; if (cb) cb(); }); i.addEventListener('change', function () { writeSave(); SFX.pop(); }); i.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); }
  slider('🎵 音楽', 'bgm', 0, 1, applyVolumes); slider('🔊 効果音', 'sfx', 0, 1, applyVolumes); slider('👆 視点の速さ', 'sens', 0.4, 2.2);
  var qr = el('div', 'kk-row', '<span>🖥 画質</span>', body), seg = el('div', 'kk-seg', '', qr); HUD.qBtns = [];
  ['AUTO', 'LOW', 'MEDIUM', 'HIGH'].forEach(function (q) { var b = el('button', 'kk-btn', q === 'AUTO' ? '自動' : q === 'LOW' ? '低' : q === 'MEDIUM' ? '中' : '高', seg); onTap(b, function () { SAVE.settings.quality = q; RENDER.autoDropped = false; applyQuality(); resizeRender(); writeSave(); SFX.ui(); refreshSettings(); }); HUD.qBtns.push([b, q]); });
  var ir = el('div', 'kk-row', '<span>↕ 上下の視点を反転</span>', body), ib = el('button', 'kk-btn', '', ir); ib.style.cssText = 'min-width:72px;min-height:44px;font-size:13px;'; HUD.invBtn = ib;
  onTap(ib, function () { SAVE.settings.invertY = !SAVE.settings.invertY; writeSave(); SFX.ui(); refreshSettings(); });
  var dr = el('div', 'kk-row', '<span>🗑 セーブデータ</span>', body), db = el('button', 'kk-btn', '消す', dr); db.style.cssText = 'min-width:72px;min-height:44px;font-size:13px;background:#ff5a4a;color:#fff;';
  var armed = 0; onTap(db, function () { if (!armed) { armed = 1; db.textContent = '本当に？'; setTimeout(function () { armed = 0; db.textContent = '消す'; }, 2500); return; } resetSave(); SFX.fail(); toTitle(false); });
  bigBtn(c, 'もどる', 'y', function () { showScreen(HUD.setBack); });
  // zukan
  s = SCR.zukan = el('div', 'kk-scr dim', '', UI); c = el('div', 'kk-card', '', s);
  HUD.zHead = el('h2', 'kk-f', '', c); HUD.zBody = el('div', 'kk-scroll', '', c);
  bigBtn(c, 'もどる', 'y', function () { showScreen(HUD.zBack); });
  // hats
  s = SCR.hats = el('div', 'kk-scr dim', '', UI); c = el('div', 'kk-card', '<h2 class="kk-f">電話ボックスで変身</h2><div style="font-size:12px;font-weight:500">かぶりものをすると、奇行ポイントにボーナス。</div>', s);
  HUD.hatBody = el('div', 'kk-hats', '', c);
  bigBtn(c, 'これで行く', 'y', function () { showScreen(null); resumeGame(true); });
  // police talk
  s = SCR.talk = el('div', 'kk-scr', '', UI); c = el('div', 'kk-card kk-talk', '', s);
  HUD.talkTop = el('div', 'kk-cop', '', c); HUD.talkBody = el('div', '', '', c);
  // result
  s = SCR.result = el('div', 'kk-scr dim', '', UI); c = el('div', 'kk-card', '', s);
  HUD.resBody = el('div', 'kk-scroll', '', c); HUD.resBtns = el('div', '', '', c);
}
function refreshSettings() { for (var i = 0; i < HUD.qBtns.length; i++) HUD.qBtns[i][0].classList.toggle('sel', HUD.qBtns[i][1] === SAVE.settings.quality); HUD.invBtn.textContent = SAVE.settings.invertY ? 'ON' : 'OFF'; HUD.invBtn.classList.toggle('sel', !!SAVE.settings.invertY); if (SAVE.settings.invertY) HUD.invBtn.style.background = '#ffd23f'; else HUD.invBtn.style.background = '#fff'; }
function openSettings(back) { HUD.setBack = back; refreshSettings(); showScreen('settings'); }
function openZukan(back) {
  HUD.zBack = back; HUD.zHead.textContent = '奇行図鑑 ' + zukanCount() + '/' + ZUKAN.length;
  var h = '';
  for (var i = 0; i < ZUKAN.length; i++) { var z = ZUKAN[i], d = !!SAVE.zukan[z.id]; h += '<div class="kk-z' + (d ? ' done' : '') + '"><div class="ic">' + (d ? '✔' : '？') + '</div><div><div class="nm">' + (d ? z.name : '？？？') + '</div><div class="ht">' + z.hint + '</div></div><div class="pt">+' + fmt(z.kp) + '</div></div>'; }
  HUD.zBody.innerHTML = h; HUD.zBody.scrollTop = 0; showScreen('zukan');
}
var HAT_ICON = { none: '🙂', cone: '🔶', bag: '🛍', afro: '🎤', tono: '🏯', hato: '🐦' };
var HAT_HOW = { cone: '町のカラーコーンをかぶる', bag: 'ランク「ちょっと変な人」', afro: 'ランク「町の変人」', tono: 'ランク「奇行師範」', hato: '図鑑「ハトの王」' };
function openHatMenu() {
  zukan('change'); pauseGame(true);
  var draw = function () {
    HUD.hatBody.innerHTML = '';
    for (var id in HATS) (function (id) {
      var has = !!SAVE.hats[id] || (HAT_UNLOCK[id] != null && rankOf(SAVE.totalKP + GAME.kp) >= HAT_UNLOCK[id]);
      var b = el('button', 'kk-btn' + (PL.hat === id ? ' sel' : '') + (has ? '' : ' lock'), '<i>' + (has ? HAT_ICON[id] : '🔒') + '</i>' + HATS[id].name + '<span style="font-size:10px;font-weight:500">' + (has ? (HATS[id].mult > 1 ? '×' + HATS[id].mult : '') : HAT_HOW[id]) + '</span>', HUD.hatBody);
      onTap(b, function () { if (!has) { SFX.back(); return; } setPlayerHat(id); SAVE.hat = id; writeSave(); SFX.wear(); draw(); });
    })(id);
  };
  draw(); showScreen('hats');
}
function refreshTitle() {
  var tot = SAVE.totalKP, r = rankOf(tot);
  HUD.tStart.innerHTML = SAVE.days > 0 ? '▶ つづきから<small>' + (SAVE.days + 1) + '日目</small>' : '▶ はじめる';
  HUD.tFree.style.display = SAVE.days > 0 ? 'flex' : 'none';
  HUD.tZukan.innerHTML = '📖 奇行図鑑<small>' + zukanCount() + '/' + ZUKAN.length + '</small>';
  HUD.tFoot.innerHTML = 'ランク：' + RANKS[r].name + '　通算 ' + fmt(tot) + ' KP　v' + GAME_VERSION;
}
function showHow() {
  var touch = isTouchDevice();
  HUD.howBody.innerHTML = [
    'あなたは <b>奇行町</b> に引っ越してきた、ごく普通の会社員。',
    '今日からここで <b>奇行</b> にはげみます。',
    '',
    touch ? '🕹 <b>画面の左側をドラッグ</b>で移動、<b>右側をドラッグ</b>で見回す。' : '🕹 <b>WASD</b>で移動、<b>マウスドラッグ</b>で見回す、<b>Space</b>でジャンプ。',
    touch ? '🤪 下に並んだ<b>奇行ボタン</b>をタップ！ もう一度タップでやめる。' : '🤪 下の<b>奇行ボタン</b>をクリック、または<b>数字キー</b>・<b>F</b>。',
    '👁 <b>見ている人が多いほど</b>奇行ポイント(KP)がたまる。',
    '🔁 同じ奇行は飽きられる。<b>ちがう奇行をつなげてコンボ</b>！',
    '🚨 やりすぎると通報されて <b>警官</b> が来る。逃げるか、言い訳するか。',
    '📖 町のあちこちに <b>図鑑</b> のネタがある。いろいろ試そう。',
    GAME.free ? '' : '🌇 1日は約5分。夕方のチャイムで今日の成績発表。'
  ].join('<br>');
  showScreen('how');
}


// ===== 13_game.js =====
// ---- game flow: title → day → (police talk) → evening result ------------------------------
var GAME = {
  mode: 'boot', free: false, day: 1, time: 0, dayLen: 300, kp: 0, combo: 0, comboT: 0, maxCombo: 0, sus: 0, stars: 0, peakStars: 0, chased: false,
  stats: null, newZukan: [], rankUps: [], seenActs: {}, bells: 0, arrests: 0, excuses: 0, lastSeenX: null, lastSeenZ: null, tips: {}, chimed: false, prevMode: null, titleT: 0
};
function newStats() { return { byAct: {}, byZone: {}, maxWatch: 0, filmed: 0, fled: 0, joined: 0, reacted: 0, maxFilm: 0, maxJoin: 0 }; }

function toTitle(bank) {
  if (bank && (GAME.mode === 'pause' || GAME.mode === 'play') && GAME.kp > 0) { SAVE.totalKP += Math.floor(GAME.kp); if (GAME.maxCombo > SAVE.bestCombo) SAVE.bestCombo = GAME.maxCombo; writeSave(); }
  GAME.mode = 'title'; GAME.kp = 0; GAME.sus = 0; GAME.stars = 0; GAME.combo = 0; GAME.titleT = 0; GAME.stats = newStats();
  INPUT.enabled = false; releaseStick(); try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
  HUD.root.classList.add('off'); fadeTo(false);
  resetNPCs(); resetProps(); resetCars(); resetPigeons(); resetPlayer(0, 15, 0); PL.item = null; PL.leekMesh.visible = false;
  for (var i = 0; i < BUBS.length; i++) BUBS[i].t = 0;
  TIMERS.length = 0; setSong('title'); refreshTitle(); showScreen('title');
}
function startGame(free) { GAME.free = !!free; if (!SAVE.tutDone) showHow(); else { showScreen(null); beginDay(); } }
function beginDay() {
  var G = GAME; G.day = SAVE.days + 1; G.time = 0; G.kp = 0; G.combo = 0; G.comboT = 0; G.maxCombo = 0; G.sus = 0; G.stars = 0; G.peakStars = 0; G.chased = false;
  G.stats = newStats(); G.newZukan = []; G.rankUps = []; G.seenActs = {}; G.bells = 0; G.arrests = 0; G.excuses = 0; G.lastSeenX = G.lastSeenZ = null; G.chimed = false; G.tipT = 0;
  FRESH = {}; KIK.cur = null; KIK.lastId = null; KIK.popAcc = 0; TIMERS.length = 0;
  resetNPCs(); resetProps(); resetCars(); resetPigeons();
  resetPlayer(0, 39.5, PI); PL.item = null; PL.leekMesh.visible = false; PL.bridgeDist = 0; PL.cartDist = 0; PL.surfT = 0;
  G.mode = 'play'; INPUT.enabled = true; clearPressed();
  HUD.root.classList.remove('off'); buildActBar(); hudStars(); KP_SHOWN = -1; HINT_T = 0; fadeTo(false);
  setSong('town'); showScreen(null);
  showBanner(G.free ? 'フリーモード' : G.day + '日目', '奇行開始！', G.free ? '時間無制限。好きなだけどうぞ。' : '夕方のチャイムまでに、できるだけ目立とう');
  SFX.success();
}
function pauseGame(silent) {
  if (GAME.mode !== 'play') return;
  GAME.mode = 'pause'; INPUT.enabled = false; releaseStick(); try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
  if (!silent) { SFX.back(); HUD.pEnd.style.display = GAME.free ? 'none' : 'flex'; showScreen('pause'); }
}
function resumeGame(silent) { if (GAME.mode !== 'pause') return; GAME.mode = 'play'; INPUT.enabled = true; clearPressed(); showScreen(null); }

// ---- police questioning -------------------------------------------------------------------------
var EXCUSES = [
  ['「体操です」', 0.45, '「……体操か。ならばよし」', '「あんな体操があるか！」'],
  ['「映画の撮影です」', 0.4, '「カメラは…まあいい、がんばりたまえ」', '「カメラがどこにもないじゃないか」'],
  ['「前衛芸術です」', 0.55, '「芸術…本官にはわからんが、深いな」', '「芸術なら何をしてもいいわけではない！」'],
  ['「罰ゲームです」', 0.6, '「友人は選びなさい。行ってよし」', '「では友人も呼びなさい。署で」'],
  ['「町おこしです」', 0.5, '「なるほど、ご苦労さまです」', '「町が沈むわ！」'],
  ['「健康法です」', 0.5, '「本官も腰が悪くてな…効くのかね？」', '「見ている側の健康に悪い！」'],
  ['「これが普通ですが？」', 0.25, '「……そうか、本官が古いのか…」', '「普通ではない。断じて」'],
  ['「妖精が見えるんです」', 0.12, '「……実は本官にも見える」', '「署でゆっくり聞こう」'],
  ['「（無言で踊る）」', 0.2, '「……（つられて踊る）……はっ、行ってよし！」', '「公務執行妨害ダンスだな」'],
  ['「本官のモノマネです」', 0.15, '「似ている…！ 本官はそんな動きを…？」', '「侮辱罪を知っているかね」'],
  ['「道に迷いました」', 0.35, '「匍匐で迷う者があるか…まあ、気をつけて」', '「人生に迷っているようだな」'],
  ['「研究です」', 0.4, '「学問の自由は尊重しよう」', '「何のだね。何の」']
];
function startTalk(cop) {
  if (GAME.mode !== 'play') return;
  if (PL.act) stopAct(); if (PL.ctx) endCtx(true); if (PL.cart) leaveCart(false);
  GAME.mode = 'talk'; INPUT.enabled = false; releaseStick(); try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
  PL.yaw = Math.atan2(cop.x - PL.x, cop.z - PL.z); cop.yaw = PL.yaw + PI;
  animPose(cop.rig, 'grab', 0, 0); rigApply(cop.rig, 1); cop.rig.root.rotation.y = cop.yaw; animPose(PL.rig, 'cower', 0, 0); rigFace(PL.rig, 'worry'); rigApply(PL.rig, 1); PL.rig.root.rotation.set(0, PL.yaw, 0);
  SFX.whistle(1); SAVE.talks++;
  HUD.talkTop.innerHTML = '<i>👮</i><div><b>職務質問</b><br>「ちょっと君。今のは一体、何をしていたのかね？」</div>';
  HUD.talkBody.innerHTML = '';
  var pool = EXCUSES.slice(), opts = []; while (opts.length < 3) opts.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  opts.forEach(function (o) { bigBtn(HUD.talkBody, o[0], '', function () { resolveTalk(o, cop); }); });
  showScreen('talk');
}
function resolveTalk(o, cop) {
  var bonus = PL.hat === 'none' ? 0 : -0.05, ok = Math.random() < o[1] + bonus + Math.min(0.15, curRank() * 0.02), stars = Math.max(GAME.stars, 2);
  HUD.talkBody.innerHTML = '';
  if (ok) {
    SFX.success(); HUD.talkTop.innerHTML = '<i>👮</i><div><b>言い訳成功！</b><br>' + o[2] + '</div>';
    bigBtn(HUD.talkBody, '失礼します（ダッシュ）', 'g', function () {
      GAME.mode = 'play'; GAME.chased = false; GAME.excuses++; addSus(-200); addKP(200 * stars, '言い訳成功！'); zukan('excuse'); INPUT.enabled = true; clearPressed(); showScreen(null);
      for (var i = 0; i < POLICE.length; i++) if (POLICE[i].st !== 'off') { POLICE[i].st = 'return'; POLICE[i].sayT = 0; }
      say(cop, '気をつけて帰りなさい');
    });
  } else {
    SFX.fail(); HUD.talkTop.innerHTML = '<i>👮</i><div><b>言い訳失敗…</b><br>' + o[3] + '</div>';
    bigBtn(HUD.talkBody, '連行される', 'r', function () {
      showScreen(null); fadeTo(true); SAVE.arrests++; GAME.arrests++; writeSave();
      setTimeout(function () {
        var lost = Math.floor(GAME.kp * 0.15); GAME.kp -= lost; GAME.chased = false; GAME.mode = 'play'; addSus(-200);
        if (!GAME.free) GAME.time = Math.min(GAME.dayLen - 25, GAME.time + 20);
        for (var i = 0; i < POLICE.length; i++) { POLICE[i].st = 'off'; POLICE[i].rig.root.visible = false; }
        resetPlayer(SPOT.koban.x, SPOT.koban.z + 1.4, PI); stunPlayer(0.8, 'bow');
        INPUT.enabled = true; clearPressed(); fadeTo(false);
        toast('👮 交番でみっちり説教された（−' + fmt(lost) + 'KP）', 'warn');
        if (SAVE.arrests >= 3) zukan('regular');
      }, 700);
    });
  }
}

// ---- end of the day ------------------------------------------------------------------------------------
function topKey(o) { var b = null, v = 0; for (var k in o) if (o[k] > v) { v = o[k]; b = k; } return b; }
function makeHeadline() {
  var s = GAME.stats, a = topKey(s.byAct), z = topKey(s.byZone), kp = GAME.kp;
  if (kp < 150 || !a) return { hl: '本日の奇行町、異常なし', sb: '町は平和そのものだった。なお、駅前では会社員の男性（普通）が散歩する姿が見られた。' };
  var A = ACT_BY_ID[a].name, Z = ZONES[z] || '町内';
  var hl = pick(['【速報】' + Z + 'に「' + A + '」男あらわる', Z + 'で謎の「' + A + '」　目撃者' + Math.max(s.maxWatch, 1) + '人', 'またか　「' + A + '」の会社員、' + Z + 'を騒がす', '「' + A + '」止まらず　' + Z + '一時騒然']);
  var sb = [];
  if (s.maxJoin >= 3) sb.push('つられて' + s.maxJoin + '人が参加し、現場は一時お祭り騒ぎに。');
  if (s.filmed >= 6) sb.push('動画はSNSで拡散され、「#奇行町」がトレンド入りした。');
  if (s.fled >= 6) sb.push('逃げ出した住民は「夢に出そう」と語った。');
  if (GAME.arrests > 0) sb.push('男は交番で「前衛芸術です」などと供述しているという。');
  else if (GAME.excuses > 0) sb.push('駆けつけた警官は、なぜか納得して帰ったという。');
  if (GAME.maxCombo >= 6) sb.push('専門家は「切れ目のない連続奇行。相当な手練れ」と分析する。');
  if (!sb.length) sb.push(pick(['警察は「害はないが、理解もできない」とコメントしている。', '近所の住民は「最近の会社員は大変なのね」と話した。', '町役場は「観光資源になるか検討したい」としている。']));
  return { hl: hl, sb: sb.slice(0, 2).join('') };
}
function endDay() {
  if (GAME.mode !== 'play' && GAME.mode !== 'pause') return;
  if (PL.act) stopAct(); if (PL.cart) leaveCart(false);
  GAME.mode = 'result'; INPUT.enabled = false; releaseStick(); try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
  var kp = Math.floor(GAME.kp), before = SAVE.totalKP, r0 = rankOf(before);
  SAVE.totalKP += kp; if (!GAME.free) SAVE.days++; if (kp > SAVE.bestDay) SAVE.bestDay = kp; if (GAME.maxCombo > SAVE.bestCombo) SAVE.bestCombo = GAME.maxCombo;
  var best = kp >= SAVE.bestDay && kp > 0; writeSave();
  var r1 = rankOf(SAVE.totalKP), nx = RANKS[r1 + 1], s = GAME.stats, H = makeHeadline();
  var pct = nx ? clamp((SAVE.totalKP - RANKS[r1].kp) / (nx.kp - RANKS[r1].kp) * 100, 0, 100) : 100;
  var zl = ''; for (var i = 0; i < GAME.newZukan.length; i++) zl += '<div class="kk-z done"><div class="ic">✔</div><div><div class="nm">' + ZUKAN_BY_ID[GAME.newZukan[i]].name + '</div><div class="ht">' + ZUKAN_BY_ID[GAME.newZukan[i]].hint + '</div></div></div>';
  HUD.resBody.innerHTML =
    '<div class="kk-news"><div class="hd"><b class="kk-f">奇行町新聞</b><span>' + (GAME.free ? 'フリーモード号外' : '第' + GAME.day + '号　夕刊') + '</span></div><div class="hl kk-f">' + H.hl + '</div><div class="sb">' + H.sb + '</div></div>' +
    '<div class="kk-tot kk-f">' + fmt(kp) + '<small> KP' + (best ? '　🏆 自己ベスト！' : '') + '</small></div>' +
    '<div class="kk-st"><div>最大コンボ<b>' + GAME.maxCombo + '</b></div><div>最大の観客<b>' + s.maxWatch + '人</b></div><div>撮影された<b>' + s.filmed + '回</b></div><div>逃げられた<b>' + s.fled + '回</b></div><div>つられた人<b>' + s.joined + '人</b></div><div>連行<b>' + GAME.arrests + '回</b></div></div>' +
    '<div style="font-size:13px;text-align:left;margin-top:6px">ランク：<b class="kk-f" style="font-size:17px">' + RANKS[r1].name + '</b>' + (r1 > r0 ? '　<span style="color:#c0452c">▲ランクアップ！</span>' : '') + '</div>' +
    '<div class="kk-rb"><i style="width:0%"></i></div><div style="font-size:11px;text-align:right;font-weight:500">' + (nx ? 'つぎの「' + nx.name + '」まで あと ' + fmt(nx.kp - SAVE.totalKP) + ' KP' : '最高ランク到達！') + '　（通算 ' + fmt(SAVE.totalKP) + '）</div>' +
    (zl ? '<div style="font-size:13px;text-align:left;margin-top:8px"><b>📖 今日うめた図鑑</b></div>' + zl : '');
  HUD.resBody.scrollTop = 0; HUD.resBtns.innerHTML = '';
  bigBtn(HUD.resBtns, GAME.free ? '▶ もう一度' : '▶ 次の日へ', 'y', function () { beginDay(); });
  bigBtn(HUD.resBtns, '🏠 タイトルへ', '', function () { toTitle(false); });
  HUD.root.classList.add('off'); showScreen('result'); setSong('result'); SFX.fanfare();
  setTimeout(function () { var b = HUD.resBody.querySelector('.kk-rb i'); if (b) b.style.width = pct + '%'; }, 80);
}

// ---- first-day tips ----------------------------------------------------------------------------------------
var TIPS = [
  ['start', function () { return GAME.time > 2.5; }, '🤪 下の奇行ボタンをタップしてみよう'],
  ['alone', function () { return KIK.cur && KIK.t > 3 && KIK.watch === 0 && KIK.cur.kps; }, '👁 人のいる所でやるとKPがぐんと増える'],
  ['combo', function () { return GAME.kp > 150 && GAME.combo < 2; }, '🔁 見られているうちに別の奇行へ → コンボ！'],
  ['stale', function () { return KIK.cur && freshOf(KIK.cur.id) < 0.45; }, '😐 同じ奇行は飽きられる（ボタン下の緑ゲージ）'],
  ['star', function () { return GAME.stars >= 1; }, '🚨 通報された！おとなしくするか、隠れよう'],
  ['spots', function () { return GAME.time > 70; }, '📖 噴水・神社・公園・ゴミ箱…町のものも調べてみよう'],
  ['booth', function () { return GAME.time > 130 && curRank() >= 1; }, '☎ 駅前の電話ボックスで かぶりもの を変えられる']
];
function updateTips(dt) {
  GAME.tipT -= dt; if (GAME.tipT > 0) return; GAME.tipT = 1;
  if (SAVE.days > 1) return;
  for (var i = 0; i < TIPS.length; i++) { var t = TIPS[i]; if (!GAME.tips[t[0]] && t[1]()) { GAME.tips[t[0]] = 1; toast(t[2]); GAME.tipT = 6; return; } }
}

// ---- per-frame game update ---------------------------------------------------------------------------------
function updateGame(dt) {
  var G = GAME;
  if (G.mode === 'play') {
    if (consume('pause')) { pauseGame(); return; }
    if (!G.free) {
      G.time += dt;
      if (!G.chimed && G.time > G.dayLen - 22) { G.chimed = true; SFX.chime(); toast('🌇 夕方のチャイムだ。そろそろ帰る時間…'); }
      if (G.time >= G.dayLen) { endDay(); return; }
      setTimeOfDay(G.time / G.dayLen);
    } else { G.time += dt; setTimeOfDay(0.5 - 0.5 * Math.cos(G.time / 240)); }
    updateTimers(dt);
    updatePlayer(dt); kikouUpdate(dt); updateNPCs(dt); updateProps(dt); updateCars(dt); updatePigeons(dt); updateFx(dt); updateWorldFx(dt, G.time);
    updateTips(dt); updateHUD(dt);
    if (PL.act && PL.act.id === 'dance' && chance(dt * 5)) fxNotes(PL.x, PL.y + 2, PL.z);
    if (dist2(PL.x, PL.z, 0, 24) < 2500 && chance(dt * 30)) fxPart(rnd(-0.2, 0.2), 3.1, 24 + rnd(-0.2, 0.2), rnd(-1.3, 1.3), rnd(2, 3.5), rnd(-1.3, 1.3), 0xdff4ff, 0.9, 9);
  } else if (G.mode === 'title') {
    G.titleT += dt; G.time += dt; setTimeOfDay(0.35);
    var a = G.titleT * 0.12 + 0.6, cam = RENDER.camera, portrait = RENDER.w < RENDER.h, d = portrait ? 9.5 : 7.5;
    PL.x = 0; PL.z = 15; PL.y = 0; PL.kik = null; PL.speed = 0; PL.t += dt;
    var cyc = ['dance', 'hop', 'dogeza', 'dance', 'tpose', 'laugh'][Math.floor(G.titleT / 4.5) % 6];
    animPose(PL.rig, cyc, PL.t, 0); rigFace(PL.rig, 'derp'); rigApply(PL.rig, dt, 10); PL.rig.root.position.set(0, 0, 15); PL.rig.root.rotation.set(0, a + PI * 0.9, 0); PL.rig.blob.visible = !RENDER.shadows;
    cam.position.set(Math.sin(a) * d, portrait ? 2.4 : 2.2, 15 + Math.cos(a) * d); cam.lookAt(0, portrait ? 1.15 : 1.3, 15); updateSun(0, 15);
    PL.camYaw = a + PI; updateNPCs(dt); updateCars(dt); updatePigeons(dt); updateFx(dt); updateWorldFx(dt, G.time); updateBubbles(dt);
    if (chance(dt * 30)) fxPart(rnd(-0.2, 0.2), 3.1, 24 + rnd(-0.2, 0.2), rnd(-1.3, 1.3), rnd(2, 3.5), rnd(-1.3, 1.3), 0xdff4ff, 0.9, 9);
  } else if (G.mode === 'pause') { if (consume('pause')) { if (SCR.pause.classList.contains('show')) resumeGame(); } }
  else if (G.mode === 'result') { updateFx(dt); }
  if (G.mode !== 'play') clearPressed();
}


// ===== 99_main.js =====
// ---- boot + main loop ---------------------------------------------------------------------
var LAST_T = 0, FRAME = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  var t = ts / 1000, dt = Math.min(0.05, Math.max(0.001, t - LAST_T)); LAST_T = t; FRAME++;
  try {
    updateGame(dt); audioUpdate(); autoQuality(dt);
    RENDER.renderer.render(RENDER.scene, RENDER.camera);
  } catch (e) {
    if (!frame.err) { frame.err = 1; console.error(e); showFatal('実行中にエラーが起きました', String(e && e.stack || e)); }
  }
}
function boot() {
  loadSave(); setupPage();
  var ld = el('div', '', 'よみこみ中…', ROOT); ld.style.cssText = 'position:absolute;left:0;right:0;top:46%;text-align:center;font-size:18px;color:#1b1b1f;';
  loadThree(function () {
    var go = function () {
      try {
        initRender(); setTimeOfDay(0.35);
        buildWorld(); initFx(); spawnProps(); spawnCars(); spawnPigeons(); spawnNPCs(); initPlayer();
        initUI(); initInput(); buildMapBase(); buildActBar();
        if (ld.parentNode) ld.parentNode.removeChild(ld);
        toTitle(false);
        document.addEventListener('visibilitychange', function () { if (document.hidden) { if (GAME.mode === 'play') pauseGame(); if (AU.ctx && AU.ctx.state === 'running') AU.ctx.suspend(); } else if (AU.ctx) AU.ctx.resume(); });
        window.__kkReady = true;
        requestAnimationFrame(frame);
      } catch (e) { console.error(e); showFatal('起動に失敗しました', String(e && e.stack || e)); }
    };
    // give the web fonts a moment so that signs are drawn with them (never block on it)
    var done = false, once = function () { if (!done) { done = true; go(); } };
    try { if (document.fonts && document.fonts.load) { Promise.all([document.fonts.load('32px "Dela Gothic One"', '奇行'), document.fonts.load('800 16px "M PLUS Rounded 1c"', '奇行')]).then(once, once); } } catch (e) {}
    setTimeout(once, 1800);
  });
}
if (TEST_MODE) { window.__kkEval = function (c) { return eval(c); }; window.__kkStep = function (n, dt) { for (var i = 0; i < n; i++) updateGame(dt || 1 / 30); return GAME.mode; }; }
if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);


})();
