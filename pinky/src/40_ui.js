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
