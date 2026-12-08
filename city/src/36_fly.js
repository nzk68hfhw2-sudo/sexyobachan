// =====================================================================
// KIAI — hold jump in the air and willpower keeps you up, until it runs out
// =====================================================================
import './35_deadline.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, GUNS, V3, keys, player, scene, spark, state, toast, whoosh } from './main.js';
import { pickNow, rr2, world } from './10_destroy.js';
import { _cp, drive } from './11_cars.js';
import { flingNpc, npcs } from './12_npc.js';
import { aimTarget } from './14_missions.js';
import { buildGunMesh } from './16_weapons2.js';
import { ufo } from './18_ufo.js';
import { ACH } from './21_ach.js';
import { giantS } from './26_giant.js';
import { tank } from './29_tank.js';
import { law } from './38_law.js';
import { perk } from './43_shop.js';
Object.assign(world, { kiaiT: 0, udon: 0 });
export const kiai = { fuel: 1, on: false, lock: false, fx: 0, hinted: false };
export function kiaiStep(dt) { // on foot only, called from the movement code right after gravity
  const want = keys.Space && !player.onGround && !kiai.lock && player.vy < 3;
  kiai.on = want;
  if (want) {
    player.vy = Math.min(11, player.vy + (world.grav + 18) * dt);
    if (!law.kiai) kiai.fuel -= dt / (4.5 * perk.kia);
    world.kiaiT += dt;
    if (!kiai.hinted) { kiai.hinted = true; toast('気合いで浮いています（JUMP長押し）'); }
    kiai.fx -= dt;
    if (kiai.fx <= 0) { kiai.fx = 0.07; _cp.set(player.pos.x + rr2(-0.3, 0.3), player.pos.y - 0.1, player.pos.z + rr2(-0.3, 0.3)); spark(_cp, 0.45, 0x9ff8ff, 0.22); }
    if (kiai.fuel <= 0) { kiai.fuel = 0; kiai.lock = true; toast('気合いが切れました（落ちます）'); }
  }
  if (player.onGround) { kiai.fuel = Math.min(1, kiai.fuel + dt / 2.2); if (kiai.fuel > 0.3) kiai.lock = false; }
}
export function updateKiaiHud() {
  const el = $('hudKiai'), n = Math.ceil(kiai.fuel * 5), txt = kiai.fuel < 0.999 ? `気合い ${'▮'.repeat(n)}${'▯'.repeat(5 - n)}` : '';
  if (el.textContent !== txt) el.textContent = txt;
}
ACH.push(['ki1', '気合い（物理）', '気合いで合計30秒浮く（空中でJUMP長押し）', () => world.kiaiT >= 30]);

// =====================================================================
// UDON WIRE — a noodle grapple. Aim, fire, get slurped to wherever it stuck
// =====================================================================
const UDON_LINES = ['うどんで移動しています', 'コシが強い', '麺がのびる前に着いて', 'ずるずる（移動音）', '空にうどんが刺さった', 'すすられているのは、あなたです'];
export const udon = { t: 0, ax: 0, ay: 0, az: 0, m: null };
const _ut = new V3();
{
  udon.m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 6).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.55, emissive: 0x554a30 }));
  udon.m.visible = false; udon.m.frustumCulled = false; scene.add(udon.m);
}
export function fireUdon() {
  if (drive.car || ufo.ride || tank.ride) { toast('乗り物の中ではすすれません'); return; }
  aimTarget(_ut);
  if (Math.hypot(_ut.x - player.pos.x, _ut.y - player.pos.y, _ut.z - player.pos.z) < 4) return;
  udon.ax = _ut.x; udon.ay = _ut.y; udon.az = _ut.z; udon.t = 2.4;
  world.udon++; whoosh(); if (Math.random() < 0.5) toast(pickNow(UDON_LINES));
}
export function updateUdon(dt, t) {
  if (udon.t <= 0) return;
  udon.t -= dt;
  const hx = player.pos.x, hy = player.pos.y + 1.2 * giantS, hz = player.pos.z;
  const dx = udon.ax - hx, dy = udon.ay - hy, dz = udon.az - hz, d = Math.hypot(dx, dy, dz);
  if (d < 3.2 || udon.t <= 0 || drive.car || ufo.ride || tank.ride || state !== 'play') {
    udon.t = 0; udon.m.visible = false; if (d < 3.2) player.vy = Math.max(player.vy, 7); return;
  }
  player.vel.x = dx / d * 52; player.vel.z = dz / d * 52; player.vy = dy / d * 52 + 3; player.onGround = false;
  udon.m.visible = true; udon.m.position.set(hx + dx / 2, hy + dy / 2, hz + dz / 2); udon.m.lookAt(udon.ax, udon.ay, udon.az);
  udon.m.scale.set(1 + Math.sin(t * 40) * 0.25, 1 + Math.cos(t * 33) * 0.25, d);
  // anyone standing in the way of lunch
  for (const n of npcs) { if (n.st !== 0) continue; if (Math.abs(n.x - hx) < 2 && Math.abs(n.z - hz) < 2 && Math.abs(n.y - player.pos.y) < 3) flingNpc(n, player.vel.x * 0.5 + rr2(-4, 4), 8 + Math.random() * 6, player.vel.z * 0.5 + rr2(-4, 4)); }
}
{
  const g = { n: 'うどんワイヤー', rate: 0.7, auto: false, speed: 1, spread: 0, pel: 1, snd: [320, 0.25, 0.15], c: 0xfff3d6, dmg: 0,
    parts: [[.16, .1, .16, 0, .1, .2, 0xb5462a], [.12, .04, .12, 0, .16, .2, 0xfff3d6], [.04, .04, .3, 0, .12, .38, 0xfff3d6], [.05, .12, .06, 0, .0, .1, 1]], muz: .5,
    shoot() { fireUdon(); } };
  buildGunMesh(g); GUNS.push(g);
}
ACH.push(['ud1', 'コシが強い', 'うどんワイヤーで20回移動する', () => world.udon >= 20]);
