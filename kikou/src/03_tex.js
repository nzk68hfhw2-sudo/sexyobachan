// ---- procedural textures (canvas) ----------------------------------------------
var FONT_D = '"Dela Gothic One","Hiragino Sans","Yu Gothic","IPAGothic",sans-serif';
var FONT_R = '"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","IPAGothic",sans-serif';
var TEXCACHE = {};
function canvasTex(w, h, draw, repeat) {
  var c = document.createElement('canvas'); c.width = w; c.height = h;
  var g = c.getContext('2d'); draw(g, w, h);
  var t = new THREE.CanvasTexture(c);
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4; t.encoding = THREE.sRGBEncoding;
  return t;
}
function speckle(g, w, h, n, cols, s0, s1) {
  for (var i = 0; i < n; i++) {
    g.fillStyle = cols[i % cols.length]; var s = s0 + Math.random() * (s1 - s0);
    g.fillRect(Math.random() * w, Math.random() * h, s, s);
  }
}
function groundTex(kind) {
  if (TEXCACHE['g' + kind]) return TEXCACHE['g' + kind];
  var t = canvasTex(256, 256, function (g, w, h) {
    g.scale(2, 2); w = 128; h = 128;
    if (kind === 'asphalt') { g.fillStyle = '#5b5e66'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#676a73', '#50535b', '#6f727a', '#4a4d55'], 1, 2.5); }
    else if (kind === 'walk') { g.fillStyle = '#b9b4a8'; g.fillRect(0, 0, w, h); speckle(g, w, h, 400, ['#c3beb2', '#aea99d'], 1, 3); g.strokeStyle = '#9a958a'; g.lineWidth = 2; for (var i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }
    else if (kind === 'tile') { for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) { g.fillStyle = ((x + y) % 2) ? '#e6d3b0' : '#d9c39c'; g.fillRect(x * 32, y * 32, 32, 32); } speckle(g, w, h, 300, ['#ead9b8', '#cfb98f'], 1, 3); g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 1; for (var j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(j * 32, 0); g.lineTo(j * 32, h); g.moveTo(0, j * 32); g.lineTo(w, j * 32); g.stroke(); } }
    else if (kind === 'brick') { g.fillStyle = '#c98f6b'; g.fillRect(0, 0, w, h); for (var r = 0; r < 8; r++) for (var c2 = 0; c2 < 5; c2++) { g.fillStyle = ['#c98a66', '#d39a76', '#bd805d', '#cf9370'][(r * 3 + c2 * 5 + (r * c2) % 3) % 4]; g.fillRect(c2 * 32 - (r % 2) * 16 + 1, r * 16 + 1, 30, 14); } }
    else if (kind === 'grass') { g.fillStyle = '#6fb04c'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1300, ['#7abb55', '#63a343', '#82c45d', '#5c9a3e'], 1, 3); }
    else if (kind === 'dirt') { g.fillStyle = '#c9a877'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#d3b384', '#bd9c6c', '#c2a172'], 1, 3); }
    else if (kind === 'sand') { g.fillStyle = '#ead9a4'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#f1e2b3', '#dfcd95'], 1, 2); }
    else if (kind === 'stone') { g.fillStyle = '#a9aaa6'; g.fillRect(0, 0, w, h); speckle(g, w, h, 500, ['#b4b5b1', '#9c9d99'], 1, 3); g.strokeStyle = '#85867f'; g.lineWidth = 2; g.strokeRect(1, 1, 62, 126); g.strokeRect(65, -63, 62, 126); g.strokeRect(65, 65, 62, 126); }
    else if (kind === 'water') { g.fillStyle = '#4fb6e8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; for (var k = 0; k < 14; k++) { var x0 = Math.random() * w, y0 = Math.random() * h; g.beginPath(); g.arc(x0, y0, 5 + Math.random() * 9, 0.2, 2.2); g.stroke(); } }
  }, true);
  TEXCACHE['g' + kind] = t; return t;
}
// building wall: one floor (3m) x 4m with two windows
function wallTex(base, win, kind) {
  var key = 'w' + base + win + kind; if (TEXCACHE[key]) return TEXCACHE[key];
  var t = canvasTex(128, 96, function (g, w, h) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 150, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.05)'], 2, 5);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, h - 4, w, 4);
    for (var i = 0; i < 2; i++) {
      var x = 12 + i * 64, y = 20, ww = 40, hh = 46;
      if (kind === 1) { hh = 30; y = 28; }
      g.fillStyle = '#e9e6dd'; g.fillRect(x - 3, y - 3, ww + 6, hh + 6);
      var gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, win); gr.addColorStop(1, '#dff3ff');
      g.fillStyle = gr; g.fillRect(x, y, ww, hh);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + 4, y + hh); g.lineTo(x + 18, y); g.lineTo(x + 26, y); g.lineTo(x + 12, y + hh); g.fill();
      g.fillStyle = '#e9e6dd'; g.fillRect(x + ww / 2 - 1, y, 2, hh);
      if (kind === 2) { g.fillStyle = '#c9c4b8'; g.fillRect(x - 5, y + hh + 2, ww + 10, 8); for (var b = 0; b < 6; b++) g.fillRect(x - 4 + b * 9.5, y + hh - 12, 2, 14); }
    }
  }, true);
  TEXCACHE[key] = t; return t;
}
function fitText(g, text, maxW, size, font, bold) {
  var s = size; g.font = (bold ? '900 ' : '') + s + 'px ' + font;
  while (g.measureText(text).width > maxW && s > 8) { s -= 2; g.font = (bold ? '900 ' : '') + s + 'px ' + font; }
  return s;
}
// shop sign / poster. opts: {bg, fg, sub, border, vertical, w, h, icon}
function signTex(text, o) {
  o = o || {}; var W = o.w || 256, H = o.h || 64;
  return canvasTex(W, H, function (g, w, h) {
    g.fillStyle = o.bg || '#fff'; g.fillRect(0, 0, w, h);
    if (o.stripe) { g.fillStyle = o.stripe; for (var i = -h; i < w; i += 28) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + 14, h); g.lineTo(i + 14 + h, 0); g.lineTo(i + h, 0); g.fill(); } }
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = Math.max(4, h * 0.07); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); }
    g.fillStyle = o.fg || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (o.vertical) {
      var n = text.length, ch = Math.min((h - 16) / n, w * 0.8); g.font = '900 ' + ch * 0.92 + 'px ' + FONT_D;
      for (var k = 0; k < n; k++) g.fillText(text[k], w / 2, 8 + ch * (k + 0.5) + (h - 16 - ch * n) / 2);
    } else {
      var hasSub = !!o.sub, sz = fitText(g, text, w * 0.9, h * (hasSub ? 0.5 : 0.66), FONT_D, true);
      if (o.outline) { g.strokeStyle = o.outline; g.lineWidth = sz * 0.16; g.lineJoin = 'round'; g.strokeText(text, w / 2, h * (hasSub ? 0.4 : 0.53)); }
      g.fillText(text, w / 2, h * (hasSub ? 0.4 : 0.53));
      if (hasSub) { fitText(g, o.sub, w * 0.9, h * 0.22, FONT_R, true); g.fillStyle = o.subFg || o.fg || '#222'; g.fillText(o.sub, w / 2, h * 0.8); }
    }
  });
}
function vendTex(body, accent) {
  return canvasTex(128, 256, function (g, w, h) {
    g.fillStyle = body; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4f8fb'; g.fillRect(10, 14, w - 20, 120);
    var cols = ['#e33', '#2a6', '#27c', '#f90', '#a3c', '#111', '#fc0', '#0bb'];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) {
      g.fillStyle = cols[(r * 5 + c * 3) % cols.length]; g.fillRect(15 + c * 17, 20 + r * 39, 11, 24);
      g.fillStyle = '#fff'; g.fillRect(15 + c * 17, 27 + r * 39, 11, 5);
      g.fillStyle = (r + c) % 3 ? '#36c' : '#e33'; g.fillRect(16 + c * 17, 47 + r * 39, 9, 5);
    }
    g.fillStyle = accent; g.fillRect(10, 142, w - 20, 26);
    g.fillStyle = '#fff'; g.font = '900 16px ' + FONT_D; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('つめた〜い', w / 2, 156);
    g.fillStyle = '#222'; g.fillRect(82, 176, 30, 18); g.fillStyle = '#9f9'; g.fillRect(85, 179, 24, 6);
    g.fillStyle = '#111'; g.fillRect(22, 212, w - 44, 26); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(24, 214, w - 48, 8);
  });
}
// ---- faces -----------------------------------------------------------------------
// drawn on a 256x128 canvas wrapped around a sphere; the face centre is at u=0.25 (x=64)
function faceTex(skin, style, expr) {
  var key = 'f' + skin + '_' + style + '_' + expr; if (TEXCACHE[key]) return TEXCACHE[key];
  var t = canvasTex(256, 128, function (g, w, h) {
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    g.translate(64, 66); g.scale(1.28, 1.28); g.translate(-64, -66);
    var cx = 64, ey = 60, ex = 15;
    g.lineCap = 'round'; g.lineJoin = 'round';
    // cheeks
    if (style === 3 || style === 6 || expr === 'laugh') { g.fillStyle = 'rgba(255,90,90,.35)'; g.beginPath(); g.arc(cx - 22, ey + 14, 6, 0, TAU); g.arc(cx + 22, ey + 14, 6, 0, TAU); g.fill(); }
    if (style === 4) { g.strokeStyle = 'rgba(90,50,30,.45)'; g.lineWidth = 1.5; for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(cx - 14, ey - 22 + i * 4); g.quadraticCurveTo(cx, ey - 24 + i * 4, cx + 14, ey - 22 + i * 4); g.stroke(); } }
    // eyes
    g.fillStyle = '#1b1b1f'; g.strokeStyle = '#1b1b1f'; g.lineWidth = 3;
    function eye(x, y, kind) {
      if (kind === 'dot') { g.beginPath(); g.arc(x, y, 3.6, 0, TAU); g.fill(); }
      else if (kind === 'wide') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 7.5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1b1b1f'; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); }
      else if (kind === 'arc') { g.beginPath(); g.arc(x, y + 3, 5.5, PI * 1.1, PI * 1.9); g.stroke(); }
      else if (kind === 'line') { g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.stroke(); }
      else if (kind === 'big') { g.beginPath(); g.ellipse(x, y, 4.2, 5.6, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 1.5, y - 2, 1.6, 0, TAU); g.fill(); g.fillStyle = '#1b1b1f'; }
      else if (kind === 'x') { g.beginPath(); g.moveTo(x - 5, y - 5); g.lineTo(x + 5, y + 5); g.moveTo(x + 5, y - 5); g.lineTo(x - 5, y + 5); g.stroke(); }
      else if (kind === 'spiral') { g.lineWidth = 2; g.beginPath(); for (var a = 0; a < 14; a += 0.3) { var r = a * 0.55; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); g.lineWidth = 3; }
    }
    var ek = style === 2 ? 'line' : (style === 3 || style === 6) ? 'big' : 'dot';
    if (expr === 'shock' || expr === 'scared') ek = 'wide';
    if (expr === 'laugh') ek = 'arc';
    if (expr === 'dizzy') ek = 'spiral';
    if (expr === 'dead') ek = 'x';
    if (expr === 'derp') { eye(cx - ex, ey - 3, 'wide'); eye(cx + ex, ey + 2, 'dot'); }
    else { eye(cx - ex, ey, ek); eye(cx + ex, ey, ek); }
    // brows
    g.lineWidth = style === 4 ? 4.5 : 3; g.strokeStyle = style === 4 ? '#eee' : '#2a2224';
    var bl = 0, br = 0;
    if (expr === 'angry') { bl = 5; br = 5; } if (expr === 'worry' || expr === 'scared') { bl = -4; br = -4; } if (expr === 'derp') { bl = -5; br = 4; }
    var by = ey - 13 - ((expr === 'shock' || expr === 'scared') ? 5 : 0);
    if (style !== 3 || expr !== 'neutral') {
      g.beginPath(); g.moveTo(cx - ex - 7, by - bl * 0.6); g.lineTo(cx - ex + 6, by + bl); g.stroke();
      g.beginPath(); g.moveTo(cx + ex + 7, by - br * 0.6); g.lineTo(cx + ex - 6, by + br); g.stroke();
    }
    // glasses
    if (style === 1) { g.strokeStyle = '#222'; g.lineWidth = 2.5; g.strokeRect(cx - ex - 9, ey - 8, 18, 15); g.strokeRect(cx + ex - 9, ey - 8, 18, 15); g.beginPath(); g.moveTo(cx - ex + 9, ey); g.lineTo(cx + ex - 9, ey); g.stroke(); }
    if (style === 5) { g.fillStyle = '#111'; g.fillRect(cx - ex - 10, ey - 7, 20, 12); g.fillRect(cx + ex - 10, ey - 7, 20, 12); g.fillRect(cx - ex, ey - 5, ex * 2, 3); }
    // mouth
    g.strokeStyle = '#3a1d1d'; g.fillStyle = '#7a2020'; g.lineWidth = 3; var my = ey + 24;
    if (expr === 'neutral') { g.beginPath(); g.moveTo(cx - 6, my); g.quadraticCurveTo(cx, my + 3, cx + 6, my); g.stroke(); }
    else if (expr === 'smile') { g.beginPath(); g.moveTo(cx - 10, my - 2); g.quadraticCurveTo(cx, my + 8, cx + 10, my - 2); g.stroke(); }
    else if (expr === 'shock') { g.beginPath(); g.ellipse(cx, my + 2, 6, 8, 0, 0, TAU); g.fill(); }
    else if (expr === 'scared') { g.beginPath(); g.ellipse(cx, my + 3, 10, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 7, my - 5, 14, 3); }
    else if (expr === 'laugh') { g.beginPath(); g.moveTo(cx - 12, my - 4); g.quadraticCurveTo(cx, my + 16, cx + 12, my - 4); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 8, my - 4, 16, 3); }
    else if (expr === 'angry') { g.beginPath(); g.moveTo(cx - 9, my + 4); g.quadraticCurveTo(cx, my - 5, cx + 9, my + 4); g.stroke(); }
    else if (expr === 'worry') { g.beginPath(); g.moveTo(cx - 6, my + 2); g.quadraticCurveTo(cx - 2, my - 2, cx + 2, my + 2); g.quadraticCurveTo(cx + 4, my + 4, cx + 7, my + 1); g.stroke(); }
    else if (expr === 'derp') { g.beginPath(); g.moveTo(cx - 12, my - 4); g.quadraticCurveTo(cx - 2, my + 14, cx + 13, my - 7); g.closePath(); g.fill(); g.fillStyle = '#f08a9a'; g.beginPath(); g.ellipse(cx + 4, my + 7, 5, 7, 0.3, 0, TAU); g.fill(); }
    else if (expr === 'dizzy') { g.beginPath(); for (var q = 0; q <= 4; q++) g.lineTo(cx - 10 + q * 5, my + (q % 2 ? 3 : -2)); g.stroke(); }
    else if (expr === 'dead') { g.beginPath(); g.moveTo(cx - 7, my); g.lineTo(cx + 7, my); g.stroke(); g.fillStyle = '#f08a9a'; g.beginPath(); g.ellipse(cx + 5, my + 5, 4, 6, 0, 0, TAU); g.fill(); }
    else if (expr === 'yell') { g.beginPath(); g.ellipse(cx, my + 3, 12, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#f08a9a'; g.beginPath(); g.ellipse(cx, my + 9, 7, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 8, my - 8, 16, 3); }
    if (style === 4) { g.strokeStyle = '#eee'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 12, my - 7); g.quadraticCurveTo(cx, my - 12, cx + 12, my - 7); g.stroke(); }
    if (style === 7) { g.strokeStyle = '#2a2224'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 10, my - 8); g.lineTo(cx + 10, my - 8); g.stroke(); }
    // nose
    g.strokeStyle = 'rgba(120,70,50,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 1, ey + 8); g.lineTo(cx + 2, ey + 12); g.lineTo(cx - 1, ey + 13); g.stroke();
  });
  TEXCACHE[key] = t; return t;
}
function blobTex() {
  if (TEXCACHE.blob) return TEXCACHE.blob;
  var t = canvasTex(64, 64, function (g) { var gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  TEXCACHE.blob = t; return t;
}
function ringTex() {
  if (TEXCACHE.ring) return TEXCACHE.ring;
  var t = canvasTex(128, 128, function (g) { g.strokeStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.arc(64, 64, 54, 0, TAU); g.stroke(); g.lineWidth = 3; g.globalAlpha = 0.6; g.beginPath(); g.arc(64, 64, 40, 0, TAU); g.stroke(); });
  TEXCACHE.ring = t; return t;
}
function dotTex() {
  if (TEXCACHE.dot) return TEXCACHE.dot;
  var t = canvasTex(32, 32, function (g) { var gr = g.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  TEXCACHE.dot = t; return t;
}
