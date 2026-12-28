// Accessories and bags worn on the body, plus the big pieces joke costumes are made of.
import { Geo, blob, sweep, taper, loft, xform } from '../geo.js';
import { smooth } from '../../core/rng.js';
import { TPL, TAU, tube, prof, shellRings, surfOf, bandOn, stripOn, shapeOn, shapeFlat, lineOn, lerp } from './wearkit.js';
import { bowAt, ringPts } from './wear.js';

// surface just outside whatever is worn on the torso
function accS(K, extra = 0.022, y0 = -0.1) {
  const d = K.d, T = d.torsoLen;
  const rings = shellRings(d, y0, T * 0.96, (K.shellK || 1.06) + extra);
  rings.push({ y: T, rx: 0.118, rz: 0.112, z: 0 });
  return surfOf(rings);
}
// a flat band running round the torso at height yFn(angle)
function diagBand(S, yFn, hw, lift, N = 40) {
  const g = new Geo();
  g.grid(4, N, (r, c) => { const a = (c / N) * TAU; return S(a, yFn(a) + (r < 2 ? -hw : hw), r === 0 || r === 3 ? lift - 0.012 : lift); }, { wrap: true, flip: true });
  return g.build();
}
const box = (w, h, dp, c, n = 4, taperTop = 1) => loft([{ y: c[1] - h / 2, rx: w / 2, rz: dp / 2, x: c[0], z: c[2], n }, { y: c[1] + h / 2, rx: (w / 2) * taperTop, rz: (dp / 2) * taperTop, x: c[0], z: c[2], n }], 16);

export function neckwear(K, p = {}) {
  const d = K.d, T = d.torsoLen, S = accS(K), kind = p.kind || 'muffler';
  const add = (g, slot = 0, j = 0.003) => K.add('torso', g, slot, j);
  const chain = (drop, r, lift = 0.008) => { const pts = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, y = T * 1.0 - drop * Math.pow((1 + Math.cos(a)) / 2, 1.5); pts.push(S(a, y, lift)); } return { pts, geo: sweep(pts, () => r, 36, 5, { closed: true }), low: S(0, T - drop, lift) }; };
  if (kind === 'muffler' || kind === 'tippet') {
    const th = p.thick ?? 0.05;
    add(sweep(ringPts(0.125, T + 0.012, 0.118, 10), () => th, 22, 9, { closed: true }), 0, kind === 'tippet' ? 0.012 : 0.005);
    if (kind === 'tippet') { for (const s of [1, -1]) { add(blob(0.045, 0.045, 0.045, S(s * 0.16, T * 0.8, 0.03), null, 8, 6), p.pom ?? 1, 0.008); add(lineOn(S, [[s * 0.1, T * 0.97], [s * 0.15, T * 0.84]], 0.006, 0.02, 6), 3, 0); } }
    else for (let i = 0; i < (p.tails ?? 1); i++) {
      const s = i ? -1 : 1, L = p.tail ?? 0.28;
      add(sweep([[s * 0.07, T + 0.01, 0.11], S(s * 0.2, T * 0.86, 0.035), S(s * 0.24, T * 0.98 - L * 0.6, 0.03), S(s * 0.25, T * 0.98 - L, 0.028)], () => [0.018, 0.05], 12, 8), 0, 0.004);
      if (p.fringe != null) { const q = S(s * 0.25, T * 0.98 - L - 0.03, 0.028); add(blob(0.05, 0.028, 0.016, q, null, 8, 5), p.fringe, 0.003); }
    }
  } else if (kind === 'bandana') {
    add(sweep(ringPts(0.118, T + 0.005, 0.112, 10), () => 0.022, 20, 6, { closed: true }), 0);
    add(xform(shapeFlat(0.1, 'tri', 0.01), { pos: S(0, T * 0.9, 0.02), rot: [0.25, 0, Math.PI] }), 0, 0.002);
  } else if (kind === 'towel') {
    add(sweep(ringPts(0.122, T + 0.008, 0.115, 10), () => [0.03, 0.02], 20, 6, { closed: true }), 0);
    for (const s of [1, -1]) { add(stripOn(S, s * 0.2, s * 0.5, T * 0.6, T * 0.985, 0.014, 3, 6), 0); if (p.stripe != null) add(stripOn(S, s * 0.2, s * 0.5, T * 0.63, T * 0.66, 0.019, 3, 1), p.stripe, 0); }
  } else if (kind === 'tie') {
    add(blob(0.034, 0.034, 0.022, S(0, T * 0.955, 0.016), null, 8, 6), 0, 0);
    add(lineOn(S, [[0, T * 0.94], [0, T * 0.62], [0, T * (p.short ? 0.56 : 0.34)]], (t) => [0.008, 0.02 + 0.03 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.6)], 0.008, 10), 0, 0.001);
    if (p.pin != null) add(stripOn(S, -0.2, 0.2, T * 0.64, T * 0.665, 0.02, 2, 1), p.pin, 0);
  } else if (kind === 'bow') bowAt(K, 'torso', S(0, T * 0.955, 0.03), p.size ?? 0.055, 0, !!p.tails);
  else if (kind === 'loop') {
    for (const s of [1, -1]) add(lineOn(S, [[s * 0.5, T * 0.99], [s * 0.1, T * 0.9], [s * 0.05, T * 0.62]], 0.006, 0.008, 10), 0, 0);
    add(blob(0.026, 0.03, 0.014, S(0, T * 0.9, 0.016), null, 8, 6), p.clasp ?? 5, 0);
  } else {
    const drop = T * (p.drop ?? 0.24);
    const c = chain(drop, kind === 'beads' || kind === 'lei' ? 0.004 : p.r ?? 0.006);
    add(c.geo, kind === 'pendant' || kind === 'medal' || kind === 'idcard' || kind === 'whistle' || kind === 'camera' ? (p.cordSlot ?? 0) : 0, 0);
    if (kind === 'beads') for (let i = 0; i < c.pts.length; i++) add(blob(p.bead ?? 0.02, p.bead ?? 0.02, p.bead ?? 0.02, c.pts[i], null, 6, 5), i % 2 ? (p.alt ?? 0) : 0, 0);
    if (kind === 'lei') for (let i = 0; i < c.pts.length; i++) add(blob(0.04, 0.04, 0.03, c.pts[i], null, 7, 5), i % 2 ? 1 : 0, 0.008);
    const L = c.low;
    if (kind === 'pendant') add(xform(shapeFlat(p.size ?? 0.035, p.shape || 'heart', 0.01), { pos: [L[0], L[1] - 0.02, L[2] + 0.008] }), p.charm ?? 5, 0);
    if (kind === 'medal') { add(blob(0.045, 0.045, 0.012, [L[0], L[1] - 0.03, L[2] + 0.01], null, 12, 6), 5, 0); add(xform(shapeFlat(0.022, 'star', 0.004), { pos: [L[0], L[1] - 0.03, L[2] + 0.024] }), 3, 0); }
    if (kind === 'idcard') { add(box(0.09, 0.12, 0.012, [L[0], L[1] - 0.06, L[2] + 0.01], 6), 3, 0.001); add(box(0.06, 0.022, 0.016, [L[0], L[1] - 0.035, L[2] + 0.012], 6), 1, 0); }
    if (kind === 'whistle') add(blob(0.03, 0.022, 0.018, [L[0], L[1] - 0.02, L[2] + 0.012], null, 8, 6), 5, 0);
    if (kind === 'camera') { add(box(0.13, 0.09, 0.06, [L[0], L[1] - 0.04, L[2] + 0.035], 5), 4, 0.001); add(blob(0.035, 0.035, 0.03, [L[0], L[1] - 0.04, L[2] + 0.075], null, 10, 6), 3, 0); add(blob(0.02, 0.02, 0.02, [L[0], L[1] - 0.04, L[2] + 0.095], null, 8, 5), 4, 0); }
    if (kind === 'bell') { add(blob(0.034, 0.034, 0.034, [L[0], L[1] - 0.02, L[2] + 0.02], null, 8, 7), 5, 0); }
    if (kind === 'steth') { add(blob(0.03, 0.03, 0.012, [L[0], L[1] - 0.015, L[2] + 0.012], null, 8, 5), 5, 0); for (const s of [1, -1]) add(sweep([[s * 0.1, T + 0.02, 0.06], [s * 0.08, T + 0.1, 0.1]], () => 0.007, 4, 5), 5, 0); }
  }
}

export function bodyacc(K, p = {}) {
  const d = K.d, T = d.torsoLen, r = d.limbR, kind = p.kind;
  const S = accS(K, 0.022, -d.legLen * 0.6);
  const add = (g, slot = 0, j = 0.003) => K.add('torso', g, slot, j);
  const backZ = -(prof(d, T * 0.6).rz * ((K.shellK || 1.06) + 0.03));
  if (kind === 'sash') {
    add(diagBand(S, (a) => T * 0.56 + T * 0.4 * Math.sin(a), p.w ?? 0.04, 0.012), 0);
    if (p.marks != null) for (let i = 0; i < 3; i++) add(shapeOn(S, -0.1 + i * 0.22, T * (0.5 + i * 0.09), 0.02, p.mark || 'square', 0.02), p.marks, 0);
    if (p.rosette != null) { add(xform(shapeFlat(0.05, 'flower', 0.012), { pos: S(-Math.PI / 2 + 0.5, T * 0.2, 0.03), rot: [0, -1, 0] }), p.rosette, 0); }
  } else if (kind === 'apron') {
    const y0 = p.long ? -d.legLen * 0.5 : -d.legLen * 0.12, top = p.half ? T * 0.24 : T * 0.74;
    add(stripOn(S, -0.62, 0.62, y0, top, 0.012, 8, 8), 0);
    add(bandOn(S, T * 0.2, T * 0.24, 0.014), p.tie ?? 0);
    if (!p.half) for (const s of [1, -1]) add(sweep([S(s * 0.4, top - 0.01, 0.014), [s * 0.1, T * 0.99, 0.09], [s * 0.07, T + 0.01, -0.09]], () => 0.012, 10, 5), p.tie ?? 0, 0);
    if (p.pocket != null) add(stripOn(S, -0.28, 0.28, T * 0.02, T * 0.16, 0.02, 4, 3), p.pocket);
    if (p.frill != null) add(lineOn(S, [[-0.62, y0], [0, y0 - 0.004], [0.62, y0]], (t) => 0.022 + 0.008 * Math.sin(t * 40), 0.012, 20), p.frill, 0.002);
    if (p.mark) add(shapeOn(S, 0, T * 0.52, 0.05, p.mark, 0.02), p.markSlot ?? 2, 0);
    bowAt(K, 'torso', S(Math.PI, T * 0.22, 0.03), 0.05, p.tie ?? 0, true);
  } else if (kind === 'cape') {
    const L = p.len ?? 0.9, y0 = T * 0.97 - L * (T + d.legLen * 0.6), n = 8, rings = [];
    for (let i = 0; i <= n; i++) { const t = i / n, w = Math.pow(1 - t, 0.8); rings.push({ y: lerp(y0, T * 0.97, t), rx: lerp(0.13, d.rx * (p.wide ?? 1.75), w), rz: lerp(0.125, d.rz * (p.wide ?? 1.75) * 1.25, w), z: -0.01, arc: [Math.PI - lerp(0.75, 1.15, w), Math.PI + lerp(0.75, 1.15, w)], mod: p.jag && i === 0 ? (a) => 1 + 0.05 * Math.sin(a * 9) : null }); }
    add(tube(rings, 20, { lip: 0.012 }), 0, 0.005);
    add(sweep(ringPts(0.125, T + 0.004, 0.118, 10), () => 0.018, 20, 6, { closed: true }), 0, 0);
    add(blob(0.028, 0.028, 0.018, [0, T * 0.99, 0.125], null, 8, 6), p.clasp ?? 5, 0);
    if (p.collar != null) add(tube([{ y: T + 0.0, rx: 0.14, rz: 0.13 }, { y: T + 0.14, rx: 0.2, rz: 0.19 }], 16, { arc: [0.9, TAU - 0.9], lip: 0.01 }), p.collar, 0.003);
  } else if (kind === 'wings') {
    const w = p.wing || 'angel', sz = p.size ?? 1;
    for (const s of [1, -1]) {
      const O = [s * 0.07, T * 0.72, backZ - 0.02], put = (g, o, slot = 0) => add(xform(g, { pos: [O[0] + s * o[0] * sz, O[1] + o[1] * sz, O[2] + o[2]], rot: [0, -s * 0.5, s * (o[3] || 0)], scale: [s * sz, sz, 1] }), slot, 0.003);
      if (w === 'angel') { put(blob(0.16, 0.085, 0.02, [0, 0, 0]), [0.15, 0.1, 0, 0.5]); put(blob(0.14, 0.07, 0.02, [0, 0, 0]), [0.18, 0.0, -0.01, 0.15]); put(blob(0.11, 0.06, 0.02, [0, 0, 0]), [0.16, -0.09, -0.02, -0.2]); }
      else if (w === 'bat') { put(blob(0.2, 0.03, 0.02, [0, 0, 0]), [0.16, 0.12, 0, 0.45]); for (let i = 0; i < 3; i++) put(shapeFlat(0.085, 'tri', 0.008), [0.1 + i * 0.09, 0.02 + i * 0.045, -0.005, Math.PI + 0.2]); }
      else if (w === 'butterfly') { put(shapeFlat(0.14, 'oval', 0.01), [0.17, 0.1, 0, 0.6]); put(shapeFlat(0.1, 'oval', 0.01), [0.14, -0.1, 0, -0.5]); put(shapeFlat(0.05, 'circle', 0.014), [0.2, 0.12, 0.008, 0], 1); put(shapeFlat(0.035, 'circle', 0.014), [0.16, -0.11, 0.008, 0], 2); }
      else if (w === 'fairy') { put(shapeFlat(0.15, 'leaf', 0.008), [0.14, 0.14, 0, -0.9]); put(shapeFlat(0.11, 'leaf', 0.008), [0.13, -0.06, 0, -1.9]); }
      else if (w === 'bee') { put(shapeFlat(0.11, 'oval', 0.008), [0.13, 0.08, 0, 0.5], 3); }
    }
  } else if (kind === 'tail') tail(K, p);
  else if (kind === 'back') {
    const it = p.item;
    if (it === 'key') { add(blob(0.022, 0.022, 0.08, [0, T * 0.6, backZ - 0.07], null, 6, 5), 0, 0); for (const s of [1, -1]) add(sweep(ringPts(0.001, 0, 0.055, 10).map((q, i) => { const a = (i / 10) * TAU; return [s * 0.07 + Math.sin(a) * 0.055, T * 0.6 + Math.cos(a) * 0.075, backZ - 0.15]; }), () => 0.016, 20, 6, { closed: true }), 0, 0); }
    else if (it === 'shell') { add(blob(d.rx * 1.05, T * 0.42, 0.13, [0, T * 0.52, backZ - 0.03], null, 16, 10, (x, y, z) => [x, y, Math.min(z, 0.2)]), 0, 0.004); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; add(blob(0.05, 0.05, 0.02, [Math.sin(a) * 0.1, T * 0.52 + Math.cos(a) * 0.12, backZ - 0.15], null, 6, 4), 1, 0); } add(sweep(ringPts(d.rx * 1.02, 0, T * 0.4, 14).map((q) => [q[0], T * 0.52 + q[2], backZ - 0.01]), () => 0.025, 28, 6, { closed: true }), 1, 0.003); }
    else if (it === 'flag') { add(blob(0.008, 0.36, 0.008, [0.1, T * 0.98, backZ - 0.02], null, 6, 4), 4, 0); add(box(0.26, 0.16, 0.008, [0.24, T + 0.24, backZ - 0.02], 8), 0, 0.004); if (p.mark) add(xform(shapeFlat(0.045, p.mark, 0.008), { pos: [0.24, T + 0.24, backZ - 0.02] }), 1, 0); }
    else if (it === 'jet') { for (const s of [1, -1]) { add(loft([{ y: T * 0.3, rx: 0.05 }, { y: T * 0.75, rx: 0.06 }, { y: T * 0.86, rx: 0.02 }], 12).translate(s * 0.08, 0, backZ - 0.07), 0, 0.002); add(sweep([[s * 0.08, T * 0.3, backZ - 0.07], [s * 0.08, T * 0.14, backZ - 0.07]], (t) => 0.04 * (1 - t * 0.9), 4, 8), 2, 0.004); } add(box(0.2, 0.2, 0.05, [0, T * 0.56, backZ - 0.03], 5), 4, 0.001); }
    else if (it === 'sword') { add(sweep([[-0.22, T * 0.16, backZ - 0.04], [0.2, T * 1.0, backZ - 0.04]], () => [0.012, 0.035], 4, 6), 4, 0.001); add(sweep([[0.2, T * 1.0, backZ - 0.04], [0.27, T * 1.14, backZ - 0.04]], () => 0.016, 4, 6), 0, 0); add(box(0.12, 0.02, 0.03, [0.2, T * 1.0, backZ - 0.04], 5), 5, 0); }
  } else if (kind === 'belt') {
    K.add('hips', bandOn(S, T * 0.11, T * 0.16, 0.012), 0);
    K.add('hips', shapeOn(S, 0, T * 0.135, 0.028, 'square', 0.02), 5, 0);
    if (p.pouches != null) for (const a of [0.9, -0.9, 2.2]) K.add('hips', box(0.07, 0.09, 0.09, S(a, T * 0.08, 0.035), 5), p.pouches, 0.002);
    if (p.tool != null) { K.add('hips', sweep([S(-1.3, T * 0.12, 0.03), S(-1.3, -0.1, 0.04)], () => 0.012, 4, 5), 4, 0); K.add('hips', box(0.04, 0.05, 0.1, S(-1.3, T * 0.14, 0.04), 5), p.tool, 0); }
    if (p.chain != null) K.add('hips', sweep([S(-0.5, T * 0.1, 0.02), S(-0.9, -0.08, 0.035), S(-1.4, T * 0.08, 0.02)], () => 0.007, 12, 5), p.chain, 0);
    if (p.buckleBig != null) K.add('hips', shapeOn(S, 0, T * 0.135, 0.05, p.shape || 'oval', 0.024), p.buckleBig, 0);
  } else if (kind === 'badge') {
    const [shape, size = 0.045] = [].concat(p.shape || 'star');
    add(shapeOn(S, 0.4, T * 0.7, size, shape, 0.014), 0, 0);
    if (p.core != null) add(blob(size * 0.35, size * 0.35, 0.008, S(0.4, T * 0.7, 0.02), [0, 0.4, 0], 6, 4), p.core, 0);
    if (p.tails != null) for (const s of [1, -1]) add(blob(0.012, 0.04, 0.006, S(0.4 + s * 0.05, T * 0.7 - size - 0.02, 0.012), [0, 0.4, s * 0.25], 6, 4), p.tails, 0);
  } else if (kind === 'wrist') {
    const arms = p.arms === 'L' ? ['armL'] : p.arms === 'B' ? ['armL', 'armR'] : ['armR'];
    for (const bone of arms) {
      const y = -d.armLen * 0.9, R = r * (p.tight ? 1.0 : 1.36);
      if (p.style === 'watch') { K.add(bone, tube([{ y: y - 0.014, rx: R }, { y: y + 0.014, rx: R }], 12, { lip: 0.008 }), 0, 0); K.add(bone, blob(0.012, 0.028, 0.028, [(bone === 'armL' ? 1 : -1) * R, y, 0], null, 8, 6), p.face ?? 3, 0); }
      else if (p.style === 'frill') { K.add(bone, tube([{ y: y - 0.03, rx: R * 1.35, mod: (a) => 1 + 0.06 * Math.sin(a * 8) }, { y: y, rx: R }, { y: y + 0.03, rx: R * 1.3, mod: (a) => 1 + 0.06 * Math.sin(a * 8) }], 16, { lip: 0 }), 0, 0.002); K.add(bone, tube([{ y: y - 0.008, rx: R + 0.006 }, { y: y + 0.008, rx: R + 0.006 }], 12, { lip: 0.01 }), p.band ?? 2, 0); }
      else if (p.style === 'beads') for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; K.add(bone, blob(0.016, 0.016, 0.016, [Math.sin(a) * R, y, Math.cos(a) * R], null, 6, 5), i % 3 ? 0 : (p.alt ?? 1), 0); }
      else { const h = p.h ?? 0.012; K.add(bone, tube([{ y: y - h, rx: R }, { y: y + h, rx: R }], 12, { lip: 0.012 }), 0, 0.001); if (p.n) for (let i = 1; i < p.n; i++) K.add(bone, tube([{ y: y + i * 0.03 - h, rx: R }, { y: y + i * 0.03 + h, rx: R }], 12, { lip: 0.012 }), i % 2 ? (p.alt ?? 1) : 0, 0.001); }
    }
  } else if (kind === 'armband') {
    const bone = p.arms === 'R' ? 'armR' : 'armL', s = bone === 'armL' ? 1 : -1, R = r * 1.62, y = -d.armLen * 0.3;
    const rings = [{ y: y - 0.035, rx: R }, { y: y + 0.035, rx: R }];
    K.add(bone, tube(rings, 12, { lip: 0.012 }), 0, 0.001);
    if (p.mark) K.add(bone, shapeOn(surfOf(rings), s * Math.PI / 2, y, 0.022, p.mark, 0.008), p.markSlot ?? 1, 0);
  } else if (kind === 'gloves') {
    K.both('arm', (bone, s) => {
      const hy = -d.armLen - r * 0.55, g = p.style || 'glove';
      const big = g === 'boxing' ? 1.9 : g === 'pom' ? 2.3 : g === 'paw' ? 1.6 : g === 'mitten' ? 1.3 : 1.12;
      K.add(bone, blob(r * 1.28 * big, r * 1.36 * big, r * 1.2 * big, [0, hy - (big - 1) * r * 0.6, 0], null, 12, 9), 0, g === 'pom' ? 0.016 : 0.003);
      if (g !== 'pom') K.add(bone, tube([{ y: hy + r * 0.7, rx: r * 1.12 }, { y: hy + r * 0.7 + (p.cuffH ?? 0.05), rx: r * (p.flare ?? 1.2) }], 12, { lip: 0.01, lipBot: false }), p.cuff ?? 0, 0.002);
      if (g === 'mitten' || g === 'boxing') K.add(bone, blob(r * 0.5 * big, r * 0.6 * big, r * 0.5 * big, [0, hy, r * 1.1 * big], null, 8, 6), 0, 0.002);
      if (g === 'paw') { K.add(bone, blob(r * 0.7, r * 0.5, 0.012, [0, hy - r * 0.9, r * 1.75], null, 8, 5), p.pad ?? 2, 0); for (let i = -1; i <= 1; i++) K.add(bone, blob(r * 0.3, r * 0.3, 0.012, [i * r * 0.7, hy - r * 0.1, r * 1.8], null, 6, 4), p.pad ?? 2, 0); }
      void s;
    });
  } else if (kind === 'held') held(K, p);
}

function tail(K, p) {
  const d = K.d, z0 = -(prof(d, 0).rz * ((K.shellK || 1.06) + 0.02)), y0 = d.torsoLen * 0.06, t = p.tail || 'cat';
  const add = (g, slot = 0, j = 0.003) => K.add('hips', g, slot, j);
  if (t === 'ball') add(blob(0.075, 0.075, 0.075, [0, y0, z0 - 0.04], null, 10, 8), p.tailSlot ?? 0, 0.01);
  else if (t === 'cat' || t === 'devil') {
    const pts = [[0, y0, z0 + 0.03], [0, y0 - 0.05, z0 - 0.14], [0.05, y0 + 0.08, z0 - 0.26], [0.1, y0 + 0.24, z0 - 0.24], [0.1, y0 + 0.34, z0 - 0.16]];
    add(sweep(pts, taper(() => (t === 'devil' ? 0.016 : 0.032), { start: 0.05, end: 0.2 }), 20, 7), p.tailSlot ?? 0);
    if (t === 'devil') add(xform(shapeFlat(0.05, 'heart', 0.012), { pos: [0.1, y0 + 0.38, z0 - 0.14], rot: [0.4, 0.4, Math.PI] }), p.tailSlot ?? 0, 0);
  } else if (t === 'fox' || t === 'squirrel') {
    const up = t === 'squirrel';
    const pts = up ? [[0, y0, z0 + 0.03], [0, y0 + 0.05, z0 - 0.16], [0, y0 + 0.3, z0 - 0.22], [0, y0 + 0.5, z0 - 0.12], [0, y0 + 0.5, z0 + 0.02]] : [[0, y0, z0 + 0.03], [0.02, y0 - 0.02, z0 - 0.15], [0.06, y0 + 0.1, z0 - 0.3], [0.1, y0 + 0.26, z0 - 0.36]];
    add(sweep(pts, taper((u) => 0.05 + 0.07 * Math.sin(Math.min(1, u * 1.2) * Math.PI), { start: 0.1, end: 0.25 }), 20, 9), p.tailSlot ?? 0, 0.008);
    if (!up) add(blob(0.06, 0.07, 0.06, [0.1, y0 + 0.27, z0 - 0.365], null, 8, 6), p.tip ?? 3, 0.006);
  } else if (t === 'dino' || t === 'fish') {
    const pts = [[0, y0 + 0.02, z0 + 0.05], [0, y0 - 0.06, z0 - 0.16], [0, y0 - 0.14, z0 - 0.34], [0, y0 - 0.16, z0 - 0.5]];
    add(sweep(pts, (u) => lerp(0.13, 0.02, Math.pow(u, 0.8)), 14, 10), p.tailSlot ?? 0, 0.004);
    if (t === 'dino' && p.spikes != null) for (let i = 0; i < 3; i++) add(blob(0.022, 0.045, 0.035, [0, y0 + 0.03 - i * 0.05, z0 - 0.12 - i * 0.12], [0.4, 0, 0], 6, 5), p.spikes, 0);
    if (t === 'fish') add(xform(shapeFlat(0.11, 'heart', 0.014), { pos: [0, y0 - 0.17, z0 - 0.56], rot: [Math.PI / 2 + 0.2, 0, 0] }), p.tailSlot ?? 0, 0.003);
  } else if (t === 'dog') add(sweep([[0, y0, z0 + 0.03], [0, y0 + 0.08, z0 - 0.1], [0.03, y0 + 0.2, z0 - 0.1]], taper(() => 0.04, { start: 0.1, end: 0.3 }), 10, 7), p.tailSlot ?? 0, 0.006);
}

function held(K, p) {
  const d = K.d, r = d.limbR, bone = p.hand === 'L' ? 'armL' : 'armR', s = bone === 'armL' ? 1 : -1;
  const H = [0, -d.armLen - r * 0.55, 0], it = p.item;
  const add = (g, slot = 0, j = 0.002) => K.add(bone, g, slot, j);
  const stick = (to, rad = 0.008, slot = 4) => add(sweep([[H[0], H[1] - 0.04, H[2]], to], () => rad, 4, 5), slot, 0);
  if (it === 'balloon') { const B = [s * 0.6, 0.78, 0]; add(sweep([H, [s * 0.34, -0.1, 0.02], B], () => 0.004, 10, 4), 3, 0); add(blob(0.14, 0.17, 0.14, [B[0], B[1] + 0.16, B[2]], null, 14, 10), 0, 0.003); add(blob(0.02, 0.02, 0.02, B, null, 6, 5), 0, 0); }
  else if (it === 'fan') { stick([0, H[1] + 0.05, 0.14], 0.01); add(xform(shapeFlat(0.12, 'circle', 0.008), { pos: [0, H[1] + 0.1, 0.27], rot: [0.5, Math.PI / 2, 0], scale: [1, 1.1, 1] }), 0, 0.003); if (p.mark) add(xform(shapeFlat(0.05, p.mark, 0.004), { pos: [s * 0.012, H[1] + 0.1, 0.27], rot: [0.5, Math.PI / 2, 0] }), 1, 0); }
  else if (it === 'flag') { stick([0, H[1] + 0.2, 0.22], 0.007); add(box(0.008, 0.1, 0.15, [0, H[1] + 0.16, 0.3], 8), 0, 0.003); if (p.mark) add(blob(0.012, 0.03, 0.03, [0, H[1] + 0.16, 0.3], null, 8, 5), 1, 0); }
  else if (it === 'candy') { stick([0, H[1] + 0.1, 0.2], 0.007, 3); add(blob(0.02, 0.08, 0.08, [0, H[1] + 0.14, 0.27], null, 12, 8), 0, 0.002); add(sweep(ringPts(0.001, 0, 0.045, 10).map((q, i) => { const a = (i / 10) * TAU; return [s * 0.022, H[1] + 0.14 + Math.cos(a) * 0.045, 0.27 + Math.sin(a) * 0.045]; }), () => 0.008, 20, 5, { closed: true }), 1, 0); }
  else if (it === 'wand') { stick([0, H[1] + 0.16, 0.26], 0.008, 3); add(xform(shapeFlat(0.07, p.mark || 'star', 0.016), { pos: [0, H[1] + 0.2, 0.33], rot: [0, Math.PI / 2, 0] }), 0, 0); }
  else if (it === 'bouquet') { add(sweep([[0, H[1] - 0.06, -0.02], [0, H[1] + 0.08, 0.12]], (t) => 0.02 + t * 0.05, 4, 8), 3, 0.002); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; add(blob(0.045, 0.045, 0.045, [Math.sin(a) * 0.05, H[1] + 0.13 + Math.cos(a) * 0.04, 0.17], null, 7, 6), i % 2 ? 1 : 0, 0.008); } add(blob(0.04, 0.04, 0.04, [0, H[1] + 0.14, 0.2], null, 7, 6), 2, 0.008); }
  else if (it === 'leek') { add(sweep([[0, H[1] - 0.1, -0.06], [0, H[1] + 0.12, 0.2]], () => 0.022, 4, 7), 3, 0.002); add(sweep([[0, H[1] + 0.12, 0.2], [0.02, H[1] + 0.3, 0.42]], (t) => [0.03 + t * 0.02, 0.014], 4, 7), 0, 0.003); }
  else if (it === 'rod') {
    const tip = [0, H[1] + 0.62, 0.6];
    add(sweep([[0, H[1] - 0.1, -0.08], [0, H[1] + 0.2, 0.2], tip], (t) => lerp(0.016, 0.006, t), 10, 6), 4, 0);
    add(sweep([[0, H[1] - 0.1, -0.08], [0, H[1] - 0.02, -0.01]], () => 0.022, 3, 7), 1, 0.002);              // grip
    add(blob(0.022, 0.032, 0.032, [s * 0.03, H[1] + 0.05, 0.04], null, 8, 6), 5, 0);                            // reel
    add(sweep([tip, [0, H[1] + 0.3, 0.72], [0, H[1] + 0.16, 0.74]], () => 0.0035, 8, 4), 3, 0);                 // line
    add(blob(0.028, 0.045, 0.085, [0, H[1] + 0.1, 0.74], [1.2, 0, 0], 8, 6), 0, 0.002);                         // the catch
    add(xform(shapeFlat(0.05, 'heart', 0.012), { pos: [0, H[1] + 0.02, 0.76], rot: [0, Math.PI / 2, 0] }), 0, 0);
    add(blob(0.008, 0.008, 0.008, [s * 0.022, H[1] + 0.14, 0.73], null, 5, 4), 4, 0);
  }
  else if (it === 'umbrella') { add(sweep([[0, H[1] - 0.06, 0.02], [s * 0.1, 0.4, 0.06], [s * 0.2, 1.36, 0.06]], () => 0.009, 8, 5), 4, 0); add(xform(tube([{ y: 0, rx: 0.56, mod: (a) => 1 + 0.035 * Math.cos(a * 8) }, { y: 0.12, rx: 0.36 }, { y: 0.2, rx: 0.03 }], 32, { lip: 0.006, lipTop: false }), { pos: [s * 0.2, 1.16, 0.06], rot: [0, 0, -s * 0.12] }), 0, 0.003); add(blob(0.016, 0.03, 0.016, [s * 0.22, 1.38, 0.06], null, 6, 5), 4, 0); }
  else if (it === 'broom') {
    add(sweep([[0, H[1] + 0.62, 0.16], [0, H[1] - 0.12, -0.03]], () => 0.013, 6, 6), 4, 0);
    add(sweep([[0, H[1] - 0.1, -0.025], [0, H[1] - 0.24, -0.06], [0, H[1] - 0.44, -0.1]], (t) => [0.035 + t * 0.03, 0.04 + t * 0.1], 6, 10), 0, 0.008);
    add(sweep([[0, H[1] - 0.12, -0.03], [0, H[1] - 0.17, -0.042]], () => [0.042, 0.052], 2, 10), 1, 0.002);
  }
  else if (it === 'mic') { stick([0, H[1] + 0.08, 0.1], 0.014, 4); add(blob(0.035, 0.035, 0.035, [0, H[1] + 0.11, 0.13], null, 8, 6), 0, 0.004); }
  else if (it === 'ice') { add(sweep([[0, H[1] - 0.02, 0.02], [0, H[1] + 0.1, 0.12]], (t) => 0.012 + t * 0.03, 4, 8), 1, 0.002); add(blob(0.055, 0.055, 0.055, [0, H[1] + 0.14, 0.15], null, 8, 7), 0, 0.006); if (p.double != null) add(blob(0.048, 0.048, 0.048, [0, H[1] + 0.21, 0.19], null, 8, 7), p.double, 0.006); }
  else if (it === 'pinwheel') { stick([0, H[1] + 0.3, 0.2], 0.006, 3); for (let i = 0; i < 4; i++) add(xform(shapeFlat(0.07, 'leaf', 0.006), { pos: [s * 0.012, H[1] + 0.3 + Math.cos(i * 1.57) * 0.05, 0.2 + Math.sin(i * 1.57) * 0.05], rot: [i * 1.57 + 0.5, Math.PI / 2, 0] }), i % 2 ? 1 : 0, 0); }
}

// ---- bags
export function bag(K, p = {}) {
  const d = K.d, T = d.torsoLen, r = d.limbR, kind = p.kind || 'shoulder';
  const S = accS(K, 0.03);
  const [w, h, dp] = p.size || [0.22, 0.17, 0.09];
  const add = (g, slot = 0, j = 0.003) => K.add('torso', g, slot, j);
  const backZ = -(prof(d, T * 0.55).rz * ((K.shellK || 1.06) + 0.035));
  if (kind === 'shoulder') {
    add(diagBand(S, (a) => T * 0.57 + T * 0.4 * Math.sin(a), p.strapW ?? 0.016, 0.01), p.strapSlot ?? 0, 0.001);
    const C = S(-Math.PI / 2 + (p.front ? 1.1 : 0.3), T * (p.high ? 0.42 : 0.1), dp / 2 + 0.012), n = p.round ? 2 : 4;
    const g = p.half ? blob(dp / 2, h * 0.62, w / 2, [C[0], C[1] + h * 0.2, C[2]], null, 12, 8, (x, y, z) => [x, Math.min(y, 0.35), z]) : loft([{ y: C[1] - h / 2, rx: dp / 2, rz: w / 2, x: C[0], z: C[2], n }, { y: C[1] + h / 2, rx: dp / 2 * 0.9, rz: w / 2 * 0.96, x: C[0], z: C[2], n }], 16);
    add(g, 0, 0.003);
    if (p.flap != null) add(loft([{ y: C[1] + h * 0.02, rx: dp / 2 + 0.008, rz: w / 2 + 0.006, x: C[0], z: C[2], n }, { y: C[1] + h / 2 + 0.006, rx: dp / 2 + 0.006, rz: w / 2 + 0.004, x: C[0], z: C[2], n }], 16), p.flap, 0.002);
    if (p.clasp != null) add(blob(0.012, 0.022, 0.022, [C[0] - dp / 2 - 0.008, C[1] + h * 0.05, C[2]], null, 6, 5), p.clasp, 0);
    if (p.mark) add(xform(shapeFlat(Math.min(w, h) * 0.26, p.mark, 0.006), { pos: [C[0] - dp / 2 - 0.006, C[1] - h * 0.12, C[2]], rot: [0, -Math.PI / 2, 0] }), p.markSlot ?? 1, 0);
    if (p.fringe != null) for (let i = -2; i <= 2; i++) add(blob(0.008, 0.035, 0.012, [C[0], C[1] - h / 2 - 0.03, C[2] + i * w * 0.2], null, 5, 4), p.fringe, 0);
  } else if (kind === 'back') {
    const style = p.style || 'ruck', cy = T * (p.cy ?? 0.52), C = [0, cy, backZ - dp / 2];
    const n = style === 'box' ? 7 : style === 'guitar' ? 2.4 : 3.4;
    if (style === 'furoshiki') { add(blob(w / 2, h / 2, dp / 2 + 0.03, C, null, 14, 10), 0, 0.01); add(diagBand(S, (a) => T * 0.6 + T * 0.34 * Math.sin(a), 0.022, 0.012), 0); bowAt(K, 'torso', S(0.25, T * 0.72, 0.03), 0.04, 0, true); return; }
    if (style === 'basket') { add(tube([{ y: cy - h / 2, rx: w * 0.4, rz: dp * 0.42, z: C[2], n: 3 }, { y: cy + h / 2, rx: w / 2, rz: dp / 2, z: C[2], n: 3 }], 18, { lip: 0.016 }), 0, 0.005); add(loft([{ y: cy - h / 2 - 0.004, rx: w * 0.4, rz: dp * 0.42, z: C[2], n: 3 }, { y: cy - h / 2 + 0.01, rx: w * 0.4, rz: dp * 0.42, z: C[2], n: 3 }], 14), 0, 0); if (p.load != null) for (let i = -1; i <= 1; i++) add(blob(0.05, 0.08, 0.04, [i * 0.07, cy + h / 2 + 0.03, C[2]], [0, 0, i * 0.3], 7, 6), p.load, 0.006); }
    else add(loft([{ y: cy - h / 2, rx: w / 2 * 0.94, rz: dp / 2, z: C[2], n }, { y: cy + h * 0.2, rx: w / 2, rz: dp / 2, z: C[2], n }, { y: cy + h / 2, rx: w / 2 * (style === 'guitar' ? 0.55 : 0.86), rz: dp / 2 * 0.8, z: C[2], n }], 18), 0, 0.004);
    if (style === 'guitar') add(loft([{ y: cy + h / 2 - 0.01, rx: 0.05, rz: dp / 2 * 0.7, z: C[2], n: 3 }, { y: cy + h / 2 + 0.3, rx: 0.045, rz: dp / 2 * 0.6, z: C[2], n: 3 }], 12), 0, 0.003);
    if (p.flap != null) add(loft([{ y: cy + h * 0.05, rx: w / 2 + 0.006, rz: dp / 2 + 0.008, z: C[2] - 0.004, n }, { y: cy + h / 2 + 0.008, rx: w / 2 * 0.88 + 0.006, rz: dp / 2 * 0.8 + 0.008, z: C[2] - 0.004, n }], 18), p.flap, 0.003);
    if (p.pocket != null) add(box(w * 0.62, h * 0.36, 0.05, [0, cy - h * 0.2, C[2] - dp / 2 - 0.012], 4), p.pocket, 0.003);
    if (p.clasp != null) add(blob(0.02, 0.026, 0.012, [0, cy + h * 0.04, C[2] - dp / 2 - 0.014], null, 6, 5), p.clasp, 0);
    if (p.mark) add(xform(shapeFlat(w * 0.16, p.mark, 0.006), { pos: [0, cy + h * 0.22, C[2] - dp / 2 - 0.014], rot: [0, Math.PI, 0] }), p.markSlot ?? 1, 0);
    if (p.ears) for (const s of [1, -1]) add(blob(0.05, 0.05, 0.03, [s * w * 0.32, cy + h / 2 + 0.02, C[2]], null, 8, 6), 0, 0.004);
    if (p.oneStrap) add(diagBand(S, (a) => T * 0.57 + T * 0.4 * Math.sin(a), 0.018, 0.01), p.strapSlot ?? 0, 0.001);
    else for (const s of [1, -1]) add(sweep([[s * w * 0.3, cy + h * 0.36, backZ], [s * d.rx * 0.62, T * 0.995, 0], S(s * 0.52, T * 0.74, 0.012), S(s * 0.8, T * 0.46, 0.012), [s * w * 0.42, cy - h * 0.3, backZ]], () => 0.017, 20, 6), p.strapSlot ?? 0, 0.001);
  } else if (kind === 'hand') {
    const bone = p.hand === 'L' ? 'armL' : 'armR', style = p.style || 'tote';
    const hy = -d.armLen - r * 1.2, top = hy - (p.drop ?? 0.07), cy = top - h / 2;
    const A = (g, slot = 0, j = 0.003) => K.add(bone, g, slot, j);
    const handles = (rad, slot) => { for (const zz of [1, -1]) A(sweep([[0, top + 0.004, zz * w * 0.28], [0, hy + 0.02, zz * w * 0.1], [0, hy + 0.03, 0]], () => rad, 8, 5), slot, 0); };
    if (style === 'basket') { A(tube([{ y: cy - h / 2, rx: dp * 0.42, rz: w * 0.4, n: 2.6 }, { y: top, rx: dp / 2, rz: w / 2, n: 2.6 }], 16, { lip: 0.014 }), 0, 0.005); A(loft([{ y: cy - h / 2 - 0.004, rx: dp * 0.42, rz: w * 0.4 }, { y: cy - h / 2 + 0.01, rx: dp * 0.42, rz: w * 0.4 }], 12), 0, 0); if (p.cloth != null) A(blob(dp * 0.45, 0.03, w * 0.44, [0, top - 0.005, 0], null, 10, 6), p.cloth, 0.004); handles(0.01, 0); }
    else if (style === 'kinchaku') { A(blob(dp / 2 + 0.03, h / 2, w / 2, [0, cy, 0], null, 12, 9), 0, 0.005); A(tube([{ y: top - 0.02, rx: 0.03 }, { y: top + 0.03, rx: 0.05, mod: (a) => 1 + 0.1 * Math.sin(a * 6) }], 14, { lip: 0 }), 0, 0.002); A(sweep([[0, top, 0], [0, hy + 0.02, 0]], () => 0.005, 4, 4), p.cord ?? 2, 0); }
    else {
      const n = style === 'brief' || style === 'trunk' ? 6 : style === 'paper' ? 8 : 3.4;
      A(loft([{ y: cy - h / 2, rx: dp / 2 * (style === 'tote' ? 0.8 : 1), rz: w / 2 * (style === 'tote' ? 0.86 : 1), n }, { y: top, rx: dp / 2, rz: w / 2, n }], 16), 0, style === 'paper' ? 0.001 : 0.003);
      handles(style === 'paper' ? 0.005 : 0.011, style === 'paper' ? 3 : (p.handle ?? 0));
      if (p.flap != null) A(loft([{ y: cy + h * 0.1, rx: dp / 2 + 0.006, rz: w / 2 + 0.004, n }, { y: top + 0.006, rx: dp / 2 + 0.006, rz: w / 2 + 0.004, n }], 16), p.flap, 0.002);
      if (p.clasp != null) A(blob(0.012, 0.02, 0.026, [-dp / 2 - 0.008, cy + h * 0.12, 0], null, 6, 5), p.clasp, 0);
      if (p.belts != null) for (const zz of [1, -1]) A(tube([{ y: cy - h / 2 - 0.002, rx: dp / 2 + 0.006, rz: 0.016, z: zz * w * 0.26, n: 6 }, { y: top + 0.002, rx: dp / 2 + 0.006, rz: 0.016, z: zz * w * 0.26, n: 6 }], 10, { lip: 0 }), p.belts, 0);
      if (p.mark) A(xform(shapeFlat(Math.min(w, h) * 0.24, p.mark, 0.006), { pos: [-dp / 2 - 0.004, cy, 0], rot: [0, -Math.PI / 2, 0] }), p.markSlot ?? 1, 0);
      if (p.leek != null) { A(sweep([[0, cy, w * 0.2], [0, top + 0.16, w * 0.3]], () => 0.018, 4, 6), 3, 0.002); A(sweep([[0, top + 0.16, w * 0.3], [0, top + 0.3, w * 0.42]], () => [0.03, 0.012], 4, 6), p.leek, 0.003); }
      if (p.bread != null) A(sweep([[0, cy, -w * 0.15], [0, top + 0.2, -w * 0.3]], taper(() => 0.03, { start: 0.1, end: 0.2 }), 8, 7), p.bread, 0.004);
    }
  } else if (kind === 'waist') {
    K.add('hips', bandOn(S, T * 0.12, T * 0.165, 0.012), p.strapSlot ?? 0);
    const a = p.at ?? 0.5, C = S(a, T * 0.11, dp / 2 + 0.014);
    K.add('hips', xform(blob(w / 2, h / 2, dp / 2, [0, 0, 0], null, 12, 8), { pos: C, rot: [0, a, 0] }), 0, 0.004);
    if (p.zip != null) K.add('hips', xform(blob(w * 0.4, 0.008, 0.008, [0, h * 0.15, dp / 2], null, 6, 4), { pos: C, rot: [0, a, 0] }), p.zip, 0);
  }
}

// ---- big costume pieces
// a round body shell (vegetables, eggs, puddings...). prof: [[height 0..1, width], ...], depth = front-back squash
export function ball(K, p = {}) {
  const d = K.d, T = d.torsoLen, y0 = -(p.low ?? 0.12), y1 = T * (p.high ?? 0.98);
  const P = p.prof || [[0, 0.5], [0.15, 1], [0.5, 1.25], [0.85, 1], [1, 0.45]];
  const rings = [], n = 14;
  for (let i = 0; i <= n; i++) {
    const t = i / n; let m = P[0][1];
    for (let j = 0; j < P.length - 1; j++) if (t >= P[j][0] && t <= P[j + 1][0]) { const u = (t - P[j][0]) / (P[j + 1][0] - P[j][0]); m = lerp(P[j][1], P[j + 1][1], p.sharp ? u : smooth(0, 1, u)); }
    rings.push({ y: lerp(y0, y1, t), rx: d.rx * 1.5 * m, rz: d.rx * 1.5 * m * (p.depth ?? 0.85), n: p.n || 2, mod: p.ridges ? (a) => 1 + 0.03 * Math.cos(a * p.ridges) : null });
  }
  K.add('torso', tube(rings, 30, { lip: 0.02 }), 0, 0.006);
  K.shellK = Math.max(K.shellK || 1.06, 1.5);
  const S = surfOf(rings);
  if (p.bands) for (const b of p.bands) K.add('torso', bandOn(S, lerp(y0, y1, b[0]), lerp(y0, y1, b[1]), 0.008, null, 30), b[2] ?? 1, 0.003);
  if (p.front != null) K.add('torso', stripOn(S, -0.75, 0.75, lerp(y0, y1, p.frontY ? p.frontY[0] : 0.02), lerp(y0, y1, p.frontY ? p.frontY[1] : 0.4), 0.01, 8, 5), p.front, 0.003);
  if (p.leaves != null) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; K.add('torso', xform(shapeFlat(0.1, 'leaf', 0.012), { pos: [Math.sin(a) * 0.13, y1 + 0.005, Math.cos(a) * 0.13], rot: [Math.PI / 2 - 0.35, 0, 0] }).rotateY(a), p.leaves, 0.003); }
  if (p.marks) { const [shape, slot = 2, cnt = 3] = [].concat(p.marks); for (let i = 0; i < cnt; i++) K.add('torso', shapeOn(S, (i - (cnt - 1) / 2) * 0.55, lerp(y0, y1, 0.5 + (i % 2 ? 0.12 : -0.05)), 0.05, shape, 0.012), slot, 0); }
  if (p.drip != null) K.add('torso', tube([{ y: lerp(y0, y1, 0.72), rx: ringR(S, lerp(y0, y1, 0.72)) + 0.01, rz: ringRz(S, lerp(y0, y1, 0.72)) + 0.01, mod: (a) => 1 + 0.0 * a }, { y: y1 + 0.004, rx: ringR(S, y1) + 0.012, rz: ringRz(S, y1) + 0.012 }], 30, { lip: 0.014 }), p.drip, 0.004);
  if (p.legs != null) K.both('leg', (bone) => K.add(bone, tube([{ y: -d.legLen * 0.98, rx: d.limbR * 1.3 }, { y: 0.02, rx: d.limbR * 1.34 }], 12, { lipTop: false }), p.legs, 0.003));
  if (p.arms != null) K.both('arm', (bone) => K.add(bone, tube([{ y: -d.armLen * 0.95, rx: d.limbR * 1.2 }, { y: 0.02, rx: d.limbR * 1.26 }], 12, { lipTop: false }), p.arms, 0.003));
}
const ringR = (S, y) => { const k = S.rings.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a)); return k.rx; };
const ringRz = (S, y) => { const k = S.rings.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a)); return k.rz ?? k.rx; };

// cardboard-box body with dials, and anything else boxy
export function boxbody(K, p = {}) {
  const d = K.d, T = d.torsoLen, y0 = T * (p.y0 ?? 0.04), y1 = T * (p.y1 ?? 0.93);
  const rx = d.rx * (p.w ?? 1.45), rz = d.rz * (p.dp ?? 1.75), n = p.n ?? 7;
  const rings = [{ y: y0, rx, rz, n }, { y: y1, rx, rz, n }];
  K.add('torso', tube(rings, 28, { lip: 0.03 }), 0, 0.002);
  K.shellK = Math.max(K.shellK || 1.06, 1.5);
  const front = rz + 0.004;
  const put = (shape, x, y, size, slot) => K.add('torso', xform(shapeFlat(size, shape, 0.008), { pos: [x, lerp(y0, y1, y), front] }), slot, 0);
  for (const m of p.marks || []) put(m[0], m[1] * rx, m[2], m[3], m[4]);
  if (p.flaps != null) for (const s of [1, -1]) K.add('torso', xform(loft([{ y: -0.008, rx: rx * 0.5, rz: rz * 0.9, n: 8 }, { y: 0.008, rx: rx * 0.5, rz: rz * 0.9, n: 8 }], 12), { pos: [s * (rx + rx * 0.42), y1 + 0.06, 0], rot: [0, 0, s * 0.45] }), p.flaps, 0.002);
  if (p.arms != null) K.both('arm', (bone) => K.add(bone, tube([{ y: -d.armLen * 0.8, rx: d.limbR * 1.7, n: 6 }, { y: 0.02, rx: d.limbR * 1.7, n: 6 }], 12, { lip: 0.016 }), p.arms, 0.002));
  if (p.legs != null) K.both('leg', (bone) => K.add(bone, tube([{ y: -d.legLen * 0.9, rx: d.limbR * 1.75, n: 6 }, { y: -d.legLen * 0.1, rx: d.limbR * 1.75, n: 6 }], 12, { lip: 0.016 }), p.legs, 0.002));
}

// two boards hanging front and back (walking signboard)
export function board(K, p = {}) {
  const d = K.d, T = d.torsoLen, w = d.rx * 2.5, h = T * 1.05, z = d.rz * ((K.shellK || 1.06) + 0.12) + 0.03, cy = T * 0.42;
  for (const s of [1, -1]) {
    K.add('torso', box(w, h, 0.024, [0, cy, s * z], 9), 0, 0.002);
    for (const x of [1, -1]) K.add('torso', sweep([[x * w * 0.3, cy + h / 2 - 0.02, s * z], [x * d.rx * 0.66, T * 0.995, s * z * 0.4], [x * d.rx * 0.66, T * 1.0, 0]], () => 0.014, 8, 5), 4, 0);
    for (const m of p.marks || []) K.add('torso', xform(shapeFlat(m[3], m[0], 0.006), { pos: [m[1] * w * 0.5 * s, cy + m[2] * h * 0.5, s * (z + 0.014)], rot: [0, s > 0 ? 0 : Math.PI, 0] }), m[4], 0);
  }
}

// stacked flared tiers (fir tree, layered cake dress...)
export function tiers(K, p = {}) {
  const d = K.d, T = d.torsoLen, n = p.n ?? 3, y0 = -d.legLen * (p.low ?? 0.5), y1 = T * 0.98;
  for (let i = 0; i < n; i++) {
    const a = lerp(y0, y1, i / n), b = lerp(y0, y1, (i + 1) / n) + 0.04, wide = lerp(p.w0 ?? 2.3, p.w1 ?? 1.2, i / Math.max(1, n - 1));
    K.add('torso', tube([{ y: a, rx: d.rx * wide, rz: d.rx * wide * 0.9, mod: (ang) => 1 + (p.jag ?? 0.07) * Math.cos(ang * (p.jagN ?? 9)) }, { y: lerp(a, b, 0.6), rx: d.rx * wide * 0.72, rz: d.rx * wide * 0.66 }, { y: b, rx: d.rx * wide * 0.42 + (i === n - 1 ? -0.04 : 0), rz: d.rx * wide * 0.4 }], 36, { lip: 0.02, lipTop: false }), i % 2 && p.alt != null ? p.alt : 0, 0.005);
    if (p.balls != null) for (let j = 0; j < 5; j++) { const ang = (j / 5) * TAU + i; K.add('torso', blob(0.032, 0.032, 0.032, [Math.sin(ang) * d.rx * wide * 0.93, a + 0.02, Math.cos(ang) * d.rx * wide * 0.84], null, 7, 6), j % 2 ? p.balls : 5, 0); }
  }
  K.shellK = Math.max(K.shellK || 1.06, 1.5);
}

// odd bits that go with costumes
export function extra(K, p = {}) {
  const d = K.d, T = d.torsoLen;
  if (p.kind === 'collar') K.add('torso', sweep(ringPts(0.19, T * 0.99, 0.18, 12), () => p.r ?? 0.04, 26, 8, { closed: true }), 0, 0.002);
  else if (p.kind === 'briefs') K.add('hips', tube(shellRings(d, -0.1, T * 0.16, 1.11), 22, { lipBot: false }), 0, 0.003);
  else if (p.kind === 'spikes') for (let i = 0; i < 4; i++) K.add('torso', blob(0.025, 0.05, 0.05, [0, T * (0.86 - i * 0.2), -(prof(d, T * (0.86 - i * 0.2)).rz * ((K.shellK || 1.1) + 0.03))], [0.5, 0, 0], 6, 5), 0, 0.002);
  else if (p.kind === 'stinger') K.add('hips', sweep([[0, 0, -d.rz * 1.2], [0, -0.04, -d.rz * 1.2 - 0.14]], (t) => 0.05 * (1 - t * 0.95), 4, 8), 0, 0.002);
  else if (p.kind === 'pack') { const z = -(prof(d, T * 0.5).rz * ((K.shellK || 1.1) + 0.03)) - 0.07; K.add('torso', loft([{ y: T * 0.22, rx: d.rx * 0.8, rz: 0.08, z, n: 5 }, { y: T * 0.86, rx: d.rx * 0.8, rz: 0.08, z, n: 5 }], 16), 0, 0.002); }
  else if (p.kind === 'panel') { const S = accS(K, 0.01); K.add('torso', stripOn(S, -0.3, 0.3, T * 0.5, T * 0.72, 0.014, 4, 3), 0, 0.001); for (let i = -1; i <= 1; i++) K.add('torso', blob(0.016, 0.016, 0.01, S(i * 0.17, T * 0.61, 0.024), null, 6, 4), i ? 2 : 5, 0); }
}

Object.assign(TPL, { neckwear, bodyacc, bag, ball, boxbody, board, tiers, extra, tail: (K, p) => tail(K, p), gloves: (K, p) => bodyacc(K, { ...p, kind: 'gloves' }) });
