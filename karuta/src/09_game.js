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
