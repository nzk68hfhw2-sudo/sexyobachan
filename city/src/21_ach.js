// =====================================================================
// ACHIEVEMENTS — saved in the browser. Each is [id, name, how, test]; name and how are plain text or a [日本語, English] pair
// =====================================================================
import './19_events.js'; // load order: the previous file first
import { $, chime, isTouch, starGot, state } from './main.js';
import { world } from './10_destroy.js';
import { addChaos, banner, bannerT } from './13_chaos.js';
import { curSpeedKmh } from './14_aim.js';
import { heli } from './18_heli.js';
import { lifeText } from './30_life.js';
import { shopAfford } from './43_shop.js';
import { trL } from './i18n/i18n.ts';
Object.assign(world, { arrests: 0, towerDown: false });
let playT = 0;
export const ACH = [
  ['d1', 'はじめての退職届', 'ビルを1棟、退職させる', () => world.destroyed >= 1],
  ['d50', '解体業（無免許）', 'ビルを50棟こわす', () => world.destroyed >= 50],
  ['d300', '更地の王', 'ビルを300棟こわす', () => world.destroyed >= 300],
  ['c30', '交通安全（逆）', '車を30台ふっとばす', () => world.carBoom >= 30],
  ['tw', 'タワーの謝罪会見', '中央のタワーを倒す', () => world.towerDown],
  ['u1', ['テイクオフ', 'Take-off'], ['ヘリコプターに乗る', 'Board the helicopter'], () => heli.ride],
  ['u2', ['雲の上へ', 'Above the clouds'], ['ヘリコプターで高度300mをこえる', 'Fly the helicopter above 300 m'], () => heli.ride && heli.y > 300],
  ['en1', ['ロボ退治', 'Robot buster'], ['暴走ロボかドローンを10体たおす', 'Destroy 10 rogue robots or drones'], () => world.enemyKill >= 10],
  ['en2', ['街の守り手', 'City defender'], ['暴走ロボかドローンを100体たおす', 'Destroy 100 rogue robots or drones'], () => world.enemyKill >= 100],
  ['bs1', ['ボスハンター', 'Boss hunter'], ['ボスロボットを1体たおす', 'Defeat a boss robot'], () => world.bossKill >= 1],
  ['ev1', ['ドローン撃退', 'Raid breaker'], ['ドローン襲来を乗り切る', 'Clear a drone raid'], () => world.raids >= 1],
  ['ev2', ['追跡成功', 'Pursuit'], ['カーチェイスで暴走車を止める', 'Stop the runaway car in a car chase'], () => world.chases >= 1],
  ['h5', '指名手配★★★★★', '指名手配を★5にする', () => world.heat >= 5],
  ['ar', '前科（0.2秒）', '警察（概念）に逮捕される', () => world.arrests >= 1],
  ['sp', '時速200kmの人', '時速200kmを出す（手段は問わない）', () => curSpeedKmh() >= 200],
  ['st', '星の保護者', '★を10個あつめる', () => starGot >= 10],
  ['k1', 'やや電波', 'カオス度 1,000', () => world.chaos >= 1000],
  ['k2', '歩く自然災害', 'カオス度 10,000', () => world.chaos >= 10000],
  ['k3', 'バグそのもの', 'カオス度 80,000', () => world.chaos >= 80000],
  ['k4', '宇宙の仕様変更', 'カオス度 600,000', () => world.chaos >= 600000],
  ['t10', '定時で帰らない', '10分あそび続ける', () => playT >= 600],
  ['t30', 'この街に住んでいる', '30分あそび続ける', () => playT >= 1800],
];
export const achGot = new Set();
try { for (const id of JSON.parse(localStorage.getItem('gc_ach') || '[]')) achGot.add(id); } catch (e) { /* ignore */ }
/** how many of today's achievements are unlocked (the stored list may name ones that no longer exist) */
const achCount = () => ACH.filter((a) => achGot.has(a[0])).length;
const achQ = [];
let achT = 1;
export function achLabel() {
  if (!isTouch) { $('btnAch').textContent = `実績 ${achCount()} / ${ACH.length} (B)`; return; }
  let dot = ''; try { if (shopAfford()) dot = ' ●'; } catch (e) { /* the shop loads later */ } // phones: the shop lives inside this panel, so the button carries its "you can buy something" dot
  $('btnAch').textContent = `実績・強化${dot}`;
}
function drawAch() {
  const el = $('achList'); el.textContent = '';
  for (const [id, n, d] of ACH) {
    const got = achGot.has(id), c = document.createElement('div'); c.className = 'ach' + (got ? ' got' : '');
    const b = document.createElement('b'); b.textContent = (got ? '◆ ' : '◇ ') + (got ? trL(n) : '？？？'); const s = document.createElement('span'); s.textContent = trL(d);
    c.append(b, s); el.appendChild(c);
  }
  $('achHead').textContent = `実績 ${achCount()} / ${ACH.length}（このブラウザに保存されます）`;
  $('lifeStat').textContent = lifeText();
}
export function toggleAch(force) {
  const el = $('achPanel'), show = force !== undefined ? force : el.classList.contains('hide');
  el.classList.toggle('hide', !show); if (show) drawAch();
}
export function updateAch(dt) {
  playT += dt; achT -= dt;
  if (achT <= 0) {
    achT = 0.5;
    for (const a of ACH) {
      if (achGot.has(a[0]) || !a[3]()) continue;
      achGot.add(a[0]); achQ.push(a);
      try { localStorage.setItem('gc_ach', JSON.stringify([...achGot])); } catch (e) { /* ignore */ }
      achLabel(); if (!$('achPanel').classList.contains('hide')) drawAch();
    }
  }
  if (achQ.length && bannerT <= 0.3) { const a = achQ.shift(); banner(`実績：${trL(a[1])}`, `${trL(a[2])}　+500`); addChaos(500, null, true); chime(); }
}
$('btnAch').addEventListener('click', () => toggleAch());
$('achClose').addEventListener('click', () => toggleAch(false));
addEventListener('keydown', (e) => { if (e.code === 'KeyB' && state === 'play' && !e.repeat) toggleAch(); });
