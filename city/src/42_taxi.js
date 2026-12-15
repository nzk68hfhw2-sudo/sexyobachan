// =====================================================================
// TAXI — while you drive a car, people on the pavement hail you. Stop beside one and they get in; take them to the
// place they name before the time is up and they pay the fare: so much a metre, and a tip for every second to spare.
// =====================================================================
import './41_vend.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, CELL, HALF, ROAD, chime, groundY, miniMarks, player, pushOut, roadCenter, scene, snapToRoad, solidAt, toast, whoosh } from './main.js';
import { pickNow, world } from './10_destroy.js';
import { _cp, drive } from './11_cars.js';
import { npcs, say } from './12_npc.js';
import { addChaos, banner } from './13_chaos.js';
import { ACH } from './21_ach.js';
import { fwN, setFwN } from './30_life.js';
import { perk } from './43_shop.js';
import { CLOTHES_SHOPS, GARAGES, HOSPITAL, PIERS, POLICE, STATIONS } from './game/catalog.ts';
import { earn } from './game/progress.ts';
import { game } from './game/state.ts';
import { tr } from './i18n/i18n.ts';
world.taxi = 0; world.taxiBest = 0;
// st: 0 no job, 1 a customer is waiting, 2 a passenger is in the car
export const taxi = { st: 0, t: 7, left: 0, dx: 0, dz: 0, dist: 0, dest: null, streak: 0, cust: null, rider: null, talk: 0, vx: 0, vz: 0, vyaw: 0, vsp: 0, told: false, paid: 0,
  bub: { x: 0, y: 0, z: 0, sc: 1.5 }, beam: null, bar: null, mark: { x: 0, z: 0, c: '#ffe14a', on: false } };
// what they say, each line as [日本語, English]
const HAIL = [['タクシー！', 'Taxi!'], ['乗せてください！', 'Can I get a ride?'], ['こっちです！', 'Over here!']];
const THANKS = [['ありがとう！', 'Thank you!'], ['助かりました', 'That was a great help'], ['いい運転でした', 'Nice driving!']];
const line = (list) => { const p = pickNow(list); return tr(p[0], p[1]); };
/** where a fare can ask to go: the city's named places (read from the catalogue, so a renamed place is renamed here too) */
const PLACES = [...STATIONS, ...CLOTHES_SHOPS, ...GARAGES, HOSPITAL, POLICE, ...PIERS];
const placeName = (p) => tr(p.name[0], p.name[1]);
{
  taxi.beam = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 130, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  taxi.beam.visible = false; scene.add(taxi.beam);
  taxi.bar = document.createElement('div'); taxi.bar.id = 'taxiBar'; $('barCol').append(taxi.bar); // status bars share one column, so they stack
  miniMarks.push(taxi.mark);
}
/** the item of `list` that passes `ok` and is furthest from the player (so nobody sees it being borrowed) */
function farIdle(list, ok) { let best = null, bd = -1; for (const o of list) { if (!ok(o)) continue; const d = Math.hypot(o.x - player.pos.x, o.z - player.pos.z); if (d > bd) { bd = d; best = o; } } return best; }
function taxiPoint(x, z, c) { taxi.beam.position.set(x, 65, z); taxi.beam.material.color.setHex(c); taxi.beam.visible = true; taxi.mark.x = x; taxi.mark.z = z; taxi.mark.c = c === 0xffe14a ? '#ffe14a' : '#ff5ac8'; taxi.mark.on = true; }
function taxiEnd(msg, wait) { taxi.st = 0; taxi.t = wait; taxi.cust = null; taxi.beam.visible = false; taxi.mark.on = false; taxi.bar.style.display = 'none'; taxi.bar.classList.remove('hot'); if (msg) toast(msg); }
/** A customer appears on the pavement of a road ahead of car v. */
export function taxiOffer(v) {
  for (let k = 0; k < 14; k++) {
    const d = 50 + Math.random() * 45, a = v.yaw + (Math.random() - 0.5) * 1.3;
    let [x, z] = snapToRoad(v.x + Math.sin(a) * d, v.z + Math.cos(a) * d);
    // from the middle of the road to the kerb beside it
    const side = (ROAD / 2 + 1.3) * (Math.random() < 0.5 ? 1 : -1);
    if (Math.abs(x - roadCenter(Math.round((x + HALF - ROAD / 2) / CELL))) < 0.01) x += side; else z += side;
    if (Math.abs(x) > HALF - 25 || Math.abs(z) > HALF - 25 || groundY(x, z) < 0.1 || solidAt(x, 1, z, 1) || Math.hypot(x - v.x, z - v.z) < 32) continue;
    const n = farIdle(npcs, (o) => o.st === 0 && o.ty === 0);
    if (!n) return;
    n.ty = 17; n.x = x; n.z = z; n.y = groundY(x, z); n.sc = 1.05; n.sp = 0; n.t = 99; n.fear = 0;
    taxi.cust = n; taxi.st = 1; taxi.left = 60; taxi.talk = 1;
    taxiPoint(x, z, 0xffe14a); taxi.bar.style.display = 'block';
    if (!taxi.told) { taxi.told = true; banner(tr('タクシーのお客さん', 'TAXI FARE'), tr('黄色い光のそばでゆっくり止まると乗ってくる', 'Stop slowly by the yellow light and they will get in')); } else toast(tr('お客さんが待っている（黄色い光）', 'A customer is waiting (yellow light)'));
    return;
  }
}
/** The customer gets into the car and names a place. */
function taxiBoard(v, n) {
  n.ty = 18; taxi.rider = n; taxi.cust = null; // in the car: the resident is off the street until the ride is over (12_npc.js draws nothing for them)
  const far = (p) => Math.hypot(p.at.x - v.x, p.at.z - v.z), ok = PLACES.filter((p) => far(p) > 160 && far(p) < 650 + Math.min(4, taxi.streak) * 60);
  const p = ok.length ? pickNow(ok) : PLACES.reduce((a, b) => (far(b) > far(a) ? b : a));
  const [x, z] = snapToRoad(p.at.x, p.at.z), d = Math.hypot(x - v.x, z - v.z);
  taxi.st = 2; taxi.dest = p; taxi.dx = x; taxi.dz = z; taxi.dist = d; taxi.left = d / 11 + 20; taxi.talk = 5;
  taxiPoint(x, z, 0xff5ac8);
  banner(tr(`行き先：${placeName(p)}`, `To: ${placeName(p)}`), tr(`約 ${Math.round(d)} m　ピンクの光まで（${Math.ceil(taxi.left)} 秒）`, `About ${Math.round(d)} m, to the pink light (${Math.ceil(taxi.left)} s)`)); whoosh();
  say(taxi.bub, tr(`${placeName(p)}までお願いします`, `${placeName(p)}, please`), 3);
}
/** The passenger gets out beside the car and walks on. */
function taxiDrop(text) {
  const n = taxi.rider; taxi.rider = null; if (!n) return;
  _cp.set(taxi.vx + Math.cos(taxi.vyaw) * 2.4, 1, taxi.vz - Math.sin(taxi.vyaw) * 2.4); pushOut(_cp, 0.6);
  n.ty = 0; n.st = 0; n.x = _cp.x; n.z = _cp.z; n.y = groundY(n.x, n.z); n.sp = 1.4; n.t = 2; n.yaw = taxi.vyaw + Math.PI / 2; n.fear = 0;
  if (text) say(n, text, 2.8);
}
export function updateTaxi(dt, t) {
  const v = drive.car;
  if (taxi.st === 0) { if (!v) { taxi.t = Math.max(taxi.t, 3); return; } taxi.t -= dt; if (taxi.t <= 0) { taxi.t = 5; taxiOffer(v); } return; }
  taxi.beam.material.opacity = 0.36 + Math.sin(t * 4) * 0.13; taxi.left -= dt;
  if (v) { taxi.vx = v.x; taxi.vz = v.z; taxi.vyaw = v.yaw; taxi.vsp = Math.abs(drive.v); taxi.bub.x = v.x; taxi.bub.y = v.y + 0.5; taxi.bub.z = v.z; }
  if (taxi.st === 1) {
    const n = taxi.cust;
    if (n.ty !== 17 || n.st !== 0) { if (n.ty === 17) n.ty = 0; taxiEnd(tr('お客さんはいなくなった', 'The customer has gone'), 5); return; }
    if (taxi.left <= 0) { n.ty = 0; n.sp = 1.4; n.t = 1; taxiEnd(tr('お客さんは歩いて行った', 'The customer walked off'), 8); return; }
    const d = Math.hypot(player.pos.x - n.x, player.pos.z - n.z);
    taxi.talk -= dt; if (taxi.talk <= 0 && d < 60) { taxi.talk = 4 + Math.random() * 3; say(n, line(HAIL), 2.6); }
    if (v && d < 9 && taxi.vsp < 10) { taxiBoard(v, n); return; }
    taxi.bar.textContent = v ? tr(`タクシー：お客さんまで ${Math.round(d)} m（そばでゆっくり止まる）`, `Taxi: customer ${Math.round(d)} m away (stop slowly beside them)`) : tr('タクシー：お客さんが待っている（車に戻ろう）', 'Taxi: a customer is waiting (get back in the car)');
    return;
  }
  if (!v) { taxi.streak = 0; taxiDrop(null); taxiEnd(tr('お客さんは降りていった', 'Your passenger got out'), 6); return; }
  const d = Math.hypot(v.x - taxi.dx, v.z - taxi.dz);
  if (d < 12 && taxi.vsp < 12) { // there, and slow enough to open the door
    const k = ++taxi.streak; world.taxi++; if (k > world.taxiBest) world.taxiBest = k;
    const pay = Math.round((200 + taxi.dist * 1.5 + Math.max(0, taxi.left) * 6) * Math.min(1.5, 1 + (k - 1) * 0.1) * perk.tax);
    taxi.paid = pay; earn(game.prog, pay); addChaos(150, null, true); chime(); setFwN(Math.max(fwN, 2));
    taxiDrop(line(THANKS));
    banner(tr(`到着：${placeName(taxi.dest)}`, `Arrived: ${placeName(taxi.dest)}`), tr(`運賃 ¥${pay.toLocaleString()}${k > 1 ? `（${k} 人連続）` : ''}`, `Fare ¥${pay.toLocaleString()}${k > 1 ? ` (${k} in a row)` : ''}`));
    taxiEnd(null, 4); return;
  }
  if (taxi.left <= 0) { taxi.streak = 0; taxiDrop(tr('ここで降ります', 'I will get out here')); taxiEnd(tr('時間切れ：運賃はもらえなかった', 'Too late: no fare this time'), 6); return; }
  taxi.bar.textContent = tr(`タクシー：あと ${Math.round(d)} m ・ ${Math.ceil(taxi.left)} 秒 ・ ${placeName(taxi.dest)}`, `Taxi: ${Math.round(d)} m ・ ${Math.ceil(taxi.left)} s ・ ${placeName(taxi.dest)}`) + (d < 12 ? tr('（止まる）', ' (stop)') : ''); // numbers first: phones cut the end off
  taxi.bar.classList.toggle('hot', taxi.left < 8);
}
ACH.push(['tx1', ['初めてのお客さん', 'First fare'], ['タクシーで客を1人送り届ける', 'Deliver a taxi passenger'], () => world.taxi >= 1], ['tx2', ['人気ドライバー', 'Popular driver'], ['客を合計10人送り届ける', 'Deliver 10 passengers in total'], () => world.taxi >= 10], ['tx3', ['連続送迎', 'On a roll'], ['客を5人連続で送り届ける', 'Deliver 5 passengers in a row'], () => world.taxiBest >= 5]);
