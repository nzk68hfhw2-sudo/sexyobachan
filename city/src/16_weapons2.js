// =====================================================================
// CHAOS WEAPONS (gravity gun, resident cannon, black hole) + METEORS
// =====================================================================
import './15_chairs.js'; // load order: the previous file first
import * as THREE from 'three';
import { GCOL, GUNS, V3, forRectsNear, player, scene, spark, whoosh } from './main.js';
import { _dp, blast, damage, hurtList, rectAt, rr2, rumble, setShake, shake } from './10_destroy.js';
import { cars, drive, explodeCar } from './11_cars.js';
import { NPC_N, flingNpc, npcs } from './12_npc.js';
import { EVENTS, addChaos, banner } from './13_chaos.js';
import { chairs, flingChair } from './15_chairs.js';
export function buildGunMesh(g) {
  const grp = new THREE.Group();
  for (const [sx, sy, sz, x, y, z, ci] of g.parts) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), typeof ci === 'number' ? GCOL[ci] : new THREE.MeshBasicMaterial({ color: ci }));
    m.position.set(x, y, z); m.castShadow = true; grp.add(m);
  }
  const mz = new THREE.Object3D(); mz.position.set(0, 0.06, g.muz); grp.add(mz);
  g.mesh = grp; g.muzzle = mz;
}
export function liftAll(q, R) {
  for (const n of npcs) if (n.st === 0 && Math.hypot(n.x - q.x, n.z - q.z) < R) flingNpc(n, rr2(-2, 2), 15 + Math.random() * 12, rr2(-2, 2));
  for (const c of cars) if (c.mode !== 1 && c.mode !== 2 && Math.hypot(c.x - q.x, c.z - q.z) < R) { explodeCar(c, 0, 0, true); c.vy = 16 + Math.random() * 10; }
  for (const c of chairs) if (c.st !== 1 && Math.hypot(c.x - q.x, c.z - q.z) < R) flingChair(c, rr2(-2, 2), 18, rr2(-2, 2));
  if (!drive.car && Math.hypot(player.pos.x - q.x, player.pos.z - q.z) < R * 0.6) { player.vy = 17; player.onGround = false; }
  spark(q, R * 0.5, 0x9a7cff, 0.7); spark(q, R * 0.25, 0xffffff, 0.4); whoosh();
}
// ---------- black holes ----------
export const holes = [];
const holeGeo = new THREE.SphereGeometry(1, 20, 14);
function spawnHole(q) {
  let h = holes.find((x) => x.t <= 0);
  if (!h) {
    if (holes.length >= 3) return;
    const core = new THREE.Mesh(holeGeo, new THREE.MeshBasicMaterial({ color: 0x000000 }));
    const halo = new THREE.Mesh(holeGeo, new THREE.MeshBasicMaterial({ color: 0xa040ff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide }));
    halo.scale.setScalar(1.6); core.add(halo); scene.add(core);
    h = { m: core, t: 0, p: new V3() }; holes.push(h);
  }
  h.p.copy(q); h.p.y = Math.max(6, q.y + 5); h.t = 4.5; h.m.visible = true; h.m.position.copy(h.p);
  banner('ブラックホール、開店', '吸い込み放題（4.5秒）'); rumble(0.5);
}
export function pull(o, h, sp) { const dx = h.p.x - o.x, dy = h.p.y - o.y, dz = h.p.z - o.z, d = Math.hypot(dx, dy, dz) || 1; o.vx = dx / d * sp; o.vy = dy / d * sp; o.vz = dz / d * sp; return d; }
export function updateHoles(dt, t) {
  for (const h of holes) {
    if (h.t <= 0) continue;
    h.t -= dt;
    const R = 34, s = 2 + (4.5 - h.t) * 0.9 + Math.sin(t * 20) * 0.2;
    h.m.scale.setScalar(s); h.m.rotation.y += dt * 5;
    for (const n of npcs) { if (n.st === 2) continue; if (Math.hypot(n.x - h.p.x, n.z - h.p.z) < R) { if (n.st === 0) flingNpc(n, 0, 6, 0); pull(n, h, 16); n.b = 0; } }
    for (const c of cars) { if (c.mode === 1) continue; if (Math.hypot(c.x - h.p.x, c.z - h.p.z) < R) { if (c.mode !== 2) explodeCar(c, 0, 0, true); pull(c, h, 18); } }
    for (const c of chairs) { if (Math.hypot(c.x - h.p.x, c.z - h.p.z) < R) { if (c.st !== 1) flingChair(c, 0, 6, 0); pull(c, h, 16); } }
    if (!drive.car) { const dx = h.p.x - player.pos.x, dz = h.p.z - player.pos.z, d = Math.hypot(dx, dz); if (d < R && d > 1) { player.vel.x += dx / d * 26 * dt; player.vel.z += dz / d * 26 * dt; } }
    if (Math.random() < dt * 4) forRectsNear(h.p.x, h.p.z, (r) => { const cx = Math.max(r.x0, Math.min(h.p.x, r.x1)), cz = Math.max(r.z0, Math.min(h.p.z, r.z1)); if (Math.hypot(h.p.x - cx, h.p.z - cz) < 22) hurtList.push(r, 9); });
    while (hurtList.length) { const dm = hurtList.pop(), r = hurtList.pop(); damage(r, dm); }
    setShake(Math.max(shake, 0.12));
    if (h.t <= 0) { h.m.visible = false; spark(h.p, 16, 0xa040ff, 0.7); spark(h.p, 9, 0xffffff, 0.4); blast(h.p.x, 2, h.p.z, 22, 90); addChaos(400, 'ブラックホール「ごちそうさまでした」'); }
  }
}
// ---------- meteors ----------
const meteors = [];
let meteorRate = 0, meteorT = 0;
for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 1), new THREE.MeshBasicMaterial({ color: 0xff7a2a })); m.visible = false; scene.add(m); meteors.push({ m, v: new V3(), on: false }); }
export function dropMeteor() {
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
    { n: '住人射出砲', rate: 0.17, auto: true, speed: 1, spread: 0, pel: 1, snd: [420, 0.16, 0.6], c: 0xff8ad0, dmg: 0,
      parts: [[.2, .2, .7, 0, .1, .2, 2], [.26, .26, .08, 0, .1, .56, 0xff8ad0], [.05, .12, .06, 0, -.04, .0, 1]], muz: .65,
      shoot(mz, dir) {
        for (let k = 0; k < 20; k++) {
          const n = npcs[Math.floor(Math.random() * NPC_N)];
          if (n.st !== 0 || n.ty === 4) continue;
          n.x = mz.x + dir.x * 1.5; n.y = mz.y - 0.9 * n.sc; n.z = mz.z + dir.z * 1.5;
          flingNpc(n, dir.x * 46, dir.y * 46 + 3, dir.z * 46); n.bullet = true; return;
        }
      } },
    { n: 'ブラックホール砲', rate: 2.4, auto: false, speed: 42, spread: 0, pel: 1, plasma: true, snd: [90, 0.7, 0.3], c: 0x7a20ff, dmg: 0,
      parts: [[.12, .12, .6, 0, .08, .15, 0], [.2, .2, .2, 0, .08, .5, 0x000000], [.24, .03, .24, 0, .08, .5, 0xa040ff], [.05, .12, .06, 0, -.03, .0, 1]], muz: .65,
      onHit(q) { spawnHole(q); } },
  ];
  for (const g of add) { buildGunMesh(g); GUNS.push(g); }
}
