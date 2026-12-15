// =====================================================================
// VENDING MACHINES — they stand on every other kerb, take bullets instead of coins,
// and pay out score: sometimes a jackpot, sometimes a bang. Four servings each, then "sold out" (it explodes).
// =====================================================================
import './36_fly.js'; // load order: the previous file first
import * as THREE from 'three';
import { BLOCK, C, N, blockMin, chime, groundY, player, scene, solidAt, spark, state } from './main.js';
import { blast, debrisBurst, pickNow, world } from './10_destroy.js';
import { _o } from './11_cars.js';
import { _nc, say } from './12_npc.js';
import { addChaos } from './13_chaos.js';
import { ACH } from './21_ach.js';
import { fwN, setFwN } from './30_life.js';
import { perk } from './43_shop.js';
world.vend = 0; world.vendSold = 0; world.vendWin = 0;
const VEND_N = 260, VEND_USES = 4;
export const vends = [], vendGrid = new Map(), vendAnim = [];
const _vp = new THREE.Vector3();
const VEND_TALK = ['いらっしゃいませ（撃ってください）', 'つめた〜い', 'あったか〜い', 'お金は要りません。弾をください', '当たりが出たら、もう一本（出ない）', '売り切れたら、爆発します', '中に人はいません（います）', '蹴っても出ます。蹴らないで'];
let vendMesh = null, vendT = 0, vendTalk = 4;
{
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 224; const c = cv.getContext('2d');
  c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, 128, 224);
  c.fillStyle = '#10151f'; c.fillRect(10, 10, 108, 92);
  const cols = ['#ff4d4d', '#ffd84a', '#4dc3ff', '#7dff8a', '#ff8ad0', '#ffffff'];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { c.fillStyle = cols[(r * 2 + k) % 6]; c.fillRect(16 + k * 20, 16 + r * 29, 13, 21); c.fillStyle = '#ffffff'; c.fillRect(16 + k * 20, 38 + r * 29, 13, 3); }
  c.fillStyle = '#222'; c.fillRect(10, 110, 108, 26); c.fillStyle = '#fff'; c.font = 'bold 19px sans-serif'; c.textAlign = 'center'; c.fillText('電波ドリンク', 64, 130);
  c.fillStyle = '#333'; c.fillRect(84, 144, 30, 22); c.fillStyle = '#ffd84a'; c.fillRect(90, 150, 18, 4);
  c.fillStyle = '#111'; c.fillRect(18, 182, 92, 26);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const side = new THREE.MeshBasicMaterial({ color: 0xd8d8d8 }), front = new THREE.MeshBasicMaterial({ map: tex });
  vendMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 2.05, 0.85), [side, side, side, side, front, side], VEND_N);
  vendMesh.frustumCulled = false; scene.add(vendMesh);
}
const vkey = (x, z) => (Math.floor(x / 8) + 512) * 1024 + Math.floor(z / 8) + 512;
function vendReg(v, add) {
  for (let a = -1; a <= 1; a += 2) for (let b = -1; b <= 1; b += 2) {
    const k = vkey(v.x + a * 1.5, v.z + b * 1.5); let L = vendGrid.get(k);
    if (add) { if (!L) vendGrid.set(k, L = []); if (!L.includes(v)) L.push(v); } else if (L) { const ix = L.indexOf(v); if (ix >= 0) L.splice(ix, 1); }
  }
}
function vendDraw(v, sy, sxz) {
  _o.position.set(v.x, v.y + 1.025 * sy, v.z); _o.rotation.set(0, v.yaw, 0); _o.scale.set(sxz, sy, sxz); _o.updateMatrix();
  vendMesh.setMatrixAt(v.i, _o.matrix); vendMesh.instanceMatrix.needsUpdate = true; _o.scale.set(1, 1, 1);
}
function vendPut(v, x, z, yaw) {
  if (v.on) vendReg(v, false);
  v.x = x; v.z = z; v.y = groundY(x, z); v.yaw = yaw; v.n = 0; v.cd = 0; v.sq = 0; v.on = true; vendReg(v, true); vendDraw(v, 1, 1);
}
function vendPlace(v, near) { // on the kerb of some block, facing the road
  for (let k = 0; k < 40; k++) {
    const i = near ? C - 1 + Math.floor(Math.random() * 3) : Math.floor(Math.random() * N), j = near ? C - 1 + Math.floor(Math.random() * 3) : Math.floor(Math.random() * N);
    const bx = blockMin(i), bz = blockMin(j), e = Math.floor(Math.random() * 4), u = 6 + Math.random() * (BLOCK - 12);
    let x, z, yaw;
    if (e === 0) { x = bx + u; z = bz + 1.3; yaw = Math.PI; } else if (e === 1) { x = bx + u; z = bz + BLOCK - 1.3; yaw = 0; }
    else if (e === 2) { x = bx + 1.3; z = bz + u; yaw = -Math.PI / 2; } else { x = bx + BLOCK - 1.3; z = bz + u; yaw = Math.PI / 2; }
    if (solidAt(x, 1, z, 1.4)) continue;
    let close = false; for (const o of vends) if (o !== v && o.on && Math.abs(o.x - x) < 5 && Math.abs(o.z - z) < 5) { close = true; break; }
    if (close) continue;
    vendPut(v, x, z, yaw); return;
  }
  v.on = false; v.t = 20; vendDraw(v, 0.0001, 0.0001);
}
for (let i = 0; i < VEND_N; i++) {
  const v = { i, x: 0, y: 0, z: 0, yaw: 0, n: 0, cd: 0, sq: 0, t: 0, on: false, sc: 1.25 };
  vends.push(v); vendPlace(v, i < 10);
  _nc.setHSL([0, 0.58, 0.33, 0.13, 0.9, 0.5][i % 6], 0.75, 0.62); vendMesh.setColorAt(i, _nc);
}
vendPut(vends[0], 6.5, 15, 0); vendPut(vends[1], -10, 20.5, 0.45); // two in plain sight at the start
vendMesh.instanceColor.needsUpdate = true;
export function vendPop(v, slow) {
  if (!v.on || v.cd > 0) return false;
  v.cd = slow ? 1.3 : 0.35; v.n++; world.vend++;
  if (v.sq <= 0) vendAnim.push(v); v.sq = 1;
  const X = v.x + Math.sin(v.yaw) * 1.3, Z = v.z + Math.cos(v.yaw) * 1.3, Y = v.y, r = Math.random() < perk.luk ? 0.7 : Math.random(); // (0.7: the jackpot)
  _vp.set(X, Y + 1, Z); spark(_vp, 2.4, 0xfff0a0, 0.25); chime();
  if (r < 0.6) addChaos(60, 'ガコン。');
  else if (r < 0.8) { world.vendWin++; setFwN(Math.max(fwN, 4)); addChaos(777, 'あたり！ もう一本（出ない）'); }
  else { addChaos(60, 'あったか〜い（爆発）'); blast(X, Y + 1, Z, 8, 70); }
  if (v.n >= VEND_USES) vendBoom(v);
  return true;
}
export function vendBoom(v) {
  if (!v.on) return;
  vendReg(v, false); v.on = false; v.t = 40 + Math.random() * 20; world.vendSold++;
  vendDraw(v, 0.0001, 0.0001);
  _vp.set(v.x, v.y + 1, v.z); spark(_vp, 9, 0xff8a30, 0.5); debrisBurst(v.x, v.y + 1, v.z, 10, 1.2, 2);
  addChaos(200, '売り切れです（爆発でお知らせ）'); blast(v.x, v.y + 1, v.z, 9, 90);
}
export function hitVend(q) {
  const L = vendGrid.get(vkey(q.x, q.z)); if (!L) return false;
  for (const v of L) if (v.on && Math.abs(q.x - v.x) < 1.5 && Math.abs(q.z - v.z) < 1.5 && q.y < v.y + 2.7 && q.y > v.y - 0.3) { vendPop(v); return true; }
  return false;
}
export function vendBlast(x, y, z, R) { for (const v of vends) if (v.on && Math.abs(v.x - x) < R && Math.abs(v.z - z) < R && Math.abs(v.y + 1 - y) < R + 2) vendPop(v); }
export function updateVend(dt) {
  for (let k = vendAnim.length - 1; k >= 0; k--) { // the "ga-kon" squash
    const v = vendAnim[k]; v.sq -= dt * 3.4;
    if (v.sq <= 0 || !v.on) { v.sq = 0; vendAnim.splice(k, 1); if (v.on) vendDraw(v, 1, 1); continue; }
    const s = Math.sin(v.sq * Math.PI); vendDraw(v, 1 - 0.3 * s, 1 + 0.22 * s);
  }
  vendT -= dt; if (vendT > 0) return; const step = 0.12 - vendT; vendT = 0.12;
  const px = player.pos.x, pz = player.pos.z, py = player.pos.y; let near = null, nd = 12;
  for (const v of vends) {
    if (v.cd > 0) v.cd -= step;
    if (!v.on) { v.t -= step; if (v.t <= 0) vendPlace(v, false); continue; }
    const d = Math.hypot(v.x - px, v.z - pz);
    if (d < nd) { nd = d; near = v; }
    if (d < 1.7 && Math.abs(py - v.y) < 2.6 && state === 'play') vendPop(v, true); // walk or drive into it: it pays out
  }
  vendTalk -= step;
  if (near && vendTalk <= 0 && state === 'play') { vendTalk = 7 + Math.random() * 7; say(near, pickNow(VEND_TALK), 2.8); }
}
ACH.push(['vd1', '常連', '自動販売機から10回なにか出す', () => world.vend >= 10], ['vd2', '売り切れ御礼', '自動販売機を5台、売り切れ（爆発）にする', () => world.vendSold >= 5], ['vd3', 'もう一本（出ない）', '自動販売機で「あたり」を引く', () => world.vendWin >= 1]);
