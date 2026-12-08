// =====================================================================
// AIM (level shots + projected crosshair) and MISSIONS (denpa orders)
// =====================================================================
import './13_chaos.js'; // load order: the previous file first
import { $, HALF, N, V3, camPitch, camYaw, camera, chime, player, roadCenter, solidAt, starGot, stars, state, whoosh } from './main.js';
import { pickNow, rr2, world } from './10_destroy.js';
import { drive } from './11_cars.js';
import { flungCount } from './12_npc.js';
import { addChaos, banner } from './13_chaos.js';
import { ufo } from './18_ufo.js';
import { rideH } from './19_sausage.js';
import { giantS } from './26_giant.js';
import { tank } from './29_tank.js';
const _ao = new V3(), _ad = new V3();
export function aimTarget(out) {
  const ap = -(camPitch - 0.3) * 1.15;
  _ad.set(-Math.sin(camYaw) * Math.cos(ap), Math.sin(ap), -Math.cos(camYaw) * Math.cos(ap));
  _ao.set(player.pos.x, player.pos.y + 1.25 * giantS + rideH, player.pos.z);
  let hit = 90;
  for (let d = 3; d < 90; d += 2) { out.copy(_ao).addScaledVector(_ad, d); if (out.y < 0.1 || solidAt(out.x, out.y, out.z, 0)) { hit = d; break; } }
  return out.copy(_ao).addScaledVector(_ad, hit);
}
const _ct = new V3();
export function updateCrosshair() {
  aimTarget(_ct).project(camera);
  const el = $('cross');
  if (_ct.z > 1) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.style.transform = `translate(-50%,-50%) translate(${((_ct.x + 1) / 2 * window.innerWidth).toFixed(1)}px,${((1 - _ct.y) / 2 * window.innerHeight).toFixed(1)}px)`;
}

export const curSpeedKmh = () => (tank.ride ? Math.abs(tank.v) : ufo.ride ? ufo.sp : drive.car ? Math.abs(drive.v) : Math.hypot(player.vel.x, player.vel.z)) * 3.6;
let airT = 0;
const MISSIONS = [
  { t: (n) => `ビルを${n}棟、退職させろ`, n: [2, 3, 5], time: 45, get: () => world.destroyed },
  { t: (n) => `住人を${n}人、離陸させろ`, n: [8, 15, 25], time: 35, get: () => flungCount },
  { t: (n) => `車を${n}台、空へ返せ`, n: [3, 5, 8], time: 40, get: () => world.carBoom },
  { t: (n) => `時速${n}kmを出せ（手段は問わない）`, n: [110, 150, 190], time: 45, abs: true, get: curSpeedKmh },
  { t: (n) => `カオス度を${n}稼げ（税込）`, n: [1500, 3000, 6000], time: 40, get: () => world.chaos },
  { t: (n) => `★を${n}個、保護しろ`, n: [1, 2], time: 70, get: () => starGot },
  { t: (n) => `合計${n}秒、地面と距離を置け`, n: [3, 5, 8], time: 40, get: () => airT },
];
const M_OK = ['お題クリア！えらい！こわい！', '達成。上司（概念）も喜んでいます', 'クリア！報酬は「たのしい」です', 'よくできました（花丸）（爆発）'];
const M_NG = ['お題失敗（誰も怒ってない）', '時間切れ。時間のほうが悪い', '失敗。でも君は悪くない。街が悪い'];
export const mission = { cur: null, base: 0, goal: 0, left: 0, wait: 8, combo: 0, done: 0 };
export function updateMissions(dt) {
  if (!player.onGround && !drive.car || (drive.car && drive.car.y > 0.4) || (ufo.ride && ufo.y > 6)) airT += dt;
  const el = $('mission');
  if (!mission.cur) {
    mission.wait -= dt;
    if (mission.wait > 0) return;
    const m = MISSIONS[Math.floor(Math.random() * MISSIONS.length)];
    mission.cur = m; mission.goal = m.n[Math.min(m.n.length - 1, Math.floor(Math.random() * (1 + mission.done / 3)))];
    mission.base = m.abs ? 0 : m.get(); mission.left = m.time;
    banner('お題：' + m.t(mission.goal), `制限時間 ${m.time}秒`); whoosh();
    el.style.display = 'block';
  }
  const m = mission.cur; mission.left -= dt;
  const prog = Math.max(0, Math.floor(m.get() - mission.base));
  if (prog >= mission.goal) {
    mission.combo++; mission.done++;
    const reward = 600 * mission.combo;
    addChaos(reward); banner(pickNow(M_OK), `+${reward}　コンボ ×${mission.combo}`); chime();
    mission.cur = null; mission.wait = 7; el.style.display = 'none'; return;
  }
  if (mission.left <= 0) { mission.combo = 0; banner(pickNow(M_NG), 'コンボが概念に還りました'); mission.cur = null; mission.wait = 9; el.style.display = 'none'; return; }
  el.textContent = `お題：${m.t(mission.goal)}　${Math.min(prog, mission.goal)} / ${mission.goal}　残り${Math.ceil(mission.left)}秒${mission.combo ? '　コンボ×' + mission.combo : ''}`;
}
// stars come back so there is always something to chase
let starReviveT = 30;
setInterval(() => {
  if (state !== 'play') return;
  const s = stars.find((x) => x.got); if (!s) return;
  const r = Math.floor(Math.random() * (N + 1)), q = rr2(-HALF + 20, HALF - 20);
  if (Math.random() < 0.5) s.p.set(q, 1.5, roadCenter(r)); else s.p.set(roadCenter(r), 1.5, q);
  s.got = false;
}, 30000);
