// =====================================================================
// ROOFTOPS — roofs are solid now (see roofUnder in main.js). Manholes point upward and deliver you there,
// and everybody's lost motivation turns out to have been lying around on top the whole time
// =====================================================================
import './46_patrol.js'; // load order: the previous file first
import * as THREE from 'three';
import { C, CURB, N, blocks, chime, forRectsNear, groundY, miniMarks, player, roadCenter, scene, spark, state, toast, whoosh } from './main.js';
import { blast, pickNow, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { _cp, _o, drive } from './11_cars.js';
import { boing } from './12_npc.js';
import { EVENTS, NEWS, addChaos, banner } from './13_chaos.js';
import { ufo } from './18_ufo.js';
import { ACH } from './21_ach.js';
import { starPower } from './26_giant.js';
import { tank } from './29_tank.js';
import { kiai } from './36_fly.js';
import { bowlCovers } from './48_bowl.js';
Object.assign(world, { manhole: 0, mhCar: 0, roofT: 0, roofMax: 0, roofLift: 0, roofChain: 0, yaruki: 0 });
const MH_R = 1.8, YARUKI_N = 90;
const MH_LINES = ['マンホール（上向き）', '下水道から、推薦されました', '蓋は、あとから来ます', '行き先：上（各階には止まりません）', '地面が「どうぞ」と言いました', '噴射の理由は、区役所で聞いてください', '上へまいります（下はありません）'];
const MH_CAR = ['車でも、上がります', '車検には通りません', 'マンホールを踏みました（車ごと）'];
const ROOF_LINES = ['屋上に着きました', '屋上、空いてます', 'ここは誰の屋上でもありません', '着地。室外機が見ています', '屋上は、道路です（今日から）'];
const YARUKI_LINES = ['やる気を拾いました（誰のかは不明）', 'やる気、屋上に置き忘れられていた', '月曜のぶんのやる気です', 'やる気（個体）を回収', 'これは部長のやる気かもしれない', 'やる気が、少し湿っています', 'やる気は、高いところに溜まります'];
export const roofSave = { got: '', lap: 0, tot: 0 };
try { const s = JSON.parse(localStorage.getItem('gc_roof') || 'null'); if (s) { if (typeof s.got === 'string') roofSave.got = s.got; if (Number.isFinite(s.lap)) roofSave.lap = s.lap; if (Number.isFinite(s.tot)) roofSave.tot = s.tot; } } catch (e) { /* ignore */ }
function saveRoof() { roofSave.got = yarukis.map((y) => (y.got ? '1' : '0')).join(''); try { localStorage.setItem('gc_roof', JSON.stringify(roofSave)); } catch (e) { /* ignore */ } }

// ---- manholes: every other crossing, plus one in the park where you start
export const manholes = [], mhGrid = new Map(), mhLids = [];
let mhMesh = null, mhRing = null, mhRingMat = null, mhAuto = 9, mhStorm = 0, mhStormT = 0;
const mhKey = (x, z) => (Math.floor(x / 8) + 512) * 1024 + Math.floor(z / 8) + 512;
{
  for (let kx = 1; kx < N; kx++) for (let kz = 1; kz < N; kz++) if ((kx + kz) % 2 === 0) manholes.push({ x: roadCenter(kx), y: 0, z: roadCenter(kz), cd: 0 });
  manholes.push({ x: 4, y: groundY(4, 21), z: 21, cd: 0 }); // in plain sight at the start
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#2b2f36'; c.fillRect(0, 0, 128, 128);
  c.strokeStyle = '#555c68'; c.lineWidth = 3;
  for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(k * Math.PI / 4) * 60, 64 + Math.sin(k * Math.PI / 4) * 60); c.stroke(); }
  for (const r of [56, 40]) { c.beginPath(); c.arc(64, 64, r, 0, 6.283); c.stroke(); }
  c.fillStyle = '#2b2f36'; c.beginPath(); c.arc(64, 64, 27, 0, 6.283); c.fill();
  c.fillStyle = '#8ff6ff'; c.font = 'bold 44px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('上', 64, 67);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const side = new THREE.MeshBasicMaterial({ color: 0x1c1f24 }), top = new THREE.MeshBasicMaterial({ map: tex });
  mhMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.3, 1.3, 0.08, 24), [side, top, side], manholes.length);
  mhRingMat = new THREE.MeshBasicMaterial({ color: 0x6ef2ff, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  mhRing = new THREE.InstancedMesh(new THREE.RingGeometry(1.36, 1.78, 30).rotateX(-Math.PI / 2), mhRingMat, manholes.length);
  manholes.forEach((m, i) => {
    m.i = i;
    _o.position.set(m.x, m.y + 0.05, m.z); _o.rotation.set(0, 0, 0); _o.updateMatrix(); mhMesh.setMatrixAt(i, _o.matrix);
    _o.position.y = m.y + 0.07; _o.updateMatrix(); mhRing.setMatrixAt(i, _o.matrix);
    for (let a = -1; a <= 1; a += 2) for (let b = -1; b <= 1; b += 2) { const k = mhKey(m.x + a * 1.6, m.z + b * 1.6); let L = mhGrid.get(k); if (!L) mhGrid.set(k, L = []); if (!L.includes(m)) L.push(m); }
  });
  mhMesh.frustumCulled = mhRing.frustumCulled = false; scene.add(mhMesh, mhRing);
  const lg = new THREE.CylinderGeometry(1.25, 1.25, 0.14, 16), lm = new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.6, metalness: 0.5 });
  for (let k = 0; k < 5; k++) { const mesh = new THREE.Mesh(lg, lm); mesh.visible = false; scene.add(mesh); mhLids.push({ m: mesh, on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wz: 0 }); }
}
export function mhNear(x, z) { const L = mhGrid.get(mhKey(x, z)); if (!L) return null; for (const m of L) if (Math.hypot(m.x - x, m.z - z) < MH_R) return m; return null; }
function mhFx(m) { // steam, and the lid leaves first
  _cp.set(m.x, m.y + 1.2, m.z); spark(_cp, 2.2, 0xffffff, 0.35); _cp.y = m.y + 5; spark(_cp, 3, 0xcff4ff, 0.5); _cp.y = m.y + 11; spark(_cp, 3.8, 0xffffff, 0.7);
  const l = mhLids.find((o) => !o.on);
  if (l) { l.on = true; l.x = m.x; l.y = m.y + 0.4; l.z = m.z; l.vx = rr2(-3, 3); l.vz = rr2(-3, 3); l.vy = rr2(26, 40); l.wx = rr2(-7, 7); l.wz = rr2(-7, 7); l.m.visible = true; }
  if (Math.hypot(m.x - player.pos.x, m.z - player.pos.z) < 90) whoosh();
}
function mhQuietBlast(x, y, z, R) { const q = world.quiet; world.quiet = true; blast(x, y, z, R, 0, true); world.quiet = q; }
export function mhErupt(m) { m.cd = 1.5; mhFx(m); mhQuietBlast(m.x, 1, m.z, 4.5); }
export function mhLaunch(m, veh) { // veh 0: on foot, 1: car, 2: tank
  m.cd = 1.2; mhFx(m); boing(); setShake(Math.max(shake, 0.35));
  if (veh === 2) { tank.vy = 21; world.mhCar++; toast('戦車も、上がります'); return; }
  if (veh === 1) { drive.vy = 27; world.mhCar++; toast(pickNow(MH_CAR)); return; }
  let H = 26;
  forRectsNear(m.x, m.z, (r) => { if (r.tower || r.h <= H) return; const cx = Math.max(r.x0, Math.min(m.x, r.x1)), cz = Math.max(r.z0, Math.min(m.z, r.z1)); if (Math.hypot(cx - m.x, cz - m.z) < 45) H = r.h; });
  player.vy = Math.sqrt(2 * world.grav * (Math.min(H, 210) + 11)); player.onGround = false; player.vel.x *= 0.4; player.vel.z *= 0.4; // just clears the tallest roof nearby
  world.manhole++; addChaos(40, pickNow(MH_LINES));
  if (world.manhole === 1) banner('マンホール（上向き）', '屋上に立てます。上に「やる気」が落ちています');
}

// ---- motivation: 90 pieces on fixed roofs (the city is the same every time, so progress carries over)
export const yarukis = [];
let yMesh = null, yBeam = null, yLeft = 0, yMarkT = 0, yHintT = 0, roofSeen = false, roofLast = null, roofWas = false;
const yMark = { x: 0, z: 0, c: '#ffd23a', on: false };
{
  let s = 90210; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const near = [], far = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const r of blocks[i][j].rects) {
    if (r.tower || r.h < 14 || r.h > 230 || r.x1 - r.x0 < 9 || r.z1 - r.z0 < 9) continue;
    (Math.abs(i - C) <= 1 && Math.abs(j - C) <= 1 ? near : far).push(r);
  }
  near.sort((a, b) => a.h - b.h);
  const pickd = near.slice(0, 6), step = far.length / (YARUKI_N - pickd.length);
  for (let k = 0; pickd.length < YARUKI_N && k < YARUKI_N; k++) { const r = far[Math.min(far.length - 1, Math.floor((k + rnd() * 0.9) * step))]; if (r && !pickd.includes(r)) pickd.push(r); }
  pickd.forEach((r, i) => yarukis.push({ i, r, x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, y: 0, got: roofSave.got[i] === '1' }));
  yMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.8), new THREE.MeshBasicMaterial({ color: 0xffd23a }), yarukis.length);
  yBeam = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 1, 1.1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.5, fog: false, depthWrite: false }), yarukis.length);
  yMesh.frustumCulled = yBeam.frustumCulled = false; scene.add(yMesh, yBeam); miniMarks.push(yMark);
  yLeft = yarukis.filter((y) => !y.got).length;
}
export function yarukiGet(y) {
  y.got = true; yLeft--; world.yaruki++; roofSave.tot++;
  _cp.set(y.x, y.y, y.z); spark(_cp, 3, 0xffe27a, 0.4); spark(_cp, 1.5, 0xffffff, 0.25); chime();
  kiai.fuel = 1; kiai.lock = false; // motivation is fuel
  addChaos(600, `${pickNow(YARUKI_LINES)}（${yarukis.length - yLeft} / ${yarukis.length}）`);
  if (yLeft <= 0) {
    roofSave.lap++; for (const o of yarukis) o.got = false; yLeft = yarukis.length;
    banner('やる気、全回収', `街じゅうのやる気を拾いました（${roofSave.lap} 周目）。翌朝また屋上に戻ります`); addChaos(20000); starPower();
  }
  saveRoof(); yMarkT = 0;
}
export function updateRoof(dt, t) {
  const P = player.pos, play = state === 'play';
  mhRingMat.opacity = 0.42 + Math.sin(t * 4) * 0.22;
  for (const l of mhLids) {
    if (!l.on) continue;
    l.vy -= world.grav * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.z += l.vz * dt;
    l.m.position.set(l.x, l.y, l.z); l.m.rotation.x += l.wx * dt; l.m.rotation.z += l.wz * dt;
    if (l.y <= 0.2 && l.vy < 0) { l.on = false; l.m.visible = false; _cp.set(l.x, 0.6, l.z); spark(_cp, 2, 0xcfd6e0, 0.25); mhQuietBlast(l.x, 0.6, l.z, 3); if (Math.hypot(l.x - P.x, l.z - P.z) < 40) { rumble(0.2); toast('蓋が、戻ってきました'); } }
  }
  // they also go off on their own, because of course they do
  mhAuto -= dt; if (mhStorm > 0) { mhStorm -= dt; mhStormT -= dt; }
  if (mhAuto <= 0 || (mhStorm > 0 && mhStormT <= 0)) {
    if (mhAuto <= 0) mhAuto = rr2(7, 13); mhStormT = 0.28;
    const R = mhStorm > 0 ? 150 : 105; let pick = null, n = 0;
    for (const m of manholes) { if (m.cd > 0) continue; const d = Math.hypot(m.x - P.x, m.z - P.z); if (d < R && d > 6 && !bowlCovers(m.x, m.z) && Math.random() < 1 / ++n) pick = m; }
    if (pick) mhErupt(pick);
  }
  for (const m of manholes) if (m.cd > 0) m.cd -= dt;
  if (play && !ufo.ride) {
    const veh = tank.ride ? 2 : drive.car ? 1 : 0, vx = veh === 2 ? tank.x : veh === 1 ? drive.car.x : P.x, vz = veh === 2 ? tank.z : veh === 1 ? drive.car.z : P.z;
    const down = veh === 2 ? tank.vy === 0 : veh === 1 ? drive.car.y <= 0.01 : player.onGround && !player.roof;
    if (down) { const m = mhNear(vx, vz); if (m && m.cd <= 0 && !bowlCovers(m.x, m.z)) mhLaunch(m, veh); }
  }
  // rooftops: time spent up there, and a chain for crossing from roof to roof without touching the street
  const onFoot = !ufo.ride && !tank.ride && !drive.car, up = onFoot && !!player.roof;
  if (play && up) {
    world.roofT += dt; if (P.y > world.roofMax) world.roofMax = P.y;
    if (!roofSeen) { roofSeen = true; banner('屋上に、立てます', 'ビルの上は歩けます。落ちても平気です（丈夫なので）'); }
    if (!roofWas || player.roof !== roofLast) {
      if (player.roof !== roofLast) { roofChainN++; if (roofChainN > world.roofChain) world.roofChain = roofChainN; addChaos(50 + 40 * roofChainN, roofChainN > 1 ? `屋上 ${roofChainN} 棟目（地面に降りていません）` : pickNow(ROOF_LINES)); _cp.set(P.x, P.y + 0.3, P.z); spark(_cp, 1.6, 0xffffff, 0.2); }
      roofLast = player.roof;
    }
  } else if (play && onFoot && player.onGround) { roofChainN = 0; roofLast = null; }
  roofWas = up;
  // motivation
  yMarkT -= dt; yHintT -= dt;
  const near = yMarkT <= 0; let best = null, bd = 1e9;
  for (const y of yarukis) {
    if (y.got) { if (y.shown !== 0) { y.shown = 0; _o.position.set(0, -50, 0); _o.scale.set(0.0001, 0.0001, 0.0001); _o.updateMatrix(); yMesh.setMatrixAt(y.i, _o.matrix); yBeam.setMatrixAt(y.i, _o.matrix); _o.scale.set(1, 1, 1); yMesh.instanceMatrix.needsUpdate = yBeam.instanceMatrix.needsUpdate = true; } continue; }
    y.shown = 1; y.y = (y.r.dead ? CURB : y.r.h) + 1.5 + Math.sin(t * 2 + y.i) * 0.25; // if the building is gone, it waits in the rubble
    const dx = y.x - P.x, dz = y.z - P.z, d2 = dx * dx + dz * dz;
    if (near && d2 < bd) { bd = d2; best = y; }
    if (d2 > 400 * 400) continue;
    _o.position.set(y.x, y.y, y.z); _o.rotation.set(0, t * 1.8 + y.i, 0); _o.updateMatrix(); yMesh.setMatrixAt(y.i, _o.matrix);
    _o.rotation.set(0, 0, 0); _o.scale.set(1, 60, 1); _o.updateMatrix(); yBeam.setMatrixAt(y.i, _o.matrix); _o.scale.set(1, 1, 1);
    yMesh.instanceMatrix.needsUpdate = yBeam.instanceMatrix.needsUpdate = true;
    if (play && d2 < 16) {
      const dy = y.y - (P.y + 1);
      if (onFoot) { if (d2 + dy * dy < 7.3) yarukiGet(y); }
      else if (Math.abs(dy) < 6 && yHintT <= 0) { yHintT = 6; toast('やる気は、徒歩でしか拾えません'); }
    }
  }
  if (near) { yMarkT = 0.5; yMark.on = !!best; if (best) { yMark.x = best.x; yMark.z = best.z; } }
}
let roofChainN = 0;
EVENTS.push({ n: 'マンホールが、いっせいに噴射', s: '下水道の総意です。蓋が降ります', d: 12, on() { mhStorm = 12; mhStormT = 0; }, off() { mhStorm = 0; } });
ACH.push(['rf1', '屋上の住人', 'ビルの屋上に立つ（マンホールで飛ぶ／うどん／気合い）', () => world.roofT > 0.5], ['rf2', '高いところが好き（煙ではない）', '高さ120m以上の屋上に立つ', () => world.roofMax >= 120], ['rf3', '屋上づたいに帰宅', '地面に降りずに屋上を5棟わたる', () => world.roofChain >= 5],
  ['mh1', '下水道の推薦', 'マンホールで10回飛ぶ', () => world.manhole >= 10], ['yk1', 'やる気、ありました', '屋上の「やる気」を1個拾う', () => roofSave.tot >= 1], ['yk2', 'やる気の在庫', '「やる気」を合計30個拾う（累計）', () => roofSave.tot >= 30], ['yk3', '全員ぶんのやる気', '街の「やる気」を全部拾う（1周）', () => roofSave.lap >= 1]);
NEWS.push('【生活】屋上で「やる気」の落とし物が相次ぐ。持ち主は全員「自分のではない」', '【交通】マンホール、上向きに開通。行き先は「上」のみ', '【天気】ところにより、蓋が降るでしょう', '【不動産】屋上が道路として認定される。家賃は据え置き');
