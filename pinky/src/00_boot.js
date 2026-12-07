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
