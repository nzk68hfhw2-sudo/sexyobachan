// Things worn on the head: hats, hoods, bands with ears, eyewear, earrings, masks.
// All shapes follow the resident's own head shape (and sit on top of their hair).
import { Geo, blob, sweep, taper, loft } from '../geo.js';
import { smooth } from '../../core/rng.js';
import { headAt, headTop, DEG } from './head.js';
import { hairLift } from './hair.js';
import { buildGlasses } from './parts3d.js';
import { TPL, TAU, tube, shapeFlat, lerp, clamp } from './wearkit.js';
import { xform } from '../geo.js';
import { bowAt, ringPts } from './wear.js';

const lineAt = (f, b, deg) => lerp(f, b, (1 - Math.cos(deg * DEG)) / 2);
const V = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

function hl(K, lon, lat = 60) {
  if (!K.face || K.mannequin) return 0;
  const h = (d) => hairLift(K.face.front, K.face.back, d, lat);
  const f = h(0), b = h(180);
  return (lat > 66 ? Math.max(h(lon), (f + b) / 2 + Math.abs(f - b) / 4) : h(lon)) * 1.04 + 0.002;
}
function at(K, lon, lat, extra = 0) { return headAt(K.sh, lon * DEG, lat * DEG, hl(K, lon, lat) + extra, [0, 0, 0]); }
function outDir(K, lon, lat) { const a = headAt(K.sh, lon * DEG, lat * DEG, 0, [0, 0, 0]), b = headAt(K.sh, lon * DEG, lat * DEG, 0.1, [0, 0, 0]); return [(b[0] - a[0]) * 10, (b[1] - a[1]) * 10, (b[2] - a[2]) * 10]; }

// soft crown hugging the head from the top down to a line (deg). o.line(deg) overrides f/b.
function dome(K, o) {
  const N = o.N || 44, M = o.M || 9, g = new Geo(), p = [0, 0, 0];
  const line = o.line || ((deg) => lineAt(o.f, o.b, deg));
  g.grid(M + 2, N, (r, c) => {
    const deg = -180 + (c / N) * 360;
    const under = r === M + 1, t = under ? 1 : r / M;
    const lat = lerp(90, line(deg), o.ease ? 1 - Math.pow(1 - t, o.ease) : t);
    let th = o.lift + (o.shape ? o.shape(deg, t, lat) : 0);
    if (under) th -= o.lip ?? 0.016;
    headAt(K.sh, deg * DEG, lat * DEG, Math.max(th, 0.004), p);
    return [p[0], p[1] + (o.dy ? o.dy(deg, t) : 0), p[2]];
  }, { wrap: true });
  return g.build();
}

// flange growing outward from the hat line. w: width (number or fn(deg)), droop, curl(deg)
function brim(K, o) {
  const N = o.N || 44, R = 4, g = new Geo(), p = [0, 0, 0];
  const line = o.line || ((deg) => lineAt(o.f, o.b, deg));
  g.grid(2 * R + 1, N, (r, c) => {
    const deg = -180 + (c / N) * 360;
    const back = r > R, s = (back ? 2 * R - r : r) / R;
    headAt(K.sh, deg * DEG, line(deg) * DEG, o.lift, p);
    const W = typeof o.w === 'function' ? o.w(deg) : o.w, w = W * s;
    const l = Math.hypot(p[0], p[2]) || 1;
    const y = p[1] - (o.droop || 0) * w * s + (o.curl ? o.curl(deg) * s * s : 0) - (back ? 0.016 * (1 - s * 0.5) : 0);
    return [p[0] + (p[0] / l) * w, y, p[2] + (p[2] / l) * w];
  }, { wrap: true });
  return g.build();
}

// the head's outline at a latitude, as a ring for stiff crowns
function baseRing(K, lat, lift) {
  const f = headAt(K.sh, 0, lat * DEG, lift, [0, 0, 0]), b = headAt(K.sh, Math.PI, lat * DEG, lift, [0, 0, 0]), s = headAt(K.sh, Math.PI / 2, lat * DEG, lift, [0, 0, 0]);
  return { y: (f[1] + b[1] + s[1]) / 3, z: (f[2] + b[2]) / 2, rx: s[0], rz: (f[2] - b[2]) / 2 };
}
// stiff crown: prof = [[height, widthMult], ...] going up from the base ring; closes at the top
function crown(K, base, prof, o = {}) {
  const rings = prof.map(([h, m, n]) => ({ y: base.y + h, z: base.z + (o.lean || 0) * h, x: (o.bend || 0) * h * h, rx: base.rx * m, rz: base.rz * m, n: n || o.n || 2 }));
  const last = rings[rings.length - 1];
  if (!o.open) rings.push({ ...last, rx: Math.max(0.002, last.rx * (o.roundTop ? 0.55 : 0.02)), rz: Math.max(0.002, last.rz * (o.roundTop ? 0.55 : 0.02)), y: last.y + (o.roundTop ? last.rx * 0.32 : 0.001) });
  if (!o.open && o.roundTop) rings.push({ ...last, rx: 0.002, rz: 0.002, y: last.y + last.rx * 0.42 });
  return tube(rings, o.seg || 28, { lip: 0, lipBot: false, lipTop: false });
}

function covers(K, f, b, extra = {}) { K.hair = { f, b, maxTh: 0.03, hideTop: true, ...extra }; }

function ears(K, kind, slot = 0, inSlot = 3, lift = 0.05, o = {}) {
  const lon = o.lon ?? 48, lat = o.lat ?? 56;
  for (const s of [1, -1]) {
    const P = headAt(K.sh, s * lon * DEG, lat * DEG, lift, [0, 0, 0]);
    const n = outDir(K, s * lon, lat);
    const up = [n[0] * 0.55, n[1] * 0.55 + 0.45, n[2] * 0.3];
    if (kind === 'bear' || kind === 'panda' || kind === 'mouse') {
      const r = kind === 'mouse' ? 0.16 : 0.1;
      K.add('head', blob(r, r, r * 0.42, V(P, up, r * 0.6), [0, s * 0.25, 0], 12, 8), kind === 'panda' ? 4 : slot, 0.004);
      if (kind !== 'panda') K.add('head', blob(r * 0.58, r * 0.58, r * 0.2, V(V(P, up, r * 0.6), [0, 0, 1], r * 0.34), [0, s * 0.25, 0], 10, 6), inSlot, 0);
    } else if (kind === 'cat' || kind === 'fox') {
      const L = kind === 'fox' ? 0.26 : 0.21;
      K.add('head', sweep([V(P, up, -0.04), V(P, up, L * 0.5), V(P, up, L)], (t) => [0.05 * (1 - t * 0.9), 0.125 * (1 - t * 0.93)], 8, 8), slot, 0.003);
      K.add('head', sweep([V(V(P, up, 0.0), [0, 0, 1], 0.04), V(V(P, up, L * 0.45), [0, 0, 1], 0.034), V(V(P, up, L * 0.78), [0, 0, 1], 0.016)], (t) => [0.02 * (1 - t * 0.9), 0.07 * (1 - t * 0.95)], 6, 6), inSlot, 0);
    } else if (kind === 'bunny') {
      const bend = o.flop && s < 0 ? 0.2 : 0;
      K.add('head', sweep([V(P, up, -0.03), V(P, [s * 0.03, 1, -0.02], 0.2), V(P, [s * (0.07 + bend), 1 - bend * 2, -0.05 + bend], 0.42)], taper((t) => [0.036, 0.075 * (1 - t * 0.2)], { start: 0.1, end: 0.3 }), 14, 8), slot, 0.003);
      K.add('head', sweep([V(P, [s * 0.02, 1, 0.2], 0.14), V(P, [s * 0.06, 1, 0.1], 0.36)], taper(() => [0.012, 0.036], { start: 0.3, end: 0.3 }), 8, 6), inSlot, 0);
    } else if (kind === 'frog') {
      const Q = headAt(K.sh, s * 30 * DEG, 64 * DEG, lift + 0.05, [0, 0, 0]);
      K.add('head', blob(0.1, 0.1, 0.1, Q, null, 12, 9), slot, 0.003);
      K.add('head', blob(0.062, 0.062, 0.03, V(Q, [0, 0.15, 1], 0.082), null, 10, 6), 3, 0);
      K.add('head', blob(0.03, 0.036, 0.02, V(Q, [0, 0.15, 1], 0.108), null, 8, 5), 4, 0);
    } else if (kind === 'horn') {
      K.add('head', sweep([V(P, up, -0.02), V(P, up, 0.07), V(P, [up[0] * 0.6, up[1] * 1.4, up[2]], 0.13)], (t) => 0.042 * (1 - t * 0.9), 8, 7), slot, 0.002);
    } else if (kind === 'antler') {
      K.add('head', sweep([V(P, up, -0.02), V(P, up, 0.12), V(P, [s * 0.1, 1, 0], 0.26)], (t) => 0.024 * (1 - t * 0.5), 10, 6), slot, 0.002);
      K.add('head', sweep([V(P, up, 0.1), V(P, [s * 0.35, 0.8, 0.1], 0.2)], (t) => 0.018 * (1 - t * 0.5), 6, 6), slot, 0.002);
    }
  }
}

function pom(K, y, r, slot, x = 0, z = 0) { K.add('head', blob(r, r, r, [x, y, z], null, 12, 9), slot, 0.01); }

// ---- soft hats: caps, beanies, berets, buckets, hoods, head wraps
export function softhat(K, p = {}) {
  const f = p.f ?? 27, b = p.b ?? 8, lift = p.lift ?? 0.05, top = headTop(K.sh) + lift;
  covers(K, f, b, p.hideBack ? { hideBack: true } : {});
  if (p.hideEars) K.hideEars = true;
  const SH = {
    slouch: (deg, t) => 0.07 * (1 - t) + 0.05 * Math.exp(-(((Math.abs(deg) - 180) / 80) ** 2)) * (1 - t),
    beret: (deg, t) => 0.1 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (0.6 + 0.4 * Math.cos((deg - 70) * DEG)) - 0.015 * (1 - t),
    puff: (deg, t) => 0.11 * Math.sin(Math.PI * Math.min(1, t * 1.25)),
    chef: (deg, t) => (t < 0.72 ? 0.16 + 0.03 * Math.sin(deg * DEG * 7) * Math.sin(t * 4) : 0.16 * smooth(0.86, 0.72, t)),
    point: (deg, t) => 0.16 * Math.pow(1 - t, 2.2),
    flat: (deg, t) => 0.05 * smooth(0.5, 0.2, t) + 0.02 * Math.sin(Math.PI * t),
    tall: (deg, t) => 0.13 * smooth(1, 0.3, t),
    panels: (deg, t) => 0.006 * Math.cos(deg * DEG * 6) * Math.sin(Math.PI * t),
  };
  const line = p.hood ? (deg) => lerp(p.f ?? 38, -78, smooth(52, 92, Math.abs(deg))) : null;
  K.add('head', dome(K, { f, b, lift, line, shape: SH[p.shape] || null, M: p.shape ? 12 : 9 }), 0, 0.004);
  const lf = line || ((deg) => lineAt(f, b, deg));
  if (p.visor) {
    const turn = p.turn || 0, W = p.visor, wide = p.visorW ?? 62;
    K.add('head', brim(K, { f, b, lift: lift - 0.004, w: (deg) => { let d = ((deg - turn + 540) % 360) - 180; return W * smooth(wide, wide * 0.35, Math.abs(d)); }, droop: p.flatVisor ? 0.08 : 0.42 }), p.visorSlot ?? 0, 0.003);
  }
  if (p.brim) K.add('head', brim(K, { f, b, lift: lift - 0.004, w: p.brim, droop: p.droop ?? 0.9, curl: p.wave ? (deg) => 0.03 * Math.sin(deg * DEG * 6) : null }), p.brimSlot ?? 0, 0.004);
  if (p.cuff != null) K.add('head', bandDome(K, lf, lift + 0.014, p.cuffH ?? 15), p.cuff, 0.004);
  if (p.band != null) K.add('head', bandDome(K, lf, lift + 0.008, p.bandH ?? 8), p.band, 0.002);
  if (p.flaps != null) K.add('head', brim(K, { f, b, lift: lift - 0.004, w: (deg) => 0.2 * smooth(55, 88, Math.abs(deg)) * (1 - smooth(112, 150, Math.abs(deg))), droop: 2.4 }), p.flaps, 0.004);
  if (p.button != null) K.add('head', blob(0.03, 0.016, 0.03, [0, top + 0.004, 0], null, 8, 5), p.button, 0);
  if (p.pom != null) pom(K, top + (p.shape === 'slouch' ? 0.1 : p.shape === 'point' ? 0.2 : 0.045), p.pomR ?? 0.075, p.pom, 0, p.shape === 'slouch' ? -0.06 : 0);
  if (p.panel != null) K.add('head', patch(K, -38, 38, f + 6, 74, lift + 0.006), p.panel, 0.002);
  if (p.logo) { const [shape, size = 0.06, slot = 1] = [].concat(p.logo); const P = headAt(K.sh, 0, (f + 26) * DEG, lift + 0.012, [0, 0, 0]); K.add('head', xform(shapeFlat(size, shape, 0.008), { pos: P, rot: [-(f + 26) * DEG * 0.75, 0, 0] }), slot, 0); }
  if (p.ears) ears(K, p.ears, p.earSlot ?? 0, p.earIn ?? 3, lift, p.earAt || {});
  if (p.knot != null) bowAt(K, 'head', headAt(K.sh, (p.knotAt ?? 180) * DEG, (lineAt(f, b, p.knotAt ?? 180) + 4) * DEG, lift + 0.04, [0, 0, 0]), p.knotR ?? 0.06, p.knot, true);
  if (p.tip) {       // long floppy tip (nightcap / santa hat)
    const A = [0, top - 0.02, 0], pts = [A, [0.05, top + 0.14, -0.02], [0.2, top + 0.2, -0.04], [0.34, top + 0.1, -0.04], [0.4, top - 0.06, -0.02]];
    K.add('head', sweep(pts, (t) => lerp(0.17, 0.035, Math.pow(t, 0.7)), 18, 10), 0, 0.004);
    if (p.tipPom != null) K.add('head', blob(0.07, 0.07, 0.07, [0.41, top - 0.1, -0.02], null, 12, 9), p.tipPom, 0.01);
  }
  if (p.propeller != null) {
    K.add('head', blob(0.014, 0.05, 0.014, [0, top + 0.05, 0], null, 6, 5), 5, 0);
    for (const r of [0, 1]) K.add('head', blob(0.14, 0.008, 0.035, [0, top + 0.1, 0], [0, r * Math.PI / 2 + 0.4, 0], 10, 5), p.propeller, 0);
  }
  if (p.spikes != null) for (let i = 0; i < 6; i++) { const a = 150 - i * 34, lon = a <= 90 ? 0 : 180, lat = a <= 90 ? a : 180 - a; const P = headAt(K.sh, lon * DEG, lat * DEG, lift, [0, 0, 0]), n = outDir(K, lon, lat); K.add('head', sweep([V(P, n, -0.02), V(P, n, 0.1)], (t) => [0.03 * (1 - t * 0.9), 0.06 * (1 - t * 0.9)], 4, 6), p.spikes, 0.002); }
  if (p.fin != null) K.add('head', xform(shapeFlat(0.15, 'tri', 0.02), { pos: [0, top + 0.1, -0.05], rot: [0, Math.PI / 2, 0], scale: [1.1, 1, 1] }), p.fin, 0.003);
  if (p.beak != null) { const P = headAt(K.sh, 0, (p.f ?? 38) * DEG, lift + 0.01, [0, 0, 0]); K.add('head', blob(0.05, 0.03, 0.07, [P[0], P[1] + 0.03, P[2] + 0.03], null, 8, 6), p.beak, 0); }
  if (p.tuft != null) for (let i = -1; i <= 1; i++) K.add('head', sweep([[0, top - 0.01, 0], [i * 0.04, top + 0.09, 0], [i * 0.1, top + 0.13, 0.02]], (t) => 0.026 * (1 - t * 0.7), 8, 6), p.tuft, 0);
  if (p.teeth != null && p.hood) for (let i = -3; i <= 3; i++) { const P = headAt(K.sh, i * 11 * DEG, (p.f ?? 38) * DEG, lift + 0.004, [0, 0, 0]); K.add('head', blob(0.022, 0.034, 0.014, [P[0], P[1] - 0.026, P[2]], [0, i * 11 * DEG, 0], 6, 5), p.teeth, 0); }
}

// a strip of dome near the hat line (cuffs and bands), `h` degrees tall
function bandDome(K, line, lift, h) {
  const N = 44, M = 3, g = new Geo(), p = [0, 0, 0];
  g.grid(M + 3, N, (r, c) => {
    const deg = -180 + (c / N) * 360;
    const inner = r === 0 || r === M + 2;
    const t = clamp((r - 1) / M, 0, 1);
    headAt(K.sh, deg * DEG, (line(deg) + h * (1 - t)) * DEG, inner ? lift - 0.02 : lift, p);
    return [p[0], p[1], p[2]];
  }, { wrap: true });
  return g.build();
}

function patch(K, lon0, lon1, lat0, lat1, lift, cols = 8, rows = 6) {
  const g = new Geo(), p = [0, 0, 0];
  g.grid(rows + 1, cols + 1, (r, c) => {
    const u = c / cols, v = r / rows;
    const e = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 6 + 0.3);
    headAt(K.sh, lerp(lon0, lon1, u) * DEG, lerp(lat1, lat0, v) * DEG, lift * e, p);
    return [p[0], p[1], p[2]];
  }, { flip: lon1 < lon0 });
  return g.build();
}

// ---- stiff hats: a shaped crown standing on a brim
export function brimhat(K, p = {}) {
  const lat = p.lat ?? 30, lift = p.lift ?? 0.048;
  covers(K, lat, lat);
  const base = baseRing(K, lat, lift);
  let prf = (p.crown || [[0, 1], [0.2, 0.98]]).map((q) => q.slice());
  if (!p.open) {
    const need = headTop(K.sh) + lift + (p.round ? -0.05 : 0.012) - base.y, have = prf[prf.length - 1][0];
    if (have < need) for (const q of prf) q[0] *= need / have;
  }
  K.add('head', crown(K, base, prf, { roundTop: p.round, lean: p.lean, bend: p.bend, n: p.n, open: p.open }), 0, p.crisp ? 0.001 : 0.004);
  if (p.brim) K.add('head', brim(K, { f: lat, b: lat, lift, w: p.brim, droop: p.droop ?? 0.12, curl: p.curl === 'side' ? (deg) => 0.1 * Math.pow(Math.abs(Math.sin(deg * DEG)), 2) : p.curl === 'up' ? () => 0.05 : p.curl === 'wave' ? (deg) => 0.035 * Math.sin(deg * DEG * 5) : null }), p.brimSlot ?? 0, 0.004);
  if (p.peak) K.add('head', brim(K, { f: lat, b: lat, lift, w: (deg) => p.peak * smooth(66, 24, Math.abs(deg)), droop: 0.35 }), p.peakSlot ?? 4, 0.002);
  const hAt = (h) => { const pr = prf; let m = pr[0][1]; for (let i = 0; i < pr.length - 1; i++) if (h >= pr[i][0] && h <= pr[i + 1][0]) m = lerp(pr[i][1], pr[i + 1][1], (h - pr[i][0]) / (pr[i + 1][0] - pr[i][0])); return m; };
  if (p.band != null) { const h = p.bandH ?? 0.05, m0 = hAt(0.008), m1 = hAt(h); K.add('head', tube([{ y: base.y + 0.008, z: base.z, rx: base.rx * m0 + 0.008, rz: base.rz * m0 + 0.008, n: p.n }, { y: base.y + h, z: base.z + (p.lean || 0) * h, rx: base.rx * m1 + 0.008, rz: base.rz * m1 + 0.008, n: p.n }], 28, { lip: 0.012 }), p.band, 0.001); }
  const topH = prf[prf.length - 1][0];
  if (p.bow != null) bowAt(K, 'head', [base.rx * hAt(0.03) * 0.9, base.y + 0.035, base.z + base.rz * 0.5], 0.05, p.bow, true);
  if (p.feather != null) K.add('head', sweep([[base.rx * 0.95, base.y + 0.03, base.z], [base.rx * 1.08, base.y + 0.16, base.z - 0.06], [base.rx * 0.95, base.y + 0.3, base.z - 0.16]], taper(() => [0.035, 0.008], { start: 0.2, end: 0.4 }), 12, 6), p.feather, 0.002);
  if (p.flower != null) { const P = [base.rx * 0.8, base.y + 0.04, base.z + base.rz * 0.72]; K.add('head', xform(shapeFlat(0.06, 'flower', 0.012), { pos: P, rot: [0, 0.7, 0] }), p.flower, 0); K.add('head', blob(0.02, 0.02, 0.02, V(P, [0.6, 0, 0.7], 0.012), null, 6, 5), 5, 0); }
  if (p.buckle != null) K.add('head', xform(shapeFlat(0.04, 'square', 0.008), { pos: [0, base.y + (p.bandH ?? 0.05) * 0.55, base.z + base.rz * hAt(0.03) + 0.012] }), p.buckle, 0);
  if (p.board != null) {       // flat square board + tassel (graduation cap)
    K.add('head', loft([{ y: base.y + topH, rx: 0.46, rz: 0.46, n: 9, z: base.z }, { y: base.y + topH + 0.024, rx: 0.46, rz: 0.46, n: 9, z: base.z }], 16), 0, 0.001);
    K.add('head', sweep([[0, base.y + topH + 0.03, base.z], [0.24, base.y + topH + 0.03, base.z + 0.24], [0.4, base.y + topH - 0.1, base.z + 0.4]], () => 0.008, 10, 5), p.board, 0);
    K.add('head', blob(0.022, 0.05, 0.022, [0.4, base.y + topH - 0.15, base.z + 0.4], null, 6, 5), p.board, 0);
  }
  if (p.points != null) for (let i = 0; i < p.points; i++) { const a = (i / p.points) * TAU, m = hAt(topH); K.add('head', blob(0.035, 0.07, 0.02, [Math.sin(a) * base.rx * m, base.y + topH + 0.03, base.z + Math.cos(a) * base.rz * m], [0, a, 0], 6, 5), 0, 0.001); if (p.gems != null) K.add('head', blob(0.02, 0.02, 0.014, [Math.sin(a) * (base.rx * m + 0.012), base.y + topH * 0.5, base.z + Math.cos(a) * (base.rz * m + 0.012)], null, 6, 5), p.gems, 0); }
  if (p.pom != null) pom(K, base.y + topH + (p.bend ? 0.02 : 0.05), 0.065, p.pom, (p.bend || 0) * topH * topH, base.z + (p.lean || 0) * topH);
  if (p.star != null) K.add('head', xform(shapeFlat(0.08, 'star', 0.016), { pos: [(p.bend || 0) * topH * topH, base.y + topH + 0.07, base.z + (p.lean || 0) * topH] }), p.star, 0);
  if (p.fur != null) K.add('head', sweep(ringPts(base.rx + 0.02, base.y + 0.02, base.rz + 0.02, 12).map((q) => [q[0], q[1], q[2] + base.z]), () => 0.05, 24, 8, { closed: true }), p.fur, 0.008);
  if (p.veil != null) K.add('head', brim(K, { f: lat, b: lat, lift: lift - 0.004, w: (deg) => 0.26 * smooth(70, 120, Math.abs(deg)), droop: 3.4 }), p.veil, 0.004);
}

// ---- hard helmets
export function helmet(K, p = {}) {
  const f = p.f ?? 30, b = p.b ?? -4, lift = p.lift ?? 0.07;
  covers(K, f, b, { hideBack: !!p.hideBack });
  if (p.hideEars) K.hideEars = true;
  K.add('head', dome(K, { f, b, lift, lip: 0.03, line: p.open ? (deg) => lerp(f, -70, smooth(48, 84, Math.abs(deg))) : null }), 0, 0.001);
  if (p.rim != null) K.add('head', brim(K, { f, b, lift, w: p.rimW ?? 0.035, droop: 0.2 }), p.rim, 0.001);
  if (p.peak) K.add('head', brim(K, { f, b, lift, w: (deg) => p.peak * smooth(60, 20, Math.abs(deg)), droop: 0.3 }), p.peakSlot ?? 0, 0.001);
  if (p.ridge != null) { const pts = []; for (let i = 0; i <= 8; i++) { const a = lerp(f + 8, 180 - b - 8, i / 8), lon = a <= 90 ? 0 : 180, la = a <= 90 ? a : 180 - a; pts.push(headAt(K.sh, lon * DEG, la * DEG, lift + 0.012, [0, 0, 0])); } K.add('head', sweep(pts, taper(() => [0.014, 0.034], { start: 0.15, end: 0.15 }), 20, 6), p.ridge, 0); }
  if (p.crest != null) { const pts = []; for (let i = 0; i <= 8; i++) { const a = lerp(40, 170, i / 8), lon = a <= 90 ? 0 : 180, la = a <= 90 ? a : 180 - a; pts.push(headAt(K.sh, lon * DEG, la * DEG, lift + 0.05, [0, 0, 0])); } K.add('head', sweep(pts, taper((t) => [0.08 + 0.03 * Math.sin(t * 20), 0.022], { start: 0.12, end: 0.2 }), 28, 6), p.crest, 0.003); }
  if (p.light != null) { const P = headAt(K.sh, 0, (f + 20) * DEG, lift + 0.03, [0, 0, 0]); K.add('head', blob(0.055, 0.055, 0.04, P, null, 10, 7), 5, 0); K.add('head', blob(0.038, 0.038, 0.02, [P[0], P[1] - 0.008, P[2] + 0.03], null, 8, 5), p.light, 0); }
  if (p.stripe != null) K.add('head', patch(K, -9, 9, f + 2, 89, lift + 0.006, 3, 8), p.stripe, 0);
  if (p.goggles != null) { for (const s of [1, -1]) { const P = headAt(K.sh, s * 20 * DEG, (f + 14) * DEG, lift + 0.02, [0, 0, 0]); K.add('head', blob(0.07, 0.055, 0.03, P, [-0.4, 0, 0], 10, 6), p.goggles, 0); } K.add('head', bandDome(K, (deg) => lineAt(f, b, deg) + 8, lift + 0.008, 6), 4, 0); }
  if (p.chin != null) for (const s of [1, -1]) K.add('head', sweep([headAt(K.sh, s * 80 * DEG, 0, 0.03, [0, 0, 0]), headAt(K.sh, s * 62 * DEG, -40 * DEG, 0.015, [0, 0, 0]), headAt(K.sh, s * 20 * DEG, -72 * DEG, 0.015, [0, 0, 0])], () => 0.01, 10, 5), p.chin, 0);
  if (p.ears) ears(K, p.ears, p.earSlot ?? 0, p.earIn ?? 3, lift);
  if (p.antenna != null) { const top = headTop(K.sh) + lift; K.add('head', blob(0.01, 0.09, 0.01, [0, top + 0.08, 0], null, 6, 5), 5, 0); K.add('head', blob(0.035, 0.035, 0.035, [0, top + 0.18, 0], null, 8, 6), p.antenna, 0); }
}

// ---- cones that just sit on the head
export function conehat(K, p = {}) {
  const top = headTop(K.sh), kind = p.kind || 'party';
  if (kind === 'kasa') {       // wide woven shade hat
    covers(K, 40, 40);
    const n = 6, rings = [];
    for (let i = 0; i <= n; i++) { const t = i / n; rings.push({ y: top + 0.17 - t * (p.h ?? 0.2), rx: 0.02 + t * (p.r ?? 0.62), rz: 0.02 + t * (p.r ?? 0.62) }); }
    K.add('head', tube(rings.reverse(), 30, { lipTop: false, lip: 0.02 }), 0, 0.004);
    if (p.knob != null) K.add('head', blob(0.04, 0.03, 0.04, [0, top + 0.18, 0], null, 8, 6), p.knob, 0);
    for (const s of [1, -1]) K.add('head', sweep([[s * 0.3, top + 0.02, 0.05], headAt(K.sh, s * 70 * DEG, -30 * DEG, 0.012, [0, 0, 0]), headAt(K.sh, s * 15 * DEG, -74 * DEG, 0.012, [0, 0, 0])], () => 0.008, 12, 5), p.cord ?? 2, 0);
    return;
  }
  const lon = p.lon ?? 0, lat = p.lat ?? 90;
  const P = at(K, lon, lat, -0.01), n = lat > 85 ? [0, 1, 0] : outDir(K, lon, lat);
  const H = p.h ?? 0.3, R = p.r ?? 0.12;
  K.add('head', sweep([V(P, n, -0.01), V(P, n, H * 0.5), V(P, n, H)], (t) => Math.max(0.006, R * (1 - t)), 10, 16), 0, 0.002);
  if (p.rim != null) K.add('head', sweep(ringPts(R, 0, R, 10).map((q) => rot(q, n, P)), () => 0.022, 20, 6, { closed: true }), p.rim, 0.004);
  if (p.pom != null) K.add('head', blob(0.04, 0.04, 0.04, V(P, n, H + 0.02), null, 8, 6), p.pom, 0.006);
  if (p.stripes != null) for (let i = 1; i <= 2; i++) { const h = H * (0.25 + i * 0.2), r = R * (1 - h / H) + 0.004; K.add('head', sweep(ringPts(r, 0, r, 10).map((q) => rot(q, n, V(P, n, h))), () => [0.006, 0.02], 20, 5, { closed: true }), p.stripes, 0); }
  if (p.base != null) K.add('head', loft([{ y: -0.012, rx: R * 1.5, rz: R * 1.5, n: 8 }, { y: 0.012, rx: R * 1.5, rz: R * 1.5, n: 8 }], 12).translate(P[0], P[1], P[2]), p.base, 0.001);
  if (p.elastic != null) for (const s of [1, -1]) K.add('head', sweep([V(P, [s, 0, 0], R * 0.9), headAt(K.sh, s * 80 * DEG, 5 * DEG, 0.02, [0, 0, 0]), headAt(K.sh, s * 40 * DEG, -70 * DEG, 0.012, [0, 0, 0])], () => 0.005, 12, 4), p.elastic, 0);
}
// place a point of a horizontal ring so that its "up" is n, centred at P
function rot(q, n, P) {
  const up = [0, 1, 0];
  let ax = [up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]];
  const s = Math.hypot(ax[0], ax[1], ax[2]), c = n[1];
  if (s < 1e-5) return [P[0] + q[0], P[1] + q[1], P[2] + q[2]];
  ax = ax.map((v) => v / s);
  const d = ax[0] * q[0] + ax[1] * q[1] + ax[2] * q[2];
  const cr = [ax[1] * q[2] - ax[2] * q[1], ax[2] * q[0] - ax[0] * q[2], ax[0] * q[1] - ax[1] * q[0]];
  return [P[0] + q[0] * c + cr[0] * s + ax[0] * d * (1 - c), P[1] + q[1] * c + cr[1] * s + ax[1] * d * (1 - c), P[2] + q[2] * c + cr[2] * s + ax[2] * d * (1 - c)];
}

// ---- hair bands carrying something: ears, bows, flowers, horns, frills, a halo...
export function headband(K, p = {}) {
  const tilt = p.tilt ?? 3;      // degrees the band leans back
  if (p.band !== 0) {
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = lerp(-88, 88, i / 12), lon = a < 0 ? -90 : 90, lat = 90 - Math.abs(a); const q = at(K, lon, lat, 0.008); pts.push([q[0], q[1], q[2] - Math.sin(tilt * DEG) * Math.max(0, q[1]) ]); }
    K.add('head', sweep(pts, taper(() => [p.w ?? 0.028, 0.012], { start: 0.08, end: 0.08 }), 30, 6), p.bandSlot ?? 0, 0.001);
  }
  if (p.ring != null) {      // a band tied round the forehead
    const rl = p.ringLat ?? 24, lf = (deg) => rl - 16 * (1 - Math.cos(deg * DEG)) / 2;
    const N = 40, g = new Geo(), q = [0, 0, 0], hh = p.ringH ?? 7;
    g.grid(4, N, (r, c) => { const deg = -180 + (c / N) * 360; const th = hl(K, deg, lf(deg)) + (r === 0 || r === 3 ? 0.002 : 0.016); headAt(K.sh, deg * DEG, (lf(deg) + (r < 2 ? hh : 0)) * DEG, th, q); return [q[0], q[1], q[2]]; }, { wrap: true });
    K.add('head', g.build(), p.ring, 0.002);
    if (p.knot != null) { const kp = at(K, p.knotAt ?? 180, lf(p.knotAt ?? 180) + hh / 2, 0.03); bowAt(K, 'head', kp, 0.045, p.knot, true); }
    if (p.twist != null) for (let i = 0; i < 20; i++) { const deg = i * 18; K.add('head', blob(0.03, 0.02, 0.03, at(K, deg, lf(deg) + hh / 2, 0.02), null, 6, 5), p.twist, 0.002); }
  }
  const top = at(K, 0, 90 - tilt, 0.02);
  if (p.ears) ears(K, p.ears, p.earSlot ?? 0, p.earIn ?? 3, hl(K, 40) + 0.01, { lat: 56, ...(p.earAt || {}) });
  if (p.bow != null) bowAt(K, 'head', V(at(K, p.bowLon ?? 0, p.bowLon ? 62 : 82, 0.03), [0, 0, 0], 0), p.bowR ?? 0.1, p.bow, false);
  if (p.flowers != null) for (let i = 0; i < 7; i++) { const a = lerp(-70, 70, i / 6), q = at(K, a < 0 ? -90 : 90, 90 - Math.abs(a), 0.03); K.add('head', xform(shapeFlat(0.05, 'flower', 0.014), { pos: q, rot: [-0.9, 0, -a * DEG] }), i % 2 ? (p.flowers2 ?? p.flowers) : p.flowers, 0); K.add('head', blob(0.016, 0.016, 0.016, V(q, [0, 0.7, 0.7], 0.014), null, 6, 5), 5, 0); }
  if (p.frill != null) for (let i = 0; i < 9; i++) { const a = lerp(-72, 72, i / 8), q = at(K, a < 0 ? -90 : 90, 90 - Math.abs(a), 0.03); K.add('head', blob(0.045, 0.05, 0.016, [q[0], q[1] + 0.02, q[2] + 0.02], [-0.3, 0, -a * DEG], 8, 6), p.frill, 0.002); }
  if (p.tiara != null) for (let i = -2; i <= 2; i++) { const q = at(K, i * 16, 66, 0.02); K.add('head', blob(0.022, 0.05 - Math.abs(i) * 0.012, 0.012, [q[0], q[1] + 0.03, q[2]], null, 6, 5), p.tiara, 0); if (!i) K.add('head', blob(0.018, 0.018, 0.012, [q[0], q[1] + 0.03, q[2] + 0.014], null, 6, 5), p.gem ?? 2, 0); }
  if (p.halo != null) { K.add('head', sweep(ringPts(0.2, top[1] + 0.2, 0.2, 12), () => 0.022, 28, 7, { closed: true }), p.halo, 0.001); K.add('head', blob(0.006, 0.1, 0.006, [0, top[1] + 0.1, -0.19], null, 5, 4), 5, 0); }
  if (p.antenna != null) for (const s of [1, -1]) { const q = at(K, s * 90, 64, 0.01); K.add('head', sweep([q, V(q, [s * 0.2, 1, 0], 0.12), V(q, [s * 0.55, 1, 0.1], 0.2)], () => 0.008, 10, 5), 4, 0); K.add('head', blob(0.035, 0.035, 0.035, V(q, [s * 0.55, 1, 0.1], 0.22), null, 8, 6), p.antenna, 0.003); }
  if (p.sprout != null) { K.add('head', blob(0.008, 0.05, 0.008, [0, top[1] + 0.04, 0], null, 5, 4), p.sprout, 0); for (const s of [1, -1]) K.add('head', xform(shapeFlat(0.055, 'leaf', 0.008), { pos: [s * 0.05, top[1] + 0.1, 0], rot: [0, 0, -s * 1.0] }), p.sprout, 0.002); }
  if (p.mini != null) {       // tiny tilted hat on a band
    const q = at(K, 46, 60, 0.0);
    const g = tube([{ y: 0, rx: 0.09 }, { y: 0.12, rx: 0.085 }, { y: 0.122, rx: 0.002 }], 16, { lip: 0 });
    K.add('head', xform(g, { pos: q, rot: [0.15, 0, -0.5] }), 0, 0.002);
    K.add('head', xform(loft([{ y: -0.008, rx: 0.14 }, { y: 0.008, rx: 0.14 }], 18), { pos: q, rot: [0.15, 0, -0.5] }), 0, 0.002);
    K.add('head', xform(tube([{ y: 0.012, rx: 0.094 }, { y: 0.045, rx: 0.093 }], 16, { lip: 0.01 }), { pos: q, rot: [0.15, 0, -0.5] }), p.mini, 0);
  }
  if (p.pin) {                // things clipped on the side of the hair
    const q = at(K, p.pinLon ?? 52, p.pinLat ?? 34, 0.014), n = outDir(K, p.pinLon ?? 52, p.pinLat ?? 34), rotY = Math.atan2(n[0], n[2]);
    const [shape, size = 0.06, slot = 0] = [].concat(p.pin);
    if (shape === 'stick') { K.add('head', sweep([V(q, [-0.6, -0.3, 0.4], 0.1), q, V(q, [0.5, 0.6, -0.3], 0.16)], () => 0.009, 8, 5), 5, 0); for (let i = 0; i < 3; i++) K.add('head', blob(0.022, 0.022, 0.022, V(q, [-0.6, -0.3 - i * 0.5, 0.45], 0.1 + i * 0.012), null, 6, 5), slot, 0); }
    else if (shape === 'clip') K.add('head', blob(size, size * 0.28, 0.012, V(q, n, 0.004), [0, rotY, 0.5], 8, 5), slot, 0);
    else K.add('head', xform(shapeFlat(size, shape, 0.012), { pos: V(q, n, 0.006), rot: [-0.4, rotY, 0] }), slot, 0);
  }
  if (p.thing) thing(K, p.thing, top, p.thingSlot ?? 0);
}

// joke toppers that balance on the head
function thing(K, kind, top, slot) {
  const y = top[1] - 0.01;
  if (kind === 'egg') { K.add('head', blob(0.2, 0.026, 0.17, [0.02, y + 0.02, 0.02], null, 14, 6, (x, yy, z) => [x * (1 + 0.16 * Math.sin(Math.atan2(z, x) * 3)), yy, z * (1 + 0.14 * Math.cos(Math.atan2(z, x) * 4))]), 3, 0.004); K.add('head', blob(0.075, 0.05, 0.075, [0.03, y + 0.045, 0.03], null, 10, 7), slot, 0.002); }
  else if (kind === 'nest') { K.add('head', sweep(ringPts(0.13, y + 0.04, 0.13, 10), () => 0.045, 20, 7, { closed: true }), 4, 0.012); K.add('head', blob(0.07, 0.065, 0.08, [0, y + 0.1, 0], null, 10, 8), slot, 0.003); K.add('head', blob(0.02, 0.014, 0.03, [0, y + 0.11, 0.085], null, 6, 5), 5, 0); for (const s of [1, -1]) K.add('head', blob(0.01, 0.01, 0.008, [s * 0.03, y + 0.13, 0.068], null, 5, 4), 4, 0); }
  else if (kind === 'pot') { K.add('head', tube([{ y: y, rx: 0.1 }, { y: y + 0.14, rx: 0.14 }], 16, { lip: 0.02, lipBot: false }), slot, 0.003); K.add('head', blob(0.13, 0.02, 0.13, [0, y + 0.13, 0], null, 10, 5), 4, 0); K.add('head', blob(0.008, 0.09, 0.008, [0, y + 0.22, 0], null, 5, 4), 1, 0); for (const s of [1, -1]) K.add('head', xform(shapeFlat(0.06, 'leaf', 0.008), { pos: [s * 0.055, y + 0.3, 0], rot: [0, 0, -s * 0.9] }), 1, 0.002); }
  else if (kind === 'sushi') { K.add('head', blob(0.15, 0.06, 0.09, [0, y + 0.05, 0], null, 12, 7), 3, 0.004); K.add('head', blob(0.17, 0.035, 0.1, [0, y + 0.1, 0], null, 12, 6, (x, yy, z) => [x, yy + 0.3 * x * x * -1, z]), slot, 0.003); }
  else if (kind === 'kettle') { K.add('head', blob(0.15, 0.12, 0.15, [0, y + 0.1, 0], null, 14, 9, (x, yy, z) => [x, Math.max(yy, -0.75), z]), slot, 0.002); K.add('head', blob(0.03, 0.02, 0.03, [0, y + 0.23, 0], null, 6, 5), 4, 0); K.add('head', sweep([[0.12, y + 0.1, 0], [0.22, y + 0.14, 0], [0.27, y + 0.2, 0]], (t) => 0.028 * (1 - t * 0.4), 8, 6), slot, 0.001); K.add('head', sweep([[-0.1, y + 0.18, 0], [-0.21, y + 0.24, 0], [-0.2, y + 0.1, 0], [-0.13, y + 0.06, 0]], () => 0.012, 12, 5), 4, 0); }
  else if (kind === 'pudding') { K.add('head', tube([{ y: y, rx: 0.17 }, { y: y + 0.15, rx: 0.12 }, { y: y + 0.152, rx: 0.002 }], 18, { lip: 0 }), slot, 0.003); K.add('head', blob(0.125, 0.03, 0.125, [0, y + 0.15, 0], null, 12, 6), 4, 0.003); K.add('head', blob(0.03, 0.03, 0.03, [0, y + 0.2, 0], null, 6, 5), 2, 0); }
  else if (kind === 'apple') { K.add('head', blob(0.12, 0.11, 0.12, [0, y + 0.1, 0], null, 12, 9), slot, 0.004); K.add('head', blob(0.006, 0.04, 0.006, [0, y + 0.22, 0], null, 5, 4), 4, 0); K.add('head', xform(shapeFlat(0.04, 'leaf', 0.006), { pos: [0.04, y + 0.24, 0], rot: [0, 0, -1] }), 1, 0); }
  else if (kind === 'cake') { K.add('head', loft([{ y: y, rx: 0.17 }, { y: y + 0.11, rx: 0.17 }], 20), 3, 0.003); K.add('head', sweep(ringPts(0.15, y + 0.115, 0.15, 10), () => 0.03, 20, 6, { closed: true }), slot, 0.006); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; K.add('head', blob(0.03, 0.034, 0.03, [Math.sin(a) * 0.1, y + 0.15, Math.cos(a) * 0.1], null, 6, 5), 2, 0); } K.add('head', blob(0.008, 0.05, 0.008, [0, y + 0.17, 0], null, 5, 4), 5, 0); }
}

// ---- eyewear
export function eyewear(K, p = {}) {
  if (!K.face) return;
  const g = buildGlasses(K.face, { r: 0.012, lens: 0.12, n2: 2, ...p.g });
  const solid = p.g.solid != null;
  if (g) { K.add('head', g.rim, 0, 0); K.lens = solid ? { lens: null } : { lens: g.lens, tint: g.tint, opacity: g.opacity }; if (solid) K.add('head', g.lens, p.g.solid, 0); }
  else K.noGlasses = true;
  if (p.nose != null) { const P = headAt(K.sh, 0, -16 * DEG, 0.07, [0, 0, 0]); K.add('head', blob(0.06, 0.07, 0.07, P, null, 10, 8), p.nose, 0.002); K.add('head', blob(0.11, 0.03, 0.03, [0, P[1] - 0.08, P[2] - 0.02], null, 10, 6), 4, 0.003); }
  if (p.brows != null) for (const s of [1, -1]) { const P = headAt(K.sh, s * 22 * DEG, 12 * DEG, 0.05, [0, 0, 0]); K.add('head', blob(0.07, 0.022, 0.02, P, [0, 0, s * 0.2], 8, 5), p.brows, 0.003); }
}

// ---- small things on the face and ears
export function faceacc(K, p = {}) {
  const kind = p.kind;
  if (kind === 'earring') {
    for (const s of p.one ? [1] : [1, -1]) {
      const E = headAt(K.sh, s * 97 * DEG, -13 * DEG, 0.035, [0, 0, 0]);
      if (p.style === 'hoop') { const R = p.r ?? 0.045, pts = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; pts.push([E[0], E[1] - R + Math.cos(a) * R, E[2] + Math.sin(a) * R]); } K.add('head', sweep(pts, () => 0.007, 20, 5, { closed: true }), 0, 0); }
      else if (p.style === 'drop') { K.add('head', blob(0.005, 0.035, 0.005, [E[0], E[1] - 0.035, E[2]], null, 5, 4), 5, 0); K.add('head', xform(shapeFlat(0.03, p.shape || 'drop', 0.01), { pos: [E[0], E[1] - 0.09, E[2]], rot: [0, s * 0.5, 0] }), 0, 0); }
      else if (p.style === 'tassel') { K.add('head', blob(0.016, 0.016, 0.016, [E[0], E[1] - 0.02, E[2]], null, 6, 5), 5, 0); K.add('head', blob(0.018, 0.07, 0.018, [E[0], E[1] - 0.1, E[2]], null, 8, 6), 0, 0.003); }
      else K.add('head', blob(p.r ?? 0.024, p.r ?? 0.024, p.r ?? 0.024, [E[0], E[1] - 0.015, E[2]], null, 8, 6), 0, 0);
    }
  } else if (kind === 'mask') {
    K.add('head', patch(K, -40, 40, p.low ? -50 : -64, p.low ? -22 : -14, 0.028, 10, 6), 0, 0.002);
    for (const s of [1, -1]) K.add('head', sweep([headAt(K.sh, s * 40 * DEG, -24 * DEG, 0.02, [0, 0, 0]), headAt(K.sh, s * 80 * DEG, -10 * DEG, 0.02, [0, 0, 0]), headAt(K.sh, s * 100 * DEG, -16 * DEG, 0.05, [0, 0, 0]), headAt(K.sh, s * 76 * DEG, -40 * DEG, 0.02, [0, 0, 0]), headAt(K.sh, s * 40 * DEG, -46 * DEG, 0.02, [0, 0, 0])], () => 0.005, 16, 4), p.loop ?? 3, 0);
    if (p.mark) K.add('head', xform(shapeFlat(0.035, p.mark, 0.006), { pos: headAt(K.sh, 18 * DEG, -40 * DEG, 0.04, [0, 0, 0]), rot: [0.5, 0.3, 0] }), 2, 0);
  } else if (kind === 'phones' || kind === 'muffs') {
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = lerp(-92, 92, i / 12); pts.push(at(K, a < 0 ? -90 : 90, 90 - Math.abs(a), 0.03)); }
    K.add('head', sweep(pts, () => [kind === 'muffs' ? 0.012 : 0.03, 0.012], 26, 6), kind === 'muffs' ? 4 : 0, 0.001);
    for (const s of [1, -1]) { const E = headAt(K.sh, s * 96 * DEG, -4 * DEG, 0.05, [0, 0, 0]); K.add('head', blob(0.05, kind === 'muffs' ? 0.11 : 0.1, kind === 'muffs' ? 0.11 : 0.09, E, null, 12, 9), kind === 'muffs' ? 0 : 1, kind === 'muffs' ? 0.012 : 0.002); if (kind === 'phones') K.add('head', blob(0.02, 0.07, 0.065, [E[0] + s * 0.04, E[1], E[2]], null, 8, 6), 0, 0); }
    K.hideEars = true;
  } else if (kind === 'bandaid') {
    K.add('head', patch(K, p.lon ?? 30, (p.lon ?? 30) + 22, (p.lat ?? -18) - 5, (p.lat ?? -18) + 5, 0.012, 4, 2), 0, 0);
    K.add('head', patch(K, (p.lon ?? 30) + 7, (p.lon ?? 30) + 15, (p.lat ?? -18) - 4, (p.lat ?? -18) + 4, 0.016, 2, 2), 3, 0);
  } else if (kind === 'mouth') {     // something held in the mouth
    const M = headAt(K.sh, (p.side ?? 6) * DEG, -34 * DEG, 0.0, [0, 0, 0]);
    const tip = [M[0] + (p.dx ?? 0.08), M[1] + (p.dy ?? -0.02), M[2] + (p.len ?? 0.2)];
    K.add('head', sweep([M, tip], () => p.r ?? 0.008, 4, 5), p.stickSlot ?? 3, 0);
    if (p.tip === 'ball') K.add('head', blob(0.06, 0.06, 0.03, tip, [0, 0.3, 0], 10, 7), 0, 0.002);
    else if (p.tip === 'leaf') K.add('head', xform(shapeFlat(0.06, 'leaf', 0.006), { pos: tip, rot: [0.3, 0.4, -0.9] }), 0, 0.002);
    else if (p.tip === 'rose') { K.add('head', blob(0.04, 0.04, 0.04, tip, null, 8, 6), 0, 0.006); K.add('head', xform(shapeFlat(0.03, 'leaf', 0.005), { pos: V(M, [0.3, -0.2, 0.7], 0.1), rot: [0, 0, 0.8] }), 1, 0); }
    else if (p.tip === 'fish') { K.add('head', blob(0.035, 0.05, 0.1, [tip[0], tip[1], tip[2] - 0.05], [0.2, 1.2, 0], 8, 6), 0, 0.002); K.add('head', xform(shapeFlat(0.04, 'tri', 0.006), { pos: [tip[0] + 0.1, tip[1], tip[2] - 0.02], rot: [0, 0.4, 1.57] }), 0, 0); }
  } else if (kind === 'cheek') {
    for (const s of [1, -1]) K.add('head', xform(shapeFlat(p.size ?? 0.04, p.shape || 'star', 0.004), { pos: headAt(K.sh, s * 40 * DEG, -22 * DEG, 0.006, [0, 0, 0]), rot: [0.2, s * 0.7, 0] }), 0, 0);
  }
}

Object.assign(TPL, { softhat, brimhat, helmet, conehat, headband, eyewear, faceacc });
export { ears, at, patch, dome };
