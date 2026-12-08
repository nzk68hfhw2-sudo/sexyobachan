// =====================================================================
// SAUSAGE GUN — the ammunition is alive and has opinions
// =====================================================================
import './26_giant.js'; // load order: the previous file first
import { GUNS, player, spark, toast } from './main.js';
import { blast, pickNow, rectAt, setShake, shake, world } from './10_destroy.js';
import { _cp } from './11_cars.js';
import { boing, say } from './12_npc.js';
import { addChaos } from './13_chaos.js';
import { buildGunMesh } from './16_weapons2.js';
import { sausages } from './19_sausage.js';
import { ACH } from './21_ach.js';
world.sgShot = 0;
const SGUN_LINES = ['発射されました（同意なし）', 'いってきます', '弾の気持ちを考えたことは', '直線は苦手です', '着弾したら起こして', '労災おりますか', '銃口、あったかかった'];
const SGUN_HIT = ['着弾しました（本人談）', 'ビルは固い', 'ただいま', '焼き目がつきました', '今のは事故です', '皮がパリッとした'];
function launchSausage(mz, dir) {
  let best = null, bd = -1;
  for (const s of sausages) { // borrow the farthest one that is not busy
    if (s.st !== 0 && s.st !== 2) continue;
    const d = Math.hypot(s.x - player.pos.x, s.z - player.pos.z); if (d > bd) { bd = d; best = s; }
  }
  if (!best) { toast('ソーセージが品切れです（全部飛んでる）'); return; }
  const s = best; s.st = 1; s.shot = 6; s.g = 0;
  s.x = mz.x + dir.x * 2.6; s.y = Math.max(0.4, mz.y - 1 + dir.y * 2.6); s.z = mz.z + dir.z * 2.6;
  s.vx = dir.x * 58; s.vy = dir.y * 58 + 4; s.vz = dir.z * 58; s.yaw = Math.atan2(dir.x, dir.z); s.wx = 17;
  world.sgShot++; addChaos(15); if (Math.random() < 0.45) say(s, pickNow(SGUN_LINES), 2);
  boing(); setShake(Math.max(shake, 0.12));
}
export function sgShell(s, dt) { // called while a fired sausage is in the air
  s.shot -= dt;
  const hr = s.y > 0.5 ? rectAt(s.x, s.y + 0.8, s.z, 0.6) : null;
  if (!hr && !(s.y <= 0.25 && s.vy < 0)) return;
  s.shot = 0;
  const y = Math.max(1, s.y);
  _cp.set(s.x, y, s.z); spark(_cp, 7, 0xff9a7a, 0.45); spark(_cp, 3.5, 0xfff0d0, 0.3);
  blast(s.x, y, s.z, 9, 70);
  if (hr) { s.vx *= -0.3; s.vz *= -0.3; s.x += s.vx * dt * 2; s.z += s.vz * dt * 2; }
  s.vy = Math.max(s.vy, 7 + Math.random() * 6);
  if (Math.random() < 0.6) say(s, pickNow(SGUN_HIT), 2.2);
}
{
  const g = { n: 'ソーセージ銃', rate: 0.26, auto: true, speed: 1, spread: 0, pel: 1, snd: [150, 0.22, 0.35], c: 0xff8a6a, dmg: 0,
    parts: [[.17, .17, .72, 0, .1, .22, 0xd9694a], [.21, .21, .07, 0, .1, .6, 0xffd0b0], [.21, .21, .07, 0, .1, -.14, 0xffd0b0], [.05, .14, .06, 0, -.05, .0, 1]], muz: .66,
    shoot(mz, dir) { launchSausage(mz, dir); } };
  buildGunMesh(g); GUNS.push(g);
}
ACH.push(['sg3', '腸詰め弾道学', 'ソーセージ銃で20本うつ', () => world.sgShot >= 20]);
