// =============================================================================
// Procedural textures (canvas): wallpaper, floor, marble, velvet, towel, lace, neon, city
// =============================================================================
var TEX = {};
function noiseCanvas(w, h, fn) {
  var c = mkCanvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data;
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var v = fn(x, y), i = (x + y * w) * 4; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = v[3] == null ? 255 : v[3]; }
  g.putImageData(id, 0, 0); return c;
}
function texWallpaper() {
  var c = mkCanvas(512, 512), g = c.getContext('2d');
  g.fillStyle = '#f8d9df'; g.fillRect(0, 0, 512, 512);
  for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f9e3e7' : '#f6d2da'; g.fillRect(i * 64, 0, 64, 512); }
  g.strokeStyle = 'rgba(207,174,107,0.55)'; g.lineWidth = 1.5; for (var i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 64 + 0.5, 0); g.lineTo(i * 64 + 0.5, 512); g.stroke(); }
  // tiny hearts & dots
  for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
    var cx = x * 64 + 32, cy = y * 64 + (x % 2 ? 0 : 32);
    if ((x + y) % 2) { g.fillStyle = 'rgba(232,135,159,0.42)'; heartPath(g, cx, cy, 6); g.fill(); }
    else { g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(cx, cy, 2.2, 0, TAU); g.fill(); }
  }
  // paper grain
  var id = g.getImageData(0, 0, 512, 512), d = id.data;
  for (var i = 0; i < d.length; i += 4) { var n = (Math.random() - 0.5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  return c;
}
function texWainscot() {
  var c = mkCanvas(512, 256), g = c.getContext('2d');
  g.fillStyle = '#a9dccb'; g.fillRect(0, 0, 512, 256);
  for (var i = 0; i < 4; i++) {
    var x = i * 128 + 14; g.fillStyle = '#b8e4d5'; roundRect(g, x, 28, 100, 200, 8); g.fill();
    g.strokeStyle = 'rgba(70,120,105,0.35)'; g.lineWidth = 3; roundRect(g, x, 28, 100, 200, 8); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1.5; roundRect(g, x + 3, 31, 94, 194, 6); g.stroke();
  }
  g.fillStyle = '#cfae6b'; g.fillRect(0, 0, 512, 10); g.fillStyle = '#e9d39b'; g.fillRect(0, 2, 512, 3);
  return c;
}
function texFloor() {
  // herringbone light wood
  var c = mkCanvas(512, 512), g = c.getContext('2d');
  g.fillStyle = '#d9b99b'; g.fillRect(0, 0, 512, 512);
  var bw = 32, bl = 128;
  for (var row = -4; row < 12; row++) for (var col = -2; col < 10; col++) {
    for (var k = 0; k < 2; k++) {
      g.save();
      var x = col * bw * 2 + (k ? bw : 0), y = row * bw * 2 + (k ? bw : 0) + col * 0;
      g.translate(x + row * 0, y);
      g.rotate(k ? -PI / 4 : PI / 4);
      var tone = 200 + Math.random() * 30;
      g.fillStyle = 'rgb(' + (tone + 20 | 0) + ',' + (tone - 15 | 0) + ',' + (tone - 55 | 0) + ')';
      g.fillRect(0, 0, bl, bw - 2);
      g.strokeStyle = 'rgba(120,80,50,0.12)'; g.lineWidth = 1;
      for (var s = 0; s < 6; s++) { g.beginPath(); var yy = Math.random() * bw; g.moveTo(0, yy); g.bezierCurveTo(bl * 0.3, yy + RR(-3, 3), bl * 0.6, yy + RR(-3, 3), bl, yy + RR(-2, 2)); g.stroke(); }
      g.restore();
    }
  }
  return c;
}
function texMarble(base, vein, size) {
  size = size || 512;
  var b = hexToRgb(base || '#fbf3f1'), v = hexToRgb(vein || '#c9a7ad');
  return noiseCanvas(size, size, function (x, y) {
    var u = x / size * 4, w = y / size * 4;
    var n = fbm(u * 1.3 + fbm(u, w, 4) * 2.2, w * 1.3, 5);
    var t = Math.pow(1 - Math.abs(Math.sin((u + w * 0.6 + n * 3.2) * 2.2)), 9) * 0.65;
    var t2 = Math.pow(1 - Math.abs(Math.sin((u * 0.5 - w + n * 5) * 3)), 18) * 0.35;
    var k = clamp(t + t2, 0, 1), s = (vnoise(x * 0.3, y * 0.3) - 0.5) * 6;
    return [lerp(b[0], v[0], k) + s, lerp(b[1], v[1], k) + s, lerp(b[2], v[2], k) + s];
  });
}
function texVelvet(hex) {
  var c0 = hexToRgb(hex);
  return noiseCanvas(256, 256, function (x, y) { var n = (fbm(x * 0.05, y * 0.05, 3) - 0.5) * 30 + (Math.random() - 0.5) * 10; return [c0[0] + n, c0[1] + n, c0[2] + n]; });
}
function texTowel() {
  var c = mkCanvas(256, 256), g = c.getContext('2d');
  var id = g.createImageData(256, 256), d = id.data;
  for (var y = 0; y < 256; y++) for (var x = 0; x < 256; x++) {
    var loop = 0.5 + 0.5 * Math.sin(x * 1.6 + Math.sin(y * 0.9) * 1.3) * Math.sin(y * 1.6 + Math.sin(x * 0.8));
    var v = 236 + loop * 14 + (Math.random() - 0.5) * 16;
    var stripe = (y > 200 && y < 216) || (y > 222 && y < 228);
    var i = (x + y * 256) * 4;
    if (stripe) { d[i] = 236; d[i + 1] = 150 + loop * 20; d[i + 2] = 172 + loop * 10; }
    else { d[i] = v; d[i + 1] = v - 6; d[i + 2] = v - 4; }
    d[i + 3] = 255;
  }
  g.putImageData(id, 0, 0); return c;
}
function texLace() {
  var c = mkCanvas(256, 512), g = c.getContext('2d');
  g.clearRect(0, 0, 256, 512);
  g.fillStyle = 'rgba(255,250,246,0.30)'; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2;
  for (var y = 0; y < 512; y += 64) for (var x = 0; x < 256; x += 64) {
    var cx = x + 32 + ((y / 64) % 2 ? 32 : 0), cy = y + 32;
    for (var i = 0; i < 6; i++) { var a = i * TAU / 6; g.beginPath(); g.ellipse(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 10, 5, a, 0, TAU); g.stroke(); }
    g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.stroke();
    g.beginPath(); g.arc(cx, cy, 26, 0, TAU); g.setLineDash([3, 4]); g.stroke(); g.setLineDash([]);
  }
  // scalloped hem
  g.fillStyle = 'rgba(255,255,255,0.85)'; for (var x = 0; x < 256; x += 16) { g.beginPath(); g.arc(x + 8, 504, 8, 0, PI); g.fill(); }
  return c;
}
function texNeon(text, sub) {
  var c = mkCanvas(1024, 320), g = c.getContext('2d');
  g.clearRect(0, 0, 1024, 320);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '150px "Pacifico", "Brush Script MT", cursive';
  g.lineJoin = 'round';
  for (var pass = 0; pass < 3; pass++) {
    g.shadowColor = '#ff5fa2'; g.shadowBlur = [40, 18, 4][pass];
    g.strokeStyle = ['rgba(255,95,162,0.6)', 'rgba(255,140,190,0.9)', '#fff5fa'][pass]; g.lineWidth = [14, 8, 3][pass];
    g.strokeText(text, 512, 140);
  }
  if (sub) { g.font = '700 46px "Quicksand", sans-serif'; g.shadowColor = '#7ff0d0'; g.shadowBlur = 16; g.fillStyle = '#e9fff8'; g.fillText(sub, 512, 268); }
  return c;
}
function texCity() {
  // night street seen through a rainy window (distant, blurred)
  var c = mkCanvas(512, 512), g = c.getContext('2d');
  var gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0b0d1c'); gr.addColorStop(0.55, '#1a1730'); gr.addColorStop(1, '#2a1c2c');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // buildings
  for (var i = 0; i < 9; i++) {
    var x = i * 60 - 20 + RR(-10, 10), w = RR(50, 90), top = RR(90, 260);
    g.fillStyle = 'rgb(' + RI(16, 28) + ',' + RI(16, 26) + ',' + RI(30, 44) + ')'; g.fillRect(x, top, w, 512 - top);
    for (var wy = top + 10; wy < 420; wy += 16) for (var wx = x + 6; wx < x + w - 8; wx += 12) if (Math.random() < 0.35) { g.fillStyle = pick(['rgba(255,214,150,0.8)', 'rgba(255,240,210,0.6)', 'rgba(150,200,255,0.5)']); g.fillRect(wx, wy, 6, 8); }
  }
  // signboards
  var signs = [['#ff4f8f', 'くすり'], ['#4fd0ff', 'カラオケ'], ['#ffd24f', 'らーめん'], ['#8cff8c', 'コイン']];
  for (var i = 0; i < 4; i++) {
    g.save(); g.shadowColor = signs[i][0]; g.shadowBlur = 20; g.fillStyle = signs[i][0];
    var sx = 40 + i * 120 + RR(-15, 15), sy = RR(250, 330); g.fillRect(sx, sy, 16, 70);
    g.font = '700 13px "Zen Maru Gothic", sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center';
    for (var k = 0; k < signs[i][1].length; k++) g.fillText(signs[i][1][k], sx + 8, sy + 16 + k * 16);
    g.restore();
  }
  // street & reflections
  var gr2 = g.createLinearGradient(0, 420, 0, 512); gr2.addColorStop(0, '#2c2032'); gr2.addColorStop(1, '#130f18'); g.fillStyle = gr2; g.fillRect(0, 420, 512, 92);
  for (var i = 0; i < 26; i++) { var x = RR(0, 512), y = RR(380, 470), r = RR(6, 22); var cc = pick(['255,190,120', '255,110,160', '120,200,255', '255,240,200']); var rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(' + cc + ',0.9)'); rg.addColorStop(1, 'rgba(' + cc + ',0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(' + cc + ',0.12)'; g.fillRect(x - 2, y, 4, 60); }
  return c;
}
function texWoodDark() {
  return noiseCanvas(256, 256, function (x, y) { var n = fbm(x * 0.02, y * 0.2, 4); var r = Math.sin((x * 0.05 + n * 6)) * 0.5 + 0.5; var v = 92 + r * 30 + (Math.random() - 0.5) * 8; return [v + 30, v + 6, v - 18]; });
}
function texRoughNoise() {
  return noiseCanvas(128, 128, function (x, y) { var v = 128 + (fbm(x * 0.1, y * 0.1, 3) - 0.5) * 140 + (Math.random() - 0.5) * 30; return [v, v, v]; });
}
function texPoster(lines, bg, fg) {
  var c = mkCanvas(256, 360), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 360);
  g.strokeStyle = '#cfae6b'; g.lineWidth = 4; g.strokeRect(10, 10, 236, 340);
  g.fillStyle = fg; g.textAlign = 'center';
  lines.forEach(function (l, i) { g.font = (l.f || '700 24px "Zen Maru Gothic"'); g.fillText(l.t, 128, l.y); });
  return c;
}
// fullscreen-friendly face image prepared for projection on the head (feathered into black)
function texFaceFromImage(img, crop) {
  var c = mkCanvas(512, 512), g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
  var iw = img.width, ih = img.height, s = crop.s * Math.min(iw, ih);
  g.drawImage(img, crop.cx * iw - s / 2, crop.cy * ih - s / 2, s, s, 0, 0, 512, 512);
  var rg = g.createRadialGradient(256, 256, 120, 256, 256, 256);
  rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(0.7, 'rgba(0,0,0,0.25)'); rg.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
  return c;
}
