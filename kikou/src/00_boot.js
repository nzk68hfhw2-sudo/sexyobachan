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
  ROOT.addEventListener('touchmove', function (e) { if (!e.target.closest || !e.target.closest('.kk-scroll')) e.preventDefault(); }, { passive: false });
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
