// Procedural geometry toolkit. Every 3D shape in the game is built from these helpers.
import * as THREE from '../three.js';
import { noise3 } from '../core/rng.js';

// Raw vertex/index accumulator.
export class Geo {
  constructor() { this.p = []; this.i = []; this.uv = null; }
  v(x, y, z) { this.p.push(x, y, z); return this.p.length / 3 - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  get count() { return this.p.length / 3; }

  // rows x cols grid of points; fn(r, c) -> [x, y, z].
  // wrap: last column connects back to the first (shared vertices, no seam).
  // flip: reverse winding.
  grid(rows, cols, fn, { wrap = false, flip = false } = {}) {
    const base = this.count;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const q = fn(r, c);
        this.p.push(q[0], q[1], q[2]);
      }
    }
    const cc = wrap ? cols : cols - 1;
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cc; c++) {
        const c1 = (c + 1) % cols;
        const a = base + r * cols + c, b = base + r * cols + c1;
        const d = base + (r + 1) * cols + c, e = base + (r + 1) * cols + c1;
        if (flip) { this.i.push(a, b, d, b, e, d); } else { this.i.push(a, d, b, b, d, e); }
      }
    }
    return base;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    if (this.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.i);
    g.computeVertexNormals();
    return g;
  }
}

// Tube around the Y axis through a list of rings {y, rx, rz, x, z, n}.
// n = superellipse exponent (2 = ellipse, bigger = boxier).
// Rings must be listed bottom -> top. Ends are closed with fans unless open.
export function loft(rings, seg = 16, { capTop = true, capBot = true, into = null } = {}) {
  const g = into || new Geo();
  const base = g.grid(rings.length, seg, (r, c) => {
    const k = rings[r];
    const a = (c / seg) * Math.PI * 2;
    let cx = Math.cos(a), sz = Math.sin(a);
    const n = k.n || 2;
    if (n !== 2) {
      const e = 2 / n;
      cx = Math.sign(cx) * Math.pow(Math.abs(cx), e);
      sz = Math.sign(sz) * Math.pow(Math.abs(sz), e);
    }
    return [(k.x || 0) + k.rx * cx, k.y, (k.z || 0) + (k.rz ?? k.rx) * sz];
  }, { wrap: true });
  if (capBot) {
    const k = rings[0];
    const c = g.v(k.x || 0, k.y, k.z || 0);
    for (let s = 0; s < seg; s++) g.tri(c, base + s, base + ((s + 1) % seg));
  }
  if (capTop) {
    const r = rings.length - 1, k = rings[r];
    const c = g.v(k.x || 0, k.y, k.z || 0);
    for (let s = 0; s < seg; s++) g.tri(c, base + r * seg + ((s + 1) % seg), base + r * seg + s);
  }
  return into ? g : g.build();
}

// Rounded capsule-like limb along -Y from the origin: length L, radius r0 (top) -> r1 (bottom).
export function limbRings(L, r0, r1, { rz0 = r0, rz1 = r1, roundTop = true, roundBot = true } = {}) {
  const rings = [];
  const cap = (y, rx, rz, dir, n = 3) => {
    const out = [];
    for (let i = 1; i <= n; i++) {
      const a = (i / (n + 0.6)) * Math.PI * 0.5;
      out.push({ y: y + dir * Math.sin(a) * Math.min(rx, rz) * 0.9, rx: rx * Math.cos(a), rz: rz * Math.cos(a) });
    }
    return out;
  };
  const bot = roundBot ? cap(-L, r1, rz1, -1).reverse() : [];
  rings.push(...bot);
  rings.push({ y: -L, rx: r1, rz: rz1 });
  rings.push({ y: -L * 0.5, rx: (r0 + r1) * 0.5, rz: (rz0 + rz1) * 0.5 });
  rings.push({ y: 0, rx: r0, rz: rz0 });
  if (roundTop) rings.push(...cap(0, r0, rz0, 1));
  return rings;
}

// Unit sphere with shared vertices (no seam). deform(x, y, z) -> [x, y, z].
export function ball(wseg = 20, hseg = 14, deform = null, into = null) {
  const g = into || new Geo();
  const top = g.v(0, 0, 0), bot = g.v(0, 0, 0);
  const put = (idx, x, y, z) => {
    const q = deform ? deform(x, y, z) : [x, y, z];
    g.p[idx * 3] = q[0]; g.p[idx * 3 + 1] = q[1]; g.p[idx * 3 + 2] = q[2];
  };
  put(top, 0, 1, 0); put(bot, 0, -1, 0);
  const base = g.count;
  for (let r = 1; r < hseg; r++) {
    const lat = Math.PI / 2 - (r / hseg) * Math.PI;
    const y = Math.sin(lat), rr = Math.cos(lat);
    for (let c = 0; c < wseg; c++) {
      const a = (c / wseg) * Math.PI * 2;
      const idx = g.v(0, 0, 0);
      put(idx, Math.sin(a) * rr, y, Math.cos(a) * rr);
    }
  }
  const rowsN = hseg - 1;
  for (let c = 0; c < wseg; c++) {
    const c1 = (c + 1) % wseg;
    g.tri(top, base + c, base + c1);
    g.tri(bot, base + (rowsN - 1) * wseg + c1, base + (rowsN - 1) * wseg + c);
    for (let r = 0; r < rowsN - 1; r++) {
      const a = base + r * wseg + c, b = base + r * wseg + c1;
      const d = base + (r + 1) * wseg + c, e = base + (r + 1) * wseg + c1;
      g.i.push(a, d, b, b, d, e);
    }
  }
  return into ? g : g.build();
}

// Ellipsoid blob at a position, optional rotation (Euler) - returns BufferGeometry.
export function blob(rx, ry, rz, pos = [0, 0, 0], rot = null, wseg = 14, hseg = 10, deform = null) {
  const geo = ball(wseg, hseg, deform);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  if (rot) q.setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  m.compose(new THREE.Vector3(pos[0], pos[1], pos[2]), q, new THREE.Vector3(rx, ry, rz));
  geo.applyMatrix4(m);
  geo.computeVertexNormals();
  return geo;
}

// Catmull-Rom sampling through 3D points.
function crPoint(pts, t, out) {
  const n = pts.length - 1;
  const f = Math.min(Math.max(t, 0), 1) * n;
  const i = Math.min(Math.floor(f), n - 1);
  const u = f - i;
  const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n)];
  for (let k = 0; k < 3; k++) {
    const a = 2 * p1[k], b = p2[k] - p0[k];
    const c = 2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k];
    const d = -p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k];
    out[k] = 0.5 * (a + b * u + c * u * u + d * u * u * u);
  }
  return out;
}

// Tube swept along a curve through `pts`. radius(t) -> r or [rx, ry] (t in 0..1).
// Both ends are closed. Used for hair strands, tails, braids, glasses rims...
export function sweep(pts, radius, steps = 14, seg = 8, { closed = false, into = null } = {}) {
  const g = into || new Geo();
  const P = [], T = [];
  const tmp = [0, 0, 0], tmp2 = [0, 0, 0];
  const sample = closed
    ? (t, out) => crPointClosed(pts, t, out)
    : (t, out) => crPoint(pts, t, out);
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const p = sample(t, [0, 0, 0]);
    sample(t - 0.002, tmp); sample(t + 0.002, tmp2);
    if (!closed) { if (t - 0.002 < 0) sample(0, tmp); if (t + 0.002 > 1) sample(1, tmp2); }
    const tv = new THREE.Vector3(tmp2[0] - tmp[0], tmp2[1] - tmp[1], tmp2[2] - tmp[2]).normalize();
    P.push(new THREE.Vector3(p[0], p[1], p[2])); T.push(tv);
  }
  // parallel-transport frames
  const N = [], B = [];
  let n0 = new THREE.Vector3(0, 0, 1);
  if (Math.abs(T[0].dot(n0)) > 0.9) n0.set(1, 0, 0);
  n0.sub(T[0].clone().multiplyScalar(n0.dot(T[0]))).normalize();
  N.push(n0); B.push(new THREE.Vector3().crossVectors(T[0], n0));
  for (let s = 1; s <= steps; s++) {
    const n = N[s - 1].clone();
    n.sub(T[s].clone().multiplyScalar(n.dot(T[s])));
    if (n.lengthSq() < 1e-8) n.copy(N[s - 1]); else n.normalize();
    N.push(n); B.push(new THREE.Vector3().crossVectors(T[s], n));
  }
  const rows = closed ? steps : steps + 1;
  const base = g.count;
  for (let s = 0; s < rows; s++) {
    const t = s / steps;
    const r = radius(t);
    const rx = Array.isArray(r) ? r[0] : r, ry = Array.isArray(r) ? r[1] : r;
    for (let c = 0; c < seg; c++) {
      const a = (c / seg) * Math.PI * 2;
      const cx = Math.cos(a) * rx, cy = Math.sin(a) * ry;
      g.v(P[s].x + N[s].x * cx + B[s].x * cy, P[s].y + N[s].y * cx + B[s].y * cy, P[s].z + N[s].z * cx + B[s].z * cy);
    }
  }
  const rr = closed ? rows : rows - 1;
  for (let s = 0; s < rr; s++) {
    const s1 = (s + 1) % rows;
    for (let c = 0; c < seg; c++) {
      const c1 = (c + 1) % seg;
      const a = base + s * seg + c, b = base + s * seg + c1;
      const d = base + s1 * seg + c, e = base + s1 * seg + c1;
      g.i.push(a, b, d, b, e, d);
    }
  }
  if (!closed) {
    const c0 = g.v(P[0].x, P[0].y, P[0].z);
    const c1 = g.v(P[steps].x, P[steps].y, P[steps].z);
    for (let c = 0; c < seg; c++) {
      const n = (c + 1) % seg;
      g.tri(c0, base + n, base + c);
      g.tri(c1, base + steps * seg + c, base + steps * seg + n);
    }
  }
  return into ? g : g.build();
}

function crPointClosed(pts, t, out) {
  const n = pts.length;
  const f = (((t % 1) + 1) % 1) * n;
  const i = Math.floor(f) % n;
  const u = f - Math.floor(f);
  const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
  for (let k = 0; k < 3; k++) {
    const a = 2 * p1[k], b = p2[k] - p0[k];
    const c = 2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k];
    const d = -p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k];
    out[k] = 0.5 * (a + b * u + c * u * u + d * u * u * u);
  }
  return out;
}

// Rounded-end radius profile helper: fat in the middle, closing at both ends.
export function taper(r, { start = 0.25, end = 0.25, tip = 0.02 } = {}) {
  return (t) => {
    let k = 1;
    if (t < start) k = Math.sin((t / start) * Math.PI * 0.5);
    else if (t > 1 - end) k = Math.sin(((1 - t) / end) * Math.PI * 0.5);
    const v = typeof r === 'function' ? r(t) : r;
    const m = 0.15 + 0.85 * k;
    return Array.isArray(v) ? [Math.max(tip, v[0] * m), Math.max(tip, v[1] * m)] : Math.max(tip, v * m);
  };
}

// Merge BufferGeometries: position + normal + index, plus any other float attribute that
// at least one input carries (missing ones are filled with 0, or 1 for `color`).
export function merge(list) {
  const geos = list.filter(Boolean);
  if (!geos.length) return null;
  if (geos.length === 1) { if (!geos[0].attributes.normal) geos[0].computeVertexNormals(); return geos[0]; }
  let vCount = 0, iCount = 0;
  const extra = {};
  for (const g of geos) {
    vCount += g.attributes.position.count; iCount += g.index ? g.index.count : g.attributes.position.count;
    for (const k in g.attributes) if (k !== 'position' && k !== 'normal') extra[k] = g.attributes[k].itemSize;
  }
  const pos = new Float32Array(vCount * 3), nor = new Float32Array(vCount * 3);
  const ext = {};
  for (const k in extra) ext[k] = new Float32Array(vCount * extra[k]).fill(k === 'color' ? 1 : 0);
  const idx = vCount > 65535 ? new Uint32Array(iCount) : new Uint16Array(iCount);
  let vo = 0, io = 0;
  for (const g of geos) {
    if (!g.attributes.normal) g.computeVertexNormals();
    pos.set(g.attributes.position.array, vo * 3);
    nor.set(g.attributes.normal.array, vo * 3);
    for (const k in extra) if (g.attributes[k]) ext[k].set(g.attributes[k].array, vo * extra[k]);
    const n = g.attributes.position.count;
    if (g.index) { const a = g.index.array; for (let k = 0; k < a.length; k++) idx[io++] = a[k] + vo; }
    else { for (let k = 0; k < n; k++) idx[io++] = k + vo; }
    vo += n;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  for (const k in extra) out.setAttribute(k, new THREE.BufferAttribute(ext[k], extra[k]));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

// Hand-made feel: push vertices along their normals with low-frequency noise.
export function jitter(geo, amp = 0.006, freq = 5, seed = 0) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const d = (noise3(x * freq + seed, y * freq + seed * 1.7, z * freq - seed) - 0.5) * 2 * amp;
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// paint a whole geometry with one vertex colour (multiplies the material colour)
export function tint(geo, r, g, b) {
  const n = geo.attributes.position.count;
  const c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { c[i * 3] = r; c[i * 3 + 1] = g; c[i * 3 + 2] = b; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return geo;
}

export function xform(geo, { pos = null, rot = null, scale = null } = {}) {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  if (rot) q.setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  const s = scale == null ? [1, 1, 1] : Array.isArray(scale) ? scale : [scale, scale, scale];
  m.compose(new THREE.Vector3(...(pos || [0, 0, 0])), q, new THREE.Vector3(...s));
  geo.applyMatrix4(m);
  return geo;
}

export function mirrorX(geo) {
  const g = geo.clone();
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, -p.getX(i));
  const idx = g.index.array;
  for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; }
  g.computeVertexNormals();
  return g;
}
