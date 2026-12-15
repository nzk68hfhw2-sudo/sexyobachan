// =====================================================================
// PATROL CARS — at three wanted stars and up, police cars come for you along the roads.
// On foot they stop you for questioning (you fly). In a car they ram you. The tank flattens them.
// =====================================================================
import './44_neon.js'; // load order: the previous file first
import * as THREE from 'three';
import { actx, groundY, miniMarks, player, pushOut, scene, sfxOut, snapToRoad, spark, state, toast } from './main.js';
import { debrisBurst, pickNow, rumble, setShake, shake, world } from './10_destroy.js';
import { _cp, drive } from './11_cars.js';
import { say } from './12_npc.js';
import { addChaos, banner } from './13_chaos.js';
import { ufo } from './18_ufo.js';
import { ACH } from './21_ach.js';
import { tank } from './29_tank.js';
import { copTarget } from './53_wanted.js';
import { route } from './nav/route.ts';
world.patrolKill = 0; world.shokushitsu = 0;
const PATROL_N = 6;
export const patrols = [];
const PATROL_TALK = ['止まりなさい（概念）', '前の人、止まりなさい。後ろの人も', 'サイレンは口で言っています。ウー', '免許を見せなさい。なければ描きなさい', '逃げても無駄です。概念なので', 'そこの人間、たぶん人間、止まりなさい'];
const PATROL_Q = ['好きな食べ物', '昨日の夢', 'いま何時か', '座右の銘', '最後に泣いた日', 'ソーセージとの関係'];
const patRed = new THREE.MeshBasicMaterial({ color: 0xff2020 }), patBlue = new THREE.MeshBasicMaterial({ color: 0x2060ff });
let patSpawnT = 3, patSirenT = 0, patSirenK = 0;
{
  const white = new THREE.MeshLambertMaterial({ color: 0xf2f4ff }), black = new THREE.MeshLambertMaterial({ color: 0x14161c });
  const bodyG = new THREE.BoxGeometry(2, 0.75, 4.3), cabG = new THREE.BoxGeometry(1.75, 0.65, 2.2), noseG = new THREE.BoxGeometry(2.02, 0.4, 1.3), barG = new THREE.BoxGeometry(0.62, 0.28, 0.4);
  for (let i = 0; i < PATROL_N; i++) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(bodyG, white); b.position.y = 0.65; const c = new THREE.Mesh(cabG, black); c.position.set(0, 1.3, -0.2); const n = new THREE.Mesh(noseG, black); n.position.set(0, 0.62, 1.52);
    const r = new THREE.Mesh(barG, patRed); r.position.set(-0.36, 1.78, -0.2); const u = new THREE.Mesh(barG, patBlue); u.position.set(0.36, 1.78, -0.2);
    g.add(b, c, n, r, u); g.visible = false; scene.add(g);
    const p = { i, on: false, x: 0, y: 0, z: 0, yaw: 0, v: 0, hp: 0, back: 0, talk: 0, cd: 0, navT: 0, ax: 0, az: 0, sc: 1.1, grp: g, mark: { x: 0, z: 0, c: '#5a8cff', on: false } };
    patrols.push(p); miniMarks.push(p.mark);
  }
}
function sirenBlip() {
  if (!actx) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(patSirenK++ % 2 ? 560 : 740, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
  o.connect(g); g.connect(sfxOut()); o.start(t); o.stop(t + 0.36);
}
export function patrolSpawn(p) {
  const a = Math.random() * 6.283, d = 70 + Math.random() * 25;
  const [x, z] = snapToRoad(player.pos.x + Math.sin(a) * d, player.pos.z + Math.cos(a) * d);
  if (Math.hypot(x - player.pos.x, z - player.pos.z) < 45) return;
  p.on = true; p.x = x; p.z = z; p.y = 0; p.yaw = Math.atan2(player.pos.x - x, player.pos.z - z); p.v = 8; p.hp = 12; p.back = 0; p.talk = 1 + Math.random() * 3; p.cd = 0; p.navT = 0;
  p.grp.visible = true; p.mark.on = true;
  if (!world.patrolSeen) { world.patrolSeen = true; banner('パトカー（概念）が出動', '道路を走って来ます。撃つか、逃げるか、戦車で轢く'); }
}
function patrolGone(p, boom) {
  if (!p.on) return;
  p.on = false; p.grp.visible = false; p.mark.on = false;
  _cp.set(p.x, 1.2, p.z);
  if (boom) { spark(_cp, 7, 0x5a8cff, 0.45); spark(_cp, 4, 0xffffff, 0.3); debrisBurst(p.x, 1, p.z, 8, 1.2, 2); world.patrolKill++; addChaos(400, pickNow(['パトカー（概念）が、概念に還った', '公務執行妨害（概念）', '税金が、爆発しました'])); rumble(0.4); }
  else spark(_cp, 3, 0x5a8cff, 0.3);
  patSpawnT = Math.max(patSpawnT, 4);
}
export function hitPatrol(q, dmg) {
  for (const p of patrols) {
    if (!p.on || Math.abs(q.x - p.x) > 2.5 || Math.abs(q.z - p.z) > 2.5 || q.y > p.y + 2.3 || q.y < p.y - 0.2) continue;
    p.hp -= Math.max(1, dmg); spark(q, 1.5, 0x9ab8ff, 0.2); if (p.hp <= 0) patrolGone(p, true);
    return true;
  }
  return false;
}
export function patrolBlast(x, y, z, R) { for (const p of patrols) if (p.on && Math.hypot(p.x - x, p.z - z) < R + 2.5 && Math.abs(p.y - y) < R + 3) patrolGone(p, true); }
/** Where a patrol car steers: the next corner of the way along the roads to (tx, tz), or the target itself once it is on the same stretch and close. */
function patrolAim(p, tx, tz) {
  const pts = route({ x: p.x, z: p.z }, { x: tx, z: tz });
  for (const q of pts) if (Math.hypot(q.x - p.x, q.z - p.z) > 5) { p.ax = q.x; p.az = q.z; return; }
  p.ax = tx; p.az = tz;
}
export function updatePatrol(dt, t) {
  const w = Math.min(6, Math.floor(world.heat || 0)), want = state !== 'play' ? 0 : w >= 6 ? 6 : w === 5 ? 4 : w === 4 ? 2 : w === 3 ? 1 : 0;
  let act = 0, near = 1e9; for (const p of patrols) if (p.on) act++;
  patSpawnT -= dt;
  if (act < want && patSpawnT <= 0) { patSpawnT = 2.5; const p = patrols.find((o) => !o.on); if (p) patrolSpawn(p); }
  const flash = Math.floor(t * 6) % 2 === 0; patRed.color.setHex(flash ? 0xff2020 : 0x400808); patBlue.color.setHex(flash ? 0x081040 : 0x2060ff);
  const px = player.pos.x, pz = player.pos.z, inCar = !!drive.car, tg = copTarget(), tx = tg ? tg.x : tank.ride ? tank.x : px, tz = tg ? tg.z : tank.ride ? tank.z : pz; // searching: they drive to where the player was last seen
  for (const p of patrols) {
    if (!p.on) continue;
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); if (d < near) near = d;
    if (want === 0 && d > 40 || d > 190) { patrolGone(p, false); continue; } // the heat is off: they lose interest once out of sight
    if (p.back > 0) { p.back -= dt; p.v += (-9 - p.v) * Math.min(1, dt * 5); }
    else {
      p.navT -= dt; if (p.navT <= 0) { p.navT = 0.3; patrolAim(p, tx, tz); }
      let dy = Math.atan2(p.ax - p.x, p.az - p.z) - p.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.yaw += Math.max(-3.2 * dt, Math.min(3.2 * dt, dy));
      const top = (inCar || tank.ride || ufo.ride ? 30 : 19) * (Math.abs(dy) > 1 ? 0.35 : 1); p.v += (top - p.v) * Math.min(1, dt * 1.6);
    }
    _cp.set(p.x + Math.sin(p.yaw) * p.v * dt, 0, p.z + Math.cos(p.yaw) * p.v * dt); pushOut(_cp, 1.7); // buildings are solid to them
    p.x = _cp.x; p.z = _cp.z; p.y = groundY(p.x, p.z);
    p.grp.position.set(p.x, p.y + Math.abs(Math.sin(t * 9 + p.i)) * 0.06, p.z); p.grp.rotation.set(0, p.yaw, Math.sin(t * 5 + p.i) * 0.03); p.mark.x = p.x; p.mark.z = p.z;
    p.talk -= dt; if (p.talk <= 0 && d < 55) { p.talk = 5 + Math.random() * 5; say(p, pickNow(PATROL_TALK), 2.6); }
    if (p.cd > 0) { p.cd -= dt; continue; }
    if (d < 3.4 && !(tg && tg.search) && Math.abs((tank.ride ? tank.y : player.pos.y) - p.y) < 3.2) {
      if (tank.ride) { patrolGone(p, true); toast('概念を、物理で轢いた'); continue; }
      setShake(Math.max(shake, 0.45)); world.heat = Math.max(0, world.heat - (inCar ? 0.5 : 1)); p.cd = 1.5; p.back = 1.3;
      if (inCar) { drive.v *= 0.3; drive.vy = 9; toast('追突されました（概念に）'); }
      else if (!ufo.ride) {
        world.shokushitsu++; player.vel.x += Math.sin(p.yaw) * 14; player.vel.z += Math.cos(p.yaw) * 14; player.vy = 15; player.onGround = false;
        banner('職務質問', `内容：${pickNow(PATROL_Q)}（答える前に飛びました）`); patrolGone(p, false); // satisfied, it leaves
      }
    }
  }
  if (act && near < 75) { patSirenT -= dt; if (patSirenT <= 0) { patSirenT = 0.42; sirenBlip(); } }
}
ACH.push(['pc1', '公務執行妨害（概念）', 'パトカー（概念）を1台、概念に還す', () => world.patrolKill >= 1], ['pc2', '税金の無駄づかい', 'パトカー（概念）を合計10台、概念に還す', () => world.patrolKill >= 10], ['pc3', 'よく止められる人', '職務質問を5回うける', () => world.shokushitsu >= 5]);
