// boot (must be last: everything above is initialised by now)
import './98_bridge.js'; // load order: the previous file first
import * as THREE from 'three';
import { $, GUNS, animInfo, bgmEl, bgmInfo, blocks, camPitch, camYaw, camera, equip, forRectsNear, player, renderer, scene, setCamPitch, setCamYaw, snapToRoad, stars, state, step, toast, weapon, mapView } from './main.js';
import { blast, damage, world } from './10_destroy.js';
import { cars, drive, explodeCar, nearestCar, paintCar, toggleCar } from './11_cars.js';
import { npcs, people } from './12_npc.js';
import { EVENTS, endEvent, eventInfo, eventT, setEventT, startEvent } from './13_chaos.js';
import { aimTarget } from './14_aim.js';
import { clearEnemies, damageEnemy, enemies, enemyInfo, healPlayer, hp, hurtPlayer, spawnEnemy, spawnGroup } from './17_enemies.js';
import { heli } from './18_heli.js';
import { holdSpawns } from './19_events.js';
import { ACH, achGot, achLabel, toggleAch } from './21_ach.js';
import { setTod, tod } from './24_time.js';
import { tank } from './29_tank.js';
import { life } from './30_life.js';
import { voice } from './32_voice.js';
import { kiai, udon } from './36_fly.js';
import { DRINK, vends } from './41_vend.js';
import { taxi, taxiOffer } from './42_taxi.js';
import { PERKS, buyPerk, perk, shop, toggleShop } from './43_shop.js';
import { hitSign, signs } from './44_neon.js';
import { patrols } from './46_patrol.js';
import { pads, yarukis } from './47_roof.js';
import './52_district.js';
import { wanted } from './53_wanted.js';
import { bikes, boats, forceVehicle, moveTo, ride } from './54_rides.js';
import { onFrame } from './50_gfx.js';
import { abortMission, beacon, book, openPhone, setAllGuns, setDest, spots, startMission, talking, ui, speakerOf } from './55_story.js';
import { goOut, indoor, myCar, travelTo } from './56_places.js';
import { shops } from './62_interiors.js';
import { lookInfo } from './64_citylook.js';
import { freedom } from './66_freedom.js';
import { carModelsInfo, carView, toggleView } from './60_carmodels.js';
import { MISSIONS } from './missions/data.ts';
import { game } from './game/state.ts';
import { t, tr } from './i18n/i18n.ts';
import { tutorial } from './ui/tutorial.ts';
achLabel();
requestAnimationFrame(step);
window.__gc = { setAllGuns, scene, renderer, animInfo, forRectsNear, pads, yarukis, patrols, signs, hitSign, shop, perk, PERKS, buyPerk, toggleShop, taxi, taxiOffer, vends, DRINK, aimTarget, V3: THREE.Vector3, kiai, udon, voice, life, tank, tod, setTod, achGot, ACH, toggleAch, setCam(y, p) { setCamYaw(y); setCamPitch(p); }, snapToRoad, heli, EVENTS, world, drive, cars, npcs, damage, blast, toggleCar, startEvent, endEvent, eventInfo, weapon, GUNS, equip, player, camera, blocks, stars, get state() { return state; } };
// robots and drones (17, 19): spawn, hurt and count them; the player's health
Object.assign(window.__gc, { enemies, spawnEnemy, spawnGroup, clearEnemies, damageEnemy, enemyInfo, hp, hurtPlayer, healPlayer });
// story mode (53 to 56): rules objects and the hooks the automated playthrough uses
Object.assign(window.__gc, { people, bgmEl, bgmInfo, explodeCar, wanted, ride, bikes, boats, forceVehicle, moveTo, getBook: () => book, MISSIONS, startMission, abortMission, spots, openPhone, setDest, myCar, travelTo, goOut, indoor, game });
Object.defineProperty(window.__gc, 'camYaw', { get: () => camYaw });

// ---------- the tutorial of a first game (src/ui/tutorial.ts): this file tells it what the player is doing ----------
// It begins with the first frame of play of a game that has no chapter done and no mission running, unless it was finished
// or skipped before (remembered in the browser, not in the save data).
const TUT_TAG = 'tutorial', CH1 = MISSIONS[0];
let tutAsked = false, tutBot = null, tutWait = 0;
// a marker on the screen that follows the thing the tutorial talks about: a ring on it while it is in view (drawn over the
// tutorial card, which can sit right in front of it on a phone held upright), an arrow at the edge of the screen while it is not
const tutMark = document.createElement('div'); tutMark.id = 'tutMark';
tutMark.style.cssText = 'position:fixed;left:0;top:0;z-index:60;pointer-events:none;display:none;font-weight:800;font-size:13px;line-height:1.2;color:#fff;text-shadow:0 1px 3px #000,0 0 6px #000;text-align:center;white-space:nowrap';
tutMark.innerHTML = '<i style="display:block;margin:0 auto 3px;font-style:normal"></i><span></span>';
document.body.appendChild(tutMark);
const _tm = new THREE.Vector3();
function tutPoint(x, y, z, label, col) {
  const r = renderer.domElement.getBoundingClientRect(), ring = tutMark.firstChild, m = 34;
  _tm.set(x, y, z).project(camera);
  const behind = _tm.z > 1; let sx = _tm.x, sy = _tm.y; if (behind) { sx = -sx; sy = -sy; }
  const inView = !behind && Math.abs(sx) < 0.92 && Math.abs(sy) < 0.92;
  if (!inView) { const k = 1 / Math.max(Math.abs(sx), Math.abs(sy), 1e-3); sx *= k; sy *= k; if (behind && Math.abs(sy) < 0.99) sx = Math.sign(sx || 1); }
  const px = Math.min(r.width - m, Math.max(m, (sx * 0.5 + 0.5) * r.width)), py = Math.min(r.height - m - 20, Math.max(m, (-sy * 0.5 + 0.5) * r.height));
  const d = Math.round(Math.hypot(x - player.pos.x, z - player.pos.z));
  if (inView) { ring.textContent = ''; ring.style.cssText = `display:block;margin:0 auto 3px;width:44px;height:44px;border:4px solid ${col};border-radius:50%;box-shadow:0 0 10px ${col},inset 0 0 8px ${col};animation:none`; }
  else { ring.style.cssText = `display:block;margin:0 auto 3px;font-style:normal;font-size:34px;line-height:1;color:${col};transform:rotate(${Math.atan2(-sy, sx)}rad)`; ring.textContent = '➤'; }
  tutMark.lastChild.textContent = `${label} ${d} m`;
  tutMark.style.display = 'block'; tutMark.style.transform = `translate(${px}px,${py}px) translate(-50%,${inView ? '-22px' : '-50%'})`;
}
tutorial.mount($('story'));
tutorial.onEnd = (how) => { tutMark.style.display = 'none'; clearEnemies(TUT_TAG); tutBot = null; if (how !== 'mission') toast(t(how === 'done' ? 'tut.done' : 'tut.skipped')); };
onFrame((dt) => {
  if (state !== 'play') return;
  if (!tutorial.active) { if (!tutAsked) { tutAsked = true; if (!book.run && !book.isDone(CH1.id)) tutorial.start(); } return; }
  const p = player.pos, alive = !!tutBot && enemies.includes(tutBot);
  const now = tutorial.update({ x: p.x, y: p.y, z: p.z, yaw: camYaw, pitch: camPitch, onGround: !!player.onGround, target: alive, inVehicle: !!(drive.car || tank.ride || heli.ride || ride.v),
    mapOpen: !$('bigmap').classList.contains('hide'), mission: !!book.run || book.isDone(CH1.id), markDist: Math.hypot(CH1.giver.x - p.x, CH1.giver.z - p.z) }, talking() || !!ui.open);
  tutMark.style.display = 'none';
  if (!now) return;
  if (eventT < 30) setEventT(30); holdSpawns(30); // the city keeps quiet until the tutorial is over
  if (now === 'shoot') { // a practice robot a few steps ahead: it stands still and never fights back, and three pistol shots finish it
    if (alive) { tutBot.stun = 0.5; tutBot.aggro = false; beacon(tutBot.x, 0, tutBot.z, 1.3, 30, 0xff5a5a); tutPoint(tutBot.x, tutBot.y + 1.3, tutBot.z, tr('ロボ', 'Robot'), '#ff5a5a'); }
    else if (!tutBot) {
      tutBot = spawnEnemy('walker', p.x - Math.sin(camYaw) * 13, p.z - Math.cos(camYaw) * 13, { tag: TUT_TAG, aggro: false });
      if (tutBot) { tutBot.hp = tutBot.max = 6; if (GUNS[weapon.i].dmg <= 0) equip(0); /* a gun that can hurt it */ } else if ((tutWait += dt) > 8) tutorial.skipStep(); // no room for it: the step is let go
    }
  } else if (now === 'car') { const c = nearestCar(120); if (c) { beacon(c.x, 0, c.z, 1.5, 18, 0x5ad8ff); tutPoint(c.x, 1.2, c.z, tr('車', 'Car'), '#5ad8ff'); } }
  else if (now === 'go') tutPoint(CH1.giver.x, 1.5, CH1.giver.z, tr('第1話', 'Chapter 1'), '#ffd84a'); // the nearest car is pointed out
});
Object.assign(window.__gc, { freedom, tutorial, speakerOf, mapView, lookInfo, carModelsInfo, carView, toggleView, paintCar });
Object.assign(window.__gc, { shops });
