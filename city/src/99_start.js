// boot (must be last: everything above is initialised by now)
import './98_bridge.js'; // load order: the previous file first
import * as THREE from 'three';
import { GUNS, animInfo, bgmEl, bgmInfo, blocks, camYaw, camera, equip, forRectsNear, player, renderer, roofUnder, scene, setCamPitch, setCamYaw, snapToRoad, stars, state, step, weapon } from './main.js';
import { blast, damage, growing, rectAt, ruins, world } from './10_destroy.js';
import { cars, drive, explodeCar, toggleCar } from './11_cars.js';
import { npcs, people, spawnNpc } from './12_npc.js';
import { EVENTS, endEvent, eventInfo, startEvent } from './13_chaos.js';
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
import { abortMission, book, openPhone, setAllGuns, setDest, spots, startMission } from './55_story.js';
import { goOut, indoor, myCar, travelTo } from './56_places.js';
import { MISSIONS } from './missions/data.ts';
import { game } from './game/state.ts';
achLabel();
requestAnimationFrame(step);
window.__gc = { setAllGuns, scene, renderer, animInfo, forRectsNear, spawnNpc, pads, padLaunch, padNear, yarukis, yarukiGet, roofSave, roofUnder, patrols, patrolSpawn, hitPatrol, signs, hitSign, signTall, signWide, shop, perk, PERKS, buyPerk, toggleShop, shopPts, taxi, taxiOffer, vends, buyDrink, DRINK, aimTarget, rectAt, V3: THREE.Vector3, kiai, udon, fireUdon, combo, voice, denpaSay, life, saveLife, tank, tod, setTod, achGot, ACH, toggleAch, setCam(y, p) { setCamYaw(y); setCamPitch(p); }, snapToRoad, heli, EVENTS, ruins, growing, world, drive, cars, npcs, damage, blast, toggleCar, startEvent, endEvent, eventInfo, weapon, GUNS, equip, player, camera, blocks, stars, get state() { return state; } };
// robots and drones (17, 19): spawn, hurt and count them; the player's health
Object.assign(window.__gc, { enemies, spawnEnemy, spawnGroup, clearEnemies, damageEnemy, enemyInfo, hp, hurtPlayer, healPlayer, holdSpawns });
// story mode (53 to 56): rules objects and the hooks the automated playthrough uses
Object.assign(window.__gc, { people, bgmEl, bgmInfo, explodeCar, signalFor, wanted, bustPlayer, copTarget, ride, bikes, boats, forceVehicle, moveTo, panic, scare, getBook: () => book, MISSIONS, startMission, abortMission, spots, openPhone, setDest, myCar, travelTo, goOut, indoor, game });
Object.defineProperty(window.__gc, 'camYaw', { get: () => camYaw });
