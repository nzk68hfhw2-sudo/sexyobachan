// Fluffy cat renderer. Every hair is drawn as a curve; strands are batched by colour
// so a whole cat (~1100 strands) costs only ~30 stroke calls per frame.
import { FUR_COLORS, WEARABLES } from './data.js';

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- colour helpers ----
export function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0')).join('');
}
export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex([lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)]);
}
export function shade(hex, amt) { return amt >= 0 ? mix(hex, '#ffffff', amt) : mix(hex, '#2a2030', -amt); }

function vnoise(x, y) {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}
function snoise(x, y) { // smooth-ish value noise
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = vnoise(xi, yi), b = vnoise(xi + 1, yi), c = vnoise(xi, yi + 1), d = vnoise(xi + 1, yi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

// ---- fur pattern: returns palette index 0 main / 1 sub / 2 sub2 / 3 light ----
function patIdx(pattern, part, u, v) {
  const n = (snoise(u * 3 + 7, v * 3 + 3) - 0.5) * 0.18;
  const muzzle = part === 'head' && ((u / 0.42) ** 2 + ((v - 0.5) / 0.3) ** 2) < 1 + n;
  const chest = part === 'body' && ((u / 0.46) ** 2 + ((v + 0.25) / 0.7) ** 2) < 1 + n;
  switch (pattern) {
    case 'tabby': {
      if (muzzle || chest) return 3;
      if (part === 'paw') return 3;
      if (part === 'head') {
        if (v < -0.2 && Math.abs(u) < 0.55 && Math.sin(u * 19 + n * 4) > 0.45) return 1;
        if (Math.abs(u) > 0.55 && v > -0.15 && v < 0.45 && Math.sin(v * 15 + Math.abs(u) * 4) > 0.55) return 1;
        return 0;
      }
      if (part === 'body') return Math.sin(v * 9 + u * u * 5 + n * 6) > 0.3 ? 1 : 0;
      if (part === 'tail') return Math.sin(u * 24) > 0.15 ? (u > 0.85 ? 2 : 1) : 0;
      if (part === 'ear') return 1;
      return 0;
    }
    case 'mike': {
      const d = (x, y, r) => ((u - x) ** 2 + (v - y) ** 2) < (r + n) ** 2;
      if (part === 'head') { if (d(-0.5, -0.55, 0.52)) return 1; if (d(0.55, -0.6, 0.45)) return 2; return muzzle ? 3 : 0; }
      if (part === 'body') { if (d(0.6, -0.25, 0.5)) return 1; if (d(-0.65, 0.15, 0.42)) return 2; if (d(0.2, 0.7, 0.25)) return 1; return 0; }
      if (part === 'tail') return u < 0.45 ? 1 : (u < 0.8 ? 2 : 1);
      if (part === 'ear') return u < 0 ? 1 : 2;
      if (part === 'earR') return 2;
      return 0;
    }
    case 'hachi': {
      if (part === 'head') { const white = v > -0.48 + 1.6 * Math.abs(u) + n * 0.5 || v > 0.62; return white ? 0 : 1; }
      if (part === 'body') { const white = (Math.abs(u) < 0.58 - (v + 1) * 0.08 + n && v > -0.85) || v > 0.62; return white ? 0 : 1; }
      if (part === 'paw') return 3;
      return 1;
    }
    case 'siamese': {
      if (part === 'head') {
        const d = Math.hypot(u / 1.1, (v - 0.42) / 0.85);
        return d < 0.3 + n ? 1 : (d < 0.4 + n ? 2 : 0);
      }
      if (part === 'body') return chest ? 3 : 0;
      if (part === 'paw') return 1;
      if (part === 'tail') return u > 0.12 ? 1 : 0;
      return 1;
    }
    case 'dream': {
      if (muzzle || chest) return 3;
      if (part === 'head') return v + n < -0.35 ? 1 : 0;
      if (part === 'body') return v + n > 0.25 ? 2 : (v + n > -0.3 ? 1 : 0);
      if (part === 'tail') return u < 0.33 ? 0 : (u < 0.66 ? 1 : 2);
      if (part === 'ear') return 1;
      return 0;
    }
    default: {
      if (muzzle || chest) return 3;
      return 0;
    }
  }
}

// ---- stage dimensions (kitten -> master). y is negative upward, floor at 0 ----
const STAGE_DIM = [
  { hx: 0.352, hy: 0.305, bx: 0.245, by: 0.2,  ear: 0.17,  eyeK: 1.14, tail: 0.42, fur: 0.034 },
  { hx: 0.34,  hy: 0.293, bx: 0.272, by: 0.222, ear: 0.178, eyeK: 1.06, tail: 0.48, fur: 0.042 },
  { hx: 0.332, hy: 0.285, bx: 0.29,  by: 0.238, ear: 0.18,  eyeK: 1.0,  tail: 0.52, fur: 0.05 },
  { hx: 0.336, hy: 0.288, bx: 0.302, by: 0.248, ear: 0.18,  eyeK: 1.0,  tail: 0.55, fur: 0.056 },
];

export function heartPath(ctx, x, y, s) {
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 0.1, y + s * 0.2, x - s * 0.55, y + s * 0.05, x - s * 0.5, y - s * 0.22);
  ctx.bezierCurveTo(x - s * 0.45, y - s * 0.52, x - s * 0.05, y - s * 0.5, x, y - s * 0.22);
  ctx.bezierCurveTo(x + s * 0.05, y - s * 0.5, x + s * 0.45, y - s * 0.52, x + s * 0.5, y - s * 0.22);
  ctx.bezierCurveTo(x + s * 0.55, y + s * 0.05, x + s * 0.1, y + s * 0.2, x, y + s * 0.35);
}
export function starPath(ctx, x, y, r, rot = -Math.PI / 2, pts = 5, inner = 0.45) {
  for (let i = 0; i < pts * 2; i++) {
    const a = rot + (i * Math.PI) / pts;
    const rr = i % 2 ? r * inner : r;
    i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}
function ellipsePath(ctx, x, y, rx, ry, rot = 0) { ctx.ellipse(x, y, Math.max(rx, 0.0001), Math.max(ry, 0.0001), rot, 0, TAU); }

export const EXPRESSIONS = ['normal', 'happy', 'heart', 'sleepy', 'sleeping', 'sad', 'surprised', 'sulky'];

export class CatRenderer {
  constructor({ quality = 1 } = {}) {
    this.quality = quality;
    this._key = '';
  }

  setup(colorId, level = 1) {
    const stage = level >= 20 ? 3 : level >= 10 ? 2 : level >= 5 ? 1 : 0;
    const key = `${colorId}|${stage}|${this.quality}`;
    this.level = level;
    // fur grows longer with level (continuous, not only per stage)
    this.furLen = STAGE_DIM[stage].fur * (1 + Math.min(level, 40) * 0.012);
    if (key === this._key) return;
    this._key = key;
    this.colorId = colorId;
    this.color = FUR_COLORS[colorId] || FUR_COLORS.shiro;
    this.stage = stage;
    this.dim = STAGE_DIM[stage];
    this._buildPalette();
    this._buildTextures();
    this._buildStrands();
  }

  _buildPalette() {
    const pal = this.color.pal;
    this.batchColors = [];
    for (let i = 0; i < 4; i++) {
      const base = pal[i];
      const dark = this.colorId === 'kuro' ? shade(base, -0.25) : shade(base, -0.13);
      const light = this.colorId === 'kuro' ? shade(base, 0.14) : shade(base, 0.3);
      this.batchColors.push(dark, base, light);
    }
  }

  _makeTex(part, w = 96, h = 96) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    const img = g.createImageData(w, h);
    const pal = this.color.pal.map(hexToRgb);
    const L = [-0.45, -0.65, 0.62];
    const ll = Math.hypot(...L);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = (x + 0.5) / w * 2 - 1, v = (y + 0.5) / h * 2 - 1;
        const rr = u * u + v * v;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(rr, 1)));
        const diff = Math.max(0, (u * L[0] + v * L[1] + nz * L[2]) / ll);
        const base = pal[patIdx(this.color.pattern, part, u, v)];
        const k = 0.86 + diff * 0.2 - Math.max(0, rr - 0.75) * 0.25;
        const i = (y * w + x) * 4;
        img.data[i] = clamp(base[0] * k + (k > 1 ? (k - 1) * 120 : 0), 0, 255);
        img.data[i + 1] = clamp(base[1] * k + (k > 1 ? (k - 1) * 120 : 0), 0, 255);
        img.data[i + 2] = clamp(base[2] * k + (k > 1 ? (k - 1) * 120 : 0), 0, 255);
        img.data[i + 3] = 255;
      }
    }
    blurImage(img, w, h, Math.max(1, Math.round(w / 40)));
    g.putImageData(img, 0, 0);
    return c;
  }

  _buildTextures() {
    this.tex = { head: this._makeTex('head'), body: this._makeTex('body'), paw: this._makeTex('paw', 32, 32) };
    const p = this.color.pattern;
    this.earColorL = this.color.pal[patIdx(p, 'ear', -0.5, 0)];
    this.earColorR = this.color.pal[patIdx(p, p === 'mike' ? 'earR' : 'ear', 0.5, 0)];
  }

  _buildStrands() {
    const q = this.quality;
    const R = rng(1234 + this.stage * 77);
    const pat = this.color.pattern;
    const d = this.dim;
    // batches[ (idx*3+shade) + (interior?12:0) ] -> list
    const groups = {};
    const add = (part, s) => {
      const shadeI = R() < 0.25 ? 0 : R() < 0.66 ? 1 : 2;
      const key = (s.col * 3 + shadeI) + (s.inner ? 12 : 0);
      s.phase = R() * TAU;
      s.flex = 0.6 + R() * 0.8;
      s.curl = (R() - 0.5) * 0.5;
      (groups[part + ':' + key] ||= { key, part, inner: !!s.inner, list: [] }).list.push(s);
    };
    const normalAngle = (th, rx, ry) => Math.atan2(Math.sin(th) / ry, Math.cos(th) / rx);
    const downTangent = (th, rx, ry) => {
      let tx = -Math.sin(th) * rx, ty = Math.cos(th) * ry;
      if (ty < 0) { tx = -tx; ty = -ty; }
      return Math.atan2(ty, tx);
    };

    // head edge
    const nHE = Math.round(270 * q);
    for (let i = 0; i < nHE; i++) {
      const th = (i / nHE) * TAU + (R() - 0.5) * 0.05;
      const c = Math.cos(th), s = Math.sin(th);
      let len = 0.85 + R() * 0.35;
      let bend = 0;
      if (Math.abs(c) > 0.72 && s > -0.35) { len = 1.45 + R() * 0.55; bend = 0.35 * Math.sign(c); } // cheek ruff
      if (s < -0.7) len *= 0.72;
      if (s > 0.85) len *= 1.15;
      const r = 0.9 + R() * 0.07;
      const u = c * r, v = s * r;
      add('head', {
        u, v, a: normalAngle(th, d.hx, d.hy), t: downTangent(th, d.hx, d.hy), len, bend,
        col: patIdx(pat, 'head', u * 0.95, v * 0.95), w: 1,
      });
    }
    // head interior (texture)
    const nHI = Math.round(210 * q);
    for (let i = 0; i < nHI; i++) {
      const rr = Math.sqrt(R()) * 0.86, th = R() * TAU;
      const u = Math.cos(th) * rr, v = Math.sin(th) * rr;
      const face = Math.abs(u) < 0.72 && v > -0.2 && v < 0.78;
      if (face && R() < 0.75) continue;
      const a = Math.atan2(v - 0.25, u) * 0.6 + Math.PI / 2 * 0.4;
      add('head', { u, v, a, t: Math.PI / 2, len: face ? 0.3 : 0.48, inner: true, col: patIdx(pat, 'head', u, v), w: 0.8 });
    }
    // body edge
    const nBE = Math.round(210 * q);
    for (let i = 0; i < nBE; i++) {
      const th = (i / nBE) * TAU + (R() - 0.5) * 0.06;
      const c = Math.cos(th), s = Math.sin(th);
      if (s < -0.5 && Math.abs(c) < 0.8) continue;
      const r = 0.9 + R() * 0.07;
      const u = c * r, v = s * r;
      let len = 0.9 + R() * 0.35;
      if (s > 0.2 && Math.abs(c) > 0.4) len *= 1.2;
      if (s > 0.9) len *= 0.55;
      add('body', { u, v, a: normalAngle(th, d.bx, d.by), t: downTangent(th, d.bx, d.by), len, bend: 0, col: patIdx(pat, 'body', u, v), w: 1 });
    }
    // body interior
    const nBI = Math.round(150 * q);
    for (let i = 0; i < nBI; i++) {
      const rr = Math.sqrt(R()) * 0.88, th = R() * TAU;
      const u = Math.cos(th) * rr, v = Math.sin(th) * rr;
      if (v < -0.55) continue;
      const a = Math.atan2(v + 0.7, u);
      add('body', { u, v, a, t: Math.PI / 2, len: 0.5, inner: true, col: patIdx(pat, 'body', u, v), w: 0.8 });
    }
    // chest ruff (fluffy bib under the chin)
    const nCR = Math.round(80 * q);
    for (let i = 0; i < nCR; i++) {
      const u = (R() * 2 - 1) * 0.5, v = -0.75 + R() * 0.55;
      add('chest', { u, v, a: Math.PI / 2 + u * 0.9, t: Math.PI / 2, len: 1.15 + R() * 0.55, bend: u * 0.4, col: patIdx(pat, 'body', u, v), w: 1.1 });
    }
    // tail
    const nT = Math.round(140 * q);
    for (let i = 0; i < nT; i++) {
      const sp = Math.pow(R(), 0.85);
      const side = R() < 0.5 ? -1 : 1;
      add('tail', { s: sp, side, off: R() * 0.8, len: 0.9 + sp * 0.7 + R() * 0.3, col: patIdx(pat, 'tail', sp, 0), w: 1 });
    }
    // paws (front) and hind feet
    for (const [part, n] of [['pawL', 26], ['pawR', 26], ['hindL', 20], ['hindR', 20]]) {
      for (let i = 0; i < Math.round(n * q); i++) {
        const th = Math.PI + (i / n) * Math.PI + (R() - 0.5) * 0.1; // upper half + sides
        const c = Math.cos(th), s = Math.sin(th);
        add(part, { u: c * 0.9, v: s * 0.9, a: Math.atan2(s, c), t: Math.PI / 2, len: 0.45 + R() * 0.25, bend: 0, col: patIdx(pat, 'paw', c, s), w: 0.9 });
      }
    }
    // group by part for draw order
    this.groups = Object.values(groups);
    this.byPart = {};
    for (const g of this.groups) (this.byPart[g.part] ||= []).push(g);
  }

  // Compute geometry for the current pose
  geometry(st, t) {
    const d = this.dim;
    const lie = st.lie || 0, eat = st.eat || 0;
    const br = st.breathe === false ? 0 : Math.sin(t * TAU / (lie > 0.5 ? 4.2 : 3.2));
    const bodyS = { cx: lerp(0, 0.06, lie), rx: lerp(d.bx, d.bx * 1.36, lie), ry: lerp(d.by, d.by * 0.74, lie) };
    bodyS.ry *= 1 + br * (lie > 0.5 ? 0.03 : 0.018);
    bodyS.rx *= 1 + br * 0.008;
    bodyS.cy = -bodyS.ry;
    const sitHead = { cx: 0, cy: -(2 * d.by * 0.98) - d.hy * 0.62 };
    const lieHead = { cx: -bodyS.rx * 0.78, cy: -d.hy * 0.93 };
    const head = {
      cx: lerp(sitHead.cx, lieHead.cx, lie) + (st.headX || 0),
      cy: lerp(sitHead.cy, lieHead.cy, lie) + eat * 0.13 - br * 0.005 + (st.headY || 0),
      rx: d.hx, ry: d.hy,
      rot: lerp(st.tilt || 0, -0.14, lie),
    };
    // tail chain
    const n = 12;
    const segLen = d.tail / n;
    const pts = [];
    let x = bodyS.cx + bodyS.rx * lerp(0.82, 0.86, lie), y = bodyS.cy + bodyS.ry * lerp(0.55, 0.45, lie);
    pts.push([x, y]);
    const wag = st.tailWag ?? 0.25, sp = st.tailSpeed ?? 1.6;
    for (let i = 0; i < n; i++) {
      const k = i / n;
      let a;
      if (lie > 0.5) {
        a = lerp(0.2, Math.PI * 0.98, Math.pow(k, 0.9)) + Math.sin(t * sp * 0.6 - i * 0.4) * wag * 0.25 * k;
      } else {
        a = -0.15 - k * 1.85 + Math.sin(t * sp - i * 0.45) * wag * k * 1.1 - (st.tailUp || 0) * (1 - k) * 0.6;
      }
      x += Math.cos(a) * segLen; y += Math.sin(a) * segLen;
      pts.push([x, y]);
    }
    const thick = d.bx * 0.27 * (1 + (st.puff || 0) * 0.6);
    return { body: bodyS, head, tail: { pts, thick }, br };
  }

  /**
   * Draw the cat. (x, y) = floor point under the cat, size = cat height in px.
   * st: { expr, blink, look:{x,y}, lie, eat, tilt, earL, earR, tailWag, tailSpeed, mouth,
   *       fluff (0..1), comb:[{x,y,vx,vy,s}] in local units, equip:{head,ribbon,face,neck}, tear, puff }
   */
  draw(ctx, x, y, size, t, st = {}) {
    if (!this.groups) return;
    const G = this.geometry(st, t);
    this.lastGeom = G;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // soft floor shadow
    ctx.fillStyle = 'rgba(120, 90, 110, 0.16)';
    ctx.beginPath();
    ellipsePath(ctx, G.body.cx + (st.lie ? -0.05 : 0), 0.005, G.body.rx * (1.25 + (st.lie || 0) * 0.3), 0.05, 0);
    ctx.fill();

    const fluff = clamp(st.fluff ?? 0.8, 0, 1);
    const ctxS = { st, t, fluff, G, comb: st.comb || [] };

    this._drawTail(ctx, ctxS);
    // hind feet
    this._drawPaw(ctx, ctxS, 'hindL', G.body.cx - G.body.rx * 0.78, -0.032, 0.085, 0.045, st.lie);
    this._drawPaw(ctx, ctxS, 'hindR', G.body.cx + G.body.rx * 0.78, -0.032, 0.085, 0.045, st.lie);
    // body
    this._fillTex(ctx, this.tex.body, G.body.cx, G.body.cy, G.body.rx, G.body.ry, 0);
    this._strands(ctx, ctxS, 'body', G.body);
    // front paws
    if ((st.lie || 0) < 0.5) {
      const py = -0.035;
      this._drawPaw(ctx, ctxS, 'pawL', -0.105, py, 0.072, 0.05, 0);
      this._drawPaw(ctx, ctxS, 'pawR', 0.105 + (st.pawLift || 0) * 0.02, py - (st.pawLift || 0) * 0.12, 0.072, 0.05, 0);
    }
    this._strands(ctx, ctxS, 'chest', { cx: G.head.cx * 0.6, cy: G.body.cy - G.body.ry * 0.25, rx: G.body.rx, ry: G.body.ry, rot: 0 });
    // ears + head
    this._drawEars(ctx, ctxS);
    this._fillTex(ctx, this.tex.head, G.head.cx, G.head.cy, G.head.rx, G.head.ry, G.head.rot);
    this._strands(ctx, ctxS, 'head', G.head);
    this._drawEarTufts(ctx, ctxS);
    // face + wearables in head frame
    ctx.save();
    ctx.translate(G.head.cx, G.head.cy);
    ctx.rotate(G.head.rot);
    const eq = st.equip || {};
    if (eq.neck) this._drawNeck(ctx, eq.neck);
    this._drawFace(ctx, st, t);
    if (eq.face) this._drawGlasses(ctx, eq.face);
    if (eq.ribbon) this._drawRibbon(ctx, eq.ribbon);
    if (eq.head) this._drawHat(ctx, eq.head);
    ctx.restore();
    ctx.restore();
  }

  // local point (from head/mouth etc.) -> unit coords used by the scene for bubbles & hit tests
  partPoint(part, u, v) {
    const G = this.lastGeom;
    if (!G) return [0, 0];
    const p = G[part];
    const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0);
    const px = u * p.rx, py = v * p.ry;
    return [p.cx + px * c - py * s, p.cy + px * s + py * c];
  }

  _fillTex(ctx, tex, cx, cy, rx, ry, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    ellipsePath(ctx, 0, 0, rx, ry, 0);
    ctx.clip();
    ctx.drawImage(tex, -rx, -ry, rx * 2, ry * 2);
    ctx.restore();
  }

  _strands(ctx, S, part, P) {
    const groups = this.byPart[part];
    if (!groups) return;
    const { t, fluff, comb } = S;
    const L0 = this.furLen;
    const flat = 0.1 + (1 - fluff) * 0.8;
    const lenK = 0.45 + fluff * 0.55;
    const c = Math.cos(P.rot || 0), s = Math.sin(P.rot || 0);
    const wind = Math.sin(t * 0.7) * 0.05;
    for (const g of groups) {
      const soft = new Path2D(), core = new Path2D();
      for (const h of g.list) {
        const lx = h.u * P.rx, ly = h.v * P.ry;
        const rx = P.cx + lx * c - ly * s, ry = P.cy + lx * s + ly * c;
        // direction: outward normal blended toward lying-down tangent and gravity
        let a = h.a + (P.rot || 0);
        const tdir = h.t + (P.rot || 0);
        a = angLerp(a, tdir, flat + (h.inner ? 0.2 : 0));
        a = angLerp(a, Math.PI / 2, 0.12);
        a += (h.bend || 0) * 0.5;
        const sway = Math.sin(t * 1.7 + h.phase) * 0.1 * h.flex + wind * h.flex;
        const L = L0 * h.len * lenK;
        let tx = rx + Math.cos(a + sway + h.curl) * L, ty = ry + Math.sin(a + sway + h.curl) * L;
        const mx = rx + Math.cos(a) * L * 0.55, my = ry + Math.sin(a) * L * 0.55;
        for (const cb of comb) {
          const dx = rx - cb.x, dy = ry - cb.y;
          const dd = dx * dx + dy * dy;
          if (dd < 0.016) {
            const f = (1 - dd / 0.016) * cb.s;
            tx += cb.vx * f * L * 1.4; ty += cb.vy * f * L * 1.4;
          }
        }
        soft.moveTo(rx, ry);
        soft.quadraticCurveTo(mx, my, tx, ty);
        core.moveTo(rx, ry);
        core.quadraticCurveTo(lerp(rx, mx, 0.75), lerp(ry, my, 0.75), lerp(rx, tx, 0.72), lerp(ry, ty, 0.72));
      }
      const lw = (g.inner ? 0.0058 : 0.0072) * (this.stage === 0 ? 0.9 : 1);
      ctx.strokeStyle = this.batchColors[g.key % 12];
      ctx.globalAlpha = g.inner ? 0.25 : 0.4;
      ctx.lineWidth = lw * 1.9;
      ctx.stroke(soft);
      ctx.globalAlpha = g.inner ? 0.5 : 1;
      ctx.lineWidth = lw;
      ctx.stroke(core);
    }
    ctx.globalAlpha = 1;
  }

  _drawTail(ctx, S) {
    const { pts, thick } = S.G.tail;
    const pal = this.color.pal;
    const pat = this.color.pattern;
    const n = pts.length - 1;
    // body of tail: overlapping round segments coloured by pattern
    for (let i = 0; i < n; i++) {
      const k = i / n;
      ctx.strokeStyle = shade(pal[patIdx(pat, 'tail', k, 0)], -0.04);
      ctx.lineWidth = thick * 2 * (0.85 + k * 0.25);
      ctx.beginPath();
      ctx.moveTo(pts[i][0], pts[i][1]);
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      ctx.stroke();
    }
    const groups = this.byPart.tail;
    if (!groups) return;
    const L0 = this.furLen;
    const lenK = 0.62 + S.fluff * 0.38;
    for (const g of groups) {
      ctx.beginPath();
      ctx.strokeStyle = this.batchColors[g.key % 12];
      ctx.lineWidth = 0.0078;
      for (const h of g.list) {
        const f = h.s * n;
        const i = Math.min(n - 1, Math.floor(f)), fr = f - i;
        const x = lerp(pts[i][0], pts[i + 1][0], fr), y = lerp(pts[i][1], pts[i + 1][1], fr);
        const ta = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
        const na = ta + h.side * Math.PI / 2;
        const rr = thick * (0.85 + h.s * 0.25) * (0.55 + h.off * 0.4);
        const rx = x + Math.cos(na) * rr, ry = y + Math.sin(na) * rr;
        const a = angLerp(na, ta, 0.35 + (1 - S.fluff) * 0.4) + Math.sin(S.t * 2 + h.phase) * 0.1;
        const L = L0 * h.len * lenK;
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(rx + Math.cos(na) * L * 0.5, ry + Math.sin(na) * L * 0.5, rx + Math.cos(a) * L, ry + Math.sin(a) * L);
      }
      ctx.stroke();
    }
  }

  _drawPaw(ctx, S, part, x, y, rx, ry, lie) {
    if (lie > 0.5 && part.startsWith('hind')) { x = S.G.body.cx + (part === 'hindL' ? -1 : 1) * S.G.body.rx * 0.6; }
    this._fillTex(ctx, this.tex.paw, x, y, rx, ry, 0);
    this._strands(ctx, S, part, { cx: x, cy: y, rx, ry, rot: 0 });
    if (part.startsWith('paw')) {
      ctx.strokeStyle = shade(this.color.pal[patIdx(this.color.pattern, 'paw', 0, 0)], -0.22);
      ctx.lineWidth = 0.005;
      ctx.beginPath();
      for (const dx of [-0.022, 0.022]) { ctx.moveTo(x + dx, y + ry * 0.2); ctx.lineTo(x + dx, y + ry * 0.85); }
      ctx.stroke();
    }
  }

  _earPts(side, S) {
    const G = S.G, st = S.st, d = this.dim;
    const H = G.head;
    let spread = 0.62;
    if (st.expr === 'surprised') spread = 0.5;
    if (st.expr === 'sad') spread = 0.95;
    if (st.expr === 'sulky') spread = 0.78;
    if (st.expr === 'sleeping') spread = 0.72;
    const tw = side < 0 ? (st.earL || 0) : (st.earR || 0);
    const baseA = -Math.PI / 2 + side * spread;
    const bx = Math.cos(baseA) * H.rx * 0.86, by = Math.sin(baseA) * H.ry * 0.86;
    const dirA = -Math.PI / 2 + side * (spread * 0.78 + 0.1) + tw * side;
    const h = d.ear * (st.expr === 'sad' ? 0.9 : 1);
    const w = d.ear * 0.62;
    const pa = dirA + Math.PI / 2;
    const pts = [
      [bx - Math.cos(pa) * w, by - Math.sin(pa) * w],
      [bx + Math.cos(dirA) * h, by + Math.sin(dirA) * h],
      [bx + Math.cos(pa) * w, by + Math.sin(pa) * w],
    ];
    const c = Math.cos(H.rot), s = Math.sin(H.rot);
    return pts.map(([x, y]) => [H.cx + x * c - y * s, H.cy + x * s + y * c]);
  }

  _drawEars(ctx, S) {
    for (const side of [-1, 1]) {
      const [a, tip, b] = this._earPts(side, S);
      ctx.fillStyle = side < 0 ? this.earColorL : this.earColorR;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.quadraticCurveTo(lerp(a[0], tip[0], 0.6) - (tip[1] - a[1]) * 0.08 * side, lerp(a[1], tip[1], 0.6), tip[0], tip[1]);
      ctx.quadraticCurveTo(lerp(b[0], tip[0], 0.6), lerp(b[1], tip[1], 0.6), b[0], b[1]);
      ctx.closePath();
      ctx.fill();
      // inner
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const k = 0.62;
      const ia = [lerp(m[0], a[0], k), lerp(m[1], a[1], k)], ib = [lerp(m[0], b[0], k), lerp(m[1], b[1], k)];
      const it = [lerp(m[0], tip[0], 0.8), lerp(m[1], tip[1], 0.8)];
      ctx.fillStyle = this.color.ear;
      ctx.beginPath();
      ctx.moveTo(ia[0], ia[1]);
      ctx.quadraticCurveTo(lerp(ia[0], it[0], 0.6), lerp(ia[1], it[1], 0.6), it[0], it[1]);
      ctx.quadraticCurveTo(lerp(ib[0], it[0], 0.6), lerp(ib[1], it[1], 0.6), ib[0], ib[1]);
      ctx.closePath();
      ctx.fill();
      // fur on the ear edges
      ctx.strokeStyle = side < 0 ? this.earColorL : this.earColorR;
      ctx.lineWidth = 0.006;
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const k2 = i / 9;
        for (const [p, q] of [[a, tip], [b, tip]]) {
          const x = lerp(p[0], q[0], k2), y = lerp(p[1], q[1], k2);
          const na = Math.atan2(y - m[1], x - m[0]);
          const L = this.furLen * 0.45 * (1 - k2 * 0.5);
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(na) * L, y + Math.sin(na) * L);
        }
      }
      ctx.stroke();
    }
  }

  _drawEarTufts(ctx, S) {
    ctx.strokeStyle = shade(this.color.pal[3], 0.3);
    ctx.lineWidth = 0.0055;
    ctx.beginPath();
    for (const side of [-1, 1]) {
      const [a, tip, b] = this._earPts(side, S);
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      for (let i = 0; i < 6; i++) {
        const k = 0.15 + i * 0.07;
        const x = lerp(m[0], tip[0], k) + (i - 2.5) * 0.004, y = lerp(m[1], tip[1], k);
        const ang = Math.atan2(tip[1] - m[1], tip[0] - m[0]) + (i - 2.5) * 0.12 + Math.sin(S.t * 2 + i) * 0.05;
        const L = this.furLen * (0.7 + this.level * 0.01);
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + Math.cos(ang) * L * 0.5, y + Math.sin(ang) * L * 0.5, x + Math.cos(ang + 0.2 * side) * L, y + Math.sin(ang + 0.2 * side) * L);
      }
    }
    ctx.stroke();
  }

  // ---------- face ----------
  _drawFace(ctx, st, t) {
    const H = this.dim;
    const rx = H.hx, ry = H.hy;
    const K = H.eyeK;
    const ex = rx * 0.385, ey = ry * 0.13;
    const ew = rx * 0.158 * K, eh = rx * 0.182 * K;
    const ink = this.colorId === 'kuro' ? '#2a2230' : '#4a3a48';
    const expr = st.expr || 'normal';
    const look = st.look || { x: 0, y: 0 };
    const blink = clamp(st.blink || 0, 0, 1);

    // blush
    const blushA = { heart: 0.65, happy: 0.55, sulky: 0.6 }[expr] ?? 0.38;
    ctx.fillStyle = `rgba(247, 140, 170, ${blushA})`;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ellipsePath(ctx, sx * rx * 0.6, ry * 0.4, rx * 0.15, rx * 0.085, 0);
      ctx.fill();
    }
    if (expr === 'sulky') { // puffed cheek
      ctx.fillStyle = 'rgba(247, 140, 170, 0.35)';
      ctx.beginPath(); ellipsePath(ctx, rx * 0.62, ry * 0.38, rx * 0.2, rx * 0.13, 0); ctx.fill();
    }

    const lineW = 0.011;
    ctx.lineWidth = lineW;
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;

    const drawOpenEye = (sx, scaleY = 1, pupilK = 1, white = false) => {
      const cx = sx * ex, cy = ey;
      const h = eh * scaleY * (1 - blink);
      if (h < eh * 0.12) { // closed line
        ctx.beginPath();
        ctx.moveTo(cx - ew, cy);
        ctx.quadraticCurveTo(cx, cy + eh * 0.35, cx + ew, cy);
        ctx.stroke();
        return;
      }
      ctx.save();
      ctx.beginPath();
      ellipsePath(ctx, cx, cy, ew, h, 0);
      ctx.clip();
      // iris
      const g = ctx.createRadialGradient(cx, cy + h * 0.3, h * 0.1, cx, cy, h * 1.1);
      g.addColorStop(0, shade(this.color.eye, 0.35));
      g.addColorStop(0.55, this.color.eye);
      g.addColorStop(1, shade(this.color.eye, -0.45));
      ctx.fillStyle = white ? '#fffdfb' : g;
      ctx.fillRect(cx - ew, cy - h, ew * 2, h * 2);
      if (white) {
        ctx.fillStyle = g;
        ctx.beginPath(); ellipsePath(ctx, cx + look.x * ew * 0.3, cy + look.y * h * 0.2, ew * 0.55, h * 0.55, 0); ctx.fill();
      }
      // pupil
      ctx.fillStyle = '#2b2130';
      const px = cx + look.x * ew * 0.32, py = cy + look.y * h * 0.25;
      ctx.beginPath();
      ellipsePath(ctx, px, py, ew * 0.48 * pupilK, h * 0.72 * pupilK, 0);
      ctx.fill();
      // highlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ellipsePath(ctx, px - ew * 0.32, py - h * 0.35, ew * 0.3, ew * 0.3, 0); ctx.fill();
      ctx.beginPath(); ellipsePath(ctx, px + ew * 0.28, py + h * 0.3, ew * 0.14, ew * 0.14, 0); ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ellipsePath(ctx, cx, cy, ew, h, 0);
      ctx.lineWidth = 0.008;
      ctx.strokeStyle = ink;
      ctx.stroke();
      ctx.lineWidth = lineW;
    };

    const arcEye = (sx, up = true) => {
      const cx = sx * ex, cy = ey;
      ctx.beginPath();
      if (up) { ctx.moveTo(cx - ew * 0.95, cy + eh * 0.25); ctx.quadraticCurveTo(cx, cy - eh * 0.9, cx + ew * 0.95, cy + eh * 0.25); }
      else { ctx.moveTo(cx - ew * 0.95, cy - eh * 0.05); ctx.quadraticCurveTo(cx, cy + eh * 0.75, cx + ew * 0.95, cy - eh * 0.05); }
      ctx.lineWidth = 0.014;
      ctx.stroke();
      ctx.lineWidth = lineW;
    };

    switch (expr) {
      case 'happy': arcEye(-1); arcEye(1); break;
      case 'heart':
        for (const sx of [-1, 1]) {
          const s = ew * 2.5 * (1 + Math.sin(t * 8) * 0.06);
          ctx.fillStyle = '#f2648f';
          ctx.beginPath(); heartPath(ctx, sx * ex, ey, s); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ellipsePath(ctx, sx * ex - s * 0.2, ey - s * 0.18, s * 0.1, s * 0.07, -0.5); ctx.fill();
        }
        break;
      case 'sleepy': {
        for (const sx of [-1, 1]) {
          drawOpenEye(sx, 0.5 + Math.sin(t * 1.3) * 0.08, 1);
          ctx.beginPath();
          ctx.moveTo(sx * ex - ew * 1.05, ey - eh * 0.12);
          ctx.lineTo(sx * ex + ew * 1.05, ey - eh * 0.12);
          ctx.lineWidth = 0.012; ctx.stroke(); ctx.lineWidth = lineW;
        }
        break;
      }
      case 'sleeping': arcEye(-1, false); arcEye(1, false); break;
      case 'sad':
        for (const sx of [-1, 1]) {
          drawOpenEye(sx, 1.05, 1.05);
          ctx.beginPath(); // brows
          ctx.moveTo(sx * ex - sx * ew * 0.9, ey - eh * 1.55);
          ctx.lineTo(sx * ex + sx * ew * 0.6, ey - eh * 1.25);
          ctx.lineWidth = 0.01; ctx.stroke(); ctx.lineWidth = lineW;
        }
        if (st.tear) {
          const ty = ey + eh * 0.9 + ((t * 0.08) % 0.08);
          ctx.fillStyle = 'rgba(130, 190, 240, 0.85)';
          ctx.beginPath();
          ctx.moveTo(ex + ew * 0.5, ty - 0.02);
          ctx.quadraticCurveTo(ex + ew * 0.5 + 0.016, ty + 0.006, ex + ew * 0.5, ty + 0.012);
          ctx.quadraticCurveTo(ex + ew * 0.5 - 0.016, ty + 0.006, ex + ew * 0.5, ty - 0.02);
          ctx.fill();
        }
        break;
      case 'surprised':
        drawOpenEye(-1, 1.15, 0.45, true); drawOpenEye(1, 1.15, 0.45, true); break;
      case 'sulky':
        for (const sx of [-1, 1]) {
          const save = st.look;
          st.look = { x: 0.9, y: 0.2 };
          ctx.save();
          ctx.beginPath(); ctx.rect(sx * ex - ew * 1.3, ey - eh * 0.05, ew * 2.6, eh * 2); ctx.clip();
          drawOpenEye(sx, 1, 1);
          ctx.restore();
          st.look = save;
          ctx.beginPath();
          ctx.moveTo(sx * ex - ew * 1.1, ey - eh * 0.05);
          ctx.lineTo(sx * ex + ew * 1.1, ey - eh * 0.05);
          ctx.lineWidth = 0.013; ctx.stroke(); ctx.lineWidth = lineW;
        }
        break;
      default:
        drawOpenEye(-1); drawOpenEye(1);
    }

    // nose
    const ny = ry * 0.33;
    ctx.fillStyle = this.color.nose;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.065, ny - rx * 0.03);
    ctx.quadraticCurveTo(0, ny - rx * 0.06, rx * 0.065, ny - rx * 0.03);
    ctx.quadraticCurveTo(rx * 0.02, ny + rx * 0.045, 0, ny + rx * 0.045);
    ctx.quadraticCurveTo(-rx * 0.02, ny + rx * 0.045, -rx * 0.065, ny - rx * 0.03);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ellipsePath(ctx, -rx * 0.018, ny - rx * 0.018, rx * 0.018, rx * 0.01, 0); ctx.fill();

    // mouth
    const my = ny + rx * 0.06;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.009;
    const open = st.mouth || 0;
    const chew = st.chew ? (Math.sin(t * 16) > 0 ? 1 : 0.3) : 0;
    if (expr === 'happy' || expr === 'heart' || open > 0.1 || chew) {
      const o = Math.max(open, chew * 0.6, expr === 'happy' || expr === 'heart' ? 0.7 : 0);
      ctx.fillStyle = '#d9667f';
      ctx.beginPath();
      ctx.moveTo(-rx * 0.1, my);
      ctx.quadraticCurveTo(0, my + rx * 0.02, rx * 0.1, my);
      ctx.quadraticCurveTo(rx * 0.08, my + rx * 0.16 * o, 0, my + rx * 0.17 * o);
      ctx.quadraticCurveTo(-rx * 0.08, my + rx * 0.16 * o, -rx * 0.1, my);
      ctx.fill();
      ctx.fillStyle = '#f59bb0';
      ctx.beginPath(); ellipsePath(ctx, 0, my + rx * 0.12 * o, rx * 0.05, rx * 0.035 * o + 0.001, 0); ctx.fill();
      ctx.stroke();
    } else if (expr === 'sad') {
      ctx.beginPath();
      ctx.moveTo(-rx * 0.09, my + rx * 0.06);
      ctx.quadraticCurveTo(0, my - rx * 0.03, rx * 0.09, my + rx * 0.06);
      ctx.stroke();
    } else if (expr === 'surprised') {
      ctx.beginPath(); ellipsePath(ctx, 0, my + rx * 0.05, rx * 0.045, rx * 0.06, 0); ctx.stroke();
    } else if (expr === 'sulky') {
      ctx.beginPath();
      ctx.moveTo(-rx * 0.08, my + rx * 0.04);
      ctx.lineTo(-rx * 0.02, my);
      ctx.lineTo(rx * 0.03, my + rx * 0.04);
      ctx.lineTo(rx * 0.08, my + rx * 0.0);
      ctx.stroke();
    } else {
      // ω
      ctx.beginPath();
      ctx.moveTo(0, ny + rx * 0.04);
      ctx.lineTo(0, my);
      ctx.moveTo(-rx * 0.1, my - rx * 0.01);
      ctx.quadraticCurveTo(-rx * 0.05, my + rx * 0.07, 0, my);
      ctx.quadraticCurveTo(rx * 0.05, my + rx * 0.07, rx * 0.1, my - rx * 0.01);
      ctx.stroke();
    }

    // whiskers
    ctx.strokeStyle = this.color.whisker;
    ctx.lineWidth = 0.0045;
    ctx.beginPath();
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = (-0.12 + i * 0.16) + Math.sin(t * 1.1 + i) * 0.02;
        const x0 = sx * rx * 0.5, y0 = ry * 0.42 + i * 0.012;
        const L = rx * 0.62;
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(x0 + sx * L * 0.5, y0 + Math.sin(a) * L * 0.5 - 0.006, x0 + sx * Math.cos(a) * L, y0 + Math.sin(a) * L);
      }
    }
    ctx.stroke();
  }

  // ---------- wearables (head frame: origin = head centre) ----------
  _item(id) { return WEARABLES.find((w) => w.id === id); }

  _drawNeck(ctx, id) {
    const it = this._item(id); if (!it) return;
    const rx = this.dim.hx, ry = this.dim.hy;
    const y = ry * 0.9;
    if (it.type === 'scarf') {
      ctx.fillStyle = it.color;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.7, y - rx * 0.12);
      ctx.quadraticCurveTo(0, y + rx * 0.18, rx * 0.7, y - rx * 0.12);
      ctx.lineTo(rx * 0.72, y + rx * 0.08);
      ctx.quadraticCurveTo(0, y + rx * 0.42, -rx * 0.72, y + rx * 0.08);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); // hanging end
      ctx.moveTo(rx * 0.3, y + rx * 0.1);
      ctx.lineTo(rx * 0.55, y + rx * 0.62);
      ctx.lineTo(rx * 0.3, y + rx * 0.66);
      ctx.lineTo(rx * 0.12, y + rx * 0.18);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = shade(it.color, 0.4); ctx.lineWidth = 0.008;
      ctx.beginPath();
      for (let i = -3; i <= 3; i++) { ctx.moveTo(i * rx * 0.18, y + rx * 0.0 - Math.abs(i) * 0.008); ctx.lineTo(i * rx * 0.18, y + rx * 0.2 - Math.abs(i) * 0.012); }
      ctx.stroke();
      return;
    }
    if (it.type === 'bow') {
      ctx.fillStyle = it.color;
      ctx.beginPath();
      ctx.moveTo(0, y + rx * 0.08);
      ctx.lineTo(-rx * 0.25, y - rx * 0.04); ctx.lineTo(-rx * 0.25, y + rx * 0.22); ctx.closePath();
      ctx.moveTo(0, y + rx * 0.08);
      ctx.lineTo(rx * 0.25, y - rx * 0.04); ctx.lineTo(rx * 0.25, y + rx * 0.22); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = shade(it.color, -0.2);
      ctx.beginPath(); ellipsePath(ctx, 0, y + rx * 0.09, rx * 0.06, rx * 0.07, 0); ctx.fill();
      return;
    }
    // collar band
    ctx.strokeStyle = it.type === 'pearl' ? 'rgba(0,0,0,0)' : it.color;
    ctx.lineWidth = rx * 0.1;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.58, y - rx * 0.06);
    ctx.quadraticCurveTo(0, y + rx * 0.2, rx * 0.58, y - rx * 0.06);
    ctx.stroke();
    if (it.type === 'pearl') {
      for (let i = 0; i <= 10; i++) {
        const k = i / 10;
        const x = lerp(-rx * 0.58, rx * 0.58, k);
        const yy = (1 - k) * (1 - k) * (y - rx * 0.06) + 2 * (1 - k) * k * (y + rx * 0.2) + k * k * (y - rx * 0.06);
        const g = ctx.createRadialGradient(x - 0.004, yy - 0.004, 0.001, x, yy, rx * 0.05);
        g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e8dde8');
        ctx.fillStyle = g;
        ctx.beginPath(); ellipsePath(ctx, x, yy, rx * 0.048, rx * 0.048, 0); ctx.fill();
      }
      return;
    }
    // bell
    const by = y + rx * 0.2;
    const g = ctx.createRadialGradient(-0.006, by - 0.008, 0.002, 0, by, rx * 0.11);
    g.addColorStop(0, '#fff6c8'); g.addColorStop(1, '#efbf3a');
    ctx.fillStyle = g;
    ctx.beginPath(); ellipsePath(ctx, 0, by, rx * 0.1, rx * 0.1, 0); ctx.fill();
    ctx.strokeStyle = '#b8862a'; ctx.lineWidth = 0.006;
    ctx.beginPath(); ctx.moveTo(-rx * 0.07, by); ctx.lineTo(rx * 0.07, by); ctx.stroke();
    ctx.fillStyle = '#a5772a';
    ctx.beginPath(); ellipsePath(ctx, 0, by + rx * 0.045, rx * 0.022, rx * 0.022, 0); ctx.fill();
  }

  _drawRibbon(ctx, id) {
    const it = this._item(id); if (!it) return;
    const rx = this.dim.hx, ry = this.dim.hy;
    ctx.save();
    ctx.translate(rx * 0.52, -ry * 0.74);
    ctx.rotate(0.35);
    const s = rx * 0.32;
    ctx.fillStyle = it.color;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(sx * s * 0.6, -s * 0.75, sx * s * 1.15, -s * 0.35, sx * s * 1.0, s * 0.05);
      ctx.bezierCurveTo(sx * s * 0.95, s * 0.45, sx * s * 0.45, s * 0.35, 0, 0);
      ctx.fill();
      // tails
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sx * s * 0.45, s * 0.85);
      ctx.lineTo(sx * s * 0.2, s * 0.75);
      ctx.closePath(); ctx.fill();
    }
    if (it.dots) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const [dx, dy] of [[-0.6, -0.2], [-0.85, 0.05], [0.6, -0.2], [0.85, 0.05], [-0.45, 0.15], [0.45, 0.15]]) {
        ctx.beginPath(); ellipsePath(ctx, dx * s, dy * s, s * 0.08, s * 0.08, 0); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ellipsePath(ctx, -s * 0.6, -s * 0.25, s * 0.18, s * 0.08, -0.6); ctx.fill();
    ctx.fillStyle = shade(it.color, -0.15);
    ctx.beginPath(); ellipsePath(ctx, 0, 0, s * 0.2, s * 0.22, 0); ctx.fill();
    ctx.restore();
  }

  _drawGlasses(ctx, id) {
    const it = this._item(id); if (!it) return;
    const rx = this.dim.hx, ry = this.dim.hy;
    const ex = rx * 0.385, ey = ry * 0.13, R = rx * 0.24 * this.dim.eyeK;
    ctx.lineWidth = 0.011;
    ctx.strokeStyle = it.color;
    if (it.type === 'round') {
      ctx.fillStyle = 'rgba(220, 240, 255, 0.18)';
      for (const sx of [-1, 1]) { ctx.beginPath(); ellipsePath(ctx, sx * ex, ey, R, R, 0); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-ex + R, ey); ctx.quadraticCurveTo(0, ey - R * 0.5, ex - R, ey); ctx.stroke();
    } else if (it.type === 'heart') {
      ctx.fillStyle = 'rgba(255, 150, 190, 0.28)';
      for (const sx of [-1, 1]) { ctx.beginPath(); heartPath(ctx, sx * ex, ey + R * 0.1, R * 2.5); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-ex + R * 0.9, ey - R * 0.2); ctx.lineTo(ex - R * 0.9, ey - R * 0.2); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(70, 50, 90, 0.72)';
      for (const sx of [-1, 1]) { ctx.beginPath(); starPath(ctx, sx * ex, ey, R * 1.35); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (const sx of [-1, 1]) { ctx.beginPath(); ellipsePath(ctx, sx * ex - R * 0.35, ey - R * 0.35, R * 0.18, R * 0.1, -0.6); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-ex + R * 0.9, ey - R * 0.3); ctx.lineTo(ex - R * 0.9, ey - R * 0.3); ctx.stroke();
    }
  }

  _drawHat(ctx, id) {
    const it = this._item(id); if (!it) return;
    const rx = this.dim.hx, ry = this.dim.hy;
    const c = it.color;
    const top = -ry * 0.82;
    switch (it.type) {
      case 'beret': {
        ctx.save(); ctx.translate(rx * 0.08, top + ry * 0.02); ctx.rotate(-0.18);
        ctx.fillStyle = c;
        ctx.beginPath(); ellipsePath(ctx, 0, 0, rx * 0.62, rx * 0.22, 0); ctx.fill();
        ctx.fillStyle = shade(c, 0.25);
        ctx.beginPath(); ellipsePath(ctx, -rx * 0.15, -rx * 0.06, rx * 0.3, rx * 0.08, 0); ctx.fill();
        ctx.fillStyle = shade(c, -0.15);
        ctx.fillRect(-0.004, -rx * 0.3, 0.008, rx * 0.1);
        ctx.restore();
        break;
      }
      case 'knit': {
        ctx.save(); ctx.translate(0, top + ry * 0.06);
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(-rx * 0.62, 0);
        ctx.bezierCurveTo(-rx * 0.6, -rx * 0.75, rx * 0.6, -rx * 0.75, rx * 0.62, 0);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = shade(c, -0.12); ctx.lineWidth = 0.007;
        ctx.beginPath();
        for (let i = -3; i <= 3; i++) { ctx.moveTo(i * rx * 0.15, -rx * 0.02); ctx.quadraticCurveTo(i * rx * 0.13, -rx * 0.3, i * rx * 0.08, -rx * 0.5); }
        ctx.stroke();
        ctx.fillStyle = shade(c, 0.35);
        ctx.beginPath(); ctx.roundRect(-rx * 0.66, -rx * 0.08, rx * 1.32, rx * 0.16, rx * 0.08); ctx.fill();
        ctx.fillStyle = '#fffaf4';
        ctx.beginPath(); ellipsePath(ctx, 0, -rx * 0.6, rx * 0.13, rx * 0.13, 0); ctx.fill();
        ctx.restore();
        break;
      }
      case 'straw': {
        ctx.save(); ctx.translate(0, top + ry * 0.12); ctx.rotate(-0.08);
        ctx.fillStyle = c;
        ctx.beginPath(); ellipsePath(ctx, 0, 0, rx * 1.0, rx * 0.2, 0); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-rx * 0.45, 0); ctx.bezierCurveTo(-rx * 0.45, -rx * 0.5, rx * 0.45, -rx * 0.5, rx * 0.45, 0); ctx.fill();
        ctx.fillStyle = '#f48aa4';
        ctx.fillRect(-rx * 0.45, -rx * 0.14, rx * 0.9, rx * 0.1);
        ctx.strokeStyle = shade(c, -0.15); ctx.lineWidth = 0.004;
        ctx.beginPath(); ellipsePath(ctx, 0, 0, rx * 0.8, rx * 0.15, 0); ctx.stroke();
        ctx.restore();
        break;
      }
      case 'flower': {
        const cols = ['#f7a9c7', '#fbd27a', '#b9a3ea', '#9fd8f0', '#f7a9c7', '#fbd27a', '#b9a3ea'];
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI / 2 + (i - 3) * 0.32;
          const x = Math.cos(a) * rx * 0.86, y = Math.sin(a) * ry * 0.86;
          ctx.fillStyle = '#9fd39a';
          ctx.beginPath(); ellipsePath(ctx, x + 0.02, y + 0.008, rx * 0.08, rx * 0.04, a); ctx.fill();
          ctx.fillStyle = cols[i];
          for (let p = 0; p < 5; p++) {
            const pa = p * TAU / 5;
            ctx.beginPath(); ellipsePath(ctx, x + Math.cos(pa) * rx * 0.06, y + Math.sin(pa) * rx * 0.06, rx * 0.055, rx * 0.055, 0); ctx.fill();
          }
          ctx.fillStyle = '#fff3b0';
          ctx.beginPath(); ellipsePath(ctx, x, y, rx * 0.04, rx * 0.04, 0); ctx.fill();
        }
        break;
      }
      case 'witch': {
        ctx.save(); ctx.translate(rx * 0.05, top + ry * 0.08);
        ctx.fillStyle = c;
        ctx.beginPath(); ellipsePath(ctx, 0, 0, rx * 0.85, rx * 0.17, -0.05); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-rx * 0.42, -rx * 0.02);
        ctx.quadraticCurveTo(-rx * 0.15, -rx * 0.8, rx * 0.35, -rx * 1.05);
        ctx.quadraticCurveTo(rx * 0.1, -rx * 0.6, rx * 0.42, -rx * 0.02);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f7d36a';
        ctx.beginPath(); ctx.moveTo(-rx * 0.4, -rx * 0.04); ctx.lineTo(rx * 0.4, -rx * 0.04); ctx.lineTo(rx * 0.36, -rx * 0.16); ctx.lineTo(-rx * 0.34, -rx * 0.16); ctx.fill();
        ctx.fillStyle = '#fff6b0';
        ctx.beginPath(); starPath(ctx, rx * 0.05, -rx * 0.38, rx * 0.09); ctx.fill();
        ctx.restore();
        break;
      }
      case 'santa': {
        ctx.save(); ctx.translate(-rx * 0.02, top + ry * 0.06); ctx.rotate(0.1);
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(-rx * 0.55, 0);
        ctx.quadraticCurveTo(-rx * 0.3, -rx * 0.9, rx * 0.4, -rx * 0.75);
        ctx.quadraticCurveTo(rx * 0.75, -rx * 0.6, rx * 0.78, -rx * 0.2);
        ctx.quadraticCurveTo(rx * 0.5, -rx * 0.45, rx * 0.55, 0);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fffaf6';
        ctx.beginPath(); ctx.roundRect(-rx * 0.62, -rx * 0.1, rx * 1.24, rx * 0.2, rx * 0.1); ctx.fill();
        ctx.beginPath(); ellipsePath(ctx, rx * 0.78, -rx * 0.18, rx * 0.12, rx * 0.12, 0); ctx.fill();
        ctx.restore();
        break;
      }
      case 'crown': {
        ctx.save(); ctx.translate(0, top - ry * 0.02);
        const w = rx * 0.42, h = rx * 0.32;
        const g = ctx.createLinearGradient(0, -h, 0, 0);
        g.addColorStop(0, '#fff1a8'); g.addColorStop(1, '#eab73c');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-w, 0); ctx.lineTo(-w, -h * 0.75); ctx.lineTo(-w * 0.5, -h * 0.35); ctx.lineTo(0, -h);
        ctx.lineTo(w * 0.5, -h * 0.35); ctx.lineTo(w, -h * 0.75); ctx.lineTo(w, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f2648f'; ctx.beginPath(); ellipsePath(ctx, 0, -h * 0.25, rx * 0.05, rx * 0.05, 0); ctx.fill();
        ctx.fillStyle = '#7ec4ef';
        ctx.beginPath(); ellipsePath(ctx, -w * 0.6, -h * 0.18, rx * 0.035, rx * 0.035, 0); ellipsePath(ctx, w * 0.6, -h * 0.18, rx * 0.035, rx * 0.035, 0); ctx.fill();
        ctx.restore();
        break;
      }
    }
  }
}

function blurImage(img, w, h, r) {
  const d = img.data, tmp = new Float32Array(w * h * 3);
  for (let pass = 0; pass < 2; pass++) {
    const horiz = pass === 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let R = 0, G = 0, B = 0, n = 0;
      for (let k = -r; k <= r; k++) {
        const xx = horiz ? clamp(x + k, 0, w - 1) : x, yy = horiz ? y : clamp(y + k, 0, h - 1);
        const i = (yy * w + xx) * 4;
        R += d[i]; G += d[i + 1]; B += d[i + 2]; n++;
      }
      const j = (y * w + x) * 3;
      tmp[j] = R / n; tmp[j + 1] = G / n; tmp[j + 2] = B / n;
    }
    for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { d[i] = tmp[j]; d[i + 1] = tmp[j + 1]; d[i + 2] = tmp[j + 2]; }
  }
}

function angLerp(a, b, t) {
  let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI;
  return a + d * t;
}

// Convenience: render a static cat to a canvas (used for previews, shop, icons)
export function renderCatTo(canvas, { colorId = 'shiro', level = 5, expr = 'happy', equip = {}, fluff = 0.9, t = 1.3, zoom = 1, bg = null, yOff = 0 } = {}) {
  const ctx = canvas.getContext('2d');
  const r = new CatRenderer({ quality: 0.8 });
  r.setup(colorId, level);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  const size = Math.min(canvas.width, canvas.height) * 0.82 * zoom;
  r.draw(ctx, canvas.width / 2, canvas.height * (0.95 + yOff), size, t, { expr, equip, fluff, tailWag: 0.2, breathe: false });
  return r;
}
