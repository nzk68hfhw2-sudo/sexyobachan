// =====================================================================
// CITY EVENTS — the four things that happen by themselves: a drone raid, a star rush (score ×2), a car chase and a
// meteor shower (to look at). Also the robots that wander the streets between events, and the boss that turns up now and then.
// The event runner (timer, banner, the bar on screen) is in 13_chaos.js.
// =====================================================================
import './18_heli.js'; // load order: the previous file first
import * as THREE from 'three';
import { HALF, camYaw, chime, isTouch, miniMarks, player, roadCenter, scene, snapToRoad, state, toast } from './main.js';
import { world } from './10_destroy.js';
import { cars, paintCar } from './11_cars.js';
import { EVENTS, addChaos, banner, curEvent } from './13_chaos.js';
import { BOSSES, bossAlive, clearEnemies, enemies, onEnemy, spawnEnemy, spawnGroup, tagAlive } from './17_enemies.js';
import { beacon, book } from './55_story.js';
import { earn } from './game/progress.ts';
import { game } from './game/state.ts';
import { tr } from './i18n/i18n.ts';
world.scoreMul = 1; // the star rush doubles it (13_chaos.js multiplies every score by this)
Object.assign(world, { raids: 0, chases: 0 });
const ahead = (d, spread) => { const a = camYaw + Math.PI + (Math.random() - 0.5) * spread; return snapToRoad(player.pos.x + Math.sin(a) * d, player.pos.z + Math.cos(a) * d); };
const reward = (title, score, money) => { addChaos(score, null, true); earn(game.prog, money); chime(); banner(title, tr(`スコア +${score.toLocaleString()}　¥${money.toLocaleString()}`, `Score +${score.toLocaleString()}  ¥${money.toLocaleString()}`)); };

// ---------- drone raid: a swarm arrives; shoot all of it down in time ----------
let raidDown = false;
onEnemy((e) => { if (e === 'down') raidDown = true; });
EVENTS.push({
  id: 'raid', n: ['ドローン襲来', 'DRONE RAID'], s: ['暴走ドローンの群れをすべて撃ち落とそう', 'Shoot down the whole swarm of rogue drones'], d: 80,
  on() { raidDown = false; const a = Math.random() * 6.283; return spawnGroup({ x: player.pos.x + Math.sin(a) * 30, z: player.pos.z + Math.cos(a) * 30, drones: isTouch ? 5 : 8, tag: 'raid', r: 9 }) > 0; },
  tick() { return raidDown ? 'lost' : tagAlive('raid') ? null : 'won'; },
  off(r) {
    if (r === 'won') { world.raids++; reward(tr('ドローン撃退！', 'RAID CLEARED'), 1500, 800); return; }
    clearEnemies('raid'); if (!raidDown) toast(tr('ドローンは飛び去った', 'The drones flew away'));
  },
  hud: () => tr(`残り ${tagAlive('raid')} 機`, `${tagAlive('raid')} left`),
});

// ---------- star rush: every score counts double for a short while ----------
EVENTS.push({
  id: 'rush', n: ['スターラッシュ', 'STAR RUSH'], s: ['30秒間、スコアが2倍', 'Double score for 30 seconds'], d: 30,
  on() { world.scoreMul = 2; return true; }, off() { world.scoreMul = 1; }, hud: () => tr('スコア ×2', 'Score ×2'),
});

// ---------- car chase: one car is running wild; stop it (ram it, or shoot it) before the time is up ----------
const chase = { c: null, v: 0, wild: false, color: 0, dir: 1, lane: 0, mark: { x: 0, z: 0, c: '#ff5a5a', on: false } };
miniMarks.push(chase.mark);
EVENTS.push({
  id: 'chase', n: ['カーチェイス', 'CAR CHASE'], s: ['赤い暴走車に体当たりして止めよう', 'Ram the red runaway car to stop it'], d: 70,
  on() {
    let best = null, bd = 1e9;
    for (const c of cars) { if (c.mode !== 0 || c.mine) continue; const d = Math.abs(Math.hypot(c.x - player.pos.x, c.z - player.pos.z) - 70); if (d < bd) { bd = d; best = c; } }
    if (!best || bd > 120) return false;
    Object.assign(chase, { c: best, v: best.v, wild: best.wild, color: best.color.getHex(), dir: best.dir, lane: best.lane });
    best.v = best.cur = 22; best.wild = true; best.hp = 30; paintCar(best, 0xff2020); chase.mark.on = true;
    return true;
  },
  tick() {
    const c = chase.c;
    if (c.mode !== 0) return 'won'; // off the road: rammed, shot or blown up
    if (Math.abs(c.s) > HALF - 40 && c.s * c.dir > 0) { c.dir = -c.dir; c.lane = roadCenter(c.r) + c.dir * (c.axis === 0 ? 3.6 : -3.6); } // it turns round at the edge of town
    chase.mark.x = c.x; chase.mark.z = c.z; beacon(c.x, 0, c.z, 2.4, 46, 0xff4040);
    return null;
  },
  off(r) {
    const c = chase.c; chase.c = null; chase.mark.on = false;
    c.v = chase.v; c.wild = chase.wild; c.dir = chase.dir; c.lane = chase.lane; c.hp = undefined;
    c.color.setHex(chase.color); if (!c.burnt) paintCar(c, chase.color);
    if (r === 'won') { world.chases++; reward(tr('暴走車を止めた！', 'RUNAWAY STOPPED'), 1200, 600); } else toast(tr('暴走車に逃げられた', 'The runaway car got away'));
  },
  hud: () => (chase.c ? `${Math.round(Math.hypot(chase.c.x - player.pos.x, chase.c.z - player.pos.z))} m` : ''),
});

// ---------- meteor shower: streaks of light high over the city. Nothing lands. ----------
const MET_N = 14, mets = [];
const metMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0, -0.5), new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), MET_N);
metMesh.count = 0; metMesh.frustumCulled = false; scene.add(metMesh);
for (let k = 0; k < MET_N; k++) mets.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1 });
let metOn = false, metT = 0;
const _mo = new THREE.Object3D();
function updateMeteors(dt) {
  if (metOn) {
    metT -= dt;
    if (metT <= 0) {
      metT = 0.15 + Math.random() * 0.45; const m = mets.find((o) => o.life <= 0);
      if (m) { const a = Math.random() * 6.283, d = 350 + Math.random() * 500, sp = 260 + Math.random() * 160; m.x = player.pos.x + Math.sin(a) * d; m.z = player.pos.z + Math.cos(a) * d; m.y = 330 + Math.random() * 260; m.vx = -0.74 * sp; m.vy = -0.36 * sp; m.vz = 0.56 * sp; m.life = m.max = 0.9 + Math.random() * 0.9; }
    }
  }
  let n = 0;
  for (const m of mets) {
    if (m.life <= 0) continue;
    m.life -= dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt;
    const u = Math.max(0, m.life / m.max), w = 2.6 * Math.sin(u * Math.PI); // it flares up, then burns out
    _mo.position.set(m.x, m.y, m.z); _mo.lookAt(m.x + m.vx, m.y + m.vy, m.z + m.vz); _mo.scale.set(w, w, 70 + (1 - u) * 60); _mo.updateMatrix(); metMesh.setMatrixAt(n++, _mo.matrix);
  }
  if (n || metMesh.count) { metMesh.count = n; metMesh.instanceMatrix.needsUpdate = true; }
}
EVENTS.push({
  id: 'meteor', n: ['流星群', 'METEOR SHOWER'], s: ['空を見上げてみよう', 'Look up at the sky'], d: 26,
  on() { metOn = true; metT = 0; return true; }, off() { metOn = false; },
});

// ---------- between events: a few rogue robots on the streets, and now and then a boss ----------
let roamT = 50, bossT = 300;
/** nothing spawns by itself for this many seconds (the tests and the benchmark keep the streets quiet) */
export function holdSpawns(sec) { roamT = bossT = sec; }
export function updateEvents(dt) {
  updateMeteors(dt);
  if (state !== 'play' || player.indoor || book.run) return;
  roamT -= dt; bossT -= dt;
  if (roamT <= 0) {
    roamT = 45 + Math.random() * 40;
    if (enemies.length < 4 && !curEvent) { const [x, z] = ahead(80, 2.4); spawnGroup({ x, z, walkers: Math.random() < 0.4 ? 2 : 1, drones: Math.random() < 0.5 ? 2 : 0, r: 6, aggro: false }); }
  }
  if (bossT <= 0) {
    bossT = 420 + Math.random() * 240;
    const [x, z] = ahead(95, 1.2), e = bossAlive() ? null : spawnEnemy(BOSSES[Math.floor(Math.random() * BOSSES.length)], x, z);
    if (e) banner(tr('ボスロボット出現', 'BOSS ROBOT SIGHTED'), tr('倒すと大きな報酬。ミニマップの赤いマークへ', 'A big reward for beating it. Follow the red mark on the minimap'));
  }
}
