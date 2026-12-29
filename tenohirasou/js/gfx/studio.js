// The "studio": a paper-sweep backdrop with a clay turntable where one resident stands.
// Used by the creator, the profile screen and (later) dress-up and photos.
import * as THREE from '../three.js';
import { Stage, addLights } from './stage.js';
import { clayMaterial } from './clay.js';
import { loft, jitter } from './geo.js';
import { Character } from './character/character.js';
import { clamp, lerp } from '../core/rng.js';

const BG = '#efe3cf';

export const Studio = {
  scene: null, camera: null, char: null,
  yaw: 0, yawV: 0, pitch: 0.08, zoom: 0, zoomTarget: 0, // zoom: 0 = full body, 1 = face
  focusY: 1, dist: 5,
  rect: { top: 0, bottom: 1 },          // visible part of the screen (fractions), UI covers the rest
  rectTarget: { top: 0, bottom: 1 },
  dragging: false, autoSpin: 0,
  enabled: false,

  build() {
    if (this.scene) return;
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(BG);
    s.fog = new THREE.Fog(BG, 7, 15);
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    addLights(s);
    const floor = this.floor = new THREE.Mesh(new THREE.CircleGeometry(14, 40), new THREE.MeshStandardMaterial({ color: BG, roughness: 1 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    s.add(floor);
    // clay turntable
    const tg = loft([
      { y: 0, rx: 0.98 }, { y: 0.025, rx: 1.02 }, { y: 0.085, rx: 1.02 }, { y: 0.11, rx: 0.98 }, { y: 0.115, rx: 0.9 },
    ], 40);
    this.table = new THREE.Mesh(jitter(tg, 0.006, 3, 4), clayMaterial('#d9c3a0', { amp: 0.005 }));
    this.table.receiveShadow = true; this.table.castShadow = true;
    this.table.scale.set(0.92, 1, 0.92);
    s.add(this.table);
    this.spin = new THREE.Group();
    this.spin.position.y = 0.115;
    s.add(this.spin);
    this._bindPointer();
  },

  setCharacter(data, opts = {}) {
    this.build();
    if (this.char) { this.char.dispose(); this.char = null; }
    if (!data) return null;
    this.aim = null; this._y = null;
    this.char = new Character(data, { detail: 1, ...opts });
    this.spin.add(this.char.group);
    return this.char;
  },

  // which part of the screen is free for the 3D view (fractions of the height)
  setRect(top, bottom, instant = false) {
    this.rectTarget = { top, bottom };
    if (instant) this.rect = { top, bottom };
  },
  focus(z, instant = false) { this.aim = null; this.zoomTarget = clamp(z, 0, 1); if (instant) { this.zoom = this.zoomTarget; this._y = null; } },
  // look at one part of the body: 'head' | 'upper' | 'lower' | 'feet' | 'full'
  aimAt(part) { this.aim = part && part !== 'full' ? part : null; if (!this.aim) this.zoomTarget = 0; },
  setBackdrop(hex = BG) {
    this.build();
    this.scene.background.set(hex); this.scene.fog.color.set(hex); this.floor.material.color.set(hex);
  },
  face(yaw = 0) { this.yawTarget = yaw; },

  resize(w, h) { this.w = w; this.h = h; },
  enter() { this.enabled = true; },
  leave() { this.enabled = false; },

  update(dt) {
    const c = this.char;
    if (c) c.update(dt);
    const k = 1 - Math.exp(-dt * 7);
    this.zoom = lerp(this.zoom, this.zoomTarget, k);
    this.rect.top = lerp(this.rect.top, this.rectTarget.top, k);
    this.rect.bottom = lerp(this.rect.bottom, this.rectTarget.bottom, k);
    if (this.yawTarget != null && !this.dragging) {
      let d = this.yawTarget - this.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.yaw += d * k;
      if (Math.abs(d) < 0.01) this.yawTarget = null;
    }
    if (!this.dragging) { this.yaw += this.yawV * dt; this.yawV *= Math.exp(-dt * 4); }
    this.spin.rotation.y = this.yaw;
    this.table.rotation.y = this.yaw;

    this._place(this.camera, this.w / this.h, this.rect, k);
  },

  // Put `cam` so the wanted part of the character fills the free rectangle of a view with this aspect.
  _place(cam, aspect, rect, k = 1) {
    const c = this.char;
    const total = c ? c.totalHeight + 0.115 : 2.2;
    const headY = c ? c.headHeight + 0.115 : 1.5;
    const zFull = { y: total * 0.5 + 0.02, span: total * 1.14 };
    const zFace = { y: headY + 0.02, span: 1.5 };
    let ty = lerp(zFull.y, zFace.y, this.zoom), ts = lerp(zFull.span, zFace.span, this.zoom), tw = lerp(1.75, 1.2, this.zoom);
    if (this.aim && c) {
      const lift = (c.kit && c.kit.lift) || 0;
      const hip = (c.rig ? c.rig.dims.hipY : total * 0.3) + 0.115 + lift, T = c.rig ? c.rig.dims.torsoLen : total * 0.25;
      const A = { head: [headY + 0.1, 1.95, 1.7], upper: [hip + T * 0.56, T * 1.95, 1.3], lower: [hip * 0.62, hip * 1.9 + 0.2, 1.25], feet: [0.2 + lift, 0.62, 1.1] }[this.aim];
      if (A) { ty = A[0]; ts = A[1]; tw = A[2]; }
    }
    if (this._y == null || k >= 1) { this._y = ty; this._span = ts; this._wide = tw; }
    else { this._y = lerp(this._y, ty, k); this._span = lerp(this._span, ts, k); this._wide = lerp(this._wide, tw, k); }
    const y = cam === this.camera ? this._y : ty, span = cam === this.camera ? this._span : ts, wide = cam === this.camera ? this._wide : tw;
    const visH = Math.max(0.2, rect.bottom - rect.top);
    const tanH = Math.tan((cam.fov * Math.PI) / 360);
    const needV = span / (visH * 2 * tanH);
    const needH = wide / (2 * tanH * aspect);
    const dist = Math.max(needV, needH);
    const fullH = 2 * dist * tanH;                         // world height shown by the whole canvas
    const centre = (rect.top + rect.bottom) / 2;           // 0 = top of the screen
    const lookY = y + (centre - 0.5) * fullH;
    cam.aspect = aspect;
    if (cam === this.camera) { this.scene.fog.near = dist + 2.5; this.scene.fog.far = dist + 11; }
    const p = this.pitch;
    cam.position.set(0, lookY + Math.sin(p) * dist, Math.cos(p) * dist);
    cam.lookAt(0, lookY, 0);
    cam.updateProjectionMatrix();
  },

  // A square photo of the stand as it looks right now.
  photo(size = 900) {
    const cam = this._photoCam || (this._photoCam = new THREE.PerspectiveCamera(30, 1, 0.1, 40));
    this._place(cam, 1, { top: 0.03, bottom: 0.95 }, 1);
    return Stage.snapshot(this.scene, cam, size, null, { ss: 2, shadows: true });
  },

  _bindPointer() {
    const el = Stage.canvas;
    const pts = new Map();
    let lastX = 0, lastY = 0, pinch = 0, lastT = 0;
    el.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ }
      lastX = e.clientX; lastY = e.clientY; lastT = performance.now();
      this.dragging = true; this.yawV = 0; this.yawTarget = null;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
    });
    el.addEventListener('pointermove', (e) => {
      if (!this.enabled || !pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch > 0) { this.aim = null; this.zoomTarget = clamp(this.zoomTarget + (d - pinch) / 220, 0, 1); }
        pinch = d;
        return;
      }
      const now = performance.now();
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      this.yaw += dx * 0.011;
      this.pitch = clamp(this.pitch + dy * 0.004, -0.12, 0.5);
      this.yawV = (dx * 0.011) / Math.max(0.008, (now - lastT) / 1000) * 0.5;
      lastX = e.clientX; lastY = e.clientY; lastT = now;
    });
    const up = (e) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = 0;
      if (pts.size === 0) this.dragging = false;
      else { const p = [...pts.values()][0]; lastX = p.x; lastY = p.y; }
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => {
      if (!this.enabled) return;
      e.preventDefault();
      this.aim = null;
      this.zoomTarget = clamp(this.zoomTarget - e.deltaY * 0.0016, 0, 1);
    }, { passive: false });
  },
};

// ---- portraits & part thumbnails -------------------------------------------
let _thumb = null;
function thumbRig() {
  if (_thumb) return _thumb;
  const scene = new THREE.Scene();
  addLights(scene, { shadows: false });
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 30);
  const holder = new THREE.Group();
  scene.add(holder);
  _thumb = { scene, camera, holder };
  return _thumb;
}

// Render a resident's head (or bust) to a canvas. view: 'front' | 'side' | 'back' | 'bust'
export function renderPortrait(data, size, { view = 'front', target = null, headOnly = true, expression = null, mannequin = false, yaw: yaw0 = null, frame = null } = {}) {
  const t = thumbRig();
  const ch = new Character(data, { detail: 1, headOnly, faceRes: 320, mannequin });
  ch.alive = false;
  if (expression) { ch.setExpression(expression); ch._paint(); }
  t.holder.add(ch.group);
  const cam = t.camera;
  let cy = 0.02, dist = 3.5, yaw = 0;
  if (!headOnly) { ch.update(0.2); cy = ch.headHeight - 0.12; dist = 4.4; }
  if (view === 'card') { yaw = -0.16; dist = 4.15; cy = 0.07; }
  else if (view === 'side') yaw = -0.6;
  else if (view === 'back') yaw = Math.PI - 0.55;
  else if (view === 'hair') { yaw = -0.5; dist = 4.3; cy = -0.16; }
  else if (view === 'fringe') { yaw = -0.42; dist = 3.6; cy = 0.03; }
  else if (view === 'backlong') { yaw = Math.PI - 0.6; dist = 5.6; cy = -0.42; }
  else if (view === 'nose') { yaw = -0.85; dist = 2.6; cy = -0.1; }
  if (view === 'full' || view === 'fullback' || view === 'fullside') {
    const H = ch.totalHeight + (ch.kit ? ch.kit.lift : 0);
    cy = H * 0.5 + 0.02; dist = (H * 0.5 + 0.16) / Math.tan((12 * Math.PI) / 180) * 1.02;
    yaw = view === 'fullback' ? Math.PI - 0.5 : view === 'fullside' ? -1.2 : -0.32;
  }
  if (frame) { cy = frame[0]; dist = frame[1]; yaw = frame[2] ?? yaw; }   // [centre height, distance, yaw]
  if (yaw0 != null) yaw = yaw0;
  ch.group.rotation.y = yaw;
  cam.position.set(0, cy + 0.12, dist);
  cam.lookAt(0, cy, 0);
  const out = Stage.snapshot(t.scene, cam, size, target);
  t.holder.remove(ch.group);
  ch.dispose();
  return out;
}

// ---- wardrobe thumbnails: one design shown on a plain display dummy ----------
const DUMMY = { face: { shape: 0, front: 0, back: 0, brow: 0, eye: 0, nose: 0, mouth: 0, ear: 0, mark: 0, makeup: 0, beard: 0, glasses: 0, eyeT: [0, 0, 0, 0, 0], browT: [0, 0, 0, 0, 0], noseT: [0, 0, 0, 0, 0], mouthT: [0, 0, 0, 0, 0] }, col: { skin: '#e4d6c0', hair: '#e4d6c0', eye: '#333333', brow: null, lip: null, glasses: '#333333' }, body: { h: 0.5, w: 0.5 } };
// framing = [centre height, distance, yaw]; h = hip height, T = torso length, H = head centre, A = full height
const FRAMES = {
  top: (h, T) => [h + T * 0.5, 2.5, -0.4], outer: (h, T) => [h + T * 0.42, 2.9, -0.4], bottom: (h) => [h * 0.6, 2.4, -0.4],
  onepiece: (h, T) => [(h + T) * 0.5, 3.5, -0.4], setup: (h, T) => [(h + T) * 0.5, 3.5, -0.4], costume: (h, T, H, A) => [A * 0.52, A * 2.9, -0.4],
  shoes: () => [0.075, 2.0, -0.75], socks: (h) => [h * 0.42, 2.5, -0.6], hat: (h, T, H) => [H + 0.2, 4.2, -0.45], topper: (h, T, H) => [H + 0.52, 2.5, -0.45], pin: (h, T, H) => [H + 0.3, 2.9, -0.75], glasses: (h, T, H) => [H - 0.03, 3.7, -0.3],
  face: (h, T, H) => [H - 0.12, 3.5, -0.3], ear: (h, T, H) => [H - 0.16, 2.4, -1.0], head: (h, T, H) => [H + 0.05, 4.6, -0.5], neck: (h, T) => [h + T * 0.72, 2.7, -0.25], chest: (h, T) => [h + T * 0.66, 2.7, -0.55],
  body: (h, T) => [h + T * 0.45, 3.5, -0.35], hip: (h, T) => [h + T * 0.12, 3.0, 0.55], back: (h, T) => [h + T * 0.5, 3.7, Math.PI - 0.5], backtall: (h, T) => [h + T * 0.72, 5.2, Math.PI - 0.5],
  tail: (h, T) => [h + T * 0.2, 3.4, Math.PI - 0.8], hand: (h, T) => [h + T * 0.3, 3.3, 0.7], handL: (h, T) => [h + T * 0.2, 2.9, -0.7], hands: (h, T) => [h + T * 0.15, 3.3, -0.3],
  up: (h, T, H, A) => [A * 0.66, A * 3.3, 0.5],
  tall: (h, T, H, A) => [A * 0.36, A * 2.1, 0.75],
};
const HEAD_FRAMES = ['hat', 'topper', 'pin', 'glasses', 'face', 'ear', 'head', 'costume', 'up'];
export function renderItemThumb(worn, size, { frame = null, target = null } = {}) {
  const t = thumbRig();
  const ch = new Character({ ...DUMMY, wear: [worn] }, { detail: 1, headOnly: false, faceRes: 64, mannequin: true });
  ch.alive = false;
  ch.update(0.2);
  t.holder.add(ch.group);
  const d = ch.rig.dims;
  const f = (FRAMES[frame] || FRAMES[worn.cat] || FRAMES.body)(d.hipY + ch.kit.lift, d.torsoLen, ch.headHeight + ch.kit.lift, ch.totalHeight + ch.kit.lift);
  const key = FRAMES[frame] ? frame : worn.cat;
  ch.headGroup.visible = HEAD_FRAMES.includes(key);      // a headless dress form for body items
  ch.group.rotation.y = f[2];
  t.camera.position.set(0, f[0] + 0.1, f[1]);
  t.camera.lookAt(0, f[0], 0);
  const out = Stage.snapshot(t.scene, t.camera, size, target);
  t.holder.remove(ch.group);
  ch.dispose();
  return out;
}

// ---- furniture / food / prop thumbnails: any vertex-coloured clay geometry, framed automatically ----
let _propMat = null;
export function propMaterial() {
  if (!_propMat) { _propMat = clayMaterial('#ffffff', { amp: 0.003 }); _propMat.vertexColors = true; }
  return _propMat;
}
export function renderPropThumb(geo, size, { yaw = -0.5, pitch = 0.42, target = null, pad = 1.12 } = {}) {
  const t = thumbRig();
  const mesh = new THREE.Mesh(geo, propMaterial());
  geo.computeBoundingBox();
  const bb = geo.boundingBox, c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
  mesh.position.set(-c.x, -c.y, -c.z);
  const pivot = new THREE.Group();
  pivot.add(mesh); pivot.rotation.y = yaw;
  t.holder.add(pivot);
  const r = Math.max(0.12, Math.hypot(s.x, s.y, s.z) * 0.5) * pad;
  const dist = r / Math.sin((12 * Math.PI) / 180);
  t.camera.position.set(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist);
  t.camera.lookAt(0, 0, 0);
  const out = Stage.snapshot(t.scene, t.camera, size, target);
  t.holder.remove(pivot);
  return out;
}
