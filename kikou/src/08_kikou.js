// ---- 奇行 (weird behaviour) definitions, scoring, combo, ranks, 図鑑 ------------------
// vibe: how bystanders read it → scary / funny / pity / cool
var ACTS = [
  { id: 'shout', name: '奇声', icon: '📢', kind: 'inst', dur: 1.15, kp: 34, vibe: 'scary', rank: 0, anim: 'shout', loud: 22, desc: '腹の底から意味のない声を出す。' },
  { id: 'dance', name: '謎ダンス', icon: '💃', kind: 'hold', move: 0, kps: 14, vibe: 'funny', rank: 0, anim: 'dance', desc: '振り付けは、その場で考える。' },
  { id: 'dogeza', name: '土下座', icon: '🙇', kind: 'hold', move: 0, kps: 12, vibe: 'pity', rank: 0, anim: 'dogeza', desc: '誰に、何を謝っているのか。' },
  { id: 'crawl', name: '匍匐前進', icon: '🐛', kind: 'hold', move: 1.7, kps: 11, vibe: 'pity', rank: 0, anim: 'crawl', low: true, desc: '町は戦場。' },
  { id: 'spin', name: '高速回転', icon: '🌀', kind: 'hold', move: 2.6, kps: 16, vibe: 'funny', rank: 1, anim: 'spin', desc: '回りすぎると目が回る。' },
  { id: 'hop', name: '反復横跳び', icon: '👟', kind: 'hold', move: 0, kps: 16, vibe: 'funny', rank: 1, anim: 'hop', desc: '体力測定は突然に。' },
  { id: 'tpose', name: 'Tポーズ滑走', icon: '🧍', kind: 'hold', move: 4.4, kps: 14, vibe: 'scary', rank: 2, anim: 'tpose', desc: '足を動かさずに移動する。' },
  { id: 'dead', name: '死んだふり', icon: '💀', kind: 'hold', move: 0, kps: 12, vibe: 'pity', rank: 2, anim: 'dead', low: true, desc: '車道でやると車が止まる。' },
  { id: 'dive', name: 'ヘッドスライディング', icon: '⚾', kind: 'inst', dur: 1.25, kp: 46, vibe: 'funny', rank: 3, anim: 'dive', low: true, desc: 'セーフ！（何が？）' },
  { id: 'bridge', name: 'ブリッジ歩き', icon: '🕷', kind: 'hold', move: 3.3, kps: 21, vibe: 'scary', rank: 3, anim: 'bridge', low: true, desc: '頭から先に進む。こわい。' },
  { id: 'ninja', name: '忍者走り', icon: '💨', kind: 'hold', move: 8.4, kps: 9, vibe: 'cool', rank: 4, anim: 'ninja', desc: '速い。警官より速い。' },
  { id: 'moon', name: 'ムーンウォーク', icon: '🌙', kind: 'hold', move: 2.8, kps: 18, vibe: 'cool', rank: 4, anim: 'moon', desc: '前を向いたまま後ろへ。' },
  { id: 'laugh', name: '仁王立ち高笑い', icon: '😈', kind: 'hold', move: 0, kps: 20, vibe: 'scary', rank: 5, anim: 'laugh', desc: '高い所でやると映える。' },
  { id: 'worm', name: 'シャクトリムシ', icon: '🐌', kind: 'hold', move: 1.3, kps: 24, vibe: 'funny', rank: 5, anim: 'worm', low: true, desc: '尺を取りながら進む。' },
  { id: 'fly', name: '羽ばたき飛行', icon: '🕊', kind: 'hold', move: 5.2, kps: 26, vibe: 'cool', rank: 6, anim: 'fly', desc: 'ジャンプ連打で、本当に飛べる。' }
];
// context actions (started with the interact button)
var XACTS = {
  nap: { id: 'nap', name: 'ベンチで寝る', kps: 8, vibe: 'pity', anim: 'dead' },
  worship: { id: 'worship', name: '自販機を拝む', kps: 16, vibe: 'funny', anim: 'worship' },
  bell: { id: 'bell', name: '鈴を鳴らしまくる', kps: 15, vibe: 'scary', anim: 'bell' },
  bath: { id: 'bath', name: '入浴', kps: 9, vibe: 'funny', anim: null },
  cart: { id: 'cart', name: 'カート暴走', kps: 15, vibe: 'scary', anim: 'surf' },
  surf: { id: 'surf', name: 'カーサーフィン', kps: 24, vibe: 'cool', anim: 'surf' },
  swing: { id: 'swing', name: 'ブランコ全力こぎ', kps: 14, vibe: 'funny', anim: 'swingpose' },
  slide: { id: 'slide', name: '頭から滑り台', kps: 30, vibe: 'funny', anim: 'dive' },
  hide: { id: 'hide', name: 'ゴミ箱に潜伏', kps: 0, vibe: 'pity', anim: 'hide' }
};
var ACT_BY_ID = {};
(function () { for (var i = 0; i < ACTS.length; i++) ACT_BY_ID[ACTS[i].id] = ACTS[i]; for (var k in XACTS) ACT_BY_ID[k] = XACTS[k]; })();

var RANKS = [
  { name: '一般人', kp: 0 }, { name: 'ちょっと変な人', kp: 600 }, { name: '不審者', kp: 2500 }, { name: '町の変人', kp: 7000 },
  { name: '名物奇人', kp: 16000 }, { name: '奇行師範', kp: 35000 }, { name: '伝説の奇人', kp: 70000 }, { name: '奇行神', kp: 150000 }
];
function rankOf(kp) { var r = 0; for (var i = 0; i < RANKS.length; i++) if (kp >= RANKS[i].kp) r = i; return r; }
function totalKP() { return SAVE.totalKP + (GAME.mode === 'title' ? 0 : GAME.kp); }
function curRank() { return rankOf(totalKP()); }
function actUnlocked(a) { return curRank() >= a.rank; }
var HAT_UNLOCK = { none: 0, bag: 1, afro: 3, tono: 5 }; // by rank; cone & hato are found in town

// ---- 図鑑 (achievements) ---------------------------------------------------------------
var ZUKAN = [
  { id: 'first', name: 'デビュー', hint: '人前で奇声をあげる', kp: 100 },
  { id: 'dancer', name: 'ストリートダンサー', hint: '5人以上に見られながら踊る', kp: 200 },
  { id: 'sorry', name: '誠意', hint: '警官の目の前で土下座する', kp: 300 },
  { id: 'traffic', name: '交通整理', hint: '車道で死んだふりをして車を止める', kp: 300 },
  { id: 'soldier', name: '路上の匍匐兵', hint: '匍匐前進で車道を渡りきる', kp: 250 },
  { id: 'bath', name: 'いい湯だな', hint: '噴水に10秒つかる', kp: 200 },
  { id: 'fdance', name: '噴水の主', hint: '噴水の中で踊る', kp: 300 },
  { id: 'sacrilege', name: '罰当たり', hint: '神社の賽銭箱の前でブリッジ歩き', kp: 400 },
  { id: 'bell', name: '参拝ガチ勢', hint: '神社の鈴を20回鳴らす', kp: 200 },
  { id: 'hatoking', name: 'ハトの王', hint: 'ハト5羽以上の前で踊り続ける', kp: 400, gift: 'hato' },
  { id: 'hatofoe', name: 'ハトの敵', hint: '奇声でハトを一度に5羽飛ばす', kp: 150 },
  { id: 'cone', name: 'コーンヘッド', hint: 'カラーコーンをかぶる', kp: 150 },
  { id: 'jack', name: 'びっくり箱', hint: 'ゴミ箱から飛び出して人を驚かす', kp: 300 },
  { id: 'vend', name: '自販機教', hint: '自動販売機を拝む', kp: 150 },
  { id: 'convert', name: '布教成功', hint: '拝んでいると誰かが一緒に拝みだす', kp: 500 },
  { id: 'statue', name: '銅像その2', hint: '銅像の隣でTポーズのまま5秒', kp: 300 },
  { id: 'mob', name: 'フラッシュモブ', hint: '5人以上が一緒に奇行をはじめる', kp: 800 },
  { id: 'viral', name: 'バズった', hint: '同時に8人に撮影される', kp: 600 },
  { id: 'roof', name: '屋根の上の奇人', hint: '高い所で仁王立ち高笑い', kp: 500 },
  { id: 'surf', name: 'カーサーファー', hint: '走っている車の上に5秒乗る', kp: 500 },
  { id: 'cart', name: '暴走カート', hint: 'コンビニのカートに乗って100m走る', kp: 300 },
  { id: 'slide', name: '逆転の発想', hint: '滑り台を頭から滑る', kp: 150 },
  { id: 'swing', name: '大車輪', hint: 'ブランコをこぎ続けて一回転する', kp: 500 },
  { id: 'excuse', name: '言い逃れの達人', hint: '職務質問を言い訳で切り抜ける', kp: 400 },
  { id: 'escape', name: '逃亡者', hint: '警官に追われて逃げ切る', kp: 500 },
  { id: 'regular', name: '常連さん', hint: '通算3回、交番に連行される', kp: 300 },
  { id: 'combo10', name: 'コンボマスター', hint: '10コンボを達成する', kp: 500 },
  { id: 'day10k', name: '一日一万', hint: '1日で10,000KPかせぐ', kp: 1000 },
  { id: 'nap', name: '青空ベッド', hint: 'ベンチで寝て、誰かに心配される', kp: 200 },
  { id: 'leek', name: 'ネギの舞', hint: 'ネギを持ったまま踊る', kp: 250 },
  { id: 'yokai', name: '商店街の妖怪', hint: '商店街をブリッジ歩きで40m進む', kp: 500 },
  { id: 'flight', name: '人力飛行', hint: '羽ばたいて10mより高く飛ぶ', kp: 800 },
  { id: 'change', name: '変身', hint: '電話ボックスで見た目を変える', kp: 100 },
  { id: 'crowd', name: '全員集合', hint: '同時に12人に見られる', kp: 800 },
  { id: 'lonely', name: '無観客公演', hint: '誰も見ていない場所で20秒踊り続ける', kp: 200 },
  { id: 'dizzy', name: '三半規管の限界', hint: '回りすぎて倒れる', kp: 150 },
  { id: 'kick', name: '缶けり', hint: '空き缶を10回蹴とばす', kp: 150 },
  { id: 'pond', name: '鯉の気持ち', hint: '公園の池で泳ぐ（匍匐前進）', kp: 300 },
  { id: 'allacts', name: '奇行コンプリート', hint: '15種類の奇行をすべて人前で披露する', kp: 2000 },
  { id: 'god', name: '奇行神', hint: '最高ランクに到達する', kp: 5000 }
];
var ZUKAN_BY_ID = {};
(function () { for (var i = 0; i < ZUKAN.length; i++) ZUKAN_BY_ID[ZUKAN[i].id] = ZUKAN[i]; })();
function zukan(id) {
  if (SAVE.zukan[id] || GAME.mode !== 'play') return;
  var z = ZUKAN_BY_ID[id]; if (!z) return;
  SAVE.zukan[id] = 1; GAME.newZukan.push(id);
  if (z.gift && !SAVE.hats[z.gift]) { SAVE.hats[z.gift] = 1; after(2.6, function () { toast('🎁 「' + HATS[z.gift].name + '」を手に入れた！（電話ボックスで変身）', 'gift'); }); }
  addKP(z.kp, null, true);
  toast('📖 図鑑「' + z.name + '」達成！ +' + fmt(z.kp) + 'KP', 'zukan'); SFX.fanfare();
  writeSave();
}
function zukanCount() { var n = 0; for (var k in SAVE.zukan) if (ZUKAN_BY_ID[k]) n++; return n; }

// ---- scoring -----------------------------------------------------------------------------
var FRESH = {};
var KIK = { cur: null, t: 0, lastId: null, watch: 0, popAcc: 0, popT: 0, tags: [], lonelyT: 0 };
function freshOf(id) { return FRESH[id] == null ? 1 : FRESH[id]; }
function comboMult() { return 1 + 0.15 * Math.max(0, GAME.combo - 1); }
// zone / situation bonuses → {m: multiplier, tags: []}
function contextBonus(def) {
  var m = 1, tags = [], z = PL.zone;
  if (z === 'road') { m *= 1.5; tags.push('車道'); }
  else if (z === 'shrine') { m *= 1.3; tags.push('神社'); }
  else if (z === 'fountain' && def.id !== 'bath') { m *= 1.5; tags.push('噴水'); }
  else if (z === 'pond') { m *= 1.5; tags.push('池'); }
  else if (z === 'high') { m *= 1.5; tags.push('高所'); }
  if (KIK.policeNear) { m *= 2; tags.push('警官の前'); }
  if (PL.hat && PL.hat !== 'none') { m *= HATS[PL.hat].mult; tags.push(HATS[PL.hat].name); }
  if (PL.item === 'leek') { m *= 1.15; tags.push('ネギ'); }
  return { m: m, tags: tags };
}
function addKP(v, label, silent) {
  if (GAME.mode !== 'play' && GAME.mode !== 'talk') return;
  var before = curRank();
  GAME.kp += v; if (GAME.kp < 0) GAME.kp = 0;
  if (!silent && label) popup('+' + fmt(v) + ' ' + label, 'big');
  var r = curRank();
  if (r > before) onRankUp(r);
  if (GAME.kp >= 10000) zukan('day10k');
}
function startCombo(def) {
  if (def.id === 'hide' || !def.kps && !def.kp) return;
  if (GAME.comboT > 0 && KIK.lastId && KIK.lastId !== def.id) {
    GAME.combo++; GAME.comboT = Math.max(GAME.comboT, 5);
    if (GAME.combo >= 2) { SFX.combo(GAME.combo); hudComboBump(); }
    if (GAME.combo > GAME.maxCombo) GAME.maxCombo = GAME.combo;
    if (GAME.combo >= 10) zukan('combo10');
  } else if (GAME.comboT <= 0) GAME.combo = 1;
  KIK.lastId = def.id;
}
// instant actions pay out once
function payInstant(def) {
  var W = npcWitness(def, 0.5), wm = W.n === 0 ? 0.2 : 0.6 + 0.4 * Math.min(W.n, 12), cb = contextBonus(def);
  var g = def.kp * wm * freshOf(def.id) * comboMult() * cb.m;
  FRESH[def.id] = Math.max(0.25, freshOf(def.id) - 0.22);
  if (W.n > 0) { GAME.comboT = 7; noteAct(def, W.n); }
  addKP(g); popup('+' + fmt(g) + (W.n ? '' : ' (無観客)'), W.n ? 'mid' : 'dim');
  bookStats(def, g, W.n); KIK.tags = cb.tags; KIK.tagT = 1.5;
}
function noteAct(def, n) {
  if (ACT_BY_ID[def.id] && def.rank != null && !GAME.seenActs[def.id]) {
    GAME.seenActs[def.id] = 1; SAVE.seenActs[def.id] = 1;
    var c = 0; for (var i = 0; i < ACTS.length; i++) if (SAVE.seenActs[ACTS[i].id]) c++;
    if (c >= ACTS.length) zukan('allacts');
  }
}
function bookStats(def, g, n) {
  var s = GAME.stats; s.byAct[def.id] = (s.byAct[def.id] || 0) + g; s.byZone[PL.zone] = (s.byZone[PL.zone] || 0) + g;
  if (n > s.maxWatch) s.maxWatch = n;
}
function kikouUpdate(dt) {
  var id, def = PL.kik;
  for (id in FRESH) if (!def || def.id !== id) FRESH[id] = Math.min(1, FRESH[id] + dt * 0.03);
  if (GAME.comboT > 0) { GAME.comboT -= dt; if (GAME.comboT <= 0) { GAME.combo = 0; KIK.lastId = null; } }
  if (KIK.tagT > 0) KIK.tagT -= dt;
  KIK.watch = 0; KIK.policeNear = false;
  if (!def) { KIK.cur = null; KIK.lonelyT = 0; flushPop(dt, true); return; }
  if (KIK.cur !== def) { KIK.cur = def; KIK.t = 0; }
  KIK.t += dt;
  if (def.kind === 'inst' || !def.kps) { npcWitness(def, dt); return; }
  var W = npcWitness(def, dt); KIK.watch = W.n; KIK.policeNear = W.police;
  var wm = W.n === 0 ? 0.2 : 0.6 + 0.4 * Math.min(W.n, 12), cb = contextBonus(def);
  var g = def.kps * dt * wm * freshOf(def.id) * comboMult() * cb.m;
  FRESH[def.id] = Math.max(0.25, freshOf(def.id) - dt * 0.05);
  if (W.n > 0) { GAME.comboT = 7; noteAct(def, W.n); KIK.lonelyT = 0; }
  else if (def.id === 'dance') { KIK.lonelyT += dt; if (KIK.lonelyT > 20) zukan('lonely'); }
  addKP(g); bookStats(def, g, W.n);
  KIK.popAcc += g; KIK.tags = cb.tags; KIK.tagT = 0.5;
  flushPop(dt, false);
  // situation achievements
  if (W.n >= 12) zukan('crowd');
  if (def.id === 'dance' && W.n >= 5) zukan('dancer');
  if (def.id === 'dance' && PL.zone === 'fountain') zukan('fdance');
  if (def.id === 'dance' && PL.item === 'leek' && W.n > 0) zukan('leek');
  if (def.id === 'dogeza' && W.police) zukan('sorry');
  if (def.id === 'laugh' && PL.zone === 'high') zukan('roof');
  if (def.id === 'bridge' && dist2(PL.x, PL.z, SPOT.saisen.x, SPOT.saisen.z) < 16) zukan('sacrilege');
  if (def.id === 'tpose' && dist2(PL.x, PL.z, SPOT.statue.x, SPOT.statue.z) < 9 && PL.speed < 0.3) { KIK.statueT = (KIK.statueT || 0) + dt; if (KIK.statueT > 5) zukan('statue'); } else KIK.statueT = 0;
  if (def.id === 'crawl' && PL.zone === 'pond') zukan('pond');
}
function flushPop(dt, force) {
  KIK.popT += dt;
  if ((KIK.popT > 0.7 || force) && KIK.popAcc >= 1) { popup('+' + fmt(KIK.popAcc), KIK.watch ? 'mid' : 'dim'); KIK.popAcc = 0; KIK.popT = 0; }
  if (force) KIK.popT = 0;
}
// ---- suspicion / wanted level --------------------------------------------------------------
function addSus(v) {
  if (GAME.mode !== 'play') return;
  var before = GAME.stars;
  GAME.sus = clamp(GAME.sus + v, 0, 100);
  GAME.stars = GAME.sus >= 90 ? 3 : GAME.sus >= 60 ? 2 : GAME.sus >= 30 ? 1 : 0;
  if (GAME.stars > before) { onStarsUp(GAME.stars); if (GAME.stars > GAME.peakStars) GAME.peakStars = GAME.stars; }
  if (GAME.stars === 0 && before > 0) onStarsCleared(before);
}
function onRankUp(r) {
  SFX.rankup();
  var un = []; for (var i = 0; i < ACTS.length; i++) if (ACTS[i].rank === r) un.push(ACTS[i].name);
  for (var h in HAT_UNLOCK) if (HAT_UNLOCK[h] === r && r > 0) { SAVE.hats[h] = 1; un.push('かぶりもの「' + HATS[h].name + '」'); }
  showBanner('ランクアップ！', '「' + RANKS[r].name + '」', un.length ? '新しい奇行：' + un.join('・') : '');
  GAME.rankUps.push(r);
  buildActBar();
  if (r >= RANKS.length - 1) after(3, function () { zukan('god'); });
}
