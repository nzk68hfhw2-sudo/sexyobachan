// boot (must be last: everything above is initialised by now)
import './98_bridge.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, GUNS, animInfo, bgmEl, bgmInfo, blocks, camPitch, camYaw, camera, equip, forRectsNear, player, renderer, roofUnder, scene, setCamPitch, setCamYaw, snapToRoad, stars, state, step, toast, weapon } from './main.js';
import { blast, damage, growing, rectAt, ruins, world } from './10_destroy.js';
import { cars, drive, explodeCar, nearestCar, toggleCar } from './11_cars.js';
import { npcs, people, spawnNpc } from './12_npc.js';
import { EVENTS, endEvent, eventInfo, eventT, setEventT, startEvent } from './13_chaos.js';
import { aimTarget } from './14_aim.js';
import { clearEnemies, damageEnemy, enemies, enemyInfo, healPlayer, hp, hurtPlayer, spawnEnemy, spawnGroup } from './17_enemies.js';
import { holdSpawns } from './19_events.js';
import { heli } from './18_heli.js';
import { ACH, achGot, achLabel, toggleAch } from './21_ach.js';
import { setTod, tod } from './24_time.js';
import { tank } from './29_tank.js';
import { life, saveLife } from './30_life.js';
import { denpaSay, voice } from './32_voice.js';
import { combo } from './34_combo.js';
import { fireUdon, kiai, udon } from './36_fly.js';
import { DRINK, buyDrink, vends } from './41_vend.js';
import { taxi, taxiOffer } from './42_taxi.js';
import { PERKS, buyPerk, perk, shop, shopPts, toggleShop } from './43_shop.js';
import { hitSign, signTall, signWide, signs } from './44_neon.js';
import { hitPatrol, patrolSpawn, patrols } from './46_patrol.js';
import { padLaunch, padNear, pads, roofSave, yarukiGet, yarukis } from './47_roof.js';
import { signalFor } from './52_district.js';
import { bustPlayer, copTarget, wanted } from './53_wanted.js';
import { bikes, boats, forceVehicle, moveTo, panic, ride, scare } from './54_rides.js';
import { onFrame } from './50_gfx.js';
import { abortMission, beacon, book, openPhone, setAllGuns, setDest, spots, startMission, talking, ui } from './55_story.js';
import { goOut, indoor, myCar, travelTo } from './56_places.js';
import { MISSIONS } from './missions/data.ts';
import { game } from './game/state.ts';
import { t } from './i18n/i18n.ts';
import { tutorial } from './ui/tutorial.ts';
achLabel();
requestAnimationFrame(step);
window.__gc = { setAllGuns, scene, renderer, animInfo, forRectsNear, spawnNpc, pads, padLaunch, padNear, yarukis, yarukiGet, roofSave, roofUnder, patrols, patrolSpawn, hitPatrol, signs, hitSign, signTall, signWide, shop, perk, PERKS, buyPerk, toggleShop, shopPts, taxi, taxiOffer, vends, buyDrink, DRINK, aimTarget, rectAt, V3: THREE.Vector3, kiai, udon, fireUdon, combo, voice, denpaSay, life, saveLife, tank, tod, setTod, achGot, ACH, toggleAch, setCam(y, p) { setCamYaw(y); setCamPitch(p); }, snapToRoad, heli, EVENTS, ruins, growing, world, drive, cars, npcs, damage, blast, toggleCar, startEvent, endEvent, eventInfo, weapon, GUNS, equip, player, camera, blocks, stars, get state() { return state; } };
// robots and drones (17, 19): spawn, hurt and count them; the player's health
Object.assign(window.__gc, { enemies, spawnEnemy, spawnGroup, clearEnemies, damageEnemy, enemyInfo, hp, hurtPlayer, healPlayer, holdSpawns });
// story mode (53 to 56): rules objects and the hooks the automated playthrough uses
Object.assign(window.__gc, { people, bgmEl, bgmInfo, explodeCar, signalFor, wanted, bustPlayer, copTarget, ride, bikes, boats, forceVehicle, moveTo, panic, scare, getBook: () => book, MISSIONS, startMission, abortMission, spots, openPhone, setDest, myCar, travelTo, goOut, indoor, game });
Object.defineProperty(window.__gc, 'camYaw', { get: () => camYaw });

// ---------- the tutorial of a first game (src/ui/tutorial.ts): this file tells it what the player is doing ----------
// It begins with the first frame of play of a game that has no chapter done and no mission running, unless it was finished
// or skipped before (remembered in the browser, not in the save data).
const TUT_TAG = 'tutorial', CH1 = MISSIONS[0];
let tutAsked = false, tutBot = null, tutWait = 0;
tutorial.mount($('story'));
tutorial.onEnd = (how) => { clearEnemies(TUT_TAG); tutBot = null; if (how !== 'mission') toast(t(how === 'done' ? 'tut.done' : 'tut.skipped')); };
onFrame((dt) => {
  if (state !== 'play') return;
  if (!tutorial.active) { if (!tutAsked) { tutAsked = true; if (!book.run && !book.isDone(CH1.id)) tutorial.start(); } return; }
  const p = player.pos, alive = !!tutBot && enemies.includes(tutBot);
  const now = tutorial.update({ x: p.x, y: p.y, z: p.z, yaw: camYaw, pitch: camPitch, onGround: !!player.onGround, target: alive, inVehicle: !!(drive.car || tank.ride || heli.ride || ride.v),
    mapOpen: !$('bigmap').classList.contains('hide'), mission: !!book.run || book.isDone(CH1.id), markDist: Math.hypot(CH1.giver.x - p.x, CH1.giver.z - p.z) }, talking() || !!ui.open);
  if (!now) return;
  if (eventT < 30) setEventT(30); holdSpawns(30); // the city keeps quiet until the tutorial is over
  if (now === 'shoot') { // a practice robot a few steps ahead: it stands still and never fights back, and three pistol shots finish it
    if (alive) { tutBot.stun = 0.5; tutBot.aggro = false; beacon(tutBot.x, 0, tutBot.z, 1.3, 30, 0xff5a5a); }
    else if (!tutBot) {
      tutBot = spawnEnemy('walker', p.x - Math.sin(camYaw) * 13, p.z - Math.cos(camYaw) * 13, { tag: TUT_TAG, aggro: false });
      if (tutBot) tutBot.hp = tutBot.max = 6; else if ((tutWait += dt) > 8) tutorial.skipStep(); // no room for it: the step is let go
    }
  } else if (now === 'car') { const c = nearestCar(120); if (c) beacon(c.x, 0, c.z, 1.5, 18, 0x5ad8ff); } // the nearest car is pointed out
});
Object.assign(window.__gc, { tutorial });
