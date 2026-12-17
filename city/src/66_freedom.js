// =====================================================================
// FREEDOM — more ways to spend time in the city: the car dealer and a garage of several cars, the view from the eyes on
// foot, the photo mode, sitting on benches and chairs, street stalls, part-time jobs in shops, small errands for residents.
// Everything is used with the same "press E here" spots, menus and talk box as the rest of the game.
// Random numbers: this file has its own (the city's layout hangs on the seeded rand() of main.js).
// =====================================================================
import './64_citylook.js'; // load order: the previous file first
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { $, BLOCK, CELL, HALF, N, ROAD, areaName, blockMin, camPitch, camYaw, camera, chime, groundY, isTouch, joyOn, keys, mapHooks, miniMarks, padIn, player, renderer, scene, solidAt, state, toast, whoosh } from './main.js';
import { drive } from './11_cars.js';
import { npcs, say } from './12_npc.js';
import { banner } from './13_chaos.js';
import { aimCam } from './14_aim.js';
import { healPlayer, hp } from './17_enemies.js';
import { heli } from './18_heli.js';
import { tank } from './29_tank.js';
import { vends } from './41_vend.js';
import { onFrame, onIdle, renderFrame } from './50_gfx.js';
import { benches } from './52_district.js';
import { ride } from './54_rides.js';
import { beacon, beaconMesh, book, chat, closeMenu, openMenu, spots, ui, yen } from './55_story.js';
import { indoor, myCar, parkMyCar } from './56_places.js';
import { carView, setCarType, toggleView } from './60_carmodels.js';
import { extra, fx, seats, shops } from './62_interiors.js';
import { bridge } from './98_bridge.js';
import { CARS, carById } from './game/catalog.ts';
import { Shop, earn, spend } from './game/progress.ts';
import { game, onProgress } from './game/state.ts';
import { settings } from './settings/settings.ts';
import { pavement } from './world/grid.ts';
import { key } from './ui/keys.ts';
import { lang, onLang, tr } from './i18n/i18n.ts';

const L = (p) => p[lang() === 'en' ? 1 : 0];
let seed = 66017; // this file's own numbers
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);
const onFoot = () => !drive.car && !ride.v && !heli.ride && !tank.ride;
const poor = () => toast(tr('お金が足りません', 'Not enough money'));
const css = document.createElement('style'); document.head.appendChild(css);
css.textContent = 'body.photo #hud,body.photo #bubbles,body.photo #app>div{visibility:hidden}body.photo #toast{visibility:visible}#photoUI{position:fixed;inset:0;z-index:30;touch-action:none;user-select:none}#photoUI .pb{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:12px}#photoUI .pb button{min-width:96px;min-height:44px;font-size:14px}#phHelp{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);width:max-content;max-width:94vw;background:rgba(18,13,31,.6);color:#fff;font-size:12px;padding:5px 12px;border-radius:10px;text-align:center;white-space:pre-line}#photoUI.bare .pb,#photoUI.bare #phHelp{display:none}#phFlash{position:absolute;inset:0;background:#fff;opacity:0;transition:opacity .35s;pointer-events:none}';

// ---------- the car dealer: buy a car, keep several, choose which one is yours ----------
// two showrooms; each takes the first pavement of its list that is free (the order is fixed, so the place is the same every time)
const DEALER_AT = [[['カーディーラー プラザ店', 'Car dealer Plaza'], [[9, 11, 1, 0.3], [9, 11, 1, 0.7], [8, 11, 0, 0.5], [9, 12, 0, 0.3]]], [['カーディーラー ハーバー店', 'Car dealer Harbor'], [[5, 17, 0, 0.5], [4, 17, 1, 0.5], [5, 16, 1, 0.4], [6, 17, 2, 0.5]]]];
export const dealers = [];
const busy = (x, z, r) => solidAt(x, 1, z, 1.2) || shops.doors.some((d) => Math.hypot(d.x - x, d.z - z) < r) || spots.some((s) => Math.hypot(s.x - x, s.z - z) < r);
for (const [name, list] of DEALER_AT) {
  for (const [i, j, sd, u] of list) {
    const at = pavement(i, j, sd, u); if (busy(at.x, at.z, 9)) continue;
    const bx = blockMin(i), bz = blockMin(j), park = sd === 0 ? { x: at.x, z: bz - 4.5, yaw: Math.PI / 2 } : sd === 1 ? { x: at.x, z: bz + BLOCK + 4.5, yaw: -Math.PI / 2 } : sd === 2 ? { x: bx - 4.5, z: at.z, yaw: 0 } : { x: bx + BLOCK + 4.5, z: at.z, yaw: Math.PI };
    const d = { name, at, park }; dealers.push(d);
    spots.push({ x: at.x, z: at.z, r: 3.5, when: () => !indoor.room, label: () => L(name), act: () => carMenu(park, true) });
    break;
  }
}
const bar = (v) => '★'.repeat(v) + '☆'.repeat(5 - v);
const rate = (c) => `${tr('速さ', 'Speed')} ${bar(Math.round((c.speed - 0.7) * 10))}　${tr('曲がり', 'Turning')} ${bar(Math.round((c.grip - 0.7) * 10))}　${tr('体当たり', 'Ramming')} ${bar(Math.round((1.3 - c.ram) * 5))}`;
/** put car id in use and park it at `at` ({ x, z, yaw? }: a safehouse's door, or a showroom's kerb) */
function useCar(id, at) {
  if (drive.car === myCar) { toast(tr('マイカーをおりてから乗りかえてください', 'Get out of your car to switch')); return; }
  Shop.useCar(game.prog, id); setCarType(myCar, id); parkMyCar(at);
  if (at.yaw !== undefined) { myCar.x = at.x; myCar.z = at.z; myCar.yaw = at.yaw; }
  chime(); toast(tr(`${L(carById(id).name)}を外に停めました`, `Your ${L(carById(id).name).toLowerCase()} is parked outside`));
}
/** the cars you own (switch), and at a showroom the cars for sale */
export function carMenu(at, shop) {
  openMenu('placeUI', shop ? tr('カーディーラー', 'Car dealer') : tr('乗る車をえらぶ', 'Choose your car'), `${tr('所持金', 'Money')} ${yen(game.prog.money)}　${tr('強化と塗装は車ごとに残ります', 'Each car keeps its own tuning and paint')}`, () => {
    const p = game.prog, out = [tr('持っている車', 'Your cars')];
    for (const c of CARS) if (p.cars.includes(c.id)) out.push({ id: 'use_' + c.id, label: `${L(c.name)}　${rate(c)}`, done: p.car === c.id, right: p.car === c.id ? tr('使用中', 'in use') : tr('乗りかえる', 'switch'), act: () => { if (p.car !== c.id) useCar(c.id, at); } });
    if (shop) {
      out.push(tr('売り物', 'For sale'));
      for (const c of CARS) if (!p.cars.includes(c.id)) out.push({ id: 'buy_' + c.id, label: `${L(c.name)}　${rate(c)}`, right: yen(c.price), act: () => { if (Shop.car(p, c.id) !== 'ok') return poor(); banner(tr('車を買った', 'NEW CAR'), L(c.name)); useCar(c.id, at); } });
    }
    return out;
  });
}
const syncCar = () => setCarType(myCar, game.prog.car);
syncCar(); onProgress(syncCar);

// ---------- sitting: benches in the street, free chairs in a shop ----------
export const sit = { on: null, near: null }; // on: { x, z, y, yaw, b }: the seat in use
const sitSpot = { x: 0, z: 0, r: 1.7, when: () => !!(sit.on || sit.near) && onFoot(), label: () => (sit.on ? tr('立ち上がる', 'Stand up') : tr('すわる', 'Sit down')), act: () => (sit.on ? stand() : sitDown(sit.near)) };
spots.push(sitSpot);
function sitDown(s) {
  if (!s || !onFoot()) return;
  if (s.b) { if (s.b.o) return; s.b.o = player; }
  sit.on = s; player.vel.set(0, 0, 0); player.facing = s.yaw; chat(tr('ひと休み。すわっていると体力が少しずつもどります', 'A short rest: health comes back while you sit'), 2.5);
}
function stand() { if (!sit.on) return; if (sit.on.b && sit.on.b.o === player) sit.on.b.o = null; sit.on = null; }
function findSeat(p) {
  let best = null, bd = 2.2;
  if (indoor.room) { for (const [x, z, f] of seats) { const d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; best = { x, z, y: 0.47, yaw: f > 0 ? Math.PI / 2 : -Math.PI / 2 }; } } return best; }
  for (const b of benches) { const d = Math.abs(b[0] - p.x) + Math.abs(b[1] - p.z); if (d < 3) { const e = Math.hypot(b[0] - p.x, b[1] - p.z); if (e < bd && (!b.o || b.o === player)) { bd = e; best = { x: b[0] - Math.sin(b[2]) * 0.06, z: b[1] - Math.cos(b[2]) * 0.06, y: groundY(b[0], b[1]) + 0.48, yaw: b[2] + Math.PI, b }; } } }
  return best;
}
const moving = () => keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD || keys.ArrowUp || keys.ArrowDown || keys.ArrowLeft || keys.ArrowRight || keys.Space || joyOn() || Math.hypot(padIn.x, padIn.y) > 0.3;
/** the figure on a seat: thighs forward, shins down, arms resting */
function pose(s) {
  const B = player.rig && player.rig.B; player.group.position.set(s.x, s.y - 0.52, s.z); player.group.rotation.y = s.yaw;
  if (!B) return;
  for (const k of ['L', 'R']) { B['th' + k].rotation.set(-1.5, 0, 0); B['sh' + k].rotation.set(1.45, 0, 0); B['ft' + k].rotation.set(0, 0, 0); B['ua' + k].rotation.x = -0.25; B['fa' + k].rotation.x = -0.5; }
  B.hips.position.y = B.hips.userData.rest.y;
}

// ---------- street stalls: like the drink machines, a little food for a little money ----------
// [name, colour of the awning, the menu: [name, price, health, effect (1 speed, 2 slow healing, 3 hover), seconds]]
const STALL = [
  [['たこ焼き屋台', 'Takoyaki stall'], 0xe0452a, [[['たこ焼き', 'Takoyaki'], 300, 35, 0, 0], [['ラムネ', 'Ramune soda'], 150, 10, 1, 40]]],
  [['焼きそば屋台', 'Yakisoba stall'], 0x2f8ad8, [[['焼きそば', 'Yakisoba'], 400, 50, 0, 0], [['焼きとうもろこし', 'Grilled corn'], 250, 25, 2, 40]]],
  [['クレープ屋台', 'Crepe stall'], 0xff8ad0, [[['クレープ', 'Crepe'], 350, 30, 3, 60], [['フルーツジュース', 'Fruit juice'], 200, 15, 1, 40]]],
];
export const stalls = [];
{
  const P = [], box = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z).toNonIndexed(); g.deleteAttribute('uv'); const a = new Float32Array(g.attributes.position.count * 3), q = new THREE.Color(c); for (let i = 0; i < a.length; i += 3) q.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); P.push(g); };
  // the cart (local: the customer stands at +z)
  box(2.2, 0.85, 0.9, 0, 0.1, 0, 0x8a5a3c); box(2.4, 0.06, 1.1, 0, 0.95, 0.05, 0xe8dcc8); box(2.3, 0.1, 1, 0, 0, 0, 0x3a2a20);
  for (const a of [-1.1, 1.1]) for (const b of [-0.4, 0.45]) box(0.07, 1.4, 0.07, a, 1, b, 0x5a3a22);
  box(1.6, 0.12, 0.5, 0, 1.01, -0.15, 0x2a2c33); box(0.9, 0.04, 0.4, 0.2, 1.13, -0.15, 0x9a9aa2);
  for (const a of [-0.75, 0.75]) { box(0.3, 0.38, 0.3, a, 1.9, 0.62, 0xff5a3a); box(0.06, 0.26, 0.06, a, 2.28, 0.62, 0x2a2c33); }
  const body = mergeGeometries(P.splice(0));
  for (let k = 0; k < 6; k++) box(2.7 / 6, 0.08, 1.5, -1.35 + 2.7 / 12 + k * 2.7 / 6, 2.4, 0.05, k & 1 ? 0xffffff : 0xd8d8d8); // the awning, striped (tinted per stall)
  box(2.5, 0.4, 0.04, 0, 2.0, 0.78, 0xffffff); // the cloth across the front
  const top = mergeGeometries(P.splice(0)), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  const MAX = 18, mk = (g) => { const m = new THREE.InstancedMesh(g, mat, MAX); m.count = 0; m.visible = false; m.frustumCulled = false; scene.add(m); return m; };
  stalls.mesh = [mk(body), mk(top)];
  // where: on the pavement of some block, the back to the buildings, the front to the road
  for (let tries = 0; stalls.length < MAX && tries < 400; tries++) {
    const i = 1 + Math.floor(rnd() * 19), j = 1 + Math.floor(rnd() * 19), sd = Math.floor(rnd() * 4), u = 0.15 + rnd() * 0.7, k = Math.floor(rnd() * STALL.length);
    const at = pavement(i, j, sd, u, 3.4), yaw = [Math.PI, 0, -Math.PI / 2, Math.PI / 2][sd];
    if (Math.abs(at.x) > HALF - ROAD || Math.abs(at.z) > HALF - ROAD || solidAt(at.x, 1, at.z, 2.2) || busy(at.x, at.z, 7)) continue;
    if (stalls.some((s) => dist(s, at.x, at.z) < 90) || benches.some((b) => Math.hypot(b[0] - at.x, b[1] - at.z) < 4) || vends.some((v) => v.on && Math.hypot(v.x - at.x, v.z - at.z) < 4)) continue;
    stalls.push({ x: at.x, z: at.z, y: groundY(at.x, at.z), yaw, k, fx: at.x + Math.sin(yaw) * 1.5, fz: at.z + Math.cos(yaw) * 1.5 });
  }
}
let stallNear = null;
const stallSpot = { x: 0, z: 0, r: 2, when: () => !!stallNear && !indoor.room, label: () => tr(`${L(STALL[stallNear.k][0])}：買う`, `${L(STALL[stallNear.k][0])}: buy`), act: () => stallMenu(stallNear) };
spots.push(stallSpot);
const fxName = [0, ['スピードアップ', 'Speed up'], ['じわじわ回復', 'Slow healing'], ['ホバー時間アップ', 'Longer hover']];
function stallMenu(s) {
  const [name, , menu] = STALL[s.k];
  openMenu('placeUI', L(name), `${tr('所持金', 'Money')} ${yen(game.prog.money)}`, () => menu.map((f, i) => ({ id: 'eat' + i, label: `${L(f[0])}　${tr('体力', 'Health')} +${f[2]}${f[3] ? `　${L(fxName[f[3]])} ${f[4]}${tr('秒', ' s')}` : ''}`, right: yen(f[1]), act: () => {
    if (!spend(game.prog, f[1])) return poor();
    healPlayer(f[2]); if (f[3]) { fx.k = f[3]; fx.t = f[4]; } chime(); toast(tr(`${L(f[0])}を食べた　体力 +${f[2]}`, `${L(f[0])}: health +${f[2]}`)); return true;
  } })));
}
let stallT = 0;
function showStalls() { // the stalls near the camera (two draw calls; none when no stall is near)
  const [a, b] = stalls.mesh, o = new THREE.Object3D(), c = new THREE.Color(); let n = 0;
  if (!indoor.room) for (const s of stalls) if (dist(s, camera.position.x, camera.position.z) < (isTouch ? 110 : 170)) { o.position.set(s.x, s.y, s.z); o.rotation.y = s.yaw; o.updateMatrix(); a.setMatrixAt(n, o.matrix); b.setMatrixAt(n, o.matrix); b.setColorAt(n++, c.setHex(STALL[s.k][1])); }
  for (const m of [a, b]) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; } if (b.instanceColor) b.instanceColor.needsUpdate = true;
}

// ---------- part-time jobs: in some shops the clerk lets you help out — take five orders, hand over the right thing ----------
const JOBS = {
  cafe: [['コーヒー', 'Coffee'], ['ミルクティー', 'Milk tea'], ['ケーキ', 'Cake'], ['サンドイッチ', 'Sandwich']],
  ramen: [['ラーメン', 'Ramen'], ['ギョーザ', 'Dumplings'], ['チャーハン', 'Fried rice'], ['ライス', 'Rice']],
  izakaya: [['やきとり', 'Skewers'], ['からあげ', 'Fried chicken'], ['えだまめ', 'Edamame'], ['おにぎり', 'Rice ball']],
  konbini: [['おにぎり', 'Rice ball'], ['パン', 'Bread'], ['ジュース', 'Juice'], ['アイス', 'Ice cream']],
  book: [['マンガ', 'Comics'], ['えほん', 'Picture book'], ['地図', 'Map'], ['ざっし', 'Magazine']],
  pharmacy: [['目薬', 'Eye drops'], ['マスク', 'Face mask'], ['ばんそうこう', 'Plasters'], ['かぜ薬', 'Cold medicine']],
};
export const JOB_PAY = { each: 150, all: 250, rounds: 5, rest: 60 };
export const job = { on: null, done: new Map() }; // on: { kind, n, ok, want }; done: when each shop's job was last done (game seconds)
const jobLeft = (seed) => Math.max(0, JOB_PAY.rest - (bridge.simSec - (job.done.get(seed) ?? -1e9)));
extra.fn = (kind) => {
  if (!JOBS[kind]) return [];
  const sd = indoor.room && shops.room ? shops.room.seed : 0, wait = jobLeft(sd);
  return [tr('アルバイト', 'Part-time job'), { id: 'job', label: wait ? tr(`またあとでおねがいします（あと ${Math.ceil(wait)} 秒）`, `Come back later (${Math.ceil(wait)} s)`) : tr(`お店を手つだう：オーダーを${JOB_PAY.rounds}つ聞いて、たのまれた品を出す`, `Help out: take ${JOB_PAY.rounds} orders and hand over the right thing`), right: tr(`最大 ${yen(JOB_PAY.each * JOB_PAY.rounds + JOB_PAY.all)}`, `up to ${yen(JOB_PAY.each * JOB_PAY.rounds + JOB_PAY.all)}`), disabled: !!wait, act: () => { setTimeout(() => startJob(kind, sd)); return true; } }];
};
function startJob(kind, sd) { job.on = { kind, sd, n: 0, ok: 0, want: 0 }; order(); }
function order() {
  const j = job.on, list = JOBS[j.kind]; j.want = Math.floor(Math.random() * list.length);
  openMenu('placeUI', tr(`アルバイト　${j.n + 1} / ${JOB_PAY.rounds}`, `Part-time job ${j.n + 1} / ${JOB_PAY.rounds}`), tr(`お客さん：「${L(list[j.want])}をください！」`, `Customer: "${L(list[j.want])}, please!"`), () => list.map((it, i) => ({ id: 'ans' + i, label: L(it), right: '→', act: () => answer(i) })));
}
function answer(i) {
  const j = job.on; if (!j) return true;
  if (i === j.want) { j.ok++; chime(); } else toast(tr('あれ、ちがうみたい…', 'Oops, that was not it…'));
  if (++j.n < JOB_PAY.rounds) { order(); return; }
  const pay = j.ok * JOB_PAY.each + (j.ok === JOB_PAY.rounds ? JOB_PAY.all : 0);
  job.on = null; job.done.set(j.sd, bridge.simSec); job.last = { ok: j.ok, pay }; earn(game.prog, pay); closeMenu();
  banner(tr('アルバイト完了', 'JOB DONE'), tr(`${j.ok} / ${JOB_PAY.rounds} 当たり　もらったお金 ${yen(pay)}`, `${j.ok} / ${JOB_PAY.rounds} right: paid ${yen(pay)}`)); chat(tr('店員：おつかれさま！ たすかりました', 'Clerk: Great work! Thanks for the help'));
  return true;
}

// ---------- residents: talk to them; some ask for a small errand ----------
const GREET = [['こんにちは！', 'Hello there!'], ['あ、ちょうどよかった！', 'Oh, good timing!'], ['いい天気だね', 'Nice weather today'], ['やあ、元気？', 'Hey, how are you?']];
const TIPS = [['駅に行くと、ファストトラベルが使えるよ', 'Visit a station and you can fast travel from it'], ['屋台のクレープを食べると、ホバーが長くなるんだって', 'They say the crepes at the stalls make your hover last longer'],
  ['カーディーラーで車を買えば、ガレージで乗りかえられるよ', 'Buy a car at the dealer and switch cars in your garage'], ['銀行にあずけたお金はなくならないよ', 'Money in the bank is always safe'],
  ['夜の港はとてもきれいだよ', 'The harbor is beautiful at night'], ['カフェやコンビニでアルバイトができるよ', 'Cafes and shops let you help out for pay']];
const THANKS = [['ありがとう！ たすかったよ', 'Thank you! That really helped'], ['ほんとうにありがとう！', 'Thanks a lot!'], ['たすかった！ これ、おれいね', 'You saved me! Here is something for you']];
export const errand = { on: null, done: 0 }; // on: { kind, pay, steps: [{ x, z, label, need? }], i }
let talkNpc = null;
const talkSpot = { x: 0, z: 0, r: 2, when: () => !!talkNpc && !indoor.room && onFoot(), label: () => tr('話しかける', 'Talk'), act: () => talkNpc && talk(talkNpc) };
spots.push(talkSpot);
const placeName = (d) => tr(`${areaName(d.x, d.z)}の${L(shops.K[d.kind].n)}`, `the ${L(shops.K[d.kind].n).toLowerCase()} in ${areaName(d.x, d.z)}`);
/** a new errand from resident n: carry a parcel to a shop; find something they dropped; or buy them a rice ball */
function makeErrand(n) {
  const k = Math.floor(Math.random() * 3), from = { x: n.x, z: n.z };
  if (k === 0) {
    const far = shops.doors.filter((d) => !d.place && !d.r.dead && dist(d, n.x, n.z) > 120 && dist(d, n.x, n.z) < 420), d = far.length ? pick(far) : shops.doors[0], m = dist(d, n.x, n.z);
    return { kind: k, pay: 300 + Math.round(m * 1.2 / 10) * 10, ask: [`この荷物を、${placeName(d)}まで届けてくれない？`, `Could you take this parcel to ${placeName(d)}?`], steps: [{ x: d.x + (d.x - d.wx) * 1.25, z: d.z + (d.z - d.wz) * 1.25, label: ['荷物をわたす', 'Hand over the parcel'] }] }; // (2 m out from the door, so E hands it over rather than going in)
  }
  if (k === 1) {
    // somewhere on a pavement 60–150 m away (the pavement is always open ground)
    let x = 0, z = 0; for (let t = 0; t < 30; t++) {
      const a = Math.random() * 6.283, r = 60 + Math.random() * 90, i = Math.floor((n.x + Math.cos(a) * r + HALF - ROAD) / CELL), j = Math.floor((n.z + Math.sin(a) * r + HALF - ROAD) / CELL);
      if (i < 0 || j < 0 || i >= N || j >= N) continue;
      const q = pavement(i, j, Math.floor(Math.random() * 4), 0.15 + Math.random() * 0.7, 1.6); x = q.x; z = q.z;
      if (!solidAt(x, 1, z, 0.6) && Math.hypot(x - n.x, z - n.z) > 50) break;
    }
    return { kind: k, pay: 500 + Math.round(Math.hypot(x - n.x, z - n.z) * 2 / 10) * 10, ask: ['かぎを落としちゃった…。光っているあたりをさがして、ここまで持ってきてくれない？', 'I dropped my keys… Could you look where it glows and bring them back here?'], steps: [{ x, z, label: ['かぎをひろう', 'Pick up the keys'] }, { ...from, label: ['かぎをわたす', 'Give back the keys'] }] };
  }
  return { kind: k, pay: 700, ask: ['おなかがすいたな…。コンビニでおにぎりを買ってきてくれない？', 'I am so hungry… Could you buy me a rice ball at a convenience store?'], steps: [{ ...from, label: ['おにぎりをわたす', 'Give the rice ball'], need: 'snack' }] };
}
const mark = { x: 0, z: 0, c: '#ff9ad8', on: false }; miniMarks.push(mark);
const step = () => errand.on && errand.on.steps[errand.on.i];
const errSpot = { x: 0, z: 0, r: 3, veh: true, when: () => !!step() && !indoor.room, label: () => L(step().label), act: () => advance() };
spots.push(errSpot);
function startErrand(e) { errand.on = { ...e, i: 0 }; banner(tr('おつかい', 'ERRAND'), L(e.ask)); whoosh(); }
function advance() {
  const e = errand.on, s = step(); if (!s) return;
  if (s.need === 'snack') { if (!game.prog.items.snack) { toast(tr('おにぎりを持っていません（コンビニで買えます）', 'You have no rice ball (convenience stores sell them)')); return; } game.prog.items.snack--; }
  chime();
  if (++e.i < e.steps.length) { toast(tr('つぎは、たのんだ人のところへ', 'Now back to the one who asked')); return; }
  errand.on = null; errand.done++; earn(game.prog, e.pay);
  banner(tr('おつかい完了', 'ERRAND DONE'), `+${yen(e.pay)}`); chat(L(pick(THANKS)), 3);
}
/** a conversation: the resident stops and turns to you, and you choose what to say */
export function talk(n) {
  n.act = 1; n.at = 10; n.ax = n.x; n.az = n.z; n.yaw = Math.atan2(player.pos.x - n.x, player.pos.z - n.z);
  const offer = !errand.on && !book.run && Math.random() < 0.7 ? makeErrand(n) : null, hi = L(pick(GREET));
  talk.last = offer;
  const tip = { id: 'tip', label: tr('このあたりのことを聞く', 'Ask about the town'), act: () => { const t = L(pick(TIPS)); chat(t, 4); return true; } };
  openMenu('placeUI', tr('街の人', 'Resident'), offer ? `${hi} ${L(offer.ask)}` : errand.on ? `${hi} ${tr('おつかいの途中なんだね。がんばって！', 'You are on an errand? Good luck!')}` : hi, () => [
    ...(offer ? [{ id: 'yes', label: tr('いいよ、まかせて！', 'Sure, leave it to me!'), right: yen(offer.pay), act: () => { startErrand(offer); return true; } }, // (the banner says it: no bubble over it)
      { id: 'no', label: tr('ごめん、いまはいそがしいんだ', 'Sorry, I am busy right now'), act: () => { chat(tr('そっか、またね！', 'Okay, see you!')); return true; } }] : []),
    tip,
    ...(errand.on ? [{ id: 'quit', label: tr('いまのおつかいをやめる', 'Give up the errand'), act: () => { errand.on = null; toast(tr('おつかいをやめた', 'Errand given up')); return true; } }] : []),
    { id: 'bye', label: tr('またね', 'See you'), act: () => { say(n, tr('またね！', 'Bye!'), 2); return true; } },
  ]);
}
const hudErr = document.createElement('span'); hudErr.id = 'hudErrand'; $('hudNow').appendChild(hudErr);
onProgress(() => { errand.on = null; job.on = null; stand(); });

// ---------- the view from the eyes, on foot (P, the gamepad's view button, or the menu; 60_carmodels.js does the car) ----------
const _e = new THREE.Euler(0, 0, 0, 'YXZ');
let fpShown = false;
export const view = { toggle: toggleView, get on() { return carView.inside || carView.foot; } };

// ---------- the photo mode: the city stops, the camera flies free, the screen is clean; save the picture as a PNG ----------
export const photo = { on: false, saved: 0, last: null };
const ph = { p: new THREE.Vector3(), yaw: 0, pitch: 0, k: {}, pts: new Map(), pinch: 0, mid: null };
const pui = document.createElement('div'); pui.id = 'photoUI'; pui.className = 'hide';
pui.innerHTML = '<div id="phFlash"></div><p id="phHelp"></p><div class="pb"><button class="pill" id="phSave"></button><button class="pill" id="phExit"></button></div>';
document.body.appendChild(pui);
const phSave = pui.querySelector('#phSave'), phExit = pui.querySelector('#phExit'), phHelp = pui.querySelector('#phHelp'), phFlash = pui.querySelector('#phFlash');
function photoLabels() {
  phSave.textContent = tr('保存', 'Save'); phExit.textContent = tr('もどる', 'Back');
  phHelp.textContent = document.body.classList.contains('touch') ? tr('なぞる：向き　2本のゆび：前後・上下に動く', 'Drag: look　Two fingers: move (pinch: forward / back)')
    : tr(`${key('forward')}${key('left')}${key('back')}${key('right')}：移動　${key('jump')} / ${key('down')}：上下　ドラッグ・右スティック：向き　${key('fire')}：保存　${key('pause')}：もどる　H：かくす`, `${key('forward')}${key('left')}${key('back')}${key('right')}: move　${key('jump')} / ${key('down')}: up / down　drag, right stick: look　${key('fire')}: save　${key('pause')}: back　H: hide this`);
}
onLang(photoLabels);
export function openPhoto() {
  if (state !== 'play' || photo.on || ui.open || bridge.paused) return false;
  photo.on = true; bridge.paused = true; ph.k = {}; ph.pts.clear(); ph.p.copy(camera.position); _e.setFromQuaternion(camera.quaternion, 'YXZ'); ph.yaw = _e.y; ph.pitch = _e.x;
  document.body.classList.add('photo'); pui.classList.remove('hide', 'bare'); photoLabels(); beaconMesh.visible = false; whoosh(); return true; // (the columns of light are for finding the way, not for the picture)
}
function closePhoto() { if (!photo.on) return; photo.on = false; bridge.paused = false; beaconMesh.visible = true; document.body.classList.remove('photo'); pui.classList.add('hide'); }
/** draw the frame again and save what is on the canvas (read in the same task, before the browser clears it) */
export function shoot() {
  if (!photo.on) return; renderFrame(0);
  const c = renderer.domElement, d = new Date(), z = (v) => String(v).padStart(2, '0');
  c.toBlob((b) => {
    if (!b) return;
    const url = URL.createObjectURL(b), a = document.createElement('a'); a.href = url; a.download = `GRANDCITY_${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.png`;
    document.body.appendChild(a); a.click(); a.remove();
    if (photo.last) URL.revokeObjectURL(photo.last.url);
    photo.saved++; photo.last = { url, size: b.size, w: c.width, h: c.height, name: a.download }; toast(tr('画像を保存しました', 'Photo saved'));
  }, 'image/png');
  phFlash.style.transition = 'none'; phFlash.style.opacity = 0.8; requestAnimationFrame(() => { phFlash.style.transition = ''; phFlash.style.opacity = 0; }); chime();
}
addEventListener('keydown', (e) => { // while the photo mode is on, the keys are its own (rebound keys arrive translated: src/input/dom.ts runs first)
  if (!photo.on) { if (e.code === 'KeyO' && !e.repeat && !(e.target && e.target.tagName === 'INPUT')) openPhoto(); return; }
  e.stopImmediatePropagation(); e.preventDefault(); ph.k[e.code] = true; if (e.repeat) return;
  if (e.code === 'Escape' || e.code === 'KeyO' || e.code === 'KeyV') closePhoto(); else if (e.code === 'KeyF' || e.code === 'Enter') shoot(); else if (e.code === 'KeyH') pui.classList.toggle('bare');
}, true);
addEventListener('keyup', (e) => { ph.k[e.code] = false; }, true);
for (const [b, f] of [[phSave, shoot], [phExit, closePhoto]]) { b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.addEventListener('click', (e) => { e.stopPropagation(); f(); }); }
// mouse and fingers: one drags the view round; two move the camera (pinch: forward and back, slide: sideways and up)
const look2 = (dx, dy) => { const s = settings.get(), k = (isTouch ? 0.006 : 0.005) * s.sens; ph.yaw -= dx * k; ph.pitch = Math.max(-1.45, Math.min(1.45, ph.pitch - dy * k * (s.invertY ? -1 : 1))); };
const fly = (f, s, u) => { const cp = Math.cos(ph.pitch); ph.p.x += -Math.sin(ph.yaw) * cp * f + Math.cos(ph.yaw) * s; ph.p.y += Math.sin(ph.pitch) * f + u; ph.p.z += -Math.cos(ph.yaw) * cp * f - Math.sin(ph.yaw) * s; };
const two = () => { const [a, b] = [...ph.pts.values()]; return [Math.hypot(a.x - b.x, a.y - b.y), (a.x + b.x) / 2, (a.y + b.y) / 2]; };
pui.addEventListener('pointerdown', (e) => { ph.pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { pui.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } if (ph.pts.size === 2) { const [d, mx, my] = two(); ph.pinch = d; ph.mid = [mx, my]; } });
pui.addEventListener('pointermove', (e) => {
  const q = ph.pts.get(e.pointerId); if (!q) return;
  if (ph.pts.size === 1) look2(e.clientX - q.x, e.clientY - q.y);
  q.x = e.clientX; q.y = e.clientY;
  if (ph.pts.size === 2) { const [d, mx, my] = two(); fly((d - ph.pinch) * 0.04, -(mx - ph.mid[0]) * 0.02, (my - ph.mid[1]) * 0.02); ph.pinch = d; ph.mid = [mx, my]; }
});
const up = (e) => { ph.pts.delete(e.pointerId); if (ph.pts.size === 2) { const [d, mx, my] = two(); ph.pinch = d; ph.mid = [mx, my]; } };
pui.addEventListener('pointerup', up); pui.addEventListener('pointercancel', up);
pui.addEventListener('wheel', (e) => { fly(e.deltaY > 0 ? -1 : 1, 0, 0); }, { passive: true });
onIdle((dt) => {
  if (!photo.on) return;
  if (state !== 'play') { closePhoto(); return; }
  const k = ph.k, s = settings.get(), v = (k.ShiftLeft || k.ShiftRight ? 18 : 6) * dt;
  const f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - padIn.y, r = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + padIn.x, u = (k.Space ? 1 : 0) - (k.KeyX ? 1 : 0);
  if (k.KeyQ) ph.yaw += dt * 1.6; if (k.KeyC) ph.yaw -= dt * 1.6;
  ph.yaw -= padIn.lx * dt * 2.4 * s.sens; ph.pitch = Math.max(-1.45, Math.min(1.45, ph.pitch - padIn.ly * dt * 1.6 * s.sens * (s.invertY ? -1 : 1)));
  fly(f * v, r * v, u * v);
  // the camera stays within 60 m of the player, above the ground and under the clouds
  const dx = ph.p.x - player.pos.x, dz = ph.p.z - player.pos.z, d = Math.hypot(dx, dz); if (d > 60) { ph.p.x = player.pos.x + dx / d * 60; ph.p.z = player.pos.z + dz / d * 60; }
  ph.p.y = Math.max(player.indoor ? 0.4 : groundY(ph.p.x, ph.p.z) + 0.3, Math.min(player.pos.y + 80, ph.p.y));
  camera.position.copy(ph.p); camera.quaternion.setFromEuler(_e.set(ph.pitch, ph.yaw, 0));
});

// ---------- the map: the showrooms ----------
function icon(g, x, y, r) { g.fillStyle = '#ffd84a'; g.strokeStyle = '#000'; g.lineWidth = r / 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#000'; g.font = `bold ${Math.round(r * 1.25)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lang() === 'en' ? 'D' : '車', x, y + 1); g.textBaseline = 'alphabetic'; }
mapHooks.mini.push((g, to, W) => { for (const d of dealers) { const [x, y] = to(d.at.x, d.at.z); if (Math.hypot(x, y) < W / 2 - 12) icon(g, x, y, 11); } });
mapHooks.big.push((g, m) => { for (const d of dealers) icon(g, m(d.at.x), m(d.at.z), 14); });

// ---------- every frame ----------
let scanT = 0, hudT = 0;
onFrame((dt) => {
  const p = player.pos, play = state === 'play';
  stallT -= dt; if (stallT <= 0) { stallT = 0.5; showStalls(); }
  if (!play) stand();
  // what is near, a few times a second: a seat, a stall, someone to talk to
  scanT -= dt;
  if (play && scanT <= 0) {
    scanT = 0.2; sit.near = onFoot() && !sit.on ? findSeat(p) : null;
    if (sit.on) { sitSpot.x = sit.on.x; sitSpot.z = sit.on.z; } else if (sit.near) { sitSpot.x = sit.near.x; sitSpot.z = sit.near.z; }
    stallNear = null; if (!indoor.room) for (const s of stalls) if (Math.hypot(s.fx - p.x, s.fz - p.z) < 2.4) { stallNear = s; stallSpot.x = s.fx; stallSpot.z = s.fz; }
    talkNpc = null;
    if (!indoor.room && onFoot() && !sit.on) {
      let bd = 2.4; for (const n of npcs) { if (n.st !== 0 || n.ty !== 0 || n.fear > 0 || n.act === 2) continue; const d = Math.abs(n.x - p.x) + Math.abs(n.z - p.z); if (d < 3.4) { const e = Math.hypot(n.x - p.x, n.z - p.z); if (e < bd && Math.abs(n.y - p.y) < 1.5) { bd = e; talkNpc = n; } } }
      // a door, a shop counter or a seat right where you stand comes first; otherwise the nearest thing answers E
      // (and where the errand takes you, E does the errand, even with the one who asked standing right there)
      const st = step();
      if (talkNpc && ((st && dist(st, p.x, p.z) < errSpot.r) || spots.some((s) => s !== talkSpot && s.r < 4 && Math.hypot(s.x - p.x, s.z - p.z) < Math.min(s.r, bd) && (!s.when || s.when())))) talkNpc = null;
      if (talkNpc) { talkSpot.x = talkNpc.x; talkSpot.z = talkNpc.z; }
    }
  }
  // sitting: nothing moves the figure but the player's own push to get up
  if (sit.on) {
    if (!play || !onFoot() || moving() || player.vy > 1 || (sit.on.b ? !!indoor.room : !indoor.room)) stand();
    else { const s = sit.on; p.set(s.x, s.b ? groundY(s.x, s.z) : 0, s.z); player.vel.set(0, 0, 0); player.vy = 0; player.onGround = true; player.facing = s.yaw; pose(s); if (hp.v < hp.max) healPlayer(dt * 3); }
  }
  // stalls are solid
  if (play && !indoor.room) for (const s of stalls) {
    const dx = p.x - s.x, dz = p.z - s.z; if (Math.abs(dx) > 2 || Math.abs(dz) > 2) continue;
    const c = Math.cos(s.yaw), sn = Math.sin(s.yaw); let lx = dx * c - dz * sn, lz = dx * sn + dz * c;
    if (Math.abs(lx) < 1.6 && Math.abs(lz) < 0.95) { if (1.6 - Math.abs(lx) < 0.95 - Math.abs(lz)) lx = (lx < 0 ? -1.6 : 1.6); else lz = (lz < 0 ? -0.95 : 0.95); p.x = s.x + lx * c + lz * sn; p.z = s.z - lx * sn + lz * c; }
  }
  // the errand: a column of light over where to go, a mark on the minimap, the distance in the HUD
  const st = step(); mark.on = !!st && !indoor.room;
  // (no column of light around the camera: it is put away once you stand at the place)
  if (st) { errSpot.x = mark.x = st.x; errSpot.z = mark.z = st.z; if (!indoor.room && dist(st, p.x, p.z) > 4) beacon(st.x, 0, st.z, 1.4, 16, 0xff9ad8); }
  for (const d of dealers) if (dist(d.at, p.x, p.z) > 5) beacon(d.at.x, 0, d.at.z, 2.2, 6, 0xffd84a);
  hudT -= dt; if (hudT <= 0) { hudT = 0.25; hudErr.textContent = st ? tr(`おつかい ${Math.round(Math.hypot(st.x - p.x, st.z - p.z))}m`, `Errand ${Math.round(Math.hypot(st.x - p.x, st.z - p.z))} m`) : ''; }
  // the eyes: on foot, the camera is the player's head (a car's own view is 60_carmodels.js's)
  if (carView.foot && !onFoot()) carView.foot = false;
  const fp = carView.foot && play;
  if (fp) { camera.position.set(p.x, sit.on ? player.group.position.y + 1.12 : p.y + 1.62, p.z); camera.quaternion.setFromEuler(_e.set(Math.max(-1.2, Math.min(1.2, -(camPitch - 0.3) * 1.15)), camYaw, 0)); }
  if (fp !== fpShown) { fpShown = fp; player.group.visible = !fp; }
  aimCam.on = fp || (carView.inside && !!drive.car);
  if (aimCam.on) { aimCam.o.copy(camera.position); aimCam.d.set(0, 0, -1).applyQuaternion(camera.quaternion); }
});

/** for the automated tests */
export const freedom = { benchList: () => benches, seats: () => seats, dealers, carMenu, useCar, stalls, stallMenu, sit, sitDown, stand, findSeat, job, JOBS, JOB_PAY, errand, talk, makeErrand, startErrand, advance, photo, openPhoto, shoot, view, get talkNpc() { return talkNpc; }, get stallNear() { return stallNear; } };
