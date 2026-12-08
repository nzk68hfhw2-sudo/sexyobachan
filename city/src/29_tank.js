// =====================================================================
// TANK — insists it is a kei car. Rams buildings down, main gun, and it can jump (it should not)
// =====================================================================
import './28_touch.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, HALF, PJ, V3, camPitch, camYaw, flash, groundY, gunSound, jumpReq, player, pushOut, scene, setFlashT, setJumpReq, snapToRoad, state, toast, weapon, whoosh } from './main.js';
import { blast, damage, pickNow, rectAt, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { _cp, cars, drive, explodeCar, setToggleCar, toggleCar } from './11_cars.js';
import { boing, flingNpc, npcs, say } from './12_npc.js';
import { EVENTS, NEWS, banner } from './13_chaos.js';
import { aimTarget } from './14_missions.js';
import { chairs, flingChair } from './15_chairs.js';
import { ufo } from './18_ufo.js';
import { flingSausage, sausages, setRideH, sgRide } from './19_sausage.js';
import { ACH } from './21_ach.js';
import { perk } from './43_shop.js';
Object.assign(world, { tankKill: 0, tankJump: 0, tankShot: 0 });
const TANK_LINES = ['戦車「軽自動車です」', '戦車「車検は通ってます（気持ちは）」', '戦車「燃費？ リッター300メートルです」', '戦車「エコカー減税の対象のはず」', '戦車「乗って。免許は心にあるでしょ」', '戦車「路駐じゃないです。待機です」', '戦車「主砲？ これはウインカーです」', '戦車「小回りがきくのが自慢です（きかない）」'];
const TANK_HIT = ['戦車「いまの、ウインカーです」', '戦車「車線変更しました（ビルごと）」', '戦車「ゴールド免許です」', '戦車「当たってません。向こうが来ました」', '戦車「軽なので被害も軽いはず」'];
const TANK_LAND = ['着地（震度あり）', '軽自動車は、跳ねる（跳ねない）', 'サスペンションが泣いています', '道路「やめて」'];
const TANK_GUN = { n: '戦車砲', rate: 0.75, speed: 95, rocket: true, splash: 15, dmg: 260, c: 0xffc060, snd: [55, 0.6, 1.0] };
export const tank = { x: -6.5, y: 0, z: 12, yaw: 2.4, v: 0, vy: 0, cd: 0, ride: false, sc: 1.7, talk: 5, kick: 0, grp: new THREE.Group(), tur: new THREE.Group(), bar: new THREE.Group(), mz: new THREE.Object3D(), beacon: null };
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
  // the plate it uses as evidence
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 52; const c = cv.getContext('2d');
  c.fillStyle = '#ffe14a'; c.fillRect(0, 0, 256, 52); c.fillStyle = '#16101f'; c.font = '900 36px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('軽自動車です', 128, 28);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.56), new THREE.MeshBasicMaterial({ map: tx })); pl.position.set(s * 1.62, 1.26, 0); pl.rotation.y = s * Math.PI / 2; tank.grp.add(pl); }
  // beginner-driver mark on the back
  const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 64; const d = cv2.getContext('2d');
  for (const [col, x0, x1] of [['#ffd400', 6, 32], ['#2bb24c', 58, 32]]) { d.fillStyle = col; d.beginPath(); d.moveTo(32, 14); d.lineTo(x0, 4); d.lineTo(x0, 40); d.lineTo(32, 60); d.closePath(); d.fill(); }
  const tx2 = new THREE.CanvasTexture(cv2); tx2.colorSpace = THREE.SRGBColorSpace;
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: tx2, transparent: true })); bm.position.set(0.9, 1.1, -2.62); bm.rotation.y = Math.PI; tank.grp.add(bm);
  // findable from street level
  tank.beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 70, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0x9aff5a, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  tank.beacon.position.y = 38; tank.grp.add(tank.beacon);
  tank.grp.position.set(tank.x, tank.y, tank.z); tank.grp.rotation.y = tank.yaw; scene.add(tank.grp);
}
function boardTank() {
  tank.ride = true; setRideH(1.5); player.group.visible = false; $('tCar').classList.add('on'); whoosh();
  banner('戦車に搭乗（自称・軽自動車）', '撃つ：主砲　JUMP：戦車ジャンプ　体当たり：ビルが折れる');
}
const _toggleCar3 = toggleCar;
setToggleCar(function () {
  if (tank.ride) {
    tank.ride = false; setRideH(0); player.group.visible = true;
    _cp.set(tank.x + Math.cos(tank.yaw) * 3.8, tank.y, tank.z - Math.sin(tank.yaw) * 3.8); pushOut(_cp, 0.6);
    player.pos.set(_cp.x, tank.y + 0.3, _cp.z); player.vel.set(0, 0, 0); player.vy = 3; player.onGround = false;
    $('tCar').classList.remove('on'); toast('戦車から降りた（路駐）'); return;
  }
  if (!drive.car && !ufo.ride && !sgRide && Math.hypot(tank.x - player.pos.x, tank.z - player.pos.z) < 6.5 && Math.abs(tank.y - player.pos.y) < 6) { boardTank(); return; }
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
  gunSound(TANK_GUN); setShake(Math.max(shake, 0.35)); tank.v -= 3; world.tankShot++;
}
export function driveTank(dt, ix, iz, dash) {
  const maxV = (dash ? 25 : 15) * world.speedMul * perk.spd;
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
  if (jumpReq && tank.y <= gy + 0.02) { tank.vy = 13; world.tankJump++; boing(); }
  setJumpReq(false);
  tank.vy -= world.grav * dt; tank.y += tank.vy * dt;
  if (tank.y <= gy) { if (tank.vy < -8) { blast(tank.x, 1, tank.z, 11, 150); toast(pickNow(TANK_LAND)); } tank.y = gy; tank.vy = 0; }
  // buildings: lean on them until they give up
  _cp.set(tank.x, tank.y, tank.z); const bx = tank.x, bz = tank.z;
  pushOut(_cp, 2.4);
  if (Math.abs(_cp.x - bx) + Math.abs(_cp.z - bz) > 0.001) {
    const sg = Math.sign(tank.v || 1), hr = rectAt(bx + sx * 3.2 * sg, tank.y + 0.6, bz + sz * 3.2 * sg, 1.6);
    if (hr && !hr.tower && !hr.dead) { damage(hr, (130 + Math.abs(tank.v) * 30) * dt); setShake(Math.max(shake, 0.2)); rumble(0.25); if (hr.dead) { world.tankKill++; say(tank, pickNow(TANK_HIT), 2.4); } }
    tank.x = _cp.x; tank.z = _cp.z; tank.v *= 1 - Math.min(1, dt * 3);
  }
  tank.x = Math.max(-HALF + 3, Math.min(HALF - 3, tank.x)); tank.z = Math.max(-HALF + 3, Math.min(HALF - 3, tank.z));
  // everything smaller than a tank
  const sp = Math.abs(tank.v);
  if (sp > 2 || tank.y > gy + 0.5) {
    for (const o of cars) { if (o.mode === 1 || o.mode === 2) continue; const dx = o.x - tank.x, dz = o.z - tank.z; if (Math.abs(dx) < 4.2 && Math.abs(dz) < 4.2 && Math.hypot(dx, dz) < 4 && Math.abs(o.y - tank.y) < 2.5) { explodeCar(o, sx * tank.v * 1.2, sz * tank.v * 1.2, false); setShake(Math.max(shake, 0.25)); } }
    for (const n of npcs) { if (n.st !== 0) continue; const dx = n.x - tank.x, dz = n.z - tank.z; if (Math.abs(dx) < 4 && Math.abs(dz) < 4 && Math.hypot(dx, dz) < 2.7 + 0.5 * n.sc && n.y - tank.y < 3) flingNpc(n, sx * tank.v * 0.8 + rr2(-5, 5), 7 + sp * 0.4, sz * tank.v * 0.8 + rr2(-5, 5)); }
    for (const c of chairs) { if (c.st === 1) continue; if (Math.hypot(c.x - tank.x, c.z - tank.z) < 3.2) flingChair(c, sx * tank.v + rr2(-4, 4), 9 + sp * 0.3, sz * tank.v + rr2(-4, 4)); }
    for (const s of sausages) { if (s.st !== 0 && s.st !== 2) continue; if (Math.hypot(s.x - tank.x, s.z - tank.z) < 3.4) flingSausage(s, sx * tank.v + rr2(-4, 4), 10 + sp * 0.3, sz * tank.v + rr2(-4, 4)); }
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
    tank.talk -= dt;
    if (tank.talk <= 0 && d < 18 && state === 'play') { tank.talk = 6 + Math.random() * 6; say(tank, pickNow(TANK_LINES), 3); }
  }
  tank.beacon.visible = !tank.ride; tank.beacon.material.opacity = 0.4 + Math.sin(t * 3) * 0.15;
  tank.bar.position.z = 1.1 - tank.kick * 0.5;
  const g = tank.grp; g.position.set(tank.x, tank.y, tank.z); g.rotation.y = tank.yaw;
}
EVENTS.push({ n: '納車のお知らせ（頼んでない）', s: '戦車が届きました。本人は軽自動車だと言っています', d: 12, on() {
  if (tank.ride) { toast('戦車「もう乗ってるでしょ」'); return; }
  const a = camYaw + Math.PI; _cp.set(player.pos.x + Math.sin(a) * 7, 0, player.pos.z + Math.cos(a) * 7); pushOut(_cp, 2.8);
  tank.x = _cp.x; tank.z = _cp.z; tank.y = groundY(tank.x, tank.z) + 30; tank.vy = 0; tank.yaw = a; tank.talk = 1.5; whoosh();
}, off() {} });
NEWS.push('【交通】戦車、軽自動車として車検に挑み、検査場が半壊', '【速報】路上駐車の戦車、「待機です」と供述', '【経済】軽自動車税、戦車にも適用か。本人は歓迎');
ACH.push(['tk1', '軽自動車（自称）', '戦車に乗る', () => tank.ride]);
ACH.push(['tk2', '車線変更（建物ごと）', '戦車の体当たりでビルを5棟たおす', () => world.tankKill >= 5]);
ACH.push(['tk3', '空飛ぶ軽自動車', '戦車で10回ジャンプする', () => world.tankJump >= 10]);
