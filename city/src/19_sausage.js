// =====================================================================
// SAUSAGE TRIBE (former runners) + THE MOON (it wants a closer look)
// =====================================================================
import './18_ufo.js'; // load order: the previous file first
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { $, HALF, V3, camPitch, camYaw, camera, chime, forRectsNear, groundY, isTouch, look, player, scene, setCamPitch, snapToRoad, solidAt, state, toast } from './main.js';
import { blast, damage, debrisBurst, hurtList, pickNow, rectAt, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { _o, cars, drive, explodeCar, setToggleCar, toggleCar } from './11_cars.js';
import { boing, flingNpc, npcs, say } from './12_npc.js';
import { EVENTS, HIT_LINES, addChaos, banner } from './13_chaos.js';
import { chairs, flingChair } from './15_chairs.js';
import { ufo } from './18_ufo.js';
import { sgShell } from './27_sgun.js';
import { tank } from './29_tank.js';
import { base } from './38_law.js';
const SG_N = isTouch ? 8 : 16;
export const sausages = [];
export let sgScale = 1, sgStampede = false, sgBumpT = 0, sgChat = 4, sgRide = null, rideH = 0;
export function setRideH(v) { return (rideH = v); } // rideH is assigned from other files
export function setSgScale(v) { return (sgScale = v); } // sgScale is assigned from other files
world.sgSmash = 0;
const SG_LINES = ['わたしは走る人です（ソーセージ）', '加工されました', '皮がパリッとしています', '手足？　最初からなかったが？', '走る人だった記憶がある……うっすら', 'ボイルしないで', '粗挽きです（性格が）', 'モデルの読み込みに失敗した者の末路', '魚肉じゃない。信じて', 'ケチャップは血ではありません', '賞味期限は昨日です', '腸詰めの誇りを忘れるな'];
const SG_HIT = ['パリッ', '中身が出る！！（出ない）', '焼かれるよりマシ', 'ジューシーに飛びます', '弁当に入りたかった', '皮一枚でつながってます'];
const sgGeo = (() => {
  const g = new THREE.CapsuleGeometry(0.42, 1.15, 6, 14).translate(0, 0.995, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - Math.sin(p.getY(i) / 1.99 * Math.PI) * 0.22); // the classic curve
  const k1 = new THREE.SphereGeometry(0.12, 8, 6).translate(0, 2.02, 0), k2 = new THREE.SphereGeometry(0.12, 8, 6).translate(0, -0.03, 0);
  const m = mergeGeometries([g, k1, k2]); m.computeVertexNormals(); return m;
})();
const sgMesh = new THREE.InstancedMesh(sgGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.05 }), SG_N);
sgMesh.frustumCulled = false; sgMesh.castShadow = true; scene.add(sgMesh);
function spawnSausage(s, first) {
  const a = Math.random() * 6.283, d = first ? 18 + Math.random() * 90 : 70 + Math.random() * 70;
  const [x, z] = snapToRoad(player.pos.x + Math.cos(a) * d, player.pos.z + Math.sin(a) * d);
  s.x = x; s.z = z; s.y = 0; s.st = 0; s.rx = 0; s.yaw = Math.floor(Math.random() * 4) * Math.PI / 2; s.sp = 7 + Math.random() * 6; s.t = 2 + Math.random() * 4;
}
{
  const cols = [0xc4523a, 0xd8694a, 0xf0a090, 0x8a3a22, 0xe8b08a, 0xb8402c], c = new THREE.Color();
  for (let k = 0; k < SG_N; k++) {
    sausages.push({ k, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, st: 0, t: 0, ph: Math.random() * 6, rx: 0, wx: 0, sp: 8, sc: 0.95 + Math.random() * 0.5, ty: 0 });
    c.setHex(cols[k % cols.length]); sgMesh.setColorAt(k, c);
  }
}
let sgInit = false;
export function flingSausage(s, vx, vy, vz) {
  if (s.st === 1) return;
  s.st = 1; s.vx = vx; s.vy = vy; s.vz = vz; s.wx = rr2(-13, 13);
  world.sgHit++; addChaos(60); if (Math.random() < 0.7) say(s, pickNow(SG_HIT), 2.4); boing();
}
export function hitSausages(q, v) {
  for (const s of sausages) {
    if (s.st === 1 || s.st === 3) continue;
    const S = s.sc * sgScale;
    if (Math.abs(q.x - s.x) < 0.6 * S + 0.15 && Math.abs(q.z - s.z) < 0.6 * S + 0.15 && q.y > s.y && q.y < s.y + 2.1 * S) { const l = v.length() || 1; flingSausage(s, v.x / l * 11, 9 + Math.random() * 8, v.z / l * 11); return true; }
  }
  return false;
}
export function blastSausages(x, z, R) {
  if (sgStampede) return; // the migration does not stop for explosions
  for (const s of sausages) { if (s.st === 1 || s.st === 3) continue; const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz); if (d < R + 1) flingSausage(s, dx / (d || 1) * 10, 10 + Math.random() * 9, dz / (d || 1) * 10); }
}
export function updateSausages(dt, t) {
  if (!sgInit) { sgInit = true; for (const s of sausages) spawnSausage(s, true); }
  const px = player.pos.x, pz = player.pos.z, onFoot = !drive.car && !ufo.ride && !tank.ride;
  const pSpeed = onFoot ? Math.hypot(player.vel.x, player.vel.z) : 0;
  sgBumpT -= dt; sgChat -= dt;
  for (let k = 0; k < SG_N; k++) {
    const s = sausages[k], S = s.sc * sgScale * (s.st === 3 ? 1.5 : 1);
    let yo = 0, rx = s.rx, rz = 0;
    if (s.st === 3) { // ridden: the player's legs, but a sausage
      if (ufo.ride || drive.car) { dismountSausage(); continue; }
      const v = pSpeed, dx = Math.sin(player.facing), dz = Math.cos(player.facing);
      s.x = player.pos.x; s.z = player.pos.z; s.y = player.pos.y; s.yaw = player.facing;
      s.ph += dt * (4 + v * 1.1); yo = player.onGround ? Math.abs(Math.sin(s.ph)) * (v > 1 ? 0.5 : 0.06) * S : 0; rx = Math.min(0.45, v * 0.022); rz = Math.sin(s.ph) * 0.1;
      rideH = 1.9 * S + yo; player.group.position.y = player.pos.y + rideH;
      if (v > 5) { // everything in front is a bowling pin
        const rad = 0.9 * S + 0.4;
        for (const n of npcs) if (n.st === 0 && Math.abs(n.x - s.x) < rad && Math.abs(n.z - s.z) < rad) flingNpc(n, dx * v + rr2(-3, 3), 8 + Math.random() * 7, dz * v + rr2(-3, 3));
        for (const c of cars) if ((c.mode === 0 || c.mode === 3) && Math.abs(c.x - s.x) < rad + 1.6 && Math.abs(c.z - s.z) < rad + 1.6) explodeCar(c, dx * 10, dz * 10);
        for (const c of chairs) if (c.st !== 1 && Math.hypot(c.x - s.x, c.z - s.z) < rad + 0.5) flingChair(c, dx * v * 0.8, 10, dz * v * 0.8);
        for (const o of sausages) if (o !== s && o.st !== 1 && Math.hypot(o.x - s.x, o.z - s.z) < rad + 0.6 * o.sc) flingSausage(o, dx * v, 10, dz * v);
        // any building it brushes against gets chewed
        forRectsNear(s.x, s.z, (r) => { if (r.tower || r.dead || s.y > r.h) return; const cx = Math.max(r.x0, Math.min(s.x, r.x1)), cz = Math.max(r.z0, Math.min(s.z, r.z1)); if (Math.hypot(s.x - cx, s.z - cz) < rad + 0.6) hurtList.push(r, v * 6 * dt); });
        while (hurtList.length) { const dm = hurtList.pop(), r = hurtList.pop(); if (r.dead) continue; damage(r, dm); setShake(Math.max(shake, 0.15)); if (r.dead) { world.sgSmash++; say(s, pickNow(['ごちそうさまでした', 'ビルは飲み物', '腸詰めの力を思い知れ']), 2.2); } }
      }
    } else if (s.st === 1) {
      s.vy -= world.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.rx += s.wx * dt; rx = s.rx;
      if (s.shot > 0) sgShell(s, dt);
      if (s.y <= 0 && s.vy < 0) { s.y = 0; if (s.vy < -7) { s.vy *= -0.5; s.vx *= 0.7; s.vz *= 0.7; } else { s.st = 2; s.t = 1.5 + Math.random() * 2; } }
    } else if (s.st === 2) {
      s.t -= dt; rx = Math.PI / 2; yo = 0.4 * S; s.yaw += dt * 2; // rolls on the spot, like a sausage in a pan
      if (s.t <= 0) { s.st = 0; s.rx = 0; }
    } else {
      const dx = px - s.x, dz = pz - s.z, far = Math.hypot(dx, dz);
      if (far > 200 && !sgStampede) { spawnSausage(s, false); continue; }
      let sp = s.sp;
      s.t -= dt;
      if (sgStampede) { sp = 21; if (s.t <= 0) { s.yaw = Math.atan2(dx, dz) + rr2(-0.25, 0.25); s.t = far < 14 ? 2.2 : 0.4; } }
      else if (s.t <= 0) { s.t = 2 + Math.random() * 5; s.yaw += pickNow([0, 0, Math.PI / 2, -Math.PI / 2, Math.PI]); }
      const nx = s.x + Math.sin(s.yaw) * sp * dt, nz = s.z + Math.cos(s.yaw) * sp * dt;
      if (sgStampede) { // nothing stops the migration; buildings are merely in the way
        s.x = nx; s.z = nz;
        const r = rectAt(s.x, 1, s.z, 0.5 * S); if (r && !r.tower) damage(r, 240 * dt);
      } else if (Math.abs(nx) > HALF - 3 || Math.abs(nz) > HALF - 3 || solidAt(nx, 1, nz, 0.5)) { s.yaw += Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2; if (solidAt(s.x, 1, s.z, 0)) flingSausage(s, rr2(-6, 6), 18, rr2(-6, 6)); }
      else { s.x = nx; s.z = nz; }
      s.y = groundY(s.x, s.z);
      s.ph += dt * sp * 1.5; yo = Math.abs(Math.sin(s.ph)) * 0.55 * S; rx = 0.28; rz = Math.sin(s.ph) * 0.22;
      // bowls residents over (no score: this is just how sausages commute)
      const rad = 0.75 * S;
      for (const n of npcs) {
        if (n.st !== 0 || Math.abs(n.x - s.x) > rad || Math.abs(n.z - s.z) > rad) continue;
        n.st = 1; n.vx = Math.sin(s.yaw) * sp * 0.8 + rr2(-3, 3); n.vy = 7 + Math.random() * 6; n.vz = Math.cos(s.yaw) * sp * 0.8 + rr2(-3, 3); n.wx = rr2(-14, 14); n.b = 2;
        if (Math.random() < 0.15) say(n, pickNow(HIT_LINES), 2);
      }
      if (s.g > 0) s.g -= dt; // just dismounted: do not get trampled by its own rider
      else if (far < 0.6 + 0.55 * S && Math.abs(player.pos.y - s.y) < 2.2 * S) {
        if (drive.car) { if (Math.abs(drive.v) > 3) flingSausage(s, Math.sin(drive.car.yaw) * drive.v * 0.9, 10 + Math.random() * 6, Math.cos(drive.car.yaw) * drive.v * 0.9); }
        else if (onFoot && pSpeed > 9 && !sgStampede) flingSausage(s, player.vel.x, 9 + Math.random() * 5, player.vel.z);
        else if (onFoot && sgBumpT <= 0) {
          sgBumpT = 1.2; player.vy = 10 + S * 2; player.onGround = false; player.vel.x += Math.sin(s.yaw) * sp; player.vel.z += Math.cos(s.yaw) * sp;
          setShake(Math.max(shake, 0.4)); boing(); toast(pickNow(['ソーセージに轢かれた（加工された）', 'ソーセージ「前を見て歩け（お前が）」', '腸詰めの体当たり']));
        }
      }
    }
    _o.position.set(s.x, s.y + yo, s.z); _o.rotation.set(rx, s.yaw, rz); _o.scale.setScalar(S); _o.updateMatrix();
    sgMesh.setMatrixAt(k, _o.matrix);
  }
  _o.scale.setScalar(1);
  sgMesh.instanceMatrix.needsUpdate = true;
  if (sgChat <= 0 && state === 'play') { sgChat = 3 + Math.random() * 4; const s = sausages[Math.floor(Math.random() * SG_N)]; if (s.st === 0 && Math.hypot(px - s.x, pz - s.z) < 34) say(s, pickNow(SG_LINES), 3); }
}
// ---------- riding one ----------
function dismountSausage() {
  const s = sgRide; if (!s) return;
  sgRide = null; rideH = 0; s.st = 0; s.g = 1.5; s.t = 2; s.rx = 0; s.y = groundY(s.x, s.z); s.sp = 7 + Math.random() * 6; $('tCar').classList.remove('on');
}
const _toggleCar2 = toggleCar;
setToggleCar(function () {
  if (sgRide) { dismountSausage(); player.vy = 7; player.onGround = false; toast('ソーセージから降りた（友情は残った）'); return; }
  if (!ufo.ride && !drive.car) {
    let best = null, bd = 3.4;
    for (const s of sausages) { if (s.st === 1) continue; const d = Math.hypot(s.x - player.pos.x, s.z - player.pos.z) - 0.5 * s.sc * sgScale; if (d < bd && Math.abs(s.y - player.pos.y) < 5) { bd = d; best = s; } }
    if (best) {
      sgRide = best; best.st = 3; best.rx = 0; $('tCar').classList.add('on'); boing();
      banner('ソーセージに騎乗', 'ダッシュで突進。ビルは体当たりで壊せます'); say(best, pickNow(['乗るな（乗っていい）', '重い。概念が重い', '走る人の上に走る人が', '鞍はありません']), 2.6);
      return;
    }
  }
  return _toggleCar2();
});
EVENTS.push({ n: 'ソーセージの大移動', s: '元・走る人たちが通ります（ビルごと）', d: 15,
  on() {
    sgStampede = true; sgScale = 2.6; const a = Math.random() * 6.283;
    for (const s of sausages) { if (s === sgRide) continue; s.st = 0; s.rx = 0; s.t = 0; s.y = 0; s.x = Math.max(-HALF + 4, Math.min(HALF - 4, player.pos.x + Math.cos(a) * 95 + rr2(-16, 16))); s.z = Math.max(-HALF + 4, Math.min(HALF - 4, player.pos.z + Math.sin(a) * 95 + rr2(-16, 16))); }
    rumble(0.6);
  },
  off() { sgStampede = false; sgScale = base.sg; for (const s of sausages) if (s.st === 0 && solidAt(s.x, 1, s.z, 0.3)) spawnSausage(s, false); } });

// ---------- the moon ----------
const MOON_LINES = ['月「近くで見たいって言ったよね？」', '月「さみしかったので来ました」', '月「うさぎは解雇しました」', '月「重力？　あれは私の趣味」', '月「この街、丸くないね。直すね」', '月「満ちたり欠けたり、情緒が」', '月「見てるよ。ずっと見てたよ」'];
// x/y/z is where speech bubbles attach; tx/tz is where it intends to sit down
export const moon = { ph: 0, t: 0, x: 0, y: 0, z: 0, tx: 0, tz: 0, sx: 0, sy: 0, sz: 0, hp: 0, max: 0, R: 46, m: null, mat: null, talkT: 0, flash: 0, sc: 0, ty: 0, st: 0, n: 0, cp: null, assist: true };
{
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#f3ecd0'; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 46; k++) { const r = 4 + Math.random() * 20; g.fillStyle = `rgba(150,140,110,${0.12 + Math.random() * 0.2})`; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 256, r, 0, 6.283); g.fill(); }
  const fx = 128; // u = 0.25 is the sphere's +Z side, which lookAt() turns towards the camera
  g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * 30, 104, 17, 26, 0, 0, 6.283); g.fill(); }
  g.fillStyle = '#141018'; for (const s of [-1, 1]) { g.beginPath(); g.arc(fx + s * 30, 110, 8, 0, 6.283); g.fill(); }
  g.strokeStyle = '#a02040'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(fx, 140, 36, 0.2, Math.PI - 0.2); g.stroke();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  moon.mat = new THREE.MeshBasicMaterial({ map: tex, fog: false });
  moon.m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), moon.mat); moon.m.scale.setScalar(moon.R); moon.m.frustumCulled = false; scene.add(moon.m);
}
// ph: 0 hanging in the sky, 1 descending, 2 sitting on the city, 3 going home
function moonSky(out) { return out.set(camera.position.x - 480, 620, camera.position.z - 860); }
const _mv = new V3();
export function startMoon() {
  if (moon.ph !== 0) return;
  moon.ph = 1; moon.t = 0; moon.n++; moon.max = moon.hp = 200 * Math.pow(1.35, moon.n - 1);
  moonSky(_mv); moon.sx = _mv.x; moon.sy = _mv.y; moon.sz = _mv.z;
  const a = camYaw + Math.PI + rr2(-0.5, 0.5); // lands in front of the camera
  moon.tx = Math.max(-HALF + 50, Math.min(HALF - 50, player.pos.x + Math.sin(a) * 85)); moon.tz = Math.max(-HALF + 50, Math.min(HALF - 50, player.pos.z + Math.cos(a) * 85));
  moon.talkT = 1.5; moon.assist = true;
}
function moonLeave() { const p = moon.m.position; moon.ph = 3; moon.t = 0; moon.sx = p.x; moon.sy = p.y; moon.sz = p.z; }
export function hitMoon(q, dmg) {
  if (moon.ph !== 1 && moon.ph !== 2) return false;
  const p = moon.m.position; if (Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) > moon.R + 0.5) return false;
  moon.hp -= Math.max(1, dmg); moon.flash = 0.1;
  if (moon.hp <= 0 && moon.ph === 1) {
    moonLeave(); world.moonRep++;
    const reward = Math.round(3000 * Math.pow(1.25, moon.n - 1));
    addChaos(reward); banner('月を追い返した', `月「いたい。帰る。覚えてろ」　+${reward.toLocaleString()}`); chime();
  }
  return true;
}
export function updateMoon(dt, t) {
  const m = moon.m, p = m.position;
  if (moon.flash > 0) { moon.flash -= dt; moon.mat.color.setHex(0xff8080); } else moon.mat.color.setHex(0xffffff);
  if (moon.ph === 0) moonSky(p);
  else {
    moon.t += dt;
    moon.talkT -= dt; if (moon.talkT <= 0 && moon.ph < 3) { moon.talkT = 3.5; say(moon, pickNow(MOON_LINES), 3); }
    if (moon.ph === 1) {
      const k = Math.min(1, moon.t / 13), e = k * k;
      p.set(moon.sx + (moon.tx - moon.sx) * k, moon.sy + (moon.R * 0.72 - moon.sy) * e, moon.sz + (moon.tz - moon.sz) * k);
      setShake(Math.max(shake, k * 0.25));
      if (k >= 1) {
        moon.ph = 2; moon.t = 0; blast(moon.tx, 1, moon.tz, 62, 420); debrisBurst(moon.tx, 2, moon.tz, 40, 40, 30);
        setShake(2); rumble(1); addChaos(1500); banner('月、着地', '月「おじゃまします（轟音）」');
        if (!drive.car && !ufo.ride) { const dx = player.pos.x - moon.tx, dz = player.pos.z - moon.tz, d = Math.hypot(dx, dz) || 1; player.vy = 22; player.onGround = false; player.vel.x += dx / d * 24; player.vel.z += dz / d * 24; }
      }
    } else if (moon.ph === 2) { // sits there humming, squashing whatever is left
      p.y = moon.R * 0.72 + Math.sin(moon.t * 3) * 1.2;
      if (Math.random() < dt * 1.5) blast(moon.tx, 1, moon.tz, 52, 60, true);
      if (moon.hp <= 0) { moonLeave(); world.moonRep++; addChaos(2000); banner('月が逃げた', '月「この街、こわい」'); chime(); }
      else if (moon.t > 6) { moonLeave(); toast('月「満足した。帰る」'); }
    } else {
      const k = Math.min(1, moon.t / 7), e = k * k * (3 - 2 * k); moonSky(_mv);
      p.set(moon.sx + (_mv.x - moon.sx) * e, moon.sy + (_mv.y - moon.sy) * e, moon.sz + (_mv.z - moon.sz) * e);
      if (k >= 1) moon.ph = 0;
    }
  }
  moon.x = p.x; moon.y = p.y - moon.R * 0.5; moon.z = p.z;
  // tilt the camera up so the visitor is actually in frame (hands off as soon as the player steers the camera)
  const watch = (moon.ph === 1 && moon.t > 3) || moon.ph === 2;
  if (look.id !== null) moon.assist = false;
  if (watch && moon.assist) { if (moon.cp === null) moon.cp = camPitch; setCamPitch(camPitch + ((-0.17 - camPitch) * Math.min(1, dt * 1.4))); }
  else if (!watch && moon.cp !== null) { if (moon.assist) setCamPitch(camPitch + ((moon.cp - camPitch) * Math.min(1, dt * 1.4))); if (!moon.assist || Math.abs(camPitch - moon.cp) < 0.01) moon.cp = null; }
  m.lookAt(camera.position); m.rotateZ(Math.sin(t * 0.7) * 0.12);
}
EVENTS.push({ n: '月が近いです', s: '撃てば帰ります。撃たないと来ます', d: 21, on() { startMoon(); }, off() {} });
