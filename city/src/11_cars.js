// =====================================================================
// CARS — traffic, drivable cars, flying wrecks
// mode: 0 traffic, 1 driven by player, 2 flying, 3 wreck/parked (respawns)
// =====================================================================
import './10_destroy.js'; // load order: the previous file first
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { $, HALF, N, SIZE, V3, camYaw, clock, col, joyOn, jumpReq, look, pick, player, pushOut, rand, roadCenter, rr, scene, setCamYaw, setJumpReq, spark, toast, whoosh } from './main.js';
import { damage, rectAt, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { flingNpc, npcs } from './12_npc.js';
import { addChaos } from './13_chaos.js';
import { tod } from './24_time.js';
import { perk } from './43_shop.js';
import { gfx } from './50_gfx.js';
import { carSlide, carTune, trafficLimit } from './54_rides.js';
import { tr } from './i18n/i18n.ts';
export const cars = [];
export let carBody, carLights; // (60_carmodels.js hides the box of a car it draws in detail)
let carPools;
export const _o = new THREE.Object3D();
export const _cp = new V3();
const BURNT = new THREE.Color(0x1c1a19);
{
  const paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let k = 0; k < n; k++) { a[k * 3] = c.r; a[k * 3 + 1] = c.g; a[k * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const body = paint(new THREE.BoxGeometry(1.9, 0.75, 4.4).translate(0, 0.65, 0), col(0xffffff));
  const cab = paint(new THREE.BoxGeometry(1.7, 0.62, 2.3).translate(0, 1.33, -0.25), col(0x2a3140));
  const wheels = paint(new THREE.BoxGeometry(2.0, 0.55, 3.0).translate(0, 0.32, 0), col(0x15161a));
  const bodyG = mergeGeometries([body, cab, wheels]);
  const hl = paint(new THREE.BoxGeometry(1.5, 0.2, 0.06).translate(0, 0.75, 2.21), col(0xfff6d8));
  const tl = paint(new THREE.BoxGeometry(1.5, 0.2, 0.06).translate(0, 0.75, -2.21), col(0xff2a2a));
  const lightG = mergeGeometries([hl, tl]);
  const PALETTE = [0xd63a3a, 0xf2f2f2, 0x1d1f26, 0x2f6fd6, 0xf2c230, 0x8a8f99, 0x2f9d6a, 0xff8a3d, 0x6a3fd6, 0xc0c4cc, 0xff70c0];
  for (let r = 0; r <= N; r++) for (const axis of [0, 1]) for (const dir of [1, -1]) {
    for (let q = 0; q < 3; q++) {
      const v = rr(9, 15);
      cars.push({ i: cars.length, r, axis, dir, s: -HALF + (q + rand()) * (SIZE / 3), v, cur: v, lane: roadCenter(r) + dir * (axis === 0 ? 3.6 : -3.6), color: col(pick(PALETTE)), wild: rand() < 0.3,
        mode: 0, x: 0, y: 0, z: 0, yaw: 0, rx: 0, rz: 0, vx: 0, vy: 0, vz: 0, wx: 0, wz: 0, wy: 0, timer: 0 });
    }
  }
  carBody = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.4 }), cars.length);
  carLights = new THREE.InstancedMesh(lightG, new THREE.MeshBasicMaterial({ vertexColors: true }), cars.length);
  cars.forEach((c, i) => carBody.setColorAt(i, c.color));
  carBody.castShadow = true;
  carBody.frustumCulled = false; carLights.frustumCulled = false;
  // after dark every car throws a pool of light on the road ahead of it: one soft blob (drawn here), instanced, added to the picture.
  // Only on 中 and up; on 低 the lamps themselves just get brighter.
  const pc = document.createElement('canvas'); pc.width = pc.height = 64;
  const pg = pc.getContext('2d'), gr = pg.createRadialGradient(32, 40, 2, 32, 34, 30);
  gr.addColorStop(0, 'rgba(255,244,214,1)'); gr.addColorStop(0.5, 'rgba(255,236,190,.4)'); gr.addColorStop(1, 'rgba(255,230,180,0)');
  pg.fillStyle = gr; pg.fillRect(0, 0, 64, 64);
  carPools = new THREE.InstancedMesh(new THREE.PlaneGeometry(5.6, 10).rotateX(-Math.PI / 2).translate(0, 0.07, 6.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pc), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), cars.length);
  carPools.frustumCulled = false; carPools.count = 0; carPools.renderOrder = 1;
  scene.add(carBody, carLights, carPools);
  _o.rotation.order = 'YXZ';
}
export function explodeCar(c, ix, iz, soft) {
  if (c.mode === 1) return;
  if (c.mode !== 2) { addChaos(soft ? 60 : 150); world.carBoom++; }
  c.mode = 2; c.vx = ix + rr2(-3, 3); c.vz = iz + rr2(-3, 3); c.vy = (soft ? 6 : 10) + Math.random() * 9;
  c.wx = rr2(-7, 7); c.wz = rr2(-7, 7); c.wy = rr2(-4, 4);
  if (!soft) { carBody.setColorAt(c.i, BURNT); carBody.instanceColor.needsUpdate = true; _cp.set(c.x, c.y + 1, c.z); spark(_cp, 4, 0xff8a30, 0.4); c.burnt = true; }
}
export function paintCar(c, hex) { c.color = col(hex); carBody.setColorAt(c.i, c.color); carBody.instanceColor.needsUpdate = true; }
function respawnCar(c) {
  c.mode = 0; c.cur = c.v; c.rx = c.rz = 0; c.y = 0;
  // re-enter traffic somewhere away from the player
  for (let k = 0; k < 6; k++) { c.s = rr2(-HALF, HALF); const px = c.axis === 0 ? c.s : c.lane, pz = c.axis === 0 ? c.lane : c.s; if (Math.hypot(px - player.pos.x, pz - player.pos.z) > 120) break; }
  if (c.burnt) { c.burnt = false; carBody.setColorAt(c.i, c.color); carBody.instanceColor.needsUpdate = true; }
}
export function updateCars(dt) {
  const px = player.pos.x, pz = player.pos.z;
  const dark = Math.max(0, Math.min(1, (tod.emi - 1.25) / 0.4)), pools = dark > 0.03 && gfx.level !== 'low'; // 0 by day and in the evening … 1 at night
  carLights.material.color.setScalar(1 + dark * 1.6); carPools.count = pools ? cars.length : 0; carPools.material.opacity = dark * 0.55;
  for (let i = 0; i < cars.length; i++) {
    const c = cars[i];
    if (c.mode === 0) {
      const cx = c.axis === 0 ? c.s : c.lane, cz = c.axis === 0 ? c.lane : c.s;
      const dx = px - cx, dz = pz - cz;
      const along = (c.axis === 0 ? dx : dz) * c.dir - (c.e || 0), lat = c.axis === 0 ? dz : dx;
      let target = c.v;
      // polite drivers stop for the player; wild ones do not
      if (!c.wild && Math.abs(lat) < 1.9 && along > 0 && along < 11 && player.pos.y < 3) target = along < 4.5 ? 0 : c.v * (along - 4.5) / 6.5;
      target = trafficLimit(c, target); // red lights and the car in front (54_rides.js)
      c.cur += (target - c.cur) * Math.min(1, dt * (target < c.cur ? 6 : 1.5));
      c.s += c.cur * c.dir * dt;
      if (c.s > HALF) c.s -= SIZE; if (c.s < -HALF) c.s += SIZE;
      c.x = c.axis === 0 ? c.s : c.lane; c.z = c.axis === 0 ? c.lane : c.s; c.y = 0;
      c.yaw = c.axis === 0 ? (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (c.dir > 0 ? 0 : Math.PI);
    } else if (c.mode === 2) {
      c.vy -= world.grav * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
      c.rx += c.wx * dt; c.rz += c.wz * dt; c.yaw += c.wy * dt;
      const hr = c.y > 0.5 ? rectAt(c.x, c.y, c.z, 0) : null;
      if (hr) { damage(hr, 22); c.vx *= -0.4; c.vz *= -0.4; c.x += c.vx * dt * 2; c.z += c.vz * dt * 2; }
      if (c.y <= 0 && c.vy < 0) {
        c.y = 0;
        if (c.vy < -7) { c.vy *= -0.35; c.vx *= 0.6; c.vz *= 0.6; c.wx *= 0.5; c.wz *= 0.5; if (Math.hypot(c.x - px, c.z - pz) < 60) { rumble(0.25); setShake(Math.max(shake, 0.2)); } }
        else { c.mode = 3; c.timer = 9 + Math.random() * 8; c.rx = Math.round(c.rx / Math.PI) * Math.PI; c.rz = Math.round(c.rz / Math.PI) * Math.PI; }
      }
    } else if (c.mode === 3) {
      c.timer -= dt; if (c.timer <= 0) respawnCar(c);
    }
    _o.position.set(c.x, c.y + (Math.abs(Math.sin(c.rx)) + Math.abs(Math.sin(c.rz))) * 0.6 + (Math.cos(c.rx) * Math.cos(c.rz) < 0 ? 1.6 : 0), c.z);
    _o.rotation.set(c.rx, c.yaw, c.rz); _o.updateMatrix();
    carBody.setMatrixAt(i, _o.matrix); carLights.setMatrixAt(i, _o.matrix);
    if (pools) { if (c.mode > 1) _o.scale.setScalar(0); _o.position.y = c.y; _o.rotation.set(0, c.yaw, 0); _o.updateMatrix(); carPools.setMatrixAt(i, _o.matrix); _o.scale.setScalar(1); } // (a wreck's lamps are out)
  }
  carBody.instanceMatrix.needsUpdate = true; carLights.instanceMatrix.needsUpdate = true; if (pools) carPools.instanceMatrix.needsUpdate = true;
}
// A bus or a truck is longer than a car (c.e: half the extra length, set in 60_carmodels.js; 0 for a car): things collide with the
// nearest point of its middle line. Returns the distance from that point to (x, z) and leaves the offset in _d.
const _d = [0, 0];
function spineOff(o, x, z) {
  let dx = x - o.x, dz = z - o.z; const e = o.e;
  if (e) { const fx = Math.sin(o.yaw), fz = Math.cos(o.yaw), a = Math.max(-e, Math.min(e, dx * fx + dz * fz)); dx -= fx * a; dz -= fz * a; }
  _d[0] = dx; _d[1] = dz; return Math.hypot(dx, dz);
}
// on-foot player vs cars: parked cars block, moving wild cars send you flying
export function playerVsCars() {
  if (player.pos.y > 1.8) return;
  for (const c of cars) {
    if (c.mode === 2) continue;
    const e = c.e || 0;
    if (Math.abs(player.pos.x - c.x) > 3 + e || Math.abs(player.pos.z - c.z) > 3 + e) continue;
    const d = spineOff(c, player.pos.x, player.pos.z), dx = _d[0], dz = _d[1];
    if (d < 1.9) {
      if (c.mode === 0 && c.cur > 6) {
        player.vy = 12; player.onGround = false; player.vel.x = Math.sin(c.yaw) * c.cur * 1.3; player.vel.z = Math.cos(c.yaw) * c.cur * 1.3;
        addChaos(100, tr('車にぶつかった', 'Hit by a car'), true); setShake(0.6);
      } else { player.pos.x += dx / (d || 1) * 1.9 - dx; player.pos.z += dz / (d || 1) * 1.9 - dz; }
    }
  }
}

// ---------- driving ----------
export const drive = { car: null, v: 0, vy: 0, lastLook: 0 };
export function nearestCar(maxD) {
  let best = null, bd = maxD;
  for (const c of cars) { if (c.mode === 2) continue; const d = Math.hypot(c.x - player.pos.x, c.z - player.pos.z); if (d < bd) { bd = d; best = c; } }
  return best;
}
export let toggleCar = function () {
  if (drive.car) {
    const c = drive.car; drive.car = null; c.mode = 3; c.timer = 30;
    player.pos.set(c.x + Math.cos(c.yaw) * 2.4, 0, c.z - Math.sin(c.yaw) * 2.4); player.vel.set(0, 0, 0); player.vy = 4; player.onGround = false;
    toast(tr('車を降りた', 'Out of the car'));
  } else {
    const c = nearestCar(6);
    if (!c) { toast(tr('近くに車がない', 'No car nearby')); return; }
    if (c.burnt) { c.burnt = false; carBody.setColorAt(c.i, c.color); carBody.instanceColor.needsUpdate = true; }
    c.mode = 1; c.rx = c.rz = 0; drive.car = c; drive.v = 0; drive.vy = 0; drive.steer = 0; drive.revT = 0; drive.dir = c.yaw;
    whoosh(); toast(tr('車に乗った', 'In the car'));
  }
  $('tCar').classList.toggle('on', !!drive.car);
};
export function setToggleCar(v) { return (toggleCar = v); } // toggleCar is assigned from other files
/** The phone's stick steers by direction: push it where you want to go (as seen on the screen) and the vehicle turns that way and
 * drives; pull it straight back at low speed and it reverses. Returns the wheel and pedal the driving code expects.
 * `st.rev` remembers that the vehicle is backing up, so it does not flip between forward and reverse at the limit. */
export function stickDrive(st, yaw, v, ix, iz) {
  const mag = Math.min(1, Math.hypot(ix, iz)); if (mag < 0.15) { st.rev = false; return [0, 0]; }
  const wx = -Math.sin(camYaw) * iz + Math.cos(camYaw) * ix, wz = -Math.cos(camYaw) * iz - Math.sin(camYaw) * ix;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), diff = wrap(Math.atan2(wx, wz) - yaw);
  st.rev = Math.abs(diff) > (st.rev ? 1.75 : 2.5) && v < 5; // nearly straight behind, and not at speed
  if (st.rev) return [Math.max(-1, Math.min(1, wrap(diff - Math.PI) * 1.6)), -mag];
  const sharp = Math.abs(diff) > 1.1; // a tight turn is taken slower, so the car comes round instead of running wide
  return [Math.max(-1, Math.min(1, -diff * 1.8)), v > 14 && sharp ? 0 : mag * (sharp ? 0.6 : 1)];
}
export function driveCar(dt, ix, iz, dash) {
  const c = drive.car, stick = joyOn();
  if (stick) [ix, iz] = stickDrive(drive, c.yaw, drive.v, ix, iz);
  const tn = carTune(c); // the workshop's work, on the player's own car
  const maxV = (dash ? 56 : 36) * perk.spd * (tn ? tn.speed : 1);
  // pedal: forward accelerates (and brakes a car that is rolling backwards); back is the brake first, and reverse only once the car has stopped
  if (iz > 0) drive.v += (drive.v < 0 ? 46 : 22 * (dash ? 1.6 : 1) * (tn ? tn.accel : 1)) * iz * dt;
  else if (iz < 0) { if (drive.v > 0.6) { drive.v = Math.max(0, drive.v + 46 * iz * dt); drive.holdT = 0.4; } else if ((drive.holdT = (drive.holdT || 0) - dt) <= 0) drive.v += 11 * iz * dt; } // (a beat at a standstill before it backs up)
  else drive.v -= drive.v * Math.min(1, dt * 0.7);
  drive.v = Math.max(-13, Math.min(maxV, drive.v));
  drive.revT = drive.v < -1 && iz < 0 ? (drive.revT || 0) + dt : 0; // how long the player has been reversing on purpose
  // wheel: the stick is eased (a thumb on glass jumps), and the faster the car goes the less the same push turns it
  drive.steer = (drive.steer || 0) + (ix - (drive.steer || 0)) * Math.min(1, dt * 7);
  c.yaw -= drive.steer * dt * 2.4 / (1 + (drive.v / 34) ** 2) * Math.max(-1, Math.min(1, drive.v / 9));
  const dir = carSlide(dt, c); // handbrake and grip: the car travels where it was going, and comes round to where it points
  const sx = Math.sin(dir), sz = Math.cos(dir);
  c.x += sx * drive.v * dt; c.z += sz * drive.v * dt;
  // hop
  if (jumpReq && c.y <= 0.01) drive.vy = 11;
  setJumpReq(false);
  drive.vy -= world.grav * dt; c.y += drive.vy * dt; if (c.y <= 0) { c.y = 0; drive.vy = 0; }
  // buildings: ram them
  _cp.set(c.x, c.y, c.z); const bx = c.x, bz = c.z;
  pushOut(_cp, 1.7);
  if (Math.abs(_cp.x - bx) + Math.abs(_cp.z - bz) > 0.001) {
    const hr = rectAt(bx + sx * 2.2 * Math.sign(drive.v || 1), c.y + 0.5, bz + sz * 2.2 * Math.sign(drive.v || 1), 1.2);
    const sp = Math.abs(drive.v);
    if (sp > 7) { if (hr) damage(hr, sp * 1.3); setShake(Math.max(shake, sp / 60)); rumble(Math.min(0.5, sp / 80)); drive.v *= -0.3; }
    c.x = _cp.x; c.z = _cp.z;
  }
  c.x = Math.max(-HALF + 2, Math.min(HALF - 2, c.x)); c.z = Math.max(-HALF + 2, Math.min(HALF - 2, c.z));
  // other cars: launch them
  const sp = Math.abs(drive.v);
  for (const o of cars) {
    if (o === c || o.mode === 2) continue;
    const dx = o.x - c.x, dz = o.z - c.z, ce = c.e || 0, reach = 3.4 + ce + (o.e || 0);
    if (Math.abs(dx) > reach || Math.abs(dz) > reach || Math.abs(o.y - c.y) >= 2) continue;
    const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), a = Math.max(-ce, Math.min(ce, dx * fx + dz * fz)), d = spineOff(o, c.x + fx * a, c.z + fz * a); // (nearest points of the two middle lines)
    if (d < 3.2) {
      if (sp > 5) { explodeCar(o, sx * drive.v * 0.9, sz * drive.v * 0.9, sp < 20); drive.v *= 1 - 0.2 * (tn ? tn.ram : 1); setShake(Math.max(shake, 0.3)); }
      else { const k = (3.2 - d) / (d || 1); c.x += _d[0] * k; c.z += _d[1] * k; }
    }
  }
  // residents in the way are knocked over
  if (sp > 3) for (const n of npcs) {
    if (n.st !== 0) continue;
    const dx = n.x - c.x, dz = n.z - c.z;
    if (Math.abs(dx) < 3 && Math.abs(dz) < 3 && Math.hypot(dx, dz) < 1.6 + 0.5 * n.sc && n.y - c.y < 2.5) flingNpc(n, sx * drive.v * 0.7 + rr2(-4, 4), 6 + sp * 0.35, sz * drive.v * 0.7 + rr2(-4, 4));
  }
  // player rides on the roof
  player.pos.set(c.x, c.y + 1.62, c.z); player.vel.set(0, 0, 0); player.vy = 0; player.onGround = true;
  player.facing = c.yaw;
  // camera swings behind the car unless the player is looking around
  if (look.id === null && sp > 2 && clock.elapsedTime - drive.lastLook > 1.2) {
    const want = c.yaw + Math.PI + (drive.revT > 0.5 && !stick ? Math.PI : 0); // (with the phone's stick the view stays put: the stick is read against it) // it looks back only for a real reverse, not for the bounce off a wall
    setCamYaw(camYaw + (Math.atan2(Math.sin(want - camYaw), Math.cos(want - camYaw)) * Math.min(1, dt * 3)));
  }
}
