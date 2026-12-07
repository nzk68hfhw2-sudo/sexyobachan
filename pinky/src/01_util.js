// ---- math & helpers ---------------------------------------------------------
var PI = Math.PI, TAU = Math.PI * 2;
function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function damp(a, b, k, dt) { return lerp(a, b, 1 - Math.exp(-k * dt)); }
function R() { return Math.random(); }
function RR(a, b) { return a + (b - a) * Math.random(); }
function RI(a, b) { return Math.floor(a + (b - a + 1) * Math.random()); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function easeOutBack(t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
// seeded rng (mulberry32)
function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
// value noise 2D
function vnoise(x, y) {
  var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  var a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  var ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}
function fbm(x, y, oct) { var s = 0, a = .5, f = 1; for (var i = 0; i < (oct || 4); i++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= .5; } return s; }

// ---- colors -------------------------------------------------------------------
function hexToRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbToHex(r, g, b) { return '#' + ((1 << 24) + (Math.round(clamp(r, 0, 255)) << 16) + (Math.round(clamp(g, 0, 255)) << 8) + Math.round(clamp(b, 0, 255))).toString(16).slice(1); }
function mixHex(a, b, t) { var A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); }
function srgb2lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
function rgbToLab(r, g, b) {
  var R_ = srgb2lin(r), G = srgb2lin(g), B = srgb2lin(b);
  var X = (R_ * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = (R_ * 0.2126 + G * 0.7152 + B * 0.0722), Z = (R_ * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  function f(t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }
  var fx = f(X), fy = f(Y), fz = f(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function labDist(a, b) { var dl = a[0] - b[0], da = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt(dl * dl + da * da + db * db); }
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2;
  if (mx !== mn) { var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  return [h * 360, s, l];
}
function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360; var r, g, b;
  if (s === 0) { r = g = b = l; } else {
    var hue = function (p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
    var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; r = hue(p, q, h + 1 / 3); g = hue(p, q, h); b = hue(p, q, h - 1 / 3);
  }
  return rgbToHex(r * 255, g * 255, b * 255);
}
// subtractive-ish paint mix (for 調色)
function paintMix(cols, weights) {
  var tw = 0, lr = 0, lg = 0, lb = 0, kr = 0, kg = 0, kb = 0;
  for (var i = 0; i < cols.length; i++) {
    var w = weights[i]; if (w <= 0) continue; tw += w; var c = hexToRgb(cols[i]);
    var r = Math.max(srgb2lin(c[0]), 0.002), g = Math.max(srgb2lin(c[1]), 0.002), b = Math.max(srgb2lin(c[2]), 0.002);
    kr += w * Math.log(r); kg += w * Math.log(g); kb += w * Math.log(b); lr += w * r; lg += w * g; lb += w * b;
  }
  if (tw <= 0) return '#ffffff';
  function toS(v) { v = clamp(v, 0, 1); return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); }
  // blend of geometric (subtractive) and arithmetic (additive) mean
  var gr = Math.exp(kr / tw), gg = Math.exp(kg / tw), gb = Math.exp(kb / tw);
  return rgbToHex(toS(lerp(lr / tw, gr, .65)), toS(lerp(lg / tw, gg, .65)), toS(lerp(lb / tw, gb, .65)));
}

// ---- canvas helpers ---------------------------------------------------------
function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctx2d(c) { return c.getContext('2d', { willReadFrequently: false }); }
function toTex(c, o) {
  o = o || {};
  var t = new THREE.CanvasTexture(c);
  if (o.srgb !== false) t.encoding = THREE.sRGBEncoding;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
  else if (o.clamp !== false) { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; }
  t.anisotropy = o.aniso || 4;
  if (o.nomip) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  return t;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function heartPath(g, cx, cy, s) {
  g.beginPath(); g.moveTo(cx, cy + s * .35);
  g.bezierCurveTo(cx - s * 1.0, cy - s * .25, cx - s * .45, cy - s * .95, cx, cy - s * .45);
  g.bezierCurveTo(cx + s * .45, cy - s * .95, cx + s * 1.0, cy - s * .25, cx, cy + s * .35); g.closePath();
}
function starPath(g, cx, cy, ro, ri, n) { g.beginPath(); n = n || 5; for (var i = 0; i < n * 2; i++) { var r = i % 2 ? ri : ro, a = -PI / 2 + i * PI / n; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

// ---- timers (game-time based) ------------------------------------------------
var TIMERS = [];
function after(sec, fn, tag) { var t = { t: sec, fn: fn, tag: tag || '' }; TIMERS.push(t); return t; }
function cancelTimers(tag) { for (var i = TIMERS.length - 1; i >= 0; i--) if (!tag || TIMERS[i].tag === tag) TIMERS.splice(i, 1); }
function updateTimers(dt) {
  for (var i = 0; i < TIMERS.length; i++) { var t = TIMERS[i]; t.t -= dt; }
  var due = TIMERS.filter(function (t) { return t.t <= 0; });
  if (due.length) { TIMERS = TIMERS.filter(function (t) { return t.t > 0; }); due.forEach(function (t) { try { t.fn(); } catch (e) { console.error(e); } }); }
}
function wait(sec, tag) { return new Promise(function (res) { after(sec, res, tag); }); }

// ---- storage (always guarded) ---------------------------------------------------
function lsGet(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
