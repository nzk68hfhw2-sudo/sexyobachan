// =====================================================================
// THE GRAVITY GUN, the helper that builds a gun's mesh, and METEORS
// =====================================================================
import './15_police.js'; // load order: the previous file first
import * as THREE from 'three';
import { GCOL, GUNS, V3, player, scene, spark, whoosh } from './main.js';
import { _dp, blast, rectAt, rr2 } from './10_destroy.js';
import { cars, drive, explodeCar } from './11_cars.js';
import { flingNpc, npcs } from './12_npc.js';
import { EVENTS, addChaos } from './13_chaos.js';
export function buildGunMesh(g) {
  const grp = new THREE.Group();
  for (const [sx, sy, sz, x, y, z, ci] of g.parts) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), typeof ci === 'number' ? GCOL[ci] : new THREE.MeshBasicMaterial({ color: ci }));
    m.position.set(x, y, z); m.castShadow = true; grp.add(m);
  }
  const mz = new THREE.Object3D(); mz.position.set(0, 0.06, g.muz); grp.add(mz);
  g.mesh = grp; g.muzzle = mz;
}
function liftAll(q, R) {
  for (const n of npcs) if (n.st === 0 && Math.hypot(n.x - q.x, n.z - q.z) < R) flingNpc(n, rr2(-2, 2), 15 + Math.random() * 12, rr2(-2, 2));
  for (const c of cars) if (c.mode !== 1 && c.mode !== 2 && Math.hypot(c.x - q.x, c.z - q.z) < R) { explodeCar(c, 0, 0, true); c.vy = 16 + Math.random() * 10; }
  if (!drive.car && Math.hypot(player.pos.x - q.x, player.pos.z - q.z) < R * 0.6) { player.vy = 17; player.onGround = false; }
  spark(q, R * 0.5, 0x9a7cff, 0.7); spark(q, R * 0.25, 0xffffff, 0.4); whoosh();
}
/** Sends `o` toward the point h.p at speed sp; returns how far away it still is. */
export function pull(o, h, sp) { const dx = h.p.x - o.x, dy = h.p.y - o.y, dz = h.p.z - o.z, d = Math.hypot(dx, dy, dz) || 1; o.vx = dx / d * sp; o.vy = dy / d * sp; o.vz = dz / d * sp; return d; }
// ---------- meteors ----------
const meteors = [];
let meteorRate = 0, meteorT = 0;
for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 1), new THREE.MeshBasicMaterial({ color: 0xff7a2a })); m.visible = false; scene.add(m); meteors.push({ m, v: new V3(), on: false }); }
function dropMeteor() {
  const o = meteors.find((x) => !x.on); if (!o) return;
  o.on = true; o.m.visible = true; o.m.position.set(player.pos.x + rr2(-100, 100), 240, player.pos.z + rr2(-100, 100)); o.v.set(rr2(-18, 18), -85, rr2(-18, 18));
}
export function updateMeteors(dt) {
  if (meteorRate > 0) { meteorT -= dt; if (meteorT <= 0) { meteorT = meteorRate; dropMeteor(); } }
  for (const o of meteors) {
    if (!o.on) continue;
    const p = o.m.position; p.addScaledVector(o.v, dt); o.m.rotation.x += dt * 4; o.m.rotation.z += dt * 3;
    if (Math.random() < dt * 25) spark(p, 3.5, 0xffb060, 0.35);
    if (p.y <= 2 || rectAt(p.x, p.y, p.z, 1)) {
      o.on = false; o.m.visible = false; _dp.set(p.x, Math.max(2, p.y), p.z);
      spark(_dp, 14, 0xff8a30, 0.6); spark(_dp, 8, 0xffe9a0, 0.4); blast(p.x, Math.max(1, p.y), p.z, 20, 130); addChaos(100);
    }
  }
}
EVENTS.push({ n: '空から請求書（隕石）が届きます', s: 'お支払いは爆発で', d: 15, on() { meteorRate = 1.0; meteorT = 0; }, off() { meteorRate = 0; } });

// ---------- the guns ----------
{
  const add = [
    { n: '重力銃', rate: 0.55, auto: false, speed: 75, spread: 0, pel: 1, plasma: true, snd: [150, 0.4, 0.0], c: 0x9a7cff, dmg: 0,
      parts: [[.09, .09, .45, 0, .06, .12, 3], [.16, .04, .16, 0, .06, .42, 0x9a7cff], [.04, .16, .16, 0, .06, .42, 0x9a7cff], [.05, .12, .06, 0, -.05, .0, 1]], muz: .55,
      onHit(q) { liftAll(q, 15); } },
  ];
  for (const g of add) { buildGunMesh(g); GUNS.push(g); }
}
