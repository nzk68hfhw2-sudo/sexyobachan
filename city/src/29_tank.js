// =====================================================================
// TANK — parked near the player. Pushes buildings down, fires its main gun, crushes cars and robots
// =====================================================================
import './28_touch.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, HALF, PJ, V3, addRecoil, camPitch, camYaw, flash, groundY, gunSound, player, pushOut, scene, setFlashT, setJumpReq, snapToRoad, state, weapon, whoosh } from './main.js';
import { damage, rectAt, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { _cp, cars, drive, explodeCar, setToggleCar, toggleCar } from './11_cars.js';
import { flingNpc, npcs } from './12_npc.js';
import { banner } from './13_chaos.js';
import { aimTarget } from './14_aim.js';
import { heli } from './18_heli.js';
import { ACH } from './21_ach.js';
import { perk } from './43_shop.js';
import { tr } from './i18n/i18n.ts';
Object.assign(world, { tankKill: 0, tankShot: 0 });
const TANK_GUN = { n: '戦車砲', rate: 0.75, speed: 95, rocket: true, splash: 15, dmg: 260, c: 0xffc060, snd: [55, 0.6, 1.0], lay: 'boom' };
/** how much higher the camera and the aim sit while the player is in the tank */
export const rideH = () => (tank.ride ? 1.5 : 0);
export const tank = { x: -6.5, y: 0, z: 12, yaw: 2.4, v: 0, vy: 0, cd: 0, ride: false, kick: 0, grp: new THREE.Group(), tur: new THREE.Group(), bar: new THREE.Group(), mz: new THREE.Object3D(), beacon: null };
{
  const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, metalness: 0.2 });
  const box = (w, h, d, x, y, z, c, par) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); m.castShadow = true; (par || tank.grp).add(m); return m; };
  box(3.2, 1.0, 5.2, 0, 1.05, 0, 0x5d6f3a);
  box(3.0, 0.5, 1.3, 0, 0.9, 2.85, 0x55653a).rotation.x = -0.5;
  box(0.85, 0.95, 5.6, -1.75, 0.5, 0, 0x23251f); box(0.85, 0.95, 5.6, 1.75, 0.5, 0, 0x23251f);
  tank.tur.position.set(0, 1.55, -0.2);
  box(2.2, 0.8, 2.5, 0, 0.4, 0, 0x687a41, tank.tur);
  box(0.6, 0.3, 0.6, 0.55, 0.95, -0.45, 0x3c4a25, tank.tur);
  tank.bar.position.set(0, 0.45, 1.1);
  const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 3.4, 10).rotateX(Math.PI / 2).translate(0, 0, 1.7), mat(0x3c4a25)); brl.castShadow = true; tank.bar.add(brl);
  tank.mz.position.set(0, 0, 3.5); tank.bar.add(tank.mz);
  tank.tur.add(tank.bar); tank.grp.add(tank.tur);
  // findable from street level
  tank.beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 70, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0x9aff5a, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  tank.beacon.position.y = 38; tank.grp.add(tank.beacon);
  tank.grp.position.set(tank.x, tank.y, tank.z); tank.grp.rotation.y = tank.yaw; scene.add(tank.grp);
}
function boardTank() {
  tank.ride = true; player.group.visible = false; $('tCar').classList.add('on'); whoosh();
  banner(tr('戦車', 'TANK'), tr('撃つ：主砲　体当たりでビルや車を押しつぶせる', 'Fire: main gun   Drive into buildings and cars to crush them'));
}
const _toggleCar3 = toggleCar;
setToggleCar(function () {
  if (tank.ride) {
    tank.ride = false; player.group.visible = true;
    _cp.set(tank.x + Math.cos(tank.yaw) * 3.8, tank.y, tank.z - Math.sin(tank.yaw) * 3.8); pushOut(_cp, 0.6);
    player.pos.set(_cp.x, tank.y + 0.3, _cp.z); player.vel.set(0, 0, 0); player.vy = 3; player.onGround = false;
    $('tCar').classList.remove('on'); return;
  }
  if (!drive.car && !heli.ride && Math.hypot(tank.x - player.pos.x, tank.z - player.pos.z) < 6.5 && Math.abs(tank.y - player.pos.y) < 6) { boardTank(); return; }
  return _toggleCar3();
});
const _tm = new V3(), _tt = new V3(), _td = new V3();
function fireTank() {
  const p = PJ.find((x) => x.life <= 0); if (!p) return;
  tank.cd = TANK_GUN.rate; tank.kick = 1;
  tank.mz.getWorldPosition(_tm); aimTarget(_tt); _td.copy(_tt).sub(_tm).normalize();
  p.m.position.copy(_tm); p.v.copy(_td).multiplyScalar(TANK_GUN.speed); p.life = 2.4; p.g = TANK_GUN; p.m.visible = true; p.m.material.color.setHex(TANK_GUN.c);
  p.m.scale.set(0.42, 0.42, 1.5); p.m.lookAt(_tm.x + _td.x, _tm.y + _td.y, _tm.z + _td.z);
  flash.position.copy(_tm); flash.scale.setScalar(3.6); flash.material.color.setHex(0xffe9a0); flash.visible = true; setFlashT(0.07);
  gunSound(TANK_GUN); addRecoil(0.05); setShake(Math.max(shake, 0.35)); tank.v -= 3; world.tankShot++;
}
export function driveTank(dt, ix, iz, dash) {
  const maxV = (dash ? 25 : 15) * perk.spd;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
  const wx = fx * iz + rx * ix, wz = fz * iz + rz * ix, m = Math.min(1, Math.hypot(wx, wz));
  if (m > 0.1) { // the hull turns toward where you push, then goes
    const want = Math.atan2(wx, wz), d = Math.atan2(Math.sin(want - tank.yaw), Math.cos(want - tank.yaw));
    tank.yaw += Math.max(-2.4 * dt, Math.min(2.4 * dt, d));
    tank.v += (maxV * m * Math.max(0, Math.cos(d)) - tank.v) * Math.min(1, dt * 1.8);
  } else tank.v -= tank.v * Math.min(1, dt * 2.5);
  const sx = Math.sin(tank.yaw), sz = Math.cos(tank.yaw);
  tank.x += sx * tank.v * dt; tank.z += sz * tank.v * dt;
  const gy = groundY(tank.x, tank.z);
  setJumpReq(false); // a tank does not jump
  tank.vy -= world.grav * dt; tank.y += tank.vy * dt;
  if (tank.y <= gy) { tank.y = gy; tank.vy = 0; }
  // buildings: lean on them until they give up
  _cp.set(tank.x, tank.y, tank.z); const bx = tank.x, bz = tank.z;
  pushOut(_cp, 2.4);
  if (Math.abs(_cp.x - bx) + Math.abs(_cp.z - bz) > 0.001) {
    const sg = Math.sign(tank.v || 1), hr = rectAt(bx + sx * 3.2 * sg, tank.y + 0.6, bz + sz * 3.2 * sg, 1.6);
    if (hr && !hr.tower && !hr.dead) { damage(hr, (130 + Math.abs(tank.v) * 30) * dt); setShake(Math.max(shake, 0.2)); rumble(0.25); if (hr.dead) world.tankKill++; }
    tank.x = _cp.x; tank.z = _cp.z; tank.v *= 1 - Math.min(1, dt * 3);
  }
  tank.x = Math.max(-HALF + 3, Math.min(HALF - 3, tank.x)); tank.z = Math.max(-HALF + 3, Math.min(HALF - 3, tank.z));
  // everything smaller than a tank
  const sp = Math.abs(tank.v);
  if (sp > 2 || tank.y > gy + 0.5) {
    for (const o of cars) { if (o.mode === 1 || o.mode === 2) continue; const dx = o.x - tank.x, dz = o.z - tank.z; if (Math.abs(dx) < 4.2 && Math.abs(dz) < 4.2 && Math.hypot(dx, dz) < 4 && Math.abs(o.y - tank.y) < 2.5) { explodeCar(o, sx * tank.v * 1.2, sz * tank.v * 1.2, false); setShake(Math.max(shake, 0.25)); } }
    for (const n of npcs) { if (n.st !== 0) continue; const dx = n.x - tank.x, dz = n.z - tank.z; if (Math.abs(dx) < 4 && Math.abs(dz) < 4 && Math.hypot(dx, dz) < 2.7 + 0.5 * n.sc && n.y - tank.y < 3) flingNpc(n, sx * tank.v * 0.8 + rr2(-5, 5), 7 + sp * 0.4, sz * tank.v * 0.8 + rr2(-5, 5)); }
  }
  player.pos.set(tank.x, tank.y, tank.z); player.vel.set(0, 0, 0); player.vy = 0; player.onGround = true; player.facing = tank.yaw;
}
export function updateTank(dt, t) {
  tank.cd -= dt; tank.kick = Math.max(0, tank.kick - dt * 5);
  if (tank.ride) {
    const ap = Math.max(-0.12, Math.min(0.7, -(camPitch - 0.3) * 1.15));
    const d = camYaw + Math.PI - tank.yaw - tank.tur.rotation.y;
    tank.tur.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 7);
    tank.bar.rotation.x += (-ap - tank.bar.rotation.x) * Math.min(1, dt * 8);
    if (state === 'play' && weapon.firing && tank.cd <= 0) fireTank();
  } else {
    tank.v = 0;
    const gy = groundY(tank.x, tank.z);
    if (tank.y > gy) { tank.vy -= world.grav * dt; tank.y = Math.max(gy, tank.y + tank.vy * dt); } else { tank.y = gy; tank.vy = 0; }
    const d = Math.hypot(tank.x - player.pos.x, tank.z - player.pos.z);
    if (state === 'play' && d > 170) { // it follows you around the city and parks nearby
      const a = camYaw + Math.PI + rr2(-0.5, 0.5), r = snapToRoad(player.pos.x + Math.sin(a) * 46, player.pos.z + Math.cos(a) * 46);
      _cp.set(r[0] + 3.5, 0, r[1] + 3.5); pushOut(_cp, 2.8);
      tank.x = _cp.x; tank.z = _cp.z; tank.yaw = rr2(0, 6.28); tank.y = groundY(tank.x, tank.z);
    }
  }
  tank.beacon.visible = !tank.ride; tank.beacon.material.opacity = 0.4 + Math.sin(t * 3) * 0.15;
  tank.bar.position.z = 1.1 - tank.kick * 0.5;
  const g = tank.grp; g.position.set(tank.x, tank.y, tank.z); g.rotation.y = tank.yaw;
}
ACH.push(['tk1', ['戦車乗り', 'Tank driver'], ['戦車に乗る', 'Get into the tank'], () => tank.ride]);
ACH.push(['tk2', ['ブルドーザー', 'Bulldozer'], ['戦車の体当たりでビルを5棟こわす', 'Ram down 5 buildings with the tank'], () => world.tankKill >= 5]);
