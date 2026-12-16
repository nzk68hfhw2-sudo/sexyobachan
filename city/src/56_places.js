// =====================================================================
// PLACES — safehouses (sleep, save, wardrobe), clothes shops, garages (tuning, paint), stations (fast travel),
// the two rooms you can walk into, the player's own car, and the map: destination, route, icons.
// What things cost is in src/game/catalog.ts; what buying does is in src/game/progress.ts.
// =====================================================================
import './55_story.js'; // load order: the previous file first
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { $, CURB, HALF, chime, col, isTouch, mapHooks, player, redrawMap, scene, snapToRoad, state, toast, whoosh } from './main.js';
import { world } from './10_destroy.js';
import { cars, drive, paintCar, toggleCar } from './11_cars.js';
import { banner } from './13_chaos.js';
import { heli } from './18_heli.js';
import { setTod, tod } from './24_time.js';
import { tank } from './29_tank.js';
import { onFrame } from './50_gfx.js';
import { setWeather, weather } from './51_sky.js';
import { hideOut, wanted } from './53_wanted.js';
import { leaveRide, ride } from './54_rides.js';
import { beacon, book, clearDest, closeMenu, dest, flushBeacons, missionTargets, openMenu, setDest, spots, yen } from './55_story.js';
import { CLOTHES_SHOPS, GARAGES, HOSPITAL, OUTFITS, PAINTS, POLICE, SAFEHOUSES, STATIONS, TUNES, TUNE_MAX, TUNE_PRICE, outfitById } from './game/catalog.ts';
import { Shop } from './game/progress.ts';
import { game, onProgress } from './game/state.ts';
import { route } from './nav/route.ts';
import { lang, onLang, tr } from './i18n/i18n.ts';
import { initHelp } from './ui/help.ts';
import './ui/labels.ts';

const L = (p) => p[lang() === 'en' ? 1 : 0];
const said = { ok: () => chime(), poor: () => toast(tr('お金が足りません', 'Not enough money')), max: () => toast(tr('これ以上は強化できません', 'Already at the maximum')), owned: () => toast(tr('もう持っています', 'You already own this')), unknown: () => {} };
const pay = (r) => { said[r](); return r === 'ok'; };

// ---------- the two rooms (far outside the city; you see into them like a doll's house) ----------
const ROOMS = { safe: { x: 2600, z: 2600, w: 9, d: 8 }, shop: { x: 2600, z: 2700, w: 12, d: 9 } };
export const indoor = { room: null, back: null, place: null };
{
  const shade = (g, c, k = 1) => { // flat colours with a fixed "light": tops bright, sides darker — the rooms look the same at any hour
    const n = g.attributes.position.count, nor = g.attributes.normal, a = new Float32Array(n * 3), q = col(c);
    for (let i = 0; i < n; i++) { const s = k * (0.62 + 0.3 * Math.abs(nor.getY(i)) + 0.14 * nor.getX(i) + 0.08 * nor.getZ(i)); a[i * 3] = q.r * s; a[i * 3 + 1] = q.g * s; a[i * 3 + 2] = q.b * s; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
  };
  const bx = (w, h, d, x, y, z, c) => shade(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), c);
  const inside = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false }), solid = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false });
  const dark = new THREE.Mesh(new THREE.BoxGeometry(90, 60, 90), new THREE.MeshBasicMaterial({ color: 0x0b0814, side: THREE.BackSide, fog: false }));
  const build = (r, wall, floor, things) => {
    const g = new THREE.Group(); g.position.set(r.x, 0, r.z);
    const shell = shade(new THREE.BoxGeometry(r.w, 3.4, r.d).translate(0, 1.7, 0), wall), nor = shell.attributes.normal, cA = shell.attributes.color, f = col(floor);
    for (let i = 0; i < nor.count; i++) if (nor.getY(i) < -0.5) cA.setXYZ(i, f.r, f.g, f.b); // seen from inside, the box's bottom face is the floor
    g.add(new THREE.Mesh(shell, inside), new THREE.Mesh(mergeGeometries(things), solid)); g.visible = false; scene.add(g); r.g = g;
  };
  const S = ROOMS.safe, P = ROOMS.shop;
  build(S, 0xd8cfc0, 0xb9a27a, [bx(2.1, 0.45, 3.2, -3.2, 0, -2.2, 0x4a6fd0), bx(2.1, 0.2, 0.9, -3.2, 0.45, -3.3, 0xf2f2f2), bx(1.6, 2.3, 0.7, 3.4, 0, -3.5, 0x7a5236), bx(1.5, 0.5, 0.9, 0.2, 0, -3.3, 0x3a3a48), bx(1.2, 0.75, 0.1, 0.2, 0.5, -3.3, 0x70e0ff), bx(1.4, 0.38, 1.4, 0.4, 0, 0.3, 0x8a6a48), bx(1, 2.1, 0.12, 0, 0, S.d / 2 - 0.08, 0x5a3a22), bx(0.5, 0.5, 0.5, 3.6, 0, 1.5, 0xffd04a)]);
  build(P, 0xf0e2ee, 0xc9b7d6, [bx(4.2, 1.05, 0.9, 0, 0, -3.2, 0xff8ad0), bx(0.6, 0.35, 0.5, 1.2, 1.05, -3.2, 0x2a3140), bx(0.2, 1.7, 4.6, -5, 0, 0, 0x8a8f99), bx(0.2, 1.7, 4.6, 5, 0, 0, 0x8a8f99), bx(0.9, 1.1, 3.8, -4.5, 0.4, 0, 0xffb066), bx(0.9, 1.1, 3.8, 4.5, 0.4, 0, 0xa8ffd8), bx(0.9, 0.9, 0.9, -2.4, 0, 1.2, 0xffd84a), bx(0.9, 0.9, 0.9, 2.4, 0, 1.2, 0x3a3a48), bx(0.5, 1.5, 0.3, 0, 0, -3.9, 0xf1c9a5), bx(0.4, 0.4, 0.4, 0, 1.5, -3.9, 0xe0ac7e), bx(1, 2.1, 0.12, 0, 0, P.d / 2 - 0.08, 0x5a3a22)]);
  scene.add(dark); dark.visible = false; indoor.dark = dark;
}
function goIn(kind, place) {
  if (wanted.phase === 'chase' && !hideOut()) { toast(tr('警察に追われている間は入れません', 'You cannot go in while the police are chasing you')); return; }
  const r = ROOMS[kind]; indoor.room = kind; indoor.place = place; indoor.back = { x: player.pos.x, z: player.pos.z };
  player.indoor = true; world.indoor = true; r.g.visible = true; indoor.dark.visible = true; indoor.dark.position.set(r.x, 29.6, r.z); // its floor is just under the room's: the sea stays out of sight
  player.pos.set(r.x, 0, r.z + r.d / 2 - 1.4); player.vel.set(0, 0, 0); player.vy = 0; player.onGround = true; player.facing = Math.PI; player.climb = null;
  hideOut(); whoosh();
}
export function goOut() {
  if (!indoor.room) return; const b = indoor.back; ROOMS[indoor.room].g.visible = false; indoor.dark.visible = false; indoor.room = null; player.indoor = false; world.indoor = false;
  player.pos.set(b.x, CURB, b.z); player.vel.set(0, 0, 0); player.vy = 0; whoosh();
}
// ---------- clothes ----------
const hats = {}, hatMat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
{
  const mk = (id, g, c, y = 0) => { const m = new THREE.Mesh(g, hatMat(c)); m.position.y = y; m.visible = false; m.castShadow = true; player.group.add(m); hats[id] = m; };
  mk('cap', mergeGeometries([new THREE.CylinderGeometry(0.2, 0.22, 0.14, 12), new THREE.BoxGeometry(0.3, 0.03, 0.22).translate(0, -0.05, 0.24)]), 0xff7a2a);
  const dome = (r) => new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  mk('helmet', mergeGeometries([dome(0.22), new THREE.CylinderGeometry(0.27, 0.27, 0.03, 16)]), 0xffd23c); // a hard hat: dome and brim
  mk('crown', new THREE.CylinderGeometry(0.2, 0.17, 0.2, 8, 1, true), 0xffd84a);
  mk('beanie', mergeGeometries([dome(0.21).scale(1, 1.15, 1), new THREE.SphereGeometry(0.06, 8, 6).translate(0, 0.27, 0)]), 0x39d98a); // a knit cap with a bobble
  mk('visor', mergeGeometries([new THREE.SphereGeometry(0.25, 14, 10).translate(0, -0.1, 0), new THREE.BoxGeometry(0.34, 0.1, 0.08).translate(0, -0.08, 0.22)]), 0x7a5ad8); // a rider's helmet
  mk('halo', new THREE.TorusGeometry(0.2, 0.025, 8, 24).rotateX(Math.PI / 2).translate(0, 0.22, 0), 0xfff2a0);
  hats.halo.material = new THREE.MeshBasicMaterial({ color: 0xfff2a0 });
}
let worn = null;
function dress() {
  const o = outfitById(game.prog.outfit), rig = player.rig, key = o.id + (rig ? 1 : 0) + player.char;
  if (key === worn) return; worn = key;
  const tint = col(o.tint);
  if (rig) rig.mesh.traverse((m) => { if (!m.isMesh) return; for (const mt of Array.isArray(m.material) ? m.material : [m.material]) { if (!mt.color) continue; if (!mt.userData.c0) mt.userData.c0 = mt.color.clone(); mt.color.copy(mt.userData.c0).multiply(tint); } });
  for (const k in hats) { hats[k].visible = k === o.hat; hats[k].position.y = 1.86 + (k === 'cap' || k === 'crown' ? 0.02 : 0); }
}
function wardrobe(shop) {
  openMenu('placeUI', shop ? tr('服屋', 'Clothes shop') : tr('クローゼット', 'Wardrobe'), `${tr('所持金', 'Money')} ${yen(game.prog.money)}`, () => OUTFITS.filter((o) => shop || game.prog.outfits.includes(o.id)).map((o) => {
    const has = game.prog.outfits.includes(o.id);
    return { id: o.id, label: L(o.name), done: game.prog.outfit === o.id, right: has ? (game.prog.outfit === o.id ? tr('着用中', 'wearing') : tr('着る', 'wear')) : yen(o.price), act: () => { pay(Shop.outfit(game.prog, o.id)); dress(); } };
  }));
}
// ---------- the player's own car ----------
const MY = 5;
export const myCar = cars[MY];
function parkMyCar(at) { const c = myCar; if (drive.car === c) return; c.mode = 3; c.timer = 1e9; c.x = at.x + 6; c.z = at.z - 4.6; c.y = 0; c.yaw = Math.PI / 2; c.rx = c.rz = 0; c.burnt = false; paintCar(c, PAINTS[game.prog.tune.paint].color); }
myCar.mine = true; parkMyCar(SAFEHOUSES[0].at);
function garage() {
  if (drive.car !== myCar) { toast(tr('マイカーで来てください（隠れ家の前に停めてあります）', 'Come in your own car (it is parked outside the safehouse)')); return; }
  openMenu('placeUI', tr('カスタムガレージ', 'Custom garage'), `${tr('所持金', 'Money')} ${yen(game.prog.money)}`, () => {
    const t = game.prog.tune, out = [tr('性能', 'Performance')];
    for (const u of TUNES) out.push({ id: u.id, label: `${L(u.name)}　Lv ${t[u.id]} / ${TUNE_MAX}　${L(u.note)}`, right: t[u.id] >= TUNE_MAX ? 'MAX' : yen(TUNE_PRICE[t[u.id]]), disabled: t[u.id] >= TUNE_MAX, act: () => { pay(Shop.tune(game.prog, u.id)); } });
    out.push(tr('塗装', 'Paint'));
    PAINTS.forEach((p, k) => out.push({ id: 'paint' + k, label: L(p.name), done: t.paint === k, right: game.prog.paints.includes(k) ? (t.paint === k ? tr('この色', 'current') : tr('塗る', 'paint')) : yen(p.price), act: () => { if (pay(Shop.paint(game.prog, k))) paintCar(myCar, PAINTS[k].color); } }));
    return out;
  });
}
// ---------- safehouses ----------
function sleep() {
  setTod((tod.cur + 2) % 4, true); game.prog.tod = tod.cur; hideOut();
  window.dispatchEvent(new CustomEvent('gc-autosave'));
  banner(tr('ぐっすり眠った', 'You slept well'), tr('セーブしました', 'Game saved'));
}
function houseMenu(h) {
  openMenu('placeUI', L(h.name), tr('ここにいれば警察に見つかりません', 'The police will not find you here'), () => [
    { id: 'sleep', label: tr('眠る（時間が進む・セーブ）', 'Sleep (time passes, game is saved)'), right: 'Zzz', act: () => { sleep(); return true; } },
    { id: 'wardrobe', label: tr('着替える', 'Change clothes'), right: '→', act: () => { wardrobe(false); } },
    { id: 'car', label: tr('マイカーを呼ぶ', 'Call your car'), right: '→', act: () => { parkMyCar(h.at); toast(tr('マイカーを外に停めました', 'Your car is parked outside')); return true; } },
  ]);
}
const owns = (h) => game.prog.safehouses.includes(h.id);
for (const h of SAFEHOUSES) {
  spots.push({ x: h.at.x, z: h.at.z, r: 3.2, when: () => !indoor.room, label: () => owns(h) ? tr(`${L(h.name)}に入る`, `Enter: ${L(h.name)}`) : tr(`買う：${L(h.name)} ${yen(h.price)}`, `Buy: ${L(h.name)} ${yen(h.price)}`),
    act: () => { if (owns(h)) goIn('safe', h); else if (pay(Shop.safehouse(game.prog, h.id))) banner(tr('隠れ家を購入', 'SAFEHOUSE BOUGHT'), L(h.name)); } });
}
for (const s of CLOTHES_SHOPS) spots.push({ x: s.at.x, z: s.at.z, r: 3.2, when: () => !indoor.room, label: () => tr(`${L(s.name)}に入る`, `Enter: ${L(s.name)}`), act: () => goIn('shop', s) });
for (const g of GARAGES) spots.push({ x: g.at.x, z: g.at.z, r: 7, veh: true, when: () => !indoor.room, label: () => L(g.name), act: garage });
// inside the rooms
{
  const S = ROOMS.safe, P = ROOMS.shop, at = (r, x, z, rad, label, act) => spots.push({ x: r.x + x, z: r.z + z, r: rad, when: () => indoor.room === (r === S ? 'safe' : 'shop'), label, act });
  at(S, -3.2, -1.2, 2.2, () => tr('ベッド（眠る・セーブ・着替え）', 'Bed (sleep, save, wardrobe)'), () => houseMenu(indoor.place));
  at(S, 3.4, -2.6, 1.8, () => tr('クローゼットを開ける', 'Open the wardrobe'), () => wardrobe(false));
  at(S, 0, S.d / 2 - 0.8, 1.5, () => tr('外に出る', 'Go outside'), goOut);
  at(P, 0, -2.2, 2.4, () => tr('店員に服を見せてもらう', 'Ask the clerk to show you clothes'), () => wardrobe(true));
  at(P, 0, P.d / 2 - 0.8, 1.5, () => tr('外に出る', 'Go outside'), goOut);
}
// ---------- stations: fast travel ----------
const canTravel = () => (wanted.phase !== 'none' ? tr('手配中はファストトラベルできません', 'No fast travel while wanted') : book.run ? tr('ミッション中はファストトラベルできません', 'No fast travel during a mission') : null);
export function travelTo(p) {
  const no = canTravel(); if (no) { toast(no); return false; }
  if (indoor.room) goOut(); if (ride.v) leaveRide(); else if (drive.car || tank.ride || heli.ride) toggleCar();
  player.pos.set(p.at.x + 2.5, CURB, p.at.z + 2.5); player.vel.set(0, 0, 0); player.vy = 0; player.roof = null; player.climb = null;
  whoosh(); toast(tr(`${L(p.name)}に到着`, `Arrived: ${L(p.name)}`)); return true;
}
const travelPoints = () => [...STATIONS.filter((s) => game.prog.travel.includes(s.id)), ...SAFEHOUSES.filter(owns)];
function stationMenu() { openMenu('placeUI', tr('駅：ファストトラベル', 'Station: fast travel'), tr('行ったことのある駅と、自分の隠れ家へ移動できます', 'Travel to stations you have visited and to your safehouses'), () => travelPoints().map((p) => ({ id: p.id, label: L(p.name), right: '→', act: () => { travelTo(p); return true; } }))); }
for (const s of STATIONS) spots.push({ x: s.at.x, z: s.at.z, r: 6, when: () => !indoor.room && game.prog.travel.includes(s.id), label: () => tr(`${L(s.name)}駅：ファストトラベル`, `${L(s.name)} station: fast travel`), act: stationMenu });

// ---------- the map: icons, destination, route ----------
const ICONS = []; // { p, ch, c, live() }
for (const h of SAFEHOUSES) ICONS.push({ p: h, ch: '家', en: 'H', c: () => (owns(h) ? '#6aff8a' : '#8d8a86') });
for (const s of CLOTHES_SHOPS) ICONS.push({ p: s, ch: '服', en: 'C', c: () => '#ff8ad0' });
for (const g of GARAGES) ICONS.push({ p: g, ch: '改', en: 'G', c: () => '#ffb066' });
for (const s of STATIONS) ICONS.push({ p: s, ch: '駅', en: 'S', c: () => (game.prog.travel.includes(s.id) ? '#5ad8ff' : '#8d8a86'), travel: () => game.prog.travel.includes(s.id) });
ICONS.push({ p: POLICE, ch: '警', en: 'P', c: () => '#5a8cff' }, { p: HOSPITAL, ch: '病', en: '+', c: () => '#ff6a6a' });
for (const h of SAFEHOUSES) ICONS.find((i) => i.p === h).travel = () => owns(h);
let path = [], pathT = 0;
function repath() { // the route: to the mission's next target if there is one, otherwise to the destination set on the map
  const px = player.pos.x, pz = player.pos.z, tg = missionTargets(), goal = tg.length ? tg[0] : dest.on ? dest : null;
  path = goal && !indoor.room && Math.abs(px) < HALF && Math.abs(pz) < HALF && Math.abs(goal.x) <= HALF && Math.abs(goal.z) <= HALF ? [{ x: px, z: pz }, ...route({ x: px, z: pz }, goal), { x: goal.x, z: goal.z }] : [];
}
function drawPath(g, to, w) { if (path.length < 2) return; g.strokeStyle = '#3df0ff'; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); path.forEach((p, k) => { const [x, y] = to(p.x, p.z); if (k) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }
function drawIcon(g, x, y, ic, r) { g.fillStyle = ic.c(); g.strokeStyle = '#000'; g.lineWidth = r / 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#000'; g.font = `bold ${Math.round(r * 1.25)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lang() === 'en' ? ic.en : ic.ch, x, y + 1); g.textBaseline = 'alphabetic'; }
mapHooks.mini.push((g, to, W) => {
  drawPath(g, to, 7);
  for (const ic of ICONS) { const [x, y] = to(ic.p.at.x, ic.p.at.z); if (Math.hypot(x, y) < W / 2 - 12) { drawIcon(g, x, y, ic, 11); } }
  if (myCar.mode === 3 && drive.car !== myCar) { const [x, y] = to(myCar.x, myCar.z); if (Math.hypot(x, y) < W / 2 - 10) { g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeRect(x - 6, y - 9, 12, 18); g.fillRect(x - 6, y - 9, 12, 18); } }
});
mapHooks.big.push((g, m) => {
  const to = (x, z) => [m(x), m(z)];
  drawPath(g, to, 6);
  for (const s of spots) if (s.mission && s.when()) { const [x, y] = to(s.x, s.z); g.fillStyle = { story: '#ffd84a', race: '#ff5a5a', delivery: '#6aff8a', collect: '#5ad8ff', time: '#c48aff' }[s.mission.kind]; g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 13); g.lineTo(x + 11, y); g.lineTo(x, y + 13); g.lineTo(x - 11, y); g.closePath(); g.fill(); g.stroke(); }
  for (const ic of ICONS) { const [x, y] = to(ic.p.at.x, ic.p.at.z); drawIcon(g, x, y, ic, 14); }
  const tg = missionTargets(); g.strokeStyle = '#000'; g.lineWidth = 3;
  tg.forEach((p, k) => { const [x, y] = to(Math.max(-HALF - 30, Math.min(HALF + 30, p.x)), Math.max(-HALF - 30, Math.min(HALF + 30, p.z))); g.fillStyle = k ? '#b89a2a' : '#ffe14a'; g.beginPath(); g.arc(x, y, k ? 8 : 13, 0, 7); g.fill(); g.stroke(); });
  if (dest.on) { const [x, y] = to(dest.x, dest.z); g.fillStyle = '#3df0ff'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 10, y - 26); g.lineTo(x + 10, y - 26); g.closePath(); g.fill(); g.stroke(); }
});
mapHooks.click = (x, z) => {
  for (const ic of ICONS) if (ic.travel && ic.travel() && Math.hypot(ic.p.at.x - x, ic.p.at.z - z) < 26) { if (travelTo(ic.p)) $('bigmap').classList.add('hide'); return; }
  if (dest.on && Math.hypot(dest.x - x, dest.z - z) < 40) { clearDest(); path = []; return; }
  setDest(Math.max(-HALF + 3, Math.min(HALF - 3, x)), Math.max(-HALF + 3, Math.min(HALF - 3, z))); repath();
};
/** the map's Warp button: straight to the destination set on the map (to the nearest street, so never inside a building) */
function warpToDest() {
  if (!dest.on) { toast(tr('先にマップで行きたい場所を押してください', 'Tap a place on the map first')); return; }
  const no = canTravel(); if (no) { toast(no.replace('ファストトラベル', 'ワープ').replace('fast travel', 'warping')); return; }
  if (indoor.room) goOut(); if (ride.v) leaveRide(); else if (drive.car || tank.ride || heli.ride) toggleCar();
  const [x, z] = snapToRoad(dest.x, dest.z);
  player.pos.set(x, CURB, z); player.vel.set(0, 0, 0); player.vy = 0; player.roof = null; player.climb = null;
  clearDest(); path = []; $('bigmap').classList.add('hide'); whoosh(); toast(tr('ワープしました', 'Warped'));
}
$('mapWarp').addEventListener('click', warpToDest);
function labels() {
  $('mapWarp').textContent = tr('ワープ', 'Warp');
  $('btnMap').textContent = isTouch ? tr('マップ', 'Map') : tr('マップ (M)', 'Map (M)');
  $('mapHelp').textContent = tr('場所を押す：目的地 →「ワープ」ですぐ移動／ドラッグ：動かす　＋−：拡大・縮小／駅と家を押す：ファストトラベル', 'Tap a place: destination, then Warp to go there / drag: move, + −: zoom / tap a station or a home: fast travel');
}
initHelp($('btnRow'), $('help'), () => state === 'play'); // the controls list: the ? button or H
labels(); onLang(labels);
onProgress(() => { worn = null; parkMyCar(SAFEHOUSES[0].at); if (indoor.room) goOut(); setTod(game.prog.tod, true); if (weather.cur !== game.prog.weather) setWeather(game.prog.weather, true); pathT = 0; closeMenu(); });

onFrame((dt) => {
  const t = performance.now() / 1000, px = player.pos.x, pz = player.pos.z;
  if (state !== 'play') { if (indoor.room) goOut(); flushBeacons(); return; }
  dress(); game.prog.tod = tod.cur; game.prog.weather = weather.cur;
  if (indoor.room) { const r = ROOMS[indoor.room]; player.pos.x = Math.max(r.x - r.w / 2 + 0.5, Math.min(r.x + r.w / 2 - 0.5, px)); player.pos.z = Math.max(r.z - r.d / 2 + 0.5, Math.min(r.z + r.d / 2 - 0.5, pz)); if (player.pos.y < 0) player.pos.y = 0; }
  if (myCar.mode === 0) parkMyCar(SAFEHOUSES[0].at); else if (myCar.mode === 3 && drive.car !== myCar) myCar.timer = 1e9; // it never joins the traffic; wrecked, it is back outside the first safehouse 
  for (const s of STATIONS) if (!game.prog.travel.includes(s.id) && Math.hypot(s.at.x - px, s.at.z - pz) < 14) { game.prog.travel.push(s.id); banner(tr('駅を発見', 'STATION FOUND'), tr(`${L(s.name)}：ファストトラベルできます`, `${L(s.name)}: fast travel unlocked`)); redrawMap(); }
  // places glow in the street
  for (const h of SAFEHOUSES) beacon(h.at.x, 0, h.at.z, 1.3, 9, owns(h) ? 0x6aff8a : 0x8d8a86);
  for (const s of CLOTHES_SHOPS) beacon(s.at.x, 0, s.at.z, 1.3, 9, 0xff8ad0);
  for (const g of GARAGES) beacon(g.at.x, 0, g.at.z, 4, 5, 0xffb066);
  for (const s of STATIONS) beacon(s.at.x, 0, s.at.z, 2.4, game.prog.travel.includes(s.id) ? 14 : 40, game.prog.travel.includes(s.id) ? 0x5ad8ff : 0xbfefff);
  const tg = missionTargets();
  if (dest.on && !tg.length) { beacon(dest.x, 0, dest.z, 3, 80, 0x3df0ff); if (Math.hypot(dest.x - px, dest.z - pz) < 12) { clearDest(); toast(tr('目的地に到着', 'You have arrived')); } }
  pathT -= dt; if (pathT <= 0) { pathT = 0.4; repath(); }
  flushBeacons();
});
export function placesInfo() { return { indoor: indoor.room, outfit: game.prog.outfit, hat: Object.keys(hats).find((k) => hats[k].visible) || 'none', tune: { ...game.prog.tune }, myCar: { x: myCar.x, z: myCar.z, mode: myCar.mode, driving: drive.car === myCar }, safehouses: [...game.prog.safehouses], travel: [...game.prog.travel], dest: dest.on ? { x: dest.x, z: dest.z } : null, path: path.length }; }
