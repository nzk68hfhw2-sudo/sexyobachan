// =============================================================================
// Orders (sample / vague / omakase), sample illustration, analysis & scoring,
// result screen, order practice mode
// =============================================================================
CSS_TEXT += '\n' + [
  '.pp-res{display:flex;gap:10px;justify-content:center;align-items:flex-start;}',
  '.pp-res>div{flex:1;max-width:46%;text-align:center;font:700 11px ' + STYLE.fontUI + ';color:#8a5a68;}',
  '.pp-res canvas,.pp-res img{width:100%;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.2);background:#f9dde3;}',
  '.pp-big{font:900 26px ' + STYLE.fontNum + ';color:#c9637e;text-align:center;}',
  '.pp-cmt{font:500 14px ' + STYLE.fontHand + ';color:#5b3a44;text-align:center;margin:6px 0;}',
  '.pp-timer{position:absolute;right:16px;padding:4px 10px;border-radius:12px;background:rgba(255,250,243,.9);font:700 14px ' + STYLE.fontNum + ';color:#c9637e;pointer-events:none;}'
].join('\n');

var TAG_NAMES = { pink: 'ピンク系', pastel: 'パステル', dark: 'ダーク', nude: 'ヌーディ', red: '赤系', green: 'グリーン', blue: 'ブルー', purple: 'パープル', white: 'ホワイト', glitter: 'キラキラ', matte: 'マット', parts: 'パーツ', mirror: 'ミラー', french: 'フレンチ', art: 'アート', simple: 'シンプル', accent: '1本だけアクセント' };
// order: { type, text, base, accent, accentFi, art:[...], tags:[...], prefs:[...], shape, len }
function randomSampleOrder(R) {
  R = R || Math.random;
  var cols = POLISH.filter(function (p) { return !p.pack && p.type === 'cream'; });
  var base = cols[Math.floor(R() * cols.length)].hex, acc = cols[Math.floor(R() * cols.length)].hex;
  var arts = [[], ['glitter'], ['french'], ['parts'], ['matte'], ['mirror'], ['glitter', 'parts']];
  var o = { type: 'sample', base: base, art: arts[Math.floor(R() * arts.length)], shape: pick(['round', 'oval', 'square', 'almond', 'squoval']), len: pick([1, 2, 3, 4]) };
  if (R() < 0.5) { o.accent = acc; o.accentFi = [3]; }
  o.text = '見本の写真どおりに';
  return o;
}
function orderSummary(o) {
  if (o.type === 'sample') return o.text || '見本どおりに';
  if (o.type === 'vague') return o.tags.map(function (t) { return TAG_NAMES[t]; }).join('・');
  return 'おまかせ（会話にヒント）';
}
// 2D illustration of the sample design (5 nails on a soft hand silhouette)
function drawSample(o, size) {
  size = size || 256; var c = mkCanvas(size, size), g = c.getContext('2d'), s = size / 256;
  g.fillStyle = '#fbe9ee'; g.fillRect(0, 0, size, size);
  g.save(); g.scale(s, s);
  g.fillStyle = '#efc2a6';
  var fx = [40, 82, 128, 174, 214], fy = [150, 70, 54, 66, 100], fw = [34, 30, 32, 30, 26];
  g.beginPath(); g.ellipse(128, 236, 96, 60, 0, 0, TAU); g.fill();
  fx.forEach(function (x, i) { g.save(); g.translate(x, fy[i]); g.rotate((i - 2) * 0.12 + (i === 0 ? -0.5 : 0)); roundRect(g, -fw[i] / 2, 0, fw[i], 200, fw[i] / 2); g.fill(); g.restore(); });
  fx.forEach(function (x, i) {
    var col = o.accentFi && o.accentFi.indexOf(i) >= 0 && o.accent ? o.accent : o.base;
    g.save(); g.translate(x, fy[i]); g.rotate((i - 2) * 0.12 + (i === 0 ? -0.5 : 0));
    var w = fw[i] * 0.72, h = 30 + (o.len || 2) * 4, y0 = 4 - (o.len || 2) * 4;
    g.beginPath();
    if (o.shape === 'square') roundRect(g, -w / 2, y0, w, h, 3);
    else if (o.shape === 'almond' || o.shape === 'point') { g.moveTo(-w / 2, y0 + h); g.lineTo(-w / 2, y0 + h * 0.45); g.quadraticCurveTo(-w / 2, y0, 0, y0 - 6); g.quadraticCurveTo(w / 2, y0, w / 2, y0 + h * 0.45); g.lineTo(w / 2, y0 + h); g.closePath(); }
    else roundRect(g, -w / 2, y0, w, h, w / 2);
    g.fillStyle = col; g.fill();
    g.save(); g.clip();
    if (o.art.indexOf('french') >= 0) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, y0 - 2, w * 0.7, h * 0.32, 0, 0, TAU); g.fill(); }
    if (o.art.indexOf('glitter') >= 0) { for (var k = 0; k < 26; k++) { g.fillStyle = ['#fff', '#ffe9a8', '#ffd0e0'][k % 3]; g.fillRect(-w / 2 + ((k * 37) % 100) / 100 * w, y0 + ((k * 61) % 100) / 100 * h, 1.6, 1.6); } }
    if (o.art.indexOf('mirror') >= 0) { var gr = g.createLinearGradient(-w / 2, y0, w / 2, y0 + h); gr.addColorStop(0, 'rgba(255,255,255,.1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = gr; g.fillRect(-w, y0, w * 2, h); }
    if (o.art.indexOf('matte') < 0) { g.fillStyle = 'rgba(255,255,255,.55)'; roundRect(g, -w * 0.3, y0 + 4, w * 0.16, h * 0.55, 3); g.fill(); }
    g.restore();
    if (o.art.indexOf('parts') >= 0 && (i === 2 || i === 3 || !o.accentFi)) { var pg = g.createRadialGradient(-2, y0 + h * 0.62 - 2, 1, 0, y0 + h * 0.62, 5); pg.addColorStop(0, '#fff'); pg.addColorStop(1, '#e9e2ef'); g.fillStyle = pg; g.beginPath(); g.arc(0, y0 + h * 0.62, 4.5, 0, TAU); g.fill(); }
    g.restore();
  });
  g.restore();
  return c;
}
// ---- analysis ----------------------------------------------------------------------------
function analyzeNail(n) {
  var W = n.W, H = n.H, d = n.gCol.getImageData(0, 0, W, H).data, m = n.maskData, fx = n.fxD, cov = n.covD;
  var inside = 0, covered = 0, over = 0, r = 0, g = 0, b = 0, wsum = 0, glit = 0, chrome = 0, top = 0, tipR = 0, tipG = 0, tipB = 0, tipW = 0;
  var tipY = (n.vZb - 0.02) * H;
  for (var y = 0; y < H; y += 2) for (var x = 0; x < W; x += 2) {
    var i = (x + y * W) * 4, a = d[i + 3], mk = m[i + 3];
    if (mk > 128) {
      inside++; if (a > 170) covered++;
      var w = a / 255; r += d[i] * w; g += d[i + 1] * w; b += d[i + 2] * w; wsum += w;
      if (y < tipY) { tipR += d[i] * w; tipG += d[i + 1] * w; tipB += d[i + 2] * w; tipW += w; }
      var j = ndi(n, x, y); glit += fx[j + 1]; chrome += fx[j + 2]; top += cov[j + 1] + cov[j + 2];
    } else if (a > 90 && mk < 10) over++;
  }
  inside = Math.max(1, inside);
  var avg = wsum > 0 ? [r / wsum, g / wsum, b / wsum] : [240, 200, 190];
  var tip = tipW > 2 ? [tipR / tipW, tipG / tipW, tipB / tipW] : avg;
  return { cover: covered / inside, over: over / inside, avg: avg, hex: rgbToHex(avg[0], avg[1], avg[2]), tipDiff: labDist(rgbToLab.apply(null, tip), rgbToLab.apply(null, avg)), glit: glit / inside / 255, chrome: chrome / inside / 255, top: top / inside / 255, matte: n.p.topType === 'matte', parts: (n.parts || []).length, cured: !n.p.wet, bubbles: n.bubbles || 0, shape: n.shape.type, len: n.shape.len * 1000, cuticle: n.p.cuticle };
}
function colorTags(hex) {
  var c = hexToRgb(hex), h = rgbToHsl(c[0], c[1], c[2]), t = [];
  var hue = h[0] * 360, sat = h[1], li = h[2];
  if (li > 0.82 && sat < 0.25) t.push('white');
  if (li < 0.3) t.push('dark');
  if (li > 0.7 && sat > 0.2) t.push('pastel');
  if (sat < 0.45 && li > 0.55 && (hue < 40 || hue > 340)) t.push('nude');
  if ((hue > 320 || hue < 15) && sat > 0.3 && li > 0.45) t.push('pink');
  if ((hue > 345 || hue < 12) && sat > 0.45 && li <= 0.55) t.push('red');
  if (hue > 80 && hue < 170 && sat > 0.15) t.push('green');
  if (hue > 180 && hue < 250 && sat > 0.15) t.push('blue');
  if (hue > 250 && hue < 320 && sat > 0.12) t.push('purple');
  return t;
}
function scoreWork(nails, o, timeSec, skip) {
  var A = nails.filter(function (n, i) { return !(skip && skip.indexOf(i) >= 0); }).map(analyzeNail);
  var neat = 0, match = 0, finish = 0, notes = [];
  A.forEach(function (a, i) {
    var nz = clamp(a.cover * 1.1, 0, 1) * 0.55 + clamp(1 - a.over * 6, 0, 1) * 0.25 + (a.cured ? 0.1 : 0) + (a.bubbles ? 0 : 0.05) + (a.cuticle < 0.4 ? 0.05 : 0);
    neat += nz;
    var want = o.base, isAcc = o.accentFi && o.accentFi.indexOf(i) >= 0;
    if (isAcc && o.accent) want = o.accent;
    var mt = 0.5;
    if (want) { var dd = labDist(rgbToLab.apply(null, a.avg), rgbToLab.apply(null, hexToRgb(want))); mt = clamp(1 - (dd - 8) / 45, 0, 1); }
    if (o.tags || o.prefs) {
      var tg = colorTags(a.hex), list = (o.tags || []).concat(o.prefs || []), hit = 0, tot = 0;
      list.forEach(function (t) { if (/^(pink|pastel|dark|nude|red|green|blue|purple|white)$/.test(t)) { tot++; if (tg.indexOf(t) >= 0) hit++; } });
      if (tot) mt = want ? (mt + hit / tot) / 2 : hit / tot;
    }
    match += mt;
  });
  var N = Math.max(1, A.length); neat /= N; match /= N;
  var art = o.art || [], wants = art.concat((o.tags || []).concat(o.prefs || []).filter(function (t) { return /^(glitter|matte|parts|mirror|french|art|simple|accent)$/.test(t); }));
  var has = { glitter: A.some(function (a) { return a.glit > 0.04; }), matte: A.some(function (a) { return a.matte; }), parts: A.some(function (a) { return a.parts > 0; }), mirror: A.some(function (a) { return a.chrome > 0.15; }), french: A.some(function (a) { return a.tipDiff > 18; }) };
  has.art = has.glitter || has.parts || has.mirror || has.french;
  has.simple = !has.parts && !has.mirror;
  var hexes = A.map(function (a) { return a.hex; }); has.accent = hexes.some(function (h) { return labDist(rgbToLab.apply(null, hexToRgb(h)), rgbToLab.apply(null, hexToRgb(hexes[0]))) > 25; });
  var fs = 0.6; if (wants.length) { var ok = 0; wants.forEach(function (w) { if (has[w]) ok++; else notes.push(w); }); fs = ok / wants.length; } else if (!has.art) fs = 0.75;
  if (o.noParts && has.parts) { fs *= 0.5; notes.push('noParts'); }
  finish = fs;
  var allTop = A.every(function (a) { return a.top > 0.25; }); if (!allTop) neat *= 0.92;
  var speed = clamp(1 - Math.max(0, timeSec - 150) / 200, 0.4, 1);
  var total = match * 0.45 + neat * 0.3 + finish * 0.17 + speed * 0.08;
  var stars = total > 0.86 ? 5 : total > 0.74 ? 4 : total > 0.58 ? 3 : total > 0.4 ? 2 : 1;
  return { total: total, stars: stars, match: match, neat: neat, finish: finish, speed: speed, A: A, missing: notes, painted: A.filter(function (a) { return a.cover > 0.3; }).length };
}
function reactionFor(sc) { return sc.stars >= 5 ? 'happy' : sc.stars >= 3 ? 'normal' : 'sad'; }
function scoreComment(sc, o) {
  if (sc.painted < sc.A.length * 0.6) return '途中みたい…？';
  if (sc.stars >= 5) return pick(['すっごくかわいい！ずっと見てられる！', 'イメージ以上です！また来ます！', '最高…！写真いっぱい撮っちゃう']);
  if (sc.neat < 0.6) return pick(['ちょっとはみ出てるかな…', 'ムラが少し気になるかも']);
  if (sc.match < 0.55) return pick(['思ってた色とちょっとちがうかも', 'もう少しイメージに近いとよかったな']);
  if (sc.missing.length) return 'あれ、' + (TAG_NAMES[sc.missing[0]] || '') + 'はなしなんですね';
  return pick(['かわいい！ありがとうございます', 'いい感じです♪', 'うん、きれい！']);
}
function starsHTML(n) { var s = ''; for (var i = 0; i < 5; i++) s += icon(i < n ? 'starf' : 'star'); return '<div class="pp-stars" style="color:#e8b24a">' + s + '</div>'; }
// result panel: sample vs work, stars, comment, tip
function showResult(o, sc, opts) {
  opts = opts || {};
  return new Promise(function (res) {
    var work = captureImage(360, 360, 0, Math.min(UIS.layout.W, UIS.layout.handBottom - UIS.layout.handTop));
    MUSIC.jingle(reactionFor(sc));
    modal(opts.title || '仕上がり', 'RESULT', function (b, api) {
      var r = el('div', 'pp-res', null, b);
      var a = el('div', null, null, r); if (o.type === 'sample') { a.appendChild(drawSample(o, 220)); el('div', null, '見本', a); } else { var tc = el('div', 'pp-paper', '<div class="pp-p" style="font-size:12px;margin:8px">' + esc(orderSummary(o)) + '</div>', a); el('div', null, 'オーダー', a); }
      var w = el('div', null, null, r); w.appendChild(work); el('div', null, 'あなたの作品', w);
      el('div', null, starsHTML(sc.stars), b);
      if (opts.comment) el('div', 'pp-cmt', '「' + esc(opts.comment) + '」', b);
      if (opts.tip != null) el('div', 'pp-big', '+ ¥' + opts.tip.toLocaleString(), b);
      var rr = el('div', 'pp-row', null, b);
      (opts.buttons || [{ label: 'つぎへ', icon: 'next' }]).forEach(function (bt, i) { btn(bt.label, bt.cls || '', function () { api.close(); res(i); }, bt.icon, rr); });
    }, { tapeCls: 'pink', scroll: true, reserve: 90 });
  });
}
// happy hand wave + customer face
function customerReact(kind) {
  var rig = GAME.rig, hand = GAME.hand; if (!rig) return Promise.resolve();
  setRigExpression(rig, kind === 'happy' ? { smile: 1, blush: 0.8, open: 0.75, mSmile: 1 } : kind === 'sad' ? { smile: 0, mSmile: -0.4, brow: -0.5 } : { smile: 0.5, mSmile: 0.6 });
  faceView();
  if (kind === 'happy' && hand) { var t = 0; var hook = function (dt) { t += dt; var w = Math.sin(t * 9) * 0.25; applyHandPose(hand, { curl: [-0.1 + w * 0.2, -0.05 + w, -0.05 + w * 0.8, -0.05 + w * 0.6, -0.08 + w * 0.4], spread: 0.8 }); if (t > 2.2) { _gameUpdateHooks.splice(_gameUpdateHooks.indexOf(hook), 1); applyHandPose(hand, HAND_REST_POSE); } }; _gameUpdateHooks.push(hook); }
  return wait(kind === 'happy' ? 2.4 : 1.6);
}

// ---- order practice --------------------------------------------------------------------------
function startPractice() {
  GAME.mode = 'practice'; resetFX();
  MUSIC.play('salon_b');
  var o = randomSampleOrder(), T = 180;
  var cust = { skin: pick(SKIN_TONES.slice(0, 6)), hair: pick(['bob', 'long', 'pony', 'bun']), hairCol: pick(['#3a2622', '#6a4a3a', '#2a2a30']), cloth: pick(['#f3dfe6', '#dfeef3', '#f6efd9']), lip: '#d9707e', iris: '#5a3a2a' };
  var timer = el('div', 'pp-timer', '', UIS.bands.top);
  var S = startSession({ mode: 'practice', hand: { skin: cust.skin, nailShape: 'round', nailLen: 1 }, cust: cust, order: o, onFinish: done, onTick: function () { var left = Math.max(0, T - Math.floor(SESSION.t)); timer.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); if (left <= 0 && !SESSION.finished) { SESSION.finished = true; done(SESSION); } } });
  timer.style.top = (UIS.layout.handTop + 8) + 'px'; timer.style.right = '70px';
  setOrderCard({ text: orderSummary(o), img: drawSample(o, 136) });
  UIS.orderTap = function () { fullSample(o); };
  setClock(0, 0, 0); UIS.bands.time.firstChild.textContent = 'PRACTICE';
  guideOnce().then(function () { mirurSay('見本どおりに仕上げてね！左上のカードで見本を見られるにゃ', 'tip', { dur: 4.5 }); });
  function done(S) {
    timer.remove(); overviewView(true); INPUT.locked = true;
    var sc = scoreWork(activeNails(), o, S.t);
    customerReact(reactionFor(sc)).then(function () {
      overviewView(true);
      after(0.4, function () {
        showResult(o, sc, { comment: scoreComment(sc, o), buttons: [{ label: 'タイトル', cls: 'cream', icon: 'home' }, { label: '撮影する', cls: 'mint', icon: 'camera' }, { label: 'もう一度', icon: 'rotate' }] }).then(function (i) {
          setOrderCard(null); INPUT.locked = false;
          if (i === 0) goTitle(); else if (i === 2) startPractice(); else openPhotoMode(null, { onDone: goTitle });
        });
      });
    });
  }
}
function fullSample(o) {
  modal('見本', 'SAMPLE', function (b, api) { var c = drawSample(o, 512); c.style.width = '100%'; c.style.borderRadius = '12px'; b.appendChild(c); el('div', 'pp-p', esc(orderSummary(o)), b); var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); }, 'close', r); }, { tapeCls: 'pink' });
}
