// =====================================================================
// DESTRUCTION — buildings take damage, collapse into rubble, chain-react
// =====================================================================
import './main.js'; // load order: the previous file first
import { scare } from './54_rides.js';
import * as THREE from 'three';
import { CELL, HALF, N, ROAD, V3, actx, blocks, camera, forRectsNear, isTouch, mapCanvas, mapK, noiseBuf, player, scene, setNoiseBuf, sfxOut, spark, toast, towerGroup } from './main.js';
import { cars, drive, explodeCar } from './11_cars.js';
import { flingNpc, npcs } from './12_npc.js';
import { COLLAPSE_LINES, addChaos } from './13_chaos.js';
import { chairs, flingChair } from './15_chairs.js';
import { boss, hurtBoss } from './17_boss.js';
import { blastSausages } from './19_sausage.js';
import { day, hurtDay } from './25_week.js';
import { dl, hurtDl } from './35_deadline.js';
import { bucho, hurtBig } from './37_big.js';
import { vendBlast } from './41_vend.js';
import { perk } from './43_shop.js';
import { patrolBlast } from './46_patrol.js';
export const world = { grav: 26, speedMul: 1, npcScale: 1, chaos: 0, carBoom: 0, follow: false, dance: false, breath: 0, destroyed: 0 };
export let shake = 0;
export function setShake(v) { return (shake = v); } // shake is assigned from other files
export function applyShake(dt) {
  if (shake > 0.001) {
    camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; camera.position.z += (Math.random() - 0.5) * shake;
    shake *= Math.pow(0.02, dt);
  }
}
export function rectAt(x, y, z, pad) {
  const lx = x + HALF - ROAD, lz = z + HALF - ROAD;
  const i = Math.floor(lx / CELL), j = Math.floor(lz / CELL);
  if (i < 0 || j < 0 || i >= N || j >= N) return null;
  const rs = blocks[i][j].rects;
  for (let k = 0; k < rs.length; k++) { const r = rs[k]; if (y < r.h + pad && x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad) return r; }
  return null;
}
export const collapsing = [], ruins = [], growing = [];
const REGROW_LINES = ['ビルが生えてきました（旬）', 'ビル「戻りました。お土産はありません」', '再建築（無許可）', 'にょき', 'ビルが反省して戻ってきた', '建て直しました。高さは気分です'];
const mapG = mapCanvas.getContext('2d');
function tintRect(r, k) {
  const a = r.acc; if (!a) return;
  const ca = a.mesh.geometry.attributes.color, arr = ca.array, o = a.ocol;
  for (let v = r.v0 * 3; v < r.v1 * 3; v++) arr[v] = o[v] * k;
  ca.needsUpdate = true;
}
export function damage(r, dmg) {
  if (!r || r.dead) return;
  r.hp -= dmg;
  if (r.hp <= 0) collapse(r); else tintRect(r, 0.3 + 0.7 * r.hp / r.max);
}
export function rumble(v) {
  if (!actx) return;
  const t = actx.currentTime;
  if (!noiseBuf) { setNoiseBuf(actx.createBuffer(1, actx.sampleRate * 0.6, actx.sampleRate)); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const n = actx.createBufferSource(); n.buffer = noiseBuf; n.loop = true;
  const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(60, t + 1.4);
  const g = actx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7 * v, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
  n.connect(f); f.connect(g); g.connect(sfxOut()); n.start(t); n.stop(t + 1.6);
}
let towerFall = null;
function collapse(r) {
  r.dead = true; r.hp = 0;
  const rs = r.b.rects, ix = rs.indexOf(r); if (ix >= 0) rs.splice(ix, 1);
  world.destroyed++;
  const H = r.h - r.base, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, rad = Math.max(r.x1 - r.x0, r.z1 - r.z0) / 2;
  const near = Math.hypot(cx - player.pos.x, cz - player.pos.z);
  if (near < 260) { rumble(Math.min(1, 0.35 + H / 150) * Math.max(0.2, 1 - near / 260)); shake = Math.max(shake, Math.min(1.2, H / 90) * Math.max(0, 1 - near / 200)); }
  mapG.fillStyle = '#463a36'; mapG.fillRect((r.x0 + HALF) * mapK, (r.z0 + HALF) * mapK, (r.x1 - r.x0) * mapK, (r.z1 - r.z0) * mapK);
  if (r.tower) {
    towerFall = { t: 0 }; world.towerDown = true; addChaos(5000, 'タワー「このたびは、誠に、申し訳ございませんでした」');
    return;
  }
  collapsing.push({ r, t: 0, dur: Math.min(3.2, 0.9 + H / 60) });
  addChaos(Math.round(40 + H * 4), H > 60 ? pickNow(COLLAPSE_LINES) : null);
  debrisBurst(cx, r.base, cz, Math.min(36, 8 + H / 4), rad, Math.min(H, 40));
  blast(cx, 1, cz, rad + 5, 0, true);
  // tall buildings drag their neighbours down with them
  if (H > 45) for (const o of rs.slice()) if (!o.dead) damage(o, H * 0.3);
}
export function updateCollapse(dt) {
  for (let i = collapsing.length - 1; i >= 0; i--) {
    const c = collapsing[i]; c.t += dt / c.dur;
    const u = Math.min(1, c.t), e = u * u, r = c.r, a = r.acc, pa = a.mesh.geometry.attributes.position, arr = pa.array, o = a.orig;
    const f = r.f || 1, H = r.h - r.base, keep = Math.min(1, 1.3 / H), k = (1 - e * (1 - keep)) * f, sh = (1 - u) * 0.45;
    for (let v = r.v0; v < r.v1; v++) {
      const q = v * 3;
      arr[q + 1] = r.base + (o[q + 1] - r.base) * k;
      arr[q] = o[q] + Math.sin(v * 12.9898 + c.t * 90) * sh;
      arr[q + 2] = o[q + 2] + Math.cos(v * 78.233 + c.t * 70) * sh;
    }
    pa.needsUpdate = true;
    if (Math.random() < dt * 14) { _dp.set(rr2(r.x0, r.x1), r.base + H * k * Math.random(), rr2(r.z0, r.z1)); spark(_dp, 3 + Math.random() * 4, 0x8a7f78, 0.7); }
    if (u >= 1) { collapsing.splice(i, 1); tintRect(r, 0.28); ruins.push({ r, t: 45 + Math.random() * 50 }); }
  }
  // the city grows back (wrong): rubble sprouts into a building of a different height
  for (let i = ruins.length - 1; i >= 0; i--) {
    const q = ruins[i]; q.t -= dt; if (q.t > 0) continue;
    const r = q.r, px = drive.car ? drive.car.x : player.pos.x, pz = drive.car ? drive.car.z : player.pos.z;
    if (px > r.x0 - 3 && px < r.x1 + 3 && pz > r.z0 - 3 && pz < r.z1 + 3) { q.t = 3; continue; }
    ruins.splice(i, 1);
    const H0 = (r.h - r.base) / (r.f || 1);
    r.f = q.boost ? 1.7 + Math.random() * 1.8 : Math.random() < 0.5 ? 1 : 0.35 + Math.random() * 1.6; r.h = r.base + H0 * r.f;
    growing.push({ r, t: 0 });
    if (Math.hypot((r.x0 + r.x1) / 2 - px, (r.z0 + r.z1) / 2 - pz) < 150) toast(pickNow(REGROW_LINES));
  }
  for (let i = growing.length - 1; i >= 0; i--) {
    const c = growing[i]; c.t += dt / 2.6;
    const u = Math.min(1, c.t), e = 1 - (1 - u) * (1 - u), r = c.r, a = r.acc, pa = a.mesh.geometry.attributes.position, arr = pa.array, o = a.orig;
    if (c.f0 && r.dead) { growing.splice(i, 1); r.growing = false; continue; } // knocked down mid-sprout
    const k = ((c.f0 || 0) + (r.f - (c.f0 || 0)) * e) * (1 + Math.sin(u * 9) * 0.12 * (1 - u)), sh = (1 - u) * 0.3;
    for (let v = r.v0; v < r.v1; v++) {
      const q = v * 3;
      arr[q + 1] = r.base + (o[q + 1] - r.base) * k;
      arr[q] = o[q] + Math.sin(v * 12.9898 + c.t * 60) * sh;
      arr[q + 2] = o[q + 2] + Math.cos(v * 78.233 + c.t * 50) * sh;
    }
    pa.needsUpdate = true;
    if (!c.f0) tintRect(r, 0.28 + 0.72 * u);
    if (u >= 1) {
      growing.splice(i, 1); r.dead = false; r.growing = false; if (c.f0) { const ix = r.b.rects.indexOf(r); if (ix >= 0) r.b.rects.splice(ix, 1); tintRect(r, 1); } r.max = 10 + Math.cbrt((r.x1 - r.x0) * (r.z1 - r.z0) * (r.h - r.base)) * 2.2; r.hp = r.max; r.b.rects.push(r);
      mapG.fillStyle = '#b9b0c4'; mapG.fillRect((r.x0 + HALF) * mapK, (r.z0 + HALF) * mapK, (r.x1 - r.x0) * mapK, (r.z1 - r.z0) * mapK);
    }
  }
  if (towerFall) {
    towerFall.t = Math.min(1, towerFall.t + dt / 3.5);
    const e = towerFall.t * towerFall.t;
    towerGroup.rotation.z = -e * 1.5; towerGroup.position.y = -e * 4;
    if (towerFall.t >= 1) {
      towerFall = null; shake = 2; rumble(1);
      // the fallen tower flattens everything along +x
      for (let x = 14; x < 345; x += 6) { const r = rectAt(x, 5, 0, 8) || rectAt(x, 5, -9, 4) || rectAt(x, 5, 9, 4); if (r) damage(r, 99999); blast(x, 2, 0, 12, 0, true); }
    }
  }
}
export const _dp = new V3();
export const rr2 = (a, b) => a + (b - a) * Math.random();
export const pickNow = (a) => a[Math.floor(Math.random() * a.length)];

// ---------- debris (instanced chunks of concrete) ----------
const DEB_N = isTouch ? 140 : 280;
const debris = [];
const debMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x9a948c, roughness: 0.9 }), DEB_N);
debMesh.frustumCulled = false; debMesh.castShadow = true; scene.add(debMesh);
{
  const z = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let k = 0; k < DEB_N; k++) { debris.push({ p: new V3(), v: new V3(), r: new V3(), w: new V3(), life: 0, s: 1 }); debMesh.setMatrixAt(k, z); }
}
let debNext = 0, debLive = 0;
export function debrisBurst(x, y, z, n, rad, H) {
  for (let k = 0; k < n; k++) {
    const d = debris[debNext]; debNext = (debNext + 1) % DEB_N;
    const a = Math.random() * 6.283, sp = 3 + Math.random() * 12;
    d.p.set(x + (Math.random() - 0.5) * rad * 1.6, y + Math.random() * H, z + (Math.random() - 0.5) * rad * 1.6);
    d.v.set(Math.cos(a) * sp, 3 + Math.random() * 13, Math.sin(a) * sp);
    d.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); d.w.set(rr2(-6, 6), rr2(-6, 6), rr2(-6, 6));
    d.life = 2.5 + Math.random() * 2; d.s = 0.4 + Math.random() * 1.6;
  }
  debLive = 5;
}
const _dq = new THREE.Object3D();
export function updateDebris(dt) {
  if (debLive <= 0) return; debLive -= dt;
  for (let k = 0; k < DEB_N; k++) {
    const d = debris[k]; if (d.life <= 0) continue;
    d.life -= dt; d.v.y -= world.grav * dt; d.p.addScaledVector(d.v, dt); d.r.addScaledVector(d.w, dt);
    if (d.p.y < d.s * 0.3 && d.v.y < 0) { d.p.y = d.s * 0.3; d.v.y *= -0.35; d.v.x *= 0.6; d.v.z *= 0.6; d.w.multiplyScalar(0.5); }
    _dq.position.copy(d.p); _dq.rotation.set(d.r.x, d.r.y, d.r.z); _dq.scale.setScalar(d.life <= 0 ? 0 : d.s * Math.min(1, d.life)); _dq.updateMatrix();
    debMesh.setMatrixAt(k, _dq.matrix);
  }
  debMesh.instanceMatrix.needsUpdate = true;
}

// ---------- explosions: fling cars, residents, the player; hurt buildings ----------
export function blast(x, y, z, R, dmg, quiet) {
  R *= (world.blastMul || 1) * perk.bla; // law of the day
  if (!quiet) scare(x, z, R * 2.5 + 12);
  for (const c of cars) {
    if (c.mode === 1 || c.mode === 2) continue;
    const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz);
    if (d < R + 2 && Math.abs(c.y - y) < R + 3) explodeCar(c, dx / (d || 1) * 10, dz / (d || 1) * 10);
  }
  for (const n of npcs) {
    if (n.st !== 0) continue;
    const dx = n.x - x, dz = n.z - z, d = Math.hypot(dx, dz);
    if (d < R + 1 && Math.abs(n.y - y) < R + 4) flingNpc(n, dx / (d || 1) * (6 + Math.random() * 10), 8 + Math.random() * 12, dz / (d || 1) * (6 + Math.random() * 10));
  }
  for (const c of chairs) { if (c.st === 1) continue; const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz); if (d < R + 1) flingChair(c, dx / (d || 1) * 9, 10 + Math.random() * 8, dz / (d || 1) * 9); }
  blastSausages(x, z, R);
  if (dmg > 0) {
    if (boss.on && Math.hypot(boss.x - x, boss.z - z) < R + 8) hurtBoss(dmg * 0.7);
    if (day.on && Math.hypot(day.x - x, day.z - z) < R + 8 && Math.abs(day.y - y) < R + 8) hurtDay(dmg * 0.7);
    if (dl.on && Math.hypot(dl.x - x, dl.z - z) < R + 7 && Math.abs(dl.y - y) < R + 6) hurtDl(dmg * 0.7);
    if (bucho.on && Math.hypot(bucho.x - x, bucho.z - z) < R + 9 && Math.abs(bucho.y + 11 - y) < R + 13) hurtBig(dmg * 0.7);
    vendBlast(x, y, z, R); patrolBlast(x, y, z, R);
    forRectsNear(x, z, (r) => {
      const cx = Math.max(r.x0, Math.min(x, r.x1)), cz = Math.max(r.z0, Math.min(z, r.z1)), d = Math.hypot(x - cx, z - cz);
      if (d < R && y < r.h + R) hurtList.push(r, dmg * (1 - d / R * 0.6));
    });
    while (hurtList.length) { const dm = hurtList.pop(), r = hurtList.pop(); damage(r, dm); }
    if (!drive.car) { const d = Math.hypot(player.pos.x - x, player.pos.z - z); if (d < R * 0.7 && Math.abs(player.pos.y - y) < R) { player.vy = 13; player.onGround = false; player.vel.x += (player.pos.x - x) / (d || 1) * 10; player.vel.z += (player.pos.z - z) / (d || 1) * 10; } }
  }
  if (!quiet) { rumble(0.6); shake = Math.max(shake, 0.5); }
}
export const hurtList = [];
