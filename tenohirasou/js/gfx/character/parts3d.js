// 3D clay face parts: ears, nose, glasses.
import { Geo, ball, blob, sweep, taper, merge, tint, xform } from '../geo.js';
import { EARS, NOSES, GLASSES_TYPES } from '../../data/faceparts.js';
import { shapeOf, headAt, DEG, PX_PER_DEG } from './head.js';
import { faceLayout } from './face.js';
import { smooth } from '../../core/rng.js';

// ---------------------------------------------------------------- ears
function earGeo(sh, e, side) {
  const s = e.s;
  const lat = (-7 + (e.y || 0)) * DEG, lon = 93 * DEG * side;
  const P = headAt(sh, lon, lat, 0, [0, 0, 0]);
  const hH = 0.118 * s * (e.round ? 0.86 : 1), dH = 0.078 * s * (e.round ? 1.2 : 1), tH = 0.034 * s;
  const geo = ball(14, 10, (x, y, z) => {
    // local: x = thickness (outward), y = up, z = front/back
    let X = x, Y = y, Z = z;
    if (e.sq) { const k = 1 / Math.max(Math.abs(Y), Math.abs(Z), 0.55); Y *= (k + 1) * 0.5; Z *= (k + 1) * 0.5; }
    if (e.pt && Y > 0) { Z *= 1 - 0.55 * Y * Math.min(1, e.pt); Y += e.pt * 0.75 * Y * Y; Z -= e.pt * 0.3 * Y * Y; }
    if (e.lobe && Y < 0) { Z *= 1 + e.lobe * 0.35 * -Y; Y *= 1 + e.lobe * 0.3; }
    if (!e.lobe && Y < 0) Z *= 1 - 0.25 * -Y;
    // press a dent into the outer face
    const r = Math.hypot(Y * 0.9, Z);
    if (X > 0.1) X -= 0.75 * smooth(0.75, 0.15, r) * X;
    return [X * tH, Y * hH, Z * dH];
  });
  geo.computeVertexNormals();
  const yaw = side * (0.15 + e.out * 0.75);
  xform(geo, { rot: [0, yaw, 0] });
  const push = tH * 0.25 + e.out * 0.02;
  xform(geo, { pos: [P[0] + side * push, P[1], P[2] - dH * 0.25 * e.out] });
  return geo;
}

// ---------------------------------------------------------------- nose
function noseGeo(sh, n, L) {
  const lat = (-L.nose.y / PX_PER_DEG) * DEG;
  const P = headAt(sh, 0, lat, 0, [0, 0, 0]);
  const s = L.nose.s;
  const w = n.w * s * L.nose.ax, h = n.h * s * L.nose.ay, d = n.d * s;
  let geo;
  const parts = [];
  switch (n.k) {
    case 'drop':
      geo = ball(14, 10, (x, y, z) => { const k = 0.5 + 0.5 * smooth(0.9, -0.6, y); return [x * w * k, y * h, z * d * (0.55 + 0.45 * k)]; });
      break;
    case 'bridge':
      geo = ball(14, 12, (x, y, z) => { const k = smooth(1, -0.7, y); return [x * w * (0.55 + 0.45 * k), y * h + h * 0.45, z * d * (0.45 + 0.55 * k)]; });
      break;
    case 'hook':
      geo = ball(14, 12, (x, y, z) => { const k = smooth(1, -0.5, y); const hump = Math.exp(-(((y - 0.15) / 0.45) ** 2)); return [x * w * (0.6 + 0.4 * k), y * h + h * 0.4, z * d * (0.4 + 0.3 * k + 0.4 * hump) - (y < -0.5 ? (y + 0.5) * d * -0.1 : 0)]; });
      break;
    case 'wedge':
      geo = ball(14, 10, (x, y, z) => { const k = 0.2 + 0.8 * smooth(1, -1, y); return [x * w * k, y * h, z * d * (0.3 + 0.7 * k)]; });
      break;
    case 'snub':
      geo = ball(14, 10, (x, y, z) => [x * w, y * h, z * d]);
      xform(geo, { rot: [-0.55, 0, 0] });
      break;
    case 'pig': {
      geo = ball(16, 10, (x, y, z) => [x * w, y * h, Math.min(z, 0.5) * d * 1.3]);
      for (const sx of [-1, 1]) parts.push(tint(blob(w * 0.2, h * 0.3, d * 0.12, [sx * w * 0.36, 0, d * 0.62], null, 8, 6), 0.42, 0.3, 0.3));
      break;
    }
    case 'long':
      geo = ball(12, 12, (x, y, z) => { const k = 0.72 + 0.28 * smooth(1, -0.2, z); return [x * w * k, y * h * k, z * d * 0.5 + d * 0.5]; });
      break;
    default:
      geo = ball(14, 10, (x, y, z) => [x * w, y * h, z * d]);
  }
  geo.computeVertexNormals();
  let out = parts.length ? merge([tint(geo, 1, 1, 1), ...parts]) : geo;
  // sink it into the face, tilt to follow the surface and the user's angle
  xform(out, { pos: [0, 0, -d * (n.k === 'long' ? 0.1 : 0.45)] });
  xform(out, { rot: [-lat * 0.8 - L.nose.rot * 0.9, 0, 0] });
  xform(out, { pos: [P[0], P[1], P[2]] });
  return out;
}

// Ears + nose merged into one skin-coloured geometry (may be null).
export function buildSkinParts(face, { ears = true } = {}) {
  const sh = shapeOf(face.shape);
  const L = faceLayout(face);
  const list = [];
  const e = EARS[face.ear] || EARS[0];
  if (e.s > 0 && ears) { list.push(earGeo(sh, e, 1)); list.push(earGeo(sh, e, -1)); }
  const n = NOSES[face.nose] || NOSES[0];
  if (!n.drawn) list.push(noseGeo(sh, n, L));
  if (!list.length) return null;
  const hasCol = list.some((g) => g.attributes.color);
  if (hasCol) for (const g of list) if (!g.attributes.color) tint(g, 1, 1, 1);
  return merge(list);
}

// ---------------------------------------------------------------- glasses
function lensOutline(t, a) {
  // a: 0..2PI -> [x, y] for the left-of-screen lens before mirroring (outer side = +x)
  const c = Math.cos(a), s = Math.sin(a);
  if (t.shape === 'heart') {
    const x = 16 * Math.pow(Math.sin(a), 3) / 16;
    const y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 + 0.15;
    return [x * t.w, y * t.h];
  }
  if (t.shape === 'star') {
    const k = (a / (Math.PI * 2)) * 10, i = Math.floor(k), f = k - i;
    const r0 = i % 2 ? 0.52 : 1, r1 = i % 2 ? 1 : 0.52;
    const r = r0 + (r1 - r0) * f;
    const b = a + Math.PI / 2;
    return [Math.cos(b) * r * t.w, Math.sin(b) * r * t.h];
  }
  const e = 2 / (t.n2 || 2);
  let x = Math.sign(c) * Math.pow(Math.abs(c), e) * t.w;
  let y = Math.sign(s) * Math.pow(Math.abs(s), e) * t.h;
  if (t.trap) x *= 1 + t.trap * (y / t.h) * 0.5;
  if (t.skew && x > 0) y += t.skew * t.h * (x / t.w) ** 2 * (y > 0 ? 1 : 0.35);
  if (t.drop && y < 0) { y *= 1 + t.drop * 0.5; x *= 1 - t.drop * 0.25 * (-y / t.h) * (x < 0 ? 1 : 0.2); }
  return [x, y];
}

// Returns { rim, lens, tint, opacity } geometries in head space, or null.
// `type` may be an index into GLASSES_TYPES or a type object (worn eyewear).
export function buildGlasses(face, type = face.glasses) {
  const t = typeof type === 'object' ? type : GLASSES_TYPES[type];
  if (!t || !t.w) return null;
  const sh = shapeOf(face.shape);
  const L = faceLayout(face);
  const latE = (-L.eye.y / PX_PER_DEG) * DEG, lonE = (L.eye.x / PX_PER_DEG) * DEG;
  const S = headAt(sh, lonE, latE, 0, [0, 0, 0]);
  const C = headAt(sh, 0, latE, 0, [0, 0, 0]);
  const cx = Math.max(S[0], t.w + 0.022), cy = S[1] + 0.004;
  const zf = Math.max(C[2] + 0.035, S[2] + 0.075);
  const rims = [], lens = new Geo();
  const sides = t.mono ? [-1] : [1, -1];
  const zAt = (x) => zf - Math.max(0, Math.abs(x) - cx * 0.4) * 0.22;
  for (const side of sides) {
    const K = 44, ring = [];
    for (let i = 0; i < K; i++) {
      const [x, y] = lensOutline(t, (i / K) * Math.PI * 2);
      const X = side * (cx + x);
      ring.push([X, cy + y, zAt(X)]);
    }
    if (!t.rimless) {
      if (t.half) {
        const top = ring.slice(0, K / 2 + 1);
        rims.push(sweep(top, taper(t.r, { start: 0.06, end: 0.06 }), 30, 6));
      } else {
        rims.push(sweep(ring, () => t.r, K, 6, { closed: true }));
      }
    }
    const c = lens.v(side * cx, cy, zAt(side * cx) - 0.002);
    const base = lens.count;
    for (const p of ring) lens.v(p[0], p[1], p[2] - 0.002);
    for (let i = 0; i < K; i++) {
      const a = base + i, b = base + ((i + 1) % K);
      if (side > 0) lens.tri(c, a, b); else lens.tri(c, b, a);
    }
    if (t.swirl) {
      const pts = [];
      for (let i = 0; i <= 30; i++) { const u = i / 30, a = u * Math.PI * 5; const X = side * cx + Math.cos(a) * u * t.w * 0.78; pts.push([X, cy + Math.sin(a) * u * t.h * 0.78, zAt(X) + 0.004]); }
      rims.push(sweep(pts, () => 0.0045, 60, 5));
    }
    if (!t.mono && !t.strap) {
      // temple arm back to the ear
      const E = headAt(sh, 96 * DEG * side, (-2) * DEG, 0.012, [0, 0, 0]);
      const o = ring[0];
      const midX = side * Math.max(Math.abs(o[0]), Math.abs(E[0])) * 1.02;
      rims.push(sweep([[o[0], o[1], o[2]], [midX, cy + 0.004, o[2] * 0.45], [E[0], E[1] + 0.03, E[2]]], taper(Math.max(t.r * 0.8, 0.006), { start: 0.05, end: 0.1 }), 12, 5));
    }
  }
  if (t.strap) {
    // elastic band right round the head
    const pts = [];
    for (let i = 0; i < 16; i++) { const lon = (i / 16) * Math.PI * 2; pts.push(headAt(sh, lon, latE + 2 * DEG, Math.abs(Math.sin(lon / 2)) < 0.42 ? 0.05 : 0.045, [0, 0, 0])); }
    rims.push(sweep(pts, () => [t.strap, 0.008], 40, 6, { closed: true }));
  }
  if (t.cord === 0) { /* a patch with no cord */ }
  else if (!t.mono) {
    const inner = cx - t.w * (t.trap ? 1 - t.trap * 0.2 : 1);
    const y = cy + t.h * 0.28;
    rims.push(sweep([[-inner, y, zAt(inner)], [0, y + 0.018, zf + 0.012], [inner, y, zAt(inner)]], taper(Math.max(t.r * 0.9, 0.006), { start: 0.1, end: 0.1 }), 10, 5));
  } else {
    // little cord hanging from the monocle
    const o = [-(cx + t.w), cy - t.h * 0.3, zAt(cx + t.w)];
    rims.push(sweep([o, [o[0] - 0.03, o[1] - 0.16, o[2] - 0.03], [o[0] - 0.01, o[1] - 0.34, o[2] - 0.08]], () => 0.004, 14, 4));
  }
  return { rim: merge(rims), lens: lens.build(), tint: t.tint || '#cfe6ee', opacity: t.lens ?? 0.12 };
}
