// =====================================================================
// ROOFTOPS — roofs are solid (see roofUnder in main.js). Jump pads on the pavements throw you up onto them,
// and there are things to collect up there.
// =====================================================================
import './46_patrol.js'; // load order: the previous file first
import * as THREE from 'three';
import { C, CURB, N, ROAD, blocks, chime, forRectsNear, groundY, miniMarks, player, roadCenter, scene, spark, state, toast, whoosh } from './main.js';
import { setShake, shake, world } from './10_destroy.js';
import { _cp, _o, drive } from './11_cars.js';
import { addChaos, banner } from './13_chaos.js';
import { heli } from './18_heli.js';
import { ACH } from './21_ach.js';
import { tank } from './29_tank.js';
import { kiai } from './36_fly.js';
import { ride } from './54_rides.js';
import { tr } from './i18n/i18n.ts';
Object.assign(world, { pads: 0, roofT: 0, roofMax: 0, roofChain: 0, yaruki: 0 });
const PAD_R = 1.5, YARUKI_N = 90;
export const roofSave = { got: '', lap: 0, tot: 0 };
try { const s = JSON.parse(localStorage.getItem('gc_roof') || 'null'); if (s) { if (typeof s.got === 'string') roofSave.got = s.got; if (Number.isFinite(s.lap)) roofSave.lap = s.lap; if (Number.isFinite(s.tot)) roofSave.tot = s.tot; } } catch (e) { /* ignore */ }
function saveRoof() { roofSave.got = yarukis.map((y) => (y.got ? '1' : '0')).join(''); try { localStorage.setItem('gc_roof', JSON.stringify(roofSave)); } catch (e) { /* ignore */ } }

// ---- jump pads: on the pavement at every other street corner, plus one in the plaza where you start
export const pads = [], padGrid = new Map();
let padRingMat = null, padBeamMat = null;
const padKey = (x, z) => (Math.floor(x / 8) + 512) * 1024 + Math.floor(z / 8) + 512;
{
  for (let kx = 1; kx < N; kx++) for (let kz = 1; kz < N; kz++) if ((kx + kz) % 2 === 0) { const x = roadCenter(kx) + ROAD / 2 + 3.2, z = roadCenter(kz) + ROAD / 2 + 3.2; pads.push({ x, y: groundY(x, z), z, cd: 0 }); }
  pads.push({ x: 4, y: groundY(4, 21), z: 21, cd: 0 }); // in plain sight at the start
  // the top of a pad: a dark plate with a bright rim and three arrowheads
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#10222c'; c.fillRect(0, 0, 128, 128);
  c.strokeStyle = '#6ef2ff'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 56, 0, 6.283); c.stroke();
  c.lineWidth = 9; c.lineCap = c.lineJoin = 'round';
  for (let k = 0; k < 3; k++) { c.strokeStyle = ['#ffffff', '#b8f8ff', '#6ef2ff'][k]; c.beginPath(); c.moveTo(38, 54 + k * 20); c.lineTo(64, 32 + k * 20); c.lineTo(90, 54 + k * 20); c.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const side = new THREE.MeshBasicMaterial({ color: 0x1c3a48 }), top = new THREE.MeshBasicMaterial({ map: tex });
  const base = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.3, 1.45, 0.16, 16), [side, top, side], pads.length);
  padRingMat = new THREE.MeshBasicMaterial({ color: 0x6ef2ff, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const ring = new THREE.InstancedMesh(new THREE.RingGeometry(1.5, 1.95, 24).rotateX(-Math.PI / 2), padRingMat, pads.length);
  // a short column of light over each pad, bright at the bottom and gone by the top, so it shows from down the street
  const bg = new THREE.CylinderGeometry(1.25, 1.25, 5, 14, 1, true).translate(0, 2.5, 0), bp = bg.attributes.position, bc = new Float32Array(bp.count * 3);
  for (let k = 0; k < bp.count; k++) { const f = 1 - bp.getY(k) / 5; bc[k * 3] = 0.43 * f; bc[k * 3 + 1] = 0.95 * f; bc[k * 3 + 2] = f; }
  bg.setAttribute('color', new THREE.BufferAttribute(bc, 3));
  padBeamMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const beam = new THREE.InstancedMesh(bg, padBeamMat, pads.length);
  pads.forEach((m, i) => {
    m.i = i;
    _o.position.set(m.x, m.y + 0.08, m.z); _o.rotation.set(0, 0, 0); _o.updateMatrix(); base.setMatrixAt(i, _o.matrix);
    _o.position.y = m.y + 0.19; _o.updateMatrix(); ring.setMatrixAt(i, _o.matrix); beam.setMatrixAt(i, _o.matrix);
    for (let a = -1; a <= 1; a += 2) for (let b = -1; b <= 1; b += 2) { const k = padKey(m.x + a * 1.6, m.z + b * 1.6); let L = padGrid.get(k); if (!L) padGrid.set(k, L = []); if (!L.includes(m)) L.push(m); }
  });
  base.frustumCulled = ring.frustumCulled = beam.frustumCulled = false; scene.add(base, ring, beam);
}
/** the pad under (x, z), if any */
export function padNear(x, z) { const L = padGrid.get(padKey(x, z)); if (!L) return null; for (const m of L) if (Math.hypot(m.x - x, m.z - z) < PAD_R) return m; return null; }
/** Throws the player (on foot) high enough to clear the tallest roof nearby. */
export function padLaunch(m) {
  m.cd = 1.2; whoosh(); setShake(Math.max(shake, 0.25));
  _cp.set(m.x, m.y + 1.2, m.z); spark(_cp, 2.2, 0x6ef2ff, 0.35); _cp.y = m.y + 5; spark(_cp, 3, 0xcff4ff, 0.5);
  let H = 26;
  forRectsNear(m.x, m.z, (r) => { if (r.tower || r.h <= H) return; const cx = Math.max(r.x0, Math.min(m.x, r.x1)), cz = Math.max(r.z0, Math.min(m.z, r.z1)); if (Math.hypot(cx - m.x, cz - m.z) < 45) H = r.h; });
  player.vy = Math.sqrt(2 * world.grav * (Math.min(H, 210) + 11)); player.onGround = false; player.vel.x *= 0.4; player.vel.z *= 0.4; // just clears the tallest roof nearby
  world.pads++; addChaos(40, null, true);
  if (world.pads === 1) banner(tr('ジャンプパッド', 'JUMP PAD'), tr('光る床に乗ると、屋上まで飛べる', 'Step on a glowing pad and it throws you up to the rooftops'));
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
  addChaos(600, tr('エナジーコアを手に入れた', 'Energy core collected') + `（${yarukis.length - yLeft} / ${yarukis.length}）`, true);
  if (yLeft <= 0) {
    roofSave.lap++; for (const o of yarukis) o.got = false; yLeft = yarukis.length;
    banner(tr('エナジーコア コンプリート！', 'ALL ENERGY CORES!'), tr('街じゅうのコアを集めた。コアはまた屋上に現れる', 'You found every core in the city. They will appear on the roofs again')); addChaos(20000, null, true);
  }
  saveRoof(); yMarkT = 0;
}
export function updateRoof(dt, t) {
  const P = player.pos, play = state === 'play';
  padRingMat.opacity = 0.42 + Math.sin(t * 4) * 0.22; padBeamMat.opacity = 0.3 + Math.sin(t * 4) * 0.12;
  for (const m of pads) if (m.cd > 0) m.cd -= dt;
  if (play && !heli.ride && !tank.ride && !drive.car && !ride.v && player.onGround && !player.roof) { const m = padNear(P.x, P.z); if (m && m.cd <= 0) padLaunch(m); }
  // rooftops: time spent up there, and a chain for crossing from roof to roof without touching the street
  const onFoot = !heli.ride && !tank.ride && !drive.car, up = onFoot && !!player.roof;
  if (play && up) {
    world.roofT += dt; if (P.y > world.roofMax) world.roofMax = P.y;
    if (!roofSeen) { roofSeen = true; banner(tr('屋上に着いた', 'ON THE ROOF'), tr('ビルの上は歩ける。金色のエナジーコアを探そう', 'You can walk on rooftops. Look for golden energy cores')); }
    if (!roofWas || player.roof !== roofLast) {
      if (player.roof !== roofLast) { roofChainN++; if (roofChainN > world.roofChain) world.roofChain = roofChainN; addChaos(50 + 40 * roofChainN, roofChainN > 1 ? tr(`屋上 ${roofChainN} 連続！`, `${roofChainN} roofs in a row!`) : tr('屋上に着いた', 'On the roof'), true); _cp.set(P.x, P.y + 0.3, P.z); spark(_cp, 1.6, 0xffffff, 0.2); }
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
      else if (Math.abs(dy) < 6 && yHintT <= 0) { yHintT = 6; toast(tr('エナジーコアは、乗り物を降りて取ろう', 'Get out of the vehicle to pick up the energy core')); }
    }
  }
  if (near) { yMarkT = 0.5; yMark.on = !!best; if (best) { yMark.x = best.x; yMark.z = best.z; } }
}
let roofChainN = 0;
ACH.push(['rf1', ['ルーフトップ', 'Rooftop'], ['ビルの屋上に立つ', 'Stand on the roof of a building'], () => world.roofT > 0.5], ['rf2', ['スカイウォーカー', 'High ground'], ['高さ120m以上の屋上に立つ', 'Stand on a roof at least 120 m up'], () => world.roofMax >= 120], ['rf3', ['屋上ランナー', 'Roof runner'], ['地面に降りずに屋上を5棟わたる', 'Cross 5 roofs without touching the ground'], () => world.roofChain >= 5],
  ['mh1', ['ハイジャンパー', 'High jumper'], ['ジャンプパッドで10回飛ぶ', 'Launch from jump pads 10 times'], () => world.pads >= 10], ['yk1', ['コア発見', 'Core finder'], ['屋上のエナジーコアを1個集める', 'Collect an energy core on a rooftop'], () => roofSave.tot >= 1], ['yk2', ['コアコレクター', 'Core collector'], ['エナジーコアを合計30個集める', 'Collect 30 energy cores in total'], () => roofSave.tot >= 30], ['yk3', ['コアコンプリート', 'Every core'], ['街のエナジーコアをすべて集める', 'Collect every energy core in the city'], () => roofSave.lap >= 1]);
