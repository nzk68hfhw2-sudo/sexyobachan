// =====================================================================
// ENEMIES — security robots and drones gone haywire: the one faction the player fights.
// Small drones (fly in swarms, weak bolts), walker robots (on the ground: punch up close, shoot from afar) and three
// bosses (heavy mech, gunship, spider tank) with a health bar, a distance readout and a reward.
// Also here: the player's health, since these are the things that take it away.
// Everything is drawn from boxes and cylinders built in code; drones and walkers are instanced.
// =====================================================================
import './16_weapons2.js'; // load order: the previous file first
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { $, CURB, V3, actx, camYaw, camera, chime, groundY, isTouch, mapHooks, miniMarks, player, pushOut, scene, sfxOut, snapToRoad, solidAt, spark, state } from './main.js';
import { debrisBurst, rectAt, rumble, setShake, shake, world } from './10_destroy.js';
import { drive, toggleCar } from './11_cars.js';
import { addChaos, banner } from './13_chaos.js';
import { heli } from './18_heli.js';
import { tank } from './29_tank.js';
import { perk } from './43_shop.js';
import { leaveRide, ride, scare } from './54_rides.js';
import { goOut } from './56_places.js';
import { HOSPITAL } from './game/catalog.ts';
import { earn, fine } from './game/progress.ts';
import { game } from './game/state.ts';
import { route } from './nav/route.ts';
import { tr } from './i18n/i18n.ts';
import { hitMark, hurtFrom, killSound } from './gfx/feel.js';

Object.assign(world, { enemyKill: 0, bossKill: 0, downs: 0 });
const DRONE_MAX = isTouch ? 10 : 20, WALKER_MAX = isTouch ? 5 : 10, BOLT_MAX = isTouch ? 28 : 48;
// hp, body radius, height, speed (m/s), score and money for a kill
const KINDS = {
  drone: { hp: 6, r: 0.9, h: 0.9, fly: true, sp: 10, score: 80, money: 0 },
  walker: { hp: 45, r: 0.8, h: 2.5, fly: false, sp: 4.6, score: 300, money: 60 },
  mech: { boss: true, name: ['ヘビーメック', 'Heavy Mech'], hp: 800, r: 2.4, h: 7, fly: false, sp: 3.4, score: 6000, money: 2500 },
  gunship: { boss: true, name: ['ガンシップ', 'Gunship'], hp: 600, r: 3.4, h: 2.6, fly: true, sp: 14, score: 6000, money: 2500 },
  spider: { boss: true, name: ['スパイダータンク', 'Spider Tank'], hp: 700, r: 3, h: 3.2, fly: false, sp: 8.5, score: 6000, money: 2500 },
};
export const BOSSES = ['mech', 'gunship', 'spider'];
export const enemies = []; // the live ones
const subs = [];
/** fn(event, detail): 'kill' { kind, boss, tag } | 'cleared' { tag } (the last enemy of a tagged group is gone) | 'down' (the player was knocked out) */
export function onEnemy(fn) { subs.push(fn); }
const emit = (e, d) => { for (const f of subs) f(e, d); };

// ---------- geometry helpers: painted boxes merged into one mesh ----------
const _c = new THREE.Color();
function paint(g, hex) { const n = g.attributes.position.count, a = new Float32Array(n * 3); _c.setHex(hex); for (let k = 0; k < n; k++) { a[k * 3] = _c.r; a[k * 3 + 1] = _c.g; a[k * 3 + 2] = _c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const pbox = (w, h, d, x, y, z, c, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); return paint(g, c); };
const pcyl = (r0, r1, h, seg, x, y, z, c, rx = 0) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg).toNonIndexed(); g.deleteAttribute('uv'); if (rx) g.rotateX(rx); g.translate(x, y, z); return paint(g, c); };
const merged = (list) => mergeGeometries(list.map((g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; }));
const STEEL = 0x3a4150, DARK = 0x1c2028, WHITE = 0xe6e9f0, WARN = 0xffb22e;
const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.1, emissive: 0x20242c }); // a little light of their own: they must read against a dark street
const bossMat = bodyMat.clone(); // the bosses' own copy: it flashes white when a shot lands
const glowMat = new THREE.MeshBasicMaterial({ color: 0xff4030 });
function instanced(geo, mat, n) { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = !isTouch && mat === bodyMat; m.setColorAt(0, _c.setHex(0xffffff)); scene.add(m); return m; }

// ---------- small drone: a pod with four rotors and one red eye ----------
const droneMesh = instanced(merged([
  pbox(0.8, 0.3, 0.8, 0, 0, 0, STEEL), pbox(0.5, 0.16, 0.5, 0, -0.2, 0, DARK),
  pbox(1.9, 0.07, 0.14, 0, 0.05, 0, DARK, Math.PI / 4), pbox(1.9, 0.07, 0.14, 0, 0.05, 0, DARK, -Math.PI / 4),
  ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => pcyl(0.36, 0.36, 0.04, 10, a * 0.67, 0.14, b * 0.67, WARN)),
]), bodyMat, DRONE_MAX);
// ---------- walker robot: white body with a hazard stripe, dark legs, a gun on the right arm ----------
const walkerMesh = instanced(merged([
  pbox(1.05, 0.95, 0.7, 0, 1.6, 0, WHITE), pbox(1.07, 0.16, 0.72, 0, 1.45, 0, WARN), pbox(0.6, 0.3, 0.5, 0, 1.0, 0, DARK),
  pbox(0.6, 0.42, 0.56, 0, 2.3, 0.02, STEEL), pbox(0.26, 0.9, 0.26, -0.68, 1.55, 0, STEEL), pbox(0.26, 0.5, 0.26, 0.68, 1.75, 0, STEEL),
  pbox(0.22, 0.22, 0.95, 0.68, 1.45, 0.4, DARK),
]), bodyMat, WALKER_MAX);
const legMesh = instanced(pbox(0.3, 1.0, 0.34, 0, -0.5, 0, DARK), bodyMat, WALKER_MAX * 2);
// the eyes of both, lit whatever the hour
const eyeMesh = instanced(new THREE.BoxGeometry(1, 1, 1), glowMat, DRONE_MAX + WALKER_MAX);
// health bars over walkers and the boss: two quads each (back, fill), turned to the camera
const barMesh = instanced(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, transparent: true, fog: false }), (WALKER_MAX + 1) * 2);
barMesh.renderOrder = 6;
// what they shoot
const boltMesh = instanced(new THREE.BoxGeometry(0.16, 0.16, 1.1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), BOLT_MAX);
const bolts = [];
for (let k = 0; k < BOLT_MAX; k++) bolts.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, dmg: 0, splash: 0, s: 1, c: 0 });

// ---------- the three bosses: one group each, hidden until it is their turn (one boss at a time) ----------
const bossRig = {};
{
  const part = (list, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(merged(list), bossMat); m.position.set(x, y, z); m.castShadow = !isTouch; parent.add(m); return m; };
  const glow = (w, h, d, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glowMat); m.position.set(x, y, z); parent.add(m); return m; };
  // heavy mech: a walking gun platform, seven metres tall
  let g = new THREE.Group();
  part([pbox(3.4, 2.2, 2.4, 0, 4.6, 0, STEEL), pbox(3.5, 0.3, 2.5, 0, 4.1, 0, WARN), pbox(1.6, 1.1, 1.5, 0, 6.1, 0.3, DARK), pbox(2.0, 0.9, 1.6, 0, 3.2, 0, DARK),
    pbox(1.1, 1.3, 1.4, -2.3, 5.0, 0, WHITE), pbox(1.1, 1.3, 1.4, 2.3, 5.0, 0, WHITE), pcyl(0.32, 0.32, 3.0, 8, -2.3, 4.9, 1.6, DARK, Math.PI / 2), pcyl(0.32, 0.32, 3.0, 8, 2.3, 4.9, 1.6, DARK, Math.PI / 2)], g);
  glow(1.2, 0.3, 0.1, 0, 6.15, 1.06, g);
  const leg = () => [pbox(0.9, 1.7, 1.0, 0, -0.75, 0, STEEL), pbox(0.75, 1.5, 0.85, 0, -2.2, 0.15, DARK), pbox(1.2, 0.4, 1.9, 0, -2.85, 0.35, WARN)];
  bossRig.mech = { g, legs: [part(leg(), g, -1.05, 3.05, 0), part(leg(), g, 1.05, 3.05, 0)], muz: [-2.3, 4.9, 3.2] };
  // gunship: a wide armoured drone carried by two big rotors
  g = new THREE.Group();
  part([pbox(3.2, 1.3, 5.0, 0, 0, 0, STEEL), pbox(2.2, 0.8, 1.6, 0, 0.2, 2.9, DARK), pbox(8.4, 0.3, 1.3, 0, 0.5, -0.3, DARK), pbox(3.3, 0.2, 5.1, 0, -0.45, 0, WARN),
    pcyl(1.0, 1.0, 0.5, 12, -4.2, 0.7, -0.3, WHITE), pcyl(1.0, 1.0, 0.5, 12, 4.2, 0.7, -0.3, WHITE), pbox(0.5, 1.6, 1.8, 0, 0.9, -2.6, WHITE), pcyl(0.2, 0.2, 2.2, 8, 0, -0.9, 1.6, DARK, Math.PI / 2)], g);
  glow(1.6, 0.25, 0.1, 0, 0.25, 3.72, g);
  const rotor = (x) => part([pbox(4.6, 0.06, 0.34, 0, 0, 0, DARK), pbox(0.34, 0.06, 4.6, 0, 0, 0, DARK)], g, x, 1.05, -0.3);
  bossRig.gunship = { g, rotors: [rotor(-4.2), rotor(4.2)], muz: [0, -0.9, 2.8] };
  // spider tank: a low hull on six legs with a turret on top
  g = new THREE.Group();
  part([pcyl(2.3, 2.6, 1.1, 6, 0, 1.9, 0, STEEL), pcyl(2.65, 2.65, 0.22, 6, 0, 1.4, 0, WARN), pcyl(1.2, 1.5, 0.9, 8, 0, 2.85, 0, WHITE), pcyl(0.24, 0.24, 2.6, 8, 0, 2.9, 1.9, DARK, Math.PI / 2)], g);
  glow(0.9, 0.22, 0.1, 0, 3.0, 1.42, g);
  const legs = [];
  for (let k = 0; k < 6; k++) {
    const a = (k < 3 ? -1 : 1) * (Math.PI / 2 + ((k % 3) - 1) * 0.85), m = part([pbox(2.6, 0.34, 0.34, 1.15, 0.55, 0, DARK, 0, 0.5), pbox(0.3, 2.7, 0.3, 2.4, -0.2, 0, STEEL, 0, -0.12), pbox(0.5, 0.2, 0.5, 2.56, -1.5, 0, WARN)], g, Math.sin(a) * 2.0, 1.6, Math.cos(a) * 2.0);
    m.userData.a = a - Math.PI / 2; legs.push(m);
  }
  bossRig.spider = { g, legs, muz: [0, 2.9, 3.2] };
  for (const k of BOSSES) { bossRig[k].g.visible = false; scene.add(bossRig[k].g); }
}
const bossMark = { x: 0, z: 0, c: '#ff3b30', on: false };
miniMarks.push(bossMark);
// every enemy in range is a red dot on the minimap
mapHooks.mini.push((g, to, W) => { g.fillStyle = '#ff3b30'; for (const e of enemies) { if (KINDS[e.kind].boss) continue; const [x, y] = to(e.x, e.z); if (Math.hypot(x, y) < W / 2 - 8) g.fillRect(x - 4, y - 4, 8, 8); } });

// ---------- sounds (synthesised) ----------
function blip(f0, f1, dur, vol, type) {
  if (!actx) return; const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(sfxOut()); o.start(t); o.stop(t + dur + 0.03);
}
/** louder the nearer it is to the player; silent beyond 80 m */
const loud = (x, z) => Math.max(0, 1 - Math.hypot(x - player.pos.x, z - player.pos.z) / 80);

// ---------- the player's health ----------
export const hp = { v: 100, max: 100, t: 0, inv: 0, flash: 0 };
const hpEl = document.createElement('div'), hurtEl = document.createElement('div');
{
  hpEl.id = 'hpBar'; hpEl.innerHTML = '<b>HP</b><span><i></i></span>'; $('hudName').after(hpEl);
  hurtEl.id = 'hurt'; $('hud').appendChild(hurtEl);
}
const inVehicle = () => !!(drive.car || tank.ride || heli.ride || ride.v);
export function healPlayer(n) { hp.v = Math.min(hp.max, hp.v + n); }
/** Takes health away (a vehicle's shell takes most of it). At zero the player wakes up outside the hospital. sx, sz: where it came from (an arc on screen points that way). */
export function hurtPlayer(d, sx, sz) {
  if (state !== 'play' || hp.inv > 0 || player.indoor) return;
  if (sx !== undefined) { const dx = sx - player.pos.x, dz = sz - player.pos.z; hurtFrom(Math.atan2(dx * Math.cos(camYaw) - dz * Math.sin(camYaw), -dx * Math.sin(camYaw) - dz * Math.cos(camYaw))); }
  hp.v -= d * (tank.ride ? 0.15 : inVehicle() ? 0.5 : 1); hp.t = 8; hp.flash = 1; player.hitT = Math.max(player.hitT || 0, 0.35);
  blip(160, 60, 0.18, 0.2, 'sawtooth');
  if (hp.v <= 0) knockOut();
}
function knockOut() {
  goOut(); if (ride.v) leaveRide(); else if (drive.car || tank.ride || heli.ride) toggleCar(); // out of whatever they were in
  const paid = fine(game.prog, 200); world.downs++;
  player.pos.set(HOSPITAL.at.x, CURB, HOSPITAL.at.z); player.vel.set(0, 0, 0); player.vy = 0; player.onGround = true; player.roof = null; player.climb = null;
  hp.v = hp.max; hp.inv = 4; world.heat = 0;
  clearEnemies(); emit('down');
  banner(tr('ダウン！', 'KNOCKED OUT'), tr(`病院で手当てを受けた（治療費 ¥${paid}）`, `Patched up at the hospital (fee ¥${paid})`));
}

// ---------- spawning ----------
let nextId = 1;
const count = (kind) => { let n = 0; for (const e of enemies) if (e.kind === kind) n++; return n; };
export const bossAlive = () => enemies.find((e) => KINDS[e.kind].boss) || null;
/**
 * Puts one enemy into the city. kind: 'drone' | 'walker' | 'mech' | 'gunship' | 'spider'.
 * opt.tag groups enemies: when the last one with a tag is destroyed, onEnemy hears 'cleared' — and tagged enemies
 * are never tidied away for being far from the player. Returns the enemy, or null when there is no room for it.
 */
export function spawnEnemy(kind, x, z, opt = {}) {
  const K = KINDS[kind]; if (!K) return null;
  if (K.boss ? bossAlive() : count(kind) >= (kind === 'drone' ? DRONE_MAX : WALKER_MAX)) return null;
  if (!K.fly) { // somewhere to stand: bosses on the road, walkers anywhere that is not inside a wall
    if (K.boss) [x, z] = snapToRoad(x, z);
    else for (let k = 0; k < 8 && solidAt(x, 1, z, 1.2); k++) { x += (Math.random() - 0.5) * 12; z += (Math.random() - 0.5) * 12; }
  }
  const gy = groundY(x, z), y = K.fly ? (opt.y !== undefined ? opt.y : gy + (K.boss ? 20 : 6 + Math.random() * 3)) : gy;
  const e = { id: nextId++, kind, x, y, z, vx: 0, vy: 0, vz: 0, yaw: Math.random() * 6.283, hp: K.hp, max: K.hp, cd: 1 + Math.random() * 2, cd2: 0, ph: Math.random() * 6.283, dir: Math.random() < 0.5 ? 1 : -1,
    tag: opt.tag || null, aggro: !!opt.aggro, hitT: 0, ramT: 0, stun: 0, air: false, fall: 0, side: 0, navT: 0, ax: x, az: z, hx: x, hy: y, hz: z, burst: 0, t: 6 + Math.random() * 6 };
  enemies.push(e);
  if (K.boss) { bossRig[kind].g.visible = true; bossMark.on = true; }
  return e;
}
/** A group around a point: { x, z, drones, walkers, boss, tag, r (spread, metres), aggro }. Returns how many arrived. */
export function spawnGroup(o) {
  const r = o.r || 14, aggro = o.aggro !== false; let n = 0;
  const at = () => { const a = Math.random() * 6.283, d = r * (0.3 + Math.random() * 0.7); return [o.x + Math.sin(a) * d, o.z + Math.cos(a) * d]; };
  if (o.boss && spawnEnemy(o.boss, o.x, o.z, { tag: o.tag, aggro })) n++;
  for (let k = 0; k < (o.walkers || 0); k++) { const [x, z] = at(); if (spawnEnemy('walker', x, z, { tag: o.tag, aggro })) n++; }
  for (let k = 0; k < (o.drones || 0); k++) { const [x, z] = at(); if (spawnEnemy('drone', x, z, { tag: o.tag, aggro })) n++; }
  return n;
}
function remove(e) {
  const k = enemies.indexOf(e); if (k < 0) return; enemies.splice(k, 1);
  if (KINDS[e.kind].boss) { bossRig[e.kind].g.visible = false; bossMark.on = false; bossEl.style.display = 'none'; }
}
/** Takes enemies away without a fight (a tag: only that group; nothing: all of them). */
export function clearEnemies(tag) { for (const e of enemies.slice()) if (tag === undefined || e.tag === tag) { _p.set(e.x, e.y + 1, e.z); spark(_p, 1.5, 0x9ab8ff, 0.3); remove(e); } }
export const tagAlive = (tag) => { let n = 0; for (const e of enemies) if (e.tag === tag) n++; return n; };

// ---------- taking damage ----------
const _p = new V3(), _q = new V3();
export function damageEnemy(e, d) {
  if (e.hp <= 0) return;
  e.hp -= d; e.hitT = 0.12; hitMark(e.hp <= 0);
  if (!e.aggro) for (const o of enemies) if (Math.hypot(o.x - e.x, o.z - e.z) < 40) o.aggro = true; // the whole group turns on whoever shot one of them
  if (e.hp <= 0) destroy(e);
}
function destroy(e) {
  const K = KINDS[e.kind], cy = K.fly ? e.y : e.y + K.h / 2;
  _p.set(e.x, cy, e.z);
  spark(_p, K.boss ? 12 : K.r * 3, 0xff8a30, K.boss ? 0.7 : 0.4); spark(_p, K.boss ? 6 : K.r * 1.6, 0xffe9a0, 0.3);
  debrisBurst(e.x, cy, e.z, K.boss ? 26 : e.kind === 'walker' ? 6 : 3, K.r, 1);
  const near = loud(e.x, e.z);
  if (actx && near > 0) killSound(actx, sfxOut());
  if (K.boss) { rumble(0.9); setShake(Math.max(shake, 0.9 * near)); } else if (near > 0) { blip(420, 50, 0.3, 0.16 * near, 'sawtooth'); if (e.kind === 'walker') rumble(0.25 * near); }
  remove(e);
  world.enemyKill++; addChaos(K.score, null, true); if (K.money) earn(game.prog, K.money);
  if (K.boss) { world.bossKill++; chime(); banner(tr('ボス撃破！', 'BOSS DEFEATED'), tr(`${K.name[0]}　スコア +${K.score.toLocaleString()}　¥${K.money.toLocaleString()}`, `${K.name[1]}  score +${K.score.toLocaleString()}  ¥${K.money.toLocaleString()}`)); }
  emit('kill', { kind: e.kind, boss: !!K.boss, tag: e.tag });
  if (e.tag && !tagAlive(e.tag)) emit('cleared', { tag: e.tag });
}
const inBody = (e, K, x, y, z, pad) => { const lo = K.fly ? e.y - K.h / 2 : e.y; return Math.abs(x - e.x) < K.r + pad && Math.abs(z - e.z) < K.r + pad && y > lo - pad && y < lo + K.h + pad; };
/** A bullet at q: true when it struck an enemy (guns with a blast leave the damage to the blast). */
export function hitEnemy(q, g) {
  for (const e of enemies) {
    const K = KINDS[e.kind]; if (!inBody(e, K, q.x, q.y, q.z, 0.3)) continue;
    if (!g.splash && g.dmg > 0) { damageEnemy(e, g.dmg); if (loud(e.x, e.z) > 0.3) blip(1500, 700, 0.05, 0.05, 'triangle'); }
    return true;
  }
  return false;
}
/** An explosion: everything inside takes damage, less toward the edge. */
export function blastEnemies(x, y, z, R, dmg) {
  for (const e of enemies.slice()) {
    const K = KINDS[e.kind], d = Math.hypot(e.x - x, (K.fly ? e.y : e.y + K.h / 2) - y, e.z - z) - K.r;
    if (d < R) damageEnemy(e, dmg * (1 - Math.max(0, d) / R * 0.6));
  }
}
/** The gravity gun: small ones are thrown into the air and hurt when they land; a boss is shaken and stops for a moment. */
export function liftEnemies(q, R) {
  for (const e of enemies.slice()) {
    if (Math.hypot(e.x - q.x, e.z - q.z) > R + KINDS[e.kind].r) continue;
    if (KINDS[e.kind].boss) { e.stun = 1.5; damageEnemy(e, 40 * perk.dmg); }
    else if (e.kind === 'drone') damageEnemy(e, 10);
    else { e.air = true; e.vy = 15 + Math.random() * 5; e.vx = (Math.random() - 0.5) * 6; e.vz = (Math.random() - 0.5) * 6; e.fall = 30 * perk.dmg; e.aggro = true; }
  }
}
/** Something heavy and fast at (x, y, z): enemies within r are hit and (if small) knocked away along (kx, kz). Returns the biggest thing struck: 0 none, 1 small, 2 boss. */
export function ramEnemies(x, y, z, r, dmg, kx, kz) {
  let hit = 0;
  for (const e of enemies.slice()) {
    const K = KINDS[e.kind];
    if (e.ramT > 0 || Math.hypot(e.x - x, e.z - z) > r + K.r || y > (K.fly ? e.y + K.h / 2 : e.y + K.h) + 1.5 || y < (K.fly ? e.y - K.h / 2 : e.y) - 2.5) continue;
    e.ramT = 0.5; hit = Math.max(hit, K.boss ? 2 : 1);
    if (e.kind === 'walker') { e.air = true; e.vx = kx * 0.6; e.vz = kz * 0.6; e.vy = 7; e.fall = 0; }
    damageEnemy(e, dmg);
  }
  return hit;
}

// ---------- shooting at the player ----------
/** a clear line between two points (buildings block it) */
function clearLine(ax, ay, az, bx, by, bz) {
  const d = Math.hypot(bx - ax, by - ay, bz - az), n = Math.ceil(d / 3);
  for (let k = 1; k < n; k++) { const f = k / n; if (solidAt(ax + (bx - ax) * f, ay + (by - ay) * f, az + (bz - az) * f, 0)) return false; }
  return true;
}
function shoot(x, y, z, P, speed, dmg, spread, splash, color) {
  const b = bolts.find((o) => o.life <= 0); if (!b) return;
  let dx = P.x - x, dy = P.y - y, dz = P.z - z; const d = Math.hypot(dx, dy, dz) || 1;
  dx = dx / d + (Math.random() - 0.5) * spread; dy = dy / d + (Math.random() - 0.5) * spread; dz = dz / d + (Math.random() - 0.5) * spread;
  b.x = x; b.y = y; b.z = z; b.vx = dx * speed; b.vy = dy * speed; b.vz = dz * speed; b.life = 3.2; b.dmg = dmg; b.splash = splash || 0; b.s = splash ? 3 : 1; b.c = color || 0xff5030;
  const v = loud(x, z); if (v > 0) blip(splash ? 220 : 900, splash ? 70 : 260, splash ? 0.3 : 0.12, (splash ? 0.16 : 0.07) * v);
}
const _bm = new THREE.Object3D();
function updateBolts(dt, P) {
  const R = inVehicle() ? 2.2 : 0.8; let n = 0;
  for (const b of bolts) {
    if (b.life <= 0) continue;
    b.life -= dt;
    const ox = b.x, oy = b.y, oz = b.z; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    // how close this step's stretch of flight came to the player
    const sx = b.x - ox, sy = b.y - oy, sz = b.z - oz, L2 = sx * sx + sy * sy + sz * sz || 1, f = Math.max(0, Math.min(1, ((P.x - ox) * sx + (P.y - oy) * sy + (P.z - oz) * sz) / L2));
    const near = Math.hypot(ox + sx * f - P.x, oy + sy * f - P.y, oz + sz * f - P.z);
    const wall = b.y < 0.1 || b.life <= 0 || !!rectAt(b.x, b.y, b.z, 0);
    if (near < R || wall) {
      b.life = 0; _p.set(b.x, Math.max(0.2, b.y), b.z);
      if (b.splash) { spark(_p, b.splash * 0.8, 0xff8a30, 0.4); scare(b.x, b.z, 20); const d = Math.hypot(b.x - P.x, b.y - P.y, b.z - P.z); if (d < b.splash + R) hurtPlayer(b.dmg * (1 - Math.max(0, d - R) / b.splash * 0.6), b.x - b.vx, b.z - b.vz); }
      else { spark(_p, 0.5, b.c, 0.2); if (near < R) hurtPlayer(b.dmg, b.x - b.vx, b.z - b.vz); }
      continue;
    }
    _bm.position.set(b.x, b.y, b.z); _bm.lookAt(b.x + b.vx, b.y + b.vy, b.z + b.vz); _bm.scale.setScalar(b.s); _bm.updateMatrix();
    boltMesh.setMatrixAt(n, _bm.matrix); boltMesh.setColorAt(n, _c.setHex(b.c)); n++;
  }
  boltMesh.count = n; boltMesh.instanceMatrix.needsUpdate = true; boltMesh.instanceColor.needsUpdate = true;
}

// ---------- how each kind behaves ----------
const turn = (a, b, k) => a + Math.max(-k, Math.min(k, Math.atan2(Math.sin(b - a), Math.cos(b - a))));
/** flying: ease toward a point, staying out of buildings */
function flyTo(e, wx, wy, wz, sp, dt) {
  const dx = wx - e.x, dy = wy - e.y, dz = wz - e.z, d = Math.hypot(dx, dy, dz) || 1, v = Math.min(sp, d * 2), k = Math.min(1, dt * 3);
  e.vx += (dx / d * v - e.vx) * k; e.vy += (dy / d * v - e.vy) * k; e.vz += (dz / d * v - e.vz) * k;
  e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt;
  _q.set(e.x, e.y, e.z); pushOut(_q, KINDS[e.kind].r + 0.3); e.x = _q.x; e.z = _q.z;
  e.y = Math.max(groundY(e.x, e.z) + 1.6, e.y);
}
/** on the ground: walk toward (tx, tz); walls stop them, so a blocked one sidesteps for a moment */
function walkTo(e, tx, tz, sp, dt, rad) {
  if (e.side > 0) e.side -= dt; else e.yaw = turn(e.yaw, Math.atan2(tx - e.x, tz - e.z), dt * 4);
  const ox = e.x, oz = e.z;
  _q.set(e.x + Math.sin(e.yaw) * sp * dt, e.y + 0.5, e.z + Math.cos(e.yaw) * sp * dt); pushOut(_q, rad); e.x = _q.x; e.z = _q.z;
  if (e.side <= 0 && Math.hypot(e.x - ox, e.z - oz) < sp * dt * 0.35) { e.side = 0.9; e.yaw += e.dir * Math.PI / 2; }
  e.y = groundY(e.x, e.z); e.ph += dt * sp * 1.6;
}
/** bosses on the ground keep to the roads: they steer for the next corner of the way to the player */
function roadTo(e, P, sp, dt, rad) {
  e.navT -= dt;
  if (e.navT <= 0) { e.navT = 0.5; e.ax = P.x; e.az = P.z; for (const q of route({ x: e.x, z: e.z }, { x: P.x, z: P.z })) if (Math.hypot(q.x - e.x, q.z - e.z) > 6) { e.ax = q.x; e.az = q.z; break; } }
  walkTo(e, e.ax, e.az, sp, dt, rad);
}
function thrown(e, dt) { // knocked into the air: falls, and lands hard
  e.vy -= world.grav * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.ph += dt * 14;
  const gy = groundY(e.x, e.z);
  if (e.y <= gy && e.vy < 0) { e.y = gy; e.air = false; e.stun = 0.7; if (e.fall) damageEnemy(e, e.fall); }
}
function think(e, dt, t, P, calm) {
  const K = KINDS[e.kind], dx = P.x - e.x, dz = P.z - e.z, dist = Math.hypot(dx, dz);
  e.cd -= dt; e.cd2 -= dt;
  if (!e.aggro && !calm && dist < 55) e.aggro = true;
  const hot = e.aggro && !calm;
  if (e.kind === 'drone') {
    if (hot) { e.ph += dt * e.dir * 0.55; const R = 10 + (e.id % 5) * 1.7; flyTo(e, P.x + Math.sin(e.ph) * R, P.y + 3.5 + (e.id % 3) * 1.3 + Math.sin(t * 2 + e.id), P.z + Math.cos(e.ph) * R, K.sp, dt); e.yaw = Math.atan2(dx, dz); }
    else { e.ph += dt * 0.35; flyTo(e, e.hx + Math.sin(e.ph) * 6, e.hy, e.hz + Math.cos(e.ph) * 6, 4, dt); e.yaw = e.ph + Math.PI / 2; }
    if (hot && e.cd <= 0 && dist < 40) { e.cd = 2.2 + Math.random() * 1.6; if (clearLine(e.x, e.y, e.z, P.x, P.y, P.z)) shoot(e.x, e.y - 0.2, e.z, P, 34, 4, 0.05); }
    return;
  }
  if (e.kind === 'gunship') {
    e.ph += dt * e.dir * 0.3;
    if (hot) flyTo(e, P.x + Math.sin(e.ph) * 24, P.y + 15 + Math.sin(t * 0.7) * 2, P.z + Math.cos(e.ph) * 24, K.sp, dt); else flyTo(e, e.hx + Math.sin(e.ph) * 14, e.hy, e.hz + Math.cos(e.ph) * 14, 6, dt);
    e.yaw = turn(e.yaw, hot ? Math.atan2(dx, dz) : e.ph + Math.PI / 2, dt * 2.5);
    if (!hot) return;
    if (e.burst > 0 && e.cd2 <= 0) { e.burst--; e.cd2 = 0.16; shoot(e.x + Math.sin(e.yaw) * 2.8, e.y - 0.9, e.z + Math.cos(e.yaw) * 2.8, P, 40, 5, 0.06); }
    if (e.cd <= 0 && dist < 70 && clearLine(e.x, e.y - 1, e.z, P.x, P.y, P.z)) { e.cd = 2.8; e.burst = 5; }
    e.t -= dt; if (e.t <= 0) { e.t = 13; spawnGroup({ x: e.x, z: e.z, drones: 2, tag: e.tag, r: 5 }); } // it launches escorts
    return;
  }
  // the ones on the ground
  if (e.air) { thrown(e, dt); return; }
  if (!hot) { e.t -= dt; if (e.t <= 0) { e.t = 3 + Math.random() * 5; e.hx = e.x + (Math.random() - 0.5) * 30; e.hz = e.z + (Math.random() - 0.5) * 30; } if (!K.boss && Math.hypot(e.hx - e.x, e.hz - e.z) > 2) walkTo(e, e.hx, e.hz, 1.6, dt, K.r); return; } // on patrol
  const reach = K.r + 1.7, level = Math.abs(P.y - 1 - e.y) < K.h + 1;
  if (dist > reach) { if (K.boss && dist > 22) roadTo(e, P, K.sp, dt, K.r); else walkTo(e, P.x, P.z, dist < 9 && !K.boss ? K.sp * 0.6 : K.sp, dt, K.r); }
  else e.yaw = turn(e.yaw, Math.atan2(dx, dz), dt * 4);
  const mz = K.boss ? bossRig[e.kind].muz : [0.68, 1.45, 0.9], c = Math.cos(e.yaw), s = Math.sin(e.yaw), mx = e.x + mz[0] * c + mz[2] * s, my = e.y + mz[1], mzz = e.z - mz[0] * s + mz[2] * c;
  const facing = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - e.yaw), Math.cos(Math.atan2(dx, dz) - e.yaw))) < 0.6;
  if (e.kind === 'walker') {
    if (dist < reach && level && e.cd2 <= 0) { e.cd2 = 1.3; hurtPlayer(12, e.x, e.z); knock(dx, dz, dist, 7); }
    else if (e.cd <= 0 && dist > 7 && dist < 45 && facing) { e.cd = 2.4 + Math.random() * 1.2; if (clearLine(mx, my, mzz, P.x, P.y, P.z)) shoot(mx, my, mzz, P, 36, 6, 0.04); }
  } else if (e.kind === 'mech') {
    if (dist < 7.5 && e.cd2 <= 0) { // it stamps: a shockwave along the ground
      e.cd2 = 2.6; _p.set(e.x, e.y + 0.4, e.z); spark(_p, 8, 0xffc060, 0.45); rumble(0.5); setShake(Math.max(shake, 0.6)); scare(e.x, e.z, 40);
      if (level && (player.onGround || inVehicle())) { hurtPlayer(18, e.x, e.z); knock(dx, dz, dist, 12); }
    } else if (e.cd <= 0 && dist < 90 && facing) { e.cd = 3; e.dir = -e.dir; shoot(e.x + e.dir * 2.3 * c + 3.2 * s, my, e.z - e.dir * 2.3 * s + 3.2 * c, P, 30, 16, 0.02, 5, 0xffa040); }
  } else { // spider tank
    if (dist < reach && level && e.cd2 <= 0) { e.cd2 = 1.5; hurtPlayer(15, e.x, e.z); knock(dx, dz, dist, 13); }
    if (e.burst > 0 && e.cd <= 0) { e.burst--; e.cd = e.burst ? 0.14 : 2.2; shoot(mx, my, mzz, P, 44, 5, 0.05, 0, 0x7aff5a); }
    else if (e.cd <= 0 && dist < 70 && facing && clearLine(mx, my, mzz, P.x, P.y, P.z)) e.burst = 3;
  }
}
/** a blow pushes the player away (on foot) */
function knock(dx, dz, dist, f) { if (inVehicle()) return; player.vel.x += dx / (dist || 1) * f; player.vel.z += dz / (dist || 1) * f; player.vy = Math.max(player.vy, 5); player.onGround = false; }

// ---------- per frame ----------
const bossEl = document.createElement('div');
bossEl.id = 'bossBar'; bossEl.innerHTML = '<b></b><span><i></i></span><em></em>'; $('barCol').appendChild(bossEl);
const _o = new THREE.Object3D(), _r = new V3(), _m = new THREE.Matrix4(), _s = new V3();
_o.rotation.order = 'YXZ';
let nBar = 0, hudT = 0;
function bar(x, y, z, w, f) { // a health bar facing the camera
  _s.set(w + 0.12, 0.3, 1); _p.set(x, y, z); _m.compose(_p, camera.quaternion, _s); barMesh.setMatrixAt(nBar, _m); barMesh.setColorAt(nBar, _c.setHex(0x14161c)); nBar++;
  _s.set(w * f, 0.18, 1); _p.addScaledVector(_r, -(1 - f) * w / 2); _m.compose(_p, camera.quaternion, _s); barMesh.setMatrixAt(nBar, _m); barMesh.setColorAt(nBar, _c.setHex(f > 0.5 ? 0x5be37a : f > 0.25 ? 0xffc530 : 0xff4a3a)); nBar++;
}
export function updateEnemies(dt, t) {
  // the player's health: it comes back slowly, up to half, once nothing has hit them for a while
  hp.inv = Math.max(0, hp.inv - dt); hp.flash = Math.max(0, hp.flash - dt * 2.5);
  if (hp.t > 0) hp.t -= dt; else if (hp.v < hp.max * 0.5) hp.v = Math.min(hp.max * 0.5, hp.v + dt * 3);
  const play = state === 'play', calm = !play || !!player.indoor || hp.inv > 0;
  const P = _tp.set(player.pos.x, player.pos.y + (tank.ride ? 1.6 : 1), player.pos.z);
  if (!enemies.length && !boltMesh.count) { droneMesh.count = walkerMesh.count = legMesh.count = eyeMesh.count = barMesh.count = 0; hud(dt, null); return; }
  // whatever the player drives is a weapon too
  if (play) {
    const c = drive.car, b = ride.v && ride.v.kind === 'bike' ? ride.v : null, sp = c ? Math.abs(drive.v) : tank.ride ? Math.abs(tank.v) : b ? Math.abs(b.v) : heli.ride ? heli.sp : 0;
    if (sp > 5) {
      const v = c || (tank.ride ? tank : b || heli), yaw = heli.ride ? Math.atan2(heli.vx, heli.vz) : v.yaw, sg = c ? Math.sign(drive.v) : tank.ride ? Math.sign(tank.v) : 1;
      const hit = ramEnemies(v.x, v.y, v.z, tank.ride ? 3 : heli.ride ? 3.4 : c ? 2.2 : 1.2, sp * (tank.ride ? 9 : c ? 1.7 : 1.1), Math.sin(yaw) * sp * sg, Math.cos(yaw) * sp * sg);
      if (hit) { setShake(Math.max(shake, 0.35)); rumble(0.3); const k = hit > 1 ? 0.3 : 0.8; if (c) drive.v *= k; else if (tank.ride) tank.v *= hit > 1 ? 0.5 : 1; else if (b) b.v *= k; else { heli.vx *= k; heli.vz *= k; } }
    }
  }
  _r.set(1, 0, 0).applyQuaternion(camera.quaternion);
  let nd = 0, nw = 0, ne = 0, boss = null; nBar = 0;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i], K = KINDS[e.kind];
    if (!e.tag && Math.hypot(e.x - P.x, e.z - P.z) > 260) { remove(e); continue; } // left far behind
    e.hitT -= dt; e.ramT -= dt;
    if (e.stun > 0) e.stun -= dt; else think(e, dt, t, P, calm);
    if (enemies[i] !== e) continue; // it was destroyed by its own fall
    if (e.kind === 'drone') {
      _o.position.set(e.x, e.y, e.z); _o.rotation.set(e.vz * 0.02, e.yaw, -e.vx * 0.02); _o.scale.setScalar(1); _o.updateMatrix();
      droneMesh.setMatrixAt(nd, _o.matrix); droneMesh.setColorAt(nd, _c.setHex(e.hitT > 0 ? 0xffffff : 0x9aa2b0).multiplyScalar(e.hitT > 0 ? 3 : 1)); nd++;
      _o.position.set(e.x + Math.sin(e.yaw) * 0.42, e.y - 0.02, e.z + Math.cos(e.yaw) * 0.42); _o.scale.set(0.34, 0.16, 0.1); _o.updateMatrix(); eyeMesh.setMatrixAt(ne++, _o.matrix);
    } else if (e.kind === 'walker') {
      const sw = e.air ? Math.sin(e.ph) : Math.sin(e.ph) * 0.6;
      _o.position.set(e.x, e.y + Math.abs(Math.cos(e.ph)) * 0.06, e.z); _o.rotation.set(e.air ? e.ph * 0.5 : 0, e.yaw, 0); _o.scale.setScalar(1); _o.updateMatrix();
      walkerMesh.setMatrixAt(nw, _o.matrix); _c.setHex(0xffffff).multiplyScalar(e.hitT > 0 ? 3 : 1); walkerMesh.setColorAt(nw, _c);
      const c = Math.cos(e.yaw), s = Math.sin(e.yaw);
      for (const sd of [-1, 1]) { _o.position.set(e.x + sd * 0.3 * c, e.y + 1.0, e.z - sd * 0.3 * s); _o.rotation.set(sw * sd, e.yaw, 0); _o.updateMatrix(); legMesh.setMatrixAt(nw * 2 + (sd > 0 ? 1 : 0), _o.matrix); }
      nw++;
      _o.position.set(e.x + s * 0.3, e.y + 2.32, e.z + c * 0.3); _o.rotation.set(0, e.yaw, 0); _o.scale.set(0.46, 0.12, 0.08); _o.updateMatrix(); eyeMesh.setMatrixAt(ne++, _o.matrix);
      if (e.hp < e.max) bar(e.x, e.y + 3.1, e.z, 1.6, Math.max(0, e.hp / e.max));
    } else {
      boss = e; const R = bossRig[e.kind], g = R.g; bossMat.emissive.setHex(e.hitT > 0 ? 0xa8a8a8 : 0x20242c);
      g.position.set(e.x, e.y, e.z); g.rotation.set(0, e.yaw, 0); bossMark.x = e.x; bossMark.z = e.z;
      if (e.kind === 'mech') { R.legs[0].rotation.x = Math.sin(e.ph * 0.5) * 0.45; R.legs[1].rotation.x = -Math.sin(e.ph * 0.5) * 0.45; g.position.y += Math.abs(Math.cos(e.ph * 0.5)) * 0.15; }
      else if (e.kind === 'gunship') { R.rotors[0].rotation.y = t * 22; R.rotors[1].rotation.y = -t * 22; g.rotation.x = Math.hypot(e.vx, e.vz) * 0.012; }
      else R.legs.forEach((m, k) => { const w = Math.sin(e.ph * 0.9 + (k % 2) * Math.PI); m.rotation.set(0, m.userData.a + w * 0.3, Math.max(0, -w) * 0.25); });
      bar(e.x, e.y + (K.fly ? K.h / 2 : K.h) + 1.4, e.z, 6, Math.max(0, e.hp / e.max));
    }
  }
  droneMesh.count = nd; walkerMesh.count = nw; legMesh.count = nw * 2; eyeMesh.count = ne; barMesh.count = nBar;
  for (const m of [droneMesh, walkerMesh, legMesh, eyeMesh, barMesh]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  glowMat.color.setHex(Math.sin(t * 9) > 0 ? 0xff4030 : 0xff8a50);
  updateBolts(dt, P);
  hud(dt, boss);
}
const _tp = new V3();
function hud(dt, boss) {
  hudT -= dt; if (hudT > 0) return; hudT = 0.12;
  const f = Math.max(0, hp.v / hp.max); hpEl.lastChild.firstChild.style.width = (f * 100).toFixed(0) + '%'; hpEl.classList.toggle('low', f < 0.3);
  hurtEl.style.opacity = (hp.flash * 0.6).toFixed(2);
  if (!boss) { if (bossEl.style.display !== 'none') bossEl.style.display = 'none'; return; }
  const K = KINDS[boss.kind];
  bossEl.style.display = 'flex'; bossEl.firstChild.textContent = tr(K.name[0], K.name[1]); bossEl.children[1].firstChild.style.width = (Math.max(0, boss.hp / boss.max) * 100).toFixed(1) + '%';
  bossEl.lastChild.textContent = `${Math.round(Math.hypot(boss.x - player.pos.x, boss.z - player.pos.z))} m`;
}
export function enemyInfo() {
  const b = bossAlive();
  return { alive: enemies.length, drones: count('drone'), walkers: count('walker'), boss: b ? { kind: b.kind, hp: b.hp, max: b.max, x: b.x, z: b.z } : null, kills: world.enemyKill, bossKills: world.bossKill, hp: hp.v, hpMax: hp.max, downs: world.downs };
}
