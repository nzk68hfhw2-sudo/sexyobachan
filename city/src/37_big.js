// =====================================================================
// THE DIRECTOR — a building-sized chair person who hops across the skyline and sits on things
// =====================================================================
import './36_fly.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, camPitch, camYaw, chime, forRectsNear, groundY, look, player, scene, setCamPitch, state, toast, whoosh } from './main.js';
import { blast, damage, debrisBurst, pickNow, rr2, rumble, setShake, shake, world } from './10_destroy.js';
import { say } from './12_npc.js';
import { EVENTS, NEWS, addChaos, banner } from './13_chaos.js';
import { chairMesh } from './15_chairs.js';
import { ACH } from './21_ach.js';
import { setFwN } from './30_life.js';
import { denpaSay } from './32_voice.js';
Object.assign(world, { bigKill: 0, bigSat: 0, bigGen: 0 });
const BIG_LINES = ['着席します', 'ここ、空いてますか', 'ビルは座布団', '失礼して（全壊）', '座り心地：鉄筋', '立ったら負けだと思っている（規模が違う）', '次の席に移ります', '部長です。座ります'];
const BIG_S = 15, BIG_G = 38;
export const bucho = { on: false, m: null, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, st: 0, t: 0, T: 0, tx: 0, ty: 0, tz: 0, tr: null, hp: 0, max: 1, life: 0, next: 240, dying: 0, flash: 0, sat: 0, yaw: 0, sc: 5, hudT: 0, bar: null, look: 0, cp: 0 };
{ bucho.bar = document.createElement('div'); bucho.bar.id = 'bigBar'; ($('dlBar') || $('bossBar')).after(bucho.bar); }
function bigTarget() { // a standing building near the player, preferably where the camera is looking
  const px = player.pos.x, pz = player.pos.z, fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), front = [], any = [];
  forRectsNear(px, pz, (r) => {
    if (r.tower || r.dead || r.growing || r === bucho.tr) return;
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, d = Math.hypot(cx - px, cz - pz);
    if (d < 20 || d > 85) return;
    any.push(r); if ((cx - px) * fx + (cz - pz) * fz > d * 0.3) front.push(r);
  });
  const a = front.length ? front : any;
  return a.length ? a[Math.floor(Math.random() * a.length)] : null;
}
function bigJump(tx, ty, tz, r) {
  const dx = tx - bucho.x, dz = tz - bucho.z, T = 1.4 + Math.hypot(dx, dz) / 110;
  bucho.tx = tx; bucho.ty = ty; bucho.tz = tz; bucho.tr = r; bucho.T = T; bucho.st = 1;
  bucho.vx = dx / T; bucho.vz = dz / T; bucho.vy = (ty - bucho.y) / T + 0.5 * BIG_G * T; bucho.yaw = Math.atan2(dx, dz);
  whoosh();
}
export function spawnBig() {
  if (!chairMesh) return false;
  if (!bucho.m) { bucho.m = new THREE.Mesh(chairMesh.geometry, chairMesh.material); bucho.m.rotation.order = 'YXZ'; bucho.m.castShadow = true; bucho.m.frustumCulled = false; scene.add(bucho.m); }
  const a = camYaw + Math.PI + rr2(-0.5, 0.5);
  bucho.x = player.pos.x + Math.sin(a) * 45; bucho.z = player.pos.z + Math.cos(a) * 45; bucho.y = 90; bucho.vx = bucho.vz = 0; bucho.vy = -10; bucho.st = 2; bucho.tr = null;
  bucho.on = true; bucho.dying = 0; bucho.sat = 0; bucho.life = 75; bucho.look = 5; bucho.cp = camPitch; bucho.max = bucho.hp = 650 * Math.pow(1.35, world.bigGen);
  bucho.m.visible = true; bucho.m.scale.setScalar(BIG_S * 0.82); bucho.bar.style.display = 'block';
  banner('部長が着席します', 'ビルに座ります。座られたビルは、なくなります'); rumble(0.6);
  return true;
}
export function hurtBig(dmg) {
  if (!bucho.on || bucho.dying) return;
  bucho.hp -= dmg; bucho.flash = 0.1;
  if (bucho.hp > 0) return;
  bucho.dying = 0.001; world.bigKill++; world.bigGen++;
  const reward = Math.round(5000 * Math.pow(1.3, world.bigGen - 1));
  addChaos(reward); chime(); rumble(0.9); setShake(Math.max(shake, 1.1)); setFwN(9);
  banner('部長、離席', `席は空きました（街も）　+${reward.toLocaleString()}`);
  debrisBurst(bucho.x, bucho.y + 10, bucho.z, 30, 10, 12);
}
export function hitBig(q, dmg) {
  if (!bucho.on || bucho.dying) return false;
  const cy = bucho.y + 0.95 * BIG_S * 0.82;
  if (Math.abs(q.y - cy) > 0.85 * BIG_S || Math.hypot(q.x - bucho.x, q.z - bucho.z) > 0.6 * BIG_S) return false;
  hurtBig(Math.max(1, dmg) * 1.5); return true;
}
function bigLand() { // on a roof: the building does not survive the meeting
  const r = bucho.tr; bucho.x = bucho.tx; bucho.z = bucho.tz; bucho.y = bucho.ty; bucho.vx = bucho.vz = 0; bucho.vy = 0;
  rumble(0.8); setShake(Math.max(shake, 0.7));
  if (r && !r.dead) { world.quiet = true; damage(r, 99999); world.quiet = false; bucho.sat++; world.bigSat++; say(bucho, pickNow(BIG_LINES), 2.6); if (Math.random() < 0.4) denpaSay(pickNow(BIG_LINES)); }
  bucho.st = 2; // and down it goes with the rubble
}
export function updateBig(dt, t) {
  if (state !== 'play') return;
  if (!bucho.on) { bucho.next -= dt; if (bucho.next <= 0) { bucho.next = spawnBig() ? 0 : 20; } return; }
  const m = bucho.m, s = BIG_S * 0.82;
  if (bucho.dying) {
    bucho.dying += dt * 1.2; m.scale.setScalar(Math.max(0.001, s * (1 - bucho.dying))); m.rotation.y += dt * 12; m.position.y += dt * 14;
    if (bucho.dying >= 1) { bucho.on = false; m.visible = false; bucho.bar.style.display = 'none'; bucho.next = 240 + Math.random() * 150; }
    return;
  }
  bucho.life -= dt;
  if (bucho.look > 0) { // tip the camera up for a moment so the arrival is on screen; any drag cancels it
    bucho.look -= dt; if (look.id !== null) bucho.look = 0;
    else setCamPitch(camPitch + (((bucho.look > 1.2 ? 0.02 : bucho.cp) - camPitch) * Math.min(1, dt * 1.6)));
  }
  if (bucho.st === 1) { // in the air, toward a roof
    bucho.T -= dt; bucho.vy -= BIG_G * dt; bucho.x += bucho.vx * dt; bucho.y += bucho.vy * dt; bucho.z += bucho.vz * dt;
    if (bucho.T <= 0) bigLand();
  } else if (bucho.st === 2) { // falling to the street
    const gy = groundY(bucho.x, bucho.z);
    bucho.vy -= BIG_G * dt; bucho.y += bucho.vy * dt;
    if (bucho.y <= gy) {
      bucho.y = gy; bucho.vy = 0; bucho.st = 0; bucho.t = 1.1 + Math.random() * 0.9;
      world.quiet = true; blast(bucho.x, 1, bucho.z, 13, 0); world.quiet = false; setShake(Math.max(shake, 0.5));
    }
  } else { // seated, thinking about the next seat
    bucho.t -= dt;
    if (bucho.t <= 0) {
      if (bucho.life <= 0) { bucho.on = false; m.visible = false; bucho.bar.style.display = 'none'; bucho.next = 240 + Math.random() * 150; toast('部長「定時なので帰ります」'); debrisBurst(bucho.x, bucho.y + 6, bucho.z, 14, 6, 8); return; }
      const r = bigTarget();
      if (r) bigJump((r.x0 + r.x1) / 2, r.h, (r.z0 + r.z1) / 2, r);
      else bigJump(player.pos.x + rr2(-14, 14), groundY(player.pos.x, player.pos.z), player.pos.z + rr2(-14, 14), null);
    }
  }
  bucho.flash -= dt;
  const wob = bucho.st === 0 ? Math.sin(t * 7) * 0.03 : 0;
  m.position.set(bucho.x, bucho.y + 0.95 * s, bucho.z); m.rotation.set(bucho.st === 1 ? -0.25 : wob, bucho.yaw, 0);
  m.scale.setScalar(s * (bucho.flash > 0 ? 1.06 : 1));
  bucho.hudT -= dt;
  if (bucho.hudT <= 0) { bucho.hudT = 0.2; const b = Math.max(0, Math.ceil(bucho.hp / bucho.max * 10)); bucho.bar.textContent = `部長 ${'█'.repeat(b)}${'░'.repeat(10 - b)} 着席${bucho.sat}棟`; }
}
EVENTS.push({ n: '部長が着席します', s: '席（ビル）をお探しです', d: 12, on() { if (!bucho.on) { if (!spawnBig()) toast('部長はまだ出勤していません'); } else if (!bucho.dying) { bucho.life += 20; toast('部長が残業を決めました（+20秒）'); } }, off() {} });
NEWS.push('【人事】部長、街じゅうのビルに着席。「席があったので」', '【不動産】座られたビルの資産価値、座布団と同等に', '【速報】巨大なイスのひと、定時に帰る');
ACH.push(['bg1', '退席ねがいます', '巨大イスのひと（部長）を倒す', () => world.bigKill >= 1]);
ACH.push(['bg2', '満席', '部長に合計15棟すわられる', () => world.bigSat >= 15]);
