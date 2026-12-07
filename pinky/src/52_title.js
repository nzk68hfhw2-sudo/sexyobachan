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
