// =====================================================================
// RIDES — motorbikes and boats (enter / leave with the same key as cars), swimming, the piers,
// and the manners of the city: drivers who stop at red lights, residents who wait at the kerb and run from gunfire.
// =====================================================================
import './53_wanted.js'; // load order: the previous file first
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CURB, HALF, camYaw, clock, col, joyOn, jumpReq, keys, look, player, pushOut, scene, setCamYaw, setJumpReq, state, toast, whoosh } from './main.js';
import { damage, rectAt, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { cars, drive, explodeCar, nearestCar, setToggleCar, stickDrive, toggleCar } from './11_cars.js';
import { flingNpc, npcs } from './12_npc.js';
import { addChaos } from './13_chaos.js';
import { heli } from './18_heli.js';
import { tank } from './29_tank.js';
import { perk } from './43_shop.js';
import { onFrame } from './50_gfx.js';
import { signalFor } from './52_district.js';
import { PIERS, PIER_HALF_WIDTH, pierEnd, tuneEffect } from './game/catalog.ts';
import { game } from './game/state.ts';
import { pavement } from './world/grid.ts';
import { PIER_TOP, SEA_LIMIT, SEA_Y, nearestPier, nearestShore, offLand } from './world/sea.ts';
import { tr } from './i18n/i18n.ts';
import { followSpeed, gapToStopLine, inBlock, lightSpeed, mayCross } from './ai/manners.ts';

/** the bike or boat being ridden (null on foot, in a car, tank or saucer) */
export const ride = { v: null };
export const bikes = [], boats = [];
let seed = 5454; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; // own sequence: the city's layout must not move

// ---------- piers ----------
{
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.9 }), parts = [];
  for (const p of PIERS) {
    const e = pierEnd(p), along = p.dx !== 0, deck = new THREE.BoxGeometry(along ? p.length : PIER_HALF_WIDTH * 2, 0.3, along ? PIER_HALF_WIDTH * 2 : p.length);
    deck.translate((p.at.x + e.x) / 2, PIER_TOP - 0.15, (p.at.z + e.z) / 2); parts.push(deck);
    for (let a = 4; a <= p.length; a += 8) for (const s of [-1, 1]) { const post = new THREE.BoxGeometry(0.5, 4.2, 0.5); post.translate(p.at.x + p.dx * a + p.dz * s * (PIER_HALF_WIDTH - 0.4), PIER_TOP - 2.1, p.at.z + p.dz * a + p.dx * s * (PIER_HALF_WIDTH - 0.4)); parts.push(post); }
    const ramp = new THREE.BoxGeometry(along ? 3 : PIER_HALF_WIDTH * 2, 0.3, along ? PIER_HALF_WIDTH * 2 : 3); ramp.translate(p.at.x - p.dx * 1.2, PIER_TOP - 0.2, p.at.z - p.dz * 1.2); parts.push(ramp); // joins the deck to the road
  }
  const m = new THREE.Mesh(mergeGeometries(parts), wood); m.castShadow = m.receiveShadow = true; scene.add(m);
}

// ---------- the machines ----------
const paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = col(c); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const box = (w, h, d, x, y, z, c, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); return paint(g, c); };
const wheel = (z) => { const g = new THREE.CylinderGeometry(0.36, 0.36, 0.16, 12); g.rotateZ(Math.PI / 2); g.translate(0, 0.36, z); return paint(g, 0x15161a); };
const rideMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.35 });
const bikeGeo = (c) => mergeGeometries([wheel(0.78), wheel(-0.72), box(0.2, 0.3, 1.25, 0, 0.72, 0, c), box(0.28, 0.14, 0.62, 0, 0.94, -0.3, 0x1d1f26), box(0.16, 0.6, 0.14, 0, 0.82, 0.68, 0x8a8f99, -0.35), box(0.72, 0.07, 0.07, 0, 1.16, 0.56, 0x1d1f26), box(0.16, 0.16, 0.1, 0, 0.98, 0.84, 0xfff6d8), box(0.2, 0.12, 0.3, 0, 0.5, -0.1, 0x8a8f99)]);
const boatGeo = (c) => mergeGeometries([box(2.5, 0.9, 5.4, 0, 0.25, -0.3, c), box(1.9, 0.85, 1.5, 0, 0.3, 2.9, c), box(1.1, 0.7, 0.9, 0, 0.36, 3.9, c), box(2.6, 0.12, 6.1, 0, 0.74, 0.05, 0xf2f2f2), box(1.5, 0.9, 1.3, 0, 1.2, -1.4, 0xf2f2f2), box(1.3, 0.34, 0.1, 0, 1.36, -0.74, 0x2a3140), box(0.5, 0.7, 0.5, 0, 0.9, -3.1, 0x1d1f26)]);
export const COLORS = [0xd63a3a, 0x2f6fd6, 0xf2c230, 0x2f9d6a, 0xff8a3d, 0x6a3fd6, 0xff70c0, 0x1d1f26];
function add(list, kind, x, z, yaw) {
  const g = kind === 'bike' ? bikeGeo(COLORS[list.length % COLORS.length]) : boatGeo(COLORS[(list.length * 3 + 1) % COLORS.length]);
  const m = new THREE.Mesh(g, rideMat); m.castShadow = true; m.rotation.order = 'YXZ'; scene.add(m);
  const v = { kind, i: list.length, x, y: 0, z, yaw, v: 0, dir: yaw, lean: 0, vy: 0, m, home: { x, z, yaw } };
  list.push(v); return v;
}
// bikes wait at the kerb all over town (and one outside the first safehouse); boats are moored at the far end of each pier
{
  const spots = [[10, 12, 0, 0.3], [10, 10, 2, 0.7], [11, 8, 1, 0.4], [8, 9, 3, 0.5], [12, 13, 0, 0.6], [5, 10, 1, 0.5], [14, 6, 2, 0.4], [16, 10, 3, 0.5], [18, 11, 0, 0.5], [7, 15, 1, 0.5], [10, 18, 2, 0.5], [13, 17, 3, 0.4], [3, 3, 0, 0.5], [6, 4, 1, 0.6], [15, 3, 2, 0.5], [3, 17, 3, 0.5], [17, 16, 0, 0.5], [9, 6, 1, 0.3]];
  for (const [i, j, side, u] of spots) { const p = pavement(i, j, side, u, 1.4); add(bikes, 'bike', p.x, p.z, (side < 2 ? Math.PI / 2 : 0) + (rnd() < 0.5 ? Math.PI : 0)); }
  for (const p of PIERS) { const e = pierEnd(p); for (const s of [-1, 1]) add(boats, 'boat', e.x - p.dx * 6 + p.dz * s * (PIER_HALF_WIDTH + 2.4), e.z - p.dz * 6 + p.dx * s * (PIER_HALF_WIDTH + 2.4), Math.atan2(p.dx, p.dz)); }
}
function place(v, t) {
  const boat = v.kind === 'boat', bob = boat ? Math.sin(t * 1.3 + v.i) * 0.09 : 0;
  v.m.position.set(v.x, boat ? SEA_Y + 0.1 + bob : v.y, v.z);
  v.m.rotation.set(boat ? Math.sin(t * 1.1 + v.i * 2) * 0.03 - Math.min(0.12, Math.abs(v.v) * 0.004) : 0, v.yaw, boat ? v.lean * 0.5 + Math.sin(t * 0.9 + v.i) * 0.03 : v.lean + (ride.v === v ? 0 : 0.26)); // a parked bike leans on its stand
}
export function nearestRide(maxD) {
  let best = null, bd = maxD;
  for (const v of bikes) { const d = Math.hypot(v.x - player.pos.x, v.z - player.pos.z); if (d < bd) { bd = d; best = v; } }
  for (const v of boats) { const d = Math.hypot(v.x - player.pos.x, v.z - player.pos.z) - 3; if (d < bd) { bd = d; best = v; } } // a boat is long: reach from further away
  return best ? { v: best, d: bd } : null;
}
export function vehicleKind() { return drive.car ? 'car' : ride.v ? ride.v.kind : null; }

// ---------- getting on and off (the same key as cars) ----------
export function leaveRide() {
  const v = ride.v; if (!v) return; ride.v = null; v.v = 0; v.lean = 0;
  if (v.kind === 'bike') { player.pos.set(v.x + Math.cos(v.yaw) * 1.1, v.y, v.z - Math.sin(v.yaw) * 1.1); player.vy = 3; }
  else {
    const pier = nearestPier(v.x, v.z), shore = nearestShore(v.x, v.z);
    if (pier.d < 9) player.pos.set(pier.x, PIER_TOP, pier.z); else if (shore.d < 9) player.pos.set(shore.x, CURB, shore.z);
    else { player.pos.set(v.x + Math.cos(v.yaw) * 2.6, SEA_Y, v.z - Math.sin(v.yaw) * 2.6); toast(tr('海に降りました（泳げます）', 'You are in the water (you can swim)')); }
    player.vy = 0;
  }
  player.vel.set(0, 0, 0); player.onGround = false;
}
const _toggleCar4 = toggleCar;
setToggleCar(function () {
  if (ride.v) { leaveRide(); return; }
  if (!drive.car && !tank.ride && !heli.ride) {
    const r = nearestRide(5), c = nearestCar(6);
    if (r && (!c || r.d <= Math.hypot(c.x - player.pos.x, c.z - player.pos.z))) {
      ride.v = r.v; r.v.v = 0; r.v.dir = r.v.yaw; player.enterT = 0.45; whoosh();
      toast(r.v.kind === 'bike' ? tr('バイクに乗りました', 'On the bike') : tr('ボートに乗りました', 'Aboard the boat'));
      return;
    }
  }
  const was = drive.car; _toggleCar4(); if (!was && drive.car) { player.enterT = 0.45; drive.dir = drive.car.yaw; }
});

// ---------- riding ----------
const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
export function driveRide(dt, ix, iz, dash) {
  const v = ride.v, boat = v.kind === 'boat', hb = !!keys.KeyV, stick = joyOn();
  if (stick) [ix, iz] = stickDrive(v, v.yaw, v.v, ix, iz); // the phone's stick steers by direction (see 11_cars.js)
  const maxV = (boat ? (dash ? 34 : 22) : (dash ? 50 : 32)) * perk.spd;
  if (hb) v.v -= v.v * Math.min(1, dt * (boat ? 1.6 : 3.2));
  else if (iz > 0) v.v += (boat ? 13 : 26) * iz * dt * (dash ? 1.5 : 1);
  else if (iz < 0) v.v += (boat ? 16 : 34) * iz * dt;
  else v.v -= v.v * Math.min(1, dt * (boat ? 0.5 : 0.8));
  v.v = Math.max(boat ? -7 : -9, Math.min(maxV, v.v));
  const steer = ix * dt * (boat ? 1.25 : 2.9) * Math.max(-1, Math.min(1, v.v / (boat ? 7 : 6))) * (hb ? 1.5 : 1);
  v.yaw -= steer; v.lean += (-ix * Math.min(0.55, Math.abs(v.v) / 40) - v.lean) * Math.min(1, dt * 6);
  v.dir = turnTo(v.dir, v.yaw, Math.min(1, dt * (boat ? 1.6 : hb ? 1.8 : 9))); // the hull (or a locked rear wheel) slides before it follows the nose
  const sx = Math.sin(v.dir), sz = Math.cos(v.dir), ox = v.x, oz = v.z;
  v.x += sx * v.v * dt; v.z += sz * v.v * dt;
  const sp = Math.abs(v.v);
  if (boat) {
    if (!offLand(v.x, v.z) || Math.abs(v.x) < HALF + 2.2 && Math.abs(v.z) < HALF + 2.2) { v.x = ox; v.z = oz; if (sp > 6) { setShake(Math.max(shake, sp / 70)); rumble(Math.min(0.4, sp / 90)); } v.v *= -0.25; } // the quay wall
    v.x = Math.max(-SEA_LIMIT + 6, Math.min(SEA_LIMIT - 6, v.x)); v.z = Math.max(-SEA_LIMIT + 6, Math.min(SEA_LIMIT - 6, v.z));
    player.pos.set(v.x - Math.sin(v.yaw) * 0.2, SEA_Y + 0.95 + Math.sin(clock.elapsedTime * 1.3 + v.i) * 0.09, v.z - Math.cos(v.yaw) * 0.2);
  } else {
    if (jumpReq && v.y <= 0.01) v.vy = 9.5;
    v.vy -= world.grav * dt; v.y += v.vy * dt; if (v.y <= 0) { v.y = 0; v.vy = 0; }
    const q = player.pos; q.set(v.x, v.y, v.z); pushOut(q, 0.7);
    if (Math.abs(q.x - v.x) + Math.abs(q.z - v.z) > 0.001) { // a wall
      const hr = rectAt(v.x + sx * 1.4, v.y + 0.5, v.z + sz * 1.4, 0.8);
      v.x = q.x; v.z = q.z;
      if (sp > 16) { // too fast: the bike stops, the rider does not
        if (hr) damage(hr, sp); ride.v = null; v.v = 0; v.lean = 0; player.pos.set(v.x - sx * 1.2, v.y + 0.4, v.z - sz * 1.2); player.vel.set(-sx * 5 + rr2(-3, 3), 0, -sz * 5 + rr2(-3, 3)); player.vy = 10 + sp * 0.12; player.onGround = false;
        setShake(0.5); addChaos(80, tr('バイクでクラッシュ！', 'Bike crash!'), true); setJumpReq(false); return;
      }
      v.v *= -0.3;
    }
    v.x = Math.max(-HALF + 1.5, Math.min(HALF - 1.5, v.x)); v.z = Math.max(-HALF + 1.5, Math.min(HALF - 1.5, v.z));
    for (const o of cars) { // cars: a bike loses
      if (o.mode === 2) continue; const dx = o.x - v.x, dz = o.z - v.z;
      if (Math.abs(dx) < 2.6 && Math.abs(dz) < 2.6 && Math.hypot(dx, dz) < 2.3 && Math.abs(o.y - v.y) < 1.6) { if (sp > 22) { explodeCar(o, sx * v.v * 0.6, sz * v.v * 0.6, true); v.v *= 0.5; } else { const d = Math.hypot(dx, dz) || 1; v.x = o.x - dx / d * 2.3; v.z = o.z - dz / d * 2.3; v.v *= 0.6; } }
    }
    if (sp > 4) for (const n of npcs) { if (n.st !== 0) continue; const dx = n.x - v.x, dz = n.z - v.z; if (Math.abs(dx) < 2 && Math.abs(dz) < 2 && Math.hypot(dx, dz) < 1 + 0.5 * n.sc && n.y - v.y < 2.5) flingNpc(n, sx * v.v * 0.6 + rr2(-3, 3), 5 + sp * 0.3, sz * v.v * 0.6 + rr2(-3, 3)); }
    player.pos.set(v.x, v.y + 0.98, v.z);
  }
  setJumpReq(false);
  player.vel.set(0, 0, 0); player.vy = 0; player.onGround = true; player.facing = v.yaw;
  if (look.id === null && sp > 2 && clock.elapsedTime - drive.lastLook > 1.2) { const want = v.yaw + Math.PI + (v.v < 0 && !stick ? Math.PI : 0); setCamYaw(camYaw + Math.atan2(Math.sin(want - camYaw), Math.cos(want - camYaw)) * Math.min(1, dt * 3)); }
}
/** Handbrake and grip for the car being driven (called from driveCar): returns the direction the car actually travels in. */
export function carSlide(dt, c) {
  const hb = !!keys.KeyV, t = c.mine ? tuneEffect(game.prog.tune, game.prog.car) : null, grip = (hb ? 1.7 : 8) * (t ? t.grip : 1);
  if (drive.dir === undefined) drive.dir = c.yaw;
  drive.dir = turnTo(drive.dir, c.yaw, Math.min(1, dt * grip));
  const slip = Math.abs(Math.sin(c.yaw - drive.dir));
  if (hb) drive.v -= drive.v * Math.min(1, dt * 2.2);
  drive.v -= drive.v * Math.min(1, slip * dt * 1.4); // sliding sideways costs speed
  drive.slip = slip;
  return drive.dir;
}
/** speed / acceleration multipliers for the car being driven: the workshop's work counts on the player's own car */
export function carTune(c) { return c && c.mine ? tuneEffect(game.prog.tune, game.prog.car) : null; }

// ---------- manners ----------
/** Traffic: how fast car c may go (red lights, the car in front). Wild drivers do not ask. The arithmetic is in src/ai/manners.ts. */
export function trafficLimit(c, target) {
  if (c.wild) return target;
  target = Math.min(target, lightSpeed(c.v, gapToStopLine(c.s, c.dir), signalFor(c.axis)));
  const base = c.i - (c.i % 3);
  for (let k = base; k < base + 3; k++) { // the two other cars of this lane
    const o = cars[k]; if (o === c || o.mode !== 0) continue;
    let gap = (o.s - c.s) * c.dir; if (gap < 0) gap += HALF * 2; gap -= (o.e || 0) + (c.e || 0); // (a bus or a truck is longer: 60_carmodels.js)
    target = followSpeed(target, gap, o.cur);
  }
  return target;
}
export const panic = { x: 0, z: 0, r: 0, t: 0 };
/** something loud happened here: ordinary residents within r run away for a while */
export function scare(x, z, r) { if (panic.t > 0 && r < panic.r && Math.hypot(x - panic.x, z - panic.z) < panic.r) { panic.t = Math.max(panic.t, 2.5); return; } panic.x = x; panic.z = z; panic.r = r; panic.t = 4; }
/** Ordinary walkers: 0 = stand still (waiting at the kerb), 1 = carry on, more = run at that speed (frightened). */
export function walkerAI(n, dt) {
  if (panic.t > 0) { const dx = n.x - panic.x, dz = n.z - panic.z; if (dx * dx + dz * dz < panic.r * panic.r) { n.fear = Math.max(n.fear || 0, 5 + (n.i % 5)); n.fx = panic.x; n.fz = panic.z; } }
  if (n.fear > 0) { // they keep running from where it happened for some seconds after it is over, then calm down
    n.fear -= dt; if (n.fear <= 0) { n.fear = 0; n.fo = 0; n.t = 0; return 1; }
    n.yaw = Math.atan2(n.x - n.fx, n.z - n.fz) + Math.sin(n.i * 7.3) * 0.5 + (n.fo || 0); n.t = 2; n.kerb = 0; return 6.5;
  }
  if (!inBlock(n.x, n.z)) { n.kerb = 0; return 1; } // on the road: keep going, the other side is close
  const sx = Math.sin(n.yaw), sz = Math.cos(n.yaw);
  if (inBlock(n.x + sx * 1.1, n.z + sz * 1.1)) return 1;
  if (!n.kerb) n.kerb = Math.random() < 0.45 ? 1 : 2; // at the kerb: cross here, or stay on this pavement
  if (n.kerb === 2) { n.yaw += Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2; n.kerb = 0; return 1; }
  return mayCross(sx, signalFor) ? 1 : 0;
}
onFrame((dt) => {
  const t = clock.elapsedTime; panic.t = Math.max(0, panic.t - dt);
  for (const v of bikes) { if (ride.v !== v && Math.hypot(v.x - player.pos.x, v.z - player.pos.z) > 320 && (v.x !== v.home.x || v.z !== v.home.z)) { v.x = v.home.x; v.z = v.home.z; v.yaw = v.home.yaw; v.y = 0; } place(v, t); }
  for (const v of boats) { if (ride.v !== v && Math.hypot(v.x - player.pos.x, v.z - player.pos.z) > 420 && (v.x !== v.home.x || v.z !== v.home.z)) { v.x = v.home.x; v.z = v.home.z; v.yaw = v.home.yaw; } place(v, t); }
  if (state !== 'play' && ride.v) ride.v = null;
});
export function ridesInfo() { return { riding: ride.v ? ride.v.kind : null, speed: ride.v ? ride.v.v : 0, bikes: bikes.length, boats: boats.length, swim: !!player.swim, panic: panic.t }; }
// ---------- test hooks (window.__gc): the automated playthrough skips the driving, not the rules ----------
/** Put the player into / onto a vehicle of this kind right where they stand (null: on foot). */
export function forceVehicle(kind) {
  if (vehicleKind() === kind) return;
  if (ride.v) { ride.v.v = 0; ride.v = null; }
  if (drive.car) { const c = drive.car; drive.car = null; c.mode = 3; c.timer = 30; }
  if (kind === 'car') { const c = cars.find((o) => o.mode === 0 && !o.mine); c.mode = 1; c.x = player.pos.x; c.z = player.pos.z; c.y = 0; c.rx = c.rz = 0; drive.car = c; drive.v = 0; drive.vy = 0; drive.dir = c.yaw; }
  else if (kind === 'bike' || kind === 'boat') { const v = (kind === 'bike' ? bikes : boats)[0]; v.x = player.pos.x; v.z = player.pos.z; v.y = 0; v.v = 0; v.dir = v.yaw; ride.v = v; }
}
/** Move the player — or whatever they are driving — to a place. */
export function moveTo(x, z) {
  const v = drive.car || ride.v;
  if (v) { v.x = x; v.z = z; if (drive.car) drive.v = 0; else v.v = 0; }
  player.pos.set(x, v ? player.pos.y : Math.max(0.3, player.pos.y > 30 ? 0.3 : player.pos.y), z); player.vel.set(0, 0, 0); player.climb = null;
}
