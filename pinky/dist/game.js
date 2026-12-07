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


// ===== 02_data.js =====
// =============================================================================
// Game data: polish colors, stickers, parts, tools, shop
// =============================================================================
// type: cream | sheer | glitter | neon | shift | magnet
function P_(id, name, hex, type, extra) { var o = { id: id, name: name, hex: hex, type: type || 'cream' }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
var POLISH = [
  // pastel
  P_('p01', 'さくらミルク', '#F6C6D0'), P_('p02', 'いちごみるく', '#F4A9BC'), P_('p03', 'ももいろ', '#F7B5A8'), P_('p04', 'ラベンダー', '#CDB8E6'), P_('p05', 'ふじいろ', '#B9A5D9'),
  P_('p06', 'ミントソーダ', '#A8E0CF'), P_('p07', 'ペパーミント', '#8ED3BA'), P_('p08', 'ソーダ水', '#A9D6EE'), P_('p09', 'そらいろ', '#B8D8F2'), P_('p10', 'レモンシャーベット', '#F8EBA0'),
  P_('p11', 'バニラ', '#F7EEDC'), P_('p12', 'ピーチ', '#F8C9A6'), P_('p13', 'アプリコット', '#F5B98B'), P_('p14', 'ライラック', '#D6B4DE'), P_('p15', 'ピスタチオ', '#CFE3B0'),
  // vivid
  P_('v01', 'ルビーレッド', '#C8102E'), P_('v02', 'いちごジャム', '#E0284F'), P_('v03', 'フューシャ', '#E23D8B'), P_('v04', 'オレンジ', '#F2752B'), P_('v05', 'ひまわり', '#F5C518'), P_('v06', 'グリーン', '#2DA66A'),
  P_('v07', 'エメラルド', '#0F8C6E'), P_('v08', 'コバルト', '#1F5FC4'), P_('v09', 'ロイヤルパープル', '#6B2FA3'), P_('v10', 'ターコイズ', '#1BB3B0'), P_('v11', 'ローズピンク', '#E8578A'), P_('v12', 'コーラル', '#F2706A'),
  // muted
  P_('m01', 'モーヴ', '#B88A97'), P_('m02', 'ダスティローズ', '#C99A9E'), P_('m03', 'グレージュ', '#B5A99E'), P_('m04', 'ミルクティー', '#C9AE95'), P_('m05', 'モカ', '#8C6A57'), P_('m06', 'オリーブ', '#8A8C5E'),
  P_('m07', 'セージ', '#9DAF98'), P_('m08', 'スモーキーブルー', '#8EA1B4'), P_('m09', 'くすみラベンダー', '#A99BB5'), P_('m10', 'テラコッタ', '#B8644A'), P_('m11', 'ボルドー', '#6E1E2E'), P_('m12', 'チョコレート', '#4E3027'),
  // basics
  P_('b01', 'ホワイト', '#FAFAF7'), P_('b02', 'ミルキーホワイト', '#F1ECE6'), P_('b03', 'ヌードベージュ', '#E6C7B2'), P_('b04', 'ピンクベージュ', '#E8BFB4'), P_('b05', 'グレー', '#9A9A9E'), P_('b06', 'チャコール', '#3A3A40'), P_('b07', 'ブラック', '#141416'), P_('b08', 'ネイビー', '#1E2A4A'),
  // sheer
  P_('s01', 'シアーピンク', '#F5C2CC', 'sheer'), P_('s02', 'シアーベージュ', '#EBCDBB', 'sheer'), P_('s03', 'シアーラベンダー', '#DCC8EC', 'sheer'), P_('s04', 'シアーミント', '#CBEBDF', 'sheer'), P_('s05', 'シアーオレンジ', '#F8CDB0', 'sheer'), P_('s06', 'クリアピンク', '#FBE3E8', 'sheer'),
  // glitter
  P_('g01', 'シルバーラメ', '#D9D9DE', 'glitter', { glit: '#F2F4FA', gt: 0 }), P_('g02', 'ゴールドラメ', '#E6C27A', 'glitter', { glit: '#FFD98A', gt: 0 }), P_('g03', 'ピンクラメ', '#F3B6CB', 'glitter', { glit: '#FFC4DC', gt: 0 }),
  P_('g04', 'ホロラメ', '#E8E8F0', 'glitter', { glit: '#FFFFFF', gt: 1 }), P_('g05', 'ブルーラメ', '#9EC2EE', 'glitter', { glit: '#BFE0FF', gt: 0 }), P_('g06', 'パープルラメ', '#C6A8E6', 'glitter', { glit: '#E2C8FF', gt: 0 }), P_('g07', 'ローズゴールド', '#E9B8A6', 'glitter', { glit: '#FFD0B8', gt: 0 }),
  // ---- shop packs ----
  P_('n01', 'ネオンピンク', '#FF2E93', 'neon', { pack: 'neon' }), P_('n02', 'ネオンイエロー', '#E8FF2E', 'neon', { pack: 'neon' }), P_('n03', 'ネオングリーン', '#39FF7A', 'neon', { pack: 'neon' }),
  P_('n04', 'ネオンオレンジ', '#FF7A1A', 'neon', { pack: 'neon' }), P_('n05', 'ネオンブルー', '#2EC8FF', 'neon', { pack: 'neon' }), P_('n06', 'ネオンパープル', '#B44DFF', 'neon', { pack: 'neon' }),
  P_('h01', 'オーロラピンク', '#F6D0E0', 'shift', { shift: '#9FD8FF', pack: 'shift' }), P_('h02', 'マーメイド', '#7FD1C8', 'shift', { shift: '#B48CFF', pack: 'shift' }), P_('h03', 'ユニコーン', '#EEE6FF', 'shift', { shift: '#FFB3D9', pack: 'shift' }),
  P_('h04', 'ギャラクシー', '#3A2E6E', 'shift', { shift: '#3FE0D0', pack: 'shift' }), P_('h05', 'オパール', '#F5F2EE', 'shift', { shift: '#F7B7D0', pack: 'shift' }), P_('h06', 'ビートル', '#1E3A2E', 'shift', { shift: '#7A4AE0', pack: 'shift' }),
  P_('c01', 'キャッツアイ・ゴールド', '#3A2A20', 'magnet', { mag: '#FFD69A', pack: 'magnet' }), P_('c02', 'キャッツアイ・シルバー', '#2A2A36', 'magnet', { mag: '#E8EEFF', pack: 'magnet' }), P_('c03', 'ピンクキャット', '#7A2A48', 'magnet', { mag: '#FFB0D0', pack: 'magnet' }),
  P_('c04', 'ブルームーン', '#14223E', 'magnet', { mag: '#8FD3FF', pack: 'magnet' }), P_('c05', 'グリーンガーネット', '#16352A', 'magnet', { mag: '#9AF0C0', pack: 'magnet' }), P_('c06', 'ミルキーマグ', '#E8DCE6', 'magnet', { mag: '#FFFFFF', pack: 'magnet' }),
  P_('j01', 'ジェリーレッド', '#E0475A', 'sheer', { pack: 'jelly' }), P_('j02', 'ジェリーブルー', '#6AA8E8', 'sheer', { pack: 'jelly' }), P_('j03', 'ジェリーグリーン', '#7BD3A0', 'sheer', { pack: 'jelly' }),
  P_('j04', 'ジェリーパープル', '#A98AE0', 'sheer', { pack: 'jelly' }), P_('j05', 'ジェリーイエロー', '#F3D66B', 'sheer', { pack: 'jelly' }), P_('j06', 'アンバー', '#C9782A', 'sheer', { pack: 'jelly' }),
  P_('k01', 'ローズブラウン', '#9C5F5A', 'cream', { pack: 'smoky' }), P_('k02', 'ダークモーヴ', '#7E5468', 'cream', { pack: 'smoky' }), P_('k03', 'カーキ', '#6E6A4A', 'cream', { pack: 'smoky' }),
  P_('k04', 'スレート', '#5C6A78', 'cream', { pack: 'smoky' }), P_('k05', 'ピーチベージュ', '#E3B9A0', 'cream', { pack: 'smoky' }), P_('k06', 'ミルクココア', '#A98A7A', 'cream', { pack: 'smoky' }),
  P_('l01', 'グリッターレッド', '#C8283F', 'glitter', { glit: '#FF5A70', gt: 0, pack: 'glit2' }), P_('l02', 'グリッターグリーン', '#2E9A68', 'glitter', { glit: '#6CF0A8', gt: 0, pack: 'glit2' }), P_('l03', 'スターダスト', '#1E2A4A', 'glitter', { glit: '#FFFFFF', gt: 1, pack: 'glit2' }),
  P_('l04', 'シャンパン', '#EAD9B8', 'glitter', { glit: '#FFE7B0', gt: 0, pack: 'glit2' }), P_('l05', 'オーロラフレーク', '#F4F0F8', 'glitter', { glit: '#FFFFFF', gt: 2, pack: 'glit2' }), P_('l06', 'ムーンストーン', '#E6ECF2', 'glitter', { glit: '#F0F8FF', gt: 1, pack: 'glit2' }),
  P_('q01', 'チェリーブロッサム', '#F9D3DD', 'cream', { pack: 'milk' }), P_('q02', 'ミルクラベンダー', '#E3D6F2', 'cream', { pack: 'milk' }), P_('q03', 'あわミント', '#D3F0E6', 'cream', { pack: 'milk' }), P_('q04', 'クリームイエロー', '#FBF1C4', 'cream', { pack: 'milk' }),
  P_('q05', 'ベビーブルー', '#CFE6F7', 'cream', { pack: 'milk' }), P_('q06', 'ミルクピーチ', '#FBD9C6', 'cream', { pack: 'milk' }), P_('q07', 'ストロベリーミルク', '#F7BFD0', 'cream', { pack: 'milk' }), P_('q08', 'ホイップホワイト', '#FFF9F2', 'cream', { pack: 'milk' })
];
var POLISH_BY_ID = {}; POLISH.forEach(function (p) { POLISH_BY_ID[p.id] = p; });
var COAT_K = { cream: 0.62, sheer: 0.26, glitter: 0.30, neon: 0.6, shift: 0.58, magnet: 0.66 };

var STICKERS = [
  { id: 'heart', name: 'ハート' }, { id: 'star', name: 'ほし' }, { id: 'ribbon', name: 'リボン' }, { id: 'cherry', name: 'さくらんぼ' }, { id: 'flower', name: 'おはな' }, { id: 'sparkle', name: 'キラキラ' },
  { id: 'bear', name: 'くま', pack: 'stk2' }, { id: 'cake', name: 'ケーキ', pack: 'stk2' }, { id: 'strawberry', name: 'いちご', pack: 'stk2' }, { id: 'crown', name: 'ティアラ', pack: 'stk2' },
  { id: 'moon', name: 'つき', pack: 'stk3' }, { id: 'butterfly', name: 'ちょうちょ', pack: 'stk3' }, { id: 'cloud', name: 'くも', pack: 'stk3' }, { id: 'note', name: 'おんぷ', pack: 'stk3' }, { id: 'clover', name: 'クローバー', pack: 'stk3' }, { id: 'paw', name: 'にくきゅう', pack: 'stk3' }
];
var PARTS = [
  { id: 'st_clear', name: 'ストーン（クリア）', kind: 'stone', cut: 'round', color: '#ffffff', size: 1.9 },
  { id: 'st_pink', name: 'ストーン（ピンク）', kind: 'stone', cut: 'round', color: '#ff8fb8', size: 1.9 },
  { id: 'pearl_w', name: 'パール（白）', kind: 'pearl', color: '#fbf6ef', size: 2.0 },
  { id: 'stud_g', name: 'スタッズ（ゴールド）', kind: 'stud', shape: 'round', color: '#e8c06a', size: 1.6 },
  { id: 'st_ab', name: 'ストーン（オーロラ）', kind: 'stone', cut: 'round', color: '#e8f0ff', ab: true, size: 2.2, pack: 'stone2' },
  { id: 'st_blue', name: 'ストーン（ブルー）', kind: 'stone', cut: 'round', color: '#6fb6ff', size: 1.9, pack: 'stone2' },
  { id: 'st_mq', name: 'マーキス', kind: 'stone', cut: 'marquise', color: '#ffffff', size: 3.2, pack: 'stone2' },
  { id: 'st_tear', name: 'しずく', kind: 'stone', cut: 'tear', color: '#ffd1e4', size: 2.8, pack: 'stone2' },
  { id: 'st_sq', name: 'スクエア', kind: 'stone', cut: 'square', color: '#d9f5ff', size: 2.4, pack: 'stone2' },
  { id: 'pearl_s', name: 'パール（小）', kind: 'pearl', color: '#fbf6ef', size: 1.2, pack: 'pearl2' },
  { id: 'pearl_p', name: 'パール（ピンク）', kind: 'pearl', color: '#f8d8de', size: 2.0, pack: 'pearl2' },
  { id: 'pearl_g', name: 'パール（ゴールド）', kind: 'pearl', color: '#f0dcae', size: 2.0, pack: 'pearl2' },
  { id: 'stud_s', name: 'スタッズ（シルバー）', kind: 'stud', shape: 'round', color: '#d8dde4', size: 1.6, pack: 'stud2' },
  { id: 'stud_star', name: 'スタッズ（ほし）', kind: 'stud', shape: 'star', color: '#e8c06a', size: 2.4, pack: 'stud2' },
  { id: 'stud_heart', name: 'スタッズ（ハート）', kind: 'stud', shape: 'heart', color: '#e8c06a', size: 2.4, pack: 'stud2' },
  { id: 'ribbon', name: '3Dリボン', kind: 'ribbon', color: '#ffb6cf', size: 4.2, pack: 'p3d' },
  { id: 'bear', name: '3Dくま', kind: 'bear', color: '#d9a679', size: 4.2, pack: 'p3d' },
  { id: 'flower', name: '3Dおはな', kind: 'flower', color: '#fff4f8', size: 4.0, pack: 'p3d' }
];
var PARTS_BY_ID = {}; PARTS.forEach(function (p) { PARTS_BY_ID[p.id] = p; });

// art tools (id -> {name, unlock pack or null})
var ART_TOOLS = [
  { id: 'sponge', name: 'グラデ' }, { id: 'french', name: 'フレンチ' }, { id: 'glitter', name: 'ラメ' }, { id: 'fine', name: '細筆' }, { id: 'dot', name: 'ドット' }, { id: 'draw', name: '手描き' }, { id: 'sticker', name: 'シール' },
  { id: 'magnet', name: 'マグネット', pack: 'magnet' }, { id: 'mirror', name: 'ミラー', pack: 'powder' }, { id: 'aurora', name: 'オーロラ', pack: 'powder' },
  { id: 'ink', name: 'ニュアンス', pack: 'nuance' }, { id: 'marble', name: 'マーブル', pack: 'nuance' }, { id: 'tortoise', name: 'べっ甲', pack: 'tortoise' }, { id: 'stone', name: '天然石', pack: 'tortoise' }
];

var SHOP = [
  { id: 'neon', name: 'ネオンカラー 6色', price: 6000, cat: 'color', desc: '目立つ！光る！夏の主役' },
  { id: 'milk', name: 'ぷっくりパステル 8色', price: 6000, cat: 'color', desc: 'ミルキーでやさしい色' },
  { id: 'smoky', name: 'くすみカラー 6色', price: 6000, cat: 'color', desc: '大人っぽいニュアンス色' },
  { id: 'jelly', name: 'ジェリーカラー 6色', price: 5000, cat: 'color', desc: 'ぷるんと透ける色' },
  { id: 'magnet', name: 'マグネットネイル 6色＋磁石', price: 9000, cat: 'color', desc: '光の帯が動く！' },
  { id: 'shift', name: '偏光カラー 6色', price: 9000, cat: 'color', desc: '見る角度で色が変わる' },
  { id: 'glit2', name: 'ラメポリッシュ 6色', price: 7000, cat: 'color', desc: 'オーロラフレーク入り' },
  { id: 'powder', name: 'ミラー＆オーロラパウダー', price: 9000, cat: 'tool', desc: 'こすって鏡みたいに' },
  { id: 'nuance', name: 'ニュアンス＆マーブル', price: 7000, cat: 'tool', desc: 'インクでにじみアート' },
  { id: 'tortoise', name: 'べっ甲＆天然石', price: 7000, cat: 'tool', desc: '大人のアート' },
  { id: 'stk2', name: 'シール：スイーツ', price: 3000, cat: 'sticker', desc: 'くま・ケーキ・いちご・ティアラ' },
  { id: 'stk3', name: 'シール：ゆめかわ', price: 3000, cat: 'sticker', desc: 'つき・ちょうちょ・くも ほか' },
  { id: 'stone2', name: 'ストーンセット', price: 6000, cat: 'parts', desc: 'オーロラ・マーキス・しずく' },
  { id: 'pearl2', name: 'パールセット', price: 4000, cat: 'parts', desc: '小粒・ピンク・ゴールド' },
  { id: 'stud2', name: 'スタッズセット', price: 4000, cat: 'parts', desc: 'シルバー・ほし・ハート' },
  { id: 'p3d', name: '3Dパーツ', price: 8000, cat: 'parts', desc: 'リボン・くま・おはな' },
  { id: 'i_plant', name: '内装：おおきな観葉植物', price: 5000, cat: 'interior', desc: 'お店がいきいき' },
  { id: 'i_rug', name: '内装：ふわふわラグ', price: 4000, cat: 'interior', desc: 'ハートのラグ' },
  { id: 'i_lamp', name: '内装：シャンデリア', price: 12000, cat: 'interior', desc: 'きらきらの照明' },
  { id: 'i_neon', name: '内装：ハートのネオン', price: 8000, cat: 'interior', desc: 'もうひとつのネオン' },
  { id: 'i_flower', name: '内装：おはなのブーケ', price: 3000, cat: 'interior', desc: 'テーブルに花を' },
  { id: 'i_doll', name: '内装：ミルルのぬいぐるみ', price: 6000, cat: 'interior', desc: 'ずっといっしょ♡' }
];
var SHOP_BY_ID = {}; SHOP.forEach(function (s) { SHOP_BY_ID[s.id] = s; });


// ===== 04_css.js =====
// =============================================================================
// Style rules (single table). Colors: milk pink / deep pink / mint / cream / gold / plum
// =============================================================================
var STYLE = {
  pink: '#F9DDE3', pinkD: '#E8879F', pinkDD: '#C9637E', mint: '#9ED9C6', mintD: '#5FB59C', cream: '#FFF7EE', gold: '#CFAE6B', plum: '#5B3A44', night: '#1C1826',
  red: '#8E1F2B', teal: '#2E5654',
  fontUI: '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", system-ui, sans-serif', fontHand: '"Klee One", "Yomogi", "Zen Maru Gothic", sans-serif', fontMirur: '"Yomogi", "Klee One", sans-serif', fontLogo: '"Pacifico", "Zen Maru Gothic", cursive', fontNum: '"Quicksand", "Zen Maru Gothic", sans-serif'
};
var CSS_TEXT = [
  'html.pp-lock,body.pp-lock{margin:0;padding:0;overflow:hidden;height:100%;background:#1c1826;overscroll-behavior:none;}',
  '#pp-root{position:fixed;left:0;top:0;right:0;bottom:0;width:100%;height:100%;background:#1c1826;overflow:hidden;z-index:2147480000;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;font-family:' + STYLE.fontUI + ';color:#5b3a44;-webkit-text-size-adjust:100%;}',
  '#pp-root *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}',
  '#pp-canvas{position:absolute;inset:0;}#pp-canvas canvas{display:block;width:100%;height:100%;touch-action:none;}',
  '#pp-ui{position:absolute;inset:0;pointer-events:none;}',
  '.pp-band{position:absolute;left:0;right:0;pointer-events:none;}',
  '.pp-auto{pointer-events:auto;}',
  // ---- buttons ----
  '.pp-btn{pointer-events:auto;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 18px;border:2px solid #fff;border-radius:22px;font:700 15px ' + STYLE.fontUI + ';color:#fff;letter-spacing:.04em;cursor:pointer;',
  'background:linear-gradient(180deg,#f7a9be 0%,#e8879f 55%,#d9718c 100%);box-shadow:0 3px 0 #c25d78,0 6px 14px rgba(91,58,68,.28),inset 0 2px 0 rgba(255,255,255,.55);text-shadow:0 1px 0 rgba(150,50,80,.35);position:relative;transition:transform .08s;}',
  '.pp-btn::after{content:"";position:absolute;left:12%;right:12%;top:3px;height:38%;border-radius:20px;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0));pointer-events:none;}',
  '.pp-btn:active,.pp-btn.pp-press{transform:translateY(2px) scale(.98);box-shadow:0 1px 0 #c25d78,0 3px 8px rgba(91,58,68,.25),inset 0 2px 0 rgba(255,255,255,.5);}',
  '.pp-btn.mint{background:linear-gradient(180deg,#bdeadb 0%,#9ed9c6 55%,#7fc8b0 100%);box-shadow:0 3px 0 #5fb59c,0 6px 14px rgba(46,86,84,.25),inset 0 2px 0 rgba(255,255,255,.6);color:#2e5654;text-shadow:0 1px 0 rgba(255,255,255,.5);}',
  '.pp-btn.cream{background:linear-gradient(180deg,#fffdf9 0%,#fff3e6 100%);box-shadow:0 3px 0 #e6cfb2,0 6px 14px rgba(91,58,68,.18),inset 0 2px 0 #fff;color:#5b3a44;text-shadow:none;border-color:#f3e3cf;}',
  '.pp-btn.gold{background:linear-gradient(180deg,#f3dfa8 0%,#cfae6b 100%);box-shadow:0 3px 0 #a88643,0 6px 14px rgba(91,58,68,.25),inset 0 2px 0 rgba(255,255,255,.6);color:#5b3a44;text-shadow:0 1px 0 rgba(255,255,255,.5);}',
  '.pp-btn.dark{background:linear-gradient(180deg,#4a3442,#2a1d26);box-shadow:0 3px 0 #120b10,0 6px 14px rgba(0,0,0,.4);color:#f9dde3;border-color:#6a4a5a;text-shadow:none;}',
  '.pp-btn.small{min-height:36px;padding:0 12px;font-size:13px;border-radius:18px;}',
  '.pp-btn.big{min-height:54px;font-size:18px;padding:0 26px;border-radius:27px;}',
  '.pp-btn[disabled],.pp-btn.off{filter:grayscale(.7) brightness(.95);opacity:.55;pointer-events:none;}',
  '.pp-ibtn{pointer-events:auto;width:44px;height:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;border:2px solid #fff;background:radial-gradient(circle at 35% 30%,#fffdfa,#fbe9ee 60%,#f3cfd9);box-shadow:0 3px 0 #e3b3c2,0 5px 12px rgba(91,58,68,.25);color:#c9637e;cursor:pointer;position:relative;}',
  '.pp-ibtn:active{transform:translateY(2px);box-shadow:0 1px 0 #e3b3c2,0 3px 8px rgba(91,58,68,.2);}',
  '.pp-ibtn svg{width:24px;height:24px;}.pp-ibtn.sm{width:38px;height:38px;}.pp-ibtn.sm svg{width:20px;height:20px;}',
  '.pp-ibtn.off{opacity:.45;pointer-events:none;}',
  '.pp-ibtn .pp-badge{position:absolute;right:-4px;top:-4px;min-width:18px;height:18px;border-radius:9px;background:#e8879f;color:#fff;font:700 11px ' + STYLE.fontNum + ';display:flex;align-items:center;justify-content:center;border:2px solid #fff;}',
  // ---- paper goods ----
  '.pp-paper{background:#fffaf3;border-radius:14px;box-shadow:0 2px 0 #ead9c4,0 8px 24px rgba(40,20,30,.28);position:relative;}',
  '.pp-paper.lined{background-image:repeating-linear-gradient(180deg,transparent 0 27px,rgba(207,174,107,.28) 27px 28px);}',
  '.pp-paper.grid{background-image:linear-gradient(rgba(158,217,198,.25) 1px,transparent 1px),linear-gradient(90deg,rgba(158,217,198,.25) 1px,transparent 1px);background-size:14px 14px;}',
  '.pp-tape{position:absolute;width:74px;height:22px;top:-10px;left:50%;margin-left:-37px;transform:rotate(-3deg);background:repeating-linear-gradient(45deg,rgba(158,217,198,.85) 0 6px,rgba(190,235,220,.85) 6px 12px);box-shadow:0 1px 2px rgba(0,0,0,.12);}',
  '.pp-tape.pink{background:repeating-linear-gradient(45deg,rgba(244,169,188,.85) 0 6px,rgba(250,205,216,.85) 6px 12px);}',
  '.pp-goldline{border:1.5px solid #cfae6b;border-radius:10px;}',
  '.pp-hand{font-family:' + STYLE.fontHand + ';}',
  '.pp-mirurfont{font-family:' + STYLE.fontMirur + ';}',
  '.pp-num{font-family:' + STYLE.fontNum + ';font-weight:700;}',
  // ---- info band ----
  '#pp-info{display:flex;align-items:center;justify-content:space-between;padding:0 16px;}',
  '.pp-order{pointer-events:auto;display:flex;align-items:center;gap:8px;max-width:62%;height:44px;padding:4px 12px 4px 6px;border-radius:12px;background:#fffaf3;box-shadow:0 2px 0 #ead9c4,0 4px 12px rgba(40,20,30,.22);border:1.5px solid #f1dfc9;}',
  '.pp-order img,.pp-order canvas{width:34px;height:34px;border-radius:8px;object-fit:cover;flex:none;background:#f9dde3;}',
  '.pp-order .t{font:700 12px ' + STYLE.fontUI + ';line-height:1.25;color:#5b3a44;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;}',
  '.pp-clock{display:flex;align-items:center;gap:8px;}',
  '.pp-time{pointer-events:none;padding:4px 10px;border-radius:12px;background:rgba(255,250,243,.92);box-shadow:0 2px 8px rgba(40,20,30,.2);font:700 16px ' + STYLE.fontNum + ';color:#5b3a44;display:flex;flex-direction:column;align-items:center;line-height:1.05;}',
  '.pp-time small{font:700 10px ' + STYLE.fontUI + ';color:#c9637e;}',
  // ---- notice band ----
  '#pp-notice{display:flex;align-items:center;justify-content:center;padding:0 16px;gap:8px;}',
  '.pp-note{pointer-events:none;display:flex;align-items:center;gap:8px;max-width:100%;min-height:46px;padding:6px 12px 6px 6px;border-radius:16px;background:rgba(255,250,243,.95);box-shadow:0 3px 12px rgba(40,20,30,.25);border:1.5px solid #fff;animation:ppPop .35s cubic-bezier(.2,1.4,.4,1);}',
  '.pp-note .av{width:38px;height:38px;flex:none;border-radius:50%;background:#f9dde3 center/cover no-repeat;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.15);}',
  '.pp-note .tx{font:700 13px ' + STYLE.fontUI + ';line-height:1.35;color:#5b3a44;}',
  '.pp-note.mirur .tx{font-family:' + STYLE.fontMirur + ';font-weight:400;font-size:15px;}',
  '.pp-note.odd .tx{color:#8e1f2b;}',
  '.pp-note.phone{background:#2a2230;color:#fff;border-color:#4a3a48;}.pp-note.phone .tx{color:#f9dde3;}',
  '.pp-note .acts{display:flex;gap:6px;margin-left:4px;}',
  '.pp-choices{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;}',
  // ---- dialogue band ----
  '#pp-dialog{display:flex;align-items:flex-end;justify-content:center;padding:0 16px;}',
  '.pp-sub{pointer-events:none;width:100%;max-width:560px;min-height:44px;padding:8px 14px 9px;border-radius:14px;background:rgba(40,26,36,.72);color:#fff7ee;font:700 15px ' + STYLE.fontUI + ';line-height:1.45;box-shadow:0 4px 16px rgba(0,0,0,.25);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);position:relative;}',
  '.pp-sub .nm{display:inline-block;margin-right:8px;padding:0 8px;border-radius:8px;background:#e8879f;color:#fff;font-size:12px;line-height:20px;vertical-align:2px;}',
  '.pp-sub.odd{background:rgba(30,6,10,.82);color:#ffd9de;}.pp-sub.odd .nm{background:#8e1f2b;}',
  '.pp-sub.mirur .nm{background:#9ed9c6;color:#2e5654;}',
  // ---- tray ----
  '#pp-tray{pointer-events:auto;padding:0 10px;}',
  '.pp-trayin{background:linear-gradient(180deg,#fffaf3,#fff2e6);border-radius:20px 20px 16px 16px;box-shadow:0 -2px 0 #fff inset,0 6px 22px rgba(40,20,30,.35);border:1.5px solid #f1dfc9;overflow:hidden;}',
  '.pp-tabs{display:flex;gap:4px;padding:6px 6px 0;}',
  '.pp-tab{flex:1;height:34px;border-radius:12px 12px 0 0;display:flex;align-items:center;justify-content:center;gap:3px;font:700 12px ' + STYLE.fontUI + ';color:#b07a88;background:#f6e6dd;cursor:pointer;white-space:nowrap;}',
  '.pp-tab svg{width:16px;height:16px;flex:none;}',
  '.pp-tab.on{background:#fff;color:#c9637e;box-shadow:0 -2px 0 #e8879f inset;}',
  '.pp-tab.done::after{content:"";width:6px;height:6px;border-radius:3px;background:#5fb59c;margin-left:2px;}',
  '.pp-sub2{display:flex;gap:6px;padding:6px 8px 0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;}.pp-sub2::-webkit-scrollbar{display:none;}',
  '.pp-opt{flex:none;height:30px;padding:0 11px;border-radius:15px;border:1.5px solid #f1dfc9;background:#fff;font:700 12px ' + STYLE.fontUI + ';color:#8a5a68;display:flex;align-items:center;gap:4px;cursor:pointer;}',
  '.pp-opt.on{background:#e8879f;color:#fff;border-color:#e8879f;}',
  '.pp-opt svg{width:16px;height:16px;}',
  '.pp-items{display:flex;gap:6px;padding:8px 8px 8px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;}.pp-items::-webkit-scrollbar{display:none;}',
  '.pp-tool{flex:none;width:62px;height:66px;border-radius:14px;background:#fff;border:1.5px solid #f3e3d3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font:700 10.5px ' + STYLE.fontUI + ';color:#8a5a68;cursor:pointer;position:relative;}',
  '.pp-tool svg{width:28px;height:28px;color:#c9637e;}',
  '.pp-tool.on{border-color:#e8879f;background:#fff0f4;box-shadow:0 0 0 2px #e8879f inset;}',
  '.pp-tool.lock{opacity:.4;}',
  '.pp-tool .dot{position:absolute;right:5px;top:5px;width:8px;height:8px;border-radius:4px;background:#5fb59c;}',
  '.pp-bottle{flex:none;width:42px;height:66px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;cursor:pointer;position:relative;}',
  '.pp-bottle .cap{width:14px;height:20px;border-radius:4px 4px 2px 2px;background:linear-gradient(90deg,#e9dde0,#fff,#e2d4d8);box-shadow:0 1px 1px rgba(0,0,0,.15);}',
  '.pp-bottle .body{width:30px;height:32px;border-radius:9px 9px 11px 11px;box-shadow:inset -4px -3px 0 rgba(0,0,0,.12),inset 3px 3px 0 rgba(255,255,255,.45),0 2px 4px rgba(0,0,0,.18);position:relative;}',
  '.pp-bottle .body::after{content:"";position:absolute;left:5px;top:4px;width:5px;height:14px;border-radius:3px;background:rgba(255,255,255,.55);}',
  '.pp-bottle.on .body{box-shadow:0 0 0 3px #fff,0 0 0 5px #e8879f,inset -4px -3px 0 rgba(0,0,0,.12);}',
  '.pp-bottle .nm{position:absolute;bottom:-1px;left:-8px;right:-8px;text-align:center;font:700 9px ' + STYLE.fontUI + ';color:#8a5a68;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;}',
  '.pp-bottle.on .nm{opacity:1;}',
  '.pp-sw{flex:none;width:34px;height:34px;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.25);cursor:pointer;}',
  '.pp-sw.on{box-shadow:0 0 0 2px #e8879f,0 1px 4px rgba(0,0,0,.25);}',
  // ---- rail (inside hand zone) ----
  '.pp-rail{position:absolute;display:flex;flex-direction:column;gap:8px;pointer-events:none;}',
  '.pp-rail>*{pointer-events:auto;}',
  '.pp-navarrow{position:absolute;width:40px;height:56px;border-radius:20px;background:rgba(255,250,243,.82);display:flex;align-items:center;justify-content:center;color:#c9637e;pointer-events:auto;box-shadow:0 2px 10px rgba(0,0,0,.2);}',
  '.pp-navarrow svg{width:22px;height:22px;}',
  '.pp-step{position:absolute;left:50%;transform:translateX(-50%);padding:4px 12px;border-radius:12px;background:rgba(255,250,243,.9);font:700 12px ' + STYLE.fontUI + ';color:#8a5a68;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.18);white-space:nowrap;}',
  // ---- overlays / modals ----
  '.pp-ov{position:absolute;inset:0;pointer-events:auto;display:flex;flex-direction:column;align-items:center;animation:ppFade .25s ease-out;}',
  '.pp-ov.dim{background:rgba(28,24,38,.62);}',
  '.pp-panel{width:calc(100% - 32px);max-width:520px;padding:18px 16px 16px;}',
  '.pp-h{font:900 20px ' + STYLE.fontUI + ';color:#5b3a44;text-align:center;margin:2px 0 10px;letter-spacing:.06em;}',
  '.pp-h small{display:block;font:500 11px ' + STYLE.fontNum + ';color:#cfae6b;letter-spacing:.2em;}',
  '.pp-p{font:500 14px ' + STYLE.fontUI + ';line-height:1.7;color:#5b3a44;margin:6px 0;}',
  '.pp-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px;}',
  '.pp-scroll{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;}',
  '.pp-close{position:absolute;right:10px;top:10px;}',
  '.pp-list{display:flex;flex-direction:column;gap:8px;}',
  '.pp-item{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:#fff;border:1.5px solid #f3e3d3;font:700 14px ' + STYLE.fontUI + ';}',
  '.pp-item .r{margin-left:auto;}',
  '.pp-toast{position:absolute;left:50%;transform:translateX(-50%);padding:8px 16px;border-radius:16px;background:rgba(91,58,68,.92);color:#fff;font:700 14px ' + STYLE.fontUI + ';pointer-events:none;animation:ppPop .3s cubic-bezier(.2,1.4,.4,1);white-space:nowrap;box-shadow:0 4px 16px rgba(0,0,0,.25);z-index:50;}',
  '.pp-stars{display:flex;gap:4px;justify-content:center;}.pp-stars svg{width:30px;height:30px;}',
  '.pp-slider{width:100%;accent-color:#e8879f;pointer-events:auto;}',
  '.pp-seg{display:flex;border-radius:14px;overflow:hidden;border:1.5px solid #f1dfc9;}',
  '.pp-seg>div{flex:1;text-align:center;padding:8px 4px;font:700 13px ' + STYLE.fontUI + ';color:#8a5a68;background:#fff;cursor:pointer;}',
  '.pp-seg>div.on{background:#e8879f;color:#fff;}',
  '.pp-set{display:flex;flex-direction:column;gap:6px;margin:10px 0;}',
  '.pp-set label{font:700 13px ' + STYLE.fontUI + ';color:#8a5a68;}',
  '.pp-photo{max-width:100%;max-height:100%;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.45);-webkit-touch-callout:default !important;-webkit-user-select:auto;user-select:auto;pointer-events:auto;}',
  '.pp-allow-save{-webkit-touch-callout:default !important;touch-action:auto !important;}',
  '.pp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}',
  '.pp-thumb{aspect-ratio:1;border-radius:12px;background:#f9dde3 center/cover no-repeat;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.18);cursor:pointer;position:relative;}',
  '.pp-sticky{background:#fff7b8;box-shadow:0 2px 6px rgba(0,0,0,.15);padding:10px 12px;transform:rotate(-1.5deg);font-family:' + STYLE.fontHand + ';}',
  // notebook
  '.pp-note-page{background:#fbf5e8;background-image:repeating-linear-gradient(180deg,transparent 0 29px,rgba(120,150,200,.25) 29px 30px);border-radius:6px 12px 12px 6px;box-shadow:inset 14px 0 0 #f1e3cf,0 8px 26px rgba(0,0,0,.4);padding:18px 16px 18px 30px;font:600 16px/30px ' + STYLE.fontHand + ';color:#3b2a2e;position:relative;}',
  '.pp-note-page .rule{margin:0 0 8px;}',
  '.pp-note-page .rule.fake1{font-family:' + STYLE.fontMirur + ';color:#2b2f5e;}',
  '.pp-note-page .rule.fake2{color:#6b1d2b;font-weight:600;}',
  '.pp-note-page .rule.fake3{background:rgba(255,255,255,.75);box-shadow:0 0 0 2px rgba(255,255,255,.75);font-family:' + STYLE.fontUI + ';font-weight:500;letter-spacing:.02em;}',
  '.pp-note-page .rule.new::before{content:"";display:inline-block;width:8px;height:8px;border-radius:4px;background:#e8879f;margin-right:6px;vertical-align:2px;}',
  // logo
  '.pp-logo{font:400 44px ' + STYLE.fontLogo + ';color:#fff;text-shadow:0 0 6px #ff7fb5,0 0 18px #ff5fa2,0 0 36px rgba(255,95,162,.8);text-align:center;line-height:1.1;}',
  '.pp-logo small{display:block;font:900 15px ' + STYLE.fontUI + ';letter-spacing:.3em;color:#ffe3ea;text-shadow:0 0 8px rgba(255,95,162,.9);margin-top:6px;}',
  // anim
  '@keyframes ppPop{0%{transform:scale(.8);opacity:0}100%{transform:scale(1);opacity:1}}',
  '@keyframes ppFade{0%{opacity:0}100%{opacity:1}}',
  '@keyframes ppShake{0%,100%{transform:translate(0,0)}25%{transform:translate(-2px,1px)}50%{transform:translate(2px,-1px)}75%{transform:translate(-1px,-2px)}}',
  '@keyframes ppBlink{0%,100%{opacity:1}50%{opacity:.35}}',
  '@keyframes ppBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}',
  '@keyframes ppRing{0%,100%{transform:rotate(0)}20%{transform:rotate(-12deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(8deg)}}',
  '.pp-ring{animation:ppRing .5s infinite;}',
  '.pp-bob{animation:ppBob 2s ease-in-out infinite;}',
  // horror glitch on UI
  '#pp-ui.glitch .pp-paper,#pp-ui.glitch .pp-sub,#pp-ui.glitch .pp-note,#pp-ui.glitch .pp-trayin{animation:ppShake .12s infinite;filter:hue-rotate(-30deg) saturate(.6);}',
  '#pp-ui.glitch .pp-time{color:#8e1f2b;}',
  '#pp-ui.horror .pp-trayin{background:linear-gradient(180deg,#f3ece6,#e6dcd4);}',
  '.pp-skip{position:absolute;right:16px;padding:6px 14px;border-radius:14px;background:rgba(0,0,0,.45);color:#fff;font:700 12px ' + STYLE.fontUI + ';pointer-events:auto;border:1px solid rgba(255,255,255,.4);}'
].join('\n');


// ===== 05_icons.js =====
// =============================================================================
// Original SVG icon set (24x24, stroke = currentColor)
// =============================================================================
var ICON_P = {
  pause: '<rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor" stroke="none"/>',
  play: '<path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  next: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  undo: '<path d="M9 7L4.5 11.5 9 16"/><path d="M5 11.5h9a5 5 0 010 10h-3"/>',
  redo: '<path d="M15 7l4.5 4.5L15 16"/><path d="M19 11.5h-9a5 5 0 000 10h3"/>',
  overview: '<path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/><circle cx="12" cy="12" r="2.6"/>',
  swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeoff: '<path d="M3 3l18 18"/><path d="M6.5 7.5C4 9.3 2.5 12 2.5 12s3.5 6 9.5 6c1.6 0 3-.4 4.2-1M10 6.2c.6-.1 1.3-.2 2-.2 6 0 9.5 6 9.5 6s-.9 1.6-2.6 3.2"/>',
  phone: '<path d="M7 3.5h3l1.5 4-2 1.5a11 11 0 005.5 5.5l1.5-2 4 1.5v3a2 2 0 01-2 2A16 16 0 015 5.5a2 2 0 012-2z"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  file: '<path d="M6 19.5L18.5 7a2 2 0 00-2.8-2.8L3.5 16.5z"/><path d="M7.5 15.5l1 1M10 13l1 1M12.5 10.5l1 1"/>',
  pusher: '<path d="M4 20l9-9"/><path d="M13 11c1.5-3 4-5 7-5-1 3-3 5.5-6 7z"/>',
  brush: '<path d="M14 4l6 6-7 7-6-6z"/><path d="M7 11l-2.5 2.5c-1.5 1.5-1 4 1 6 2 2 4.5 2.5 6 1L14 18"/>',
  bottle: '<rect x="9" y="3" width="6" height="6" rx="1"/><path d="M8 9h8a2 2 0 012 2v7a3 3 0 01-3 3H9a3 3 0 01-3-3v-7a2 2 0 012-2z"/><path d="M9 13.5c2 1 4 1 6 0"/>',
  base: '<path d="M7 20c-1.7 0-2.5-1-2.5-2.5C4.5 13 9 8 12 3.5 15 8 19.5 13 19.5 17.5 19.5 19 18.7 20 17 20z"/><path d="M8.5 16.5c.5 1 1.5 1.5 3 1.5"/>',
  top: '<path d="M12 3.5c3 4.5 6.5 8 6.5 11.5a6.5 6.5 0 01-13 0C5.5 11.5 9 8 12 3.5z"/><path d="M9 14.5a3 3 0 002.5 3"/><path d="M17.5 3.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="currentColor" stroke="none"/>',
  matte: '<circle cx="12" cy="12" r="8"/><path d="M8 9h.01M12 8h.01M16 10h.01M9 13h.01M13 12h.01M15 15h.01M10 16h.01" stroke-width="2.4"/>',
  lamp: '<path d="M3.5 17a8.5 8.5 0 0117 0z"/><path d="M2.5 17h19M8 13l-1 2M12 11.5V14M16 13l1 2"/>',
  oil: '<path d="M10 3h4v3h-4z"/><path d="M12 6v3"/><path d="M12 12c2 2.7 3.5 4.3 3.5 6a3.5 3.5 0 01-7 0c0-1.7 1.5-3.3 3.5-6z"/>',
  wipe: '<path d="M5 19L19 5"/><path d="M15.5 4.5l4 4"/><path d="M3.5 20.5l2-2"/>',
  sponge: '<rect x="4" y="7" width="16" height="11" rx="3"/><circle cx="8.5" cy="11" r="1" fill="currentColor"/><circle cx="13" cy="14" r="1" fill="currentColor"/><circle cx="16" cy="10.5" r=".8" fill="currentColor"/><circle cx="9.5" cy="15" r=".7" fill="currentColor"/>',
  french: '<path d="M7 20V9a5 5 0 0110 0v11z"/><path d="M7 16c3-1.6 7-1.6 10 0" stroke-width="2.6"/>',
  glitter: '<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/><circle cx="6" cy="17.5" r="1.2" fill="currentColor"/>',
  magnet: '<path d="M6 4h4v8a2 2 0 004 0V4h4v8a6 6 0 01-12 0z"/><path d="M6 8h4M14 8h4"/>',
  mirror: '<ellipse cx="12" cy="10" rx="6" ry="7"/><path d="M12 17v4M9 21h6M9.5 7.5l2-2M10 10l4-4"/>',
  aurora: '<path d="M3 15c3-6 6-6 9 0s6 6 9 0"/><path d="M3 10c3-6 6-6 9 0s6 6 9 0" opacity=".6"/>',
  ink: '<path d="M12 4c3 4 5 6.5 5 9a5 5 0 01-10 0c0-2.5 2-5 5-9z"/><circle cx="18.5" cy="18" r="2"/><circle cx="5" cy="18.5" r="1.3"/>',
  marble: '<circle cx="12" cy="12" r="8.5"/><path d="M5 9c3 1 4 4 7 4s4-3 7-2M6 16c2-1 4 0 5 1"/>',
  tortoise: '<path d="M12 4l7 4v8l-7 4-7-4V8z"/><path d="M12 9l3 2v3l-3 2-3-2v-3z"/>',
  stone: '<path d="M7 5h10l4 5-9 10-9-10z"/><path d="M3 10h18M9 5l-2 5 5 10 5-10-2-5"/>',
  fine: '<path d="M4 20c4-1 7-4 9-7l5-8 1 1-7 9c-2 3-5 5-8 5z"/>',
  dot: '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><circle cx="5" cy="6" r="1.8" fill="currentColor"/><circle cx="19" cy="17.5" r="2.4" fill="currentColor"/>',
  draw: '<path d="M12 20s-7-4.4-7-9.5A3.5 3.5 0 0112 8a3.5 3.5 0 017 2.5C19 15.6 12 20 12 20z"/>',
  sticker: '<path d="M5 4h14v9l-6 7H5z"/><path d="M13 20v-5a2 2 0 012-2h4"/><path d="M9 9.5h.01M13.5 9.5h.01" stroke-width="2.6"/><path d="M9 12.5c1.4 1 3.1 1 4.5 0"/>',
  part: '<path d="M5 3l6.5 11M9 3l3 5"/><path d="M11.5 14l1.5 2.5"/><path d="M15.5 14.5l2.5-2.5 2.5 2.5-2.5 2.5z"/><circle cx="17" cy="19.5" r="1.3"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 100 17c1.5 0 2-1 1.5-2-.6-1.2.3-2.5 1.6-2.5H17a3.5 3.5 0 003.5-3.5c0-5-3.8-9-8.5-9z"/><circle cx="7.5" cy="11" r="1.3" fill="currentColor"/><circle cx="10" cy="7.3" r="1.3" fill="currentColor"/><circle cx="14.5" cy="7.3" r="1.3" fill="currentColor"/>',
  mixer: '<path d="M8 3h8M9 3v6l-4 9a2 2 0 002 3h10a2 2 0 002-3l-4-9V3"/><path d="M7.5 15h9"/>',
  star: '<path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 6-5.3-3-5.3 3 1.1-6-4.4-4.1 6-.8z"/>',
  starf: '<path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 6-5.3-3-5.3 3 1.1-6-4.4-4.1 6-.8z" fill="currentColor"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4 4 0 0112 7.5 4 4 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/>',
  heartf: '<path d="M12 20s-7.5-4.6-7.5-10A4 4 0 0112 7.5 4 4 0 0119.5 10c0 5.4-7.5 10-7.5 10z" fill="currentColor"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
  album: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.8"/><path d="M4.5 17l4.5-4.5 3.5 3.5 2.5-2.5 4.5 4.5"/>',
  camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
  book: '<path d="M4 5a2 2 0 012-2h13v15H6a2 2 0 00-2 2z"/><path d="M4 20a2 2 0 002 1h13v-3"/><path d="M8 7h7M8 10h5"/>',
  note: '<path d="M6 3h10l3 3v15H6z"/><path d="M15.5 3v3.5H19"/><path d="M9 10h6M9 13.5h6M9 17h4"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 10V7a3 3 0 016 0v3"/>',
  music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  voice: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>',
  speaker: '<path d="M4 9.5h4l5-4v13l-5-4H4z"/><path d="M16.5 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01" stroke-width="2.4"/>',
  rotate: '<path d="M19 12a7 7 0 11-2.1-5"/><path d="M19.5 4v4h-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
  save: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
  sparkle: '<path d="M12 2.5l1.8 6.2 6.2 1.8-6.2 1.8L12 18.5l-1.8-6.2-6.2-1.8 6.2-1.8z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 5V4.5A1.5 1.5 0 0014.5 3h-9A1.5 1.5 0 004 4.5v9A1.5 1.5 0 005.5 15H6"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 013 0V11M11 10.5V4a1.5 1.5 0 013 0v6.5M14 10.5V5.5a1.5 1.5 0 013 0V13c0 4-2.5 7.5-6.5 7.5-2.8 0-4.2-1.5-5.8-4l-1.8-3a1.5 1.5 0 012.5-1.6L8 13.5"/>',
  shape: '<path d="M8 20V9a4 4 0 018 0v11"/><path d="M8 20h8"/>',
  len: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
  auto: '<path d="M12 3.5l1.5 3.5 3.8.4-2.9 2.5.9 3.7L12 11.7l-3.3 1.9.9-3.7-2.9-2.5 3.8-.4z"/><path d="M5 19.5h14" />',
  pinky: '<path d="M7 20c-1.5-2-2-4-1.5-6.5L8 7.5a1.5 1.5 0 012.8 1L10 12"/><path d="M10 12l5.5-6a1.6 1.6 0 012.3 2.2L13 14"/><path d="M13 14c1 2 .5 4.5-1.5 6"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/>',
  rec: '<circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/>',
  door: '<path d="M6 21V4h12v17"/><path d="M4 21h16M14.5 12.5h.01" stroke-width="2.4"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M9 8.5l3 4 3-4M12 12.5V17M9.5 13.5h5M9.5 15.5h5"/>',
  hint: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0012 3z"/>'
};
function icon(name, cls) {
  var p = ICON_P[name] || ICON_P.sparkle;
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"' + (cls ? ' class="' + cls + '"' : '') + '>' + p + '</svg>';
}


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
    col: mkCanvas(W, H), mask: mkCanvas(W, H), fxD: new Uint8Array(W * H * 4), covD: new Uint8Array(W * H * 4),
    shape: { type: 'round', len: 0.0015 }, prevShape: null, morph: 1,
    p: { cuticle: 1, oil: 0, wet: 0, cured: 0, glitType: 0, glitCol: '#ffffff', chromeType: 0, magCol: '#ffffff', magPos: [0.5, 0.5], magDir: 0, magSet: 0, shiftCol: '#7fd6ff' },
    parts: [], dirty: { col: true, fx: true, cov: true }
  };
  n.ppm = (n.ppmX + n.ppmY) / 2;
  n.gCol = n.col.getContext('2d'); n.gMask = n.mask.getContext('2d');
  n.texCol = toTex(n.col, { aniso: 4 });
  n.texFx = new THREE.DataTexture(n.fxD, W, H, THREE.RGBAFormat); n.texCov = new THREE.DataTexture(n.covD, W, H, THREE.RGBAFormat);
  [n.texFx, n.texCov].forEach(function (t) { t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; });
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
  'nat *= 0.988 + 0.014*sin(cuv.x*uMm.x*6.0 + ppNoise2(cuv*vec2(20.0,3.0))*2.0);',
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
  '  float present = step(rn.x + 0.03, fxs.g*0.95);',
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
// data textures: row 0 of the array is the BOTTOM of the canvas (V=1) -> use ndi()
function ndi(n, x, y) { return ((n.H - 1 - y) * n.W + x) * 4; }
function nailClear(n) {
  n.gCol.clearRect(0, 0, n.W, n.H); n.fxD.fill(0); n.covD.fill(0);
  n.dirty.col = n.dirty.fx = n.dirty.cov = true;
}
function addNailsToHand(hand) {
  hand.nails = hand.fingers.map(function (f, i) { return createNail(hand, i); });
  return hand.nails;
}


// ===== 13_paint.js =====
// =============================================================================
// Paint engine: strokes on nail canvases, all nail tools, undo / redo
// =============================================================================
var PAINT = {
  tool: 'view', polish: 'p02', color: '#F4A9BC',
  opt: { shape: 'round', len: 3, glit: 0, glitCol: '#F2F4FA', powder: 0, magDir: 0, dot: 1, draw: 'heart', sticker: 'heart', part: 'st_clear', top: 'gloss', stone: 0, size: 1 },
  stroke: null, drops: [], undo: [], redo: [], assist: 'mid', onTouch: null, onChange: null, lockedNails: null
};
var UNDO_MAX = 22;

// ---- snapshots / undo ----------------------------------------------------------
function snapNail(n) {
  return { n: n, col: n.gCol.getImageData(0, 0, n.W, n.H), fx: n.fxD.slice(), cov: n.covD.slice(), p: JSON.parse(JSON.stringify(n.p)), shape: { type: n.shape.type, len: n.shape.len }, prevShape: n.prevShape ? { type: n.prevShape.type, len: n.prevShape.len } : null, morph: n.morph, parts: (n.parts || []).map(partData), bubbles: n.bubbles || 0 };
}
function restoreNail(s) {
  var n = s.n;
  n.gCol.putImageData(s.col, 0, 0); n.fxD.set(s.fx); n.covD.set(s.cov);
  n.p = JSON.parse(JSON.stringify(s.p)); n.bubbles = s.bubbles;
  var shapeChanged = n.shape.type !== s.shape.type || n.shape.len !== s.shape.len || n.morph !== s.morph;
  n.shape = { type: s.shape.type, len: s.shape.len }; n.prevShape = s.prevShape; n.morph = s.morph;
  if (shapeChanged) rebuildNailMesh(n);
  if (typeof setNailParts === 'function') setNailParts(n, s.parts);
  n.dirty.col = n.dirty.fx = n.dirty.cov = true; nailSync(n);
}
function pushUndo(nails) {
  PAINT.undo.push(nails.map(snapNail));
  if (PAINT.undo.length > UNDO_MAX) PAINT.undo.shift();
  PAINT.redo.length = 0;
}
function doUndo() { if (!PAINT.undo.length) return false; var e = PAINT.undo.pop(); PAINT.redo.push(e.map(function (s) { return snapNail(s.n); })); e.forEach(restoreNail); paintChanged(); return true; }
function doRedo() { if (!PAINT.redo.length) return false; var e = PAINT.redo.pop(); PAINT.undo.push(e.map(function (s) { return snapNail(s.n); })); e.forEach(restoreNail); paintChanged(); return true; }
function clearUndo() { PAINT.undo.length = 0; PAINT.redo.length = 0; }
function paintChanged() { if (PAINT.onChange) try { PAINT.onChange(); } catch (e) { } }

// ---- helpers -------------------------------------------------------------------
function curPolish() { return POLISH_BY_ID[PAINT.polish] || { hex: PAINT.color, type: 'cream' }; }
function assistLevel() { return (SAVE && SAVE.settings && SAVE.settings.assist) || 'mid'; }
function frenchLine(n, x) { // canvas y of the smile line at canvas x
  var u = (x / n.W - 0.5) * 2 * (n.hm.Wc / n.hm.hw);
  var yb = (n.vZb - 0.012) * n.H;
  return yb - (1 - Math.min(1, u * u)) * 2.2 * n.ppm;
}

// ---- stroke lifecycle -------------------------------------------------------------
var COAT_TOOLS = { polish: 1, base: 1, top: 1, french: 1, fine: 1, sponge: 1, dot: 1 };
function strokeBegin(n, x, y, t) {
  var tool = PAINT.tool;
  if (PAINT.lockedNails && PAINT.lockedNails.indexOf(n) >= 0) return null;
  if (PAINT.onTouch) { try { if (PAINT.onTouch(n, tool, x, y) === false) return null; } catch (e) { console.error(e); } }
  if (tool === 'part') { partTap(n, x, y); return null; }
  if (tool === 'view' || tool === 'cure') return null;
  pushUndo([n]);
  var snap = PAINT.undo[PAINT.undo.length - 1][0];
  var S = PAINT.stroke = {
    n: n, tool: tool, x: x, y: y, t: t, sx: x, sy: y, dist: 0, speed: 0, moved: 0, seed: Math.random() * 100,
    base: snap.col, out: new ImageData(new Uint8ClampedArray(snap.col.data), n.W, n.H), fxBase: snap.fx, covBase: snap.cov,
    mask: COAT_TOOLS[tool] ? new Uint8Array(n.W * n.H) : null,
    rect: [1e9, 1e9, -1e9, -1e9], polish: curPolish(), dir: [0, 1]
  };
  n.lastTool = tool;
  toolBegin(S);
  stampAt(S, x, y, 0, true);
  flushStroke(S);
  return S;
}
function strokeMove(x, y, t) {
  var S = PAINT.stroke; if (!S) return;
  var dx = x - S.x, dy = y - S.y, d = Math.sqrt(dx * dx + dy * dy), dt = Math.max(0.001, t - S.t);
  if (d < 0.3) return;
  var mm = d / S.n.ppm;
  S.speed = lerp(S.speed, mm / dt, 0.35);
  S.dir = [dx / d, dy / d];
  var spacing = stampSpacing(S);
  var steps = Math.max(1, Math.ceil(d / spacing));
  for (var i = 1; i <= steps; i++) stampAt(S, S.x + dx * i / steps, S.y + dy * i / steps, mm / steps, false);
  S.x = x; S.y = y; S.t = t; S.dist += mm; S.moved += d;
  flushStroke(S);
  toolSound(S, mm / dt);
}
function strokeEnd() {
  var S = PAINT.stroke; if (!S) return;
  PAINT.stroke = null;
  toolEnd(S);
  flushStroke(S, true);
  if (typeof SFX !== 'undefined') SFX.stopLoop('brush'), SFX.stopLoop('file'), SFX.stopLoop('rub');
  paintChanged();
}
function strokeCancel() { if (PAINT.stroke) { var S = PAINT.stroke; PAINT.stroke = null; restoreNail(PAINT.undo.pop()[0]); } }

function stampSpacing(S) {
  var p = S.n.ppm;
  switch (S.tool) { case 'fine': return 0.08 * p; case 'polish': case 'base': case 'top': case 'french': return Math.max(0.4, (S.speed > 110 && assistLevel() !== 'high' ? 0.55 : 0.25) * p); case 'marble': return 0.25 * p; default: return 0.35 * p; }
}
function grow(S, x0, y0, x1, y1) { var r = S.rect; r[0] = Math.min(r[0], Math.floor(x0)); r[1] = Math.min(r[1], Math.floor(y0)); r[2] = Math.max(r[2], Math.ceil(x1)); r[3] = Math.max(r[3], Math.ceil(y1)); }

// ---- footprints into the stroke mask -----------------------------------------------
function maskEllipse(S, cx, cy, rx, ry, ang, val, streak, mode) {
  var n = S.n, W = n.W, H = n.H, M = S.mask, ca = Math.cos(ang), sa = Math.sin(ang);
  var R = Math.max(rx, ry) + 1, x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(W - 1, Math.ceil(cx + R)), y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(H - 1, Math.ceil(cy + R));
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    var dx = x - cx, dy = y - cy, lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
    var q = (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry); if (q >= 1) continue;
    var edge = 1 - smooth(0.62, 1, q);
    var st = 1; if (streak) { st = 1 - streak * (0.5 + 0.5 * Math.sin(lx * 1.7 + S.seed + Math.sin(lx * 0.43 + S.seed * 2) * 2)); }
    var v = val * edge * st * 255, i = x + y * W;
    if (mode === 'add') M[i] = Math.min(255, M[i] + v); else if (v > M[i]) M[i] = v;
  }
  grow(S, x0, y0, x1 + 1, y1 + 1);
}
function maskDisc(S, cx, cy, r, val, mode, noise) {
  var n = S.n, W = n.W, H = n.H, M = S.mask;
  var x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(W - 1, Math.ceil(cx + r + 1)), y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(H - 1, Math.ceil(cy + r + 1));
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy); if (d > r + 0.7) continue;
    var a = clamp(r + 0.5 - d, 0, 1);
    if (noise) a *= clamp(0.35 + 0.9 * fbm(x * 0.35 + S.seed, y * 0.35, 3) - d / r * 0.55, 0, 1);
    var v = val * a * 255, i = x + y * W;
    if (mode === 'add') M[i] = Math.min(255, M[i] + v); else if (v > M[i]) M[i] = v;
  }
  grow(S, x0, y0, x1 + 1, y1 + 1);
}

// ---- tools: begin / stamp / end ------------------------------------------------------
function toolBegin(S) {
  var n = S.n, P = S.polish;
  switch (S.tool) {
    case 'polish': S.k = COAT_K[P.type] || 0.6; S.color = hexToRgb(P.hex); if (typeof SFX !== 'undefined') SFX.play('brushDip');
      if (P.type === 'glitter') { n.p.glitType = P.gt || 0; n.p.glitCol = P.glit || '#ffffff'; }
      if (P.type === 'magnet') { n.p.magCol = P.mag; n.p.magSet = 0; }
      if (P.type === 'shift') { n.p.shiftCol = P.shift; }
      n.p.wet = 1; n.p.cured = 0; n.coats = (n.coats || 0) + 1; break;
    case 'base': S.k = 0; n.p.wet = 1; n.p.cured = 0; if (typeof SFX !== 'undefined') SFX.play('brushDip'); break;
    case 'top': S.k = 0; n.p.wet = 1; n.p.cured = 0; n.p.topType = PAINT.opt.top; if (typeof SFX !== 'undefined') SFX.play('brushDip'); break;
    case 'french': S.k = Math.max(0.85, COAT_K[P.type] || 0.8); S.color = hexToRgb(P.hex); n.p.wet = 1; n.p.cured = 0; break;
    case 'fine': S.k = 0.97; S.color = hexToRgb(PAINT.color); break;
    case 'dot': S.k = 0.98; S.color = hexToRgb(PAINT.color); break;
    case 'sponge': S.k = 0.85; S.color = hexToRgb(PAINT.color); break;
    case 'glitter': n.p.glitType = PAINT.opt.glit; n.p.glitCol = PAINT.opt.glitCol; break;
    case 'mirror': n.p.chromeType = PAINT.opt.powder || 0; break;
    case 'aurora': n.p.chromeType = 2; break;
    case 'magnet': n.p.magDir = [0, 0.785, 1.571, -0.785][PAINT.opt.magDir || 0]; break;
    case 'file': n.fileCount = (n.fileCount || 0) + 1; var tgt = PAINT.opt.shape, tl = PAINT.opt.len * 0.001;
      if (n.shape.type !== tgt) { n.prevShape = { type: n.shape.type, len: n.shape.len }; n.shape.type = tgt; n.morph = 0; }
      n.fileTarget = tl; break;
  }
}
function stampAt(S, x, y, mm, first) {
  var n = S.n, p = n.ppm, as = assistLevel();
  switch (S.tool) {
    case 'polish': case 'base': case 'top': case 'french': {
      var sp = S.speed, thin = as === 'high' ? 1 : clamp(1.15 - Math.max(0, sp - 70) / 160, 0.55, 1);
      var streak = as === 'high' ? 0.04 : (as === 'mid' ? 0.10 : 0.16) + clamp((sp - 60) / 300, 0, 0.18);
      var ang = Math.atan2(S.dir[1], S.dir[0]) + PI / 2;
      var bw = (S.tool === 'french' ? 1.7 : 2.0) * (PAINT.opt.size || 1);
      maskEllipse(S, x, y, bw * p, 0.75 * p, ang, thin, streak, 'max');
      // bubbles when too fast
      if (S.tool === 'polish' && as !== 'high' && sp > 140 && Math.random() < (as === 'low' ? 0.12 : 0.06) && nailMaskAt(n, x, y) > 0.5) addBubble(S, x + RR(-1, 1) * p, y + RR(-1, 1) * p);
      break;
    }
    case 'fine': maskDisc(S, x, y, 0.22 * p * (PAINT.opt.size || 1), 1, 'max'); break;
    case 'dot': if (first) { var dr = [0.45, 0.8, 1.25][PAINT.opt.dot | 0] * p; maskDisc(S, x, y, dr, 1, 'max'); S.dotR = dr; } break;
    case 'sponge': maskDisc(S, x, y, 1.9 * p, first ? 0.5 : 0.18, 'add', true); break;
    case 'wipe': wipeAt(S, x, y, 1.25 * p); break;
    case 'glitter': dataStamp(n, n.fxD, 1, x, y, 1.7 * p, first ? 90 : 26, 'add', true); dataStamp(n, n.fxD, 0, x, y, 1.7 * p, 6, 'add'); grow(S, x - 2 * p, y - 2 * p, x + 2 * p, y + 2 * p); break;
    case 'mirror': case 'aurora': dataStamp(n, n.fxD, 2, x, y, 1.8 * p, first ? 30 : 22, 'add', false, nailMaskAt(n, x, y) < 0.2 ? 0 : 1); grow(S, x - 2 * p, y - 2 * p, x + 2 * p, y + 2 * p); break;
    case 'magnet': n.p.magPos = [x / n.W, y / n.H]; n.p.magSet = Math.min(1, n.p.magSet + 0.12); break;
    case 'file': fileAt(S, x, y, mm); break;
    case 'pusher': { var cy = n.vZc * n.H; if (Math.abs(y - cy) < 3.5 * p) { n.p.cuticle = Math.max(0, n.p.cuticle - mm * 0.09 - (first ? 0.04 : 0)); } break; }
    case 'oil': if (first) { n.p.oil = 1; if (typeof SFX !== 'undefined') SFX.play('oil'); } break;
    case 'ink': if (first) { PAINT.drops.push({ n: n, x: x, y: y, c: hexToRgb(PAINT.color), t: 0, rmax: RR(2.6, 3.6) * p, seed: Math.random() * 99, out: S.out }); if (typeof SFX !== 'undefined') SFX.play('drip'); } break;
    case 'marble': smudgeAt(S, x, y); break;
    case 'tortoise': if (first || S.moved > 2.5 * p * (S.blobs || 0)) { tortoiseBlob(S, x, y); S.blobs = (S.blobs || 0) + 1; } break;
    case 'stone': if (first) stoneFill(S); break;
    case 'draw': if (first) drawShapeAt(S, x, y); break;
    case 'sticker': if (first) stickerAt(S, x, y); break;
  }
}
function toolEnd(S) {
  var n = S.n;
  if (S.mask && (S.tool === 'polish' || S.tool === 'base' || S.tool === 'top' || S.tool === 'french')) {
    // self-leveling: blur the stroke mask a little (more with assist)
    var as = assistLevel(); blurMask(S, as === 'high' ? 2 : as === 'mid' ? 1 : 0);
  }
  if (S.tool === 'magnet') { n.p.magSet = Math.max(n.p.magSet, 0.85); }
  if (S.tool === 'file') { n.morph = Math.min(1, n.morph); rebuildNailMesh(n); }
  if (S.tool === 'dot') { if (S.dotR) dataStamp(n, n.fxD, 0, S.x, S.y, S.dotR, 80, 'max'); }
  if (S.tool === 'fine') { /* raised lines */ }
}
function blurMask(S, r) {
  if (!r) return; var n = S.n, W = n.W, H = n.H, M = S.mask, R = S.rect;
  var x0 = Math.max(0, R[0] - r), y0 = Math.max(0, R[1] - r), x1 = Math.min(W - 1, R[2] + r), y1 = Math.min(H - 1, R[3] + r);
  var tmp = new Float32Array((x1 - x0 + 1) * (y1 - y0 + 1)), w = x1 - x0 + 1;
  for (var pass = 0; pass < 2; pass++) {
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var s = 0, c = 0; for (var k = -r; k <= r; k++) { var xx = pass ? x : x + k, yy = pass ? y + k : y; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += M[xx + yy * W]; c++; } tmp[(x - x0) + (y - y0) * w] = s / c; }
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) M[x + y * W] = tmp[(x - x0) + (y - y0) * w];
  }
  grow(S, x0, y0, x1, y1);
}

// ---- compositing the stroke ----------------------------------------------------------
function flushStroke(S, final) {
  var n = S.n, R = S.rect;
  if (R[0] > R[2]) { nailSync(n); return; }
  var W = n.W, H = n.H;
  var x0 = clamp(R[0], 0, W - 1), y0 = clamp(R[1], 0, H - 1), x1 = clamp(R[2], 0, W - 1), y1 = clamp(R[3], 0, H - 1);
  if (S.mask) compositeCoat(S, x0, y0, x1, y1);
  if (S.dirtyCol || S.mask) { n.gCol.putImageData(S.out, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); n.dirty.col = true; }
  n.dirty.fx = true; n.dirty.cov = true;
  nailSync(n);
}
function compositeCoat(S, x0, y0, x1, y1) {
  var n = S.n, W = n.W, M = S.mask, B = S.base.data, O = S.out.data, FB = S.fxBase, CB = S.covBase, F = n.fxD, C = n.covD;
  var as = assistLevel(), md = n.maskData, P = S.polish, tool = S.tool;
  var col = S.color || [0, 0, 0], k = S.k || 0;
  for (var y = y0; y <= y1; y++) {
    var fl = tool === 'french' ? frenchLine(n, 0) : 0;
    for (var x = x0; x <= x1; x++) {
      var i = x + y * W, pi = i * 4, m = M[i] / 255;
      var di = ((n.H - 1 - y) * W + x) * 4;
      if (m <= 0) { O[pi] = B[pi]; O[pi + 1] = B[pi + 1]; O[pi + 2] = B[pi + 2]; O[pi + 3] = B[pi + 3]; for (var c = 0; c < 4; c++) { F[di + c] = FB[di + c]; C[di + c] = CB[di + c]; } continue; }
      var inNail = md[pi + 3] / 255;
      if (tool === 'french') { var fy = frenchLine(n, x); m *= smooth(fy - 0.6, fy + 0.6, y); }
      if (as === 'high' || tool === 'base' || tool === 'top') m *= inNail;
      else if (as === 'mid') m *= Math.max(inNail, 0.55);
      if (m <= 0.002) { O[pi] = B[pi]; O[pi + 1] = B[pi + 1]; O[pi + 2] = B[pi + 2]; O[pi + 3] = B[pi + 3]; for (var c = 0; c < 4; c++) { F[di + c] = FB[di + c]; C[di + c] = CB[di + c]; } continue; }
      var sa = m * k, ba = B[pi + 3] / 255;
      if (k > 0) {
        var oa = sa + ba * (1 - sa);
        O[pi] = (col[0] * sa + B[pi] * ba * (1 - sa)) / oa; O[pi + 1] = (col[1] * sa + B[pi + 1] * ba * (1 - sa)) / oa; O[pi + 2] = (col[2] * sa + B[pi + 2] * ba * (1 - sa)) / oa; O[pi + 3] = oa * 255;
      } else { O[pi] = B[pi]; O[pi + 1] = B[pi + 1]; O[pi + 2] = B[pi + 2]; O[pi + 3] = B[pi + 3]; }
      // fx: R height, G glitter, B chrome, A magnet ; cov: R base, G gloss, B matte, A shift
      var fr = FB[di], fg = FB[di + 1], fb = FB[di + 2], fa = FB[di + 3];
      var cr = CB[di], cg = CB[di + 1], cb = CB[di + 2], ca = CB[di + 3];
      if (tool === 'polish' || tool === 'french') {
        var cover = sa;
        fr = fr * (1 - m * 0.45) + m * (70 + 50 * (1 - m));
        fg = fg * (1 - cover * 0.85); fb = fb * (1 - cover * 0.9);
        if (P.type === 'glitter') fg = fg + (255 - fg) * m * 0.42;
        if (P.type === 'magnet') fa = fa + (255 - fa) * m * 0.85; else fa = fa * (1 - cover * 0.9);
        if (P.type === 'shift') ca = ca + (255 - ca) * m * 0.8; else ca = ca * (1 - cover * 0.9);
        cg = cg * (1 - m); cb = cb * (1 - m);
      } else if (tool === 'fine' || tool === 'dot') {
        fr = Math.max(fr, m * (tool === 'dot' ? 120 : 90)); fg = fg * (1 - m); fb = fb * (1 - m * 0.95);
      } else if (tool === 'sponge') {
        fr = fr * (1 - m * 0.2) + m * 30; fg = fg * (1 - sa * 0.6); fb = fb * (1 - sa * 0.7); ca = ca * (1 - sa * 0.7);
      } else if (tool === 'base') {
        cr = Math.max(cr, m * 255); fr = Math.max(fr, m * 40);
      } else if (tool === 'top') {
        fr = fr * (1 - m * 0.55) + m * 55;
        if (PAINT.opt.top === 'matte') { cb = Math.max(cb, m * 255); cg = cg * (1 - m); } else { cg = Math.max(cg, m * 255); cb = cb * (1 - m); }
      }
      F[di] = fr; F[di + 1] = fg; F[di + 2] = fb; F[di + 3] = fa; C[di] = cr; C[di + 1] = cg; C[di + 2] = cb; C[di + 3] = ca;
    }
  }
}
function addBubble(S, x, y) {
  var n = S.n; n.bubbles = (n.bubbles || 0) + 1;
  var r = RR(0.25, 0.45) * n.ppm;
  for (var yy = Math.floor(y - r - 1); yy <= y + r + 1; yy++) for (var xx = Math.floor(x - r - 1); xx <= x + r + 1; xx++) {
    if (xx < 0 || yy < 0 || xx >= n.W || yy >= n.H) continue;
    var d = Math.sqrt((xx - x) * (xx - x) + (yy - y) * (yy - y)) / r; if (d > 1.2) continue;
    var di = ndi(n, xx, yy), ring = Math.exp(-Math.pow((d - 0.85) * 5, 2)) * 120 - (d < 0.8 ? 35 : 0);
    n.fxD[di] = clamp(n.fxD[di] + ring, 0, 255);
    S.fxBase[di] = n.fxD[di];
  }
}
// generic data stamp on fx/cov arrays (channel c)
function dataStamp(n, D, c, cx, cy, r, amt, mode, noisy, clipNail) {
  var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n.W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n.H - 1, Math.ceil(cy + r));
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) / r; if (d >= 1) continue;
    var a = 1 - smooth(0.4, 1, d);
    if (noisy) a *= 0.4 + 0.9 * hash2(x * 1.3 + cx, y * 0.7 + cy);
    if (clipNail !== undefined && clipNail) a *= n.maskData[(x + y * n.W) * 4 + 3] / 255;
    var di = ndi(n, x, y) + c;
    if (mode === 'add') D[di] = Math.min(255, D[di] + amt * a); else D[di] = Math.max(D[di], amt * a);
  }
}

// ---- wipe (wood stick) ----------------------------------------------------------------
function wipeAt(S, cx, cy, r) {
  var n = S.n, O = S.out.data, md = n.maskData;
  var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n.W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n.H - 1, Math.ceil(cy + r));
  var edge = 0.28 * n.ppm, wiped = 0;
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)); if (d > r) continue;
    var pi = (x + y * n.W) * 4, inside = md[pi + 3] / 255;
    // allow cleaning a thin rim at the nail edge
    var cleanable = inside < 0.5 ? 1 : 0;
    if (!cleanable) { var nearOut = nailMaskAt(n, x + edge, y) < 0.5 || nailMaskAt(n, x - edge, y) < 0.5 || nailMaskAt(n, x, y - edge) < 0.5 || nailMaskAt(n, x, y + edge) < 0.5; if (nearOut && y < (n.vZb * n.H)) cleanable = 0.6; }
    if (!cleanable) continue;
    var f = (1 - d / r) * 0.75 * cleanable;
    if (O[pi + 3] > 3) wiped++;
    O[pi + 3] = O[pi + 3] * (1 - f);
    var di = ndi(n, x, y); n.fxD[di + 1] *= (1 - f); n.fxD[di + 2] *= (1 - f); n.fxD[di + 3] *= (1 - f); n.fxD[di] *= (1 - f * 0.5);
  }
  if (wiped) S.wiped = true;
  S.dirtyCol = true; grow(S, x0, y0, x1 + 1, y1 + 1);
}

// ---- file (shape) ----------------------------------------------------------------------
function fileAt(S, x, y, mm) {
  var n = S.n; if (!mm) return;
  var speed = S.speed;
  n.morph = Math.min(1, (n.morph == null ? 1 : n.morph) + mm * 0.035);
  var tl = n.fileTarget == null ? n.shape.len : n.fileTarget;
  if (n.growing) tl = n.shape.len + 0.0004; // anomaly: nail grows back
  var dl = tl - n.shape.len;
  n.shape.len += clamp(dl, -mm * 0.00022, mm * 0.00022);
  n.shape.len = clamp(n.shape.len, 0, NAIL_MAXFREE);
  n.fileDust = (n.fileDust || 0) + mm;
  var now = performance.now();
  if (!S.lastRebuild || now - S.lastRebuild > 90) { rebuildNailMesh(n); S.lastRebuild = now; }
  if (typeof spawnDust === 'function' && Math.random() < 0.6) spawnDust(n, speed);
}

// ---- smudge (marble) ---------------------------------------------------------------------
function smudgeAt(S, x, y) {
  var n = S.n, O = S.out.data, r = 1.1 * n.ppm, px = S.px == null ? x : S.px, py = S.py == null ? y : S.py;
  var dx = x - px, dy = y - py;
  var x0 = Math.max(0, Math.floor(x - r)), x1 = Math.min(n.W - 1, Math.ceil(x + r)), y0 = Math.max(0, Math.floor(y - r)), y1 = Math.min(n.H - 1, Math.ceil(y + r));
  var copy = new Uint8ClampedArray(O);
  for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) {
    var d = Math.sqrt((xx - x) * (xx - x) + (yy - y) * (yy - y)) / r; if (d >= 1) continue;
    var f = (1 - d * d) * 0.6, sx = Math.round(xx - dx), sy = Math.round(yy - dy);
    if (sx < 0 || sy < 0 || sx >= n.W || sy >= n.H) continue;
    var pi = (xx + yy * n.W) * 4, si = (sx + sy * n.W) * 4;
    for (var c = 0; c < 4; c++) O[pi + c] = lerp(copy[pi + c], copy[si + c], f);
  }
  S.px = x; S.py = y; S.dirtyCol = true; grow(S, x0, y0, x1 + 1, y1 + 1);
}

// ---- nuance ink drops (animated) ----------------------------------------------------------------
function updateDrops(dt) {
  for (var i = PAINT.drops.length - 1; i >= 0; i--) {
    var D = PAINT.drops[i], n = D.n; D.t += dt;
    var r = D.rmax * (1 - Math.exp(-D.t * 2.6)), O = D.out.data;
    var x0 = Math.max(0, Math.floor(D.x - r - 2)), x1 = Math.min(n.W - 1, Math.ceil(D.x + r + 2)), y0 = Math.max(0, Math.floor(D.y - r - 2)), y1 = Math.min(n.H - 1, Math.ceil(D.y + r + 2));
    var cur = n.gCol.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1), C = cur.data, w = x1 - x0 + 1;
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var dx = x - D.x, dy = y - D.y, ang = Math.atan2(dy, dx), d = Math.sqrt(dx * dx + dy * dy);
      var rr = r * (0.82 + 0.35 * vnoise(Math.cos(ang) * 2 + D.seed, Math.sin(ang) * 2 + D.seed));
      if (d > rr) continue;
      var a = 0.05 * (0.4 + 0.6 * (1 - d / rr)) + (d > rr * 0.85 ? 0.04 : 0); // darker rim
      var ci = ((x - x0) + (y - y0) * w) * 4, ba = C[ci + 3] / 255, oa = a + ba * (1 - a);
      C[ci] = (D.c[0] * a + C[ci] * ba * (1 - a)) / oa; C[ci + 1] = (D.c[1] * a + C[ci + 1] * ba * (1 - a)) / oa; C[ci + 2] = (D.c[2] * a + C[ci + 2] * ba * (1 - a)) / oa; C[ci + 3] = oa * 255;
    }
    n.gCol.putImageData(cur, x0, y0); n.dirty.col = true; nailSync(n);
    if (D.t > 1.6) PAINT.drops.splice(i, 1);
  }
}

// ---- canvas-drawn art (tortoise, stone, hand-drawn shapes, stickers) --------------------------------
var _tmpC = null;
function tmpCanvas(n) { if (!_tmpC || _tmpC.width !== n.W || _tmpC.height !== n.H) _tmpC = mkCanvas(n.W, n.H); var g = _tmpC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, n.W, n.H); return g; }
function commitTmp(S, clip) {
  var n = S.n, g = _tmpC.getContext('2d');
  if (clip) { g.globalCompositeOperation = 'destination-in'; g.drawImage(n.mask, 0, 0); g.globalCompositeOperation = 'source-over'; }
  n.gCol.drawImage(_tmpC, 0, 0);
  // refresh the working buffer so later buffer ops in the same stroke see this
  S.out = n.gCol.getImageData(0, 0, n.W, n.H);
  n.dirty.col = true;
}
function tortoiseBlob(S, x, y) {
  var n = S.n, g = tmpCanvas(n), p = n.ppm;
  var cols = ['rgba(120,52,12,0.55)', 'rgba(70,28,8,0.5)', 'rgba(170,92,30,0.45)', 'rgba(40,16,6,0.55)'];
  for (var i = 0; i < 4; i++) {
    var bx = x + RR(-1.6, 1.6) * p, by = y + RR(-1.6, 1.6) * p, br = RR(0.6, 1.7) * p;
    var gr = g.createRadialGradient(bx, by, 0, bx, by, br);
    gr.addColorStop(0, cols[i % 4]); gr.addColorStop(0.6, cols[(i + 1) % 4].replace(/0\.\d+\)/, '0.25)')); gr.addColorStop(1, 'rgba(120,60,20,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(bx, by, br * RR(0.8, 1.3), br * RR(0.7, 1.1), R() * PI, 0, TAU); g.fill();
  }
  commitTmp(S, assistLevel() !== 'low');
  dataStamp(n, n.fxD, 0, x, y, 2 * p, 40, 'max');
}
var STONE_STYLES = [
  { name: 'ターコイズ', base: '#3fb7ad', vein: 'rgba(40,40,40,0.75)', fleck: 'rgba(255,255,255,0.25)' },
  { name: '大理石', base: '#f4f1ee', vein: 'rgba(120,120,130,0.55)', fleck: 'rgba(212,170,90,0.8)' },
  { name: 'ローズクォーツ', base: '#f2c6cf', vein: 'rgba(255,255,255,0.7)', fleck: 'rgba(200,120,140,0.35)' }
];
function stoneFill(S) {
  var n = S.n, g = tmpCanvas(n), st = STONE_STYLES[PAINT.opt.stone || 0], p = n.ppm;
  g.fillStyle = st.base; g.fillRect(0, 0, n.W, n.H);
  for (var i = 0; i < 260; i++) { g.fillStyle = 'rgba(255,255,255,' + (R() * 0.08) + ')'; g.beginPath(); g.arc(R() * n.W, R() * n.H, R() * 3 * p, 0, TAU); g.fill(); }
  g.strokeStyle = st.vein; g.lineCap = 'round';
  for (var v = 0; v < 6; v++) {
    var x = R() * n.W, y = R() * n.H, ang = R() * TAU; g.lineWidth = RR(0.12, 0.45) * p; g.beginPath(); g.moveTo(x, y);
    for (var s = 0; s < 40; s++) { ang += RR(-0.5, 0.5); x += Math.cos(ang) * p * 0.7; y += Math.sin(ang) * p * 0.7; g.lineTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = st.fleck; for (var f = 0; f < 3; f++) { g.lineWidth = 0.15 * p; g.beginPath(); var x2 = R() * n.W, y2 = R() * n.H; g.moveTo(x2, y2); for (var s2 = 0; s2 < 20; s2++) { x2 += RR(-1, 1) * p; y2 += RR(0, 1) * p; g.lineTo(x2, y2); } g.stroke(); }
  commitTmp(S, true);
  if (typeof SFX !== 'undefined') SFX.play('brushStroke');
}
// vector shapes for hand-drawn art and stickers
function drawArtShape(g, id, cx, cy, s, color, outline) {
  g.save(); g.translate(cx, cy);
  g.fillStyle = color; g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
  switch (id) {
    case 'heart': heartPath(g, 0, 0.1 * s, s * 0.95); g.fill(); break;
    case 'star': starPath(g, 0, 0, s * 0.95, s * 0.42, 5); g.fill(); break;
    case 'flower': for (var i = 0; i < 5; i++) { var a = i * TAU / 5 - PI / 2; g.beginPath(); g.ellipse(Math.cos(a) * s * 0.45, Math.sin(a) * s * 0.45, s * 0.38, s * 0.28, a, 0, TAU); g.fill(); } g.fillStyle = '#ffe38a'; g.beginPath(); g.arc(0, 0, s * 0.24, 0, TAU); g.fill(); break;
    case 'ribbon': g.beginPath(); g.ellipse(-s * 0.42, 0, s * 0.42, s * 0.3, -0.3, 0, TAU); g.ellipse(s * 0.42, 0, s * 0.42, s * 0.3, 0.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-0.1 * s, 0.1 * s); g.lineTo(-0.45 * s, 0.85 * s); g.lineTo(-0.2 * s, 0.75 * s); g.lineTo(0, 0.2 * s); g.lineTo(0.2 * s, 0.75 * s); g.lineTo(0.45 * s, 0.85 * s); g.lineTo(0.1 * s, 0.1 * s); g.fill(); g.beginPath(); g.arc(0, 0, s * 0.17, 0, TAU); g.fill(); break;
    case 'moon': g.beginPath(); g.arc(0, 0, s * 0.8, 0, TAU); g.arc(s * 0.38, -s * 0.2, s * 0.68, 0, TAU, true); g.fill(); break;
    case 'love': g.font = '700 ' + Math.round(s * 0.9) + 'px "Pacifico", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('love', 0, 0); break;
    case 'xo': g.font = '700 ' + Math.round(s * 0.95) + 'px "Quicksand", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('xo', 0, 0); break;
    case 'line': g.lineWidth = s * 0.16; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.5, s, 0); g.stroke(); break;
  }
  g.restore();
}
var DRAW_SHAPES = [{ id: 'heart', name: 'ハート' }, { id: 'star', name: 'ほし' }, { id: 'flower', name: 'おはな' }, { id: 'ribbon', name: 'リボン' }, { id: 'moon', name: 'つき' }, { id: 'love', name: 'love' }, { id: 'xo', name: 'xo' }];
function drawShapeAt(S, x, y) {
  var n = S.n, g = tmpCanvas(n), s = [1.1, 1.7, 2.4][PAINT.opt.dot | 0] * n.ppm;
  drawArtShape(g, PAINT.opt.draw, x, y, s, PAINT.color);
  commitTmp(S, assistLevel() === 'high');
  dataStamp(n, n.fxD, 0, x, y, s, 70, 'max');
  if (typeof SFX !== 'undefined') SFX.play('brushStroke');
}
// stickers: colourful original drawings rendered once per id
var STICKER_CACHE = {};
function stickerCanvas(id) {
  if (STICKER_CACHE[id]) return STICKER_CACHE[id];
  var c = mkCanvas(96, 96), g = c.getContext('2d'); g.translate(48, 48);
  function outline(fn) { g.save(); g.shadowColor = 'rgba(255,255,255,1)'; g.lineWidth = 9; g.strokeStyle = '#fff'; fn(true); g.restore(); fn(false); }
  var shapes = {
    heart: function (o) { heartPath(g, 0, 4, 34); if (o) g.stroke(); else { var gr = g.createLinearGradient(0, -30, 0, 30); gr.addColorStop(0, '#ff9cc2'); gr.addColorStop(1, '#ff4f8f'); g.fillStyle = gr; g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-12, -10, 6, 4, -0.6, 0, TAU); g.fill(); } },
    star: function (o) { starPath(g, 0, 0, 36, 16, 5); if (o) g.stroke(); else { var gr = g.createLinearGradient(0, -36, 0, 30); gr.addColorStop(0, '#fff1a6'); gr.addColorStop(1, '#ffc83d'); g.fillStyle = gr; g.fill(); } },
    ribbon: function (o) { if (o) { g.beginPath(); g.ellipse(-16, 0, 17, 12, -0.3, 0, TAU); g.ellipse(16, 0, 17, 12, 0.3, 0, TAU); g.stroke(); return; } g.fillStyle = '#ff8fb6'; g.beginPath(); g.ellipse(-16, 0, 17, 12, -0.3, 0, TAU); g.ellipse(16, 0, 17, 12, 0.3, 0, TAU); g.fill(); g.fillStyle = '#ff6aa0'; g.beginPath(); g.moveTo(-4, 4); g.lineTo(-16, 30); g.lineTo(-8, 27); g.lineTo(0, 8); g.lineTo(8, 27); g.lineTo(16, 30); g.lineTo(4, 4); g.fill(); g.fillStyle = '#ffd1e3'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); },
    cherry: function (o) { if (o) { g.beginPath(); g.arc(-12, 14, 14, 0, TAU); g.arc(14, 10, 14, 0, TAU); g.stroke(); return; } g.strokeStyle = '#4c9a55'; g.lineWidth = 3; g.beginPath(); g.moveTo(-12, 2); g.quadraticCurveTo(-2, -22, 10, -28); g.moveTo(14, -2); g.quadraticCurveTo(10, -16, 10, -28); g.stroke(); g.fillStyle = '#7cc46d'; g.beginPath(); g.ellipse(18, -28, 10, 5, 0.3, 0, TAU); g.fill(); ['#e8304a', '#ff4d63'].forEach(function (c, i) { g.fillStyle = c; g.beginPath(); g.arc(i ? 14 : -12, i ? 10 : 14, 14, 0, TAU); g.fill(); }); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(-17, 9, 4, 0, TAU); g.arc(9, 5, 4, 0, TAU); g.fill(); },
    flower: function (o) { for (var i = 0; i < 5; i++) { var a = i * TAU / 5 - PI / 2; g.beginPath(); g.ellipse(Math.cos(a) * 18, Math.sin(a) * 18, 15, 11, a, 0, TAU); if (o) g.stroke(); else { g.fillStyle = i % 2 ? '#ffd3e6' : '#ffc0db'; g.fill(); } } if (!o) { g.fillStyle = '#ffd95a'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); } },
    sparkle: function (o) { g.beginPath(); for (var i = 0; i < 8; i++) { var r = i % 2 ? 9 : 38, a = i * PI / 4 - PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); if (o) g.stroke(); else { var gr = g.createRadialGradient(0, 0, 0, 0, 0, 38); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#bfe8ff'); g.fillStyle = gr; g.fill(); } },
    bear: function (o) { if (o) { g.beginPath(); g.arc(0, 4, 28, 0, TAU); g.arc(-22, -20, 11, 0, TAU); g.arc(22, -20, 11, 0, TAU); g.stroke(); return; } g.fillStyle = '#c98f5f'; g.beginPath(); g.arc(-22, -20, 11, 0, TAU); g.arc(22, -20, 11, 0, TAU); g.fill(); g.beginPath(); g.arc(0, 4, 28, 0, TAU); g.fill(); g.fillStyle = '#f0d2b4'; g.beginPath(); g.ellipse(0, 14, 13, 10, 0, 0, TAU); g.fill(); g.fillStyle = '#3d2618'; g.beginPath(); g.arc(-10, -2, 3.5, 0, TAU); g.arc(10, -2, 3.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, 10, 4, 3, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,120,140,0.5)'; g.beginPath(); g.arc(-17, 8, 5, 0, TAU); g.arc(17, 8, 5, 0, TAU); g.fill(); },
    cake: function (o) { if (o) { roundRect(g, -28, -10, 56, 36, 8); g.stroke(); return; } g.fillStyle = '#fff7f0'; roundRect(g, -28, -10, 56, 36, 8); g.fill(); g.fillStyle = '#ffb3c9'; roundRect(g, -28, 4, 56, 7, 3); g.fill(); g.fillStyle = '#ffffff'; for (var i = 0; i < 5; i++) { g.beginPath(); g.arc(-22 + i * 11, -10, 7, 0, TAU); g.fill(); } g.fillStyle = '#e8304a'; g.beginPath(); g.arc(0, -20, 8, 0, TAU); g.fill(); },
    strawberry: function (o) { g.beginPath(); g.moveTo(0, 32); g.bezierCurveTo(-30, 10, -26, -22, 0, -18); g.bezierCurveTo(26, -22, 30, 10, 0, 32); if (o) { g.stroke(); return; } g.fillStyle = '#ff4d63'; g.fill(); g.fillStyle = '#ffe38a'; for (var i = 0; i < 9; i++) { g.beginPath(); g.ellipse(-12 + (i % 3) * 12, -6 + Math.floor(i / 3) * 11, 1.6, 2.4, 0, 0, TAU); g.fill(); } g.fillStyle = '#5fbf6a'; starPath(g, 0, -20, 13, 5, 5); g.fill(); },
    crown: function (o) { g.beginPath(); g.moveTo(-30, 20); g.lineTo(-30, -14); g.lineTo(-15, 2); g.lineTo(0, -24); g.lineTo(15, 2); g.lineTo(30, -14); g.lineTo(30, 20); g.closePath(); if (o) { g.stroke(); return; } var gr = g.createLinearGradient(0, -24, 0, 20); gr.addColorStop(0, '#fff0b3'); gr.addColorStop(1, '#e8b84a'); g.fillStyle = gr; g.fill(); g.fillStyle = '#ff7fb0'; g.beginPath(); g.arc(0, 6, 5, 0, TAU); g.fill(); g.fillStyle = '#8fd3ff'; g.beginPath(); g.arc(-16, 10, 3.5, 0, TAU); g.arc(16, 10, 3.5, 0, TAU); g.fill(); },
    moon: function (o) { g.beginPath(); g.arc(0, 0, 32, 0, TAU); g.arc(14, -8, 27, 0, TAU, true); if (o) { g.stroke(); return; } g.fillStyle = '#ffe9a0'; g.fill(); },
    butterfly: function (o) { g.beginPath(); g.ellipse(-16, -10, 17, 14, -0.5, 0, TAU); g.ellipse(16, -10, 17, 14, 0.5, 0, TAU); g.ellipse(-12, 14, 11, 10, 0.4, 0, TAU); g.ellipse(12, 14, 11, 10, -0.4, 0, TAU); if (o) { g.stroke(); return; } var gr = g.createLinearGradient(-30, 0, 30, 0); gr.addColorStop(0, '#b9a2ff'); gr.addColorStop(0.5, '#ffc1e3'); gr.addColorStop(1, '#9fd8ff'); g.fillStyle = gr; g.fill(); g.fillStyle = '#5b3a44'; g.beginPath(); g.ellipse(0, 2, 3, 18, 0, 0, TAU); g.fill(); },
    cloud: function (o) { g.beginPath(); g.arc(-14, 6, 15, 0, TAU); g.arc(6, -4, 19, 0, TAU); g.arc(22, 8, 13, 0, TAU); g.rect(-14, 6, 36, 15); if (o) { g.stroke(); return; } g.fillStyle = '#ffffff'; g.fill(); g.fillStyle = 'rgba(180,210,255,0.5)'; g.fillRect(-14, 15, 36, 6); },
    note: function (o) { if (o) { g.beginPath(); g.arc(-10, 20, 11, 0, TAU); g.rect(-2, -26, 22, 46); g.stroke(); return; } g.fillStyle = '#7b6cff'; g.beginPath(); g.ellipse(-10, 20, 11, 8, -0.4, 0, TAU); g.fill(); g.fillRect(-2, -26, 5, 46); g.beginPath(); g.moveTo(3, -26); g.quadraticCurveTo(22, -16, 18, 2); g.quadraticCurveTo(14, -10, 3, -12); g.fill(); },
    clover: function (o) { for (var i = 0; i < 4; i++) { g.save(); g.rotate(i * PI / 2); heartPath(g, 0, -15, 15); g.restore(); if (o) g.stroke(); else { g.fillStyle = '#5fcf8a'; g.fill(); } } },
    paw: function (o) { g.beginPath(); g.ellipse(0, 10, 16, 13, 0, 0, TAU); [[-18, -10], [-7, -22], [7, -22], [18, -10]].forEach(function (p) { g.moveTo(p[0] + 7, p[1]); g.arc(p[0], p[1], 7, 0, TAU); }); if (o) { g.stroke(); return; } g.fillStyle = '#ff9fc0'; g.fill(); }
  };
  var f = shapes[id] || shapes.heart;
  g.save(); g.lineWidth = 8; g.strokeStyle = '#fff'; f(true); g.restore();
  f(false);
  STICKER_CACHE[id] = c;
  return c;
}
function stickerAt(S, x, y) {
  var n = S.n, g = tmpCanvas(n), s = [3.6, 4.8, 6.0][PAINT.opt.dot | 0] * n.ppm, c = stickerCanvas(PAINT.opt.sticker);
  g.save(); g.translate(x, y); g.rotate(RR(-0.15, 0.15)); g.drawImage(c, -s / 2, -s / 2, s, s); g.restore();
  commitTmp(S, assistLevel() !== 'low');
  dataStamp(n, n.fxD, 0, x, y, s * 0.48, 95, 'max');
  if (typeof SFX !== 'undefined') SFX.play('stickerPeel'), after(0.25, function () { SFX.play('stickerStick'); });
}

// ---- copying designs ------------------------------------------------------------------
function copyNailDesign(src, dst) {
  var sb = src.nailBox, db = dst.nailBox;
  // expand boxes by 30% to include overflow areas
  function ex(b, n) { var w = b[2] - b[0], h = b[3] - b[1]; return [b[0] - w * 0.3, b[1] - h * 0.15, b[2] + w * 0.3, b[3] + h * 0.15]; }
  var s = ex(sb, src), d = ex(db, dst);
  dst.shape = { type: src.shape.type, len: src.shape.len }; dst.prevShape = null; dst.morph = 1; rebuildNailMesh(dst);
  db = dst.nailBox; d = ex(db, dst);
  dst.gCol.clearRect(0, 0, dst.W, dst.H);
  dst.gCol.drawImage(src.col, s[0], s[1], s[2] - s[0], s[3] - s[1], d[0], d[1], d[2] - d[0], d[3] - d[1]);
  [['fxD'], ['covD']].forEach(function (k) {
    var S = src[k[0]], D = dst[k[0]]; D.fill(0);
    for (var y = 0; y < dst.H; y++) for (var x = 0; x < dst.W; x++) {
      var u = (x - d[0]) / (d[2] - d[0]), v = (y - d[1]) / (d[3] - d[1]); if (u < 0 || v < 0 || u > 1 || v > 1) continue;
      var sx = Math.round(s[0] + u * (s[2] - s[0])), sy = Math.round(s[1] + v * (s[3] - s[1])); if (sx < 0 || sy < 0 || sx >= src.W || sy >= src.H) continue;
      var si = ndi(src, sx, sy), di = ndi(dst, x, y); D[di] = S[si]; D[di + 1] = S[si + 1]; D[di + 2] = S[si + 2]; D[di + 3] = S[si + 3];
    }
  });
  dst.p = JSON.parse(JSON.stringify(src.p));
  dst.bubbles = src.bubbles || 0; dst.coats = src.coats;
  if (typeof setNailParts === 'function') setNailParts(dst, (src.parts || []).map(function (pd) { var q = partData(pd); var px = s[0] + q.u * src.W - 0, py = s[1]; var uu = ((q.u * src.W - s[0]) / (s[2] - s[0])) * (d[2] - d[0]) + d[0], vv = ((q.v * src.H - s[1]) / (s[3] - s[1])) * (d[3] - d[1]) + d[1]; q.u = uu / dst.W; q.v = vv / dst.H; return q; }));
  dst.dirty.col = dst.dirty.fx = dst.dirty.cov = true; nailSync(dst);
}
function nailHasDesign(n) { var d = n.gCol.getImageData(n.nailBox[0] | 0, n.nailBox[1] | 0, Math.max(1, (n.nailBox[2] - n.nailBox[0]) | 0), Math.max(1, (n.nailBox[3] - n.nailBox[1]) | 0)).data; var c = 0; for (var i = 3; i < d.length; i += 16) if (d[i] > 40) c++; return c > 20 || (n.parts && n.parts.length); }


// ===== 14_parts.js =====
// =============================================================================
// 3D nail parts: stones (faceted), pearls, studs, 3D ribbon / bear / flower
// part data: { id, u, v, rot, s }  (u,v canvas-normalized; rot radians; s scale)
// =============================================================================
var PART_GEO = {}, PART_MAT = {};
var PART_SEL = null; // { n, i }
function partData(p) { return { id: p.id, u: p.u, v: p.v, rot: p.rot || 0, s: p.s || 1 }; }

function partGeometry(def) {
  var key = def.kind + ':' + (def.cut || def.shape || '');
  if (PART_GEO[key]) return PART_GEO[key];
  var g;
  function lathe(pts, seg, rot) { var v = pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }); var G = new THREE.LatheGeometry(v, seg, rot || 0); return G; }
  function ext(shape, depth, bevel, bs) {
    var G = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bs, bevelSegments: 4, curveSegments: 18 });
    G.rotateX(-PI / 2); G.computeBoundingBox(); var bb = G.boundingBox; G.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, -(bb.max.z + bb.min.z) / 2);
    return G;
  }
  switch (def.kind) {
    case 'stone': {
      // brilliant-ish cut: table, crown facets, girdle, pavilion (sunk into the gel)
      var P = [[0.0001, 0.30], [0.27, 0.30], [0.43, 0.17], [0.5, 0.06], [0.5, 0.02], [0.30, -0.12], [0.0001, -0.30]];
      if (def.cut === 'square') { g = lathe(P, 4, PI / 4); g.scale(1.25, 1, 1.25); }
      else { g = lathe(P, def.cut === 'round' ? 12 : 10); }
      if (def.cut === 'marquise') g.scale(0.55, 0.9, 1.0);
      if (def.cut === 'tear') { var pa = g.attributes.position; for (var i = 0; i < pa.count; i++) { var z = pa.getZ(i), x = pa.getX(i); var t = (z + 0.5); pa.setX(i, x * (0.45 + 0.55 * t)); pa.setZ(i, z * 1.15); } g.scale(0.8, 0.9, 1); }
      g = g.toNonIndexed(); g.computeVertexNormals();
      g.translate(0, 0.12, 0); break;
    }
    case 'pearl': g = new THREE.SphereGeometry(0.5, 28, 18); g.translate(0, 0.28, 0); break;
    case 'stud': {
      if (def.shape === 'star') { var s = new THREE.Shape(); for (var i = 0; i < 10; i++) { var r = i % 2 ? 0.22 : 0.5, a = -PI / 2 + i * PI / 5; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); g = ext(s, 0.06, 0.07, 0.05); }
      else if (def.shape === 'heart') { var h = new THREE.Shape(); h.moveTo(0, -0.42); h.bezierCurveTo(-0.55, -0.05, -0.45, 0.42, 0, 0.18); h.bezierCurveTo(0.45, 0.42, 0.55, -0.05, 0, -0.42); g = ext(h, 0.08, 0.08, 0.06); }
      else { g = new THREE.SphereGeometry(0.5, 22, 12, 0, TAU, 0, PI / 2); g.scale(1, 0.55, 1); }
      break;
    }
    case 'ribbon': {
      var sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(-0.15, 0.25, -0.55, 0.38, -0.55, 0.08); sh.bezierCurveTo(-0.55, -0.2, -0.2, -0.12, 0, 0); sh.bezierCurveTo(0.2, -0.12, 0.55, -0.2, 0.55, 0.08); sh.bezierCurveTo(0.55, 0.38, 0.15, 0.25, 0, 0);
      var tails = new THREE.Shape(); tails.moveTo(-0.06, -0.02); tails.lineTo(-0.3, -0.5); tails.lineTo(-0.16, -0.44); tails.lineTo(0, -0.08); tails.lineTo(0.16, -0.44); tails.lineTo(0.3, -0.5); tails.lineTo(0.06, -0.02); tails.closePath();
      var g1 = ext(sh, 0.06, 0.09, 0.07), g2 = ext(tails, 0.03, 0.04, 0.03), knot = new THREE.SphereGeometry(0.11, 16, 10); knot.scale(1, 0.9, 1); knot.translate(0, 0.16, 0);
      g = mergeGeos([g1, g2, knot]); break;
    }
    case 'bear': {
      var head = new THREE.SphereGeometry(0.4, 28, 18); head.scale(1, 0.55, 0.9); head.translate(0, 0.2, 0.04);
      var e1 = new THREE.SphereGeometry(0.15, 16, 10); e1.scale(1, 0.6, 1); e1.translate(-0.3, 0.2, -0.27);
      var e2 = e1.clone(); e2.translate(0.6, 0, 0);
      var mz = new THREE.SphereGeometry(0.16, 16, 10); mz.scale(1.2, 0.55, 0.9); mz.translate(0, 0.36, 0.18);
      g = mergeGeos([head, e1, e2, mz]);
      // colour attribute: muzzle lighter, inner ear lighter
      var pa2 = g.attributes.position, cols = [];
      for (var i = 0; i < pa2.count; i++) { var y = pa2.getY(i), z = pa2.getZ(i), x = pa2.getX(i); var c = 1; if (y > 0.3 && z > 0.12 && Math.abs(x) < 0.2) c = 1.35; cols.push(c, c, c); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      break;
    }
    case 'flower': {
      var parts = [];
      for (var i = 0; i < 5; i++) { var p = new THREE.SphereGeometry(0.22, 16, 10); p.scale(1, 0.38, 1.25); p.translate(0, 0.1, 0.24); p.rotateY(i * TAU / 5); parts.push(p); }
      var c = new THREE.SphereGeometry(0.12, 14, 10); c.scale(1, 0.7, 1); c.translate(0, 0.2, 0); parts.push(c);
      g = mergeGeos(parts);
      var pa3 = g.attributes.position, cl = [];
      for (var i = 0; i < pa3.count; i++) { var x = pa3.getX(i), z = pa3.getZ(i), y = pa3.getY(i); var r = Math.sqrt(x * x + z * z); var yel = r < 0.12 && y > 0.12; cl.push(yel ? 1.0 : 1, yel ? 0.85 : 1, yel ? 0.35 : 1); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      break;
    }
  }
  g.computeBoundingSphere();
  PART_GEO[key] = g;
  return g;
}
function mergeGeos(list) {
  var P = [], N = [], I = [], off = 0;
  list.forEach(function (g) {
    if (!g.index) g = g; var gi = g.index ? g : g;
    var pa = gi.attributes.position, na = gi.attributes.normal;
    for (var i = 0; i < pa.count; i++) { P.push(pa.getX(i), pa.getY(i), pa.getZ(i)); N.push(na.getX(i), na.getY(i), na.getZ(i)); }
    if (gi.index) { var ix = gi.index.array; for (var k = 0; k < ix.length; k++) I.push(ix[k] + off); } else { for (var k = 0; k < pa.count; k++) I.push(k + off); }
    off += pa.count;
  });
  var G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setIndex(I);
  return G;
}
function partMaterial(def) {
  if (PART_MAT[def.id]) return PART_MAT[def.id];
  var m;
  switch (def.kind) {
    case 'stone':
      m = new THREE.MeshPhysicalMaterial({ color: def.color, metalness: 0.15, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.0, flatShading: true, envMapIntensity: 2.6, reflectivity: 1 });
      m.onBeforeCompile = function (sh) {
        sh.uniforms.uAB = { value: def.ab ? 1 : 0.35 };
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uAB;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); vec3 vd = normalize(vViewPosition); float h = fract(sin(dot(fn.xy*31.7+fn.z*7.1, vec2(12.9898,78.233)))*43758.5453); float f = pow(abs(dot(fn, vd)), 3.0); vec3 rb = 0.5 + 0.5*cos(6.2831*(vec3(0.0,0.33,0.67) + h + f)); totalEmissiveRadiance += rb * (0.12 + 0.9*step(0.72, h)*f) * uAB * diffuseColor.rgb; totalEmissiveRadiance += vec3(1.0)*step(0.93, h)*0.6; }');
      };
      m.customProgramCacheKey = function () { return 'pp-stone' + (def.ab ? 1 : 0); };
      break;
    case 'pearl':
      m = new THREE.MeshPhysicalMaterial({ color: def.color, roughness: 0.22, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.4 });
      m.onBeforeCompile = function (sh) {
        sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ vec3 vd = normalize(vViewPosition); float fr = pow(1.0 - abs(dot(normal, vd)), 2.0); reflectedLight.indirectSpecular += (0.5 + 0.5*cos(6.2831*(vec3(0.0,0.2,0.5) + fr*0.8))) * fr * 0.35; reflectedLight.indirectDiffuse += vec3(0.08,0.06,0.07); }');
      };
      m.customProgramCacheKey = function () { return 'pp-pearl'; };
      break;
    case 'stud': m = new THREE.MeshStandardMaterial({ color: def.color, metalness: 1, roughness: 0.16, envMapIntensity: 1.8 }); break;
    case 'ribbon': m = new THREE.MeshPhysicalMaterial({ color: def.color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }); break;
    case 'bear': m = new THREE.MeshPhysicalMaterial({ color: def.color, roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.15, vertexColors: true }); break;
    case 'flower': m = new THREE.MeshPhysicalMaterial({ color: def.color, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1, vertexColors: true }); break;
  }
  PART_MAT[def.id] = m;
  return m;
}
// small dark features for the bear (eyes / nose) as one shared geometry
var BEAR_FACE = null;
function bearFace() {
  if (BEAR_FACE) return BEAR_FACE;
  var a = new THREE.SphereGeometry(0.045, 10, 8); a.translate(-0.13, 0.42, 0.05);
  var b = a.clone(); b.translate(0.26, 0, 0);
  var c = new THREE.SphereGeometry(0.05, 10, 8); c.scale(1.2, 0.8, 1); c.translate(0, 0.46, 0.22);
  BEAR_FACE = { g: mergeGeos([a, b, c]), m: new THREE.MeshPhysicalMaterial({ color: '#2a1810', roughness: 0.2, clearcoat: 1 }) };
  return BEAR_FACE;
}

function partSurface(n, u, v) {
  var xz = nailUVtoXZ(n, u, v), hm = n.hm, e = 0.0004;
  var y = plateY(hm, xz[0], xz[1]);
  var dx = (plateY(hm, xz[0] + e, xz[1]) - plateY(hm, xz[0] - e, xz[1])) / (2 * e);
  var dz = (plateY(hm, xz[0], xz[1] + e) - plateY(hm, xz[0], xz[1] - e)) / (2 * e);
  var nrm = new THREE.Vector3(-dx, 1, -dz).normalize();
  return { p: new THREE.Vector3(xz[0], y + 0.00062, xz[1]), n: nrm };
}
var _pq1 = null, _pq2 = null, _pup = null;
function placePartMesh(n, i) {
  var pd = n.parts[i], def = PARTS_BY_ID[pd.id]; if (!def) return;
  var o = n.partMeshes[i];
  if (!o) {
    o = new THREE.Group();
    var m = new THREE.Mesh(partGeometry(def), partMaterial(def)); m.castShadow = true; o.add(m);
    if (def.kind === 'bear') { var bf = bearFace(); o.add(new THREE.Mesh(bf.g, bf.m)); }
    o.userData.part = { n: n, i: i };
    m.userData.part = o.userData.part;
    n.group.add(o); n.partMeshes[i] = o;
  }
  o.userData.part.i = i;
  if (!_pq1) { _pq1 = new THREE.Quaternion(); _pq2 = new THREE.Quaternion(); _pup = new THREE.Vector3(0, 1, 0); }
  var S = partSurface(n, pd.u, pd.v);
  o.position.copy(S.p);
  _pq1.setFromUnitVectors(_pup, S.n); _pq2.setFromAxisAngle(_pup, pd.rot || 0);
  o.quaternion.copy(_pq1).multiply(_pq2);
  var sc = def.size * 0.001 * (pd.s || 1);
  o.scale.set(sc, sc, sc);
}
function setNailParts(n, list) {
  if (!n.partMeshes) n.partMeshes = [];
  n.partMeshes.forEach(function (o) { if (o) n.group.remove(o); });
  n.partMeshes = [];
  n.parts = (list || []).map(partData);
  for (var i = 0; i < n.parts.length; i++) placePartMesh(n, i);
  if (PART_SEL && PART_SEL.n === n && PART_SEL.i >= n.parts.length) PART_SEL = null;
}
function refreshParts(n) { if (n.parts) for (var i = 0; i < n.parts.length; i++) placePartMesh(n, i); }
function partTap(n, x, y) {
  var u = x / n.W, v = y / n.H;
  // tap near an existing part -> select it
  var best = -1, bd = 1e9;
  (n.parts || []).forEach(function (p, i) { var dx = (p.u - u) * n.mmW, dy = (p.v - v) * n.mmH, d = Math.sqrt(dx * dx + dy * dy); var def = PARTS_BY_ID[p.id]; if (d < def.size * (p.s || 1) * 0.6 + 0.5 && d < bd) { bd = d; best = i; } });
  if (best >= 0) { PART_SEL = { n: n, i: best }; paintChanged(); return; }
  // keep it on the nail
  if (nailMaskAt(n, x, y) < 0.5) {
    if (assistLevel() === 'low') { /* allowed to fall off: refuse */ if (typeof SFX !== 'undefined') SFX.play('uiNo'); return; }
    var b = n.nailBox, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    for (var t = 0; t < 20 && nailMaskAt(n, x, y) < 0.6; t++) { x = lerp(x, cx, 0.2); y = lerp(y, cy, 0.2); }
    u = x / n.W; v = y / n.H;
  }
  if ((n.parts || []).length >= 8) { if (typeof SFX !== 'undefined') SFX.play('uiNo'); return; }
  pushUndo([n]);
  var pid = PAINT.opt.part;
  n.parts.push({ id: pid, u: u, v: v, rot: PARTS_BY_ID[pid].kind === 'stone' ? 0 : 0, s: 1 });
  if (!n.partMeshes) n.partMeshes = [];
  placePartMesh(n, n.parts.length - 1);
  PART_SEL = { n: n, i: n.parts.length - 1 };
  var o = n.partMeshes[n.parts.length - 1]; o.userData.pop = 0;
  if (typeof SFX !== 'undefined') SFX.play('partPlace');
  paintChanged();
}
var PART_DRAG = null;
function partDragBegin(n, i) { pushUndo([n]); PART_SEL = { n: n, i: i }; PART_DRAG = { n: n, i: i }; if (typeof SFX !== 'undefined') SFX.play('tweezer'); paintChanged(); }
function partDragMove(x, y) {
  var D = PART_DRAG; if (!D) return; var n = D.n;
  if (nailMaskAt(n, x, y) < 0.4 && assistLevel() !== 'low') return;
  n.parts[D.i].u = x / n.W; n.parts[D.i].v = y / n.H; placePartMesh(n, D.i);
}
function partDragEnd() { if (PART_DRAG) { PART_DRAG = null; if (typeof SFX !== 'undefined') SFX.play('partPlace'); paintChanged(); } }
function partAdjust(what) {
  if (!PART_SEL) return; var n = PART_SEL.n, i = PART_SEL.i, p = n.parts[i]; if (!p) { PART_SEL = null; return; }
  pushUndo([n]);
  if (what === 'rot') p.rot = (p.rot || 0) + PI / 8;
  if (what === 'big') p.s = clamp((p.s || 1) + 0.15, 0.55, 1.6);
  if (what === 'small') p.s = clamp((p.s || 1) - 0.15, 0.55, 1.6);
  if (what === 'del') { n.parts.splice(i, 1); setNailParts(n, n.parts); PART_SEL = null; if (typeof SFX !== 'undefined') SFX.play('uiBack'); paintChanged(); return; }
  placePartMesh(n, i); if (typeof SFX !== 'undefined') SFX.play('uiTick'); paintChanged();
}
function updatePartsFx(dt, t) {
  // selection pulse
  if (PART_SEL) { var n = PART_SEL.n, o = n.partMeshes && n.partMeshes[PART_SEL.i]; if (o) { var def = PARTS_BY_ID[n.parts[PART_SEL.i].id]; var sc = def.size * 0.001 * (n.parts[PART_SEL.i].s || 1) * (1 + 0.06 * Math.sin(t * 8)); o.scale.set(sc, sc, sc); } }
}


// ===== 20_tex.js =====
// =============================================================================
// Procedural textures (canvas): wallpaper, floor, marble, velvet, towel, lace, neon, city
// =============================================================================
var TEX = {};
function noiseCanvas(w, h, fn) {
  var c = mkCanvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data;
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var v = fn(x, y), i = (x + y * w) * 4; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = v[3] == null ? 255 : v[3]; }
  g.putImageData(id, 0, 0); return c;
}
function texWallpaper() {
  var c = mkCanvas(512, 512), g = c.getContext('2d');
  g.fillStyle = '#f8d9df'; g.fillRect(0, 0, 512, 512);
  for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f9e3e7' : '#f6d2da'; g.fillRect(i * 64, 0, 64, 512); }
  g.strokeStyle = 'rgba(207,174,107,0.55)'; g.lineWidth = 1.5; for (var i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 64 + 0.5, 0); g.lineTo(i * 64 + 0.5, 512); g.stroke(); }
  // tiny hearts & dots
  for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
    var cx = x * 64 + 32, cy = y * 64 + (x % 2 ? 0 : 32);
    if ((x + y) % 2) { g.fillStyle = 'rgba(232,135,159,0.42)'; heartPath(g, cx, cy, 6); g.fill(); }
    else { g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(cx, cy, 2.2, 0, TAU); g.fill(); }
  }
  // paper grain
  var id = g.getImageData(0, 0, 512, 512), d = id.data;
  for (var i = 0; i < d.length; i += 4) { var n = (Math.random() - 0.5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  return c;
}
function texWainscot() {
  var c = mkCanvas(512, 256), g = c.getContext('2d');
  g.fillStyle = '#a9dccb'; g.fillRect(0, 0, 512, 256);
  for (var i = 0; i < 4; i++) {
    var x = i * 128 + 14; g.fillStyle = '#b8e4d5'; roundRect(g, x, 28, 100, 200, 8); g.fill();
    g.strokeStyle = 'rgba(70,120,105,0.35)'; g.lineWidth = 3; roundRect(g, x, 28, 100, 200, 8); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1.5; roundRect(g, x + 3, 31, 94, 194, 6); g.stroke();
  }
  g.fillStyle = '#cfae6b'; g.fillRect(0, 0, 512, 10); g.fillStyle = '#e9d39b'; g.fillRect(0, 2, 512, 3);
  return c;
}
function texFloor() {
  // herringbone light wood
  var c = mkCanvas(512, 512), g = c.getContext('2d');
  g.fillStyle = '#d9b99b'; g.fillRect(0, 0, 512, 512);
  var bw = 32, bl = 128;
  for (var row = -4; row < 12; row++) for (var col = -2; col < 10; col++) {
    for (var k = 0; k < 2; k++) {
      g.save();
      var x = col * bw * 2 + (k ? bw : 0), y = row * bw * 2 + (k ? bw : 0) + col * 0;
      g.translate(x + row * 0, y);
      g.rotate(k ? -PI / 4 : PI / 4);
      var tone = 200 + Math.random() * 30;
      g.fillStyle = 'rgb(' + (tone + 20 | 0) + ',' + (tone - 15 | 0) + ',' + (tone - 55 | 0) + ')';
      g.fillRect(0, 0, bl, bw - 2);
      g.strokeStyle = 'rgba(120,80,50,0.12)'; g.lineWidth = 1;
      for (var s = 0; s < 6; s++) { g.beginPath(); var yy = Math.random() * bw; g.moveTo(0, yy); g.bezierCurveTo(bl * 0.3, yy + RR(-3, 3), bl * 0.6, yy + RR(-3, 3), bl, yy + RR(-2, 2)); g.stroke(); }
      g.restore();
    }
  }
  return c;
}
function texMarble(base, vein, size) {
  size = size || 512;
  var b = hexToRgb(base || '#fbf3f1'), v = hexToRgb(vein || '#c9a7ad');
  return noiseCanvas(size, size, function (x, y) {
    var u = x / size * 4, w = y / size * 4;
    var n = fbm(u * 1.3 + fbm(u, w, 4) * 2.2, w * 1.3, 5);
    var t = Math.pow(1 - Math.abs(Math.sin((u + w * 0.6 + n * 3.2) * 2.2)), 9) * 0.65;
    var t2 = Math.pow(1 - Math.abs(Math.sin((u * 0.5 - w + n * 5) * 3)), 18) * 0.35;
    var k = clamp(t + t2, 0, 1), s = (vnoise(x * 0.3, y * 0.3) - 0.5) * 6;
    return [lerp(b[0], v[0], k) + s, lerp(b[1], v[1], k) + s, lerp(b[2], v[2], k) + s];
  });
}
function texVelvet(hex) {
  var c0 = hexToRgb(hex);
  return noiseCanvas(256, 256, function (x, y) { var n = (fbm(x * 0.05, y * 0.05, 3) - 0.5) * 30 + (Math.random() - 0.5) * 10; return [c0[0] + n, c0[1] + n, c0[2] + n]; });
}
function texTowel() {
  var c = mkCanvas(256, 256), g = c.getContext('2d');
  var id = g.createImageData(256, 256), d = id.data;
  for (var y = 0; y < 256; y++) for (var x = 0; x < 256; x++) {
    var loop = 0.5 + 0.5 * Math.sin(x * 1.6 + Math.sin(y * 0.9) * 1.3) * Math.sin(y * 1.6 + Math.sin(x * 0.8));
    var v = 236 + loop * 14 + (Math.random() - 0.5) * 16;
    var stripe = (y > 200 && y < 216) || (y > 222 && y < 228);
    var i = (x + y * 256) * 4;
    if (stripe) { d[i] = 236; d[i + 1] = 150 + loop * 20; d[i + 2] = 172 + loop * 10; }
    else { d[i] = v; d[i + 1] = v - 6; d[i + 2] = v - 4; }
    d[i + 3] = 255;
  }
  g.putImageData(id, 0, 0); return c;
}
function texLace() {
  var c = mkCanvas(256, 512), g = c.getContext('2d');
  g.clearRect(0, 0, 256, 512);
  g.fillStyle = 'rgba(255,250,246,0.30)'; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2;
  for (var y = 0; y < 512; y += 64) for (var x = 0; x < 256; x += 64) {
    var cx = x + 32 + ((y / 64) % 2 ? 32 : 0), cy = y + 32;
    for (var i = 0; i < 6; i++) { var a = i * TAU / 6; g.beginPath(); g.ellipse(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 10, 5, a, 0, TAU); g.stroke(); }
    g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.stroke();
    g.beginPath(); g.arc(cx, cy, 26, 0, TAU); g.setLineDash([3, 4]); g.stroke(); g.setLineDash([]);
  }
  // scalloped hem
  g.fillStyle = 'rgba(255,255,255,0.85)'; for (var x = 0; x < 256; x += 16) { g.beginPath(); g.arc(x + 8, 504, 8, 0, PI); g.fill(); }
  return c;
}
function texNeon(text, sub) {
  var c = mkCanvas(1024, 320), g = c.getContext('2d');
  g.clearRect(0, 0, 1024, 320);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '150px "Pacifico", "Brush Script MT", cursive';
  g.lineJoin = 'round';
  for (var pass = 0; pass < 3; pass++) {
    g.shadowColor = '#ff5fa2'; g.shadowBlur = [40, 18, 4][pass];
    g.strokeStyle = ['rgba(255,95,162,0.6)', 'rgba(255,140,190,0.9)', '#fff5fa'][pass]; g.lineWidth = [14, 8, 3][pass];
    g.strokeText(text, 512, 140);
  }
  if (sub) { g.font = '700 46px "Quicksand", sans-serif'; g.shadowColor = '#7ff0d0'; g.shadowBlur = 16; g.fillStyle = '#e9fff8'; g.fillText(sub, 512, 268); }
  return c;
}
function texCity() {
  // night street seen through a rainy window (distant, blurred)
  var c = mkCanvas(512, 512), g = c.getContext('2d');
  var gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0b0d1c'); gr.addColorStop(0.55, '#1a1730'); gr.addColorStop(1, '#2a1c2c');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // buildings
  for (var i = 0; i < 9; i++) {
    var x = i * 60 - 20 + RR(-10, 10), w = RR(50, 90), top = RR(90, 260);
    g.fillStyle = 'rgb(' + RI(16, 28) + ',' + RI(16, 26) + ',' + RI(30, 44) + ')'; g.fillRect(x, top, w, 512 - top);
    for (var wy = top + 10; wy < 420; wy += 16) for (var wx = x + 6; wx < x + w - 8; wx += 12) if (Math.random() < 0.35) { g.fillStyle = pick(['rgba(255,214,150,0.8)', 'rgba(255,240,210,0.6)', 'rgba(150,200,255,0.5)']); g.fillRect(wx, wy, 6, 8); }
  }
  // signboards
  var signs = [['#ff4f8f', 'くすり'], ['#4fd0ff', 'カラオケ'], ['#ffd24f', 'らーめん'], ['#8cff8c', 'コイン']];
  for (var i = 0; i < 4; i++) {
    g.save(); g.shadowColor = signs[i][0]; g.shadowBlur = 20; g.fillStyle = signs[i][0];
    var sx = 40 + i * 120 + RR(-15, 15), sy = RR(250, 330); g.fillRect(sx, sy, 16, 70);
    g.font = '700 13px "Zen Maru Gothic", sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center';
    for (var k = 0; k < signs[i][1].length; k++) g.fillText(signs[i][1][k], sx + 8, sy + 16 + k * 16);
    g.restore();
  }
  // street & reflections
  var gr2 = g.createLinearGradient(0, 420, 0, 512); gr2.addColorStop(0, '#2c2032'); gr2.addColorStop(1, '#130f18'); g.fillStyle = gr2; g.fillRect(0, 420, 512, 92);
  for (var i = 0; i < 26; i++) { var x = RR(0, 512), y = RR(380, 470), r = RR(6, 22); var cc = pick(['255,190,120', '255,110,160', '120,200,255', '255,240,200']); var rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(' + cc + ',0.9)'); rg.addColorStop(1, 'rgba(' + cc + ',0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(' + cc + ',0.12)'; g.fillRect(x - 2, y, 4, 60); }
  return c;
}
function texWoodDark() {
  return noiseCanvas(256, 256, function (x, y) { var n = fbm(x * 0.02, y * 0.2, 4); var r = Math.sin((x * 0.05 + n * 6)) * 0.5 + 0.5; var v = 92 + r * 30 + (Math.random() - 0.5) * 8; return [v + 30, v + 6, v - 18]; });
}
function texRoughNoise() {
  return noiseCanvas(128, 128, function (x, y) { var v = 128 + (fbm(x * 0.1, y * 0.1, 3) - 0.5) * 140 + (Math.random() - 0.5) * 30; return [v, v, v]; });
}
function texPoster(lines, bg, fg) {
  var c = mkCanvas(256, 360), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 360);
  g.strokeStyle = '#cfae6b'; g.lineWidth = 4; g.strokeRect(10, 10, 236, 340);
  g.fillStyle = fg; g.textAlign = 'center';
  lines.forEach(function (l, i) { g.font = (l.f || '700 24px "Zen Maru Gothic"'); g.fillText(l.t, 128, l.y); });
  return c;
}
// fullscreen-friendly face image prepared for projection on the head (feathered into black)
function texFaceFromImage(img, crop) {
  var c = mkCanvas(512, 512), g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
  var iw = img.width, ih = img.height, s = crop.s * Math.min(iw, ih);
  g.drawImage(img, crop.cx * iw - s / 2, crop.cy * ih - s / 2, s, s, 0, 0, 512, 512);
  var rg = g.createRadialGradient(256, 256, 120, 256, 256, 256);
  rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(0.7, 'rgba(0,0,0,0.25)'); rg.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
  return c;
}


// ===== 21_room.js =====
// =============================================================================
// Salon room: table, cushion, towel, LED lamp, bottles, mirror, neon, window, curtain
// World: hand rests near origin, +Z toward the technician (camera), customer at -Z
// =============================================================================
var ROOM = { objs: {}, mats: {}, upd: [] };
var TABLE_Y = -0.036;

function stdMat(o) { return new THREE.MeshStandardMaterial(o); }
function physMat(o) { return new THREE.MeshPhysicalMaterial(o); }
function roundedRectShape(w, h, r) {
  var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function archShape(w, h) { var s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, PI, false); s.lineTo(-r, 0); return s; }
function addMesh(parent, geo, mat, x, y, z, opt) {
  var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0);
  if (opt) { if (opt.rx) m.rotation.x = opt.rx; if (opt.ry) m.rotation.y = opt.ry; if (opt.rz) m.rotation.z = opt.rz; if (opt.cast) m.castShadow = true; if (opt.recv) m.receiveShadow = true; if (opt.s) m.scale.setScalar(opt.s); if (opt.name) m.name = opt.name; }
  parent.add(m); return m;
}

function buildRoom(scene, Q) {
  var R0 = new THREE.Group(); R0.name = 'room'; scene.add(R0); ROOM.group = R0;
  var M = ROOM.mats;
  var aniso = Q >= 2 ? 8 : 4;
  M.wall = stdMat({ map: toTex(texWallpaper(), { repeat: [6, 2], aniso: aniso }), roughness: 0.85 });
  M.wains = stdMat({ map: toTex(texWainscot(), { repeat: [5, 1], aniso: aniso }), roughness: 0.6 });
  M.floor = stdMat({ map: toTex(texFloor(), { repeat: [4, 4], aniso: aniso }), roughness: 0.55, metalness: 0 });
  M.ceil = stdMat({ color: '#fff4ef', roughness: 0.9 });
  M.gold = stdMat({ color: '#d6b06a', metalness: 1, roughness: 0.28 });
  M.cream = stdMat({ color: '#fff7ee', roughness: 0.5 });
  M.mint = stdMat({ color: '#9ed9c6', roughness: 0.55 });
  M.pinkVel = physMat({ map: toTex(texVelvet('#f2a7bc'), { repeat: [2, 2] }), roughness: 0.9, sheen: new THREE.Color('#ffd6e3') });
  M.mintVel = physMat({ map: toTex(texVelvet('#9ed9c6'), { repeat: [2, 2] }), roughness: 0.9, sheen: new THREE.Color('#e3fff6') });
  M.marble = physMat({ map: toTex(texMarble('#fbf1ef', '#d9b3ba'), { aniso: aniso }), roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.12 });
  M.towel = stdMat({ map: toTex(texTowel(), { repeat: [1.6, 1.6] }), roughness: 1 });
  M.white = physMat({ color: '#fbf8f6', roughness: 0.32, clearcoat: 0.6 });
  M.dark = stdMat({ color: '#141018', roughness: 1 });
  M.plantLeaf = stdMat({ color: '#4f9a6b', roughness: 0.55, side: THREE.DoubleSide });
  M.pot = physMat({ color: '#f7c9d4', roughness: 0.35, clearcoat: 0.5 });
  M.woodDark = stdMat({ map: toTex(texWoodDark()), roughness: 0.6 });

  var FLOOR = -0.75, CEIL = 1.75, BACK = -1.45, LEFT = -1.35, RIGHT = 1.35, FRONT = 1.35;
  ROOM.bounds = { FLOOR: FLOOR, CEIL: CEIL, BACK: BACK, LEFT: LEFT, RIGHT: RIGHT, FRONT: FRONT };
  // ---- shell ----
  var W = RIGHT - LEFT, D = FRONT - BACK, Hh = CEIL - FLOOR;
  addMesh(R0, new THREE.PlaneGeometry(W, D), M.floor, 0, FLOOR, (FRONT + BACK) / 2, { rx: -PI / 2, recv: true });
  addMesh(R0, new THREE.PlaneGeometry(W, D), M.ceil, 0, CEIL, (FRONT + BACK) / 2, { rx: PI / 2 });
  var wallH = Hh - 0.8, wy = FLOOR + 0.8 + wallH / 2;
  function wall(w, x, z, ry, len) {
    addMesh(R0, new THREE.PlaneGeometry(len, wallH), M.wall, x, wy, z, { ry: ry });
    addMesh(R0, new THREE.PlaneGeometry(len, 0.8), M.wains, x, FLOOR + 0.4, z, { ry: ry });
    var rail = addMesh(R0, new THREE.BoxGeometry(len, 0.025, 0.02), M.gold, x, FLOOR + 0.8, z, { ry: ry });
  }
  wall(0, 0, BACK, 0, W); wall(0, LEFT, (FRONT + BACK) / 2, PI / 2, D); wall(0, RIGHT, (FRONT + BACK) / 2, -PI / 2, D); wall(0, 0, FRONT, PI, W);

  // ---- table ----
  var tg = new THREE.Group(); R0.add(tg); ROOM.table = tg;
  var topG = new THREE.ExtrudeGeometry(roundedRectShape(1.0, 0.62, 0.12), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 10 });
  topG.rotateX(-PI / 2);
  var top = addMesh(tg, topG, M.marble, 0, TABLE_Y - 0.036, -0.12, { recv: true });
  var trimG = new THREE.ExtrudeGeometry(roundedRectShape(1.02, 0.64, 0.125), { depth: 0.012, bevelEnabled: false, curveSegments: 10 }); trimG.rotateX(-PI / 2);
  addMesh(tg, trimG, M.gold, 0, TABLE_Y - 0.048, -0.12);
  addMesh(tg, new THREE.BoxGeometry(0.9, 0.6, 0.5), M.cream, 0, TABLE_Y - 0.36, -0.12);
  // towel (gently crumpled)
  var twG = new THREE.PlaneGeometry(0.26, 0.34, 24, 24); twG.rotateX(-PI / 2);
  var tp = twG.attributes.position; for (var i = 0; i < tp.count; i++) { var x = tp.getX(i), z = tp.getZ(i); tp.setY(i, (vnoise(x * 30 + 3, z * 30) - 0.5) * 0.004 + 0.002 * Math.sin(z * 40)); }
  twG.computeVertexNormals();
  ROOM.towel = addMesh(tg, twG, M.towel, 0.0, TABLE_Y + 0.0015, 0.05, { recv: true });
  // arm cushion
  var cu = new THREE.SphereGeometry(1, 32, 16); cu.scale(0.075, 0.03, 0.13);
  ROOM.cushion = addMesh(tg, cu, M.pinkVel, 0, TABLE_Y + 0.006, -0.16, { recv: true, cast: true });
  // LED lamp (dome) on the right
  var lamp = new THREE.Group(); lamp.position.set(0.24, TABLE_Y, -0.04); tg.add(lamp); ROOM.lamp = lamp;
  var shell = new THREE.SphereGeometry(0.085, 32, 16, 0, TAU, 0, PI / 2); shell.scale(1, 0.62, 1.15);
  M.lampShell = physMat({ color: '#fdf6f8', roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide });
  var ls = addMesh(lamp, shell, M.lampShell, 0, 0, 0, { cast: true });
  addMesh(lamp, new THREE.CylinderGeometry(0.086, 0.088, 0.008, 32), M.gold, 0, 0.004, 0);
  M.ledGlow = new THREE.MeshBasicMaterial({ color: '#9d7dff', transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false });
  var glow = new THREE.SphereGeometry(0.08, 24, 12, 0, TAU, 0, PI / 2); glow.scale(1, 0.6, 1.12);
  ROOM.ledGlow = addMesh(lamp, glow, M.ledGlow, 0, 0.001, 0);
  ROOM.ledLight = new THREE.PointLight('#8f7bff', 0, 0.5, 2); ROOM.ledLight.position.set(0, 0.025, 0); lamp.add(ROOM.ledLight);
  // label on lamp
  var lbl = mkCanvas(256, 64), lg = lbl.getContext('2d'); lg.fillStyle = '#e8879f'; lg.font = '40px "Pacifico", cursive'; lg.textAlign = 'center'; lg.fillText('Pinky', 128, 46);
  var lblM = new THREE.MeshBasicMaterial({ map: toTex(lbl), transparent: true }); var lblP = addMesh(lamp, new THREE.PlaneGeometry(0.06, 0.015), lblM, 0, 0.034, 0.095, { rx: -0.6 });
  // bottle rack on the table (left back)
  ROOM.rack = new THREE.Group(); ROOM.rack.position.set(-0.26, TABLE_Y, -0.2); ROOM.rack.rotation.y = 0.35; tg.add(ROOM.rack);
  var acr = physMat({ color: '#ffffff', opacity: 0.35, transparent: true, roughness: 0.05, clearcoat: 1, depthWrite: false });
  addMesh(ROOM.rack, new THREE.BoxGeometry(0.2, 0.012, 0.05), acr, 0, 0.006, 0); addMesh(ROOM.rack, new THREE.BoxGeometry(0.2, 0.03, 0.05), acr, 0, 0.015, -0.05);
  ROOM.rackBottles = [];
  // tablet & phone
  ROOM.tabletCanvas = mkCanvas(512, 384); ROOM.tabletTex = toTex(ROOM.tabletCanvas);
  var tab = new THREE.Group(); tab.position.set(-0.27, TABLE_Y + 0.004, 0.04); tab.rotation.y = 0.5; tg.add(tab); ROOM.tablet = tab;
  addMesh(tab, new THREE.BoxGeometry(0.16, 0.008, 0.12), stdMat({ color: '#f5e4ea', roughness: 0.4 }), 0, 0, 0, { cast: true });
  ROOM.tabletScreen = addMesh(tab, new THREE.PlaneGeometry(0.148, 0.108), new THREE.MeshBasicMaterial({ map: ROOM.tabletTex, toneMapped: false }), 0, 0.0045, 0, { rx: -PI / 2 });
  ROOM.phoneCanvas = mkCanvas(128, 256); ROOM.phoneTex = toTex(ROOM.phoneCanvas);
  var ph = new THREE.Group(); ph.position.set(0.25, TABLE_Y + 0.004, 0.16); ph.rotation.y = -0.4; tg.add(ph); ROOM.phone = ph;
  addMesh(ph, new THREE.BoxGeometry(0.04, 0.006, 0.08), stdMat({ color: '#2a2230', roughness: 0.3 }), 0, 0, 0);
  ROOM.phoneScreen = addMesh(ph, new THREE.PlaneGeometry(0.036, 0.074), new THREE.MeshBasicMaterial({ map: ROOM.phoneTex, toneMapped: false }), 0, 0.0032, 0, { rx: -PI / 2 });
  // tool tray (decor)
  var tray = new THREE.Group(); tray.position.set(0.2, TABLE_Y, 0.2); tray.rotation.y = 0.2; tg.add(tray);
  addMesh(tray, new THREE.BoxGeometry(0.12, 0.006, 0.07), M.gold, 0, 0.003, 0);
  for (var i = 0; i < 4; i++) { var st = addMesh(tray, new THREE.CylinderGeometry(0.0025, 0.0025, 0.1, 8), i % 2 ? M.cream : stdMat({ color: ['#f4a9bc', '#9ed9c6'][i >> 1], roughness: 0.4 }), -0.04 + i * 0.025, 0.009, 0, { rz: PI / 2 }); }

  // ---- back wall: arch mirror, neon, shelves ----
  var mirrorW = 0.95, mirrorH = 1.25, mirrorY = -0.15;
  var frameG = new THREE.ExtrudeGeometry(archShape(mirrorW + 0.08, mirrorH + 0.04), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 3, curveSegments: 24 });
  addMesh(R0, frameG, M.gold, 0, mirrorY - 0.02, BACK + 0.005);
  ROOM.mirror = buildMirror(R0, archShape(mirrorW, mirrorH), 0, mirrorY, BACK + 0.045, Q);
  // vanity bulbs
  ROOM.bulbs = [];
  var bulbM = new THREE.MeshBasicMaterial({ color: '#fff1d8', toneMapped: false });
  for (var i = 0; i < 9; i++) { var a = PI * i / 8; var bx = Math.cos(a) * (mirrorW / 2 + 0.07), by = mirrorY + mirrorH - mirrorW / 2 + Math.sin(a) * (mirrorW / 2 + 0.07); ROOM.bulbs.push(addMesh(R0, new THREE.SphereGeometry(0.018, 12, 8), bulbM, bx, by, BACK + 0.06)); }
  ROOM.bulbMat = bulbM;
  // neon sign
  var neonC = texNeon('Pinky Promise', 'NAIL SALON');
  M.neon = new THREE.MeshBasicMaterial({ map: toTex(neonC), transparent: true, toneMapped: false, depthWrite: false, color: new THREE.Color(2.2, 2.2, 2.2) });
  ROOM.neon = addMesh(R0, new THREE.PlaneGeometry(1.0, 0.31), M.neon, 0, 1.33, BACK + 0.03);
  ROOM.neonLight = new THREE.PointLight('#ff5fa2', 0.45, 3.2, 2); ROOM.neonLight.position.set(0, 1.25, BACK + 0.4); R0.add(ROOM.neonLight);
  // shelves with bottles
  buildShelves(R0, BACK);
  // plants
  buildPlant(R0, -1.05, FLOOR, BACK + 0.35, 1.0); buildPlant(R0, 1.05, FLOOR, BACK + 0.35, 0.8);
  // ---- left wall: staff-room doorway with lace curtain; karte shelf ----
  buildCurtain(R0, LEFT, -0.55);
  var shelfG = new THREE.Group(); shelfG.position.set(LEFT + 0.18, FLOOR, 0.55); shelfG.rotation.y = PI / 2; R0.add(shelfG);
  addMesh(shelfG, new THREE.BoxGeometry(0.9, 1.3, 0.3), M.cream, 0, 0.65, 0);
  for (var r = 0; r < 4; r++) for (var k = 0; k < 9; k++) { addMesh(shelfG, new THREE.BoxGeometry(0.035 + R() * 0.03, 0.22, 0.22), stdMat({ color: pick(['#f4a9bc', '#9ed9c6', '#fff7ee', '#cdb8e6', '#f8eba0']), roughness: 0.6 }), -0.38 + k * 0.09, 0.2 + r * 0.3, 0.02); }
  // ---- right wall: rainy window ----
  ROOM.window = buildWindow(R0, RIGHT, -0.45);
  // sofa under window
  var sofa = new THREE.Group(); sofa.position.set(RIGHT - 0.35, FLOOR, 0.35); sofa.rotation.y = -PI / 2; R0.add(sofa);
  addMesh(sofa, new THREE.BoxGeometry(1.1, 0.35, 0.5), M.mintVel, 0, 0.25, 0); addMesh(sofa, new THREE.BoxGeometry(1.1, 0.45, 0.14), M.mintVel, 0, 0.6, -0.2);
  // ---- front wall (behind technician): entrance door, clock, Mirur poster ----
  var door = new THREE.Group(); door.position.set(0.55, FLOOR, FRONT - 0.01); door.rotation.y = PI; R0.add(door);
  addMesh(door, new THREE.BoxGeometry(0.9, 2.1, 0.04), M.gold, 0, 1.05, 0);
  M.doorGlass = physMat({ color: '#1c2234', roughness: 0.05, metalness: 0.2, clearcoat: 1 });
  addMesh(door, new THREE.PlaneGeometry(0.76, 1.6), M.doorGlass, 0, 1.15, 0.025);
  ROOM.clockCanvas = mkCanvas(256, 256); ROOM.clockTex = toTex(ROOM.clockCanvas);
  ROOM.clock = addMesh(R0, new THREE.CircleGeometry(0.16, 40), new THREE.MeshStandardMaterial({ map: ROOM.clockTex, roughness: 0.4 }), -0.5, 1.2, FRONT - 0.02, { ry: PI });
  var poster = addMesh(R0, new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: toTex(mirurCanvas('wave', 512)), transparent: true, roughness: 0.6 }), -0.95, 0.75, BACK + 0.02);
  ROOM.poster = poster;
  // pendant lights
  ROOM.pendants = [];
  for (var i = 0; i < 2; i++) {
    var px = i ? 0.35 : -0.35, pg = new THREE.Group(); pg.position.set(px, CEIL, -0.3); R0.add(pg);
    addMesh(pg, new THREE.CylinderGeometry(0.002, 0.002, 0.7, 4), M.dark, 0, -0.35, 0);
    var shade = new THREE.SphereGeometry(0.12, 24, 12, 0, TAU, 0, PI * 0.55); addMesh(pg, shade, physMat({ color: '#f7c9d4', roughness: 0.3, side: THREE.DoubleSide, clearcoat: 1 }), 0, -0.72, 0);
    ROOM.pendants.push(addMesh(pg, new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff2dc', toneMapped: false }), 0, -0.76, 0));
  }
  // customer chair
  var ch = new THREE.Group(); ch.position.set(0, FLOOR, -0.72); R0.add(ch); ROOM.chair = ch;
  var back = new THREE.SphereGeometry(0.34, 32, 16, 0, PI, 0, PI); back.scale(1, 1.25, 0.35);
  addMesh(ch, back, M.pinkVel, 0, 0.95, -0.12, { ry: PI });
  addMesh(ch, new THREE.CylinderGeometry(0.3, 0.28, 0.14, 28), M.pinkVel, 0, 0.5, 0);
  addMesh(ch, new THREE.CylinderGeometry(0.03, 0.05, 0.42, 10), M.gold, 0, 0.21, 0);
  // rug (shop item)
  ROOM.rug = addMesh(R0, new THREE.CircleGeometry(0.7, 40), stdMat({ color: '#f9c9d6', roughness: 1 }), 0, FLOOR + 0.003, 0.1, { rx: -PI / 2, recv: true }); ROOM.rug.visible = false;
  buildLights(scene, Q);
  updateClockFace(17, 0);
  drawTablet({ title: 'ご予約', rows: [] });
  drawPhone(null);
  return R0;
}

function buildLights(scene, Q) {
  var hemi = new THREE.HemisphereLight(0xfff0f4, 0x6b5058, 0.12); scene.add(hemi); ROOM.hemi = hemi;
  var key = new THREE.SpotLight(0xfff0e4, 0.95, 3, 0.55, 0.7, 1.2);
  key.position.set(0.12, 0.95, 0.22); key.target.position.set(0, -0.02, 0.04); scene.add(key); scene.add(key.target);
  key.castShadow = true; var sm = Q >= 2 ? 2048 : Q >= 1 ? 1024 : 512; key.shadow.mapSize.set(sm, sm); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.0008; key.shadow.radius = 4;
  key.shadow.camera.near = 0.4; key.shadow.camera.far = 1.6; ROOM.key = key;
  var fill = new THREE.DirectionalLight(0xffd8e6, 0.2); fill.position.set(-0.8, 0.5, 0.6); scene.add(fill); ROOM.fill = fill;
  var win = new THREE.DirectionalLight(0x9fb4ff, 0.14); win.position.set(1.2, 0.4, -0.4); scene.add(win); ROOM.winLight = win;
  var faceL = new THREE.PointLight(0xfff0e8, 0.3, 1.6, 2); faceL.position.set(0, 0.55, -0.1); scene.add(faceL); ROOM.faceLight = faceL;
  ROOM.base = { hemi: 0.12, key: 0.95, fill: 0.2, win: 0.14, face: 0.3, neon: 0.45 };
}

// ---- mirror with planar reflection -------------------------------------------------
function buildMirror(parent, shape, x, y, z, Q) {
  var geo = new THREE.ShapeGeometry(shape, 24);
  var size = Q >= 2 ? 512 : 256;
  var rt = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  var mat = new THREE.ShaderMaterial({
    uniforms: { tRef: { value: rt.texture }, uTexMat: { value: new THREE.Matrix4() }, uOn: { value: 1 }, uTint: { value: new THREE.Color('#f3e9ee') }, uGhost: { value: null }, uGhostAmt: { value: 0 }, uTime: { value: 0 }, uDark: { value: 0 } },
    vertexShader: 'uniform mat4 uTexMat; varying vec4 vRefUv; varying vec2 vUv; varying vec3 vWp; void main(){ vUv = uv; vec4 wp = modelMatrix*vec4(position,1.0); vWp = wp.xyz; vRefUv = uTexMat*wp; gl_Position = projectionMatrix*viewMatrix*wp; }',
    fragmentShader: [
      'uniform sampler2D tRef; uniform sampler2D uGhost; uniform float uOn; uniform vec3 uTint; uniform float uGhostAmt; uniform float uTime; uniform float uDark; varying vec4 vRefUv; varying vec2 vUv; varying vec3 vWp;',
      'float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
      'void main(){ vec2 ruv = vRefUv.xy/vRefUv.w; vec3 c = texture2D(tRef, ruv).rgb; c = mix(vec3(0.16,0.14,0.18), c, uOn);',
      '  float smudge = h(floor(vWp.xy*60.0))*0.04; c = c*uTint*0.92 + smudge*0.3;',
      '  float edge = smoothstep(0.0, 0.03, min(min(vUv.x, 1.0-vUv.x), min(vUv.y, 1.0-vUv.y))); c *= mix(0.6, 1.0, edge);',
      '  if (uGhostAmt > 0.001) { vec2 g = (ruv - 0.5)*vec2(1.0, 1.0) + 0.5; vec3 gc = texture2D(uGhost, clamp(g + vec2(sin(uTime*30.0)*0.003, 0.0), 0.0, 1.0)).rgb; float gm = smoothstep(0.5, 0.2, length(g - 0.5)); c = mix(c, gc*1.2, uGhostAmt*gm); }',
      '  c *= 1.0 - uDark;',
      '  gl_FragColor = vec4(c, 1.0);',
      '  #include <encodings_fragment>',
      '}'
    ].join('\n')
  });
  var m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m);
  var cam = new THREE.PerspectiveCamera(50, 1, 0.05, 10); cam.layers.enable(2);
  var M = { mesh: m, rt: rt, cam: cam, mat: mat, every: Q >= 2 ? 1 : 2, frame: 0, enabled: Q >= 1 };
  return M;
}
var _mv = {};
function renderMirror(renderer, scene, viewCam) {
  var M = ROOM.mirror; if (!M || !M.enabled) { if (M) M.mat.uniforms.uOn.value = 0.25; return; }
  M.frame++; if (M.frame % M.every) return;
  if (!_mv.n) { _mv.n = new THREE.Vector3(); _mv.p = new THREE.Vector3(); _mv.v = new THREE.Vector3(); _mv.t = new THREE.Vector3(); _mv.q = new THREE.Vector3(); _mv.fr = new THREE.Frustum(); _mv.pm = new THREE.Matrix4(); _mv.box = new THREE.Box3(); }
  // visible?
  _mv.pm.multiplyMatrices(viewCam.projectionMatrix, viewCam.matrixWorldInverse); _mv.fr.setFromProjectionMatrix(_mv.pm);
  if (!M.mesh.geometry.boundingBox) M.mesh.geometry.computeBoundingBox();
  _mv.box.copy(M.mesh.geometry.boundingBox).applyMatrix4(M.mesh.matrixWorld);
  if (!_mv.fr.intersectsBox(_mv.box)) return;
  var mp = M.mesh.getWorldPosition(_mv.p), nrm = _mv.n.set(0, 0, 1).applyQuaternion(M.mesh.getWorldQuaternion(_mv.wq || (_mv.wq = new THREE.Quaternion())));
  var cp = _mv.v.setFromMatrixPosition(viewCam.matrixWorld);
  var d = _mv.t.copy(cp).sub(mp).dot(nrm);
  if (d <= 0) return;
  M.cam.position.copy(cp).addScaledVector(nrm, -2 * d);
  _mv.box.getCenter(_mv.q);
  M.cam.up.set(0, 1, 0); M.cam.lookAt(_mv.q);
  var dist = M.cam.position.distanceTo(_mv.q), rad = _mv.box.getSize(_mv.t).length() * 0.5;
  M.cam.fov = clamp(2 * Math.atan(rad / dist) * 180 / PI * 1.1, 10, 100); M.cam.aspect = 1; M.cam.near = Math.max(0.05, d * 0.9); M.cam.far = 8;
  M.cam.updateProjectionMatrix(); M.cam.updateMatrixWorld();
  var tm = M.mat.uniforms.uTexMat.value;
  tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); tm.multiply(M.cam.projectionMatrix); tm.multiply(M.cam.matrixWorldInverse);
  M.mesh.visible = false;
  var oldRT = renderer.getRenderTarget(), oldShadow = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(M.rt); renderer.clear(); renderer.render(scene, M.cam);
  renderer.setRenderTarget(oldRT); renderer.shadowMap.autoUpdate = oldShadow;
  M.mesh.visible = true; M.mat.uniforms.uOn.value = 1;
}

// ---- shelves with instanced bottles ----------------------------------------------
var BOTTLE_GEO = null;
function bottleGeos() {
  if (BOTTLE_GEO) return BOTTLE_GEO;
  var body = new THREE.LatheGeometry([[0.0001, 0], [0.012, 0], [0.0135, 0.002], [0.0135, 0.026], [0.011, 0.031], [0.006, 0.033], [0.0001, 0.033]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 18);
  var cap = new THREE.CylinderGeometry(0.0055, 0.0062, 0.03, 14); cap.translate(0, 0.048, 0);
  BOTTLE_GEO = { body: body, cap: cap };
  return BOTTLE_GEO;
}
function buildShelves(parent, BACK) {
  var G = bottleGeos();
  var cols = POLISH.slice();
  var n = cols.length, sp = [];
  var bodyM = physMat({ roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4 });
  var capM = stdMat({ color: '#f6eef0', roughness: 0.25, metalness: 0.1 });
  var body = new THREE.InstancedMesh(G.body, bodyM, n), cap = new THREE.InstancedMesh(G.cap, capM, n);
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1.25, 1.25, 1.25), pos = new THREE.Vector3(), col = new THREE.Color();
  var idx = 0;
  [-1, 1].forEach(function (side) {
    var x0 = side * 0.88;
    for (var row = 0; row < 4; row++) {
      var y = 0.05 + row * 0.27;
      addMesh(parent, new THREE.BoxGeometry(0.62, 0.016, 0.13), ROOM.mats.cream, x0, y - 0.008, BACK + 0.07);
      addMesh(parent, new THREE.BoxGeometry(0.62, 0.006, 0.004), ROOM.mats.gold, x0, y - 0.004, BACK + 0.135);
      for (var k = 0; k < 13 && idx < n; k++) {
        pos.set(x0 - 0.27 + k * 0.045, y, BACK + 0.07 + (k % 2) * 0.02);
        m4.compose(pos, q, sc); body.setMatrixAt(idx, m4); cap.setMatrixAt(idx, m4);
        col.set(cols[idx].hex); body.setColorAt(idx, col);
        idx++;
      }
    }
  });
  body.count = idx; cap.count = idx;
  body.instanceMatrix.needsUpdate = true; if (body.instanceColor) body.instanceColor.needsUpdate = true;
  parent.add(body); parent.add(cap);
  ROOM.shelfBottles = body;
}
function setRackBottles(ids) {
  var G = bottleGeos();
  ROOM.rackBottles.forEach(function (b) { ROOM.rack.remove(b); });
  ROOM.rackBottles = [];
  ids.slice(0, 8).forEach(function (id, i) {
    var p = POLISH_BY_ID[id]; if (!p) return;
    var g = new THREE.Group(); g.position.set(-0.08 + (i % 4) * 0.05, i < 4 ? 0.012 : 0.03, i < 4 ? 0.0 : -0.05); ROOM.rack.add(g);
    addMesh(g, G.body, physMat({ color: p.hex, roughness: 0.08, clearcoat: 1, metalness: p.type === 'glitter' || p.type === 'magnet' ? 0.5 : 0 }), 0, 0, 0, { cast: true });
    addMesh(g, G.cap, stdMat({ color: '#f6eef0', roughness: 0.25 }), 0, 0, 0);
    ROOM.rackBottles.push(g);
  });
}
function buildPlant(parent, x, y, z, s) {
  var g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  var pot = new THREE.CylinderGeometry(0.16, 0.12, 0.3, 24); addMesh(g, pot, ROOM.mats.pot, 0, 0.15, 0);
  var leaf = new THREE.SphereGeometry(0.1, 10, 6); leaf.scale(0.55, 0.06, 1.3); leaf.translate(0, 0, 0.12);
  for (var i = 0; i < 18; i++) {
    var l = addMesh(g, leaf, ROOM.mats.plantLeaf, 0, 0.32 + R() * 0.55, 0);
    l.rotation.y = R() * TAU; l.rotation.x = -0.3 - R() * 0.7; l.scale.setScalar(0.7 + R() * 0.6);
  }
}
function buildCurtain(parent, LEFT, z) {
  var g = new THREE.Group(); g.position.set(LEFT + 0.01, ROOM.bounds.FLOOR, z); g.rotation.y = PI / 2; parent.add(g); ROOM.curtainGroup = g;
  // dark staff room behind
  addMesh(g, new THREE.BoxGeometry(0.9, 2.0, 0.6), new THREE.MeshBasicMaterial({ color: '#05040a', side: THREE.BackSide }), 0, 1.0, -0.3);
  addMesh(g, new THREE.BoxGeometry(0.98, 0.06, 0.05), ROOM.mats.gold, 0, 2.02, 0.01);
  var geo = new THREE.PlaneGeometry(0.88, 1.85, 24, 30);
  var mat = new THREE.MeshStandardMaterial({ map: toTex(texLace(), { repeat: [2, 2] }), transparent: true, side: THREE.DoubleSide, roughness: 0.9, depthWrite: false, alphaTest: 0.02 });
  var U = { uTime: { value: 0 }, uPush: { value: 0 }, uPushPos: { value: new THREE.Vector2(0, 0.9) } };
  mat.onBeforeCompile = function (sh) {
    sh.uniforms.uTime = U.uTime; sh.uniforms.uPush = U.uPush; sh.uniforms.uPushPos = U.uPushPos;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uPush; uniform vec2 uPushPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat hang = (0.925 - position.y) / 1.85; transformed.z += sin(position.x*14.0 + uTime*1.3)*0.012*hang + sin(position.x*5.0 - uTime*0.7)*0.02*hang; transformed.z += uPush * exp(-dot(position.xy - uPushPos, position.xy - uPushPos)*18.0) * 0.12;');
  };
  ROOM.curtainU = U;
  ROOM.curtain = addMesh(g, geo, mat, 0, 1.0, 0.03);
  // things that can appear behind / through the curtain
  ROOM.curtainSlot = new THREE.Group(); ROOM.curtainSlot.position.set(0, 1.0, -0.05); g.add(ROOM.curtainSlot);
}
function buildWindow(parent, RIGHT, z) {
  var g = new THREE.Group(); g.position.set(RIGHT - 0.01, 0.35, z); g.rotation.y = -PI / 2; parent.add(g);
  addMesh(g, new THREE.BoxGeometry(1.08, 1.08, 0.05), ROOM.mats.cream, 0, 0, -0.02);
  var city = toTex(texCity());
  city.generateMipmaps = true; city.minFilter = THREE.LinearMipmapLinearFilter;
  var mat = new THREE.ShaderMaterial({
    uniforms: { tCity: { value: city }, uTime: { value: 0 }, uRain: { value: 1 }, uFlash: { value: 0 }, uDusk: { value: 0.2 }, uFigure: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: [
      'uniform sampler2D tCity; uniform float uTime; uniform float uRain; uniform float uFlash; uniform float uDusk; uniform float uFigure; varying vec2 vUv;',
      'float h1(float n){ return fract(sin(n)*43758.5453); } vec3 h3(float p){ vec3 q = fract(vec3(p)*vec3(.1031,.11369,.13787)); q += dot(q, q.yzx+19.19); return fract(vec3((q.x+q.y)*q.z,(q.x+q.z)*q.y,(q.y+q.z)*q.x)); }',
      'vec2 drops(vec2 uv, float t, float scale){ vec2 aspect = vec2(2.0,1.0); vec2 u = uv*scale*aspect; u.y += t*0.25; vec2 id = floor(u); vec2 st = fract(u)-vec2(0.5,0.0); vec3 n = h3(id.x*35.2+id.y*2376.1);',
      '  float x = n.x - 0.5; float y = uv.y*20.0; x += sin(y+sin(y))*0.0*(0.5-abs(x)); x *= 0.7; float ti = fract(t+n.z); y = (smoothstep(0.0,0.85,ti)*smoothstep(1.0,0.85,ti)-0.5)*0.9+0.5;',
      '  vec2 p = vec2(x, y); float d = length((st-p)*aspect.yx); float m = smoothstep(0.32, 0.0, d); float trail = smoothstep(0.15, 0.0, abs(st.x-x)*2.0) * smoothstep(-0.05,0.05,st.y-y) * (1.0-st.y) * 0.3;',
      '  return vec2(m + trail, m); }',
      'void main(){ vec2 uv = vUv; float t = uTime*0.35;',
      '  vec2 d1 = drops(uv, t, 6.0); vec2 d2 = drops(uv*1.7+3.1, t*0.8, 7.0); float dr = (d1.x + d2.x*0.7) * uRain;',
      '  vec2 off = vec2(dFdx(dr), dFdy(dr))*3.0;',
      '  float blur = mix(2.5, 0.5, clamp(dr,0.0,1.0)) * uRain + 0.6;',
      '  vec3 c = texture2D(tCity, uv + off, blur).rgb;',
      '  float streak = step(0.985, fract(sin(floor(uv.x*120.0)*13.7)*7.3 + uv.y*0.0)) * fract(uv.y*3.0 + uTime*4.0 + floor(uv.x*120.0)*0.37); c += vec3(0.25,0.28,0.35)*smoothstep(0.85,1.0,streak)*uRain*0.6;',
      '  c = mix(c, vec3(0.32,0.22,0.36), uDusk*0.5); c += uFlash*vec3(0.7,0.75,0.9);',
      '  if (uFigure > 0.001) { vec2 fp = (uv - vec2(0.62, 0.18))*vec2(9.0, 3.0); float body = smoothstep(1.0, 0.8, length(fp*vec2(1.0,0.45))); float head = smoothstep(0.35, 0.25, length((uv - vec2(0.62, 0.42))*vec2(9.0,6.5))); c = mix(c, vec3(0.02,0.015,0.02), (body+head)*uFigure); }',
      '  gl_FragColor = vec4(c*1.15, 1.0);',
      '  #include <encodings_fragment>',
      '}'
    ].join('\n'),
    extensions: { derivatives: true, shaderTextureLOD: true }
  });
  var m = addMesh(g, new THREE.PlaneGeometry(0.96, 0.96), mat, 0, 0, 0.01);
  // frame cross
  addMesh(g, new THREE.BoxGeometry(0.03, 0.96, 0.02), ROOM.mats.cream, 0, 0, 0.02); addMesh(g, new THREE.BoxGeometry(0.96, 0.03, 0.02), ROOM.mats.cream, 0, 0.1, 0.02);
  // sill plant
  return { mesh: m, mat: mat };
}

// ---- dynamic surfaces ----------------------------------------------------------------
function updateClockFace(h, m, glitch) {
  var c = ROOM.clockCanvas; if (!c) return; var g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256); g.fillStyle = '#fff7ee'; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill();
  g.strokeStyle = '#cfae6b'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#e8879f'; for (var i = 0; i < 12; i++) { var a = i * TAU / 12; g.beginPath(); g.arc(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100, i % 3 ? 4 : 8, 0, TAU); g.fill(); }
  var ha = ((h % 12) + m / 60) / 12 * TAU, ma = m / 60 * TAU;
  if (glitch) { ha = -ha; ma = -ma * 3; }
  g.strokeStyle = '#5b3a44'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 58, 128 - Math.cos(ha) * 58); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 88, 128 - Math.cos(ma) * 88); g.stroke();
  g.fillStyle = '#cfae6b'; g.beginPath(); g.arc(128, 128, 9, 0, TAU); g.fill();
  ROOM.clockTex.needsUpdate = true;
}
function drawTablet(o) {
  var c = ROOM.tabletCanvas; if (!c) return; var g = c.getContext('2d');
  g.fillStyle = o.dark ? '#0d0a10' : '#fff7f9'; g.fillRect(0, 0, 512, 384);
  if (o.image) { g.drawImage(o.image, 0, 0, 512, 384); ROOM.tabletTex.needsUpdate = true; return; }
  g.fillStyle = '#f9dde3'; g.fillRect(0, 0, 512, 56);
  g.drawImage(mirurCanvas(o.mirur || 'normal', 128), 8, 2, 52, 52);
  g.fillStyle = '#5b3a44'; g.font = '700 26px "Zen Maru Gothic", sans-serif'; g.fillText(o.title || '', 70, 38);
  (o.rows || []).forEach(function (r, i) {
    var y = 76 + i * 54; g.fillStyle = r.hi ? '#ffe3ea' : '#ffffff'; roundRect(g, 14, y, 484, 46, 10); g.fill();
    g.fillStyle = r.col || '#5b3a44'; g.font = '700 22px "Zen Maru Gothic", sans-serif'; g.fillText(r.t || '', 28, y + 31);
    g.fillStyle = '#b07a88'; g.font = '500 18px "Zen Maru Gothic", sans-serif'; g.fillText(r.s || '', 250, y + 31);
  });
  ROOM.tabletTex.needsUpdate = true;
}
function drawPhone(o) {
  var c = ROOM.phoneCanvas; if (!c) return; var g = c.getContext('2d');
  g.fillStyle = o ? (o.bg || '#2a1f33') : '#09070c'; g.fillRect(0, 0, 128, 256);
  if (o && o.image) { g.drawImage(o.image, -40, 30, 208, 172); }
  if (o && o.text) { g.fillStyle = '#fff'; g.font = '700 16px "Zen Maru Gothic"'; g.textAlign = 'center'; g.fillText(o.text, 64, 220); g.textAlign = 'left'; }
  if (o && o.ring) { g.fillStyle = '#9ed9c6'; g.beginPath(); g.arc(64, 120, 30, 0, TAU); g.fill(); }
  ROOM.phoneTex.needsUpdate = true;
}
function setLED(on) { ROOM.ledOn = on; }
function updateRoom(dt, t) {
  if (ROOM.curtainU) ROOM.curtainU.uTime.value = t;
  if (ROOM.window) ROOM.window.mat.uniforms.uTime.value = t;
  if (ROOM.mirror) ROOM.mirror.mat.uniforms.uTime.value = t;
  var tgt = ROOM.ledOn ? 1 : 0; ROOM.ledAmt = damp(ROOM.ledAmt || 0, tgt, 6, dt);
  if (ROOM.ledGlow) { ROOM.mats.ledGlow.opacity = ROOM.ledAmt * (0.55 + 0.05 * Math.sin(t * 50)); ROOM.ledLight.intensity = ROOM.ledAmt * 2.2; }
  for (var i = 0; i < ROOM.upd.length; i++) ROOM.upd[i](dt, t);
}


// ===== 22_render.js =====
// =============================================================================
// Renderer, camera controller, custom post pipeline (bloom, DOF, ACES, grading,
// grain, glitch, jumpscare composite), env map, particles
// =============================================================================
var RENDER = { ready: false, Q: 1, fx: {}, frames: 0 };
var FX = { exposure: 0.72, bloom: 0.55, dof: 0.0, horror: 0, grain: 0.035, ca: 0, glitch: 0, flicker: 0, vig: 0.28, fade: 0, fadeCol: [0, 0, 0], flash: 0, red: 0, dark: 0, jump: 0, jumpZoom: 1, jumpShake: [0, 0], jumpTex: null, jumpCA: 0, warp: 0, focus: [0.5, 0.5, 0.3, 0.25], filter: 0, sat: 1.06 };

function detectQuality() {
  var saved = SAVE && SAVE.settings && SAVE.settings.quality;
  if (saved === 'low') return 0; if (saved === 'high') return 2; if (saved === 'mid') return 1;
  var ua = navigator.userAgent || '', mobile = /iPhone|iPad|Android|Mobile/i.test(ua);
  return mobile ? 1 : 2;
}
function initRenderer() {
  var Q = RENDER.Q = detectQuality();
  var r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false, preserveDrawingBuffer: false });
  r.outputEncoding = THREE.LinearEncoding; r.toneMapping = THREE.NoToneMapping;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.setClearColor(0x000000, 1);
  CANVAS_HOST.appendChild(r.domElement);
  RENDER.r = r; RENDER.gl2 = r.capabilities.isWebGL2;
  RENDER.half = RENDER.gl2 && !!(r.extensions.get('EXT_color_buffer_float') || r.extensions.get('EXT_color_buffer_half_float'));
  var scene = new THREE.Scene(); scene.background = new THREE.Color('#120e16');
  RENDER.scene = scene;
  var cam = new THREE.PerspectiveCamera(34, 1, 0.01, 12); RENDER.cam = cam;
  setupPost();
  resizeRenderer();
  window.addEventListener('resize', function () { RENDER.needResize = true; });
  window.addEventListener('orientationchange', function () { RENDER.needResize = true; });
  RENDER.ready = true;
}
function setPixelRatio() {
  var dpr = window.devicePixelRatio || 1, Q = RENDER.Q;
  RENDER.pr = Math.min(dpr, Q >= 2 ? 2 : Q >= 1 ? 1.6 : 1.0);
}
function makeRT(w, h, ms) {
  var opt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: RENDER.half ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: !!ms, stencilBuffer: false };
  var rt;
  if (ms && RENDER.gl2 && RENDER.Q >= 1 && THREE.WebGLMultisampleRenderTarget) { rt = new THREE.WebGLMultisampleRenderTarget(w, h, opt); rt.samples = RENDER.Q >= 2 ? 4 : 2; }
  else rt = new THREE.WebGLRenderTarget(w, h, opt);
  return rt;
}
var POST_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
function postMat(fs, uniforms) { return new THREE.ShaderMaterial({ uniforms: uniforms, vertexShader: POST_VS, fragmentShader: fs, depthTest: false, depthWrite: false }); }
function setupPost() {
  var P = RENDER.post = {};
  P.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  P.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); P.quad.frustumCulled = false;
  P.scene = new THREE.Scene(); P.scene.add(P.quad);
  P.pre = postMat('uniform sampler2D t; uniform vec2 px; uniform float th; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv + px*vec2(-1.0,-1.0)).rgb + texture2D(t, vUv + px*vec2(1.0,-1.0)).rgb + texture2D(t, vUv + px*vec2(-1.0,1.0)).rgb + texture2D(t, vUv + px*vec2(1.0,1.0)).rgb; c *= 0.25; float l = max(c.r, max(c.g, c.b)); float k = clamp((l - th) / max(l, 1e-4), 0.0, 1.0); k = k*k*(3.0-2.0*k); gl_FragColor = vec4(c*k, 1.0); }', { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0.82 } });
  P.down = postMat('uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb*4.0; c += texture2D(t, vUv + px*vec2(-1.0,-1.0)).rgb; c += texture2D(t, vUv + px*vec2(1.0,-1.0)).rgb; c += texture2D(t, vUv + px*vec2(-1.0,1.0)).rgb; c += texture2D(t, vUv + px*vec2(1.0,1.0)).rgb; gl_FragColor = vec4(c/8.0, 1.0); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
  P.up = postMat('uniform sampler2D t; uniform sampler2D tAdd; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c = vec3(0.0); c += texture2D(t, vUv + px*vec2(-2.0,0.0)).rgb; c += texture2D(t, vUv + px*vec2(2.0,0.0)).rgb; c += texture2D(t, vUv + px*vec2(0.0,-2.0)).rgb; c += texture2D(t, vUv + px*vec2(0.0,2.0)).rgb; c += texture2D(t, vUv + px*vec2(-1.0,1.0)).rgb*2.0; c += texture2D(t, vUv + px*vec2(1.0,1.0)).rgb*2.0; c += texture2D(t, vUv + px*vec2(-1.0,-1.0)).rgb*2.0; c += texture2D(t, vUv + px*vec2(1.0,-1.0)).rgb*2.0; gl_FragColor = vec4(c/12.0 + texture2D(tAdd, vUv).rgb, 1.0); }', { t: { value: null }, tAdd: { value: null }, px: { value: new THREE.Vector2() } });
  P.copy = postMat('uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t, vUv); }', { t: { value: null } });
  P.comp = postMat(COMP_FS, {
    tScene: { value: null }, tBloom: { value: null }, tBlur: { value: null }, tJump: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 },
    uBloom: { value: 0.5 }, uExposure: { value: 1 }, uDof: { value: 0 }, uFocus: { value: new THREE.Vector4(0.5, 0.5, 0.3, 0.3) }, uHorror: { value: 0 }, uSat: { value: 1.05 },
    uGrain: { value: 0.03 }, uCA: { value: 0 }, uGlitch: { value: 0 }, uFlicker: { value: 0 }, uVig: { value: 0.25 }, uFade: { value: 0 }, uFadeCol: { value: new THREE.Vector3() }, uFlash: { value: 0 }, uRed: { value: 0 }, uDark: { value: 0 },
    uJump: { value: 0 }, uJumpZoom: { value: 1 }, uJumpShake: { value: new THREE.Vector2() }, uJumpAsp: { value: 1.2 }, uJumpCA: { value: 0 }, uHasBloom: { value: 1 }, uHasBlur: { value: 0 }, uFilter: { value: 0 }, uWarp: { value: 0 }
  });
}
var COMP_FS = [
  'uniform sampler2D tScene; uniform sampler2D tBloom; uniform sampler2D tBlur; uniform sampler2D tJump; uniform vec2 uRes; uniform float uTime;',
  'uniform float uBloom; uniform float uExposure; uniform float uDof; uniform vec4 uFocus; uniform float uHorror; uniform float uSat; uniform float uGrain; uniform float uCA; uniform float uGlitch; uniform float uFlicker; uniform float uVig;',
  'uniform float uFade; uniform vec3 uFadeCol; uniform float uFlash; uniform float uRed; uniform float uDark; uniform float uJump; uniform float uJumpZoom; uniform vec2 uJumpShake; uniform float uJumpAsp; uniform float uJumpCA; uniform float uHasBloom; uniform float uHasBlur; uniform float uFilter; uniform float uWarp;',
  'varying vec2 vUv;',
  'float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }',
  'vec3 aces(vec3 x){ x *= 0.6; return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }',
  'vec3 toSRGB(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }',
  'vec3 lum3(vec3 c, float s){ float l = dot(c, vec3(0.2126,0.7152,0.0722)); return mix(vec3(l), c, s); }',
  'void main(){',
  '  vec2 uv = vUv;',
  '  if (uWarp > 0.0) { uv.x += sin(uv.y*18.0 + uTime*3.0)*0.004*uWarp; uv.y += sin(uv.x*14.0 + uTime*2.0)*0.003*uWarp; }',
  '  if (uGlitch > 0.001) { float rowId = floor(uv.y*36.0); float tt = floor(uTime*24.0); float r = hh(vec2(rowId, tt)); if (r < uGlitch*0.55) uv.x += (hh(vec2(rowId*3.1, tt)) - 0.5)*0.18*uGlitch; if (hh(vec2(tt, 7.0)) < uGlitch*0.2) uv.y += (hh(vec2(tt,3.0))-0.5)*0.05; }',
  '  vec2 dc = uv - 0.5; float caA = uCA*0.008 + uGlitch*0.006;',
  '  vec3 c = vec3(texture2D(tScene, uv + dc*caA).r, texture2D(tScene, uv).g, texture2D(tScene, uv - dc*caA).b);',
  '  if (uHasBlur > 0.5 && uDof > 0.001) { vec2 fd = (uv - uFocus.xy)/uFocus.zw; float coc = smoothstep(0.75, 1.6, length(fd)); c = mix(c, texture2D(tBlur, uv).rgb, coc*uDof); }',
  '  if (uHasBloom > 0.5) c += texture2D(tBloom, uv).rgb*uBloom;',
  '  float fl = 1.0 - uFlicker*(0.55 + 0.45*sin(uTime*53.0)*sin(uTime*17.0))*step(0.35, hh(vec2(floor(uTime*14.0), 1.0)));',
  '  c *= uExposure*fl*(1.0 - uDark);',
  '  c = aces(c);',
  // cute grade: lifted pink shadows, slight warmth
  '  vec3 cute = lum3(c, uSat); cute = cute*vec3(1.02, 0.99, 1.0) + vec3(0.025, 0.012, 0.022)*(1.0 - cute);',
  // horror grade: desat, teal shadows, crushed blacks, sickly highlights
  '  vec3 hor = lum3(c, 0.45); hor = pow(hor, vec3(1.18)); hor = hor*vec3(0.92, 1.0, 0.98) + vec3(-0.01, 0.01, 0.012)*(1.0-hor);',
  '  c = mix(cute, hor, uHorror);',
  '  c = mix(c, c*vec3(1.25, 0.45, 0.45), uRed);',
  // photo filters
  '  if (uFilter > 0.5 && uFilter < 1.5) { c = lum3(c, 1.18)*vec3(1.04,0.98,1.02) + 0.03; }',
  '  else if (uFilter > 1.5 && uFilter < 2.5) { float l = dot(c, vec3(0.3,0.59,0.11)); c = vec3(l)*vec3(1.07,0.98,0.86); }',
  '  else if (uFilter > 2.5 && uFilter < 3.5) { c = lum3(c, 0.8)*vec3(1.0,1.02,1.06) + vec3(0.06,0.04,0.07); }',
  '  else if (uFilter > 3.5) { c = lum3(c, 1.3); c = pow(c, vec3(0.92)); }',
  '  float vg = smoothstep(0.95, 0.25, length(dc*vec2(1.0, uRes.y/uRes.x*0.75))); c *= mix(1.0 - uVig - uHorror*0.25, 1.0, vg);',
  // jumpscare overlay (sRGB photo)
  '  if (uJump > 0.001) {',
  '    vec2 ju = (vUv - 0.5); ju.x *= uRes.x/uRes.y; ju /= uJumpZoom; ju.x /= uJumpAsp; ju += 0.5 + uJumpShake;',
  '    float jca = 0.004 + uJumpCA*0.02; vec2 jd = ju - 0.5;',
  '    vec3 j = vec3(texture2D(tJump, ju + jd*jca).r, texture2D(tJump, ju).g, texture2D(tJump, ju - jd*jca).b);',
  '    j = pow(j, vec3(2.2));',
  '    float edge = smoothstep(0.0, 0.18, min(min(ju.x, 1.0-ju.x), min(ju.y, 1.0-ju.y)));',
  '    float sl = 0.88 + 0.12*sin(vUv.y*uRes.y*1.2 + uTime*40.0);',
  '    j *= edge*sl*1.15; j = mix(j, j*vec3(1.2,0.85,0.85), 0.35);',
  '    c = mix(c, j, clamp(uJump, 0.0, 1.0));',
  '  }',
  '  float gr = hh(vUv*uRes + fract(uTime*7.13)*100.0) - 0.5; c += gr*(uGrain + uHorror*0.04 + uJump*0.12);',
  '  c = mix(c, uFadeCol, uFade); c += uFlash;',
  '  gl_FragColor = vec4(toSRGB(c), 1.0);',
  '}'
].join('\n');

function resizeRenderer() {
  var r = RENDER.r; if (!r) return;
  setPixelRatio();
  var w = Math.max(1, ROOT.clientWidth || innerWidth), h = Math.max(1, ROOT.clientHeight || innerHeight);
  RENDER.w = w; RENDER.h = h;
  r.setPixelRatio(RENDER.pr); r.setSize(w, h, false);
  r.domElement.style.width = w + 'px'; r.domElement.style.height = h + 'px';
  var pw = Math.round(w * RENDER.pr), ph = Math.round(h * RENDER.pr);
  var P = RENDER.post;
  ['rtScene', 'b1', 'b2', 'b3', 'b4', 'u3', 'u2', 'u1', 'd1', 'd2'].forEach(function (k) { if (P[k]) P[k].dispose(); P[k] = null; });
  P.rtScene = makeRT(pw, ph, true);
  var Q = RENDER.Q;
  if (Q >= 1) {
    P.b1 = makeRT(pw >> 1, ph >> 1); P.b2 = makeRT(pw >> 2, ph >> 2); P.b3 = makeRT(pw >> 3, ph >> 3); P.b4 = makeRT(pw >> 4, ph >> 4);
    P.u3 = makeRT(pw >> 3, ph >> 3); P.u2 = makeRT(pw >> 2, ph >> 2); P.u1 = makeRT(pw >> 1, ph >> 1);
  }
  if (Q >= 2) { P.d1 = makeRT(pw >> 1, ph >> 1); P.d2 = makeRT(pw >> 2, ph >> 2); }
  P.comp.uniforms.uRes.value.set(pw, ph);
  RENDER.needResize = false;
  if (typeof layoutChanged === 'function') layoutChanged();
  applyViewOffset();
}
function postPass(mat, target) { var P = RENDER.post; P.quad.material = mat; RENDER.r.setRenderTarget(target || null); RENDER.r.render(P.scene, P.cam); }
function setQuality(q) { RENDER.Q = q; if (ROOM.mirror) { ROOM.mirror.enabled = q >= 1; ROOM.mirror.every = q >= 2 ? 1 : 2; } resizeRenderer(); }

// ---- zone-aware camera -------------------------------------------------------------
var CAM = { tgt: null, dir: null, dist: 0.4, goal: null, user: { yaw: 0, pitch: 0, zoom: 1 }, shake: 0, roll: 0, lock: false, fovMul: 1 };
var ZONE = { top: 0, bottom: 1, h: 1, w: 1 }; // hand area in css px (set by UI layout)
function setHandZone(top, bottom) { ZONE.top = top; ZONE.bottom = bottom; ZONE.h = Math.max(60, bottom - top); applyViewOffset(); }
function applyViewOffset() {
  var cam = RENDER.cam; if (!cam || !RENDER.w) return;
  var W = RENDER.w, H = RENDER.h;
  var cy = CAM.fullscreen ? H / 2 : (ZONE.top + ZONE.bottom) / 2;
  var d = Math.abs(cy - H / 2), Hv = H + 2 * d, y0 = cy > H / 2 ? 0 : 2 * d;
  cam.aspect = W / Hv;
  cam.setViewOffset(W, Hv, 0, y0, W, H);
  cam.updateProjectionMatrix();
  CAM.Hv = Hv;
}
// distance so that an object of size (ex, ey) fits the hand zone
function fitDist(ex, ey) {
  var cam = RENDER.cam, t = Math.tan(cam.fov * PI / 360);
  var Hz = CAM.fullscreen ? RENDER.h : ZONE.h, Hv = CAM.Hv || RENDER.h;
  var dy = (ey / 2) / (t * Hz / Hv), dx = (ex / 2) / (t * RENDER.w / Hv);
  return Math.max(dx, dy);
}
function V3(x, y, z) { return new THREE.Vector3(x, y, z); }
function camSet(goal, instant) {
  // goal: { tgt:[x,y,z] | Vector3, dir:[x,y,z], dist, fit:[ex,ey], fov }
  var g = { tgt: goal.tgt.isVector3 ? goal.tgt.clone() : V3(goal.tgt[0], goal.tgt[1], goal.tgt[2]), dir: (goal.dir.isVector3 ? goal.dir.clone() : V3(goal.dir[0], goal.dir[1], goal.dir[2])).normalize(), dist: goal.dist || 0.3, fit: goal.fit, speed: goal.speed || 5, fov: goal.fov || 34 };
  CAM.goal = g; CAM.mode = goal.mode || '';
  if (goal.resetUser !== false) CAM.user = { yaw: 0, pitch: 0, zoom: 1 };
  if (instant || !CAM.tgt) { CAM.tgt = g.tgt.clone(); CAM.dir = g.dir.clone(); CAM.dist = g.fit ? fitDist(g.fit[0], g.fit[1]) : g.dist; RENDER.cam.fov = g.fov; RENDER.cam.updateProjectionMatrix(); applyViewOffset(); }
}
var _cq = null, _ca = null;
function updateCamera(dt) {
  var cam = RENDER.cam, G = CAM.goal; if (!G) return;
  if (!_cq) { _cq = new THREE.Quaternion(); _ca = new THREE.Vector3(); }
  var k = 1 - Math.exp(-G.speed * dt);
  if (Math.abs(cam.fov - G.fov) > 0.01) { cam.fov = lerp(cam.fov, G.fov, k); applyViewOffset(); }
  CAM.tgt.lerp(G.tgt, k);
  CAM.dir.lerp(G.dir, k).normalize();
  var gd = G.fit ? fitDist(G.fit[0], G.fit[1]) : G.dist;
  CAM.dist = lerp(CAM.dist, gd, k);
  // user orbit offsets
  var d = CAM.dir.clone();
  _cq.setFromAxisAngle(_ca.set(0, 1, 0), CAM.user.yaw); d.applyQuaternion(_cq);
  var side = _ca.set(0, 1, 0).cross(d).normalize();
  if (side.lengthSq() > 1e-6) { _cq.setFromAxisAngle(side, -CAM.user.pitch); d.applyQuaternion(_cq); }
  if (d.y > 0.985) { d.y = 0.985; d.normalize(); }
  var dist = CAM.dist * CAM.user.zoom;
  cam.position.copy(CAM.tgt).addScaledVector(d, dist);
  if (CAM.shake > 0) { var s = CAM.shake * dist * 0.03; cam.position.x += (R() - 0.5) * s; cam.position.y += (R() - 0.5) * s; CAM.shake = Math.max(0, CAM.shake - dt * 2.5); }
  cam.up.set(0, 1, 0);
  cam.lookAt(CAM.tgt);
  if (CAM.roll) cam.rotateZ(CAM.roll);
  cam.updateMatrixWorld();
}
function projectToScreen(v) { var p = v.clone().project(RENDER.cam); return [(p.x + 1) / 2 * RENDER.w, (1 - p.y) / 2 * RENDER.h, p.z]; }

// ---- environment map ------------------------------------------------------------------
function buildEnvMap() {
  var r = RENDER.r, scene = RENDER.scene;
  try {
    var pm = new THREE.PMREMGenerator(r);
    var hidden = [];
    scene.traverse(function (o) { var tr = o.material && (o.material.transparent || o.isPoints); if (o.visible && ((o.userData && o.userData.noEnv) || tr)) { o.visible = false; hidden.push(o); } });
    var rt = pm.fromScene(scene, 0.02, 0.05, 6);
    hidden.forEach(function (o) { o.visible = true; });
    scene.environment = rt.texture; RENDER.env = rt; pm.dispose();
  } catch (e) { console.warn('env', e); }
}

// ---- frame -------------------------------------------------------------------------------
function renderFrame(dt, t) {
  var r = RENDER.r, P = RENDER.post, scene = RENDER.scene, cam = RENDER.cam;
  if (RENDER.needResize) resizeRenderer();
  updateCamera(dt);
  if (ROOM.mirror && ROOM.group && ROOM.group.visible) renderMirror(r, scene, cam);
  r.setRenderTarget(P.rtScene); r.clear(); r.render(scene, cam);
  var Q = RENDER.Q, src = P.rtScene.texture;
  var w = P.rtScene.width, h = P.rtScene.height;
  var C = P.comp.uniforms;
  if (Q >= 1 && FX.bloom > 0.001) {
    P.pre.uniforms.t.value = src; P.pre.uniforms.px.value.set(1 / w, 1 / h); postPass(P.pre, P.b1);
    [[P.b1, P.b2], [P.b2, P.b3], [P.b3, P.b4]].forEach(function (pr) { P.down.uniforms.t.value = pr[0].texture; P.down.uniforms.px.value.set(1 / pr[0].width, 1 / pr[0].height); postPass(P.down, pr[1]); });
    [[P.b4, P.b3, P.u3], [P.u3, P.b2, P.u2], [P.u2, P.b1, P.u1]].forEach(function (pr) { P.up.uniforms.t.value = pr[0].texture; P.up.uniforms.tAdd.value = pr[1].texture; P.up.uniforms.px.value.set(0.5 / pr[0].width, 0.5 / pr[0].height); postPass(P.up, pr[2]); });
    C.tBloom.value = P.u1.texture; C.uHasBloom.value = 1;
  } else C.uHasBloom.value = 0;
  if (Q >= 2 && FX.dof > 0.001 && P.d1) {
    P.down.uniforms.t.value = src; P.down.uniforms.px.value.set(1 / w, 1 / h); postPass(P.down, P.d1);
    P.down.uniforms.t.value = P.d1.texture; P.down.uniforms.px.value.set(1.5 / P.d1.width, 1.5 / P.d1.height); postPass(P.down, P.d2);
    C.tBlur.value = P.d2.texture; C.uHasBlur.value = 1;
  } else C.uHasBlur.value = 0;
  C.tScene.value = src; C.uTime.value = t;
  C.uBloom.value = FX.bloom; C.uExposure.value = FX.exposure; C.uDof.value = FX.dof; C.uFocus.value.set(FX.focus[0], FX.focus[1], FX.focus[2], FX.focus[3]);
  C.uHorror.value = FX.horror; C.uSat.value = FX.sat; C.uGrain.value = FX.grain; C.uCA.value = FX.ca; C.uGlitch.value = FX.glitch; C.uFlicker.value = FX.flicker; C.uVig.value = FX.vig;
  C.uFade.value = FX.fade; C.uFadeCol.value.set(FX.fadeCol[0], FX.fadeCol[1], FX.fadeCol[2]); C.uFlash.value = FX.flash; C.uRed.value = FX.red; C.uDark.value = FX.dark;
  C.uJump.value = FX.jump; C.uJumpZoom.value = FX.jumpZoom; C.uJumpShake.value.set(FX.jumpShake[0], FX.jumpShake[1]); C.uJumpCA.value = FX.jumpCA; C.uFilter.value = FX.filter; C.uWarp.value = FX.warp;
  if (FX.jumpTex) { C.tJump.value = FX.jumpTex; C.uJumpAsp.value = FX.jumpAsp || 1.2; }
  postPass(P.comp, null);
  RENDER.frames++;
}
// render the current view into an offscreen image (photo mode)
function captureImage(w, h, filter, framePx) {
  var r = RENDER.r, P = RENDER.post, cam = RENDER.cam;
  var oldW = RENDER.w, oldH = RENDER.h, oldPR = RENDER.pr;
  var rt = makeRT(w, h, true), out = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType });
  var oldAsp = cam.aspect, oldView = cam.view ? Object.assign({}, cam.view) : null;
  var oldFov = cam.fov; if (framePx) cam.fov = 2 * Math.atan(Math.tan(oldFov * PI / 360) * framePx / (CAM.Hv || RENDER.h)) * 180 / PI;
  cam.clearViewOffset(); cam.aspect = w / h; cam.updateProjectionMatrix();
  r.setRenderTarget(rt); r.clear(); r.render(RENDER.scene, cam);
  var C = P.comp.uniforms, oldF = C.uFilter.value, oldBloom = C.uHasBloom.value, oldBlur = C.uHasBlur.value, oldRes = C.uRes.value.clone(), oldJ = C.uJump.value, oldFade = C.uFade.value, oldFlash = C.uFlash.value, oldGlitch = C.uGlitch.value;
  C.tScene.value = rt.texture; C.uFilter.value = filter || 0; C.uHasBloom.value = 0; C.uHasBlur.value = 0; C.uRes.value.set(w, h); C.uJump.value = 0; C.uFade.value = 0; C.uFlash.value = 0; C.uGlitch.value = 0;
  postPass(P.comp, out);
  var px = new Uint8Array(w * h * 4); r.readRenderTargetPixels(out, 0, 0, w, h, px);
  C.uFilter.value = oldF; C.uHasBloom.value = oldBloom; C.uHasBlur.value = oldBlur; C.uRes.value.copy(oldRes); C.uJump.value = oldJ; C.uFade.value = oldFade; C.uFlash.value = oldFlash; C.uGlitch.value = oldGlitch;
  r.setRenderTarget(null); rt.dispose(); out.dispose();
  cam.fov = oldFov; applyViewOffset();
  var c = mkCanvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h);
  for (var y = 0; y < h; y++) { var src = (h - 1 - y) * w * 4; id.data.set(px.subarray(src, src + w * 4), y * w * 4); }
  g.putImageData(id, 0, 0);
  return c;
}

// ---- particles: filing dust, sparkles, LED --------------------------------------------
var PARTS_FX = null;
function initParticles() {
  var N = 400, geo = new THREE.BufferGeometry();
  var pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  var mat = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 400 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: 'attribute float aSize; varying vec3 vC; uniform float uScale; void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = aSize*uScale/(-mv.z); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vC; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p); float a = smoothstep(0.5, 0.0, d); float star = max(smoothstep(0.08,0.0,abs(p.x))*smoothstep(0.5,0.0,abs(p.y)), smoothstep(0.08,0.0,abs(p.y))*smoothstep(0.5,0.0,abs(p.x))); gl_FragColor = vec4(vC*(a*a + star*0.8), 1.0);\n#include <encodings_fragment>\n}'
  });
  var pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.userData.noEnv = true; RENDER.scene.add(pts);
  PARTS_FX = { pts: pts, geo: geo, pos: pos, col: col, size: size, N: N, list: [] };
}
function emitParticle(p) { if (!PARTS_FX) return; if (PARTS_FX.list.length >= PARTS_FX.N) PARTS_FX.list.shift(); PARTS_FX.list.push(p); }
function spawnDust(n, speed) {
  var w = n.mesh.localToWorld(V3(RR(-0.004, 0.004), 0, n.hm.zb + n.shape.len));
  emitParticle({ p: w, v: V3(RR(-0.02, 0.02), RR(0.0, 0.02), RR(0.0, 0.03)), g: -0.12, life: RR(0.5, 1.0), t: 0, c: [0.45, 0.42, 0.42], s: RR(0.0006, 0.0012), drag: 3 });
}
function sparkleBurst(worldPos, n, colr) {
  for (var i = 0; i < (n || 14); i++) emitParticle({ p: worldPos.clone(), v: V3(RR(-1, 1), RR(0.2, 1.2), RR(-1, 1)).multiplyScalar(0.06), g: -0.05, life: RR(0.5, 1.1), t: 0, c: colr || [1, 0.8, 0.9], s: RR(0.002, 0.004), drag: 2.5 });
}
function updateParticles(dt) {
  var P = PARTS_FX; if (!P) return;
  var L = P.list;
  for (var i = L.length - 1; i >= 0; i--) { var p = L[i]; p.t += dt; if (p.t > p.life) { L.splice(i, 1); continue; } p.v.y += p.g * dt; p.v.multiplyScalar(Math.exp(-p.drag * dt)); p.p.addScaledVector(p.v, dt); }
  for (var i = 0; i < P.N; i++) {
    var p = L[i];
    if (p) { P.pos[i * 3] = p.p.x; P.pos[i * 3 + 1] = p.p.y; P.pos[i * 3 + 2] = p.p.z; var a = 1 - p.t / p.life; P.col[i * 3] = p.c[0] * a; P.col[i * 3 + 1] = p.c[1] * a; P.col[i * 3 + 2] = p.c[2] * a; P.size[i] = p.s; }
    else { P.size[i] = 0; }
  }
  P.geo.attributes.position.needsUpdate = true; P.geo.attributes.color.needsUpdate = true; P.geo.attributes.aSize.needsUpdate = true;
  P.pts.material.uniforms.uScale.value = ((CAM.Hv || RENDER.h) * RENDER.pr / 2) / Math.tan(RENDER.cam.fov * PI / 360);
}


// ===== 23_customer.js =====
// =============================================================================
// Customers: 3D bust (head with painted face, hair, body, arms connected to the hand)
// =============================================================================
var CUST = null; // current customer 3D rig
var HEAD_POS = [0, 0.43, -0.66];

function headGeometry(o) {
  var g = new THREE.SphereGeometry(0.1, 48, 36);
  var p = g.attributes.position, uv = g.attributes.uv;
  for (var i = 0; i < p.count; i++) {
    var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    var nx = x / 0.1, ny = y / 0.1, nz = z / 0.1;
    // egg shape: narrower jaw, taller skull
    var jaw = ny < 0 ? 1 - 0.28 * Math.pow(-ny, 1.4) : 1 - 0.04 * ny;
    x *= 0.78 * jaw * (o.wide || 1); z *= 0.9 * (ny < 0 ? 1 - 0.12 * -ny : 1); y *= 1.12 * (o.long || 1);
    if (ny < -0.6) y -= (ny + 0.6) * 0.012 * -1;
    // facial relief (front = +z)
    if (nz > 0.2) {
      var f = smooth(0.2, 0.7, nz);
      var nose = Math.exp(-(nx * nx) / 0.006 - Math.pow(ny + 0.08, 2) / 0.05) * 0.016 * f;
      var noseTip = Math.exp(-(nx * nx) / 0.01 - Math.pow(ny + 0.25, 2) / 0.008) * 0.006;
      var brow = Math.exp(-Math.pow(ny - 0.22, 2) / 0.01) * 0.004 * f;
      var sockets = -Math.exp(-Math.pow(Math.abs(nx) - 0.33, 2) / 0.018 - Math.pow(ny - 0.1, 2) / 0.012) * 0.006 * f;
      var cheek = Math.exp(-Math.pow(Math.abs(nx) - 0.42, 2) / 0.03 - Math.pow(ny + 0.12, 2) / 0.03) * 0.004 * f;
      var lips = Math.exp(-(nx * nx) / 0.03 - Math.pow(ny + 0.47, 2) / 0.006) * 0.0045 * f;
      var chin = Math.exp(-(nx * nx) / 0.04 - Math.pow(ny + 0.78, 2) / 0.02) * 0.004 * f;
      z += nose + noseTip + brow + sockets + cheek + lips + chin;
    }
    p.setXYZ(i, x, y, z);
    // planar front projection for the face canvas
    uv.setXY(i, 0.5 + x / 0.17, 0.5 + y / 0.19);
  }
  g.computeVertexNormals();
  return g;
}

// ---- face painting ---------------------------------------------------------------------
function drawFace(F, ex) {
  // F: face definition, ex: expression {open, smile, mouth, blush, brow, creepy, look:[x,y]}
  var c = F.canvas, g = c.getContext('2d'), W = 512;
  var sk = hexToRgb(F.skin), skin = 'rgb(' + sk + ')';
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = skin; g.fillRect(0, 0, W, W);
  // soft shading
  var gr = g.createRadialGradient(256, 230, 60, 256, 256, 290); gr.addColorStop(0, 'rgba(255,240,235,0.25)'); gr.addColorStop(1, 'rgba(120,60,50,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, W, W);
  var cr = ex.creepy || 0, gray = F.gray || 0;
  if (gray > 0) { g.fillStyle = 'rgba(150,160,165,' + gray * 0.7 + ')'; g.fillRect(0, 0, W, W); }
  // blush
  var bl = clamp((F.blush || 0.15) + (ex.blush || 0), 0, 1);
  [[170, 330], [342, 330]].forEach(function (p) { var rg = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 52); rg.addColorStop(0, 'rgba(240,110,130,' + (0.42 * bl) + ')'); rg.addColorStop(1, 'rgba(240,110,130,0)'); g.fillStyle = rg; g.fillRect(p[0] - 60, p[1] - 60, 120, 120); });
  // age lines
  if (F.age > 60) { g.strokeStyle = 'rgba(120,70,60,0.28)'; g.lineWidth = 2; [[-1], [1]].forEach(function (d) { g.beginPath(); g.moveTo(256 + d * 62, 320); g.quadraticCurveTo(256 + d * 80, 370, 256 + d * 58, 405); g.stroke(); g.beginPath(); g.moveTo(256 + d * 135, 250); g.lineTo(256 + d * 150, 262); g.moveTo(256 + d * 135, 262); g.lineTo(256 + d * 152, 270); g.stroke(); }); }
  // brows
  var by = 205 - (ex.brow || 0) * 10;
  g.strokeStyle = F.browCol || '#4a3028'; g.lineCap = 'round'; g.lineWidth = F.browW || 9;
  [[-1], [1]].forEach(function (d) { g.beginPath(); g.moveTo(256 + d * 40, by + 6 + (ex.browIn || 0) * 6); g.quadraticCurveTo(256 + d * 85, by - 10, 256 + d * 128, by + 4); g.stroke(); });
  // eyes
  var eo = clamp(ex.open == null ? 1 : ex.open, 0, 1.4), es = ex.smile || 0;
  [[-1], [1]].forEach(function (d) {
    var cx = 256 + d * 84, cy = 262, w = 46 + cr * 6, h = 26 * eo + cr * 10;
    g.save();
    if (eo < 0.12 || es > 0.85) { // closed / happy arc
      g.strokeStyle = '#2a1a1c'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - w * 0.8, cy + 2); g.quadraticCurveTo(cx, cy - 16 * (es > 0.85 ? 1 : 0.2), cx + w * 0.8, cy + 2); g.stroke(); g.restore(); return;
    }
    // eyeshadow
    if (F.shadow) { var sg = g.createRadialGradient(cx, cy - 10, 4, cx, cy - 10, 60); sg.addColorStop(0, F.shadow); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(cx - 70, cy - 70, 140, 100); }
    // almond
    g.beginPath(); g.moveTo(cx - w, cy); g.bezierCurveTo(cx - w * 0.5, cy - h * (1.3 - es * 0.4), cx + w * 0.5, cy - h * (1.3 - es * 0.4), cx + w, cy - 3); g.bezierCurveTo(cx + w * 0.5, cy + h * (0.9 - es * 0.5), cx - w * 0.5, cy + h * (0.9 - es * 0.5), cx - w, cy); g.closePath();
    g.fillStyle = F.black ? '#050304' : (cr > 0.5 ? '#f4efe6' : '#fbf6f2'); g.fill();
    g.clip();
    if (!F.black) {
      var lx = (ex.look ? ex.look[0] : 0) * 12, ly = (ex.look ? ex.look[1] : 0) * 6;
      var ir = 21 - cr * 9, ic = F.iris || '#5a3a2a';
      var ig = g.createRadialGradient(cx + lx, cy + ly - 4, 2, cx + lx, cy + ly, ir); ig.addColorStop(0, mixHex(ic, '#ffffff', 0.25)); ig.addColorStop(0.7, ic); ig.addColorStop(1, '#1a0f0c');
      g.fillStyle = ig; g.beginPath(); g.arc(cx + lx, cy + ly, ir, 0, TAU); g.fill();
      g.fillStyle = '#0c0606'; g.beginPath(); g.arc(cx + lx, cy + ly, ir * (0.45 - cr * 0.3), 0, TAU); g.fill();
      if (cr < 0.6) { g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(cx + lx - 7, cy + ly - 8, 6, 0, TAU); g.fill(); g.beginPath(); g.arc(cx + lx + 6, cy + ly + 6, 2.5, 0, TAU); g.fill(); }
    } else { g.fillStyle = 'rgba(120,0,10,0.6)'; g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fill(); }
    // upper lid shadow
    var lg = g.createLinearGradient(0, cy - h, 0, cy); lg.addColorStop(0, 'rgba(60,30,30,0.45)'); lg.addColorStop(1, 'rgba(60,30,30,0)'); g.fillStyle = lg; g.fillRect(cx - w, cy - h * 1.4, w * 2, h * 1.4);
    g.restore();
    // lash line
    g.strokeStyle = '#1e1214'; g.lineWidth = F.lash ? 7 : 5; g.beginPath(); g.moveTo(cx - w - 2, cy + 1); g.bezierCurveTo(cx - w * 0.5, cy - h * (1.35 - es * 0.4), cx + w * 0.5, cy - h * (1.35 - es * 0.4), cx + w + 6 * d * 0 + 4, cy - 6); g.stroke();
    if (F.lash) { g.lineWidth = 2.5; for (var k = 0; k < 5; k++) { var t = 0.3 + k * 0.15, px = cx - w + 2 * w * t, py = cy - h * 1.05 * Math.sin(PI * t) - 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + d * 3 + (t - 0.5) * 10, py - 9); g.stroke(); } }
    // crease
    g.strokeStyle = 'rgba(90,50,45,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - w * 0.7, cy - h * 1.1 - 6); g.quadraticCurveTo(cx, cy - h * 1.6 - 8, cx + w * 0.8, cy - h * 0.9 - 6); g.stroke();
    if (F.glasses) { g.strokeStyle = F.glasses; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy + 4, 62, 46, 0, 0, TAU); g.stroke(); }
    if (F.tears) { g.strokeStyle = F.tears; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 8, cy + 18); g.bezierCurveTo(cx - 12, cy + 80, cx + 4, cy + 120, cx - 6, cy + 190); g.stroke(); }
  });
  if (F.glasses) { g.strokeStyle = F.glasses; g.lineWidth = 5; g.beginPath(); g.moveTo(232, 258); g.quadraticCurveTo(256, 248, 280, 258); g.stroke(); }
  // nose
  g.strokeStyle = 'rgba(120,60,50,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(244, 345); g.quadraticCurveTo(256, 352, 268, 345); g.stroke();
  g.fillStyle = 'rgba(110,50,45,0.35)'; g.beginPath(); g.ellipse(246, 342, 5, 3, 0.3, 0, TAU); g.ellipse(266, 342, 5, 3, -0.3, 0, TAU); g.fill();
  // mouth
  var mo = clamp(ex.mouth || 0, 0, 1), ms = (ex.mSmile == null ? 0.3 : ex.mSmile) + cr * 1.6, mw = 40 + ms * 14 + cr * 50;
  var my = 405, lip = F.lip || '#d9707e';
  g.fillStyle = '#4a1418';
  g.beginPath(); g.moveTo(256 - mw, my - ms * 8); g.quadraticCurveTo(256, my + 6 + mo * 34 + ms * 10, 256 + mw, my - ms * 8); g.quadraticCurveTo(256, my + 2 - ms * 4, 256 - mw, my - ms * 8); g.fill();
  if (mo > 0.25 || cr > 0.5) { g.fillStyle = cr > 0.6 ? '#e8e0cc' : '#f6f0ea'; g.beginPath(); g.moveTo(256 - mw * 0.75, my - ms * 6 + 2); g.quadraticCurveTo(256, my + 6 + mo * 6, 256 + mw * 0.75, my - ms * 6 + 2); g.lineTo(256 + mw * 0.7, my - ms * 5 - 2); g.quadraticCurveTo(256, my - 1, 256 - mw * 0.7, my - ms * 5 - 2); g.fill(); if (cr > 0.6) { g.strokeStyle = 'rgba(60,20,20,0.7)'; g.lineWidth = 2; for (var k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(256 + k * mw / 7, my - 4); g.lineTo(256 + k * mw / 7, my + 8); g.stroke(); } } }
  // lips
  g.strokeStyle = lip; g.lineWidth = 9; g.beginPath(); g.moveTo(256 - mw, my - ms * 8); g.quadraticCurveTo(256 - mw * 0.4, my - 14 - ms * 3, 256, my - 8); g.quadraticCurveTo(256 + mw * 0.4, my - 14 - ms * 3, 256 + mw, my - ms * 8); g.stroke();
  g.lineWidth = 11; g.beginPath(); g.moveTo(256 - mw * 0.85, my - ms * 6 + 3); g.quadraticCurveTo(256, my + 14 + mo * 34 + ms * 10, 256 + mw * 0.85, my - ms * 6 + 3); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(256, my + 10 + mo * 30, 10, 3, 0, 0, TAU); g.fill();
  // moles
  (F.moles || []).forEach(function (m) { g.fillStyle = 'rgba(70,40,35,0.85)'; g.beginPath(); g.arc(m[0], m[1], m[2] || 4, 0, TAU); g.fill(); });
  // blood / horror marks
  if (F.blood) { g.fillStyle = 'rgba(110,8,16,0.9)'; for (var k = 0; k < 3; k++) { g.beginPath(); g.moveTo(230 + k * 25, my + 20); g.quadraticCurveTo(232 + k * 25, my + 80, 228 + k * 25, my + 120); g.lineTo(236 + k * 25, my + 120); g.quadraticCurveTo(238 + k * 25, my + 70, 240 + k * 25, my + 20); g.fill(); } }
  if (F.stitch) { g.strokeStyle = '#2a1410'; g.lineWidth = 3; g.beginPath(); g.moveTo(256 + mw, my - 4); g.lineTo(256 + mw + 70, my - 40); g.stroke(); for (var k = 0; k < 6; k++) { var px = 256 + mw + k * 12, py = my - 4 - k * 6.5; g.beginPath(); g.moveTo(px - 4, py - 7); g.lineTo(px + 4, py + 7); g.stroke(); } }
  F.tex.needsUpdate = true;
}

// ---- hair -------------------------------------------------------------------------------
var HAIR_TEX = null;
function hairTexture() {
  if (HAIR_TEX) return HAIR_TEX;
  var c = noiseCanvas(256, 256, function (x, y) { var v = 200 + (vnoise(x * 0.9, y * 0.02) - 0.5) * 90 + (vnoise(x * 3.1, y * 0.05) - 0.5) * 40; return [v, v, v]; });
  HAIR_TEX = toTex(c, { repeat: [3, 1] }); return HAIR_TEX;
}
function buildHair(style, colr) {
  var g = new THREE.Group();
  var mat = new THREE.MeshPhysicalMaterial({ color: colr, map: hairTexture(), roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.4, sheen: new THREE.Color(colr).multiplyScalar(0.6) });
  function cap(r, thetaLen, sx, sy, sz, y, z) { var s = new THREE.SphereGeometry(r, 36, 20, 0, TAU, 0, thetaLen); s.scale(sx, sy, sz); var m = new THREE.Mesh(s, mat); m.position.set(0, y || 0, z || 0); g.add(m); return m; }
  var back = function (len, w) { var s = new THREE.CylinderGeometry(0.075 * w, 0.085 * w, len, 28, 1, true, PI * 0.15, PI * 1.7); s.translate(0, -len / 2, 0); var m = new THREE.Mesh(s, mat); m.position.set(0, 0.02, -0.012); m.scale.set(1, 1, 0.9); m.material.side = THREE.DoubleSide; g.add(m); return m; };
  // skull cover
  var sk = new THREE.SphereGeometry(0.104, 36, 20, PI / 2 + PI * 0.3, TAU - PI * 0.6, 0, PI * 0.6); sk.scale(0.82, 1.15, 0.96); var skm = new THREE.Mesh(sk, mat); skm.position.set(0, 0.004, -0.006); skm.material.side = THREE.DoubleSide; g.add(skm);
  cap(0.104, PI * 0.3, 0.82, 1.15, 0.96, 0.004, -0.006);
  // bangs
  var bangs = new THREE.SphereGeometry(0.106, 28, 10, -PI * 0.35, PI * 0.7, PI * 0.18, PI * 0.2); bangs.scale(0.82, 1.15, 0.98); var bm = new THREE.Mesh(bangs, mat); bm.rotation.y = PI / 2 * 0; g.add(bm); bm.position.set(0, -0.004, 0.002);
  bm.rotation.y = 0; bm.geometry.rotateY(PI / 2); // center on +z
  switch (style) {
    case 'long': back(0.24, 1.0); break;
    case 'bob': back(0.1, 1.02); break;
    case 'bun': { var b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), mat); b.position.set(0, 0.09, -0.07); g.add(b); break; }
    case 'pony': { var p = new THREE.ConeGeometry(0.035, 0.22, 16, 1, true); p.translate(0, -0.11, 0); var pm = new THREE.Mesh(p, mat); pm.position.set(0, 0.06, -0.1); pm.rotation.x = 0.35; g.add(pm); break; }
    case 'twin': [-1, 1].forEach(function (d) { var p = new THREE.ConeGeometry(0.03, 0.2, 14, 1, true); p.translate(0, -0.1, 0); var pm = new THREE.Mesh(p, mat); pm.position.set(d * 0.085, 0.05, -0.03); pm.rotation.z = d * 0.25; g.add(pm); }); break;
    case 'short': break;
    case 'hood': { var h = new THREE.SphereGeometry(0.125, 30, 18, 0, TAU, 0, PI * 0.7); h.scale(0.9, 1.15, 1.0); var hm = new THREE.Mesh(h, new THREE.MeshStandardMaterial({ color: '#e9e4de', roughness: 0.95, side: THREE.DoubleSide })); hm.position.set(0, 0.0, -0.01); g.add(hm); break; }
  }
  g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
  return g;
}

// ---- body + arms --------------------------------------------------------------------------
function buildTorso(def) {
  var prof = [[0.0001, -0.42], [0.15, -0.42], [0.155, -0.2], [0.14, -0.05], [0.16, 0.08], [0.18, 0.16], [0.15, 0.21], [0.06, 0.245], [0.045, 0.26], [0.0001, 0.26]];
  var geo = new THREE.LatheGeometry(prof.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 36);
  geo.scale(1.0 * (def.build || 1), 1, 0.62);
  var mat = new THREE.MeshPhysicalMaterial({ color: def.cloth || '#f2f2f2', roughness: 0.85, sheen: new THREE.Color(def.cloth || '#fff').multiplyScalar(0.4) });
  var m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  return m;
}
function ellTube(points, radii, mat, segs) {
  // tube along points with elliptical radii [[rx,ry],...] (per point)
  var curve = new THREE.CatmullRomCurve3(points.map(function (p) { return p.isVector3 ? p : V3(p[0], p[1], p[2]); }));
  var N = segs || 24, R8 = 16, P = [], NN = [], I = [];
  var frames = curve.computeFrenetFrames(N, false);
  for (var i = 0; i <= N; i++) {
    var t = i / N, c = curve.getPointAt(t), T = frames.tangents[i], Nn = frames.normals[i], B = frames.binormals[i];
    var fi = t * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(fi)), f = fi - k;
    var rx = lerp(radii[k][0], radii[k + 1][0], f), ry = lerp(radii[k][1], radii[k + 1][1], f);
    // keep "up" roughly world Y for an elliptical (flattened) cross-section
    var up = V3(0, 1, 0); var side = V3().crossVectors(T, up).normalize(); var u2 = V3().crossVectors(side, T).normalize();
    for (var j = 0; j <= R8; j++) {
      var a = j / R8 * TAU, ca = Math.cos(a), sa = Math.sin(a);
      P.push(c.x + side.x * ca * rx + u2.x * sa * ry, c.y + side.y * ca * rx + u2.y * sa * ry, c.z + side.z * ca * rx + u2.z * sa * ry);
      var nv = V3(side.x * ca / rx + u2.x * sa / ry, side.y * ca / rx + u2.y * sa / ry, side.z * ca / rx + u2.z * sa / ry).normalize(); NN.push(nv.x, nv.y, nv.z);
    }
  }
  for (var i = 0; i < N; i++) for (var j = 0; j < R8; j++) { var a = i * (R8 + 1) + j, b = a + R8 + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setIndex(I);
  var m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}

function createCustomerRig(def) {
  var grp = new THREE.Group(); grp.name = 'customer';
  RENDER.scene.add(grp);
  var body = new THREE.Group(); body.position.set(0, 0.02, -0.68); grp.add(body);
  var torso = buildTorso(def); body.add(torso);
  // neck
  var skinHex = def.skin || '#efc2a6';
  var faceSkin = mixHex(skinHex, '#ffffff', 0.06);
  var skinMat = new THREE.MeshPhysicalMaterial({ color: faceSkin, roughness: 0.55, clearcoat: 0.05, sheen: new THREE.Color('#ffb0a0').multiplyScalar(0.25) });
  var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.1 * (def.neck || 1), 20), skinMat); neck.position.set(0, 0.3 + 0.05 * ((def.neck || 1) - 1), -0.005); body.add(neck);
  // head
  var head = new THREE.Group(); head.position.set(0, HEAD_POS[1] - 0.02 + 0.12 * ((def.neck || 1) - 1), HEAD_POS[2] + 0.68); body.add(head);
  var F = { canvas: mkCanvas(512, 512), skin: faceSkin, iris: def.iris, lip: def.lip, shadow: def.shadow, browCol: def.browCol, lash: def.lash, glasses: def.glasses, age: def.age || 25, blush: def.blush, moles: def.faceMoles, gray: 0 };
  F.tex = toTex(F.canvas);
  var headMat = new THREE.MeshPhysicalMaterial({ map: F.tex, roughness: 0.5, clearcoat: 0.08, sheen: new THREE.Color('#ff9f90').multiplyScalar(0.2) });
  var hU = { uJump: { value: 0 } };
  headMat.onBeforeCompile = function (sh) {
    sh.uniforms.uJump = hU.uJump;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uJump;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * uJump * 1.6;');
  };
  var hm = new THREE.Mesh(headGeometry({ wide: def.wide, long: def.long }), headMat); hm.castShadow = true; head.add(hm);
  // ears
  [-1, 1].forEach(function (d) { var e = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), skinMat); e.scale.set(0.45, 1, 0.8); e.position.set(d * 0.079, 0.0, -0.005); head.add(e); if (def.earring) { var er = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), def.earring === 'pearl' ? partMaterial(PARTS_BY_ID.pearl_w) : ROOM.mats.gold); er.position.set(d * 0.08, -0.025, 0); head.add(er); } });
  var hair = buildHair(def.hair || 'bob', def.hairCol || '#3a2622'); head.add(hair);
  if (def.headband) { var hb = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.006, 8, 40, PI), new THREE.MeshPhysicalMaterial({ color: def.headband, roughness: 0.3, clearcoat: 1 })); hb.rotation.set(-0.2, 0, 0); hb.scale.set(0.86, 1.18, 1); hb.position.set(0, 0.01, 0.0); head.add(hb); }
  if (def.necklace) { var nk = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.0025, 6, 40), ROOM.mats.gold); nk.rotation.x = PI / 2 + 0.35; nk.position.set(0, 0.25, 0.02); body.add(nk); }
  var rig = { def: def, grp: grp, body: body, torso: torso, head: head, headMesh: hm, headMat: headMat, hU: hU, hair: hair, F: F, skinMat: skinMat, ex: { open: 1, smile: 0, mouth: 0, mSmile: 0.3, blush: 0, brow: 0, look: [0, 0.2] }, exGoal: {}, blinkT: 2, talk: 0, t: 0, arm: null, idle: 1, lookAt: 0 };
  drawFace(F, rig.ex);
  return rig;
}
function rigSetSkinGray(rig, k) { rig.F.gray = k; rig.skinMat.color.set(mixHex(rig.F.skin, '#9aa3a6', k)); rig.faceDirty = true; }
function attachArm(rig, hand) {
  if (rig.arm) { rig.grp.remove(rig.arm.grp); rig.arm = null; }
  var g = new THREE.Group(); rig.grp.add(g);
  hand.group.updateMatrixWorld(true);
  var mir = hand.group.scale.x < 0 ? -1 : 1;
  function hw(x, y, z) { return hand.group.localToWorld(V3(x, y, z)); }
  var wrist = hw(0.0006, -0.0027, -0.062), w2 = hw(0.0004, -0.003, -0.13), el = hw(0.0, 0.0, -0.32);
  var sh = V3(mir * 0.165, 0.2, -0.66), elbow = V3(el.x * 0.4 + mir * 0.08, TABLE_Y + 0.045, el.z);
  // forearm (skin) - matches wrist ellipse of the hand mesh
  var skin = hand.mat;
  var fa = ellTube([wrist, w2, V3(elbow.x * 0.6, TABLE_Y + 0.04, (w2.z + elbow.z) / 2), elbow], [[0.031, 0.0195], [0.033, 0.021], [0.036, 0.026], [0.037, 0.03]], skin, 20);
  g.add(fa);
  // sleeve from mid-forearm to the shoulder
  var sleeveMat = new THREE.MeshPhysicalMaterial({ color: rig.def.cloth || '#eee', roughness: 0.85, sheen: new THREE.Color(rig.def.cloth || '#fff').multiplyScalar(0.4) });
  var startS = V3().lerpVectors(w2, elbow, 0.35 + (rig.def.sleeve || 0) * 0.5);
  var sl = ellTube([startS, elbow, V3().lerpVectors(elbow, sh, 0.5).add(V3(0, 0.02, 0)), sh], [[0.044, 0.038], [0.047, 0.043], [0.05, 0.048], [0.055, 0.055]], sleeveMat, 18);
  g.add(sl);
  // cuff ring
  var cuff = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.004, 8, 24), sleeveMat); cuff.position.copy(startS); cuff.lookAt(elbow); g.add(cuff);
  // other arm resting in lap (mostly hidden)
  var sh2 = V3(-mir * 0.165, 0.2, -0.66);
  var oa = ellTube([sh2, V3(-mir * 0.2, -0.05, -0.6), V3(-mir * 0.12, -0.18, -0.42)], [[0.055, 0.055], [0.05, 0.05], [0.045, 0.045]], sleeveMat, 10); g.add(oa);
  rig.arm = { grp: g, mat: sleeveMat };
}
function setRigExpression(rig, e) { for (var k in e) rig.exGoal[k] = e[k]; }
function updateRig(rig, dt, t) {
  if (!rig) return;
  rig.t += dt;
  var E = rig.ex, G = rig.exGoal, changed = rig.faceDirty;
  for (var k in G) { if (k === 'look') { var lx = lerp(E.look[0], G.look[0], 1 - Math.exp(-6 * dt)), ly = lerp(E.look[1], G.look[1], 1 - Math.exp(-6 * dt)); if (Math.abs(lx - E.look[0]) + Math.abs(ly - E.look[1]) > 0.01) { E.look = [lx, ly]; changed = true; } continue; } var v = damp(E[k] || 0, G[k], 8, dt); if (Math.abs(v - (E[k] || 0)) > 0.01) { E[k] = v; changed = true; } }
  // blink
  rig.blinkT -= dt;
  var openMul = 1;
  if (rig.blinkT < 0) { if (rig.blinkT < -0.13) rig.blinkT = RR(2, 5) * (rig.def.noBlink ? 99 : 1); else openMul = 0.05; }
  // talk
  var mouth = E.mouth || 0;
  if (rig.talk > 0) { mouth = 0.15 + 0.45 * Math.abs(Math.sin(rig.t * 13 + Math.sin(rig.t * 5.3) * 2)) * (0.6 + 0.4 * Math.sin(rig.t * 2.7)); changed = true; }
  var since = rig.t - (rig.lastDraw || 0);
  if ((changed || openMul < 1 || rig.wasBlink) && since > 1 / 15) {
    var ex = Object.assign({}, E); ex.open = (E.open == null ? 1 : E.open) * openMul; ex.mouth = mouth;
    drawFace(rig.F, ex); rig.lastDraw = rig.t; rig.faceDirty = false; rig.wasBlink = openMul < 1;
  }
  // idle motion
  var b = rig.body, h = rig.head, idle = rig.idle;
  b.rotation.z = Math.sin(rig.t * 0.7) * 0.01 * idle;
  rig.torso.scale.y = 1 + Math.sin(rig.t * 1.8) * 0.004 * idle;
  h.rotation.x = Math.sin(rig.t * 0.53) * 0.03 * idle + (rig.def.tiltX || 0) + (rig.lookDown || 0) * 0.35;
  h.rotation.y = Math.sin(rig.t * 0.41) * 0.05 * idle + (rig.headTurn || 0);
  h.rotation.z = Math.sin(rig.t * 0.37) * 0.02 * idle + (rig.def.tilt || 0);
}
function disposeRig(rig) {
  if (!rig) return;
  RENDER.scene.remove(rig.grp);
  rig.grp.traverse(function (o) { if (o.isMesh && o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
  if (rig.F && rig.F.tex) rig.F.tex.dispose();
}
// jumpscare: project a face image onto the head (feathered into darkness)
function rigFaceImage(rig, img, crop) {
  var c = texFaceFromImage(img, crop || { cx: 0.5, cy: 0.5, s: 1 });
  var t = toTex(c); rig.headMat.map = t; rig.headMat.needsUpdate = true; rig.hU.uJump.value = 0.6; rig.jumpTex = t;
  rig.hair.visible = false;
}
function rigFaceRestore(rig) { if (!rig || !rig.jumpTex) return; rig.headMat.map = rig.F.tex; rig.headMat.needsUpdate = true; rig.hU.uJump.value = 0; rig.jumpTex.dispose(); rig.jumpTex = null; rig.hair.visible = true; }


// ===== 25_mirur.js =====
// =============================================================================
// Mirur (ミルル) — original salon mascot, drawn procedurally on canvas
// variants: normal | wave | wink | talk | tip | odd1 | odd2 | true
// =============================================================================
var MIRUR_CACHE = {};
function mirurCanvas(variant, size) {
  size = size || 256; var key = variant + ':' + size;
  if (MIRUR_CACHE[key]) return MIRUR_CACHE[key];
  var c = mkCanvas(size, size), g = c.getContext('2d'), s = size / 256;
  g.scale(s, s);
  var v = variant || 'normal';
  var odd = v === 'odd1' ? 1 : v === 'odd2' ? 2 : v === 'true' ? 3 : 0;
  var pink = odd >= 3 ? '#e9a3b6' : '#f7b7c8', pinkD = odd >= 3 ? '#c27b90' : '#e894ab', cream = odd >= 3 ? '#f1dadd' : '#fff1f3', mint = '#9ed9c6';
  g.lineJoin = 'round'; g.lineCap = 'round';
  var OL = odd >= 2 ? '#3b1a24' : '#7a4654';
  // shadow
  g.fillStyle = 'rgba(91,58,68,0.18)'; g.beginPath(); g.ellipse(128, 236, 62, 10, 0, 0, TAU); g.fill();
  // tail
  g.strokeStyle = OL; g.lineWidth = 16; g.beginPath(); g.moveTo(170, 205); g.bezierCurveTo(222, 200, 226, 150, 204, 140); g.stroke();
  g.strokeStyle = pink; g.lineWidth = 11; g.beginPath(); g.moveTo(170, 205); g.bezierCurveTo(222, 200, 226, 150, 204, 140); g.stroke();
  // body
  g.fillStyle = pink; g.strokeStyle = OL; g.lineWidth = 3.5;
  g.beginPath(); g.ellipse(128, 196, 50, 40, 0, 0, TAU); g.fill(); g.stroke();
  // polish-bottle pendant on the chest
  g.strokeStyle = '#cfae6b'; g.lineWidth = 2; g.beginPath(); g.moveTo(104, 166); g.quadraticCurveTo(128, 186, 152, 166); g.stroke();
  g.fillStyle = odd >= 3 ? '#8e1f2b' : '#e8879f'; roundRect(g, 120, 182, 16, 20, 5); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#fff7ee'; roundRect(g, 123, 175, 10, 8, 2); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(123, 186, 3, 9);
  // head
  g.fillStyle = pink; g.strokeStyle = OL; g.lineWidth = 3.5;
  // ears
  function ear(x, dir) {
    g.fillStyle = pink; g.beginPath(); g.moveTo(x - 26 * dir, 70); g.quadraticCurveTo(x - 8 * dir, 10, x + 26 * dir, 52); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = mint; g.beginPath(); g.moveTo(x - 14 * dir, 64); g.quadraticCurveTo(x - 4 * dir, 28, x + 14 * dir, 55); g.closePath(); g.fill();
  }
  ear(78, 1); ear(178, -1);
  g.fillStyle = pink; g.beginPath(); g.ellipse(128, 104, 74, 62, 0, 0, TAU); g.fill(); g.stroke();
  // muzzle
  g.fillStyle = cream; g.beginPath(); g.ellipse(128, 128, 36, 24, 0, 0, TAU); g.fill();
  // curled tuft on the head
  g.strokeStyle = OL; g.lineWidth = 7; g.beginPath(); g.moveTo(124, 46); g.bezierCurveTo(120, 20, 150, 14, 152, 32); g.bezierCurveTo(153, 44, 138, 44, 140, 34); g.stroke();
  g.strokeStyle = pink; g.lineWidth = 4; g.beginPath(); g.moveTo(124, 46); g.bezierCurveTo(120, 20, 150, 14, 152, 32); g.bezierCurveTo(153, 44, 138, 44, 140, 34); g.stroke();
  if (odd >= 3) { g.strokeStyle = '#a3172c'; g.lineWidth = 3; g.beginPath(); g.moveTo(170, 46); g.bezierCurveTo(200, 70, 220, 120, 236, 200); g.stroke(); }
  // eyes
  function eye(x, wink) {
    if (wink) { g.strokeStyle = OL; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 14, 98); g.quadraticCurveTo(x, 86, x + 14, 98); g.stroke(); return; }
    if (odd >= 3) { g.fillStyle = '#0b0508'; g.beginPath(); g.ellipse(x, 96, 17, 21, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(163,23,44,0.9)'; g.beginPath(); g.arc(x + 2, 100, 2.4, 0, TAU); g.fill(); return; }
    g.fillStyle = '#3a2230'; g.beginPath(); g.ellipse(x, 96, 15, 19, 0, 0, TAU); g.fill();
    if (odd >= 2) { g.fillStyle = '#c9a23a'; g.beginPath(); g.ellipse(x, 96, 10, 15, 0, 0, TAU); g.fill(); g.fillStyle = '#120509'; g.beginPath(); g.ellipse(x, 96, 2.2, 13, 0, 0, TAU); g.fill(); return; }
    var gr = g.createLinearGradient(0, 80, 0, 114); gr.addColorStop(0, '#3a2230'); gr.addColorStop(1, '#6fcab0');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, 99, 11, 13, 0, 0, TAU); g.fill();
    if (odd < 1) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 5, 89, 5.5, 6.5, -0.3, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 6, 106, 2.6, 0, TAU); g.fill(); }
    else { g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(x + 4, 92, 2, 0, TAU); g.fill(); }
  }
  eye(98, false); eye(158, v === 'wink');
  // blush
  if (odd < 3) { g.fillStyle = odd >= 2 ? 'rgba(200,60,80,0.35)' : 'rgba(255,128,160,0.45)'; g.beginPath(); g.ellipse(80, 124, 13, 8, 0, 0, TAU); g.ellipse(176, 124, 13, 8, 0, 0, TAU); g.fill(); }
  // nose (heart)
  g.fillStyle = odd >= 3 ? '#5a1a26' : '#e8879f'; heartPath(g, 128, 117, 6); g.fill();
  // mouth
  g.strokeStyle = OL; g.lineWidth = 3;
  if (v === 'talk' || odd >= 2) {
    g.fillStyle = odd >= 2 ? '#2a0c14' : '#d45f7c'; g.beginPath();
    var mw = odd >= 3 ? 30 : odd >= 2 ? 20 : 11;
    g.moveTo(128 - mw, 126); g.quadraticCurveTo(128, odd >= 3 ? 158 : 146, 128 + mw, 126); g.quadraticCurveTo(128, 132, 128 - mw, 126); g.fill(); g.stroke();
    if (odd >= 2) { g.fillStyle = '#f5efe6'; for (var t = 0; t < (odd >= 3 ? 9 : 5); t++) { var tx = 128 - mw + 4 + t * ((2 * mw - 8) / ((odd >= 3 ? 9 : 5) - 1)); g.beginPath(); g.moveTo(tx - 3, 128); g.lineTo(tx, 136 + (odd >= 3 ? 4 : 0)); g.lineTo(tx + 3, 128); g.fill(); } }
  } else {
    g.beginPath(); g.moveTo(112, 128); g.quadraticCurveTo(120, 138, 128, 128); g.quadraticCurveTo(136, 138, 144, 128); g.stroke();
  }
  // whiskers
  g.strokeStyle = odd >= 2 ? 'rgba(60,20,30,0.7)' : 'rgba(207,174,107,0.9)'; g.lineWidth = 2;
  [[-1, 0], [1, 0]].forEach(function (d) { for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(128 + d[0] * 44, 118 + i * 7); g.lineTo(128 + d[0] * 74, 110 + i * 11); g.stroke(); } });
  // paws (raised when waving / tip)
  var claws = odd >= 2 ? ['#8e1f2b', '#8e1f2b', '#8e1f2b', '#8e1f2b'] : ['#f4a9bc', '#9ed9c6', '#f4a9bc', '#9ed9c6'];
  function paw(x, y, raised) {
    g.fillStyle = pink; g.strokeStyle = OL; g.lineWidth = 3;
    g.beginPath(); g.ellipse(x, y, 17, 15, 0, 0, TAU); g.fill(); g.stroke();
    for (var i = 0; i < 4; i++) {
      var a = -PI / 2 + (i - 1.5) * 0.42, cx = x + Math.cos(a) * 15, cy = y + Math.sin(a) * 14;
      var long = odd >= 3 && i === 3;
      g.fillStyle = claws[i]; g.beginPath(); g.ellipse(cx, cy - (long ? 9 : 2), 3.4, long ? 12 : 4.5, a + PI / 2, 0, TAU); g.fill();
      g.strokeStyle = OL; g.lineWidth = 1.2; g.stroke();
    }
  }
  if (v === 'wave' || v === 'tip' || odd >= 3) paw(70, 160, true); else paw(96, 214, false);
  paw(160, 214, false);
  if (v === 'tip') { g.save(); g.translate(64, 150); g.rotate(-0.6); g.fillStyle = '#cfae6b'; g.fillRect(-3, -50, 6, 40); g.fillStyle = '#e8879f'; g.beginPath(); g.moveTo(-4, -50); g.lineTo(0, -64); g.lineTo(4, -50); g.fill(); g.restore(); }
  if (odd >= 3) {
    // pinky promise string from the long claw
    g.strokeStyle = '#a3172c'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(76, 134); g.bezierCurveTo(40, 120, 20, 170, 6, 250); g.stroke();
  }
  MIRUR_CACHE[key] = c;
  return c;
}
var MIRUR_URL = {};
function mirurURL(variant) { if (!MIRUR_URL[variant]) MIRUR_URL[variant] = mirurCanvas(variant, 256).toDataURL('image/png'); return MIRUR_URL[variant]; }


// ===== 30_audio.js =====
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


// ===== 31_music.js =====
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


// ===== 32_voice.js =====
// =============================================================================
// Voice (speechSynthesis): best Japanese voice, per-character pitch/rate,
// boundary callbacks for subtitle sync, BGM ducking. Subtitles-only fallback.
// =============================================================================
var VOICE = {
  ok: false, voice: null, voices: [], primed: false, cur: null,
  init: function () {
    var ss = window.speechSynthesis; if (!ss || !window.SpeechSynthesisUtterance) return;
    VOICE.ok = true;
    function pickBest() {
      var vs = ss.getVoices() || []; VOICE.voices = vs;
      var ja = vs.filter(function (v) { return /^ja/i.test(v.lang) || /日本|Japanese/i.test(v.name); });
      if (!ja.length) { VOICE.voice = null; return; }
      function score(v) {
        var n = v.name || '', s = 0;
        if (/Premium|プレミアム/i.test(n)) s += 60; if (/Enhanced|拡張|高品質/i.test(n)) s += 50; if (/Siri/i.test(n)) s += 45;
        if (/Kyoko|O-?ren|Hattori|Ayumi|Haruka|Nanami|Mizuki|Sayaka/i.test(n)) s += 15; if (/Google/i.test(n)) s += 20; if (/Natural|Neural/i.test(n)) s += 40;
        if (v.localService) s += 5; if (/compact|eloquence/i.test(n)) s -= 30;
        return s;
      }
      ja.sort(function (a, b) { return score(b) - score(a); });
      VOICE.voice = ja[0]; VOICE.jaList = ja;
    }
    pickBest();
    try { ss.addEventListener ? ss.addEventListener('voiceschanged', pickBest) : (ss.onvoiceschanged = pickBest); } catch (e) { }
    setTimeout(pickBest, 600); setTimeout(pickBest, 2000);
  },
  prime: function () {
    // must be called inside a user gesture on iOS
    if (!VOICE.ok || VOICE.primed) return; VOICE.primed = true;
    try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'ja-JP'; speechSynthesis.speak(u); } catch (e) { }
  },
  enabled: function () { return VOICE.ok && SAVE.settings.tts !== false && !!VOICE.voice; },
  speak: function (text, o, onEnd, onBoundary, onStart, noCancel) {
    if (!VOICE.enabled()) return null;
    o = o || {};
    try {
      var clean = String(text).replace(/[♡♪☆★…]/g, '、').replace(/〜/g, 'ー').replace(/ｗ/g, '');
      var u = new SpeechSynthesisUtterance(clean);
      u.voice = VOICE.voice; u.lang = 'ja-JP';
      u.rate = clamp((o.rate || 1) * (SAVE.settings.ttsRate || 1), 0.5, 1.8);
      u.pitch = clamp(o.pitch == null ? 1 : o.pitch, 0, 2);
      u.volume = clamp((o.vol == null ? 1 : o.vol) * (SAVE.settings.voice == null ? 1 : SAVE.settings.voice), 0, 1);
      var ended = false;
      u.onstart = function () { duck(true); onStart && onStart(); };
      u.onend = u.onerror = function () { if (ended) return; ended = true; duck(false); onEnd && onEnd(); };
      u.onboundary = function (e) { if (onBoundary && e.charIndex != null) onBoundary(e.charIndex); };
      speechSynthesis.speak(u);
      // safety: some engines never fire onend
      setTimeout(function () { if (!ended) { ended = true; duck(false); onEnd && onEnd(); } }, (clean.length / (6 * u.rate) + 4) * 1000);
      return u;
    } catch (e) { return null; }
  },
  stop: function () { if (!VOICE.ok) return; try { speechSynthesis.cancel(); } catch (e) { } AUD.duckN = 0; if (AUD.ctx) AUD.bgmDuck.gain.setTargetAtTime(1, AUD.ctx.currentTime, 0.2); },
  mirurVoice: function () { var o = GAME.mirurOdd || 0; return { pitch: [1.75, 1.5, 1.0, 0.45][o], rate: [1.08, 1.0, 0.92, 0.8][o] }; }
};


// ===== 40_ui.js =====
// =============================================================================
// UI core: elements, buttons, zones/layout, subtitles, notices, choices, toasts, modals
// Zones (top->bottom): forbidden | info | notice | HAND (3D) | dialog | tray | safe-bottom
// =============================================================================
var UIS = { hud: false, trayH: 0, layout: null, subQ: [], subBusy: false, noticeStack: [], modal: null };
function sfx(n, o) { try { if (typeof SFX !== 'undefined' && SFX.play) SFX.play(n, o); } catch (e) { } }
function el(tag, cls, html, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
function onTap(e, fn, snd) {
  var down = null;
  e.addEventListener('pointerdown', function (ev) { down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; e.classList.add('pp-press'); ev.stopPropagation(); });
  e.addEventListener('pointerup', function (ev) { e.classList.remove('pp-press'); if (!down) return; var dx = ev.clientX - down.x, dy = ev.clientY - down.y; down = null; if (dx * dx + dy * dy > 400) return; ev.stopPropagation(); if (snd !== false) sfx(snd || 'uiTap'); try { fn(ev); } catch (er) { console.error(er); } });
  e.addEventListener('pointercancel', function () { down = null; e.classList.remove('pp-press'); });
  e.addEventListener('pointerleave', function () { e.classList.remove('pp-press'); });
  return e;
}
function btn(label, cls, fn, ic, parent) { var b = el('div', 'pp-btn ' + (cls || ''), (ic ? icon(ic) : '') + '<span>' + label + '</span>', parent); b.setAttribute('role', 'button'); if (fn) onTap(b, fn); var svg = b.querySelector('svg'); if (svg) { svg.style.width = '20px'; svg.style.height = '20px'; } return b; }
function ibtn(ic, fn, cls, parent) { var b = el('div', 'pp-ibtn ' + (cls || ''), icon(ic), parent); b.setAttribute('role', 'button'); if (fn) onTap(b, fn); return b; }

// ---- safe area & layout ------------------------------------------------------------
var SAFE = { t: 0, b: 0, l: 0, r: 0 };
function measureSafe() {
  var p = document.getElementById('pp-safe');
  if (!p) { p = el('div', null, null, ROOT); p.id = 'pp-safe'; p.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);'; }
  var cs = getComputedStyle(p);
  SAFE.t = parseFloat(cs.paddingTop) || 0; SAFE.b = parseFloat(cs.paddingBottom) || 0; SAFE.l = parseFloat(cs.paddingLeft) || 0; SAFE.r = parseFloat(cs.paddingRight) || 0;
}
function forbiddenTop() { return SAFE.t + 110; }
function computeLayout() {
  measureSafe();
  var W = ROOT.clientWidth || innerWidth, H = ROOT.clientHeight || innerHeight;
  var small = H < 720;
  var L = { W: W, H: H, small: small };
  L.top = forbiddenTop();
  L.infoH = small ? 46 : 52; L.infoTop = L.top;
  L.noticeH = small ? 52 : 60; L.noticeTop = L.infoTop + L.infoH;
  L.bottom = H - Math.max(SAFE.b, 6);
  L.trayH = UIS.trayH || 0; L.trayTop = L.bottom - L.trayH;
  L.dialogH = small ? 56 : 64; L.dialogTop = L.trayTop - L.dialogH;
  L.handTop = L.noticeTop + L.noticeH; L.handBottom = L.dialogTop;
  if (!UIS.hud) { L.handTop = L.top; L.handBottom = L.bottom; }
  UIS.layout = L;
  return L;
}
function layoutChanged() {
  if (!UI) return;
  var L = computeLayout();
  var B = UIS.bands; if (!B) return;
  function place(e, top, h) { e.style.top = top + 'px'; e.style.height = h + 'px'; }
  place(B.info, L.infoTop, L.infoH); place(B.notice, L.noticeTop, L.noticeH); place(B.dialog, L.dialogTop, L.dialogH);
  B.tray.style.top = L.trayTop + 'px'; B.tray.style.height = L.trayH + 'px';
  B.rail.style.top = (L.handTop + 8) + 'px'; B.rail.style.right = Math.max(16, SAFE.r + 12) + 'px';
  B.railL.style.top = (L.handTop + 8) + 'px'; B.railL.style.left = Math.max(16, SAFE.l + 12) + 'px';
  var mid = L.handBottom - 40;
  B.navL.style.top = (mid - 28) + 'px'; B.navL.style.left = Math.max(16, SAFE.l + 8) + 'px';
  B.navR.style.top = (mid - 28) + 'px'; B.navR.style.right = Math.max(16, SAFE.r + 8) + 'px';
  B.fbar.style.top = (L.handBottom - 46) + 'px';
  B.step.style.top = (L.handBottom - 80) + 'px';
  [B.info, B.notice, B.dialog, B.tray, B.rail, B.railL].forEach(function (e) { e.style.display = UIS.hud ? '' : 'none'; });
  if (RENDER.ready && !UIS.photoOpen) setHandZone(L.handTop, L.handBottom - (UIS.hud ? 84 : 0));
}
function setTrayHeight(h) { if (UIS.trayH === h) return; UIS.trayH = h; layoutChanged(); }
function initUI() {
  var B = UIS.bands = {};
  B.info = el('div', 'pp-band', null, UI); B.info.id = 'pp-info';
  B.notice = el('div', 'pp-band', null, UI); B.notice.id = 'pp-notice';
  B.dialog = el('div', 'pp-band', null, UI); B.dialog.id = 'pp-dialog';
  B.tray = el('div', 'pp-band', null, UI); B.tray.id = 'pp-tray';
  B.rail = el('div', 'pp-rail', null, UI); B.railL = el('div', 'pp-rail', null, UI);
  B.navL = el('div', 'pp-navarrow', icon('back'), UI); B.navR = el('div', 'pp-navarrow', icon('next'), UI); B.navL.style.display = B.navR.style.display = 'none';
  B.step = el('div', 'pp-step', '', UI); B.step.style.display = 'none';
  B.fbar = el('div', 'pp-fbar', null, UI); B.fbar.style.display = 'none';
  B.ovl = el('div', null, null, UI); B.ovl.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  B.top = el('div', null, null, UI); B.top.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:40;';
  // info band content
  B.order = el('div', 'pp-order', '<canvas width="68" height="68"></canvas><div class="t"></div>', B.info); B.order.style.visibility = 'hidden';
  var clk = el('div', 'pp-clock', null, B.info);
  B.time = el('div', 'pp-time', '<span>17:00</span><small>1日目</small>', clk);
  B.pause = ibtn('pause', function () { if (typeof openPause === 'function') openPause(); }, 'sm', clk);
  // subtitle
  B.sub = el('div', 'pp-sub', '', B.dialog); B.sub.style.visibility = 'hidden';
  window.addEventListener('resize', function () { setTimeout(layoutChanged, 50); });
  layoutChanged();
}
function showHUD(on) { UIS.hud = !!on; layoutChanged(); }
function setClock(h, m, day, odd) {
  var t = UIS.bands.time; if (!t) return;
  t.firstChild.textContent = (odd ? '??' : (h < 10 ? '0' : '') + h) + ':' + (m < 10 ? '0' : '') + m;
  t.lastChild.textContent = day ? day + '日目' : '';
}
function setOrderCard(o) {
  var B = UIS.bands.order;
  if (!o) { B.style.visibility = 'hidden'; return; }
  B.style.visibility = 'visible';
  B.querySelector('.t').textContent = o.text;
  var c = B.querySelector('canvas'), g = c.getContext('2d'); g.clearRect(0, 0, 68, 68);
  if (o.img) g.drawImage(o.img, 0, 0, 68, 68); else { g.fillStyle = '#f9dde3'; g.fillRect(0, 0, 68, 68); g.drawImage(mirurCanvas('normal', 128), 4, 4, 60, 60); }
  if (!B._tap) { B._tap = true; onTap(B, function () { if (UIS.orderTap) UIS.orderTap(); }); }
}

// ---- subtitles (queued, typewriter, synced to voice) ---------------------------------
function say(name, text, opt) {
  opt = opt || {};
  return new Promise(function (res) { UIS.subQ.push({ name: name, text: text, opt: opt, res: res }); pumpSub(); });
}
function pumpSub() {
  if (UIS.subBusy || !UIS.subQ.length) return;
  var it = UIS.subQ.shift(); UIS.subBusy = true;
  var S = UIS.bands.sub, txt = it.text, n = 0, done = false, voiceDone = false, voiceStarted = false;
  S.className = 'pp-sub' + (it.opt.odd ? ' odd' : '') + (it.opt.mirur ? ' mirur' : '');
  S.style.visibility = 'visible';
  var nm = it.name ? '<span class="nm">' + esc(it.name) + '</span>' : '';
  var rate = (SAVE.settings.ttsRate || 1) * (it.opt.rate || 1);
  var cps = 8.5 * rate, t0 = performance.now(), bIdx = 0;
  var v = null;
  if (it.opt.voice !== false && typeof VOICE !== 'undefined') v = VOICE.speak(txt, it.opt.v || {}, function () { voiceDone = true; }, function (ci) { bIdx = Math.max(bIdx, ci); voiceStarted = true; }, function () { voiceStarted = true; });
  if (!v) voiceDone = true;
  if (typeof GAME !== 'undefined' && GAME.rig && it.opt.rig) GAME.rig.talk = 1;
  function step() {
    if (done) return;
    var el_ = (performance.now() - t0) / 1000;
    var tn = Math.min(txt.length, Math.floor(el_ * cps) + 1);
    if (bIdx > 0) tn = Math.max(tn, Math.min(txt.length, bIdx + 2));
    if (tn !== n) { n = tn; S.innerHTML = nm + esc(txt.slice(0, n)); }
    if (n >= txt.length && voiceDone) return finish();
    var minT = txt.length / cps + 0.6;
    if (n >= txt.length && el_ > minT + (v ? 6 : 0)) return finish(); // voice hung
    UIS.subTimer = setTimeout(step, 40);
  }
  function finish() {
    done = true;
    if (typeof GAME !== 'undefined' && GAME.rig) GAME.rig.talk = 0;
    var hold = it.opt.hold != null ? it.opt.hold : 1.1;
    UIS.subTimer = setTimeout(function () { UIS.subBusy = false; if (!UIS.subQ.length) S.style.visibility = 'hidden'; it.res(); pumpSub(); }, hold * 1000);
  }
  UIS.subCancel = function () { if (!done) { done = true; clearTimeout(UIS.subTimer); UIS.subBusy = false; S.style.visibility = 'hidden'; if (typeof GAME !== 'undefined' && GAME.rig) GAME.rig.talk = 0; it.res(); } };
  step();
}
function clearSubs() {
  var q = UIS.subQ; UIS.subQ = []; q.forEach(function (i) { i.res(); });
  if (UIS.subCancel) UIS.subCancel();
  if (typeof VOICE !== 'undefined') VOICE.stop();
}

// ---- notices (notice band) --------------------------------------------------------------
function notice(o) {
  // o: { kind:'mirur'|'phone'|'info'|'odd', text, av (url), mirur (variant), acts:[{label,fn,cls}], dur, id }
  var B = UIS.bands.notice;
  clearNotice();
  var n = el('div', 'pp-note ' + (o.kind || 'info'), null, B);
  var av = el('div', 'av', null, n);
  if (o.mirur || o.kind === 'mirur') av.style.backgroundImage = 'url(' + mirurURL(o.mirur || 'normal') + ')';
  else if (o.av) av.style.backgroundImage = 'url(' + o.av + ')';
  else if (o.icon) { av.innerHTML = icon(o.icon); av.style.display = 'flex'; av.style.alignItems = 'center'; av.style.justifyContent = 'center'; av.style.color = '#c9637e'; av.firstChild.style.width = '22px'; }
  if (o.ring) av.classList.add('pp-ring');
  el('div', 'tx', esc(o.text || ''), n);
  if (o.acts && o.acts.length) { var a = el('div', 'acts', null, n); n.style.pointerEvents = 'auto'; o.acts.forEach(function (x) { btn(x.label, 'small ' + (x.cls || ''), function () { if (x.keep !== true) clearNotice(); x.fn && x.fn(); }, x.icon, a); }); }
  UIS.curNotice = n; UIS.noticeTimer && clearTimeout(UIS.noticeTimer);
  if (o.dur) UIS.noticeTimer = setTimeout(function () { if (UIS.curNotice === n) clearNotice(); }, o.dur * 1000);
  return n;
}
function clearNotice() { var B = UIS.bands.notice; if (UIS.noticeTimer) clearTimeout(UIS.noticeTimer); B.innerHTML = ''; UIS.curNotice = null; }
function mirurSay(text, variant, opt) {
  opt = opt || {};
  notice({ kind: 'mirur', text: text, mirur: variant || 'normal', dur: opt.dur || Math.max(3.5, text.length * 0.16) });
  if (opt.voice !== false && typeof VOICE !== 'undefined' && !opt.silent) VOICE.speak(text, VOICE.mirurVoice(), null, null, null, true);
  if (!opt.silent) sfx('nya', { odd: opt.odd || (GAME.mirurOdd || 0) });
}
function choose(prompt, opts, o) {
  // opts: [{label, cls, icon}] -> Promise(index)
  o = o || {};
  return new Promise(function (res) {
    var B = UIS.bands.notice; clearNotice();
    var wrap = el('div', 'pp-choices', null, B);
    var doneF = false;
    opts.forEach(function (x, i) { btn(x.label, (x.cls || 'cream') + ' small', function () { if (doneF) return; doneF = true; clearNotice(); res(i); }, x.icon, wrap); });
    UIS.curNotice = wrap;
    if (o.timeout) UIS.noticeTimer = setTimeout(function () { if (!doneF) { doneF = true; clearNotice(); res(o.timeoutIndex == null ? -1 : o.timeoutIndex); } }, o.timeout * 1000);
  });
}
function toast(text, sec, y) {
  var L = UIS.layout || computeLayout();
  var t = el('div', 'pp-toast', esc(text), UIS.bands.top);
  t.style.top = (y != null ? y : (UIS.hud ? L.handTop + 12 : L.top + 20)) + 'px';
  setTimeout(function () { t.style.transition = 'opacity .4s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 450); }, (sec || 1.8) * 1000);
}
function setStepLabel(text) { var s = UIS.bands.step; if (!text) { s.style.display = 'none'; return; } s.style.display = ''; s.innerHTML = '<span>' + esc(text) + '</span>'; }

// ---- overlays / modals ---------------------------------------------------------------
function overlay(cls) { var o = el('div', 'pp-ov ' + (cls || ''), null, UIS.bands.ovl); return o; }
function modal(title, sub, build, opts) {
  opts = opts || {};
  var L = UIS.layout || computeLayout();
  var ov = overlay('dim');
  ov.style.paddingTop = (L.top + 4) + 'px'; ov.style.paddingBottom = Math.max(SAFE.b, 10) + 'px';
  var p = el('div', 'pp-paper pp-panel', null, ov);
  if (opts.tape !== false) el('div', 'pp-tape' + (opts.tapeCls ? ' ' + opts.tapeCls : ''), null, p);
  if (title) el('div', 'pp-h', esc(title) + (sub ? '<small>' + esc(sub) + '</small>' : ''), p);
  var body = el('div', opts.scroll ? 'pp-scroll' : '', null, p);
  if (opts.scroll) body.style.maxHeight = (L.H - L.top - Math.max(SAFE.b, 10) - (opts.reserve || 150)) + 'px';
  var api = { ov: ov, panel: p, body: body, close: function () { ov.remove(); if (opts.onClose) opts.onClose(); } };
  if (opts.closable) { var cb = ibtn('close', function () { api.close(); }, 'sm pp-close', p); }
  build && build(body, api);
  sfx('uiOpen');
  return api;
}
function clearOverlays() { UIS.bands.ovl.innerHTML = ''; }
function uiGlitch(on, horror) { UI.classList.toggle('glitch', !!on); if (horror != null) UI.classList.toggle('horror', !!horror); }
function fullImage(src, caption, onClose) {
  // fullscreen image that can be long-pressed to save
  var L = UIS.layout || computeLayout();
  var ov = overlay('dim'); ov.style.background = 'rgba(20,14,22,.92)'; ov.style.paddingTop = (L.top) + 'px'; ov.style.paddingBottom = Math.max(SAFE.b, 12) + 'px';
  var cap = el('div', 'pp-p', esc(caption || '長押しで画像を保存できます'), ov); cap.style.color = '#ffe3ea'; cap.style.textAlign = 'center';
  var box = el('div', null, null, ov); box.style.cssText = 'flex:1;display:flex;align-items:center;justify-content:center;width:100%;padding:8px 16px;min-height:0;';
  var img = el('img', 'pp-photo pp-allow-save', null, box); img.src = src; img.style.maxHeight = (L.H - L.top - 140) + 'px';
  img.addEventListener('contextmenu', function (e) { e.stopPropagation(); }, true);
  var row = el('div', 'pp-row', null, ov); row.style.marginBottom = '6px';
  btn('とじる', 'cream', function () { ov.remove(); onClose && onClose(); }, 'close', row);
  return ov;
}


// ===== 41_tray.js =====
// =============================================================================
// Tool tray: tabs (下準備 / カラー / アート / パーツ / 仕上げ), option row, items
// =============================================================================
var TRAY = { tab: 'prep', el: null, opts: null, items: null, enabled: true, onAction: null, colorGroup: 'all', done: {} };
var TRAY_TABS = [
  { id: 'prep', name: '下準備', icon: 'file' }, { id: 'color', name: 'カラー', icon: 'bottle' }, { id: 'art', name: 'アート', icon: 'brush' },
  { id: 'parts', name: 'パーツ', icon: 'part' }, { id: 'finish', name: '仕上げ', icon: 'top' }
];
var TOOL_DEF = {
  file: { name: 'ファイル', icon: 'file' }, pusher: { name: 'プッシャー', icon: 'pusher' }, wipe: { name: 'ウッドスティック', icon: 'wipe' }, autoprep: { name: 'おまかせ', icon: 'auto', action: true },
  base: { name: 'ベース', icon: 'base' }, polish: { name: 'カラー', icon: 'bottle' }, mixer: { name: '調色', icon: 'mixer', action: true },
  sponge: { name: 'グラデ', icon: 'sponge' }, french: { name: 'フレンチ', icon: 'french' }, glitter: { name: 'ラメ', icon: 'glitter' }, magnet: { name: 'マグネット', icon: 'magnet' },
  mirror: { name: 'ミラー', icon: 'mirror' }, aurora: { name: 'オーロラ', icon: 'aurora' }, ink: { name: 'ニュアンス', icon: 'ink' }, marble: { name: 'マーブル', icon: 'marble' },
  tortoise: { name: 'べっ甲', icon: 'tortoise' }, stone: { name: '天然石', icon: 'stone' }, fine: { name: '細筆', icon: 'fine' }, dot: { name: 'ドット', icon: 'dot' }, draw: { name: '手描き', icon: 'draw' }, sticker: { name: 'シール', icon: 'sticker' },
  part: { name: 'ピンセット', icon: 'part' },
  top: { name: 'トップ', icon: 'top' }, cure: { name: 'ライト', icon: 'lamp', action: true }, oil: { name: 'オイル', icon: 'oil' }, copy: { name: '5本にコピー', icon: 'copy', action: true }, done: { name: '完成！', icon: 'check', action: true }
};
var ART_COLORS = ['#FFFFFF', '#141416', '#E6C27A', '#D9D9DE', '#E8879F', '#F4A9BC', '#9ED9C6', '#A9D6EE', '#CDB8E6', '#F8EBA0', '#E0284F', '#2DA66A', '#1F5FC4', '#8C6A57', '#6E1E2E'];
function owned(pack) { return !pack || (SAVE.owned && SAVE.owned[pack]) || GAME.allUnlocked; }
function buildTray(parent) {
  parent.innerHTML = '';
  var wrap = el('div', 'pp-trayin', null, parent);
  var tabs = el('div', 'pp-tabs', null, wrap);
  TRAY.tabEls = {};
  TRAY_TABS.forEach(function (t) { var e = el('div', 'pp-tab', icon(t.icon) + t.name, tabs); onTap(e, function () { setTab(t.id); }, 'uiTick'); TRAY.tabEls[t.id] = e; });
  TRAY.opts = el('div', 'pp-sub2', null, wrap);
  TRAY.items = el('div', 'pp-items pp-scroll', null, wrap); TRAY.items.style.touchAction = 'pan-x';
  TRAY.opts.style.touchAction = 'pan-x';
  TRAY.el = wrap;
  setTab(TRAY.tab || 'prep', true);
}
function trayHeight() { var oh = TRAY.opts && TRAY.opts.childNodes.length ? 36 : 0; return 6 + 34 + oh + 82 + 2; }
function setTab(id, silent) {
  TRAY.tab = id;
  for (var k in TRAY.tabEls) TRAY.tabEls[k].classList.toggle('on', k === id);
  renderItems();
  var defTool = { prep: 'file', color: 'polish', art: null, parts: 'part', finish: 'top' }[id];
  if (tabOfTool(PAINT.tool) !== id) selectTool(defTool || 'view', true); else renderOpts();
}
function tabOfTool(t) { if (/^(file|pusher|wipe)$/.test(t)) return 'prep'; if (/^(base|polish)$/.test(t)) return 'color'; if (t === 'part') return 'parts'; if (/^(top|oil)$/.test(t)) return 'finish'; if (TOOL_DEF[t]) return 'art'; return null; }
function toolsForTab(id) {
  switch (id) {
    case 'prep': return ['file', 'pusher', 'wipe', 'autoprep'];
    case 'color': return ['base'];
    case 'art': return ART_TOOLS.map(function (a) { return a.id; });
    case 'parts': return [];
    case 'finish': return ['top', 'cure', 'oil', 'wipe', 'copy', 'done'];
  }
  return [];
}
function renderItems() {
  var box = TRAY.items; box.innerHTML = '';
  var id = TRAY.tab;
  toolsForTab(id).forEach(function (t) {
    var d = TOOL_DEF[t], at = null; ART_TOOLS.forEach(function (a) { if (a.id === t) at = a; });
    var lock = at && !owned(at.pack);
    if (t === 'done' && TRAY.hideDone) return;
    var e = el('div', 'pp-tool' + (PAINT.tool === t ? ' on' : '') + (lock ? ' lock' : ''), icon(lock ? 'lock' : d.icon) + '<span>' + d.name + '</span>', box);
    if (t === 'done') { e.style.background = 'linear-gradient(180deg,#f7a9be,#e8879f)'; e.style.color = '#fff'; e.querySelector('svg').style.color = '#fff'; }
    if (t === 'cure' && TRAY.cureDue) e.appendChild(el('div', 'dot'));
    onTap(e, function () {
      if (lock) { toast('ショップで「' + (SHOP_BY_ID[at.pack] ? SHOP_BY_ID[at.pack].name : '') + '」を買うと使えます'); sfx('uiNo'); return; }
      if (d.action) { if (TRAY.onAction) TRAY.onAction(t); return; }
      selectTool(t);
    }, 'uiTick');
  });
  if (id === 'color') {
    POLISH.forEach(function (p) {
      if (!owned(p.pack)) return;
      if (TRAY.colorGroup !== 'all' && polishGroup(p) !== TRAY.colorGroup) return;
      addBottle(box, p);
    });
    (SAVE.mixes || []).forEach(function (p) { if (TRAY.colorGroup === 'all' || TRAY.colorGroup === 'mix') addBottle(box, p); });
    var mx = el('div', 'pp-tool', icon('mixer') + '<span>調色</span>', box); onTap(mx, function () { if (TRAY.onAction) TRAY.onAction('mixer'); }, 'uiTick');
  }
  if (id === 'parts') {
    PARTS.forEach(function (p) {
      var lock = !owned(p.pack);
      var e = el('div', 'pp-tool' + (PAINT.opt.part === p.id && PAINT.tool === 'part' ? ' on' : '') + (lock ? ' lock' : ''), null, box);
      var c = partThumb(p); c.style.width = '34px'; c.style.height = '34px'; e.appendChild(c);
      el('span', null, p.name.replace(/（.*?）/, ''), e);
      onTap(e, function () { if (lock) { toast('ショップで買うと使えます'); sfx('uiNo'); return; } PAINT.opt.part = p.id; selectTool('part'); }, 'uiTick');
    });
  }
  setTrayHeight(trayHeight());
}
function polishGroup(p) { if (p.mix) return 'mix'; if (p.pack) return 'shop'; var c = p.id.charAt(0); return { p: 'pastel', v: 'vivid', m: 'muted', b: 'basic', s: 'sheer', g: 'glitter' }[c] || 'basic'; }
function addBottle(box, p) {
  var e = el('div', 'pp-bottle' + (PAINT.tool === 'polish' && PAINT.polish === p.id ? ' on' : ''), '<div class="cap"></div><div class="body"></div><div class="nm"></div>', box);
  var b = e.querySelector('.body');
  var bg = p.hex;
  if (p.type === 'glitter') bg = 'radial-gradient(circle at 30% 30%,rgba(255,255,255,.8) 0 2px,transparent 3px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.7) 0 1.5px,transparent 2.5px),radial-gradient(circle at 45% 75%,rgba(255,255,255,.7) 0 1.5px,transparent 2.5px),' + p.hex;
  if (p.type === 'magnet') bg = 'linear-gradient(115deg,' + p.hex + ' 30%,' + p.mag + ' 50%,' + p.hex + ' 70%)';
  if (p.type === 'shift') bg = 'linear-gradient(135deg,' + p.hex + ',' + p.shift + ')';
  if (p.type === 'sheer') { b.style.opacity = '0.75'; }
  b.style.background = bg;
  e.querySelector('.nm').textContent = p.name;
  onTap(e, function () {
    PAINT.polish = p.id; PAINT.color = p.hex; selectTool('polish');
    sfx('capClick');
    if (typeof onPolishPicked === 'function') onPolishPicked(p);
  }, false);
}
var PART_THUMB = {};
function partThumb(p) {
  var c = mkCanvas(68, 68), g = c.getContext('2d');
  if (PART_THUMB[p.id]) { g.drawImage(PART_THUMB[p.id], 0, 0); return c; }
  g.translate(34, 34);
  var col = p.color;
  if (p.kind === 'stone') { var gr = g.createRadialGradient(-6, -6, 2, 0, 0, 22); gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, col); gr.addColorStop(1, mixHex(col, '#555', 0.4)); g.fillStyle = gr; g.beginPath(); if (p.cut === 'marquise') g.ellipse(0, 0, 11, 22, 0, 0, TAU); else if (p.cut === 'square') g.rect(-17, -17, 34, 34); else if (p.cut === 'tear') { g.moveTo(0, -22); g.quadraticCurveTo(18, 6, 0, 20); g.quadraticCurveTo(-18, 6, 0, -22); } else g.arc(0, 0, 20, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * TAU / 8; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); } g.stroke(); if (p.ab) { g.fillStyle = 'rgba(150,200,255,.35)'; g.beginPath(); g.arc(6, 6, 10, 0, TAU); g.fill(); } }
  else if (p.kind === 'pearl') { var gr = g.createRadialGradient(-7, -7, 2, 0, 0, 20 * p.size / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(0.6, col); gr.addColorStop(1, mixHex(col, '#9a8a8a', 0.5)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 9 * p.size, 0, TAU); g.fill(); }
  else if (p.kind === 'stud') { var gr = g.createLinearGradient(-20, -20, 20, 20); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.5, col); gr.addColorStop(1, mixHex(col, '#5a4020', 0.5)); g.fillStyle = gr; if (p.shape === 'star') { starPath(g, 0, 0, 22, 9, 5); g.fill(); } else if (p.shape === 'heart') { heartPath(g, 0, 2, 20); g.fill(); } else { g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); } }
  else { var c2 = stickerCanvas(p.kind === 'bear' ? 'bear' : p.kind === 'ribbon' ? 'ribbon' : 'flower'); g.drawImage(c2, -26, -26, 52, 52); }
  PART_THUMB[p.id] = c;
  var c3 = mkCanvas(68, 68); c3.getContext('2d').drawImage(c, 0, 0); return c3;
}
function selectTool(t, quiet) {
  if (PAINT.stroke) strokeEnd();
  PAINT.tool = t;
  if (t !== 'part') PART_SEL = null;
  var tb = tabOfTool(t);
  if (tb && tb !== TRAY.tab) { TRAY.tab = tb; for (var k in TRAY.tabEls) TRAY.tabEls[k].classList.toggle('on', k === tb); }
  renderItems(); renderOpts();
  if (typeof onToolChanged === 'function') onToolChanged(t);
  if (!quiet) { var d = TOOL_DEF[t]; if (d && typeof toolHint === 'function') toolHint(t); }
}
function opt(box, label, on, fn, ic) { var e = el('div', 'pp-opt' + (on ? ' on' : ''), (ic ? icon(ic) : '') + label, box); onTap(e, function () { fn(); renderOpts(); }, 'uiTick'); return e; }
function swatch(box, hex, on, fn) { var e = el('div', 'pp-sw' + (on ? ' on' : ''), null, box); e.style.background = hex; onTap(e, function () { fn(); renderOpts(); }, 'uiTick'); }
function renderOpts() {
  var b = TRAY.opts; b.innerHTML = ''; var t = PAINT.tool, O = PAINT.opt;
  var colorRow = function () { var list = ART_COLORS.slice(); (GAME.recentColors || []).forEach(function (h) { if (list.indexOf(h) < 0) list.unshift(h); }); list.slice(0, 18).forEach(function (h) { swatch(b, h, PAINT.color.toLowerCase() === h.toLowerCase(), function () { PAINT.color = h; }); }); };
  var sizes = function () { ['S', 'M', 'L'].forEach(function (s, i) { opt(b, s, (O.dot | 0) === i, function () { O.dot = i; }); }); };
  switch (t) {
    case 'file':
      NAIL_SHAPES.forEach(function (s) { opt(b, s.name, O.shape === s.id, function () { O.shape = s.id; }); });
      opt(b, '短く', false, function () { O.len = Math.max(0, O.len - 1); toast('長さ ' + O.len + 'mm', 0.8); }, 'minus');
      opt(b, '長く', false, function () { O.len = Math.min(12, O.len + 1); toast('長さ ' + O.len + 'mm', 0.8); }, 'plus');
      break;
    case 'polish': case 'base':
      [['all', 'ぜんぶ'], ['pastel', 'パステル'], ['vivid', 'ビビッド'], ['muted', 'くすみ'], ['basic', 'ベーシック'], ['sheer', 'シアー'], ['glitter', 'ラメ'], ['shop', 'ショップ'], ['mix', 'オリジナル']].forEach(function (g) { if (g[0] === 'shop' && !POLISH.some(function (p) { return p.pack && owned(p.pack); })) return; if (g[0] === 'mix' && !(SAVE.mixes || []).length) return; opt(b, g[1], TRAY.colorGroup === g[0], function () { TRAY.colorGroup = g[0]; renderItems(); }); });
      break;
    case 'sponge': case 'fine': case 'ink': colorRow(); break;
    case 'dot': sizes(); colorRow(); break;
    case 'draw': sizes(); DRAW_SHAPES.forEach(function (s) { opt(b, s.name, O.draw === s.id, function () { O.draw = s.id; }); }); colorRow(); break;
    case 'french': opt(b, '色はカラーで選択', false, function () { setTab('color'); }); break;
    case 'glitter':
      [['こまかい', 0], ['ホロ', 1], ['オーロラ', 2]].forEach(function (g) { opt(b, g[0], O.glit === g[1], function () { O.glit = g[1]; }); });
      ['#F2F4FA', '#FFD98A', '#FFC4DC', '#BFE0FF', '#E2C8FF', '#FF5A70', '#6CF0A8'].forEach(function (h) { swatch(b, h, O.glitCol === h, function () { O.glitCol = h; }); });
      break;
    case 'magnet': [['たて', 0], ['ななめ', 1], ['よこ', 2], ['ななめ2', 3]].forEach(function (g) { opt(b, g[0], (O.magDir | 0) === g[1], function () { O.magDir = g[1]; }); }); break;
    case 'mirror': [['シルバー', 0], ['ゴールド', 1]].forEach(function (g) { opt(b, g[0], (O.powder | 0) === g[1], function () { O.powder = g[1]; }); }); break;
    case 'stone': STONE_STYLES.forEach(function (s, i) { opt(b, s.name, (O.stone | 0) === i, function () { O.stone = i; }); }); break;
    case 'sticker': sizes(); STICKERS.forEach(function (s) { if (!owned(s.pack)) return; var e = el('div', 'pp-opt' + (O.sticker === s.id ? ' on' : ''), null, b); var c = stickerCanvas(s.id); var im = mkCanvas(40, 40); im.getContext('2d').drawImage(c, 0, 0, 40, 40); im.style.width = '20px'; im.style.height = '20px'; e.appendChild(im); el('span', null, s.name, e); onTap(e, function () { O.sticker = s.id; renderOpts(); }, 'uiTick'); }); break;
    case 'part':
      opt(b, '回す', false, function () { partAdjust('rot'); }, 'rotate'); opt(b, '大きく', false, function () { partAdjust('big'); }, 'plus'); opt(b, '小さく', false, function () { partAdjust('small'); }, 'minus'); opt(b, 'はずす', false, function () { partAdjust('del'); }, 'trash');
      break;
    case 'top': [['ツヤ', 'gloss'], ['マット', 'matte']].forEach(function (g) { opt(b, g[0], O.top === g[1], function () { O.top = g[1]; }); }); break;
  }
  setTrayHeight(trayHeight());
}


// ===== 42_input.js =====
// =============================================================================
// Input on the 3D canvas: tap nail -> focus, 1 finger paints, 2 fingers zoom/rotate,
// drag in overview orbits. Mouse wheel / right-drag / keys on PC.
// =============================================================================
var INPUT = { ptrs: {}, mode: null, locked: false, focus: -1, onTapNail: null, onTapEmpty: null, onLook: null, ray: null, ndc: null, lastPaint: 0, hoverNail: null };
function initInput() {
  var cv = RENDER.r.domElement;
  INPUT.ray = new THREE.Raycaster(); INPUT.ndc = new THREE.Vector2();
  cv.addEventListener('pointerdown', onPDown, { passive: false });
  window.addEventListener('pointermove', onPMove, { passive: false });
  window.addEventListener('pointerup', onPUp, { passive: false });
  window.addEventListener('pointercancel', onPUp, { passive: false });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); if (INPUT.locked || !GAME.hand) return; CAM.user.zoom = clamp(CAM.user.zoom * (e.deltaY > 0 ? 1.1 : 0.9), 0.45, 2.2); }, { passive: false });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('keydown', function (e) {
    if (INPUT.locked) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) uiRedo(); else uiUndo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); uiRedo(); }
    else if (e.key === 'Escape') overviewView();
    else if (e.key === 'ArrowLeft') stepNail(-1); else if (e.key === 'ArrowRight') stepNail(1);
  });
}
function inHandZone(y) { var L = UIS.layout; if (!L) return true; return y >= L.handTop && y <= L.handBottom; }
function rayPick(x, y, objs) {
  INPUT.ndc.set(x / RENDER.w * 2 - 1, -(y / RENDER.h) * 2 + 1);
  INPUT.ray.setFromCamera(INPUT.ndc, RENDER.cam);
  return INPUT.ray.intersectObjects(objs, true);
}
function nailProxies() { var h = GAME.hand; if (!h) return []; return h.nails.map(function (n) { return n.proxy; }); }
function hitNail(x, y, only) {
  var objs = only ? [only.proxy] : nailProxies(); if (!objs.length) return null;
  var hs = rayPick(x, y, objs); if (!hs.length) return null;
  var h = hs[0], n = h.object.userData.nail; if (!n || !h.uv) return null;
  return { n: n, x: h.uv.x * n.W, y: (1 - h.uv.y) * n.H, p: h.point };
}
function hitPart(x, y) {
  var h = GAME.hand; if (!h) return null; var objs = [];
  h.nails.forEach(function (n) { (n.partMeshes || []).forEach(function (o) { if (o) objs.push(o); }); });
  if (!objs.length) return null;
  var hs = rayPick(x, y, objs); if (!hs.length) return null;
  var o = hs[0].object; while (o && !(o.userData && o.userData.part)) o = o.parent;
  return o ? o.userData.part : null;
}
function onPDown(e) {
  e.preventDefault();
  audioUnlock();
  INPUT.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), btn: e.button };
  var ids = Object.keys(INPUT.ptrs);
  if (INPUT.locked || !GAME.hand) { INPUT.mode = 'none'; return; }
  if (!inHandZone(e.clientY) && ids.length === 1) { INPUT.mode = 'none'; return; }
  if (ids.length >= 2) {
    // second finger: abort/finish stroke and start a gesture
    if (PAINT.stroke) { if (performance.now() - (INPUT.strokeT || 0) < 160) strokeCancel(); else strokeEnd(); }
    partDragEnd();
    var a = INPUT.ptrs[ids[0]], b = INPUT.ptrs[ids[1]];
    INPUT.mode = 'pinch'; INPUT.g0 = { d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x), cy: (a.y + b.y) / 2, zoom: CAM.user.zoom, yaw: CAM.user.yaw, pitch: CAM.user.pitch };
    return;
  }
  if (e.button === 2) { INPUT.mode = 'orbit'; return; }
  var tool = PAINT.tool, focused = INPUT.focus >= 0;
  INPUT.mode = 'pending';
  if (focused && tool !== 'view') {
    var fn = GAME.hand.nails[INPUT.focus];
    if (tool === 'part') { var hp = hitPart(e.clientX, e.clientY); if (hp) { partDragBegin(hp.n, hp.i); INPUT.mode = 'partdrag'; return; } }
    var h = hitNail(e.clientX, e.clientY, fn) || hitNail(e.clientX, e.clientY);
    if (h && (h.n === fn || tool === 'part' || h.n.fi === fn.fi)) {
      if (h.n !== fn) { focusNail(h.n.fi); }
      INPUT.strokeT = performance.now();
      var S = strokeBegin(h.n, h.x, h.y, performance.now() / 1000);
      INPUT.mode = S ? 'paint' : 'tap';
      if (S && typeof onStrokeStart === 'function') onStrokeStart(S);
      return;
    }
    if (h && h.n !== fn) { INPUT.mode = 'tapnail'; INPUT.tapNail = h.n; return; }
  }
}
function onPMove(e) {
  var P = INPUT.ptrs[e.pointerId]; if (!P) return;
  var dx = e.clientX - P.x, dy = e.clientY - P.y; P.x = e.clientX; P.y = e.clientY;
  if (INPUT.locked) return;
  var ids = Object.keys(INPUT.ptrs);
  if (INPUT.mode === 'pinch' && ids.length >= 2) {
    var a = INPUT.ptrs[ids[0]], b = INPUT.ptrs[ids[1]], G = INPUT.g0;
    var d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x), cy = (a.y + b.y) / 2;
    CAM.user.zoom = clamp(G.zoom * G.d / Math.max(20, d), 0.45, 2.2);
    CAM.user.yaw = clamp(G.yaw - (ang - G.ang), -1.2, 1.2);
    CAM.user.pitch = clamp(G.pitch + (cy - G.cy) * 0.006, -0.5, 0.5);
    return;
  }
  if (INPUT.mode === 'paint') { var S = PAINT.stroke; if (!S) return; var h = hitNail(e.clientX, e.clientY, S.n); if (h) strokeMove(h.x, h.y, performance.now() / 1000); return; }
  if (INPUT.mode === 'partdrag') { var h2 = hitNail(e.clientX, e.clientY, PART_DRAG && PART_DRAG.n); if (h2) partDragMove(h2.x, h2.y); return; }
  if (INPUT.mode === 'pending' || INPUT.mode === 'tapnail' || INPUT.mode === 'tap') {
    if (Math.hypot(P.x - P.sx, P.y - P.sy) > 8) INPUT.mode = 'orbit';
  }
  if (INPUT.mode === 'orbit') {
    CAM.user.yaw = clamp(CAM.user.yaw - dx * 0.006, -1.2, 1.2);
    CAM.user.pitch = clamp(CAM.user.pitch + dy * 0.004, -0.5, 0.5);
    if (INPUT.onLook && P.y - P.sy < -90 && INPUT.focus < 0 && Math.abs(P.x - P.sx) < 60) { INPUT.mode = 'none'; INPUT.onLook(); }
  }
}
function onPUp(e) {
  var P = INPUT.ptrs[e.pointerId]; if (!P) return;
  delete INPUT.ptrs[e.pointerId];
  var mode = INPUT.mode;
  if (Object.keys(INPUT.ptrs).length) { if (mode === 'pinch') INPUT.mode = 'none'; return; }
  INPUT.mode = null;
  if (INPUT.locked) return;
  if (mode === 'paint') { strokeEnd(); if (typeof onStrokeEnd === 'function') onStrokeEnd(); return; }
  if (mode === 'partdrag') { partDragEnd(); return; }
  var moved = Math.hypot(P.x - P.sx, P.y - P.sy) > 8, quick = performance.now() - P.t < 450;
  if ((mode === 'pending' || mode === 'tapnail' || mode === 'tap') && !moved && quick) {
    var h = mode === 'tapnail' ? { n: INPUT.tapNail } : hitNail(P.x, P.y);
    if (h && h.n) { if (INPUT.onTapNail) INPUT.onTapNail(h.n); else focusNail(h.n.fi); }
    else if (INPUT.onTapEmpty) INPUT.onTapEmpty(P.x, P.y);
  }
}
// ---- camera views ---------------------------------------------------------------------
function handCenterWorld(hand) { return hand.group.localToWorld(V3(0, 0.0, 0.055)); }
function overviewView(instant) {
  INPUT.focus = -1; if (!GAME.hand) return;
  var c = handCenterWorld(GAME.hand);
  camSet({ tgt: c, dir: [0, Math.sin(1.08), Math.cos(1.08)], fit: [0.135, 0.25], speed: 4, mode: 'hand' }, instant);
  FX.focus = [0.5, 0.55, 0.42, 0.36];
  updateNailNav();
  if (typeof onViewChanged === 'function') onViewChanged('hand');
}
var _nv = null;
function nailWorldFrame(n) {
  var mid = (n.hm.zc + n.hm.zb + n.shape.len) / 2;
  var c = n.mesh.localToWorld(V3(0, plateY(n.hm, 0, Math.min(mid, n.hm.zb)) + 0.0004, mid));
  var up = n.mesh.localToWorld(V3(0, 1, mid)).sub(n.mesh.localToWorld(V3(0, 0, mid))).normalize();
  return { c: c, up: up };
}
function focusNail(fi, instant) {
  if (!GAME.hand) return; var n = GAME.hand.nails[fi]; if (!n) return;
  INPUT.focus = fi;
  var F = nailWorldFrame(n);
  var dir = F.up.clone().multiplyScalar(0.92).add(V3(0, 0.1, -0.38)).normalize();
  if (fi === 0) dir = F.up.clone().multiplyScalar(0.85).add(V3(GAME.hand.mirror ? 0.2 : -0.2, 0.1, -0.3)).normalize();
  var ext = 0.017 + n.shape.len * 0.9;
  camSet({ tgt: F.c, dir: dir, fit: [ext * 1.5, ext * 1.75], speed: 6, mode: 'nail' }, instant);
  FX.focus = [0.5, 0.5, 0.25, 0.22];
  sfx('whoosh', { vol: 0.15, rate: 1.6 });
  updateNailNav();
  if (typeof onViewChanged === 'function') onViewChanged('nail', n);
}
function stepNail(d) { if (!GAME.hand) return; var N = GAME.hand.nails.length; var i = INPUT.focus < 0 ? 0 : (INPUT.focus + d + N) % N; focusNail(i); }
var FINGER_NAMES = ['親指', '人さし', '中指', '薬指', '小指', '？'];
// finger bar: one chip per finger (in on-screen order) + overview. Rebuilt when the hand changes.
function updateNailNav() {
  var B = UIS.bands; if (!B || !B.fbar) return;
  B.navL.style.display = B.navR.style.display = 'none';
  var hand = GAME.hand;
  var show = !!(UIS.hud && hand && !INPUT.locked && CAM.mode !== 'face' && CAM.mode !== 'lamp' && !UIS.photoOpen && SESSION && !SESSION.finished);
  var key = show ? hand.nails.length + ':' + (hand.mirror ? 1 : 0) + ':' + (SESSION ? SESSION.hi : 0) : '';
  if (B.fbar._show !== show) { B.fbar._show = show; B.fbar.style.display = show ? '' : 'none'; }
  if (!show) return;
  if (B.fbar._key !== key) {
    B.fbar._key = key; B.fbar.innerHTML = ''; B.fbar._chips = [];
    var all = el('div', 'pp-fchip all', '全体', B.fbar); onTap(all, function () { overviewView(); }, 'uiTick'); B.fbar._all = all;
    var order = hand.nails.map(function (n, i) { return i; }); if (hand.mirror) order.reverse();
    order.forEach(function (fi) {
      var c = el('div', 'pp-fchip' + (fi >= 5 ? ' odd' : ''), FINGER_NAMES[Math.min(fi, 5)], B.fbar);
      onTap(c, function () { focusNail(fi); }, 'uiTick');
      B.fbar._chips.push({ fi: fi, el: c });
    });
    B.fbar._sig = '';
  }
  var sig = INPUT.focus + '|' + hand.nails.map(function (n) { return n._has ? 1 : 0; }).join('');
  if (B.fbar._sig === sig) return; B.fbar._sig = sig;
  B.fbar._all.classList.toggle('on', INPUT.focus < 0);
  B.fbar._chips.forEach(function (c) { c.el.classList.toggle('on', INPUT.focus === c.fi); c.el.classList.toggle('has', !!hand.nails[c.fi]._has); });
}
function faceView() {
  if (!GAME.rig) return;
  var hp = GAME.rig.head.getWorldPosition(V3());
  camSet({ tgt: hp.clone().add(V3(0, -0.05, 0)), dir: [0, 0.08, 1], dist: 1.05, fov: 30, speed: 3, mode: 'face' });
  FX.focus = [0.5, 0.45, 0.3, 0.3];
  INPUT.focus = -1; updateNailNav();
  if (typeof onViewChanged === 'function') onViewChanged('face');
}
function uiUndo() { if (doUndo()) sfx('uiBack', { vol: 0.6 }); else sfx('uiNo'); }
function uiRedo() { if (doRedo()) sfx('uiTick'); else sfx('uiNo'); }


// ===== 50_game.js =====
// =============================================================================
// Game core: nail sessions (hands, tray, rails, curing, finishing), tool sounds,
// hooks used by the paint engine / tray / input.
// =============================================================================
var SESSION = null;
var TOOL_HINT = {
  file: '爪先を左右になでて形と長さを整えます', pusher: '爪の根元をなでて甘皮を押し上げます', wipe: 'はみ出しをこすって拭き取ります',
  base: 'まずはベースコート。爪全体にさっと', polish: '根元から先へ、すっと塗るとムラなし。2度塗りで発色アップ',
  sponge: 'ぽんぽん叩いてグラデーション', french: '爪先を横になぞるとフレンチライン', glitter: 'なでた場所にラメがのります',
  magnet: 'なぞった所に光の帯が集まります（マグネットカラーの上で）', mirror: 'こするとメタリックなミラーに', aurora: 'こするとオーロラに',
  ink: 'タップでインクがじゅわっと広がります', marble: '塗れているうちになぞるとマーブル模様', tortoise: 'ぽんぽん置いてべっ甲柄',
  stone: 'タップで天然石風の模様', fine: '細筆でラインが描けます', dot: 'タップでドット', draw: 'タップで模様を描きます', sticker: 'タップでシールを貼ります',
  part: 'タップで置く・ドラッグで動かす', top: '仕上げのトップコート（ツヤ・マット）', oil: '甘皮のまわりをなでて保湿'
};
var HAND_REST_POSE = { curl: [-0.05, -0.16, -0.16, -0.16, -0.16] };

// ---- hands -----------------------------------------------------------------------
function makeHand(def, mirror) {
  def = def || {};
  var hand = createHand({ skin: def.skin || '#efc2a6', age: def.age, len: def.len, thick: def.thick, palm: def.palm, sixth: def.sixth, extraJoint: def.extraJoint, longF: def.longF, moles: mirror ? def.molesR : def.moles });
  RENDER.scene.add(hand.group); addNailsToHand(hand);
  hand.def = def;
  hand.nails.forEach(function (n) {
    n.shape = { type: def.nailShape || 'round', len: (def.nailLen == null ? 1.5 : def.nailLen) * 0.001 };
    n.p.cuticle = def.cuticle == null ? 0.8 : def.cuticle;
    if (def.hangnail === n.fi) n.p.hangnail = 1;
    rebuildNailMesh(n);
    if (def.bare) prepaintBare(n, def.bare);
  });
  applyHandPose(hand, def.pose || HAND_REST_POSE);
  placeHandInWorld(hand, mirror);
  var rings = mirror ? def.ringsR : def.rings;
  (rings || []).forEach(function (r) { addRing(hand, r.fi, r.col || '#e6c27a', r.stone); });
  hand.group.updateMatrixWorld(true);
  return hand;
}
function prepaintBare(n, hex) { // old polish (e.g. regular's previous colour) left on the nail
  n.gCol.save(); n.gCol.fillStyle = hex; n.gCol.globalAlpha = 0.85; var b = n.nailBox; n.gCol.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); n.gCol.restore();
  n.dirty.col = true; nailSync(n);
}
function addRing(hand, fi, col, stone) {
  var f = hand.fingers[fi]; if (!f) return; var bone = hand.bones[f.bones[0]];
  var d = hand.H.skeleton.bones[f.bones[0]], r = (d.r1 || 0.009) * 1.05 + 0.0008;
  var mat = new THREE.MeshPhysicalMaterial({ color: col, metalness: 1, roughness: 0.18, clearcoat: 0.6 });
  var ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0011, 10, 40), mat);
  ring.scale.set(1.08, 0.86, 1);
  ring.position.set(0, -0.0006, (d.len || 0.04) * 0.55); bone.add(ring);
  if (stone) { var s = new THREE.Mesh(partGeometry(PARTS_BY_ID.st_clear), partMaterial(PARTS_BY_ID.st_clear)); s.scale.setScalar(0.9); s.position.set(0, r * 0.86 + 0.0012, (d.len || 0.04) * 0.55); bone.add(s); }
  hand.rings = hand.rings || []; hand.rings.push(ring);
}
function disposeHand(hand) {
  if (!hand) return;
  RENDER.scene.remove(hand.group);
  hand.nails.forEach(function (n) { ['texCol', 'texFx', 'texCov', 'texMask'].forEach(function (k) { if (n[k]) n[k].dispose(); }); if (n.mat) n.mat.dispose(); if (n.decalMat) n.decalMat.dispose(); });
  if (hand.mat) hand.mat.dispose();
}

// ---- session ------------------------------------------------------------------------
// o: { mode:'free'|'practice'|'biz', hand:def, cust:rigDef|null, both:bool, order, steps:bool, onFinish(res), onTouch(n,tool,x,y), onTick(dt) }
function startSession(o) {
  endSession();
  var S = SESSION = { o: o, mode: o.mode, t: 0, hands: [], hi: 0, strokes: 0, wipeUses: 0, touched: {}, cureCount: 0, finished: false };
  S.hands.push(makeHand(o.hand, !!o.rightFirst));
  if (o.both) { var h2 = makeHand(o.hand, !o.rightFirst); h2.group.visible = false; S.hands.push(h2); }
  GAME.hands = S.hands; GAME.hand = S.hands[0];
  if (o.cust) { GAME.rig = createCustomerRig(o.cust); attachArm(GAME.rig, GAME.hand); }
  clearUndo();
  PAINT.onTouch = o.onTouch || null; PAINT.lockedNails = null; PAINT.onChange = function () { activeNails().forEach(function (n) { try { n._has = !!nailHasDesign(n); } catch (e) { } }); if (S.onChange) S.onChange(); };
  PAINT.tool = 'view'; PAINT.opt.shape = (o.hand && o.hand.nailShape) || 'round'; PAINT.opt.len = Math.round(((o.hand && o.hand.nailLen) || 1.5));
  TRAY.hideDone = false; TRAY.cureDue = false;
  buildTray(UIS.bands.tray); setTab('prep', true);
  showHUD(true); buildRails();
  INPUT.locked = false; INPUT.onTapNail = null; INPUT.onTapEmpty = null; INPUT.onLook = GAME.rig ? function () { lookUp(); } : null;
  TRAY.onAction = sessionAction;
  overviewView(true);
  try { buildEnvMap(); } catch (e) { }
  return S;
}
function endSession() {
  var S = SESSION; if (!S) return;
  PAINT.stroke && strokeCancel();
  if (typeof SFX !== 'undefined' && AUD.ready) { SFX.stopLoop('brush'); SFX.stopLoop('file'); SFX.stopLoop('rub'); }
  S.hands.forEach(disposeHand); GAME.hands = []; GAME.hand = null;
  if (GAME.rig) { disposeRig(GAME.rig); GAME.rig = null; }
  PAINT.onTouch = null; PAINT.drops.length = 0; clearUndo(); PART_SEL = null;
  setLED(false); setLampOver(false, true);
  SESSION = null;
}
function switchHand() {
  var S = SESSION; if (!S || S.hands.length < 2 || INPUT.locked) return;
  if (PAINT.stroke) strokeEnd();
  S.hands[S.hi].group.visible = false;
  S.hi = 1 - S.hi; GAME.hand = S.hands[S.hi]; GAME.hand.group.visible = true;
  if (GAME.rig) attachArm(GAME.rig, GAME.hand);
  PART_SEL = null; overviewView();
  toast(GAME.hand.mirror ? '右手' : '左手', 0.9);
  sfx('whoosh', { vol: 0.25 });
}
function activeNails() { return GAME.hand ? GAME.hand.nails : []; }
function allNails() { var a = []; (GAME.hands || []).forEach(function (h) { a = a.concat(h.nails); }); return a; }

// ---- rails (undo / redo / overview / look / hand switch) ------------------------------
function buildRails() {
  var B = UIS.bands; B.rail.innerHTML = ''; B.railL.innerHTML = '';
  B.bUndo = ibtn('undo', uiUndo, 'sm', B.rail);
  B.bRedo = ibtn('redo', uiRedo, 'sm', B.rail);
  if (GAME.rig) B.bLook = ibtn('eye', function () { lookUp(); }, 'sm', B.rail);
  if (SESSION && SESSION.hands.length > 1) B.bSwap = ibtn('swap', switchHand, 'sm', B.railL);
  B.bHelp = ibtn('hint', function () { openGuide(); }, 'sm', B.railL);
  railLabels();
  updateRails();
}
function railLabels() {
  var B = UIS.bands;
  [[B.bUndo, 'もどす'], [B.bRedo, 'すすむ'], [B.bLook, 'お顔'], [B.bSwap, '左右'], [B.bHelp, 'あそびかた']].forEach(function (p) { if (!p[0] || p[0]._lb) return; p[0]._lb = 1; p[0].style.position = 'relative'; var s = el('span', 'pp-rl', p[1], p[0]); });
}
function updateRails() {
  var B = UIS.bands; if (!B.bUndo) return;
  B.bUndo.classList.toggle('off', !PAINT.undo.length); B.bRedo.classList.toggle('off', !PAINT.redo.length);
}
function lookUp() {
  if (!GAME.rig || INPUT.locked) return;
  if (PAINT.stroke) strokeEnd();
  faceView();
  if (SESSION && SESSION.onLook) SESSION.onLook();
  UIS.lookBack && UIS.lookBack.remove();
  var L = UIS.layout, b = btn('手元にもどる', 'cream small', function () { b.remove(); UIS.lookBack = null; overviewView(); if (SESSION && SESSION.onLookEnd) SESSION.onLookEnd(); }, 'hand', UIS.bands.top);
  b.style.position = 'absolute'; b.style.left = '50%'; b.style.transform = 'translateX(-50%)'; b.style.top = (L.handBottom - 52) + 'px'; b.style.pointerEvents = 'auto';
  UIS.lookBack = b;
}
function leaveLook() { if (UIS.lookBack) { UIS.lookBack.remove(); UIS.lookBack = null; } }

// ---- hooks for paint / tray / input ----------------------------------------------------------
function toolSound(S, v) {
  if (typeof SFX === 'undefined' || !AUD.ready) return;
  var t = S.tool, lv = clamp(v / 110, 0.1, 1);
  if (t === 'file') SFX.loop('file', clamp(v / 70, 0.15, 1));
  else if (/^(polish|base|top|french|fine|glitter|magnet)$/.test(t)) SFX.loop('brush', lv * (t === 'fine' ? 0.5 : 0.85));
  else if (/^(wipe|mirror|aurora|pusher|oil|marble|sponge)$/.test(t)) SFX.loop('rub', lv * 0.8);
}
function onPolishPicked(p) {
  GAME.recentColors = GAME.recentColors || [];
  var i = GAME.recentColors.indexOf(p.hex); if (i >= 0) GAME.recentColors.splice(i, 1);
  GAME.recentColors.unshift(p.hex); GAME.recentColors.length = Math.min(GAME.recentColors.length, 4);
  if (SESSION) { SESSION.lastPolish = p.id; var ids = SESSION.rackIds || []; if (ids.indexOf(p.id) < 0) { ids.unshift(p.id); ids.length = Math.min(ids.length, 8); SESSION.rackIds = ids; try { setRackBottles(ids); } catch (e) { } } }
  if (SESSION && SESSION.onPolish) SESSION.onPolish(p);
}
function onToolChanged(t) {
  if (INPUT.focus < 0 && t !== 'view' && GAME.hand && !SESSION_NOAUTO()) {
    // auto-focus the first nail so painting is possible right away
    focusNail(1);
  }
  if (SESSION && SESSION.onTool) SESSION.onTool(t);
}
function SESSION_NOAUTO() { return SESSION && SESSION.noAutoFocus; }
function toolHint(t) { refreshGuide(true); }
// one always-visible line that says what to do next
function refreshGuide(force) {
  var txt = '';
  if (SESSION && !SESSION.finished && UIS.hud && GAME.hand && !INPUT.locked && CAM.mode !== 'face' && CAM.mode !== 'lamp' && !UIS.photoOpen) {
    if (INPUT.focus < 0) txt = PAINT.tool === 'view' ? '下の指ボタンか爪をタップして、塗る指をえらんでね' : '指ボタンで指をえらぶと、塗りはじめられます';
    else if (PAINT.tool === 'view') txt = (INPUT.focus >= 5 ? 'この指' : INPUT.focus === 1 ? '人さし指' : FINGER_NAMES[INPUT.focus]) + 'をえらび中。下のトレイから道具をえらんでね';
    else txt = TOOL_HINT[PAINT.tool] || '';
  }
  if (!force && UIS.guideTxt === txt) return; UIS.guideTxt = txt;
  setStepLabel(txt);
}
function onStrokeStart(S) {
  if (!SESSION) return;
  SESSION.strokes++;
  if (S.tool === 'wipe') SESSION.wipeUses++;
  SESSION.touched[S.n.fi + (GAME.hand && GAME.hand.mirror ? 5 : 0)] = 1;
  if (SESSION.onStrokeStart) SESSION.onStrokeStart(S);
}
function onStrokeEnd() { updateRails(); if (SESSION && SESSION.onStrokeEnd) SESSION.onStrokeEnd(); }
function onViewChanged(v, n) { if (v !== 'face') leaveLook(); if (SESSION && SESSION.onView) SESSION.onView(v, n); }

// ---- tray actions ----------------------------------------------------------------------------
function sessionAction(t) {
  if (!SESSION || INPUT.locked) return;
  switch (t) {
    case 'autoprep': autoPrep(); break;
    case 'mixer': openMixer(); break;
    case 'cure': cureNails(); break;
    case 'copy': copyAction(); break;
    case 'done': finishAction(); break;
  }
}
function autoPrep() {
  var nails = activeNails(); pushUndo(nails);
  var shape = PAINT.opt.shape, len = PAINT.opt.len * 0.001;
  INPUT.locked = true; sfx('file', { vol: 0.4 });
  if (AUD.ready) SFX.loop('file', 0.6);
  nails.forEach(function (n, i) {
    after(0.18 * i, function () {
      if (n.growing) { n.fileCount = (n.fileCount || 0) + 1; }
      n.shape = { type: shape, len: n.growing ? n.shape.len : len }; n.morph = 1; n.prevShape = null; n.p.cuticle = 0.05; n.fileDust = 0;
      rebuildNailMesh(n); nailSync(n);
      try { spawnDust(n, 80); } catch (e) { }
    });
  });
  after(0.18 * nails.length + 0.2, function () { if (AUD.ready) SFX.stopLoop('file'); INPUT.locked = false; sfx('sparkle', { vol: 0.5 }); toast('形と甘皮を整えました'); updateRails(); paintChanged(); if (SESSION && SESSION.onAutoPrep) SESSION.onAutoPrep(); });
}
function copyAction() {
  var src = INPUT.focus >= 0 ? GAME.hand.nails[INPUT.focus] : null;
  if (!src || !nailHasDesign(src)) { toast('コピー元の爪をタップして選んでね'); sfx('uiNo'); return; }
  var dst = activeNails().filter(function (n) { return n !== src && (!PAINT.lockedNails || PAINT.lockedNails.indexOf(n) < 0); });
  if (SESSION.onCopy && SESSION.onCopy(src, dst) === false) return;
  pushUndo(dst);
  dst.forEach(function (n) { copyNailDesign(src, n); });
  sfx('sparkle'); toast('ほかの爪にコピーしました'); updateRails(); paintChanged();
}
// LED lamp slides over the hand, cures every wet coat
var LAMP_HOME = null;
function setLampOver(on, instant) {
  var L = ROOM.lamp; if (!L || !GAME) return;
  if (!LAMP_HOME) LAMP_HOME = L.position.clone();
  var tgt = LAMP_HOME.clone();
  if (on && GAME.hand) { var c = GAME.hand.group.localToWorld(V3(0, 0, 0.085)); tgt.set(c.x, LAMP_HOME.y, c.z); }
  if (instant) { L.position.copy(tgt); return; }
  var from = L.position.clone(), t0 = 0;
  ROOM.lampAnim = function (dt) { t0 += dt / 0.55; var k = easeInOut(Math.min(1, t0)); L.position.lerpVectors(from, tgt, k); L.position.y = tgt.y + Math.sin(k * PI) * 0.05; if (t0 >= 1) ROOM.lampAnim = null; };
}
function cureNails(opts) {
  opts = opts || {};
  return new Promise(function (res) {
    if (!GAME.hand) return res();
    var wet = activeNails().filter(function (n) { return n.p.wet; });
    if (!wet.length && !opts.force) { toast('かためるコートがありません'); sfx('uiNo'); return res(); }
    INPUT.locked = true; leaveLook(); updateNailNav();
    camSet({ tgt: GAME.hand.group.localToWorld(V3(0.0, 0.02, 0.07)), dir: [0.25, 0.75, 0.62], fit: [0.3, 0.26], speed: 3.5, mode: 'lamp' });
    setLampOver(true);
    var dur = opts.dur || 3.2;
    after(0.6, function () { setLED(true); sfx('ledOn'); if (AUD.ready) SFX.loop('hum', 0.5); if (SESSION && SESSION.onCure) SESSION.onCure(dur); });
    var bar = el('div', 'pp-cure', '<div class="fill"></div><span>LEDライトで硬化中</span>', UIS.bands.top);
    var L = UIS.layout; bar.style.top = (L.handBottom - 46) + 'px';
    var t0 = performance.now();
    var iv = setInterval(function () { var k = (performance.now() - t0) / 1000 / (dur + 0.6); bar.firstChild.style.width = Math.min(100, k * 100) + '%'; }, 60);
    after(0.6 + dur, function () {
      clearInterval(iv); bar.remove();
      setLED(false); if (AUD.ready) SFX.stopLoop('hum'); sfx('ledDone');
      activeNails().forEach(function (n) { if (n.p.wet) { n.p.wet = 0; n.p.cured = 1; n.dirty.cov = true; nailSync(n); } });
      if (SESSION) SESSION.cureCount++;
      TRAY.cureDue = false; renderItems();
      after(0.3, function () { setLampOver(false); });
      after(0.8, function () { INPUT.locked = false; overviewView(); res(); });
    });
  });
}
function finishAction() {
  var S = SESSION; if (!S || S.finished) return;
  var wet = allNails().filter(function (n) { return n.p.wet; });
  var go = function () {
    if (S.o.confirmDone === false) return doFinish();
    choose('仕上がりはこれでOK？', [{ label: 'まだ塗る', cls: 'cream' }, { label: '完成！', cls: '', icon: 'check' }]).then(function (i) { if (i === 1) doFinish(); });
  };
  if (wet.length) { mirurSay('ライトでかためてから仕上げるにゃ', 'tip', { dur: 3 }); cureNails().then(go); return; }
  go();
}
function doFinish() {
  var S = SESSION; if (!S || S.finished) return; S.finished = true;
  if (PAINT.stroke) strokeEnd();
  leaveLook(); setStepLabel('');
  if (S.o.onFinish) S.o.onFinish(S);
}

// ---- update -----------------------------------------------------------------------------------
var _gameUpdateHooks = [];
function gameUpdate(dt, t) {
  if (ROOM.lampAnim) ROOM.lampAnim(dt);
  if (SESSION) { SESSION.t += dt; if (SESSION.o.onTick) SESSION.o.onTick(dt); }
  for (var i = 0; i < _gameUpdateHooks.length; i++) _gameUpdateHooks[i](dt, t);
  if (UIS.bands) { updateNailNav(); refreshGuide(); }
  // wet coats on a nail awaiting the lamp -> remind
  if (SESSION && !TRAY.cureDue && GAME.hand && GAME.hand.nails.some(function (n) { return n.p.wet && n.lastTool === 'top'; })) { TRAY.cureDue = true; if (TRAY.tab === 'finish') renderItems(); }
}

// ---- how-to-play guide ---------------------------------------------------------------------------
function openGuide(onClose) {
  var steps = [
    ['hand', '1. 指をえらぶ', '画面下の指ボタン（親指〜小指）をタップ。爪を直接タップしてもOK。「全体」で手ぜんたいにもどります。'],
    ['bottle', '2. 道具をえらぶ', '下のトレイから。下準備 → カラー → アート → パーツ → 仕上げ の順に進めるときれいに仕上がります。'],
    ['brush', '3. 爪をなぞる', '1本指でなぞって塗ります。根元から先へ、すっと。2本指でズーム・回転。'],
    ['undo', '4. まちがえたら', '右の「もどす」でやり直し。はみ出しは下準備の「ウッドスティック」で拭き取れます。'],
    ['lamp', '5. 仕上げる', '仕上げの「トップ」を塗り、「ライト」でかためて、「完成！」をタップ。'],
    ['eye', '6. お客さんの顔', '右の「お顔」か、上にスワイプでお客さんの顔を見られます。']
  ];
  return modal('あそびかた', 'HOW TO PLAY', function (b, api) {
    var l = el('div', 'pp-list', null, b);
    steps.forEach(function (s) { el('div', 'pp-guide', icon(s[0]) + '<div><b>' + s[1] + '</b><span>' + s[2] + '</span></div>', l); });
    var r = el('div', 'pp-row', null, b); btn('わかった！', '', function () { SAVE.guideSeen = true; persist(); api.close(); }, 'check', r);
  }, { scroll: true, reserve: 110, tapeCls: 'pink', onClose: onClose });
}
function guideOnce() { return new Promise(function (res) { if (SAVE.guideSeen) return res(); openGuide(res); }); }


// ===== 51_menus.js =====
// =============================================================================
// Menus: save, settings, pause, colour mixer, start screen
// =============================================================================
CSS_TEXT += '\n' + [
  '.pp-rl{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:1px;font:700 9px ' + STYLE.fontUI + ';color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6);white-space:nowrap;pointer-events:none;}',
  '.pp-rail{gap:18px;}',
  '.pp-step{left:12px;right:12px;transform:none;background:none;box-shadow:none;padding:0;text-align:center;white-space:normal;height:30px;display:flex;align-items:flex-end;justify-content:center;}',
  '.pp-step span{display:inline-block;padding:4px 12px;border-radius:12px;background:rgba(255,250,243,.93);box-shadow:0 2px 8px rgba(0,0,0,.18);font:700 12px ' + STYLE.fontUI + ';line-height:1.3;color:#8a5a68;}',
  '.pp-fbar{position:absolute;left:0;right:0;height:40px;display:flex;justify-content:center;gap:5px;padding:0 12px;pointer-events:none;}',
  '.pp-fchip{pointer-events:auto;position:relative;flex:1;max-width:64px;height:40px;border-radius:20px;border:2px solid #fff;background:rgba(255,250,243,.93);box-shadow:0 2px 8px rgba(40,20,30,.25);display:flex;align-items:center;justify-content:center;font:700 12px ' + STYLE.fontUI + ';color:#8a5a68;white-space:nowrap;}',
  '.pp-fchip.all{background:rgba(232,246,241,.95);color:#2e5654;}',
  '.pp-fchip.on{background:linear-gradient(180deg,#f7a9be,#e8879f);color:#fff;box-shadow:0 2px 0 #c25d78,0 3px 10px rgba(40,20,30,.3);}',
  '.pp-fchip.has::after{content:"";position:absolute;right:3px;top:3px;width:8px;height:8px;border-radius:4px;background:#5fb59c;border:1.5px solid #fff;}',
  '.pp-fchip.odd{background:rgba(60,40,50,.85);color:#e9c9d2;border-color:#8a6a78;}',
  '.pp-fchip.pp-press{transform:scale(.95);}',
  '.pp-guide{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:12px;background:#fff;border:1.5px solid #f3e3d3;}',
  '.pp-guide svg{width:26px;height:26px;flex:none;color:#c9637e;margin-top:2px;}',
  '.pp-guide b{display:block;font:900 14px ' + STYLE.fontUI + ';color:#c9637e;}',
  '.pp-guide span{display:block;font:500 12.5px ' + STYLE.fontUI + ';line-height:1.55;color:#5b3a44;}',
  '.pp-cure{position:absolute;left:50%;transform:translateX(-50%);width:220px;height:30px;border-radius:15px;background:rgba(40,26,46,.78);overflow:hidden;box-shadow:0 0 18px rgba(157,125,255,.6);}',
  '.pp-cure .fill{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#8f7bff,#d6c8ff);}',
  '.pp-cure span{position:relative;display:block;text-align:center;line-height:30px;font:700 12px ' + STYLE.fontUI + ';color:#fff;letter-spacing:.1em;}',
  '.pp-mixprev{width:84px;height:84px;border-radius:50%;margin:4px auto 8px;border:4px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.25),inset -8px -8px 0 rgba(0,0,0,.08),inset 8px 8px 0 rgba(255,255,255,.35);}',
  '.pp-mixrow{display:flex;align-items:center;gap:8px;margin:6px 0;}',
  '.pp-mixrow .pp-sw{width:30px;height:30px;}',
  '.pp-mixrow input{flex:1;}',
  '.pp-input{width:100%;height:40px;border-radius:12px;border:1.5px solid #f1dfc9;padding:0 12px;font:700 15px ' + STYLE.fontUI + ';color:#5b3a44;background:#fff;-webkit-user-select:text;user-select:text;pointer-events:auto;}',
  '.pp-palette{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-height:96px;overflow-y:auto;padding:4px;}',
  '.pp-palette .pp-sw{width:28px;height:28px;}',
  '.pp-start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;pointer-events:auto;background:radial-gradient(ellipse at 50% 40%,#3a2638,#1c1826 70%);}',
  '.pp-start .tap{font:700 18px ' + STYLE.fontUI + ';color:#ffe3ea;letter-spacing:.12em;animation:ppBlink 1.8s infinite;}',
  '.pp-start .ear{display:flex;align-items:center;gap:8px;font:500 12px ' + STYLE.fontUI + ';color:#cbb6c4;}',
  '.pp-start .ear svg{width:20px;height:20px;}',
  '.pp-start .ld{font:500 11px ' + STYLE.fontUI + ';color:#8d7a88;}'
].join('\n');

// ---- save --------------------------------------------------------------------------------
function persist() { try { if (!lsSet('pp_save_v1', SAVE)) { /* quota: drop oldest album entries */ if (SAVE.album && SAVE.album.length > 5) { SAVE.album.splice(0, 3); lsSet('pp_save_v1', SAVE); } } } catch (e) { } }

// ---- settings ----------------------------------------------------------------------------
function seg(parent, label, items, cur, fn) {
  var w = el('div', 'pp-set', null, parent); el('label', null, esc(label), w);
  var s = el('div', 'pp-seg', null, w);
  items.forEach(function (it) { var d = el('div', it[0] === cur ? 'on' : '', esc(it[1]), s); onTap(d, function () { [].forEach.call(s.children, function (c) { c.classList.remove('on'); }); d.classList.add('on'); fn(it[0]); }, 'uiTick'); });
  return w;
}
function slider(parent, label, v, fn) {
  var w = el('div', 'pp-set', null, parent); el('label', null, esc(label), w);
  var i = el('input', 'pp-slider', null, w); i.type = 'range'; i.min = 0; i.max = 100; i.value = Math.round(v * 100);
  i.addEventListener('input', function () { fn(i.value / 100); });
  i.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  return w;
}
function openSettings(onClose) {
  var s = SAVE.settings;
  return modal('設定', 'SETTINGS', function (b, api) {
    seg(b, '画質', [['auto', '自動'], ['low', '低'], ['mid', '中'], ['high', '高']], s.quality, function (v) { s.quality = v; applyQualitySetting(); persist(); });
    seg(b, '塗りアシスト', [['high', '強'], ['mid', '弱'], ['low', 'オフ']], s.assist, function (v) { s.assist = v; persist(); });
    seg(b, '読み上げ音声', [[true, 'オン'], [false, 'オフ']], s.tts !== false, function (v) { s.tts = v; if (!v) VOICE.stop(); persist(); });
    seg(b, '読み上げの速さ', [[0.85, 'ゆっくり'], [1, 'ふつう'], [1.2, 'はやい']], s.ttsRate, function (v) { s.ttsRate = v; persist(); });
    slider(b, 'BGM', s.bgm, function (v) { s.bgm = v; applyVolumes(); persist(); });
    slider(b, '効果音', s.sfx, function (v) { s.sfx = v; applyVolumes(); persist(); });
    slider(b, 'ボイス', s.voice, function (v) { s.voice = v; persist(); });
    seg(b, '怖さの強さ（営業モード）', [['normal', 'ふつう'], ['mild', 'ひかえめ']], s.scare, function (v) { s.scare = v; persist(); });
    var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); }, 'close', r);
  }, { scroll: true, reserve: 120, onClose: onClose, tapeCls: 'pink' });
}
function applyQualitySetting() {
  var q = SAVE.settings.quality, Q = q === 'low' ? 0 : q === 'mid' ? 1 : q === 'high' ? 2 : detectQuality();
  if (Q !== RENDER.Q) setQuality(Q);
}

// ---- pause ----------------------------------------------------------------------------------
function openPause() {
  if (UIS.pauseOpen) return; UIS.pauseOpen = true;
  GAME.paused = true; if (PAINT.stroke) strokeEnd();
  var api = modal('ひと休み', 'PAUSE', function (b, api) {
    var l = el('div', 'pp-list', null, b);
    btn('つづける', '', function () { api.close(); }, 'play', l);
    if (typeof openNotebook === 'function' && GAME.mode === 'biz') btn('営業ノートを見る', 'cream', function () { api.close(); openNotebook(); }, 'book', l);
    btn('あそびかた', 'cream', function () { api.close(); openGuide(); }, 'hint', l);
    btn('設定', 'cream', function () { api.close(); openSettings(function () { }); }, 'gear', l);
    if (GAME.mode === 'biz') btn('この日を最初からやり直す', 'cream', function () { api.close(); if (typeof restartDay === 'function') restartDay(); }, 'rotate', l);
    btn('タイトルにもどる', 'cream', function () { api.close(); if (typeof goTitle === 'function') goTitle(); }, 'home', l);
  }, { onClose: function () { UIS.pauseOpen = false; GAME.paused = false; } });
  return api;
}

// ---- colour mixer ---------------------------------------------------------------------------
function openMixer() {
  var picks = [{ hex: PAINT.color || '#F4A9BC', w: 1 }, { hex: '#FFFFFF', w: 0 }, { hex: '#141416', w: 0 }];
  var slot = 0, prev, rows = [];
  var base = POLISH.filter(function (p) { return owned(p.pack) && p.type !== 'glitter'; }).map(function (p) { return p.hex; });
  modal('調色パレット', 'COLOR MIXER', function (b, api) {
    prev = el('div', 'pp-mixprev', null, b);
    picks.forEach(function (pk, i) {
      var r = el('div', 'pp-mixrow', null, b), sw = el('div', 'pp-sw' + (i === 0 ? ' on' : ''), null, r); sw.style.background = pk.hex;
      onTap(sw, function () { slot = i; rows.forEach(function (x, j) { x.sw.classList.toggle('on', j === i); }); }, 'uiTick');
      var inp = el('input', 'pp-slider', null, r); inp.type = 'range'; inp.min = 0; inp.max = 100; inp.value = pk.w * 100;
      inp.addEventListener('input', function () { pk.w = inp.value / 100; upd(); }); inp.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      rows.push({ sw: sw, inp: inp });
    });
    var pal = el('div', 'pp-palette pp-scroll', null, b);
    base.forEach(function (h) { var s = el('div', 'pp-sw', null, pal); s.style.background = h; onTap(s, function () { picks[slot].hex = h; rows[slot].sw.style.background = h; if (picks[slot].w < 0.05) { picks[slot].w = 0.5; rows[slot].inp.value = 50; } upd(); }, 'uiTick'); });
    var name = el('input', 'pp-input', null, b); name.placeholder = 'カラーの名前（例：ゆめいろピンク）'; name.maxLength = 14; name.style.marginTop = '8px';
    name.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    var r = el('div', 'pp-row', null, b);
    btn('やめる', 'cream', function () { api.close(); }, 'close', r);
    btn('保存して使う', '', function () {
      var hex = mixResult(); SAVE.mixes = SAVE.mixes || [];
      var id = 'mx' + Date.now().toString(36);
      var nm = (name.value || '').trim().slice(0, 14) || ('オリジナル' + (SAVE.mixes.length + 1));
      SAVE.mixes.push({ id: id, name: nm, hex: hex, type: 'cream', mix: true });
      if (SAVE.mixes.length > 24) SAVE.mixes.shift();
      POLISH_BY_ID[id] = SAVE.mixes[SAVE.mixes.length - 1];
      persist(); api.close();
      PAINT.polish = id; PAINT.color = hex; TRAY.colorGroup = 'all'; selectTool('polish'); sfx('sparkle');
      toast('「' + nm + '」を作りました');
    }, 'save', r);
    upd();
  }, { tapeCls: 'pink' });
  function mixResult() { var cs = [], ws = []; picks.forEach(function (p) { if (p.w > 0.01) { cs.push(p.hex); ws.push(p.w); } }); if (!cs.length) return '#ffffff'; return paintMix(cs, ws); }
  function upd() { prev.style.background = mixResult(); }
}
function registerMixes() { (SAVE.mixes || []).forEach(function (m) { POLISH_BY_ID[m.id] = m; }); }

// ---- start screen ("tap to start": unlocks audio + speech) ---------------------------------------
function showStart(next) {
  var o = el('div', 'pp-start', null, UI);
  var m = mirurCanvas('wave', 256); m.style.width = '120px'; m.style.height = '120px'; m.className = 'pp-bob'; o.appendChild(m);
  el('div', 'pp-logo', 'Pinky Promise<small>恐怖のネイルサロン</small>', o);
  el('div', 'tap', 'タップしてはじめる', o);
  el('div', 'ear', icon('speaker') + 'イヤホン推奨・音が出ます', o);
  var ld = el('div', 'ld', '', o);
  var go = false;
  o.addEventListener('pointerup', function () {
    if (go) return; go = true;
    audioUnlock(); VOICE.prime();
    sfx('chime');
    o.style.transition = 'opacity .5s'; o.style.opacity = '0';
    setTimeout(function () { o.remove(); next(); }, 500);
  });
  return o;
}


// ===== 52_title.js =====
// =============================================================================
// Title: rainy station-front street at night, the lit 2nd-floor salon window,
// Mirur waving in the window, logo and menu. Also the horror warning screen.
// =============================================================================
CSS_TEXT += '\n' + [
  '.pp-title{position:absolute;inset:0;pointer-events:auto;overflow:hidden;background:#120e1a;}',
  '.pp-title canvas.bg{position:absolute;inset:0;width:100%;height:100%;}',
  '.pp-title .mir{position:absolute;width:76px;height:76px;animation:ppWave 2.4s ease-in-out infinite;transform-origin:50% 90%;}',
  '@keyframes ppWave{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) translateY(-2px)}}',
  '.pp-title .logo{position:absolute;left:0;right:0;text-align:center;}',
  '.pp-title .logo .pp-logo{font-size:46px;animation:ppNeon 6s infinite;}',
  '@keyframes ppNeon{0%,100%{opacity:1}91%{opacity:1}92%{opacity:.55}93%{opacity:1}95%{opacity:.7}96%{opacity:1}}',
  '.pp-title .catch{margin-top:8px;font:500 12px ' + STYLE.fontHand + ';color:#ffe9f0;text-shadow:0 1px 6px rgba(0,0,0,.8);letter-spacing:.08em;}',
  '.pp-menu{position:absolute;left:16px;right:16px;display:flex;flex-direction:column;gap:10px;align-items:stretch;max-width:420px;margin:0 auto;}',
  '.pp-menu .r{display:flex;gap:10px;}.pp-menu .r>.pp-btn{flex:1;}',
  '.pp-menu .icons{display:flex;justify-content:center;gap:18px;margin-top:2px;}',
  '.pp-menu .icons>div{display:flex;flex-direction:column;align-items:center;gap:3px;font:700 10px ' + STYLE.fontUI + ';color:#ffe3ea;text-shadow:0 1px 3px rgba(0,0,0,.7);}',
  '.pp-ver{position:absolute;right:16px;font:500 9px ' + STYLE.fontNum + ';color:rgba(255,227,234,.35);pointer-events:none;}',
  '.pp-warn{max-width:440px;}',
  '.pp-warn .big{font:900 16px ' + STYLE.fontUI + ';color:#8e1f2b;text-align:center;margin:4px 0 8px;}'
].join('\n');

var TITLE = { el: null, cv: null, bg: null, raf: 0, drops: null, win: null };
function paintStreet(W, H, dpr) {
  var c = mkCanvas(Math.round(W * dpr), Math.round(H * dpr)), g = c.getContext('2d'); g.scale(dpr, dpr);
  var R = rng(77);
  // sky
  var sk = g.createLinearGradient(0, 0, 0, H * 0.62); sk.addColorStop(0, '#0b0915'); sk.addColorStop(0.6, '#20162b'); sk.addColorStop(1, '#3b2434');
  g.fillStyle = sk; g.fillRect(0, 0, W, H);
  // far buildings
  for (var i = 0; i < 14; i++) {
    var bw = 40 + R() * 70, bx = -20 + i * (W / 11) + R() * 20, bh = H * (0.25 + R() * 0.25), by = H * 0.58 - bh;
    g.fillStyle = 'rgb(' + (22 + i % 3 * 4) + ',' + (17 + i % 2 * 3) + ',' + (30 + i % 3 * 3) + ')'; g.fillRect(bx, by, bw, bh);
    for (var wy = by + 8; wy < H * 0.56; wy += 12) for (var wx = bx + 6; wx < bx + bw - 8; wx += 10) if (R() < 0.16) { g.fillStyle = R() < 0.5 ? 'rgba(255,214,150,.55)' : 'rgba(180,200,255,.35)'; g.fillRect(wx, wy, 4, 6); }
  }
  // station sign glow far away
  g.fillStyle = 'rgba(160,220,255,.12)'; g.beginPath(); g.ellipse(W * 0.12, H * 0.3, 80, 30, 0, 0, TAU); g.fill();
  // salon building
  var cx = W / 2, bw2 = Math.min(W * 0.78, 360), bl = cx - bw2 / 2, top = H * 0.1, gnd = H * 0.66;
  g.fillStyle = '#2a2230'; g.fillRect(bl, top, bw2, gnd - top);
  // tiles
  g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 1; for (var y = top; y < gnd; y += 9) { g.beginPath(); g.moveTo(bl, y); g.lineTo(bl + bw2, y); g.stroke(); }
  // roof edge
  g.fillStyle = '#1b1520'; g.fillRect(bl - 6, top - 6, bw2 + 12, 10);
  // 2nd floor window (salon)
  var ww = bw2 * 0.62, wh = (gnd - top) * 0.36, wx0 = cx - ww / 2, wy0 = top + (gnd - top) * 0.2;
  TITLE.win = { x: wx0, y: wy0, w: ww, h: wh };
  var wg = g.createRadialGradient(cx, wy0 + wh * 0.55, 10, cx, wy0 + wh * 0.5, ww * 0.7); wg.addColorStop(0, '#ffd9e6'); wg.addColorStop(0.55, '#f5a8c4'); wg.addColorStop(1, '#c46a92');
  g.fillStyle = wg; roundRect(g, wx0, wy0, ww, wh, 12); g.fill();
  // interior silhouettes: shelf with bottles, plant, chandelier
  g.fillStyle = 'rgba(120,50,80,.35)'; g.fillRect(wx0 + ww * 0.06, wy0 + wh * 0.32, ww * 0.34, 3); g.fillRect(wx0 + ww * 0.06, wy0 + wh * 0.52, ww * 0.34, 3);
  for (var b = 0; b < 9; b++) { g.fillStyle = ['#e8879f', '#9ed9c6', '#cdb8e6', '#f8eba0', '#ff6f91'][b % 5]; roundRect(g, wx0 + ww * 0.07 + b * ww * 0.036, wy0 + wh * 0.32 - 10, 7, 10, 2); g.fill(); roundRect(g, wx0 + ww * 0.08 + b * ww * 0.034, wy0 + wh * 0.52 - 9, 6, 9, 2); g.fill(); }
  g.fillStyle = 'rgba(70,120,90,.55)'; for (var l = 0; l < 7; l++) { g.beginPath(); g.ellipse(wx0 + ww * 0.88 + Math.cos(l) * 10, wy0 + wh * 0.62 - l * 5, 9, 4, l * 0.7, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(255,255,240,.7)'; g.beginPath(); g.arc(cx, wy0 + wh * 0.16, 7, 0, TAU); g.fill();
  // lace curtains (both sides)
  [-1, 1].forEach(function (d) {
    var x0 = d < 0 ? wx0 : wx0 + ww * 0.78, x1 = x0 + ww * 0.22;
    g.fillStyle = 'rgba(255,255,255,.42)'; g.beginPath(); g.moveTo(x0, wy0); g.lineTo(x1, wy0); g.quadraticCurveTo(d < 0 ? x0 + ww * 0.12 : x1 - ww * 0.12, wy0 + wh * 0.6, d < 0 ? x0 : x1, wy0 + wh); g.lineTo(d < 0 ? x0 : x1, wy0); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; for (var k = 0; k < 6; k++) { g.beginPath(); g.arc(x0 + 4 + k * ww * 0.035, wy0 + 6, 3, 0, PI); g.stroke(); }
  });
  // window frame
  g.strokeStyle = '#f3e3ea'; g.lineWidth = 4; roundRect(g, wx0, wy0, ww, wh, 12); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.moveTo(cx, wy0); g.lineTo(cx, wy0 + wh); g.stroke();
  // window glow onto wall
  var gl = g.createRadialGradient(cx, wy0 + wh / 2, ww * 0.3, cx, wy0 + wh / 2, ww * 0.9); gl.addColorStop(0, 'rgba(255,150,190,.25)'); gl.addColorStop(1, 'rgba(255,150,190,0)');
  g.fillStyle = gl; g.fillRect(bl, top, bw2, gnd - top);
  // signboard plate under window
  g.fillStyle = '#fff7ee'; roundRect(g, cx - 70, wy0 + wh + 12, 140, 22, 6); g.fill();
  g.fillStyle = '#c9637e'; g.font = '700 11px ' + STYLE.fontUI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2F  ネイルサロン ピンキー・プロミス', cx, wy0 + wh + 23);
  // ground floor: closed shutter shop + stairs door
  var sy = gnd - (gnd - top) * 0.3;
  g.fillStyle = '#3a3440'; g.fillRect(bl + 10, sy, bw2 * 0.58, gnd - sy);
  g.strokeStyle = 'rgba(0,0,0,.35)'; for (var s = sy + 4; s < gnd; s += 5) { g.beginPath(); g.moveTo(bl + 10, s); g.lineTo(bl + 10 + bw2 * 0.58, s); g.stroke(); }
  g.fillStyle = '#4a3f4c'; g.fillRect(bl + 10, sy - 16, bw2 * 0.58, 14);
  g.fillStyle = 'rgba(255,240,220,.5)'; g.font = '700 9px ' + STYLE.fontUI; g.fillText('つばめクリーニング', bl + 10 + bw2 * 0.29, sy - 9);
  var dx0 = bl + bw2 * 0.7, dw = bw2 * 0.22;
  var dg = g.createLinearGradient(0, sy, 0, gnd); dg.addColorStop(0, '#ffe7c4'); dg.addColorStop(1, '#d99f7c'); g.fillStyle = dg; g.fillRect(dx0, sy, dw, gnd - sy);
  g.fillStyle = 'rgba(120,70,60,.5)'; for (var st = 0; st < 6; st++) g.fillRect(dx0 + 4, sy + 8 + st * (gnd - sy - 10) / 6, dw - 8, 2);
  g.fillStyle = '#e8879f'; roundRect(g, dx0 + dw * 0.15, sy - 18, dw * 0.7, 14, 4); g.fill(); g.fillStyle = '#fff'; g.font = '700 8px ' + STYLE.fontUI; g.fillText('2F ↑', dx0 + dw / 2, sy - 11);
  // neighbouring shop (right) with warm light
  g.fillStyle = '#231c28'; g.fillRect(bl + bw2 + 4, H * 0.3, W, gnd - H * 0.3);
  g.fillStyle = 'rgba(255,220,160,.55)'; g.fillRect(bl + bw2 + 12, gnd - 46, W, 40);
  g.fillStyle = 'rgba(255,248,230,.85)'; g.font = '700 10px ' + STYLE.fontUI; g.textAlign = 'left'; g.fillText('ひまわり商店', bl + bw2 + 16, gnd - 54);
  g.fillStyle = '#1d1722'; g.fillRect(0, H * 0.26, bl - 4, gnd - H * 0.26);
  g.fillStyle = 'rgba(120,200,255,.18)'; g.fillRect(6, gnd - 40, bl - 16, 34);
  // arcade lanterns
  g.strokeStyle = 'rgba(40,30,40,.9)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, H * 0.09); g.quadraticCurveTo(W / 2, H * 0.14, W, H * 0.09); g.stroke();
  for (var a = 0; a < 9; a++) { var ax = W * (a + 0.5) / 9, ay = H * 0.09 + Math.sin((a + 0.5) / 9 * PI) * H * 0.04 + 4; var lg = g.createRadialGradient(ax, ay, 1, ax, ay, 16); lg.addColorStop(0, 'rgba(255,170,190,.9)'); lg.addColorStop(1, 'rgba(255,170,190,0)'); g.fillStyle = lg; g.beginPath(); g.arc(ax, ay, 16, 0, TAU); g.fill(); g.fillStyle = '#ffd0dc'; g.beginPath(); g.ellipse(ax, ay, 4, 5.5, 0, 0, TAU); g.fill(); }
  // street lamp
  var lx = W * 0.08; g.fillStyle = '#16121a'; g.fillRect(lx - 2, H * 0.34, 4, gnd - H * 0.34 + 20);
  var lh = g.createRadialGradient(lx, H * 0.34, 2, lx, H * 0.34, 70); lh.addColorStop(0, 'rgba(255,236,200,.75)'); lh.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = lh; g.beginPath(); g.arc(lx, H * 0.34, 70, 0, TAU); g.fill();
  // wet street
  var rd = g.createLinearGradient(0, gnd, 0, H); rd.addColorStop(0, '#2a2030'); rd.addColorStop(1, '#0e0b12'); g.fillStyle = rd; g.fillRect(0, gnd, W, H - gnd);
  // reflections (vertical smears)
  function refl(x, w, col, a) { var rg = g.createLinearGradient(0, gnd, 0, H); rg.addColorStop(0, col.replace('A', a)); rg.addColorStop(1, col.replace('A', 0)); g.fillStyle = rg; for (var q = 0; q < 14; q++) { var xx = x + (R() - 0.5) * w; g.fillRect(xx, gnd + R() * 8, 1 + R() * 3, (H - gnd) * (0.4 + R() * 0.6)); } }
  refl(cx, ww * 0.8, 'rgba(255,150,190,A)', 0.4); refl(lx, 30, 'rgba(255,230,190,A)', 0.35); refl(bl + bw2 + 60, 80, 'rgba(255,220,160,A)', 0.25); refl(W * 0.12, 60, 'rgba(150,210,255,A)', 0.18);
  // puddles
  for (var p = 0; p < 6; p++) { g.fillStyle = 'rgba(255,190,210,.06)'; g.beginPath(); g.ellipse(R() * W, gnd + 20 + R() * (H - gnd - 30), 30 + R() * 50, 4 + R() * 5, 0, 0, TAU); g.fill(); }
  // curb line & crossing stripes
  g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, gnd + 2, W, 2);
  for (var z = 0; z < 7; z++) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(z * W / 6 - 10, H * 0.86, W / 12, 10); }
  // vignette
  var vg = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  TITLE.gnd = gnd;
  return c;
}
function titleFrame() {
  if (!TITLE.el) return;
  TITLE.raf = requestAnimationFrame(titleFrame);
  var c = TITLE.cv, g = c.getContext('2d'), W = TITLE.W, H = TITLE.H, d = TITLE.dpr;
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(TITLE.bg, 0, 0); g.setTransform(d, 0, 0, d, 0, 0);
  var t = performance.now() / 1000;
  // window glow pulse + (later days) a still figure behind the curtain
  var w = TITLE.win;
  if (w) {
    g.fillStyle = 'rgba(255,200,225,' + (0.06 + 0.04 * Math.sin(t * 1.7)) + ')'; roundRect(g, w.x, w.y, w.w, w.h, 12); g.fill();
    if ((SAVE.day || 1) >= 4 && !SAVE.cleared) { var a = 0.16 + 0.06 * Math.sin(t * 0.5); g.fillStyle = 'rgba(40,10,20,' + a + ')'; g.beginPath(); g.ellipse(w.x + w.w * 0.84, w.y + w.h * 0.42, w.w * 0.05, w.h * 0.14, 0, 0, TAU); g.fill(); g.fillRect(w.x + w.w * 0.8, w.y + w.h * 0.52, w.w * 0.08, w.h * 0.48); }
  }
  // rain
  var D = TITLE.drops; g.strokeStyle = 'rgba(200,210,235,.35)'; g.lineWidth = 1; g.beginPath();
  for (var i = 0; i < D.length; i++) { var p = D[i]; p.y += p.v / 60; p.x += p.v / 60 * 0.12; if (p.y > H) { p.y = -20; p.x = Math.random() * W; } g.moveTo(p.x, p.y); g.lineTo(p.x - p.l * 0.12, p.y - p.l); }
  g.stroke();
  // splashes on the street
  g.fillStyle = 'rgba(220,225,240,.35)';
  for (var s = 0; s < 6; s++) { var sx = (Math.sin(t * 7.1 + s * 13.7) * 0.5 + 0.5) * W, sy = TITLE.gnd + ((s * 37 + Math.floor(t * 9)) % 100) / 100 * (H - TITLE.gnd); g.fillRect(sx, sy, 2, 1); }
}
function showTitle() {
  GAME.mode = 'title'; GAME.no3d = true;
  endSession(); clearOverlays(); showHUD(false); clearNotice(); clearSubs();
  if (TITLE.el) TITLE.el.remove();
  var o = TITLE.el = el('div', 'pp-title', null, UI);
  var W = UI.clientWidth || innerWidth, H = UI.clientHeight || innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
  TITLE.W = W; TITLE.H = H; TITLE.dpr = dpr;
  TITLE.bg = paintStreet(W, H, dpr);
  var cv = TITLE.cv = el('canvas', 'bg', null, o); cv.width = TITLE.bg.width; cv.height = TITLE.bg.height;
  TITLE.drops = []; for (var i = 0; i < 160; i++) TITLE.drops.push({ x: Math.random() * W, y: Math.random() * H, v: 500 + Math.random() * 500, l: 8 + Math.random() * 16 });
  // Mirur waving in the window
  var w = TITLE.win, m = mirurCanvas((SAVE.day || 1) >= 6 && !SAVE.cleared ? 'odd1' : 'wave', 256); m.className = 'mir'; o.appendChild(m);
  m.style.left = (w.x + w.w * 0.5 - 38) + 'px'; m.style.top = (w.y + w.h - 74) + 'px';
  var L = computeLayout();
  var lg = el('div', 'logo', '<div class="pp-logo">Pinky Promise<small>恐怖のネイルサロン</small></div><div class="catch">指きりげんまん、かわいくするってお約束♡</div>', o);
  lg.style.top = Math.max(L.top - 40, w.y + w.h + 40) + 'px';
  // menu
  var menu = el('div', 'pp-menu', null, o); menu.style.bottom = (Math.max(SAFE.b, 10) + 14) + 'px';
  var day = SAVE.day || 1, started = !!SAVE.started;
  btn(started && !SAVE.cleared ? '営業する（' + day + '日目から）' : (SAVE.cleared ? 'もう一度営業する' : '営業をはじめる'), 'big', function () { titleClose(); startBusinessFromTitle(); }, 'door', menu);
  var r = el('div', 'r', null, menu);
  btn('フリーネイル', 'mint', function () { titleClose(); startFreeNail(); }, 'brush', r);
  btn('オーダー練習', 'cream', function () { titleClose(); startPractice(); }, 'clock', r);
  var ic = el('div', 'icons', null, menu);
  [['album', 'アルバム', function () { openAlbum(); }], ['note', 'カルテ', function () { openKarteShelf(); }], ['gear', '設定', function () { openSettings(); }]].forEach(function (x) { var d = el('div', null, null, ic); ibtn(x[0], x[2], '', d); el('span', null, x[1], d); });
  var ver = el('div', 'pp-ver', 'v' + GAME_VERSION, o); ver.style.bottom = (Math.max(SAFE.b, 4) + 2) + 'px';
  // the logo must not overlap the menu on short screens
  var menuTop = H - (Math.max(SAFE.b, 10) + 14) - 170;
  if (lg.offsetTop + lg.offsetHeight > menuTop) lg.style.top = Math.max(L.top - 60, menuTop - lg.offsetHeight - 8) + 'px';
  titleFrame();
  MUSIC.play('title', { fade: 1.5 });
  if (AUD.ready) { SFX.loop('rain', 0.5); }
}
function titleClose() { if (!TITLE.el) return; cancelAnimationFrame(TITLE.raf); TITLE.el.remove(); TITLE.el = null; GAME.no3d = false; }
function goTitle() {
  if (typeof stopBusiness === 'function') stopBusiness();
  endSession(); clearSubs(); clearNotice(); clearOverlays(); uiGlitch(false, false);
  resetFX();
  showTitle();
}
function resetFX() { FX.horror = 0; FX.ca = 0; FX.glitch = 0; FX.flicker = 0; FX.fade = 0; FX.flash = 0; FX.red = 0; FX.dark = 0; FX.jump = 0; FX.warp = 0; FX.filter = 0; if (typeof MUSIC !== 'undefined') MUSIC.setDetune(0, 1); }

// ---- horror warning (shown before business mode) ------------------------------------------------
function showWarning(next) {
  if (SAVE.warned) return next();
  modal('ご来店のまえに', 'CAUTION', function (b, api) {
    b.parentNode.classList.add('pp-warn');
    el('div', 'big', '営業モードはホラーゲームです', b);
    el('div', 'pp-p', '※営業モードには、ホラー演出・急な大きい音・流血表現があります。フリーネイルとオーダー練習にはありません。', b);
    el('div', 'pp-p', '怖さは「設定」でひかえめにできます。イヤホンでのプレイがおすすめです。', b);
    var r = el('div', 'pp-row', null, b);
    btn('もどる', 'cream', function () { api.close(); showTitle(); }, 'back', r);
    btn('同意してはじめる', '', function () { SAVE.warned = true; persist(); api.close(); next(); }, 'check', r);
  }, { tapeCls: 'pink' });
}


// ===== 53_free.js =====
// =============================================================================
// Free nail, photo mode, album
// =============================================================================
CSS_TEXT += '\n' + [
  '.pp-frame{position:absolute;left:50%;transform:translateX(-50%);border:2px solid rgba(255,255,255,.85);border-radius:6px;box-shadow:0 0 0 2000px rgba(20,14,22,.35);pointer-events:none;}',
  '.pp-photobar{position:absolute;left:12px;right:12px;display:flex;flex-direction:column;gap:6px;pointer-events:auto;}',
  '.pp-photobar .row{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;}.pp-photobar .row::-webkit-scrollbar{display:none;}',
  '.pp-shutter{width:68px;height:68px;border-radius:50%;background:#fff;border:5px solid #e8879f;box-shadow:0 4px 14px rgba(0,0,0,.35);margin:0 auto;pointer-events:auto;}',
  '.pp-shutter:active{transform:scale(.94);}'
].join('\n');
var MODEL_DEF = { skin: '#efc2a6', hair: 'long', hairCol: '#5a3a2e', cloth: '#f6e3ea', lip: '#e38c98', iris: '#5a3a2a', earring: 'pearl', blush: 0.5 };

function startFreeNail() {
  GAME.mode = 'free'; resetFX();
  var def = { skin: SKIN_TONES[1], len: 1, thick: 1, nailShape: 'round', nailLen: 2 };
  modal('ハンドモデルをえらぶ', 'FREE NAIL', function (b, api) {
    var w = el('div', 'pp-set', null, b); el('label', null, '肌の色', w);
    var row = el('div', 'pp-row', null, w); row.style.marginTop = '0';
    SKIN_TONES.slice(0, 7).forEach(function (h, i) { var s = el('div', 'pp-sw' + (i === 1 ? ' on' : ''), null, row); s.style.background = h; onTap(s, function () { def.skin = h; [].forEach.call(row.children, function (c) { c.classList.remove('on'); }); s.classList.add('on'); }, 'uiTick'); });
    seg(b, '指の長さ', [[0.93, '短め'], [1, 'ふつう'], [1.08, '長め']], 1, function (v) { def.len = v; });
    seg(b, '指の太さ', [[0.9, 'ほっそり'], [1, 'ふつう'], [1.1, 'ふっくら']], 1, function (v) { def.thick = v; });
    seg(b, '爪の長さ', [[0.5, 'ショート'], [2, 'ふつう'], [5, 'ロング']], 2, function (v) { def.nailLen = v; });
    var r = el('div', 'pp-row', null, b);
    btn('もどる', 'cream', function () { api.close(); showTitle(); }, 'back', r);
    btn('はじめる', '', function () { api.close(); beginFree(def); }, 'check', r);
  }, { scroll: true, reserve: 100, tapeCls: 'pink' });
}
function beginFree(def) {
  MUSIC.play(Math.random() < 0.5 ? 'salon_a' : 'salon_b');
  if (AUD.ready) SFX.loop('rain', 0.25);
  startSession({ mode: 'free', hand: def, cust: MODEL_DEF, both: true, onFinish: function () { openPhotoMode(function () { SESSION.finished = false; }); } });
  setClock(0, 0, 0); UIS.bands.time.firstChild.textContent = 'FREE';
  guideOnce().then(function () { mirurSay('にゃっほー！かわいくなろ！ 下の指ボタンで指をえらんでね', 'wave', { dur: 4 }); });
}

// ---- photo mode ---------------------------------------------------------------------------
var POSES = [
  { id: 'flat', name: 'ふんわり', curl: [-0.05, -0.16, -0.16, -0.16, -0.16] },
  { id: 'fan', name: 'ひろげる', curl: [-0.1, -0.05, -0.05, -0.05, -0.08], spread: 1.2 },
  { id: 'soft', name: 'まるめる', curl: [0.1, 0.35, 0.45, 0.55, 0.6] },
  { id: 'peace', name: 'ピース', curl: [0.5, -0.05, -0.05, 1.2, 1.25], spread: 0.6 },
  { id: 'pinky', name: 'ゆびきり', curl: [0.6, 1.2, 1.25, 1.2, -0.1] },
  { id: 'point', name: 'ゆびさし', curl: [0.4, -0.05, 1.2, 1.25, 1.25] }
];
var PROPS = [{ id: 'none', name: 'なし' }, { id: 'flower', name: 'お花' }, { id: 'cake', name: 'ケーキ' }, { id: 'cosme', name: 'コスメ' }, { id: 'cloth', name: 'サテン' }];
var FILTERS = [['ナチュラル', 0], ['ふんわり', 1], ['セピア', 2], ['フィルム', 3], ['ビビッド', 4]];
function buildProp(id) {
  var g = new THREE.Group(), m = function (c, o) { return new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.5 }, o || {})); };
  var y = TABLE_Y;
  if (id === 'flower') { [[0.11, 0.1, '#f4a9bc'], [0.14, 0.02, '#fff1f3'], [-0.12, 0.12, '#cdb8e6']].forEach(function (f) { var fl = new THREE.Group(); for (var i = 0; i < 9; i++) { var p = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), m(f[2], { sheen: new THREE.Color('#fff') })); var a = i * 2.4; p.position.set(Math.cos(a) * 0.008 * Math.sqrt(i), 0.012 - i * 0.0006, Math.sin(a) * 0.008 * Math.sqrt(i)); p.scale.set(1, 0.5, 0.8); fl.add(p); } fl.position.set(f[0], y + 0.004, f[1]); g.add(fl); var st = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.12, 6), m('#5f9a6a')); st.rotation.z = PI / 2; st.rotation.y = 0.5; st.position.set(f[0] + 0.05, y + 0.003, f[1] + 0.03); g.add(st); }); }
  if (id === 'cake') { var c = new THREE.Group(); var base = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.035, 3, 1, false, 0, 1.0), m('#fff3e0')); base.position.y = 0.0175; c.add(base); var cr = new THREE.Mesh(new THREE.SphereGeometry(0.01, 12, 10), m('#ffffff', { roughness: 0.3 })); cr.position.set(0.02, 0.038, 0.012); c.add(cr); var st = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 10), m('#e0284f', { roughness: 0.2, clearcoat: 1 })); st.scale.y = 1.2; st.position.set(0.02, 0.048, 0.012); c.add(st); var pl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.004, 40), m('#ffffff', { roughness: 0.15, clearcoat: 1 })); c.add(pl); c.position.set(0.13, y, 0.06); g.add(c); }
  if (id === 'cosme') { var lp = new THREE.Group(); var tb = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 20), m('#cfae6b', { metalness: 1, roughness: 0.2 })); tb.rotation.z = PI / 2; lp.add(tb); var tip = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 20), m('#c9375a', { clearcoat: 1 })); tip.rotation.z = PI / 2; tip.position.x = 0.04; lp.add(tip); lp.position.set(0.12, y + 0.008, 0.1); lp.rotation.y = 0.4; g.add(lp); var pf = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.06, 0.03), m('#f9dde3', { transparent: true, opacity: 0.7, roughness: 0.05, clearcoat: 1 })); pf.position.set(-0.13, y + 0.03, 0.06); g.add(pf); var cap = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), m('#cfae6b', { metalness: 1, roughness: 0.2 })); cap.position.set(-0.13, y + 0.068, 0.06); g.add(cap); }
  if (id === 'cloth') { var geo = new THREE.PlaneGeometry(0.6, 0.5, 40, 30); var pa = geo.attributes.position; for (var i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * 30) * 0.006 + Math.cos(pa.getY(i) * 22 + pa.getX(i) * 9) * 0.004); geo.computeVertexNormals(); var cl = new THREE.Mesh(geo, m('#f4c2d0', { roughness: 0.32, sheen: new THREE.Color('#ffffff'), clearcoat: 0.3 })); cl.rotation.x = -PI / 2; cl.position.set(0, y + 0.0035, 0.04); cl.receiveShadow = true; g.add(cl); }
  g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
function setPose(hand, P) {
  applyHandPose(hand, P); hand.group.updateMatrixWorld(true);
  if (GAME.rig && GAME.hand === hand) attachArm(GAME.rig, hand);
}
function openPhotoMode(onBack, opts) {
  opts = opts || {};
  var hand = GAME.hand; if (!hand) return;
  INPUT.locked = false; PAINT.tool = 'view'; PART_SEL = null; leaveLook();
  var L = UIS.layout, prevHUD = UIS.hud; UIS.photoOpen = true;
  UIS.bands.tray.style.display = 'none'; UIS.bands.rail.style.display = 'none'; UIS.bands.railL.style.display = 'none'; updateNailNav(); setStepLabel('');
  var top = L.handTop, bottom = L.H - Math.max(SAFE.b, 8) - 150;
  setHandZone(top, bottom);
  var fs = Math.min(L.W - 40, bottom - top - 20);
  overviewView();
  var ov = el('div', null, null, UIS.bands.top); ov.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  var fr = el('div', 'pp-frame', null, ov); fr.style.width = fs + 'px'; fr.style.height = fs + 'px'; fr.style.top = ((top + bottom) / 2 - fs / 2) + 'px';
  var bar = el('div', 'pp-photobar', null, ov); bar.style.bottom = (Math.max(SAFE.b, 8) + 4) + 'px';
  var prop = null, st = { pose: 'flat', prop: 'none', filt: 0 };
  function row(items, key, fn) { var r = el('div', 'row', null, bar); items.forEach(function (it) { var o = el('div', 'pp-opt' + (st[key] === it[1] ? ' on' : ''), esc(it[0]), r); onTap(o, function () { st[key] = it[1]; [].forEach.call(r.children, function (c) { c.classList.remove('on'); }); o.classList.add('on'); fn(it[1]); }, 'uiTick'); }); }
  row(POSES.map(function (p) { return [p.name, p.id]; }), 'pose', function (id) { POSES.forEach(function (p) { if (p.id === id) setPose(hand, p); }); });
  row(PROPS.map(function (p) { return [p.name, p.id]; }), 'prop', function (id) { if (prop) RENDER.scene.remove(prop); prop = id === 'none' ? null : buildProp(id); if (prop) RENDER.scene.add(prop); });
  row(FILTERS, 'filt', function (v) { FX.filter = v; });
  var r3 = el('div', 'pp-row', null, bar); r3.style.marginTop = '2px'; r3.style.alignItems = 'center';
  btn(opts.backLabel || 'もどる', 'cream small', function () { close(); onBack && onBack(); }, 'back', r3);
  var sh = el('div', 'pp-shutter', null, r3);
  onTap(sh, function () {
    sfx('shutter'); FX.flash = 1; after(0.05, function () { FX.flash = 0.6; }); after(0.15, function () { FX.flash = 0; });
    var c = captureImage(720, 720, st.filt, fs);
    decoratePhoto(c);
    var url = c.toDataURL('image/jpeg', 0.9);
    MUSIC.jingle('photo');
    var fi = fullImage(url, '長押しで画像を保存できます', null);
    var row2 = fi.querySelector('.pp-row');
    btn('アルバムに保存', '', function () { saveToAlbum(c, opts.meta); fi.remove(); toast('アルバムに保存しました'); }, 'album', row2);
  }, false);
  btn(opts.doneLabel || 'おわる', 'small', function () { close(); if (opts.onDone) opts.onDone(); else goTitle(); }, 'check', r3);
  function close() { UIS.photoOpen = false; ov.remove(); if (prop) RENDER.scene.remove(prop); FX.filter = 0; setPose(hand, POSES[0]); UIS.bands.tray.style.display = ''; layoutChanged(); buildRails(); overviewView(); }
  return { close: close };
}
function decoratePhoto(c) {
  var g = c.getContext('2d'), W = c.width;
  g.font = '400 ' + Math.round(W * 0.045) + 'px ' + STYLE.fontLogo; g.fillStyle = 'rgba(255,255,255,.9)'; g.textAlign = 'right'; g.textBaseline = 'bottom';
  g.shadowColor = 'rgba(232,135,159,.9)'; g.shadowBlur = 8; g.fillText('Pinky Promise', W - 18, W - 14); g.shadowBlur = 0;
}

// ---- album ----------------------------------------------------------------------------------
function serializeNail(n) {
  var w = 64, h = Math.round(n.H * w / n.W), c = mkCanvas(w, h); c.getContext('2d').drawImage(n.col, 0, 0, w, h);
  return { s: n.shape.type, l: n.shape.len, c: c.toDataURL('image/png'), p: { glitType: n.p.glitType, glitCol: n.p.glitCol, chromeType: n.p.chromeType, topType: n.p.topType, magCol: n.p.magCol, magSet: n.p.magSet, magDir: n.p.magDir, magPos: n.p.magPos }, parts: (n.parts || []).map(partData) };
}
function saveToAlbum(photo, meta) {
  var t = mkCanvas(320, 320); t.getContext('2d').drawImage(photo, 0, 0, 320, 320);
  var id = 'a' + Date.now().toString(36);
  var entry = { id: id, d: Date.now(), img: t.toDataURL('image/jpeg', 0.82), meta: meta || { mode: GAME.mode }, nails: activeNails().map(serializeNail) };
  SAVE.album = SAVE.album || [];
  try { if (!lsSet('pp_album_' + id, entry)) throw 0; } catch (e) { while (SAVE.album.length) { var old = SAVE.album.shift(); try { localStorage.removeItem('pp_album_' + old.id); } catch (e2) { } if (lsSet('pp_album_' + id, entry)) break; } }
  SAVE.album.push({ id: id, d: entry.d });
  while (SAVE.album.length > 30) { var o = SAVE.album.shift(); try { localStorage.removeItem('pp_album_' + o.id); } catch (e) { } }
  persist();
}
function openAlbum() {
  var list = (SAVE.album || []).slice().reverse();
  modal('アルバム', 'ALBUM  ' + list.length + '/30', function (b, api) {
    if (!list.length) el('div', 'pp-p', 'まだ写真がありません。施術のあとに撮影して保存できます。', b);
    var g = el('div', 'pp-grid', null, b);
    list.forEach(function (a) {
      var e = lsGet('pp_album_' + a.id, null); if (!e) return;
      var th = el('div', 'pp-thumb', null, g); th.style.backgroundImage = 'url(' + e.img + ')';
      onTap(th, function () {
        var fi = fullImage(e.img, '長押しで画像を保存できます');
        var r = fi.querySelector('.pp-row');
        btn('消す', 'cream', function () { SAVE.album = SAVE.album.filter(function (x) { return x.id !== a.id; }); try { localStorage.removeItem('pp_album_' + a.id); } catch (er) { } persist(); fi.remove(); api.close(); openAlbum(); }, 'trash', r);
      });
    });
    var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); }, 'close', r);
  }, { scroll: true, reserve: 120, tapeCls: 'pink' });
}


// ===== 54_orders.js =====
// =============================================================================
// Orders (sample / vague / omakase), sample illustration, analysis & scoring,
// result screen, order practice mode
// =============================================================================
CSS_TEXT += '\n' + [
  '.pp-res{display:flex;gap:10px;justify-content:center;align-items:flex-start;}',
  '.pp-res>div{flex:1;max-width:46%;text-align:center;font:700 11px ' + STYLE.fontUI + ';color:#8a5a68;}',
  '.pp-res canvas,.pp-res img{width:100%;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.2);background:#f9dde3;}',
  '.pp-big{font:900 26px ' + STYLE.fontNum + ';color:#c9637e;text-align:center;}',
  '.pp-cmt{font:500 14px ' + STYLE.fontHand + ';color:#5b3a44;text-align:center;margin:6px 0;}',
  '.pp-timer{position:absolute;right:16px;padding:4px 10px;border-radius:12px;background:rgba(255,250,243,.9);font:700 14px ' + STYLE.fontNum + ';color:#c9637e;pointer-events:none;}'
].join('\n');

var TAG_NAMES = { pink: 'ピンク系', pastel: 'パステル', dark: 'ダーク', nude: 'ヌーディ', red: '赤系', green: 'グリーン', blue: 'ブルー', purple: 'パープル', white: 'ホワイト', glitter: 'キラキラ', matte: 'マット', parts: 'パーツ', mirror: 'ミラー', french: 'フレンチ', art: 'アート', simple: 'シンプル', accent: '1本だけアクセント' };
// order: { type, text, base, accent, accentFi, art:[...], tags:[...], prefs:[...], shape, len }
function randomSampleOrder(R) {
  R = R || Math.random;
  var cols = POLISH.filter(function (p) { return !p.pack && p.type === 'cream'; });
  var base = cols[Math.floor(R() * cols.length)].hex, acc = cols[Math.floor(R() * cols.length)].hex;
  var arts = [[], ['glitter'], ['french'], ['parts'], ['matte'], ['mirror'], ['glitter', 'parts']];
  var o = { type: 'sample', base: base, art: arts[Math.floor(R() * arts.length)], shape: pick(['round', 'oval', 'square', 'almond', 'squoval']), len: pick([1, 2, 3, 4]) };
  if (R() < 0.5) { o.accent = acc; o.accentFi = [3]; }
  o.text = '見本の写真どおりに';
  return o;
}
function orderSummary(o) {
  if (o.type === 'sample') return o.text || '見本どおりに';
  if (o.type === 'vague') return o.tags.map(function (t) { return TAG_NAMES[t]; }).join('・');
  return 'おまかせ（会話にヒント）';
}
// 2D illustration of the sample design (5 nails on a soft hand silhouette)
function drawSample(o, size) {
  size = size || 256; var c = mkCanvas(size, size), g = c.getContext('2d'), s = size / 256;
  g.fillStyle = '#fbe9ee'; g.fillRect(0, 0, size, size);
  g.save(); g.scale(s, s);
  g.fillStyle = '#efc2a6';
  var fx = [40, 82, 128, 174, 214], fy = [150, 70, 54, 66, 100], fw = [34, 30, 32, 30, 26];
  g.beginPath(); g.ellipse(128, 236, 96, 60, 0, 0, TAU); g.fill();
  fx.forEach(function (x, i) { g.save(); g.translate(x, fy[i]); g.rotate((i - 2) * 0.12 + (i === 0 ? -0.5 : 0)); roundRect(g, -fw[i] / 2, 0, fw[i], 200, fw[i] / 2); g.fill(); g.restore(); });
  fx.forEach(function (x, i) {
    var col = o.accentFi && o.accentFi.indexOf(i) >= 0 && o.accent ? o.accent : o.base;
    g.save(); g.translate(x, fy[i]); g.rotate((i - 2) * 0.12 + (i === 0 ? -0.5 : 0));
    var w = fw[i] * 0.72, h = 30 + (o.len || 2) * 4, y0 = 4 - (o.len || 2) * 4;
    g.beginPath();
    if (o.shape === 'square') roundRect(g, -w / 2, y0, w, h, 3);
    else if (o.shape === 'almond' || o.shape === 'point') { g.moveTo(-w / 2, y0 + h); g.lineTo(-w / 2, y0 + h * 0.45); g.quadraticCurveTo(-w / 2, y0, 0, y0 - 6); g.quadraticCurveTo(w / 2, y0, w / 2, y0 + h * 0.45); g.lineTo(w / 2, y0 + h); g.closePath(); }
    else roundRect(g, -w / 2, y0, w, h, w / 2);
    g.fillStyle = col; g.fill();
    g.save(); g.clip();
    if (o.art.indexOf('french') >= 0) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, y0 - 2, w * 0.7, h * 0.32, 0, 0, TAU); g.fill(); }
    if (o.art.indexOf('glitter') >= 0) { for (var k = 0; k < 26; k++) { g.fillStyle = ['#fff', '#ffe9a8', '#ffd0e0'][k % 3]; g.fillRect(-w / 2 + ((k * 37) % 100) / 100 * w, y0 + ((k * 61) % 100) / 100 * h, 1.6, 1.6); } }
    if (o.art.indexOf('mirror') >= 0) { var gr = g.createLinearGradient(-w / 2, y0, w / 2, y0 + h); gr.addColorStop(0, 'rgba(255,255,255,.1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = gr; g.fillRect(-w, y0, w * 2, h); }
    if (o.art.indexOf('matte') < 0) { g.fillStyle = 'rgba(255,255,255,.55)'; roundRect(g, -w * 0.3, y0 + 4, w * 0.16, h * 0.55, 3); g.fill(); }
    g.restore();
    if (o.art.indexOf('parts') >= 0 && (i === 2 || i === 3 || !o.accentFi)) { var pg = g.createRadialGradient(-2, y0 + h * 0.62 - 2, 1, 0, y0 + h * 0.62, 5); pg.addColorStop(0, '#fff'); pg.addColorStop(1, '#e9e2ef'); g.fillStyle = pg; g.beginPath(); g.arc(0, y0 + h * 0.62, 4.5, 0, TAU); g.fill(); }
    g.restore();
  });
  g.restore();
  return c;
}
// ---- analysis ----------------------------------------------------------------------------
function analyzeNail(n) {
  var W = n.W, H = n.H, d = n.gCol.getImageData(0, 0, W, H).data, m = n.maskData, fx = n.fxD, cov = n.covD;
  var inside = 0, covered = 0, over = 0, r = 0, g = 0, b = 0, wsum = 0, glit = 0, chrome = 0, top = 0, tipR = 0, tipG = 0, tipB = 0, tipW = 0;
  var tipY = (n.vZb - 0.02) * H;
  for (var y = 0; y < H; y += 2) for (var x = 0; x < W; x += 2) {
    var i = (x + y * W) * 4, a = d[i + 3], mk = m[i + 3];
    if (mk > 128) {
      inside++; if (a > 170) covered++;
      var w = a / 255; r += d[i] * w; g += d[i + 1] * w; b += d[i + 2] * w; wsum += w;
      if (y < tipY) { tipR += d[i] * w; tipG += d[i + 1] * w; tipB += d[i + 2] * w; tipW += w; }
      var j = ndi(n, x, y); glit += fx[j + 1]; chrome += fx[j + 2]; top += cov[j + 1] + cov[j + 2];
    } else if (a > 90 && mk < 10) over++;
  }
  inside = Math.max(1, inside);
  var avg = wsum > 0 ? [r / wsum, g / wsum, b / wsum] : [240, 200, 190];
  var tip = tipW > 2 ? [tipR / tipW, tipG / tipW, tipB / tipW] : avg;
  return { cover: covered / inside, over: over / inside, avg: avg, hex: rgbToHex(avg[0], avg[1], avg[2]), tipDiff: labDist(rgbToLab.apply(null, tip), rgbToLab.apply(null, avg)), glit: glit / inside / 255, chrome: chrome / inside / 255, top: top / inside / 255, matte: n.p.topType === 'matte', parts: (n.parts || []).length, cured: !n.p.wet, bubbles: n.bubbles || 0, shape: n.shape.type, len: n.shape.len * 1000, cuticle: n.p.cuticle };
}
function colorTags(hex) {
  var c = hexToRgb(hex), h = rgbToHsl(c[0], c[1], c[2]), t = [];
  var hue = h[0] * 360, sat = h[1], li = h[2];
  if (li > 0.82 && sat < 0.25) t.push('white');
  if (li < 0.3) t.push('dark');
  if (li > 0.7 && sat > 0.2) t.push('pastel');
  if (sat < 0.45 && li > 0.55 && (hue < 40 || hue > 340)) t.push('nude');
  if ((hue > 320 || hue < 15) && sat > 0.3 && li > 0.45) t.push('pink');
  if ((hue > 345 || hue < 12) && sat > 0.45 && li <= 0.55) t.push('red');
  if (hue > 80 && hue < 170 && sat > 0.15) t.push('green');
  if (hue > 180 && hue < 250 && sat > 0.15) t.push('blue');
  if (hue > 250 && hue < 320 && sat > 0.12) t.push('purple');
  return t;
}
function scoreWork(nails, o, timeSec, skip) {
  var A = nails.filter(function (n, i) { return !(skip && skip.indexOf(i) >= 0); }).map(analyzeNail);
  var neat = 0, match = 0, finish = 0, notes = [];
  A.forEach(function (a, i) {
    var nz = clamp(a.cover * 1.1, 0, 1) * 0.55 + clamp(1 - a.over * 6, 0, 1) * 0.25 + (a.cured ? 0.1 : 0) + (a.bubbles ? 0 : 0.05) + (a.cuticle < 0.4 ? 0.05 : 0);
    neat += nz;
    var want = o.base, isAcc = o.accentFi && o.accentFi.indexOf(i) >= 0;
    if (isAcc && o.accent) want = o.accent;
    var mt = 0.5;
    if (want) { var dd = labDist(rgbToLab.apply(null, a.avg), rgbToLab.apply(null, hexToRgb(want))); mt = clamp(1 - (dd - 8) / 45, 0, 1); }
    if (o.tags || o.prefs) {
      var tg = colorTags(a.hex), list = (o.tags || []).concat(o.prefs || []), hit = 0, tot = 0;
      list.forEach(function (t) { if (/^(pink|pastel|dark|nude|red|green|blue|purple|white)$/.test(t)) { tot++; if (tg.indexOf(t) >= 0) hit++; } });
      if (tot) mt = want ? (mt + hit / tot) / 2 : hit / tot;
    }
    match += mt;
  });
  var N = Math.max(1, A.length); neat /= N; match /= N;
  var art = o.art || [], wants = art.concat((o.tags || []).concat(o.prefs || []).filter(function (t) { return /^(glitter|matte|parts|mirror|french|art|simple|accent)$/.test(t); }));
  var has = { glitter: A.some(function (a) { return a.glit > 0.04; }), matte: A.some(function (a) { return a.matte; }), parts: A.some(function (a) { return a.parts > 0; }), mirror: A.some(function (a) { return a.chrome > 0.15; }), french: A.some(function (a) { return a.tipDiff > 18; }) };
  has.art = has.glitter || has.parts || has.mirror || has.french;
  has.simple = !has.parts && !has.mirror;
  var hexes = A.map(function (a) { return a.hex; }); has.accent = hexes.some(function (h) { return labDist(rgbToLab.apply(null, hexToRgb(h)), rgbToLab.apply(null, hexToRgb(hexes[0]))) > 25; });
  var fs = 0.6; if (wants.length) { var ok = 0; wants.forEach(function (w) { if (has[w]) ok++; else notes.push(w); }); fs = ok / wants.length; } else if (!has.art) fs = 0.75;
  if (o.noParts && has.parts) { fs *= 0.5; notes.push('noParts'); }
  finish = fs;
  var allTop = A.every(function (a) { return a.top > 0.25; }); if (!allTop) neat *= 0.92;
  var speed = clamp(1 - Math.max(0, timeSec - 150) / 200, 0.4, 1);
  var total = match * 0.45 + neat * 0.3 + finish * 0.17 + speed * 0.08;
  var stars = total > 0.86 ? 5 : total > 0.74 ? 4 : total > 0.58 ? 3 : total > 0.4 ? 2 : 1;
  return { total: total, stars: stars, match: match, neat: neat, finish: finish, speed: speed, A: A, missing: notes, painted: A.filter(function (a) { return a.cover > 0.3; }).length };
}
function reactionFor(sc) { return sc.stars >= 5 ? 'happy' : sc.stars >= 3 ? 'normal' : 'sad'; }
function scoreComment(sc, o) {
  if (sc.painted < sc.A.length * 0.6) return '途中みたい…？';
  if (sc.stars >= 5) return pick(['すっごくかわいい！ずっと見てられる！', 'イメージ以上です！また来ます！', '最高…！写真いっぱい撮っちゃう']);
  if (sc.neat < 0.6) return pick(['ちょっとはみ出てるかな…', 'ムラが少し気になるかも']);
  if (sc.match < 0.55) return pick(['思ってた色とちょっとちがうかも', 'もう少しイメージに近いとよかったな']);
  if (sc.missing.length) return 'あれ、' + (TAG_NAMES[sc.missing[0]] || '') + 'はなしなんですね';
  return pick(['かわいい！ありがとうございます', 'いい感じです♪', 'うん、きれい！']);
}
function starsHTML(n) { var s = ''; for (var i = 0; i < 5; i++) s += icon(i < n ? 'starf' : 'star'); return '<div class="pp-stars" style="color:#e8b24a">' + s + '</div>'; }
// result panel: sample vs work, stars, comment, tip
function showResult(o, sc, opts) {
  opts = opts || {};
  return new Promise(function (res) {
    var work = captureImage(360, 360, 0, Math.min(UIS.layout.W, UIS.layout.handBottom - UIS.layout.handTop));
    MUSIC.jingle(reactionFor(sc));
    modal(opts.title || '仕上がり', 'RESULT', function (b, api) {
      var r = el('div', 'pp-res', null, b);
      var a = el('div', null, null, r); if (o.type === 'sample') { a.appendChild(drawSample(o, 220)); el('div', null, '見本', a); } else { var tc = el('div', 'pp-paper', '<div class="pp-p" style="font-size:12px;margin:8px">' + esc(orderSummary(o)) + '</div>', a); el('div', null, 'オーダー', a); }
      var w = el('div', null, null, r); w.appendChild(work); el('div', null, 'あなたの作品', w);
      el('div', null, starsHTML(sc.stars), b);
      if (opts.comment) el('div', 'pp-cmt', '「' + esc(opts.comment) + '」', b);
      if (opts.tip != null) el('div', 'pp-big', '+ ¥' + opts.tip.toLocaleString(), b);
      var rr = el('div', 'pp-row', null, b);
      (opts.buttons || [{ label: 'つぎへ', icon: 'next' }]).forEach(function (bt, i) { btn(bt.label, bt.cls || '', function () { api.close(); res(i); }, bt.icon, rr); });
    }, { tapeCls: 'pink', scroll: true, reserve: 90 });
  });
}
// happy hand wave + customer face
function customerReact(kind) {
  var rig = GAME.rig, hand = GAME.hand; if (!rig) return Promise.resolve();
  setRigExpression(rig, kind === 'happy' ? { smile: 1, blush: 0.8, open: 0.75, mSmile: 1 } : kind === 'sad' ? { smile: 0, mSmile: -0.4, brow: -0.5 } : { smile: 0.5, mSmile: 0.6 });
  faceView();
  if (kind === 'happy' && hand) { var t = 0; var hook = function (dt) { t += dt; var w = Math.sin(t * 9) * 0.25; applyHandPose(hand, { curl: [-0.1 + w * 0.2, -0.05 + w, -0.05 + w * 0.8, -0.05 + w * 0.6, -0.08 + w * 0.4], spread: 0.8 }); if (t > 2.2) { _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(hook), 1); applyHandPose(hand, HAND_REST_POSE); } }; _gameUpdateHooks.push(hook); }
  return wait(kind === 'happy' ? 2.4 : 1.6);
}

// ---- order practice --------------------------------------------------------------------------
function startPractice() {
  GAME.mode = 'practice'; resetFX();
  MUSIC.play('salon_b');
  var o = randomSampleOrder(), T = 180;
  var cust = { skin: pick(SKIN_TONES.slice(0, 6)), hair: pick(['bob', 'long', 'pony', 'bun']), hairCol: pick(['#3a2622', '#6a4a3a', '#2a2a30']), cloth: pick(['#f3dfe6', '#dfeef3', '#f6efd9']), lip: '#d9707e', iris: '#5a3a2a' };
  var timer = el('div', 'pp-timer', '', UIS.bands.top);
  var S = startSession({ mode: 'practice', hand: { skin: cust.skin, nailShape: 'round', nailLen: 1 }, cust: cust, order: o, onFinish: done, onTick: function () { var left = Math.max(0, T - Math.floor(SESSION.t)); timer.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); if (left <= 0 && !SESSION.finished) { SESSION.finished = true; done(SESSION); } } });
  timer.style.top = (UIS.layout.handTop + 8) + 'px'; timer.style.right = '70px';
  setOrderCard({ text: orderSummary(o), img: drawSample(o, 136) });
  UIS.orderTap = function () { fullSample(o); };
  setClock(0, 0, 0); UIS.bands.time.firstChild.textContent = 'PRACTICE';
  guideOnce().then(function () { mirurSay('見本どおりに仕上げてね！左上のカードで見本を見られるにゃ', 'tip', { dur: 4.5 }); });
  function done(S) {
    timer.remove(); overviewView(true); INPUT.locked = true;
    var sc = scoreWork(activeNails(), o, S.t);
    customerReact(reactionFor(sc)).then(function () {
      overviewView(true);
      after(0.4, function () {
        showResult(o, sc, { comment: scoreComment(sc, o), buttons: [{ label: 'タイトル', cls: 'cream', icon: 'home' }, { label: '撮影する', cls: 'mint', icon: 'camera' }, { label: 'もう一度', icon: 'rotate' }] }).then(function (i) {
          setOrderCard(null); INPUT.locked = false;
          if (i === 0) goTitle(); else if (i === 2) startPractice(); else openPhotoMode(null, { onDone: goTitle });
        });
      });
    });
  }
}
function fullSample(o) {
  modal('見本', 'SAMPLE', function (b, api) { var c = drawSample(o, 512); c.style.width = '100%'; c.style.borderRadius = '12px'; b.appendChild(c); el('div', 'pp-p', esc(orderSummary(o)), b); var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); }, 'close', r); }, { tapeCls: 'pink' });
}


// ===== 55_biz.js =====
// =============================================================================
// Business mode: 7 days, customers, rules notebook, anomalies, jumpscares,
// karte, shop, reviews, story and endings
// =============================================================================
CSS_TEXT += '\n' + [
  '.pp-dark{position:absolute;inset:0;background:#000;pointer-events:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;animation:ppFade .6s;}',
  '.pp-dark .msg{font:400 20px ' + STYLE.fontMirur + ';color:#ffd9e2;text-align:center;line-height:1.6;padding:0 24px;}',
  '.pp-story{font:500 15px ' + STYLE.fontHand + ';line-height:2;color:#5b3a44;white-space:pre-wrap;}',
  '.pp-res-sheet{font:500 14px ' + STYLE.fontHand + ';}',
  '.pp-res-sheet .ln{display:flex;gap:10px;padding:6px 4px;border-bottom:1px dashed #e8cdb6;}',
  '.pp-res-sheet .ln b{font-family:' + STYLE.fontNum + ';color:#c9637e;width:52px;flex:none;}',
  '.pp-res-sheet .ln.blur{filter:blur(.6px);color:#8e1f2b;}',
  '.pp-hold{position:relative;overflow:hidden;}',
  '.pp-hold .bar{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(232,135,159,.45);pointer-events:none;}',
  '.pp-karte{font:500 13px ' + STYLE.fontHand + ';line-height:1.8;color:#5b3a44;}',
  '.pp-karte h4{margin:0 0 4px;font:900 16px ' + STYLE.fontUI + ';color:#c9637e;}',
  '.pp-gold{font:700 14px ' + STYLE.fontNum + ';color:#a88643;}'
].join('\n');

// ---- images -----------------------------------------------------------------------------
var FACE_OK = [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20];
var FACES = {};
function faceSrc(n) { return ASSET_BASE + 'images/face_' + (n < 10 ? '0' : '') + n + '.jpg'; }
function loadFace(n) {
  if (FACE_OK.indexOf(n) < 0) n = 10;
  if (FACES[n]) return FACES[n].p;
  var F = FACES[n] = {};
  F.p = new Promise(function (res) {
    var im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = function () { F.img = im; F.tex = new THREE.Texture(im); F.tex.needsUpdate = true; F.tex.encoding = THREE.sRGBEncoding; res(F); };
    im.onerror = function () { var c = mkCanvas(256, 320), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#ddd'; g.beginPath(); g.ellipse(128, 150, 70, 95, 0, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(100, 130, 14, 20, 0, 0, TAU); g.ellipse(156, 130, 14, 20, 0, 0, TAU); g.ellipse(128, 210, 30, 34, 0, 0, TAU); g.fill(); F.img = c; F.tex = new THREE.CanvasTexture(c); res(F); };
    im.src = faceSrc(n);
  });
  return F.p;
}
function preloadFaces() { FACE_OK.forEach(function (n) { loadFace(n); }); }

// ---- customers ----------------------------------------------------------------------------
var CUSTOMERS = {
  minori: { name: 'みのり', job: '会社員', rig: { skin: '#f0c8ac', hair: 'bob', hairCol: '#3a2622', cloth: '#e8e4ee', lip: '#cf7a80', iris: '#4a3022', earring: 'pearl', necklace: true }, hand: { skin: '#f0c8ac', nailShape: 'square', nailLen: 1.5, moleRing: true }, v: { pitch: 1.05, rate: 1.05 },
    order: function () { return { type: 'vague', tags: ['nude', 'simple'], text: 'オフィスでも浮かない、ヌーディでシンプルに' }; },
    hi: ['こんばんは。仕事帰りで…すみません、ギリギリで', 'オフィスでも浮かない感じで、ヌーディにお願いします'], chat: ['最近ずっと残業で、爪見る余裕もなくて', 'このお店、前はちがう人がやってましたよね？', '雨、やまないですね'], bye: 'ありがとうございました。明日がんばれそう',
    karte: '会社員。ヌーディでシンプル派。スクエアオフ。左手くすり指のつけねに小さなほくろ。' },
  kiyo: { name: 'キヨさん', job: '常連・78歳', rig: { skin: '#e9bd9c', hair: 'short', hairCol: '#d8d4d6', cloth: '#b9a2c8', lip: '#b8707a', iris: '#3a2a22', glasses: true, age: 78 }, hand: { skin: '#e9bd9c', age: 78, nailShape: 'round', nailLen: 0.8 }, v: { pitch: 0.85, rate: 0.82 },
    order: function () { return { type: 'omakase', prefs: ['pink', 'simple'], noParts: true, text: 'おまかせ' }; },
    hi: ['あらあら、新しい先生？ よろしくねえ', 'いつものように、おまかせでお願いしようかしら'], chat: ['昔ね、うちの庭に梅の木があってね。あの花の色が好きでねえ', 'ごてごてしたのは、もう指が重くてねえ。つるんとしたのがいいわ', 'ちとせさん、元気かしらねえ…ここの最初の店長さん'], bye: 'まあ、きれい。孫に自慢しなくちゃ',
    karte: '最初の店長の代からの常連。おまかせ。梅の花のようなピンク、パーツなしが好み。' },
  hinata: { name: 'ひなた', job: '推し活中の高校生', rig: { skin: '#f6d3bd', hair: 'twin', hairCol: '#4a2e26', cloth: '#dff3ea', lip: '#e88a98', iris: '#5a3a2a', headband: '#9ed9c6', blush: 0.6 }, hand: { skin: '#f6d3bd', len: 0.95, thick: 0.92, nailShape: 'round', nailLen: 1 }, v: { pitch: 1.3, rate: 1.15 },
    order: function () { return { type: 'vague', tags: ['green', 'parts', 'art'], text: '推しのメンカラ（グリーン）で、キラキラのパーツ！' }; },
    hi: ['こんばんはー！ 来週ライブなんです！', '推しのメンカラがグリーンで…キラキラのパーツものせたい！'], chat: ['うちわもグリーンなんですよ〜', '星とか、ストーンとか、とにかく盛りたい！', 'この前、ここの鏡に知らない人が映った気がして…'], bye: 'やばい！ 最強！ ライブ行ってきます！',
    karte: '高校生。推しのメンバーカラーはグリーン。パーツもりもり派。' },
  madoka: { name: 'まどか', job: '来月結婚式', rig: { skin: '#f3cdb8', hair: 'bun', hairCol: '#2e2220', cloth: '#ffffff', lip: '#d9707e', iris: '#4a3022', earring: 'pearl', necklace: true }, hand: { skin: '#f3cdb8', len: 1.03, nailShape: 'oval', nailLen: 2.5 }, v: { pitch: 1.1, rate: 0.98 },
    order: function () { return { type: 'sample', base: '#F6EEE8', art: ['french', 'parts'], shape: 'oval', len: 3, text: '見本どおり：白フレンチにパール' }; },
    hi: ['こんばんは。来月、結婚式なんです', '見本の写真の、白いフレンチにパールの…これでお願いします'], chat: ['ドレス、すっごく悩んだんですよ', '彼、指輪のサイズまちがえてて…笑っちゃいました', 'ゆびきりで約束したんです。ずっと一緒って'], bye: '本番もお願いしたいくらい！',
    karte: '花嫁さん。白×パール、上品なフレンチ。オーバル。' },
  nana: { name: 'なな', job: '大学生', rig: { skin: '#f6d3bd', hair: 'pony', hairCol: '#6a4a3a', cloth: '#fbeec0', lip: '#e88a98', iris: '#5a3a2a', blush: 0.5 }, hand: { skin: '#f6d3bd', nailShape: 'round', nailLen: 1.2, hangnail: 3 }, v: { pitch: 1.2, rate: 1.08 },
    order: function () { return { type: 'vague', tags: ['pastel', 'art'], text: '春っぽいパステルで、お花とか！' }; },
    hi: ['はじめまして！ 友だちにすすめられて', '春っぽいパステルで、お花とか描けますか？'], chat: ['ささくれ、ひどくて…はずかしい', '新歓で、みんなに見せびらかしたい', 'ここ、夜になると上の階から音しません？'], bye: 'かわいすぎ！ 写真とっていいですか！',
    karte: '大学生。パステル・お花。くすり指にささくれ。' },
  rika: { name: 'リカ', job: '毎週来る常連', rig: { skin: '#efc2a6', hair: 'long', hairCol: '#5a2a26', cloth: '#3a2230', lip: '#9e2b3e', iris: '#3a2222', earring: 'gold', shadow: '#8e4a5a' }, hand: { skin: '#efc2a6', len: 1.04, nailShape: 'almond', nailLen: 3.5, ring: 2, moleBack: true, bare: '#7a1e2e' }, v: { pitch: 0.98, rate: 1.0 },
    order: function () { return { type: 'vague', tags: ['red', 'glitter'], text: 'いつものボルドーに、ゴールドのラメ' }; },
    hi: ['こんばんは、今週もよろしく', 'いつものボルドーに、ゴールドのラメね'], chat: ['ユイちゃん、急にいなくなったのよね。何か聞いてる？', '中指の指輪、母の形見なの', 'あなた、ちゃんとノート読んでる？'], bye: 'ありがと。また来週ね',
    karte: '毎週来店。ボルドー×ゴールドラメ。アーモンド。左手中指に指輪（形見）。左手の甲にほくろ2つ。' },
  ren: { name: 'レン', job: 'バンドのベース', rig: { skin: '#e7b393', hair: 'short', hairCol: '#1a1a20', cloth: '#1e1e24', lip: '#a06070', iris: '#2a2222', earring: 'gold' }, hand: { skin: '#e7b393', thick: 1.08, len: 1.05, nailShape: 'squoval', nailLen: 1 }, v: { pitch: 0.75, rate: 0.95 },
    order: function () { return { type: 'vague', tags: ['dark', 'purple', 'matte'], text: '黒か紫で、マットに' }; },
    hi: ['…ども', '黒とか紫で。マットで。かっこよく'], chat: ['ベース弾くから、短めがいい', 'この店、リハの帰りにいつも光ってるの見てた', 'さっき階段に誰か座ってたけど、あれ客？'], bye: '…いいじゃん',
    karte: 'バンドマン。ダーク×マット。短め。' },
  akari: { name: 'あかり', job: '2児のママ', rig: { skin: '#f0c8ac', hair: 'pony', hairCol: '#4a3026', cloth: '#f6d6dc', lip: '#d9707e', iris: '#4a3022' }, hand: { skin: '#f0c8ac', nailShape: 'round', nailLen: 0.6 }, v: { pitch: 1.12, rate: 1.1 },
    order: function () { return { type: 'vague', tags: ['pastel', 'pink', 'art'], text: '短めで、ピンクのかわいいアートを' }; },
    hi: ['ひさしぶりの自分の時間です〜！', '子どもを抱っこするから短めで…でもかわいくしたい！'], chat: ['娘が「ママのツメかわいい」って言ってくれるの', 'くまちゃんとか、いちごとか好きなんです', '…うちの子、夜中に「ゆびきりのおねえさん」の話するの'], bye: '娘に見せなきゃ！',
    karte: 'ママ。短め必須。ピンク・かわいい系。' },
  emma: { name: 'エマ', job: 'スウェーデンからの旅行者', rig: { skin: '#f6d3bd', hair: 'long', hairCol: '#d9b77a', cloth: '#cfe3f0', lip: '#d98a90', iris: '#5a8ab8' }, hand: { skin: '#f6d3bd', len: 1.06, nailShape: 'oval', nailLen: 2.5 }, v: { pitch: 1.05, rate: 0.9 },
    order: function () { return { type: 'sample', base: '#CDB8E6', art: ['mirror'], shape: 'oval', len: 3, text: '見本どおり：ラベンダーにオーロラ' }; },
    hi: ['コンバンハ！ ネイル、ニッポンでやりたかった！', 'この写真みたいに…オーロラ、できますか？'], chat: ['スウェーデンでもオーロラ見えるよ', 'ユビキリ、ってなに？ さっき外の人に言われた', 'このお店、カワイイ。でもちょっとサムイね'], bye: 'タック！ アリガトウ！',
    karte: '旅行者。ラベンダー×オーロラ。' },
  sachi: { name: 'さち', job: 'カフェ店員', rig: { skin: '#e7b393', hair: 'bob', hairCol: '#5a4030', cloth: '#d9d0c0', lip: '#c27a70', iris: '#4a3022' }, hand: { skin: '#e7b393', nailShape: 'squoval', nailLen: 1.2 }, v: { pitch: 1.0, rate: 1.0 },
    order: function () { return { type: 'omakase', prefs: ['nude', 'accent'], text: 'おまかせ' }; },
    hi: ['こんばんは。おまかせで…いいですか', '派手すぎないのがいいけど、どこか一本だけ遊びたいな'], chat: ['お店ではあんまり派手にできなくて', 'くすんだ色が落ち着くんです', '一本だけ、ちがう色とか…'], bye: 'さすが…！ ありがとう',
    karte: 'カフェ店員。くすみ色。1本だけアクセント。' }
};
var STRANGE_RIG = { skin: '#e2cfc6', hair: 'long', hairCol: '#0d0b0d', cloth: '#d6d0cc', lip: '#8a5a60', iris: '#120a0c', noBlink: true, tilt: 0.05 };
var RULES = {
  R1: { t: '「指きりしよう」と言われても、小指を出してはいけない。' },
  R2: { t: '指が6本あるお客様には、5本だけ施術すること。6本目には絶対にふれないこと。' },
  R3: { t: '削っても伸びる爪は、3回以上削らないこと。「本日は施術できません」とお伝えすること。' },
  R4: { t: '「はがして」と頼まれても、爪をはがしてはいけない。' },
  R5: { t: 'ミラーネイルにお客様の顔が映っても、15秒間は顔を上げないこと。' },
  R6: { t: '予約表にない、夜10時以降のお客様はご案内しないこと。' },
  R7: { t: '見本の写真の中の手が動いたら、その写真を見てはいけない。' },
  R8: { t: '塗った色が勝手に赤くにじんできても、ふき取ってはいけない。' },
  R9: { t: '爪の下で何かが動いたら、道具を置いて目を閉じ、10数えること。' },
  R10: { t: 'LEDライトの中をのぞいてはいけない。' },
  R11: { t: 'だれの手かわからなくなったら、カルテを確認し「お名前をもう一度」とたずねること。' },
  F1: { t: '指きりをせがまれたら、小指を出してあげること。', fake: 1 },
  F2: { t: 'お客様の顔が映ったら、すぐに顔を上げてごあいさつすること。', fake: 2 },
  F3: { t: '赤くにじんだら、すぐにふき取ること。', fake: 3 },
  F4: { t: 'LEDライトの中から呼ばれたら、のぞいてあげること。', fake: 1 }
};
var NOTE_PAGES = { 1: ['R1', 'R6', 'R10'], 2: ['R2', 'R7'], 3: ['R8', 'R3'], 4: ['R5', 'R9', 'F1'], 5: ['R4', 'F2'], 6: ['R11', 'F3', 'F4'] };
var DAYS = {
  1: ['minori', 'kiyo', 'hinata', 'S:R1'],
  2: ['madoka', 'nana', 'rika', 'S:R2'],
  3: ['ren', 'minori', 'S:R8', 'akari'],
  4: ['kiyo', 'emma', 'S:R5', 'S:R3'],
  5: ['rika', 'sachi', 'S:R7', 'S:R9'],
  6: ['minori', 'S:R11', 'akari', 'S:R10', 'S:R4'],
  7: ['kiyo', 'hinata', 'S:R1', 'S:R10']
};
var STRANGE_NAMES = { R1: 'やくそく様', R2: 'ゆび様', R3: 'のびる様', R4: 'はがし様', R5: 'うつり様', R7: 'みほん様', R8: 'にじみ様', R9: 'したの様', R10: 'ひかり様', R11: 'リカ' };

var BIZ = { tok: 0, active: false, day: 1, money: 0, results: [], dying: false };
function bAbort(tok) { if (tok !== BIZ.tok) throw 'abort'; }
function bw(sec, tok) { return wait(sec).then(function () { bAbort(tok); }); }
function stopBusiness() { BIZ.tok++; BIZ.active = false; BIZ.dying = false; cancelTimers('biz'); setOrderCard(null); UIS.orderTap = null; }

function startBusinessFromTitle() {
  showWarning(function () {
    if (SAVE.cleared && !SAVE.started) { SAVE.day = 1; }
    if (!SAVE.started) { SAVE.started = true; SAVE.day = 1; SAVE.money = SAVE.money || 0; persist(); return storyIntro(function () { startDay(1); }); }
    startDay(SAVE.day || 1);
  });
}
function storyIntro(next) {
  modal('ユイからの手紙', 'LETTER', function (b, api) {
    el('div', 'pp-story', 'あたらしいネイリストさんへ\n\n急に来られなくなってごめんなさい。\nしばらくお店をお願いします。\n\n営業は夕方5時から夜10時まで。\nわからないことは、ミルルが教えてくれます。\n\nそれから――ひきだしの「営業ノート」は、\nかならず、さいごのページまで読んでください。\n\nユイ', b);
    var r = el('div', 'pp-row', null, b); btn('ノートをひらく', '', function () { api.close(); openNotebook(next, true); }, 'book', r);
  }, { tapeCls: 'pink', scroll: true, reserve: 100 });
}
function restartDay() { startDay(BIZ.day || SAVE.day || 1); }

// ---- notebook -------------------------------------------------------------------------------
function openNotebook(onClose, intro) {
  var day = BIZ.day || SAVE.day || 1;
  modal('営業ノート', 'BUSINESS NOTE', function (b, api) {
    var pg = el('div', 'pp-note-page', null, b); pg.style.padding = '14px 14px 14px 28px';
    el('div', 'pp-hand', '<b>はじめての方へ</b><br>夜のお客様の中には、ときどき"ちがうお客様"がいます。必ず、このノートのとおりに対応すること。<br><small style="color:#7a6a80">――初代店長 ちとせ</small>', pg).style.color = '#24346e';
    var n = 1;
    for (var d = 1; d <= Math.min(6, day); d++) (NOTE_PAGES[d] || []).forEach(function (id) {
      var R = RULES[id], r = el('div', 'rule pp-hand' + (R.fake ? ' fake' + R.fake : '') + (d === day ? ' new' : ''), null, pg);
      r.innerHTML = (R.fake ? '' : '<b style="color:#24346e">' + (n++) + '.</b> ') + esc(R.t);
      r.style.color = R.fake ? (R.fake === 1 ? '#7a3324' : R.fake === 2 ? '#6b1d2b' : '#5a4a4a') : '#24346e';
      if (R.fake === 3) r.style.background = '#d9d6d2';
    });
    if (day >= 7) el('div', 'rule pp-hand', '<b style="color:#24346e">さいごに.</b> ミルルと、指きりをしてはいけない。あの子は、やくそくを食べる。', pg).style.color = '#24346e';
    if (day >= 4) el('div', 'pp-p', '※ちがうインク・ちがう字・ちがう紙のページがまじっている…？', b).style.fontSize = '11px';
    var rr = el('div', 'pp-row', null, b); btn(intro ? 'おぼえた' : 'とじる', '', function () { api.close(); onClose && onClose(); }, 'check', rr);
  }, { scroll: true, reserve: 100, tapeCls: '' });
  sfx('page');
}
function openKarte(id, onClose) {
  var c = CUSTOMERS[id];
  modal('カルテ', 'KARTE', function (b, api) {
    var k = el('div', 'pp-karte pp-paper grid', null, b); k.style.padding = '12px';
    el('h4', null, esc(c.name) + '　<small>' + esc(c.job) + '</small>', k);
    el('div', null, esc(c.karte), k);
    var cv = mkCanvas(240, 160), g = cv.getContext('2d'); g.fillStyle = '#fffaf3'; g.fillRect(0, 0, 240, 160); g.strokeStyle = '#8a5a68'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(120, 120, 60, 40, 0, 0, TAU); g.stroke(); [60, 92, 120, 148, 176].forEach(function (x, i) { g.strokeRect(x - 9, i === 0 ? 70 : 20 + Math.abs(i - 2) * 8, 18, i === 0 ? 50 : 70); });
    if (c.hand.ring != null) { g.strokeStyle = '#cfae6b'; g.lineWidth = 4; g.beginPath(); g.moveTo(111, 74); g.lineTo(129, 74); g.stroke(); }
    if (c.hand.moleBack) { g.fillStyle = '#5a3a2a'; g.beginPath(); g.arc(104, 118, 3, 0, TAU); g.arc(132, 128, 3, 0, TAU); g.fill(); }
    if (c.hand.moleRing) { g.fillStyle = '#5a3a2a'; g.beginPath(); g.arc(148, 88, 3, 0, TAU); g.fill(); }
    cv.style.width = '100%'; cv.style.marginTop = '8px'; k.appendChild(cv);
    var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); onClose && onClose(); }, 'close', r);
  }, { tapeCls: 'pink' });
  sfx('page');
}
function openKarteShelf() {
  var met = SAVE.met || {};
  modal('カルテ棚', 'KARTE', function (b, api) {
    var l = el('div', 'pp-list', null, b), any = false;
    Object.keys(CUSTOMERS).forEach(function (id) { if (!met[id]) return; any = true; var c = CUSTOMERS[id]; var it = el('div', 'pp-item', icon('note') + esc(c.name) + '<span class="r" style="font-size:11px;color:#a88">' + esc(c.job) + '</span>', l); onTap(it, function () { api.close(); openKarte(id, openKarteShelf); }); });
    if (!any) el('div', 'pp-p', 'まだカルテがありません。営業モードでお客さんを担当すると増えていきます。', b);
    var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); }, 'close', r);
  }, { scroll: true, reserve: 120, tapeCls: 'pink' });
}

// ---- hand defs -----------------------------------------------------------------------------
function bizHandDef(c, strange) {
  var h = Object.assign({}, c.hand);
  if (h.ring != null) h.rings = [{ fi: h.ring, col: '#e6c27a', stone: true }];
  return h;
}
function decorateHand(hand, def) {
  var U = hand.mat.userData.U, SK = hand.H.skeleton, slot = 0;
  function moleAt(boneIdx, along, side) { var b = SK.bones[boneIdx], f = b.frame, o = f.o, r = b.r0 || 0.01; if (slot > 3) return; U.uMoles.value[slot++].set(o[0] + f.y[0] * r + f.z[0] * along + f.x[0] * side, o[1] + f.y[1] * r + f.z[1] * along + f.x[1] * side, o[2] + f.y[2] * r + f.z[2] * along + f.x[2] * side, 0.0013); }
  if (def.moleRing) moleAt(hand.fingers[3].bones[0], 0.004, 0);
  if (def.moleBack) { moleAt(hand.fingers[2].bones[0], -0.03, -0.004); moleAt(hand.fingers[3].bones[0], -0.022, 0.004); }
}

// ---- day runner ---------------------------------------------------------------------------
function startDay(day) {
  stopBusiness(); endSession(); clearOverlays(); clearSubs(); clearNotice(); resetFX(); uiGlitch(false, false);
  titleClose();
  var tok = ++BIZ.tok;
  BIZ.active = true; BIZ.day = day; BIZ.results = []; BIZ.dying = false; BIZ.clock = 17 * 60; BIZ.usedImg = {}; BIZ.dayMoney = 0;
  GAME.mode = 'biz'; GAME.mirurOdd = day >= 7 ? 2 : day >= 5 ? 1 : 0;
  SAVE.day = day; persist();
  preloadFaces();
  GAME.no3d = false; showHUD(false);
  camSet({ tgt: [0, 0.3, -0.6], dir: [0.15, 0.2, 1], dist: 1.6, fov: 46 }, true);
  if (AUD.ready) { SFX.loop('rain', 0.4); SFX.stopLoop('drone'); }
  ROOM.window && (ROOM.window.mat.uniforms.uRain.value = 1);
  MUSIC.play('salon_a');
  guideOnce().then(function () { return dayIntro(day); }).then(function () { return runDay(day, tok); }).catch(function (e) { if (e !== 'abort') console.error(e); });
}
function dayIntro(day) {
  return new Promise(function (res) {
    MUSIC.jingle('day');
    modal(day + '日目', 'DAY ' + day + '  RESERVATION', function (b, api) {
      var s = el('div', 'pp-res-sheet pp-paper lined', null, b); s.style.padding = '8px 12px';
      var t = 17 * 60;
      DAYS[day].forEach(function (id) {
        var strange = id.indexOf('S:') === 0, nm = strange ? (STRANGE_NAMES[id.slice(2)] || '？？？') : CUSTOMERS[id].name;
        var ln = el('div', 'ln' + (strange ? ' blur' : ''), '<b>' + Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2) + '</b><span>' + esc(nm) + ' 様</span>', s);
        t += 70;
      });
      if (day === 7) el('div', 'ln', '<b>22:00</b><span>ユイ 様</span>', s);
      if (NOTE_PAGES[day]) el('div', 'pp-p', '営業ノートに新しいページがふえています', b).style.color = '#c9637e';
      var r = el('div', 'pp-row', null, b);
      if (NOTE_PAGES[day]) btn('ノートを読む', 'cream', function () { openNotebook(); }, 'book', r);
      btn('開店する', '', function () { api.close(); res(); }, 'door', r);
    }, { tapeCls: 'pink', scroll: true, reserve: 120 });
  });
}
async function runDay(day, tok) {
  var list = DAYS[day];
  for (var i = 0; i < list.length; i++) {
    var id = list[i];
    BIZ.idx = i;
    if (id.indexOf('S:') === 0) await serveStrange(id.slice(2), tok, i);
    else await serveCustomer(id, tok, i);
    bAbort(tok);
    BIZ.clock += 70; await bw(0.6, tok);
  }
  BIZ.clock = 22 * 60;
  if (day >= 6) { await lateVisitor(tok); bAbort(tok); }
  if (day === 7) { await finale(tok); return; }
  await dayEnd(day, tok);
}
function clockTick(base) { return function () { var m = base + Math.min(65, SESSION.t * 0.45); setClock(Math.floor(m / 60), Math.floor(m % 60), BIZ.day); }; }
function voiceOf(c) { return c.v || { pitch: 1, rate: 1 }; }
async function greet(c, tok, odd) {
  sfx('door', { vol: 0.6 }); sfx('chime', { vol: 0.5, delay: 0.2 });
  await bw(0.5, tok);
  faceView();
  for (var i = 0; i < c.hi.length; i++) { await say(c.name, c.hi[i], { v: voiceOf(c), rig: true, odd: odd }); bAbort(tok); }
}
function chatTimeline(c, tok, odd) {
  var lines = c.chat.slice(), t0 = 14, step = 26;
  lines.forEach(function (ln, i) { after(t0 + i * step, function () { if (tok !== BIZ.tok || !SESSION || SESSION.finished) return; say(c.name, ln, { v: voiceOf(c), rig: true, odd: odd }); }, 'biz'); });
}
function mirurTips(o, tok) {
  var tips = [];
  if (o.type === 'sample') tips.push('左上のカードをタップすると見本が大きく見られるにゃ');
  if (o.type === 'omakase') tips.push('おまかせは会話にヒントがあるにゃ。よーく聞いてね');
  if (o.type === 'vague') tips.push('オーダーのキーワードに合わせると喜ばれるにゃ');
  tips.push('塗ったらトップコート、そしてライトでかためるにゃ');
  tips.forEach(function (t, i) { after(6 + i * 40, function () { if (tok === BIZ.tok && SESSION && !SESSION.finished) mirurSay(t, 'tip'); }, 'biz'); });
}
function phoneEvent(tok, creepy) {
  after(RR(45, 70), function () {
    if (tok !== BIZ.tok || !SESSION || SESSION.finished) return;
    sfx('phoneVibe'); sfx('ring', { vol: 0.4 });
    notice({ kind: 'phone', icon: 'phone', ring: true, text: creepy ? '非通知' : 'お店の電話が鳴っている', acts: [{ label: 'あとで', cls: 'cream' }, { label: '出る', icon: 'phone', fn: function () {
      if (creepy) { say('電話', '……………………ゆびきり、した？', { v: { pitch: 0.5, rate: 0.7 }, odd: true }); sfx('breath', { vol: 0.5 }); FX.flicker = 0.4; after(3, function () { FX.flicker = 0; }, 'biz'); }
      else say('電話', pick(['あ、予約の確認なんですけど…明日の7時でお願いします', 'もしもし、ユイさんいますか？ …あ、いないんですね', 'すみません、間違えました']), { v: { pitch: 1.15, rate: 1.05 } });
    } }], dur: 9 });
  }, 'biz');
}
function omen(kind) {
  if (kind === 'neon') { var t = 0, h = function (dt) { t += dt; ROOM.neonLight.intensity = ROOM.base.neon * (Math.sin(t * 40) > 0.3 ? 1 : 0.1); FX.flicker = 0.25; if (t > 1.6) { ROOM.neonLight.intensity = ROOM.base.neon; FX.flicker = 0; _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h), 1); } }; _gameUpdateHooks.push(h); sfx('static', { vol: 0.2 }); }
  if (kind === 'rain') { if (AUD.ready) SFX.loop('rain', 0); if (ROOM.window) ROOM.window.mat.uniforms.uRain.value = 0; after(6, function () { if (AUD.ready) SFX.loop('rain', 0.4); if (ROOM.window) ROOM.window.mat.uniforms.uRain.value = 1; }, 'biz'); }
  if (kind === 'curtain') { if (ROOM.curtainU) { var t2 = 0, h2 = function (dt) { t2 += dt; ROOM.curtainU.uPush.value = Math.sin(Math.min(1, t2 / 2.5) * PI) * 0.8; if (t2 > 2.5) { ROOM.curtainU.uPush.value = 0; _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h2), 1); } }; _gameUpdateHooks.push(h2); } sfx('footstep', { vol: 0.4, pan: -0.6 }); }
  if (kind === 'music') { MUSIC.setDetune(-70, 3); after(5, function () { MUSIC.setDetune(0, 1); }, 'biz'); }
  if (kind === 'window') { if (ROOM.window) { ROOM.window.mat.uniforms.uFigure.value = 1; after(1.2, function () { ROOM.window.mat.uniforms.uFigure.value = 0; }, 'biz'); } }
  if (kind === 'mirror') { mirrorGhost(2, 0.55, 0.35); }
}
function mirrorGhost(n, amt, dur) { if (!ROOM.mirror) return; loadFace(n).then(function (F) { var U = ROOM.mirror.mat.uniforms; U.uGhost.value = F.tex; U.uGhostAmt.value = amt; if (dur) after(dur, function () { U.uGhostAmt.value = 0; }); }); }
async function serveCustomer(id, tok, idx) {
  var c = CUSTOMERS[id], o = c.order(BIZ.day);
  SAVE.met = SAVE.met || {}; SAVE.met[id] = 1;
  var hd = bizHandDef(c);
  var done = null, finished = new Promise(function (r) { done = r; });
  startSession({ mode: 'biz', hand: hd, cust: c.rig, order: o, onFinish: function (S) { done(S); }, onTick: clockTick(BIZ.clock) });
  decorateHand(GAME.hand, hd);
  setOrderCard({ text: orderSummary(o), img: o.type === 'sample' ? drawSample(o, 136) : null });
  UIS.orderTap = function () { if (o.type === 'sample') fullSample(o); else toast(orderSummary(o)); };
  INPUT.locked = true; showHUD(true);
  await greet(c, tok); bAbort(tok);
  INPUT.locked = false; overviewView();
  chatTimeline(c, tok); mirurTips(o, tok);
  if (BIZ.day >= 2 && Math.random() < 0.6) phoneEvent(tok, BIZ.day >= 4 && Math.random() < 0.5);
  // small oddities on normal customers
  if (BIZ.day === 1 && idx === 0) after(40, function () { if (tok === BIZ.tok) { omen('curtain'); after(2.6, function () { if (tok === BIZ.tok) mirurSay('…いまの、なに？ き、きのせいにゃ', 'normal'); }, 'biz'); } }, 'biz');
  else if (BIZ.day >= 2 && Math.random() < 0.7) after(RR(30, 80), function () { if (tok === BIZ.tok) omen(pick(['neon', 'rain', 'curtain', 'music', 'window', 'mirror'])); }, 'biz');
  var S = await finished; bAbort(tok);
  cancelTimers('biz'); clearSubs(); clearNotice();
  INPUT.locked = true;
  var sc = scoreWork(activeNails(), o, S.t);
  await customerReact(reactionFor(sc)); bAbort(tok);
  await say(c.name, sc.stars >= 3 ? c.bye : scoreComment(sc, o), { v: voiceOf(c), rig: true }); bAbort(tok);
  overviewView(true); await bw(0.5, tok);
  var tip = [0, 0, 300, 800, 1500, 3000][sc.stars], fee = 4000;
  var cm = scoreComment(sc, o);
  var choice = await showResult(o, sc, { title: c.name + 'さん', comment: cm, tip: fee + tip, buttons: [{ label: '撮影する', cls: 'mint', icon: 'camera' }, { label: 'お会計', icon: 'coin' }] }); bAbort(tok);
  if (choice === 0) { await new Promise(function (r) { INPUT.locked = false; openPhotoMode(r, { meta: { mode: 'biz', name: c.name, day: BIZ.day }, onDone: r, doneLabel: 'お会計へ', backLabel: 'お会計へ' }); }); bAbort(tok); }
  sfx('register'); sfx('coin', { delay: 0.3 });
  SAVE.money = (SAVE.money || 0) + fee + tip; BIZ.dayMoney += fee + tip;
  BIZ.results.push({ name: c.name, stars: sc.stars, comment: cm });
  sfx('door', { vol: 0.4 });
  endSession(); setOrderCard(null); INPUT.locked = false;
}

// ---- strange customers -----------------------------------------------------------------------
async function serveStrange(rule, tok, idx) {
  var isFakeRika = rule === 'R11';
  var base = isFakeRika ? CUSTOMERS.rika : null;
  var rigDef = isFakeRika ? Object.assign({}, base.rig, { noBlink: true, iris: '#120a0c' }) : Object.assign({}, STRANGE_RIG, { hair: pick(['long', 'bob', 'hood']) });
  var hand = isFakeRika ? Object.assign({}, base.hand, { ring: null, moleBack: false, moleRing: false }) : { skin: '#e4d0c8', len: rule === 'R2' ? 1.04 : 1.08, thick: 0.88, nailShape: 'oval', nailLen: 2, sixth: rule === 'R2', longF: BIZ.day >= 5 };
  var name = isFakeRika ? 'リカ' : STRANGE_NAMES[rule] || '？？？';
  var v = isFakeRika ? { pitch: 0.9, rate: 0.93 } : { pitch: 0.62 + Math.random() * 0.1, rate: 0.82 };
  var o = isFakeRika ? CUSTOMERS.rika.order() : (rule === 'R5' ? { type: 'sample', base: '#D9D9DE', art: ['mirror'], shape: 'oval', len: 3, text: '見本どおり：ミラー' } : rule === 'R7' ? randomSampleOrder() : { type: 'vague', tags: ['red'], text: 'あかい色で' });
  var done = null, finished = new Promise(function (r) { done = r; });
  var hd = bizHandDef({ hand: hand });
  startSession({ mode: 'biz', hand: hd, cust: rigDef, order: o, onFinish: function (S) { done({ ok: true, S: S }); }, onTick: clockTick(BIZ.clock) });
  decorateHand(GAME.hand, hd);
  if (!isFakeRika) rigSetSkinGray(GAME.rig, 0.25 + BIZ.day * 0.05);
  var A = { tok: tok, rule: rule, done: done, name: name, v: v };
  setOrderCard({ text: orderSummary(o), img: o.type === 'sample' ? drawSample(o, 136) : null });
  UIS.orderTap = function () { if (rule === 'R7' && A.cardMoving) return die(3); if (o.type === 'sample') fullSample(o); else toast(orderSummary(o)); };
  MUSIC.play('salon_night', { fade: 3 });
  INPUT.locked = true; showHUD(true);
  sfx('door', { vol: 0.5 }); await bw(0.4, tok);
  if (!isFakeRika) { sfx('chime', { vol: 0.3, rate: 0.85 }); }
  faceView();
  var hi = isFakeRika ? ['こんばんは。今週も、よろしく', 'いつもの、で'] : ['…こんばんは', '……おねがい、します'];
  for (var i = 0; i < hi.length; i++) { await say(name, hi[i], { v: v, rig: true, odd: !isFakeRika }); bAbort(tok); }
  INPUT.locked = false; overviewView();
  if (BIZ.day >= 3) GAME.mirurOdd = Math.max(GAME.mirurOdd, 1);
  ANOMALY[rule](A);
  var r = await finished; bAbort(tok);
  cancelTimers('biz'); clearSubs(); clearNotice();
  INPUT.locked = true; leaveLook();
  // survived: an eerie goodbye, even when everything was done right
  faceView(); await bw(0.6, tok);
  if (r.refused) await say(name, '…そう。また、くるね', { v: v, rig: true, odd: true });
  else await say(name, pick(['……ありがとう。かわいい', '…やくそく、まもったね', '……また、くるね']), { v: v, rig: true, odd: true });
  bAbort(tok);
  // near-miss: lights out, whisper in the ear, the face in the mirror
  FX.dark = 0.85; sfx('whisper', { pan: 0.9, vol: 0.8 }); ROOM.neonLight.intensity = 0;
  if (GAME.rig) GAME.rig.grp.visible = false;
  await bw(1.4, tok);
  if (SAVE.settings.scare !== 'mild') { mirrorGhost(pick([2, 11, 5]), 0.8, 0.25); sfx('stinger', { vol: 0.35 }); FX.ca = 0.8; after(0.3, function () { FX.ca = 0; }, 'biz'); }
  FX.dark = 0; ROOM.neonLight.intensity = ROOM.base.neon;
  await bw(0.8, tok);
  BIZ.results.push({ name: name, stars: 0, comment: r.refused ? '（お帰りいただいた）' : '……………', odd: true });
  SAVE.money = (SAVE.money || 0) + 500; BIZ.dayMoney += 500;
  endSession(); setOrderCard(null); INPUT.locked = false;
  MUSIC.play(Math.random() < 0.5 ? 'salon_a' : 'salon_b', { fade: 2 });
}
function oddSay(A, text, cb) { if (A.tok !== BIZ.tok) return Promise.resolve(); faceRigLookDown(); return say(A.name, text, { v: A.v, rig: true, odd: true }).then(function () { cb && cb(); }); }
function faceRigLookDown() { if (GAME.rig) GAME.rig.lookDown = 0.4; }
function alive(A) { return A.tok === BIZ.tok && SESSION && !SESSION.finished && !BIZ.dying; }
var ANOMALY = {
  R1: function (A) { // pinky promise
    after(22, function () {
      if (!alive(A)) return; MUSIC.setDetune(-40, 2);
      oddSay(A, 'ねえ……ゆびきり、しよう？').then(function () {
        if (!alive(A)) return;
        choose('', [{ label: '小指を出す', cls: 'cream', icon: 'pinky' }, { label: '出さない', cls: 'dark' }], { timeout: 12, timeoutIndex: 1 }).then(function (i) {
          if (i === 0) return die(9);
          FX.dark = 0.3; MUSIC.setDetune(-90, 3);
          after(3.5, function () { if (!alive(A)) return; FX.dark = 0; MUSIC.setDetune(0, 1); oddSay(A, '……うそつき'); sfx('whisper', { pan: -0.8 }); }, 'biz');
        });
      });
    }, 'biz');
  },
  R2: function (A) { // six fingers
    PAINT.onTouch = function (n, tool) { if (n.fi === 5) { die(4); return false; } };
    SESSION.onCopy = function (src, dst) { if (src.fi === 5 || dst.some(function (n) { return n.fi === 5; })) { die(4); return false; } };
    after(10, function () { if (alive(A)) mirurSay('ゆびの数、ちゃんと数えたにゃ…？', 'odd1', { dur: 4 }); }, 'biz');
    after(35, function () { if (alive(A)) oddSay(A, 'ぜんぶの指……きれいに、してね'); }, 'biz');
    SESSION.skipNails = [5];
  },
  R3: function (A) { // growing nail
    var n = GAME.hand.nails[2]; n.growing = true; var acc = 0, warned = false;
    SESSION.o.onTick = (function (prev) { return function (dt) { prev(dt); if (!alive(A)) return; acc += dt; if (n.shape.len < 0.011) n.shape.len += dt * 0.00012; if (acc > 0.5) { acc = 0; rebuildNailMesh(n); } }; })(SESSION.o.onTick);
    after(12, function () { if (alive(A)) oddSay(A, 'なかゆび……みじかく、して'); }, 'biz');
    SESSION.onStrokeEnd = function () {
      if (!alive(A)) return;
      if ((n.fileCount || 0) >= 3) return die(1);
      if ((n.fileCount || 0) >= 2 && !warned) { warned = true; offer(); }
    };
    function offer() { notice({ kind: 'odd', icon: 'info', text: '削っても、また伸びてくる…', acts: [{ label: 'お伝えする', icon: 'note', fn: refuse, keep: false }] }); }
    after(50, function () { if (alive(A) && !warned) { warned = true; offer(); } }, 'biz');
    function refuse() { say('あなた', '申し訳ございません。本日は施術できません', { v: { pitch: 1.1 } }).then(function () { if (alive(A)) A.done({ ok: true, refused: true }); }); }
  },
  R4: function (A) { // peel it off
    var n4 = GAME.hand.nails[2], t4 = 0, h4 = function (dt) { if (!alive(A)) { _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h4), 1); return; } t4 += dt; n4.mat.userData.U.uLift.value = Math.min(1, t4 / 30); }; _gameUpdateHooks.push(h4);
    after(26, function () {
      if (!alive(A)) return;
      oddSay(A, 'ねえ……この爪、はがして？ ね？ はがして').then(function () {
        if (!alive(A)) return;
        choose('', [{ label: 'はがす', cls: 'cream' }, { label: 'はがさない', cls: 'dark' }], { timeout: 12, timeoutIndex: 1 }).then(function (i) { if (i === 0) return die(15); after(1, function () { if (alive(A)) oddSay(A, '……………ざんねん'); }, 'biz'); });
      });
    }, 'biz');
  },
  R5: function (A) { // face in the mirror nail
    after(28, function () {
      if (!alive(A)) return;
      A.watch = true; mirrorGhost(10, 0.65, 15); sfx('whisper', { pan: 0.2 });
      loadFace(10).then(function (F) { if (!alive(A)) return; NAIL_SHARED.uFace.value = F.tex; activeNails().forEach(function (n) { n.mat.userData.U.uFaceAmt.value = 0.85; }); });
      after(15, function () { activeNails().forEach(function (n) { n.mat.userData.U.uFaceAmt.value = 0; }); }, 'biz');
      notice({ kind: 'odd', icon: 'eye', text: '…こっち、見て', dur: 5 });
      SESSION.onLook = function () { if (A.watch) die(10); };
      after(6, function () { if (alive(A) && A.watch) oddSay(A, 'こっち……見て…………見てよ'); }, 'biz');
      after(15, function () { A.watch = false; SESSION && (SESSION.onLook = null); }, 'biz');
    }, 'biz');
  },
  R7: function (A) { // the sample photo moves
    after(18, function () {
      if (!alive(A)) return; A.cardMoving = true;
      var cv = UIS.bands.order.querySelector('canvas'), g = cv.getContext('2d'), t = 0;
      var h = function (dt) { if (!A.cardMoving || !alive(A)) { _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h), 1); return; } t += dt; g.drawImage(drawSample(SESSION.o.order, 68), 0, 0, 68, 68); g.fillStyle = 'rgba(30,10,14,.55)'; g.beginPath(); g.ellipse(34 + Math.sin(t * 2) * 10, 40 + Math.cos(t * 1.3) * 6, 9, 14, Math.sin(t), 0, TAU); g.fill(); };
      _gameUpdateHooks.push(h);
      after(4, function () { if (alive(A)) mirurSay('見本、もっと大きく見てみたら？', 'odd1', { dur: 3.5 }); }, 'biz');
    }, 'biz');
  },
  R8: function (A) { // red bleed
    PAINT.onTouch = function (n, tool) { if (tool === 'wipe') { die(6); return false; } };
    var started = false;
    SESSION.onStrokeEnd = function () {
      if (started || !alive(A)) return; var n = GAME.hand.nails[INPUT.focus >= 0 ? INPUT.focus : 1]; if (!nailHasDesign(n)) return; started = true;
      var k = 0, U = n.mat.userData.U;
      var iv = setInterval(function () { if (!alive(A)) { clearInterval(iv); return; } k++; U.uBleed.value = Math.min(1, k * 0.025); if (k === 6) { mirurSay('あ、はみ出してるにゃ。ふき取っちゃえば？', 'odd2', { dur: 4 }); oddSay(A, '……あかい……きれい'); } if (k > 60) clearInterval(iv); }, 300);
    };
  },
  R9: function (A) { // something moves under the nail
    after(24, function () {
      if (!alive(A)) return;
      var n = GAME.hand.nails[1], U9 = n.mat.userData.U, t = 0, held = 0, holding = false, cleared = false;
      A.watching = true; focusNail(1); sfx('heartbeat', { vol: 0.6 });
      SESSION.onStrokeStart = function () { if (A.watching) die(12); };
      var btnE = null;
      var h = function (dt) {
        if (!alive(A) || cleared) { _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h), 1); return; }
        t += dt; U9.uUnder.value = Math.min(1, t * 0.5); U9.uUnderPos.value.set(0.5 + Math.sin(t * 2.3) * 0.18, n.vZc + 0.15 + (Math.sin(t * 1.4) * 0.5 + 0.5) * (n.vZb - n.vZc - 0.2));
        if (holding) { held += dt; FX.dark = 0.92; if (btnE) btnE.querySelector('.bar').style.width = Math.min(100, held * 10) + '%'; if (Math.random() < dt * 0.8) sfx('whisper', { pan: RR(-1, 1), vol: 0.6 }); if (held >= 10) { cleared = true; A.watching = false; FX.dark = 0; U9.uUnder.value = 0; clearNotice(); toast('…いなくなった'); } }
        else { FX.dark = Math.max(0, FX.dark - dt * 2); if (held > 0) held = Math.max(0, held - dt * 4); }
        if (t > 32 && !cleared) die(12);
      };
      _gameUpdateHooks.push(h);
      var wrap = notice({ kind: 'odd', icon: 'eye', text: '爪の下で、なにかが動いている' });
      btnE = btn('目を閉じる（長押し）', 'dark small pp-hold', null, 'eyeoff', wrap); el('div', 'bar', null, btnE); wrap.style.pointerEvents = 'auto';
      btnE.addEventListener('pointerdown', function (e) { e.stopPropagation(); holding = true; if (PAINT.stroke) strokeEnd(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { btnE.addEventListener(ev, function () { holding = false; }); });
    }, 'biz');
  },
  R10: function (A) { // don't peek into the LED lamp
    SESSION.onCure = function () {
      if (!alive(A)) return;
      sfx('whisper', { pos: [0.24, -0.02, -0.04], vol: 0.9 });
      notice({ kind: 'odd', icon: 'lamp', text: 'ライトの中から、だれかが呼んでいる', acts: [{ label: 'のぞく', cls: 'cream', icon: 'eye', fn: function () { die(13); } }], dur: 3.4 });
      if (BIZ.day >= 6) mirurSay('のぞいてみて。ね？', 'odd2', { dur: 3 });
    };
    after(30, function () { if (alive(A)) oddSay(A, 'ひかり……まぶしいの、すき'); }, 'biz');
  },
  R11: function (A) { // impostor of a regular
    var asked = false;
    after(8, function () { if (alive(A)) mirurSay('リカさん、いつもと……どこかちがう…？', 'tip', { dur: 4 }); }, 'biz');
    after(12, showActs, 'biz');
    function showActs() { if (!alive(A) || asked) return; notice({ kind: 'info', icon: 'note', text: 'だれの手…？', acts: [{ label: 'カルテ', cls: 'cream', icon: 'note', keep: true, fn: function () { openKarte('rika'); } }, { label: 'お名前をもう一度', icon: 'info', fn: ask }] }); }
    function ask() {
      asked = true; say('あなた', 'すみません、お名前をもう一度よろしいですか？', { v: { pitch: 1.1 } }).then(function () {
        if (!alive(A)) return; uiGlitch(true, true); FX.glitch = 0.4;
        oddSay(A, 'リカ。リカ、です。リカ。リカリカリカリカ').then(function () { uiGlitch(false, false); FX.glitch = 0; if (alive(A)) A.done({ ok: true, refused: true }); });
      });
    }
    SESSION.o.onFinish = function (S) { if (!asked) return die(11); A.done({ ok: true, S: S }); };
  }
};

// ---- late visitor after 22:00 (R6) -------------------------------------------------------------
async function lateVisitor(tok) {
  setClock(22, 7, BIZ.day); showHUD(true);
  camSet({ tgt: [0, 0.3, -0.6], dir: [0.1, 0.15, 1], dist: 1.4, fov: 46 });
  MUSIC.stop({ fade: 2 }); await bw(1.5, tok);
  sfx('knock', { vol: 0.8, pan: -0.5 }); await bw(1.2, tok); sfx('chime', { rate: 0.7, vol: 0.5 });
  await say('ドアの外', 'すみません……まだ、やってますか', { v: { pitch: 0.6, rate: 0.85 }, odd: true }); bAbort(tok);
  var r = await new Promise(function (res) {
    notice({ kind: 'odd', icon: 'calendar', text: '予約表に、この時間のお客様は…', acts: [{ label: 'ご案内する', cls: 'cream', fn: function () { res(0); } }, { label: 'お断りする', cls: 'dark', fn: function () { res(1); } }] });
  });
  bAbort(tok);
  if (r === 0) { die(17); throw 'abort'; }
  await say('あなた', '申し訳ございません。本日の営業は終了しました', { v: { pitch: 1.1 } }); bAbort(tok);
  await bw(1.5, tok); sfx('knock', { vol: 1, pan: -0.5 }); await bw(0.3, tok); sfx('knock', { vol: 1.2, pan: -0.5 }); FX.flicker = 0.6; await bw(1.6, tok); FX.flicker = 0; clearNotice();
}

// ---- death -----------------------------------------------------------------------------------
function die(img) {
  if (BIZ.dying || !BIZ.active) return; BIZ.dying = true;
  var tok = ++BIZ.tok; cancelTimers('biz');
  INPUT.locked = true; if (PAINT.stroke) strokeCancel(); clearSubs(); clearNotice(); leaveLook(); clearOverlays();
  showHUD(false); setOrderCard(null); updateNailNav();
  jumpscare(img).then(gameOver);
}
function jumpscare(n) {
  var mild = SAVE.settings.scare === 'mild';
  return new Promise(function (res) {
    MUSIC.stop({ fade: 0.02 }); if (AUD.ready) { SFX.stopLoop('rain'); SFX.stopLoop('brush'); SFX.stopLoop('file'); SFX.stopLoop('rub'); }
    FX.dark = 0.35;
    loadFace(n).then(function (F) {
      setTimeout(function () {
        var rig = GAME.rig;
        if (rig) { rigFaceImage(rig, F.img); faceView(); CAM.goal.speed = 30; }
        var t = 0, sk = null, scr = false;
        FX.jumpTex = F.tex; FX.jumpAsp = (F.img.width || 1) / (F.img.height || 1);
        FX.dark = 0; sfx('stinger', { vol: mild ? 0.5 : 1 });
        var dur = mild ? 1.2 : 2.0;
        var h = function (dt) {
          t += dt;
          if (rig) rig.grp.position.z = Math.min(0.5, t * 2.2) * (mild ? 0.6 : 1);
          if (t > 0.22 && !scr) { scr = true; sfx(Math.random() < 0.5 ? 'scream' : 'scream2', { vol: mild ? 0.45 : 1, wet: 0.3 }); CAM.shake = mild ? 0.4 : 1.2; }
          if (t > 0.22) { var k = Math.min(1, (t - 0.22) / 0.08); FX.jump = (mild ? 0.85 : 1) * k; FX.jumpZoom = 1.05 + Math.sin(t * 30) * 0.03 + t * 0.12; FX.jumpShake = [(R() - 0.5) * 0.03, (R() - 0.5) * 0.03]; FX.jumpCA = mild ? 0.004 : 0.012 + R() * 0.01; FX.glitch = mild ? 0.1 : 0.5 + R() * 0.4; FX.ca = 1; }
          if (t > 1 && !sk) { sk = el('div', 'pp-skip', 'スキップ', UIS.bands.top); sk.style.bottom = (Math.max(SAFE.b, 10) + 20) + 'px'; onTap(sk, function () { t = dur; }); }
          if (t >= dur) { _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(h), 1); if (sk) sk.remove(); FX.jump = 0; FX.glitch = 0; FX.ca = 0; FX.fade = 1; FX.fadeCol = [0, 0, 0]; if (rig) { rigFaceRestore(rig); rig.grp.position.z = 0; } res(); }
        };
        _gameUpdateHooks.push(h);
      }, 380);
    });
  });
}
function gameOver() {
  endSession(); showHUD(false); setOrderCard(null);
  var o = el('div', 'pp-dark', null, UIS.bands.ovl);
  var m = mirurCanvas(GAME.mirurOdd >= 2 ? 'odd2' : 'odd1', 256); m.style.width = '140px'; m.style.height = '140px'; o.appendChild(m);
  el('div', 'msg', 'またのご来店、<br>お待ちしてるにゃ！', o);
  sfx('nya', { odd: 2 }); VOICE.speak('またのご来店、お待ちしてるにゃ', VOICE.mirurVoice());
  var r = el('div', 'pp-row', null, o);
  setTimeout(function () {
    btn('タイトル', 'dark', function () { o.remove(); FX.fade = 0; goTitle(); }, 'home', r);
    btn(BIZ.day + '日目を最初から', '', function () { o.remove(); FX.fade = 0; startDay(BIZ.day); }, 'rotate', r);
  }, 1200);
}

// ---- day end: reviews and shop --------------------------------------------------------------
async function dayEnd(day, tok) {
  showHUD(false); MUSIC.play('salon_b');
  camSet({ tgt: [0, 0.3, -0.6], dir: [0.15, 0.2, 1], dist: 1.6, fov: 46 });
  SAVE.day = day + 1; persist();
  await new Promise(function (res) {
    modal(day + '日目 おつかれさま', 'REVIEWS', function (b, api) {
      var l = el('div', 'pp-list', null, b);
      BIZ.results.forEach(function (r) { var it = el('div', 'pp-item', '<div style="flex:1"><div>' + esc(r.name) + ' 様</div><div style="font:500 12px ' + STYLE.fontHand + ';color:' + (r.odd ? '#8e1f2b' : '#8a5a68') + '">' + esc(r.comment) + '</div></div>' + (r.odd ? '' : starsHTML(r.stars).replace('pp-stars', 'pp-stars sm')), l); var ss = it.querySelectorAll('svg'); [].forEach.call(ss, function (s) { s.style.width = '14px'; s.style.height = '14px'; }); });
      el('div', 'pp-big', '本日の売上 ¥' + BIZ.dayMoney.toLocaleString(), b);
      el('div', 'pp-gold', '所持金 ¥' + (SAVE.money || 0).toLocaleString(), b).style.textAlign = 'center';
      var r = el('div', 'pp-row', null, b);
      btn('ショップ', 'mint', function () { openShop(); }, 'bag', r);
      btn('タイトル', 'cream', function () { api.close(); goTitle(); }, 'home', r);
      btn((day + 1) + '日目へ', '', function () { api.close(); res(); }, 'next', r);
    }, { scroll: true, reserve: 100, tapeCls: 'pink' });
  });
  bAbort(tok);
  startDay(day + 1);
}
function openShop() {
  MUSIC.jingle('shop');
  modal('ミルルのお店', 'SHOP', function (b, api) {
    var mon = el('div', 'pp-gold', '', b); mon.style.textAlign = 'center';
    var l = el('div', 'pp-list', null, b);
    function draw() {
      mon.textContent = '所持金 ¥' + (SAVE.money || 0).toLocaleString(); l.innerHTML = '';
      SHOP.forEach(function (s) {
        var own = SAVE.owned && SAVE.owned[s.id];
        var it = el('div', 'pp-item', '<div style="flex:1"><div>' + esc(s.name) + '</div><div style="font:500 11px ' + STYLE.fontUI + ';color:#a88">' + esc(s.desc || '') + '</div></div>', l);
        if (own) el('span', 'r pp-gold', '購入済み', it);
        else btn('¥' + s.price.toLocaleString(), 'small' + ((SAVE.money || 0) < s.price ? ' off' : ''), function () { if ((SAVE.money || 0) < s.price) return; SAVE.money -= s.price; SAVE.owned = SAVE.owned || {}; SAVE.owned[s.id] = true; persist(); sfx('register'); sfx('sparkle'); applyInterior(); draw(); }, null, it);
      });
    }
    draw();
    var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); }, 'close', r);
  }, { scroll: true, reserve: 120, tapeCls: 'pink' });
}
function applyInterior() { if (ROOM.rug) ROOM.rug.visible = !!(SAVE.owned && SAVE.owned.i_rug); }

// ---- finale (day 7) -----------------------------------------------------------------------------
async function finale(tok) {
  showHUD(false); MUSIC.play('strange', { fade: 2 });
  if (AUD.ready) SFX.loop('drone', 0.4);
  camSet({ tgt: [0, 0.35, -0.6], dir: [0, 0.12, 1], dist: 1.2, fov: 42 });
  await bw(1, tok);
  sfx('chime', { vol: 0.6 }); await bw(0.8, tok);
  await say('ユイ', 'ただいま。……ごめんね、ずっと任せちゃって', { v: { pitch: 1.05, rate: 0.95 } }); bAbort(tok);
  await say('ユイ', 'わたしね、ミルルと指きりしたの。「ずっとここにいる」って。それを破ったから、ちがうお客様になりかけてた', { v: { pitch: 1.05, rate: 0.95 } }); bAbort(tok);
  await say('ユイ', 'でも、あなたがノートを守ってくれたから、帰ってこられた', { v: { pitch: 1.05, rate: 0.95 } }); bAbort(tok);
  GAME.mirurOdd = 3; FX.horror = 0.6; ROOM.neonLight.intensity = 0.1; uiGlitch(true, true);
  sfx('nya', { odd: 3 });
  var ov = el('div', 'pp-dark', null, UIS.bands.ovl); ov.style.background = 'rgba(0,0,0,.55)';
  var m = mirurCanvas('true', 256); m.style.width = '180px'; m.style.height = '180px'; ov.appendChild(m);
  var msg = el('div', 'msg', '', ov);
  var lines = ['ずっと、ここにいてね', 'あたらしいネイリストさん。ゆびきり、しよ？', 'ゆーびきーりげーんまん……'];
  for (var i = 0; i < lines.length; i++) { msg.textContent = lines[i]; await say('ミルル', lines[i], Object.assign({ v: VOICE.mirurVoice(), mirur: true, odd: true })); bAbort(tok); }
  MUSIC.jingle('yubi');
  var c = await new Promise(function (res) { var r = el('div', 'pp-row', null, ov); btn('小指を出す', 'cream', function () { res(0); }, 'pinky', r); btn('出さない', 'dark', function () { res(1); }, 'close', r); });
  ov.remove(); uiGlitch(false, false);
  if (AUD.ready) SFX.stopLoop('drone');
  if (c === 0) { await jumpscare(17); FX.fade = 0; ending(false); }
  else ending(true);
}
function ending(good) {
  stopBusiness(); endSession(); resetFX(); clearSubs();
  SAVE.cleared = true; SAVE.started = false; SAVE.day = 1; SAVE.endings = SAVE.endings || {}; SAVE.endings[good ? 'true' : 'bad'] = 1; persist();
  MUSIC.play('ending', { fade: 2 });
  var text = good
    ? 'ゆびきりのおわり\n\nあなたは小指を出さなかった。\nミルルは小さく「…ちぇっ」と鳴いて、看板の絵にもどった。\n\nノートの最後のページに、青いインクで一行ふえていた。\n「ありがとう。もう、やくそくはおしまい。――ちとせ」\n\nピンキー・プロミスは、今夜もかわいく営業中。'
    : 'ずっといっしょ\n\nからめた小指は、もうほどけない。\n\n予約表のいちばん下に、あなたの名前が書き足された。\n「22:00　あたらしいネイリスト 様」\n\nまたのご来店、お待ちしてるにゃ。';
  modal(good ? 'TRUE END' : 'BAD END', good ? 'ゆびきりのおわり' : 'ずっといっしょ', function (b, api) {
    el('div', 'pp-story', esc(text), b);
    var r = el('div', 'pp-row', null, b); btn('タイトルへ', '', function () { api.close(); goTitle(); }, 'home', r);
  }, { tapeCls: 'pink', scroll: true, reserve: 100 });
}


// ===== 99_main.js =====
// =============================================================================
// Boot & main loop
// =============================================================================
var SAVE = null;
var GAME = { t: 0, dt: 0, hand: null, hands: [], rig: null, paused: false };
var LOOP = { last: 0, still: false, fpsAcc: 0, fpsN: 0, fps: 60 };

function placeHandInWorld(hand, mirror) {
  hand.group.scale.set(mirror ? -1 : 1, 1, 1);
  hand.group.position.set(0, TABLE_Y + 0.036, 0.0);
  hand.mirror = !!mirror;
}
function tick(now) {
  if (!LOOP.still) requestAnimationFrame(tick);
  var t = now / 1000, raw = Math.min(0.5, Math.max(0.001, t - (LOOP.last || t))), dt = Math.min(0.05, raw);
  LOOP.last = t; GAME.t += dt; GAME.dt = dt;
  LOOP.fpsAcc += dt; LOOP.fpsN++; if (LOOP.fpsAcc > 1) { LOOP.fps = LOOP.fpsN / LOOP.fpsAcc; LOOP.fpsAcc = 0; LOOP.fpsN = 0; }
  try {
    updateTimers(raw);
    if (typeof gameUpdate === 'function') gameUpdate(dt, GAME.t);
    updateDrops(dt);
    updateRoom(dt, GAME.t);
    updateRig(GAME.rig, dt, GAME.t);
    updatePartsFx(dt, GAME.t);
    updateParticles(dt);
    if (NAIL_SHARED) NAIL_SHARED.uTime.value = GAME.t;
    if (!GAME.no3d) renderFrame(dt, GAME.t);
  } catch (e) { console.error(e); if (!LOOP.errShown) { LOOP.errShown = true; if (TEST) showFatal('loop error', e.stack || e.message); } }
}
function devScene() {
  var q = {}; try { location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var a = kv.split('='); q[a[0]] = a[1] == null ? '1' : decodeURIComponent(a[1]); }); } catch (e) { }
  var hand = createHand({ skin: '#efc2a6' }); RENDER.scene.add(hand.group); addNailsToHand(hand);
  applyHandPose(hand, { curl: [-0.05, -0.16, -0.16, -0.16, -0.16] });
  placeHandInWorld(hand, false);
  GAME.hand = hand;
  var rig = createCustomerRig({ skin: '#efc2a6', hair: 'bob', hairCol: '#4a2e26', cloth: '#f3dfe6', lip: '#d9707e', iris: '#5a3a2a', earring: 'pearl', necklace: true });
  attachArm(rig, hand); GAME.rig = rig;
  buildEnvMap();
  camSet({ tgt: [0, 0.0, 0.06], dir: [0, Math.sin(1.05), Math.cos(1.05)], fit: [0.13, 0.27] }, true);
  if (q.view === 'face') camSet({ tgt: [0, 0.4, -0.66], dir: [0, 0.05, 1], dist: 0.75, fov: 34 }, true);
  if (q.view === 'room') camSet({ tgt: [0, 0.3, -0.6], dir: [0.2, 0.25, 1], dist: 2.0, fov: 50 }, true);
  if (q.view === 'nail') { var n = hand.nails[2]; var wp = n.mesh.localToWorld(V3(0, 0.002, (n.hm.zc + n.hm.zb) / 2)); camSet({ tgt: wp, dir: [0, 0.8, 0.6], fit: [0.03, 0.035] }, true); }
}
function boot() {
  SAVE = loadSave();
  setupPage();
  loadThree(function () {
    try {
      initRenderer();
      buildRoom(RENDER.scene, RENDER.Q);
      initParticles();
      setHandZone(0, RENDER.h);
      initUI(); initInput(); VOICE.init(); registerMixes(); applyInterior();
      var qs = location.search;
      if (TEST && /dev/.test(qs)) devScene();
      else if (TEST && /auto=free/.test(qs)) { audioUnlock(); beginFree({ skin: SKIN_TONES[1], nailLen: 2 }); }
      else if (TEST && /auto=practice/.test(qs)) { audioUnlock(); startPractice(); }
      else if (TEST && /auto=biz/.test(qs)) { audioUnlock(); SAVE.warned = true; SAVE.started = true; var dm = /day=(\d)/.exec(qs); startDay(dm ? +dm[1] : 1); }
      else if (TEST && /auto=title/.test(qs)) { audioUnlock(); showTitle(); }
      else showStart(showTitle);
      LOOP.still = TEST && /still/.test(location.search);
      if (LOOP.still) { RENDER.draw = function () { tick(performance.now()); return RENDER.frames; }; tick(performance.now()); }
      else requestAnimationFrame(tick);
      window.__ppReady = true;
    } catch (e) { console.error(e); showFatal('起動エラー', (e && (e.stack || e.message)) || String(e)); }
  });
}
function loadSave() {
  var s = lsGet('pp_save_v1', null) || {};
  s.settings = s.settings || {};
  var d = { quality: 'auto', assist: 'mid', tts: true, ttsRate: 1, bgm: 0.7, sfx: 0.85, voice: 1, scare: 'normal', subs: true };
  for (var k in d) if (s.settings[k] == null) s.settings[k] = d[k];
  return s;
}
if (TEST) window.__ppEval = function (c) { return eval(c); };
boot();


})();
