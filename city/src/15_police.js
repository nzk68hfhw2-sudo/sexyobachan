// =====================================================================
// CHAIR ARMY (a conga line of seated men) + POLICE (conceptual) heat
// =====================================================================
import './14_missions.js'; // load order: the previous file first
import { stepWanted, wanted } from './53_wanted.js';
import * as THREE from 'three';
import { $, camera, groundY, isTouch, player, scene, solidAt, state } from './main.js';
import { pickNow, rr2, world } from './10_destroy.js';
import { _o, drive } from './11_cars.js';
import { NPC_N, boing, npcs, say, setForceCop, spawnNpc } from './12_npc.js';
import { EVENTS, addChaos } from './13_chaos.js';
import { chairBomb } from './34_combo.js';
import { base } from './38_law.js';
const CH_N = isTouch ? 5 : 10;
export let chairMesh = null, chairScale = 1;
export function setChairScale(v) { return (chairScale = v); } // chairScale is assigned from other files
export const chairs = [];
const CHAIR_LINES = ['着席のまま失礼します', 'イスは足です', '立ったら負けだと思っている', 'すーーーーっ（移動音）', '我々は座っている。あなたは？', '列を乱すな（座れ）', 'このイス、わたしから生えてます', '座標ごと座ってます'];
export const COP_LINES = ['止まりなさい（概念的に）', '職務質問です。あなたは何角形ですか', '逮捕します（気持ちの上で）', 'ピーポー（口で言ってる）', '免許証と座標を見せなさい', '公務執行妨害（公務は未定）', '署まで来い。署はない'];
// Level of detail. One seated man is 23,345 triangles; ten of them, drawn again for the shadow, were almost half of
// every frame. So: the full model only close to the camera and on screen; a light version of the same mesh
// (assets/seat.lod.txt, made by tools/assets/make-lod.mjs: same vertices, 12% of the triangles) for the ones further
// away and for every shadow; nothing at all for the ones off screen and too far to throw a shadow into view.
const CH_NEAR = 22; // metres from the camera (times the chair scale) inside which the full model is used
let chairLo = null, chairSh = null, chairLoIndex = null;
fetch('assets/seat.lod.txt').then((r) => (r.ok ? r.text() : Promise.reject(new Error('seat.lod.txt ' + r.status)))).then((t) => {
  const nl = t.indexOf('\n'), head = t.slice(0, nl).split(' '), bin = atob(t.slice(nl + 1).trim()), u8 = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
  chairLoIndex = { verts: +head[1], indices: +head[2], index: new Uint16Array(u8.buffer) };
}).catch((e) => console.warn('light chair model not loaded: the full model is used everywhere', e));
// The light mesh keeps the model's vertices but not its neat texture layout: stretched over the bigger triangles the
// texture turns into speckles. So each vertex takes the colour the texture has at that vertex, and the light mesh is
// drawn with those colours instead of the texture. Falls back to the textured material if the image cannot be read.
function bakedMaterial(g, src) {
  try {
    const img = src.map && src.map.image, uv = g.attributes.uv; if (!img || !uv) return src;
    const w = Math.min(img.width, 1024), h = Math.min(img.height, 1024), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, w, h);
    const px = cx.getImageData(0, 0, w, h).data, col = new Float32Array(uv.count * 3), c = new THREE.Color();
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), v = src.map.flipY ? 1 - uv.getY(i) : uv.getY(i);
      const x = Math.min(w - 1, Math.max(0, Math.floor((u - Math.floor(u)) * w))), y = Math.min(h - 1, Math.max(0, Math.floor((v - Math.floor(v)) * h))), o = (y * w + x) * 4;
      c.setRGB(px[o] / 255, px[o + 1] / 255, px[o + 2] / 255, THREE.SRGBColorSpace); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: src.roughness, metalness: src.metalness, side: src.side });
  } catch (e) { console.warn('chair colours not baked: the light model keeps its texture', e); return src; }
}
function initChairLod() {
  const g0 = chairMesh.geometry, L = chairLoIndex; chairLoIndex = null;
  if (L.verts !== g0.attributes.position.count || !g0.index || L.indices !== g0.index.count) { console.warn('seat.lod.txt was made from a different model: ignored'); return; }
  const g = new THREE.BufferGeometry(); // same vertex buffers, shorter triangle list
  for (const name in g0.attributes) g.setAttribute(name, g0.attributes[name]);
  g.setIndex(new THREE.BufferAttribute(L.index, 1)); g.boundingSphere = g0.boundingSphere; g.boundingBox = g0.boundingBox;
  chairLo = new THREE.InstancedMesh(g, bakedMaterial(g, chairMesh.material), CH_N);
  // shadow only: invisible in the picture, still drawn into the shadow map
  chairSh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), CH_N);
  for (const m of [chairLo, chairSh]) { m.frustumCulled = false; m.castShadow = true; m.count = 0; scene.add(m); }
  chairMesh.castShadow = false;
}
const _chF = new THREE.Frustum(), _chM = new THREE.Matrix4(), _chS = new THREE.Sphere();
function initChairs() {
  const src = player.seatMesh && player.seatMesh.children && player.seatMesh.children[0];
  if (!src || !src.isMesh) return false;
  chairMesh = new THREE.InstancedMesh(src.geometry, src.material, CH_N);
  chairMesh.frustumCulled = false; chairMesh.castShadow = true; scene.add(chairMesh);
  for (let k = 0; k < CH_N; k++) chairs.push({ k, x: player.pos.x + 30 + k * 2.6, y: 0, z: player.pos.z + 40, yaw: 0, st: 0, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, wx: 0, wz: 0, t: 0, sc: 1, ty: 0 });
  return true;
}
export function flingChair(c, vx, vy, vz) {
  if (c.st === 1) return;
  c.st = 1; c.vx = vx; c.vy = vy; c.vz = vz; c.wx = rr2(-9, 9); c.wz = rr2(-9, 9);
  world.chairHit++; addChaos(80); if (Math.random() < 0.6) say(c, pickNow(['座ったまま飛んでます', 'イスごといった', '着席率100%を維持', '空でも座る']), 2.4);
  boing();
}
function chairStep(c, tx, tz, sp, stopD, dt) {
  const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
  if (d > 0.01) c.yaw = Math.atan2(dx, dz);
  if (d <= stopD) return;
  const mv = Math.min(d - stopD, sp * dt), nx = c.x + dx / d * mv, nz = c.z + dz / d * mv;
  if (!solidAt(nx, 1, nz, 0.5)) { c.x = nx; c.z = nz; }
  else if (!solidAt(nx, 1, c.z, 0.5)) c.x = nx;
  else if (!solidAt(c.x, 1, nz, 0.5)) c.z = nz;
  else { c.x += (Math.random() - 0.5) * 0.4; c.z += (Math.random() - 0.5) * 0.4; }
}
let chairChat = 3;
export function updateChairs(dt, t) {
  if (!chairMesh) { if (!player.seatMesh || !initChairs()) return; }
  if (chairLoIndex) initChairLod();
  const px = player.pos.x, pz = player.pos.z;
  chairChat -= dt;
  let nHi = 0, nLo = 0, nSh = 0;
  if (chairLo) _chF.setFromProjectionMatrix(_chM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); // last frame's view: the margin below covers one frame of camera motion
  for (let k = 0; k < CH_N; k++) {
    const c = chairs[k];
    if (c.st === 1) {
      c.vy -= world.grav * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.rx += c.wx * dt; c.rz += c.wz * dt;
      if (c.bomb) chairBomb(c, dt);
      if (c.y <= 0 && c.vy < 0) { c.y = 0; if (c.vy < -6) { c.vy *= -0.4; c.vx *= 0.6; c.vz *= 0.6; } else { c.st = 2; c.t = 2; } }
    } else if (c.st === 2) {
      c.t -= dt; c.rx *= 0.9; c.rz *= 0.9; if (c.t <= 0) { c.st = 0; c.rx = c.rz = 0; }
    } else {
      const far = Math.hypot(px - c.x, pz - c.z);
      if (far > 170) { const a = Math.random() * 6.283; c.x = px + Math.cos(a) * 60; c.z = pz + Math.sin(a) * 60; }
      if (k === 0 || chairs[k - 1].st !== 0) chairStep(c, px, pz, far > 40 ? 16 : 6.5, 4.5, dt);
      else chairStep(c, chairs[k - 1].x, chairs[k - 1].z, 18, 2.3 * chairScale, dt);
      c.y = groundY(c.x, c.z);
      // run over by the player's car
      if (drive.car && Math.abs(drive.v) > 3 && Math.hypot(drive.car.x - c.x, drive.car.z - c.z) < 2.2) flingChair(c, Math.sin(drive.car.yaw) * drive.v * 0.8, 9 + Math.random() * 6, Math.cos(drive.car.yaw) * drive.v * 0.8);
    }
    c.sc = chairScale;
    const s = 0.82 * chairScale;
    _o.position.set(c.x, c.y + 0.95 * s + (c.st === 0 ? Math.sin(t * 9 + k) * 0.015 : 0.2), c.z);
    _o.rotation.set(c.rx, c.yaw, c.rz); _o.scale.setScalar(s); _o.updateMatrix();
    if (!chairLo) { chairMesh.setMatrixAt(k, _o.matrix); continue; }
    _chS.center.copy(_o.position); _chS.radius = 3 * s;
    const seen = _chF.intersectsSphere(_chS), near = camera.position.distanceTo(_o.position) < CH_NEAR * chairScale;
    if (seen && near) chairMesh.setMatrixAt(nHi++, _o.matrix);
    else if (seen) chairLo.setMatrixAt(nLo++, _o.matrix); // far: the light model, which also casts its own shadow
    if ((seen && near) || (!seen && Math.hypot(px - c.x, pz - c.z) < 95)) chairSh.setMatrixAt(nSh++, _o.matrix); // shadow of a full model, or of one just off screen
  }
  _o.scale.setScalar(1);
  if (chairLo) { chairMesh.count = nHi; chairLo.count = nLo; chairSh.count = nSh; chairLo.instanceMatrix.needsUpdate = chairSh.instanceMatrix.needsUpdate = true; }
  chairMesh.instanceMatrix.needsUpdate = true;
  if (chairChat <= 0 && state === 'play') { chairChat = 4 + Math.random() * 5; const c = chairs[Math.floor(Math.random() * CH_N)]; if (c.st === 0 && Math.hypot(px - c.x, pz - c.z) < 30) say(c, pickNow(CHAIR_LINES), 3); }
}
EVENTS.push(
  { n: 'イスのひとが育ちました', s: '座高が、ビル', d: 16, on() { chairScale = 3.2; }, off() { chairScale = base.chair; } },
  { n: '警察（概念）が本気を出しました', s: '全員T字で来ます', d: 18, on() { world.heat = 6; }, off() {} },
);
// ---------- heat / wanted level ----------
world.heat = 0;
let copT = 0;
export function updateHeat(dt) {
  stepWanted(dt); // chase / search / cleared, and the HUD line (53_wanted.js)
  const w = wanted.phase === 'none' ? 0 : Math.min(5, Math.floor(world.heat));
  copT -= dt;
  if (w && copT <= 0) {
    copT = 1.2;
    let cops = 0; for (const n of npcs) if (n.ty === 12 && n.st === 0) cops++;
    if (cops < w * 3) { const n = npcs[Math.floor(Math.random() * NPC_N)]; if (n.ty !== 12 && n.st === 0 && Math.hypot(n.x - player.pos.x, n.z - player.pos.z) > 30) { setForceCop(true); spawnNpc(n, false); setForceCop(false); } }
  }
}
