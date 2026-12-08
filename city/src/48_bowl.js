// =====================================================================
// HUMAN BOWLING — a lane opens on the road, ten residents stand in as pins, and anything
// counts as a ball. Also a gun that fires an actual (oversized) bowling ball that just keeps rolling
// =====================================================================
import './47_roof.js'; // load order: the previous file first
import * as THREE from 'three';
import { CELL, GUNS, HALF, ROAD, V3, camYaw, chime, groundY, look, miniMarks, player, pushOut, roadCenter, scene, setCamYaw, snapToRoad, spark, state, toast } from './main.js';
import { damage, pickNow, rectAt, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { _cp, cars, drive, explodeCar } from './11_cars.js';
import { _nc, boing, flingNpc, npcHead, npcLimb, npcTorso, npcs, say, setNpcColorDirty } from './12_npc.js';
import { EVENTS, NEWS, addChaos, banner } from './13_chaos.js';
import { chairs, flingChair } from './15_chairs.js';
import { buildGunMesh } from './16_weapons2.js';
import { ACH } from './21_ach.js';
import { giantS } from './26_giant.js';
import { firework } from './30_life.js';
import { farIdle, hitVend } from './41_vend.js';
import { daruma } from './45_daruma.js';
import { hitPatrol } from './46_patrol.js';
Object.assign(world, { bowlThrow: 0, strike: 0, pinDown: 0, ballShot: 0, ballHit: 0 });
const PIN_TALK = ['ピンです（人間）', 'たおれる覚悟はできています', '10本目はつらい', '時給は出ません', '立っているのが仕事です', 'まだですか', '前の人が倒れたら、わたしも倒れます'];
const BOWL_MISS = ['ガター（人生の）', 'レーンは片付けられました', 'ピンが、帰りました'];
const BALL_LINES = ['球が、帰ってきません', 'ゴロゴロ（重低音）', '球は急に止まれない', 'ボウリング場の外です'];
export const bowl = { on: false, st: 0, t: 0, x: 0, z: 0, ax: 0, az: 1, pins: [], down: 0, streak: 0, total: 0, hit: [], next: 75, turn: 0, talk: 3, grp: null, mark: { x: 0, z: 0, c: '#ff9a3a', on: false } };
const BOWL_D = 32; // from the foul line to the head pin
{
  const g = new THREE.Group();
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(8.4, BOWL_D + 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd9b377 })); lane.position.set(0, 0.035, (BOWL_D + 14) / 2 - 4);
  const gut = new THREE.MeshBasicMaterial({ color: 0x2a2018 });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, BOWL_D + 14).rotateX(-Math.PI / 2), gut); m.position.set(s * 4.55, 0.04, (BOWL_D + 14) / 2 - 4); g.add(m); }
  const arrow = new THREE.MeshBasicMaterial({ color: 0x7a4a22 });
  for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.45, 3).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), arrow); m.position.set((k - 2) * 1.5, 0.05, 9 + (2 - Math.abs(k - 2)) * 1.6); g.add(m); }
  const foul = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 0.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3030 })); foul.position.set(0, 0.05, 0);
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 160; const c = cv.getContext('2d');
  c.fillStyle = '#1b1030'; c.fillRect(0, 0, 768, 160); c.strokeStyle = '#ff9a3a'; c.lineWidth = 10; c.strokeRect(8, 8, 752, 144);
  c.fillStyle = '#fff'; c.font = 'bold 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ボウリング場（道路）', 384, 84);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.7), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); sign.position.set(0, 8.2, BOWL_D + 8); sign.rotation.y = Math.PI;
  const pole = new THREE.MeshBasicMaterial({ color: 0x555a66 });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 8.2, 0.3), pole); m.position.set(s * 6.2, 4.1, BOWL_D + 8); g.add(m); }
  g.add(lane, foul, sign); g.visible = false; scene.add(g); bowl.grp = g; miniMarks.push(bowl.mark);
}
export function bowlCovers(x, z) { if (!bowl.on) return false; const f = (x - bowl.x) * bowl.ax + (z - bowl.z) * bowl.az, l = (x - bowl.x) * bowl.az - (z - bowl.z) * bowl.ax; return f > -8 && f < BOWL_D + 14 && Math.abs(l) < 7; } // manholes on the lane stay shut while it is open
function pinPaint(n) { _nc.setHex(0xffffff); npcTorso.setColorAt(n.i, _nc); for (let k = 0; k < 4; k++) npcLimb.setColorAt(n.i * 4 + k, _nc); _nc.setHex(0xff3030); npcHead.setColorAt(n.i, _nc); setNpcColorDirty(true); }
export function spawnBowl() {
  if (bowl.on || state !== 'play') return false;
  const px = player.pos.x, pz = player.pos.z, lim = HALF - 40, [rx, rz] = snapToRoad(px, pz);
  const alongZ = Math.abs(px - roadCenter(Math.round((px + HALF - ROAD / 2) / CELL))) < Math.abs(pz - roadCenter(Math.round((pz + HALF - ROAD / 2) / CELL)));
  let sg = (alongZ ? -Math.cos(camYaw) : -Math.sin(camYaw)) < 0 ? -1 : 1;
  if (Math.abs((alongZ ? rz : rx) + sg * (BOWL_D + 20)) > lim) sg = -sg;
  bowl.ax = alongZ ? 0 : sg; bowl.az = alongZ ? sg : 0; bowl.x = rx + bowl.ax * 7; bowl.z = rz + bowl.az * 7; // the foul line, a few steps ahead
  bowl.pins.length = 0;
  const sx = bowl.az, sz = -bowl.ax; // sideways
  for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++) {
    const n = farIdle(npcs, (o) => o.st === 0 && !o.fan && o.ty !== 12 && o.ty !== 17 && o.ty !== 18 && o.ty !== 4 && o.ty !== 5);
    if (!n) continue;
    const f = BOWL_D + row * 2.3, s = (k - row / 2) * 2.6;
    n.ty = 18; n.x = bowl.x + bowl.ax * f + sx * s; n.z = bowl.z + bowl.az * f + sz * s; n.y = groundY(n.x, n.z); n.sc = 1.5; n.sp = 0; n.t = 99; n.hs = 0; n.hz = 1; n.rx = 0;
    n.yaw = Math.atan2(-bowl.ax, -bowl.az); pinPaint(n); bowl.pins.push(n);
  }
  if (bowl.pins.length < 6) { for (const n of bowl.pins) n.ty = 0; bowl.pins.length = 0; return false; }
  bowl.on = true; bowl.st = 1; bowl.t = 60; bowl.down = 0; bowl.hit = bowl.pins.map(() => false); bowl.turn = 1.5; bowl.talk = 2;
  bowl.grp.position.set(bowl.x, 0, bowl.z); bowl.grp.rotation.y = Math.atan2(bowl.ax, bowl.az); bowl.grp.visible = true;
  bowl.mark.x = bowl.x + bowl.ax * BOWL_D; bowl.mark.z = bowl.z + bowl.az * BOWL_D; bowl.mark.on = true;
  banner('ボウリング場（道路）が開店', `この先に、ピン（住人）が ${bowl.pins.length} 人。何で倒しても可`); chime();
  return true;
}
function bowlClose() {
  for (const n of bowl.pins) if (n.ty === 18) { n.ty = 0; n.sp = 1.4; n.t = 1; } // the survivors go home, still dressed as pins
  bowl.pins.length = 0; bowl.on = false; bowl.st = 0; bowl.grp.visible = false; bowl.mark.on = false; bowl.next = rr2(110, 170);
}
function bowlScore() {
  const n = bowl.down, all = bowl.total; world.bowlThrow++;
  if (n >= all) {
    bowl.streak++; world.strike++; const pts = Math.round(3000 * (1 + Math.min(8, bowl.streak - 1) * 0.5));
    banner('ストライク（人間）', `${all} 人ぜんぶ倒れました ＋${pts.toLocaleString()}${bowl.streak > 1 ? `（${bowl.streak} 連続）` : ''}`); addChaos(pts); for (let k = 0; k < 6; k++) firework(); chime(); rumble(0.5);
  } else { bowl.streak = 0; banner(n >= all - 2 ? `おしい（${n} 人）` : `${n} 人`, n >= all - 2 ? `残った ${all - n} 人が、こっちを見ています ＋${n * 220}` : `ピンにも生活があります ＋${n * 120}`); addChaos(n * (n >= all - 2 ? 220 : 120)); }
  bowl.st = 3; bowl.t = 3.5;
}
export function updateBowl(dt, t) {
  if (!bowl.on) { if (state === 'play') { bowl.next -= dt; if (bowl.next <= 0) { bowl.next = 20; if (!daruma.on) spawnBowl(); } } return; }
  const px = player.pos.x, pz = player.pos.z;
  if (bowl.turn > 0) { // show the player where the pins are; any drag cancels
    bowl.turn -= dt; if (look.id !== null) bowl.turn = 0;
    else { let cy = Math.atan2(-bowl.ax, -bowl.az) - camYaw; cy = Math.atan2(Math.sin(cy), Math.cos(cy)); setCamYaw(camYaw + (cy * Math.min(1, dt * 3.5))); }
  }
  if (bowl.st === 3) { bowl.t -= dt; if (bowl.t <= 0) bowlClose(); return; }
  let down = 0, gone = 0;
  for (let i = 0; i < bowl.pins.length; i++) {
    const n = bowl.pins[i];
    if (bowl.hit[i]) { down++; if (n.ty === 18 && n.st === 0) { n.ty = 0; n.sp = 1.4; n.t = 1; } } // once down it stays counted, and walks home when it gets up
    else if (n.ty !== 18) { gone++; continue; } // wandered off and was replaced before anything hit it
    else if (n.st !== 0) { bowl.hit[i] = true; down++; }
    // a falling pin takes its neighbours with it
    if (n.ty === 18 && n.st === 1) for (const o of bowl.pins) if (o.ty === 18 && o.st === 0 && Math.abs(o.x - n.x) < 1.25 && Math.abs(o.z - n.z) < 1.25 && Math.abs(o.y - n.y) < 2.2) flingNpc(o, n.vx * 0.6 + rr2(-3, 3), 6 + Math.random() * 6, n.vz * 0.6 + rr2(-3, 3));
  }
  bowl.total = bowl.pins.length - gone;
  if (gone > 3 || Math.hypot(bowl.x - px, bowl.z - pz) > 140) { toast(pickNow(BOWL_MISS)); bowlClose(); return; }
  if (down > bowl.down) { world.pinDown += down - bowl.down; bowl.down = down; if (bowl.st === 1) { bowl.st = 2; bowl.t = 4.5; } if (down >= bowl.total) bowl.t = Math.min(bowl.t, 0.8); }
  bowl.t -= dt;
  if (bowl.st === 1) {
    bowl.talk -= dt; if (bowl.talk <= 0) { bowl.talk = rr2(3, 6); const n = pickNow(bowl.pins); if (n.ty === 18 && n.st === 0) say(n, pickNow(PIN_TALK), 2.6); }
    if (bowl.t <= 0) { toast(pickNow(BOWL_MISS)); bowl.streak = 0; bowlClose(); }
  } else if (bowl.t <= 0) bowlScore();
}

// ---- the ball gun: one enormous ball that rolls down the street, off the buildings, and through everybody
export const balls = [];
let ballTex = null;
{
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#1d2f8f'; c.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 26; k++) { c.fillStyle = `rgba(${90 + Math.floor(Math.random() * 120)},${120 + Math.floor(Math.random() * 100)},255,0.35)`; c.beginPath(); c.ellipse(Math.random() * 256, Math.random() * 128, 10 + Math.random() * 34, 4 + Math.random() * 9, Math.random() * 3, 0, 6.283); c.fill(); }
  c.fillStyle = '#05070f'; for (const [x, y] of [[112, 52], [144, 52], [128, 78]]) { c.beginPath(); c.arc(x, y, 8, 0, 6.283); c.fill(); }
  ballTex = new THREE.CanvasTexture(cv); ballTex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.SphereGeometry(1, 20, 14), mat = new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.25, metalness: 0.2 });
  for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(geo, mat); m.visible = false; scene.add(m); balls.push({ m, on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 1.6, t: 0, cd: 0 }); }
}
const _bax = new V3();
export function rollBall(mz, dir) {
  if (drive.car) { toast('車内では投げられません（狭い）'); return; }
  const b = balls.find((o) => !o.on) || balls.reduce((a, o) => (o.t < a.t ? o : a));
  const h = Math.hypot(dir.x, dir.z) || 1, big = giantS > 1.5 ? 2.2 : 1;
  b.on = true; b.r = 1.6 * big; b.t = 8; b.cd = 0; b.x = mz.x + dir.x / h * (b.r + 0.8); b.y = Math.max(b.r, mz.y); b.z = mz.z + dir.z / h * (b.r + 0.8);
  b.vx = dir.x / h * 36; b.vz = dir.z / h * 36; b.vy = Math.max(-4, dir.y * 22);
  b.m.scale.setScalar(b.r); b.m.visible = true; world.ballShot++; setShake(Math.max(shake, 0.2)); boing();
}
export function updateBalls(dt) {
  for (const b of balls) {
    if (!b.on) continue;
    b.t -= dt; b.cd -= dt;
    b.vy -= world.grav * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (b.y < b.r) { b.y = b.r; if (b.vy < -6) { b.vy *= -0.35; rumble(0.25); } else b.vy = 0; }
    // walls: bounce off, and take a bite out of the building
    _cp.set(b.x, Math.min(b.y, 3), b.z); pushOut(_cp, b.r);
    const ox = _cp.x - b.x, oz = _cp.z - b.z, ol = Math.hypot(ox, oz);
    if (ol > 1e-4) {
      const nx = ox / ol, nz = oz / ol, dot = b.vx * nx + b.vz * nz;
      if (dot < 0) { b.vx = (b.vx - 2 * dot * nx) * 0.82; b.vz = (b.vz - 2 * dot * nz) * 0.82; const hr = rectAt(b.x - nx * 0.5, 1, b.z - nz * 0.5, b.r + 0.6); if (hr) damage(hr, 45); spark(_cp, 2.2, 0x9ab8ff, 0.25); if (Math.hypot(b.x - player.pos.x, b.z - player.pos.z) < 70) { rumble(0.3); setShake(Math.max(shake, 0.15)); } }
      b.x = _cp.x; b.z = _cp.z;
    }
    const sp = Math.hypot(b.vx, b.vz);
    if (sp > 0.5) { _bax.set(b.vz / sp, 0, -b.vx / sp); b.m.rotateOnWorldAxis(_bax, sp * dt / b.r); }
    b.m.position.set(b.x, b.y, b.z);
    if (b.y < b.r + 2.5) {
      const R = b.r + 0.7;
      for (const n of npcs) { if (n.st !== 0 || Math.abs(n.x - b.x) > R || Math.abs(n.z - b.z) > R) continue; flingNpc(n, b.vx * 0.45 + rr2(-5, 5), 9 + Math.random() * 8, b.vz * 0.45 + rr2(-5, 5)); world.ballHit++; }
      for (const c of cars) { if (c.mode !== 0 || Math.abs(c.x - b.x) > R + 1.3 || Math.abs(c.z - b.z) > R + 1.3) continue; explodeCar(c, b.vx * 0.3, b.vz * 0.3); }
      for (const c of chairs) { if (c.st === 1 || Math.abs(c.x - b.x) > R || Math.abs(c.z - b.z) > R) continue; flingChair(c, b.vx * 0.4, 9 + Math.random() * 6, b.vz * 0.4); }
      if (b.cd <= 0) { _cp.set(b.x, 1, b.z); if (hitPatrol(_cp, 5) || hitVend(_cp)) b.cd = 0.25; }
    }
    if (b.t <= 0 || sp < 1.5 || Math.abs(b.x) > HALF + 20 || Math.abs(b.z) > HALF + 20) {
      b.on = false; b.m.visible = false; _cp.set(b.x, b.y, b.z); spark(_cp, b.r * 2.2, 0x6f8cff, 0.35); spark(_cp, b.r, 0xffffff, 0.2);
      if (Math.random() < 0.3 && Math.hypot(b.x - player.pos.x, b.z - player.pos.z) < 120) toast(pickNow(BALL_LINES));
    }
  }
}
{
  const g = { n: 'ボウリング銃', rate: 0.8, auto: false, speed: 1, spread: 0, pel: 1, snd: [80, 0.5, 0.8], c: 0x6f8cff, dmg: 0,
    parts: [[.24, .24, .5, 0, .12, .16, 0x24348f], [.3, .3, .3, 0, .12, .52, 0x3a56d8], [.08, .1, .3, 0, .3, .1, 2], [.05, .14, .06, 0, -.05, .0, 1]], muz: .7,
    shoot(mz, dir) { rollBall(mz, dir); } };
  buildGunMesh(g); GUNS.push(g);
}
EVENTS.push({ n: 'ボウリング場が、道路に開店', s: 'ピンは住人です。本人たちは納得しています', d: 8, on() { if (!bowl.on) { bowl.next = 0; } }, off() {} });
ACH.push(['bw1', 'はじめての一投', '人間ボウリングでピン（住人）を1人以上たおす', () => world.bowlThrow >= 1 && world.pinDown >= 1], ['bw2', 'ストライク（人間）', '人間ボウリングで全員たおす', () => world.strike >= 1], ['bw3', 'ターキー（鳥ではない）', 'ストライクを合計3回', () => world.strike >= 3],
  ['bb1', '球は急に止まれない', 'ボウリング銃の球で住人を合計50人はねる', () => world.ballHit >= 50]);
NEWS.push('【スポーツ】道路にボウリング場が開店。ピン役の住人「立っているだけの簡単なお仕事です」', '【スポーツ】ストライクを出された住人10人、全員「いい球だった」', '【事故】巨大なボウリング球、3ブロック先まで転がり続ける。持ち主は名乗り出ず');
