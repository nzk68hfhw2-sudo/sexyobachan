// Shared tools for building things a resident wears: a collector that sorts pieces by bone
// and colour slot, tubes with openings, and helpers to put details on a curved surface.
import * as THREE from '../../three.js';
import { Geo, sweep, blob, jitter } from '../geo.js';
import { torsoRings } from './body.js';
import { lerp, clamp } from '../../core/rng.js';
import { SLOTS } from '../fabric.js';

export const TAU = Math.PI * 2;
export const BONES = ['torso', 'hips', 'armL', 'armR', 'legL', 'legR', 'head'];

// Angles are measured from the front (+z), growing toward the figure's left (+x).
export function tube(rings, seg = 20, { arc = null, lip = 0.011, lipBot = true, lipTop = true } = {}) {
  const R = rings.slice();
  const thin = (k) => ({ ...k, rx: Math.max(0.001, k.rx - lip), rz: Math.max(0.001, (k.rz ?? k.rx) - lip) });
  if (lip && lipBot) R.unshift(thin(R[0]));
  if (lip && lipTop) R.push(thin(R[R.length - 1]));
  const full = !arc && !R.some((k) => k.arc);
  const g = new Geo();
  g.grid(R.length, full ? seg : seg + 1, (r, c) => {
    const k = R[r];
    const A = k.arc || arc;
    const a = full ? (c / seg) * TAU : lerp(A[0], A[1], c / seg);
    let sx = Math.sin(a), cz = Math.cos(a);
    const n = k.n || 2;
    if (n !== 2) { const e = 2 / n; sx = Math.sign(sx) * Math.pow(Math.abs(sx), e); cz = Math.sign(cz) * Math.pow(Math.abs(cz), e); }
    const m = k.mod ? k.mod(a) : 1;
    return [(k.x || 0) + k.rx * m * sx, k.y, (k.z || 0) + (k.rz ?? k.rx) * m * cz];
  }, { wrap: full, flip: true });
  return g.build();
}

// torso profile at height y (0 = hip joint). Below the hips it keeps the hip width.
const _prof = new WeakMap();
export function prof(d, y) {
  let R = _prof.get(d);
  if (!R) { R = torsoRings(d, 1); _prof.set(d, R); }
  if (y <= R[2].y) return { rx: R[2].rx, rz: R[2].rz, z: 0 };
  for (let i = 2; i < R.length - 1; i++) {
    if (y <= R[i + 1].y) {
      const t = (y - R[i].y) / (R[i + 1].y - R[i].y);
      return { rx: lerp(R[i].rx, R[i + 1].rx, t), rz: lerp(R[i].rz, R[i + 1].rz, t), z: lerp(R[i].z, R[i + 1].z, t) };
    }
  }
  const L = R[R.length - 1];
  return { rx: L.rx, rz: L.rz, z: L.z };
}

// rings of a shell that follows the torso between y0 and y1; kf(y) = how loose it is
export function shellRings(d, y0, y1, kf, step = 0.07) {
  const ys = [y0];
  for (const r of torsoRings(d, 1)) if (r.y > y0 + 0.015 && r.y < y1 - 0.015) ys.push(r.y);
  ys.push(y1);
  const out = [];
  for (let i = 0; i < ys.length; i++) {
    if (i) { const n = Math.ceil((ys[i] - ys[i - 1]) / step); for (let j = 1; j < n; j++) out.push(lerp(ys[i - 1], ys[i], j / n)); }
    out.push(ys[i]);
  }
  return out.map((y) => { const p = prof(d, y), k = typeof kf === 'function' ? kf(y) : kf; return { y, rx: p.rx * k, rz: p.rz * k, z: p.z }; });
}

export function ringAt(rings, y) {
  if (y <= rings[0].y) return rings[0];
  for (let i = 0; i < rings.length - 1; i++) {
    const a = rings[i], b = rings[i + 1];
    if (y <= b.y) {
      const t = (y - a.y) / (b.y - a.y || 1);
      return { y, rx: lerp(a.rx, b.rx, t), rz: lerp(a.rz ?? a.rx, b.rz ?? b.rx, t), x: lerp(a.x || 0, b.x || 0, t), z: lerp(a.z || 0, b.z || 0, t) };
    }
  }
  return rings[rings.length - 1];
}

// S(a, y, lift) -> point on the surface described by rings; S.r(y) = mean radius there
export function surfOf(rings) {
  const S = (a, y, lift = 0) => { const k = ringAt(rings, y); return [(k.x || 0) + (k.rx + lift) * Math.sin(a), y, (k.z || 0) + ((k.rz ?? k.rx) + lift) * Math.cos(a)]; };
  S.r = (y) => { const k = ringAt(rings, y); return (k.rx + (k.rz ?? k.rx)) / 2; };
  S.rings = rings;
  return S;
}

// a band hugging the surface between y0 and y1
export function bandOn(S, y0, y1, lift = 0.006, arc = null, seg = 22) {
  const n = Math.max(1, Math.ceil((y1 - y0) / 0.05));
  const rings = [];
  for (let i = 0; i <= n; i++) { const y = lerp(y0, y1, i / n), k = ringAt(S.rings, y); rings.push({ y, rx: k.rx + lift, rz: (k.rz ?? k.rx) + lift, x: k.x, z: k.z }); }
  return tube(rings, seg, { arc, lip: lift + 0.004 });
}

// a rectangular patch lying on the surface (a0..a1 around, y0..y1 up)
export function stripOn(S, a0, a1, y0, y1, lift = 0.005, cols = 5, rows = 4) {
  const g = new Geo();
  g.grid(rows + 1, cols + 1, (r, c) => {
    const u = c / cols, v = r / rows;
    const e = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 6 + 0.25);
    return S(lerp(a0, a1, u), lerp(y0, y1, v), lift * e);
  }, { flip: a1 > a0 });
  return g.build();
}

const SHAPES = {
  circle: (t) => [Math.cos(t), Math.sin(t)],
  oval: (t) => [Math.cos(t) * 1.35, Math.sin(t) * 0.8],
  square: (t) => { const c = Math.cos(t), s = Math.sin(t), m = Math.max(Math.abs(c), Math.abs(s)); return [c / m * 0.85, s / m * 0.85]; },
  bar: (t) => { const c = Math.cos(t), s = Math.sin(t), m = Math.max(Math.abs(c), Math.abs(s)); return [c / m * 1.6, s / m * 0.42]; },
  diamond: (t) => { const c = Math.cos(t), s = Math.sin(t), m = Math.abs(c) + Math.abs(s); return [c / m * 0.95, s / m * 1.2]; },
  tri: (t) => { const k = (t / TAU) * 3, i = Math.floor(k) % 3, f = k - Math.floor(k); const P = [[0, 1.1], [-1, -0.75], [1, -0.75]]; const a = P[i], b = P[(i + 1) % 3]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; },
  star: (t) => { const k = (t / TAU) * 10, i = Math.floor(k), f = k - i; const r = lerp(i % 2 ? 0.5 : 1.1, i % 2 ? 1.1 : 0.5, f); return [Math.sin(t) * r, Math.cos(t) * r]; },
  heart: (t) => [Math.pow(Math.sin(t), 3) * 1.05, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15 + 0.12],
  flower: (t) => { const r = 0.72 + 0.38 * Math.cos(t * 5); return [Math.sin(t) * r, Math.cos(t) * r]; },
  cross: (t) => { const c = Math.cos(t), s = Math.sin(t); const m = Math.max(Math.abs(c), Math.abs(s)), n = Math.min(Math.abs(c), Math.abs(s)); const r = n / m < 0.36 ? 1 / m : 0.36 / n; return [c * r, s * r]; },
  drop: (t) => [Math.sin(t) * (0.62 + 0.3 * Math.cos(t)) * 1.1, -Math.cos(t) * 1.0 + 0.1 * Math.cos(2 * t)],
  leaf: (t) => [Math.sin(t) * 0.55 * (1 - 0.35 * Math.cos(2 * t)), Math.cos(t) * 1.15],
};
export const SHAPE_NAMES = Object.keys(SHAPES);

// a flat emblem pressed onto the surface, centred at (a, y)
export function shapeOn(S, a, y, size, shape = 'circle', lift = 0.007, N = 30) {
  const f = SHAPES[shape] || SHAPES.circle;
  const g = new Geo();
  const r = S.r(y);
  const c = g.v(...S(a, y, lift * 1.5));
  for (let i = 0; i < N; i++) { const q = f((i / N) * TAU); g.v(...S(a + (q[0] * size) / r, y + q[1] * size, lift)); }
  for (let i = 0; i < N; i++) g.tri(c, c + 1 + i, c + 1 + ((i + 1) % N));
  const geo = g.build();
  // the outline may run either way round: make it face outward
  const n = geo.attributes.normal, p = S(a, y, 0), o = S(a, y, 1);
  if (n.getX(0) * (o[0] - p[0]) + n.getZ(0) * (o[2] - p[2]) < 0) { const ix = geo.index.array; for (let k = 0; k < ix.length; k += 3) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; } geo.computeVertexNormals(); }
  return geo;
}

// the same emblem as a free-standing flat piece in the XY plane (for bags, hats, wings)
export function shapeFlat(size, shape = 'circle', thick = 0.012, N = 30) {
  const f = SHAPES[shape] || SHAPES.circle;
  const g = new Geo();
  for (const s of [1, -1]) {
    const c = g.v(0, 0, s * thick);
    for (let i = 0; i < N; i++) { const q = f((i / N) * TAU); g.v(q[0] * size, q[1] * size, s * thick * 0.6); }
    for (let i = 0; i < N; i++) { const a = c + 1 + i, b = c + 1 + ((i + 1) % N); if (s > 0) g.tri(c, b, a); else g.tri(c, a, b); }
  }
  const b0 = 1, b1 = N + 2;
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; g.quad(b0 + i, b0 + j, b1 + j, b1 + i); }
  return g.build();
}

// a cord / piping that runs over the surface through [a, y] points
export function lineOn(S, pts, radius = 0.012, lift = 0.004, steps = 16) {
  return sweep(pts.map((q) => S(q[0], q[1], lift + (q[2] || 0))), typeof radius === 'function' ? radius : () => radius, steps, 6);
}

export function button(S, a, y, r = 0.015, lift = 0.004) {
  const p = S(a, y, lift);
  return blob(r, r, r * 0.7, p, [0, a, 0], 8, 6);
}

// Collects geometry per bone. Each worn item is one "layer" with its own colours.
export class Kit {
  constructor(dims, headShape = null, face = null) {
    this.d = dims; this.sh = headShape; this.face = face;
    this.bones = {};
    for (const b of BONES) this.bones[b] = [];
    this.layer = 0; this.pending = []; this.as = null; this.seed = 1; this.ps = 14; this.flat = false;
    this.lens = null;      // { geo, tint, opacity } from eyewear
    this.hair = null;      // how a hat wants the hair changed
    this.hideEars = false;
  }
  begin(layer, patScale = 14, planarTop = false) { this.layer = layer; this.pending = []; this.as = null; this.ps = patScale; this.flat = planarTop; }
  // slot: 0 cloth, 1 second colour, 2 accent, 3 light, 4 dark, 5 metal, or 'skin'
  add(bone, geo, slot = 0, jit = 0.003) {
    if (!geo) return;
    if (jit) jitter(geo, jit, 9, this.seed++);
    let s = slot;
    if (s !== 'skin' && this.as && this.as[s] != null) s = this.as[s];
    const n = geo.attributes.position.count;
    geo.setAttribute('pal', new THREE.BufferAttribute(new Float32Array(n).fill(s === 'skin' ? 0 : this.layer * SLOTS + s), 1));
    this.pending.push({ bone, geo, main: s === 0 });
    this.bones[bone].push(geo);
  }
  both(kind, fn) { fn(kind + 'L', 1); fn(kind + 'R', -1); }
  end() {
    const by = {};
    for (const p of this.pending) (by[p.bone] || (by[p.bone] = [])).push(p);
    for (const bone in by) {
      const list = by[bone];
      const mains = list.some((p) => p.main) ? list.filter((p) => p.main) : list;
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (const p of mains) {
        const a = p.geo.attributes.position.array;
        for (let i = 0; i < a.length; i += 3) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); z0 = Math.min(z0, a[i + 2]); z1 = Math.max(z1, a[i + 2]); }
      }
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const R = Math.max(0.03, (x1 - x0 + z1 - z0) / 4);
      const rep = Math.max(4, Math.round((TAU * R * this.ps) / 4) * 4);   // multiple of 4 so every pattern wraps cleanly
      for (const p of list) {
        const n = p.geo.attributes.position.count, m = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) { m[i * 4] = cx; m[i * 4 + 1] = cz; m[i * 4 + 2] = rep; m[i * 4 + 3] = this.flat ? -this.ps : this.ps; }
        p.geo.setAttribute('pmap', new THREE.BufferAttribute(m, 4));
      }
    }
    this.pending = [];
  }
}

export { clamp, lerp };

// template name -> builder(K, params, ctx). Filled in by wear.js, wearhead.js and wearacc.js.
export const TPL = {};
// several templates worn as one item: p.parts = [[template, params], ...]; params.as remaps colour slots
TPL.parts = (K, p, ctx) => {
  for (const [name, q] of p.parts) {
    K.as = (q && q.as) || null;
    TPL[name](K, q || {}, { ...ctx, bottom: true });
  }
  K.as = null;
};
