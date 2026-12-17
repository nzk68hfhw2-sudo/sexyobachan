// =====================================================================
// STORY — money, missions (story, races, deliveries, collections, time attacks), the phone that lists them,
// and the two things every later file borrows: light beacons in the street and "press E here" spots.
// The rules are in src/missions/engine.ts and the missions themselves in src/missions/data.ts.
// =====================================================================
import './54_rides.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, GUNS, chime, equip, gunName, miniMarks, player, scene, starGot, state, toast, weapon } from './main.js';
import { world } from './10_destroy.js';
import { drive, nearestCar, setToggleCar, toggleCar } from './11_cars.js';
import { banner } from './13_chaos.js';
import { clearEnemies, onEnemy, spawnGroup } from './17_enemies.js';
import { heli } from './18_heli.js';
import { tank } from './29_tank.js';
import { pads } from './47_roof.js';
import { onFrame } from './50_gfx.js';
import { onWanted, wanted } from './53_wanted.js';
import { nearestRide, ride, vehicleKind } from './54_rides.js';
import { MissionBook } from './missions/engine.ts';
import { MISSIONS, WEAPON_IDS, weaponChapter } from './missions/data.ts';
import { showEnding } from './ui/ending.ts';
import { inputMode, key } from './ui/keys.ts';
import { earn } from './game/progress.ts';
import { game, onProgress } from './game/state.ts';
import { lang, onLang, tr } from './i18n/i18n.ts';
import { speakerOf } from './ui/portrait.ts';
export { speakerOf };
import { bridge } from './98_bridge.js';

const L = (p) => p[lang() === 'en' ? 1 : 0]; // a [日本語, English] pair → the current language
export const yen = (n) => '¥' + Math.floor(n).toLocaleString(lang() === 'en' ? 'en-US' : 'ja-JP');

// ---------- beacons: columns of light that mark places ----------
const BEACON_N = 96, _m = new THREE.Matrix4(), _c = new THREE.Color();
export const beaconMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, fog: false }), BEACON_N);
beaconMesh.frustumCulled = false; beaconMesh.count = 0; beaconMesh.renderOrder = 5; scene.add(beaconMesh);
let beaconK = 0;
/** Draw a beacon this frame (call every frame from an onFrame handler). */
export function beacon(x, y, z, r, h, color) {
  if (beaconK >= BEACON_N || Math.hypot(x - player.pos.x, z - player.pos.z) > 420) return;
  _m.makeScale(r, h, r); _m.setPosition(x, y, z); beaconMesh.setMatrixAt(beaconK, _m); beaconMesh.setColorAt(beaconK, _c.setHex(color)); beaconK++;
}
/** The last onFrame handler of the frame calls this (56_places.js). */
export function flushBeacons() { beaconMesh.count = beaconK; beaconK = 0; beaconMesh.instanceMatrix.needsUpdate = true; if (beaconMesh.instanceColor) beaconMesh.instanceColor.needsUpdate = true; }

// ---------- "press E here" ----------
// { x, z, r, label(): string, act(), when?(): boolean, veh?: true (also usable from a vehicle) }
export const spots = [];
export const prompt = { cur: null };
let talkShown = null;
let skipReq = false, used = null, lastSpot = null, lastSpotAt = 0, simT = 0; // simT: seconds of game time played
// E still answers a spot that was on offer a moment ago (the prompt is refreshed ten times a second, and a jolt — a bump, a launch —
// can take the player out of reach between seeing the prompt and pressing the key)
const SPOT_GRACE = 0.3; // seconds of game time
// a passing remark in the talk box (a shop clerk, 62_interiors.js): it goes away by itself and never holds up the use button
let chatT = 0;
export function chat(text, sec = 3) { if (book.run) return; line = text || null; chatT = text ? sec : 0; } // (no text: the remark is taken away)
const held = () => line && !chatT; // a line of the story is on screen: the use button moves it on
function spotNow() {
  if (prompt.cur) return prompt.cur;
  const s = lastSpot; if (!s || simT - lastSpotAt > SPOT_GRACE || held() || ui.open || tank.ride || heli.ride) return null;
  return Math.hypot(s.x - player.pos.x, s.z - player.pos.z) < s.r + 4 && (!s.when || s.when()) ? s : null;
}
const _toggleCar5 = toggleCar;
setToggleCar(function () {
  if (ui.open) return;
  if (book.run && book.run.def.steps[book.run.step].type === 'say') { skipReq = true; return; } // E moves the conversation on
  const s = spotNow();
  if (chatT) { chatT = 0; line = null; }
  if (s) { lastSpot = null; s.act(); if (drive.car || ride.v) used = s; return; } // from a vehicle a spot answers once: the next E gets out
  _toggleCar5();
});
function findSpot() {
  if (state !== 'play' || tank.ride || heli.ride) return null;
  const inVeh = !!(drive.car || ride.v); let best = null, bd = 1e9;
  if (used && (!inVeh || Math.hypot(used.x - player.pos.x, used.z - player.pos.z) > used.r + 8)) used = null;
  for (const s of spots) {
    if ((inVeh && !s.veh) || s === used) continue;
    const d = Math.hypot(s.x - player.pos.x, s.z - player.pos.z);
    if (d < (inVeh ? s.r + 4 : s.r) && d < bd && Math.abs(player.pos.y - (s.y || 0)) < 6 && (!s.when || s.when())) { bd = d; best = s; }
  }
  return best;
}

// ---------- screen furniture (the elements and their look are in index.html) ----------
$('talk').addEventListener('pointerdown', (e) => { e.stopPropagation(); skipReq = true; }); // a tap (or click) on the line moves the conversation on
// one menu at a time; the game waits while it is open
export const ui = { open: null };
export function closeMenu() { if (ui.open) { ui.open.remove(); ui.open = null; bridge.paused = false; } }
/** items: [{ label, right?, act?, disabled?, done? }] — or a string for a heading. Stays open after a choice unless act returns true. */
export function openMenu(id, title, sub, items) {
  closeMenu();
  const root = document.createElement('div'); root.id = id; const box = document.createElement('div'); box.className = 'box'; root.appendChild(box);
  const h = document.createElement('h2'); h.textContent = title; const s = document.createElement('div'); s.className = 'sub'; s.textContent = sub || ''; box.append(h, s);
  for (const it of items()) {
    if (typeof it === 'string') { const e = document.createElement('h3'); e.textContent = it; box.appendChild(e); continue; }
    const b = document.createElement('button'), a = document.createElement('span'), c = document.createElement('span'); a.textContent = it.label; c.textContent = it.right || ''; b.append(a, c);
    if (it.id) b.dataset.id = it.id; if (it.done) b.className = 'done'; b.disabled = !!it.disabled || !it.act;
    b.addEventListener('click', (e) => { if (e.detail && !armed) return; const at = box.scrollTop; if (it.act() === true) closeMenu(); else if (ui.open === root) { openMenu(id, title, sub, items); ui.open.firstChild.scrollTop = at; } });
    box.appendChild(b);
  }
  const x = document.createElement('button'); x.dataset.id = 'close'; x.dataset.back = '1'; x.innerHTML = `<span>${tr('とじる', 'Close')}</span><span>Esc</span>`; x.addEventListener('click', (e) => { if (!e.detail || armed) closeMenu(); }); box.appendChild(x);
  // a tap on a phone opens the menu on its press, and its click then lands on whatever is under the finger: a click counts
  // only after a press in the menu itself (keys and pads click with detail 0), and a tap outside the box closes it only if it began there
  let downHere = false, armed = false; root.addEventListener('pointerdown', (e) => { armed = true; downHere = e.target === root; }, true);
  root.addEventListener('click', (e) => { if (e.target === root && downHere) closeMenu(); });
  $('app').appendChild(root); ui.open = root; bridge.paused = true; // the city waits while a menu is open
  $('prompt').style.display = 'none'; // (the frame handler that would hide it does not run while the city waits)
}
window.addEventListener('keydown', (e) => {
  if (ui.open && (e.code === 'Escape' || e.code === 'KeyN')) { e.stopImmediatePropagation(); e.preventDefault(); closeMenu(); return; }
  if (state !== 'play' || ui.open || (e.target && e.target.tagName === 'INPUT')) return;
  if (e.code === 'KeyN' && !e.repeat) openPhone();
  if (e.code === 'Enter' && book.run) skipReq = true;
}); // not in the capture phase: rebound keys arrive translated (src/input/dom.ts), and this file's listeners were added before the pause menu's

// ---------- missions ----------
export let book = new MissionBook(MISSIONS, game.prog);
let stars0 = starGot;
onProgress(() => { book = new MissionBook(MISSIONS, game.prog); stars0 = starGot; line = null; });
const KIND = { story: [0xffd84a, 'ストーリー', 'Story'], race: [0xff5a5a, 'レース', 'Race'], delivery: [0x6aff8a, '配達', 'Delivery'], collect: [0x5ad8ff, '収集', 'Collection'], time: [0xc48aff, 'タイムアタック', 'Time attack'] };
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let line = null, lastX = 0, lastZ = 0, kmh = 0;
function view() {
  return { x: player.pos.x, y: player.pos.y, z: player.pos.z, vehicle: tank.ride ? 'tank' : heli.ride ? 'heli' : vehicleKind(),
    counters: { buildings: world.destroyed || 0, cars: world.carBoom || 0, signs: world.signHit || 0, enemies: world.enemyKill || 0, bosses: world.bossKill || 0 }, wantedLevel: wanted.level, wantedPhase: wanted.phase, kmh, skip: skipReq };
}
/** how fast the player is really moving, whatever they ride (from the distance covered each frame) */
export const speedKmh = () => kmh;
export function startMission(id) {
  if (tank.ride || heli.ride) { toast(tr('この乗り物に乗ったままでは受けられません', 'You cannot take a job from this vehicle')); return false; }
  if (!book.start(id)) return false;
  const d = book.run.def; banner(L(d.title), L(d.brief)); chime(); line = null; chatT = 0; return true;
}
export function abortMission(reason) {
  if (!book.run) return; const d = book.run.def; book.abort(); line = null; clearEnemies(MISSION_TAG);
  banner(tr('ミッション失敗', 'MISSION FAILED'), L(d.title) + tr('：', ': ') + (reason || tr('中止しました', 'Abandoned')));
}
onWanted((e) => { if (e === 'busted' && book.run) abortMission(tr('逮捕されました', 'Busted')); });
onEnemy((e) => { if (e === 'down' && book.run) abortMission(tr('たおされました', 'Knocked out')); });
/** enemies a mission step asked for carry this tag, so they can be taken away when the mission ends */
const MISSION_TAG = 'mission';
// the givers: one spot for every mission; which ones are live is decided when asked
for (const d of MISSIONS) {
  spots.push({ x: d.giver.x, z: d.giver.z, r: 5, veh: true, mission: d,
    when: () => !book.run && (d.kind === 'story' ? book.nextStory() === d : book.available().includes(d)),
    label: () => { const pay = yen(book.isDone(d.id) ? d.reward * 0.3 : d.reward); return tr(`${L(d.title)}（報酬 ${pay}）`, `${L(d.title)} (reward ${pay})`); }, act: () => startMission(d.id) });
}
const giverMarks = MISSIONS.map(() => { const m = { x: 0, z: 0, c: '#fff', on: false, near: true }; miniMarks.push(m); return m; });
const targetMarks = Array.from({ length: 8 }, () => { const m = { x: 0, z: 0, c: '#ffe14a', on: false }; miniMarks.push(m); return m; });
/** where the player should go next: the mission's targets, or nothing */
export function missionTargets() { const o = book.run && book.run.objective(); return o ? o.targets : []; }
function handle(ev) {
  const done = book.run ? null : lastRun; // the mission that just ended, if one did
  for (const e of ev) {
    if (e.type === 'line') { line = L(e.text); chatT = 0; }
    else if (e.type === 'step') { line = null; chime(); }
    else if (e.type === 'spawn') spawnGroup({ x: e.group.at.x, z: e.group.at.z, drones: e.group.drones || 0, walkers: e.group.walkers || 0, boss: e.group.boss, tag: MISSION_TAG, aggro: true });
    else if (e.type === 'point') { chime(); toast(e.left ? tr(`あと ${e.left}`, `${e.left} to go`) : tr('すべてクリア！', 'All done!')); }
    else if (e.type === 'done') { line = null; chime(); clearEnemies(MISSION_TAG); banner(tr('ミッション達成', 'MISSION COMPLETE'), `+${yen(e.reward)}` + (e.time > 0 ? `　${fmt(e.time)}${e.best ? tr('（自己ベスト）', ' (personal best)') : ''}` : '') + (e.first ? '' : tr('（2回目以降は30%）', ' (30% on replays)'))); if (e.first) reward(done); window.dispatchEvent(new CustomEvent('gc-autosave')); }
    else if (e.type === 'failed') { line = null; clearEnemies(MISSION_TAG); banner(tr('ミッション失敗', 'MISSION FAILED'), e.reason === 'time' ? tr('時間切れ', 'Out of time') : tr('中止しました', 'Abandoned')); }
  }
}
const metres = (p) => Math.round(Math.hypot(p.x - player.pos.x, p.z - player.pos.z)) + ' m';
/** The objective line (always on screen): [heading, text, time left or '', late?] — the mission's step, else the next chapter and how far it is. */
function objective() {
  const run = book.run;
  if (run) {
    const o = run.objective(), c = run.count(view()), say = run.def.steps[run.step].type === 'say'; // (a line of dialogue is in the talk box already)
    return [L(run.def.title), o && !say ? L(o.text) + (o.progress ? `　${o.progress[0]} / ${o.progress[1]}` : c ? `　${c[0]} / ${c[1]}` : '') : '',
      o && !say && o.timeLeft !== undefined ? `${tr('残り', 'left')} ${fmt(Math.max(0, o.timeLeft))}` : '', !!o && o.timeLeft < 20];
  }
  const nx = book.nextStory();
  if (nx) return [tr('次の目標', 'Next'), `${L(nx.title)}　${metres(nx.giver)}`, '', false];
  let near = null, nd = 1e9; // the story is over: the nearest job that can be taken
  for (const d of book.available()) { const q = Math.hypot(d.giver.x - player.pos.x, d.giver.z - player.pos.z); if (q < nd) { nd = q; near = d; } }
  return [tr('フリープレイ', 'Free play'), near ? `${tr(KIND[near.kind][1], KIND[near.kind][2])}${tr('：', ': ')}${L(near.title)}　${metres(near.giver)}` : tr('街を自由に走ろう', 'The city is yours'), '', false];
}
// ---------- hints: what the use button would do right here, and what the vehicle under you can do ----------
let vehKind = null, vehAt = 0;
/** [text, soft] — soft: the quiet look (the gold one is kept for the places that offer something). null: nothing to say */
function hint() {
  const use = (ja, en) => (inputMode() === 'touch' ? tr(ja, en) : key('use') + tr('：', ': ') + tr(ja, en));
  const px = player.pos.x, pz = player.pos.z, veh = tank.ride ? 'tank' : heli.ride ? 'heli' : vehicleKind();
  if (veh !== vehKind) { vehKind = veh; vehAt = simT; }
  if (veh) { // for a few seconds after getting in: how to work it
    if (simT - vehAt > 7) return null;
    const out = use('降りる', 'get out'), sep = '　';
    if (inputMode() === 'touch') return [veh === 'heli' ? tr('上昇・下降ボタンで高さを変える', 'UP and DOWN change your height') : veh === 'tank' ? tr('FIRE：主砲', 'FIRE: main gun') : tr('スティックを行きたい方向へ倒すと走る（真下でバック）', 'Push the stick where you want to go (straight down reverses)'), true];
    return [veh === 'heli' ? `${key('jump')}${tr('：上昇', ': climb')}${sep}${key('down')}${tr('：下降', ': descend')}${sep}${out}` : veh === 'tank' ? `${key('fire')}${tr('：主砲', ': main gun')}${sep}${out}` : veh === 'car' ? `${key('brake')}${tr('：ハンドブレーキ', ': handbrake')}${sep}${key('view')}${tr('：視点', ': view')}${sep}${out}` : out, true];
  }
  if (player.indoor) return null;
  // the same order the use button follows: bike or boat if nearer than any car, the tank, the helicopter, a car
  const r = nearestRide(5), c = nearestCar(6);
  if (r && (!c || r.d <= Math.hypot(c.x - px, c.z - pz))) return [r.v.kind === 'bike' ? use('バイクに乗る', 'ride the bike') : use('ボートに乗る', 'board the boat'), true];
  if (Math.hypot(tank.x - px, tank.z - pz) < 6.5 && Math.abs(tank.y - player.pos.y) < 6) return [use('戦車に乗る', 'board the tank'), true];
  if (Math.hypot(heli.x - px, heli.z - pz) < 5.5 && Math.abs(heli.y - player.pos.y) < 4) return [use('ヘリコプターに乗る', 'board the helicopter'), true];
  if (c) return [use('車に乗る', 'get in the car'), true];
  for (const m of pads) if (Math.abs(m.x - px) < 5 && Math.abs(m.z - pz) < 5 && Math.abs((m.y || 0) - player.pos.y) < 3) return [tr('ジャンプ台：上に乗ると高く飛べる', 'Jump pad: step on it to launch'), true];
  return null;
}
export const talking = () => !!held();
let objSig = '', moneyWas = -1, starsWas = -1, showT = 0;
function hud(t) {
  const story = $('story'), talk = $('talk'), pr = $('prompt');
  const o = objective(), sig = o.join('|');
  story.style.display = 'block';
  if (sig !== objSig) {
    objSig = sig; story.textContent = '';
    const b = document.createElement('b'); b.textContent = o[0]; story.append(b, o[1]);
    if (o[2]) { const i = document.createElement('i'); i.textContent = o[2]; if (o[3]) i.className = 'late'; story.appendChild(i); }
  }
  talk.style.display = line ? 'block' : 'none';
  if (!line) talkShown = null;
  else if (line !== talkShown) { talkShown = line; // (built once per line, not once per refresh)
    const who = speakerOf(line), s = document.createElement('small'); talk.textContent = ''; talk.classList.toggle('face', !!who.face);
    if (who.face) { const im = document.createElement('img'); im.src = who.face; im.alt = ''; const b = document.createElement('b'); b.textContent = who.name; talk.append(im, b); }
    talk.append(who.text); s.textContent = inputMode() === 'touch' ? tr('タップ：次へ', 'Tap: next') : `${key('use')}${tr('：次へ', ': next')}`; talk.appendChild(s); }
  prompt.cur = held() || ui.open ? null : findSpot();
  if (prompt.cur) { lastSpot = prompt.cur; lastSpotAt = simT; }
  const h = prompt.cur ? [(inputMode() === 'touch' ? '' : key('use') + tr('：', ': ')) + prompt.cur.label(), false] : held() || ui.open || state !== 'play' ? null : hint();
  pr.style.display = h ? 'block' : 'none';
  if (h) { if (pr.textContent !== h[0]) pr.textContent = h[0]; pr.classList.toggle('soft', h[1]); }
  // money and the star count show up when they change and wherever something can be bought; the speed only in a vehicle
  if (game.prog.money !== moneyWas || starGot !== starsWas) { if (moneyWas >= 0) showT = simT + 6; moneyWas = game.prog.money; starsWas = starGot; $('money').textContent = yen(moneyWas); }
  const show = simT < showT || !!prompt.cur; $('money').classList.toggle('hide', !show); $('stars').classList.toggle('hide', !show);
  const sp = vehKind ? `${Math.round(kmh)} km/h` : ''; if ($('hudKmh').textContent !== sp) $('hudKmh').textContent = sp;
}
let hudT = 0, endAt = 0, lastRun = null, lastGun = 0, lockSig = ''; // (the last three belong to the weapon locks further down)
const LAST_CHAPTER = MISSIONS.filter((m) => m.kind === 'story').pop().id;
onFrame((dt) => {
  const t = performance.now() / 1000;
  if (state !== 'play') { $('story').style.display = $('talk').style.display = $('prompt').style.display = 'none'; objSig = ''; closeMenu(); return; }
  simT += dt;
  if (chatT > 0 && (chatT -= dt) <= 0) { chatT = 0; line = null; }
  if (dt > 0) { const sp = Math.hypot(player.pos.x - lastX, player.pos.z - lastZ) / dt * 3.6; kmh += ((sp < 400 ? sp : kmh) - kmh) * Math.min(1, dt * 6); } // a teleport is not a speed
  lastX = player.pos.x; lastZ = player.pos.z;
  if (starGot > stars0) earn(game.prog, (starGot - stars0) * 200); stars0 = starGot; // a star is worth a little money too
  if (book.run) { lastRun = book.run.def; handle(book.update(dt, view())); }
  weaponLocks();
  // the ending: once, a few seconds after the last chapter is done (also for a save that finished the story before the ending existed)
  if (!game.prog.ending && !book.run && book.isDone(LAST_CHAPTER)) { if (!endAt) endAt = t + 3.6; else if (t >= endAt) { endAt = 0; game.prog.ending = true; showEnding(); window.dispatchEvent(new CustomEvent('gc-autosave')); } } else endAt = 0;
  skipReq = false;
  // beacons and minimap marks: the givers that are live, then the current targets
  const run = book.run, next = run ? null : book.nextStory(), avail = run ? [] : book.available(), pulse = 0.85 + Math.sin(t * 3) * 0.15;
  MISSIONS.forEach((d, k) => {
    const live = !run && (d.kind === 'story' ? d === next : avail.includes(d)), m = giverMarks[k];
    m.on = live; if (!live) return; m.x = d.giver.x; m.z = d.giver.z; m.c = '#' + KIND[d.kind][0].toString(16).padStart(6, '0'); m.near = d.kind !== 'story';
    beacon(d.giver.x, 0, d.giver.z, 2.2 * pulse, d.kind === 'story' ? 60 : 26, KIND[d.kind][0]);
  });
  const tg = missionTargets();
  targetMarks.forEach((m, k) => { m.on = k < tg.length; if (m.on) { m.x = tg[k].x; m.z = tg[k].z; m.c = k === 0 ? '#ffe14a' : '#b89a2a'; m.near = k > 0; } });
  const o = run && run.objective(), rad = o && o.vehicle === 'boat' ? 16 : o && o.vehicle ? 10 : 6;
  tg.forEach((p, k) => beacon(p.x, Math.abs(p.x) > 933 || Math.abs(p.z) > 933 ? -1.6 : 0, p.z, (k === 0 ? rad : rad * 0.6) * (k === 0 ? pulse : 1), k === 0 ? 70 : 18, k === 0 ? 0xffe14a : 0xb89a2a));
  hudT -= dt; if (hudT <= 0) { hudT = 0.1; hud(t); }
});
onLang(() => { hudT = 0; lockSig = objSig = ''; });

// ---------- weapons are earned: each story chapter's client hands some over (src/missions/data.ts) ----------
GUNS.forEach((g, k) => { if (k < WEAPON_IDS.length && !g.id) g.id = WEAPON_IDS[k]; }); // later files give their own guns an id (or none: always available)
const chapterOf = (g) => (g.id ? weaponChapter(g.id) : undefined);
let allGuns = false; // the automated tests hand over every weapon without playing the story
export const setAllGuns = (v) => { allGuns = !!v; };
export const gunLocked = (g) => { if (allGuns) return false; const m = chapterOf(g); return !!m && !book.isDone(m); };
function weaponLocks() {
  const n = GUNS.length;
  if (gunLocked(GUNS[weapon.i])) { // the player switched to a gun they do not have yet
    const want = GUNS[weapon.i], step = weapon.i === (lastGun + 1) % n ? 1 : weapon.i === (lastGun + n - 1) % n ? -1 : 0;
    let k = step ? weapon.i : lastGun; // next / previous skips over the locked ones; picking one directly keeps the gun in hand
    for (let q = 0; step && q < n && gunLocked(GUNS[k]); q++) k = (k + step + n) % n;
    if (gunLocked(GUNS[k])) k = 0;
    equip(k);
    if (!step) { const n = MISSIONS.findIndex((m) => m.id === chapterOf(want)) + 1; toast(tr(`${gunName(want)}：ストーリー第${n}話でもらえます`, `${gunName(want)}: a reward of story chapter ${n}`)); }
  }
  lastGun = weapon.i;
  const sig = GUNS.map((g) => (gunLocked(g) ? 0 : 1)).join('') + GUNS.length; if (sig === lockSig) return; lockSig = sig;
  document.querySelectorAll('#weapons button').forEach((b, k) => { // the weapon bar: locked ones are dimmed; names follow the language
    const g = GUNS[k]; if (!g) return; b.classList.toggle('locked', gunLocked(g));
    b.textContent = ''; const i = document.createElement('i'), n = document.createElement('span'); i.textContent = k < 10 ? String((k + 1) % 10) : '★'; n.textContent = b.title = gunName(g); b.append(i, n);
  });
}
/** what finishing a mission for the first time hands over, besides the money: the weapons of that chapter */
function reward(def) {
  if (!def) return;
  const got = GUNS.filter((g) => chapterOf(g) === def.id);
  if (got.length) setTimeout(() => { if (state === 'play') { banner(tr('新しい武器', 'NEW WEAPON'), got.map(gunName).join('　')); chime(); } }, 3600);
}

// ---------- the phone: every mission, what it pays, the best time ----------
export function openPhone() {
  const [dn, all] = book.count();
  openMenu('phone', tr('スマホ：ミッション一覧', 'Phone: missions'), `${tr('所持金', 'Money')} ${yen(game.prog.money)}　${tr('達成', 'Done')} ${dn} / ${all}`, () => {
    const out = [];
    if (book.run) out.push({ id: 'abort', label: tr(`「${L(book.run.def.title)}」を中止する`, `Abandon "${L(book.run.def.title)}"`), right: '✕', act: () => { abortMission(); return true; } });
    for (const kind of ['story', 'race', 'delivery', 'collect', 'time']) {
      const [a, b] = book.count(kind); out.push(`${tr(KIND[kind][1], KIND[kind][2])}　${a} / ${b}`);
      for (const d of MISSIONS) {
        if (d.kind !== kind) continue;
        const rec = game.prog.missions[d.id], open = book.available().includes(d) && (kind !== 'story' || book.isDone(d.id) || book.nextStory() === d);
        out.push({ id: d.id, done: book.isDone(d.id), disabled: !open, label: open ? L(d.title) : tr('？？？（前の話をクリアすると出ます）', '??? (finish the chapter before)'),
          right: (rec && rec.best !== undefined ? fmt(rec.best) + '　' : '') + yen(d.reward),
          act: () => { setDest(d.giver.x, d.giver.z); toast(tr('マップに目的地をセットしました', 'Destination set on the map')); return true; } });
      }
    }
    return out;
  });
}
// the destination is drawn by 56_places.js; kept here so the phone can set it
export const dest = { on: false, x: 0, z: 0 };
export function setDest(x, z) { dest.on = true; dest.x = x; dest.z = z; game.prog.dest = { x, z }; }
export function clearDest() { dest.on = false; game.prog.dest = null; }
onProgress(() => { const d = game.prog.dest; dest.on = !!d; if (d) { dest.x = d.x; dest.z = d.z; } });
export function storyInfo() {
  const r = book.run, o = r && r.objective();
  return { money: game.prog.money, mission: r ? r.def.id : null, step: r ? r.step : -1, stepType: r ? r.def.steps[r.step].type : null, status: r ? r.status : null, time: r ? r.time : 0,
    targets: o ? o.targets : [], vehicle: o ? o.vehicle || null : null, foot: !!(o && o.foot), line, prompt: prompt.cur ? prompt.cur.label() : null, done: book.count()[0], total: book.count()[1], next: book.nextStory() ? book.nextStory().id : null, menu: ui.open ? ui.open.id : null };
}
