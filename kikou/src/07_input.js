// ---- input: touch (stick + look drag + buttons), keyboard, mouse -----------------
var INPUT = {
  mx: 0, mz: 0, stickMag: 0, lookDX: 0, lookDY: 0, keys: {}, pressed: {}, jumpHeld: false,
  stick: null, look: null, enabled: false, pointerLocked: false, lastTouchTime: 0, stickEl: null
};
function press(a) { INPUT.pressed[a] = true; }
function consume(a) { var v = INPUT.pressed[a]; INPUT.pressed[a] = false; return !!v; }
function clearPressed() { INPUT.pressed = {}; INPUT.lookDX = 0; INPUT.lookDY = 0; }
function isTouchDevice() { return INPUT.lastTouchTime > 0 || ('ontouchstart' in window && navigator.maxTouchPoints > 0); }

function initInput() {
  var host = CANVAS_HOST;
  var stickEl = el('div', 'kk-stick', '<div class="knob"></div>', UI); stickEl.style.display = 'none';
  INPUT.stickEl = stickEl;
  host.addEventListener('pointerdown', function (e) {
    audioInit();
    if (!INPUT.enabled) return;
    if (e.pointerType === 'mouse') {
      if (!INPUT.pointerLocked) {
        INPUT.mdrag = { x: e.clientX, y: e.clientY };
        if (host.requestPointerLock && !isTouchDevice()) { try { var pr = host.requestPointerLock(); if (pr && pr.catch) pr.catch(function () {}); } catch (er) {} }
      } else if (e.button === 0) press('act');
      return;
    }
    INPUT.lastTouchTime = now();
    var w = RENDER.w;
    if (e.clientX < w * 0.45 && !INPUT.stick) {
      INPUT.stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY };
      stickEl.style.display = 'block'; stickEl.style.left = (e.clientX - 60) + 'px'; stickEl.style.top = (e.clientY - 60) + 'px';
      stickEl.firstChild.style.transform = 'translate(0px,0px)';
    } else if (!INPUT.look) {
      INPUT.look = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
    try { host.setPointerCapture(e.pointerId); } catch (er) {}
    e.preventDefault();
  }, { passive: false });
  host.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') {
      if (INPUT.pointerLocked && INPUT.enabled) { INPUT.lookDX += e.movementX || 0; INPUT.lookDY += e.movementY || 0; }
      else if (INPUT.mdrag && INPUT.enabled && (e.buttons & 1)) { INPUT.lookDX += (e.clientX - INPUT.mdrag.x) * 1.4; INPUT.lookDY += (e.clientY - INPUT.mdrag.y) * 1.4; INPUT.mdrag.x = e.clientX; INPUT.mdrag.y = e.clientY; }
      return;
    }
    var s = INPUT.stick;
    if (s && s.id === e.pointerId) {
      var dx = e.clientX - s.ox, dy = e.clientY - s.oy, d = Math.sqrt(dx * dx + dy * dy), R = 56;
      if (d > R * 1.5) { s.ox += dx * (1 - R * 1.5 / d); s.oy += dy * (1 - R * 1.5 / d); stickEl.style.left = (s.ox - 60) + 'px'; stickEl.style.top = (s.oy - 60) + 'px'; dx = e.clientX - s.ox; dy = e.clientY - s.oy; d = Math.sqrt(dx * dx + dy * dy); }
      var k = Math.min(1, d / R);
      INPUT.mx = d > 6 ? dx / d * k : 0; INPUT.mz = d > 6 ? dy / d * k : 0; INPUT.stickMag = d > 6 ? k : 0;
      var kx = Math.min(d, R) * (d ? dx / d : 0), ky = Math.min(d, R) * (d ? dy / d : 0);
      stickEl.firstChild.style.transform = 'translate(' + kx + 'px,' + ky + 'px)';
    }
    var l = INPUT.look;
    if (l && l.id === e.pointerId) { INPUT.lookDX += (e.clientX - l.x) * 1.7; INPUT.lookDY += (e.clientY - l.y) * 1.7; l.x = e.clientX; l.y = e.clientY; }
  });
  var end = function (e) {
    if (e.pointerType === 'mouse') INPUT.mdrag = null;
    if (INPUT.stick && INPUT.stick.id === e.pointerId) { INPUT.stick = null; INPUT.mx = INPUT.mz = 0; INPUT.stickMag = 0; stickEl.style.display = 'none'; }
    if (INPUT.look && INPUT.look.id === e.pointerId) INPUT.look = null;
  };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end); host.addEventListener('lostpointercapture', end);
  document.addEventListener('pointerlockchange', function () { INPUT.pointerLocked = document.pointerLockElement === host; });
  window.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    var k = e.key.toLowerCase();
    if (!INPUT.keys[k]) {
      audioInit();
      if (k === ' ') press('jump');
      if (k === 'e' || k === 'enter') press('interact');
      if (k === 'f') press('act');
      if (k === 'q') press('prev');
      if (k === 'r' || k === 'tab') press('next');
      if (k === 'escape' || k === 'p') press('pause');
      if (k >= '0' && k <= '9') press('slot' + k);
    }
    INPUT.keys[k] = true;
    if (['tab', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { INPUT.keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', function () { INPUT.keys = {}; INPUT.jumpHeld = false; });
}
function releaseStick() { INPUT.stick = null; INPUT.look = null; INPUT.mx = INPUT.mz = 0; INPUT.stickMag = 0; if (INPUT.stickEl) INPUT.stickEl.style.display = 'none'; }
function readMove() {
  var K = INPUT.keys, x = INPUT.mx, z = INPUT.mz;
  var kx = (K['d'] || K['arrowright'] ? 1 : 0) - (K['a'] || K['arrowleft'] ? 1 : 0);
  var kz = (K['s'] || K['arrowdown'] ? 1 : 0) - (K['w'] || K['arrowup'] ? 1 : 0);
  if (kx || kz) { var l = Math.sqrt(kx * kx + kz * kz); x = kx / l; z = kz / l; if (K['shift']) { x *= 0.45; z *= 0.45; } }
  return { x: x, z: z, mag: Math.min(1, Math.sqrt(x * x + z * z)), jumpHeld: !!(K[' '] || INPUT.jumpHeld) };
}
