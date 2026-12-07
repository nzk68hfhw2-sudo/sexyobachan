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
