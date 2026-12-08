// =====================================================================
// TSUNAMI (conceptual) — a wall of water crosses the city. Jump to surf it.
// =====================================================================
import './22_hand.js'; // load order: the previous file first
import * as THREE from 'three';
import { CELL, HALF, N, ROAD, SIZE, blocks, camYaw, chime, player, scene, toast, whoosh } from './main.js';
import { damage, hurtList, pickNow, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { cars, drive } from './11_cars.js';
import { npcs, say } from './12_npc.js';
import { EVENTS, addChaos, banner } from './13_chaos.js';
import { chairs } from './15_chairs.js';
import { ufo } from './18_ufo.js';
import { sausages } from './19_sausage.js';
import { ACH } from './21_ach.js';
Object.assign(world, { surfed: 0, washed: 0 });
const WAVE_H = 55, WAVE_SP = 46;
export const wave = { on: false, axis: 0, dir: 1, w: 0, end: 0, id: 0, surf: 0, hitP: false, m: new THREE.Group() };
{
  const L = SIZE + 500;
  const body = new THREE.Mesh(new THREE.BoxGeometry(14, WAVE_H, L), new THREE.MeshStandardMaterial({ color: 0x2a8cff, transparent: true, opacity: 0.74, roughness: 0.15, metalness: 0.2, emissive: 0x1050b0, emissiveIntensity: 0.9 }));
  body.position.y = WAVE_H / 2;
  const foam = new THREE.Mesh(new THREE.BoxGeometry(19, 6, L), new THREE.MeshBasicMaterial({ color: 0xeaf7ff }));
  foam.position.y = WAVE_H + 1;
  const lip = new THREE.Mesh(new THREE.BoxGeometry(8, 3, L), new THREE.MeshBasicMaterial({ color: 0xffffff })); lip.position.set(-9, WAVE_H - 3, 0); // curls forward
  wave.m.add(body, foam, lip); wave.m.visible = false; scene.add(wave.m);
}
export function startWave() {
  if (wave.on) return;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
  wave.axis = Math.abs(fx) > Math.abs(fz) ? 0 : 1;
  const f = wave.axis === 0 ? fx : fz, pc = wave.axis === 0 ? player.pos.x : player.pos.z;
  wave.dir = f > 0 ? -1 : 1; // it arrives from wherever the camera is looking, so the player sees it coming
  wave.w = pc - wave.dir * 440; wave.end = pc + wave.dir * 340;
  wave.on = true; wave.id++; wave.hitP = false; wave.surf = 0;
  wave.m.visible = true; wave.m.rotation.y = (wave.axis === 0 ? 0 : -Math.PI / 2) + (wave.dir > 0 ? Math.PI : 0);
  rumble(0.7);
}
export function updateWave(dt, t) {
  if (!wave.on) return;
  const ax = wave.axis, w0 = wave.w; wave.w += wave.dir * WAVE_SP * dt; const w1 = wave.w;
  const lo = Math.min(w0, w1) - 6, hi = Math.max(w0, w1) + 6;
  const vx = ax === 0 ? wave.dir * WAVE_SP * 0.7 : 0, vz = ax === 1 ? wave.dir * WAVE_SP * 0.7 : 0;
  if (ax === 0) wave.m.position.set(w1, 0, 0); else wave.m.position.set(0, 0, w1);
  wave.m.scale.y = 1 + Math.sin(t * 3) * 0.05;
  const inBand = (o) => { const c = ax === 0 ? o.x : o.z; return c > lo && c < hi && o.y < WAVE_H; };
  // everything loose gets carried off (no score for these: the sea did it, not you)
  for (const n of npcs) if (n.st === 0 && inBand(n)) { n.st = 1; n.vx = vx * rr2(0.5, 1) + rr2(-4, 4); n.vy = 9 + Math.random() * 12; n.vz = vz * rr2(0.5, 1) + rr2(-4, 4); n.wx = rr2(-14, 14); n.b = 2; if (Math.random() < 0.06) say(n, pickNow(['泳げません（陸でも）', '波〜〜〜', '塩分！！', 'サーフィン協会に入ります']), 2.2); }
  for (const c of cars) if ((c.mode === 0 || c.mode === 3) && inBand(c)) { c.mode = 2; c.vx = vx * rr2(0.5, 1); c.vy = 7 + Math.random() * 9; c.vz = vz * rr2(0.5, 1); c.wx = rr2(-5, 5); c.wz = rr2(-5, 5); c.wy = rr2(-3, 3); }
  for (const c of chairs) if (c.st !== 1 && inBand(c)) { c.st = 1; c.vx = vx * 0.8; c.vy = 10 + Math.random() * 8; c.vz = vz * 0.8; c.wx = rr2(-9, 9); c.wz = rr2(-9, 9); }
  for (const s of sausages) if (s.st !== 1 && s.st !== 3 && inBand(s)) { s.st = 1; s.vx = vx * 0.8; s.vy = 10 + Math.random() * 9; s.vz = vz * 0.8; s.wx = rr2(-13, 13); }
  // buildings in its path get soaked (damaged); small ones wash away
  const k = Math.floor((w1 + HALF - ROAD) / CELL), po = ax === 0 ? player.pos.z : player.pos.x;
  if (k >= 0 && k < N) for (let q = 0; q < N; q++) {
    for (const r of (ax === 0 ? blocks[k][q] : blocks[q][k]).rects) {
      const a0 = ax === 0 ? r.x0 : r.z0, a1 = ax === 0 ? r.x1 : r.z1, o = ax === 0 ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2;
      if (r.tower || r.wv === wave.id || w1 < a0 || w1 > a1 || Math.abs(o - po) > 280) continue;
      r.wv = wave.id; hurtList.push(r, 30 + Math.random() * 45);
    }
  }
  world.quiet = true; while (hurtList.length) { const dm = hurtList.pop(), r = hurtList.pop(); damage(r, dm); } world.quiet = false;
  // the player
  const pc = ax === 0 ? player.pos.x : player.pos.z;
  if (!wave.hitP && pc > lo && pc < hi) {
    wave.hitP = true; whoosh(); rumble(0.8); setShake(Math.max(shake, 0.9)); world.quiet = true; addChaos(1500); world.quiet = false;
    if (ufo.ride) toast(ufo.y > WAVE_H ? 'UFOから津波を見下ろした（優越感）' : 'UFOごと洗われた');
    else if (drive.car) { drive.vy = 15; toast('車ごと流された（洗車無料）'); world.washed++; }
    else if (!player.onGround && player.pos.y < WAVE_H + 8) { wave.surf = 3.6; world.surfed++; addChaos(2000); banner('波に乗った', 'サーフィン協会が困惑しています　+2,000'); chime(); }
    else { player.vy = 18; player.onGround = false; player.vel.x += vx * 1.3; player.vel.z += vz * 1.3; world.washed++; toast('流された（概念的に）'); }
  }
  if (wave.surf > 0) {
    wave.surf -= dt;
    if (ufo.ride || drive.car) wave.surf = 0;
    else {
      if (ax === 0) player.pos.x = w1; else player.pos.z = w1;
      player.pos.y += (WAVE_H + 4.2 - player.pos.y) * Math.min(1, dt * 6); player.vy = 0; player.onGround = false;
      player.vel.x = vx / 0.7 * (ax === 0 ? 1 : 0) + player.vel.x * (ax === 0 ? 0 : 1); player.vel.z = vz / 0.7 * (ax === 1 ? 1 : 0) + player.vel.z * (ax === 1 ? 0 : 1);
      player.facing = ax === 0 ? (wave.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (wave.dir > 0 ? 0 : Math.PI);
      if (wave.surf <= 0) { player.vy = 9; toast('波から降りた（投げ出された）'); }
    }
  }
  if ((wave.w - wave.end) * wave.dir > 0) { wave.on = false; wave.m.visible = false; wave.surf = 0; }
}
EVENTS.push({ n: '津波（概念）が来ます', s: 'ジャンプで乗れます。乗れなければ流れます', d: 18, on() { startWave(); }, off() {} });
ACH.push(['wv1', '波乗り（概念）', '津波にジャンプで乗る', () => world.surfed >= 1], ['wv2', '洗われた市民', '津波に3回流される', () => world.washed >= 3]);
