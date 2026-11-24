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
