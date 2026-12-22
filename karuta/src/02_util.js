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
