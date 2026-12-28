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
    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 40), new THREE.MeshStandardMaterial({ color: BG, roughness: 1 }));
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
    this.char = new Character(data, { detail: 1, ...opts });
    this.spin.add(this.char.group);
    return this.char;
  },

  // which part of the screen is free for the 3D view (fractions of the height)
  setRect(top, bottom, instant = false) {
    this.rectTarget = { top, bottom };
    if (instant) this.rect = { top, bottom };
  },
  focus(z, instant = false) { this.zoomTarget = clamp(z, 0, 1); if (instant) this.zoom = this.zoomTarget; },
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

    // frame the character inside the free rectangle
    const total = c ? c.totalHeight + 0.115 : 2.2;
    const headY = c ? c.headHeight + 0.115 : 1.5;
    const zFull = { y: total * 0.5 + 0.02, span: total * 1.14 };
    const zFace = { y: headY + 0.02, span: 1.5 };
    const y = lerp(zFull.y, zFace.y, this.zoom), span = lerp(zFull.span, zFace.span, this.zoom);
    const cam = this.camera;
    const visH = Math.max(0.2, this.rect.bottom - this.rect.top);
    const tanH = Math.tan((cam.fov * Math.PI) / 360);
    const needV = span / (visH * 2 * tanH);
    const needH = lerp(1.75, 1.2, this.zoom) / (2 * tanH * (this.w / this.h));
    const dist = Math.max(needV, needH);
    const fullH = 2 * dist * tanH;                         // world height shown by the whole canvas
    const centre = (this.rect.top + this.rect.bottom) / 2; // 0 = top of the screen
    const lookY = y + (centre - 0.5) * fullH;
    cam.aspect = this.w / this.h;
    this.scene.fog.near = dist + 2.5; this.scene.fog.far = dist + 11;
    const p = this.pitch;
    cam.position.set(0, lookY + Math.sin(p) * dist, Math.cos(p) * dist);
    cam.lookAt(0, lookY, 0);
    cam.updateProjectionMatrix();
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
        if (pinch > 0) this.zoomTarget = clamp(this.zoomTarget + (d - pinch) / 220, 0, 1);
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
export function renderPortrait(data, size, { view = 'front', target = null, headOnly = true, expression = null } = {}) {
  const t = thumbRig();
  const ch = new Character(data, { detail: 1, headOnly, faceRes: 320 });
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
  ch.group.rotation.y = yaw;
  cam.position.set(0, cy + 0.12, dist);
  cam.lookAt(0, cy, 0);
  const out = Stage.snapshot(t.scene, cam, size, target);
  t.holder.remove(ch.group);
  ch.dispose();
  return out;
}
