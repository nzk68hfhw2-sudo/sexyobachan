/* ============================================================
   画面の組み立て（夜空・スタート・プレイ・結果の入れ物）と、大きさの計算
   ============================================================ */
var APP = { L: {} };
var STAR_SVG = '<svg class="gk-star" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0Q11.4 8.6 20 10Q11.4 11.4 10 20Q8.6 11.4 0 10Q8.6 8.6 10 0Z" fill="#caa24c"/></svg>';
var SND_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#f0d38a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M3.5 9.5h3.2L11.5 5.5v13L6.7 14.5H3.5Z" fill="#f0d38a"/>' +
  '<g class="gk-snd-on"><path d="M15 9.2q2 2.8 0 5.6M17.8 6.6q4 5.4 0 10.8"/></g>' +
  '<g class="gk-snd-off"><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></g></svg>';

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function yomiHTML(card) { return '<span><em>' + esc(card.l1.charAt(0)) + '</em>' + esc(card.l1.slice(1)) + '</span><span>' + esc(card.l2) + '</span>'; }

// 取り札を1枚つくる（場・取った札の山・結果の一覧で同じ形を使う）
function makeCard(card, cls) {
  var el = h('div', cls || 'gk-card'), inn = h('div', 'gk-card-in', el), fr = h('div', 'gk-card-fr', inn);
  inn.style.backgroundPosition = Math.floor(Math.random() * 180) + 'px ' + Math.floor(Math.random() * 180) + 'px';
  fr.innerHTML = artSVG(card.kana) + STAR_SVG;
  h('span', '', h('div', 'gk-kana', fr), card.kana);
  return el;
}
function makeButton(cls, label, parent) {
  var b = h('div', 'gk-btn ' + cls, parent);
  b.setAttribute('role', 'button');
  b._in = h('div', 'gk-btn-in', b, label);
  onDown(b, function () { if (!b._off) b.className += ' gk-down'; });
  var up = function () { b.className = b.className.replace(/ gk-down/g, ''); };
  b.addEventListener(HAS_PTR ? 'pointerup' : 'touchend', up);
  b.addEventListener(HAS_PTR ? 'pointerleave' : 'touchcancel', up);
  b.addEventListener('mouseup', up); b.addEventListener('mouseleave', up);
  return b;
}
function retrigger(el, cls) { // 同じ動きをもう一度最初から
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
}

function buildApp(root) {
  var st = D.createElement('style');
  st.setAttribute('data-gk', '1');
  st.textContent = buildCSS();
  (D.head || D.documentElement).appendChild(st);

  var app = APP.app = h('div', 'gk-app', root), k;
  for (k in TEX) if (TEX.hasOwnProperty(k)) app.style.setProperty('--gk-' + k, TEX[k] ? 'url(' + TEX[k] + ')' : 'none');

  // 夜空
  var sky = h('div', 'gk-sky', app);
  h('i', 'gk-sky-wave', sky); h('i', 'gk-st1', sky); h('i', 'gk-st2', sky); h('i', 'gk-st3', sky); h('i', 'gk-sky-glow', sky);

  var stage = APP.stage = h('div', 'gk-stage', app);
  // すやり霞（金）
  var kt = h('div', 'gk-kasumi gk-kasumi-t', stage), kb = h('div', 'gk-kasumi gk-kasumi-b', stage);
  var pills = [[kt, -10, 8, 58, 0], [kt, 22, 24, 70, -5], [kt, 58, 40, 56, -9], [kt, -8, 40, 30, -3],
  [kb, 44, 12, 70, -2], [kb, -14, 28, 66, -7], [kb, 30, 44, 50, -11], [kb, 78, 44, 40, -4]], i, b;
  for (i = 0; i < pills.length; i++) {
    b = h('b', '', pills[i][0]);
    b.style.cssText = 'left:' + pills[i][1] + '%;top:calc(var(--u)*' + pills[i][2] + ');width:' + pills[i][3] + '%;animation-delay:' + pills[i][4] + 's;background-position:' + (i * 37) + 'px ' + (i * 53) + 'px';
  }

  buildStart(stage);
  buildPlay(stage);
  APP.scrRes = h('div', 'gk-scr gk-result', stage);

  // 合図・終了の文字
  var ov = APP.over = h('div', 'gk-over', stage);
  APP.veil = h('div', 'gk-veil', ov);
  APP.allc = h('div', 'gk-allc gk-goldtext', ov, TXT.allClear);
  APP.cue = h('div', 'gk-cue', ov);
  APP.stop = h('div', 'gk-hanko gk-stop gk-kasure2', ov, TXT.stop);
  APP.stop.style.display = 'none'; APP.allc.style.display = 'none';
  APP.flash = h('div', 'gk-flash', stage);
  // 粒を描く canvas
  var cv = h('canvas', 'gk-fx', stage);
  try { FX.cv = cv; FX.g = cv.getContext('2d'); } catch (e) { FX.g = null; }
  // 音のオン／オフ
  var snd = APP.snd = h('div', 'gk-snd', stage);
  snd.setAttribute('role', 'button'); snd.setAttribute('aria-label', '音のオン・オフ');
  snd.innerHTML = SND_SVG;
  snd.addEventListener('click', function () {
    var m = !AU.muted;
    if (!m) auInit();
    auMute(m);
    snd.classList.toggle('gk-muted', m); retrigger(snd, 'gk-tap');
    if (!m) SFX.btn();
  });
}

function buildStart(stage) {
  var s = APP.scrStart = h('div', 'gk-scr gk-start gk-on', stage), i, t;
  h('div', 'gk-sub', s, CONFIG.SUBTITLE);
  var tb = h('div', 'gk-titlebox', s);
  h('div', 'gk-t1 gk-fude gk-goldtext', tb, CONFIG.TITLE_TOP);
  var t2 = h('div', 'gk-t2', tb), orb = h('div', 'gk-orbit', t2), chars = Array.from ? Array.from(CONFIG.TITLE_CARDS) : CONFIG.TITLE_CARDS.split('');
  h('i', '', orb); h('b', '', orb);
  for (i = 0; i < chars.length; i++) {
    t = h('div', 'gk-tc', t2);
    var inn = h('div', 'gk-card-in', t);
    inn.style.backgroundPosition = (i * 61) + 'px ' + (i * 97) + 'px';
    h('div', 'gk-card-fr', inn);
    h('b', '', t, chars[i]);
    h('u', '', t);
  }
  var r = h('div', 'gk-rules gk-washi', s);
  h('div', 'gk-rules-h gk-fude', r, TXT.rulesHead);
  for (i = 0; i < TXT.rules.length; i++) {
    t = h('div', 'gk-rule', r);
    h('i', '', t, kansuji(i + 1));
    h('span', '', t, TXT.rules[i]);
  }
  APP.btnStart = makeButton('gk-btn-start', TXT.start, s);
  h('div', 'gk-author', s, CONFIG.AUTHOR);
}

function buildPlay(stage) {
  var s = APP.scrPlay = h('div', 'gk-scr gk-play', stage), i, d;
  var hud = APP.hud = h('div', 'gk-hud', s);
  var tm = APP.time = h('div', 'gk-time', hud);
  APP.timeN = h('span', 'gk-time-n', tm, String(CONFIG.TIME_LIMIT_SEC));
  h('span', 'gk-time-u', tm, TXT.sec);
  var mo = h('div', 'gk-money', hud);
  h('div', 'gk-lbl', mo, TXT.money);
  var odo = APP.odo = h('div', 'gk-odo', mo);
  APP.odoCols = [];
  for (i = 0; i < 5; i++) {
    var col = h('span', 'gk-odo-col', odo), stp = h('span', 'gk-odo-st', col);
    for (d = 0; d < 10; d++) h('i', '', stp, String(d));
    APP.odoCols.push({ col: col, st: stp });
    if (i === 1) APP.odoComma = h('span', 'gk-odo-cm', odo, ',');
  }
  h('span', 'gk-odo-en', odo, TXT.en);
  var lf = APP.left = h('div', 'gk-left', hud);
  h('div', 'gk-lbl', lf, TXT.left);
  var lr = h('div', 'gk-left-r', lf);
  APP.leftN = h('span', 'gk-left-n', lr, String(CONFIG.CARD_COUNT));
  h('span', 'gk-left-u', lr, TXT.mai);
  APP.gauge = h('b', '', h('div', 'gk-gauge', hud));

  var y = APP.yomi = h('div', 'gk-yomi gk-washi', s);
  h('div', 'gk-yomi-fr', y);
  APP.yomiIn = h('div', 'gk-yomi-in', y);
  APP.meas = h('div', 'gk-yomi-meas', s);

  var f = APP.field = h('div', 'gk-field', s);
  APP.tatami = h('div', 'gk-tatami', f);
  APP.lockv = h('div', 'gk-lockv', APP.tatami);

  var tr = APP.tray = h('div', 'gk-tray', s);
  h('div', 'gk-tray-bg', tr);
  h('div', 'gk-tray-l', tr, TXT.pile);
  odoSet(0);
}

// お年玉の数字（くるくる回って変わる）
function odoSet(v) {
  var len = String(v).length, i, place, digit;
  for (i = 0; i < 5; i++) {
    place = 4 - i; digit = Math.floor(v / Math.pow(10, place)) % 10;
    APP.odoCols[i].col.classList.toggle('gk-off', place >= len);
    APP.odoCols[i].st.style.transform = 'translateY(-' + (digit * 10) + '%)';
  }
  APP.odoComma.classList.toggle('gk-off', v < 1000);
}

// 読み札の文字の大きさ（必ず2行に収まるように、長さに合わせて決める）
function yomiSize(card) {
  var L = APP.L, key = L.ver + ':' + card.kana;
  if (APP.fitCache && APP.fitCache[key]) return APP.fitCache[key];
  APP.meas.innerHTML = yomiHTML(card);
  var sp = APP.meas.children, w = Math.max(sp[0].offsetWidth, sp[1].offsetWidth) || 2000;
  var size = Math.min(L.yomiMax, 100 * L.yomiAvail / w, L.yomiHmax);
  size = Math.floor(size * 10) / 10;
  if (!APP.fitCache) APP.fitCache = {};
  APP.fitCache[key] = size;
  return size;
}

// 大きさの計算：使える横幅と縦幅の両方から、札の大きさを決める
function layout() {
  var app = APP.app, aw = app.clientWidth, ah = app.clientHeight;
  if (!aw || !ah) return;
  var st = APP.stage, L = APP.L, sw = Math.min(aw, Math.max(Math.round(ah * 0.64), Math.min(aw, 300)));
  st.style.width = sw + 'px'; st.style.left = Math.round((aw - sw) / 2) + 'px';
  var sh = st.clientHeight || ah;
  var u = Math.min(sw / 390, sh / 700);
  var cols = CONFIG.COLUMNS, rows = Math.ceil(CONFIG.CARD_COUNT / cols);
  var hudh = Math.round(52 * u), m = Math.round(6 * u), side = Math.round(6 * u), heri = Math.round(9 * u), pad = Math.round(6 * u), gap = Math.round(6 * u);
  var yomih = Math.round(clamp(sh * 0.135, 80 * u, 122 * u));
  var cw = Math.floor((sw - 2 * side - 2 * heri - 2 * pad - (cols - 1) * gap) / cols);
  var availH = sh - hudh - yomih - 4 * m;
  var chMax = Math.floor((availH - 2 * heri - 2 * pad - (rows - 1) * gap) / rows);
  var ch = Math.min(Math.round(cw / 0.70), chMax);
  if (ch < cw / 0.86) cw = Math.floor(ch * 0.86);
  var fw = cols * cw + (cols - 1) * gap + 2 * pad + 2 * heri, fh = rows * ch + (rows - 1) * gap + 2 * pad + 2 * heri;
  var spare = availH - fh, tray = spare >= 62 * u, trayh = 0, mw = 0, mh = 0;
  if (tray) { trayh = Math.round(Math.min(spare - m, 104 * u)); mh = Math.round(trayh - 16 * u); mw = Math.round(mh * cw / ch); }
  var innerW = 0.832 * cw, innerH = ch - 0.168 * cw, aw2 = Math.floor(Math.min(innerW - 0.02 * cw, innerH - 0.47 * cw * 0.8));
  L.ver = (L.ver || 0) + 1;
  L.u = u; L.sw = sw; L.sh = sh; L.cw = cw; L.ch = ch; L.gap = gap; L.pad = pad; L.heri = heri; L.cols = cols; L.rows = rows; L.tray = tray; L.mw = mw; L.mh = mh; L.trayh = trayh;
  L.yomiAvail = sw - 2 * side - 2 * 11 * u - 2 * 10 * u; L.yomiMax = 23.5 * u; L.yomiHmax = (yomih - 14 * u) / 3.2;
  var set = function (k, v) { st.style.setProperty(k, v); };
  set('--u', u + 'px'); app.style.setProperty('--u', u + 'px');
  set('--cw', cw + 'px'); set('--ch', ch + 'px'); set('--aw', aw2 + 'px');
  set('--hudh', hudh + 'px'); set('--yomih', yomih + 'px'); set('--m', m + 'px'); set('--side', side + 'px');
  set('--fw', fw + 'px'); set('--fh', fh + 'px'); set('--heri', heri + 'px');
  set('--mw', mw + 'px'); set('--mh', mh + 'px'); set('--maw', Math.floor(aw2 * (mw / cw || 0)) + 'px'); set('--trayh', trayh + 'px');
  set('--lock', CONFIG.MISS_LOCK_SEC + 's');
  APP.tray.classList.toggle('gk-on', tray);
  APP.snd.style.top = Math.round((hudh - 36 * u) / 2) + 'px';
  fxResize(sw, sh);
  layoutCards();
  if (G.cur && APP.yomiIn.firstChild) APP.yomiIn.style.fontSize = yomiSize(G.cur) + 'px';
}
function slotPos(i) {
  var L = APP.L;
  return { x: L.pad + (i % L.cols) * (L.cw + L.gap), y: L.pad + Math.floor(i / L.cols) * (L.ch + L.gap) };
}
function miniPos(k) { // 取った札の山：右から左へ、少しずつ重ねて並べる
  var L = APP.L, tw = APP.tray.clientWidth, th = APP.tray.clientHeight, n = CONFIG.CARD_COUNT;
  var x0 = tw - L.mw - 12 * L.u, x1 = 30 * L.u, step = n > 1 ? Math.min(L.mw * 0.66, (x0 - x1) / (n - 1)) : 0;
  return { x: x0 - k * step, y: (th - L.mh) / 2 };
}
function layoutCards() {
  var i, c, p;
  if (!G.cards) return;
  for (i = 0; i < G.cards.length; i++) {
    c = G.cards[i];
    if (c.el && !c.taken) { p = slotPos(c.slot); c.el.style.left = p.x + 'px'; c.el.style.top = p.y + 'px'; }
    if (c.mini) { p = miniPos(c.order); c.mini.style.left = p.x + 'px'; c.mini.style.top = p.y + 'px'; }
  }
}
function showScreen(el, on) {
  if (on) { el.classList.add('gk-on'); retrigger(el, 'gk-fadein'); }
  else { el.classList.remove('gk-on'); el.classList.remove('gk-fadein'); }
}
// 舞台の左上を原点にした、要素の位置
function relRect(el) {
  var a = el.getBoundingClientRect(), b = APP.stage.getBoundingClientRect();
  return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, cx: a.left - b.left + a.width / 2, cy: a.top - b.top + a.height / 2 };
}
