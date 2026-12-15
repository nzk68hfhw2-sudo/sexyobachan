// =====================================================================
// SCORE — points, ranks, residents' lines, the event banner, random city events; and the per-frame update of every system
// =====================================================================
import './12_npc.js'; // load order: the previous file first
import { $, chime, scene, state, toast, whoosh } from './main.js';
import { GRAVITY, pickNow, updateCollapse, updateDebris, world } from './10_destroy.js';
import { drive, toggleCar } from './11_cars.js';
import { updateBubbles, updateNpcs } from './12_npc.js';
import { updateCrosshair, updateMissions } from './14_missions.js';
import { updateHeat } from './15_police.js';
import { updateMeteors } from './16_weapons2.js';
import { ufo, updateUfo } from './18_ufo.js';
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
export const NPC_LINES = [
  '私は昨日から信号機です', 'おはようございます（夜）', 'カルシウムが、足りている……！！', '税金を払ったら体が軽くなった',
  'あのビル、さっきまで兄でした', 'たすけて　たのしい　たすけて', '母さん、ぼく標識になるよ', '空が四角い　空が四角い　空が四角い',
  'わたしの座標を返してください', 'ｱｱｱｱｱｱ（訳：こんにちは）', '本日のラッキーアイテムは「崩壊」', 'いま何フレーム目ですか？',
  'イスのひとを信じろ', '重力は任意です', 'ポリゴンが足りない……肩に……', 'ここは私の家（道路）です',
  'うどんは剣よりも強し', 'キャラ崩壊しました。再起動してください', 'わたしはNPCではありません（NPC）', 'テクスチャが……母の顔の……読み込めない',
  '昨日の自分に追い越された', '右足から先に生まれました', '電波、3本立ってます（頭に）', '銃声は実質あいさつ',
  '会社に行く途中で概念になった', 'すみません、ここは何次元ですか', '納豆と和解せよ', 'この街、月曜日に閉じ込められてる',
  'おれの影がおれより先に帰った', '走る人、ソーセージだった時代を忘れるな', '歩道は飲み物', '市長は実在しない。でも怒ってる',
  'ビルが泣いてるよ　ビルが', '定時で帰りたい（3年目）', '座標(0,0)に真実がある', 'あなたの後ろに、あなたの前がいます',
  '信じて、わたしは四角じゃない', 'ﾋﾟｰｰｰｰ（保留音）', '洗濯物が概念的に乾かない', '全部うそ。たぶん全部ほんと',
  'ねえ知ってる？車は鳴く', '弊社はただいま爆発しております', '夢の中でも納期だった', 'T字で生きると決めたんだ',
  '首が回ります（物理）', 'この会話は録音されていません（されてる）', '道に迷った。道のほうが', 'おなかすいた。月たべたい',
];
export const HIT_LINES = ['ありがとうございます！！', '労災！！！', '飛んでる、わたし飛んでる', 'ｱｱｰｰｰｯ（歓喜）', '有給消化します', '座標がーーー', 'またこの展開', '母さーーん', '重力に嫌われた', '物理演算やめて', 'お世話になっております！！', '来世で会おう', '保険は……きくのか……', 'たのしい！！！（悲鳴）'];
export const RISE_LINES = ['無傷です（当社比）', '何事もなかった。いいね？', 'いい運動になった', '今のは練習', 'セーブしてなかった……', 'ただいま復旧しました'];
export const COLLAPSE_LINES = ['ビル「定時なので帰ります」', 'ビルが土に還りました', '建築基準法が泣いている', '固定資産税が、消えた……', 'ビル「実は前から傾いてた」', '崩壊は芸術。芸術は固定資産', '管理組合に連絡がいきました', 'ビルは星になりました（地面）'];
const RANKS = [[0, 'まだ人間'], [300, '挙動不審'], [1000, 'やや電波'], [2500, '回覧板に載る'], [5000, '市民の敵（概念）'], [10000, '歩く自然災害'], [20000, '町内会を永久追放'], [40000, '物理法則と絶交'], [80000, 'バグそのもの'], [150000, '神（デバッグ前）'], [300000, '伝説（未検証）'], [600000, '宇宙の仕様変更']];
let rankIdx = 0, best = 0;
try { best = +localStorage.getItem('gc_best') || 0; } catch (e) { /* ignore */ }
export function addChaos(pts, msg) {
  const hit = !world.quiet && pts >= 25;
  pts *= life.mul; // the lifetime level (carried across reloads)
  if (world.quiet) { pts *= 0.2; msg = null; } // things the city does to itself hand out little score
  else if (tod.cur === 1) pts *= 1.5; // at night everything is worth more
  if (hit) pts *= comboHit();
  world.chaos += pts; if (!world.quiet) world.heat = Math.min(6, (world.heat || 0) + pts / 450);
  if (msg) toast(msg);
  while (rankIdx + 1 < RANKS.length && world.chaos >= RANKS[rankIdx + 1][0]) { rankIdx++; banner(`称号：${RANKS[rankIdx][1]}`, 'おめでとうございます（？）'); chime(); }
}
export let bannerT = 0;
const bannerQ = []; // a banner that has been up for less than 1.4 s is not stomped on: the next one waits its turn
export function banner(a, b) { if (bannerT > 1.8 && bannerQ.length < 3) { bannerQ.push([a, b]); return; } const e = $('eventBanner'); e.innerHTML = ''; const x = document.createElement('b'); x.textContent = a; const y = document.createElement('span'); y.textContent = b || ''; e.append(x, y); e.classList.add('on'); bannerT = 3.2; denpaSay(a, true); }
// ---------- world events ----------
function setSky(top, mid, bot) { const u = scene.userData.sky.material.uniforms; u.top.value.setHex(top); u.mid.value.setHex(mid); u.bot.value.setHex(bot); scene.fog.color.setHex(bot); }
export const EVENTS = [
  { n: '重力さんが有給を取りました', s: 'ジャンプが軽い。命も軽い。', d: 18, on() { world.grav = 5; }, off() { world.grav = GRAVITY; } },
  { n: '空の色を間違えました', s: '担当者は現在ソーセージです', d: 20, on() { const p = pickNow([[0x063b2a, 0x39d98a, 0xf5ff7a], [0x3a0030, 0xff3fa4, 0x7ae9ff], [0x000000, 0x5a0000, 0xff2a2a], [0xffffff, 0xffe27a, 0x7ad0ff]]); world.skyHold = true; setSky(p[0], p[1], p[2]); }, off() { world.skyHold = false; } }, // the time-of-day cycle eases the sky back
  { n: 'あなたの足が本気を出しました', s: '時速がおかしい', d: 14, on() { world.speedMul = 2.8; }, off() { world.speedMul = 1; } },
];
export let curEvent = null, eventT = 22, eventLeft = 0;
export function setEventT(v) { return (eventT = v); } // eventT is assigned from other files
export function startEvent(k) {
  if (curEvent && curEvent.off) curEvent.off();
  curEvent = EVENTS[k === undefined ? Math.floor(Math.random() * EVENTS.length) : k];
  eventLeft = curEvent.d; curEvent.on(); banner(curEvent.n, curEvent.s); whoosh();
  $('hudEvent').textContent = '⚠ ' + curEvent.n;
}
let hud2T = 0;
export function updateChaos(dt, t) {
  updateCollapse(dt); updateDebris(dt); updateNpcs(dt, t); updateMeteors(dt); updateUfo(dt, t); updateTod(dt); updateTank(dt, t); updateUdon(dt, t); updateVend(dt); updateSigns(dt, t); updatePatrol(dt, t); updateRoof(dt, t); updateVoice(dt); updateBubbles(dt);
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('eventBanner').classList.remove('on'); }
  if (bannerQ.length && bannerT <= 1.8) { const q = bannerQ.shift(); banner(q[0], q[1]); }
  if (state !== 'play') return;
  updateMissions(dt); updateCrosshair(); updateHeat(dt); updateAch(dt); updateLife(dt); updateCombo(dt); updateTaxi(dt, t); updateShop(dt);
  if (curEvent) { eventLeft -= dt; if (eventLeft <= 0) { if (curEvent.off) curEvent.off(); curEvent = null; eventT = 20 + Math.random() * 18; $('hudEvent').textContent = ''; } }
  else { eventT -= dt; if (eventT <= 0) startEvent(); }
  hud2T -= dt;
  if (hud2T <= 0) {
    hud2T = 0.2;
    $('chaos').textContent = `カオス度 ${Math.floor(world.chaos).toLocaleString()}`;
    $('rank').textContent = RANKS[rankIdx][1];
    $('hudStat').textContent = `崩壊 ${world.destroyed} 棟`;
    if (world.chaos > best) { best = world.chaos; try { localStorage.setItem('gc_best', String(Math.floor(best))); } catch (e) { /* ignore */ } }
    $('hudBest').textContent = `最高 ${Math.floor(best).toLocaleString()} ・ 電波Lv.${life.lv}`;
    $('tCar').textContent = drive.car || ufo.ride || tank.ride ? '降りる' : '乗る';
    updateTouchUi(); updateKiaiHud();
  }
}
$('tCar').addEventListener('pointerdown', (e) => { e.stopPropagation(); if (state === 'play') toggleCar(); });
