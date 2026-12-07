/*! Pinky Promise — game.js (single-file build). See source.txt */
(function(){
"use strict";

// ===== 00_boot.js =====
// ---------------------------------------------------------------------------
// BASE_URL : 予備の素材URL（末尾は "/"）。game.js を <script src=".../game.js"> で読んだときは
// その場所を自動で使う（Gravity のローダー経由でも Netlify 直開きでも同じ）。
// ---------------------------------------------------------------------------
var BASE_URL = 'https://pinky-promise-nail.netlify.app/';
var THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
var GAME_VERSION = '1.0.0';
// BGM の差し替え：audio フォルダに同じ名前の m4a を入れると、そちらが流れる（なければプログラムの曲）
var BGM_FILES = { title: 'audio/title.m4a', salon_a: 'audio/salon_a.m4a', salon_b: 'audio/salon_b.m4a', salon_night: 'audio/salon_night.m4a', strange: 'audio/strange.m4a', result: 'audio/result.m4a', ending: 'audio/ending.m4a' };

var ASSET_BASE = BASE_URL;
(function detectBase() {
  try {
    var cs = document.currentScript, src = cs && cs.src;
    if (!src) { var ss = document.getElementsByTagName('script'); for (var i = ss.length - 1; i >= 0; i--) { if (/\/game\.js(\?|#|$)/.test(ss[i].src || '')) { src = ss[i].src; break; } } }
    if (src && /^https?:/.test(src) && /\/game\.js(\?|#|$)/.test(src)) ASSET_BASE = src.replace(/game\.js([?#].*)?$/, '');
  } catch (e) { }
  if (ASSET_BASE.charAt(ASSET_BASE.length - 1) !== '/') ASSET_BASE += '/';
})();
function assetURL(p) { return ASSET_BASE + p; }
var TEST = false;
try { TEST = /(^|[?&])test(=|&|$)/.test(location.search); } catch (e) { }

var ROOT, UI, CANVAS_HOST;
function showFatal(title, detail) {
  try {
    var d = document.getElementById('pp-fatal');
    if (!d) {
      d = document.createElement('div'); d.id = 'pp-fatal';
      d.style.cssText = 'position:fixed;left:16px;right:16px;top:calc(env(safe-area-inset-top,0px) + 120px);z-index:2147483647;background:#2a0d14;color:#ffe3ea;border:2px solid #e8879f;padding:14px;font:13px/1.5 monospace;white-space:pre-wrap;border-radius:10px;max-height:60vh;overflow:auto;';
      (document.body || document.documentElement).appendChild(d);
    }
    d.textContent = '[Pinky Promise] ' + title + '\n' + (detail || '') + '\n\nASSET_BASE: ' + ASSET_BASE + '\nUA: ' + navigator.userAgent;
  } catch (e) { }
}

function setupPage() {
  var head = document.head || document.getElementsByTagName('head')[0] || document.documentElement;
  try {
    var vp = document.querySelector('meta[name=viewport]');
    if (!vp) { vp = document.createElement('meta'); vp.name = 'viewport'; head.appendChild(vp); }
    vp.content = 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
  } catch (e) { }
  try {
    var pre = document.createElement('link'); pre.rel = 'preconnect'; pre.href = 'https://fonts.gstatic.com'; pre.crossOrigin = 'anonymous'; head.appendChild(pre);
    var lk = document.createElement('link'); lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&family=Klee+One:wght@600&family=Yomogi&family=Pacifico&family=Quicksand:wght@500;700&display=swap';
    head.appendChild(lk);
  } catch (e) { }
  var st = document.createElement('style'); st.id = 'pp-style'; st.textContent = CSS_TEXT; head.appendChild(st);
  ROOT = document.createElement('div'); ROOT.id = 'pp-root';
  CANVAS_HOST = document.createElement('div'); CANVAS_HOST.id = 'pp-canvas';
  UI = document.createElement('div'); UI.id = 'pp-ui';
  ROOT.appendChild(CANVAS_HOST); ROOT.appendChild(UI);
  (document.body || document.documentElement).appendChild(ROOT);
  try { document.documentElement.classList.add('pp-lock'); document.body.classList.add('pp-lock'); } catch (e) { }
  var stop = function (e) { if (e.target && e.target.closest && e.target.closest('.pp-allow-save')) return; e.preventDefault(); };
  ['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu', 'selectstart', 'dragstart'].forEach(function (n) { ROOT.addEventListener(n, stop, { passive: false }); });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });
  ROOT.addEventListener('touchmove', function (e) { if (!e.target.closest || !e.target.closest('.pp-scroll')) e.preventDefault(); }, { passive: false });
  var lastTouchEnd = 0;
  ROOT.addEventListener('touchend', function (e) {
    var now = Date.now();
    if (now - lastTouchEnd < 320 && !(e.target.closest && e.target.closest('input,select,.pp-allow-save'))) e.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });
}

var THREE;
function loadThree(cb) {
  if (window.THREE && window.THREE.REVISION === '128') { THREE = window.THREE; return cb(); }
  var prev = window.THREE;
  var s = document.createElement('script');
  s.src = THREE_URL; s.async = true; s.crossOrigin = 'anonymous';
  var to = setTimeout(function () { showFatal('three.js の読み込みがタイムアウトしました', THREE_URL); }, 25000);
  s.onload = function () {
    clearTimeout(to); THREE = window.THREE;
    if (prev && prev !== THREE) window.THREE = prev;
    if (!THREE) return showFatal('three.js を読み込めましたが THREE がありません', THREE_URL);
    cb();
  };
  s.onerror = function () { clearTimeout(to); showFatal('three.js を読み込めませんでした (cdnjs)', THREE_URL + '\nネット接続やブロック設定を確認してください。'); };
  (document.head || document.documentElement).appendChild(s);
}


// ===== 01_util.js =====
// ---- math & helpers ---------------------------------------------------------
var PI = Math.PI, TAU = Math.PI * 2;
function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function damp(a, b, k, dt) { return lerp(a, b, 1 - Math.exp(-k * dt)); }
function R() { return Math.random(); }
function RR(a, b) { return a + (b - a) * Math.random(); }
function RI(a, b) { return Math.floor(a + (b - a + 1) * Math.random()); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function easeOutBack(t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
// seeded rng (mulberry32)
function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
// value noise 2D
function vnoise(x, y) {
  var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  var a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  var ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}
function fbm(x, y, oct) { var s = 0, a = .5, f = 1; for (var i = 0; i < (oct || 4); i++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= .5; } return s; }

// ---- colors -------------------------------------------------------------------
function hexToRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbToHex(r, g, b) { return '#' + ((1 << 24) + (Math.round(clamp(r, 0, 255)) << 16) + (Math.round(clamp(g, 0, 255)) << 8) + Math.round(clamp(b, 0, 255))).toString(16).slice(1); }
function mixHex(a, b, t) { var A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); }
function srgb2lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
function rgbToLab(r, g, b) {
  var R_ = srgb2lin(r), G = srgb2lin(g), B = srgb2lin(b);
  var X = (R_ * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = (R_ * 0.2126 + G * 0.7152 + B * 0.0722), Z = (R_ * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  function f(t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }
  var fx = f(X), fy = f(Y), fz = f(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function labDist(a, b) { var dl = a[0] - b[0], da = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt(dl * dl + da * da + db * db); }
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2;
  if (mx !== mn) { var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  return [h * 360, s, l];
}
function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360; var r, g, b;
  if (s === 0) { r = g = b = l; } else {
    var hue = function (p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
    var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; r = hue(p, q, h + 1 / 3); g = hue(p, q, h); b = hue(p, q, h - 1 / 3);
  }
  return rgbToHex(r * 255, g * 255, b * 255);
}
// subtractive-ish paint mix (for 調色)
function paintMix(cols, weights) {
  var tw = 0, lr = 0, lg = 0, lb = 0, kr = 0, kg = 0, kb = 0;
  for (var i = 0; i < cols.length; i++) {
    var w = weights[i]; if (w <= 0) continue; tw += w; var c = hexToRgb(cols[i]);
    var r = Math.max(srgb2lin(c[0]), 0.002), g = Math.max(srgb2lin(c[1]), 0.002), b = Math.max(srgb2lin(c[2]), 0.002);
    kr += w * Math.log(r); kg += w * Math.log(g); kb += w * Math.log(b); lr += w * r; lg += w * g; lb += w * b;
  }
  if (tw <= 0) return '#ffffff';
  function toS(v) { v = clamp(v, 0, 1); return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); }
  // blend of geometric (subtractive) and arithmetic (additive) mean
  var gr = Math.exp(kr / tw), gg = Math.exp(kg / tw), gb = Math.exp(kb / tw);
  return rgbToHex(toS(lerp(lr / tw, gr, .65)), toS(lerp(lg / tw, gg, .65)), toS(lerp(lb / tw, gb, .65)));
}

// ---- canvas helpers ---------------------------------------------------------
function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctx2d(c) { return c.getContext('2d', { willReadFrequently: false }); }
function toTex(c, o) {
  o = o || {};
  var t = new THREE.CanvasTexture(c);
  if (o.srgb !== false) t.encoding = THREE.sRGBEncoding;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
  else if (o.clamp !== false) { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; }
  t.anisotropy = o.aniso || 4;
  if (o.nomip) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  return t;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function heartPath(g, cx, cy, s) {
  g.beginPath(); g.moveTo(cx, cy + s * .35);
  g.bezierCurveTo(cx - s * 1.0, cy - s * .25, cx - s * .45, cy - s * .95, cx, cy - s * .45);
  g.bezierCurveTo(cx + s * .45, cy - s * .95, cx + s * 1.0, cy - s * .25, cx, cy + s * .35); g.closePath();
}
function starPath(g, cx, cy, ro, ri, n) { g.beginPath(); n = n || 5; for (var i = 0; i < n * 2; i++) { var r = i % 2 ? ri : ro, a = -PI / 2 + i * PI / n; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

// ---- timers (game-time based) ------------------------------------------------
var TIMERS = [];
function after(sec, fn, tag) { var t = { t: sec, fn: fn, tag: tag || '' }; TIMERS.push(t); return t; }
function cancelTimers(tag) { for (var i = TIMERS.length - 1; i >= 0; i--) if (!tag || TIMERS[i].tag === tag) TIMERS.splice(i, 1); }
function updateTimers(dt) {
  for (var i = 0; i < TIMERS.length; i++) { var t = TIMERS[i]; t.t -= dt; }
  var due = TIMERS.filter(function (t) { return t.t <= 0; });
  if (due.length) { TIMERS = TIMERS.filter(function (t) { return t.t > 0; }); due.forEach(function (t) { try { t.fn(); } catch (e) { console.error(e); } }); }
}
function wait(sec, tag) { return new Promise(function (res) { after(sec, res, tag); }); }

// ---- storage (always guarded) ---------------------------------------------------
function lsGet(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }


// ===== 04_css.js =====
var CSS_TEXT = [
  'html.pp-lock,body.pp-lock{margin:0;padding:0;overflow:hidden;height:100%;background:#1c1826;overscroll-behavior:none;}',
  '#pp-root{position:fixed;left:0;top:0;right:0;bottom:0;width:100%;height:100%;background:#1c1826;overflow:hidden;z-index:2147480000;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;font-family:"Zen Maru Gothic",system-ui,-apple-system,sans-serif;color:#5b3a44;}',
  '#pp-canvas{position:absolute;inset:0;}#pp-canvas canvas{display:block;width:100%;height:100%;touch-action:none;}',
  '#pp-ui{position:absolute;inset:0;pointer-events:none;}'
].join('\n');


// ===== 10_handgen.js =====
// =============================================================================
// Procedural hand: smooth signed-distance model -> Surface Nets mesh -> skin weights
// Hand space (left hand, palm down): +Z toward fingertips (toward the nail artist),
// +Y = back of the hand, thumb on -X.  Units: meters.
// =============================================================================
var HANDGEN = (function () {
  // --- small vec helpers (arrays) ---
  function v3(x, y, z) { return [x, y, z]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function scl(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function nrm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  // rotate vector v around axis k (unit) by angle
  function rotAx(v, k, ang) { var c = Math.cos(ang), s = Math.sin(ang), d = dot(k, v), cr = cross(k, v); return [v[0] * c + cr[0] * s + k[0] * d * (1 - c), v[1] * c + cr[1] * s + k[1] * d * (1 - c), v[2] * c + cr[2] * s + k[2] * d * (1 - c)]; }
  // frame: {o, x, y, z}
  function frameFrom(o, zdir, yref) { var z = nrm(zdir); var y = nrm(sub(yref, scl(z, dot(yref, z)))); var x = cross(y, z); return { o: o, x: x, y: y, z: z }; }
  function toLocal(f, p) { var d = sub(p, f.o); return [dot(d, f.x), dot(d, f.y), dot(d, f.z)]; }
  function toWorld(f, l) { return [f.o[0] + f.x[0] * l[0] + f.y[0] * l[1] + f.z[0] * l[2], f.o[1] + f.x[1] * l[0] + f.y[1] * l[1] + f.z[1] * l[2], f.o[2] + f.x[2] * l[0] + f.y[2] * l[1] + f.z[2] * l[2]]; }

  // ---------------------------------------------------------------------------
  // Skeleton definition
  // ---------------------------------------------------------------------------
  var BASE_FINGERS = [
    // name, mcp, yaw(deg, + toward thumb), lengths, radii(4: mcp,pip,dip,tip), flex(deg mcp,pip,dip)
    { n: 'thumb' },
    { n: 'index', mcp: [-0.0245, 0.0000, 0.0905], yaw: 7, L: [0.0400, 0.0235, 0.0185], r: [0.0093, 0.0083, 0.0075, 0.0067], flex: [8, 13, 7] },
    { n: 'middle', mcp: [-0.0045, 0.0015, 0.0955], yaw: 1, L: [0.0445, 0.0275, 0.0195], r: [0.0096, 0.0086, 0.0077, 0.0069], flex: [9, 13, 7] },
    { n: 'ring', mcp: [0.0150, 0.0005, 0.0905], yaw: -5, L: [0.0415, 0.0265, 0.0190], r: [0.0090, 0.0081, 0.0073, 0.0065], flex: [10, 14, 8] },
    { n: 'pinky', mcp: [0.0322, -0.0030, 0.0790], yaw: -13, L: [0.0325, 0.0192, 0.0172], r: [0.0081, 0.0072, 0.0065, 0.0059], flex: [12, 15, 8] }
  ];
  var EX = 1.09, EY = 0.90; // finger cross-section ellipse

  function makeSkeleton(P) {
    // P: params {len, thick, palm, sixth, extraJoint, longF, spread}
    var bones = []; // {name, parent, frame, len, r0, r1, finger, seg}
    var Y = [0, 1, 0];
    bones.push({ name: 'hand', parent: -1, frame: { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, len: 0.09, finger: -1, seg: -1 });
    var fingers = [];
    var L = P.len || 1, T = P.thick || 1, PW = P.palm || 1;
    // thumb
    (function () {
      var cmc = [-0.0215 * PW, -0.0085, 0.0175];
      var roll = 52 * PI / 180;
      var d0 = nrm([-0.56, 0.06, 0.83]);
      var up0 = rotAx(Y, d0, -roll);
      var f0 = frameFrom(cmc, d0, up0);
      var l0 = 0.0430 * L, l1 = 0.0300 * L, l2 = 0.0250 * L;
      var mcp = add(cmc, scl(f0.z, l0));
      var d1 = nrm(rotAx(rotAx(f0.z, f0.y, 20 * PI / 180), f0.x, 6 * PI / 180)); // bend toward index & down a little
      var f1 = frameFrom(mcp, d1, f0.y);
      var ip = add(mcp, scl(f1.z, l1));
      var d2 = nrm(rotAx(f1.z, f1.x, 10 * PI / 180));
      var f2 = frameFrom(ip, d2, f1.y);
      var b0 = bones.length; bones.push({ name: 'thumb0', parent: 0, frame: f0, len: l0, r0: 0.0118 * T, r1: 0.0103 * T, finger: 0, seg: 0 });
      bones.push({ name: 'thumb1', parent: b0, frame: f1, len: l1, r0: 0.0103 * T, r1: 0.0094 * T, finger: 0, seg: 1 });
      bones.push({ name: 'thumb2', parent: b0 + 1, frame: f2, len: l2, r0: 0.0094 * T, r1: 0.0083 * T, finger: 0, seg: 2 });
      fingers.push({ name: 'thumb', bones: [b0, b0 + 1, b0 + 2], distal: b0 + 2, tipR: 0.0083 * T, thumb: true });
    })();
    var defs = BASE_FINGERS.slice(1);
    if (P.sixth) defs = defs.concat([{ n: 'sixth', mcp: [0.0425, -0.0055, 0.0690], yaw: -22, L: [0.0270, 0.0170, 0.0150], r: [0.0074, 0.0066, 0.0060, 0.0055], flex: [16, 18, 10] }]);
    defs.forEach(function (fd, fi) {
      var lm = L * (P.longF ? 1.5 : 1);
      var mcp = [fd.mcp[0] * PW, fd.mcp[1], fd.mcp[2] * (0.97 + 0.03 * L)];
      var yaw = (fd.yaw * (P.spread || 1)) * PI / 180;
      var dir = [-Math.sin(yaw), 0, Math.cos(yaw)];
      var up = Y.slice();
      var segs = fd.L.length, Ls = fd.L.map(function (x) { return x * lm; }), rs = fd.r.map(function (x) { return x * T; }), fl = fd.flex.slice();
      if (P.extraJoint === fi + 1) { // insert an extra phalanx (middle split)
        Ls = [Ls[0], Ls[1] * 0.75, Ls[1] * 0.75, Ls[2]]; rs = [rs[0], rs[1], (rs[1] + rs[2]) / 2, rs[2], rs[3]]; fl = [fl[0], fl[1], 6, fl[2]];
      }
      var nseg = Ls.length, o = mcp, parent = 0, ids = [];
      var x0 = nrm(cross(up, dir));
      for (var s = 0; s < nseg; s++) {
        dir = rotAx(dir, x0, fl[s] * PI / 180);
        up = rotAx(up, x0, fl[s] * PI / 180);
        var fr = frameFrom(o, dir, up);
        var id = bones.length;
        bones.push({ name: fd.n + s, parent: parent, frame: fr, len: Ls[s], r0: rs[s], r1: rs[s + 1], finger: fi + 1, seg: s });
        ids.push(id); parent = id; o = add(o, scl(dir, Ls[s]));
      }
      fingers.push({ name: fd.n, bones: ids, distal: ids[ids.length - 1], tipR: rs[nseg], mcp: mcp });
    });
    return { bones: bones, fingers: fingers };
  }

  // ---------------------------------------------------------------------------
  // Primitives: type 0 = round cone in frame (ellipse cross-section), 1 = ellipsoid (frame), 2 = sphere
  // ---------------------------------------------------------------------------
  function buildPrims(SK, P) {
    var prims = [], groups = []; // group 0 = palm
    var T = P.thick || 1, PW = P.palm || 1;
    function cone(g, a, b, ra, rb, k, bone, ex, ey, yref) {
      var f = frameFrom(a, sub(b, a), yref || [0, 1, 0]);
      prims.push({ t: 0, g: g, f: f, L: len(sub(b, a)), ra: ra, rb: rb, k: k, bone: bone, ex: ex || EX, ey: ey || EY });
    }
    function ell(g, c, r, k, bone, f) { prims.push({ t: 1, g: g, f: f || { o: c, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, r: r, k: k, bone: bone }); }
    function sph(g, c, r, k, bone) { prims.push({ t: 2, g: g, c: c, r: r, k: k, bone: bone }); }
    var B = SK.bones, F = SK.fingers;
    // ---- palm (group 0, bone 0)
    var baseX = [-0.0150, -0.0045, 0.0060, 0.0160, 0.0240];
    for (var i = 1; i < F.length; i++) {
      var fb = B[F[i].bones[0]], m = fb.frame.o;
      var bx = baseX[Math.min(i - 1, 4)] * PW;
      cone(0, [bx, 0.0010, 0.012], [m[0], m[1] - 0.0008, m[2] - 0.004], 0.0098 * T, fb.r0 * 1.02, i === 1 ? 0.0 : 0.012, 0, 1.15, 0.80);
      // knuckle head
      sph(0, [m[0], m[1] + 0.0042 * T, m[2] - 0.0025], 0.0077 * T, 0.005, 0);
      // tendon
      cone(0, [bx * 0.9, 0.0088 * T, 0.018], [m[0], m[1] + fb.r0 * 0.78, m[2] - 0.007], 0.0021, 0.0019, 0.0035, 0, 1.0, 1.0);
    }
    ell(0, [0.0045 * PW, -0.0030, 0.0520], [0.0330 * PW, 0.0112 * T, 0.0400], 0.010, 0);
    ell(0, [0.0305 * PW, -0.0060, 0.0440], [0.0115 * T, 0.0108 * T, 0.0320], 0.010, 0);
    ell(0, [-0.0265 * PW, -0.0095, 0.0330], [0.0155 * T, 0.0130 * T, 0.0255], 0.012, 1, frameFrom([-0.0265 * PW, -0.0095, 0.0330], [-0.42, 0, 0.9], [0, 1, 0]));
    // wrist / forearm
    cone(0, [0.0010, -0.0015, 0.016], [0.0005, -0.0030, -0.095], 0.0232 * T, 0.0250 * T, 0.016, 0, 1.33, 0.80);
    // ---- fingers (group = finger index + 1)
    F.forEach(function (fg, fi) {
      var g = fi + 1;
      fg.bones.forEach(function (bi, s) {
        var b = B[bi], a = b.frame.o, e = add(a, scl(b.frame.z, b.len));
        var isThumb = fg.thumb;
        cone(g, a, e, b.r0, b.r1, s === 0 ? 0.0 : 0.0028, bi, isThumb ? 1.12 : EX, isThumb ? 0.86 : EY, b.frame.y);
        // dorsal knuckle at the joint start (not for first)
        if (s > 0) sph(g, add(a, scl(b.frame.y, b.r0 * 0.34)), b.r0 * 0.80, 0.003, bi);
      });
      var d = B[fg.distal], L3 = d.len, r3 = d.r1;
      // fingertip pad (palm side)
      var padC = toWorld(d.frame, [0, -r3 * 0.30, L3 * 0.62]);
      ell(g, padC, [r3 * 1.02 * EX, r3 * 0.78, L3 * 0.46], 0.004, fg.distal, d.frame);
      // nail folds (cuticle ridge + side walls)
      var wN = fg.thumb ? r3 * 1.48 : r3 * 1.40; // half width of nail ~ 0.70 * finger width
      var zc = L3 * 0.24, yTop = r3 * (fg.thumb ? 0.86 : EY) * 0.97;
      var yS = yTop * 0.55;
      fg.nail = { hw: wN * 0.5 * 1.0, zc: zc, yTop: yTop };
      var hw = fg.nail.hw;
      cone(g, toWorld(d.frame, [-hw * 0.98, yS + 0.0004, zc + 0.0016]), toWorld(d.frame, [0, yTop + 0.0007, zc - 0.0006]), 0.00125, 0.00135, 0.0022, fg.distal, 1, 1, d.frame.y);
      cone(g, toWorld(d.frame, [0, yTop + 0.0007, zc - 0.0006]), toWorld(d.frame, [hw * 0.98, yS + 0.0004, zc + 0.0016]), 0.00135, 0.00125, 0.0022, fg.distal, 1, 1, d.frame.y);
      [-1, 1].forEach(function (sd) {
        cone(g, toWorld(d.frame, [sd * (hw + 0.0003), yS + 0.0002, zc + 0.0018]), toWorld(d.frame, [sd * (hw + 0.0001), yS - 0.0011, L3 * 0.98]), 0.0011, 0.0010, 0.0022, fg.distal, 1, 1, d.frame.y);
      });
    });
    var ng = F.length + 1;
    // per-group k for joining to palm
    var gk = [0]; for (var gi = 1; gi < ng; gi++) gk.push(F[gi - 1].thumb ? 0.0135 : 0.0078);
    // precompute bounds
    prims.forEach(function (p) {
      var lo, hi, pad = (p.k || 0) + 0.002;
      if (p.t === 0) { var a = p.f.o, b = toWorld(p.f, [0, 0, p.L]), r = Math.max(p.ra, p.rb) * Math.max(p.ex, p.ey); lo = [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r]; hi = [Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r]; }
      else if (p.t === 1) { var rr = Math.max(p.r[0], p.r[1], p.r[2]); lo = sub(p.f.o, [rr, rr, rr]); hi = add(p.f.o, [rr, rr, rr]); }
      else { lo = sub(p.c, [p.r, p.r, p.r]); hi = add(p.c, [p.r, p.r, p.r]); }
      p.lo = sub(lo, [pad, pad, pad]); p.hi = add(hi, [pad, pad, pad]);
      // flatten frames for speed
      if (p.t !== 2) { p.m = [p.f.x[0], p.f.x[1], p.f.x[2], p.f.y[0], p.f.y[1], p.f.y[2], p.f.z[0], p.f.z[1], p.f.z[2]]; p.o = p.f.o; }
      if (p.t === 0) { var dr = p.ra - p.rb; p.cb = dr / p.L; p.ca = Math.sqrt(Math.max(0, 1 - p.cb * p.cb)); }
    });
    return { prims: prims, ngroups: ng, gk: gk };
  }

  // evaluate single primitive; returns distance, and writes "normalized depth" to ND[0]
  var ND = [0];
  function primD(p, x, y, z) {
    if (p.t === 2) { var dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2]; var l = Math.sqrt(dx * dx + dy * dy + dz * dz); ND[0] = l / p.r; return l - p.r; }
    var ox = x - p.o[0], oy = y - p.o[1], oz = z - p.o[2], m = p.m;
    var lx = ox * m[0] + oy * m[1] + oz * m[2], ly = ox * m[3] + oy * m[4] + oz * m[5], lz = ox * m[6] + oy * m[7] + oz * m[8];
    if (p.t === 1) {
      var ax = lx / p.r[0], ay = ly / p.r[1], az = lz / p.r[2];
      var k0 = Math.sqrt(ax * ax + ay * ay + az * az);
      var bx = ax / p.r[0], by = ay / p.r[1], bz = az / p.r[2];
      var k1 = Math.sqrt(bx * bx + by * by + bz * bz) || 1e-9;
      ND[0] = k0; return k0 * (k0 - 1) / k1;
    }
    // round cone (iq) in ellipse-scaled space
    var sx = lx / p.ex, sy = ly / p.ey;
    var q = Math.sqrt(sx * sx + sy * sy), L = p.L;
    var kk = -q * p.cb + lz * p.ca; // dot((q,lz), (-cb?...)) approximate
    var d;
    // project onto segment with radius interpolation
    var t = lz / L;
    if (kk < 0) { d = Math.sqrt(q * q + lz * lz) - p.ra; ND[0] = Math.sqrt(q * q + lz * lz) / p.ra; }
    else if (kk > p.ca * L) { var dz2 = lz - L; d = Math.sqrt(q * q + dz2 * dz2) - p.rb; ND[0] = Math.sqrt(q * q + dz2 * dz2) / p.rb; }
    else { d = q * p.ca + lz * p.cb - p.ra; var rr = p.ra + (p.rb - p.ra) * clamp(t, 0, 1); ND[0] = q / rr; }
    return d * Math.min(p.ex, p.ey);
  }
  function smin(a, b, k) { if (k <= 0) return a < b ? a : b; var h = k - Math.abs(a - b); if (h <= 0) return a < b ? a : b; h /= k; return (a < b ? a : b) - h * h * k * 0.25; }

  // evaluate model with an active prim list
  var GV = new Float64Array(64);
  function evalModel(M, list, n, x, y, z) {
    var ng = M.ngroups, i;
    for (i = 0; i < ng; i++) GV[i] = 1e9;
    for (i = 0; i < n; i++) {
      var p = M.prims[list[i]], d = primD(p, x, y, z), g = p.g;
      GV[g] = GV[g] > 1e8 ? d : smin(GV[g], d, p.k);
    }
    var palm = GV[0], best = palm;
    for (i = 1; i < ng; i++) { if (GV[i] > 1e8) continue; var v = palm > 1e8 ? GV[i] : smin(palm, GV[i], M.gk[i]); if (v < best) best = v; }
    return best;
  }

  // ---------------------------------------------------------------------------
  // Surface Nets
  // ---------------------------------------------------------------------------
  function polygonize(M, h) {
    var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    M.prims.forEach(function (p) { for (var a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p.lo[a]); hi[a] = Math.max(hi[a], p.hi[a]); } });
    lo[2] = Math.max(lo[2], -0.075); // cut the forearm (hidden in the sleeve)
    var nx = Math.ceil((hi[0] - lo[0]) / h) + 2, ny = Math.ceil((hi[1] - lo[1]) / h) + 2, nz = Math.ceil((hi[2] - lo[2]) / h) + 2;
    var V = new Float32Array(nx * ny * nz); V.fill(1);
    var BS = 6, allIdx = new Int32Array(M.prims.length);
    var blocks = { bs: BS, nbx: Math.ceil(nx / BS), nby: Math.ceil(ny / BS), nbz: Math.ceil(nz / BS), lists: [] };
    var evals = 0;
    for (var bz = 0; bz < blocks.nbz; bz++) for (var by = 0; by < blocks.nby; by++) for (var bx = 0; bx < blocks.nbx; bx++) {
      var i0 = bx * BS, j0 = by * BS, k0 = bz * BS, i1 = Math.min(nx, i0 + BS), j1 = Math.min(ny, j0 + BS), k1 = Math.min(nz, k0 + BS);
      var x0 = lo[0] + i0 * h, y0 = lo[1] + j0 * h, z0 = lo[2] + k0 * h, x1 = lo[0] + (i1 - 1) * h, y1 = lo[1] + (j1 - 1) * h, z1 = lo[2] + (k1 - 1) * h;
      var mg = 2.5 * h, n = 0;
      for (var pi = 0; pi < M.prims.length; pi++) { var p = M.prims[pi]; if (p.lo[0] > x1 + mg || p.hi[0] < x0 - mg || p.lo[1] > y1 + mg || p.hi[1] < y0 - mg || p.lo[2] > z1 + mg || p.hi[2] < z0 - mg) continue; allIdx[n++] = pi; }
      var list = new Int32Array(allIdx.subarray(0, n));
      blocks.lists.push(list);
      if (!n) continue;
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
      var dc = evalModel(M, list, n, cx, cy, cz); evals++;
      var hd = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0) + (z1 - z0) * (z1 - z0)) * 0.5;
      if (dc > hd * 1.4 + 2 * h) continue; // fully outside
      if (dc < -(hd * 1.4 + 2 * h)) { for (var k = k0; k < k1; k++) for (var j = j0; j < j1; j++) for (var i = i0; i < i1; i++) V[i + nx * (j + ny * k)] = -1; continue; }
      for (var k = k0; k < k1; k++) { var z = lo[2] + k * h; for (var j = j0; j < j1; j++) { var y = lo[1] + j * h; for (var i = i0; i < i1; i++) { V[i + nx * (j + ny * k)] = evalModel(M, list, n, lo[0] + i * h, y, z); evals++; } } }
    }
    // vertices
    var cells = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)); cells.fill(-1);
    var pos = [], faces = [];
    var E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    var cv = new Float32Array(8), co = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    var cnx = nx - 1, cny = ny - 1;
    for (var k = 0; k < nz - 1; k++) for (var j = 0; j < ny - 1; j++) for (var i = 0; i < nx - 1; i++) {
      var mask = 0;
      for (var c = 0; c < 8; c++) { var o = co[c]; var v = V[(i + o[0]) + nx * ((j + o[1]) + ny * (k + o[2]))]; cv[c] = v; if (v < 0) mask |= 1 << c; }
      if (mask === 0 || mask === 255) continue;
      var sx = 0, sy = 0, sz = 0, cnt = 0;
      for (var e = 0; e < 12; e++) {
        var a = E[e][0], b = E[e][1];
        if ((cv[a] < 0) === (cv[b] < 0)) continue;
        var t = cv[a] / (cv[a] - cv[b]);
        sx += co[a][0] + (co[b][0] - co[a][0]) * t; sy += co[a][1] + (co[b][1] - co[a][1]) * t; sz += co[a][2] + (co[b][2] - co[a][2]) * t; cnt++;
      }
      cells[i + cnx * (j + cny * k)] = pos.length / 3;
      pos.push(lo[0] + (i + sx / cnt) * h, lo[1] + (j + sy / cnt) * h, lo[2] + (k + sz / cnt) * h);
    }
    // faces: for each grid edge with sign change, connect 4 adjacent cells
    function C(i, j, k) { if (i < 0 || j < 0 || k < 0 || i >= nx - 1 || j >= ny - 1 || k >= nz - 1) return -1; return cells[i + cnx * (j + cny * k)]; }
    function quad(a, b, c, d, flip) {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (flip) { var t = b; b = d; d = t; }
      faces.push(a, b, c, a, c, d);
    }
    for (var k = 0; k < nz; k++) for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
      var v0 = V[i + nx * (j + ny * k)], in0 = v0 < 0;
      if (i < nx - 1) { var v1 = V[i + 1 + nx * (j + ny * k)]; if ((v1 < 0) !== in0) quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), !in0); }
      if (j < ny - 1) { var v2 = V[i + nx * (j + 1 + ny * k)]; if ((v2 < 0) !== in0) quad(C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1), !in0); }
      if (k < nz - 1) { var v3 = V[i + nx * (j + ny * (k + 1))]; if ((v3 < 0) !== in0) quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), !in0); }
    }
    return { pos: new Float32Array(pos), idx: faces, lo: lo, h: h, nx: nx, ny: ny, nz: nz, blocks: blocks, evals: evals };
  }
  function blockList(G, x, y, z) {
    var B = G.blocks, i = Math.floor((x - G.lo[0]) / G.h / B.bs), j = Math.floor((y - G.lo[1]) / G.h / B.bs), k = Math.floor((z - G.lo[2]) / G.h / B.bs);
    i = clamp(i, 0, B.nbx - 1); j = clamp(j, 0, B.nby - 1); k = clamp(k, 0, B.nbz - 1);
    return B.lists[i + B.nbx * (j + B.nby * k)];
  }

  // ---------------------------------------------------------------------------
  // Build everything
  // ---------------------------------------------------------------------------
  function build(P) {
    P = P || {};
    var t0 = performance.now();
    var SK = makeSkeleton(P);
    var M = buildPrims(SK, P);
    var h = P.res || 0.00105;
    var G = polygonize(M, h);
    var t1 = performance.now();
    var nv = G.pos.length / 3, pos = G.pos, nor = new Float32Array(nv * 3);
    // refine & normals
    var e = h * 0.25;
    for (var vi = 0; vi < nv; vi++) {
      var x = pos[vi * 3], y = pos[vi * 3 + 1], z = pos[vi * 3 + 2];
      var list = blockList(G, x, y, z), n = list.length;
      var gx = 0, gy = 0, gz = 0;
      for (var it = 0; it < 2; it++) {
        var d = evalModel(M, list, n, x, y, z);
        gx = evalModel(M, list, n, x + e, y, z) - evalModel(M, list, n, x - e, y, z);
        gy = evalModel(M, list, n, x, y + e, z) - evalModel(M, list, n, x, y - e, z);
        gz = evalModel(M, list, n, x, y, z + e) - evalModel(M, list, n, x, y, z - e);
        var gl = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1e-9;
        gx /= gl; gy /= gl; gz /= gl;
        if (it === 0) { var st = clamp(d, -h, h); x -= gx * st; y -= gy * st; z -= gz * st; }
      }
      pos[vi * 3] = x; pos[vi * 3 + 1] = y; pos[vi * 3 + 2] = z;
      nor[vi * 3] = gx; nor[vi * 3 + 1] = gy; nor[vi * 3 + 2] = gz;
    }
    // skin weights & info
    var nb = SK.bones.length, skI = new Uint16Array(nv * 4), skW = new Float32Array(nv * 4), info = new Float32Array(nv * 4);
    var wb = new Float32Array(nb), Kw = 7.0;
    // joints for crease coordinate
    var joints = [];
    SK.bones.forEach(function (b, bi) {
      if (b.parent < 0) return;
      var pb = SK.bones[b.parent];
      var ax = pb.finger === b.finger && pb.finger >= 0 ? nrm(add(pb.frame.z, b.frame.z)) : b.frame.z;
      joints.push({ o: b.frame.o, ax: ax, y: b.frame.y, r: b.r0, mcp: b.seg === 0 && b.finger > 0 });
    });
    // veins on the back of the hand (polylines in xz)
    var veins = [[[-0.010, 0.000], [-0.013, 0.030], [-0.016, 0.060], [-0.020, 0.080]], [[0.004, 0.000], [0.006, 0.028], [0.003, 0.055], [-0.001, 0.075]], [[0.018, 0.004], [0.016, 0.035], [0.022, 0.060]], [[-0.013, 0.030], [0.006, 0.040]]];
    function segD(px, pz, a, b) { var vx = b[0] - a[0], vz = b[1] - a[1], wx = px - a[0], wz = pz - a[1]; var t = clamp((wx * vx + wz * vz) / (vx * vx + vz * vz), 0, 1); var dx = wx - vx * t, dz = wz - vz * t; return Math.sqrt(dx * dx + dz * dz); }
    for (var vi = 0; vi < nv; vi++) {
      var x = pos[vi * 3], y = pos[vi * 3 + 1], z = pos[vi * 3 + 2];
      var list = blockList(G, x, y, z);
      wb.fill(0);
      for (var li = 0; li < list.length; li++) {
        var p = M.prims[list[li]]; primD(p, x, y, z); var nd = ND[0];
        var w = Math.exp(-Kw * nd * nd);
        if (p.t === 2 || (p.t === 0 && p.ra < 0.003)) w *= 0.25; // knuckle heads, tendons, folds: weak influence
        if (w > wb[p.bone]) wb[p.bone] = w;
      }
      // pick top 4
      var top = [-1, -1, -1, -1], tw = [0, 0, 0, 0];
      for (var b = 0; b < nb; b++) { var w = wb[b]; if (w <= tw[3]) continue; var s = 3; while (s > 0 && w > tw[s - 1]) { tw[s] = tw[s - 1]; top[s] = top[s - 1]; s--; } tw[s] = w; top[s] = b; }
      var sum = tw[0] + tw[1] + tw[2] + tw[3];
      if (sum < 1e-12) { top = [0, 0, 0, 0]; tw = [1, 0, 0, 0]; sum = 1; }
      for (var s = 0; s < 4; s++) { skI[vi * 4 + s] = top[s] < 0 ? 0 : top[s]; skW[vi * 4 + s] = tw[s] / sum; }
      // crease coordinate
      var best = 99, bestDorsal = 0, nx_ = nor[vi * 3], ny_ = nor[vi * 3 + 1], nz_ = nor[vi * 3 + 2];
      for (var ji = 0; ji < joints.length; ji++) {
        var J = joints[ji], dx = x - J.o[0], dy = y - J.o[1], dz = z - J.o[2];
        var t = dx * J.ax[0] + dy * J.ax[1] + dz * J.ax[2];
        if (Math.abs(t) > 0.007) continue;
        var rx = dx - J.ax[0] * t, ry = dy - J.ax[1] * t, rz = dz - J.ax[2] * t;
        if (Math.sqrt(rx * rx + ry * ry + rz * rz) > J.r * 1.5) continue;
        if (Math.abs(t * 1000) < Math.abs(best)) { best = t * 1000; bestDorsal = nx_ * J.y[0] + ny_ * J.y[1] + nz_ * J.y[2]; }
      }
      // dominant bone dorsal factor if no joint
      var db = SK.bones[top[0] < 0 ? 0 : top[0]];
      var dors = best < 98 ? bestDorsal : (nx_ * db.frame.y[0] + ny_ * db.frame.y[1] + nz_ * db.frame.y[2]);
      // redness: fingertips & palm side of fingers
      var red = 0;
      if (db.finger >= 0 && db.seg >= 0) {
        var fgr = SK.fingers[db.finger];
        var lz = dot(sub([x, y, z], db.frame.o), db.frame.z) / db.len;
        if (db === SK.bones[fgr.distal]) red = 0.35 + 0.65 * smooth(0.2, 1.1, lz);
        else red = 0.12;
        if (dors < 0) red += 0.15;
      }
      if (best < 98 && dors > 0) red += 0.35 * Math.exp(-best * best / 6);
      // veins
      var vm = 0;
      if (ny_ > 0.45 && db.finger < 1 && z > -0.01 && z < 0.085) {
        var md = 1;
        veins.forEach(function (pl) { for (var q = 0; q < pl.length - 1; q++) md = Math.min(md, segD(x, z, pl[q], pl[q + 1])); });
        vm = smooth(0.0026, 0.0004, md) * smooth(0.45, 0.8, ny_);
      }
      info[vi * 4] = best; info[vi * 4 + 1] = dors; info[vi * 4 + 2] = clamp(red, 0, 1); info[vi * 4 + 3] = vm;
    }
    // remove degenerate triangles & make index array
    var idx = G.idx;
    var t2 = performance.now();
    return { skeleton: SK, model: M, grid: G, pos: pos, nor: nor, idx: idx, skI: skI, skW: skW, info: info, nv: nv, ms: [t1 - t0, t2 - t1], evals: G.evals };
  }

  // finger-only SDF in bone-local frame (for nail projection)
  function fingerSDF(H, fi) {
    var M = H.model, g = fi + 1, list = [];
    M.prims.forEach(function (p, i) { if (p.g === g) list.push(i); });
    var arr = new Int32Array(list), sub_ = { prims: M.prims, ngroups: M.ngroups, gk: M.gk };
    return function (x, y, z) { return evalModel(sub_, arr, arr.length, x, y, z); };
  }
  function fullSDF(H) { var M = H.model, arr = new Int32Array(M.prims.map(function (p, i) { return i; })); return function (x, y, z) { return evalModel(M, arr, arr.length, x, y, z); }; }
  return { build: build, fingerSDF: fingerSDF, fullSDF: fullSDF, toWorld: toWorld, toLocal: toLocal, frameFrom: frameFrom };
})();


// ===== 11_hand3d.js =====
// =============================================================================
// Hand -> THREE.SkinnedMesh with bones + realistic skin material
// =============================================================================
var GLSL_NOISE = [
  'float ppHash3(vec3 p){ p = fract(p*0.3183099+vec3(.1,.2,.3)); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }',
  'float ppNoise3(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);',
  ' return mix(mix(mix(ppHash3(i),ppHash3(i+vec3(1,0,0)),f.x),mix(ppHash3(i+vec3(0,1,0)),ppHash3(i+vec3(1,1,0)),f.x),f.y),',
  '  mix(mix(ppHash3(i+vec3(0,0,1)),ppHash3(i+vec3(1,0,1)),f.x),mix(ppHash3(i+vec3(0,1,1)),ppHash3(i+vec3(1,1,1)),f.x),f.y),f.z); }',
  'float ppHash2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }',
  'vec2 ppHash22(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }',
  'float ppNoise2(vec2 x){ vec2 i=floor(x); vec2 f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(ppHash2(i),ppHash2(i+vec2(1,0)),f.x),mix(ppHash2(i+vec2(0,1)),ppHash2(i+vec2(1,1)),f.x),f.y); }',
  'vec3 ppPerturb(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float fd){',
  ' vec3 vSigmaX = dFdx(surf_pos); vec3 vSigmaY = dFdy(surf_pos); vec3 vN = surf_norm;',
  ' vec3 R1 = cross(vSigmaY, vN); vec3 R2 = cross(vN, vSigmaX); float fDet = dot(vSigmaX, R1) * fd;',
  ' vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2); return normalize(abs(fDet) * surf_norm - vGrad); }'
].join('\n');

var SKIN_TONES = ['#f6d3bd', '#efc2a6', '#e7b393', '#dba17f', '#c98c66', '#a9704d', '#87543a', '#f3cdb8'];

function makeSkinMaterial(opt) {
  opt = opt || {};
  var U = {
    uSkin: { value: new THREE.Color(opt.skin || '#efc2a6') },
    uAge: { value: opt.age || 0 },
    uGray: { value: 0 },
    uMoles: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] },
    uKeyDir: { value: new THREE.Vector3(0.3, 1, 0.4).normalize() },
    uKeyCol: { value: new THREE.Color(1, 0.95, 0.9) },
    uStitch: { value: 0 },
    uBumpK: { value: 1.0 }
  };
  var m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.52, metalness: 0, clearcoat: 0.08, clearcoatRoughness: 0.55, skinning: true });
  m.userData.U = U;
  m.onBeforeCompile = function (sh) {
    for (var k in U) sh.uniforms[k] = U[k];
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aInfo;\nvarying vec4 vInfo;\nvarying vec3 vRest;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvInfo = aInfo; vRest = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vInfo; varying vec3 vRest;\nuniform vec3 uSkin; uniform float uAge; uniform float uGray; uniform vec4 uMoles[4]; uniform vec3 uKeyDir; uniform vec3 uKeyCol; uniform float uStitch; uniform float uBumpK;\n' + GLSL_NOISE + '\n' + [
        'float skinH(vec3 p){',
        ' float h = ppNoise3(p*2.6)*0.55 + ppNoise3(p*5.3)*0.3;',
        ' h *= 0.06;',
        ' float t = vInfo.x; float dors = vInfo.y;',
        ' if (abs(t) < 8.0) {',
        '  float n = ppNoise3(p*vec3(0.9,0.9,0.9));',
        '  if (dors > 0.0) { float fall = exp(-t*t/6.5); float w = sin(t*3.6 + n*3.0); h -= smoothstep(0.35,0.95,w)*fall*(0.22+uAge*0.25)*smoothstep(0.05,0.55,dors); }',
        '  else { float fall = exp(-t*t/0.6); h -= fall*0.35*smoothstep(-0.05,-0.5,dors); }',
        ' }',
        ' h += (ppNoise3(p*vec3(0.5,2.4,0.5))-0.5)*0.05*(0.4+uAge);',
        ' h += vInfo.w*0.22;',
        ' return h;',
        '}'].join('\n'))
      .replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'vec3 pmm = vRest*1000.0;',
        'vec3 sc = uSkin;',
        'float mott = ppNoise3(pmm*0.18);',
        'sc *= 0.93 + 0.1*mott;',
        'sc = mix(sc, sc*vec3(1.06,0.80,0.78), vInfo.z*0.55);',
        'sc = mix(sc, sc*vec3(0.86,0.90,1.06), vInfo.w*0.45);',
        'if (abs(vInfo.x) < 4.0 && vInfo.y > 0.2) sc = mix(sc, sc*vec3(0.96,0.86,0.84), exp(-vInfo.x*vInfo.x/5.0)*0.45);',
        'for (int i=0;i<4;i++){ if (uMoles[i].w > 0.0) { float dm = length(vRest - uMoles[i].xyz); sc = mix(sc, vec3(0.30,0.19,0.15), smoothstep(uMoles[i].w, uMoles[i].w*0.45, dm)); } }',
        'float lum = dot(sc, vec3(0.3,0.55,0.15));',
        'sc = mix(sc, vec3(0.50,0.56,0.58)*lum*1.4, uGray);',
        'diffuseColor.rgb = sc;'
      ].join('\n'))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(0.50 + (ppNoise3(pmm*1.3)-0.5)*0.18 - vInfo.z*0.06 + uGray*0.15, 0.25, 0.9);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float hh = skinH(pmm) * 0.00042 * uBumpK; normal = ppPerturb(-vViewPosition, normal, vec2(dFdx(hh), dFdy(hh)), faceDirection); }')
      .replace('#include <lights_fragment_end>', [
        '#include <lights_fragment_end>',
        '{ vec3 Lv = normalize((viewMatrix*vec4(uKeyDir,0.0)).xyz); vec3 Vv = normalize(vViewPosition);',
        '  float nl = dot(normal, Lv);',
        '  float wrap = max(0.0, (nl + 0.6)/1.6) - max(0.0, nl);',
        '  float back = pow(max(0.0, dot(-normal, Lv)), 2.0)*(0.4+vInfo.z);',
        '  float rim = pow(1.0 - max(dot(geometryNormal, Vv),0.0), 3.0);',
        '  vec3 sss = vec3(1.0,0.32,0.22)*(1.0-uGray*0.8);',
        '  reflectedLight.directDiffuse += diffuseColor.rgb * sss * (wrap*0.55 + back*0.25) * uKeyCol;',
        '  reflectedLight.indirectDiffuse += diffuseColor.rgb * sss * rim * 0.22 * (0.6+vInfo.z);',
        '}'
      ].join('\n'));
  };
  return m;
}

// -----------------------------------------------------------------------------
var HAND_CACHE = {};
function handKey(P) { return JSON.stringify([P.len || 1, P.thick || 1, P.palm || 1, !!P.sixth, P.extraJoint || 0, !!P.longF, P.spread || 1, P.res || 0]); }
function buildHandGeometry(P) {
  var key = handKey(P);
  if (HAND_CACHE[key]) return HAND_CACHE[key];
  var H = HANDGEN.build(P);
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(H.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(H.nor, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(H.skI, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(H.skW, 4));
  g.setAttribute('aInfo', new THREE.BufferAttribute(H.info, 4));
  var idx = H.nv > 65535 ? new Uint32Array(H.idx) : new Uint16Array(H.idx);
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  var out = { H: H, geo: g };
  // keep cache small
  var keys = Object.keys(HAND_CACHE); if (keys.length > 3) { HAND_CACHE[keys[0]].geo.dispose(); delete HAND_CACHE[keys[0]]; }
  HAND_CACHE[key] = out;
  return out;
}

// frame -> quaternion
function frameQuat(f) { var m = new THREE.Matrix4().makeBasis(new THREE.Vector3().fromArray(f.x), new THREE.Vector3().fromArray(f.y), new THREE.Vector3().fromArray(f.z)); return new THREE.Quaternion().setFromRotationMatrix(m); }

function createHand(P) {
  P = P || {};
  var built = buildHandGeometry(P), H = built.H, SK = H.skeleton;
  var group = new THREE.Group(); group.name = 'hand';
  var bones = [];
  SK.bones.forEach(function (b, i) {
    var bone = new THREE.Bone(); bone.name = b.name;
    bone.userData.def = b;
    bones.push(bone);
  });
  // set local transforms
  SK.bones.forEach(function (b, i) {
    var bone = bones[i], wq = frameQuat(b.frame), wp = new THREE.Vector3().fromArray(b.frame.o);
    if (b.parent < 0) { bone.position.copy(wp); bone.quaternion.copy(wq); group.add(bone); }
    else {
      var pb = SK.bones[b.parent], pq = frameQuat(pb.frame), pp = new THREE.Vector3().fromArray(pb.frame.o);
      var inv = pq.clone().invert();
      bone.position.copy(wp.clone().sub(pp).applyQuaternion(inv));
      bone.quaternion.copy(inv.multiply(wq));
      bones[b.parent].add(bone);
    }
    bone.userData.restQ = bone.quaternion.clone();
    bone.userData.restP = bone.position.clone();
  });
  var mat = makeSkinMaterial({ skin: P.skin, age: P.age });
  var mesh = new THREE.SkinnedMesh(built.geo, mat);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  group.add(mesh);
  group.updateMatrixWorld(true);
  var skel = new THREE.Skeleton(bones);
  mesh.bind(skel);
  var hand = { group: group, mesh: mesh, bones: bones, skel: skel, H: H, P: P, mat: mat, fingers: SK.fingers, nails: [], pose: {} };
  // moles
  if (P.moles) P.moles.forEach(function (m, i) { if (i < 4) mat.userData.U.uMoles.value[i].set(m[0], m[1], m[2], m[3] || 0.0011); });
  return hand;
}

// ---- posing ------------------------------------------------------------------
// pose = { curl:[5], spread:0, thumbOut:0, wave:0 } values in radians added on rest
var _qa, _ax;
function applyHandPose(hand, pose) {
  if (!_qa) { _qa = new THREE.Quaternion(); _ax = new THREE.Vector3(); }
  var SK = hand.H.skeleton;
  hand.bones.forEach(function (bone, i) {
    var d = SK.bones[i];
    bone.quaternion.copy(bone.userData.restQ);
    bone.position.copy(bone.userData.restP);
    if (d.finger < 0) return;
    var fi = d.finger, curl = (pose.curl && pose.curl[Math.min(fi, pose.curl.length - 1)]) || 0;
    var segW = d.seg === 0 ? 0.9 : d.seg === 1 ? 1.1 : 0.8;
    if (d.finger === 0) segW = d.seg === 0 ? 0.25 : 0.7;
    var ang = curl * segW;
    if (pose.extra && pose.extra[i]) ang += pose.extra[i];
    if (ang) { _qa.setFromAxisAngle(_ax.set(1, 0, 0), ang); bone.quaternion.multiply(_qa); }
    if (d.seg === 0 && pose.spread) { var sp = (fi - 2.5) * -0.08 * pose.spread; if (fi === 0) sp = -0.25 * pose.spread; _qa.setFromAxisAngle(_ax.set(0, 1, 0), sp); bone.quaternion.premultiply(_qa); }
    if (pose.stretch && d.seg >= 0 && d.finger > 0) bone.scale.set(1, 1, pose.stretch); else bone.scale.set(1, 1, 1);
  });
}


// ===== 12_nails.js =====
// =============================================================================
// Nails: geometry conforming to the fingertip, shapes, paint canvases, material
// Canvas space: x across the nail (left->right), y from the cuticle side (top) to the tip (bottom)
// =============================================================================
var NAIL_SHAPES = [
  { id: 'square', name: 'スクエア' }, { id: 'squoval', name: 'スクエアオフ' }, { id: 'round', name: 'ラウンド' },
  { id: 'oval', name: 'オーバル' }, { id: 'almond', name: 'アーモンド' }, { id: 'point', name: 'ポイント' }
];
var NAIL_CW = 160;          // canvas width (px)
var NAIL_MAXFREE = 0.013;   // max free edge length (m)

function shapeHalfWidth(type, s, Ln, Lbed, bodyW) {
  // half-width at distance s from cuticle, nail total length Ln
  var base = bodyW * (0.80 + 0.20 * smooth(0, 0.32 * Lbed, s));
  if (s > Lbed) base *= 1 - 0.05 * Math.min(1, (s - Lbed) / 0.01);
  var e = Ln - s; if (e <= 0) return type === 'square' || type === 'squoval' ? 0 : 0;
  var a, t;
  switch (type) {
    case 'square': a = 0.00055; if (e < a) return (base - a) + Math.sqrt(Math.max(0, a * a - (a - e) * (a - e))); return base;
    case 'squoval': a = base * 0.38; if (e < a) return (base - a) + Math.sqrt(Math.max(0, a * a - (a - e) * (a - e))); return base;
    case 'round': a = base; if (e < a) return Math.sqrt(Math.max(0, a * a - (a - e) * (a - e))); return base;
    case 'oval': a = Math.min(base * 1.7, Ln * 0.6); if (e < a) { t = (a - e) / a; return base * Math.sqrt(Math.max(0, 1 - t * t)); } return base;
    case 'almond': a = Math.min(base * 2.6, Ln * 0.62); if (e < a) { t = (a - e) / a; return base * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.1))) * (1 - 0.12 * t); } return base;
    case 'point': a = Math.min(base * 3.6, Ln * 0.7); if (e < a) { t = (a - e) / a; return base * Math.pow(Math.max(0, 1 - Math.pow(t, 1.25)), 0.85); } return base;
  }
  return base;
}

// ---- per-finger surface heightmap (distal-bone local frame) -------------------
function nailHeightMap(hand, fi) {
  var fg = hand.fingers[fi], d = hand.H.skeleton.bones[fg.distal];
  var sdf = HANDGEN.fingerSDF(hand.H, fi);
  var nl = fg.nail, L3 = d.len, r3 = d.r1;
  var zb = L3 + r3 * 0.42;
  var Wc = nl.hw + 0.0033, zA = nl.zc - 0.0045, zE = zb + NAIL_MAXFREE + 0.001;
  var step = 0.0002, nx = Math.ceil(2 * Wc / step) + 1, nz = Math.ceil((zE - zA) / step) + 1;
  var Hm = new Float32Array(nx * nz), hit = new Uint8Array(nx * nz);
  var f = d.frame, top = nl.yTop + 0.006;
  for (var k = 0; k < nz; k++) {
    var z = zA + k * step;
    for (var i = 0; i < nx; i++) {
      var x = -Wc + i * step, y = top, ok = 0;
      for (var it = 0; it < 48; it++) {
        var w = HANDGEN.toWorld(f, [x, y, z]);
        var dd = sdf(w[0], w[1], w[2]);
        if (dd < 0.00003) { ok = 1; break; }
        y -= Math.max(dd * 0.9, 0.00004);
        if (y < -r3 * 0.6) break;
      }
      Hm[i + k * nx] = y; hit[i + k * nx] = ok;
    }
  }
  return { nx: nx, nz: nz, step: step, Wc: Wc, zA: zA, zE: zE, zb: zb, zc: nl.zc, hw: nl.hw, H: Hm, hit: hit, yTop: nl.yTop };
}
function hmSample(hm, x, z) {
  var fx = (x + hm.Wc) / hm.step, fz = (z - hm.zA) / hm.step;
  var i = clamp(Math.floor(fx), 0, hm.nx - 2), k = clamp(Math.floor(fz), 0, hm.nz - 2), tx = clamp(fx - i, 0, 1), tz = clamp(fz - k, 0, 1);
  var a = hm.H[i + k * hm.nx], b = hm.H[i + 1 + k * hm.nx], c = hm.H[i + (k + 1) * hm.nx], d = hm.H[i + 1 + (k + 1) * hm.nx];
  return lerp(lerp(a, b, tx), lerp(c, d, tx), tz);
}
function hmHit(hm, x, z) { var i = clamp(Math.round((x + hm.Wc) / hm.step), 0, hm.nx - 1), k = clamp(Math.round((z - hm.zA) / hm.step), 0, hm.nz - 1); return hm.hit[i + k * hm.nx]; }
// height of the nail plate (follows the bed, then extends straight from the hyponychium)
function plateY(hm, x, z) {
  var zb = hm.zb;
  if (z <= zb) return hmSample(hm, x, Math.min(z, zb));
  var y0 = hmSample(hm, x, zb), y1 = hmSample(hm, x, zb - 0.0012);
  var slope = clamp((y0 - y1) / 0.0012, -0.30, 0.04);
  var dz = z - zb;
  return y0 + slope * dz - 1.2 * dz * dz;
}

// ---- nail object -------------------------------------------------------------
function createNail(hand, fi) {
  var hm = nailHeightMap(hand, fi);
  var Lc = hm.zE - hm.zA, Wd = 2 * hm.Wc;
  var W = NAIL_CW, H = Math.round(clamp(W * Lc / Wd, 280, 440));
  var n = {
    hand: hand, fi: fi, hm: hm, W: W, H: H, ppmX: W / (Wd * 1000), ppmY: H / (Lc * 1000), mmW: Wd * 1000, mmH: Lc * 1000,
    col: mkCanvas(W, H), fx: mkCanvas(W, H), cov: mkCanvas(W, H), mask: mkCanvas(W, H),
    shape: { type: 'round', len: 0.0015 }, prevShape: null, morph: 1,
    p: { cuticle: 1, oil: 0, wet: 0, cured: 0, glitType: 0, glitCol: '#ffffff', chromeType: 0, magCol: '#ffffff', magPos: [0.5, 0.5], magDir: 0, magSet: 0, shiftCol: '#7fd6ff' },
    parts: [], dirty: { col: true, fx: true, cov: true }
  };
  n.ppm = (n.ppmX + n.ppmY) / 2;
  n.gCol = n.col.getContext('2d'); n.gFx = n.fx.getContext('2d'); n.gCov = n.cov.getContext('2d'); n.gMask = n.mask.getContext('2d');
  n.texCol = toTex(n.col, { aniso: 4 }); n.texFx = toTex(n.fx, { srgb: false }); n.texCov = toTex(n.cov, { srgb: false });
  n.texFx.premultiplyAlpha = false; n.texCov.premultiplyAlpha = false;
  // v of cuticle / hyponychium in canvas units
  n.vZc = (hm.zc - hm.zA) / Lc; n.vZb = (hm.zb - hm.zA) / Lc;
  n.texMask = toTex(n.mask, { srgb: false, nomip: true });
  n.mat = makeNailMaterial(n);
  n.decalMat = makeDecalMaterial(n);
  var bone = hand.bones[hand.fingers[fi].distal];
  n.bone = bone;
  n.group = new THREE.Group(); bone.add(n.group);
  // bone-local: our frame == bone local frame (bone rest quaternion is the frame) — so no transform needed
  buildDecalMesh(n);
  rebuildNailMesh(n);
  return n;
}
function nailLenNatural(n) { return n.hm.zb - n.hm.zc; }
// canvas coords helpers
function nailXZtoUV(n, x, z) { return [(x + n.hm.Wc) / (2 * n.hm.Wc), (z - n.hm.zA) / (n.hm.zE - n.hm.zA)]; }
function nailUVtoXZ(n, u, v) { return [u * 2 * n.hm.Wc - n.hm.Wc, n.hm.zA + v * (n.hm.zE - n.hm.zA)]; }

function nailOutline(n, sh) {
  // returns array of [x,z] (bone-local) around the nail
  var hm = n.hm, Lbed = hm.zb - hm.zc + 0.0002, Ln = Lbed + sh.len, bodyW = hm.hw;
  var pts = [], NS = 40;
  var type = sh.type;
  function hwAt(s) { var a = shapeHalfWidth(type, s, Ln, Lbed, bodyW); if (n.prevShape && n.morph < 1) a = lerp(shapeHalfWidth(n.prevShape.type, s, Ln, Lbed, bodyW), a, n.morph); return a; }
  for (var i = 0; i <= NS; i++) { var s = Ln * i / NS; var w = hwAt(s); pts.push([w, hm.zc - 0.0004 + s + 0.0018 * (1 - i / NS) * 0]); }
  return { hwAt: hwAt, Ln: Ln, Lbed: Lbed };
}

function rebuildNailMesh(n) {
  var sh = n.shape, O = nailOutline(n, sh), hm = n.hm;
  var NU = 13, NV = 30, Ln = O.Ln;
  var top = [], uvs = [], side = [];
  var thick = 0.00042, lift = 0.00022;
  function vS(j) { var t = j / NV; return Ln * (1 - Math.pow(1 - t, 1.25)); } // denser near the tip
  var rows = [];
  for (var j = 0; j <= NV; j++) {
    var s = vS(j), hw = O.hwAt(s), row = [];
    for (var i = 0; i <= NU; i++) {
      var u = (i / NU) * 2 - 1;
      var x = u * hw;
      var z = hm.zc - 0.0005 + s + 0.0019 * u * u * Math.pow(1 - s / Ln, 3);
      var y = plateY(hm, x, z) + lift;
      var tuck = 1 - smooth(0, 0.0013, s);
      y -= tuck * 0.0011;
      // C-curve sharpening toward the free edge on long nails
      if (z > hm.zb) y -= (z - hm.zb) * 0.06 * u * u;
      row.push([x, y, z]);
    }
    rows.push(row);
  }
  var P = [], UV = [], S = [], I = [], NU2 = [];
  var curJ = 0, curI = 0;
  function pushV(p, s_) { var uv = nailXZtoUV(n, p[0], p[2]); P.push(p[0], p[1], p[2]); UV.push(uv[0], 1 - uv[1]); S.push(s_); NU2.push((curI / NU) * 2 - 1, vS(curJ) / Ln); return P.length / 3 - 1; }
  // top
  var tIdx = [];
  for (var j = 0; j <= NV; j++) { tIdx.push([]); for (var i = 0; i <= NU; i++) { curJ = j; curI = i; tIdx[j].push(pushV(rows[j][i], 1)); } }
  for (var j = 0; j < NV; j++) for (var i = 0; i < NU; i++) { var a = tIdx[j][i], b = tIdx[j][i + 1], c = tIdx[j + 1][i + 1], d = tIdx[j + 1][i]; I.push(a, d, b, b, d, c); }
  // bottom (offset down)
  var bIdx = [];
  for (var j = 0; j <= NV; j++) { bIdx.push([]); for (var i = 0; i <= NU; i++) { curJ = j; curI = i; var p = rows[j][i]; bIdx[j].push(pushV([p[0] * 0.985, p[1] - thick, p[2] - 0.0001], 0)); } }
  for (var j = 0; j < NV; j++) for (var i = 0; i < NU; i++) { var a = bIdx[j][i], b = bIdx[j][i + 1], c = bIdx[j + 1][i + 1], d = bIdx[j + 1][i]; I.push(a, b, d, b, c, d); }
  // rim (sides + tip)
  var ring = [];
  for (var j = 0; j <= NV; j++) ring.push([j, NU]);
  for (var i = NU - 1; i >= 0; i--) ring.push([NV, i]);
  for (var j = NV - 1; j >= 0; j--) ring.push([j, 0]);
  for (var r = 0; r < ring.length - 1; r++) {
    var A = ring[r], B = ring[r + 1];
    curJ = A[0]; curI = A[1];
    var t0 = pushV(rows[A[0]][A[1]], 0.5), t1 = pushV(rows[B[0]][B[1]], 0.5);
    var pa = rows[A[0]][A[1]], pb = rows[B[0]][B[1]];
    var b0 = pushV([pa[0] * 0.985, pa[1] - thick, pa[2] - 0.0001], 0.5), b1 = pushV([pb[0] * 0.985, pb[1] - thick, pb[2] - 0.0001], 0.5);
    I.push(t0, b0, t1, t1, b0, b1);
  }
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(S, 1));
  g.setAttribute('aNU', new THREE.Float32BufferAttribute(NU2, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  if (n.mesh) { n.mesh.geometry.dispose(); n.mesh.geometry = g; }
  else { n.mesh = new THREE.Mesh(g, n.mat); n.mesh.receiveShadow = true; n.mesh.castShadow = true; n.mesh.userData.nail = n; n.group.add(n.mesh); }
  n.outline = O;
  drawNailMask(n);
}

function drawNailMask(n) {
  var g = n.gMask, W = n.W, H = n.H, O = n.outline, hm = n.hm;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#fff'; g.beginPath();
  var NS = 48, pts = [];
  for (var i = 0; i <= NS; i++) { var s = O.Ln * i / NS; pts.push([O.hwAt(s), hm.zc - 0.0005 + s]); }
  function P(x, z) { var uv = nailXZtoUV(n, x, z); return [uv[0] * W, uv[1] * H]; }
  for (var i = 0; i <= NS; i++) { var q = P(pts[i][0], pts[i][1] + 0.0019 * Math.pow(1 - i / NS, 3)); if (i === 0) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); }
  for (var i = NS; i >= 0; i--) { var q = P(-pts[i][0], pts[i][1] + 0.0019 * Math.pow(1 - i / NS, 3)); g.lineTo(q[0], q[1]); }
  // cuticle arc (center slightly further back)
  var hw0 = O.hwAt(0);
  for (var i = 0; i <= 16; i++) { var u = -1 + 2 * i / 16; var q = P(u * hw0, hm.zc - 0.0005 + 0.0019 * u * u); g.lineTo(q[0], q[1]); }
  g.closePath(); g.fill();
  n.maskData = g.getImageData(0, 0, W, H).data;
  if (n.texMask) n.texMask.needsUpdate = true;
  // bounding box in canvas px
  var p0 = P(-hm.hw, hm.zc - 0.0005), p1 = P(hm.hw, hm.zc - 0.0005 + O.Ln);
  n.nailBox = [p0[0], p0[1], p1[0], p1[1]];
  n.areaPx = 0; for (var k = 3; k < n.maskData.length; k += 4) if (n.maskData[k] > 127) n.areaPx++;
}
function nailMaskAt(n, x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= n.W || y >= n.H) return 0; return n.maskData[(x + y * n.W) * 4 + 3] / 255; }

// ---- skin decal (overflow paint on skin) + invisible paint proxy --------------
function buildDecalMesh(n) {
  var hm = n.hm, NX = 30, NZ = Math.round(30 * (hm.zE - hm.zA) / (2 * hm.Wc));
  var P = [], UV = [], A = [], valid = [];
  for (var k = 0; k <= NZ; k++) for (var i = 0; i <= NX; i++) {
    var u = i / NX, v = k / NZ, x = -hm.Wc + u * 2 * hm.Wc, z = hm.zA + v * (hm.zE - hm.zA);
    var ok = hmHit(hm, x, z) && z < hm.zb + 0.0012;
    var y = ok ? hmSample(hm, x, z) + 0.00012 : plateY(hm, clamp(x, -hm.hw, hm.hw), Math.max(z, hm.zA)) + 0.0003;
    P.push(x, y, z); UV.push(u, 1 - v); A.push(ok ? 1 : 0); valid.push(ok);
  }
  var Iall = [], Ival = [];
  for (var k = 0; k < NZ; k++) for (var i = 0; i < NX; i++) {
    var a = i + k * (NX + 1), b = a + 1, c = a + NX + 2, d = a + NX + 1;
    Iall.push(a, d, b, b, d, c);
    if (valid[a] && valid[b] && valid[c] && valid[d]) Ival.push(a, d, b, b, d, c);
  }
  var pos = new THREE.Float32BufferAttribute(P, 3), uv = new THREE.Float32BufferAttribute(UV, 2);
  var gD = new THREE.BufferGeometry(); gD.setAttribute('position', pos); gD.setAttribute('uv', uv); gD.setAttribute('aValid', new THREE.Float32BufferAttribute(A, 1)); gD.setIndex(Ival); gD.computeVertexNormals();
  var gP = new THREE.BufferGeometry(); gP.setAttribute('position', pos.clone()); gP.setAttribute('uv', uv.clone()); gP.setIndex(Iall); gP.computeBoundingSphere();
  n.decal = new THREE.Mesh(gD, n.decalMat); n.decal.renderOrder = 2; n.group.add(n.decal);
  var pm = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
  n.proxy = new THREE.Mesh(gP, pm); n.proxy.userData.nail = n; n.group.add(n.proxy);
}

// ---- materials -----------------------------------------------------------------
var NAIL_SHARED = null;
function nailShared() {
  if (!NAIL_SHARED) NAIL_SHARED = { uTime: { value: 0 }, uKeyDir: { value: new THREE.Vector3(0.3, 1, 0.4).normalize() }, uFillDir: { value: new THREE.Vector3(-0.6, 0.4, -0.3).normalize() }, uFace: { value: null } };
  return NAIL_SHARED;
}
function makeNailMaterial(n) {
  var S = nailShared();
  var U = {
    tFx: { value: n.texFx }, tCov: { value: n.texCov },
    uMm: { value: new THREE.Vector2(n.mmW, n.mmH) },
    uZb: { value: n.vZb }, uZc: { value: n.vZc },
    uCuticle: { value: 1 }, uOil: { value: 0 }, uWet: { value: 0 },
    uBed: { value: new THREE.Color('#e9a9a6') }, uDark: { value: 0 },
    uGlitCol: { value: new THREE.Color('#ffffff') }, uGlitType: { value: 0 },
    uChromeType: { value: 0 }, uMagCol: { value: new THREE.Color('#ffffff') }, uMagPos: { value: new THREE.Vector2(0.5, 0.5) }, uMagDir: { value: 0 }, uMagSet: { value: 0 },
    uShiftCol: { value: new THREE.Color('#7fd6ff') },
    uFaceAmt: { value: 0 }, uBleed: { value: 0 }, uUnder: { value: 0 }, uUnderPos: { value: new THREE.Vector2(0.5, 0.5) }, uTeeth: { value: 0 }, uLift: { value: 0 }, uHi: { value: 0 }
  };
  var m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.05, map: n.texCol });
  m.userData.U = U;
  m.onBeforeCompile = function (sh) {
    for (var k in U) sh.uniforms[k] = U[k];
    sh.uniforms.uTime = S.uTime; sh.uniforms.uKeyDir = S.uKeyDir; sh.uniforms.uFillDir = S.uFillDir; sh.uniforms.uFace = S.uFace;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aSide; attribute vec2 aNU; varying float vSide; varying vec2 vNU; uniform float uLift; uniform float uZb;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSide = aSide; vNU = aNU;\n{ float vv = 1.0 - uv.y; transformed.y += uLift * smoothstep(uZb - 0.12, uZb + 0.05, vv) * 0.0022; }');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NAIL_FRAG_PARS)
      .replace('#include <map_fragment>', NAIL_FRAG_MAP)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = nRough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = nMetal;')
      .replace('#include <normal_fragment_maps>', NAIL_FRAG_NORMAL)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = nCC; material.clearcoatRoughness = max(nCCR, 0.03);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + NAIL_FRAG_EMIT);
  };
  m.customProgramCacheKey = function () { return 'pp-nail'; };
  return m;
}
var NAIL_FRAG_PARS = [
  'varying float vSide; varying vec2 vNU;',
  'uniform sampler2D tFx; uniform sampler2D tCov; uniform sampler2D uFace;',
  'uniform vec2 uMm; uniform float uZb; uniform float uZc; uniform float uCuticle; uniform float uOil; uniform float uWet;',
  'uniform vec3 uBed; uniform float uDark; uniform vec3 uGlitCol; uniform float uGlitType; uniform float uChromeType;',
  'uniform vec3 uMagCol; uniform vec2 uMagPos; uniform float uMagDir; uniform float uMagSet; uniform vec3 uShiftCol;',
  'uniform float uFaceAmt; uniform float uBleed; uniform float uUnder; uniform vec2 uUnderPos; uniform float uTeeth; uniform float uHi;',
  'uniform float uTime; uniform vec3 uKeyDir; uniform vec3 uFillDir;',
  GLSL_NOISE,
  'vec3 ppRainbow(float t){ return 0.55 + 0.45*cos(6.2831*(vec3(0.0,0.33,0.67)+t)); }',
  'float nRough; float nMetal; float nCC; float nCCR; vec3 nEmit; float nGlit; vec3 nGlitCol; vec3 nGlitTilt; float nChrome; float nMag; float nShift; float hProc;'
].join('\n');
var NAIL_FRAG_MAP = [
  'vec2 cuv = vec2(vUv.x, 1.0 - vUv.y);',
  'vec4 pc = texture2D(map, vUv); pc = mapTexelToLinear(pc);',
  'vec4 fxs = texture2D(tFx, vUv); vec4 cvs = texture2D(tCov, vUv);',
  'float vv = cuv.y;',
  'float bed = smoothstep(uZb + 0.004, uZb - 0.006, vv);',
  'vec3 nat = mix(vec3(0.93,0.90,0.84), uBed, bed);',
  'float lx = (cuv.x - 0.5)*2.0;',
  'float lun = smoothstep(uZc + 0.075, uZc + 0.035, vv + lx*lx*0.06);',
  'nat = mix(nat, vec3(0.95,0.86,0.84), lun*0.55*bed);',
  'nat = mix(nat, uBed*1.08, smoothstep(uZb - 0.03, uZb, vv)*bed*0.35);',
  'nat *= 0.975 + 0.035*sin(cuv.x*uMm.x*6.0 + ppNoise2(cuv*vec2(20.0,3.0))*2.0);',
  'float cutF = smoothstep(uZc + 0.045, uZc + 0.005, vv) * uCuticle;',
  'nat = mix(nat, vec3(0.90,0.76,0.72), cutF*0.75);',
  'nat = mix(nat, vec3(0.04,0.02,0.02), uDark*bed);',
  'if (vSide < 0.75) nat = mix(vec3(0.92,0.88,0.82), nat, 0.5);',
  'float pa = pc.a * step(0.25, vSide);',
  'vec3 col = mix(nat, pc.rgb, pa);',
  // red bleed anomaly
  'float bl = smoothstep(0.0, 0.25, uBleed*1.35 - vv*1.1 + (ppNoise2(cuv*vec2(16.0,9.0))-0.5)*0.45 + (ppNoise2(cuv*vec2(40.0,30.0))-0.5)*0.12);',
  'col = mix(col, vec3(0.32,0.012,0.02), bl*step(0.01,uBleed));',
  // under-nail thing
  'float ub = smoothstep(0.16, 0.0, length((cuv - uUnderPos)*vec2(1.0,1.6))) * uUnder;',
  'col *= 1.0 - ub*0.8;',
  // color shift (偏光)
  'nShift = cvs.a;',
  // chrome / aurora powder
  'nChrome = fxs.b;',
  'nMag = fxs.a;',
  'nGlit = 0.0;',
  // glitter flakes
  '{ vec2 pm = cuv*uMm; float gs = uGlitType < 0.5 ? 0.17 : (uGlitType < 1.5 ? 0.46 : 0.8);',
  '  vec2 gc = floor(pm/gs); vec2 gf = fract(pm/gs); vec2 rn = ppHash22(gc);',
  '  float present = step(rn.x, fxs.g*0.92);',
  '  vec2 ctr = 0.3 + 0.4*ppHash22(gc+7.31);',
  '  vec2 dd = gf - ctr; float ang = rn.y*6.283; vec2 rd = vec2(cos(ang)*dd.x - sin(ang)*dd.y, sin(ang)*dd.x + cos(ang)*dd.y);',
  '  float shp = uGlitType < 0.5 ? length(dd) : (uGlitType < 1.5 ? max(abs(rd.x),abs(rd.y))*1.15 : (abs(rd.x)*0.8+abs(rd.y)*1.3));',
  '  float rr = uGlitType < 1.5 ? 0.30 : 0.40;',
  '  nGlit = present * smoothstep(rr, rr*0.82, shp) * step(0.25, vSide);',
  '  vec2 tl = ppHash22(gc+3.17)*2.0-1.0; nGlitTilt = vec3(tl*0.85, 0.0);',
  '  float hue = ppHash2(gc+1.7);',
  '  nGlitCol = uGlitType < 0.5 ? uGlitCol : (uGlitType < 1.5 ? mix(uGlitCol, ppRainbow(hue), 0.75) : mix(vec3(0.85,0.9,1.0), ppRainbow(hue*0.6+0.4), 0.6));',
  '}',
  'col = mix(col, nGlitCol*0.45, nGlit*0.85);',
  'col = mix(col, col*0.75, nMag*0.25);',
  // teeth anomaly
  'col = mix(col, vec3(0.86,0.78,0.58)*(0.85+0.15*sin(cuv.x*uMm.x*5.0)), uTeeth);',
  'float ao = smoothstep(0.0, 0.07, vNU.y) * mix(1.0, smoothstep(1.0, 0.82, abs(vNU.x)), bed*0.8);',
  'col *= mix(0.55, 1.0, ao);',
  'diffuseColor.rgb = col;',
  // roughness / metal / coat
  'float topG = cvs.g, matte = cvs.b;',
  'nRough = mix(0.34, 0.20, pa);',
  'nRough = mix(nRough, 0.05, uWet*pa);',
  'nRough = mix(nRough, 0.035, topG);',
  'nRough = mix(nRough, 0.62, matte);',
  'nRough = mix(nRough, 0.05, nChrome*(1.0-matte*0.6));',
  'nRough = mix(nRough, 0.16, nGlit);',
  'nRough = mix(nRough, 0.38, uTeeth);',
  'nRough = mix(nRough, 0.12, bl);',
  'nMetal = clamp(nChrome*0.95 + nGlit*0.6, 0.0, 1.0);',
  'nCC = mix(0.25, 0.7, pa); nCC = mix(nCC, 1.0, max(topG, uWet*pa)); nCC *= 1.0 - matte; nCC = mix(nCC, 1.0, bl);',
  'nCCR = mix(0.12, 0.03, max(topG, uWet)); nCCR = mix(nCCR, 0.2, 1.0 - pa);',
  'hProc = 0.0;',
  'if (uWet > 0.01) hProc += (ppNoise2(cuv*uMm*0.7 + vec2(uTime*0.05, uTime*0.03)) - 0.5) * 0.06 * uWet * pa;',
  'hProc += ub*0.6;',
  'hProc += uTeeth*sin(cuv.x*uMm.x*5.0)*0.25;',
  'if (nChrome > 0.01) { float nv0 = 0.0; }'
].join('\n');
var NAIL_FRAG_NORMAL = [
  '#include <normal_fragment_maps>',
  '{ vec2 dSTdx = dFdx(vUv); vec2 dSTdy = dFdy(vUv);',
  '  float H0 = texture2D(tFx, vUv).r;',
  '  float dBx = texture2D(tFx, vUv + dSTdx).r - H0; float dBy = texture2D(tFx, vUv + dSTdy).r - H0;',
  '  vec2 dh = vec2(dBx, dBy) * 0.00028 + vec2(dFdx(hProc), dFdy(hProc)) * 0.0003;',
  '  normal = ppPerturb(-vViewPosition, normal, dh, faceDirection); }',
  'vec3 Vv = normalize(vViewPosition);',
  'float NdV = clamp(dot(normal, Vv), 0.0, 1.0);',
  // chrome & aurora tint the specular colour through diffuseColor (metal)
  'if (nChrome > 0.01) {',
  '  vec3 chromeC = uChromeType < 0.5 ? vec3(0.96,0.96,0.98) : (uChromeType < 1.5 ? vec3(1.0,0.80,0.42) : mix(vec3(0.95), ppRainbow(NdV*1.3 + cuv.y*0.5 + cuv.x*0.3), 0.6));',
  '  if (uChromeType > 1.5) chromeC = mix(chromeC, diffuseColor.rgb*1.4 + 0.25, 0.35);',
  '  diffuseColor.rgb = mix(diffuseColor.rgb, chromeC, nChrome);',
  '}',
  'if (nShift > 0.01) diffuseColor.rgb = mix(diffuseColor.rgb, uShiftCol, nShift*pow(1.0 - NdV, 0.9)*0.95);'
].join('\n');
var NAIL_FRAG_EMIT = [
  '{ vec3 Lv = normalize((viewMatrix*vec4(uKeyDir,0.0)).xyz); vec3 Lf = normalize((viewMatrix*vec4(uFillDir,0.0)).xyz);',
  '  if (nGlit > 0.01) {',
  '    vec3 fn = normalize(normal + nGlitTilt);',
  '    vec3 rf = reflect(-Vv, fn);',
  '    float sp = pow(max(dot(rf, Lv), 0.0), 60.0)*3.0 + pow(max(dot(rf, Lf), 0.0), 40.0)*1.2 + pow(max(rf.y,0.0),12.0)*0.25;',
  '    reflectedLight.directSpecular += nGlitCol * sp * nGlit * 2.2;',
  '  }',
  '  if (nMag > 0.01) {',
  '    vec2 dir = vec2(cos(uMagDir), sin(uMagDir)); vec2 perp = vec2(-dir.y, dir.x);',
  '    vec2 d = (cuv - uMagPos) * vec2(uMm.x, uMm.y);',
  '    float shift = dot(Vv.xy, perp)*3.5;',
  '    float dist = dot(d, perp) + shift;',
  '    float wdt = mix(9.0, 1.6, uMagSet);',
  '    float band = exp(-dist*dist/(wdt*wdt));',
  '    float sp2 = step(0.55, ppHash2(floor(cuv*uMm*14.0)));',
  '    vec3 mc = uMagCol * band * nMag * mix(0.35, 1.25, uMagSet) * (0.65 + 0.35*sp2) * (0.5 + 0.8*pow(max(dot(reflect(-Vv,normal),Lv),0.0),2.0) + 0.4);',
  '    reflectedLight.directSpecular += mc;',
  '  }',
  '  if (uFaceAmt > 0.01) { vec3 rv = reflect(-Vv, normal); vec2 fu = 0.5 + rv.xy*vec2(0.55,0.65); vec3 fc = texture2D(uFace, fu).rgb; fc = fc*fc; reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, fc*1.4, uFaceAmt*max(nChrome, 0.35)); }',
  '  if (uOil > 0.01) { float oz = smoothstep(uZc + 0.08, uZc - 0.02, vv); reflectedLight.directSpecular += vec3(1.0,0.95,0.85) * pow(max(dot(reflect(-Vv,normal),Lv),0.0),30.0)*oz*uOil*0.8; }',
  '  if (uHi > 0.0) reflectedLight.indirectDiffuse += vec3(1.0,0.7,0.85)*uHi*0.25;',
  '}'
].join('\n');

function makeDecalMaterial(n) {
  var m = new THREE.MeshPhysicalMaterial({ map: n.texCol, transparent: true, roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  var MU = { tMask: { value: n.texMask } };
  m.onBeforeCompile = function (sh) {
    sh.uniforms.tMask = MU.tMask;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aValid; varying float vValid;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvValid = aValid;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vValid; uniform sampler2D tMask;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= smoothstep(0.6, 1.0, vValid) * (1.0 - texture2D(tMask, vUv).a);');
  };
  m.customProgramCacheKey = function () { return 'pp-decal'; };
  return m;
}

// ---- sync canvases & params to GPU ------------------------------------------------
function nailSync(n) {
  if (n.dirty.col) { n.texCol.needsUpdate = true; n.dirty.col = false; }
  if (n.dirty.fx) { n.texFx.needsUpdate = true; n.dirty.fx = false; }
  if (n.dirty.cov) { n.texCov.needsUpdate = true; n.dirty.cov = false; }
  var U = n.mat.userData.U, p = n.p;
  U.uCuticle.value = p.cuticle; U.uOil.value = p.oil; U.uWet.value = p.wet;
  U.uGlitType.value = p.glitType; U.uGlitCol.value.set(p.glitCol); U.uChromeType.value = p.chromeType;
  U.uMagCol.value.set(p.magCol); U.uMagPos.value.set(p.magPos[0], p.magPos[1]); U.uMagDir.value = p.magDir; U.uMagSet.value = p.magSet;
  U.uShiftCol.value.set(p.shiftCol);
}
function nailClear(n) {
  n.gCol.clearRect(0, 0, n.W, n.H); n.gFx.clearRect(0, 0, n.W, n.H); n.gCov.clearRect(0, 0, n.W, n.H);
  n.dirty.col = n.dirty.fx = n.dirty.cov = true;
}
function addNailsToHand(hand) {
  hand.nails = hand.fingers.map(function (f, i) { return createNail(hand, i); });
  return hand.nails;
}


// ===== 99_main.js =====
// temporary hand preview harness
var RENDER = {};
function boot() {
  setupPage();
  loadThree(function () {
    var r = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(innerWidth, innerHeight);
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.physicallyCorrectLights = false;
    CANVAS_HOST.appendChild(r.domElement);
    var scene = new THREE.Scene(); scene.background = new THREE.Color('#2a2430');
    var cam = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.01, 20);
    var hemi = new THREE.HemisphereLight(0xfff4f2, 0x8a6f72, 0.35); scene.add(hemi);
    var key = new THREE.DirectionalLight(0xfff2e8, 1.1); key.position.set(0.25, 0.9, 0.35); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); var sc = key.shadow.camera; sc.left = sc.bottom = -0.15; sc.right = sc.top = 0.15; sc.near = 0.1; sc.far = 3; key.shadow.bias = -0.0005; key.shadow.radius = 3; scene.add(key);
    var fill = new THREE.DirectionalLight(0xffd6e4, 0.45); fill.position.set(-0.6, 0.3, -0.2); scene.add(fill);
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#3b3440', roughness: 0.9 })); floor.rotation.x = -PI / 2; floor.position.y = -0.034; floor.receiveShadow = true; scene.add(floor);
    var t0 = performance.now();
    var P = { skin: '#efc2a6' };
    try { var q = new URLSearchParams(location.search); if (q.get('six')) P.sixth = true; if (q.get('long')) P.longF = true; if (q.get('ej')) P.extraJoint = +q.get('ej'); } catch (e) { }
    var hand = createHand(P); scene.add(hand.group);
    addNailsToHand(hand); hand.nails.forEach(function(n){ n.shape.len = 0.003; rebuildNailMesh(n); n.gCol.fillStyle='rgba(240,120,160,0.95)'; n.gCol.fillRect(0,0,n.W,n.H*0.62); n.gFx.fillStyle='rgba(0,140,0,255)'; n.gFx.fillRect(0,n.H*0.35,n.W,n.H*0.3); n.dirty.col=n.dirty.fx=true; nailSync(n); });
    var testS = new URLSearchParams(location.search).get('still');
    var genMs = performance.now() - t0;
    RENDER = { r: r, scene: scene, cam: cam, hand: hand };
    RENDER.draw = function(){ frame(); return 1; };
    var view = { yaw: 0, pitch: 0.95, dist: 0.30, tx: 0.0, ty: 0.0, tz: 0.075 };
    RENDER.view = view;
    function frame() {
      if (!testS) requestAnimationFrame(frame);
      cam.position.set(view.tx + Math.sin(view.yaw) * Math.cos(view.pitch) * view.dist, view.ty + Math.sin(view.pitch) * view.dist, view.tz + Math.cos(view.yaw) * Math.cos(view.pitch) * view.dist);
      cam.lookAt(view.tx, view.ty, view.tz);
      r.render(scene, cam);
      if (testS) RENDER.stillDone = (RENDER.stillDone||0)+1;
    }
    frame();
    window.__ppReady = true; window.__ppGen = genMs;
  });
}
if (TEST) window.__ppEval = function (c) { return eval(c); };
boot();


})();
