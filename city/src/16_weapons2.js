// =====================================================================
// THE GRAVITY GUN (lifts whatever it hits: cars, robots, you) and the helper that builds a gun's mesh
// =====================================================================
import './15_police.js'; // load order: the previous file first
import * as THREE from 'three';
import { GCOL, GUNS, player, spark, whoosh } from './main.js';
import { rr2 } from './10_destroy.js';
import { cars, drive, explodeCar } from './11_cars.js';
import { flingNpc, npcs } from './12_npc.js';
import { liftEnemies } from './17_enemies.js';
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
  liftEnemies(q, R);
  spark(q, R * 0.5, 0x9a7cff, 0.7); spark(q, R * 0.25, 0xffffff, 0.4); whoosh();
}
// ---------- the guns ----------
{
  const add = [
    { n: 'グラビティガン', en: 'Gravity gun', rate: 0.55, auto: false, speed: 75, spread: 0, pel: 1, plasma: true, snd: [150, 0.4, 0.0], c: 0x9a7cff, dmg: 0,
      parts: [[.09, .09, .45, 0, .06, .12, 3], [.16, .04, .16, 0, .06, .42, 0x9a7cff], [.04, .16, .16, 0, .06, .42, 0x9a7cff], [.05, .12, .06, 0, -.05, .0, 1]], muz: .55,
      onHit(q) { liftAll(q, 15); } },
  ];
  for (const g of add) { buildGunMesh(g); GUNS.push(g); }
}
