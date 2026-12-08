// =====================================================================
// KANJI RAIN — the weather is text now. The gold 「金」 can be picked up
// =====================================================================
import './30_life.js'; // load order: the previous file first
import * as THREE from 'three';
import { camYaw, camera, chime, isTouch, player, pushOut, scene, spark, state, toast } from './main.js';
import { pickNow, rr2, world } from './10_destroy.js';
import { _cp, drive } from './11_cars.js';
import { NPC_N, npcs, say } from './12_npc.js';
import { EVENTS, NEWS, addChaos } from './13_chaos.js';
import { ufo } from './18_ufo.js';
import { ACH } from './21_ach.js';
import { giantS } from './26_giant.js';
import { tank } from './29_tank.js';
import { life } from './30_life.js';
world.kin = 0;
const RAIN_CH = ['雨', '無', '電', '波', '虚', '税'];
const RAIN_N = isTouch ? 26 : 56, KIN_N = 10;
const RAIN_LINES = ['「税」が降ってきた。よけて', '読める雨、はじめて', '傘に「無」が積もる', '今日の降水確率は漢字です', '「虚」が目に入った', '洗濯物が文章になった', '雨だと思ったら文字。文字だと思ったら税', '「波」に打たれて受信感度が上がった'];
const KIN_LINES = ['金を拾った（概念）', '「金」は読むものではない。拾うものだ', '金（きん）か金（かね）かは気分', '拾得物は届けましょう（届けない）', '財布が重い（気がする）'];
export const rain = { t: 0, k: 0, next: 55, say: 2, drops: [], kin: [], meshes: [], kinMesh: null };
{
  const mk = (ch, col, glow, n, size) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
    c.font = '900 50px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = glow; c.shadowBlur = 8; c.fillStyle = col; c.fillText(ch, 32, 35);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide }), n);
    m.frustumCulled = false; m.visible = false; m.count = 0; scene.add(m); return m;
  };
  for (const ch of RAIN_CH) rain.meshes.push(mk(ch, '#e8f6ff', '#3ad0ff', RAIN_N, 1.5));
  rain.kinMesh = mk('金', '#ffd84a', '#ff9a00', KIN_N, 2.3);
  for (let k = 0; k < RAIN_CH.length * RAIN_N; k++) rain.drops.push({ x: 1e6, y: 0, z: 0, v: 0 });
  for (let k = 0; k < KIN_N; k++) rain.kin.push({ x: 0, y: 0, z: 0, t: 0, on: false });
}
const _ro = new THREE.Object3D();
export function startRain(sec) { rain.t = Math.max(rain.t, sec); }
export function updateRain(dt, t) {
  rain.t -= dt;
  if (state === 'play') { rain.next -= dt; if (rain.next <= 0) { rain.next = 150 + Math.random() * 150; startRain(35); toast('天気：漢字（ところにより金）'); } }
  rain.k += ((rain.t > 0 ? 1 : 0) - rain.k) * Math.min(1, dt * 0.8);
  const on = rain.k > 0.02;
  for (const m of rain.meshes) m.visible = on;
  rain.kinMesh.visible = on || rain.kin.some((q) => q.on);
  if (!rain.kinMesh.visible) return;
  const px = camera.position.x, pz = camera.position.z, n = on ? Math.floor(RAIN_N * rain.k) : 0;
  _ro.rotation.set(0, camYaw, 0);
  for (let i = 0; i < RAIN_CH.length; i++) {
    const m = rain.meshes[i]; m.count = n;
    for (let k = 0; k < n; k++) {
      const d = rain.drops[i * RAIN_N + k];
      d.y -= d.v * dt;
      const far = Math.abs(d.x - px) > 34 || Math.abs(d.z - pz) > 34;
      if (d.y < 0 || far) { d.x = px + rr2(-32, 32); d.z = pz + rr2(-32, 32); d.y = far ? Math.random() * 34 : 28 + Math.random() * 8; d.v = 11 + Math.random() * 8; }
      _ro.position.set(d.x, d.y, d.z); _ro.updateMatrix(); m.setMatrixAt(k, _ro.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }
  let c = 0;
  const R = (tank.ride || drive.car || ufo.ride ? 4.6 : 2.5) * giantS;
  for (const q of rain.kin) {
    if (!q.on) {
      if (rain.t > 0 && state === 'play' && Math.random() < dt * 0.25) {
        const a = Math.random() * 6.28, r = 8 + Math.random() * 30;
        _cp.set(player.pos.x + Math.sin(a) * r, 0, player.pos.z + Math.cos(a) * r); pushOut(_cp, 1.6);
        q.on = true; q.x = _cp.x; q.z = _cp.z; q.y = 40; q.t = 10;
      }
      continue;
    }
    if (q.y > 1.4) q.y = Math.max(1.4, q.y - 10 * dt); else { q.t -= dt; if (q.t <= 0) { q.on = false; continue; } }
    if (state === 'play' && Math.hypot(q.x - player.pos.x, q.z - player.pos.z) < R && q.y - player.pos.y < 4 + R) {
      q.on = false; world.kin++; life.kin++; addChaos(300, pickNow(KIN_LINES)); chime(); _cp.set(q.x, q.y, q.z); spark(_cp, 2.2, 0xffd84a, 0.4); continue;
    }
    const blink = q.t < 2.5 && Math.sin(t * 22) > 0 ? 0.01 : 1; // about to evaporate
    _ro.position.set(q.x, q.y + Math.sin(t * 4 + q.x) * 0.15, q.z); _ro.scale.setScalar(blink); _ro.updateMatrix(); rain.kinMesh.setMatrixAt(c++, _ro.matrix);
  }
  _ro.scale.setScalar(1);
  rain.kinMesh.count = c; rain.kinMesh.instanceMatrix.needsUpdate = true;
  if (rain.t > 0 && state === 'play') {
    rain.say -= dt;
    if (rain.say <= 0) { rain.say = 2.6; for (let k = 0; k < 12; k++) { const nn = npcs[Math.floor(Math.random() * NPC_N)]; if (nn.st === 0 && Math.hypot(nn.x - player.pos.x, nn.z - player.pos.z) < 26) { say(nn, pickNow(RAIN_LINES), 3); break; } } }
  }
}
EVENTS.push({ n: '漢字が降ってきます', s: '雨の代わりです。金色の「金」は拾えます', d: 30, on() { startRain(30); }, off() {} });
NEWS.push('【天気】本日は漢字、ところにより金。傘は読めるものを', '【経済】「金」が降った地域で地価が意味を失う', '【社会】降ってきた「税」を納めようとした男性、窓口で困られる');
ACH.push(['kn1', '金（概念）', '降ってきた「金」を1個ひろう', () => world.kin >= 1]);
ACH.push(['kn2', '金の亡者（読み方は自由）', '「金」を15個ひろう', () => world.kin >= 15]);
