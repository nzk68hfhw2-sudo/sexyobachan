// =====================================================================
// HOVER — hold jump in the air to stay up, until the gauge runs out (the code calls it kiai)
// =====================================================================
import './34_combo.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, GUNS, V3, keys, player, scene, spark, state, toast, whoosh } from './main.js';
import { rr2, world } from './10_destroy.js';
import { _cp, drive } from './11_cars.js';
import { aimTarget } from './14_aim.js';
import { buildGunMesh } from './16_weapons2.js';
import { ramEnemies } from './17_enemies.js';
import { heli } from './18_heli.js';
import { ACH } from './21_ach.js';
import { tank } from './29_tank.js';
import { perk } from './43_shop.js';
import { tr } from './i18n/i18n.ts';
Object.assign(world, { kiaiT: 0, udon: 0 });
export const kiai = { fuel: 1, on: false, lock: false, fx: 0, hinted: false };
export function kiaiStep(dt) { // on foot only, called from the movement code right after gravity
  const want = keys.Space && !player.onGround && !kiai.lock && player.vy < 3;
  kiai.on = want;
  if (want) {
    player.vy = Math.min(11, player.vy + (world.grav + 18) * dt);
    kiai.fuel -= dt / (4.5 * perk.kia);
    world.kiaiT += dt;
    if (!kiai.hinted) { kiai.hinted = true; toast(tr('ホバー中（ジャンプ長押し）', 'Hovering (hold jump)')); }
    kiai.fx -= dt;
    if (kiai.fx <= 0) { kiai.fx = 0.07; _cp.set(player.pos.x + rr2(-0.3, 0.3), player.pos.y - 0.1, player.pos.z + rr2(-0.3, 0.3)); spark(_cp, 0.45, 0x9ff8ff, 0.22); }
    if (kiai.fuel <= 0) { kiai.fuel = 0; kiai.lock = true; toast(tr('ホバーのゲージ切れ', 'Hover gauge empty')); }
  }
  if (player.onGround) { kiai.fuel = Math.min(1, kiai.fuel + dt / 2.2); if (kiai.fuel > 0.3) kiai.lock = false; }
}
export function updateKiaiHud() {
  const el = $('hudKiai'), n = Math.ceil(kiai.fuel * 5), txt = kiai.fuel < 0.999 ? `${tr('ホバー', 'Hover')} ${'▮'.repeat(n)}${'▯'.repeat(5 - n)}` : '';
  if (el.textContent !== txt) el.textContent = txt;
}
ACH.push(['ki1', ['ホバーマスター', 'Hover master'], ['ホバーで合計30秒浮く（空中でジャンプ長押し）', 'Hover for 30 seconds in total (hold jump in the air)'], () => world.kiaiT >= 30]);

// =====================================================================
// GRAPPLE — a steel cable with a hook. Aim, fire, get pulled to wherever it caught
// =====================================================================
export const udon = { t: 0, ax: 0, ay: 0, az: 0, m: null };
const _ut = new V3();
{
  const steel = new THREE.MeshStandardMaterial({ color: 0x6f7682, roughness: 0.4, metalness: 0.8 });
  udon.m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5).rotateX(Math.PI / 2), steel); // the cable: stretched from the hand to the hook
  udon.hook = new THREE.Group(); // three prongs on a shank, at the far end
  udon.hook.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6).rotateX(Math.PI / 2), steel));
  for (let k = 0; k < 3; k++) { const pr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.36), steel); pr.position.set(Math.cos(k * 2.094) * 0.14, Math.sin(k * 2.094) * 0.14, 0.12); pr.rotation.set(Math.sin(k * 2.094) * 0.7, -Math.cos(k * 2.094) * 0.7, 0); udon.hook.add(pr); }
  for (const o of [udon.m, udon.hook]) { o.visible = false; o.frustumCulled = false; scene.add(o); }
}
export function fireUdon() {
  if (drive.car || heli.ride || tank.ride) { toast(tr('乗り物に乗っている間は使えません', 'Not while you are in a vehicle')); return; }
  aimTarget(_ut);
  if (Math.hypot(_ut.x - player.pos.x, _ut.y - player.pos.y, _ut.z - player.pos.z) < 4) return;
  udon.ax = _ut.x; udon.ay = _ut.y; udon.az = _ut.z; udon.t = 2.4;
  world.udon++; whoosh();
}
export function updateUdon(dt) {
  if (udon.t <= 0) return;
  udon.t -= dt;
  const hx = player.pos.x, hy = player.pos.y + 1.2, hz = player.pos.z;
  const dx = udon.ax - hx, dy = udon.ay - hy, dz = udon.az - hz, d = Math.hypot(dx, dy, dz);
  if (d < 3.2 || udon.t <= 0 || drive.car || heli.ride || tank.ride || state !== 'play') {
    udon.t = 0; udon.m.visible = udon.hook.visible = false; if (d < 3.2) player.vy = Math.max(player.vy, 7); return;
  }
  player.vel.x = dx / d * 52; player.vel.z = dz / d * 52; player.vy = dy / d * 52 + 3; player.onGround = false;
  udon.m.visible = true; udon.m.position.set(hx + dx / 2, hy + dy / 2, hz + dz / 2); udon.m.lookAt(udon.ax, udon.ay, udon.az);
  udon.m.scale.set(1, 1, d);
  udon.hook.visible = true; udon.hook.position.set(udon.ax, udon.ay, udon.az); udon.hook.lookAt(udon.ax + dx, udon.ay + dy, udon.az + dz);
  ramEnemies(hx, hy, hz, 1.2, 14, player.vel.x * 0.4, player.vel.z * 0.4); // flying into a robot at this speed hurts it
}
{
  const g = { id: 'hook', n: 'グラップリングフック', en: 'Grappling hook', rate: 0.7, auto: false, speed: 1, spread: 0, pel: 1, snd: [320, 0.25, 0.15], c: 0xd0d4dc, dmg: 0,
    parts: [[.09, .11, .32, 0, .07, .14, 0], [.05, .05, .2, 0, .08, .38, 2], [.14, .03, .03, 0, .08, .49, 2], [.03, .1, .03, 0, .08, .49, 2], [.05, .12, .06, 0, -.03, .04, 1]], muz: .5,
    shoot() { fireUdon(); } };
  buildGunMesh(g); GUNS.push(g);
}
ACH.push(['ud1', ['フックの達人', 'Hook expert'], ['グラップリングフックで20回移動する', 'Travel by grappling hook 20 times'], () => world.udon >= 20]);
