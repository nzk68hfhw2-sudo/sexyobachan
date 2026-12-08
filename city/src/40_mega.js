// =====================================================================
// THE MEGAPHONE — shout at residents and they join you (pink jacket, arms up). With nobody left to
// convince, shout at a building and the whole fan club throws itself at it.
// =====================================================================
import './39_queue.js'; // load order: the previous file first
import * as THREE from 'three';
import { GUNS, player, spark, toast, whoosh } from './main.js';
import { blast, pickNow, setShake, shake, world } from './10_destroy.js';
import { _nc, _p, flingNpc, npcTorso, npcs, say, setNpcColorDirty } from './12_npc.js';
import { EVENTS, NEWS, addChaos } from './13_chaos.js';
import { aimTarget } from './14_missions.js';
import { buildGunMesh } from './16_weapons2.js';
import { ACH } from './21_ach.js';
import { denpaSay } from './32_voice.js';
import { perk } from './43_shop.js';
world.fans = 0; world.fanMax = 0; world.fanCharge = 0; world.fanHit = 0;
const fanCap = () => 40 + perk.fan;
const FAN_JOIN = ['ついていきます！（どこへ？）', '賛成です（内容は聞いてない）', '感動しました（声量に）', '一生ついていく（3分）', '入会します。会費は？', '目が覚めました（寝てない）'];
const FAN_GO = ['うおおおお（理由は不明）', 'お先に失礼しまーす！', 'これが民意だー！', '言われたのでー！', 'ビルさん、失礼します！'];
const FAN_IDLE = ['万歳！（何に？）', '次の指示をください', '会費は払いました（誰に？）', '支持します。理由は後で考える', 'ピンク、似合ってますか', 'われわれは、なんの集まりですか'];
const MEGA_SLOGANS = ['みなさーん！！', 'ご清聴、ありがとうございます！', '特に言いたいことは、ありません！', '本日は、お日柄もよく！', 'わたしが、わたしです！'];
const _mt = new THREE.Vector3();
let fanT = 0, fanTalk = 5;
export function recruit(n) {
  if (n.fan || n.st !== 0 || n.ty === 12) return false;
  n.fan = true; n.ty = 7; n.sp = 7 + Math.random() * 2;
  const a = Math.random() * 6.283, d = 2.2 + Math.random() * 4.8; n.fx = Math.cos(a) * d; n.fz = Math.sin(a) * d;
  _nc.setHex(0xff3d8a); npcTorso.setColorAt(n.i, _nc); setNpcColorDirty(true);
  return true;
}
export function countFans() { let k = 0; for (const n of npcs) if (n.fan) k++; world.fans = k; if (k > world.fanMax) world.fanMax = k; return k; }
export function megaphone(mz, dir) {
  const px = player.pos.x, pz = player.pos.z, hl = Math.hypot(dir.x, dir.z) || 1, ux = dir.x / hl, uz = dir.z / hl;
  _p.set(mz.x + dir.x * 2, mz.y + dir.y * 2, mz.z + dir.z * 2); spark(_p, 3.5, 0xff3d8a, 0.25);
  const have = countFans(); let got = 0, first = null;
  for (const n of npcs) { // everyone in the cone in front of you
    if (have + got >= fanCap()) break;
    if (n.fan || n.st !== 0 || n.ty === 12) continue;
    const dx = n.x - px, dz = n.z - pz, d = Math.hypot(dx, dz);
    if (d > 28 || (d > 3 && (dx * ux + dz * uz) / d < 0.5)) continue;
    if (recruit(n)) { got++; if (!first) first = n; }
  }
  if (got) {
    say(first, pickNow(FAN_JOIN), 2.6); denpaSay(pickNow(MEGA_SLOGANS), true);
    addChaos(40 * got, `支持者 +${got}（合計 ${countFans()} 人）ビルに向けて叫ぶと突撃`); return;
  }
  if (have >= 3) { aimTarget(_mt); fanCharge(_mt); return; }
  toast(have ? `支持者があと ${3 - have} 人いれば突撃できる（住人に向けて叫ぶ）` : 'だれも聞いていない（住人に向けて叫ぶ）');
}
export function fanCharge(tg) {
  let k = 0; const g = world.grav;
  world.quiet = true;
  for (const n of npcs) {
    if (!n.fan || n.st !== 0) continue;
    const dx = tg.x - n.x, dz = tg.z - n.z, dy = tg.y - n.y - 0.6, d = Math.hypot(dx, dz);
    if (d > 130) continue;
    const T = Math.max(0.6, Math.min(2.4, d / 36)) + k * 0.015;
    flingNpc(n, dx / T, (dy + 0.5 * g * T * T) / T, dz / T); n.bullet = true; n.fanShot = true; n.b = 0;
    if (k < 3) say(n, pickNow(FAN_GO), 2.2);
    if (++k >= 24) break;
  }
  world.quiet = false;
  if (!k) { toast('支持者がまだ起き上がっていない'); return; }
  world.fanCharge++; setShake(Math.max(shake, 0.45)); whoosh(); denpaSay('突撃ー！', true);
  addChaos(150 + 25 * k, `突撃ー！！（支持者 ${k} 人が飛んでいきました）`);
}
export function fanLand(n, gy) { // a fan who missed everything still arrives with some force
  if (Math.hypot(n.x - player.pos.x, n.z - player.pos.z) < 9) return;
  _p.set(n.x, gy + 0.6, n.z); spark(_p, 3, 0xff3d8a, 0.3); blast(n.x, gy + 0.6, n.z, 4.5, 35, true);
}
export function updateFans(dt) {
  fanT -= dt; if (fanT > 0) return; fanT = 0.4;
  const k = countFans(); if (!k) return;
  fanTalk -= 0.4;
  if (fanTalk <= 0) { fanTalk = 5 + Math.random() * 5; let m = Math.floor(Math.random() * k); for (const n of npcs) { if (!n.fan) continue; if (m-- === 0) { if (n.st === 0) say(n, pickNow(FAN_IDLE), 2.6); break; } } }
}
{
  const g = { n: '拡声器', rate: 0.6, auto: false, speed: 1, spread: 0, pel: 1, snd: [240, 0.35, 0.5], c: 0xff3d8a, dmg: 0,
    parts: [[.1, .1, .28, 0, .08, .1, 0xf2f2f2], [.2, .2, .14, 0, .08, .34, 0xff3d8a], [.3, .3, .08, 0, .08, .46, 0xff3d8a], [.05, .14, .06, 0, -.05, .06, 1]], muz: .55,
    shoot(mz, dir) { megaphone(mz, dir); } };
  buildGunMesh(g); GUNS.push(g);
}
EVENTS.push({ n: 'あなたの人気が、理由なく急上昇', s: '近くの住人が全員、支持者になります（公約は不要）', d: 8,
  on() { let k = countFans(), got = 0; for (const n of npcs) { if (k + got >= fanCap()) break; if (Math.hypot(n.x - player.pos.x, n.z - player.pos.z) < 45 && recruit(n)) got++; } countFans(); if (got) toast(`支持者 +${got}（拡声器でビルを狙うと突撃します）`); }, off() {} });
ACH.push(['mg1', 'カリスマ（偽）', '支持者を同時に10人あつめる', () => world.fanMax >= 10], ['mg2', '国民的人気（町内）', '支持者を同時に30人あつめる', () => world.fanMax >= 30], ['mg3', '民意の物理', '支持者をビルに20回ぶつける', () => world.fanHit >= 20]);
NEWS.push('【政治】拡声器を持った人物に住人がぞろぞろ。公約は「特にない」', '【事件】支持者の集団、ビルに突撃。「言われたので」と全員が供述', '【流行】ピンクの上着が品薄。着ると誰かについていきたくなる');
