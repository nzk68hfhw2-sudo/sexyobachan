/*! Gravityあるあるかるた — game.js（このファイル1つでゲーム全体です）
    調整したいときは、すぐ下の「設定欄」だけを書き換えてください。 */
(function(){
"use strict";

/* ============================================================
   ★ 設定欄 ★　調整はここ1か所だけでできます
   （数字や文字を書き換えて保存 → Netlify に上げ直すだけ）
   ============================================================ */
var CONFIG = {
  // ── 時間と枚数 ──────────────────────────────
  TIME_LIMIT_SEC: 30,        // 制限時間（秒）
  CARD_COUNT: 16,            // 場に並べる枚数（44枚の中からランダム）
  COLUMNS: 4,                // 横に並べる列の数

  // ── 配点（満点は 6,400＋1,600＋1,000＋1,000＝10,000円）──
  // ※むずかしさは「やさしい」に調整済み。（ ）の中は 最初 → 1回目の調整 → いま の順。戻したいときの目安にどうぞ
  POINT_PER_CARD: 400,       // 札を1枚取る
  FAST_1_SEC: 2.0,           // この秒数以内に取れたら…（1.0 → 1.5 → 2.0）
  FAST_1_POINT: 100,         // …速取りボーナス（大）
  FAST_2_SEC: 4.0,           // この秒数以内に取れたら…（2.0 → 3.0 → 4.0）
  FAST_2_POINT: 50,          // …速取りボーナス（小）
  BONUS_ALL_CLEAR: 1000,     // 全札制覇ボーナス
  BONUS_NO_MISS: 1000,       // お手つきゼロボーナス
  NO_MISS_MIN_CARDS: 6,      // お手つきゼロボーナスに必要な枚数（10 → 8 → 6）
  MISS_PENALTY: 50,          // お手つき1回の減点（200 → 100 → 50）
  MISS_LOCK_SEC: 0.2,        // お手つき後に操作できない時間（秒）（0.5 → 0.3 → 0.2）
  NEXT_CARD_DELAY_SEC: 0.15, // 正解してから次の読み札が出るまで（秒）（0.35 → 0.25 → 0.15）
  HINT_AFTER_SEC: 2.0,       // 読み札が出てからこの秒数たつと、正解の札が光って少し浮く（なし → 3.0 → 2.0。0 にするとヒントなし）

  // ── 称号（上から順に判定。min 円以上でその称号）────────
  TITLES: [
    { min: 10000, name: 'かるた星の主' },
    { min: 8000,  name: 'ルーム主' },
    { min: 5000,  name: '常連さん' },
    { min: 2000,  name: '聞き専' },
    { min: 0,     name: '初見さん' }
  ],
  CONFETTI_SCORE: 9000,      // この金額以上で結果画面に紙吹雪
  PERFECT_SCORE: 10000,      // この金額以上で金屏風がひときわ光る

  // ── 画面の文字 ──────────────────────────────
  TITLE_TOP: 'Gravityあるある',
  TITLE_CARDS: 'かるた',
  SUBTITLE: '新春・早取り三十秒',
  AUTHOR: '作：おやすみ粉プンプン',

  // ── スコアの送信（くわしくは sendScore 関数の注意書きを参照）──
  // 親（すごろく）へ { type:'gameOver', score:金額 } を送る（ひろさん指定の形）
  // 送るのは、結果画面の「おしまい」を押したとき（結果と読み札を見てもらうため。ひろさん了承済み）
  SEND_TIMING: 'button',     // 'button'＝「おしまい」を押したとき ／ 'timeup'＝終了の瞬間
  MSG_TYPE_KEY: 'type',      // メッセージの「種類」の項目名
  MSG_TYPE_VALUE: 'gameOver',// メッセージの「種類」の中身
  MSG_SCORE_KEY: 'score',    // メッセージの「スコア」の項目名
  EVENT_NAME: 'gk-game-end', // 同じ画面の中に出す合図の名前（確認用ページの表示に使うだけ。すごろくには届きません）
  CALLBACK_NAMES: [],        // すごろく側の関数を直接呼ぶ場合の名前（ひろさんの指定は postMessage だけなので、空にしてあります）

  // ── 音とフォント ────────────────────────────
  MASTER_VOLUME: 0.5,        // 全体の音量（0〜1）
  USE_WEB_FONT: true         // Google Fonts を読み込む（読めなくても端末の書体で表示されます）
};

/* ============================================================
   かるたの中身（44枚）。文章は依頼どおり一字一句そのまま。
   「／」は改行する位置（画面には表示しません）。
   ============================================================ */
var CARDS = [
  ["あ", "あけおめ投稿、0時をねらって／23時59分にフライング"],
  ["い", "いいね1個で／通知を3回 見にいく"],
  ["う", "うちゅう通話、つながった瞬間／おたがい無言"],
  ["え", "えがおのアイコン／打ってる本人は 真顔"],
  ["お", "おはよう投稿／起きたのは 昼の1時"],
  ["か", "かおは出さない／でも手と飲みものは 毎回うつす"],
  ["き", "きせい先のこたつで／こっそり 音声ルーム"],
  ["く", "くしゃみ一発／ミュート忘れが 全員にバレる"],
  ["け", "けいごで入室／5分後には タメ口"],
  ["こ", "こんばんは、の一言に／勇気を15分 ためる"],
  ["さ", "さぎょうルーム／だれも 作業していない"],
  ["し", "しんやに放った「星と交信」／朝読むと はずかしい"],
  ["す", "すぐ落ちるね、と言った人ほど／最後までいる"],
  ["せ", "せいかく診断／ほしい結果が出るまで やり直す"],
  ["そ", "そっと入室／名前を呼ばれて 逃げられない"],
  ["た", "ためしに作った星／住人はずっと 自分ひとり"],
  ["ち", "ちょっとだけのつもりが／気づけば 朝の4時"],
  ["つ", "つくったゲーム／作者の自分が いちばん下手"],
  ["て", "ていふじょう宣言／次の日 ふつうにいる"],
  ["と", "としこしルーム／「あけおめ」が ラグでバラバラ"],
  ["な", "なに話そうか考えてるうちに／話題が3つ 進んでる"],
  ["に", "にんげんより先に／AIチャットへ 相談してる"],
  ["ぬ", "ぬけるタイミングを逃して／ルーム最後の ふたりになる"],
  ["ね", "ねおち通話／先に寝るのは 誘ったほう"],
  ["の", "のどの調子がわるくて、と／歌う前に みんな言う"],
  ["は", "はじめましてのDM／「よろしくね」で 終わりがち"],
  ["ひ", "ひとみしりです、と書いてる人が／いちばん しゃべる"],
  ["ふ", "ふとんの中から参加してるの／たぶん 全員おなじ"],
  ["へ", "へんしん考えてるうちに／相手が オフライン"],
  ["ほ", "ほんみょうより／ここの名前のほうが 呼ばれ慣れてる"],
  ["ま", "まいく上がる？と聞かれて／急に 電波がわるくなる"],
  ["み", "みゅーとのまま／3分間 熱弁していた"],
  ["む", "むごんルーム／なぜか いちばん落ち着く"],
  ["め", "めっせーじ 打っては消して／結局 スタンプひとつ"],
  ["も", "もりあがってる星ほど／テーマと関係ない話をしてる"],
  ["や", "やさしいコメントに慣れてなくて／返事を3回 書き直す"],
  ["ゆ", "ゆうきを出して上がったマイク／第一声が 裏返る"],
  ["よ", "よふかしの原因／だいたい このアプリ"],
  ["ら", "らいん聞かれて／「規約なので」が 最強の盾"],
  ["り", "りあ友には見せられない／テンションで 投稿している"],
  ["る", "るーむ主が寝落ち／残った全員で 起こす会"],
  ["れ", "れいせいなふりして／ランキングを 5回見にいく"],
  ["ろ", "ろぐぼ感覚で／とりあえず 毎日ひらいてる"],
  ["わ", "わだいが尽きると／「好きな食べものは？」に もどってくる"]
];

/* ---------- 小さな道具 ---------- */
var D = document, W = window;
function h(tag, cls, parent, txt) {
  var e = D.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  if (parent) parent.appendChild(e);
  return e;
}
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function now() { return (W.performance && performance.now) ? performance.now() : Date.now(); }
function rng(seed) { // 種つき乱数（質感を毎回同じに描くため）
  var s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    var t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(a) {
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function yen(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function f1(n) { return Math.round(n * 10) / 10; }
var EASE = {
  out3: function (t) { return 1 - Math.pow(1 - t, 3); },
  out5: function (t) { return 1 - Math.pow(1 - t, 5); },
  in2: function (t) { return t * t; },
  in3: function (t) { return t * t * t; },
  io: function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
  back: function (t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
};
var HAS_PTR = !!W.PointerEvent;
// 指が触れた瞬間に反応させる（pointerdown。無い端末では touchstart / mousedown）
function onDown(el, fn) {
  if (HAS_PTR) { el.addEventListener('pointerdown', fn, { passive: false }); return; }
  el.addEventListener('touchstart', function (e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      fn({ clientX: t.clientX, clientY: t.clientY, target: e.target, preventDefault: function () { } });
    }
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  el.addEventListener('mousedown', fn);
}
var KANSUJI = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十'];
function kansuji(n) { return KANSUJI[n] || String(n); }

// 画面に出す決まり文句（フォントの読み込みにも使う）
var TXT = {
  rules: ['読み札の頭文字の札をタップ', '速く取るほど高得点', 'お手つきは減点'],
  rulesHead: '遊びかた',
  start: 'スタート',
  ready: 'よーい', go: 'はじめ！', stop: 'そこまで！', miss: 'お手つき', fast: '速い！',
  combo: '連取り！', allClear: '全札制覇',
  money: 'お年玉', left: 'のこり', mai: '枚', sec: '秒', en: '円', pile: '取った札',
  resHead: '獲得したお年玉', resBreak: '内訳',
  rowCards: '取った札', rowFast: '速取り', rowAll: '全札制覇', rowNoMiss: 'お手つきゼロ', rowMiss: 'お手つき',
  kai: '回', listTaken: '今回取った札', listMissed: '取れなかった札', listNone: 'まだ一枚も取れていません',
  done: 'おしまい', thanks: 'おつかれさまでした', title: '称号'
};

/* ============================================================
   質感づくり（画像ファイルは使わず、起動時に一度だけ描いて使い回す）
   ============================================================ */
var TEX = {};
function cvs(w, h2) { var c = D.createElement('canvas'); c.width = w; c.height = h2; return c; }
function wrap9(S, fn) { for (var ox = -S; ox <= S; ox += S) for (var oy = -S; oy <= S; oy += S) fn(ox, oy); }
function grain(g, S, r, amt) {
  var im = g.getImageData(0, 0, S, S), d = im.data, i, n;
  for (i = 0; i < d.length; i += 4) { n = (r() - .5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n * .85; }
  g.putImageData(im, 0, 0);
}

// 和紙：生成り色に、白と茶の細い繊維
function texWashi() {
  var S = 360, c = cvs(S, S), g = c.getContext('2d'), r = rng(11), i;
  g.fillStyle = '#f3ebd7'; g.fillRect(0, 0, S, S);
  for (i = 0; i < 26; i++) {
    (function () {
      var x = r() * S, y = r() * S, rad = 40 + r() * 90, dark = r() < .5;
      wrap9(S, function (ox, oy) {
        var gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, dark ? 'rgba(196,174,128,.11)' : 'rgba(255,255,250,.18)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      });
    })();
  }
  g.lineCap = 'round';
  for (i = 0; i < 440; i++) {
    (function () {
      var x = r() * S, y = r() * S, len = 8 + r() * r() * 76, a = r() * Math.PI * 2, bend = (r() - .5) * len * .7, t = r();
      var ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
      var mx = (x + ex) / 2 - Math.sin(a) * bend, my = (y + ey) / 2 + Math.cos(a) * bend;
      g.strokeStyle = t < .45 ? 'rgba(255,255,252,' + (.35 + r() * .45) + ')' : t < .86 ? 'rgba(176,148,100,' + (.10 + r() * .15) + ')' : 'rgba(118,94,60,' + (.10 + r() * .13) + ')';
      g.lineWidth = .6 + r() * 1.3;
      wrap9(S, function (ox, oy) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(mx + ox, my + oy, ex + ox, ey + oy); g.stroke(); });
    })();
  }
  grain(g, S, r, 9);
  return c.toDataURL('image/jpeg', .9);
}

// 畳：い草の細かい織り目
function texTatami() {
  var S = 384, c = cvs(S, S), g = c.getContext('2d'), r = rng(23), y, x, k, row = 0, P = 6, CW = 32;
  function col(b, d) { return 'rgb(' + (b[0] + d) + ',' + (b[1] + d) + ',' + (b[2] + Math.round(d * .7)) + ')'; }
  g.fillStyle = '#c3b97f'; g.fillRect(0, 0, S, S);
  for (y = 0; y < S; y += P) {
    var tone = r(), b = tone < .58 ? [203, 193, 134] : tone < .84 ? [191, 188, 126] : [214, 202, 148];
    g.fillStyle = col(b, 16); g.fillRect(0, y, S, 2);
    g.fillStyle = col(b, 0); g.fillRect(0, y + 2, S, 2);
    g.fillStyle = col(b, -30); g.fillRect(0, y + 4, S, 2);
    for (k = 0; k < 5; k++) {
      x = r() * S; var len = 30 + r() * 130;
      g.fillStyle = r() < .5 ? 'rgba(255,250,205,.16)' : 'rgba(88,86,38,.13)';
      g.fillRect(x, y, len, 4); g.fillRect(x - S, y, len, 4);
    }
  }
  for (y = 0; y < S; y += P, row++) {
    for (x = (row % 2) * CW / 2; x < S; x += CW) {
      g.fillStyle = 'rgba(66,60,24,.30)'; g.fillRect(x, y + 1, 3, 4);
      g.fillStyle = 'rgba(255,252,212,.24)'; g.fillRect(x + 3, y, 2, 3);
    }
  }
  grain(g, S, r, 12);
  return c.toDataURL('image/jpeg', .88);
}

// 畳縁：濃い藍に金の麻の葉
function texHeri() {
  var s = 40, RH = 35, c = cvs(s, RH * 2), g = c.getContext('2d'), j, k;
  g.fillStyle = '#121a40'; g.fillRect(0, 0, s, RH * 2);
  g.lineCap = 'round';
  function tri(ax, ay, bx, by, cx, cy) {
    var mx = (ax + bx + cx) / 3, my = (ay + by + cy) / 3;
    g.strokeStyle = 'rgba(226,188,100,.95)'; g.lineWidth = 1.7;
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx, cy); g.closePath(); g.stroke();
    g.strokeStyle = 'rgba(226,188,100,.8)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(mx, my); g.moveTo(bx, by); g.lineTo(mx, my); g.moveTo(cx, cy); g.lineTo(mx, my); g.stroke();
  }
  for (j = -1; j <= 2; j++) for (k = -2; k <= 2; k++) {
    var x = k * s + ((j % 2 + 2) % 2) * s / 2, y = j * RH;
    tri(x, y, x + s, y, x + s / 2, y + RH);
    tri(x + s, y, x + s / 2, y + RH, x + s * 1.5, y + RH);
  }
  return c.toDataURL('image/png');
}

// 金箔：四角い箔の継ぎ目と細かいきらめき
function texGold() {
  var S = 384, N = 4, cs = S / N, c = cvs(S, S), g = c.getContext('2d'), r = rng(37), i, j, k;
  for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
    var hu = 41 + r() * 5, sa = 60 + r() * 12, li = 57 + r() * 9;
    var gr = g.createLinearGradient(i * cs, j * cs, (i + 1) * cs, (j + 1) * cs);
    gr.addColorStop(0, 'hsl(' + hu + ',' + sa + '%,' + (li + 7) + '%)');
    gr.addColorStop(.55, 'hsl(' + hu + ',' + sa + '%,' + li + '%)');
    gr.addColorStop(1, 'hsl(' + (hu - 2) + ',' + sa + '%,' + (li - 8) + '%)');
    g.fillStyle = gr; g.fillRect(i * cs, j * cs, cs, cs);
  }
  for (k = 0; k <= N; k++) {
    var p = k * cs;
    g.fillStyle = 'rgba(112,76,16,.34)'; g.fillRect(p - 1, 0, 2, S); g.fillRect(0, p - 1, S, 2);
    g.fillStyle = 'rgba(255,247,205,.42)'; g.fillRect(p + 1, 0, 1.5, S); g.fillRect(0, p + 1, S, 1.5);
  }
  for (i = 0; i < 46; i++) { // 箔のしわ
    var x = r() * S, y = r() * S, a = r() * Math.PI, len = 10 + r() * 46;
    g.strokeStyle = r() < .55 ? 'rgba(255,250,214,.22)' : 'rgba(110,78,18,.14)'; g.lineWidth = .8 + r();
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }
  for (i = 0; i < 900; i++) { // きらめき
    g.fillStyle = r() < .6 ? 'rgba(255,253,228,' + (.35 + r() * .55) + ')' : 'rgba(120,84,20,' + (.12 + r() * .2) + ')';
    var z = .8 + r() * 1.6; g.fillRect(r() * S, r() * S, z, z);
  }
  for (i = 0; i < 16; i++) { // 箔の欠け（下地の赤み）
    var q = Math.floor(r() * (N + 1)) * cs;
    g.fillStyle = 'rgba(150,62,30,.22)';
    if (r() < .5) g.fillRect(q - 2 + r() * 3, r() * S, 2 + r() * 3, 4 + r() * 12); else g.fillRect(r() * S, q - 2 + r() * 3, 4 + r() * 12, 2 + r() * 3);
  }
  grain(g, S, r, 10);
  return c.toDataURL('image/jpeg', .9);
}

// 青海波（夜空にうっすら）
function texWave() {
  var R = 30, c = cvs(R * 2, R), g = c.getContext('2d'), j, k, q;
  for (j = -2; j <= 4; j++) for (k = -1; k <= 2; k++) {
    var cx = k * 2 * R + ((j % 2 + 2) % 2) * R, cy = j * R / 2;
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(150,176,255,.9)'; g.lineWidth = 1.3;
    for (q = 4; q >= 1; q--) { g.beginPath(); g.arc(cx, cy, R * q / 4 - .7, 0, Math.PI * 2); g.stroke(); }
  }
  return c.toDataURL('image/png');
}

// 星（大小まぜて3枚。重ねて別々にまたたかせる）
function texStars(seed, n, maxR) {
  var S = 512, c = cvs(S, S), g = c.getContext('2d'), r = rng(seed), i;
  var cols = ['255,255,255', '255,236,186', '206,224,255', '255,214,170'];
  for (i = 0; i < n; i++) {
    var x = r() * S, y = r() * S, rad = .7 + Math.pow(r(), 3) * maxR, cl = cols[Math.floor(r() * cols.length)], al = .55 + r() * .45;
    if (rad > 1.8) {
      var gr = g.createRadialGradient(x, y, 0, x, y, rad * 5);
      gr.addColorStop(0, 'rgba(' + cl + ',.34)'); gr.addColorStop(1, 'rgba(' + cl + ',0)');
      g.fillStyle = gr; g.fillRect(x - rad * 5, y - rad * 5, rad * 10, rad * 10);
    }
    if (rad > 3.1) {
      g.strokeStyle = 'rgba(' + cl + ',.55)'; g.lineWidth = .9;
      g.beginPath(); g.moveTo(x - rad * 4, y); g.lineTo(x + rad * 4, y); g.moveTo(x, y - rad * 4); g.lineTo(x, y + rad * 4); g.stroke();
    }
    g.fillStyle = 'rgba(' + cl + ',' + al + ')';
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  return c.toDataURL('image/png');
}

// 朱の判子（丸）：かすれと、にじみ
function texStamp() {
  var S = 160, c = cvs(S, S), g = c.getContext('2d'), r = rng(7), i, a, cx = S / 2;
  g.shadowColor = 'rgba(214,64,40,.6)'; g.shadowBlur = 5;
  g.fillStyle = '#d6402a'; g.beginPath();
  for (i = 0; i <= 72; i++) {
    a = i / 72 * Math.PI * 2;
    var rad = 70 + (r() - .5) * 2.4 + Math.sin(a * 3 + 1) * 1.1;
    g.lineTo(cx + Math.cos(a) * rad, cx + Math.sin(a) * rad);
  }
  g.closePath(); g.fill();
  g.shadowBlur = 0; g.shadowColor = 'transparent';
  g.globalCompositeOperation = 'source-atop';
  var gr = g.createRadialGradient(cx - 10, cx - 14, 6, cx, cx, 74);
  gr.addColorStop(0, 'rgba(244,118,78,.30)'); gr.addColorStop(.6, 'rgba(214,64,40,0)'); gr.addColorStop(1, 'rgba(140,26,16,.34)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'destination-out';
  for (i = 0; i < 620; i++) {
    a = r() * Math.PI * 2; var d = Math.sqrt(r()) * 72, z = .6 + r() * 1.5;
    g.fillStyle = 'rgba(0,0,0,' + (r() * .5) + ')';
    g.fillRect(cx + Math.cos(a) * d, cx + Math.sin(a) * d, z, z);
  }
  g.lineCap = 'round';
  for (i = 0; i < 12; i++) {
    var x = 20 + r() * 120, y = 20 + r() * 120, len = 14 + r() * 44, an = -.4 + (r() - .5) * .5;
    g.strokeStyle = 'rgba(0,0,0,' + (.16 + r() * .3) + ')'; g.lineWidth = .7 + r() * 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * len, y + Math.sin(an) * len); g.stroke();
  }
  for (i = 0; i < 5; i++) {
    a = r() * Math.PI * 2;
    g.fillStyle = 'rgba(0,0,0,' + (.35 + r() * .4) + ')';
    g.beginPath(); g.arc(cx + Math.cos(a) * 71, cx + Math.sin(a) * 71, 2 + r() * 4, 0, Math.PI * 2); g.fill();
  }
  return c.toDataURL('image/png');
}

// かすれ用のマスク（筆文字・四角い判子に重ねる）
function texKasure(seed, streaks, specks) {
  var S = 256, c = cvs(S, S), g = c.getContext('2d'), r = rng(seed), i;
  g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'destination-out';
  for (i = 0; i < specks; i++) {
    var z = .7 + r() * 2.2;
    g.fillStyle = 'rgba(0,0,0,' + (.25 + r() * .6) + ')'; g.fillRect(r() * S, r() * S, z, z);
  }
  g.lineCap = 'round';
  for (i = 0; i < streaks; i++) {
    var x = r() * S, y = r() * S, len = 24 + r() * 130, an = (r() - .5) * .16;
    g.strokeStyle = 'rgba(0,0,0,' + (.2 + r() * .5) + ')'; g.lineWidth = .8 + r() * 2.4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * len, y + Math.sin(an) * len); g.stroke();
  }
  return c.toDataURL('image/png');
}

function texBuild() {
  var list = [
    ['washi', texWashi], ['tatami', texTatami], ['heri', texHeri], ['gold', texGold], ['wave', texWave],
    ['stars1', function () { return texStars(101, 70, 1.6); }],
    ['stars2', function () { return texStars(202, 46, 2.6); }],
    ['stars3', function () { return texStars(303, 22, 3.6); }],
    ['stamp', texStamp],
    ['kasure', function () { return texKasure(51, 70, 1500); }],
    ['kasure2', function () { return texKasure(77, 26, 2600); }]
  ], i;
  for (i = 0; i < list.length; i++) {
    try { TEX[list[i][0]] = list[i][1](); } catch (e) { TEX[list[i][0]] = ''; }
  }
}

/* ============================================================
   取り札の絵（SVG・版画ふう：太い線＋少しずれた2〜3色の色版）
   書き方：'種類:塗り[線の太さ][x=線なし][線の色]|形'
     種類 c=円 e=だ円 r=四角 p=パス ／ 塗り v=朱 g=金 i=藍 w=白 k=墨 n=なし
     'g|変形' 〜 '/g' でまとめて回転・移動
   ============================================================ */
var INK = '#1a2142';
var ART_COL = { v: '#d6402a', g: '#e2ad3e', i: '#30529a', w: '#fdf8ec', k: INK };
var ART_RE = /^([cerp]):([vgiwkn])([\d.]*)(x?)([VGIWK]?)\|(.*)$/;

function artGeom(type, geo) {
  var a = geo.split(',');
  if (type === 'c') return '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + a[2] + '"';
  if (type === 'e') return '<ellipse cx="' + a[0] + '" cy="' + a[1] + '" rx="' + a[2] + '" ry="' + a[3] + '"';
  if (type === 'r') return '<rect x="' + a[0] + '" y="' + a[1] + '" width="' + a[2] + '" height="' + a[3] + '"' + (a[4] ? ' rx="' + a[4] + '"' : '');
  return '<path d="' + geo + '"';
}
function artFlat(list, out) {
  for (var i = 0; i < list.length; i++) { if (typeof list[i] === 'string') out.push(list[i]); else artFlat(list[i], out); }
  return out;
}
function artSVG(kana) {
  // 形を1つずつ「色版（少しずらす）→ 線」の順に重ねる。あとに描いた形が、前の形を隠す。
  var fn = ART[kana], list = artFlat(fn ? fn() : [], []), out = '', i, m, s;
  for (i = 0; i < list.length; i++) {
    s = list[i];
    if (s === '/g') { out += '</g>'; continue; }
    if (s.charAt(0) === 'g' && s.charAt(1) === '|') { out += '<g transform="' + s.slice(2) + '">'; continue; }
    m = ART_RE.exec(s);
    if (!m) continue;
    var el = artGeom(m[1], m[6]), f = m[2];
    if (f !== 'n' && f !== 'k') out += el + ' fill="' + ART_COL[f] + '" stroke="none" transform="translate(1.6 1.4)"/>';
    if (m[4] === 'x') {
      if (f === 'k') out += el + ' fill="' + INK + '" stroke="none"/>';
    } else {
      out += el + (f === 'k' ? ' fill="' + INK + '"' : '') + (m[3] ? ' stroke-width="' + m[3] + '"' : '') + (m[5] ? ' stroke="' + ART_COL[m[5].toLowerCase()] + '"' : '') + '/>';
    }
  }
  return '<svg class="gk-art" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<g fill="none" stroke="' + INK + '" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">' + out + '</g></svg>';
}

/* ---- よく使う部品 ---- */
function aStar(cx, cy, R, fill, rot) {
  var d = '', i, a, r;
  for (i = 0; i < 10; i++) {
    a = ((rot == null ? -90 : rot) + i * 36) * Math.PI / 180; r = i % 2 ? R * .47 : R;
    d += (i ? 'L' : 'M') + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a));
  }
  return 'p:' + (fill || 'g') + '3|' + d + 'Z';
}
function aSpark(cx, cy, r, fill) {
  var k = r * .2;
  return 'p:' + (fill || 'g') + '2.4|M' + cx + ' ' + (cy - r) + 'Q' + (cx + k) + ' ' + (cy - k) + ' ' + (cx + r) + ' ' + cy + 'Q' + (cx + k) + ' ' + (cy + k) + ' ' + cx + ' ' + (cy + r) + 'Q' + (cx - k) + ' ' + (cy + k) + ' ' + (cx - r) + ' ' + cy + 'Q' + (cx - k) + ' ' + (cy - k) + ' ' + cx + ' ' + (cy - r) + 'Z';
}
function aBubble(x, y, w, hh, tail, fill, sw) {
  var r = Math.min(w, hh) * .32, tl = Math.min(9, hh * .34), b = y + hh, d;
  d = 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (b - r) + 'Q' + (x + w) + ' ' + b + ' ' + (x + w - r) + ' ' + b;
  if (tail === 'br') d += 'H' + f1(x + w * .78) + 'L' + f1(x + w * .82) + ' ' + f1(b + tl) + 'L' + f1(x + w * .56) + ' ' + b;
  if (tail === 'bl') d += 'H' + f1(x + w * .44) + 'L' + f1(x + w * .18) + ' ' + f1(b + tl) + 'L' + f1(x + w * .22) + ' ' + b;
  d += 'H' + (x + r) + 'Q' + x + ' ' + b + ' ' + x + ' ' + (b - r) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Z';
  return 'p:' + (fill || 'w') + (sw || '') + '|' + d;
}
function aZ(x, y, s, fl) { return 'p:n' + (fl || '4') + '|M' + x + ' ' + y + 'h' + s + 'l' + (-s) + ' ' + s + 'h' + s; }
function aNote(x, y, s) { // 八分音符（たまの中心が x,y）
  s = s || 1;
  return ['g|rotate(-20 ' + x + ' ' + y + ')', 'e:k|' + x + ',' + y + ',' + f1(5.6 * s) + ',' + f1(4.2 * s), '/g',
    'p:n3.4|M' + f1(x + 5 * s) + ' ' + f1(y - 1.5 * s) + 'V' + f1(y - 25 * s) + 'q' + f1(10 * s) + ' ' + f1(3 * s) + ' ' + f1(8 * s) + ' ' + f1(14 * s)];
}
function aHeart(cx, cy, s, fill, sw) {
  return 'p:' + (fill || 'v') + (sw || '') + '|M' + cx + ' ' + f1(cy + s * .9) + 'C' + f1(cx - s * 1.5) + ' ' + f1(cy - s * .1) + ' ' + f1(cx - s * .65) + ' ' + f1(cy - s * 1.15) + ' ' + cx + ' ' + f1(cy - s * .32) + 'C' + f1(cx + s * .65) + ' ' + f1(cy - s * 1.15) + ' ' + f1(cx + s * 1.5) + ' ' + f1(cy - s * .1) + ' ' + cx + ' ' + f1(cy + s * .9) + 'Z';
}
function aDrop(cx, cy, s, fill) {
  return 'p:' + (fill || 'i') + '3|M' + cx + ' ' + f1(cy - s) + 'C' + f1(cx + s * .15) + ' ' + f1(cy - s * .35) + ' ' + f1(cx + s * .7) + ' ' + f1(cy + s * .05) + ' ' + f1(cx + s * .7) + ' ' + f1(cy + s * .42) + 'A' + f1(s * .7) + ' ' + f1(s * .7) + ' 0 1 1 ' + f1(cx - s * .7) + ' ' + f1(cy + s * .42) + 'C' + f1(cx - s * .7) + ' ' + f1(cy + s * .05) + ' ' + f1(cx - s * .15) + ' ' + f1(cy - s * .35) + ' ' + cx + ' ' + f1(cy - s) + 'Z';
}
function aRays(cx, cy, r1, r2, a0, a1, n, fl) {
  var d = '', i, a;
  for (i = 0; i < n; i++) {
    a = (a0 + (a1 - a0) * (n === 1 ? 0 : i / (n - 1))) * Math.PI / 180;
    d += 'M' + f1(cx + r1 * Math.cos(a)) + ' ' + f1(cy + r1 * Math.sin(a)) + 'L' + f1(cx + r2 * Math.cos(a)) + ' ' + f1(cy + r2 * Math.sin(a));
  }
  return 'p:n' + (fl || '3.4') + '|' + d;
}
function aPhone(cx, cy, w, hh, rot, fill) {
  var x = cx - w / 2, y = cy - hh / 2;
  return ['g|rotate(' + rot + ' ' + cx + ' ' + cy + ')', 'r:' + (fill || 'i') + '|' + x + ',' + y + ',' + w + ',' + hh + ',' + f1(w * .2),
    'r:w2.2|' + f1(x + w * .15) + ',' + f1(y + hh * .12) + ',' + f1(w * .7) + ',' + f1(hh * .68) + ',1.5',
    'c:w2|' + cx + ',' + f1(y + hh * .9) + ',' + f1(w * .07), '/g'];
}
function aMicStand(cx, cy, fill) { // スタンドマイク
  return ['p:n4|M' + (cx - 18) + ' ' + (cy - 6) + 'Q' + (cx - 18) + ' ' + (cy + 18) + ' ' + cx + ' ' + (cy + 18) + 'Q' + (cx + 18) + ' ' + (cy + 18) + ' ' + (cx + 18) + ' ' + (cy - 6),
    'p:n4|M' + cx + ' ' + (cy + 18) + 'V' + (cy + 34) + 'M' + (cx - 14) + ' ' + (cy + 34) + 'H' + (cx + 14),
    'r:' + (fill || 'i') + '|' + (cx - 11.5) + ',' + (cy - 32) + ',23,40,11.5',
    'p:n2.4W|M' + (cx - 7) + ' ' + (cy - 18) + 'h14M' + (cx - 7) + ' ' + (cy - 10) + 'h14M' + (cx - 7) + ' ' + (cy - 2) + 'h14'];
}
function aMicHand(cx, cy, rot) { // 手持ちマイク（頭の中心が cx,cy）
  return ['g|rotate(' + rot + ' ' + cx + ' ' + (cy + 26) + ')',
    'p:i|M' + (cx - 7.5) + ' ' + (cy + 20) + 'H' + (cx + 7.5) + 'L' + (cx + 4.5) + ' ' + (cy + 62) + 'H' + (cx - 4.5) + 'Z',
    'p:k|M' + (cx - 9) + ' ' + (cy + 13) + 'h18v8h-18Z',
    'c:g|' + cx + ',' + cy + ',15.5',
    'p:n2|M' + (cx - 13.5) + ' ' + (cy - 6) + 'q13.5 7 27 0M' + (cx - 15) + ' ' + (cy + 3) + 'q15 8 30 0M' + cx + ' ' + (cy - 15) + 'v30M' + (cx - 8) + ' ' + (cy - 13) + 'q-5 13 0 26M' + (cx + 8) + ' ' + (cy - 13) + 'q5 13 0 26',
    '/g'];
}
function aEye(cx, cy, rx, ry, look) {
  return ['p:w3|M' + (cx - rx) + ' ' + cy + 'Q' + cx + ' ' + f1(cy - ry * 2) + ' ' + (cx + rx) + ' ' + cy + 'Q' + cx + ' ' + f1(cy + ry * 2) + ' ' + (cx - rx) + ' ' + cy + 'Z',
    'c:kx|' + f1(cx + (look || 0)) + ',' + cy + ',' + f1(ry * .78)];
}
function aZabuton(x, y, s, fill) {
  return ['g|translate(' + x + ' ' + y + ') scale(' + s + ')',
    'p:' + fill + '|M0 14V20Q9 28 18 37Q37 29 56 22V16Z',
    'p:' + fill + '|M0 14Q20 10 36 0Q45 9 56 16Q37 20 18 31Q10 21 0 14Z',
    'p:n2.4W|M24 15.5h8M28 12v7',
    'p:n3|M0 14l-4-1M36 0l1-4M56 16l4 0M18 31l-1 5', '/g'];
}

/* ---- 44枚の絵 ---- */
var ART = {
  // 時計と門松
  'あ': function () {
    return ['p:i|M62 70V38l8-8v40Z', 'p:i|M71 70V24l8-8v54Z', 'p:i|M80 70V42l8-8v36Z',
      'p:n3|M59 60l-8-7M59 66l-10-2M93 60l6-8M93 66l7-3',
      'p:g|M57 68h36l-3 24H60Z', 'p:n3V|M58.5 76h33M59.5 84h31',
      'c:w|35,46,27', 'p:n3|M35 23v5M35 64v5M12 46h5M53 46h5', 'c:n1.6|35,46,21',
      'p:n4.6|M35 46L31 32', 'p:n3.2V|M35 46L32.5 24', 'c:kx|35,46,3'];
  },
  // ハートとベル
  'い': function () {
    return [aHeart(29, 32, 18, 'v'), 'p:n2.4W|M19 26q2-6 8-6',
      'c:v|63,88,5.5', 'p:g|M45 78Q46 46 63 43Q80 46 81 78L87 85H39Z', 'c:g|63,39,4.5', 'p:n2.6|M46 72h34',
      'p:n3|M33 60q-5 9-1 18M93 56q5 9 3 19', aSpark(84, 20, 7), 'c:kx|12,66,2', 'c:kx|70,10,1.8'];
  },
  // 受話器と星
  'う': function () {
    return ['g|rotate(-32 48 56)', 'p:n11|M22 58C24 30 72 30 74 58', 'r:v|8,53,28,20,8', 'r:v|60,53,28,20,8', 'p:n2.2W|M16 63h12M68 63h12', '/g',
      aStar(78, 22, 13, 'g', -80), aSpark(20, 20, 7), 'c:kx|12,44,1.8', 'c:kx|92,54,1.8',
      'c:kx|58,90,3', 'c:kx|70,86,3', 'c:kx|82,82,3'];
  },
  // にこにこ顔のお面と真顔
  'え': function () {
    return ['c:w|62,60,27', 'p:n4|M50 54h9M67 54h9M54 72h16', 'p:n3|M40 80q-6 8 0 14',
      'p:n3|M56 30Q70 14 86 34',
      'c:g|34,38,25', 'p:n4|M20 35q5.5-8 11 0M37 35q5.5-8 11 0', 'p:v3|M21 46q13 16 26 0Z', 'c:vx|15,43,3.4', 'c:vx|53,43,3.4'];
  },
  // 高くのぼった太陽と目覚まし時計
  'お': function () {
    return ['c:v|75,21,11.5', aRays(75, 21, 16.5, 22, -150, 110, 8),
      'c:g|21,45,8', 'c:g|55,45,8', 'p:n4|M38 34v8M23 92l-5 5M53 92l5 5',
      'c:w|38,67,26', 'c:n1.6|38,67,20', 'p:n3|M38 45v5M38 84v5M16 67h5M55 67h5',
      'p:n4.6|M38 67L46 54', 'p:n3.2V|M38 67V48', 'c:kx|38,67,3'];
  },
  // カップを持つ手
  'か': function () {
    return ['p:n4|M52 20L58 4', 'r:i|28,18,42,10,3', 'p:v|M31 28H67L62 86Q49 90 36 86Z', 'p:w|M33 46H65L63 68H35Z',
      'p:n2.4V|M42 52q7 6 14 0', 'r:i|86,46,12,36,2', 'p:w|M68 44Q86 42 88 54V78Q80 86 68 82Z',
      'r:w|50,42,24,10,5', 'r:w|47,52,27,10,5', 'r:w|48,62,26,10,5', 'r:w|52,72,22,9,4.5'];
  },
  // こたつとイヤホン
  'き': function () {
    return ['p:i|M22 50L7 88Q50 97 93 88L78 50Z',
      'c:wx|24,72,3', 'c:wx|40,82,3', 'c:wx|38,64,3', 'c:wx|56,72,3', 'c:wx|72,82,3', 'c:wx|68,62,3', 'c:wx|84,74,3',
      'r:g|15,40,70,11,3', 'c:v|72,33,6.5', 'p:n2.4|M72 26.5l2-3',
      'p:n3|M22 20Q20 34 34 34Q48 34 46 20M34 34V40',
      'r:w|16,6,12,15,6', 'r:w|40,6,12,15,6', 'p:kx|M19 6h6v-3h-6ZM43 6h6v-3h-6Z',
      'p:n2.4|M60 12q4 2 4 7M66 7q7 4 7 13'];
  },
  // マイクとびっくりマーク
  'く': function () {
    return [aMicStand(36, 52, 'i'), 'p:v|M70 12h15l-4.5 44h-6Z', 'c:v|77.5,69,7',
      'p:n3|M60 12l-4-7M94 22l5-5M92 80l6 4M58 84l-4 5'];
  },
  // おじぎする人とピースする手
  'け': function () {
    return ['p:i|M8 94V60h13V94Z', 'p:i|M8 64V55Q8 48 15 46L33 39Q40 37 42 43Q43 49 38 51L21 58V64Z',
      'c:w|50,50,10', 'p:n3.4|M41.5 45q7-8 16-2', 'p:n2.4|M51 54q3 2 6 0', 'p:n3.6|M31 47v18', 'p:n4|M4 94h22',
      'p:n2.6|M58 30q4 2 5 7M64 24q6 3 7 10',
      'r:v|68,80,22,16,2', 'g|rotate(-13 75 56)', 'r:w|70,20,10.5,38,5.2', '/g', 'g|rotate(13 86 56)', 'r:w|81,20,10.5,38,5.2', '/g',
      'p:w|M66 62Q66 53 74 53H87Q95 53 95 62V74Q95 82 87 82H74Q66 82 66 74Z', 'p:n2.6|M68 67q12-6 18 2M75 74h13'];
  },
  // ふきだしと汗のしずく
  'こ': function () {
    return [aBubble(8, 22, 66, 46, 'bl', 'w'), 'c:kx|28,45,4.2', 'c:kx|41,45,4.2', 'c:kx|54,45,4.2',
      aDrop(87, 30, 10, 'i'), aDrop(82, 62, 7, 'i'), aDrop(66, 12, 6, 'i'), 'p:n2.6V|M44 82h30M52 90h16'];
  },
  // 閉じたままのノートと鉛筆
  'さ': function () {
    return ['g|rotate(-8 42 50)', 'r:i|14,14,54,70,3', 'p:kx|M14 17q0-3 3-3h7v70h-7q-3 0-3-3Z', 'r:w|34,28,26,15,2', 'p:n2.2|M39 35.5h16',
      'p:n3.4V|M59 14v70', '/g',
      'g|rotate(20 81 54)', 'r:g|75.5,30,11,42,1', 'p:w|M75.5 72h11l-5.5 13Z', 'p:kx|M79 80h4l-2 5Z', 'r:v|75.5,20,11,10,2.5', '/g',
      'p:n2.6|M16 93q4-3 8 0t8 0'];
  },
  // 流れ星と手紙
  'し': function () {
    return ['p:n3.2|M40 22L80 6M44 33L86 20M33 13L62 3', aStar(25, 30, 15, 'g', -68),
      'r:w|32,52,58,38,3', 'p:n3.6|M32 54l29 22l29-22', aHeart(61, 78, 6, 'v', '2.6'), 'c:kx|12,64,1.8', 'c:kx|18,84,1.8'];
  },
  // 砂時計
  'す': function () {
    return ['p:n3.4|M26 18v64M74 18v64', 'p:w|M31 19H69Q69 40 55 50Q69 60 69 81H31Q31 60 45 50Q31 40 31 19Z',
      'p:vx|M43 36H57Q54 42 50 46Q46 42 43 36Z', 'p:vx|M34 80Q36 62 50 58Q64 62 66 80Z', 'p:n2.2V|M50 46v12',
      'r:g|20,9,60,10,3', 'r:g|20,81,60,10,3', 'p:n2.6|M84 30q5 4 3 10M14 60q-5 4-3 10'];
  },
  // チェック欄のある紙
  'せ': function () {
    return ['p:w|M20 8H64L80 24V92H20Z', 'p:g|M64 8V24H80Z',
      'r:w3|28,32,12,12,2', 'p:n3|M46 38h24', 'r:w3|28,50,12,12,2', 'p:n3|M46 56h24', 'r:w3|28,68,12,12,2', 'p:n3|M46 74h18',
      'p:n4.4V|M29 55l5 6l11-14', 'p:n3V|M30 34l8 8M38 34l-8 8', 'p:n3.2V|M84 62a10 10 0 1 1-4 12', 'p:vx|M73 70l12 2l-7 9Z'];
  },
  // 戸のすきまからのぞく目
  'そ': function () {
    return ['p:ix|M40 8h24v86H40Z', 'r:w|6,8,35,86,1', 'p:n2|M6 37h35M6 66h35M23.5 8v86',
      'r:w|63,8,31,86,1', 'p:n2|M63 37h31M63 66h31M78.5 8v86', 'c:g2.6|35,52,3.6',
      aEye(52, 44, 9.5, 6, -1.5), 'p:n2.6|M44 32q8-5 16 0', 'p:n3|M2 94h96'];
  },
  // 旗が1本だけ立った小さな星
  'た': function () {
    return ['c:g|50,66,26', 'p:n2.6|M33 60a7 4.5 0 1 0 12 3M56 78a6 3.6 0 1 0 10 2', 'c:n2.6|64,56,3.4',
      'p:n4|M50 40V10', 'p:v|M50 11L74 18L50 26Z', aSpark(17, 24, 8), aSpark(86, 38, 6), 'c:kx|12,58,1.9', 'c:kx|90,74,1.9', 'c:kx|80,12,1.9'];
  },
  // 月と、のぼりかけの朝日
  'ち': function () {
    return ['p:g|M40 8A20 20 0 1 0 60 40A16 16 0 0 1 40 8Z', aSpark(76, 20, 6.5), 'c:kx|14,40,1.8', 'c:kx|88,44,1.8',
      'p:v|M28 80A24 24 0 0 1 76 80Z', aRays(52, 80, 29, 36, 200, 340, 6), 'p:n4|M4 80H96', 'p:n3|M12 90h22M44 90h26M80 90h10'];
  },
  // かたむいた王冠
  'つ': function () {
    return ['g|rotate(-17 50 56)', 'p:g|M20 72L15 34L35 53L50 25L65 53L85 34L80 72Z', 'r:v|19,69,62,12,2',
      'c:w|15,31,5', 'c:w|50,21,5', 'c:w|85,31,5', 'c:w2.2|35,75,2.6', 'c:w2.2|50,75,2.6', 'c:w2.2|65,75,2.6', '/g',
      'p:n3|M88 62q6 7 4 15M95 54q7 9 4 20', aDrop(12, 18, 7, 'i'), aSpark(84, 14, 6)];
  },
  // 水面にぷかりと浮かぶ浮き輪
  'て': function () {
    return ['p:i|M2 58Q10 52 18 58T34 58T50 58T66 58T82 58T98 58V98H2Z',
      'e:w|50,46,32,18', 'p:v2.6|M41.7 63.4L46.4 53L53.6 53L58.3 63.4Q50 64.6 41.7 63.4Z', 'p:v2.6|M41.7 28.6L46.4 39.4L53.6 39.4L58.3 28.6Q50 27.4 41.7 28.6Z',
      'p:v2.6|M80.9 41.3L63 44L63 48L80.9 50.7Q82.6 46 80.9 41.3Z', 'p:v2.6|M19.1 41.3L37 44L37 48L19.1 50.7Q17.4 46 19.1 41.3Z',
      'e:i|50,46,13.5,7', 'p:n2.8W|M10 76q6-5 12 0t12 0M56 84q6-5 12 0t12 0M34 92q6-5 12 0',
      aSpark(84, 18, 6.5), 'c:kx|14,20,1.8'];
  },
  // 除夜の鐘と波線
  'と': function () {
    return ['p:n4|M43 17q7-14 14 0', 'p:i|M35 30Q35 16 50 16Q65 16 65 30L71 76Q50 84 29 76Z',
      'p:n2.6G|M34 40h32M31.5 66q18.5 5 37 0', 'c:gx|42,29,2.2', 'c:gx|50,29,2.2', 'c:gx|58,29,2.2', 'c:g2.6|50,53,5',
      'p:n2.6|M81 48V28M93 48V28', 'r:g|73,48,24,10,2',
      'p:n3.2V|M21 30q-5 5 0 10t0 10t0 10', 'p:n3.2V|M13 46q-5 5 0 10t0 10', 'p:n3.2V|M6 22q-5 5 0 10t0 10t0 10t0 10', 'p:n3|M24 92h52'];
  },
  // ふきだし3つ
  'な': function () {
    return [aBubble(6, 8, 46, 28, 'bl', 'w'), 'p:n2.6|M15 18h28M15 26h17',
      aBubble(46, 34, 48, 28, 'br', 'v'), 'p:n2.6W|M55 44h30M55 52h19',
      aBubble(12, 62, 42, 24, 'bl', 'g'), 'p:n2.6|M21 70h24M21 77.5h14'];
  },
  // まるいロボットとふきだし
  'に': function () {
    return ['p:n3.6|M38 36V24', 'c:v|38,19,5.5', 'r:g|4,54,10,18,2', 'r:g|62,54,10,18,2',
      'c:i|38,63,27', 'r:w|19,49,38,24,10', 'c:kx|30,60,4.4', 'c:kx|46,60,4.4', 'p:n2.6W|M30 81h16M34 77v8M42 77v8',
      aBubble(60, 6, 36, 26, 'bl', 'w'), 'c:kx|70,19,2.6', 'c:kx|78,19,2.6', 'c:kx|86,19,2.6'];
  },
  // 座布団ふたつ
  'ぬ': function () {
    return [aZabuton(5, 8, 1.12, 'v'), aZabuton(31, 50, 1.12, 'i'), 'p:n2.6|M78 22q6 2 8 8M84 14q9 4 11 14', 'c:kx|14,78,1.9', 'c:kx|22,90,1.9'];
  },
  // 枕と「Zzz」
  'ね': function () {
    return ['p:w|M6 58Q42 66 78 58Q71 74 78 90Q42 82 6 90Q13 74 6 58Z',
      'c:vx|24,74,3.4', 'c:vx|42,78,3.4', 'c:vx|60,74,3.4', 'c:gx|33,68,2.4', 'c:gx|51,69,2.4', 'c:gx|33,82,2.4', 'c:gx|51,83,2.4',
      'p:n2.6|M12 62q4 4 5 9M72 62q-4 4-5 9',
      aZ(42, 36, 9, '3.6'), aZ(57, 20, 12, '4'), 'p:n4.6V|M74 2h17l-17 17h17'];
  },
  // マイクと音符
  'の': function () {
    return [aMicHand(40, 30, 24), aNote(72, 34, 1.1),
      'e:k|59,72,5,3.8', 'e:k|77,68,5,3.8', 'p:n3.2|M63.5 71V52l18-4v19', 'p:n4.4|M63.5 53l18-4', aSpark(90, 12, 5.5)];
  },
  // 封筒
  'は': function () {
    return ['g|rotate(-6 50 54)', 'r:w|9,26,82,56,3', 'p:n3|M9 82L39 53M91 82L61 53', 'p:n3.8|M9 28L50 60L91 28', 'c:v|50,60,8', 'p:n2.2W|M46.5 60l2.5 3l5-6', '/g',
      aSpark(84, 12, 6.5), 'c:kx|14,14,1.9', 'p:n2.6|M22 94h26M56 94h10'];
  },
  // たくさんのふきだし
  'ひ': function () {
    return [aBubble(4, 6, 36, 22, 'br', 'w', '3.6'), aBubble(44, 3, 50, 24, 'bl', 'v', '3.6'), 'p:n2.4W|M53 11h32M53 18h20',
      aBubble(2, 37, 40, 22, 'br', 'g', '3.6'), 'p:n2.4|M10 45h24M10 51.5h14', aBubble(48, 35, 48, 21, 'bl', 'w', '3.6'), 'p:n2.4|M56 43h32M56 49h18',
      aBubble(10, 67, 36, 20, 'br', 'i', '3.6'), 'p:n2.4W|M18 75h20M18 80.5h12', aBubble(52, 65, 42, 22, 'bl', 'g', '3.6')];
  },
  // ふとんとスマホ
  'ふ': function () {
    return ['r:w|3,72,32,15,7', 'c:w|21,66,10.5', 'p:k|M10.6 64.5a10.5 10.5 0 0 1 19-5Q20 58 10.6 64.5Z', 'p:n2.4|M19 68q2.5-2 5 0',
      'p:n3.6|M38 62L33 42M48 60L40 42', aPhone(35, 25, 21, 33, -10, 'i'),
      'p:n2.6|M53 12l7-5M55 24h9M53 36l7 4',
      'p:v|M27 88Q27 62 50 58Q84 54 94 72Q96 80 95 88Z', 'p:w|M27 88Q27 64 48 58.4L56 64Q40 69 40 88Z',
      'c:wx|58,74,3', 'c:wx|70,65,3', 'c:wx|72,80,3', 'c:wx|84,72,3', 'c:wx|52,84,3', 'p:n4|M3 89H97'];
  },
  // 消えたランプ
  'へ': function () {
    return ['p:i|M38 66Q25 54 26 38A24 24 0 0 1 74 38Q75 54 62 66Z', 'p:n2.6W|M41 52l4.5-11l4.5 9l4.5-9l4.5 11',
      'r:g|37,66,26,9,2', 'r:g|41,75,18,8,2', 'p:n4.4|M46 89h8',
      'p:n2.6|M13 22l7 5M87 22l-7 5M50 2v6M8 46h7M92 46h-7', 'p:n2.6|M80 68q7-3 4-9q-3-5 3-9'];
  },
  // 名札
  'ほ': function () {
    return ['g|rotate(-5 50 52)', 'r:g|40,12,20,18,3', 'r:w|10,26,80,58,7', 'p:v|M10 44V33Q10 26 17 26H83Q90 26 90 33V44Z',
      'p:n2.8W|M34 35h32', aStar(30, 64, 10, 'g'), 'p:n4.4|M46 59h32', 'p:n3|M46 70h21', '/g'];
  },
  // アンテナ
  'ま': function () {
    return ['p:n4|M22 94L38 36L54 94', 'p:n3|M27.5 74h21M32.5 56h11M27.5 74L43.5 56M48.5 74L32.5 56', 'c:v|38,28,6.5',
      'p:n3.2|M25 18a16 16 0 0 0 0 20M51 18a16 16 0 0 1 0 20', 'p:n2.6|M16 9a28 28 0 0 0-5 13M9 32a28 28 0 0 0 7 15M60 9a28 28 0 0 1 5 13',
      'r:v|64,78,8,14,1.5', 'r:w|75,68,8,24,1.5', 'r:w|86,56,8,36,1.5', 'p:n3.8V|M72 30l15 15M87 30l-15 15'];
  },
  // 斜線の入ったマイク
  'み': function () {
    return [aMicStand(50, 46, 'i'), 'p:n3|M20 24l-8-5M17 38h-10M20 52l-8 5M80 24l8-5M83 38h10',
      'p:n12W|M17 86L85 12', 'p:n7V|M17 86L85 12'];
  },
  // 湯のみと湯気
  'む': function () {
    return ['e:v|50,86,36,7.5', 'p:i|M27 46L32 82Q50 90 68 82L73 46Z', 'p:n2.6W|M30 60q20 8 40 0M31 68q19 8 38 0', 'e:g|50,46,23,7',
      'p:n3.2|M38 32q-6-7 0-13q6-6 0-13', 'p:n3.2|M51 30q-6-7 0-13q6-6 0-13', 'p:n3.2|M64 32q-6-7 0-13q6-6 0-13'];
  },
  // 消しゴムとスタンプ
  'め': function () {
    return ['g|rotate(-22 32 32)', 'r:w|8,20,48,25,5', 'p:i|M23 20h33v25H23Z', 'p:n2.4W|M30 32.5h19', '/g',
      'p:n2.6|M8 58q4-4 8 0M22 64q4-3 7 1M10 72q3-3 7 0',
      'c:g|72,28,10.5', 'p:g|M66 37h12l3 19H63Z', 'r:g|55,56,34,11,3', 'p:n2.6V|M57 70h30',
      'c:v|38,84,11', 'p:n2.6W|M32.5 86q5.5 5 11 0', 'c:wx|34,81,1.7', 'c:wx|42,81,1.7'];
  },
  // 輪のある星とふきだし
  'も': function () {
    return ['g|rotate(-18 40 64)', 'p:n5.4V|M3 64A37 10 0 0 1 77 64', '/g',
      'c:g|40,64,21', 'p:n2.6|M21.5 57q18 9 37-3M23 72q16 7 33-1',
      'g|rotate(-18 40 64)', 'p:n5.4V|M3 64A37 10 0 0 0 77 64', '/g',
      aBubble(50, 4, 44, 24, 'bl', 'w'), 'p:n2.6|M59 12h26M59 19.5h16', aBubble(72, 40, 24, 15, 'bl', 'i', '3.2'), 'c:kx|10,24,1.9', 'c:kx|22,12,1.6'];
  },
  // 梅の花と便せん
  'や': function () {
    var p = [], i, a;
    for (i = 0; i < 5; i++) {
      a = (-90 + i * 72) * Math.PI / 180;
      p.push('c:v3|' + f1(30 + 11.5 * Math.cos(a)) + ',' + f1(68 + 11.5 * Math.sin(a)) + ',7.6');
    }
    return ['g|rotate(7 58 48)', 'r:w|34,8,52,74,2', 'p:n2.2|M43 22h35M43 33h35M43 44h35M43 55h35M43 66h20', 'p:n2.2V|M40 8v74', '/g',
      'p:n4|M3 99Q9 95 14 89', 'c:v3|7,86,5', p, 'c:g2.4|30,68,5.2', 'c:kx|30,68,1.6',
      'c:v3|64,91,5', 'p:n3|M50 97q6-1 10-4'];
  },
  // マイクとひっくり返った音符
  'ゆ': function () {
    return [aMicHand(60, 32, -24), 'g|rotate(180 24 30)', aNote(24, 30, 1.15), '/g',
      'p:n3.2V|M6 62l6-7l6 7l6-7l6 7', aDrop(88, 16, 7, 'i'), 'p:n2.6|M40 8l-4-6M30 14l-7-4'];
  },
  // 三日月とスマホ
  'よ': function () {
    return ['p:g|M34 6A23 23 0 1 0 60 42A18 18 0 0 1 34 6Z', aPhone(66, 64, 28, 46, 12, 'i'),
      'p:n2.6|M40 56l-8-3M38 70h-9M42 84l-7 4', aSpark(80, 16, 7), 'c:kx|12,62,1.9', aSpark(18, 84, 5), 'c:kx|92,34,1.8'];
  },
  // 盾
  'ら': function () {
    return ['p:i|M50 6L85 19V50Q85 79 50 95Q15 79 15 50V19Z', 'p:w3|M50 18L74 27V50Q74 70 50 82Q26 70 26 50V27Z',
      aStar(50, 48, 14, 'g'), 'p:n3.4V|M4 30l9 3M2 46h9M96 30l-9 3M98 46h-9', 'c:gx|50,12.5,2', 'c:gx|20.5,26,2', 'c:gx|79.5,26,2'];
  },
  // 紙吹雪とスマホ
  'り': function () {
    return [aPhone(50, 54, 32, 54, -8, 'i'), aStar(49, 50, 9, 'g', -98),
      'g|rotate(28 16 20)', 'r:v2.6|10,16,12,8,1', '/g', 'g|rotate(-30 84 24)', 'r:g2.6|78,20,12,8,1', '/g',
      'g|rotate(50 14 62)', 'r:g2.6|9,58,11,7,1', '/g', 'g|rotate(-18 88 70)', 'r:v2.6|82,66,12,8,1', '/g',
      'p:v2.6|M28 6l8 3l-7 6Z', 'p:i2.6|M68 4l9 2l-5 8Z', 'c:i2.6|14,40,3.6', 'c:v2.6|90,46,3.4', 'c:g2.6|20,88,3.6',
      'p:n3V|M80 84q5-4 2-8q-3-5 2-9', 'p:n3|M8 78q4 3 1 8'];
  },
  // メガホンと「Zzz」
  'る': function () {
    return ['g|rotate(-14 36 62)', 'r:i|5,54,10,20,2', 'p:g|M26 72h11v18H26Z', 'p:v|M14 54L52 34V94L14 74Z', 'e:w|52,64,7,30', '/g',
      'p:n3.4|M68 46l10-5M70 60h12M68 73l10 6', aZ(58, 22, 8, '3.4'), aZ(70, 10, 10, '3.8'), 'p:n4.4V|M84 0h13l-13 13h13'];
  },
  // トロフィーとのぞく目
  'れ': function () {
    return ['p:n4|M22 18Q7 18 11 31Q15 41 27 40M56 18Q71 18 67 31Q63 41 51 40',
      'p:g|M19 8H59Q59 44 39 50Q19 44 19 8Z', 'r:g|35,50,8,18', 'r:v|23,68,32,11,2', aStar(39, 25, 8.5, 'w'),
      'p:w|M63 82Q63 53 80 53Q97 53 97 82Z', 'p:k|M66 62Q70 53 80 53Q90 53 94 62Q80 57 66 62Z', 'c:kx|73,70,3.2', 'c:kx|85,70,3.2',
      'p:i|M2 79H98V98H2Z', 'r:w3|59,75,9,8,3.5', 'r:w3|91,75,8,8,3.5', 'p:n2.6|M66 44q-2-8 4-12'];
  },
  // カレンダーと判子
  'ろ': function () {
    var s = [], r, c;
    for (r = 0; r < 3; r++) for (c = 0; c < 4; c++) {
      if (r * 4 + c < 6) s.push('c:v2.2|' + (19 + c * 14) + ',' + (46 + r * 14) + ',4.6'); else s.push('c:kx|' + (19 + c * 14) + ',' + (46 + r * 14) + ',1.6');
    }
    return ['r:w|6,16,66,72,4', 'p:i|M6 34V20Q6 16 10 16H68Q72 16 72 20V34Z', 'p:n4.4|M23 9v12M55 9v12', s,
      'g|rotate(14 82 60)', 'r:g|75,36,14,36,3.5', 'p:v|M75 70h14v7H75Z', '/g', 'p:n2.6|M62 90q5 3 10 0'];
  },
  // おにぎり
  'わ': function () {
    return ['p:w|M50 10Q61 10 77 46Q91 78 73 84H27Q9 78 23 46Q39 10 50 10Z', 'p:k|M35 58H65V85H35Z',
      'c:v|50,40,6', 'p:n2.2|M38 30l3 2.5M62 34l-3 2M50 22v3.5M30 50l3.5 1M70 52l-3.5 1M40 46l2 2M61 47l-2 2',
      'p:n4|M8 93H92', aSpark(86, 16, 6.5), 'c:kx|14,20,1.9'];
  }
};

/* ============================================================
   見た目（スタイル）。名前はすべて gk- で始めて、すごろく側とぶつからないようにする
   大きさは --u（画面幅390pxを1とした倍率）から計算する
   ============================================================ */
var FONT_FUDE = "'Yuji Syuku','Hiragino Mincho ProN','Hiragino Mincho Pro','Yu Mincho','YuMincho','Noto Serif JP','Noto Serif CJK JP','HG明朝E','MS PMincho',serif";
var FONT_MARU = "'Zen Maru Gothic','Hiragino Maru Gothic ProN','Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic','YuGothic','Noto Sans JP','Noto Sans CJK JP',Meiryo,sans-serif";

function U(n) { return 'calc(var(--u)*' + n + ')'; }

function buildCSS() {
  var c = [];
  function add() { c.push(Array.prototype.join.call(arguments, '')); }
  var FILL = 'position:absolute;left:0;top:0;right:0;bottom:0;';

  add('.gk-app{', FILL, 'overflow:hidden;background:#080e28;color:#f4ecd9;font-family:', FONT_MARU, ';font-weight:500;line-height:1.4;',
    '-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none;-webkit-tap-highlight-color:rgba(0,0,0,0);',
    '-webkit-text-size-adjust:100%;text-size-adjust:100%;overscroll-behavior:none;text-align:left;letter-spacing:0;font-size:', U(14), ';--u:1px}');
  add('.gk-app *,.gk-app *:before,.gk-app *:after{box-sizing:border-box;margin:0;padding:0;border:0}');
  add('.gk-fude{font-family:', FONT_FUDE, ';font-weight:400}');

  /* ---- 夜空 ---- */
  add('.gk-sky{', FILL, 'pointer-events:none;background:radial-gradient(130% 70% at 50% 0%,#22367c 0%,#14235a 34%,#0b1437 68%,#060a20 100%)}');
  add('.gk-sky i{display:block;', FILL, '}');
  add('.gk-sky-wave{background-image:var(--gk-wave);background-size:30px 15px;opacity:.085}');
  add('.gk-st1{background-image:var(--gk-stars1);background-size:256px 256px;animation:gk-tw 5.2s ease-in-out infinite alternate}');
  add('.gk-st2{background-image:var(--gk-stars2);background-size:331px 331px;background-position:90px 40px;animation:gk-tw 7.4s ease-in-out -2s infinite alternate}');
  add('.gk-st3{background-image:var(--gk-stars3);background-size:419px 419px;background-position:30px 150px;animation:gk-tw2 9.6s ease-in-out -4s infinite alternate}');
  add('@keyframes gk-tw{0%{opacity:.35}100%{opacity:1}}');
  add('@keyframes gk-tw2{0%{opacity:1}100%{opacity:.4}}');
  add('.gk-sky-glow{background:radial-gradient(60% 34% at 50% 108%,rgba(216,67,43,.22),rgba(216,67,43,0) 70%),radial-gradient(70% 30% at 20% -6%,rgba(120,150,255,.18),rgba(120,150,255,0) 70%)}');
  /* すやり霞 */
  add('.gk-kasumi{position:absolute;left:0;right:0;height:', U(78), ';pointer-events:none;opacity:.9;transition:opacity .3s}');
  add('.gk-inplay .gk-kasumi{opacity:0}');
  add('.gk-kasumi-t{top:', U(-6), '}.gk-kasumi-b{bottom:', U(-8), '}');
  add('.gk-kasumi b{position:absolute;display:block;height:', U(13), ';border-radius:', U(7), ';background-image:linear-gradient(90deg,rgba(243,220,152,0),rgba(243,220,152,.0) 2%,rgba(255,255,255,0) 100%),var(--gk-gold);background-size:auto,192px 192px;',
    'box-shadow:inset 0 1px 0 rgba(255,250,220,.6),inset 0 -1px 0 rgba(120,84,20,.5),0 2px 10px rgba(240,200,110,.28);animation:gk-drift 16s ease-in-out infinite alternate}');
  add('@keyframes gk-drift{0%{transform:translateX(', U(-7), ')}100%{transform:translateX(', U(7), ')}}');

  /* ---- 舞台と画面の切り替え ---- */
  add('.gk-stage{position:absolute;top:0;bottom:0;top:env(safe-area-inset-top,0px);bottom:env(safe-area-inset-bottom,0px)}');
  add('.gk-scr{', FILL, 'display:none;flex-direction:column}');
  add('.gk-scr.gk-on{display:flex}');
  add('.gk-fadein{animation:gk-fade .28s ease-out both}');
  add('.gk-fadeout{animation:gk-fade .2s ease-in reverse both;pointer-events:none}');
  add('@keyframes gk-fade{0%{opacity:0}100%{opacity:1}}');

  /* 音ボタン */
  add('.gk-snd{position:absolute;z-index:60;right:', U(8), ';width:', U(36), ';height:', U(36), ';border-radius:50%;background:rgba(10,16,48,.72);box-shadow:inset 0 0 0 1.5px rgba(217,178,90,.85),0 2px 6px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;cursor:pointer}');
  add('.gk-snd svg{width:58%;height:58%;display:block}');
  add('.gk-snd:after{content:"";position:absolute;left:-8px;top:-8px;right:-8px;bottom:-8px}');
  add('.gk-snd .gk-snd-off{display:none}.gk-snd.gk-muted .gk-snd-on{display:none}.gk-snd.gk-muted .gk-snd-off{display:block}');
  add('.gk-snd.gk-tap{animation:gk-tapb .18s ease-out}');
  add('@keyframes gk-tapb{0%{transform:scale(.86)}100%{transform:scale(1)}}');

  /* ---- 共通の質感 ---- */
  add('.gk-washi{background-color:#f3ebd7;background-image:var(--gk-washi);background-size:180px 180px}');
  add('.gk-goldbg{background-color:#d9b25a;background-image:var(--gk-gold);background-size:192px 192px}');
  add('.gk-kasure{-webkit-mask-image:var(--gk-kasure);mask-image:var(--gk-kasure);-webkit-mask-size:100% 100%;mask-size:100% 100%}');
  add('.gk-kasure2{-webkit-mask-image:var(--gk-kasure2);mask-image:var(--gk-kasure2);-webkit-mask-size:100% 100%;mask-size:100% 100%}');
  add('.gk-goldtext{color:#e9c56a;background-image:linear-gradient(180deg,rgba(255,250,225,.55),rgba(255,250,225,0) 45%,rgba(120,80,10,.25)),var(--gk-gold);background-size:auto,192px 192px;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}');

  /* ---- 取り札 ---- */
  add('.gk-card{position:absolute;width:var(--cw);height:var(--ch);will-change:transform;-webkit-backface-visibility:hidden;backface-visibility:hidden}');
  add('.gk-card-in{', FILL, 'border-radius:calc(var(--cw)*.055);background-color:#f3ebd7;background-image:var(--gk-washi);background-size:180px 180px;',
    'box-shadow:0 1px 0 #e6dcc2,0 calc(var(--cw)*.022) 0 #cbbf9f,0 calc(var(--cw)*.04) 0 #a89b78,0 calc(var(--cw)*.075) calc(var(--cw)*.1) rgba(20,14,0,.5),0 calc(var(--cw)*.02) calc(var(--cw)*.03) rgba(20,14,0,.4)}');
  add('.gk-card-fr{position:absolute;left:calc(var(--cw)*.022);top:calc(var(--cw)*.022);right:calc(var(--cw)*.022);bottom:calc(var(--cw)*.022);border:calc(var(--cw)*.062) solid #1b2a66;border-radius:calc(var(--cw)*.04);',
    'box-shadow:inset 0 0 0 calc(var(--cw)*.016) #caa24c,inset 0 0 0 calc(var(--cw)*.024) rgba(120,84,20,.35),0 0 0 .5px rgba(10,16,50,.6);overflow:hidden}');
  add('.gk-card-fr:before{content:"";', FILL, 'background:linear-gradient(160deg,rgba(255,255,255,.5),rgba(255,255,255,0) 38%,rgba(120,96,50,.14) 100%);pointer-events:none}');
  add('.gk-art{position:absolute;left:50%;bottom:calc(var(--cw)*.03);width:var(--aw);height:var(--aw);margin-left:calc(var(--aw)*-.5);display:block;overflow:visible}');
  add('.gk-kana{position:absolute;right:calc(var(--cw)*.015);top:calc(var(--cw)*.015);width:calc(var(--cw)*.47);height:calc(var(--cw)*.47);background-image:var(--gk-stamp);background-size:100% 100%;',
    'display:flex;align-items:center;justify-content:center;color:#fff8e8;font-family:', FONT_FUDE, ';font-size:calc(var(--cw)*.325);line-height:1;text-shadow:0 0 1px rgba(120,20,10,.6)}');
  add('.gk-kana span{display:block;transform:translateY(-3%)}');
  add('.gk-star{position:absolute;left:calc(var(--cw)*.07);top:calc(var(--cw)*.07);width:calc(var(--cw)*.15);height:calc(var(--cw)*.15);opacity:.85}');
  add('.gk-card.gk-hit .gk-card-in{animation:gk-press .11s ease-out}');
  add('@keyframes gk-press{0%{transform:scale(.93) translateY(3%)}100%{transform:scale(1)}}');
  add('.gk-card.gk-shake .gk-card-in{animation:gk-shake .36s cubic-bezier(.3,.6,.4,1)}');
  add('@keyframes gk-shake{0%{transform:translateX(0) scale(.95)}14%{transform:translateX(-9%) rotate(-3deg)}30%{transform:translateX(8%) rotate(2.5deg)}46%{transform:translateX(-6%) rotate(-2deg)}62%{transform:translateX(4%) rotate(1deg)}80%{transform:translateX(-2%)}100%{transform:none}}');
  add('.gk-card.gk-hint{z-index:3}');
  add('.gk-card.gk-hint:before{content:"";position:absolute;left:calc(var(--cw)*-.05);top:calc(var(--cw)*-.05);right:calc(var(--cw)*-.05);bottom:calc(var(--cw)*-.05);border-radius:calc(var(--cw)*.09);box-shadow:0 0 0 calc(var(--cw)*.045) #fff0b8,0 0 calc(var(--cw)*.24) calc(var(--cw)*.1) rgba(255,214,110,1);animation:gk-hint .5s ease-in-out infinite alternate;pointer-events:none}');
  add('.gk-card.gk-hint .gk-card-in{animation:gk-hintbob .5s ease-in-out infinite alternate}');
  add('@keyframes gk-hintbob{0%{transform:scale(1)}100%{transform:scale(1.05) translateY(-2%)}}');
  add('@keyframes gk-hint{0%{opacity:.35;transform:scale(.98)}100%{opacity:1;transform:scale(1.06)}}');
  add('.gk-card.gk-fly{z-index:50;pointer-events:none}');
  add('.gk-card.gk-fly .gk-card-in{box-shadow:0 1px 0 #e6dcc2,0 2px 0 #cbbf9f,0 calc(var(--cw)*.22) calc(var(--cw)*.26) rgba(8,6,0,.42)}');
  add('.gk-ote{position:absolute;left:50%;top:52%;z-index:5;white-space:nowrap;padding:.12em .42em .16em;font-size:calc(var(--cw)*.24);line-height:1.1;color:#fff6e6;background:#d6402a;border-radius:.18em;box-shadow:0 0 0 1.5px #d6402a,0 0 3px rgba(214,64,40,.8);',
    'font-family:', FONT_FUDE, ';transform:translate(-50%,-50%) rotate(-9deg);animation:gk-ote .5s ease-out both;pointer-events:none}');
  add('@keyframes gk-ote{0%{opacity:0;transform:translate(-50%,-50%) rotate(-9deg) scale(2)}16%{opacity:1;transform:translate(-50%,-50%) rotate(-9deg) scale(.94)}26%{transform:translate(-50%,-50%) rotate(-9deg) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) rotate(-9deg) scale(1)}}');

  /* ---- スタート画面 ---- */
  add('.gk-start{align-items:center;justify-content:space-between;padding:', U(66), ' ', U(22), ' ', U(14), '}');
  add('.gk-sub{display:flex;align-items:center;font-size:', U(14.5), ';letter-spacing:.28em;color:#f0d38a;white-space:nowrap;text-shadow:0 1px 6px rgba(0,0,0,.6)}');
  add('.gk-sub:before,.gk-sub:after{content:"";display:block;width:', U(30), ';height:1px;margin:0 ', U(10), ';background:linear-gradient(90deg,rgba(240,211,138,0),#f0d38a)}');
  add('.gk-sub:after{transform:scaleX(-1)}');
  add('.gk-titlebox{display:flex;flex-direction:column;align-items:center;animation:gk-float 6s ease-in-out infinite alternate}');
  add('@keyframes gk-float{0%{transform:translateY(', U(-4), ')}100%{transform:translateY(', U(5), ')}}');
  add('.gk-t1{font-size:', U(43), ';line-height:1.15;white-space:nowrap;letter-spacing:.02em;filter:drop-shadow(0 2px 0 rgba(60,36,0,.9)) drop-shadow(0 6px 10px rgba(0,0,0,.55))}');
  add('.gk-t2{position:relative;display:flex;margin-top:', U(14), '}');
  add('.gk-orbit{position:absolute;left:50%;top:50%;width:', U(372), ';height:', U(372), ';margin:', U(-186), ' 0 0 ', U(-186), ';transform:rotate(-13deg) scaleY(.3);pointer-events:none}');
  add('.gk-orbit i{display:block;', FILL, 'border-radius:50%;border:', U(1.6), ' solid rgba(240,211,138,.55);box-shadow:0 0 ', U(10), ' rgba(240,200,110,.35),inset 0 0 ', U(10), ' rgba(240,200,110,.2)}');
  add('.gk-orbit b{display:block;', FILL, 'animation:gk-orbit 15s linear infinite}');
  add('.gk-orbit b:after{content:"";position:absolute;left:50%;top:', U(-5), ';width:', U(10), ';height:', U(10), ';margin-left:', U(-5), ';border-radius:50%;background:#fff6d8;box-shadow:0 0 ', U(8), ' ', U(3), ' rgba(255,226,150,.9);transform:scaleY(3.33)}');
  add('@keyframes gk-orbit{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}');
  add('.gk-tc{position:relative;width:', U(92), ';height:', U(122), ';margin:0 ', U(5), ';--cw:', U(92), ';--ch:', U(122), '}');
  add('.gk-tc:nth-child(2){transform:rotate(-7deg) translateY(', U(5), ')}.gk-tc:nth-child(3){transform:rotate(2deg) translateY(', U(-5), ')}.gk-tc:nth-child(4){transform:rotate(8deg) translateY(', U(6), ')}');
  add('.gk-tc b{', FILL, 'display:flex;align-items:center;justify-content:center;font-weight:400;font-size:', U(70), ';line-height:1;color:#1c1b2a;font-family:', FONT_FUDE, '}');
  add('.gk-tc u{position:absolute;right:', U(9), ';bottom:', U(9), ';width:', U(16), ';height:', U(16), ';background-image:var(--gk-stamp);background-size:100% 100%;text-decoration:none}');
  add('.gk-rules{position:relative;width:100%;max-width:', U(330), ';padding:', U(13), ' ', U(16), ' ', U(13), ' ', U(18), ';border-radius:', U(4), ';box-shadow:0 1px 0 #e6dcc2,0 ', U(3), ' 0 #b9ab86,0 ', U(10), ' ', U(18), ' rgba(0,0,0,.5);color:#1c1b2a}');
  add('.gk-rules:before{content:"";position:absolute;left:', U(5), ';top:', U(5), ';right:', U(5), ';bottom:', U(5), ';border:1px solid rgba(214,64,40,.42);border-radius:', U(2), ';pointer-events:none}');
  add('.gk-rules-h{position:absolute;left:50%;top:', U(-11), ';transform:translateX(-50%) rotate(-2deg);padding:0 ', U(12), ';height:', U(22), ';line-height:', U(21), ';font-size:', U(13), ';letter-spacing:.2em;color:#fff6e6;background:#d6402a;border-radius:', U(3), ';white-space:nowrap;box-shadow:0 0 3px rgba(214,64,40,.7)}');
  add('.gk-rule{display:flex;align-items:center;font-size:', U(15.5), ';font-weight:700;line-height:1.25;padding:', U(4.5), ' 0;white-space:nowrap}');
  add('.gk-rule i{flex:none;display:flex;align-items:center;justify-content:center;width:', U(24), ';height:', U(24), ';margin-right:', U(10), ';font-style:normal;font-size:', U(14), ';color:#fff6e6;background-image:var(--gk-stamp);background-size:100% 100%;font-family:', FONT_FUDE, ';font-weight:400}');
  add('.gk-btn{position:relative;flex:none;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:', U(34), ';padding:', U(3.5), ';background-color:#d9b25a;background-image:var(--gk-gold);background-size:192px 192px;box-shadow:0 ', U(5), ' 0 #6d4a12,0 ', U(12), ' ', U(20), ' rgba(0,0,0,.55),0 0 ', U(26), ' rgba(240,196,100,.28);transition:transform .08s}');
  add('.gk-btn-in{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:', U(31), ';background:linear-gradient(180deg,#f0603f 0%,#d6402a 46%,#b22c1a 100%);box-shadow:inset 0 ', U(2), ' 0 rgba(255,214,190,.65),inset 0 ', U(-4), ' ', U(8), ' rgba(90,10,0,.5);color:#fff8e8;font-family:', FONT_FUDE, ';white-space:nowrap;text-shadow:0 ', U(2), ' 0 rgba(110,20,8,.7)}');
  add('.gk-btn.gk-down{transform:translateY(', U(4), ') scale(.985);box-shadow:0 ', U(1), ' 0 #6d4a12,0 ', U(5), ' ', U(10), ' rgba(0,0,0,.5)}');
  add('.gk-btn-start{width:', U(250), ';height:', U(70), ';animation:gk-breathe 1.9s ease-in-out infinite alternate}');
  add('.gk-btn-start .gk-btn-in{font-size:', U(30), ';letter-spacing:.18em;padding-left:.18em}');
  add('@keyframes gk-breathe{0%{filter:brightness(1)}100%{filter:brightness(1.09)}}');
  add('.gk-author{align-self:flex-end;font-size:', U(11), ';line-height:1.2;color:rgba(244,236,217,.86);letter-spacing:.06em;white-space:nowrap;padding:', U(3), ' ', U(10), ';border-radius:', U(10), ';background:rgba(6,10,32,.6);position:relative;z-index:2}');

  /* ---- プレイ画面 ---- */
  add('.gk-play{align-items:stretch}');
  add('.gk-hud{flex:none;position:relative;height:var(--hudh);display:flex;align-items:center;padding:0 ', U(52), ' 0 ', U(10), ';background:linear-gradient(180deg,rgba(7,11,36,.94),rgba(14,22,60,.86));box-shadow:0 2px 10px rgba(0,0,0,.4)}');
  add('.gk-time{flex:none;display:flex;align-items:baseline;justify-content:flex-end;width:', U(70), ';transform-origin:60% 60%}');
  add('.gk-time-n{font-family:', FONT_FUDE, ';font-size:', U(35), ';line-height:1;color:#fbf3df;text-shadow:0 2px 0 rgba(0,0,0,.5)}');
  add('.gk-time-u{font-size:', U(12), ';margin-left:', U(2), ';color:#e2c170}');
  add('.gk-warn .gk-time-n{color:#ff6a48}');
  add('.gk-warn .gk-time{animation:gk-pulse .5s ease-in-out infinite alternate}');
  add('@keyframes gk-pulse{0%{transform:scale(1)}100%{transform:scale(1.22)}}');
  add('.gk-money{flex:1;display:flex;flex-direction:column;align-items:center;min-width:0}');
  add('.gk-lbl{font-size:', U(10), ';line-height:1.1;letter-spacing:.22em;color:#e2c170;white-space:nowrap;padding-left:.22em}');
  add('.gk-odo{display:flex;align-items:baseline;justify-content:center;font-family:', FONT_FUDE, ';font-size:', U(27), ';line-height:1.12;color:#f8e3a6;text-shadow:0 2px 0 rgba(0,0,0,.5)}');
  add('.gk-odo-col{display:block;height:1.12em;width:.6em;overflow:hidden;text-align:center}');
  add('.gk-odo-col.gk-off{display:none}');
  add('.gk-odo-st{display:block;transition:transform .42s cubic-bezier(.2,.85,.25,1.08);will-change:transform}');
  add('.gk-odo-st i{display:block;height:1.12em;line-height:1.12em;font-style:normal}');
  add('.gk-odo-cm{display:block;width:.3em;text-align:center}.gk-odo-cm.gk-off{display:none}');
  add('.gk-odo-en{font-size:.48em;margin-left:.25em;color:#fbf3df;font-family:', FONT_MARU, ';font-weight:700}');
  add('.gk-odo.gk-bump{animation:gk-bump .26s ease-out}');
  add('.gk-odo.gk-drop{animation:gk-drop .3s ease-out}');
  add('@keyframes gk-bump{0%{transform:scale(1.2)}100%{transform:scale(1)}}');
  add('@keyframes gk-drop{0%{transform:translateY(', U(4), ');color:#ff7a5a}100%{transform:none}}');
  add('.gk-left{flex:none;display:flex;flex-direction:column;align-items:center;width:', U(74), '}');
  add('.gk-left-r{display:flex;align-items:baseline}');
  add('.gk-left-n{font-family:', FONT_FUDE, ';font-size:', U(27), ';line-height:1.12;color:#fbf3df;min-width:1.2em;text-align:right;text-shadow:0 2px 0 rgba(0,0,0,.5)}');
  add('.gk-left-u{font-size:', U(12), ';margin-left:', U(2), ';color:#e2c170;font-weight:700}');
  add('.gk-left.gk-bump .gk-left-n{animation:gk-bump .26s ease-out}');
  add('.gk-gauge{position:absolute;left:0;right:0;bottom:', U(-3), ';height:', U(5), ';background:#050818;box-shadow:inset 0 1px 0 rgba(0,0,0,.6),0 1px 0 rgba(217,178,90,.5);overflow:hidden}');
  add('.gk-gauge b{display:block;width:100%;height:100%;transform-origin:0 50%;background:linear-gradient(90deg,#d6402a 0%,#e99a45 45%,#f6dc8e 100%);will-change:transform}');
  add('.gk-warn .gk-gauge b{background:#ff5236}');

  add('.gk-yomi{flex:none;position:relative;height:var(--yomih);margin:var(--m) var(--side) 0;border-radius:', U(3), ';display:flex;align-items:center;justify-content:center;box-shadow:0 1px 0 #e6dcc2,0 ', U(3), ' 0 #b9ab86,0 ', U(8), ' ', U(14), ' rgba(0,0,0,.5);color:#1c1b2a}');
  add('.gk-yomi:before,.gk-yomi:after{content:"";position:absolute;top:0;bottom:0;width:', U(11), ';background-color:#d9b25a;background-image:var(--gk-gold);background-size:192px 192px}');
  add('.gk-yomi:before{left:0;border-radius:', U(3), ' 0 0 ', U(3), ';box-shadow:inset -1px 0 0 rgba(110,76,16,.6),1px 0 3px rgba(60,40,0,.25)}');
  add('.gk-yomi:after{right:0;border-radius:0 ', U(3), ' ', U(3), ' 0;box-shadow:inset 1px 0 0 rgba(110,76,16,.6),-1px 0 3px rgba(60,40,0,.25)}');
  add('.gk-yomi-fr{position:absolute;left:', U(16), ';right:', U(16), ';top:', U(5), ';bottom:', U(5), ';border-top:1px solid rgba(214,64,40,.4);border-bottom:1px solid rgba(214,64,40,.4);pointer-events:none}');
  add('.gk-yomi-in{position:relative;text-align:left;font-weight:700;white-space:nowrap;line-height:1.32;will-change:transform,opacity}');
  add('.gk-yomi-in span{display:block}');
  add('.gk-yomi-in em{font-style:normal;font-family:', FONT_FUDE, ';font-weight:400;color:#d6402a;font-size:1.72em;line-height:1;margin-right:.05em;vertical-align:-.1em;text-shadow:0 0 1.5px rgba(214,64,40,.55)}');
  add('.gk-yomi-in.gk-yin{animation:gk-yin .15s ease-out both}');
  add('.gk-yomi-in.gk-out{animation:gk-yout .14s ease-in both}');
  add('@keyframes gk-yin{0%{opacity:0;transform:translateY(', U(7), ')}100%{opacity:1;transform:none}}');
  add('@keyframes gk-yout{0%{opacity:1}100%{opacity:0;transform:translateY(', U(-5), ')}}');
  add('.gk-yomi-meas{position:absolute;visibility:hidden;left:0;top:0;white-space:nowrap;font-weight:700;font-size:100px;line-height:1.32;pointer-events:none}');
  add('.gk-yomi-meas span{display:block;width:-webkit-max-content;width:max-content}');
  add('.gk-yomi-meas em{font-style:normal;font-family:', FONT_FUDE, ';font-weight:400;font-size:1.72em;line-height:1;margin-right:.05em}');

  add('.gk-field{flex:none;position:relative;align-self:center;width:var(--fw);height:var(--fh);margin-top:var(--m);padding:var(--heri);border-radius:', U(3), ';background-color:#121a40;background-image:var(--gk-heri);background-size:20px 35px;',
    'box-shadow:0 0 0 1px #05081c,inset 0 0 0 1px rgba(226,188,100,.35),0 ', U(10), ' ', U(22), ' rgba(0,0,0,.6)}');
  add('.gk-tatami{position:relative;width:100%;height:100%;background-color:#c6bb81;background-image:var(--gk-tatami);background-size:192px 192px;box-shadow:inset 0 0 0 1px rgba(40,34,10,.7),inset 0 ', U(3), ' ', U(9), ' rgba(40,30,6,.5)}');
  add('.gk-tatami:before{content:"";', FILL, 'background:radial-gradient(90% 70% at 50% 18%,rgba(255,250,214,.2),rgba(255,250,214,0) 60%),radial-gradient(120% 100% at 50% 40%,rgba(30,22,0,0) 55%,rgba(30,22,0,.26) 100%);pointer-events:none}');
  add('.gk-lockv{', FILL, 'background:rgba(120,14,6,.2);opacity:0;pointer-events:none;z-index:40}');
  add('.gk-lockv.gk-go{animation:gk-lockv var(--lock) linear both}');
  add('@keyframes gk-lockv{0%{opacity:1}80%{opacity:.85}100%{opacity:0}}');
  add('.gk-combo{position:absolute;left:50%;top:', U(-15), ';z-index:55;padding:0 ', U(14), ';height:', U(30), ';line-height:', U(29), ';white-space:nowrap;font-size:', U(19), ';letter-spacing:.08em;color:#fff6e6;background:linear-gradient(180deg,#e2512f,#bf3320);border-radius:', U(4), ';box-shadow:0 0 0 1.5px #f0d38a,0 4px 10px rgba(0,0,0,.45);font-family:', FONT_FUDE, ';transform:translateX(-50%);animation:gk-combo .72s ease-out both;pointer-events:none}');
  add('@keyframes gk-combo{0%{opacity:0;transform:translateX(-50%) scale(.5)}18%{opacity:1;transform:translateX(-50%) scale(1.14)}30%{transform:translateX(-50%) scale(1)}78%{opacity:1}100%{opacity:0;transform:translateX(-50%) translateY(', U(-8), ')}}');

  add('.gk-tray{flex:1;position:relative;min-height:0;margin:var(--m) var(--side) 0;display:none}');
  add('.gk-tray.gk-on{display:block}');
  add('.gk-tray-bg{position:absolute;left:0;right:0;top:50%;height:var(--trayh);margin-top:calc(var(--trayh)*-.5);border-radius:', U(5), ';background:linear-gradient(180deg,rgba(6,10,34,.62),rgba(14,22,60,.5));box-shadow:inset 0 0 0 1px rgba(217,178,90,.4),inset 0 ', U(3), ' ', U(10), ' rgba(0,0,0,.5)}');
  add('.gk-tray-l{position:absolute;left:', U(9), ';top:50%;transform:translateY(-50%);width:1em;font-size:', U(11), ';line-height:1.2;letter-spacing:0;color:rgba(226,193,112,.85);text-align:center;word-break:break-all;white-space:normal}');
  add('.gk-mini{position:absolute;--cw:var(--mw);--ch:var(--mh);--aw:var(--maw);width:var(--mw);height:var(--mh);pointer-events:none}');
  add('.gk-mini.gk-land{animation:gk-land .2s ease-out}');
  add('@keyframes gk-land{0%{margin-top:', U(-3), '}100%{margin-top:0}}');

  /* 手ごたえ（輪・浮かぶ金額） */
  add('.gk-ring{position:absolute;z-index:56;width:var(--cw);height:var(--cw);margin:calc(var(--cw)*-.5) 0 0 calc(var(--cw)*-.5);border-radius:50%;border:', U(3.5), ' solid rgba(255,246,214,.95);box-shadow:0 0 ', U(10), ' rgba(250,214,130,.8),inset 0 0 ', U(8), ' rgba(250,214,130,.5);pointer-events:none;animation:gk-ring .34s cubic-bezier(.1,.7,.3,1) both}');
  add('@keyframes gk-ring{0%{opacity:1;transform:scale(.3)}100%{opacity:0;transform:scale(1.75)}}');
  add('.gk-pop{position:absolute;z-index:58;white-space:nowrap;pointer-events:none;font-family:', FONT_FUDE, ';font-size:', U(27), ';line-height:1;color:#ffe9a8;text-shadow:0 0 2px #2a1600,0 2px 0 #5a3600,0 0 10px rgba(0,0,0,.7);transform:translate(-50%,-50%);animation:gk-popup .78s cubic-bezier(.2,.8,.3,1) both}');
  add('.gk-pop.gk-neg{color:#ff8a6c;text-shadow:0 0 2px #2a0600,0 2px 0 #5a1000,0 0 10px rgba(0,0,0,.7)}');
  add('.gk-pop small{display:block;margin-top:', U(4), ';font-size:.62em;color:#fff6e6;background:#d6402a;border-radius:', U(3), ';padding:', U(2), ' ', U(7), ' ', U(3), ';text-shadow:none;box-shadow:0 0 0 1px #f0d38a;text-align:center}');
  add('@keyframes gk-popup{0%{opacity:0;transform:translate(-50%,-10%) scale(.6)}16%{opacity:1;transform:translate(-50%,-70%) scale(1.18)}30%{transform:translate(-50%,-80%) scale(1)}72%{opacity:1}100%{opacity:0;transform:translate(-50%,-170%) scale(1)}}');

  /* ---- 合図・終了 ---- */
  add('.gk-over{', FILL, 'z-index:70;pointer-events:none;display:flex;align-items:center;justify-content:center;flex-direction:column}');
  add('.gk-veil{', FILL, 'background:radial-gradient(80% 60% at 50% 50%,rgba(6,10,32,.5),rgba(6,10,32,.82));opacity:0;transition:opacity .25s}');
  add('.gk-veil.gk-on{opacity:1}');
  add('.gk-cue{position:relative;font-family:', FONT_FUDE, ';font-size:', U(74), ';line-height:1.1;white-space:nowrap;color:#fff8e6;text-shadow:0 0 ', U(3), ' #1a1000,0 ', U(4), ' 0 #7a4c10,0 0 ', U(26), ' rgba(250,210,120,.75),0 ', U(8), ' ', U(18), ' rgba(0,0,0,.6);opacity:0}');
  add('.gk-cue:before{content:"";position:absolute;left:-30%;right:-30%;top:-35%;bottom:-35%;z-index:-1;background:radial-gradient(50% 50% at 50% 50%,rgba(6,10,32,.72),rgba(6,10,32,.45) 55%,rgba(6,10,32,0) 100%)}');
  add('.gk-cue.gk-a{animation:gk-cue-a .7s cubic-bezier(.2,.8,.3,1) both}');
  add('.gk-cue.gk-b{animation:gk-cue-b .5s cubic-bezier(.2,.8,.3,1) both;color:#ffe9a8}');
  add('@keyframes gk-cue-a{0%{opacity:0;transform:scale(.7)}22%{opacity:1;transform:scale(1.04)}100%{opacity:1;transform:scale(1)}}');
  add('@keyframes gk-cue-b{0%{opacity:0;transform:scale(1.9)}22%{opacity:1;transform:scale(.96)}36%{transform:scale(1)}50%{opacity:1}100%{opacity:0;transform:scale(1.14)}}');
  add('.gk-hanko{position:relative;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-family:', FONT_FUDE, ';color:#fff6e6;background:#d6402a;box-shadow:0 0 0 ', U(3), ' #d6402a,0 0 ', U(5), ' ', U(2), ' rgba(214,64,40,.75);border-radius:', U(8), '}');
  add('.gk-hanko:before{content:"";position:absolute;left:', U(5), ';top:', U(5), ';right:', U(5), ';bottom:', U(5), ';border:', U(2), ' solid rgba(255,246,230,.92);border-radius:', U(5), '}');
  add('.gk-stop{font-size:', U(62), ';line-height:1;padding:', U(20), ' ', U(24), ' ', U(24), ' ', U(28), ';opacity:0}');
  add('.gk-stop.gk-go{animation:gk-slam .46s cubic-bezier(.3,.7,.3,1) both}');
  add('@keyframes gk-slam{0%{opacity:0;transform:rotate(-8deg) scale(3)}30%{opacity:1;transform:rotate(-8deg) scale(.9)}45%{transform:rotate(-8deg) scale(1.05)}60%,100%{opacity:1;transform:rotate(-8deg) scale(1)}}');
  add('.gk-allc{position:relative;margin-bottom:', U(22), ';font-family:', FONT_FUDE, ';font-size:', U(44), ';line-height:1.1;letter-spacing:.12em;padding-left:.12em;white-space:nowrap;opacity:0;filter:drop-shadow(0 3px 0 #4a2c00) drop-shadow(0 0 14px rgba(255,220,130,.7))}');
  add('.gk-allc.gk-go{animation:gk-allc .5s cubic-bezier(.2,.8,.3,1) both}');
  add('@keyframes gk-allc{0%{opacity:0;transform:translateY(', U(16), ') scale(.7)}60%{opacity:1;transform:scale(1.08)}100%{opacity:1;transform:none}}');
  add('.gk-flash{', FILL, 'z-index:65;pointer-events:none;opacity:0;box-shadow:inset 0 0 ', U(60), ' ', U(18), ' rgba(255,40,20,.75)}');
  add('.gk-flash.gk-go{animation:gk-flash .42s ease-out both}');
  add('@keyframes gk-flash{0%{opacity:1}100%{opacity:0}}');
  add('.gk-quake{animation:gk-quake .34s linear}');
  add('@keyframes gk-quake{0%{transform:translate(0,0)}15%{transform:translate(0,', U(7), ')}35%{transform:translate(', U(-3), ',', U(-4), ')}55%{transform:translate(', U(2), ',', U(3), ')}75%{transform:translate(', U(-1), ',', U(-1), ')}100%{transform:none}}');
  add('.gk-fx{', FILL, 'z-index:80;pointer-events:none;width:100%;height:100%;display:block}');

  /* ---- 結果画面 ---- */
  add('.gk-result{align-items:stretch}');
  add('.gk-res-sc{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain;padding:', U(50), ' ', U(14), ' ', U(18), '}');
  add('.gk-snd.gk-low{top:auto !important;right:auto;left:', U(13), ';bottom:', U(28), '}');
  add('.gk-byobu{position:relative;margin:0 ', U(2), ';padding:', U(16), ' ', U(14), ' ', U(18), ';border-radius:', U(3), ';text-align:center;color:#1c1b2a;box-shadow:0 0 0 ', U(3), ' #14100c,0 0 0 ', U(4.5), ' #caa24c,0 ', U(12), ' ', U(22), ' rgba(0,0,0,.6);overflow:hidden}');
  add('.gk-byobu:before{content:"";', FILL, 'background:repeating-linear-gradient(90deg,rgba(60,36,0,.26) 0,rgba(60,36,0,0) 7%,rgba(255,250,220,.16) 12.5%,rgba(255,250,220,0) 18%,rgba(60,36,0,.26) 25%);pointer-events:none}');
  add('.gk-byobu:after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:50%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,252,230,.75),rgba(255,255,255,0));opacity:0;pointer-events:none}');
  add('.gk-byobu.gk-shine:after{opacity:1;animation:gk-shine 2.4s ease-in-out infinite}');
  add('.gk-byobu.gk-shine{box-shadow:0 0 0 ', U(3), ' #14100c,0 0 0 ', U(4.5), ' #f3dc98,0 0 ', U(34), ' ', U(6), ' rgba(255,216,120,.6),0 ', U(12), ' ', U(22), ' rgba(0,0,0,.6)}');
  add('@keyframes gk-shine{0%{transform:translateX(0)}55%,100%{transform:translateX(420%)}}');
  add('.gk-by-h{position:relative;font-size:', U(13), ';letter-spacing:.3em;padding-left:.3em;font-weight:700;color:#3a2606}');
  add('.gk-by-n{position:relative;display:flex;align-items:baseline;justify-content:center;font-family:', FONT_FUDE, ';font-size:', U(62), ';line-height:1.12;color:#17151f;text-shadow:0 1px 0 rgba(255,248,214,.6)}');
  add('.gk-by-n small{font-size:.36em;margin-left:.2em;font-family:', FONT_MARU, ';font-weight:700}');
  add('.gk-by-t{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;height:', U(64), ';margin-top:', U(2), '}');
  add('.gk-rank{font-size:', U(25), ';line-height:1;padding:', U(10), ' ', U(18), ' ', U(11), ';letter-spacing:.1em;opacity:0}');
  add('.gk-rank.gk-go{animation:gk-slam2 .4s cubic-bezier(.3,.7,.3,1) both}');
  add('@keyframes gk-slam2{0%{opacity:0;transform:rotate(-4deg) scale(2.8)}32%{opacity:1;transform:rotate(-4deg) scale(.9)}48%{transform:rotate(-4deg) scale(1.05)}64%,100%{opacity:1;transform:rotate(-4deg) scale(1)}}');
  add('.gk-rank-l{display:flex;align-items:center;margin-bottom:', U(5), ';font-size:', U(11), ';line-height:1.2;letter-spacing:.3em;padding-left:.3em;font-weight:700;color:#3a2606;white-space:nowrap}');
  add('.gk-rank-l:before,.gk-rank-l:after{content:"";display:block;width:', U(22), ';height:1px;margin:0 ', U(8), ';background:rgba(58,38,6,.55)}');
  add('.gk-paper{position:relative;margin:', U(16), ' ', U(2), ' 0;padding:', U(16), ' ', U(14), ' ', U(10), ';border-radius:', U(3), ';color:#1c1b2a;box-shadow:0 1px 0 #e6dcc2,0 ', U(3), ' 0 #b9ab86,0 ', U(10), ' ', U(18), ' rgba(0,0,0,.5)}');
  add('.gk-paper-h{position:absolute;left:', U(12), ';top:', U(-10), ';height:', U(22), ';line-height:', U(21), ';padding:0 ', U(11), ';font-size:', U(13), ';letter-spacing:.18em;color:#fff6e6;background:#1b2a66;border-radius:', U(3), ';white-space:nowrap;box-shadow:0 2px 4px rgba(0,0,0,.3)}');
  add('.gk-row{display:flex;align-items:baseline;padding:', U(6.5), ' ', U(2), ';border-bottom:1px dashed rgba(60,50,30,.32);font-size:', U(14.5), ';font-weight:700;opacity:0}');
  add('.gk-row.gk-go{animation:gk-rowin .3s ease-out both}');
  add('@keyframes gk-rowin{0%{opacity:0;transform:translateX(', U(-10), ')}100%{opacity:1;transform:none}}');
  add('.gk-row:last-child{border-bottom:0}');
  add('.gk-row b{flex:none;width:', U(98), ';white-space:nowrap}');
  add('.gk-row i{flex:1;font-style:normal;font-weight:500;font-size:', U(12.5), ';color:#5a5040;white-space:nowrap;overflow:hidden}');
  add('.gk-row s{flex:none;text-decoration:none;font-family:', FONT_FUDE, ';font-weight:400;font-size:', U(19), ';white-space:nowrap}');
  add('.gk-row.gk-zero{color:rgba(28,27,42,.42)}.gk-row.gk-zero i{color:rgba(28,27,42,.38)}');
  add('.gk-row.gk-minus s{color:#c2321e}');
  add('.gk-li{display:flex;align-items:center;padding:', U(8), ' ', U(2), ';border-bottom:1px dashed rgba(60,50,30,.3)}');
  add('.gk-li:last-child{border-bottom:0}');
  add('.gk-li-c{flex:none;position:relative;--cw:', U(46), ';--ch:', U(64), ';--aw:', U(34), ';width:', U(46), ';height:', U(64), ';margin:0 ', U(13), ' ', U(4), ' ', U(2), '}');
  add('.gk-li:nth-child(odd) .gk-li-c{transform:rotate(-2.5deg)}.gk-li:nth-child(even) .gk-li-c{transform:rotate(2deg)}');
  add('.gk-li-t{flex:1;min-width:0;font-size:', U(14), ';font-weight:700;line-height:1.5}');
  add('.gk-li-t span{display:block}');
  add('.gk-li-t em{font-style:normal;font-family:', FONT_FUDE, ';font-weight:400;color:#d6402a;font-size:1.4em;line-height:1;margin-right:.04em}');
  add('.gk-missed .gk-li{opacity:.5}');
  add('.gk-sep{margin:', U(14), ' 0 ', U(2), ';padding-top:', U(12), ';border-top:1px solid rgba(60,50,30,.4);font-size:', U(12), ';letter-spacing:.2em;font-weight:700;color:#6a5f4a}');
  add('.gk-none{padding:', U(12), ' 0 ', U(8), ';font-size:', U(13), ';color:#6a5f4a;text-align:center}');
  add('.gk-foot{flex:none;position:relative;display:flex;justify-content:center;padding:', U(12), ' ', U(16), ' ', U(16), ';background:linear-gradient(180deg,rgba(6,10,32,0),rgba(6,10,32,.92) 34%)}');
  add('.gk-foot:before{content:"";position:absolute;left:0;right:0;top:', U(-18), ';height:', U(18), ';background:linear-gradient(180deg,rgba(6,10,32,0),rgba(6,10,32,.6));pointer-events:none}');
  add('.gk-btn-end{width:', U(260), ';height:', U(60), '}');
  add('.gk-btn-end .gk-btn-in{font-size:', U(25), ';letter-spacing:.2em;padding-left:.2em}');
  add('.gk-btn-end.gk-done{cursor:default;box-shadow:0 ', U(2), ' 0 #3a3020,0 ', U(6), ' ', U(12), ' rgba(0,0,0,.5);transform:translateY(', U(3), ');filter:saturate(.35)}');
  add('.gk-btn-end.gk-done .gk-btn-in{font-size:', U(19), ';letter-spacing:.08em;padding-left:.08em;background:linear-gradient(180deg,#6c6a78,#4c4a58);color:#e8e2d2;text-shadow:none}');
  return c.join('\n');
}

/* ============================================================
   効果音（音源ファイルなし。すべてその場で合成。BGM・ループ音は無し）
   どの音も1.5秒以内に鳴り終わる
   ============================================================ */
var AU = { ctx: null, ok: false, muted: false, master: null, rev: null, noise: null, kotoData: [], kotoBuf: [] };
// 琴の音階：平調子（ソ・ラ・シ♭・レ・ミ♭）を下から一段ずつ
var KOTO_F = [196.00, 220.00, 233.08, 293.66, 311.13, 392.00, 440.00, 466.16, 587.33, 622.25, 783.99, 880.00, 932.33, 1174.66, 1244.51, 1567.98];
var KOTO_SR = 44100;

// 琴の一音（弦をはじく物理モデル：カープラス・ストロング法）
function kotoPluck(freq, seed) {
  var sr = KOTO_SR, dur = 0.95, n = Math.floor(sr * dur), out = new Float32Array(n), r = rng(1000 + seed);
  var s = freq > 700 ? 0.28 : freq > 350 ? 0.4 : 0.5;         // 弦の中の「なまり」具合（高い音ほど弱く）
  var period = sr / freq, N = Math.floor(period - s - 0.05), dl = period - N - s, C = (1 - dl) / (1 + dl);
  var buf = new Float32Array(N), tmp = new Float32Array(N), i, lp = 0, bright = freq > 500 ? 0.75 : 0.6, pk = Math.max(1, Math.round(N * 0.14));
  for (i = 0; i < N; i++) { lp += bright * ((r() * 2 - 1) - lp); tmp[i] = lp; }
  for (i = 0; i < N; i++) buf[i] = tmp[i] - 0.86 * tmp[(i - pk + N) % N];  // 爪ではじく位置
  var t60 = 1.5 - 0.75 * Math.min(1, Math.log(freq / 196) / Math.log(8)), rho = Math.pow(0.001, 1 / (freq * t60));
  var idx = 0, prev = 0, x1 = 0, y1 = 0, o, f, ap, peak = 0;
  for (i = 0; i < n; i++) {
    o = buf[idx];
    f = rho * ((1 - s) * o + s * prev); prev = o;
    ap = C * f + x1 - C * y1; x1 = f; y1 = ap;
    buf[idx] = ap; idx++; if (idx >= N) idx = 0;
    out[i] = o;
  }
  for (i = 0; i < 260; i++) out[i] += (r() * 2 - 1) * 0.5 * Math.pow(1 - i / 260, 3); // 爪が当たる音
  var fade = Math.floor(sr * 0.05);
  for (i = 0; i < n; i++) { if (i > n - fade) out[i] *= (n - i) / fade; if (Math.abs(out[i]) > peak) peak = Math.abs(out[i]); }
  if (peak > 0) for (i = 0; i < n; i++) out[i] *= 0.9 / peak;
  return out;
}
// 起動後の手のあいた時間に、1音ずつ先に作っておく
function auPrecompute() {
  var i = 0;
  (function step() {
    if (i >= KOTO_F.length) return;
    if (!AU.kotoData[i]) AU.kotoData[i] = kotoPluck(KOTO_F[i], i);
    i++; setTimeout(step, 14);
  })();
}
function kotoBuffer(i) {
  i = clamp(i, 0, KOTO_F.length - 1);
  if (AU.kotoBuf[i]) return AU.kotoBuf[i];
  if (!AU.kotoData[i]) AU.kotoData[i] = kotoPluck(KOTO_F[i], i);
  try {
    var b = AU.ctx.createBuffer(1, AU.kotoData[i].length, KOTO_SR);
    b.getChannelData(0).set(AU.kotoData[i]);
    AU.kotoBuf[i] = b;
  } catch (e) { return null; }
  return AU.kotoBuf[i];
}

// 最初に画面へ触れたあとで呼ぶ（スタートボタン）
function auInit() {
  if (AU.ctx) { auResume(); return; }
  var AC = W.AudioContext || W.webkitAudioContext;
  if (!AC) return;
  var c;
  try { c = new AC(); } catch (e) { return; }
  try {
    AU.ctx = c;
    AU.master = c.createGain();
    AU.master.gain.value = AU.muted ? 0 : CONFIG.MASTER_VOLUME;
    var cp = c.createDynamicsCompressor(); // 音が重なっても割れないように
    try { cp.threshold.value = -16; cp.knee.value = 12; cp.ratio.value = 8; cp.attack.value = 0.003; cp.release.value = 0.16; } catch (e1) { }
    AU.master.connect(cp); cp.connect(c.destination);
    var i, sr = c.sampleRate, r = rng(5);
    var nb = c.createBuffer(1, sr, sr), nd = nb.getChannelData(0);
    for (i = 0; i < sr; i++) nd[i] = r() * 2 - 1;
    AU.noise = nb;
    try { // 短い残響（座敷の空気感）
      var len = Math.floor(sr * 0.42), ir = c.createBuffer(2, len, sr), ch, d, lp;
      for (ch = 0; ch < 2; ch++) {
        d = ir.getChannelData(ch); lp = 0;
        for (i = 0; i < len; i++) { lp += 0.45 * ((r() * 2 - 1) - lp); d[i] = lp * Math.pow(1 - i / len, 2.8) * (i < sr * 0.003 ? 0 : 1); }
      }
      AU.rev = c.createConvolver(); AU.rev.buffer = ir;
      var rg = c.createGain(); rg.gain.value = 0.6;
      AU.rev.connect(rg); rg.connect(AU.master);
    } catch (e2) { AU.rev = null; }
    AU.ok = true;
  } catch (e3) { AU.ok = false; }
  auResume();
}
function auResume() {
  try { if (AU.ctx && AU.ctx.state !== 'running' && AU.ctx.resume) AU.ctx.resume(); } catch (e) { }
}
function auMute(m) {
  AU.muted = m;
  try { if (AU.ok) AU.master.gain.setTargetAtTime(m ? 0 : CONFIG.MASTER_VOLUME, AU.ctx.currentTime, 0.015); } catch (e) { }
}
function auReady() { if (!AU.ok || AU.muted) return false; auResume(); return true; }

/* ---- 音の部品 ---- */
function aOut(wet) {
  var c = AU.ctx, g = c.createGain();
  g.connect(AU.master);
  if (wet && AU.rev) { var s = c.createGain(); s.gain.value = wet; g.connect(s); s.connect(AU.rev); }
  return g;
}
function aEnv(p, t, att, peak, dec) {
  p.setValueAtTime(0.0001, t);
  p.linearRampToValueAtTime(peak, t + att);
  p.exponentialRampToValueAtTime(0.0001, t + att + dec);
}
function aTone(dest, type, f0, f1e, t, att, peak, dec, glide) {
  var c = AU.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1e && f1e !== f0) o.frequency.exponentialRampToValueAtTime(f1e, t + (glide || dec));
  aEnv(g.gain, t, att, peak, dec);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + att + dec + 0.04);
}
function aNoise(dest, ftype, freq, q, t, att, peak, dec, fEnd) {
  var c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = AU.noise; f.type = ftype; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (fEnd) f.frequency.exponentialRampToValueAtTime(fEnd, t + att + dec);
  aEnv(g.gain, t, att, peak, dec);
  s.connect(f); f.connect(g); g.connect(dest);
  s.start(t, Math.random() * 0.4); s.stop(t + att + dec + 0.04);
}
function aKoto(i, t, vol, wet) {
  var b = kotoBuffer(i); if (!b) return;
  var c = AU.ctx, s = c.createBufferSource(), o = aOut(wet == null ? 0.3 : wet);
  s.buffer = b; o.gain.value = vol; s.connect(o); s.start(t);
}
function aTaiko(t, vel, long2) {
  var o = aOut(0.22), dec = long2 ? 0.62 : 0.2;
  aTone(o, 'sine', 172, 60, t, 0.002, 0.7 * vel, dec, 0.09);
  aTone(o, 'triangle', 262, 96, t, 0.002, 0.3 * vel, dec * 0.45, 0.07);
  aTone(o, 'sine', 380, 190, t, 0.002, 0.2 * vel, dec * 0.3, 0.06);   // 小さなスピーカーでも聞こえる中域
  aNoise(o, 'lowpass', 1300, 0.8, t, 0.001, 0.6 * vel, 0.032);
  aNoise(o, 'bandpass', 330, 1.2, t, 0.001, 0.5 * vel, 0.13);
}
function aSuzu(t) {
  var o = aOut(0.3), k, j, fs = [4180, 5630, 7040, 8420], offs = [0, 0.05, 0.11];
  for (k = 0; k < 3; k++) {
    for (j = 0; j < fs.length; j++) aTone(o, 'sine', fs[j] * (1 + (Math.random() - .5) * 0.03), null, t + offs[k], 0.001, 0.045, 0.16 + Math.random() * 0.12);
    aNoise(o, 'bandpass', 7600, 7, t + offs[k], 0.001, 0.3, 0.05);
  }
}

/* ---- 効果音 ---- */
var SFX = {
  // 札を配る：紙がこすれる「シャッ」
  deal: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.06);
    aNoise(o, 'bandpass', 2400 + Math.random() * 500, 0.9, t, 0.005, 0.62, 0.065, 5600);
    aNoise(o, 'highpass', 6000, 0.7, t, 0.004, 0.14, 0.04);
  },
  // 拍子木「カン」
  clap: function (vel) {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.4), d = 1 + (Math.random() - .5) * 0.012; vel = vel || 1;
    aNoise(o, 'highpass', 2600, 0.7, t, 0.001, 0.7 * vel, 0.012);
    aTone(o, 'sine', 1180 * d, 1150 * d, t, 0.001, 0.62 * vel, 0.17);
    aTone(o, 'sine', 2385 * d, null, t, 0.001, 0.34 * vel, 0.09);
    aTone(o, 'sine', 3640 * d, null, t, 0.001, 0.18 * vel, 0.06);
    aTone(o, 'triangle', 590 * d, null, t, 0.001, 0.18 * vel, 0.05);
  },
  // 読み札が出る「トン」
  ton: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.1);
    aTone(o, 'sine', 215, 128, t, 0.002, 0.34, 0.085, 0.06);
    aTone(o, 'sine', 430, 300, t, 0.002, 0.12, 0.05, 0.04);
    aNoise(o, 'lowpass', 900, 0.7, t, 0.001, 0.2, 0.03);
  },
  // 正解：畳の札をたたく「パシッ」＋琴（step が上がるほど音階が上がる）＋速取りは鈴
  hit: function (step, fast) {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.16);
    aNoise(o, 'bandpass', 1900, 0.8, t, 0.001, 1.25, 0.036);
    aNoise(o, 'highpass', 4600, 0.7, t, 0.001, 0.4, 0.02);
    aTone(o, 'sine', 152, 70, t, 0.001, 0.6, 0.11, 0.07);
    aTone(o, 'triangle', 310, 170, t, 0.001, 0.28, 0.07, 0.05);
    aKoto(step, t + 0.012, 0.62);
    if (fast) aSuzu(t + 0.035);
  },
  // お手つき：低い「ブッ」＋太鼓のふち「カッ」
  miss: function () {
    if (!auReady()) return; var c = AU.ctx, t = c.currentTime, o = aOut(0.08);
    var os = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    os.type = 'sawtooth'; os.frequency.setValueAtTime(96, t); os.frequency.exponentialRampToValueAtTime(66, t + 0.16);
    f.type = 'lowpass'; f.frequency.value = 540; f.Q.value = 1;
    aEnv(g.gain, t, 0.004, 0.95, 0.17);
    os.connect(f); f.connect(g); g.connect(o); os.start(t); os.stop(t + 0.24);
    aNoise(o, 'bandpass', 1150, 3, t, 0.001, 1.1, 0.03);
    aTone(o, 'triangle', 640, 600, t, 0.001, 0.36, 0.04);
    aTone(o, 'sine', 1520, null, t, 0.001, 0.16, 0.025);
  },
  // 終了：太鼓「ドドン」
  end: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime;
    aTaiko(t, 0.75, false); aTaiko(t + 0.17, 1, true);
  },
  // 結果の数字：小銭「チャリ」
  coin: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.16), fs = [3800, 4700, 5900, 7300, 8800], k;
    for (k = 0; k < 2; k++) aTone(o, 'sine', fs[Math.floor(Math.random() * fs.length)] * (1 + (Math.random() - .5) * 0.08), null, t + k * 0.012, 0.001, 0.15, 0.05 + Math.random() * 0.06);
    aNoise(o, 'highpass', 6200, 0.7, t, 0.001, 0.1, 0.014);
  },
  // 称号の判子：重い「ドン」
  stamp: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.2);
    aTone(o, 'sine', 124, 46, t, 0.002, 0.9, 0.34, 0.1);
    aTone(o, 'triangle', 250, 120, t, 0.002, 0.42, 0.16, 0.08);
    aTone(o, 'sine', 470, 300, t, 0.001, 0.2, 0.05, 0.04);
    aNoise(o, 'lowpass', 700, 0.8, t, 0.001, 1.0, 0.05);
  },
  // 高得点：琴をさらりと流す（高い弦から低い弦へ）
  gliss: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, k;
    for (k = 0; k < 12; k++) aKoto(12 - k, t + k * 0.042, 0.2 + k * 0.012, 0.4);
  },
  // ボタン：木をたたく「コト」
  btn: function () {
    if (!auReady()) return; var t = AU.ctx.currentTime, o = aOut(0.1);
    aTone(o, 'sine', 560, 520, t, 0.001, 0.46, 0.045);
    aTone(o, 'sine', 1340, null, t, 0.001, 0.2, 0.022);
    aNoise(o, 'bandpass', 2000, 1, t, 0.001, 0.4, 0.008);
  }
};

/* ============================================================
   動きの土台：1本の描画ループ（動き・時計・粒）と、粒（墨しぶき・金の粉・紙吹雪）
   札や文字はふつうの画面要素。canvas に描くのは粒だけ。
   ============================================================ */
var TW = [];          // 進行中の動き
var LOOP = { on: false, last: 0 };
var FX = { cv: null, g: null, w: 0, h: 0, dpr: 1, parts: [] };
var raf = W.requestAnimationFrame ? function (f) { return W.requestAnimationFrame(f); } : function (f) { return setTimeout(f, 16); };

function tween(dur, fn, done, delay) {
  TW.push({ t0: now() + (delay || 0), dur: dur, fn: fn, done: done, started: false });
  kick();
}
function kick() {
  if (LOOP.on) return;
  LOOP.on = true; LOOP.last = now(); raf(frame);
}
function frame() {
  var n = now(), dt = Math.min(0.05, (n - LOOP.last) / 1000), i, t, p;
  LOOP.last = n;
  for (i = 0; i < TW.length; i++) {
    t = TW[i]; p = (n - t.t0) / t.dur;
    if (p < 0) continue;
    if (p > 1) p = 1;
    try { t.fn(p); } catch (e) { p = 1; }
    if (p >= 1) { TW.splice(i, 1); i--; if (t.done) { try { t.done(); } catch (e2) { } } }
  }
  gameTick();
  fxTick(dt);
  if (TW.length || FX.parts.length || FX.dirty || gameNeedsLoop()) raf(frame); else LOOP.on = false;
}

function fxResize(w, hh) {
  if (!FX.cv) return;
  FX.dpr = Math.min(2, W.devicePixelRatio || 1); // 画素密度は2倍まで
  FX.w = w; FX.h = hh;
  FX.cv.width = Math.round(w * FX.dpr); FX.cv.height = Math.round(hh * FX.dpr);
}
// 墨のしぶき
function fxInk(x, y, u) {
  var i, a, sp;
  for (i = 0; i < 15; i++) {
    a = Math.random() * Math.PI * 2; sp = (110 + Math.random() * 330) * u;
    FX.parts.push({ k: 0, x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90 * u, g: 980 * u, r: (1.6 + Math.random() * 3.6) * u, life: 0, max: .32 + Math.random() * .3 });
  }
  kick();
}
// 金の粉
function fxGold(x, y, u, n) {
  var i, a, sp;
  for (i = 0; i < n; i++) {
    a = Math.random() * Math.PI * 2; sp = (50 + Math.random() * 250) * u;
    FX.parts.push({ k: 1, x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 150 * u, g: 300 * u, r: (1.3 + Math.random() * 2.4) * u, life: 0, max: .5 + Math.random() * .55, ph: Math.random() * 6.28 });
  }
  kick();
}
// 紙吹雪（gold=true なら金色だけ）
var CONF_GOLD = ['#f6dc8e', '#e2b24a', '#fff3c4', '#caa24c'];
var CONF_MIX = ['#f6dc8e', '#e2b24a', '#d6402a', '#fdf8ec', '#f08a5a', '#fff3c4'];
function fxConfetti(n, gold, u) {
  var i, pal = gold ? CONF_GOLD : CONF_MIX;
  for (i = 0; i < n; i++) {
    FX.parts.push({
      k: 2, x: Math.random() * FX.w, y: -20 - Math.random() * FX.h * .5, vx: (Math.random() - .5) * 60 * u, vy: (130 + Math.random() * 190) * u,
      g: 60 * u, w: (5 + Math.random() * 5) * u, hh: (8 + Math.random() * 7) * u, rot: Math.random() * 6.28, vr: (Math.random() - .5) * 7,
      ph: Math.random() * 6.28, vp: 4 + Math.random() * 7, sw: (14 + Math.random() * 26) * u, c: pal[Math.floor(Math.random() * pal.length)], life: 0, max: 6
    });
  }
  kick();
}
function fxClear() { FX.parts.length = 0; FX.dirty = true; kick(); }
function fxTick(dt) {
  var g = FX.g, ps = FX.parts, i, p, a;
  if (!g) { ps.length = 0; return; }
  if (!ps.length && !FX.dirty) return;
  g.setTransform(FX.dpr, 0, 0, FX.dpr, 0, 0);
  g.clearRect(0, 0, FX.w, FX.h);
  FX.dirty = ps.length > 0;
  for (i = 0; i < ps.length; i++) {
    p = ps[i]; p.life += dt;
    if (p.life >= p.max || p.y > FX.h + 40) { ps.splice(i, 1); i--; continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.k === 0) {
      a = 1 - p.life / p.max;
      g.globalAlpha = Math.min(1, a * 1.6); g.fillStyle = '#12173a';
      g.beginPath(); g.arc(p.x, p.y, p.r * (.5 + a * .6), 0, 6.283); g.fill();
    } else if (p.k === 1) {
      a = 1 - p.life / p.max;
      g.globalAlpha = a * (.55 + .45 * Math.sin(p.life * 26 + p.ph));
      g.fillStyle = (i % 3) ? '#f6dc8e' : '#fffbe6';
      g.save(); g.translate(p.x, p.y); g.rotate(p.ph + p.life * 5); g.fillRect(-p.r, -p.r, p.r * 2, p.r * 2); g.restore();
    } else {
      p.rot += p.vr * dt; p.ph += p.vp * dt;
      if (p.vy > 330) p.vy = 330;
      g.globalAlpha = p.life > p.max - .5 ? (p.max - p.life) * 2 : 1;
      g.fillStyle = p.c;
      g.save(); g.translate(p.x + Math.sin(p.ph * .5) * p.sw, p.y); g.rotate(p.rot); g.scale(1, Math.cos(p.ph));
      g.fillRect(-p.w / 2, -p.hh / 2, p.w, p.hh); g.restore();
    }
  }
  g.globalAlpha = 1;
}

/* ============================================================
   画面の組み立て（夜空・スタート・プレイ・結果の入れ物）と、大きさの計算
   ============================================================ */
var APP = { L: {} };
var STAR_SVG = '<svg class="gk-star" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0Q11.4 8.6 20 10Q11.4 11.4 10 20Q8.6 11.4 0 10Q8.6 8.6 10 0Z" fill="#caa24c"/></svg>';
var SND_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#f0d38a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M3.5 9.5h3.2L11.5 5.5v13L6.7 14.5H3.5Z" fill="#f0d38a"/>' +
  '<g class="gk-snd-on"><path d="M15 9.2q2 2.8 0 5.6M17.8 6.6q4 5.4 0 10.8"/></g>' +
  '<g class="gk-snd-off"><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></g></svg>';

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function yomiHTML(card) { return '<span><em>' + esc(card.l1.charAt(0)) + '</em>' + esc(card.l1.slice(1)) + '</span><span>' + esc(card.l2) + '</span>'; }

// 取り札を1枚つくる（場・取った札の山・結果の一覧で同じ形を使う）
function makeCard(card, cls) {
  var el = h('div', cls || 'gk-card'), inn = h('div', 'gk-card-in', el), fr = h('div', 'gk-card-fr', inn);
  inn.style.backgroundPosition = Math.floor(Math.random() * 180) + 'px ' + Math.floor(Math.random() * 180) + 'px';
  fr.innerHTML = artSVG(card.kana) + STAR_SVG;
  h('span', '', h('div', 'gk-kana', fr), card.kana);
  return el;
}
function makeButton(cls, label, parent) {
  var b = h('div', 'gk-btn ' + cls, parent);
  b.setAttribute('role', 'button');
  b._in = h('div', 'gk-btn-in', b, label);
  onDown(b, function () { if (!b._off) b.className += ' gk-down'; });
  var up = function () { b.className = b.className.replace(/ gk-down/g, ''); };
  b.addEventListener(HAS_PTR ? 'pointerup' : 'touchend', up);
  b.addEventListener(HAS_PTR ? 'pointerleave' : 'touchcancel', up);
  b.addEventListener('mouseup', up); b.addEventListener('mouseleave', up);
  return b;
}
function retrigger(el, cls) { // 同じ動きをもう一度最初から
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
}

function buildApp(root) {
  var st = D.createElement('style');
  st.setAttribute('data-gk', '1');
  st.textContent = buildCSS();
  (D.head || D.documentElement).appendChild(st);

  var app = APP.app = h('div', 'gk-app', root), k;
  for (k in TEX) if (TEX.hasOwnProperty(k)) app.style.setProperty('--gk-' + k, TEX[k] ? 'url(' + TEX[k] + ')' : 'none');

  // 夜空
  var sky = h('div', 'gk-sky', app);
  h('i', 'gk-sky-wave', sky); h('i', 'gk-st1', sky); h('i', 'gk-st2', sky); h('i', 'gk-st3', sky); h('i', 'gk-sky-glow', sky);

  var stage = APP.stage = h('div', 'gk-stage', app);
  // すやり霞（金）
  var kt = h('div', 'gk-kasumi gk-kasumi-t', stage), kb = h('div', 'gk-kasumi gk-kasumi-b', stage);
  var pills = [[kt, -10, 8, 58, 0], [kt, 22, 24, 70, -5], [kt, 58, 40, 56, -9], [kt, -8, 40, 30, -3],
  [kb, 44, 12, 70, -2], [kb, -14, 28, 66, -7], [kb, 30, 44, 50, -11], [kb, 78, 44, 40, -4]], i, b;
  for (i = 0; i < pills.length; i++) {
    b = h('b', '', pills[i][0]);
    b.style.cssText = 'left:' + pills[i][1] + '%;top:calc(var(--u)*' + pills[i][2] + ');width:' + pills[i][3] + '%;animation-delay:' + pills[i][4] + 's;background-position:' + (i * 37) + 'px ' + (i * 53) + 'px';
  }

  buildStart(stage);
  buildPlay(stage);
  APP.scrRes = h('div', 'gk-scr gk-result', stage);

  // 合図・終了の文字
  var ov = APP.over = h('div', 'gk-over', stage);
  APP.veil = h('div', 'gk-veil', ov);
  APP.allc = h('div', 'gk-allc gk-goldtext', ov, TXT.allClear);
  APP.cue = h('div', 'gk-cue', ov);
  APP.stop = h('div', 'gk-hanko gk-stop gk-kasure2', ov, TXT.stop);
  APP.stop.style.display = 'none'; APP.allc.style.display = 'none';
  APP.flash = h('div', 'gk-flash', stage);
  // 粒を描く canvas
  var cv = h('canvas', 'gk-fx', stage);
  try { FX.cv = cv; FX.g = cv.getContext('2d'); } catch (e) { FX.g = null; }
  // 音のオン／オフ
  var snd = APP.snd = h('div', 'gk-snd', stage);
  snd.setAttribute('role', 'button'); snd.setAttribute('aria-label', '音のオン・オフ');
  snd.innerHTML = SND_SVG;
  snd.addEventListener('click', function () {
    var m = !AU.muted;
    if (!m) auInit();
    auMute(m);
    snd.classList.toggle('gk-muted', m); retrigger(snd, 'gk-tap');
    if (!m) SFX.btn();
  });
}

function buildStart(stage) {
  var s = APP.scrStart = h('div', 'gk-scr gk-start gk-on', stage), i, t;
  h('div', 'gk-sub', s, CONFIG.SUBTITLE);
  var tb = h('div', 'gk-titlebox', s);
  h('div', 'gk-t1 gk-fude gk-goldtext', tb, CONFIG.TITLE_TOP);
  var t2 = h('div', 'gk-t2', tb), orb = h('div', 'gk-orbit', t2), chars = Array.from ? Array.from(CONFIG.TITLE_CARDS) : CONFIG.TITLE_CARDS.split('');
  h('i', '', orb); h('b', '', orb);
  for (i = 0; i < chars.length; i++) {
    t = h('div', 'gk-tc', t2);
    var inn = h('div', 'gk-card-in', t);
    inn.style.backgroundPosition = (i * 61) + 'px ' + (i * 97) + 'px';
    h('div', 'gk-card-fr', inn);
    h('b', '', t, chars[i]);
    h('u', '', t);
  }
  var r = h('div', 'gk-rules gk-washi', s);
  h('div', 'gk-rules-h gk-fude', r, TXT.rulesHead);
  for (i = 0; i < TXT.rules.length; i++) {
    t = h('div', 'gk-rule', r);
    h('i', '', t, kansuji(i + 1));
    h('span', '', t, TXT.rules[i]);
  }
  APP.btnStart = makeButton('gk-btn-start', TXT.start, s);
  h('div', 'gk-author', s, CONFIG.AUTHOR);
}

function buildPlay(stage) {
  var s = APP.scrPlay = h('div', 'gk-scr gk-play', stage), i, d;
  var hud = APP.hud = h('div', 'gk-hud', s);
  var tm = APP.time = h('div', 'gk-time', hud);
  APP.timeN = h('span', 'gk-time-n', tm, String(CONFIG.TIME_LIMIT_SEC));
  h('span', 'gk-time-u', tm, TXT.sec);
  var mo = h('div', 'gk-money', hud);
  h('div', 'gk-lbl', mo, TXT.money);
  var odo = APP.odo = h('div', 'gk-odo', mo);
  APP.odoCols = [];
  for (i = 0; i < 5; i++) {
    var col = h('span', 'gk-odo-col', odo), stp = h('span', 'gk-odo-st', col);
    for (d = 0; d < 10; d++) h('i', '', stp, String(d));
    APP.odoCols.push({ col: col, st: stp });
    if (i === 1) APP.odoComma = h('span', 'gk-odo-cm', odo, ',');
  }
  h('span', 'gk-odo-en', odo, TXT.en);
  var lf = APP.left = h('div', 'gk-left', hud);
  h('div', 'gk-lbl', lf, TXT.left);
  var lr = h('div', 'gk-left-r', lf);
  APP.leftN = h('span', 'gk-left-n', lr, String(CONFIG.CARD_COUNT));
  h('span', 'gk-left-u', lr, TXT.mai);
  APP.gauge = h('b', '', h('div', 'gk-gauge', hud));

  var y = APP.yomi = h('div', 'gk-yomi gk-washi', s);
  h('div', 'gk-yomi-fr', y);
  APP.yomiIn = h('div', 'gk-yomi-in', y);
  APP.meas = h('div', 'gk-yomi-meas', s);

  var f = APP.field = h('div', 'gk-field', s);
  APP.tatami = h('div', 'gk-tatami', f);
  APP.lockv = h('div', 'gk-lockv', APP.tatami);

  var tr = APP.tray = h('div', 'gk-tray', s);
  h('div', 'gk-tray-bg', tr);
  h('div', 'gk-tray-l', tr, TXT.pile);
  odoSet(0);
}

// お年玉の数字（くるくる回って変わる）
function odoSet(v) {
  var len = String(v).length, i, place, digit;
  for (i = 0; i < 5; i++) {
    place = 4 - i; digit = Math.floor(v / Math.pow(10, place)) % 10;
    APP.odoCols[i].col.classList.toggle('gk-off', place >= len);
    APP.odoCols[i].st.style.transform = 'translateY(-' + (digit * 10) + '%)';
  }
  APP.odoComma.classList.toggle('gk-off', v < 1000);
}

// 読み札の文字の大きさ（必ず2行に収まるように、長さに合わせて決める）
function yomiSize(card) {
  var L = APP.L, key = L.ver + ':' + card.kana;
  if (APP.fitCache && APP.fitCache[key]) return APP.fitCache[key];
  APP.meas.innerHTML = yomiHTML(card);
  var sp = APP.meas.children, w = Math.max(sp[0].offsetWidth, sp[1].offsetWidth) || 2000;
  var size = Math.min(L.yomiMax, 100 * L.yomiAvail / w, L.yomiHmax);
  size = Math.floor(size * 10) / 10;
  if (!APP.fitCache) APP.fitCache = {};
  APP.fitCache[key] = size;
  return size;
}

// 大きさの計算：使える横幅と縦幅の両方から、札の大きさを決める
function layout() {
  var app = APP.app, aw = app.clientWidth, ah = app.clientHeight;
  if (!aw || !ah) return;
  var st = APP.stage, L = APP.L, sw = Math.min(aw, Math.max(Math.round(ah * 0.64), Math.min(aw, 300)));
  st.style.width = sw + 'px'; st.style.left = Math.round((aw - sw) / 2) + 'px';
  var sh = st.clientHeight || ah;
  var u = Math.min(sw / 390, sh / 700);
  var cols = CONFIG.COLUMNS, rows = Math.ceil(CONFIG.CARD_COUNT / cols);
  var hudh = Math.round(52 * u), m = Math.round(6 * u), side = Math.round(6 * u), heri = Math.round(9 * u), pad = Math.round(6 * u), gap = Math.round(6 * u);
  var yomih = Math.round(clamp(sh * 0.135, 80 * u, 122 * u));
  var cw = Math.floor((sw - 2 * side - 2 * heri - 2 * pad - (cols - 1) * gap) / cols);
  var availH = sh - hudh - yomih - 4 * m;
  var chMax = Math.floor((availH - 2 * heri - 2 * pad - (rows - 1) * gap) / rows);
  var ch = Math.min(Math.round(cw / 0.70), chMax);
  if (ch < cw / 0.86) cw = Math.floor(ch * 0.86);
  var fw = cols * cw + (cols - 1) * gap + 2 * pad + 2 * heri, fh = rows * ch + (rows - 1) * gap + 2 * pad + 2 * heri;
  var spare = availH - fh, tray = spare >= 62 * u, trayh = 0, mw = 0, mh = 0;
  if (tray) { trayh = Math.round(Math.min(spare - m, 104 * u)); mh = Math.round(trayh - 16 * u); mw = Math.round(mh * cw / ch); }
  var innerW = 0.832 * cw, innerH = ch - 0.168 * cw, aw2 = Math.floor(Math.min(innerW - 0.02 * cw, innerH - 0.47 * cw * 0.8));
  L.ver = (L.ver || 0) + 1;
  L.u = u; L.sw = sw; L.sh = sh; L.cw = cw; L.ch = ch; L.gap = gap; L.pad = pad; L.heri = heri; L.cols = cols; L.rows = rows; L.tray = tray; L.mw = mw; L.mh = mh; L.trayh = trayh;
  L.yomiAvail = sw - 2 * side - 2 * 11 * u - 2 * 10 * u; L.yomiMax = 23.5 * u; L.yomiHmax = (yomih - 14 * u) / 3.2;
  var set = function (k, v) { st.style.setProperty(k, v); };
  set('--u', u + 'px'); app.style.setProperty('--u', u + 'px');
  set('--cw', cw + 'px'); set('--ch', ch + 'px'); set('--aw', aw2 + 'px');
  set('--hudh', hudh + 'px'); set('--yomih', yomih + 'px'); set('--m', m + 'px'); set('--side', side + 'px');
  set('--fw', fw + 'px'); set('--fh', fh + 'px'); set('--heri', heri + 'px');
  set('--mw', mw + 'px'); set('--mh', mh + 'px'); set('--maw', Math.floor(aw2 * (mw / cw || 0)) + 'px'); set('--trayh', trayh + 'px');
  set('--lock', CONFIG.MISS_LOCK_SEC + 's');
  APP.tray.classList.toggle('gk-on', tray);
  APP.snd.style.top = Math.round((hudh - 36 * u) / 2) + 'px';
  fxResize(sw, sh);
  layoutCards();
  if (G.cur && APP.yomiIn.firstChild) APP.yomiIn.style.fontSize = yomiSize(G.cur) + 'px';
}
function slotPos(i) {
  var L = APP.L;
  return { x: L.pad + (i % L.cols) * (L.cw + L.gap), y: L.pad + Math.floor(i / L.cols) * (L.ch + L.gap) };
}
function miniPos(k) { // 取った札の山：右から左へ、少しずつ重ねて並べる
  var L = APP.L, tw = APP.tray.clientWidth, th = APP.tray.clientHeight, n = CONFIG.CARD_COUNT;
  var x0 = tw - L.mw - 12 * L.u, x1 = 30 * L.u, step = n > 1 ? Math.min(L.mw * 0.66, (x0 - x1) / (n - 1)) : 0;
  return { x: x0 - k * step, y: (th - L.mh) / 2 };
}
function layoutCards() {
  var i, c, p;
  if (!G.cards) return;
  for (i = 0; i < G.cards.length; i++) {
    c = G.cards[i];
    if (c.el && !c.taken) { p = slotPos(c.slot); c.el.style.left = p.x + 'px'; c.el.style.top = p.y + 'px'; }
    if (c.mini) { p = miniPos(c.order); c.mini.style.left = p.x + 'px'; c.mini.style.top = p.y + 'px'; }
  }
}
function showScreen(el, on) {
  if (on) { el.classList.add('gk-on'); retrigger(el, 'gk-fadein'); }
  else { el.classList.remove('gk-on'); el.classList.remove('gk-fadein'); }
}
// 舞台の左上を原点にした、要素の位置
function relRect(el) {
  var a = el.getBoundingClientRect(), b = APP.stage.getBoundingClientRect();
  return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, cx: a.left - b.left + a.width / 2, cy: a.top - b.top + a.height / 2 };
}

/* ============================================================
   ゲームの進行（配る → 合図 → 30秒 → 終了 → 結果）と、スコアの送信
   ============================================================ */
var G = { state: 'start', sent: false };

/* ★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★
   スコアをすごろく側へ渡す処理は、この関数1つだけです。
   送り方を変えたいときは、ここだけを直してください。
   ・score は「お年玉の金額」（円・0以上の整数）
   ・1回のプレイで1回しか送りません（二重送信の防止つき）
   ・送り方は、ひろさんから教わった方法です：
       window.parent.postMessage({ type: 'gameOver', score: score }, '*');
     （親の画面＝すごろくへ、「種類：gameOver」「スコア：金額」のメッセージを送る）
   ・送るタイミングは、結果画面の「おしまい」ボタンを押したとき。
     （結果と読み札の一覧を見てもらうため。ひろさん了承済み）
     設定欄の SEND_TIMING を 'timeup' にすると、終了の瞬間に送る形へ戻せます。
   ・type / gameOver / score の名前は、いちばん上の設定欄（CONFIG）で変えられます
   ★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★ */
function sendScore(score) {
  if (G.sent) return;            // 二重送信しない
  G.sent = true;
  score = Math.max(0, Math.round(score));
  var msg = {};
  msg[CONFIG.MSG_TYPE_KEY] = CONFIG.MSG_TYPE_VALUE;
  msg[CONFIG.MSG_SCORE_KEY] = score;

  // 1) 親の画面（すごろく）へメッセージ　← ひろさん指定の送り方
  try { if (W.parent && W.parent !== W) W.parent.postMessage(msg, '*'); } catch (e1) { }

  // 2) 同じ画面の中へ合図（確認用ページ ?debug=1 の表示に使うだけ。すごろくには届きません）
  try {
    var ev;
    if (typeof W.CustomEvent === 'function') ev = new CustomEvent(CONFIG.EVENT_NAME, { detail: msg });
    else { ev = D.createEvent('CustomEvent'); ev.initCustomEvent(CONFIG.EVENT_NAME, false, false, msg); }
    W.dispatchEvent(ev);
  } catch (e2) { }

  // 3) 設定欄の CALLBACK_NAMES に名前があるときだけ、すごろく側の関数を呼ぶ（いまは空なので何もしません）
  try {
    var targets = [W], names = CONFIG.CALLBACK_NAMES || [], i, j, fn;
    try { if (W.parent && W.parent !== W) targets.push(W.parent); } catch (e3) { }
    for (i = 0; i < names.length; i++) for (j = 0; j < targets.length; j++) {
      fn = null;
      try { fn = targets[j][names[i]]; } catch (e4) { fn = null; }
      if (typeof fn === 'function') { fn.call(targets[j], score); return; }
    }
  } catch (e5) { }
}

/* ---- 時計（実時間。アプリが裏に回っている間だけ止める）---- */
function gt() { return (G.hiddenAt || now()) - G.t0 - G.paused; }
function onVisibility() {
  if (D.hidden) { if (!G.hiddenAt) G.hiddenAt = now(); }
  else if (G.hiddenAt) { G.paused += now() - G.hiddenAt; G.hiddenAt = 0; kick(); }
}
function gameNeedsLoop() { return G.state === 'playing'; }

/* ---- スタート：札を選んで配る ---- */
function startGame() {
  if (G.state !== 'start') return;
  G.state = 'deal';
  auInit(); SFX.btn();
  var N = Math.min(CONFIG.CARD_COUNT, CARDS.length), idx = [], i, parts;
  for (i = 0; i < CARDS.length; i++) idx.push(i);
  shuffle(idx);
  G.cards = [];
  for (i = 0; i < N; i++) {
    parts = CARDS[idx[i]][1].split('／');
    G.cards.push({ kana: CARDS[idx[i]][0], l1: parts[0], l2: parts[1] || '', slot: i, taken: false, el: null, mini: null, order: -1 });
  }
  G.N = N; G.slots = G.cards.slice();
  G.queue = shuffle(G.cards.slice());   // 読む順番
  G.qi = 0; G.cur = null; G.waiting = true; G.nextAt = -1;
  G.taken = 0; G.score = 0; G.cardPts = 0; G.fastPts = 0; G.fast1 = 0; G.fast2 = 0; G.misses = 0; G.penalty = 0; G.combo = 0;
  G.lockUntil = 0; G.lastSec = -1; G.takenList = [];
  G.t0 = now(); G.paused = 0; G.hiddenAt = 0;

  APP.scrStart.classList.add('gk-fadeout');
  setTimeout(function () { showScreen(APP.scrStart, false); }, 200);
  showScreen(APP.scrPlay, true);
  APP.stage.classList.add('gk-inplay');
  layout();
  APP.leftN.textContent = String(N); APP.timeN.textContent = String(CONFIG.TIME_LIMIT_SEC); odoSet(0);
  APP.yomiIn.innerHTML = '';

  // 札を1枚ずつ、すばやく配る
  var L = APP.L, tw = APP.tatami.clientWidth, th = APP.tatami.clientHeight;
  for (i = 0; i < N; i++) (function (c, k) {
    var el = c.el = makeCard(c), p = slotPos(c.slot);
    el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; el.style.opacity = '0';
    APP.tatami.insertBefore(el, APP.lockv);
    var dx = tw / 2 - L.cw / 2 - p.x + (Math.random() - .5) * 30, dy = th + 90 * L.u - p.y, r0 = (Math.random() - .5) * 110;
    tween(250, function (q) {
      var e = EASE.out3(q), s = 1 + .16 * (1 - e);
      el.style.opacity = '1';
      el.style.transform = q >= 1 ? '' : 'translate3d(' + (dx * (1 - e)).toFixed(1) + 'px,' + (dy * (1 - e)).toFixed(1) + 'px,0) rotate(' + (r0 * (1 - e)).toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
    }, null, 110 + k * 40);
    if (k % 2 === 0) setTimeout(SFX.deal, 110 + k * 40);
  })(G.cards[i], i);

  // 「よーい」「はじめ！」
  setTimeout(function () { showCue(TXT.ready, 'gk-a'); SFX.clap(0.7); }, 160);
  // 「はじめ！」の合図が出た瞬間から、30秒を数えはじめる
  setTimeout(function () { showCue(TXT.go, 'gk-b'); SFX.clap(1); beginPlay(); }, 950);
}
function showCue(txt, cls) {
  APP.cue.textContent = txt;
  APP.cue.className = 'gk-cue';
  void APP.cue.offsetWidth;
  APP.cue.className = 'gk-cue ' + cls;
}
function beginPlay() {
  G.state = 'playing';
  G.t0 = now(); G.paused = 0; G.hiddenAt = D.hidden ? now() : 0;
  showYomi();
  kick();
}

/* ---- 読み札 ---- */
function showYomi() {
  var c = G.cur = G.queue[G.qi], y = APP.yomiIn;
  y.innerHTML = yomiHTML(c);            // 文章は一度にぱっと出す
  y.style.fontSize = yomiSize(c) + 'px';
  y.className = 'gk-yomi-in'; void y.offsetWidth; y.className = 'gk-yomi-in gk-yin';
  G.yomiAt = gt(); G.waiting = false; G.nextAt = -1; G.hinted = false;
  SFX.ton();
}

/* ---- 毎フレーム：時計・残り時間・次の読み札 ---- */
function gameTick() {
  if (G.state !== 'playing' || G.hiddenAt) return;
  var t = gt(), lim = CONFIG.TIME_LIMIT_SEC * 1000, rem = lim - t;
  if (rem <= 0) {
    APP.gauge.style.transform = 'scaleX(0)'; APP.timeN.textContent = '0';
    endGame('time'); return;
  }
  APP.gauge.style.transform = 'scaleX(' + (rem / lim).toFixed(4) + ')';
  var sec = Math.ceil(rem / 1000);
  if (sec !== G.lastSec) {
    G.lastSec = sec; APP.timeN.textContent = String(sec);
    if (sec <= 5) { APP.hud.classList.add('gk-warn'); SFX.clap(0.6); }  // 残り5秒：赤く脈打つ＋拍子木
  }
  if (G.waiting && G.nextAt >= 0 && t >= G.nextAt) showYomi();
  // ヒント：しばらく見つからないときは、正解の札がやさしく光る
  if (!G.waiting && !G.hinted && G.cur && G.cur.el && CONFIG.HINT_AFTER_SEC > 0 && t - G.yomiAt >= CONFIG.HINT_AFTER_SEC * 1000) {
    G.hinted = true; G.cur.el.classList.add('gk-hint');
  }
}

/* ---- タップ：指が触れた瞬間に判定 ---- */
function onPlayDown(e) {
  if (G.state !== 'playing') return;
  if (e.preventDefault && e.cancelable !== false) e.preventDefault();
  var r = APP.tatami.getBoundingClientRect(), L = APP.L, x = e.clientX - r.left, y = e.clientY - r.top, ext = L.heri + 5;
  if (x < -ext || y < -ext || x > r.width + ext || y > r.height + ext) return;
  // 当たり判定は見た目より少し広め（札のすきま・ふちも、いちばん近い札として数える）
  var col = clamp(Math.floor((x - L.pad + L.gap / 2) / (L.cw + L.gap)), 0, L.cols - 1);
  var row = clamp(Math.floor((y - L.pad + L.gap / 2) / (L.ch + L.gap)), 0, L.rows - 1);
  var card = G.slots[row * L.cols + col];
  if (!card || card.taken) return;
  if (G.waiting) return;                // 札が飛んでいる最中の連打は、お手つきにしない
  var t = gt();
  if (t < G.lockUntil) return;          // お手つき直後は操作できない
  if (card === G.cur) takeCard(card, t); else missCard(card, t);
}

function popText(x, y, main, sub, neg) {
  var p = h('div', 'gk-pop' + (neg ? ' gk-neg' : ''), APP.stage, main);
  if (sub) h('small', '', p, sub);
  p.style.left = clamp(x, 64 * APP.L.u, APP.L.sw - 64 * APP.L.u) + 'px'; p.style.top = y + 'px';
  setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 820);
}

/* ---- 正解 ---- */
function takeCard(card, t) {
  var dt = (t - G.yomiAt) / 1000, bonus = 0, L = APP.L, u = L.u;
  if (dt <= CONFIG.FAST_1_SEC) { bonus = CONFIG.FAST_1_POINT; G.fast1++; }
  else if (dt <= CONFIG.FAST_2_SEC) { bonus = CONFIG.FAST_2_POINT; G.fast2++; }
  card.taken = true; card.order = G.taken; G.taken++;
  G.cardPts += CONFIG.POINT_PER_CARD; G.fastPts += bonus; G.score += CONFIG.POINT_PER_CARD + bonus;
  G.combo++; G.takenList.push(card);
  SFX.hit(G.combo - 1, bonus > 0);

  odoSet(G.score); retrigger(APP.odo, 'gk-bump');
  APP.leftN.textContent = String(G.N - G.taken); retrigger(APP.left, 'gk-bump');

  var el = card.el, rc = relRect(el);
  // たたいた衝撃の輪・墨のしぶき・浮かぶ金額
  var ring = h('div', 'gk-ring', APP.stage);
  ring.style.left = rc.cx + 'px'; ring.style.top = rc.cy + 'px';
  setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 380);
  fxInk(rc.cx, rc.cy, u);
  if (bonus > 0) fxGold(rc.cx, rc.cy, u, bonus >= CONFIG.FAST_1_POINT ? 26 : 12);
  popText(rc.cx, rc.cy, '+' + yen(CONFIG.POINT_PER_CARD), bonus > 0 ? TXT.fast + ' +' + bonus : '', false);
  if (G.combo >= 3) {
    var cb = h('div', 'gk-combo', APP.field, kansuji(G.combo) + TXT.combo);
    setTimeout(function () { if (cb.parentNode) cb.parentNode.removeChild(cb); }, 760);
  }

  // 札がふわっと浮いて、回転しながら「取った札の山」へ
  var tx, ty, sEnd, rEnd = (Math.random() - .5) * 12, fade = false;
  if (L.tray) {
    var tr = relRect(APP.tray), mp = miniPos(card.order);
    tx = tr.x + mp.x + L.mw / 2; ty = tr.y + mp.y + L.mh / 2; sEnd = L.mw / L.cw;
  } else {
    var lr = relRect(APP.left);
    tx = lr.cx; ty = lr.cy + 4 * u; sEnd = 0.2; fade = true;
  }
  var dx = tx - rc.cx, dy = ty - rc.cy, spin = (dx < 0 ? -1 : 1) * 360 + rEnd, lift = 46 * u;
  el.classList.remove('gk-hint'); el.classList.add('gk-hit'); el.classList.add('gk-fly');
  tween(470, function (q) {
    var ex = EASE.io(q), ey = EASE.in2(q), puff = 1 + .17 * Math.sin(Math.PI * Math.min(1, q / .42));
    var s = puff * lerp(1, sEnd, EASE.in3(q));
    el.style.transform = 'translate3d(' + (dx * ex).toFixed(1) + 'px,' + (dy * ey - lift * Math.sin(Math.PI * q)).toFixed(1) + 'px,0) rotate(' + (spin * EASE.out3(q)).toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
    if (fade && q > .72) el.style.opacity = String(Math.max(0, 1 - (q - .72) / .28));
  }, function () {
    if (el.parentNode) el.parentNode.removeChild(el);
    card.el = null;
    if (APP.L.tray) {
      var mn = card.mini = makeCard(card, 'gk-mini gk-land'), p = miniPos(card.order);
      mn.style.left = p.x + 'px'; mn.style.top = p.y + 'px'; mn.style.transform = 'rotate(' + rEnd.toFixed(1) + 'deg)';
      APP.tray.appendChild(mn);
    } else retrigger(APP.left, 'gk-bump');
  });

  // 次の読み札へ（待たせない）
  G.waiting = true;
  APP.yomiIn.className = 'gk-yomi-in gk-out';
  if (G.taken >= G.N) { G.cur = null; endGame('clear'); }
  else { G.qi++; G.nextAt = t + CONFIG.NEXT_CARD_DELAY_SEC * 1000; }
}

/* ---- お手つき ---- */
function missCard(card, t) {
  var d = Math.min(G.score, CONFIG.MISS_PENALTY); // 合計は0円より下にしない
  G.misses++; G.score -= d; G.penalty += d; G.combo = 0;
  G.lockUntil = t + CONFIG.MISS_LOCK_SEC * 1000;
  SFX.miss();
  retrigger(card.el, 'gk-shake');
  var st = h('div', 'gk-ote', card.el, TXT.miss);
  setTimeout(function () { if (st.parentNode) st.parentNode.removeChild(st); }, 520);
  retrigger(APP.flash, 'gk-go'); retrigger(APP.lockv, 'gk-go');
  odoSet(G.score); retrigger(APP.odo, 'gk-drop');
  if (d > 0) { var rc = relRect(card.el); popText(rc.cx, rc.y + rc.h * .2, '−' + yen(d), '', true); }
}

/* ---- 終了 ---- */
function calcResult() {
  var all = G.taken >= G.N ? CONFIG.BONUS_ALL_CLEAR : 0;
  var nm = (G.misses === 0 && G.taken >= CONFIG.NO_MISS_MIN_CARDS) ? CONFIG.BONUS_NO_MISS : 0;
  var total = Math.max(0, Math.round(G.score + all + nm)), i, title = '';
  for (i = 0; i < CONFIG.TITLES.length; i++) if (total >= CONFIG.TITLES[i].min) { title = CONFIG.TITLES[i].name; break; }
  var missed = [];
  for (i = 0; i < G.cards.length; i++) if (!G.cards[i].taken) missed.push(G.cards[i]);
  return { total: total, taken: G.taken, cardPts: G.cardPts, fastPts: G.fastPts, fast1: G.fast1, fast2: G.fast2, all: all, noMiss: nm, misses: G.misses, penalty: G.penalty, title: title, takenList: G.takenList.slice(), missed: missed };
}
function endGame(reason) {
  if (G.state !== 'playing') return;
  G.state = 'ended';
  var res = G.result = calcResult(), clear = reason === 'clear', u = APP.L.u;
  if (G.cur && G.cur.el) G.cur.el.classList.remove('gk-hint');
  if (CONFIG.SEND_TIMING === 'timeup') sendScore(res.total);  // 設定を 'timeup' にしたときだけ、終了の瞬間に送信
  APP.hud.classList.remove('gk-warn');
  setTimeout(function () {
    APP.veil.classList.add('gk-on');
    APP.cue.className = 'gk-cue';
    if (clear) { APP.allc.style.display = ''; retrigger(APP.allc, 'gk-go'); fxConfetti(90, true, u); } // 全札制覇：金色の紙吹雪
    APP.stop.style.display = ''; retrigger(APP.stop, 'gk-go');
    SFX.end();
    setTimeout(function () { retrigger(APP.scrPlay, 'gk-quake'); }, 130);
    setTimeout(showResult, clear ? 1750 : 1350);
  }, clear ? 380 : 0);
}

/* ---- 結果画面 ---- */
function showResult() {
  var res = G.result, s = APP.scrRes, i, u = APP.L.u;
  G.state = 'result';
  s.innerHTML = '';
  var sc = APP.resScroll = h('div', 'gk-res-sc', s);

  var by = h('div', 'gk-byobu gk-goldbg', sc);
  h('div', 'gk-by-h', by, TXT.resHead);
  var num = h('div', 'gk-by-n', by), numT = h('span', '', num, '0');
  h('small', '', num, TXT.en);
  var bt = h('div', 'gk-by-t', by);
  h('span', 'gk-rank-l', bt, TXT.title);
  var rank = h('div', 'gk-hanko gk-rank gk-kasure2', bt, res.title);

  var pp = h('div', 'gk-paper gk-washi', sc), rows = [];
  h('div', 'gk-paper-h gk-fude', pp, TXT.resBreak);
  function row(label, detail, amount, minus) {
    var r = h('div', 'gk-row' + (amount === 0 ? ' gk-zero' : '') + (minus && amount ? ' gk-minus' : ''), pp);
    h('b', '', r, label); h('i', '', r, detail);
    h('s', '', r, (minus && amount ? '−' : '') + yen(amount) + TXT.en);
    rows.push(r);
  }
  row(TXT.rowCards, res.taken + TXT.mai + ' × ' + yen(CONFIG.POINT_PER_CARD), res.cardPts);
  row(TXT.rowFast, (res.fast1 + res.fast2) + TXT.kai, res.fastPts);
  row(TXT.rowAll, res.all ? '達成！' : '—', res.all);
  row(TXT.rowNoMiss, res.noMiss ? '達成！' : '—', res.noMiss);
  row(TXT.rowMiss, res.misses + TXT.kai, res.penalty, true);

  var lp = h('div', 'gk-paper gk-washi', sc);
  h('div', 'gk-paper-h gk-fude', lp, TXT.listTaken + '（' + res.taken + TXT.mai + '）');
  function item(parent, c) {
    var li = h('div', 'gk-li', parent);
    li.appendChild(makeCard(c, 'gk-li-c'));
    h('div', 'gk-li-t', li).innerHTML = yomiHTML(c);
  }
  if (!res.takenList.length) h('div', 'gk-none', lp, TXT.listNone);
  for (i = 0; i < res.takenList.length; i++) item(lp, res.takenList[i]);
  if (res.missed.length) {
    h('div', 'gk-sep', lp, TXT.listMissed + '（' + res.missed.length + TXT.mai + '）');
    var ms = h('div', 'gk-missed', lp);
    for (i = 0; i < res.missed.length; i++) item(ms, res.missed[i]);
  }

  var ft = h('div', 'gk-foot', s), btn = makeButton('gk-btn-end', TXT.done, ft);
  btn.addEventListener('click', function () {
    if (btn._off) return;
    btn._off = true;
    SFX.btn();
    sendScore(res.total);   // 「おしまい」を押したときに送信（1回だけ。2度押しても二重には送らない）
    btn._in.textContent = TXT.thanks;
    btn.className = 'gk-btn gk-btn-end gk-done';
  });

  APP.veil.classList.remove('gk-on');
  APP.stop.style.display = 'none'; APP.allc.style.display = 'none';
  showScreen(APP.scrPlay, false);
  showScreen(s, true);
  APP.stage.classList.remove('gk-inplay');
  APP.snd.classList.add('gk-low');
  fxClear();

  // 内訳を順に出す
  for (i = 0; i < rows.length; i++) (function (r, k) { setTimeout(function () { r.classList.add('gk-go'); }, 250 + k * 90); })(rows[i], i);
  // お年玉の数字が 0 から駆け上がる（小銭の音）
  var total = res.total, dur = total > 0 ? 450 + 750 * Math.min(1, total / 10000) : 1, lastCoin = 0, shown = -1;
  setTimeout(function () {
    tween(dur, function (q) {
      var v = Math.round(total * EASE.out3(q) / 10) * 10, n = now();
      if (q >= 1) v = total;
      if (v !== shown) {
        shown = v; numT.textContent = yen(v);
        if (n - lastCoin > 72 && q < 1) { lastCoin = n; SFX.coin(); }
      }
    }, function () {
      numT.textContent = yen(total);
      setTimeout(function () {         // 称号の判子「ドン」
        rank.classList.add('gk-go'); SFX.stamp();
        setTimeout(function () { retrigger(by, 'gk-quake'); }, 110);
        if (total >= CONFIG.CONFETTI_SCORE) setTimeout(function () { fxConfetti(110, false, u); SFX.gliss(); }, 420);
        if (total >= CONFIG.PERFECT_SCORE) setTimeout(function () { by.classList.add('gk-shine'); }, 420);
      }, 200);
    });
  }, 320);
}

/* ============================================================
   起動：game.js を script タグで読み込むだけで、ここから画面が現れる
   ============================================================ */
// フォント（読み込めなくても、端末の明朝体・ゴシック体でそのまま遊べる）
function loadFonts() {
  if (!CONFIG.USE_WEB_FONT) return;
  try {
    var seen = {}, chars = '', i, k;
    var feed = function (s) { s = String(s); for (var j = 0; j < s.length; j++) { var ch = s.charAt(j); if (!seen[ch] && ch !== ' ' && ch !== '／') { seen[ch] = 1; chars += ch; } } };
    for (i = 0; i < CARDS.length; i++) { feed(CARDS[i][0]); feed(CARDS[i][1]); }
    for (k in TXT) if (TXT.hasOwnProperty(k)) feed(TXT[k] instanceof Array ? TXT[k].join('') : TXT[k]);
    for (i = 0; i < CONFIG.TITLES.length; i++) feed(CONFIG.TITLES[i].name);
    feed(CONFIG.TITLE_TOP + CONFIG.TITLE_CARDS + CONFIG.SUBTITLE + CONFIG.AUTHOR);
    feed('0123456789,+−-×—！？（）達成' + KANSUJI.join(''));
    var pre = D.createElement('link'); pre.rel = 'preconnect'; pre.href = 'https://fonts.gstatic.com'; pre.crossOrigin = 'anonymous';
    var ln = D.createElement('link'); ln.rel = 'stylesheet';
    ln.href = 'https://fonts.googleapis.com/css2?family=Yuji+Syuku&family=Zen+Maru+Gothic:wght@500;700&display=swap&text=' + encodeURIComponent(chars);
    (D.head || D.documentElement).appendChild(pre);
    (D.head || D.documentElement).appendChild(ln);
    var refit = function () { APP.fitCache = null; APP.L.ver = (APP.L.ver || 0) + 1; layout(); };
    if (D.fonts && D.fonts.addEventListener) D.fonts.addEventListener('loadingdone', refit);
    setTimeout(refit, 1500); setTimeout(refit, 4000);
  } catch (e) { }
}

function boot() {
  var root = D.getElementById('gk-root');
  if (root && root.getAttribute('data-gk-on')) return;   // 二重に読み込まれても1つだけ
  if (!root) {   // 入れ物が無ければ、画面いっぱいの入れ物を自分で作る
    root = D.createElement('div'); root.id = 'gk-root';
    root.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;';
    D.body.appendChild(root);
  } else {
    try { if (W.getComputedStyle(root).position === 'static') root.style.position = 'relative'; } catch (e) { }
    if (root.clientWidth < 200 || root.clientHeight < 200) {
      root.style.position = 'fixed'; root.style.left = '0'; root.style.top = '0'; root.style.right = '0'; root.style.bottom = '0';
    }
  }
  root.setAttribute('data-gk-on', '1');

  texBuild();
  buildApp(root);
  layout();
  loadFonts();
  auPrecompute();

  var app = APP.app;
  // 大きさが変わったら計算し直す
  W.addEventListener('resize', layout);
  W.addEventListener('orientationchange', function () { setTimeout(layout, 250); });
  if (W.ResizeObserver) { try { new ResizeObserver(function () { layout(); }).observe(app); } catch (e) { } }
  D.addEventListener('visibilitychange', onVisibility);

  // スタート（音は、最初に画面へ触れたあとでしか鳴らせないので、ここで準備する）
  APP.btnStart.addEventListener('click', startGame);
  var unlock = function () { if (AU.ctx) auResume(); };
  app.addEventListener('touchend', unlock); app.addEventListener('pointerup', unlock); app.addEventListener('click', unlock);

  // タップは指が触れた瞬間に
  onDown(APP.scrPlay, onPlayDown);

  // 拡大・スクロール・引っぱって更新を止める（結果の一覧だけは縦にスクロールできる）
  var ty0 = 0;
  app.addEventListener('touchstart', function (e) { if (e.touches.length === 1) ty0 = e.touches[0].clientY; }, { passive: true });
  app.addEventListener('touchmove', function (e) {
    var sc = APP.resScroll, t = e.target, inside = false;
    while (sc && t && t !== app) { if (t === sc) { inside = true; break; } t = t.parentNode; }
    if (inside && e.touches.length === 1) {
      var dy = e.touches[0].clientY - ty0, atTop = sc.scrollTop <= 0, atEnd = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1;
      if (!((atTop && dy > 0) || (atEnd && dy < 0))) return;   // 一覧の中は、端に着くまでは普通にスクロール
    }
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  var stop = function (e) { if (e.cancelable !== false) e.preventDefault(); };
  app.addEventListener('gesturestart', stop);
  app.addEventListener('dblclick', stop);
  app.addEventListener('contextmenu', stop);
  app.addEventListener('selectstart', stop);
  app.addEventListener('dragstart', stop);
}

if (D.body) boot(); else D.addEventListener('DOMContentLoaded', boot);

})();
