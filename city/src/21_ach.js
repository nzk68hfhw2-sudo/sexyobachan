// =====================================================================
// ACHIEVEMENTS — saved in the browser. Each is [id, name, how, test]; name and how are plain text or a [日本語, English] pair
// =====================================================================
import './19_events.js'; // load order: the previous file first
import { $, chime, isTouch, starGot, state } from './main.js';
import { world } from './10_destroy.js';
import { addChaos, banner, bannerT } from './13_chaos.js';
import { heli } from './18_heli.js';
import { lifeText } from './30_life.js';
import { shopAfford } from './43_shop.js';
import { vehicleKind } from './54_rides.js';
import { book, speedKmh } from './55_story.js';
import { STATIONS } from './game/catalog.ts';
import { game } from './game/state.ts';
import { RACES, STORY } from './missions/data.ts';
import { onLang, pick, tr } from './i18n/i18n.ts';
Object.assign(world, { arrests: 0, towerDown: false, escapes: 0 });
let playT = 0;
const rode = { car: false, bike: false, boat: false }; // kinds of vehicle used since the game was opened
const storyDone = () => STORY.filter((m) => book.isDone(m.id)).length;
// [id, [name ja, en], [how to earn it ja, en], condition] — checked twice a second while playing.
// Later files push their own (some still as plain strings: both forms are drawn).
export const ACH = [
  ['m1', ['初仕事', 'First job'], ['ストーリーの第1話をクリアする', 'Finish chapter 1 of the story'], () => storyDone() >= 1],
  ['m5', ['頼れる便利屋', 'Reliable handyman'], ['ストーリーを5話クリアする', 'Finish 5 story chapters'], () => storyDone() >= 5],
  ['m10', ['街のヒーロー', 'Hero of the city'], ['ストーリーを最後までクリアする', 'Finish the whole story'], () => storyDone() >= STORY.length],
  ['r1', ['レーサー', 'Racer'], ['レースを1つクリアする', 'Finish a race'], () => RACES.some((m) => book.isDone(m.id))],
  ['mo1', ['貯金上手', 'Good saver'], ['所持金を ¥10,000 にする', 'Hold ¥10,000'], () => game.prog.money >= 10000],
  ['veh', ['乗り物マスター', 'Vehicle master'], ['車・バイク・ボートのすべてに乗る', 'Use a car, a bike and a boat'], () => rode.car && rode.bike && rode.boat],
  ['sp', ['スピードスター', 'Speedster'], ['時速150kmを出す', 'Reach 150 km/h'], () => speedKmh() >= 150 && speedKmh() < 380],
  ['sf', ['ふたつめの家', 'Second home'], ['隠れ家をもう1つ買う', 'Buy another safehouse'], () => game.prog.safehouses.length >= 2],
  ['of', ['おしゃれさん', 'Sharp dresser'], ['ブティックで服を買う', 'Buy an outfit at a boutique'], () => game.prog.outfits.length >= 2],
  ['tr', ['路線図コンプリート', 'Every station'], ['すべての駅を見つける', 'Find every station'], () => game.prog.travel.length >= STATIONS.length],
  ['st', ['スターコレクター', 'Star collector'], ['★を10個あつめる', 'Collect 10 stars'], () => starGot >= 10],
  ['d1', ['はじめての解体', 'First demolition'], ['ビルを1棟こわす', 'Destroy a building'], () => world.destroyed >= 1],
  ['d50', ['解体のプロ', 'Demolition pro'], ['ビルを50棟こわす', 'Destroy 50 buildings'], () => world.destroyed >= 50],
  ['d300', ['クラッシャー', 'Crusher'], ['ビルを300棟こわす', 'Destroy 300 buildings'], () => world.destroyed >= 300],
  ['tw', ['タワーダウン', 'Tower down'], ['中央のタワーを倒す', 'Bring down the central tower'], () => world.towerDown],
  ['h5', ['おたずね者', 'Most wanted'], ['手配度を★5にする', 'Reach wanted level ★5'], () => world.heat >= 5],
  ['esc', ['逃げきり成功', 'Clean getaway'], ['警察の追跡をふりきる', 'Shake off a police chase'], () => world.escapes >= 1],
  ['k1', ['スコア 1,000', 'Score 1,000'], ['スコアを 1,000 にする', 'Reach a score of 1,000'], () => world.chaos >= 1000],
  ['k2', ['スコア 10,000', 'Score 10,000'], ['スコアを 10,000 にする', 'Reach a score of 10,000'], () => world.chaos >= 10000],
  ['k3', ['スコア 100,000', 'Score 100,000'], ['スコアを 100,000 にする', 'Reach a score of 100,000'], () => world.chaos >= 100000],
  ['t30', ['街の常連', 'Regular'], ['30分あそぶ', 'Play for 30 minutes'], () => playT >= 1800],
  ['u1', ['テイクオフ', 'Take-off'], ['ヘリコプターに乗る', 'Board the helicopter'], () => heli.ride],
  ['u2', ['雲の上へ', 'Above the clouds'], ['ヘリコプターで高度300mをこえる', 'Fly the helicopter above 300 m'], () => heli.ride && heli.y > 300],
  ['en1', ['ロボ退治', 'Robot buster'], ['暴走ロボかドローンを10体たおす', 'Destroy 10 rogue robots or drones'], () => world.enemyKill >= 10],
  ['en2', ['街の守り手', 'City defender'], ['暴走ロボかドローンを100体たおす', 'Destroy 100 rogue robots or drones'], () => world.enemyKill >= 100],
  ['bs1', ['ボスハンター', 'Boss hunter'], ['ボスロボットを1体たおす', 'Defeat a boss robot'], () => world.bossKill >= 1],
  ['ev1', ['ドローン撃退', 'Raid breaker'], ['ドローン襲来を乗り切る', 'Clear a drone raid'], () => world.raids >= 1],
  ['ev2', ['追跡成功', 'Pursuit'], ['カーチェイスで暴走車を止める', 'Stop the runaway car in a car chase'], () => world.chases >= 1],
];
const STORE = 'gc_ach2'; // the list was rebuilt: what was unlocked under the old list (key gc_ach) is not carried over
export const achGot = new Set();
try { const a = JSON.parse(localStorage.getItem(STORE) || '[]'); if (Array.isArray(a)) for (const id of a) if (typeof id === 'string') achGot.add(id); } catch (e) { /* unreadable: start with none */ }
/** how many of today's achievements are unlocked (the stored list may name ones that no longer exist) */
const achCount = () => ACH.filter((a) => achGot.has(a[0])).length;
const txt = (v) => (Array.isArray(v) ? pick(v) : v); // a [日本語, English] pair, or a plain string
const achQ = [];
let achT = 1;
export function achLabel() {
  if (!isTouch) { $('btnAch').textContent = tr(`実績 ${achCount()} / ${ACH.length} (B)`, `Achievements ${achCount()} / ${ACH.length} (B)`); return; }
  let dot = ''; try { if (shopAfford()) dot = ' ●'; } catch (e) { /* the shop loads later */ } // phones: the shop lives inside this panel, so the button carries its "you can buy something" dot
  $('btnAch').textContent = tr(`実績・強化${dot}`, `Awards / Upgrades${dot}`);
}
function drawAch() {
  const el = $('achList'); el.textContent = '';
  for (const [id, n, d] of ACH) {
    const got = achGot.has(id), c = document.createElement('div'); c.className = 'ach' + (got ? ' got' : '');
    const b = document.createElement('b'); b.textContent = (got ? '◆ ' : '◇ ') + (got ? txt(n) : '？？？'); const s = document.createElement('span'); s.textContent = txt(d);
    c.append(b, s); el.appendChild(c);
  }
  $('achHead').textContent = tr(`実績 ${achCount()} / ${ACH.length}（このブラウザに保存されます）`, `Achievements ${achCount()} / ${ACH.length} (kept in this browser)`);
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
    const v = vehicleKind(); if (v && v in rode) rode[v] = true;
    for (const a of ACH) {
      if (achGot.has(a[0]) || !a[3]()) continue;
      achGot.add(a[0]); achQ.push(a);
      try { localStorage.setItem(STORE, JSON.stringify([...achGot])); } catch (e) { /* ignore */ }
      achLabel(); if (!$('achPanel').classList.contains('hide')) drawAch();
    }
  }
  if (achQ.length && bannerT <= 0.3) { const a = achQ.shift(); banner(tr(`実績：${txt(a[1])}`, `Achievement: ${txt(a[1])}`), `${txt(a[2])}　+500`); addChaos(500, null, true); chime(); }
}
$('btnAch').addEventListener('click', () => toggleAch());
$('achClose').addEventListener('click', () => toggleAch(false));
addEventListener('keydown', (e) => { if (e.code === 'KeyB' && state === 'play' && !e.repeat) toggleAch(); });
onLang(() => { achLabel(); if (!$('achPanel').classList.contains('hide')) drawAch(); });
