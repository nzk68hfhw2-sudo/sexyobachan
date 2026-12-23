// Renderer, camera rig, adaptive quality, pointer input, thumbnails
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, lerp, ease, damp } from './util.js';

export const G = {
  root: null, canvasHost: null, renderer: null, scene: null, camera: null, env: null,
  w: 1, h: 1, dpr: 1, quality: 0, time: 0, dt: 0.016, frame: 0,
  uiTop: 0, uiBottom: 0, sun: null, hemi: null, paused: false,
  lowPower: false,
};

const QUALITY = [
  { dpr: 2.0, shadow: 2048, soft: true },
  { dpr: 1.5, shadow: 1024, soft: true },
  { dpr: 1.25, shadow: 1024, soft: false },
  { dpr: 1.0, shadow: 0, soft: false },
  { dpr: 0.8, shadow: 0, soft: false },
];

export function initRenderer(host) {
  G.canvasHost = host;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xffe6ee, 1);
  const cv = renderer.domElement;
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none;outline:none;-webkit-tap-highlight-color:transparent;';
  host.appendChild(cv);
  G.renderer = renderer;
  G.scene = new THREE.Scene();
  G.scene.background = new THREE.Color(0xffe6ee);
  G.camera = new THREE.PerspectiveCamera(38, 1, 0.05, 40);
  // image based lighting from a generated room (no HDR file)
  const pm = new THREE.PMREMGenerator(renderer);
  G.env = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  pm.dispose();
  G.scene.environment = G.env;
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

export function applyQuality() {
  const q = QUALITY[G.quality], r = G.renderer;
  G.dpr = Math.min(window.devicePixelRatio || 1, q.dpr);
  r.setPixelRatio(G.dpr);
  r.shadowMap.enabled = q.shadow > 0;
  r.shadowMap.type = q.soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  if (G.sun) {
    G.sun.castShadow = q.shadow > 0;
    if (q.shadow && G.sun.shadow.mapSize.x !== q.shadow) { G.sun.shadow.mapSize.set(q.shadow, q.shadow); if (G.sun.shadow.map) { G.sun.shadow.map.dispose(); G.sun.shadow.map = null; } }
  }
  r.shadowMap.needsUpdate = true;
  if (G.scene) G.scene.traverse((o) => { if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => (m.needsUpdate = true)); } });
  if (G.w > 1) r.setSize(G.w, G.h, false);
}

export function resize() {
  const host = G.canvasHost; if (!host) return;
  const w = Math.max(1, host.clientWidth || window.innerWidth), h = Math.max(1, host.clientHeight || window.innerHeight);
  G.w = w; G.h = h;
  G.renderer.setSize(w, h, false);
  G.camera.aspect = w / h;
  rig.dirty = true;
  if (G.onResize) G.onResize(w, h);
}

// ---- adaptive quality: watch frame time, step down when slow --------------
const fpsMon = { acc: 0, n: 0, slow: 0, warm: 3, fast: 0 };
export function monitorFrame(dt) {
  if (document.hidden || G.paused) return;
  if (fpsMon.warm > 0) { fpsMon.warm -= dt; return; }
  if (dt > 0.25) return; // tab switch hiccup
  fpsMon.acc += dt; fpsMon.n++;
  if (fpsMon.acc >= 1.5) {
    const avg = fpsMon.acc / fpsMon.n; fpsMon.acc = 0; fpsMon.n = 0;
    if (avg > 1 / 44) fpsMon.slow++; else fpsMon.slow = Math.max(0, fpsMon.slow - 1);
    if (fpsMon.slow >= 2 && G.quality < QUALITY.length - 1 && !G.lockQuality) { G.quality++; fpsMon.slow = 0; fpsMon.warm = 1.5; applyQuality(); }
  }
}
export function holdQualityMonitor(sec) { fpsMon.warm = Math.max(fpsMon.warm, sec); }

// ---- camera rig ------------------------------------------------------------
// pose: { t:[x,y,z] look target, d:[x,y,z] direction target->camera, w: half width to fit, h: half height to fit, fov, s: shadow half extent }
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
export const rig = {
  cur: { t: new THREE.Vector3(0, 1, 0), d: new THREE.Vector3(0, 0.3, -1).normalize(), w: 1, h: 1, fov: 38, s: 3 },
  from: null, to: null, k: 1, dur: 1, dirty: true, shake: 0, sway: 1, orbit: 0, name: '',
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
    cam.setViewOffset(G.w, G.h, 0, -shift, G.w, G.h);
    cam.updateProjectionMatrix();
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

export const input = { handler: null, id: null, x: 0, y: 0, down: false, enabled: true };
export function initInput() {
  const cv = G.renderer.domElement;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() / 1000, shift: e.shiftKey }; };
  cv.addEventListener('pointerdown', (e) => {
    if (input.id !== null || !input.enabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    input.id = e.pointerId; input.down = true;
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    const p = pos(e); input.x = p.x; input.y = p.y;
    if (G.onAnyDown) G.onAnyDown();
    if (input.handler && input.handler.down) input.handler.down(p);
    e.preventDefault();
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== input.id) { if (input.id === null && e.pointerType === 'mouse' && input.handler && input.handler.hover) input.handler.hover(pos(e)); return; }
    const p = pos(e); input.x = p.x; input.y = p.y;
    if (input.handler && input.handler.move) input.handler.move(p);
    e.preventDefault();
  });
  const end = (e) => {
    if (e.pointerId !== input.id) return;
    input.id = null; input.down = false;
    const p = pos(e);
    if (input.handler && input.handler.up) input.handler.up(p);
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  // iOS: stop page gestures (pinch / double-tap zoom / rubber band)
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
  cv.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  cv.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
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
  photo = { scene, cam, rts: {}, holder: new THREE.Group(), box: new THREE.Box3(), v: new THREE.Vector3(), bg: new THREE.Color() };
  scene.add(photo.holder);
  return photo;
}
// Renders obj (temporarily re-parented) into a data URL.
// opts: size, bg (hex or null for transparent), yaw, pitch, margin, jpeg(quality), box(THREE.Box3 override)
export function snapshot(obj, opts = {}) {
  const P = photoSetup(), r = G.renderer, size = opts.size || 128;
  let rt = P.rts[size];
  if (!rt) { rt = P.rts[size] = new THREE.WebGLRenderTarget(size, size, { samples: 4, type: THREE.UnsignedByteType }); rt.texture.colorSpace = THREE.SRGBColorSpace; }
  const parent = obj.parent, pos = obj.position.clone(), quat = obj.quaternion.clone(), scl = obj.scale.clone();
  if (opts.detach !== false) { P.holder.add(obj); obj.position.set(0, 0, 0); obj.quaternion.identity(); obj.scale.set(1, 1, 1); }
  obj.updateMatrixWorld(true);
  const box = opts.box || P.box.setFromObject(obj);
  const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(P.v), rad = Math.max(sz.x, sz.y, sz.z) * 0.5 * (opts.margin || 1.18);
  const yaw = opts.yaw == null ? 0.5 : opts.yaw, pitch = opts.pitch == null ? 0.32 : opts.pitch;
  const dist = rad / Math.tan((P.cam.fov * Math.PI) / 360);
  P.cam.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * dist, c.y + Math.sin(pitch) * dist, c.z + Math.cos(yaw) * Math.cos(pitch) * dist);
  P.cam.lookAt(c); P.cam.updateProjectionMatrix();
  const oldTarget = r.getRenderTarget(), oldClear = r.getClearColor(P.bg).getHex(), oldAlpha = r.getClearAlpha(), oldShadow = r.shadowMap.enabled;
  r.shadowMap.enabled = false;
  r.setRenderTarget(rt);
  if (opts.bg == null) r.setClearColor(0x000000, 0); else r.setClearColor(opts.bg, 1);
  r.clear(); r.render(P.scene, P.cam);
  const buf = new Uint8Array(size * size * 4);
  r.readRenderTargetPixels(rt, 0, 0, size, size, buf);
  r.setRenderTarget(oldTarget); r.setClearColor(oldClear, oldAlpha); r.shadowMap.enabled = oldShadow;
  if (opts.detach !== false) { if (parent) parent.add(obj); else P.holder.remove(obj); obj.position.copy(pos); obj.quaternion.copy(quat); obj.scale.copy(scl); }
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(size, size), d = img.data;
  for (let y = 0; y < size; y++) { // flip Y, un-premultiply
    const src = (size - 1 - y) * size * 4, dst = y * size * 4;
    for (let x = 0; x < size * 4; x += 4) {
      const a = buf[src + x + 3];
      if (a > 0 && a < 255) { const k = 255 / a; d[dst + x] = Math.min(255, buf[src + x] * k); d[dst + x + 1] = Math.min(255, buf[src + x + 1] * k); d[dst + x + 2] = Math.min(255, buf[src + x + 2] * k); }
      else { d[dst + x] = buf[src + x]; d[dst + x + 1] = buf[src + x + 1]; d[dst + x + 2] = buf[src + x + 2]; }
      d[dst + x + 3] = a;
    }
  }
  ctx.putImageData(img, 0, 0);
  if (opts.canvas) return cv;
  return opts.jpeg ? cv.toDataURL('image/jpeg', opts.jpeg) : cv.toDataURL('image/png');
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
export function shadowAll(obj, cast = true, receive = true) { obj.traverse((o) => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } }); return obj; }
export function disposeObj(obj, keepShared = true) {
  obj.traverse((o) => {
    if (o.geometry && !(keepShared && o.geometry.userData.shared)) o.geometry.dispose();
    if (o.material && !keepShared) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { if (m.map && !m.map.userData.shared) m.map.dispose(); m.dispose(); }); }
  });
}
