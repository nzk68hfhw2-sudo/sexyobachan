// Clay props: furniture, room decorations and other small objects, built from a handful of
// soft primitives and painted with vertex colours (one mesh per prop).
import * as THREE from '../three.js';
import { loft, blob, sweep, taper, merge, jitter, tint, xform } from './geo.js';
import { shapeFlat } from './character/wearkit.js';
import { lerp } from '../core/rng.js';

export const TAU = Math.PI * 2;
// deform helper for blob(): edit the point in place
export const dq = (fn) => (x, y, z) => { const q = [x, y, z]; fn(q); return q; };
const _c = new THREE.Color();
export const LEAF = ['#6fa568', '#4f8a55', '#8fbf6f', '#3f7350'];

// Collects coloured pieces. colours: [main, sub, accent, light, wood/dark, metal]; a slot may also be a hex string.
export class Prop {
  constructor(colors, opts = {}) { this.c = colors; this.list = []; this.meta = {}; this.sky = opts.sky || '#bfe3f2'; this.amp = opts.amp ?? 1; }
  hex(slot) { return typeof slot === 'string' ? (slot === 'sky' ? this.sky : slot) : this.c[slot] || this.c[0]; }
  add(geo, slot = 0, j = 0.006) {
    if (!geo) return this;
    if (!geo.attributes.normal) geo.computeVertexNormals();
    if (j) jitter(geo, j * this.amp, 3.4, this.list.length * 1.7);
    _c.set(this.hex(slot));
    tint(geo, _c.r, _c.g, _c.b);
    this.list.push(geo);
    return this;
  }
  build() { return merge(this.list); }
}

// ---- primitives (y = 0 is the bottom of each piece unless noted) --------------------------
// rounded box; o.n = corner squareness, o.top = scale of the top face, o.b = bevel
export function box(w, h, d, pos = [0, 0, 0], o = {}) {
  const n = o.n ?? 7, b = Math.min(o.b ?? 0.025, h * 0.45, w * 0.3, d * 0.3), t = o.top ?? 1;
  const R = (y, k, s) => ({ y, rx: (w / 2) * s - k, rz: (d / 2) * s - k, n });
  const g = loft([R(0, b, 1), R(b * 0.6, b * 0.25, 1), R(b * 1.2, 0, 1), R(h - b * 1.2, 0, t), R(h - b * 0.6, b * 0.25, t), R(h, b, t)], o.seg ?? 20);
  return xform(g, { pos, rot: o.rot || null });
}
export function cyl(r, h, pos = [0, 0, 0], o = {}) {
  const r1 = o.r1 ?? r, b = Math.min(o.b ?? 0.015, h * 0.45, r * 0.5);
  const g = loft([{ y: 0, rx: r - b }, { y: b, rx: r }, { y: h - b, rx: r1 }, { y: h, rx: Math.max(0.001, r1 - b) }], o.seg ?? 14);
  return xform(g, { pos, rot: o.rot || null });
}
// profile of revolution: pts = [[y, r], ...]
export function turn(pts, pos = [0, 0, 0], o = {}) {
  return xform(loft(pts.map(([y, r]) => ({ y, rx: Math.max(0.001, r), rz: Math.max(0.001, r) * (o.sz ?? 1), n: o.n || 2 })), o.seg ?? 16), { pos, rot: o.rot || null });
}
export const ball = (r, pos, o = {}) => blob(r * (o.sx ?? 1), r * (o.sy ?? 1), r * (o.sz ?? 1), pos, o.rot || null, o.seg ?? 12, o.hseg ?? 9);
export const rod = (a, b, r = 0.02, seg = 6) => sweep([a, b], () => r, 2, seg);
export const bar = (pts, r = 0.02, steps = 10, seg = 6) => sweep(pts, typeof r === 'function' ? r : () => r, steps, seg);
// a flat emblem standing in the XY plane, facing +z
export const flat = (size, shape, thick, pos, rot = null, scale = null) => xform(shapeFlat(size, shape, thick), { pos, rot, scale });
// the same emblem lying on the floor (XZ plane)
export const mat = (size, shape, thick, pos, scale = null, yaw = 0) => xform(shapeFlat(size, shape, thick), { pos, rot: [-Math.PI / 2, 0, yaw], scale });
function legs4(P, w, d, h, r, slot, o = {}) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    P.add(o.square ? box(r * 2, h, r * 2, [sx * (w / 2 - r), 0, sz * (d / 2 - r)]) : cyl(r, h, [sx * (w / 2 - r), 0, sz * (d / 2 - r)], { r1: o.r1 ?? r * 1.15 }), slot, 0.003);
  }
}

export const FURN = {};   // template name -> builder(P, params)

// ------------------------------------------------------------------ beds (2.0 x 1.0, head at -x)
FURN.bed = (P, p) => {
  const fr = p.frame || 'wood', h = p.h ?? (fr === 'futon' ? 0.05 : 0.3), L = 2.0, W = p.w ?? 1.0;
  const fs = p.frameSlot ?? 4;
  if (fr === 'wood') { legs4(P, L, W, h, 0.05, fs, { square: true }); P.add(box(L, 0.12, W, [0, h - 0.12, 0]), fs); }
  else if (fr === 'pipe') {
    legs4(P, L, W, h + 0.02, 0.028, 5);
    P.add(box(L - 0.04, 0.05, W - 0.04, [0, h - 0.06, 0]), 5, 0.003);
  } else if (fr === 'box') {
    P.add(box(L, h, W, [0, 0, 0]), fs);
    for (const x of [-0.5, 0.5]) { P.add(box(0.8, h * 0.6, 0.02, [x, h * 0.2, W / 2 + 0.005]), 3, 0.002); P.add(ball(0.03, [x, h * 0.5, W / 2 + 0.03]), 5, 0); }
  } else if (fr === 'futon') { P.add(box(L + 0.1, 0.035, W + 0.1, [0, 0, 0]), fs, 0.003); }
  else if (fr === 'cloud') { for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; P.add(ball(0.34, [Math.cos(a) * 0.74, h * 0.5, Math.sin(a) * 0.3], { sy: h / 0.5 }), 3, 0.012); } P.add(box(L - 0.3, h, W - 0.2, [0, 0, 0], { n: 3 }), 3); }
  else if (fr === 'crate') { P.add(box(L, h, W, [0, 0, 0], { b: 0.01 }), fs, 0.004); for (const x of [-0.66, 0, 0.66]) P.add(box(0.03, h * 0.9, 0.012, [x, 0.02, W / 2 + 0.004]), 4, 0); P.add(box(L * 0.5, 0.04, 0.012, [0.2, h * 0.5, W / 2 + 0.006]), 1, 0); }
  else if (fr === 'tatami') { P.add(box(L, h, W, [0, 0, 0]), fs); P.add(box(L - 0.06, 0.03, W - 0.06, [0, h - 0.005, 0]), 2, 0.003); }
  // mattress, pillow, blanket
  const mh = fr === 'futon' ? 0.09 : 0.14;
  P.add(box(L - 0.08, mh, W - 0.06, [0, h, 0], { n: 5, b: 0.04 }), 3, 0.008);
  const top = h + mh;
  const np = p.pillow ?? 1;
  for (let i = 0; i < np; i++) P.add(blob(0.17, 0.075, np > 1 ? 0.2 : 0.3, [-0.74, top + 0.045, np > 1 ? (i - 0.5) * 0.44 : 0], null, 12, 8), p.pillowSlot ?? 1, 0.008);
  const bl = p.blanket || 'plain', bx0 = -0.36, bx1 = L / 2 - 0.02, bw = bx1 - bx0;
  P.add(box(bw, 0.09, W + 0.04, [(bx0 + bx1) / 2, top - 0.02, 0], { n: 5, b: 0.04 }), 0, 0.012);
  P.add(box(0.2, 0.05, W + 0.05, [bx0 + 0.08, top + 0.045, 0], { n: 4, b: 0.02 }), p.foldSlot ?? 3, 0.006);
  const by = top + 0.071;
  if (bl === 'stripe') for (let i = 0; i < 4; i++) P.add(box(0.09, 0.012, W + 0.05, [bx0 + 0.36 + i * 0.26, by, 0], { b: 0.004 }), 1, 0.002);
  else if (bl === 'dots') for (let i = 0; i < 9; i++) P.add(ball(0.07, [bx0 + 0.36 + (i % 3) * 0.36 + (Math.floor(i / 3) % 2) * 0.12, by, (Math.floor(i / 3) - 1) * 0.3], { sy: 0.12 }), 1, 0);
  else if (bl === 'patch') for (let i = 0; i < 12; i++) P.add(box(0.26, 0.012, 0.3, [bx0 + 0.39 + (i % 4) * 0.27, by, (Math.floor(i / 4) - 1) * 0.32], { b: 0.004 }), [1, 2, 3][(i + Math.floor(i / 4)) % 3], 0.002);
  else if (bl === 'star') for (let i = 0; i < 5; i++) P.add(mat(0.09, 'star', 0.012, [bx0 + 0.42 + (i % 3) * 0.38, by, ((i * 7) % 5 - 2) * 0.17]), 1, 0);
  else if (bl === 'heart') P.add(mat(0.26, 'heart', 0.012, [bx0 + 0.75, by, 0], null, Math.PI / 2), 1, 0);
  else if (bl === 'band') P.add(box(0.3, 0.012, W + 0.05, [bx0 + 0.75, by, 0], { b: 0.004 }), 1, 0.002);
  // headboard
  const hb = p.head || 'flat', hx = -L / 2 + 0.03, hs = p.headSlot ?? fs;
  if (hb === 'flat') P.add(box(0.1, top + 0.42, W, [hx - 0.04, 0, 0]), hs);
  else if (hb === 'round') { P.add(box(0.1, top, W, [hx - 0.04, 0, 0]), hs); P.add(blob(0.06, 0.42, W / 2, [hx - 0.04, top, 0], null, 14, 10), hs, 0.006); }
  else if (hb === 'heart') { P.add(box(0.08, top, W * 0.7, [hx - 0.04, 0, 0]), hs); P.add(flat(0.5, 'heart', 0.09, [hx - 0.04, top + 0.3, 0], [0, Math.PI / 2, 0]), hs, 0.006); }
  else if (hb === 'bars') {
    for (let i = 0; i < 5; i++) P.add(cyl(0.022, top + 0.5, [hx - 0.02, 0, (i - 2) * (W / 4.6)]), 5, 0.002);
    P.add(bar([[hx - 0.02, top + 0.5, -W / 2 + 0.04], [hx - 0.02, top + 0.62, 0], [hx - 0.02, top + 0.5, W / 2 - 0.04]], 0.03, 10, 7), 5, 0.002);
    for (const z of [-1, 1]) P.add(cyl(0.022, top + 0.2, [L / 2 - 0.02, 0, z * (W / 2 - 0.04)]), 5, 0.002);
    P.add(rod([L / 2 - 0.02, top + 0.2, -W / 2 + 0.04], [L / 2 - 0.02, top + 0.2, W / 2 - 0.04], 0.022), 5, 0.002);
  } else if (hb === 'cloud') { for (let i = 0; i < 4; i++) P.add(ball(0.27, [hx - 0.02, top + 0.16 + (i % 2) * 0.12, (i - 1.5) * 0.27], { sx: 0.4 }), hs, 0.01); }
  else if (hb === 'star') { P.add(box(0.08, top, W * 0.6, [hx - 0.04, 0, 0]), hs); P.add(flat(0.44, 'star', 0.09, [hx - 0.04, top + 0.3, 0], [0, Math.PI / 2, 0]), hs, 0.006); }
  else if (hb === 'cat') { P.add(blob(0.06, 0.4, W / 2, [hx - 0.04, top + 0.04, 0], null, 14, 10), hs, 0.006); for (const z of [-1, 1]) P.add(flat(0.14, 'tri', 0.09, [hx - 0.04, top + 0.42, z * 0.3], [0, Math.PI / 2, 0]), hs, 0.004); P.add(box(0.1, top, W, [hx - 0.04, 0, 0]), hs); }
  else if (hb === 'shelf') { P.add(box(0.22, top + 0.3, W, [hx - 0.08, 0, 0]), hs); P.add(ball(0.07, [hx - 0.08, top + 0.37, -0.25]), 2, 0.004); P.add(box(0.12, 0.14, 0.1, [hx - 0.08, top + 0.3, 0.22]), 1, 0.004); }
  if (p.foot) P.add(box(0.08, top + 0.12, W, [L / 2 + 0.02, 0, 0]), hs);
  if (p.canopy != null) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.add(cyl(0.028, 1.85, [sx * (L / 2 - 0.03), 0, sz * (W / 2 - 0.03)]), fs, 0.003);
    P.add(box(L + 0.1, 0.07, W + 0.1, [0, 1.85, 0], { n: 5 }), p.canopy, 0.01);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.add(bar([[sx * (L / 2), 1.86, sz * (W / 2)], [sx * (L / 2 - 0.02), 1.2, sz * (W / 2 + 0.03)], [sx * (L / 2 - 0.06), 0.5, sz * (W / 2 - 0.02)]], (t) => [0.05 + t * 0.03, 0.1 - t * 0.04], 8, 8), p.canopy, 0.008);
  }
  if (p.plush != null) { P.add(ball(0.11, [0.62, top + 0.16, -0.26]), p.plush, 0.008); P.add(ball(0.08, [0.62, top + 0.32, -0.26]), p.plush, 0.006); for (const z of [-1, 1]) P.add(ball(0.03, [0.62, top + 0.4, -0.26 + z * 0.055]), p.plush, 0); }
  P.meta = { top: top + 0.07 };
};

// ------------------------------------------------------------------ table + chair (chair behind, facing +z)
function chair(P, p, z, seat) {
  const k = p.chair || 'back', s = p.chairSlot ?? 4, cs = p.cushionSlot ?? 0;
  if (k === 'zabuton') { P.add(box(0.5, 0.07, 0.5, [0, 0, z], { n: 4, b: 0.03 }), cs, 0.008); P.add(ball(0.03, [0, 0.07, z], { sy: 0.5 }), 1, 0); return 0.07; }
  if (k === 'stool') { legs4(P, 0.34, 0.34, seat - 0.05, 0.026, s); P.add(cyl(0.21, 0.06, [0, seat - 0.06, z]), cs, 0.004); P.list.slice(-5, -1).forEach((g) => xform(g, { pos: [0, 0, z] })); return seat; }
  if (k === 'stump') { P.add(cyl(0.2, seat, [0, 0, z], { r1: 0.19, seg: 12 }), s, 0.012); P.add(cyl(0.15, 0.012, [0, seat - 0.004, z]), 3, 0.002); return seat; }
  if (k === 'box') { P.add(box(0.42, seat, 0.4, [0, 0, z]), s, 0.006); P.add(box(0.36, 0.03, 0.34, [0, seat - 0.01, z], { n: 4 }), cs, 0.004); return seat; }
  if (k === 'ball') { P.add(ball(seat * 0.52, [0, seat * 0.5, z]), cs, 0.006); return seat; }
  // a chair with a back
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.add(cyl(0.024, sz < 0 ? seat + 0.46 : seat - 0.03, [sx * 0.17, 0, z + sz * 0.16]), s, 0.003);
  P.add(box(0.42, 0.05, 0.42, [0, seat - 0.05, z], { n: 5 }), s, 0.004);
  P.add(box(0.36, 0.03, 0.36, [0, seat - 0.005, z], { n: 4, b: 0.012 }), cs, 0.004);
  if (k === 'round') P.add(blob(0.2, 0.17, 0.03, [0, seat + 0.36, z - 0.16], null, 12, 8), s, 0.004);
  else if (k === 'heart') P.add(flat(0.2, 'heart', 0.04, [0, seat + 0.34, z - 0.16]), cs, 0.004);
  else if (k === 'slat') for (let i = 0; i < 2; i++) P.add(box(0.38, 0.07, 0.03, [0, seat + 0.2 + i * 0.16, z - 0.16]), s, 0.003);
  else P.add(box(0.4, 0.26, 0.035, [0, seat + 0.2, z - 0.16], { n: 5 }), s, 0.004);
  return seat;
}
FURN.table = (P, p) => {
  const k = p.top || 'square', low = k === 'low' || k === 'kotatsu', h = p.h ?? (low ? 0.3 : 0.62), ts = p.topSlot ?? 4, ls = p.legSlot ?? 4;
  const w = p.w ?? 0.82, d = p.d ?? 0.68;
  if (k === 'round') { P.add(cyl(w / 2, 0.05, [0, h - 0.05, 0], { seg: 20 }), ts); if (p.legs === 1) { P.add(cyl(0.045, h - 0.05, [0, 0, 0]), ls, 0.003); P.add(cyl(0.22, 0.035, [0, 0, 0]), ls, 0.003); } else for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; P.add(rod([Math.cos(a) * 0.12, h - 0.05, Math.sin(a) * 0.12], [Math.cos(a) * (w / 2 - 0.06), 0, Math.sin(a) * (w / 2 - 0.06)], 0.026), ls, 0.003); } }
  else if (k === 'stump') { P.add(cyl(w / 2 - 0.02, h, [0, 0, 0], { r1: w / 2 - 0.05, seg: 14 }), ts, 0.016); P.add(cyl(w / 2 - 0.12, 0.012, [0, h - 0.004, 0]), 3, 0.002); P.add(cyl(w / 2 - 0.26, 0.012, [0, h, 0]), ts, 0.002); }
  else if (k === 'kotatsu') { legs4(P, w, d, h, 0.035, ls, { square: true }); P.add(box(w + 0.34, 0.07, d + 0.34, [0, h - 0.11, 0], { n: 4, b: 0.03 }), 0, 0.014); P.add(box(w + 0.4, h - 0.1, d + 0.4, [0, 0, 0], { n: 4, top: 0.86, b: 0.03 }), 0, 0.016); P.add(box(w, 0.045, d, [0, h - 0.04, 0]), ts); P.add(ball(0.05, [0.12, h + 0.04, 0.05]), '#e8892b', 0.004); P.add(ball(0.05, [-0.02, h + 0.04, -0.06]), '#e8892b', 0.004); }
  else if (k === 'desk') { P.add(box(w, 0.05, d, [0, h - 0.05, 0]), ts); P.add(box(0.05, h - 0.05, d - 0.04, [-w / 2 + 0.04, 0, 0]), ls); P.add(box(0.3, h - 0.08, d - 0.04, [w / 2 - 0.16, 0.03, 0]), ls); for (let i = 0; i < 2; i++) { P.add(box(0.24, 0.17, 0.02, [w / 2 - 0.16, 0.12 + i * 0.22, d / 2 - 0.015]), 3, 0.002); P.add(ball(0.022, [w / 2 - 0.16, 0.2 + i * 0.22, d / 2 + 0.005]), 5, 0); } P.add(box(0.2, 0.025, 0.26, [-0.1, h, 0.02], { rot: [0, 0.2, 0] }), 3, 0.002); P.add(cyl(0.04, 0.09, [0.28, h, -0.2]), 2, 0.003); }
  else if (k === 'box') { P.add(box(w, h, d, [0, 0, 0], { b: 0.012 }), ts, 0.005); P.add(box(w + 0.02, 0.012, 0.09, [0, h, 0]), 3, 0.002); P.add(box(0.26, 0.012, 0.012, [0.1, h * 0.55, d / 2 + 0.004]), 4, 0); }
  else if (k === 'counter') { P.add(box(w, h + 0.24, 0.36, [0, 0, 0.08]), ls); P.add(box(w + 0.1, 0.05, 0.5, [0, h + 0.24, 0.06]), ts); }
  else { if (p.legs === 'x') { for (const sx of [-1, 1]) { P.add(rod([sx * (w / 2 - 0.08), 0, -d / 2 + 0.06], [sx * (w / 2 - 0.08), h - 0.05, d / 2 - 0.06], 0.028), ls, 0.003); P.add(rod([sx * (w / 2 - 0.08), 0, d / 2 - 0.06], [sx * (w / 2 - 0.08), h - 0.05, -d / 2 + 0.06], 0.028), ls, 0.003); } } else legs4(P, w - 0.06, d - 0.06, h - 0.04, 0.032, ls, { square: !!p.sq }); P.add(box(w, 0.055, d, [0, h - 0.055, 0], { n: k === 'low' ? 5 : 7 }), ts); }
  if (p.glass) P.add(box(w - 0.1, 0.012, d - 0.1, [0, h, 0], { b: 0.004 }), '#cfe8ee', 0.002);
  if (p.cloth != null) { P.add(box(w + 0.05, 0.02, d + 0.05, [0, h - 0.005, 0], { n: k === 'round' ? 2 : 6, b: 0.008 }), p.cloth, 0.004); if (p.check != null) for (let i = 0; i < 9; i++) P.add(box(w / 3.2, 0.006, d / 3.2, [((i % 3) - 1) * (w / 3), h + 0.015, (Math.floor(i / 3) - 1) * (d / 3)], { b: 0.002 }), i % 2 ? p.check : p.cloth, 0); }
  if (p.vase != null) { P.add(turn([[0, 0.035], [0.05, 0.05], [0.1, 0.03], [0.13, 0.04]], [w * 0.28, h, -d * 0.2]), p.vase, 0.003); P.add(ball(0.045, [w * 0.28, h + 0.2, -d * 0.2]), 2, 0.004); P.add(rod([w * 0.28, h + 0.1, -d * 0.2], [w * 0.28, h + 0.18, -d * 0.2], 0.008), LEAF[0], 0); }
  const seat = chair(P, p, -(d / 2 + 0.3), low ? 0.07 : p.seat ?? 0.4);
  P.meta = { top: k === 'counter' ? h + 0.29 : h + (p.cloth != null ? 0.015 : 0), seat, chairZ: -(d / 2 + 0.3), low };
};

// ------------------------------------------------------------------ seats (facing +z)
FURN.sofa = (P, p) => {
  const k = p.kind || 'sofa', w = p.w ?? 1.15, s = p.seat ?? 0.36, fs = p.frameSlot ?? 4;
  let seat = s;
  if (k === 'sofa' || k === 'armchair') {
    const W = k === 'armchair' ? 0.74 : w;
    if (p.legs !== 0) legs4(P, W - 0.08, 0.56, 0.1, 0.03, fs);
    P.add(box(W, s - 0.18, 0.66, [0, 0.09, 0], { n: 5, b: 0.04 }), 0, 0.01);
    const n = k === 'armchair' ? 1 : p.cushions ?? 2;
    for (let i = 0; i < n; i++) P.add(box((W - 0.26) / n, 0.11, 0.5, [(i - (n - 1) / 2) * ((W - 0.26) / n), s - 0.1, 0.06], { n: 4, b: 0.045 }), p.seatSlot ?? 0, 0.012);
    const bh = p.back ?? 0.42;
    if (p.backShape === 'round') P.add(blob(W / 2 - 0.04, bh, 0.11, [0, s - 0.06, -0.25], null, 14, 10), 0, 0.012);
    else if (p.backShape === 'shell') for (let i = 0; i < 5; i++) P.add(blob(0.13, bh * (0.75 + 0.25 * Math.cos((i - 2) * 0.7)), 0.1, [(i - 2) * (W / 5.4), s - 0.06, -0.25], null, 10, 8), i % 2 ? p.stripe ?? 0 : 0, 0.008);
    else P.add(box(W, bh, 0.2, [0, s - 0.12, -0.25], { n: 5, b: 0.06 }), 0, 0.012);
    for (const sx of [-1, 1]) P.add(box(0.16, s + (p.arm ?? 0.14) - 0.09, 0.62, [sx * (W / 2 - 0.06), 0.09, 0.01], { n: 4, b: 0.06 }), p.armSlot ?? 0, 0.012);
    if (p.pillow != null) P.add(box(0.26, 0.24, 0.1, [W / 2 - 0.3, s + 0.01, -0.1], { n: 4, b: 0.045, rot: [-0.25, 0, 0.12] }), p.pillow, 0.008);
    if (p.throw != null) P.add(box(0.3, 0.035, 0.56, [-W / 2 + 0.07, s + (p.arm ?? 0.14) - 0.005, 0.02], { n: 4, b: 0.012 }), p.throw, 0.006);
  } else if (k === 'beanbag') { P.add(blob(0.44, 0.3, 0.42, [0, 0.27, 0], null, 14, 10, dq((q) => { if (q[1] < -0.4) q[1] = -0.4 - (q[1] + 0.4) * 0.15; if (q[1] > 0.3 && q[2] > -0.2) q[1] -= 0.28; })), 0, 0.02); P.add(ball(0.035, [0, 0.52, -0.3]), 1, 0); seat = 0.3; }
  else if (k === 'bench') { legs4(P, w - 0.1, 0.34, s - 0.05, 0.03, fs, { square: true }); P.add(box(w, 0.055, 0.42, [0, s - 0.055, 0]), fs); if (p.back) { for (const sx of [-1, 1]) P.add(box(0.05, 0.4, 0.04, [sx * (w / 2 - 0.08), s, -0.19]), fs, 0.003); for (let i = 0; i < 2; i++) P.add(box(w, 0.08, 0.03, [0, s + 0.12 + i * 0.16, -0.19]), fs, 0.004); } if (p.pad != null) P.add(box(w - 0.06, 0.04, 0.38, [0, s - 0.005, 0], { n: 4, b: 0.015 }), p.pad, 0.006); }
  else if (k === 'rocking') { for (const sx of [-1, 1]) { P.add(bar([[sx * 0.24, 0.07, -0.4], [sx * 0.24, 0.015, 0], [sx * 0.24, 0.07, 0.4]], 0.024, 10, 6), fs, 0.002); for (const sz of [-1, 1]) P.add(rod([sx * 0.24, 0.03, sz * 0.22], [sx * 0.22, sz < 0 ? s + 0.52 : s, sz * 0.2], 0.022), fs, 0.002); } P.add(box(0.52, 0.045, 0.48, [0, s - 0.045, 0]), fs); for (let i = 0; i < 4; i++) P.add(rod([(i - 1.5) * 0.11, s, -0.2], [(i - 1.5) * 0.115, s + 0.5, -0.24], 0.016), fs, 0.002); P.add(box(0.5, 0.06, 0.04, [0, s + 0.5, -0.24]), fs, 0.003); P.add(box(0.44, 0.035, 0.42, [0, s - 0.004, 0.01], { n: 4, b: 0.014 }), 0, 0.006); }
  else if (k === 'zaisu') { P.add(box(0.54, 0.08, 0.54, [0, 0, 0], { n: 4, b: 0.035 }), 0, 0.01); P.add(box(0.5, 0.5, 0.08, [0, 0.05, -0.26], { n: 4, b: 0.035, rot: [-0.18, 0, 0] }), 0, 0.01); P.add(box(0.3, 0.02, 0.3, [0, 0.08, 0.02], { n: 4 }), 1, 0.004); seat = 0.09; }
  else if (k === 'throne') { P.add(box(0.74, s, 0.62, [0, 0, 0], { b: 0.03 }), 5, 0.006); P.add(box(0.6, 0.05, 0.5, [0, s - 0.01, 0.03], { n: 4, b: 0.02 }), 0, 0.008); P.add(box(0.7, 1.0, 0.1, [0, s - 0.05, -0.27], { top: 0.8 }), 5, 0.006); P.add(box(0.52, 0.8, 0.03, [0, s + 0.02, -0.215], { n: 4, top: 0.8 }), 0, 0.006); for (const sx of [-1, 1]) { P.add(box(0.1, s + 0.2, 0.56, [sx * 0.34, 0, 0.0]), 5, 0.006); P.add(ball(0.07, [sx * 0.34, s + 0.24, 0.26]), 2, 0.004); } for (let i = 0; i < 3; i++) P.add(flat(0.09, 'tri', 0.05, [(i - 1) * 0.22, s + 1.0, -0.27]), 5, 0.003); P.add(ball(0.045, [0, s + 0.84, -0.2]), 2, 0.003); }
  else if (k === 'egg') { P.add(cyl(0.3, 0.03, [0, 0, 0]), 5, 0.003); P.add(cyl(0.04, 0.2, [0, 0.03, 0]), 5, 0.003); P.add(blob(0.44, 0.52, 0.42, [0, 0.72, -0.02], null, 16, 12, dq((q) => { if (q[2] > 0.25) q[2] = 0.25 - (q[2] - 0.25) * 0.9; })), 3, 0.008); P.add(blob(0.3, 0.1, 0.26, [0, 0.42, 0.04], null, 12, 8), 0, 0.008); P.add(blob(0.3, 0.3, 0.06, [0, 0.74, -0.24], null, 12, 8), 0, 0.008); seat = 0.44; }
  else if (k === 'cushions') { P.add(box(0.6, 0.11, 0.6, [0, 0, 0], { n: 4, b: 0.05 }), 0, 0.012); P.add(box(0.54, 0.1, 0.54, [0.04, 0.1, -0.02], { n: 4, b: 0.045, rot: [0, 0.3, 0] }), 1, 0.012); P.add(box(0.46, 0.09, 0.46, [-0.02, 0.19, 0.01], { n: 4, b: 0.04, rot: [0, -0.2, 0] }), 2, 0.012); seat = 0.27; }
  else if (k === 'log') { P.add(xform(cyl(0.2, w, [0, 0, 0], { seg: 12 }), { rot: [0, 0, Math.PI / 2], pos: [w / 2, 0.2, 0] }), fs, 0.016); for (const sx of [-1, 1]) P.add(xform(cyl(0.15, 0.012, [0, 0, 0]), { rot: [0, 0, Math.PI / 2], pos: [sx * (w / 2 + 0.002), 0.2, 0] }), 3, 0.002); P.add(ball(0.05, [0.3, 0.4, -0.08], { sy: 0.5 }), LEAF[2], 0.004); seat = 0.38; }
  else if (k === 'swing') { for (const sx of [-1, 1]) { P.add(rod([sx * 0.5, 0, -0.3], [sx * 0.46, 1.5, 0], 0.03), fs, 0.003); P.add(rod([sx * 0.5, 0, 0.3], [sx * 0.46, 1.5, 0], 0.03), fs, 0.003); P.add(rod([sx * 0.26, 1.5, 0], [sx * 0.26, s + 0.3, 0], 0.012), 5, 0); } P.add(rod([-0.5, 1.5, 0], [0.5, 1.5, 0], 0.03), fs, 0.003); P.add(box(0.7, 0.05, 0.4, [0, s - 0.05, 0]), fs); P.add(box(0.7, 0.34, 0.04, [0, s + 0.02, -0.19]), fs); P.add(box(0.64, 0.035, 0.34, [0, s - 0.005, 0.01], { n: 4, b: 0.012 }), 0, 0.006); }
  else if (k === 'tire') { P.add(sweep([[0.3, 0, 0], [0, 0, 0.3], [-0.3, 0, 0], [0, 0, -0.3]].map((q) => [q[0], 0.14, q[2]]), () => 0.14, 20, 10, { closed: true }), '#3c3836', 0.008); P.add(cyl(0.2, 0.05, [0, 0.2, 0]), 0, 0.006); seat = 0.27; }
  P.meta = { seat };
};

// ------------------------------------------------------------------ storage (back to the wall, facing +z)
function stuff(P, kind, x, y, z, i) {
  if (kind === 'books') { let bx = x - 0.16; for (let k = 0; k < 5; k++) { const bw = 0.045 + ((i + k) % 3) * 0.012, bh = 0.17 + ((i * 3 + k) % 4) * 0.02; P.add(box(bw, bh, 0.16, [bx + bw / 2, y, z], { b: 0.006 }), [0, 1, 2, 3, 0][(i + k) % 5], 0.002); bx += bw + 0.004; } }
  else if (kind === 'box') P.add(box(0.24, 0.15, 0.18, [x, y, z]), [1, 0, 2][i % 3], 0.005);
  else if (kind === 'vase') { P.add(turn([[0, 0.04], [0.07, 0.06], [0.15, 0.03], [0.18, 0.04]], [x, y, z]), [2, 1, 0][i % 3], 0.004); }
  else if (kind === 'cup') { for (let k = 0; k < 2; k++) P.add(cyl(0.04, 0.08, [x - 0.07 + k * 0.12, y, z]), [3, 1][k], 0.003); }
  else if (kind === 'trophy') { P.add(cyl(0.05, 0.03, [x, y, z]), 4, 0.002); P.add(turn([[0, 0.012], [0.04, 0.012], [0.07, 0.05], [0.15, 0.06]], [x, y + 0.03, z]), 5, 0.003); }
  else if (kind === 'plant') { P.add(cyl(0.055, 0.08, [x, y, z], { r1: 0.07 }), 1, 0.003); P.add(ball(0.09, [x, y + 0.15, z]), LEAF[i % 4], 0.012); }
  else if (kind === 'toy') { P.add(ball(0.07, [x, y + 0.07, z]), [2, 0, 1][i % 3], 0.006); P.add(ball(0.05, [x, y + 0.17, z]), [2, 0, 1][i % 3], 0.005); for (const s of [-1, 1]) P.add(ball(0.02, [x + s * 0.035, y + 0.22, z]), [2, 0, 1][i % 3], 0); }
  else if (kind === 'jar') { P.add(cyl(0.06, 0.13, [x, y, z]), '#cfe8ee', 0.003); P.add(cyl(0.064, 0.025, [x, y + 0.13, z]), 2, 0.002); P.add(cyl(0.05, 0.07, [x, y + 0.01, z]), [2, 1, 0][i % 3], 0); }
  else if (kind === 'clock') { P.add(cyl(0.085, 0.05, [x, y + 0.09, z], { rot: [Math.PI / 2, 0, 0] }), 2, 0.003); P.add(cyl(0.068, 0.012, [x, y + 0.09, z + 0.045], { rot: [Math.PI / 2, 0, 0] }), 3, 0); for (const s of [-1, 1]) P.add(ball(0.02, [x + s * 0.05, y + 0.01, z]), 5, 0); }
  else if (kind === 'fold') { for (let k = 0; k < 3; k++) P.add(box(0.26, 0.045, 0.2, [x, y + k * 0.045, z], { n: 4, b: 0.015 }), [0, 1, 2][(i + k) % 3], 0.004); }
}
FURN.shelf = (P, p) => {
  const k = p.kind || 'open', w = p.w ?? 0.8, h = p.h ?? 1.2, d = p.d ?? 0.34, fs = p.frameSlot ?? 4, t = 0.04;
  const S = p.stuff || [];
  if (k === 'open' || k === 'bookcase') {
    const n = p.tiers ?? 3, gap = (h - t) / n;
    for (const sx of [-1, 1]) P.add(box(t, h, d, [sx * (w / 2 - t / 2), 0, 0]), fs);
    if (k === 'bookcase') P.add(box(w - t, h - 0.02, 0.02, [0, 0.01, -d / 2 + 0.012]), p.backSlot ?? 3, 0.003);
    for (let i = 0; i <= n; i++) P.add(box(w, t, d, [0, i * gap, 0]), fs);
    for (let i = 0; i < n; i++) { const st = S[i % Math.max(1, S.length)]; if (!st) continue; const two = w > 0.7; stuff(P, st, two ? -w / 4 + 0.02 : 0, i * gap + t, 0, i); if (two) stuff(P, S[(i + 1) % S.length] || st, w / 4 - 0.02, i * gap + t, 0, i + 2); }
  } else if (k === 'cube') {
    const n = p.cols ?? 2, m = p.rows ?? 2, cw = w / n, ch = h / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (p.skip && p.skip.includes(j * n + i)) continue; const x = (i - (n - 1) / 2) * cw, y = j * ch; const cs = (i + j) % 2 ? fs : p.altSlot ?? fs; P.add(box(cw, ch, 0.03, [x, y, -d / 2 + 0.015]), p.inSlot ?? 4, 0.003); for (const q of [-1, 1]) { P.add(box(0.035, ch, d, [x + q * (cw / 2 - 0.0175), y, 0]), cs, 0.004); P.add(box(cw, 0.035, d, [x, y + (q < 0 ? 0 : ch - 0.035), 0]), cs, 0.004); } const st = S[(i + j * n) % Math.max(1, S.length)]; if (st && st !== 'door') stuff(P, st, x, y + 0.035, 0.02, i + j); else if (st === 'door') { P.add(box(cw - 0.07, ch - 0.07, 0.025, [x, y + 0.035, d / 2]), [0, 1, 2][(i + j) % 3], 0.004); P.add(ball(0.022, [x + cw * 0.28, y + ch / 2, d / 2 + 0.03]), 5, 0); } }
    if (p.topper) stuff(P, p.topper, 0, h, 0, 1);
  } else if (k === 'chest') {
    const n = p.drawers ?? 3, dh = (h - 0.1) / n;
    P.add(box(w, h, d, [0, 0.05, 0]), fs); legs4(P, w - 0.06, d - 0.06, 0.06, 0.03, fs);
    for (let i = 0; i < n; i++) { P.add(box(w - 0.08, dh - 0.03, 0.025, [0, 0.07 + i * dh + 0.015, d / 2]), p.drawSlot ?? 0, 0.004); const kn = p.knobs ?? 2; for (let q = 0; q < kn; q++) P.add(ball(0.024, [kn === 1 ? 0 : (q - 0.5) * w * 0.5, 0.07 + i * dh + dh / 2, d / 2 + 0.03]), 5, 0); }
    if (p.topper) stuff(P, p.topper, p.topper2 ? -w / 4 : 0, h + 0.05, 0, 0); if (p.topper2) stuff(P, p.topper2, w / 4, h + 0.05, 0, 1);
  } else if (k === 'wardrobe' || k === 'locker') {
    P.add(box(w, h, d, [0, k === 'locker' ? 0 : 0.05, 0], { b: k === 'locker' ? 0.012 : 0.025 }), k === 'locker' ? 0 : fs); if (k === 'wardrobe') legs4(P, w - 0.06, d - 0.06, 0.06, 0.03, fs);
    const n = p.doors ?? 2, dw = (w - 0.06) / n, y0 = k === 'locker' ? 0.03 : 0.09;
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * dw; P.add(box(dw - 0.02, h - 0.1, 0.022, [x, y0, d / 2]), p.doorSlot ?? (k === 'locker' ? 0 : 0), 0.004); P.add(k === 'locker' ? box(0.02, 0.1, 0.02, [x + dw * 0.3, h * 0.5, d / 2 + 0.02]) : ball(0.025, [x + (i < n / 2 ? 1 : -1) * dw * 0.34, h * 0.52, d / 2 + 0.03]), 5, 0); if (k === 'locker') for (let q = 0; q < 3; q++) P.add(box(dw * 0.5, 0.012, 0.008, [x, h - 0.2 - q * 0.04, d / 2 + 0.022]), 4, 0); }
    if (p.mirror) P.add(box(dw * 0.55, h * 0.5, 0.01, [-(n - 1) / 2 * dw, h * 0.34, d / 2 + 0.024], { n: 3 }), '#d6ecf0', 0.002);
    if (p.topper) stuff(P, p.topper, 0, h + (k === 'locker' ? 0 : 0.05), 0, 0);
  } else if (k === 'fridge') {
    P.add(box(w, h, d + 0.08, [0, 0, 0], { n: 5, b: 0.04 }), 0, 0.006);
    P.add(box(w - 0.06, h * 0.34, 0.02, [0, h * 0.63, d / 2 + 0.04], { n: 5 }), 3, 0.003); P.add(box(w - 0.06, h * 0.56, 0.02, [0, 0.04, d / 2 + 0.04], { n: 5 }), 3, 0.003);
    for (const y of [h * 0.7, h * 0.4]) P.add(box(0.03, 0.16, 0.03, [w / 2 - 0.1, y, d / 2 + 0.06]), 5, 0.002);
    for (let i = 0; i < 3; i++) P.add(flat(0.035, ['heart', 'star', 'circle'][i], 0.008, [-0.14 + i * 0.1, h * 0.78 + (i % 2) * 0.05, d / 2 + 0.062]), [2, 1, 0][i], 0);
  } else if (k === 'display') {
    P.add(box(w, 0.36, d, [0, 0, 0]), fs); P.add(box(w, 0.04, d, [0, h - 0.04, 0]), fs);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.add(box(0.035, h - 0.4, 0.035, [sx * (w / 2 - 0.02), 0.36, sz * (d / 2 - 0.02)]), fs, 0.002);
    P.add(box(w - 0.05, 0.02, d - 0.05, [0, 0.36 + (h - 0.4) / 2, 0]), '#d6ecf0', 0.002);
    stuff(P, S[0] || 'trophy', -w / 5, 0.36, 0, 0); stuff(P, S[1] || 'vase', w / 5, 0.36, 0, 1); stuff(P, S[2] || 'cup', 0, 0.38 + (h - 0.4) / 2, 0, 2);
    P.add(box(w - 0.1, 0.2, 0.02, [0, 0.08, d / 2]), p.drawSlot ?? 0, 0.003); P.add(ball(0.022, [0, 0.18, d / 2 + 0.03]), 5, 0);
  } else if (k === 'ladder') {
    for (const sx of [-1, 1]) P.add(rod([sx * (w / 2 - 0.02), 0, d / 2], [sx * (w / 2 - 0.02), h, -d / 2 + 0.03], 0.026), fs, 0.003);
    const n = p.tiers ?? 3;
    for (let i = 0; i < n; i++) { const f = (i + 0.6) / (n + 0.4), y = f * h, dd = lerp(d, 0.14, f), z = lerp(d / 2, -d / 2 + 0.03, f) - dd / 2 + 0.02; P.add(box(w - 0.06, 0.03, dd, [0, y, z]), fs, 0.004); const st = S[i % Math.max(1, S.length)]; if (st) stuff(P, st, 0, y + 0.03, z, i); }
  } else if (k === 'crate') {
    const n = p.n ?? 3;
    for (let i = 0; i < n; i++) { const x = n === 3 && i === 2 ? 0 : (i - 0.5) * 0.42, y = n === 3 && i === 2 ? 0.34 : 0; P.add(box(0.4, 0.34, d, [x, y, 0], { b: 0.012 }), i % 2 ? fs : p.altSlot ?? fs, 0.006); for (let q = 0; q < 3; q++) P.add(box(0.36, 0.012, 0.01, [x, y + 0.08 + q * 0.09, d / 2 + 0.004]), 4, 0); stuff(P, S[i % Math.max(1, S.length)] || 'box', x, y + 0.34, 0, i); }
  } else if (k === 'rack') {
    for (const sx of [-1, 1]) { P.add(cyl(0.022, h, [sx * (w / 2 - 0.03), 0, 0]), 5, 0.002); P.add(box(0.05, 0.03, d, [sx * (w / 2 - 0.03), 0, 0]), 5, 0.002); }
    P.add(rod([-w / 2 + 0.03, h, 0], [w / 2 - 0.03, h, 0], 0.02), 5, 0.002);
    for (let i = 0; i < 5; i++) { const x = (i - 2) * (w / 6.2); P.add(box(0.03, p.long && i % 2 ? 0.72 : 0.44, 0.3, [x, h - (p.long && i % 2 ? 0.76 : 0.48), 0], { n: 4, b: 0.012, top: 0.6 }), [0, 1, 2, 3, 1][i], 0.006); }
    P.add(box(w - 0.1, 0.03, d, [0, 0.1, 0]), fs, 0.003); stuff(P, 'box', -0.12, 0.13, 0, 0);
  }
  P.meta = { top: h };
};
