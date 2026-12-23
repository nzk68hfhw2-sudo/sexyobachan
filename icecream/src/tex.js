// Procedural textures (canvas only — no image files)
import * as THREE from 'three';
import { RNG, fbm3, noise3, clamp01, rgbCss, mixHex, TAU, lerp } from './util.js';
import { byId, mixinById } from './data.js';

const cache = {};
export function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
export function canvasTex(c, opts = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts.data ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(opts.repeat[0], opts.repeat[1]); }
  t.anisotropy = opts.aniso || 4;
  t.generateMipmaps = opts.mip !== false;
  if (opts.mip === false) t.minFilter = THREE.LinearFilter;
  return t;
}

// height function (u,v in 0..1, tiling) -> normal map texture
export function normalMapFrom(size, hfn, strength = 2, repeat) {
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = hfn(x / size, y / size);
  const c = mkCanvas(size), ctx = c.getContext('2d'), img = ctx.createImageData(size, size), d = img.data;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const xl = h[y * size + ((x + size - 1) % size)], xr = h[y * size + ((x + 1) % size)];
    const yu = h[((y + size - 1) % size) * size + x], yd = h[((y + 1) % size) * size + x];
    let nx = (xl - xr) * strength, ny = (yd - yu) * strength, nz = 1;
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * size + x) * 4;
    d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvasTex(c, { data: true, repeat: repeat || [1, 1] });
}
// tiling fbm helper (wraps on a torus through 3D noise)
function tnoise(u, v, f, oct, seed = 0) {
  const a = u * TAU, b = v * TAU, r = f / TAU;
  return (fbm3(Math.cos(a) * r + seed, Math.sin(a) * r + Math.cos(b) * r, Math.sin(b) * r + seed * 1.7, oct));
}

export function iceNormal() { // icy crystalline grain + tiny pits
  return cache.iceN || (cache.iceN = normalMapFrom(256, (u, v) => {
    const g = tnoise(u, v, 26, 3, 3), pits = Math.pow(tnoise(u, v, 11, 2, 9), 3), crack = Math.abs(tnoise(u, v, 6, 2, 5) - 0.5);
    return g * 0.6 - pits * 0.9 + crack * 0.5;
  }, 5.5, [3, 3]));
}
export function softNormal() { // smoother, creamy micro bumps
  return cache.softN || (cache.softN = normalMapFrom(128, (u, v) => tnoise(u, v, 14, 2, 21) * 0.7 + tnoise(u, v, 40, 1, 2) * 0.2, 2.2, [2, 6]));
}
export function lumpNormal() { // lumpy, glossy (the back machine's product)
  return cache.lumpN || (cache.lumpN = normalMapFrom(128, (u, v) => tnoise(u, v, 7, 3, 31) + Math.pow(tnoise(u, v, 18, 2, 8), 2) * 0.5, 3.2, [2, 5]));
}
export function skinNormal() { // pores + faint goosebumps
  return cache.skinN || (cache.skinN = normalMapFrom(256, (u, v) => {
    const p = tnoise(u, v, 60, 1, 4), q = tnoise(u, v, 22, 2, 11);
    return (p > 0.62 ? -(p - 0.62) * 2.2 : 0) + q * 0.25;
  }, 3.0, [3, 3]));
}
export function waffleMaps(dark) {
  const key = 'waffle' + (dark ? 'D' : 'L');
  if (cache[key]) return cache[key];
  const S = 256, n = 8;
  const hf = (u, v) => { // diamond grid: ridges along both diagonals
    const a = ((u + v) * n) % 1, b = ((u - v + 1) * n) % 1;
    const ra = Math.min(a, 1 - a), rb = Math.min(b, 1 - b);
    const ridge = Math.max(clamp01(1 - ra * 9), clamp01(1 - rb * 9));
    return ridge * ridge * (3 - 2 * ridge) + tnoise(u, v, 30, 2, 7) * 0.12;
  };
  const normal = normalMapFrom(S, hf, 6);
  const c = mkCanvas(S), ctx = c.getContext('2d'), img = ctx.createImageData(S, S), d = img.data;
  const lo = dark ? [176, 110, 52] : [222, 168, 98], hi = dark ? [226, 162, 88] : [246, 208, 140];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, h = hf(u, v), toast = tnoise(u, v, 4, 3, 13);
    const k = clamp01(h * 0.75 + toast * 0.5 - 0.1), i = (y * S + x) * 4;
    for (let j = 0; j < 3; j++) d[i + j] = lerp(lo[j], hi[j], k) * (0.92 + toast * 0.14);
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const map = canvasTex(c);
  for (const t of [map, normal]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1.6); }
  return (cache[key] = { map, normal });
}
export function waferMaps(tint) { // classic light cone: fine square grid
  const key = 'wafer' + tint;
  if (cache[key]) return cache[key];
  const S = 128, n = 6;
  const hf = (u, v) => { const a = (u * n) % 1, b = (v * n) % 1; const r = Math.max(clamp01(1 - Math.min(a, 1 - a) * 12), clamp01(1 - Math.min(b, 1 - b) * 12)); return r + tnoise(u, v, 24, 2, 3) * 0.15; };
  const normal = normalMapFrom(S, hf, 3.5);
  const c = mkCanvas(S), ctx = c.getContext('2d'), img = ctx.createImageData(S, S), d = img.data;
  const base = [(tint >> 16) & 255, (tint >> 8) & 255, tint & 255];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, k = 0.86 + hf(u, v) * 0.1 + tnoise(u, v, 5, 3, 1) * 0.1, i = (y * S + x) * 4;
    for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, base[j] * k);
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const map = canvasTex(c);
  for (const t of [map, normal]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); }
  return (cache[key] = { map, normal });
}
export function checkerTex(c1, c2, n = 8) {
  const S = 256, c = mkCanvas(S), ctx = c.getContext('2d'), q = S / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    ctx.fillStyle = rgbCss((x + y) % 2 ? c1 : c2); ctx.fillRect(x * q, y * q, q, q);
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x * q + 2, y * q + 2, q - 4, 3);
    ctx.fillStyle = 'rgba(120,90,110,0.10)'; ctx.fillRect(x * q, y * q + q - 2, q, 2); ctx.fillRect(x * q + q - 2, y * q, 2, q);
  }
  return canvasTex(c, { repeat: [1, 1], aniso: 8 });
}
export function stripeTex(c1, c2, n = 8, wobble = 0) {
  const S = 128, c = mkCanvas(S), ctx = c.getContext('2d'), q = S / n;
  for (let x = 0; x < n; x++) { ctx.fillStyle = rgbCss(x % 2 ? c1 : c2); ctx.fillRect(x * q, 0, q + 1, S); }
  if (wobble) { ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 40; i++) ctx.fillRect(Math.random() * S, Math.random() * S, 1, 20); }
  return canvasTex(c, { repeat: [1, 1], aniso: 8 });
}
export function terrazzoTex() {
  if (cache.terr) return cache.terr;
  const S = 512, c = mkCanvas(S), ctx = c.getContext('2d'), r = RNG(77);
  ctx.fillStyle = '#fffaf4'; ctx.fillRect(0, 0, S, S);
  const cols = ['#ffc9d9', '#bfe9df', '#ffe6a8', '#cfd6ff', '#f7b7a3', '#d8c8f0', '#ffd9c2'];
  for (let i = 0; i < 520; i++) {
    const x = r() * S, y = r() * S, s = 2.2 + r() * r() * 9, n = 5 + r.int(0, 2), a0 = r() * TAU; ctx.fillStyle = r.pick(cols); ctx.globalAlpha = 0.9;
    const pts = []; for (let k = 0; k < n; k++) { const a = a0 + (k / n) * TAU, rr = s * (0.6 + r() * 0.5); pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.8]); }
    for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) {
      if (x + ox < -20 || x + ox > S + 20 || y + oy < -20 || y + oy > S + 20) continue;
      ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(x + ox + p[0], y + oy + p[1]) : ctx.moveTo(x + ox + p[0], y + oy + p[1]))); ctx.closePath(); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  return (cache.terr = canvasTex(c, { repeat: [1, 1], aniso: 8 }));
}
export function dotTex(bg, dot, n = 5) {
  const S = 128, c = mkCanvas(S), ctx = c.getContext('2d'), q = S / n;
  ctx.fillStyle = rgbCss(bg); ctx.fillRect(0, 0, S, S); ctx.fillStyle = rgbCss(dot);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { ctx.beginPath(); ctx.arc((x + (y % 2 ? 0.5 : 0)) * q + q / 4, y * q + q / 2, q * 0.2, 0, TAU); ctx.fill(); }
  return canvasTex(c, { repeat: [1, 1] });
}
export function radialSprite(kind) { // soft sprites: 'puff' | 'glow' | 'shadow' | 'spark' | 'heart'
  if (cache['sp' + kind]) return cache['sp' + kind];
  const S = 64, c = mkCanvas(S), ctx = c.getContext('2d');
  if (kind === 'spark') {
    ctx.translate(32, 32); ctx.fillStyle = '#fff';
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, rr = i % 2 ? 5 : 30; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
  } else {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (kind === 'shadow') { g.addColorStop(0, 'rgba(60,30,50,0.55)'); g.addColorStop(0.6, 'rgba(60,30,50,0.22)'); g.addColorStop(1, 'rgba(60,30,50,0)'); }
    else if (kind === 'glow') { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(0.5, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  }
  return (cache['sp' + kind] = canvasTex(c));
}

// ---------------------------------------------------------------------------
// text / label textures
// ---------------------------------------------------------------------------
export const FONT = '"Hiragino Maru Gothic ProN","Hiragino Maru Gothic Pro","Arial Rounded MT Bold","Yu Gothic","Meiryo",sans-serif';
export function fitText(ctx, text, maxW, size, weight = 800) {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${FONT}`; if (ctx.measureText(text).width <= maxW) break; s -= 2; } while (s > 8);
  return s;
}
export function labelTex(text, opts = {}) {
  const w = opts.w || 256, h = opts.h || 96, c = mkCanvas(w, h), ctx = c.getContext('2d');
  const r = opts.radius == null ? h * 0.3 : opts.radius;
  if (opts.bg !== null) {
    ctx.fillStyle = opts.bg || '#fffdf7'; roundRect(ctx, 3, 3, w - 6, h - 6, r); ctx.fill();
    if (opts.border) { ctx.strokeStyle = opts.border; ctx.lineWidth = opts.bw || 6; roundRect(ctx, 5, 5, w - 10, h - 10, r); ctx.stroke(); }
  }
  ctx.fillStyle = opts.color || '#6b4a4a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = String(text).split('\n'), size = opts.size || h * 0.5;
  lines.forEach((ln, i) => { fitText(ctx, ln, w - 24, size / (lines.length > 1 ? 1.25 : 1)); ctx.fillText(ln, w / 2, h / 2 + (i - (lines.length - 1) / 2) * (size * 0.95) + 2); });
  return canvasTex(c, { mip: true });
}
export function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// ---------------------------------------------------------------------------
// Flavor painting. The 2D canvas is used directly as the scoop texture
// (azimuthal UV: canvas centre = top of the scoop) and as tub / plate surface.
// ---------------------------------------------------------------------------
export const FS = 128; // flavor canvas size
function blobs(ctx, r, cx, cy, rad, color, n, aMin, aMax, sMin, sMax) {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * rad, s = lerp(sMin, sMax, r()) * rad;
    ctx.globalAlpha = lerp(aMin, aMax, r()); ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s, s * (0.5 + r() * 0.5), r() * 3, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// paint one base flavor inside a circle (clip is the caller's job)
export function paintBase(ctx, baseId, cx, cy, rad, seed = 1) {
  const b = byId[baseId], r = RNG(seed * 7919 + b.idx * 131);
  ctx.fillStyle = rgbCss(b.c); ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
  const light = rgbCss(mixHex(b.c, 0xffffff, 0.35)), dark = rgbCss(mixHex(b.c, b.c2, 0.6));
  blobs(ctx, r, cx, cy, rad, light, 14, 0.08, 0.25, 0.08, 0.3);
  blobs(ctx, r, cx, cy, rad, dark, 14, 0.06, 0.2, 0.06, 0.28);
  switch (b.look) {
    case 'speck': blobs(ctx, r, cx, cy, rad, rgbCss(b.c2), 70, 0.55, 0.95, 0.012, 0.03); break;
    case 'rainbow': blobs(ctx, r, cx, cy, rad, rgbCss(b.c2), 9, 0.5, 0.8, 0.2, 0.42); blobs(ctx, r, cx, cy, rad, '#fff6b0', 4, 0.4, 0.6, 0.15, 0.3); break;
    case 'stripe': {
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.clip(); ctx.strokeStyle = rgbCss(b.c2); ctx.lineWidth = rad * 0.1; ctx.lineCap = 'round';
      for (let i = -4; i <= 4; i++) { ctx.beginPath(); for (let t = -1; t <= 1.01; t += 0.1) { const x = cx + t * rad, y = cy + i * rad * 0.28 + Math.sin(t * 5 + i) * rad * 0.06; t === -1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.strokeStyle = '#ff5f7a'; ctx.lineWidth = rad * 0.03; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(cx - rad, cy + i * rad * 0.28 + rad * 0.14); ctx.lineTo(cx + rad, cy + i * rad * 0.28 + rad * 0.16); ctx.stroke(); }
      ctx.restore(); break;
    }
    case 'string': {
      blobs(ctx, r, cx, cy, rad, rgbCss(b.c2), 46, 0.8, 1, 0.05, 0.085);
      blobs(ctx, r, cx, cy, rad, '#e3c48c', 30, 0.7, 1, 0.03, 0.05);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.8;
      for (let i = 0; i < 46; i++) { const a = r() * TAU, d = r() * rad, a2 = a + r.range(-1, 1), l = rad * r.range(0.3, 0.9); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); ctx.quadraticCurveTo(cx + r.range(-1, 1) * rad * 0.5, cy + r.range(-1, 1) * rad * 0.5, cx + Math.cos(a2) * l, cy + Math.sin(a2) * l); ctx.stroke(); }
      break;
    }
    case 'noodle': {
      ctx.lineCap = 'round';
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 34; i++) {
        ctx.strokeStyle = pass ? 'rgba(222,170,96,0.95)' : 'rgba(110,64,24,0.8)'; ctx.lineWidth = rad * (pass ? 0.05 : 0.075);
        const rr = RNG(seed * 31 + i * 17); let x = cx + rr.range(-1, 1) * rad * 0.8, y = cy + rr.range(-1, 1) * rad * 0.8, a = rr() * TAU;
        ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 9; k++) { a += rr.range(-0.9, 0.9); x += Math.cos(a) * rad * 0.12; y += Math.sin(a) * rad * 0.12; ctx.lineTo(x, y); } ctx.stroke();
      }
      blobs(ctx, r, cx, cy, rad, rgbCss(b.c2), 16, 0.9, 1, 0.02, 0.05); blobs(ctx, r, cx, cy, rad, '#3f8a2e', 20, 0.8, 1, 0.01, 0.02); break;
    }
    case 'ghost': blobs(ctx, r, cx, cy, rad, '#ffffff', 10, 0.2, 0.5, 0.1, 0.3); break;
    default: break;
  }
}
function paintMixins(ctx, ids, r, cx, cy, rad, dens = 1) {
  for (const id of ids || []) {
    const m = mixinById[id], n = Math.round(26 * dens); if (!m) continue;
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * rad * 0.97, s = rad * r.range(0.035, 0.07), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      ctx.fillStyle = rgbCss(m.c2 && r() < 0.45 ? m.c2 : m.c); ctx.globalAlpha = 0.95;
      ctx.beginPath();
      if (id === 'wagomu' || id === 'negi') { ctx.lineWidth = s * 0.45; ctx.strokeStyle = ctx.fillStyle; ctx.ellipse(x, y, s * 1.2, s * 0.8, r() * 3, 0, TAU); ctx.stroke(); }
      else { ctx.ellipse(x, y, s, s * r.range(0.55, 1), r() * 3, 0, TAU); ctx.fill(); }
    }
  }
  ctx.globalAlpha = 1;
}
export function paintRibbonStroke(ctx, pts, color, width) {
  if (pts.length < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = rgbCss(mixHex(color, 0x000000, 0.25)); ctx.lineWidth = width * 1.15; ctx.globalAlpha = 0.5; path(ctx, pts); ctx.stroke();
  ctx.strokeStyle = rgbCss(color); ctx.lineWidth = width; ctx.globalAlpha = 0.96; path(ctx, pts); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = width * 0.22; ctx.globalAlpha = 0.7; ctx.translate(-width * 0.18, -width * 0.18); path(ctx, pts); ctx.stroke();
  ctx.restore();
}
function path(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); }

// smudge (finger painting): drag a soft disc of pixels from p0 to p1
let smBuf = null;
export function smudge(ctx, x0, y0, x1, y1, rad, strength = 0.6) {
  const S = ctx.canvas.width;
  if (!smBuf) smBuf = mkCanvas(64);
  const dist = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(1, Math.ceil(dist / (rad * 0.35)));
  const bctx = smBuf.getContext('2d'), bs = 64;
  let px = x0, py = y0;
  for (let i = 1; i <= steps; i++) {
    const x = lerp(x0, x1, i / steps), y = lerp(y0, y1, i / steps);
    bctx.globalCompositeOperation = 'source-over'; bctx.clearRect(0, 0, bs, bs);
    bctx.drawImage(ctx.canvas, px - rad, py - rad, rad * 2, rad * 2, 0, 0, bs, bs);
    bctx.globalCompositeOperation = 'destination-in';
    const g = bctx.createRadialGradient(bs / 2, bs / 2, 0, bs / 2, bs / 2, bs / 2); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    bctx.fillStyle = g; bctx.fillRect(0, 0, bs, bs);
    ctx.globalAlpha = strength; ctx.drawImage(smBuf, x - rad, y - rad, rad * 2, rad * 2); ctx.globalAlpha = 1;
    px = x; py = y;
  }
  void S;
}

// Full automatic flavor picture for a piece (order icons, tubs, auto-built scoops)
export function paintFlavor(ctx, piece, seed = 1) {
  const S = ctx.canvas.width, cx = S / 2, cy = S / 2, rad = S / 2, r = RNG(seed * 2654435761 + 5);
  ctx.clearRect(0, 0, S, S);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.clip();
  paintBase(ctx, piece.a, cx, cy, rad, seed);
  if (piece.b && piece.b !== piece.a) {
    const ratio = piece.ratio == null ? 1 : piece.ratio, frac = [0.28, 0.5, 0.72][ratio], n = Math.round(3 + frac * 5);
    const tmp = mkCanvas(S), t = tmp.getContext('2d');
    paintBase(t, piece.b, cx, cy, rad, seed + 3);
    t.globalCompositeOperation = 'destination-in'; t.fillStyle = '#000';
    const m = mkCanvas(S), mc = m.getContext('2d');
    // wavy bands across the whole picture: both flavours show on top of the ball, like a real marble
    const a0 = r() * TAU, period = rad * r.range(0.4, 0.52), ca = Math.cos(a0), sa = Math.sin(a0); void n;
    mc.lineCap = 'round'; mc.lineJoin = 'round'; mc.strokeStyle = '#000';
    for (let k = -3; k <= 3; k++) {
      const ph = r() * 6, amp = rad * r.range(0.08, 0.16), off = k * period + r.range(-0.1, 0.1) * period;
      mc.lineWidth = period * frac * r.range(0.85, 1.15); mc.beginPath();
      for (let tt = -1.15; tt <= 1.151; tt += 0.07) { const w = off + Math.sin(tt * 3.4 + ph) * amp, x = cx + ca * tt * rad - sa * w, y = cy + sa * tt * rad + ca * w; if (tt < -1.14) mc.moveTo(x, y); else mc.lineTo(x, y); }
      mc.stroke();
    }
    t.drawImage(m, 0, 0); ctx.drawImage(tmp, 0, 0);
    const strokes = piece.mix ? 90 : 14;
    for (let i = 0; i < strokes; i++) { // programmatic finger swirls
      const a = r() * TAU, d = r() * rad * 0.8, l = rad * r.range(0.3, 0.8), a2 = a + r.range(1.2, 2.2);
      const x0 = cx + Math.cos(a) * d, y0 = cy + Math.sin(a) * d;
      smudge(ctx, x0, y0, x0 + Math.cos(a2) * l, y0 + Math.sin(a2) * l, rad * (piece.mix ? 0.3 : 0.2), piece.mix ? 0.75 : 0.55);
    }
    if (piece.mix) { ctx.globalAlpha = 0.55; ctx.fillStyle = rgbCss(mixHex(byId[piece.a].c, byId[piece.b].c, frac)); ctx.fillRect(0, 0, S, S); ctx.globalAlpha = 1; }
  }
  if (piece.ribbon) {
    const col = byId[piece.ribbon].c;
    for (let k = 0; k < 3; k++) { const pts = [], a0 = r() * TAU, off = r.range(-0.5, 0.5) * rad; for (let t = -1.1; t <= 1.1; t += 0.08) { const w = Math.sin(t * 4 + k * 2) * rad * 0.16 + off; pts.push([cx + Math.cos(a0) * t * rad - Math.sin(a0) * w, cy + Math.sin(a0) * t * rad + Math.cos(a0) * w]); } paintRibbonStroke(ctx, pts, col, rad * 0.085); }
    for (let i = 0; i < 10; i++) { const a = r() * TAU, d = r() * rad * 0.8, l = rad * 0.4, a2 = a + 1.6; const x0 = cx + Math.cos(a) * d, y0 = cy + Math.sin(a) * d; smudge(ctx, x0, y0, x0 + Math.cos(a2) * l, y0 + Math.sin(a2) * l, rad * 0.22, 0.5); }
  }
  paintMixins(ctx, piece.mixins, r, cx, cy, rad);
  ctx.restore();
}
export { paintMixins };
export function flavorCanvas(piece, seed = 1, size = FS) { const c = mkCanvas(size); paintFlavor(c.getContext('2d'), piece, seed); return c; }
// how blended is a canvas? 0 = separate colours, 1 = uniform
export function blendLevel(canvas) {
  const s = 16, c = mkCanvas(s), ctx = c.getContext('2d');
  ctx.drawImage(canvas, canvas.width * 0.15, canvas.height * 0.15, canvas.width * 0.7, canvas.height * 0.7, 0, 0, s, s);
  const d = ctx.getImageData(0, 0, s, s).data; let m = [0, 0, 0], v = 0; const n = s * s;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) m[j] += d[i * 4 + j] / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const e = d[i * 4 + j] - m[j]; v += e * e; }
  return Math.sqrt(v / (n * 3)); // rms colour deviation (0..~90)
}
export function avgColor(canvas) {
  const s = 8, c = mkCanvas(s), ctx = c.getContext('2d');
  ctx.drawImage(canvas, canvas.width * 0.2, canvas.height * 0.2, canvas.width * 0.6, canvas.height * 0.6, 0, 0, s, s);
  const d = ctx.getImageData(0, 0, s, s).data; let m = [0, 0, 0]; const n = s * s;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) m[j] += d[i * 4 + j] / n;
  return (Math.round(m[0]) << 16) | (Math.round(m[1]) << 8) | Math.round(m[2]);
}
void noise3;
