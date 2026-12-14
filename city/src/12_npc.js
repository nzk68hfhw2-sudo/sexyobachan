// =====================================================================
// RESIDENTS — a large crowd of unstable citizens (instanced box people)
// st: 0 alive, 1 flung through the air, 2 lying down
// =====================================================================
import './11_cars.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, HALF, V3, actx, camera, groundY, isTouch, player, scene, sfxOut, solidAt, spark, state, toast } from './main.js';
import { damage, pickNow, rectAt, rr2, setShake, world } from './10_destroy.js';
import { cars, drive, explodeCar } from './11_cars.js';
import { HIT_LINES, NPC_LINES, RISE_LINES, addChaos } from './13_chaos.js';
import { COP_LINES, chairScale, chairs, flingChair } from './15_chairs.js';
import { hitBoss } from './17_boss.js';
import { ufo } from './18_ufo.js';
import { hitMoon, hitSausages } from './19_sausage.js';
import { hitHand } from './22_hand.js';
import { hitDay } from './25_week.js';
import { tank } from './29_tank.js';
import { denpaSay, voice } from './32_voice.js';
import { hitDl } from './35_deadline.js';
import { hitBig } from './37_big.js';
import { fanLand } from './40_mega.js';
import { hitVend } from './41_vend.js';
import { hitSign } from './44_neon.js';
import { hitDaruma } from './45_daruma.js';
import { hitPatrol } from './46_patrol.js';
import { bustPlayer, copTarget } from './53_wanted.js';
import { walkerAI } from './54_rides.js';
export const NPC_N = isTouch ? 70 : 240; // fewer on phones: each resident is a real model now
export const npcs = [];
const npcMat = () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
export const npcTorso = new THREE.InstancedMesh(new THREE.BoxGeometry(0.52, 0.62, 0.3), npcMat(), NPC_N);
export const npcHead = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), npcMat(), NPC_N);
export const npcLimb = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.72, 0.17).translate(0, -0.36, 0), npcMat(), NPC_N * 4);
for (const m of [npcTorso, npcHead, npcLimb]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
// ---------- the residents' real bodies ----------
// Two light models (a man and a woman: tools/assets/make-people.mjs), each cut into head / torso / arms / legs. Every
// resident is one of the two; the parts are drawn as instances and moved exactly like the box people's parts were,
// so walking, running and every odd pose still work. Until the two files arrive (or if they fail) the boxes show.
const PART = ['torso', 'head', 'legL', 'legR', 'armL', 'armR'];
export const people = { ready: false, models: [null, null] };
const f32 = (b) => { const s = atob(b), u = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) u[k] = s.charCodeAt(k); return u.buffer; };
function loadPeople(k, url) {
  fetch(url).then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); }).then((d) => {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), n = Math.ceil(NPC_N / 2), model = { pivot: d.pivot };
    for (const name of PART) {
      const q = d.parts[name], g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(f32(q.p)), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(f32(q.n)), 3));
      const cb = new Uint8Array(f32(q.c)), cf = new Float32Array(cb.length); for (let v = 0; v < cb.length; v += 3) { _nc.setRGB(cb[v] / 255, cb[v + 1] / 255, cb[v + 2] / 255, THREE.SRGBColorSpace); cf[v] = _nc.r; cf[v + 1] = _nc.g; cf[v + 2] = _nc.b; } g.setAttribute('color', new THREE.BufferAttribute(cf, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(f32(q.i)), 1));
      const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.castShadow = !isTouch; m.visible = false; scene.add(m); model[name] = m;
      for (let j = 0; j < n; j++) m.setColorAt(j, _nc.setHex(0xffffff));
    }
    people.models[k] = model;
    if (people.models[0] && people.models[1]) {
      people.ready = true; for (const mm of people.models) for (const name of PART) mm[name].visible = true;
      for (const m of [npcTorso, npcHead, npcLimb]) m.visible = false;
      for (const q of npcs) tint(q);
    }
  }).catch((e) => console.error(e));
}
loadPeople(0, 'assets/npc-a.txt'); loadPeople(1, 'assets/npc-b.txt');
/** officers are blue; everybody else gets a faint tint of their own so a crowd is not all one colour */
function tint(n) {
  if (!people.ready) return; const mm = people.models[n.i & 1], j = n.i >> 1;
  for (const name of PART) { if (n.ty === 12) _nc.setHex(name === 'head' ? 0xff8a8a : 0x4f6bff); else _nc.setHSL(n.hue || 0, 0.35, 0.86); mm[name].setColorAt(j, _nc); mm[name].instanceColor.needsUpdate = true; }
}
// type: 0 walker 1 screamer 2 spinner 3 T-pose slider 4 giant 5 tiny 6 floater 7 follower 8 dancer 9 dogeza 10 moonwalker 11 vibrator
const NPC_W = [0, 0, 0, 0, 0, 1, 1, 2, 3, 3, 4, 5, 5, 6, 7, 7, 8, 8, 9, 10, 11, 13, 13, 14, 14, 15, 16]; // 13 handstand 14 crab-walker 15 queue 16 shouter
const SKIN = [0xf1c9a5, 0xe0ac7e, 0xc68642, 0x8d5524, 0xffe0bd, 0x7fd67f, 0x8fb8ff, 0xffffff, 0xff9ad5];
export const _nc = new THREE.Color();
export function spawnNpc(n, first) {
  for (let k = 0; k < 6; k++) {
    const a = Math.random() * 6.283, d = first ? 8 + Math.random() * 125 : 45 + Math.random() * 85;
    n.x = Math.max(-HALF + 3, Math.min(HALF - 3, player.pos.x + Math.cos(a) * d));
    n.z = Math.max(-HALF + 3, Math.min(HALF - 3, player.pos.z + Math.sin(a) * d));
    if (!solidAt(n.x, 1, n.z, 0.6)) break;
  }
  n.y = groundY(n.x, n.z);
  n.ty = forceCop || Math.random() < Math.min(5, Math.floor(world.heat || 0)) * 0.11 ? 12 : NPC_W[Math.floor(Math.random() * NPC_W.length)];
  const pq = n.i > 0 ? npcs[n.i - 1] : null; // a queue grows behind whoever is already queueing
  if (n.ty !== 12 && pq && pq.ty === 15 && pq.st === 0 && Math.random() < 0.7) { const qx = pq.x - Math.sin(pq.yaw) * 1.4, qz = pq.z - Math.cos(pq.yaw) * 1.4; if (!solidAt(qx, 1, qz, 0.5)) { n.ty = 15; n.x = qx; n.z = qz; n.y = groundY(qx, qz); } }
  n.sc = n.ty === 4 ? 2.6 + Math.random() * 2.6 : n.ty === 5 ? 0.3 + Math.random() * 0.2 : 0.85 + Math.random() * 0.35;
  n.sp = [1.4, 6.5, 0, 3.2, 1.8, 4.5, 0.8, 2.6, 0, 0, 1.6, 0.5, 8.5, 1.7, 7, 2.3, 0, 0, 0][n.ty] * (0.8 + Math.random() * 0.5);
  n.yaw = Math.floor(Math.random() * 4) * Math.PI / 2; n.ph = Math.random() * 6; n.t = 1 + Math.random() * 5;
  n.fan = false; n.fanShot = false;
  n.st = 0; n.rx = 0; n.hs = Math.random() < 0.1 ? 6 + Math.random() * 10 : 0; n.hy = 0; n.hz = Math.random() < 0.08 ? 2.3 : 1;
  const i = n.i;
  _nc.setHSL(Math.random(), 0.55 + Math.random() * 0.4, 0.4 + Math.random() * 0.25); npcTorso.setColorAt(i, _nc);
  _nc.setHex(SKIN[Math.floor(Math.random() * SKIN.length)]); npcHead.setColorAt(i, _nc);
  const arm = _nc.clone(); _nc.setHSL(Math.random(), 0.3, 0.2 + Math.random() * 0.2);
  if (n.ty === 12) { n.hs = 0; n.hz = 1; _nc.setHex(0x1a3fd0); npcTorso.setColorAt(i, _nc); _nc.setHex(0xff2a2a); npcHead.setColorAt(i, _nc); _nc.setHex(0x0c1a50); arm.setHex(0x1a3fd0); }
  npcLimb.setColorAt(i * 4, _nc); npcLimb.setColorAt(i * 4 + 1, _nc); npcLimb.setColorAt(i * 4 + 2, arm); npcLimb.setColorAt(i * 4 + 3, arm);
  npcColorDirty = true; n.hue = Math.random(); tint(n);
}
export let npcColorDirty = false, forceCop = false;
export function setForceCop(v) { return (forceCop = v); } // forceCop is assigned from other files
export function setNpcColorDirty(v) { return (npcColorDirty = v); } // npcColorDirty is assigned from other files
for (let i = 0; i < NPC_N; i++) { const n = { i, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, b: 0 }; npcs.push(n); }
let npcInit = false;
export function boing() {
  if (!actx) return; const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(180 + Math.random() * 200, t); o.frequency.exponentialRampToValueAtTime(700 + Math.random() * 600, t + 0.18);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  o.connect(g); g.connect(sfxOut()); o.start(t); o.stop(t + 0.3);
}
export let flungCount = 0, boingT = 0;
export function flingNpc(n, vx, vy, vz) {
  if (n.st === 1) return;
  n.st = 1; n.vx = vx; n.vy = vy; n.vz = vz; n.wx = rr2(-14, 14); n.b = 2;
  flungCount++; addChaos(30);
  if (Math.random() < 0.5) say(n, pickNow(HIT_LINES), 2.2);
  if (boingT <= 0) { boing(); boingT = 0.06; }
}
// bullets vs cars and residents
export function hitEntities(q, g, v) {
  if (hitBoss(q, g.dmg) || hitMoon(q, g.dmg) || hitHand(q, g.dmg) || hitDay(q, g.dmg) || hitDl(q, g.dmg) || hitBig(q, g.dmg) || hitPatrol(q, g.dmg) || hitDaruma(q) || hitVend(q) || hitSign(q) || hitSausages(q, v)) return true;
  for (const c of cars) {
    if (c.mode === 1 || c.mode === 2) continue;
    if (Math.abs(q.x - c.x) < 2.3 && Math.abs(q.z - c.z) < 2.3 && q.y > c.y && q.y < c.y + 1.9) {
      c.hp = (c.hp === undefined ? 4 : c.hp) - g.dmg;
      if (c.hp <= 0) { c.hp = 4; const l = v.length() || 1; explodeCar(c, v.x / l * 9, v.z / l * 9); }
      return true;
    }
  }
  for (const c of chairs) {
    if (c.st === 1) continue;
    const s = chairScale;
    if (Math.abs(q.x - c.x) < 0.5 * s && Math.abs(q.z - c.z) < 0.6 * s && q.y > c.y && q.y < c.y + 1.6 * s) { const l = v.length() || 1; flingChair(c, v.x / l * 9, 8 + Math.random() * 7, v.z / l * 9); return true; }
  }
  const S = world.npcScale;
  for (const n of npcs) {
    if (n.st !== 0) continue;
    const s = n.sc * S, dx = q.x - n.x, dz = q.z - n.z;
    if (Math.abs(dx) < 0.5 * s + 0.2 && Math.abs(dz) < 0.5 * s + 0.2 && q.y > n.y && q.y < n.y + 1.95 * s) {
      const l = v.length() || 1, f = 5 + Math.min(14, g.dmg * 2);
      flingNpc(n, v.x / l * f, 6 + Math.random() * 8 + g.dmg * 0.3, v.z / l * f);
      return !g.laser; // lasers pierce
    }
  }
  return false;
}
const _hm = new THREE.Matrix4();
export const _root = new THREE.Matrix4(), _loc = new THREE.Object3D(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _s = new V3(), _p = new V3();
function limb(idx, px, py, rx, rz) {
  _loc.position.set(px, py, 0); _loc.rotation.set(rx, 0, rz); _loc.scale.set(1, py > 1 ? 0.86 : 1, 1); _loc.updateMatrix();
  _m4.multiplyMatrices(_root, _loc.matrix); npcLimb.setMatrixAt(idx, _m4);
}
function bodyPart(mesh, j, pv, rx, rz) {
  _loc.position.set(pv[0], pv[1], pv[2]); _loc.rotation.set(rx, 0, rz); _loc.scale.set(1, 1, 1); _loc.updateMatrix();
  _m4.multiplyMatrices(_root, _loc.matrix); mesh.setMatrixAt(j, _m4);
}
export function updateNpcs(dt, t) {
  if (!npcInit) { npcInit = true; for (const n of npcs) spawnNpc(n, true); }
  boingT -= dt;
  const px = player.pos.x, pz = player.pos.z, S = world.npcScale;
  const pSpeed = drive.car ? 0 : Math.hypot(player.vel.x, player.vel.z);
  for (let i = 0; i < NPC_N; i++) {
    const n = npcs[i];
    const dxp = px - n.x, dzp = pz - n.z, dp = Math.hypot(dxp, dzp);
    if (dp > 155) { spawnNpc(n, false); continue; }
    let la = 0, lb = 0, aa = 0, ab = 0, az = 0, rx = n.rx, yo = 0, yaw = n.yaw;
    if (n.st === 1) {
      n.vy -= world.grav * dt; n.x += n.vx * dt; n.y += n.vy * dt; n.z += n.vz * dt; n.rx += n.wx * dt; rx = n.rx;
      la = Math.sin(t * 22 + i); lb = Math.cos(t * 19 + i); aa = 3 + Math.sin(t * 25 + i); ab = 3 + Math.cos(t * 23 + i);
      if (n.bullet) { const hr = rectAt(n.x, n.y + 0.6, n.z, 0); if (hr) { damage(hr, n.fanShot ? 45 : 16); if (n.fanShot) { n.fanShot = false; world.fanHit++; } n.vx *= -0.3; n.vz *= -0.3; n.bullet = false; _p.set(n.x, n.y + 0.6, n.z); spark(_p, 1.6, 0xff8ad0, 0.3); } }
      const gy = groundY(n.x, n.z);
      if (n.y <= gy && n.vy < 0) {
        n.y = gy; n.bullet = false; if (n.fanShot) { n.fanShot = false; fanLand(n, gy); }
        if (n.b-- > 0 && n.vy < -5) { n.vy *= -0.45; n.vx *= 0.6; n.vz *= 0.6; }
        else { n.st = 2; n.t = 1.2 + Math.random() * 2.5; n.rx = Math.PI / 2; }
      }
      yo = 0.3;
    } else if (n.st === 2) {
      n.t -= dt; rx = Math.PI / 2; yo = 0.25;
      if (n.t <= 0) { if (Math.random() < 0.6) { n.st = 0; n.rx = 0; n.t = 2; if (Math.random() < 0.4) say(n, pickNow(RISE_LINES), 2.2); } else spawnNpc(n, false); }
    } else {
      let ty = n.ty;
      if (ty === 12 || ty === 18) { /* police stay on duty, and so do bowling pins */ } else if (world.dance) ty = 8; else if (world.follow && ty !== 4) ty = 7;
      let sp = n.sp, mv = true;
      n.t -= dt;
      if (n.t <= 0) { n.t = 2 + Math.random() * 6; n.yaw = Math.random() < 0.7 ? Math.floor(Math.random() * 4) * Math.PI / 2 : Math.random() * 6.283; }
      if (ty === 2) { n.yaw += dt * 15; mv = false; az = 1.25; }
      else if (ty === 3) { az = Math.PI / 2; }
      else if (ty === 7 && n.fan) { // fan club: keeps a spot near you, arms up, bouncing
        const fx = dxp + n.fx, fz = dzp + n.fz, fd = Math.hypot(fx, fz);
        if (fd < 0.9) { mv = false; n.yaw = Math.atan2(dxp, dzp); } else { n.yaw = Math.atan2(fx, fz); sp = fd > 12 ? 15 : 7.5; }
        aa = ab = 3.1; yo = 0.14 * Math.abs(Math.sin(t * 9 + i));
      }
      else if (ty === 7) { n.yaw = Math.atan2(dxp, dzp); if (dp < 2.2 + n.sc) mv = false; aa = ab = -1.5; if (world.follow) sp = Math.max(sp, 5); }
      else if (ty === 8) { mv = false; n.ph += dt * 9; aa = 3.1 + Math.sin(n.ph) * 0.7; ab = 3.1 - Math.sin(n.ph) * 0.7; yo = Math.abs(Math.sin(n.ph)) * 0.25; la = Math.sin(n.ph) * 0.3; lb = -la; n.yaw += dt * 1.5; }
      else if (ty === 9) { mv = false; n.yaw = Math.atan2(dxp, dzp); rx = 1.25 + Math.sin(t * 6 + i) * 0.12; la = lb = -1.5; aa = ab = -2.8; yo = -0.42; }
      else if (ty === 6) { rx = Math.PI / 2; yo = 1.6 + Math.sin(t * 1.3 + n.ph) * 1.1; aa = ab = Math.sin(t * 2 + i) * 0.4; }
      else if (ty === 11) { n.x += (Math.random() - 0.5) * 0.12; n.z += (Math.random() - 0.5) * 0.12; yo = Math.random() * 0.06; }
      else if (ty === 12) {
        const tg = copTarget(); az = Math.PI / 2; // chasing: the player. searching: where they last saw the player. otherwise: off duty
        if (!tg) sp = 1.5;
        else {
          const cx = tg.x - n.x, cz = tg.z - n.z; n.t = 5;
          if (tg.search && Math.hypot(cx, cz) < 4) { mv = false; n.yaw += dt * 2.2; } else n.yaw = Math.atan2(cx, cz); // at the last known spot: looks around
          if (Math.random() < dt * 0.25 && dp < 30) say(n, pickNow(COP_LINES), 2.6);
          if (!tg.search && dp < 1.3 && !drive.car && !tank.ride && !ufo.ride && Math.abs(player.pos.y - n.y) < 2) { setShake(0.5); flingNpc(n, rr2(-5, 5), 12, rr2(-5, 5)); bustPlayer(); }
        }
      }
      else if (ty === 18) { mv = false; n.t = 5; rx = Math.sin(t * 3 + i) * 0.05; aa = ab = 0.08; } // a bowling pin: stands very straight, sways a little
      else if (ty === 17) { mv = false; n.yaw = Math.atan2(dxp, dzp); aa = 3.1 + Math.sin(t * 9) * 0.35; yo = 0.1 * Math.abs(Math.sin(t * 6)); } // waiting for a taxi
      else if (ty === 13) { rx = Math.PI; yo = 1.9; aa = 3.1 + Math.sin(n.ph) * 0.5; ab = 3.1 - Math.sin(n.ph) * 0.5; } // walks on its hands
      else if (ty === 14) { az = Math.PI / 2; } // faces you, travels sideways
      else if (ty === 15) { // queues behind the previous resident, for nothing in particular
        const q = i > 0 ? npcs[i - 1] : null;
        if (q && q.ty === 15 && q.st === 0) { const qx = q.x - n.x, qz = q.z - n.z, qd = Math.hypot(qx, qz); if (qd < 45) { n.yaw = Math.atan2(qx, qz); n.t = 3; if (qd < 1.3 * n.sc * S + 0.2) mv = false; else if (qd > 3) sp = Math.max(sp, 6); } }
        aa = ab = -1.5;
      }
      else if (ty === 16) { // stands there and is loud
        mv = false; n.yaw = Math.atan2(dxp, dzp); n.ph += dt; const k = n.ph % 5.5;
        if (k < 0.9) { aa = ab = 3.1; yo = 0.1 * Math.abs(Math.sin(k * 30)); if (!n.sh && dp < 32 && state === 'play') { n.sh = true; shout(n, dxp, dzp, dp); } } else n.sh = false;
      }
      else if (ty === 1) { aa = 3.1 + Math.sin(t * 18 + i) * 0.5; ab = 3.1 - Math.sin(t * 18 + i) * 0.5; }
      if (mv && (ty === 0 || ty === 5)) { const k = walkerAI(n); if (k === 0) mv = false; else if (k > 1) { sp = Math.max(sp, k); aa = ab = 3.1; } } // waits at the kerb for the light; runs from gunfire
      if (mv && sp > 0) {
        const dir = ty === 10 ? -1 : 1;
        const mo = ty === 14 ? Math.PI / 2 : 0;
        const nx = n.x + Math.sin(n.yaw + mo) * sp * dt * dir, nz = n.z + Math.cos(n.yaw + mo) * sp * dt * dir;
        if (Math.abs(nx) > HALF - 3 || Math.abs(nz) > HALF - 3 || solidAt(nx, 1, nz, 0.4)) { n.yaw += Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2; if (solidAt(n.x, 1, n.z, 0)) flingNpc(n, rr2(-6, 6), 20, rr2(-6, 6)); }
        else { n.x = nx; n.z = nz; }
        if (ty !== 3 && ty !== 6 && ty !== 12) { n.ph += dt * (3 + sp * 2.2); const sw = Math.min(1.1, 0.35 + sp * 0.12); la = Math.sin(n.ph) * sw; lb = -la; if (ty !== 1 && ty !== 7 && ty !== 13 && ty !== 15) { aa = -la * 0.8; ab = la * 0.8; } }
      }
      const gy = groundY(n.x, n.z); n.y += (gy - n.y) * Math.min(1, dt * 10);
      // sprinting player bowls residents over
      if (pSpeed > 9 && dp < 0.5 + 0.45 * n.sc * S && Math.abs(player.pos.y - n.y) < 2) flingNpc(n, player.vel.x * 0.9, 7 + Math.random() * 5, player.vel.z * 0.9);
    }
    const s = n.sc * S;
    _e.set(rx, yaw, 0); _q.setFromEuler(_e); _p.set(n.x, n.y + yo * s, n.z); _s.set(s, s, s);
    _root.compose(_p, _q, _s);
    _loc.position.set(0, 1.07, 0); _loc.rotation.set(0, 0, 0); _loc.scale.set(1, 1, 1); _loc.updateMatrix();
    _m4.multiplyMatrices(_root, _loc.matrix); npcTorso.setMatrixAt(i, _m4);
    if (n.hs) n.hy += n.hs * dt;
    _loc.position.set(0, 1.57 + (n.hz - 1) * 0.18, 0); _loc.rotation.set(0, n.hy, 0); _loc.scale.setScalar(n.hz); _loc.updateMatrix();
    _m4.multiplyMatrices(_root, _loc.matrix); npcHead.setMatrixAt(i, _m4);
    _hm.copy(_loc.matrix);
    limb(i * 4, -0.14, 0.76, la, 0); limb(i * 4 + 1, 0.14, 0.76, lb, 0);
    limb(i * 4 + 2, -0.35, 1.36, aa, -az); limb(i * 4 + 3, 0.35, 1.36, ab, az);
    if (people.ready) {
      const mm = people.models[i & 1], j = i >> 1, pv = mm.pivot;
      mm.head.setMatrixAt(j, _m4.multiplyMatrices(_root, _hm)); mm.torso.setMatrixAt(j, _root);
      bodyPart(mm.legL, j, pv.legL, la, 0); bodyPart(mm.legR, j, pv.legR, lb, 0); bodyPart(mm.armL, j, pv.armL, aa, -az); bodyPart(mm.armR, j, pv.armR, ab, az);
    }
  }
  if (people.ready) for (const mm of people.models) for (const name of PART) mm[name].instanceMatrix.needsUpdate = true;
  npcTorso.instanceMatrix.needsUpdate = npcHead.instanceMatrix.needsUpdate = npcLimb.instanceMatrix.needsUpdate = true;
  if (npcColorDirty) { npcColorDirty = false; npcTorso.instanceColor.needsUpdate = npcHead.instanceColor.needsUpdate = npcLimb.instanceColor.needsUpdate = true; }
}

// ---------- the loud one ----------
world.shouted = 0;
const SHOUT_LINES = ['あああああ！！（主張）', 'こんにちは！！！！！', '聞こえますかーーー！！', '声が、でかい！！（自己紹介）', 'いま何時ですかーー！！（知ってる）', 'おなかすいたーー！！！', 'わたしはここにいまーーす！！'];
function shout(n, dxp, dzp, dp) {
  say(n, pickNow(SHOUT_LINES), 2.2); _p.set(n.x, n.y + 1.4, n.z); spark(_p, 4.5, 0xffe14a, 0.3); boing();
  world.quiet = true;
  for (const q of npcs) { if (q === n || q.st !== 0) continue; const dx = q.x - n.x, dz = q.z - n.z, d = Math.hypot(dx, dz); if (d < 5.5) flingNpc(q, dx / (d || 1) * 7, 6 + Math.random() * 4, dz / (d || 1) * 7); }
  world.quiet = false;
  if (dp < 5.5 && !drive.car && !ufo.ride && !tank.ride && Math.abs(player.pos.y - n.y) < 3) { player.vel.x += dxp / (dp || 1) * 12; player.vel.z += dzp / (dp || 1) * 12; player.vy = 7; player.onGround = false; world.shouted++; }
}
// ---------- speech bubbles ----------
const bubbles = [];
for (let k = 0; k < 6; k++) { const d = document.createElement('div'); d.className = 'bub'; $('bubbles').appendChild(d); bubbles.push({ el: d, n: null, t: 0 }); }
export function say(n, text, dur) {
  let b = bubbles.find((x) => x.n === n && x.t > 0) || bubbles.find((x) => x.t <= 0);
  if (!b) return;
  b.n = n; b.t = dur; b.el.textContent = text; b.el.style.display = 'block';
  if (voice.chat <= 0 && state === 'play') { voice.chat = 10 + Math.random() * 10; denpaSay(text); }
}
let chatT = 1;
const _bp = new V3();
export function updateBubbles(dt) {
  chatT -= dt;
  if (chatT <= 0 && state === 'play') {
    chatT = 0.5 + Math.random() * 1.1;
    for (let k = 0; k < 12; k++) {
      const n = npcs[Math.floor(Math.random() * NPC_N)];
      if (n.st === 0 && Math.hypot(n.x - player.pos.x, n.z - player.pos.z) < 24) { say(n, pickNow(NPC_LINES), 3.2); break; }
    }
  }
  const w = window.innerWidth, h = window.innerHeight;
  for (const b of bubbles) {
    if (b.t <= 0) continue;
    b.t -= dt;
    const n = b.n; _bp.set(n.x, n.y + 2.15 * n.sc * world.npcScale + (n.ty === 6 && n.st === 0 ? 1.6 : 0), n.z).project(camera);
    if (b.t <= 0 || _bp.z > 1 || Math.abs(_bp.x) > 1.1 || Math.abs(_bp.y) > 1.1) { b.el.style.display = 'none'; if (b.t > 0 && _bp.z > 1) b.t = 0; continue; }
    b.el.style.display = 'block';
    b.el.style.transform = `translate(-50%,-100%) translate(${((_bp.x + 1) / 2 * w).toFixed(1)}px,${((1 - _bp.y) / 2 * h).toFixed(1)}px)`;
  }
}
