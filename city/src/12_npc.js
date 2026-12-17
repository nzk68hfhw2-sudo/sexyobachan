// =====================================================================
// RESIDENTS — a crowd of people walking the pavements, and the police officers on foot (instanced)
// st: 0 up and about, 1 knocked off their feet, 2 lying down (they get up again)
// They are not targets: they greet you, pass on what they have heard, and run from trouble until it has passed.
// =====================================================================
import './11_cars.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, HALF, V3, actx, camera, groundY, isTouch, player, scene, sfxOut, solidAt, state } from './main.js';
import { pickNow, rr2, setShake, world } from './10_destroy.js';
import { cars, drive, explodeCar } from './11_cars.js';
import { COP_LINES } from './15_police.js';
import { hitEnemy } from './17_enemies.js';
import { heli } from './18_heli.js';
import { tank } from './29_tank.js';
import { denpaSay, voice } from './32_voice.js';
import { hitSign } from './44_neon.js';
import { hitPatrol } from './46_patrol.js';
import { bustPlayer, copTarget } from './53_wanted.js';
import { walkerAI } from './54_rides.js';
import { npcIdle, npcLook } from './64_citylook.js';
import { tr } from './i18n/i18n.ts';
// what they say, each line as [日本語, English]
const NPC_LINES = [
  ['こんにちは！', 'Hello!'], ['いい天気ですね', 'Nice weather today'], ['今日もにぎやかだね', 'The city is lively today'], ['おつかれさま！', 'Have a good one!'],
  ['また会ったね', 'Oh, you again!'], ['タワーの上からの眺めは最高だよ', 'The view from the top of the tower is amazing'], ['港の夕日はきれいだよ', 'The sunset at the harbor is beautiful'],
  ['最近、警備ロボの様子がおかしいらしい', 'They say the security robots are acting strange lately'], ['ドローンを見かけたら気をつけて', 'Watch out if you see any drones'],
  ['屋上に光るものがあるって聞いたよ', 'I heard there is something shiny up on the rooftops'], ['光る床に乗ると、屋上までひとっ飛びだって', 'Step on a glowing pad and it throws you up to the roofs'],
  ['自販機のドリンクで元気が出るよ', 'A drink from a vending machine picks you right up'], ['タクシー、つかまるかな', 'I hope I can get a taxi'], ['広場のヘリコプター、乗れるらしいよ', 'I hear you can fly the helicopter in the plaza'],
  ['大きなロボットを倒した人がいるんだって', 'Somebody took down one of the big robots, I hear'], ['バイクで走ると気持ちいいよ', 'It feels great to ride a bike around here'],
];
const HIT_LINES = [['うわっ！', 'Whoa!'], ['いたた…', 'Ouch…'], ['気をつけて！', 'Watch it!'], ['わあっ！', 'Yikes!']];
const RISE_LINES = [['ふう、びっくりした', 'Phew, that scared me'], ['大丈夫、大丈夫', "I'm fine, I'm fine"], ['気をつけてよね', 'Be careful, okay?']];
const FLEE_LINES = [['逃げろ！', 'Run!'], ['あぶない！', 'Look out!'], ['きゃあ！', 'Eek!'], ['ここは危ない！', "It's not safe here!"]];
const line = (list) => { const p = pickNow(list); return tr(p[0], p[1]); };
export const NPC_N = isTouch ? 70 : 240; // fewer on phones: each resident is a real model now
export const npcs = [];
const npcMat = () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
const npcTorso = new THREE.InstancedMesh(new THREE.BoxGeometry(0.52, 0.62, 0.3), npcMat(), NPC_N);
const npcHead = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), npcMat(), NPC_N);
const npcLimb = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.72, 0.17).translate(0, -0.36, 0), npcMat(), NPC_N * 4);
for (const m of [npcTorso, npcHead, npcLimb]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
// ---------- the residents' real bodies ----------
// Two light models (a man and a woman: tools/assets/make-people.mjs), each cut into head / torso / arms / legs. Every
// resident is one of the two; the parts are drawn as instances and moved exactly like the box people's parts were,
// so walking and running still work. Until the two files arrive (or if they fail) the boxes show.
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
  for (const name of PART) { if (n.ty === 12) _nc.setHex(name === 'head' ? 0xff8a8a : 0x4f6bff); else if (name === 'head') _nc.setHSL(0.07, 0.3, 0.8 + (n.h2 || 0) * 0.2); else _nc.setHSL((name[0] === 'l' ? n.h2 : n.hue) || 0, n.sat || 0.35, n.lum || 0.86); mm[name].setColorAt(j, _nc); mm[name].instanceColor.needsUpdate = true; }
}
// type (n.ty): 0 walker, 12 police officer, 17 waiting for a taxi, 18 riding in the player's taxi and so not on the street (42_taxi.js)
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
  n.ty = forceCop || Math.random() < Math.min(5, Math.floor(world.heat || 0)) * 0.11 ? 12 : 0;
  n.sc = 0.85 + Math.random() * 0.35;
  n.sp = (n.ty === 12 ? 8.5 : 1.4) * (0.8 + Math.random() * 0.5);
  n.yaw = Math.floor(Math.random() * 4) * Math.PI / 2; n.ph = Math.random() * 6; n.t = 1 + Math.random() * 5;
  n.st = 0; n.rx = 0; n.fear = 0; n.fo = 0;
  const i = n.i;
  _nc.setHSL(Math.random(), 0.55 + Math.random() * 0.4, 0.4 + Math.random() * 0.25); npcTorso.setColorAt(i, _nc);
  _nc.setHex(SKIN[Math.floor(Math.random() * SKIN.length)]); npcHead.setColorAt(i, _nc);
  const arm = _nc.clone(); _nc.setHSL(Math.random(), 0.3, 0.2 + Math.random() * 0.2);
  if (n.ty === 12) { _nc.setHex(0x1a3fd0); npcTorso.setColorAt(i, _nc); _nc.setHex(0xff2a2a); npcHead.setColorAt(i, _nc); _nc.setHex(0x0c1a50); arm.setHex(0x1a3fd0); }
  npcLimb.setColorAt(i * 4, _nc); npcLimb.setColorAt(i * 4 + 1, _nc); npcLimb.setColorAt(i * 4 + 2, arm); npcLimb.setColorAt(i * 4 + 3, arm);
  npcColorDirty = true; n.hue = Math.random(); npcLook(n); tint(n);
}
let npcColorDirty = false, forceCop = false;
export function setForceCop(v) { return (forceCop = v); } // forceCop is assigned from other files
for (let i = 0; i < NPC_N; i++) { const n = { i, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, b: 0 }; npcs.push(n); }
let npcInit = false;
export function boing() {
  if (!actx) return; const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(180 + Math.random() * 200, t); o.frequency.exponentialRampToValueAtTime(700 + Math.random() * 600, t + 0.18);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  o.connect(g); g.connect(sfxOut()); o.start(t); o.stop(t + 0.3);
}
let boingT = 0;
/** Knocks a resident off their feet. They are not a target: no score, and they get up again. */
export function flingNpc(n, vx, vy, vz) {
  if (n.st === 1) return;
  n.st = 1; n.vx = vx; n.vy = vy; n.vz = vz; n.wx = rr2(-14, 14); n.b = 2; n.act = 0; // off the bench, out of the talk
  if (Math.random() < 0.5) say(n, line(HIT_LINES), 2.2);
  if (boingT <= 0) { boing(); boingT = 0.06; }
}
// bullets vs robots, patrol cars, signs, cars and residents
export function hitEntities(q, g, v) {
  if (hitEnemy(q, g) || hitPatrol(q, g.dmg) || hitSign(q)) return true;
  for (const c of cars) {
    if (c.mode === 1 || c.mode === 2) continue;
    if (Math.abs(q.x - c.x) < 2.3 && Math.abs(q.z - c.z) < 2.3 && q.y > c.y && q.y < c.y + 1.9) {
      c.hp = (c.hp === undefined ? 4 : c.hp) - g.dmg;
      if (c.hp <= 0) { c.hp = 4; const l = v.length() || 1; explodeCar(c, v.x / l * 9, v.z / l * 9); }
      return true;
    }
  }
  for (const n of npcs) {
    if (n.st !== 0) continue;
    const s = n.sc, dx = q.x - n.x, dz = q.z - n.z;
    if (Math.abs(dx) < 0.5 * s + 0.2 && Math.abs(dz) < 0.5 * s + 0.2 && q.y > n.y && q.y < n.y + 1.95 * s) {
      const l = v.length() || 1, f = 5 + Math.min(14, g.dmg * 2);
      flingNpc(n, v.x / l * f, 6 + Math.random() * 8 + g.dmg * 0.3, v.z / l * f);
      return !g.laser; // lasers pierce
    }
  }
  return false;
}
const _hm = new THREE.Matrix4(), _zero = new THREE.Matrix4().makeScale(0, 0, 0);
const _root = new THREE.Matrix4(), _loc = new THREE.Object3D(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _s = new V3(), _p = new V3();
function limb(idx, px, py, rx) {
  _loc.position.set(px, py, 0); _loc.rotation.set(rx, 0, 0); _loc.scale.set(1, py > 1 ? 0.86 : 1, 1); _loc.updateMatrix();
  _m4.multiplyMatrices(_root, _loc.matrix); npcLimb.setMatrixAt(idx, _m4);
}
function bodyPart(mesh, j, pv, rx) {
  _loc.position.set(pv[0], pv[1], pv[2]); _loc.rotation.set(rx, 0, 0); _loc.scale.set(1, 1, 1); _loc.updateMatrix();
  _m4.multiplyMatrices(_root, _loc.matrix); mesh.setMatrixAt(j, _m4);
}
export function updateNpcs(dt, t) {
  if (!npcInit) { npcInit = true; for (const n of npcs) spawnNpc(n, true); }
  boingT -= dt;
  const px = player.pos.x, pz = player.pos.z;
  const pSpeed = drive.car ? 0 : Math.hypot(player.vel.x, player.vel.z);
  for (let i = 0; i < NPC_N; i++) {
    const n = npcs[i];
    const dxp = px - n.x, dzp = pz - n.z, dp = Math.hypot(dxp, dzp);
    if (n.ty === 18) { // in the taxi: nothing of them is drawn
      for (const m of [npcTorso, npcHead]) m.setMatrixAt(i, _zero); for (let k = 0; k < 4; k++) npcLimb.setMatrixAt(i * 4 + k, _zero);
      if (people.ready) for (const name of PART) people.models[i & 1][name].setMatrixAt(i >> 1, _zero);
      continue;
    }
    if (dp > 155) { spawnNpc(n, false); continue; }
    let la = 0, lb = 0, aa = 0, ab = 0, rx = n.rx, yo = 0;
    if (n.st === 1) {
      n.vy -= world.grav * dt; n.x += n.vx * dt; n.y += n.vy * dt; n.z += n.vz * dt; n.rx += n.wx * dt; rx = n.rx;
      la = Math.sin(t * 22 + i); lb = Math.cos(t * 19 + i); aa = 3 + Math.sin(t * 25 + i); ab = 3 + Math.cos(t * 23 + i);
      const gy = groundY(n.x, n.z);
      if (n.y <= gy && n.vy < 0) {
        n.y = gy;
        if (n.b-- > 0 && n.vy < -5) { n.vy *= -0.45; n.vx *= 0.6; n.vz *= 0.6; }
        else { n.st = 2; n.t = 1.2 + Math.random() * 2.5; n.rx = Math.PI / 2; }
      }
      yo = 0.3;
    } else if (n.st === 2) {
      n.t -= dt; rx = Math.PI / 2; yo = 0.25;
      if (n.t <= 0) { n.st = 0; n.rx = 0; n.t = 2; if (Math.random() < 0.4) say(n, line(RISE_LINES), 2.2); }
    } else {
      const ty = n.ty;
      let sp = n.sp, mv = true, run = false;
      n.t -= dt;
      if (n.t <= 0) { n.t = 2 + Math.random() * 6; n.yaw = Math.random() < 0.7 ? Math.floor(Math.random() * 4) * Math.PI / 2 : Math.random() * 6.283; }
      if (ty === 12) {
        const tg = copTarget(); // chasing: the player. searching: where they last saw the player. otherwise: off duty
        if (!tg) sp = 1.5;
        else {
          const cx = tg.x - n.x, cz = tg.z - n.z; n.t = 5; run = true;
          if (tg.search && Math.hypot(cx, cz) < 4) { mv = false; n.yaw += dt * 2.2; } else n.yaw = Math.atan2(cx, cz); // at the last known spot: looks around
          if (Math.random() < dt * 0.25 && dp < 30) say(n, line(COP_LINES), 2.6);
          if (!tg.search && dp < 1.3 && !drive.car && !tank.ride && !heli.ride && Math.abs(player.pos.y - n.y) < 2) { setShake(0.5); flingNpc(n, rr2(-5, 5), 12, rr2(-5, 5)); bustPlayer(); }
        }
      }
      else if (ty === 17) { mv = false; n.yaw = Math.atan2(dxp, dzp); aa = 3.1 + Math.sin(t * 9) * 0.35; yo = 0.1 * Math.abs(Math.sin(t * 6)); } // waiting for a taxi: waves at the player
      else { // waits at the kerb for the light; runs from gunfire, explosions and fights until the fright wears off
        const k = walkerAI(n, dt), act = k > 1 ? 0 : npcIdle(n, dt); // sitting on a bench or standing in talk (64_citylook.js), until something frightens them
        if (act) { mv = false; if (act > 1) { la = lb = -1.45; yo = 0.56 / n.sc - 0.76; } else if (n.mate && n.mate.act === 1) { n.yaw = Math.atan2(n.mate.x - n.x, n.mate.z - n.z); if ((Math.floor(t / 2.5) + i) & 1) aa = -0.9 + Math.sin(t * 5 + i) * 0.35; } }
        else if (k === 0) mv = false; else if (k > 1) { sp = Math.max(sp, k); run = true; if (!n.ran && Math.random() < 0.12 && dp < 30) say(n, line(FLEE_LINES), 1.8); }
        n.ran = run;
      }
      if (mv && sp > 0) {
        const nx = n.x + Math.sin(n.yaw) * sp * dt, nz = n.z + Math.cos(n.yaw) * sp * dt;
        if (Math.abs(nx) > HALF - 3 || Math.abs(nz) > HALF - 3 || solidAt(nx, 1, nz, 0.4)) { n.yaw += Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2; if (n.fear > 0) n.fo = (n.fo || 0) + (n.i & 1 ? 1.2 : -1.2); if (solidAt(n.x, 1, n.z, 0)) flingNpc(n, rr2(-6, 6), 20, rr2(-6, 6)); }
        else { n.x = nx; n.z = nz; }
        n.ph += dt * (3 + sp * 2.2); const sw = Math.min(1.1, 0.35 + sp * 0.12); la = Math.sin(n.ph) * sw; lb = -la;
        if (run && ty !== 12) aa = ab = 3.1; else { aa = -la * 0.8; ab = la * 0.8; } // fleeing: hands in the air
      }
      const gy = groundY(n.x, n.z); n.y += (gy - n.y) * Math.min(1, dt * 10);
      // a sprinting player knocks residents over
      if (pSpeed > 9 && dp < 0.5 + 0.45 * n.sc && Math.abs(player.pos.y - n.y) < 2) flingNpc(n, player.vel.x * 0.9, 7 + Math.random() * 5, player.vel.z * 0.9);
    }
    const s = n.sc;
    _e.set(rx, n.yaw, 0); _q.setFromEuler(_e); _p.set(n.x, n.y + yo * s, n.z); _s.set(s * (n.w || 1), s, s * (n.w || 1));
    _root.compose(_p, _q, _s);
    _loc.position.set(0, 1.07, 0); _loc.rotation.set(0, 0, 0); _loc.scale.set(1, 1, 1); _loc.updateMatrix();
    _m4.multiplyMatrices(_root, _loc.matrix); npcTorso.setMatrixAt(i, _m4);
    _loc.position.set(0, 1.57, 0); _loc.updateMatrix();
    _m4.multiplyMatrices(_root, _loc.matrix); npcHead.setMatrixAt(i, _m4);
    _hm.copy(_loc.matrix);
    limb(i * 4, -0.14, 0.76, la); limb(i * 4 + 1, 0.14, 0.76, lb);
    limb(i * 4 + 2, -0.35, 1.36, aa); limb(i * 4 + 3, 0.35, 1.36, ab);
    if (people.ready) {
      const mm = people.models[i & 1], j = i >> 1, pv = mm.pivot;
      mm.head.setMatrixAt(j, _m4.multiplyMatrices(_root, _hm)); mm.torso.setMatrixAt(j, _root);
      bodyPart(mm.legL, j, pv.legL, la); bodyPart(mm.legR, j, pv.legR, lb); bodyPart(mm.armL, j, pv.armL, aa); bodyPart(mm.armR, j, pv.armR, ab);
    }
  }
  if (people.ready) for (const mm of people.models) for (const name of PART) mm[name].instanceMatrix.needsUpdate = true;
  npcTorso.instanceMatrix.needsUpdate = npcHead.instanceMatrix.needsUpdate = npcLimb.instanceMatrix.needsUpdate = true;
  if (npcColorDirty) { npcColorDirty = false; npcTorso.instanceColor.needsUpdate = npcHead.instanceColor.needsUpdate = npcLimb.instanceColor.needsUpdate = true; }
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
    chatT = 2.5 + Math.random() * 4;
    for (let k = 0; k < 12; k++) {
      const n = npcs[Math.floor(Math.random() * NPC_N)];
      if (n.st === 0 && n.ty === 0 && !n.fear && Math.hypot(n.x - player.pos.x, n.z - player.pos.z) < 24) { say(n, line(NPC_LINES), 3.2); break; }
    }
  }
  const w = window.innerWidth, h = window.innerHeight;
  for (const b of bubbles) {
    if (b.t <= 0) continue;
    b.t -= dt;
    const n = b.n; _bp.set(n.x, n.y + 2.15 * n.sc, n.z).project(camera);
    if (b.t <= 0 || _bp.z > 1 || Math.abs(_bp.x) > 1.1 || Math.abs(_bp.y) > 1.1) { b.el.style.display = 'none'; if (b.t > 0 && _bp.z > 1) b.t = 0; continue; }
    b.el.style.display = 'block';
    b.el.style.transform = `translate(-50%,-100%) translate(${((_bp.x + 1) / 2 * w).toFixed(1)}px,${((1 - _bp.y) / 2 * h).toFixed(1)}px)`;
  }
}
