// =====================================================================
// ACHIEVEMENTS — saved in the browser, so the city remembers what you did to it
// =====================================================================
import './20_weapons3.js'; // load order: the previous file first
import { $, chime, isTouch, starGot, state } from './main.js';
import { world } from './10_destroy.js';
import { flungCount } from './12_npc.js';
import { addChaos, banner, bannerT } from './13_chaos.js';
import { curSpeedKmh, mission } from './14_missions.js';
import { holes } from './16_weapons2.js';
import { boss } from './17_boss.js';
import { ufo } from './18_ufo.js';
import { moon } from './19_sausage.js';
import { lifeText } from './30_life.js';
import { shopAfford } from './43_shop.js';
Object.assign(world, { sgHit: 0, chairHit: 0, arrests: 0, moonRep: 0, sprout: 0, carShot: 0, towerDown: false });
let playT = 0;
const bossKills = () => boss.gen - (boss.on ? 1 : 0);
export const ACH = [
  ['d1', 'はじめての退職届', 'ビルを1棟、退職させる', () => world.destroyed >= 1],
  ['d50', '解体業（無免許）', 'ビルを50棟こわす', () => world.destroyed >= 50],
  ['d300', '更地の王', 'ビルを300棟こわす', () => world.destroyed >= 300],
  ['f10', '離陸許可', '住人を10人ふっとばす', () => flungCount >= 10],
  ['f300', '人間管制塔', '住人を300人ふっとばす', () => flungCount >= 300],
  ['c30', '交通安全（逆）', '車を30台ふっとばす', () => world.carBoom >= 30],
  ['tw', 'タワーの謝罪会見', '中央のタワーを倒す', () => world.towerDown],
  ['b1', '市長、辞任', '市長（歩くビル）を倒す', () => bossKills() >= 1],
  ['b3', '政権交代マニア', '市長を3代たおす', () => bossKills() >= 3],
  ['u1', '未確認飛行（確認済）', 'UFOに乗る', () => ufo.ride],
  ['u2', '成層圏で深呼吸', 'UFOで高度300mをこえる', () => ufo.ride && ufo.y > 300],
  ['m1', '月に踏まれた街', '月の着地を見届ける', () => moon.ph === 2],
  ['m2', '月、帰宅', '月を撃って追い返す', () => world.moonRep >= 1],
  ['h5', '指名手配★★★★★', '指名手配を★5にする', () => world.heat >= 5],
  ['ar', '前科（0.2秒）', '警察（概念）に逮捕される', () => world.arrests >= 1],
  ['sg', 'パリッ', 'ソーセージ族を10本ふっとばす', () => world.sgHit >= 10],
  ['ch', '着席妨害', 'イスのひとを10回ふっとばす', () => world.chairHit >= 10],
  ['sp', '時速200kmの人', '時速200kmを出す（手段は問わない）', () => curSpeedKmh() >= 200],
  ['st', '星の保護者', '★を10個あつめる', () => starGot >= 10],
  ['bh', 'ブラックホール開店', 'ブラックホールを開く', () => holes.some((h) => h.t > 0)],
  ['gr', '日照権の敵', 'ビル生やし銃で20回生やす', () => world.sprout >= 20],
  ['cs', '車は弾丸', '車射出砲で30台撃つ', () => world.carShot >= 30],
  ['co', 'お題の奴隷', 'お題を3連続で達成する', () => mission.combo >= 3],
  ['k1', 'やや電波', 'カオス度 1,000', () => world.chaos >= 1000],
  ['k2', '歩く自然災害', 'カオス度 10,000', () => world.chaos >= 10000],
  ['k3', 'バグそのもの', 'カオス度 80,000', () => world.chaos >= 80000],
  ['k4', '宇宙の仕様変更', 'カオス度 600,000', () => world.chaos >= 600000],
  ['t10', '定時で帰らない', '10分あそび続ける', () => playT >= 600],
  ['t30', 'この街に住んでいる', '30分あそび続ける', () => playT >= 1800],
];
ACH.push(['np1', '鼓膜（概念）', '「声がでかい人」の叫びで吹き飛ばされる', () => world.shouted >= 1]);
export const achGot = new Set();
try { for (const id of JSON.parse(localStorage.getItem('gc_ach') || '[]')) achGot.add(id); } catch (e) { /* ignore */ }
const achQ = [];
let achT = 1;
export function achLabel() {
  if (!isTouch) { $('btnAch').textContent = `実績 ${achGot.size} / ${ACH.length} (B)`; return; }
  let dot = ''; try { if (shopAfford()) dot = ' ●'; } catch (e) { /* the shop loads later */ } // phones: the shop lives inside this panel, so the button carries its "you can buy something" dot
  $('btnAch').textContent = `実績・強化${dot}`;
}
function drawAch() {
  const el = $('achList'); el.textContent = '';
  for (const [id, n, d] of ACH) {
    const got = achGot.has(id), c = document.createElement('div'); c.className = 'ach' + (got ? ' got' : '');
    const b = document.createElement('b'); b.textContent = (got ? '◆ ' : '◇ ') + (got ? n : '？？？'); const s = document.createElement('span'); s.textContent = d;
    c.append(b, s); el.appendChild(c);
  }
  $('achHead').textContent = `実績 ${achGot.size} / ${ACH.length}（このブラウザに保存されます）`;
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
  if (achQ.length && bannerT <= 0.3) { const a = achQ.shift(); banner(`実績：${a[1]}`, `${a[2]}　+500`); addChaos(500); chime(); }
}
$('btnAch').addEventListener('click', () => toggleAch());
$('achClose').addEventListener('click', () => toggleAch(false));
addEventListener('keydown', (e) => { if (e.code === 'KeyB' && state === 'play' && !e.repeat) toggleAch(); });
