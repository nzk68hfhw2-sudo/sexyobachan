// Renderer, camera rig, adaptive quality, pointer input, thumbnails
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, lerp, ease, damp } from './util.js';

export const G = {
  root: null, canvasHost: null, renderer: null, scene: null, camera: null, env: null,
  w: 1, h: 1, dpr: 1, quality: 0, time: 0, dt: 0.016, frame: 0,
  uiTop: 0, uiBottom: 0, sun: null, hemi: null, paused: false,
  lowPower: false,
  // ---- demand-driven rendering (the loop in main.js draws every frame only while something moves) ----
  // animating: set to true by any update() that moved something this frame (cleared by the loop every frame)
  // wake(sec): ask for full-rate drawing for a while, even under a panel;  invalidate(): draw the next frame for sure
  animating: false, wakeT: 0, dirty: true, lost: false, level: 0,
  wake(sec = 0.5) { if (sec > this.wakeT) this.wakeT = sec; },
  invalidate() { this.dirty = true; },
};

// Manual presets ("quality" in the save file is an index into this list: keep the order).
// shadow 0 = shadows really switched off, which needs other shader programs: only ever applied from the settings panel.
const QUALITY = [
  { dpr: 2.0, shadow: 2048, rate: 1 },
  { dpr: 1.5, shadow: 1024, rate: 1 },
  { dpr: 1.25, shadow: 1024, rate: 1 },
  { dpr: 1.0, shadow: 0, rate: 0 },
  { dpr: 0.8, shadow: 0, rate: 0 },
];
// Automatic ladder. Steps 0-6 are cheap: none of them changes a shader program, so nothing is recompiled.
//   dpr    upper limit of the render resolution scale (first thing to go)
//   rate   shadow map refresh: 1 = every frame, 2 = every other frame, 0 = shadows faded out and no shadow pass at all
// The last step switches shadows off for real (the lit shaders then skip the shadow lookups). That needs other shader
// programs, so it is only taken - in either direction - while a panel covers the scene and no finger is down.
// A device starts at G.quality (0 desktop, 1 phone / tablet) and never climbs above that.
const LADDER = [
  { dpr: 2.0, shadow: 2048, rate: 1 },
  { dpr: 1.5, shadow: 1024, rate: 1 },
  { dpr: 1.25, shadow: 1024, rate: 1 },
  { dpr: 1.0, shadow: 1024, rate: 1 },
  { dpr: 1.0, shadow: 1024, rate: 2 },
  { dpr: 1.0, shadow: 1024, rate: 0 },
  { dpr: 0.8, shadow: 1024, rate: 0 },
  { dpr: 0.8, shadow: 0, rate: 0 },
];
let cfg = LADDER[0], shadowTick = 0, compiling = 0;
export const gl = { onLost: null, onRestored: null }; // context events, handled in main.js

function makeRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xffe6ee, 1);
  const cv = renderer.domElement;
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none;outline:none;-webkit-tap-highlight-color:transparent;';
  // three.js re-creates its own GL state on restore (its listeners were added first); ours rebuild what only lived on the GPU
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (G.renderer === renderer && gl.onLost) gl.onLost(); }, false);
  cv.addEventListener('webglcontextrestored', () => { if (G.renderer === renderer && gl.onRestored) gl.onRestored(); }, false);
  return renderer;
}
// image based lighting from a generated room (no HDR file). Lives only on the GPU: rebuilt after a context loss.
function buildEnv() {
  const old = G.envRT, pm = new THREE.PMREMGenerator(G.renderer), room = new RoomEnvironment();
  G.envRT = pm.fromScene(room, 0.03); G.env = G.envRT.texture;
  pm.dispose(); if (room.dispose) room.dispose();
  G.scene.environment = G.env; if (photo) photo.scene.environment = G.env;
  if (old) old.dispose();
}
export function initRenderer(host) {
  G.canvasHost = host;
  const renderer = makeRenderer();
  host.appendChild(renderer.domElement);
  G.renderer = renderer;
  G.scene = new THREE.Scene();
  G.scene.background = new THREE.Color(0xffe6ee);
  G.camera = new THREE.PerspectiveCamera(38, 1, 0.05, 40);
  buildEnv();
  G.scene.environmentIntensity = 0.5;

  G.hemi = new THREE.HemisphereLight(0xfff4f8, 0xffc9d6, 0.62);
  G.scene.add(G.hemi);
  const sun = new THREE.DirectionalLight(0xfff1dd, 2.7);
  sun.castShadow = true;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4;
  G.sun = sun; G.scene.add(sun); G.scene.add(sun.target);
  G.sunDir = new THREE.Vector3(-0.45, 1.0, -0.55).normalize(); // direction from target to light (over the staff's left shoulder)

  const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1);
  G.mobile = mobile;
  G.quality = mobile ? 1 : 0;
  applyQuality();
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 250));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  return renderer;
}
// After a context loss the browser may give the context back (three.js then starts from an empty GL state), or a brand
// new renderer replaces the dead one (fresh = true). Either way: put back everything that existed only on the GPU.
// Geometry, canvas textures and shader programs are re-created by three.js on demand from the data kept in memory.
export function reviveRenderer(fresh) {
  if (fresh) {
    const old = G.renderer, r = makeRenderer(); // throws when no context can be created: the caller offers another try
    G.renderer = r;
    if (old.domElement.parentNode) old.domElement.parentNode.replaceChild(r.domElement, old.domElement); else G.canvasHost.appendChild(r.domElement);
    try { if (!old.getContext().isContextLost()) old.forceContextLoss(); old.dispose(); } catch (e) { /* it is dead anyway */ }
    bindInput(r.domElement);
  }
  const r = G.renderer;
  r.setClearColor(0xffe6ee, 1);
  // (dropped, not disposed: their GL objects went with the old context)
  G.scene.traverse((o) => { if (o.isLight && o.shadow && o.shadow.map) o.shadow.map = null; });
  if (photo) photo.rts = {};
  G.envRT = null; buildEnv();
  r.shadowMap.enabled = cfg.shadow > 0; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.setPixelRatio(G.dpr); r.setSize(G.w, G.h, false); r.setRenderTarget(null);
  shadowTick = 0; holdQualityMonitor(3); G.dirty = true;
}
// Compile every shader program of the scene now. Where the browser can compile in the background the returned promise
// resolves when they are ready and nothing blocks; frameReady() is false meanwhile, so the loop keeps the last picture.
export function precompile() {
  const r = G.renderer, id = ++compiling;
  const done = () => { if (compiling === id) { compiling = 0; G.dirty = true; } };
  if (!parallelCompile()) { try { r.compile(G.scene, G.camera); } catch (e) { /* the next frame compiles what is missing */ } done(); return Promise.resolve(); }
  let p;
  try { p = r.compileAsync(G.scene, G.camera); } catch (e) { done(); return Promise.resolve(); }
  setTimeout(done, 4000); // never wait for ever
  return p.then(done, done);
}
// can this browser compile shader programs in the background?
export function parallelCompile() { try { return G.renderer.extensions.has('KHR_parallel_shader_compile'); } catch (e) { return false; } }
export function frameReady() { return !compiling && !G.lost; }

// Applies the manual preset (settings panel) or, on automatic, starts again from the top of the ladder.
export function applyQuality() {
  mon.pend = 0;
  if (!G.lockQuality) { G.level = G.quality; mon.slow = 0; mon.good = 0; mon.trial = 0; mon.warm = Math.max(mon.warm, 1.5); }
  applyCfg(G.lockQuality ? QUALITY[G.quality] : LADDER[G.level]);
}
function applyCfg(q) {
  const r = G.renderer, sun = G.sun, was = cfg; cfg = q;
  const dpr = Math.min(window.devicePixelRatio || 1, q.dpr);
  if (dpr !== G.dpr || r.getPixelRatio() !== dpr) { G.dpr = dpr; r.setPixelRatio(dpr); } // (re-allocates the drawing buffer: one cheap step)
  const on = q.shadow > 0;
  if (sun) {
    if (on && sun.shadow.mapSize.x !== q.shadow) { sun.shadow.mapSize.set(q.shadow, q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } shadowTick = 0; }
    if (r.shadowMap.enabled !== on || sun.castShadow !== on) {
      // shadows really on / off: every lit material gets another program. This only happens while a panel covers the
      // scene (settings panel, or the last step of the automatic ladder waiting for one), and the programs are compiled
      // ahead of the next frame - in the background where the browser can - instead of stalling inside it.
      r.shadowMap.enabled = on; sun.castShadow = on;
      if (on) { sun.shadow.intensity = q.rate ? 1 : 0; shadowTick = 0; }
      if (G.scene) { G.scene.traverse((o) => { if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => (m.needsUpdate = true)); } }); if (G.frame > 0) precompile(); }
    }
  }
  if (was.rate !== q.rate) shadowTick = 0;
  G.dirty = true;
}
// Called right before each drawn frame: shadow fade and shadow map refresh rate (no program changes involved).
export function prepareFrame(dt) {
  const sm = G.renderer.shadowMap, sh = G.sun.shadow;
  if (!sm.enabled) return;
  const target = cfg.rate > 0 ? 1 : 0;
  if (sh.intensity !== target) sh.intensity = target > sh.intensity ? Math.min(target, sh.intensity + dt / 0.4) : Math.max(target, sh.intensity - dt / 0.4);
  sm.autoUpdate = false;
  sm.needsUpdate = sh.intensity > 0 && (cfg.rate <= 1 || sh.intensity < 1 || shadowTick % cfg.rate === 0 || !sh.map);
  shadowTick++;
}

export function resize() {
  const host = G.canvasHost; if (!host) return;
  const w = Math.max(1, host.clientWidth || window.innerWidth), h = Math.max(1, host.clientHeight || window.innerHeight);
  G.w = w; G.h = h;
  G.renderer.setSize(w, h, false);
  G.camera.aspect = w / h;
  rig.dirty = true; G.dirty = true;
  if (G.onResize) G.onResize(w, h);
}

// ---- adaptive quality: watch frame time, step down when slow, climb back when it has been smooth for a while ---------
// Only animation frames drawn back to back are measured (frames skipped on purpose while idle say nothing; if even the
// reduced idle rate cannot be held, the frames come back to back again and count as slow).
//   down: 2 windows of 1.5 s in a row slower than 44 fps
//   up:   mon.need seconds (8 at first) faster than 55 fps and no finger down -> one step up on trial; if the first second
//         after it is slower than 50 fps, or it has to step down again within 15 s, the step is taken back and the wait
//         before the next try doubles (up to 2 min); a step that holds for 30 s halves it again. So it cannot oscillate.
//   a step that needs other shader programs (the last one) is only noted (mon.pend) and taken by qualityCovered().
const mon = { acc: 0, n: 0, slow: 0, good: 0, warm: 3, need: 8, trial: 0, tAcc: 0, tN: 0, sinceUp: 1e9, pend: 0 };
const sameCfg = (a, b) => Math.min(window.devicePixelRatio || 1, a.dpr) === Math.min(window.devicePixelRatio || 1, b.dpr) && a.shadow === b.shadow && a.rate === b.rate;
const heavy = (a, b) => (a.shadow > 0) !== (b.shadow > 0);
function step(dir, covered) { // +1 = lighter, -1 = nicer; levels that change nothing on this screen are skipped
  let l = G.level;
  do { l += dir; } while (l > G.quality && l < LADDER.length - 1 && sameCfg(LADDER[l], cfg));
  if (l < G.quality || l > LADDER.length - 1 || sameCfg(LADDER[l], cfg)) return false;
  if (heavy(LADDER[l], cfg) && !covered) { mon.pend = dir; return false; }
  mon.pend = 0; G.level = l; applyCfg(LADDER[l]); return true;
}
const startTrial = () => { mon.warm = 0.4; mon.trial = 1; mon.tAcc = 0; mon.tN = 0; mon.sinceUp = 0; };
function stepDown(failedTrial) {
  if (failedTrial || mon.sinceUp < 15) mon.need = Math.min(120, mon.need * 2);
  mon.slow = 0; mon.good = 0; mon.trial = 0; mon.acc = 0; mon.n = 0; mon.warm = 1; mon.sinceUp = 1e9;
  step(1);
}
// main loop: a panel covers the scene and no finger is down - the moment for a step that recompiles shaders
export function qualityCovered() {
  if (!mon.pend || G.lockQuality || compiling) return;
  if (step(mon.pend, true) && G.level < LADDER.length - 1) startTrial(); // (the trial second starts counting when the scene is drawn again)
}
export function monitorFrame(dt, steady = true) {
  if (document.hidden || G.paused || G.lockQuality) return;
  if (dt > 1) return; // tab switch / long stall: says nothing
  if (!steady) { mon.acc = 0; mon.n = 0; mon.tAcc = 0; mon.tN = 0; return; } // frames skipped on purpose: start the window again
  if (mon.warm > 0) { mon.warm -= dt; return; }
  mon.sinceUp += dt;
  if (mon.sinceUp > 30 && mon.sinceUp < 1e8) { mon.need = Math.max(8, mon.need / 2); mon.sinceUp = 1e9; }
  if (mon.trial > 0) {
    mon.trial -= dt; mon.tAcc += dt; mon.tN++;
    if (mon.trial <= 0 && mon.tAcc / mon.tN > 1 / 50) { stepDown(true); return; }
  }
  mon.acc += dt; mon.n++;
  if (mon.acc < 1.5) return;
  const avg = mon.acc / mon.n; mon.acc = 0; mon.n = 0;
  if (avg > 1 / 44) { mon.good = 0; if (mon.pend < 0) mon.pend = 0; if (++mon.slow >= 2) stepDown(false); return; }
  mon.slow = Math.max(0, mon.slow - 1);
  mon.good = avg < 1 / 55 ? mon.good + 1.5 : 0;
  if (mon.good > 0 && mon.pend > 0) mon.pend = 0; // fast enough after all
  if (mon.good >= mon.need && G.level > G.quality && !input.down) {
    mon.good = 0;
    if (step(-1)) startTrial();
  }
}
export function holdQualityMonitor(sec) { mon.warm = Math.max(mon.warm, sec); }
export function forceLevel(l) { G.level = Math.max(G.quality, Math.min(LADDER.length - 1, l)); applyCfg(LADDER[G.level]); mon.slow = 0; mon.good = 0; mon.trial = 0; mon.pend = 0; } // tests only (debug build)
export function qualityInfo() { return { level: G.level, manual: !!G.lockQuality, dpr: G.dpr, shadow: G.renderer.shadowMap.enabled ? cfg.shadow : 0, rate: cfg.rate, need: mon.need, pending: mon.pend }; }

// ---- camera rig ------------------------------------------------------------
// pose: { t:[x,y,z] look target, d:[x,y,z] direction target->camera, w: half width to fit, h: half height to fit, fov, s: shadow half extent }
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
export const rig = {
  cur: { t: new THREE.Vector3(0, 1, 0), d: new THREE.Vector3(0, 0.3, -1).normalize(), w: 1, h: 1, fov: 38, s: 3 },
  from: null, to: null, k: 1, dur: 1, dirty: true, shake: 0, sway: 1, orbit: 0, name: '', ox: 0, // ox: the picture slides this many px to the left (a panel stands at the right)
  poses: {},
  go(name, dur = 0.8, override) {
    const p = typeof name === 'string' ? this.poses[name] : name; if (!p) return;
    this.name = typeof name === 'string' ? name : (p.name || '');
    const to = { t: V(p.t), d: V(p.d).normalize(), w: p.w, h: p.h, fov: p.fov || 38, s: p.s || 1.6 };
    if (override) Object.assign(to, override);
    if (dur <= 0) { this.cur = to; this.to = null; this.k = 1; this.dirty = true; return; }
    this.from = { t: this.cur.t.clone(), d: this.cur.d.clone(), w: this.cur.w, h: this.cur.h, fov: this.cur.fov, s: this.cur.s };
    this.to = to; this.k = 0; this.dur = dur;
  },
  update(dt, time) {
    if (this.to) {
      this.k = Math.min(1, this.k + dt / this.dur);
      const e = ease.inOut(this.k), a = this.from, b = this.to, c = this.cur;
      c.t.lerpVectors(a.t, b.t, e); c.d.lerpVectors(a.d, b.d, e).normalize();
      c.w = lerp(a.w, b.w, e); c.h = lerp(a.h, b.h, e); c.fov = lerp(a.fov, b.fov, e); c.s = lerp(a.s, b.s, e);
      if (this.k >= 1) this.to = null;
    }
    const cam = G.camera, c = this.cur;
    const free = clamp((G.h - G.uiTop - G.uiBottom) / G.h, 0.3, 1);
    cam.fov = c.fov; cam.aspect = G.w / G.h;
    const tan = Math.tan((c.fov * Math.PI) / 360);
    const dist = Math.max(c.h / (tan * free), c.w / (tan * cam.aspect));
    const dir = tmpV.copy(c.d);
    if (this.orbit) { const a = Math.sin(time * 0.13) * this.orbit; dir.applyAxisAngle(UP, a); }
    const sw = this.sway * 0.004 * dist;
    cam.position.copy(c.t).addScaledVector(dir, dist);
    cam.position.x += Math.sin(time * 0.7) * sw; cam.position.y += Math.sin(time * 0.9 + 1) * sw * 0.7;
    if (this.shake > 0.0005) { cam.position.x += (Math.random() - 0.5) * this.shake; cam.position.y += (Math.random() - 0.5) * this.shake; this.shake = damp(this.shake, 0, 9, dt); }
    cam.lookAt(c.t);
    const shift = (G.uiTop - G.uiBottom) / 2;
    cam.setViewOffset(G.w, G.h, this.ox, -shift, G.w, G.h);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(); // picking must not depend on whether this frame gets drawn
    // shadow frustum follows the look target
    const sun = G.sun;
    if (sun) {
      sun.target.position.copy(c.t); sun.position.copy(c.t).addScaledVector(G.sunDir, 6);
      const sc = sun.shadow.camera, s = c.s;
      if (Math.abs(sc.right - s) > 0.01) { sc.left = -s; sc.right = s; sc.top = s; sc.bottom = -s; sc.near = 0.5; sc.far = 14; sc.updateProjectionMatrix(); }
    }
  },
  get moving() { return !!this.to; },
};
const tmpV = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

// ---- pointer input ---------------------------------------------------------
export const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
export function setRay(x, y) { ndc.set((x / G.w) * 2 - 1, -(y / G.h) * 2 + 1); ray.setFromCamera(ndc, G.camera); return ray; }
export function rayPlane(x, y, plane, out) { setRay(x, y); return ray.ray.intersectPlane(plane, out); }
export function rayHit(x, y, objects, recursive = true) { setRay(x, y); const h = ray.intersectObjects(objects, recursive); return h.length ? h[0] : null; }
export function toScreen(v3, out = {}) { tmpV.copy(v3).project(G.camera); out.x = (tmpV.x * 0.5 + 0.5) * G.w; out.y = (-tmpV.y * 0.5 + 0.5) * G.h; out.behind = tmpV.z > 1; return out; }
export function panOf(xpx) { return clamp((xpx / G.w) * 2 - 1, -1, 1) * 0.7; }
export function panOfWorld(v3) { return panOf(toScreen(v3).x); }

// last: time (performance.now) of the latest finger / mouse button / key activity anywhere on the page
export const input = { handler: null, id: null, x: 0, y: 0, down: false, enabled: true, last: 0 };
function bindInput(cv) {
  input.id = null; input.down = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() / 1000, shift: e.shiftKey }; };
  cv.addEventListener('pointerdown', (e) => {
    if (input.id !== null || !input.enabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    input.id = e.pointerId; input.down = true; input.last = performance.now();
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    const p = pos(e); input.x = p.x; input.y = p.y;
    if (G.onAnyDown) G.onAnyDown();
    if (input.handler && input.handler.down) input.handler.down(p);
    e.preventDefault();
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== input.id) { if (input.id === null && e.pointerType === 'mouse' && input.handler && input.handler.hover) { input.handler.hover(pos(e)); G.dirty = true; } return; }
    const p = pos(e); input.x = p.x; input.y = p.y; input.last = performance.now();
    if (input.handler && input.handler.move) input.handler.move(p);
    e.preventDefault();
  });
  const end = (e) => {
    if (e.pointerId !== input.id) return;
    input.id = null; input.down = false; input.last = performance.now();
    const p = pos(e);
    if (input.handler && input.handler.up) input.handler.up(p);
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  cv.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
}
export function initInput() {
  bindInput(G.renderer.domElement);
  // iOS: stop page gestures (pinch / double-tap zoom / rubber band)
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
  // any tap / click / key anywhere (buttons, trays, panels) counts as activity for the render loop
  const touch = () => { input.last = performance.now(); };
  for (const ev of ['pointerdown', 'pointerup', 'keydown', 'wheel']) window.addEventListener(ev, touch, { passive: true, capture: true });
}

// ---- thumbnails (icons / picture-book photos) -------------------------------
let photo = null;
function photoSetup() {
  if (photo) return photo;
  const scene = new THREE.Scene();
  scene.environment = G.env; scene.environmentIntensity = 0.9;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xffd6e0, 1.5));
  const key = new THREE.DirectionalLight(0xfff4e6, 2.6); key.position.set(-1.2, 2.2, 2.4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfeaff, 1.0); rim.position.set(1.5, 1.0, -2); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(24, 1, 0.01, 20);
  photo = { scene, cam, rts: {}, holder: new THREE.Group(), box: new THREE.Box3(), v: new THREE.Vector3(), c: new THREE.Vector3(), bg: new THREE.Color() };
  scene.add(photo.holder);
  return photo;
}
const COLS = 4, ROWS = 2, SS = 2; // cells of the shared render target; each cell is drawn at SS x SS the size and averaged down
// Thumbnails are drawn into the cells of ONE render target and read back ONCE (a read-back stalls the GPU pipeline, so
// up to COLS * ROWS of them share one):  const b = snapshotBatch(96); b.add(obj, opts); ...; const canvases = b.end();
// opts: bg (hex or null for transparent), yaw, pitch, margin, box (THREE.Box3 override), detach
function photoTarget(P, size, many) {
  const key = size + (many ? 'm' : 's'), cell = size * SS;
  let rt = P.rts[key];
  if (!rt) { rt = P.rts[key] = new THREE.WebGLRenderTarget(many ? COLS * cell : cell, many ? ROWS * cell : cell, { type: THREE.UnsignedByteType }); rt.texture.colorSpace = THREE.SRGBColorSpace; rt.scissorTest = true; }
  return rt;
}
// Starts compiling the shader programs these objects need as thumbnails and resolves when they are ready - in the
// background where the browser can (KHR_parallel_shader_compile), so that drawing them afterwards does not stall.
export function snapshotWarm(objs, size = 128) {
  if (G.lost) return Promise.reject(new Error('no GL context'));
  if (!parallelCompile()) return Promise.resolve(); // would only block here instead of at the draw
  const P = photoSetup(), r = G.renderer, rt = photoTarget(P, size, true), oldTarget = r.getRenderTarget(), oldShadow = r.shadowMap.enabled;
  const parents = objs.map((o) => o.parent);
  let p;
  try {
    for (const o of objs) P.holder.add(o);
    r.shadowMap.enabled = false; r.setRenderTarget(rt); // (the programs depend on the kind of target)
    p = r.compileAsync(P.scene, P.cam);
  } finally {
    r.setRenderTarget(oldTarget); r.shadowMap.enabled = oldShadow;
    objs.forEach((o, i) => { if (parents[i]) parents[i].add(o); else P.holder.remove(o); });
  }
  return new Promise((res) => { const t = setTimeout(res, 5000); p.then(() => { clearTimeout(t); res(); }); }); // never wait for ever
}
export function snapshotBatch(size = 128, room = COLS * ROWS) {
  if (G.lost) throw new Error('no GL context');
  const P = photoSetup(), r = G.renderer, cell = size * SS, many = room > 1, rt = photoTarget(P, size, many);
  let n = 0;
  const oldTarget = r.getRenderTarget(), oldClear = r.getClearColor(P.bg).getHex(), oldAlpha = r.getClearAlpha(), oldShadow = r.shadowMap.enabled;
  r.shadowMap.enabled = false;
  return {
    get full() { return n >= (many ? COLS * ROWS : 1); },
    add(obj, opts = {}) {
      const parent = obj.parent, pos = obj.position.clone(), quat = obj.quaternion.clone(), scl = obj.scale.clone();
      if (opts.detach !== false) { P.holder.add(obj); obj.position.set(0, 0, 0); obj.quaternion.identity(); obj.scale.set(1, 1, 1); }
      obj.updateMatrixWorld(true);
      const box = opts.box || P.box.setFromObject(obj);
      const c = box.getCenter(P.c), sz = box.getSize(P.v), rad = Math.max(sz.x, sz.y, sz.z) * 0.5 * (opts.margin || 1.18);
      const yaw = opts.yaw == null ? 0.5 : opts.yaw, pitch = opts.pitch == null ? 0.32 : opts.pitch;
      const dist = rad / Math.tan((P.cam.fov * Math.PI) / 360);
      P.cam.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * dist, c.y + Math.sin(pitch) * dist, c.z + Math.cos(yaw) * Math.cos(pitch) * dist);
      P.cam.lookAt(c); P.cam.updateProjectionMatrix();
      rt.viewport.set((n % COLS) * cell, Math.floor(n / COLS) * cell, cell, cell); rt.scissor.copy(rt.viewport);
      r.setRenderTarget(rt);
      if (opts.bg == null) r.setClearColor(0x000000, 0); else r.setClearColor(opts.bg, 1);
      try { r.clear(); r.render(P.scene, P.cam); n++; }
      finally { if (opts.detach !== false) { if (parent) parent.add(obj); else P.holder.remove(obj); obj.position.copy(pos); obj.quaternion.copy(quat); obj.scale.copy(scl); } }
    },
    // one canvas (size x size) per add(); null when the context went away meanwhile
    end() {
      const W = Math.min(n, COLS) * cell, H = Math.ceil(n / COLS) * cell, buf = new Uint8Array(W * H * 4);
      if (n) r.readRenderTargetPixels(rt, 0, 0, W, H, buf);
      r.setRenderTarget(oldTarget); r.setClearColor(oldClear, oldAlpha); r.shadowMap.enabled = oldShadow;
      if (G.lost || r.getContext().isContextLost()) return null;
      const out = [], k4 = 1 / (SS * SS);
      for (let i = 0; i < n; i++) {
        const cv = document.createElement('canvas'); cv.width = cv.height = size;
        const ctx = cv.getContext('2d'), img = ctx.createImageData(size, size), d = img.data, x0 = (i % COLS) * cell, y0 = Math.floor(i / COLS) * cell;
        for (let y = 0; y < size; y++) { // flip Y, average the SS x SS samples, un-premultiply
          for (let x = 0; x < size; x++) {
            let cr = 0, cg = 0, cb = 0, ca = 0;
            for (let v = 0; v < SS; v++) {
              let src = ((y0 + cell - 1 - (y * SS + v)) * W + x0 + x * SS) * 4;
              for (let u = 0; u < SS; u++, src += 4) { cr += buf[src]; cg += buf[src + 1]; cb += buf[src + 2]; ca += buf[src + 3]; }
            }
            const dst = (y * size + x) * 4, a = ca * k4;
            if (a > 0 && a < 255) { const k = (255 / a) * k4; d[dst] = Math.min(255, cr * k); d[dst + 1] = Math.min(255, cg * k); d[dst + 2] = Math.min(255, cb * k); }
            else { d[dst] = cr * k4; d[dst + 1] = cg * k4; d[dst + 2] = cb * k4; }
            d[dst + 3] = a;
          }
        }
        ctx.putImageData(img, 0, 0);
        out.push(cv);
      }
      return out;
    },
  };
}
// Renders obj (temporarily re-parented) into a data URL.
// opts: size, bg (hex or null for transparent), yaw, pitch, margin, jpeg(quality), box(THREE.Box3 override), canvas(return the canvas)
export function snapshot(obj, opts = {}) {
  const b = snapshotBatch(opts.size || 128, 1);
  let cvs; try { b.add(obj, opts); } finally { cvs = b.end(); }
  if (!cvs || !cvs[0]) throw new Error('no GL context');
  if (opts.canvas) return cvs[0];
  return opts.jpeg ? cvs[0].toDataURL('image/jpeg', opts.jpeg) : cvs[0].toDataURL('image/png');
}

// ---- small mesh helpers ----------------------------------------------------
const matCache = {};
export function std(color, rough = 0.7, metal = 0, extra) {
  if (extra) return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra));
  const k = color + '_' + rough + '_' + metal;
  return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
}
export function mesh(geo, mat, x = 0, y = 0, z = 0, shadow = 3) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = !!(shadow & 1); m.receiveShadow = !!(shadow & 2);
  return m;
}
// Several static meshes that share one material -> one mesh, one draw call. Each mesh's own position / rotation / scale is
// baked into the vertices; shadow flags are the first mesh's. The originals are taken out of the scene.
export function fuse(meshes) {
  let nv = 0, ni = 0;
  for (const m of meshes) { const n = m.geometry.attributes.position.count; nv += n; ni += m.geometry.index ? m.geometry.index.count : n; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint16Array(ni), nm = new THREE.Matrix3();
  let v = 0, k = 0;
  for (const m of meshes) {
    const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, ix = g.index && g.index.array;
    m.updateMatrix(); nm.getNormalMatrix(m.matrix);
    for (let i = 0; i < p.count; i++) {
      tmpV.fromBufferAttribute(p, i).applyMatrix4(m.matrix).toArray(P, (v + i) * 3);
      tmpV.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, (v + i) * 3);
      U[(v + i) * 2] = u.getX(i); U[(v + i) * 2 + 1] = u.getY(i);
    }
    for (let i = 0, c = ix ? ix.length : p.count; i < c; i++) I[k++] = (ix ? ix[i] : i) + v;
    v += p.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); geo.setIndex(new THREE.BufferAttribute(I, 1));
  const a = meshes[0], out = new THREE.Mesh(geo, a.material); out.castShadow = a.castShadow; out.receiveShadow = a.receiveShadow;
  a.parent.add(out); for (const m of meshes) m.removeFromParent();
  return out;
}
export function shadowAll(obj, cast = true, receive = true) { obj.traverse((o) => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } }); return obj; }
export function disposeObj(obj, keepShared = true) {
  obj.traverse((o) => {
    if (o.geometry && !(keepShared && o.geometry.userData.shared)) o.geometry.dispose();
    if (o.material && !keepShared) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { if (m.map && !m.map.userData.shared) m.map.dispose(); m.dispose(); }); }
  });
}
