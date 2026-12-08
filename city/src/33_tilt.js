// =====================================================================
// TILT — the ground is at an angle now. Everyone slides and the camera agrees
// =====================================================================
import './32_voice.js'; // load order: the previous file first
import { HALF, camYaw, player, pushOut, state } from './main.js';
import { pickNow, rr2, rumble, world } from './10_destroy.js';
import { _cp, drive } from './11_cars.js';
import { NPC_N, flingNpc, npcs, say } from './12_npc.js';
import { EVENTS, NEWS } from './13_chaos.js';
import { chairs, flingChair } from './15_chairs.js';
import { ufo } from './18_ufo.js';
import { flingSausage, sausages } from './19_sausage.js';
import { ACH } from './21_ach.js';
import { tank } from './29_tank.js';
world.slid = 0;
const TILT_LINES = ['地面が斜めです', 'すべる。全員すべる', '右に寄ってます（全員）', '水平という概念が辞任しました', '靴の裏が信用できない', '坂道発進の練習です', 'あ、あ、あ、あ（すべっている）', '街が首をかしげています'];
export const tilt = { t: 0, k: 0, dx: 1, dz: 0, slip: 0, say: 1, roll: 0 };
export function startTilt(sec) { const a = Math.random() * 6.283; tilt.dx = Math.sin(a); tilt.dz = Math.cos(a); tilt.t = Math.max(tilt.t, sec); }
export function updateTilt(dt) {
  tilt.t -= dt;
  tilt.k += ((tilt.t > 0 ? 1 : 0) - tilt.k) * Math.min(1, dt * 1.6);
  if (tilt.k < 0.01) { tilt.roll = 0; return; }
  // the horizon leans toward the downhill side as seen from wherever the camera is looking
  tilt.roll = -0.3 * tilt.k * (tilt.dx * Math.cos(camYaw) - tilt.dz * Math.sin(camYaw));
  if (state !== 'play') return;
  if (!drive.car && !ufo.ride && !tank.ride && player.onGround) { // chairs have wheels, so the seated one goes faster
    const v = (player.seated ? 7.5 : 4.5) * tilt.k;
    _cp.set(player.pos.x + tilt.dx * v * dt, player.pos.y, player.pos.z + tilt.dz * v * dt); pushOut(_cp, 0.5);
    player.pos.x = Math.max(-HALF + 2, Math.min(HALF - 2, _cp.x)); player.pos.z = Math.max(-HALF + 2, Math.min(HALF - 2, _cp.z)); world.slid += v * dt;
  }
  if (tilt.t <= 0) return;
  tilt.slip -= dt;
  if (tilt.slip <= 0) {
    tilt.slip = 0.22; world.quiet = true;
    for (let k = 0, n = 0; k < 30 && n < 3; k++) { const q = npcs[Math.floor(Math.random() * NPC_N)]; if (q.st === 0 && Math.hypot(q.x - player.pos.x, q.z - player.pos.z) < 60) { flingNpc(q, tilt.dx * rr2(7, 13), rr2(2.5, 5), tilt.dz * rr2(7, 13)); n++; } }
    const c = chairs[Math.floor(Math.random() * chairs.length)]; if (c && c.st !== 1 && Math.random() < 0.3) flingChair(c, tilt.dx * 14, 4, tilt.dz * 14);
    const s = sausages[Math.floor(Math.random() * sausages.length)]; if (s && (s.st === 0 || s.st === 2) && Math.random() < 0.3) flingSausage(s, tilt.dx * 13, 5, tilt.dz * 13);
    world.quiet = false;
  }
  tilt.say -= dt;
  if (tilt.say <= 0) { tilt.say = 2.4; for (let k = 0; k < 12; k++) { const q = npcs[Math.floor(Math.random() * NPC_N)]; if (Math.hypot(q.x - player.pos.x, q.z - player.pos.z) < 26) { say(q, pickNow(TILT_LINES), 2.8); break; } } }
}
EVENTS.push({ n: '地面が斜めです', s: '水平が辞任しました。全員すべります', d: 16, on() { startTilt(16); rumble(0.5); }, off() {} });
NEWS.push('【地理】街が約17度かたむく。市は「見る側の問題」と説明', '【交通】坂道発進の講習、街全体で強制開催');
ACH.push(['tl1', '坂道の住人', '斜めになった街で合計100mすべる', () => world.slid >= 100]);
