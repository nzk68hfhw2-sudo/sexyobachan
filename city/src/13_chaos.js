// =====================================================================
// SCORE — points, ranks, the event banner, the runner of the city's events; and the per-frame update of every system
// =====================================================================
import './12_npc.js'; // load order: the previous file first
import { $, chime, player, state, toast, whoosh } from './main.js';
import { updateCollapse, updateDebris, world } from './10_destroy.js';
import { drive, toggleCar } from './11_cars.js';
import { updateBubbles, updateNpcs } from './12_npc.js';
import { updateCrosshair } from './14_aim.js';
import { updateHeat } from './15_police.js';
import { updateEnemies } from './17_enemies.js';
import { heli, updateHeli } from './18_heli.js';
import { updateEvents } from './19_events.js';
import { updateAch } from './21_ach.js';
import { tod, updateTod } from './24_time.js';
import { updateTouchUi } from './28_touch.js';
import { tank, updateTank } from './29_tank.js';
import { life, updateLife } from './30_life.js';
import { denpaSay, updateVoice } from './32_voice.js';
import { comboHit, updateCombo } from './34_combo.js';
import { updateKiaiHud, updateUdon } from './36_fly.js';
import { updateVend } from './41_vend.js';
import { updateTaxi } from './42_taxi.js';
import { updateShop } from './43_shop.js';
import { updateSigns } from './44_neon.js';
import { updatePatrol } from './46_patrol.js';
import { updateRoof } from './47_roof.js';
import { ride } from './54_rides.js';
import { book, prompt } from './55_story.js';
import { tr, trL } from './i18n/i18n.ts';
const RANKS = [[0, ['ルーキー', 'Rookie']], [300, ['かけだし', 'Beginner']], [1000, ['一人前', 'Regular']], [2500, ['腕きき', 'Skilled']], [5000, ['ベテラン', 'Veteran']], [10000, ['エース', 'Ace']], [20000, ['エキスパート', 'Expert']], [40000, ['マスター', 'Master']], [80000, ['チャンピオン', 'Champion']], [150000, ['ヒーロー', 'Hero']], [300000, ['スーパーヒーロー', 'Super hero']], [600000, ['レジェンド', 'Legend']]];
let rankIdx = 0, best = 0;
try { best = +localStorage.getItem('gc_best') || 0; } catch (e) { /* ignore */ }
/** Adds score. `clean`: something the police do not mind (robots destroyed, rewards), so the wanted level stays where it is. */
export function addChaos(pts, msg, clean) {
  const hit = pts >= 25;
  pts *= life.mul; // the lifetime level (carried across reloads)
  if (tod.cur === 1) pts *= 1.5; // at night everything is worth more
  if (hit) pts *= comboHit();
  if (!clean) world.heat = Math.min(6, (world.heat || 0) + pts / 450);
  world.chaos += pts * world.scoreMul; // the star rush doubles the score, not the trouble
  if (msg) toast(msg);
  while (rankIdx + 1 < RANKS.length && world.chaos >= RANKS[rankIdx + 1][0]) { rankIdx++; banner(tr('ランクアップ！', 'RANK UP!'), trL(RANKS[rankIdx][1])); chime(); }
}
export let bannerT = 0;
const bannerQ = []; // a banner that has been up for less than 1.4 s is not stomped on: the next one waits its turn
export function banner(a, b) { if (bannerT > 1.8 && bannerQ.length < 3) { bannerQ.push([a, b]); return; } const e = $('eventBanner'); e.innerHTML = ''; const x = document.createElement('b'); x.textContent = a; const y = document.createElement('span'); y.textContent = b || ''; e.append(x, y); e.classList.add('on'); bannerT = 3.2; denpaSay(a, true); }
// ---------- city events: one at a time, with a bar on screen that shows what is left of it ----------
// Each event (19_events.js fills the list): { id, n: [ja, en], s: [ja, en], d: seconds, on(): started?, off(result), tick?(dt): 'won' | 'lost' | null, hud?(): string }
export const EVENTS = [];
export let curEvent = null, eventT = 75, eventLeft = 0;
export function setEventT(v) { return (eventT = v); } // eventT is assigned from other files
const evBar = document.createElement('div'); evBar.id = 'evBar'; $('barCol').appendChild(evBar);
/** Starts an event: by id, by index, or (nothing given) any but the one before. Returns whether it started. */
let lastEvent = null;
export function startEvent(k) {
  endEvent('lost');
  let ev = typeof k === 'string' ? EVENTS.find((e) => e.id === k) : EVENTS[k];
  if (k === undefined) do ev = EVENTS[Math.floor(Math.random() * EVENTS.length)]; while (ev === lastEvent);
  if (!ev || !ev.on()) return false;
  curEvent = lastEvent = ev; eventLeft = ev.d; banner(tr(ev.n[0], ev.n[1]), tr(ev.s[0], ev.s[1])); whoosh();
  return true;
}
export function endEvent(result) {
  if (!curEvent) return; const ev = curEvent; curEvent = null; evBar.style.display = 'none';
  eventT = Math.max(eventT, 70 + Math.random() * 50); // (max: a test or the benchmark may be holding events off)
  ev.off(result);
}
export const eventInfo = () => ({ id: curEvent ? curEvent.id : null, left: curEvent ? eventLeft : 0, next: eventT });
let hud2T = 0;
export function updateChaos(dt, t) {
  updateCollapse(dt); updateDebris(dt); updateNpcs(dt, t); updateEnemies(dt, t); updateHeli(dt); updateEvents(dt); updateTod(dt); updateTank(dt, t); updateUdon(dt); updateVend(dt); updateSigns(dt, t); updatePatrol(dt, t); updateRoof(dt, t); updateVoice(dt); updateBubbles(dt);
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('eventBanner').classList.remove('on'); }
  if (bannerQ.length && bannerT <= 1.8) { const q = bannerQ.shift(); banner(q[0], q[1]); }
  if (state !== 'play') return;
  updateCrosshair(); updateHeat(dt); updateAch(dt); updateLife(dt); updateCombo(dt); updateTaxi(dt, t); updateShop(dt);
  if (curEvent) {
    eventLeft -= dt; const r = curEvent.tick ? curEvent.tick(dt) : null;
    if (r || eventLeft <= 0) endEvent(r || 'lost');
    else { const h = curEvent.hud ? curEvent.hud() : '', txt = `${tr(curEvent.n[0], curEvent.n[1])}${h ? '　' + h : ''}　${Math.ceil(eventLeft)}`; if (evBar.textContent !== txt) evBar.textContent = txt; evBar.style.display = 'block'; evBar.classList.toggle('hot', eventLeft < 8); }
  } else if (!player.indoor && !book.run) { eventT -= dt; if (eventT <= 0 && !startEvent()) eventT = 15; }
  hud2T -= dt;
  if (hud2T <= 0) {
    hud2T = 0.2;
    const n = (v) => Math.floor(v).toLocaleString();
    $('chaos').textContent = tr('スコア ', 'Score ') + n(world.chaos);
    $('hudLv').textContent = 'Lv.' + life.lv;
    // the rest is on the achievements panel (rank, best score, buildings destroyed; 24_time.js adds the time of day)
    $('rank').textContent = tr('ランク：', 'Rank: ') + trL(RANKS[rankIdx][1]);
    if (world.chaos > best) { best = world.chaos; try { localStorage.setItem('gc_best', String(Math.floor(best))); } catch (e) { /* ignore */ } }
    $('hudBest').textContent = tr('ベスト ', 'Best ') + n(best);
    $('hudStat').textContent = tr(`こわしたビル ${world.destroyed}`, `Buildings destroyed: ${world.destroyed}`);
    $('tCar').textContent = prompt.cur ? tr('決定', 'OK') : drive.car || heli.ride || tank.ride || ride.v ? tr('降りる', 'EXIT') : tr('乗る', 'ENTER'); // (the gold line above the buttons says what OK does)
    updateTouchUi(); updateKiaiHud();
  }
}
$('tCar').addEventListener('pointerdown', (e) => { e.stopPropagation(); if (state === 'play') toggleCar(); });
