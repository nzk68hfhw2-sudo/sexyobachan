// =====================================================================
// UFO — a flyable saucer with a tractor beam. E boards it; E with nothing nearby summons it.
// =====================================================================
import './17_boss.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, HALF, V3, camYaw, groundY, keys, player, pushOut, scene, setJumpReq, toast, weapon, whoosh } from './main.js';
import { damage, pickNow, rectAt, rr2, world } from './10_destroy.js';
import { _cp, cars, drive, explodeCar, nearestCar, setToggleCar, toggleCar } from './11_cars.js';
import { flingNpc, npcs } from './12_npc.js';
import { addChaos, banner } from './13_chaos.js';
import { chairs, flingChair } from './15_chairs.js';
import { pull } from './16_weapons2.js';
import { boss, hurtBoss } from './17_boss.js';
import { perk } from './43_shop.js';
export const ufo = { x: 14, y: 1.3, z: 34, vx: 0, vy: 0, vz: 0, sp: 0, ride: false, beam: false, grp: new THREE.Group(), beamMesh: null, lights: null };
{
  const hull = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 12), new THREE.MeshStandardMaterial({ color: 0xb8c0cc, roughness: 0.25, metalness: 0.9 }));
  hull.scale.y = 0.28; hull.castShadow = true; ufo.grp.add(hull);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 10, 0, 6.283, 0, 1.6), new THREE.MeshStandardMaterial({ color: 0x7af0ff, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.6, emissive: 0x1a6070 }));
  dome.position.y = 0.5; ufo.grp.add(dome);
  ufo.lights = new THREE.Group();
  for (let k = 0; k < 10; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), new THREE.MeshBasicMaterial({ color: k % 2 ? 0xff4ad0 : 0x4affc0 })); const a = k / 10 * 6.283; l.position.set(Math.cos(a) * 3.1, -0.15, Math.sin(a) * 3.1); ufo.lights.add(l); }
  ufo.grp.add(ufo.lights);
  ufo.beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 7, 1, 20, 1, true).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: 0x7affc0, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  ufo.beamMesh.visible = false; ufo.grp.add(ufo.beamMesh);
  ufo.grp.position.set(ufo.x, ufo.y, ufo.z); scene.add(ufo.grp);
}
const UFO_LINES = ['UFO「乗れ。理由は聞くな」', 'UFOを呼んだ（来た）（早い）', 'UFO「駐車場代は概念で払え」'];
// E key / 乗る button: UFO first if close, then cars, otherwise summon the UFO
const _toggleCar = toggleCar;
setToggleCar(function () {
  if (ufo.ride) {
    ufo.ride = false; ufo.beam = false; player.group.visible = true;
    player.pos.set(ufo.x, ufo.y - 1.2, ufo.z); player.vel.set(ufo.vx, 0, ufo.vz); player.vy = 2; player.onGround = false;
    toast('UFOから降りた（落ちてる）'); $('tCar').classList.remove('on'); return;
  }
  if (drive.car) return _toggleCar();
  const d = Math.hypot(ufo.x - player.pos.x, ufo.z - player.pos.z);
  if (d < 9 && Math.abs(ufo.y - player.pos.y) < 40) { ufo.ride = true; player.group.visible = false; whoosh(); banner('UFOに搭乗', 'Space：上昇　X：下降　撃つボタン：吸い上げビーム'); $('tCar').classList.add('on'); return; }
  if (nearestCar(6)) return _toggleCar();
  ufo.x = player.pos.x + Math.sin(player.facing) * 5; ufo.z = player.pos.z + Math.cos(player.facing) * 5; ufo.y = player.pos.y + 14; ufo.vx = ufo.vz = 0;
  whoosh(); toast(pickNow(UFO_LINES));
});
export function flyUfo(dt, ix, iz, dash) {
  const maxV = (dash ? 70 : 34) * world.speedMul * perk.spd;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
  const tx = (fx * iz + rx * ix) * maxV, tz = (fz * iz + rz * ix) * maxV;
  ufo.vx += (tx - ufo.vx) * Math.min(1, dt * 2.5); ufo.vz += (tz - ufo.vz) * Math.min(1, dt * 2.5);
  const up = (keys.Space ? 1 : 0) - (keys.KeyX || keys.ControlLeft ? 1 : 0);
  ufo.vy += (up * 22 - ufo.vy) * Math.min(1, dt * 3);
  setJumpReq(false);
  ufo.x += ufo.vx * dt; ufo.y += ufo.vy * dt; ufo.z += ufo.vz * dt;
  ufo.y = Math.max(2.2, Math.min(330, ufo.y));
  _cp.set(ufo.x, ufo.y, ufo.z); pushOut(_cp, 3.6); if (_cp.x !== ufo.x || _cp.z !== ufo.z) { ufo.vx *= 0.3; ufo.vz *= 0.3; ufo.x = _cp.x; ufo.z = _cp.z; }
  ufo.x = Math.max(-HALF - 200, Math.min(HALF + 200, ufo.x)); ufo.z = Math.max(-HALF - 200, Math.min(HALF + 200, ufo.z));
  ufo.sp = Math.hypot(ufo.vx, ufo.vz);
  player.pos.set(ufo.x, ufo.y, ufo.z); player.vel.set(0, 0, 0); player.vy = 0; player.onGround = true;
  if (ufo.sp > 1) player.facing = Math.atan2(ufo.vx, ufo.vz);
  ufo.beam = weapon.firing;
}
const _uh = { p: new V3() };
export function updateUfo(dt, t) {
  const g = ufo.grp;
  if (!ufo.ride) { // drift down and idle
    const gy = groundY(ufo.x, ufo.z) + 1.3 + Math.sin(t * 2) * 0.15;
    ufo.y += (gy - ufo.y) * Math.min(1, dt * 0.8); ufo.vx *= 0.9; ufo.vz *= 0.9; ufo.beam = false;
  }
  g.position.set(ufo.x, ufo.y, ufo.z);
  g.rotation.z = -ufo.vx * 0.008; g.rotation.x = ufo.vz * 0.008;
  ufo.lights.rotation.y += dt * 3;
  ufo.beamMesh.visible = ufo.beam;
  if (ufo.beam) {
    const H = ufo.y; ufo.beamMesh.scale.set(1, H, 1); ufo.beamMesh.material.opacity = 0.2 + Math.sin(t * 30) * 0.08;
    _uh.p.set(ufo.x, ufo.y - 1, ufo.z);
    const R = 7.5;
    for (const n of npcs) { if (n.st === 2) continue; const d = Math.hypot(n.x - ufo.x, n.z - ufo.z); if (d < R && n.y < ufo.y) { if (n.st === 0) flingNpc(n, 0, 5, 0); if (pull(n, _uh, 15) < 3) { n.vx = rr2(-25, 25); n.vy = 10; n.vz = rr2(-25, 25); n.x += n.vx * 0.2; n.z += n.vz * 0.2; addChaos(40); } n.b = 1; } }
    for (const c of cars) { if (c.mode === 1) continue; const d = Math.hypot(c.x - ufo.x, c.z - ufo.z); if (d < R && c.y < ufo.y) { if (c.mode !== 2) explodeCar(c, 0, 0, true); if (pull(c, _uh, 14) < 4) { c.vx = rr2(-30, 30); c.vy = 8; c.vz = rr2(-30, 30); c.x += c.vx * 0.2; c.z += c.vz * 0.2; } } }
    for (const c of chairs) { const d = Math.hypot(c.x - ufo.x, c.z - ufo.z); if (d < R && c.y < ufo.y) { if (c.st !== 1) flingChair(c, 0, 5, 0); if (pull(c, _uh, 15) < 3) { c.vx = rr2(-25, 25); c.vz = rr2(-25, 25); c.x += c.vx * 0.2; c.z += c.vz * 0.2; } } }
    const r = rectAt(ufo.x, 2, ufo.z, 3); if (r && !r.tower) damage(r, 45 * dt);
    if (boss.on && Math.hypot(boss.x - ufo.x, boss.z - ufo.z) < 12) hurtBoss(60 * dt);
  }
}
