// =====================================================================
// CHAOS — score, ranks, denpa text, random world events
// =====================================================================
import './12_npc.js'; // load order: the previous file first
import { $, chime, cityMeshes, forRectsNear, player, scene, state, toast, whoosh } from './main.js';
import { damage, hurtList, pickNow, rr2, updateCollapse, updateDebris, world } from './10_destroy.js';
import { cars, drive, toggleCar } from './11_cars.js';
import { boing, flungCount, npcs, updateBubbles, updateNpcs } from './12_npc.js';
import { updateCrosshair, updateMissions } from './14_missions.js';
import { updateChairs, updateHeat } from './15_chairs.js';
import { updateHoles, updateMeteors } from './16_weapons2.js';
import { updateBoss } from './17_boss.js';
import { ufo, updateUfo } from './18_ufo.js';
import { sgRide, updateMoon, updateSausages } from './19_sausage.js';
import { updateAch } from './21_ach.js';
import { updateHand } from './22_hand.js';
import { updateWave } from './23_wave.js';
import { tod, updateTod } from './24_time.js';
import { updateDay } from './25_week.js';
import { updateGiant } from './26_giant.js';
import { updateTouchUi } from './28_touch.js';
import { tank, updateTank } from './29_tank.js';
import { life, updateLife } from './30_life.js';
import { updateRain } from './31_rain.js';
import { denpaSay, updateVoice } from './32_voice.js';
import { updateTilt } from './33_tilt.js';
import { comboHit, updateCombo } from './34_combo.js';
import { updateDl } from './35_deadline.js';
import { updateKiaiHud, updateUdon } from './36_fly.js';
import { updateBig } from './37_big.js';
import { base, law, updateLaw } from './38_law.js';
import { updateQueue } from './39_queue.js';
import { updateFans } from './40_mega.js';
import { updateVend } from './41_vend.js';
import { updateTaxi } from './42_taxi.js';
import { updateShop } from './43_shop.js';
import { updateSigns } from './44_neon.js';
import { updateDaruma } from './45_daruma.js';
import { updatePatrol } from './46_patrol.js';
import { updateRoof } from './47_roof.js';
import { updateBalls, updateBowl } from './48_bowl.js';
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
export const NEWS = [
  '【速報】市長、本日もビルに擬態', '【天気】午後からところにより車', '【交通】中央通りは現在、存在を一時停止しています', '【経済】崩壊関連株が全面高',
  '【お知らせ】重力は予告なく変更される場合があります', '【訂正】昨日の月曜日は火曜日でした', '【速報】イスのひと、着席のまま国境を越える', '【生活】歩道の賞味期限が切れています',
  '【科学】住人の8割がポリゴン不足と判明', '【スポーツ】全日本T字選手権、全員優勝', '【警報】電波濃度が基準値の400倍です。たのしい', '【社会】ソーセージだった過去を持つ男性、会見へ',
  '【占い】本日の運勢：爆発', '【速報】タワー、謝罪の準備を進める', '【交通】車の雨に備えて傘（鉄板）をお持ちください', '【文化】銃声を季語に認定',
  '【速報】月、当市への接近を「散歩」と説明', '【食品】ソーセージ族、走る人だった過去を公表', '【交通】大移動のため本日は全線ソーセージです',
  '【人事】「上の者」の手、街の修正に着手（悪化）', '【気象】内陸に津波（概念）。サーフィン協会が緊急会見', '【お詫び】このニュースは読み込み中です', '【速報】住人「わたしはNPCではない」、NPC協会が否定',
];
const RANKS = [[0, 'まだ人間'], [300, '挙動不審'], [1000, 'やや電波'], [2500, '回覧板に載る'], [5000, '市民の敵（概念）'], [10000, '歩く自然災害'], [20000, '町内会を永久追放'], [40000, '物理法則と絶交'], [80000, 'バグそのもの'], [150000, '神（デバッグ前）'], [300000, '伝説（未検証）'], [600000, '宇宙の仕様変更']];
let rankIdx = 0, best = 0;
try { best = +localStorage.getItem('gc_best') || 0; } catch (e) { /* ignore */ }
export function addChaos(pts, msg) {
  const hit = !world.quiet && pts >= 25;
  pts *= life.mul * law.mul; // denpa level (carried across reloads) and the law of the day
  if (world.quiet) { pts *= 0.2; msg = null; } // disasters wreck things without handing out much score
  else { if (tod.cur === 1) pts *= 1.5; if (world.fri) pts *= 2; } // night shift allowance, and Friday
  if (hit) pts *= comboHit();
  world.chaos += pts; if (!world.quiet) world.heat = Math.min(6, (world.heat || 0) + pts / 450);
  if (msg) toast(msg);
  while (rankIdx + 1 < RANKS.length && world.chaos >= RANKS[rankIdx + 1][0]) { rankIdx++; banner(`称号：${RANKS[rankIdx][1]}`, 'おめでとうございます（？）'); chime(); }
}
export let bannerT = 0;
const bannerQ = []; // a banner that has been up for less than 1.4 s is not stomped on: the next one waits its turn
export function banner(a, b) { if (bannerT > 1.8 && bannerQ.length < 3) { bannerQ.push([a, b]); return; } const e = $('eventBanner'); e.innerHTML = ''; const x = document.createElement('b'); x.textContent = a; const y = document.createElement('span'); y.textContent = b || ''; e.append(x, y); e.classList.add('on'); bannerT = 3.2; denpaSay(a, true); }
function setTicker() {
  const a = NEWS.slice().sort(() => Math.random() - 0.5).slice(0, 7);
  const el = $('tickerTxt'); el.textContent = a.join('　　　') + '　　　'; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
}
// ---------- world events ----------
const SKY0 = { top: 0x1b2150, mid: 0x7a5a9a, bot: 0xf0a07e };
function setSky(top, mid, bot) { const u = scene.userData.sky.material.uniforms; u.top.value.setHex(top); u.mid.value.setHex(mid); u.bot.value.setHex(bot); scene.fog.color.setHex(bot); }
export function carRain(n) {
  let k = 0;
  for (const c of cars) {
    if (k >= n) break; if (c.mode !== 0 || Math.hypot(c.x - player.pos.x, c.z - player.pos.z) < 90) continue;
    c.mode = 2; c.x = player.pos.x + rr2(-70, 70); c.z = player.pos.z + rr2(-70, 70); c.y = 60 + Math.random() * 120;
    c.vx = rr2(-4, 4); c.vz = rr2(-4, 4); c.vy = 0; c.wx = rr2(-5, 5); c.wz = rr2(-5, 5); c.wy = rr2(-3, 3); k++;
  }
}
export const EVENTS = [
  { n: '重力さんが有給を取りました', s: 'ジャンプが軽い。命も軽い。', d: 18, on() { world.grav = 5; }, off() { world.grav = base.grav; } },
  { n: '本日の天気：くるま', s: '傘（鉄板）をご用意ください', d: 12, on() { carRain(36); } },
  { n: '住人が成長期に入りました', s: 'でかい。こわい。でかい。', d: 16, on() { world.npcScale = 3; }, off() { world.npcScale = base.npcScale; } },
  { n: '全住人があなたに用があります', s: 'ご用件は「見つめる」です', d: 16, on() { world.follow = true; }, off() { world.follow = false; } },
  { n: '強制ダンスタイム', s: '踊れ。理由はない。', d: 14, on() { world.dance = true; }, off() { world.dance = false; } },
  { n: '街が呼吸をはじめました', s: 'すー……はー……（ビル）', d: 16, on() { world.breath = 1; }, off() { world.breath = 0; for (const m of cityMeshes) m.scale.y = 1; } },
  { n: '空の色を間違えました', s: '担当者は現在ソーセージです', d: 20, on() { const p = pickNow([[0x063b2a, 0x39d98a, 0xf5ff7a], [0x3a0030, 0xff3fa4, 0x7ae9ff], [0x000000, 0x5a0000, 0xff2a2a], [0xffffff, 0xffe27a, 0x7ad0ff]]); world.skyHold = true; setSky(p[0], p[1], p[2]); }, off() { world.skyHold = false; } }, // the time-of-day cycle eases the sky back
  { n: 'あなたの足が本気を出しました', s: '時速がおかしい', d: 14, on() { world.speedMul = 2.8; }, off() { world.speedMul = base.speedMul; } },
  { n: '住人が一斉に離陸します', s: 'シートベルトをお締めください', d: 6, on() { for (const n of npcs) if (n.st === 0) { n.st = 1; n.vx = rr2(-3, 3); n.vz = rr2(-3, 3); n.vy = 14 + Math.random() * 16; n.wx = rr2(-8, 8); n.b = 2; } boing(); } },
  { n: 'ビルが自主的に退職します', s: 'お世話になりました（轟音）', d: 8, on() { let k = 0; forRectsNear(player.pos.x, player.pos.z, (r) => { if (k < 5 && !r.tower && Math.random() < 0.5) { hurtList.push(r, 99999); k++; } }); while (hurtList.length) { const dm = hurtList.pop(), r = hurtList.pop(); damage(r, dm); } } },
];
export let curEvent = null, eventT = 22, eventLeft = 0;
export function setEventT(v) { return (eventT = v); } // eventT is assigned from other files
export function startEvent(k) {
  if (curEvent && curEvent.off) curEvent.off();
  curEvent = EVENTS[k === undefined ? Math.floor(Math.random() * EVENTS.length) : k];
  eventLeft = curEvent.d; curEvent.on(); banner(curEvent.n, curEvent.s); whoosh();
  $('hudEvent').textContent = '⚠ ' + curEvent.n;
}
let hud2T = 0, tickT = 0;
export function updateChaos(dt, t) {
  updateCollapse(dt); updateDebris(dt); updateNpcs(dt, t); updateChairs(dt, t); updateHoles(dt, t); updateMeteors(dt); updateBoss(dt, t); updateUfo(dt, t); updateSausages(dt, t); updateMoon(dt, t); updateHand(dt, t); updateWave(dt, t); updateTod(dt); updateDay(dt, t); updateGiant(dt); updateTank(dt, t); updateRain(dt, t); updateTilt(dt); updateDl(dt, t); updateUdon(dt, t); updateBig(dt, t); updateVend(dt); updateSigns(dt, t); updateDaruma(dt, t); updatePatrol(dt, t); updateRoof(dt, t); updateBowl(dt, t); updateBalls(dt); updateVoice(dt); updateBubbles(dt);
  if (world.breath) { const s = 1 + Math.sin(t * 2.2) * 0.07; for (const m of cityMeshes) m.scale.y = s; }
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('eventBanner').classList.remove('on'); }
  if (bannerQ.length && bannerT <= 1.8) { const q = bannerQ.shift(); banner(q[0], q[1]); }
  if (state !== 'play') return;
  updateMissions(dt); updateCrosshair(); updateHeat(dt); updateAch(dt); updateLife(dt); updateCombo(dt); updateLaw(dt); updateQueue(dt); updateFans(dt); updateTaxi(dt, t); updateShop(dt);
  if (curEvent) { eventLeft -= dt; if (eventLeft <= 0) { if (curEvent.off) curEvent.off(); curEvent = null; eventT = 20 + Math.random() * 18; $('hudEvent').textContent = ''; } }
  else { eventT -= dt; if (eventT <= 0) startEvent(); }
  tickT -= dt; if (tickT <= 0) { tickT = 45; setTicker(); }
  hud2T -= dt;
  if (hud2T <= 0) {
    hud2T = 0.2;
    $('chaos').textContent = `カオス度 ${Math.floor(world.chaos).toLocaleString()}`;
    $('rank').textContent = RANKS[rankIdx][1];
    $('hudStat').textContent = `崩壊 ${world.destroyed} 棟 ・ ふっとばし ${flungCount} 人${world.fans ? ` ・ 支持者 ${world.fans} 人` : ''}`;
    if (world.chaos > best) { best = world.chaos; try { localStorage.setItem('gc_best', String(Math.floor(best))); } catch (e) { /* ignore */ } }
    $('hudBest').textContent = `最高 ${Math.floor(best).toLocaleString()} ・ 電波Lv.${life.lv}`;
    $('tCar').textContent = drive.car || ufo.ride || sgRide || tank.ride ? '降りる' : '乗る';
    updateTouchUi(); updateKiaiHud();
  }
}
$('tCar').addEventListener('pointerdown', (e) => { e.stopPropagation(); if (state === 'play') toggleCar(); });
