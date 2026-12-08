// =====================================================================
// DENPA TAXI — while you drive (a car or the tank), residents hail you and ask to be taken
// to places that do not exist. Pull up slowly, then get to the pink light before they lose patience.
// =====================================================================
import './41_vend.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, HALF, chime, groundY, isTouch, miniMarks, player, scene, snapToRoad, solidAt, toast, whoosh } from './main.js';
import { pickNow, rr2, world } from './10_destroy.js';
import { drive } from './11_cars.js';
import { flingNpc, npcs, say, spawnNpc } from './12_npc.js';
import { NEWS, addChaos, banner } from './13_chaos.js';
import { ACH } from './21_ach.js';
import { tank } from './29_tank.js';
import { fwN, setFwN } from './30_life.js';
import { farIdle } from './41_vend.js';
import { perk } from './43_shop.js';
world.taxi = 0; world.taxiBest = 0;
export const taxi = { st: 0, t: 7, left: 0, dx: 0, dz: 0, fare: 0, dest: '', streak: 0, cust: null, talk: 0, vx: 0, vz: 0, vyaw: 0, vsp: 0, told: false,
  bub: { x: 0, y: 0, z: 0, sc: 1.5 }, beam: null, bar: null, mark: { x: 0, z: 0, c: '#ffe14a', on: false } };
const TAXI_HAIL = ['タクシー！（それは何でもいい）', 'のせてー！', '急いでます（理由はない）', 'こっちこっち！', '止まって！ゆっくり止まって！'];
const TAXI_IN = ['お願いします。屋根で大丈夫です', '急いでください。急いでません', 'メーターは気持ちでお願いします', 'どこでもいいです（よくない）'];
const TAXI_TALK = ['運転手さん、前、見えてます？', 'ここ、さっきも通りましたよね（通ってない）', 'シートベルトって、概念ですか', '窓あけていいですか（屋根です）', 'あのビル、さっきまで建ってましたよね', '酔いました（乗る前から）', '運転、お上手ですね（震え声）', '領収書の宛名は「虚無」で'];
const TAXI_OUT = ['ここです！（ここではない）', 'ありがとうございました（飛びながら）', 'お釣りはいりません（払ってない）', '着いた。着いてしまった'];
const TAXI_DEST = ['来世', '部長のいないところ', '実家（概念）', 'とにかく遠く', '昨日', 'ソーセージの国', '締切の向こう側', 'コンビニ（3軒目）', '海（気分）', '会社（行きたくない）', '月（日帰り）', '自分探しの終点'];
{
  taxi.beam = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 130, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  taxi.beam.visible = false; scene.add(taxi.beam);
  taxi.bar = document.createElement('div'); taxi.bar.id = 'taxiBar'; ($('bigBar') || $('bossBar')).after(taxi.bar);
  miniMarks.push(taxi.mark);
  if (!isTouch) { // desktop: every status bar shares one column, so they stack instead of sitting at fixed heights
    const col = document.createElement('div'); col.id = 'barCol'; $('bossBar').before(col);
    for (const id of ['taxiBar', 'bossBar', 'dayBar', 'dlBar', 'bigBar']) { const e = $(id); if (e) col.append(e); }
  }
}
const taxiVeh = () => (drive.car ? drive.car : tank.ride ? tank : null);
function taxiPoint(x, z, c) { taxi.beam.position.set(x, 65, z); taxi.beam.material.color.setHex(c); taxi.beam.visible = true; taxi.mark.x = x; taxi.mark.z = z; taxi.mark.c = c === 0xffe14a ? '#ffe14a' : '#ff5ac8'; taxi.mark.on = true; }
function taxiEnd(msg, wait) { taxi.st = 0; taxi.t = wait; taxi.cust = null; taxi.beam.visible = false; taxi.mark.on = false; taxi.bar.style.display = 'none'; taxi.bar.classList.remove('hot'); if (msg) toast(msg); }
export function taxiOffer(v) {
  for (let k = 0; k < 10; k++) { // somewhere on a road ahead
    const d = 50 + Math.random() * 45, a = v.yaw + (Math.random() - 0.5) * 1.3;
    const [x, z] = snapToRoad(v.x + Math.sin(a) * d, v.z + Math.cos(a) * d);
    if (Math.abs(x) > HALF - 25 || Math.abs(z) > HALF - 25 || solidAt(x, 1, z, 1) || Math.hypot(x - v.x, z - v.z) < 32) continue;
    const n = farIdle(npcs, (o) => o.st === 0 && !o.fan && o.ty !== 12 && o.ty !== 4 && o.ty !== 5);
    if (!n) return;
    n.ty = 17; n.x = x; n.z = z; n.y = groundY(x, z); n.sc = 1.05; n.sp = 0; n.t = 99; n.hs = 0; n.hz = 1;
    taxi.cust = n; taxi.st = 1; taxi.left = 55; taxi.talk = 1;
    taxiPoint(x, z, 0xffe14a); taxi.bar.style.display = 'block';
    if (!taxi.told) { taxi.told = true; banner('お客さんです', '黄色い光の所へ。ゆっくり近づくと、勝手に乗ってきます'); } else toast('お客さんです（黄色い光）');
    return;
  }
}
function taxiBoard(v, n) {
  spawnNpc(n, false); // off the street: they are on the roof now
  let x = v.x, z = v.z, d = 0;
  for (let k = 0; k < 14; k++) {
    const a = Math.random() * 6.283, r = 190 + Math.random() * 230 + Math.min(4, taxi.streak) * 25;
    const q = snapToRoad(Math.max(-HALF + 40, Math.min(HALF - 40, v.x + Math.sin(a) * r)), Math.max(-HALF + 40, Math.min(HALF - 40, v.z + Math.cos(a) * r)));
    const dd = Math.hypot(q[0] - v.x, q[1] - v.z);
    if (dd > d) { d = dd; x = q[0]; z = q[1]; if (dd > 170) break; }
  }
  taxi.st = 2; taxi.cust = null; taxi.dx = x; taxi.dz = z; taxi.left = d / 12 + 15; taxi.fare = 300 + d * 2.2; taxi.dest = pickNow(TAXI_DEST); taxi.talk = 4;
  taxiPoint(x, z, 0xff5ac8);
  banner(`行き先：「${taxi.dest}」`, `約 ${Math.round(d)} m 先、ピンクの光まで（${Math.ceil(taxi.left)} 秒）`); whoosh();
  say(taxi.bub, pickNow(TAXI_IN), 3);
}
function taxiDrop(line) { // the passenger gets off the only way anyone gets off anything here
  const n = farIdle(npcs, (o) => o.st === 0 && !o.fan && o.ty !== 12 && o.ty !== 17);
  if (!n) return;
  n.x = taxi.vx; n.y = 1.6; n.z = taxi.vz; n.ty = 0; n.sp = 1.4; n.sc = 1.05;
  world.quiet = true; flingNpc(n, Math.sin(taxi.vyaw) * (6 + taxi.vsp * 0.5) + rr2(-3, 3), 9, Math.cos(taxi.vyaw) * (6 + taxi.vsp * 0.5) + rr2(-3, 3)); world.quiet = false;
  say(n, line, 2.8);
}
export function updateTaxi(dt, t) {
  const v = taxiVeh();
  if (taxi.st === 0) { if (!v) { taxi.t = Math.max(taxi.t, 3); return; } taxi.t -= dt; if (taxi.t <= 0) { taxi.t = 5; taxiOffer(v); } return; }
  taxi.beam.material.opacity = 0.36 + Math.sin(t * 4) * 0.13; taxi.left -= dt;
  if (v) { taxi.vx = v.x; taxi.vz = v.z; taxi.vyaw = v.yaw; taxi.vsp = drive.car ? Math.abs(drive.v) : Math.abs(tank.v); taxi.bub.x = v.x; taxi.bub.y = v.y + (drive.car ? 0.5 : 1.8); taxi.bub.z = v.z; }
  if (taxi.st === 1) {
    const n = taxi.cust;
    if (n.ty !== 17 || n.st !== 0) { taxiEnd('お客さんが、いなくなった（飛んだか、気が変わった）', 5); return; }
    if (taxi.left <= 0) { n.ty = 0; n.sp = 1.4; n.t = 1; taxiEnd('お客さんは、歩いて帰りました', 8); return; }
    const d = Math.hypot(player.pos.x - n.x, player.pos.z - n.z);
    taxi.talk -= dt; if (taxi.talk <= 0 && d < 60) { taxi.talk = 4 + Math.random() * 3; say(n, pickNow(TAXI_HAIL), 2.6); }
    if (v && d < 9 && taxi.vsp < 12) { taxiBoard(v, n); return; }
    taxi.bar.textContent = v ? `電波タクシー：お客さんまで ${Math.round(d)} m（ゆっくり近づく）` : '電波タクシー：お客さんが待っています（乗り物に戻る）';
    return;
  }
  if (!v) { taxi.streak = 0; taxiDrop('置いていかれた……'); taxiEnd('客を置いて降りた（連続記録は、概念に還りました）', 6); return; }
  const d = Math.hypot(v.x - taxi.dx, v.z - taxi.dz);
  if (d < 12) {
    const k = ++taxi.streak; world.taxi++; if (k > world.taxiBest) world.taxiBest = k;
    const pay = Math.round((taxi.fare + Math.max(0, taxi.left) * 12) * (1 + (k - 1) * 0.25) * perk.tax);
    taxiDrop(pickNow(TAXI_OUT)); addChaos(pay); chime(); setFwN(Math.max(fwN, 2));
    banner(`到着：「${taxi.dest}」`, `運賃 +${pay}（${k} 人連続）お客さんは飛び降りました`);
    taxiEnd(null, 4); return;
  }
  if (taxi.left <= 0) { taxi.streak = 0; taxiDrop('もういいです！！降ります！！'); taxiEnd('時間切れ。お客さんは怒って飛び降りた', 6); return; }
  taxi.talk -= dt; if (taxi.talk <= 0) { taxi.talk = 5 + Math.random() * 4; say(taxi.bub, pickNow(TAXI_TALK), 3); }
  taxi.bar.textContent = `タクシー：あと ${Math.round(d)} m ・ ${Math.ceil(taxi.left)} 秒 ・「${taxi.dest}」行き${taxi.streak ? ` ・ ${taxi.streak} 人連続` : ''}`; // numbers first: phones cut the end off
  taxi.bar.classList.toggle('hot', taxi.left < 8);
}
ACH.push(['tx1', '初乗り', '電波タクシーで客を1人送り届ける', () => world.taxi >= 1], ['tx2', '個人タクシー（無免許）', '客を合計10人送り届ける', () => world.taxi >= 10], ['tx3', '指名が入る', '客を5人連続で送り届ける', () => world.taxiBest >= 5]);
NEWS.push('【交通】屋根に客を乗せるタクシーが人気。「風が直接くる」', '【経済】タクシーの行き先、1位は「部長のいないところ」', '【交通】戦車のタクシーに乗客「乗り心地は、戦車」');
