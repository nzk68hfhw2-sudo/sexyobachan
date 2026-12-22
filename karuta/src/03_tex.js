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
