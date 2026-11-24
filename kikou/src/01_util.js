// ---- math / rng / storage helpers -------------------------------------------
var PI = Math.PI, TAU = Math.PI * 2;
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function damp(a, b, k, dt) { return lerp(a, b, 1 - Math.exp(-k * dt)); }
function angDiff(a, b) { var d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }
function dampAng(a, b, k, dt) { return a + angDiff(a, b) * (1 - Math.exp(-k * dt)); }
function dist2(ax, az, bx, bz) { var dx = ax - bx, dz = az - bz; return dx * dx + dz * dz; }
function now() { return performance.now() / 1000; }
function rnd(a, b) { return a + (b - a) * Math.random(); }
function rndi(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function chance(p) { return Math.random() < p; }
function fmt(n) { return Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

function makeRNG(seed) {
  var s = seed >>> 0 || 1;
  var r = function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.range = function (a, b) { return a + (b - a) * r(); };
  r.int = function (a, b) { return a + Math.floor(r() * (b - a + 1)); };
  r.pick = function (arr) { return arr[Math.floor(r() * arr.length)]; };
  r.chance = function (p) { return r() < p; };
  return r;
}
var WR = makeRNG(20261124); // seeded: the town looks the same every time

function hash2(x, y) { var h = x * 374761393 + y * 668265263; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) {
  var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  var a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

// ---- persistent save (all wrapped in try/catch) ----------------------------
var SAVE_KEY = 'kikou_sim3d_v1';
var SAVE = {
  totalKP: 0, bestDay: 0, days: 0, bestCombo: 0, arrests: 0, escapes: 0, talks: 0,
  zukan: {}, seenActs: {}, hat: 'none', hats: { none: 1 }, tutDone: 0, rankSeen: 0,
  settings: { bgm: 0.6, sfx: 0.9, sens: 1.0, quality: 'AUTO', invertY: false }
};
function loadSave() {
  try {
    var t = window.localStorage && localStorage.getItem(SAVE_KEY);
    if (t) {
      var o = JSON.parse(t);
      for (var k in o) if (k !== 'settings') SAVE[k] = o[k];
      if (o.settings) for (var s in o.settings) SAVE.settings[s] = o.settings[s];
    }
  } catch (e) {}
}
function writeSave() { try { if (window.localStorage) localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) {} }
function resetSave() {
  var st = SAVE.settings;
  SAVE = { totalKP: 0, bestDay: 0, days: 0, bestCombo: 0, arrests: 0, escapes: 0, talks: 0, zukan: {}, seenActs: {}, hat: 'none', hats: { none: 1 }, tutDone: 0, rankSeen: 0, settings: st };
  writeSave();
}

// ---- small DOM helpers -------------------------------------------------------
function el(tag, cls, html, parent) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
function onTap(e, fn) {
  e.classList.add('pe');
  e.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
  e.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); fn(ev); });
}
// button that fires on press (no click delay) — used for in-game action buttons
function onPress(e, down, up) {
  e.classList.add('pe');
  e.addEventListener('pointerdown', function (ev) {
    ev.stopPropagation(); ev.preventDefault();
    try { e.setPointerCapture(ev.pointerId); } catch (er) {}
    e.classList.add('on'); down(ev);
  }, { passive: false });
  var end = function (ev) { if (!e.classList.contains('on')) return; e.classList.remove('on'); if (up) up(ev); };
  e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end); e.addEventListener('lostpointercapture', end);
}

// scroll a list by dragging it (the page itself never scrolls, so lists are moved by hand,
// with a little momentum). A drag also swallows the click that would follow it.
function dragScroll(e, horiz) {
  var st = null, raf = 0;
  function pos(ev) { return horiz ? ev.clientX : ev.clientY; }
  function get() { return horiz ? e.scrollLeft : e.scrollTop; }
  function set(v) { if (horiz) e.scrollLeft = v; else e.scrollTop = v; }
  e.addEventListener('pointerdown', function (ev) {
    if (ev.target && /INPUT|SELECT/.test(ev.target.tagName)) return;
    cancelAnimationFrame(raf); st = { id: ev.pointerId, p: pos(ev), s: get(), moved: false, v: 0, lp: pos(ev), lt: performance.now() };
  });
  e.addEventListener('pointermove', function (ev) {
    if (!st || st.id !== ev.pointerId) return;
    var d = pos(ev) - st.p;
    if (!st.moved && Math.abs(d) > 7) { st.moved = true; try { e.setPointerCapture(ev.pointerId); } catch (er) {} }
    if (st.moved) { set(st.s - d); var t = performance.now(), dt = Math.max(1, t - st.lt); st.v = 0.6 * st.v + 0.4 * (pos(ev) - st.lp) / dt; st.lp = pos(ev); st.lt = t; ev.preventDefault(); }
  }, { passive: false });
  var end = function (ev) {
    if (!st || st.id !== ev.pointerId) return;
    var v = st.moved && performance.now() - st.lt < 80 ? st.v : 0, was = st.moved; st = null;
    if (was) { e._dragT = performance.now(); }
    if (Math.abs(v) > 0.15) { var last = performance.now(); (function glide() { var t = performance.now(), dt = t - last; last = t; set(get() - v * dt); v *= Math.pow(0.995, dt); if (Math.abs(v) > 0.03) raf = requestAnimationFrame(glide); })(); }
  };
  e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
  e.addEventListener('click', function (ev) { if (e._dragT && performance.now() - e._dragT < 350) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  if (horiz) e.addEventListener('wheel', function (ev) { e.scrollLeft += ev.deltaY || ev.deltaX; ev.preventDefault(); }, { passive: false });
}

// ---- timers driven by game time ------------------------------------------------
var TIMERS = [];
function after(sec, fn) { TIMERS.push({ t: sec, fn: fn }); }
function updateTimers(dt) {
  for (var i = TIMERS.length - 1; i >= 0; i--) {
    var tm = TIMERS[i]; tm.t -= dt;
    if (tm.t <= 0) { TIMERS.splice(i, 1); try { tm.fn(); } catch (e) { console.error(e); } }
  }
}
