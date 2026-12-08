// =====================================================================
// DARUMA — "daruma-san ga koronda" (red light, green light) with a ten-metre daruma.
// While it chants with its back turned, run. When it looks, stand still: move (or shoot it)
// and it hops away again. Touch it to win.
// =====================================================================
import './44_neon.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, CELL, HALF, ROAD, camYaw, chime, look, miniMarks, player, roadCenter, scene, setCamYaw, snapToRoad, spark, state, toast, whoosh } from './main.js';
import { pickNow, rumble, setShake, shake, world } from './10_destroy.js';
import { _cp, drive } from './11_cars.js';
import { flingNpc, npcs, say } from './12_npc.js';
import { EVENTS, NEWS, addChaos, banner } from './13_chaos.js';
import { ufo } from './18_ufo.js';
import { ACH } from './21_ach.js';
import { tank } from './29_tank.js';
import { fwN, setFwN } from './30_life.js';
import { denpaSay } from './32_voice.js';
import { tilt } from './33_tilt.js';
world.daruWin = 0; world.daruCaught = 0; world.daruClean = 0;
const DARU_R = 5, DARU_S = ['だ', 'る', 'ま', 'さ', 'ん', 'が', 'こ', 'ろ', 'ん', 'だ'];
const DARU_LOOK = ['みてるよ', '……（凝視）', 'まばたきは、セーフ', 'いま、動いた？（動いてない）', '呼吸は、ギリギリ許す'];
export const daruma = { on: false, x: 0, y: 0, z: 0, yaw: 0, st: 0, t: 0, T: 1, left: 0, next: 200, grace: 0, caught: 0, fall: 0, talk: 0, ax: 0, az: 1, turn: 0, air: false, npcT: 0,
  sc: 3.2, grp: new THREE.Group(), eyes: null, beam: null, bar: null, mark: { x: 0, z: 0, c: '#ff3030', on: false } };
{
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#d81e1e'; c.fillRect(0, 0, 512, 256);
  c.fillStyle = '#b01010'; for (let k = 0; k < 9; k++) c.fillRect(0, 150 + k * 12, 512, 4); // belly stripes
  c.fillStyle = '#ffe9c8'; c.beginPath(); c.ellipse(128, 104, 62, 50, 0, 0, 7); c.fill(); // the face sits at u = 0.25, which is +z on a sphere
  c.strokeStyle = '#111'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(78, 74); c.quadraticCurveTo(100, 54, 120, 76); c.stroke(); c.beginPath(); c.moveTo(136, 76); c.quadraticCurveTo(156, 54, 178, 74); c.stroke(); // brows
  c.lineWidth = 7; c.beginPath(); c.moveTo(100, 132); c.quadraticCurveTo(128, 118, 156, 132); c.stroke(); c.beginPath(); c.moveTo(92, 140); c.quadraticCurveTo(128, 156, 164, 140); c.stroke(); // moustache
  c.fillStyle = '#ffd84a'; c.font = '900 44px sans-serif'; c.textAlign = 'center'; c.fillText('福', 128, 214);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const body = new THREE.Mesh(new THREE.SphereGeometry(DARU_R, 24, 16), new THREE.MeshLambertMaterial({ map: tex })); body.scale.y = 1.12; body.position.y = DARU_R * 1.05;
  daruma.eyes = new THREE.MeshBasicMaterial({ color: 0x111111 });
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), daruma.eyes); e.position.set(sx * 1.25, DARU_R * 1.05 + 1.35, DARU_R * 0.93); daruma.grp.add(e); }
  daruma.grp.add(body); daruma.grp.visible = false; scene.add(daruma.grp);
  daruma.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 110, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  daruma.beam.position.y = 66; daruma.grp.add(daruma.beam);
  daruma.bar = document.createElement('div'); daruma.bar.id = 'daruBar'; $('taxiBar').after(daruma.bar);
  miniMarks.push(daruma.mark);
}
function daruPlace(dist) { // always straight down a road from the player, so there is a clear line of sight
  const px = player.pos.x, pz = player.pos.z, lim = HALF - 30;
  if (!daruma.on) { // first time: the road the player is on (or the nearest), in the direction the camera faces
    const [rx, rz] = snapToRoad(px, pz);
    const alongZ = Math.abs(px - roadCenter(Math.round((px + HALF - ROAD / 2) / CELL))) < Math.abs(pz - roadCenter(Math.round((pz + HALF - ROAD / 2) / CELL))); // same test snapToRoad uses: which road line is nearer
    let sg = (alongZ ? -Math.cos(camYaw) : -Math.sin(camYaw)) < 0 ? -1 : 1;
    if (Math.abs((alongZ ? rz : rx) + sg * dist) > lim) sg = -sg;
    daruma.ax = alongZ ? 0 : sg; daruma.az = alongZ ? sg : 0; daruma.x = rx + daruma.ax * dist; daruma.z = rz + daruma.az * dist;
  } else { // it hops further down the same road
    const along = (daruma.x - px) * daruma.ax + (daruma.z - pz) * daruma.az;
    daruma.x = Math.max(-lim, Math.min(lim, daruma.x + daruma.ax * (dist - along))); daruma.z = Math.max(-lim, Math.min(lim, daruma.z + daruma.az * (dist - along)));
  }
  daruma.y = 0; daruma.mark.x = daruma.x; daruma.mark.z = daruma.z; daruma.turn = 1.6; return true;
}
function daruRound() { daruma.st = 0; daruma.T = daruma.t = 1.7 + Math.random() * 3; if (Math.random() < 0.25) daruma.T = daruma.t = 1.1; denpaSay('だるまさんがころんだ', true); }
export function spawnDaruma() {
  if (daruma.on || state !== 'play') return;
  if (!daruPlace(68)) { daruma.next = 20; return; }
  daruma.on = true; daruma.left = 55; daruma.caught = 0; daruma.fall = 0; daruma.air = false; daruma.grp.visible = true; daruma.mark.on = true; daruma.bar.style.display = 'block';
  daruma.yaw = Math.atan2(daruma.x - player.pos.x, daruma.z - player.pos.z); daruma.grp.rotation.set(0, daruma.yaw, 0);
  daruRound(); banner('だるまさんが ころんだ', '赤いのが振り向いたら、止まれ。タッチで勝ち（55秒）'); whoosh();
}
function daruEnd(wait) { daruma.on = false; daruma.grp.visible = false; daruma.mark.on = false; daruma.bar.style.display = 'none'; daruma.bar.classList.remove('hot'); daruma.eyes.color.setHex(0x111111); daruma.next = wait; }
function daruMoving() {
  if (ufo.ride) return ufo.sp > 1.5; if (tank.ride) return Math.abs(tank.v) > 1.2; if (drive.car) return Math.abs(drive.v) > 1.2;
  if (tilt.t > 0) return Math.hypot(player.vel.x, player.vel.z) > 9; // the ground is tilting: sliding is not your fault
  return Math.hypot(player.vel.x, player.vel.z) > 1.2 || (!player.onGround && Math.abs(player.vy) > 2.5);
}
function daruCatch(why) {
  daruma.caught++; world.daruCaught++; setShake(Math.max(shake, 0.5)); rumble(0.6);
  banner('うごいた！！', why || 'だるまは全部見ています。やり直し');
  _cp.set(daruma.x, 6, daruma.z); spark(_cp, 10, 0xff3030, 0.45);
  if (!ufo.ride && !tank.ride && !drive.car) { const dx = player.pos.x - daruma.x, dz = player.pos.z - daruma.z, d = Math.hypot(dx, dz) || 1; player.vel.x += dx / d * 16; player.vel.z += dz / d * 16; player.vy = 24; player.onGround = false; }
  else if (drive.car) { drive.v = -14; drive.vy = 13; } else if (tank.ride) tank.v = -10;
  daruPlace(68); _cp.set(daruma.x, 6, daruma.z); spark(_cp, 10, 0xffe14a, 0.45);
  daruma.grace = 1.2; daruma.air = true; daruRound();
}
export function hitDaruma(q) {
  if (!daruma.on || daruma.fall > 0 || Math.hypot(q.x - daruma.x, q.z - daruma.z) > DARU_R + 0.4 || q.y > DARU_R * 2.3) return false;
  spark(q, 2, 0xffe14a, 0.2);
  if (daruma.st === 1 && daruma.grace <= 0) daruCatch('撃った音でバレました。やり直し'); else if (Math.random() < 0.2) toast('撃っても、だるまは動じない');
  return true;
}
export function updateDaruma(dt, t) {
  if (!daruma.on) { if (state === 'play') { daruma.next -= dt; if (daruma.next <= 0) { daruma.next = 30; spawnDaruma(); } } return; }
  const px = player.pos.x, pz = player.pos.z, dx = px - daruma.x, dz = pz - daruma.z, d = Math.hypot(dx, dz);
  daruma.grp.position.set(daruma.x, daruma.y, daruma.z); daruma.beam.material.opacity = 0.3 + Math.sin(t * 4) * 0.1;
  if (daruma.fall > 0) { // beaten: it actually falls over
    daruma.fall -= dt; daruma.grp.rotation.z = Math.min(Math.PI / 2, (1.6 - daruma.fall) * 2.2); daruma.grp.position.y = Math.sin(Math.min(1, (1.6 - daruma.fall) * 1.4) * Math.PI) * 2;
    if (daruma.fall <= 0) { daruma.grp.rotation.z = 0; daruEnd(210 + Math.random() * 120); }
    return;
  }
  daruma.left -= dt; daruma.t -= dt; if (daruma.grace > 0) daruma.grace -= dt;
  if (daruma.air && !daruMoving()) daruma.air = false; // still tumbling from the last catch: not counted against you
  if (daruma.turn > 0) { // swing the camera round to it for a moment; any drag cancels
    daruma.turn -= dt; if (look.id !== null) daruma.turn = 0;
    else { let cy = Math.atan2(dx, dz) - camYaw; cy = Math.atan2(Math.sin(cy), Math.cos(cy)); setCamYaw(camYaw + (cy * Math.min(1, dt * 3.5))); }
  }
  // face away while chanting, snap round to look
  const want = daruma.st === 0 ? Math.atan2(-dx, -dz) : Math.atan2(dx, dz); let dy = want - daruma.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); daruma.yaw += dy * Math.min(1, dt * (daruma.st === 0 ? 6 : 16));
  daruma.grp.rotation.set(0, daruma.yaw, Math.sin(t * 2.2) * 0.05);
  if (d < DARU_R + 4.5 && Math.abs(player.pos.y - daruma.y) < 12) { // touch
    world.daruWin++; if (daruma.caught === 0) world.daruClean++;
    const pay = Math.round(2500 * (1 + Math.min(10, world.daruWin - 1) * 0.3) * (daruma.caught === 0 ? 1.5 : 1));
    addChaos(pay); chime(); setFwN(Math.max(fwN, 8)); setShake(Math.max(shake, 0.4));
    banner('タッチ！ だるまさんが ころんだ（本当に）', `+${pay}${daruma.caught === 0 ? '（一度も動かなかった：1.5倍）' : ''}`);
    say(daruma, '負けました（だるまなのに）', 3); daruma.fall = 1.6; daruma.eyes.color.setHex(0x111111); daruma.mark.on = false; daruma.bar.style.display = 'none';
    return;
  }
  if (daruma.left <= 0) { toast('だるまさんは、定時で帰りました'); _cp.set(daruma.x, 6, daruma.z); spark(_cp, 9, 0xff3030, 0.4); daruEnd(150 + Math.random() * 90); return; }
  if (daruma.st === 0) {
    const n = Math.max(1, Math.ceil((1 - daruma.t / daruma.T) * DARU_S.length));
    daruma.bar.textContent = `${DARU_S.slice(0, n).join('')}…　あと ${Math.round(d - DARU_R)} m ・ ${Math.ceil(daruma.left)} 秒`; daruma.bar.classList.remove('hot');
    if (daruma.t <= 0) { daruma.st = 1; daruma.t = 2 + Math.random() * 1.2; daruma.grace = Math.max(daruma.grace, 0.45); daruma.eyes.color.setHex(0xffee33); daruma.talk = 0.5; whoosh(); }
  } else {
    daruma.bar.textContent = `見てる！！ うごくな！！　あと ${Math.round(d - DARU_R)} m ・ ${Math.ceil(daruma.left)} 秒`; daruma.bar.classList.add('hot');
    daruma.talk -= dt; if (daruma.talk <= 0) { daruma.talk = 9; say(daruma, pickNow(DARU_LOOK), 1.8); }
    if (daruma.grace <= 0) {
      if (!daruma.air && daruMoving()) { daruCatch(); return; }
      // residents do not know the rules
      daruma.npcT -= dt;
      if (daruma.npcT <= 0) { daruma.npcT = 0.35; for (let k = 0; k < 14; k++) { const n = npcs[Math.floor(Math.random() * npcs.length)]; if (n.st !== 0 || n.sp < 1 || n.fan || n.ty === 17) continue; const ex = n.x - daruma.x, ez = n.z - daruma.z, ed = Math.hypot(ex, ez); if (ed > 60) continue; flingNpc(n, ex / (ed || 1) * 9, 12 + Math.random() * 6, ez / (ed || 1) * 9); break; } }
    }
    if (daruma.t <= 0) { daruma.eyes.color.setHex(0x111111); daruRound(); }
  }
}
EVENTS.push({ n: 'だるまさんが、ころびません', s: '振り向いたら止まれ。動いた人から飛びます', d: 8, on() { if (!daruma.on) spawnDaruma(); }, off() {} });
ACH.push(['dr1', 'タッチ', '「だるまさんがころんだ」で、だるまにタッチする', () => world.daruWin >= 1], ['dr2', '石像', '一度も「うごいた！」と言われずに、だるまにタッチする', () => world.daruClean >= 1], ['dr3', 'だるま職人', 'だるまに5回タッチする', () => world.daruWin >= 5]);
NEWS.push('【遊び】巨大だるま、道路で「だるまさんがころんだ」を開始。交通は全面停止', '【事故】動いた市民が次々と空へ。だるま「ルールです」', '【訂正】だるまは転びません。転ぶのは、あなたです');
