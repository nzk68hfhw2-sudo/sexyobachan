/* ============================================================
   起動：game.js を script タグで読み込むだけで、ここから画面が現れる
   ============================================================ */
// フォント（読み込めなくても、端末の明朝体・ゴシック体でそのまま遊べる）
function loadFonts() {
  if (!CONFIG.USE_WEB_FONT) return;
  try {
    var seen = {}, chars = '', i, k;
    var feed = function (s) { s = String(s); for (var j = 0; j < s.length; j++) { var ch = s.charAt(j); if (!seen[ch] && ch !== ' ' && ch !== '／') { seen[ch] = 1; chars += ch; } } };
    for (i = 0; i < CARDS.length; i++) { feed(CARDS[i][0]); feed(CARDS[i][1]); }
    for (k in TXT) if (TXT.hasOwnProperty(k)) feed(TXT[k] instanceof Array ? TXT[k].join('') : TXT[k]);
    for (i = 0; i < CONFIG.TITLES.length; i++) feed(CONFIG.TITLES[i].name);
    feed(CONFIG.TITLE_TOP + CONFIG.TITLE_CARDS + CONFIG.SUBTITLE + CONFIG.AUTHOR);
    feed('0123456789,+−-×—！？（）達成' + KANSUJI.join(''));
    var pre = D.createElement('link'); pre.rel = 'preconnect'; pre.href = 'https://fonts.gstatic.com'; pre.crossOrigin = 'anonymous';
    var ln = D.createElement('link'); ln.rel = 'stylesheet';
    ln.href = 'https://fonts.googleapis.com/css2?family=Yuji+Syuku&family=Zen+Maru+Gothic:wght@500;700&display=swap&text=' + encodeURIComponent(chars);
    (D.head || D.documentElement).appendChild(pre);
    (D.head || D.documentElement).appendChild(ln);
    var refit = function () { APP.fitCache = null; APP.L.ver = (APP.L.ver || 0) + 1; layout(); };
    if (D.fonts && D.fonts.addEventListener) D.fonts.addEventListener('loadingdone', refit);
    setTimeout(refit, 1500); setTimeout(refit, 4000);
  } catch (e) { }
}

function boot() {
  var root = D.getElementById('gk-root');
  if (root && root.getAttribute('data-gk-on')) return;   // 二重に読み込まれても1つだけ
  if (!root) {   // 入れ物が無ければ、画面いっぱいの入れ物を自分で作る
    root = D.createElement('div'); root.id = 'gk-root';
    root.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;';
    D.body.appendChild(root);
  } else {
    try { if (W.getComputedStyle(root).position === 'static') root.style.position = 'relative'; } catch (e) { }
    if (root.clientWidth < 200 || root.clientHeight < 200) {
      root.style.position = 'fixed'; root.style.left = '0'; root.style.top = '0'; root.style.right = '0'; root.style.bottom = '0';
    }
  }
  root.setAttribute('data-gk-on', '1');

  texBuild();
  buildApp(root);
  layout();
  loadFonts();
  auPrecompute();

  var app = APP.app;
  // 大きさが変わったら計算し直す
  W.addEventListener('resize', layout);
  W.addEventListener('orientationchange', function () { setTimeout(layout, 250); });
  if (W.ResizeObserver) { try { new ResizeObserver(function () { layout(); }).observe(app); } catch (e) { } }
  D.addEventListener('visibilitychange', onVisibility);

  // スタート（音は、最初に画面へ触れたあとでしか鳴らせないので、ここで準備する）
  APP.btnStart.addEventListener('click', startGame);
  var unlock = function () { if (AU.ctx) auResume(); };
  app.addEventListener('touchend', unlock); app.addEventListener('pointerup', unlock); app.addEventListener('click', unlock);

  // タップは指が触れた瞬間に
  onDown(APP.scrPlay, onPlayDown);

  // 拡大・スクロール・引っぱって更新を止める（結果の一覧だけは縦にスクロールできる）
  var ty0 = 0;
  app.addEventListener('touchstart', function (e) { if (e.touches.length === 1) ty0 = e.touches[0].clientY; }, { passive: true });
  app.addEventListener('touchmove', function (e) {
    var sc = APP.resScroll, t = e.target, inside = false;
    while (sc && t && t !== app) { if (t === sc) { inside = true; break; } t = t.parentNode; }
    if (inside && e.touches.length === 1) {
      var dy = e.touches[0].clientY - ty0, atTop = sc.scrollTop <= 0, atEnd = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1;
      if (!((atTop && dy > 0) || (atEnd && dy < 0))) return;   // 一覧の中は、端に着くまでは普通にスクロール
    }
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  var stop = function (e) { if (e.cancelable !== false) e.preventDefault(); };
  app.addEventListener('gesturestart', stop);
  app.addEventListener('dblclick', stop);
  app.addEventListener('contextmenu', stop);
  app.addEventListener('selectstart', stop);
  app.addEventListener('dragstart', stop);
}

if (D.body) boot(); else D.addEventListener('DOMContentLoaded', boot);
