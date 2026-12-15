// =====================================================================
// VENDING MACHINES — they stand on the kerbs all over town. Walk up, press E, pay, drink: it restores health.
// =====================================================================
import './36_fly.js'; // load order: the previous file first
import * as THREE from 'three';
import { BLOCK, C, N, blockMin, chime, groundY, player, scene, solidAt, spark, toast } from './main.js';
import { world } from './10_destroy.js';
import { _o, drive } from './11_cars.js';
import { _nc } from './12_npc.js';
import { healPlayer, hp } from './17_enemies.js';
import { heli } from './18_heli.js';
import { ACH } from './21_ach.js';
import { tank } from './29_tank.js';
import { ride } from './54_rides.js';
import { spots } from './55_story.js';
import { spend } from './game/progress.ts';
import { game } from './game/state.ts';
import { tr } from './i18n/i18n.ts';
world.vend = 0;
const VEND_N = 260;
export const DRINK = { price: 120, heal: 50 };
export const vends = [], vendGrid = new Map();
const _vp = new THREE.Vector3();
let vendMesh = null, spotsMade = false;
{
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 224; const c = cv.getContext('2d');
  c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, 128, 224);
  c.fillStyle = '#10151f'; c.fillRect(10, 10, 108, 92);
  const cols = ['#ff4d4d', '#ffd84a', '#4dc3ff', '#7dff8a', '#ff8ad0', '#ffffff'];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { c.fillStyle = cols[(r * 2 + k) % 6]; c.fillRect(16 + k * 20, 16 + r * 29, 13, 21); c.fillStyle = '#ffffff'; c.fillRect(16 + k * 20, 38 + r * 29, 13, 3); }
  c.fillStyle = '#222'; c.fillRect(10, 110, 108, 26); c.fillStyle = '#fff'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.fillText('DRINKS', 64, 130);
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
function vendPut(v, x, z, yaw) {
  if (v.on) vendReg(v, false);
  v.x = x; v.z = z; v.y = groundY(x, z); v.yaw = yaw; v.on = true; vendReg(v, true);
  _o.position.set(v.x, v.y + 1.025, v.z); _o.rotation.set(0, v.yaw, 0); _o.updateMatrix(); vendMesh.setMatrixAt(v.i, _o.matrix); vendMesh.instanceMatrix.needsUpdate = true;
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
  _o.position.set(0, -50, 0); _o.updateMatrix(); vendMesh.setMatrixAt(v.i, _o.matrix); // no room for this one: out of sight
}
for (let i = 0; i < VEND_N; i++) {
  const v = { i, x: 0, y: 0, z: 0, yaw: 0, on: false };
  vends.push(v); vendPlace(v, i < 10);
  _nc.setHSL([0, 0.58, 0.33, 0.13, 0.9, 0.5][i % 6], 0.75, 0.62); vendMesh.setColorAt(i, _nc);
}
vendPut(vends[0], 6.5, 15, 0); vendPut(vends[1], -10, 20.5, 0.45); // two in plain sight at the start
vendMesh.instanceColor.needsUpdate = true;
/** Buys one drink from machine v. Returns 'ok', 'full' (health is already full) or 'poor' (not enough money). */
export function buyDrink(v) {
  if (hp.v >= hp.max) { toast(tr('体力は満タン', 'Your health is already full')); return 'full'; }
  if (!spend(game.prog, DRINK.price)) { toast(tr('お金が足りない', 'Not enough money')); return 'poor'; }
  healPlayer(DRINK.heal); world.vend++; chime();
  _vp.set(v.x + Math.sin(v.yaw) * 0.8, v.y + 1, v.z + Math.cos(v.yaw) * 0.8); spark(_vp, 1.2, 0x7dff8a, 0.3);
  toast(tr(`ドリンクを飲んだ　体力 +${DRINK.heal}`, `Drank it: health +${DRINK.heal}`));
  return 'ok';
}
export function updateVend() {
  if (!spotsMade) { // the "press E" list belongs to a file that loads after this one, so the machines join it on the first frame
    spotsMade = true;
    for (const v of vends) if (v.on) spots.push({ x: v.x + Math.sin(v.yaw) * 0.9, z: v.z + Math.cos(v.yaw) * 0.9, y: v.y, r: 2.2, vend: v, label: () => tr(`ドリンクを買う（¥${DRINK.price}・体力回復）`, `Buy a drink (¥${DRINK.price}, restores health)`), act: () => buyDrink(v) });
  }
  if (drive.car || tank.ride || heli.ride || ride.v) return;
  const L = vendGrid.get(vkey(player.pos.x, player.pos.z)); if (!L) return; // a machine is solid: someone on foot walks round it
  for (const v of L) { const dx = player.pos.x - v.x, dz = player.pos.z - v.z, d = Math.hypot(dx, dz); if (d < 0.95 && d > 0.01 && Math.abs(player.pos.y - v.y) < 2) { player.pos.x = v.x + dx / d * 0.95; player.pos.z = v.z + dz / d * 0.95; } }
}
ACH.push(['vd1', ['ひと息', 'Refreshed'], ['自動販売機でドリンクを10本買う', 'Buy 10 drinks from vending machines'], () => world.vend >= 10]);
