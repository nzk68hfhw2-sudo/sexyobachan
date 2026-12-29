// A small stage held in the hand: one pivot group that can be turned by dragging, a camera that fits
// the scene into the free part of the screen, tap picking, time-of-day lighting, and the actors on it.
import * as THREE from '../three.js';
import { Stage, addLights } from './stage.js';
import { Character } from './character/character.js';
import { clamp, lerp } from '../core/rng.js';

export const PHASE_LOOK = [
  { bg: '#3f4266', hemi: ['#8f9ad0', '#3a3550', 0.75], key: ['#b8c4ff', 0.75], rim: 0.35, sky: '#2f3a66' },   // night
  { bg: '#f4e4cc', hemi: ['#fff0dc', '#a88468', 1.2], key: ['#ffe9c8', 2.0], rim: 0.7, sky: '#bfe3f2' },      // morning
  { bg: '#efe3cf', hemi: ['#fff3e0', '#9a7b63', 1.25], key: ['#fff1dc', 2.1], rim: 0.75, sky: '#9fd3f0' },    // day
  { bg: '#f2cfa6', hemi: ['#ffd9b0', '#8a6658', 1.1], key: ['#ffbf8a', 1.9], rim: 0.6, sky: '#f6b88a' },      // evening
];

const _v = new THREE.Vector3(), _ray = new THREE.Raycaster(), _p2 = new THREE.Vector2();
const dioramas = new Set();
let bound = false;
function bindPointer() {
  if (bound) return; bound = true;
  const el = Stage.canvas;
  let id = null, sx = 0, sy = 0, lx = 0, moved = false, t0 = 0;
  const cur = () => { for (const d of dioramas) if (d.enabled) return d; return null; };
  el.addEventListener('pointerdown', (e) => { const d = cur(); if (!d) return; id = e.pointerId; sx = lx = e.clientX; sy = e.clientY; moved = false; t0 = performance.now(); d.dragging = true; d.yawV = 0; try { el.setPointerCapture(id); } catch (err) { /* synthetic */ } });
  el.addEventListener('pointermove', (e) => {
    const d = cur(); if (!d || e.pointerId !== id) return;
    if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 9) moved = true;
    if (moved) { const dx = e.clientX - lx; d.yawTarget = d.free ? d.yawTarget + dx * 0.008 : clamp(d.yawTarget + dx * 0.006, d.yawRange[0], d.yawRange[1]); d.yawV = dx * 0.008; }
    lx = e.clientX;
  });
  const up = (e) => {
    const d = cur(); if (e.pointerId !== id) return; id = null;
    if (!d) return; d.dragging = false;
    if (!moved && performance.now() - t0 < 600 && e.type === 'pointerup') d._tap(e.clientX, e.clientY);
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}

export class Diorama {
  constructor({ fov = 30, pitch = 0.5, yawRange = [-0.4, 0.4], free = false, shadowBox = 4.5 } = {}) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(PHASE_LOOK[2].bg);
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.5, 120);
    this.lights = addLights(this.scene);
    const c = this.lights.key.shadow.camera; c.left = -shadowBox; c.right = shadowBox; c.top = shadowBox; c.bottom = -shadowBox; c.far = 40; c.updateProjectionMatrix();
    this.lights.key.position.set(-3.2, 7, 5.5);
    this.pivot = new THREE.Group(); this.scene.add(this.pivot);
    this.pitch = pitch; this.yaw = 0; this.yawTarget = 0; this.yawV = 0; this.yawRange = yawRange; this.free = free;
    this.frame = { w: 4.4, h: 3.8, cy: 1.0 };
    this.rect = { top: 0.08, bottom: 0.7 };
    this.actors = []; this.picks = []; this.tickers = [];
    this.enabled = false; this.dragging = false; this.w = 1; this.h = 1; this.phase = 2;
    this.onTap = null;
    dioramas.add(this);
  }
  setPhase(phase) {
    this.phase = phase; const L = PHASE_LOOK[phase] || PHASE_LOOK[2];
    this.scene.background.set(L.bg);
    this.lights.hemi.color.set(L.hemi[0]); this.lights.hemi.groundColor.set(L.hemi[1]); this.lights.hemi.intensity = L.hemi[2];
    this.lights.key.color.set(L.key[0]); this.lights.key.intensity = L.key[1]; this.lights.rim.intensity = L.rim;
    return L;
  }
  setRect(top, bottom) { this.rect = { top, bottom }; }
  resize(w, h) { this.w = w; this.h = h; }
  enter() { bindPointer(); this.enabled = true; }
  leave() { this.enabled = false; this.dragging = false; }
  addActor(a) { this.actors.push(a); this.pivot.add(a.root); return a; }
  removeActor(a) { const i = this.actors.indexOf(a); if (i >= 0) this.actors.splice(i, 1); this.pivot.remove(a.root); a.dispose(); }
  // everything built for one visit goes away (shared materials and cached textures stay)
  clear() {
    for (const a of this.actors) { this.pivot.remove(a.root); a.dispose(); }
    this.actors = []; this.picks = []; this.tickers = [];
    for (const o of [...this.pivot.children]) { this.pivot.remove(o); o.traverse((m) => { if (m.geometry && !m.userData.keep) m.geometry.dispose(); if (m.userData.ownMat && m.material) m.material.dispose(); }); }
  }
  update(dt) {
    if (!this.dragging && this.free) { this.yawTarget += this.yawV * dt * 6; this.yawV *= Math.exp(-dt * 3); }
    this.yaw = lerp(this.yaw, this.yawTarget, 1 - Math.exp(-dt * 12));
    this.pivot.rotation.y = this.yaw;
    for (const a of this.actors) a.update(dt);
    for (const f of this.tickers) f(dt);
    this._place();
  }
  _place() {
    const cam = this.camera, aspect = this.w / this.h, f = this.frame;
    const visH = Math.max(0.2, this.rect.bottom - this.rect.top), tanH = Math.tan((cam.fov * Math.PI) / 360);
    const dist = Math.max(f.h / (visH * 2 * tanH), f.w / (2 * tanH * aspect));
    const fullH = 2 * dist * tanH, centre = (this.rect.top + this.rect.bottom) / 2;
    const p = this.pitch;
    // shift the look-at point along the camera's up direction so the scene sits in the free rectangle
    const off = (centre - 0.5) * fullH;
    const ly = f.cy + off * Math.cos(p), lz = (f.cz || 0) - off * Math.sin(p);
    cam.aspect = aspect;
    cam.position.set(0, ly + Math.sin(p) * dist, lz + Math.cos(p) * dist);
    cam.lookAt(0, ly, lz);
    cam.updateProjectionMatrix();
    this.dist = dist;
  }
  // world point -> CSS pixels inside the canvas
  project(v) { _v.copy(v).project(this.camera); return { x: (_v.x * 0.5 + 0.5) * this.w, y: (-_v.y * 0.5 + 0.5) * this.h, ok: _v.z < 1 }; }
  addPick(object, data) { this.picks.push({ object, data }); }
  _tap(cx, cy) {
    if (!this.onTap) return;
    const r = Stage.canvas.getBoundingClientRect();
    _p2.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    _ray.setFromCamera(_p2, this.camera);
    let best = null, bd = Infinity;
    for (const a of this.actors) { const h = _ray.intersectObject(a.proxy, false)[0]; if (h && h.distance < bd) { bd = h.distance; best = { kind: 'actor', actor: a }; } }
    for (const p of this.picks) { const h = _ray.intersectObject(p.object, true)[0]; if (h && h.distance < bd - 0.05) { bd = h.distance; best = { kind: 'pick', data: p.data, point: h.point.clone() }; } }
    this.onTap(best, { x: cx - r.left, y: cy - r.top });
  }
  dispose() { this.clear(); dioramas.delete(this); for (const k in this.lights) { const l = this.lights[k]; if (l && l.dispose) l.dispose(); } }   // the lights own the shadow maps
}

// ---------------------------------------------------------------------------------------------
// An actor: a character that walks between "spots" and does something at each one.
// spot = { id, x, z, yaw, anim, ex, dur: [min, max], sit: { x, z, h, yaw }, lie: { x, z, y, yaw }, gait }
const proxyGeo = new THREE.CylinderGeometry(0.42, 0.36, 1, 8);
const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
const blobGeo = new THREE.CircleGeometry(0.36, 14);
const blobMat = new THREE.MeshBasicMaterial({ color: 0x2a2030, transparent: true, opacity: 0.2, depthWrite: false });
export class Actor {
  constructor(data, { detail = 1, faceRes = 256, scale = 0.8, blob = false } = {}) {
    this.data = data; this.scale = scale;
    this.char = new Character(data, { detail, faceRes });
    this.root = new THREE.Group(); this.root.scale.setScalar(scale);
    this.scale0 = scale; this._br = Math.random() * 6;   // breathing phase: nobody ever stands perfectly still
    this.tilt = new THREE.Group();           // lying down happens here
    this.root.add(this.tilt); this.tilt.add(this.char.group);
    const H = this.char.totalHeight;
    this.proxy = new THREE.Mesh(proxyGeo, proxyMat);
    this.proxy.scale.set(1, H, 1); this.proxy.position.y = H / 2; this.proxy.userData.keep = true;
    this.root.add(this.proxy);
    if (blob) {             // far-away crowds: a soft dot instead of a real shadow
      this.char.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
      const m = new THREE.Mesh(blobGeo, blobMat); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; m.userData.keep = true; m.renderOrder = 1;
      this.root.add(m);
    }
    this.x = 0; this.z = 0; this.yaw = 0; this.yawTarget = 0;
    this.state = 'idle'; this.spot = null; this.path = []; this.t = 0; this.wait = 0;
    this.next = null;             // () => spot : asked whenever the actor is free
    this.hub = null;              // optional { x, z } every long walk passes through
    this.speed = 1.15; this.gait = 'walk';
    this.hold = 0;                // > 0: playing a reaction, do not move on
    this.mound = null;            // blanket shown while asleep
  }
  get id() { return this.data.id; }
  setPos(x, z, yaw = this.yaw) { this.x = x; this.z = z; this.yaw = this.yawTarget = yaw; this._sync(); }
  _sync() { this.root.position.set(this.x, this.y || 0, this.z); this.root.rotation.y = this.yaw; }
  // jump straight into a spot (used when a scene opens: they are already in the middle of something)
  place(spot) { this._unsettle(true); this.spot = spot; this.setPos(spot.x, spot.z, spot.yaw ?? 0); this._settle(true); }
  go(spot) {
    this._unsettle();
    this.spot = spot; this.state = 'walk';
    const path = [];
    if (this.hub && Math.hypot(spot.x - this.x, spot.z - this.z) > 1.2 && !spot.direct) path.push({ x: this.hub.x, z: this.hub.z });
    path.push({ x: spot.x, z: spot.z });
    this.path = path;
    this.char.seat = 0;
    this.char.play(spot.gait || this.gait);
  }
  // a short reaction where they stand (wave, jump for joy...), then life goes on
  react(anim, ex, dur = 1.6) {
    if (this.state === 'stay' && this.spot && (this.spot.sit || this.spot.lie)) { if (ex) this.char.setExpression(ex); this.hold = dur; this._restoreEx = true; return; }
    this.hold = dur; if (anim) this.char.play(anim, { hold: true }); if (ex) this.char.setExpression(ex); this._restoreEx = true;
  }
  // stop whatever they do and come to a spot
  call(spot) { this.hold = 0; this.go(spot); }
  _settle(instant = false) {
    const s = this.spot; if (!s) return;
    this.state = 'stay'; this.t = 0; this.wait = s.dur ? s.dur[0] + Math.random() * (s.dur[1] - s.dur[0]) : 4;
    this.yawTarget = s.yaw ?? this.yaw; if (instant) this.yaw = this.yawTarget;
    if (s.sit) { this._from = { x: this.x, z: this.z }; this._to = { x: s.sit.x, z: s.sit.z }; this._tw = instant ? 1 : 0; this.yawTarget = s.sit.yaw ?? this.yawTarget; this.char.seat = s.sit.h / this.scale + this.char.rig.dims.limbR * 0.8 - this.char.rig.dims.hipY; if (instant) { this.x = s.sit.x; this.z = s.sit.z; this.yaw = this.yawTarget; } }
    if (s.lie) {
      const L = s.lie; this._to = { x: L.x, z: L.z }; this._from = { x: this.x, z: this.z }; this._tw = instant ? 1 : 0;
      this.yawTarget = L.yaw ?? 0; this._lie = true; if (instant) { this.x = L.x; this.z = L.z; this.yaw = this.yawTarget; this.tilt.rotation.x = -Math.PI / 2; this.y = L.y; }
      if (this.mound) this.mound.visible = true;
    }
    if (s.y && !s.lie) this.y = s.y;
    this.char.play(s.anim || 'idle', { hold: true });
    if (s.ex) this.char.setExpression(s.ex);
    this._sync();
    if (s.onArrive) s.onArrive(this);
  }
  _unsettle(instant = false) {
    const s = this.spot;
    if (s && (s.sit || s.lie)) { this.x = s.x; this.z = s.z; }
    this.char.seat = 0; this._lie = false; this._tw = null; this.y = 0; this.tilt.rotation.x = 0;
    if (this.mound) this.mound.visible = false;
    if (s && s.ex) this.char.setExpression(this.baseEx || 'neutral');
    if (s && s.onLeave) s.onLeave(this);
    this._sync();
  }
  update(dt) {
    if (this.hold > 0) {
      this.hold -= dt;
      if (this.hold <= 0) { if (this._restoreEx) this.char.setExpression((this.state === 'stay' && this.spot && this.spot.ex) || this.baseEx || 'neutral'); if (this.state === 'stay' && this.spot) this.char.play(this.spot.anim || 'idle', { hold: true }); else if (this.state === 'walk') this.char.play(this.spot.gait || this.gait); else this.char.play('idle'); }
    } else if (this.state === 'walk') {
      const p = this.path[0];
      const dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz), sp = (this.spot.gait === 'trudge' || this.gait === 'trudge' ? 0.55 : this.gait === 'skip' ? 1.5 : 1) * this.speed;
      if (d < sp * dt + 0.02) { this.x = p.x; this.z = p.z; this.path.shift(); if (!this.path.length) this._settle(); }
      else { this.x += (dx / d) * sp * dt; this.z += (dz / d) * sp * dt; this.yawTarget = Math.atan2(dx, dz); }
    } else if (this.state === 'stay') {
      this.t += dt;
      if (this._tw != null && this._tw < 1) {
        this._tw = Math.min(1, this._tw + dt * 3.2); const k = this._tw * this._tw * (3 - 2 * this._tw);
        this.x = lerp(this._from.x, this._to.x, k); this.z = lerp(this._from.z, this._to.z, k);
        if (this._lie) { this.tilt.rotation.x = -Math.PI / 2 * k; this.y = this.spot.lie.y * k; }
      }
      if (this.t > this.wait && this.next) { const n = this.next(this); if (n && n !== this.spot) this.go(n); else { this.t = 0; } }
    } else if (this.next) { const n = this.next(this); if (n) this.go(n); }
    let dy = this.yawTarget - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    this.yaw += dy * (1 - Math.exp(-dt * 10));
    this._sync();
    this._br += dt; { const b = Math.sin(this._br * 2.1) * 0.009; this.root.scale.set(this.scale0 * (1 - b * 0.5), this.scale0 * (1 + b), this.scale0 * (1 - b * 0.5)); }
    this.char.update(dt);
  }
  // top of the head in world space (for speech bubbles)
  headTop(out = new THREE.Vector3()) {
    this.char.headGroup.getWorldPosition(out);
    if (!this._lie) out.y += 0.62; else out.y += 0.5;
    return out;
  }
  dispose() { this.char.dispose(); }
}
