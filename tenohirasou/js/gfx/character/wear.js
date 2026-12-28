// Body clothes: tops, bottoms, skirts, dresses, outerwear, shoes and socks.
// Every builder takes (K, params, ctx) and adds clay pieces to the Kit.
import { blob, sweep, loft } from '../geo.js';
import { smooth } from '../../core/rng.js';
import { TPL, TAU, tube, prof, shellRings, surfOf, bandOn, stripOn, shapeOn, lineOn, button, lerp, clamp } from './wearkit.js';
import { Geo } from '../geo.js';

const SLEEVES = {
  cap: { len: 0.15, r0: 1.36, r1: 1.46 },
  short: { len: 0.34, r0: 1.32, r1: 1.38 },
  drop: { len: 0.46, r0: 1.52, r1: 1.66 },
  half: { len: 0.6, r0: 1.3, r1: 1.36 },
  long: { len: 0.93, r0: 1.28, r1: 1.2, cuff: 1 },
  roll: { len: 0.6, r0: 1.3, r1: 1.34, cuff: 2 },
  puff: { len: 0.3, r0: 1.25, r1: 1.18, bulge: 0.6, cuff: 1 },
  puffL: { len: 0.93, r0: 1.25, r1: 1.12, bulge: 0.45, low: 1, cuff: 1 },
  bell: { len: 0.9, r0: 1.25, r1: 2.3 },
  wide: { len: 0.86, r0: 1.4, r1: 1.55, hang: 1.9 },
  frill: { len: 0.13, r0: 1.3, r1: 1.85, wave: 1 },
  loose: { len: 1.04, r0: 1.5, r1: 1.58 },
  offs: { len: 0.26, r0: 1.3, r1: 1.24, y0: 0.14, bulge: 0.35, open: 1 },
};
const NECKS = {
  crew: [0.115, 0.11, 1.0], v: [0.118, 0.11, 1.0], turtle: [0.1, 0.098, 1.0], high: [0.1, 0.098, 1.0],
  boat: [0.178, 0.125, 0.972], collar: [0.11, 0.105, 1.0], polo: [0.112, 0.108, 1.0], hood: [0.125, 0.12, 1.0],
  sailor: [0.12, 0.11, 1.0], tank: [0.15, 0.125, 0.985], kimono: [0.115, 0.11, 1.0], wide: [0.15, 0.13, 0.98], stand: [0.105, 0.1, 1.0],
};

function hemYOf(d, len) {
  const T = d.torsoLen;
  return len < 0.5 ? lerp(T * 0.5, T * 0.07, len / 0.5) : lerp(T * 0.07, -d.legLen * 0.55, (len - 0.5) / 0.5);
}

function sleeves(K, kind, p, ctx) {
  const spec = SLEEVES[kind];
  if (!spec) return;
  const d = K.d, r = d.limbR, big = p._outer ? 1.17 : 1, slot = p.sleeveSlot ?? 0;
  const tight = ctx.under && !p._outer;
  K.both('arm', (bone) => {
    const yTop = -(spec.y0 || 0) * d.armLen, L = spec.len * d.armLen;
    const N = 8, rings = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;                    // 0 = cuff, 1 = shoulder
      let rad = lerp(spec.r1, spec.r0, t) * r * big;
      if (spec.bulge) rad *= 1 + spec.bulge * Math.exp(-(((t - (spec.low ? 0.25 : 0.5)) / 0.3) ** 2));
      if (tight) rad = Math.min(rad, r * 1.3);
      if (p.quilt) rad *= 1 + 0.05 * Math.abs(Math.sin(t * Math.PI * 4));
      const k = { y: yTop - L * (1 - t), rx: rad, rz: rad * (spec.hang && !tight ? lerp(spec.hang, 1, t ** 0.7) : 1) };
      if (spec.wave && i === 0) k.mod = (a) => 1 + 0.07 * Math.sin(a * 8);
      rings.push(k);
    }
    if (!spec.open) { const rr = rings[N].rx; rings.push({ y: rr * 0.42, rx: rr * 0.86 }, { y: rr * 0.7, rx: rr * 0.5 }, { y: rr * 0.8, rx: rr * 0.15 }); }
    K.add(bone, tube(rings, 12, { lipTop: !!spec.open }), slot);
    if (spec.cuff && !tight) {
      const c = rings[0], h = spec.cuff === 2 ? 0.05 : 0.035, e = spec.cuff === 2 ? 0.012 : 0.006;
      K.add(bone, tube([{ y: c.y - 0.004, rx: c.rx + e, rz: c.rz + e }, { y: c.y + h, rx: c.rx + e, rz: c.rz + e }], 12, { lip: e + 0.004 }), spec.cuff === 2 ? slot : (p.cuffSlot ?? p.rib ?? slot));
    }
  });
}

function skinV(K, S, T, depth, half = 0.085) {
  const g = new Geo(), yTop = T * 0.99, yApex = T * (0.99 - depth), rows = 5, cols = 4;
  g.grid(rows + 1, cols + 1, (r, c) => {
    const v = r / rows, y = lerp(yApex, yTop, v);
    return S(((c / cols) * 2 - 1) * (half * v) / S.r(y), y, 0.004);
  }, { flip: true });
  K.add('torso', g.build(), 'skin', 0);
}

function bowAt(K, bone, pos, size, slot, tails = false) {
  for (const s of [1, -1]) K.add(bone, blob(size, size * 0.62, size * 0.4, [pos[0] + s * size * 0.95, pos[1], pos[2]], [0, 0, s * 0.25], 10, 7), slot, 0.002);
  K.add(bone, blob(size * 0.36, size * 0.4, size * 0.38, [pos[0], pos[1], pos[2] + size * 0.12], null, 8, 6), slot, 0);
  if (tails) for (const s of [1, -1]) K.add(bone, blob(size * 0.3, size * 0.8, size * 0.2, [pos[0] + s * size * 0.45, pos[1] - size * 0.9, pos[2]], [0, 0, s * 0.35], 8, 6), slot, 0.002);
}

function neckPieces(K, p, S, neck, T) {
  const d = K.d, cs = p.collarSlot ?? 0;
  if (neck === 'turtle' || neck === 'high') {
    const top = T + (neck === 'turtle' ? 0.1 : 0.05);
    const rings = [{ y: T * 0.985, rx: 0.1 }, { y: top, rx: 0.088 }];
    if (neck === 'turtle') rings.push({ y: top + 0.004, rx: 0.1 }, { y: top - 0.04, rx: 0.107 });
    K.add('torso', tube(rings, 14, { lipBot: false }), cs);
  }
  if (neck === 'collar' || neck === 'polo' || p.collar === 'shirt') {
    for (const s of [1, -1]) K.add('torso', blob(0.075, 0.013, 0.048, [s * 0.07, T + 0.004, 0.085], [0.55, s * 0.5, -s * 0.5], 10, 6), cs);
    K.add('torso', tube([{ y: T * 0.99, rx: 0.112 }, { y: T + 0.035, rx: 0.098 }], 14, { arc: [0.7, TAU - 0.7] }), cs);
  }
  if (neck === 'stand' || p.collar === 'stand') K.add('torso', tube([{ y: T * 0.99, rx: 0.11 }, { y: T + 0.045, rx: 0.096 }], 14, { arc: [0.22, TAU - 0.22] }), cs);
  if (neck === 'hood' || p.collar === 'hood') {
    K.add('torso', blob(0.18, 0.125, 0.105, [0, T * 0.97, -(prof(d, T * 0.9).rz + 0.07)], [0.45, 0, 0], 14, 10), p.hoodSlot ?? 0, 0.005);
    if (p.strings !== 0) for (const s of [1, -1]) K.add('torso', lineOn(S, [[s * 0.2, T * 0.97], [s * 0.17, T * 0.86], [s * 0.15, T * 0.76]], 0.008, 0.008), 3, 0);
  }
  if (p.collar === 'fur') K.add('torso', sweep(ringPts(0.135, T + 0.005, 0.125, 10), () => 0.05, 20, 8, { closed: true }), p.furSlot ?? 3, 0.008);
  if (neck === 'sailor') {
    K.add('torso', stripOn(S, Math.PI - 0.95, Math.PI + 0.95, T * 0.68, T * 0.985, 0.012, 8, 4), cs);
    for (const s of [1, -1]) K.add('torso', lineOn(S, [[s * 0.62, T * 0.985], [s * 0.32, T * 0.87], [0, T * 0.73]], 0.02, 0.006), cs, 0.002);
    skinV(K, S, T, 0.16, 0.06);
    if (p.scarf !== 0) { K.add('torso', blob(0.03, 0.03, 0.022, S(0, T * 0.715, 0.018), null, 8, 6), p.scarf ?? 2, 0); for (const s of [1, -1]) K.add('torso', blob(0.022, 0.055, 0.014, S(s * 0.1, T * 0.63, 0.014), [0, 0, s * 0.3], 8, 6), p.scarf ?? 2, 0.002); }
  }
  if (neck === 'v') skinV(K, S, T, p.vDepth ?? 0.2);
  if (neck === 'kimono') {
    skinV(K, S, T, 0.24, 0.07);
    const b = p.collarSlot ?? 1;
    K.add('torso', lineOn(S, [[-0.6, T * 0.985], [-0.22, T * 0.85], [0.02, T * 0.75]], 0.017, 0.004), b, 0.002);
    K.add('torso', lineOn(S, [[0.6, T * 0.985], [0.2, T * 0.84], [-0.2, T * 0.62], [-0.5, T * 0.44]], 0.017, 0.007), b, 0.002);
  }
  if (neck === 'off') K.add('torso', bandOn(S, T * 0.8 - 0.035, T * 0.8, 0.012), p.trimSlot ?? 0);
  if (neck === 'cami') {
    for (const s of [1, -1]) K.add('torso', sweep([S(s * 0.5, T * 0.76, 0.004), S(s * 0.52, T * 0.9, 0.01), [s * d.rx * 0.62, T * 0.975, 0], S(s * (Math.PI - 0.5), T * 0.9, 0.01), S(s * (Math.PI - 0.5), T * 0.76, 0.004)], () => 0.013, 16, 6), p.trimSlot ?? 0, 0);
  }
}

function ringPts(rx, y, rz, n) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; pts.push([Math.sin(a) * rx, y, Math.cos(a) * rz]); }
  return pts;
}

function details(K, p, S, o) {
  const { hem, T } = o;
  const edge = p.gap ? p.gap[0] / 2 + 0.07 : 0;
  if (p.placket) K.add('torso', stripOn(S, -0.075, 0.075, p.placket === 2 ? T * 0.62 : hem + 0.005, T * 0.975, 0.005, 2, 8), p.placketSlot ?? 0);
  if (p.zip) {
    K.add('torso', stripOn(S, -0.022, 0.022, hem + 0.01, T * 0.96, 0.006, 2, 8), 5, 0);
    K.add('torso', blob(0.013, 0.022, 0.01, S(0, T * 0.9, 0.013), null, 6, 5), 5, 0);
  }
  if (p.buttons) {
    const n = p.buttons, y1 = T * 0.9, y0 = p.placket === 2 ? T * 0.7 : Math.max(hem + 0.05, -0.02);
    for (let i = 0; i < n; i++) {
      const y = n === 1 ? y1 : lerp(y1, y0, i / (n - 1));
      if (p.double) { K.add('torso', button(S, -0.2, y), p.btnSlot ?? 3, 0); K.add('torso', button(S, 0.2, y), p.btnSlot ?? 3, 0); }
      else if (p.toggle) { K.add('torso', blob(0.034, 0.011, 0.011, S(0, y, 0.012), [0, 0, 0.3], 8, 5), 4, 0); K.add('torso', lineOn(S, [[-0.16, y], [0, y + 0.006], [0.16, y]], 0.005, 0.006, 6), 3, 0); }
      else K.add('torso', button(S, edge ? -edge : 0, y), p.btnSlot ?? 3, 0);
    }
  }
  if (p.pocket === 'chest' || p.pocket === 'flap') {
    K.add('torso', stripOn(S, 0.22, 0.52, T * 0.59, T * 0.71, 0.006), p.pocketSlot ?? 0);
    if (p.pocket === 'flap') K.add('torso', stripOn(S, 0.2, 0.54, T * 0.69, T * 0.735, 0.011, 4, 2), p.pocketSlot ?? 0);
  }
  if (p.pocket === 'kangaroo') K.add('torso', stripOn(S, -0.52, 0.52, Math.max(hem + 0.03, T * 0.14), Math.max(hem + 0.13, T * 0.33), 0.009, 8, 4), p.pocketSlot ?? 0);
  if (p.pocket === 'two') for (const s of [1, -1]) K.add('torso', stripOn(S, s * 0.3, s * 0.72, hem + 0.035, hem + 0.14, 0.007), p.pocketSlot ?? 0);
  if (p.logo) {
    const [shape, size = 0.07, slot = 1, where = 'c'] = [].concat(p.logo);
    K.add('torso', shapeOn(S, where === 'l' ? 0.38 : where === 'b' ? Math.PI : 0, T * (where === 'l' ? 0.67 : 0.58), size, shape), slot, 0);
  }
  if (p.band) for (const b of p.band) K.add('torso', bandOn(S, T * b[0], T * b[1], 0.01, p.gap ? [0.3, TAU - 0.3] : null), b[2] ?? 1);
  if (p.rib != null) K.add('torso', bandOn(S, hem, hem + 0.045, 0.007, p.gap ? [p.gap[0] / 2, TAU - p.gap[0] / 2] : null), p.rib);
  if (p.frill != null) {
    const k = S.rings[0];
    K.add('torso', tube([{ y: hem - 0.055, rx: k.rx * 1.13, rz: (k.rz ?? k.rx) * 1.13, z: k.z, mod: (a) => 1 + 0.035 * Math.sin(a * 14) }, { y: hem + 0.006, rx: k.rx + 0.004, rz: (k.rz ?? k.rx) + 0.004, z: k.z }], 28, { lipTop: false }), p.frill);
  }
  if (p.bow != null) bowAt(K, 'torso', S(0, T * 0.93, 0.03), 0.05, p.bow, true);
  if (p.ribbon != null) bowAt(K, 'torso', S(0, T * 0.95, 0.02), 0.028, p.ribbon, true);
  if (p.tie != null) {
    K.add('torso', blob(0.026, 0.03, 0.02, S(0, T * 0.955, 0.016), null, 8, 6), p.tie, 0);
    K.add('torso', stripOn(S, -0.055, 0.055, Math.max(hem + 0.02, T * 0.42), T * 0.95, 0.01, 2, 6), p.tie, 0.001);
  }
  if (p.belt != null) {
    const y = T * (p.beltY ?? 0.24);
    K.add('torso', bandOn(S, y - 0.02, y + 0.02, 0.009), p.belt);
    K.add('torso', shapeOn(S, 0, y, 0.024, 'square', 0.016), 5, 0);
  }
  if (p.obi != null) {
    K.add('torso', bandOn(S, T * 0.2, T * 0.44, 0.013), p.obi, 0.003);
    K.add('torso', lineOn(S, [[-0.8, T * 0.32], [0, T * 0.325], [0.8, T * 0.32]], 0.009, 0.017, 10), p.obiCord ?? 2, 0);
    bowAt(K, 'torso', S(Math.PI, T * 0.34, 0.05), p.obiBow ?? 0.075, p.obi, false);
  }
  if (p.lapel != null && p.gap) for (const s of [1, -1]) { const g1 = p.gap[1] / 2, lo = T * (p.lapelLow ?? 0.56); K.add('torso', lineOn(S, [[s * (g1 + 0.2), T * 0.97], [s * (g1 + 0.16), T * 0.82], [s * (lerp(p.gap[0], p.gap[1], 0.6) / 2 + 0.05), lo]], (t) => [0.012, 0.012 + 0.05 * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.62)], 0.006, 12), p.lapel, 0.002); }
  if (p.edge != null && p.gap) for (const s of [1, -1]) K.add('torso', lineOn(S, [[s * (p.gap[0] / 2 + 0.03), hem + 0.01], [s * (lerp(p.gap[0], p.gap[1], 0.5) / 2 + 0.03), lerp(hem, T, 0.5)], [s * (p.gap[1] / 2 + 0.05), T * 0.97]], 0.022, 0.004, 12), p.edge, 0.002);
  if (p.susp != null) for (const s of [1, -1]) K.add('torso', sweep([S(s * 0.4, hem + 0.02, 0.006), S(s * 0.42, T * 0.7, 0.008), [s * K.d.rx * 0.6, T * 0.985, 0], S(s * (Math.PI - 0.4), T * 0.7, 0.008), S(s * (Math.PI - 0.4), hem + 0.02, 0.006)], () => 0.014, 18, 6), p.susp, 0);
  if (p.belly != null) K.add('torso', shapeOn(S, 0, T * 0.4, T * 0.2, 'oval', 0.006, 24), p.belly, 0.002);
  if (p.apron != null) {
    K.add('torso', stripOn(S, -0.55, 0.55, hem - 0.02, T * 0.74, 0.012, 8, 8), p.apron);
    for (const s of [1, -1]) K.add('torso', sweep([S(s * 0.4, T * 0.73, 0.012), [s * 0.1, T * 0.99, 0.09], [s * 0.07, T + 0.01, -0.09]], () => 0.011, 10, 5), p.apron, 0);
    K.add('torso', bandOn(S, T * 0.2, T * 0.235, 0.012), p.apron);
  }
}

// tops, and the upper half of dresses and outerwear
export function shirt(K, p = {}, ctx = {}) {
  const d = K.d, T = d.torsoLen, outer = !!p._outer;
  const tight = ctx.under && !outer;
  let k = (outer ? 1.155 : 1.075) + (p.fit ?? 0.3) * 0.2;
  if (tight) k = Math.min(k, 1.1);
  let hem = p.hemY != null ? p.hemY * T : hemYOf(d, p.len ?? 0.5);
  if (p.tuck && !outer && ctx.bottom) { k = Math.min(k, 1.05); hem = T * 0.1; }
  const neck = p.neck || 'crew';
  const topY = neck === 'off' ? T * 0.8 : neck === 'cami' ? T * 0.77 : T * 0.96;
  const flare = tight ? 0 : (p.flare || 0), nip = p.nip || 0;
  const kf = (y) => {
    let m = k;
    if (flare && y < T * 0.45) m *= 1 + flare * Math.pow((T * 0.45 - y) / (T * 0.45 - hem + 1e-6), 1.3);
    if (nip) m *= 1 - nip * Math.exp(-(((y - T * 0.36) / (T * 0.13)) ** 2));
    if (p.quilt) m *= 1 + 0.035 * Math.abs(Math.sin(((y - hem) / T) * Math.PI * p.quilt));
    return m;
  };
  const rings = shellRings(d, hem, topY, kf, p.quilt ? 0.025 : 0.07);
  const nr = NECKS[neck];
  if (nr) rings.push({ y: T * nr[2], rx: nr[0] + (outer ? 0.014 : 0), rz: nr[1] + (outer ? 0.014 : 0), z: 0 });
  if (p.gap) for (const r of rings) { const t = clamp((r.y - hem) / (T - hem), 0, 1), g = lerp(p.gap[0], p.gap[1], t); r.arc = [g / 2, TAU - g / 2]; }
  K.add('torso', tube(rings, 26), 0, 0.004);
  K.shellK = Math.max(K.shellK || 1.06, k);
  const S = surfOf(rings);
  neckPieces(K, p, S, neck, T);
  sleeves(K, p.sleeve === undefined ? 'short' : p.sleeve, p, ctx);
  details(K, p, S, { hem, T });
  return S;
}

export function outer(K, p = {}, ctx = {}) {
  const d = K.d, T = d.torsoLen;
  if (p.cape) {
    // poncho / cape: a cone from the neck that covers the arms
    const L = p.cape, n = 8, rings = [], wf = Math.min(2.2, 1.25 + 1.1 * Math.min(1, L));
    for (let i = 0; i <= n; i++) { const t = i / n, y = lerp(T * (1 - L), T * 0.995, t), w = Math.pow(1 - t, 0.75); rings.push({ y, rx: lerp(0.125, d.rx * wf, w), rz: lerp(0.12, d.rz * wf * 1.08, w), mod: p.wave && i === 0 ? (a) => 1 + 0.03 * Math.sin(a * 10) : null }); }
    if (p.gap) for (const r of rings) r.arc = [p.gap[0] / 2, TAU - p.gap[0] / 2];
    K.add('torso', tube(rings, 28), 0, 0.005);
    K.shellK = Math.max(K.shellK || 1.06, 1.25);
    const S = surfOf(rings);
    neckPieces(K, p, S, p.neck || 'crew', T);
    details(K, { ...p, gap: null }, S, { hem: T * (1 - L), T });
    return S;
  }
  return shirt(K, { sleeve: 'long', neck: 'crew', fit: 0.3, ...p, _outer: true }, ctx);
}

export function pants(K, p = {}) {
  const d = K.d, T = d.torsoLen, r = d.limbR * 1.22;
  const rise = T * (p.rise ?? 0.17), k = 1.075 + (p.fit || 0) * 0.08;
  const rings = shellRings(d, -0.1, rise, k);
  rings.unshift({ y: -0.118, rx: rings[0].rx * 0.55, rz: rings[0].rz * 0.6, z: 0 });
  K.add('hips', tube(rings, 22, { lipBot: false }), 0);
  const S = surfOf(rings);
  const L = (p.len ?? 1) * d.legLen * 0.97;
  const w0 = p.w0 ?? 1.2, w1 = p.w1 ?? w0;
  K.both('leg', (bone, side) => {
    const N = 7, lr = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;                    // 0 = hem, 1 = top
      let rad = r * lerp(w1, w0, Math.pow(t, p.curve ?? 1));
      if (p.bulge) rad *= 1 + p.bulge * Math.sin(Math.PI * Math.pow(1 - t, 0.8));
      if (p.quilt) rad *= 1 + 0.05 * Math.abs(Math.sin(t * Math.PI * 4));
      lr.push({ y: lerp(-L, 0.03, t), rx: rad, rz: rad, x: side * Math.max(0, rad - r * 1.3) * 0.35 });
    }
    const body = lr.slice();
    lr.push({ y: 0.06, rx: r * 0.7, rz: r * 0.7 });
    K.add(bone, tube(lr, 12, { lipTop: false }), 0);
    const Sl = surfOf(body), c = body[0];
    if (p.cuff != null) K.add(bone, tube([{ y: c.y - 0.004, rx: c.rx + 0.008, x: c.x }, { y: c.y + 0.045, rx: c.rx + 0.008, x: c.x }], 12, { lip: 0.012 }), p.cuff);
    if (p.line != null) K.add(bone, stripOn(Sl, side * Math.PI / 2 - 0.22, side * Math.PI / 2 + 0.22, -L + 0.005, 0.02, 0.005, 2, 8), p.line);
    if (p.knee != null && L > d.legLen * 0.62) K.add(bone, shapeOn(Sl, 0, -d.legLen * 0.5, 0.045, 'oval', 0.007), p.knee, 0);
    if (p.cargo != null && L > d.legLen * 0.5) K.add(bone, stripOn(Sl, side * Math.PI / 2 - 0.5, side * Math.PI / 2 + 0.5, -L * 0.62, -L * 0.36, 0.012), p.cargo);
    if (p.frill != null) K.add(bone, tube([{ y: c.y - 0.04, rx: c.rx * 1.2, x: c.x, mod: (a) => 1 + 0.05 * Math.sin(a * 8) }, { y: c.y + 0.004, rx: c.rx + 0.004, x: c.x }], 16, { lipTop: false }), p.frill);
  });
  if (p.belt != null) { K.add('hips', bandOn(S, rise - 0.05, rise - 0.012, 0.007), p.belt); K.add('hips', shapeOn(S, 0, rise - 0.031, 0.022, 'square', 0.014), 5, 0); }
  else K.add('hips', bandOn(S, rise - 0.035, rise, 0.005), p.waist ?? 0);
  if (p.cord != null) for (const s of [1, -1]) K.add('hips', lineOn(S, [[s * 0.06, rise - 0.02], [s * 0.1, rise - 0.07], [s * 0.09, rise - 0.12]], 0.007, 0.01, 8), p.cord, 0);
  if (p.pocket != null) for (const s of [1, -1]) K.add('hips', stripOn(S, s * 0.45, s * 0.95, Math.max(0, rise - 0.13), rise - 0.045, 0.006), p.pocket);
  if (p.fly != null) for (let i = 0; i < p.fly; i++) K.add('hips', button(S, 0, rise - 0.06 - i * 0.04, 0.012), 5, 0);
  if (p.bib != null) bib(K, p.bib, rise);
}

function bib(K, slot, rise) {
  const d = K.d, T = d.torsoLen;
  const B = surfOf(shellRings(d, rise - 0.04, T * 0.96, 1.17));
  K.add('torso', stripOn(B, -0.5, 0.5, rise - 0.03, T * 0.72, 0.008, 8, 6), slot);
  K.add('torso', stripOn(B, -0.2, 0.2, T * 0.5, T * 0.64, 0.016, 4, 3), slot);
  for (const s of [1, -1]) {
    K.add('torso', sweep([B(s * 0.42, T * 0.7, 0.012), B(s * 0.44, T * 0.86, 0.016), [s * d.rx * 0.62, T * 0.995, 0], B(s * (Math.PI - 0.4), T * 0.8, 0.016), B(s * (Math.PI - 0.25), rise, 0.012)], () => 0.02, 18, 6), slot, 0.002);
    K.add('torso', button(B, s * 0.4, T * 0.69, 0.02, 0.02), 5, 0);
  }
}

export function skirt(K, p = {}) {
  const d = K.d, T = d.torsoLen;
  const y1 = T * (p.rise ?? 0.2), y0 = -(p.len ?? 0.5) * d.legLen * 0.98;
  const k = 1.09 + (p.fit || 0) * 0.1;
  const w = prof(d, y1), h = prof(d, 0);
  const fl = p.flare ?? 0.35;
  const G = {
    a: (t) => fl * t,
    bell: (t) => fl * (1 - Math.pow(1 - t, 2.4)),
    tight: (t) => fl * 0.25 * t,
    balloon: (t) => fl * 1.15 * Math.sin(Math.PI * Math.pow(t, 0.8)) + 0.04 * t,
    mermaid: (t) => fl * smooth(0.62, 1, t),
    tulip: (t) => fl * 0.8 * Math.sin(Math.PI * t * 0.85),
  };
  const g = G[p.shape] || G.a;
  const tiers = p.tiers || 1, N = 9, pl = p.pleat || 0;
  let S = null, last = null;
  for (let ti = 0; ti < tiers; ti++) {
    const ta = ti / tiers, tb = (ti + 1) / tiers, rings = [];
    for (let i = 0; i <= N; i++) {
      const t = lerp(tb, Math.max(0, ta - 0.03), i / N);     // hem of this tier -> its top
      const base = smooth(0, 0.3, t);
      const gg = 1 + g(t) + (tiers > 1 ? 0.07 * ((t - ta) / (tb - ta)) + 0.045 * ti : 0);
      const ring = { y: lerp(y1, y0, t), rx: lerp(w.rx, h.rx * 1.03, base) * k * gg, rz: lerp(w.rz, h.rz * 1.03, base) * k * gg, z: lerp(w.z, 0, base) };
      if (pl) ring.mod = (a) => 1 + 0.05 * t * ((Math.abs((((a * pl) / TAU) % 1 + 1) % 1 * 2 - 1) - 0.5) * 2);
      rings.push(ring);
    }
    K.add('hips', tube(rings, pl ? pl * 2 : 26, { lipTop: ti === 0 }), ti % 2 && p.tierSlot != null ? p.tierSlot : 0, 0.004);
    if (ti === 0) S = surfOf(rings);
    last = rings;
  }
  const hemR = last[0];
  const hemRing = (dy, grow, wave) => ({ y: hemR.y + dy, rx: hemR.rx * grow, rz: hemR.rz * grow, z: hemR.z, mod: wave ? (a) => 1 + 0.03 * Math.sin(a * wave) : null });
  if (p.frill != null) K.add('hips', tube([hemRing(-0.05, 1.07, 18), hemRing(0.006, 1.005, 0)], 36, { lipTop: false }), p.frill);
  if (p.lace != null) K.add('hips', tube([hemRing(-0.004, 1.012, 0), hemRing(0.04, 1.0, 0)], 28, { lip: 0.014 }), p.lace);
  if (p.petti != null) K.add('hips', tube([hemRing(-0.04, 0.97, 16), hemRing(0.02, 0.95, 0)], 32, { lipTop: false }), p.petti);
  if (p.belt != null) { K.add('hips', bandOn(S, y1 - 0.045, y1 - 0.008, 0.008), p.belt); K.add('hips', shapeOn(S, 0, y1 - 0.027, 0.022, 'square', 0.015), 5, 0); }
  else K.add('hips', bandOn(S, y1 - 0.035, y1, 0.006), p.waist ?? 0);
  if (p.bowBack != null) bowAt(K, 'hips', S(Math.PI, y1 - 0.03, 0.045), 0.085, p.bowBack, true);
  if (p.bowFront != null) bowAt(K, 'hips', S(0.5, y1 - 0.025, 0.03), 0.04, p.bowFront, true);
  if (p.apron != null) {
    const Sa = surfOf(last.concat(S.rings).sort((a, b) => a.y - b.y));
    K.add('hips', stripOn(Sa, -0.6, 0.6, lerp(y1, y0, 0.72), y1 - 0.03, 0.012, 8, 6), p.apron);
  }
  if (p.buttons) for (let i = 0; i < p.buttons; i++) K.add('hips', button(S, 0, y1 - 0.06 - i * 0.055, 0.014, 0.006), p.btnSlot ?? 5, 0);
  if (p.pocket != null) for (const s of [1, -1]) K.add('hips', stripOn(S, s * 0.4, s * 0.85, y1 - 0.15, y1 - 0.055, 0.007), p.pocket);
  if (p.bib != null) bib(K, p.bib, y1);
}

// one-piece: a fitted top that continues into a skirt (or a long shirt when there is no skirt part)
export function dress(K, p = {}, ctx = {}) {
  if (!p.skirt) return shirt(K, { fit: 0.2, len: 0.9, flare: 0.4, ...p.top }, ctx);
  const keep = K.as;
  K.as = (p.top && p.top.as) || keep;
  shirt(K, { fit: 0.05, hemY: 0.17, ...p.top }, ctx);
  K.as = p.skirt.as || keep;
  skirt(K, { rise: 0.24, ...p.skirt });
  K.as = keep;
}

export function shoe(K, p = {}) {
  const d = K.d, r = d.limbR * 1.22;
  const bw = r * 1.25 * (p.w ?? 1), bh = d.footH * 0.95 * (p.h ?? 1), bl = r * 1.95 * (p.l ?? 1), toe = p.toe || 0;
  const fy = -d.legLen - d.footH * 0.25, floor = fy - d.footH * 0.95 * 0.72, cz = r * 0.62;
  const sole = p.sole || 0, heel = p.heel || 0;
  K.lift = Math.max(K.lift || 0, sole + heel * 0.6, p.teeth || 0);
  const top = (zr) => fy + bh * Math.sqrt(Math.max(0, 1 - zr * zr)) * 0.96;
  K.both('leg', (bone, side) => {
    const body = (sx, sy, sz, zoff = 0) => blob(bw * sx, bh * sy, bl * sz, [0, fy, cz + zoff], null, 14, 9, (x, y, z) => [x * (1 - (0.14 + toe * 0.45) * Math.max(0, z)), Math.max(y, -0.72), z * (1 + toe * 0.22 * Math.max(0, z))]);
    const slab = (th, grow, slot, yTop = floor + 0.014) => K.add(bone, loft([{ y: floor - th, rx: bw * grow, rz: bl * grow * 0.98, z: cz, n: 2.5 }, { y: yTop, rx: bw * grow, rz: bl * grow * 0.98, z: cz, n: 2.5 }], 18), slot, 0.002);
    const arch = (zr, wide, slot, lift = 0.006) => K.add(bone, sweep([[-bw * 0.98, fy - bh * 0.3, cz + zr * bl], [-bw * 0.7, top(zr) - bh * 0.25 + lift, cz + zr * bl], [0, top(zr) + lift, cz + zr * bl], [bw * 0.7, top(zr) - bh * 0.25 + lift, cz + zr * bl], [bw * 0.98, fy - bh * 0.3, cz + zr * bl]], () => wide, 12, 6), slot, 0);
    const thong = (slot) => { for (const s of [1, -1]) K.add(bone, sweep([[0, fy + bh * 0.55, cz + bl * 0.72], [s * bw * 0.5, fy + bh * 0.7, cz + bl * 0.25], [s * bw * 0.98, fy - bh * 0.1, cz - bl * 0.1]], () => 0.014, 10, 6), slot, 0); };
    const o = p.open;
    if (!o) K.add(bone, body(1, 1, 1), 0, 0.002);
    else if (o === 'sandal') { slab(Math.max(sole, 0.012), 1.04, p.soleSlot ?? 4); arch(0.5, 0.02, 0); arch(-0.05, 0.016, 0); K.add(bone, tube([{ y: -d.legLen - 0.012, rx: r * 1.02 }, { y: -d.legLen + 0.02, rx: r * 1.02 }], 12, { lip: 0.01 }), 0, 0); }
    else if (o === 'slide') { slab(Math.max(sole, 0.014), 1.04, p.soleSlot ?? 4); K.add(bone, body(1.04, 1.04, 0.55, bl * 0.3), 0, 0.002); }
    else if (o === 'flip') { slab(Math.max(sole, 0.012), 1.05, p.soleSlot ?? 1); thong(0); }
    else if (o === 'geta') {
      const th = p.teeth || 0.03;
      K.add(bone, loft([{ y: floor - 0.004, rx: bw * 1.05, rz: bl * 1.02, z: cz, n: 5 }, { y: floor + 0.02, rx: bw * 1.05, rz: bl * 1.02, z: cz, n: 5 }], 16), p.soleSlot ?? 4, 0.002);
      for (const zz of [0.42, -0.42]) K.add(bone, loft([{ y: floor - th, rx: bw * 0.98, rz: bl * 0.13, z: cz + zz * bl, n: 6 }, { y: floor, rx: bw * 0.98, rz: bl * 0.13, z: cz + zz * bl, n: 6 }], 12), p.soleSlot ?? 4, 0.001);
      thong(0);
    }
    if (!o && sole) slab(sole, 1.06, p.soleSlot ?? 3);
    if (heel) K.add(bone, loft([{ y: floor - heel - sole, rx: bw * 0.42, rz: bw * 0.42, z: cz - bl * 0.6, n: 3 }, { y: floor + 0.01, rx: bw * 0.6, rz: bw * 0.55, z: cz - bl * 0.58, n: 3 }], 12), p.soleSlot ?? 0, 0.001);
    if (heel && !sole) K.add(bone, loft([{ y: floor - heel * 0.6, rx: bw * 0.8, rz: bl * 0.36, z: cz + bl * 0.5, n: 2.4 }, { y: floor + 0.01, rx: bw * 0.85, rz: bl * 0.4, z: cz + bl * 0.5, n: 2.4 }], 12), p.soleSlot ?? 0, 0.001);
    if (p.cap != null) K.add(bone, blob(bw * 0.86, bh * 0.74, bl * 0.4, [0, fy - bh * 0.06, cz + bl * (0.66 + toe * 0.1)], null, 12, 8, (x, y, z) => [x, Math.max(y, -0.7), z]), p.cap, 0.001);
    if (p.shaft) {
      const hgt = d.legLen * p.shaft, sw = r * (p.shaftW ?? 1.2), n = 5, sr = [];
      for (let i = 0; i <= n; i++) { const t = i / n; sr.push({ y: -d.legLen - 0.02 + (hgt + 0.02) * t, rx: sw * (1 + (p.shaftFlare || 0) * t) }); }
      K.add(bone, tube(sr, 12, { lipBot: false }), 0);
      const tp = sr[n];
      if (p.fur != null) K.add(bone, sweep(ringPts(tp.rx, tp.y, tp.rx, 8), () => 0.03, 16, 7, { closed: true }), p.fur, 0.006);
      if (p.fold != null) K.add(bone, tube([{ y: tp.y - 0.05, rx: tp.rx + 0.012 }, { y: tp.y + 0.004, rx: tp.rx + 0.012 }], 12, { lip: 0.016 }), p.fold);
    }
    if (p.lace) for (let i = 0; i < p.lace; i++) { const zr = 0.12 + i * 0.17; K.add(bone, blob(bw * 0.42, 0.007, 0.011, [0, top(zr) + 0.003, cz + zr * bl], null, 6, 4), p.laceSlot ?? 3, 0); }
    if (p.strap) for (let i = 0; i < p.strap; i++) arch(0.05 + i * 0.3, 0.014, p.strapSlot ?? 0);
    if (p.stripe != null) for (let i = 0; i < 2; i++) K.add(bone, blob(0.008, bh * 0.5, 0.014, [side * bw * 0.97, fy + bh * 0.05, cz + (i * 0.22 - 0.05) * bl], [0.5, 0, 0], 6, 4), p.stripe, 0);
    if (p.claws != null) for (let i = -1; i <= 1; i++) K.add(bone, blob(0.02, 0.022, 0.035, [i * bw * 0.55, fy - bh * 0.3, cz + bl * (1.02 - Math.abs(i) * 0.08)], null, 6, 5), p.claws, 0);
    if (p.wheels != null) for (const zz of [0.55, -0.45]) for (const xx of [1, -1]) K.add(bone, blob(0.014, 0.024, 0.024, [xx * bw * 0.6, floor - sole - 0.012, cz + zz * bl], null, 8, 6), p.wheels, 0);
    if (p.pom != null) K.add(bone, blob(0.03, 0.03, 0.03, [0, top(0.45) + 0.016, cz + bl * 0.45], null, 8, 6), p.pom, 0.005);
    if (p.ribbon != null) bowAt(K, bone, [0, top(0.5) + 0.01, cz + bl * 0.5], 0.028, p.ribbon);
    if (p.wing != null) K.add(bone, blob(0.008, 0.035, 0.055, [side * r * 1.25, -d.legLen + 0.03, -0.03], [-0.6, 0, 0], 8, 5), p.wing, 0);
  });
}

export function sock(K, p = {}) {
  const d = K.d, r = d.limbR * 1.22, len = p.len ?? 0.3;
  const fy = -d.legLen - d.footH * 0.3;
  K.both('leg', (bone, side) => {
    const yTop = -d.legLen * (1 - Math.min(len, 1.04)), yBot = -d.legLen - 0.015;
    const N = Math.max(3, Math.round(len * 9)), rings = [];
    const legR = (y) => lerp(r, r * 0.9, clamp(-y / d.legLen, 0, 1));
    for (let i = 0; i <= N; i++) {
      const t = i / N, y = lerp(yBot, yTop, t);
      let rad = legR(y) * 1.075 + 0.002;
      if (p.loose) rad *= 1 + p.loose * (0.1 + 0.07 * Math.sin(t * Math.PI * 7)) * (1 - t * 0.3);
      if (p.warm) rad *= 1 + p.warm * (1 - t) * 0.5 + 0.08;
      rings.push({ y, rx: rad });
    }
    K.add(bone, tube(rings, 12, { lipBot: false }), 0, 0.002);
    if (!p.nofoot) K.add(bone, blob(r * 1.17, d.footH * 0.86, r * 1.74, [0, fy, r * 0.52], null, 12, 8, (x, y, z) => [x * (1 - 0.14 * Math.max(0, z)), Math.max(y, -0.74), z]), 0, 0.002);
    const tp = rings[N];
    if (p.band != null) for (let i = 0; i < (p.bandN || 1); i++) K.add(bone, tube([{ y: tp.y - 0.03 - i * 0.045, rx: tp.rx + 0.004 }, { y: tp.y - 0.006 - i * 0.045, rx: tp.rx + 0.004 }], 12, { lip: 0.008 }), p.band, 0);
    if (p.frill != null) K.add(bone, tube([{ y: tp.y - 0.012, rx: tp.rx + 0.003 }, { y: tp.y + 0.028, rx: tp.rx * 1.3, mod: (a) => 1 + 0.06 * Math.sin(a * 8) }], 16, { lipBot: false }), p.frill, 0.002);
    if (p.bow != null) bowAt(K, bone, [side * tp.rx * 1.05, tp.y - 0.02, 0], 0.022, p.bow);
    if (p.mark != null) K.add(bone, shapeOn(surfOf(rings), side * Math.PI / 2, lerp(yBot, yTop, 0.75), 0.02, p.markShape || 'star', 0.006), p.mark, 0);
  });
  if (len > 1) K.add('hips', tube(shellRings(d, -0.1, d.torsoLen * 0.13, 1.035), 20, { lipBot: false }), 0, 0.002);
}

Object.assign(TPL, { shirt, outer, pants, skirt, dress, shoe, sock });
export { bowAt, ringPts, sleeves };
