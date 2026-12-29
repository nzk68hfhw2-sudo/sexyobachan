// Wallpaper and floor textures, painted on small canvases (no image files).
import * as THREE from '../three.js';
import { makeRng } from '../core/rng.js';

const S = 256;
const cache = new Map();
const TAU = Math.PI * 2;

// every painter fills an S x S tile that repeats seamlessly; returns the tile size in metres [w, h] (h = 0: stretch over the wall height)
const PAINT = {
  plain(x, c, g) { fillBg(x, c[0]); speckle(x, c[1], g, 260, 2.2, 0.5); return [1.2, 1.2]; },
  stripe(x, c) { fillBg(x, c[0]); x.fillStyle = c[1]; for (let i = 0; i < 4; i++) x.fillRect(i * 64 + 8, 0, 26, S); x.globalAlpha = 0.5; for (let i = 0; i < 4; i++) x.fillRect(i * 64 + 44, 0, 5, S); x.globalAlpha = 1; return [0.9, 0.9]; },
  dots(x, c) { fillBg(x, c[0]); x.fillStyle = c[1]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) dot(x, i * 64 + (j % 2 ? 48 : 16), j * 64 + 32, 11); return [0.9, 0.9]; },
  check(x, c) { fillBg(x, c[0]); x.fillStyle = c[1]; x.globalAlpha = 0.5; for (let i = 0; i < 4; i++) { x.fillRect(i * 64, 0, 32, S); x.fillRect(0, i * 64, S, 32); } x.globalAlpha = 1; return [0.8, 0.8]; },
  panel(x, c, g) { fillBg(x, c[0]); speckle(x, '#ffffff', g, 120, 2, 0.25); x.fillStyle = c[1]; x.fillRect(0, S * 0.62, S, S * 0.38); x.fillStyle = shade(c[1], -0.14); for (let i = 0; i < 4; i++) x.fillRect(i * 64 + 61, S * 0.66, 3, S * 0.34); x.fillStyle = shade(c[1], 0.12); x.fillRect(0, S * 0.62, S, 9); return [1.2, 0]; },
  brick(x, c) { fillBg(x, c[1]); x.fillStyle = c[0]; for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { x.fillStyle = shade(c[0], ((r * 7 + i * 3) % 5 - 2) * 0.03); rr(x, i * 64 + (r % 2 ? 32 : 0) + 3, r * 32 + 3, 58, 26, 5); } return [1.0, 1.0]; },
  cloud(x, c) { fillBg(x, c[0]); x.fillStyle = c[1]; for (const [cx, cy, s] of [[60, 70, 1], [190, 180, 1.15], [200, 40, 0.6], [50, 200, 0.7]]) { for (const [dx, dy, r] of [[-22, 6, 18], [0, -4, 24], [24, 6, 17], [0, 10, 20]]) dotWrap(x, cx + dx * s, cy + dy * s, r * s); } return [1.4, 1.4]; },
  star(x, c, g) { fillBg(x, c[0]); x.fillStyle = c[1]; for (let i = 0; i < 26; i++) { const px = g.next() * S, py = g.next() * S, r = 1.5 + g.next() * 2.5; dot(x, px, py, r); } for (const [px, py, r] of [[50, 60, 13], [180, 150, 10], [120, 220, 8]]) star(x, px, py, r); return [1.4, 1.4]; },
  wave(x, c) { fillBg(x, c[0]); x.strokeStyle = c[1]; x.lineWidth = 3; for (let r = -1; r < 9; r++) for (let i = -1; i < 5; i++) { const cx = i * 64 + (r % 2 ? 32 : 0), cy = r * 32 + 32; for (const rad of [30, 21, 12]) { x.beginPath(); x.arc(cx, cy, rad, Math.PI, TAU); x.stroke(); } } return [0.8, 0.8]; },
  diamond(x, c) { fillBg(x, c[0]); x.fillStyle = c[1]; for (let r = -1; r < 5; r++) for (let i = -1; i < 5; i++) { const cx = i * 64 + (r % 2 ? 32 : 0) + 32, cy = r * 64 + 32; x.beginPath(); x.moveTo(cx, cy - 26); x.lineTo(cx + 18, cy); x.lineTo(cx, cy + 26); x.lineTo(cx - 18, cy); x.fill(); } x.fillStyle = c[0]; for (let r = -1; r < 5; r++) for (let i = -1; i < 5; i++) dot(x, i * 64 + (r % 2 ? 32 : 0) + 32, r * 64 + 32, 4); return [0.7, 0.7]; },
  flower(x, c) { fillBg(x, c[0]); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const cx = i * 64 + (r % 2 ? 48 : 16), cy = r * 64 + 32; x.fillStyle = c[2] || c[1]; rr(x, cx - 2, cy + 6, 4, 18, 2); x.fillStyle = c[1]; for (let k = 0; k < 5; k++) dot(x, cx + Math.cos(k * 1.257) * 8, cy + Math.sin(k * 1.257) * 8, 6); x.fillStyle = '#fff3c4'; dot(x, cx, cy, 4); } return [0.8, 0.8]; },
  tile(x, c) { fillBg(x, c[1]); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { x.fillStyle = shade(c[0], ((r + i) % 2) * -0.06); rr(x, i * 64 + 3, r * 64 + 3, 58, 58, 6); } return [0.8, 0.8]; },
  bamboo(x, c) { fillBg(x, c[0]); for (let i = 0; i < 4; i++) { const px = i * 64 + 22 + (i % 2) * 12; x.fillStyle = shade(c[1], (i % 2) * 0.1); x.fillRect(px, 0, 14, S); x.fillStyle = shade(c[1], -0.22); for (let k = 0; k < 4; k++) x.fillRect(px - 1, k * 64 + 20 + i * 11, 16, 3); x.fillStyle = c[1]; leaf(x, px + 16, 60 + i * 40, 0.5); leaf(x, px - 2, 150 - i * 20, 2.6); } return [1.0, 1.0]; },
  drip(x, c, g) { fillBg(x, c[0]); x.fillStyle = c[1]; x.fillRect(0, 0, S, 34); for (let i = 0; i < 9; i++) { const px = i * 28.4 + 4, len = 30 + g.next() * 90, w = 14 + g.next() * 8; rr(x, px, 20, w, len, w / 2); } return [1.3, 0]; },
  concrete(x, c, g) { fillBg(x, c[0]); speckle(x, c[1], g, 500, 3, 0.5); speckle(x, '#ffffff', g, 200, 2, 0.25); x.fillStyle = shade(c[0], -0.12); for (const [px, py] of [[32, 32], [224, 32], [32, 224], [224, 224]]) dot(x, px, py, 6); x.fillRect(0, 0, S, 2); x.fillRect(0, 0, 2, S); return [1.3, 1.3]; },
  // ---- floors
  plank(x, c, g) { fillBg(x, c[0]); for (let r = 0; r < 4; r++) { const off = (r % 2) * 100 + r * 23; for (let i = -1; i < 3; i++) { x.fillStyle = shade(c[0], (g.next() - 0.5) * 0.12); x.fillRect(i * 170 + off % 170, r * 64, 168, 62); } x.fillStyle = c[1]; x.fillRect(0, r * 64 + 62, S, 2); for (let i = -1; i < 3; i++) x.fillRect(i * 170 + off % 170 + 168, r * 64, 2, 64); } return [1.1, 1.1]; },
  herring(x, c) { fillBg(x, c[1]); for (let r = -1; r < 5; r++) for (let i = -1; i < 5; i++) { x.save(); x.translate(i * 64 + 32, r * 64 + 32); x.rotate(((i + r) % 2 ? 1 : -1) * Math.PI / 4); x.fillStyle = shade(c[0], ((i * 3 + r) % 3 - 1) * 0.06); rr(x, -40, -13, 80, 26, 3); x.restore(); } return [0.9, 0.9]; },
  tatami(x, c, g) { fillBg(x, c[0]); x.strokeStyle = shade(c[0], -0.07); x.lineWidth = 1; for (let i = 0; i < S; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, S); x.stroke(); } x.fillStyle = c[1]; x.fillRect(0, 0, S, 9); x.fillRect(0, 0, 9, S); x.fillRect(S / 2, 0, 9, S / 2); x.fillRect(0, S / 2, S, 9); return [1.8, 1.8]; },
  checker(x, c) { for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { x.fillStyle = (r + i) % 2 ? c[1] : c[0]; x.fillRect(i * 64, r * 64, 64, 64); } return [1.6, 1.6]; },
  carpet(x, c, g) { fillBg(x, c[0]); speckle(x, c[1], g, 1400, 2, 0.7); speckle(x, '#ffffff', g, 500, 1.5, 0.18); return [1.0, 1.0]; },
  stone(x, c, g) { fillBg(x, c[1]); const P = [[4, 4, 120, 76], [130, 4, 122, 56], [130, 66, 60, 70], [196, 66, 56, 110], [4, 86, 120, 50], [4, 142, 70, 110], [80, 142, 110, 60], [80, 208, 172, 44], [196, 182, 56, 20]]; for (const [px, py, w, h] of P) { x.fillStyle = shade(c[0], (g.next() - 0.5) * 0.14); rr(x, px, py, w - 4, h - 4, 12); } return [1.4, 1.4]; },
  marble(x, c, g) { fillBg(x, c[0]); x.strokeStyle = c[1]; x.globalAlpha = 0.6; for (let i = 0; i < 7; i++) { x.lineWidth = 1 + g.next() * 2.5; x.beginPath(); let px = g.next() * S, py = 0; x.moveTo(px, py); while (py < S) { px += (g.next() - 0.5) * 50; py += 20 + g.next() * 30; x.lineTo(px, py); } x.stroke(); } x.globalAlpha = 1; x.fillStyle = shade(c[1], -0.1); x.fillRect(0, 0, S, 2); x.fillRect(0, 0, 2, S); return [1.6, 1.6]; },
  grass(x, c, g) { fillBg(x, c[0]); for (let i = 0; i < 420; i++) { x.strokeStyle = g.chance(0.5) ? c[1] : shade(c[0], 0.12); x.lineWidth = 2; const px = g.next() * S, py = g.next() * S; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (g.next() - 0.5) * 6, py - 5 - g.next() * 6); x.stroke(); } x.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) dot(x, 20 + g.next() * 216, 20 + g.next() * 216, 3); return [1.2, 1.2]; },
  sand(x, c, g) { fillBg(x, c[0]); speckle(x, c[1], g, 900, 2, 0.6); x.strokeStyle = c[1]; x.lineWidth = 3; x.globalAlpha = 0.5; for (let r = 0; r < 4; r++) { x.beginPath(); for (let px = 0; px <= S; px += 8) x.lineTo(px, r * 64 + 30 + Math.sin((px / S) * TAU * 2 + r) * 7); x.stroke(); } x.globalAlpha = 1; return [1.3, 1.3]; },
  cloudfloor(x, c) { fillBg(x, c[0]); x.fillStyle = c[1]; for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) dotWrap(x, i * 64 + (r % 2 ? 40 : 8), r * 64 + 20 + (i % 2) * 14, 34); return [1.2, 1.2]; },
  puzzle(x, c) { for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { x.fillStyle = c[(i + r * 3) % c.length]; x.fillRect(i * 64, r * 64, 64, 64); } for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { x.fillStyle = c[(i + r * 3) % c.length]; dot(x, i * 64 + 64, r * 64 + 32, 9); dot(x, i * 64 + 32, r * 64 + 64, 9); if (i === 3) dot(x, 0, r * 64 + 32, 9); if (r === 3) dot(x, i * 64 + 32, 0, 9); } return [1.6, 1.6]; },
  grid(x, c) { fillBg(x, c[0]); x.strokeStyle = c[1]; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, S); x.moveTo(0, i * 64); x.lineTo(S, i * 64); x.stroke(); } x.fillStyle = c[1]; dot(x, 64, 64, 6); dot(x, 192, 192, 6); return [1.0, 1.0]; },
};

function fillBg(x, c) { x.fillStyle = c; x.fillRect(0, 0, S, S); }
function dot(x, px, py, r) { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
function dotWrap(x, px, py, r) { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (px + dx > -r && px + dx < S + r && py + dy > -r && py + dy < S + r) dot(x, px + dx, py + dy, r); }
function rr(x, px, py, w, h, r) { x.beginPath(); x.roundRect(px, py, w, h, r); x.fill(); }
function star(x, cx, cy, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, q = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.fill(); }
function leaf(x, px, py, a) { x.save(); x.translate(px, py); x.rotate(a); x.beginPath(); x.ellipse(14, 0, 16, 5, 0, 0, TAU); x.fill(); x.restore(); }
function speckle(x, c, g, n, r, alpha) { x.fillStyle = c; x.globalAlpha = alpha; for (let i = 0; i < n; i++) dot(x, g.next() * S, g.next() * S, g.next() * r + 0.4); x.globalAlpha = 1; }
function shade(hex, d) { const c = new THREE.Color(hex); const h = {}; c.getHSL(h); c.setHSL(h.h, h.s, Math.min(1, Math.max(0, h.l + d))); return '#' + c.getHexString(); }

export function surfaceCanvas(def) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  const x = cv.getContext('2d');
  const tile = (PAINT[def.pat] || PAINT.plain)(x, def.c, makeRng(7));
  return { canvas: cv, tile };
}
// { tex, tile: [w, h] } - cached per surface id
export function surfaceTexture(def) {
  let t = cache.get(def.id);
  if (!t) {
    const { canvas, tile } = surfaceCanvas(def);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
    t = { tex, tile }; cache.set(def.id, t);
  }
  return t;
}
// a small flat picture of a surface for shop lists (CSS background)
const urls = new Map();
export function surfaceUrl(def) {
  if (!urls.has(def.id)) urls.set(def.id, surfaceCanvas(def).canvas.toDataURL('image/png'));
  return urls.get(def.id);
}
export const SURFACE_PATTERNS = Object.keys(PAINT);
