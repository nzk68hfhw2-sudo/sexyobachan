// Small effects: falling debris, steam puffs, sparkles, drips
import * as THREE from 'three';
import { G } from './core.js';
import { radialSprite } from './tex.js';
import { rand, TAU } from './util.js';

const debris = [], sprites = [];
const spritePool = [];

// obj must already be in world space under G.scene
export function addDebris(obj, vel, floorY, opts = {}) {
  debris.push({ obj, vel: vel.clone(), spin: new THREE.Vector3(rand(-4, 4), rand(-2, 2), rand(-4, 4)), floorY, landed: false, t: 0, life: opts.life || 2.6, onLand: opts.onLand, bounce: opts.bounce || 0, radius: opts.radius || 0.05, squash: opts.squash !== false, base: obj.scale.clone() });
}
function getSprite(kind) {
  let s = spritePool.pop();
  if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); }
  s.material.map = radialSprite(kind); s.material.opacity = 1; s.material.color.setHex(0xffffff); s.material.rotation = 0; s.material.blending = THREE.NormalBlending;
  return s;
}
// kind: 'puff' (steam), 'spark', 'glow'
export function spawnSprite(kind, pos, opts = {}) {
  const s = getSprite(kind === 'steam' ? 'puff' : kind);
  s.position.copy(pos); const sc = opts.size || 0.05; s.scale.set(sc, sc, sc);
  if (opts.color != null) s.material.color.setHex(opts.color);
  if (opts.add) s.material.blending = THREE.AdditiveBlending;
  s.renderOrder = 20;
  (opts.parent || G.scene).add(s);
  sprites.push({ s, t: 0, life: opts.life || 1, vel: opts.vel ? opts.vel.clone() : new THREE.Vector3(0, 0.05, 0), grow: opts.grow == null ? 1.5 : opts.grow, size: sc, alpha: opts.alpha == null ? 0.8 : opts.alpha, spin: opts.spin || 0, grav: opts.grav || 0, wob: opts.wob || 0, seed: Math.random() * 10 });
  return s;
}
export function steam(pos, n = 1, opts = {}) {
  for (let i = 0; i < n; i++) spawnSprite('steam', tmp.copy(pos).add(tmp2.set(rand(-0.015, 0.015), rand(0, 0.01), rand(-0.015, 0.015))), { size: rand(0.03, 0.05), life: rand(1.2, 2.0), vel: tmp3.set(rand(-0.01, 0.01), rand(0.05, 0.09), 0), grow: 2.4, alpha: opts.alpha || 0.5, wob: 0.02, color: opts.color, parent: opts.parent });
}
export function sparkle(pos, n = 6, color = 0xfff2a8, spread = 0.08, opts = {}) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), sp = rand(0.3, 1) * spread * 3;
    spawnSprite('spark', pos, { size: rand(0.015, 0.035) * (opts.size || 1), life: rand(0.5, 0.9), vel: tmp3.set(Math.cos(a) * sp, rand(0.05, 0.3), Math.sin(a) * sp * 0.4), grow: 0.2, alpha: 1, color, spin: rand(-4, 4), grav: 0.5, add: true, parent: opts.parent });
  }
}
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();

export function updateFx(dt) {
  for (let i = debris.length - 1; i >= 0; i--) {
    const d = debris[i], o = d.obj; d.t += dt;
    if (!d.landed) {
      d.vel.y -= 9.8 * dt * 0.55;
      o.position.addScaledVector(d.vel, dt);
      o.rotation.x += d.spin.x * dt; o.rotation.z += d.spin.z * dt;
      if (o.position.y - d.radius * 0.5 <= d.floorY) {
        o.position.y = d.floorY + d.radius * 0.5;
        if (d.bounce > 0 && Math.abs(d.vel.y) > 0.6) { d.vel.y *= -d.bounce; d.vel.x *= 0.7; d.vel.z *= 0.7; if (d.onLand) d.onLand(o, true); }
        else {
          d.landed = true; d.t = 0;
          if (d.squash) { o.rotation.set(0, o.rotation.y, 0); o.scale.set(d.base.x * 1.35, d.base.y * 0.38, d.base.z * 1.35); o.position.y = d.floorY + d.radius * 0.2; }
          if (d.onLand) d.onLand(o, false);
        }
      }
    } else if (d.t > d.life) {
      const k = Math.max(0, 1 - (d.t - d.life) / 0.35);
      o.scale.multiplyScalar(Math.max(0.001, k / Math.max(0.001, d.lastK || 1))); d.lastK = k;
      if (k <= 0) { o.parent && o.parent.remove(o); debris.splice(i, 1); }
    }
  }
  for (let i = sprites.length - 1; i >= 0; i--) {
    const p = sprites[i], s = p.s; p.t += dt;
    const k = p.t / p.life;
    if (k >= 1) { s.parent && s.parent.remove(s); spritePool.push(s); sprites.splice(i, 1); continue; }
    p.vel.y -= p.grav * dt;
    s.position.addScaledVector(p.vel, dt);
    if (p.wob) s.position.x += Math.sin(p.t * 3 + p.seed) * p.wob * dt;
    const sc = p.size * (1 + (p.grow - 1) * k); s.scale.set(sc, sc, sc);
    s.material.opacity = p.alpha * (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85);
    s.material.rotation += p.spin * dt;
  }
}
// anything still flying / fading? (the render loop draws every frame while this is true)
export function fxRunning() { return sprites.length > 0 || debris.some((d) => !d.landed || d.t > d.life); }
export function clearDebris() { for (const d of debris) d.obj.parent && d.obj.parent.remove(d.obj); debris.length = 0; }
