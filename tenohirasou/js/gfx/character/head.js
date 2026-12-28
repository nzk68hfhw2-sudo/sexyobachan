// Head surface: one function describes every head shape. Hair, ears, nose and glasses
// all ask this function where the surface is, so they always fit whatever shape is chosen.
import * as THREE from '../../three.js';
import { HEAD_SHAPES } from '../../data/faceparts.js';
import { clamp, smooth } from '../../core/rng.js';

export const HEAD_R = 0.5;
export const DEG = Math.PI / 180;
// Face texture covers +-LON_MAX / +-LAT_MAX around the front of the head.
export const LON_MAX = 128 * DEG;
export const LAT_MAX = 102.4 * DEG;
export const FACE_W = 640, FACE_H = 512;
export const PX_PER_DEG = FACE_W / 256; // 2.5

export function shapeOf(index) { return HEAD_SHAPES[clamp(index | 0, 0, HEAD_SHAPES.length - 1)]; }

// direction (unit vector) -> surface point, written into `out` (array of 3)
export function headPoint(sh, dx, dy, dz, out = [0, 0, 0]) {
  const t = clamp(-dy, 0, 1);
  let x = dx, y = dy, z = dz;
  const narrow = 1 - (1 - sh.jaw) * smooth(0.05, 0.95, t) - sh.pt * 0.32 * smooth(0.45, 1, t);
  const g = Math.exp(-(((t - 0.6) / 0.3) ** 2));
  const side = Math.abs(dx);
  x *= narrow * (1 + sh.sqr * 0.5 * g * side);
  z *= 1 - (1 - narrow) * 0.55;
  // square jaws also push the bottom outward a little
  if (sh.sqr > 0 && dy < 0) y *= 1 + sh.sqr * 0.12 * g * (1 - side * 0.5);
  x *= 1 + sh.cheek * Math.exp(-(((dy + 0.32) / 0.3) ** 2)) * (0.4 + 0.6 * side);
  x *= 1 + sh.temple * smooth(0, 0.85, dy);
  y = y >= 0 ? y * sh.top : y * sh.chin;
  // slightly flattened face so features sit well
  if (dz > 0) z *= 1 - 0.05 * dz;
  out[0] = x * sh.w * HEAD_R;
  out[1] = y * sh.h * HEAD_R;
  out[2] = z * sh.d * HEAD_R;
  return out;
}

export function dirFromLonLat(lon, lat, out = [0, 0, 0]) {
  const c = Math.cos(lat);
  out[0] = Math.sin(lon) * c; out[1] = Math.sin(lat); out[2] = Math.cos(lon) * c;
  return out;
}

// surface point for lon/lat in radians, pushed out by `lift`
export function headAt(sh, lon, lat, lift = 0, out = [0, 0, 0]) {
  const d = dirFromLonLat(lon, lat, _d);
  headPoint(sh, d[0], d[1], d[2], out);
  if (lift) { out[0] += d[0] * lift; out[1] += d[1] * lift; out[2] += d[2] * lift; }
  return out;
}
const _d = [0, 0, 0];

// approximate outward normal at lon/lat (finite differences)
export function headNormal(sh, lon, lat) {
  const e = 0.03;
  const a = headAt(sh, lon - e, lat, 0, [0, 0, 0]), b = headAt(sh, lon + e, lat, 0, [0, 0, 0]);
  const c = headAt(sh, lon, lat - e, 0, [0, 0, 0]), d = headAt(sh, lon, lat + e, 0, [0, 0, 0]);
  const u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const v = new THREE.Vector3(d[0] - c[0], d[1] - c[1], d[2] - c[2]);
  return u.cross(v).normalize();
}

// lowest point of the head (for seating it on the neck)
export function headBottom(sh) { return headPoint(sh, 0, -1, 0)[1]; }
export function headTop(sh) { return headPoint(sh, 0, 1, 0)[1]; }

// canvas design px (relative to face centre, y down) -> lon/lat radians
export function pxToLonLat(px, py) { return [(px / PX_PER_DEG) * DEG, (-py / PX_PER_DEG) * DEG]; }

const _cache = new Map();

// Head mesh geometry with face UVs. Cached per shape/detail.
export function headGeometry(shapeIndex, detail = 1) {
  const key = shapeIndex + ':' + detail;
  if (_cache.has(key)) return _cache.get(key);
  const sh = shapeOf(shapeIndex);
  const N = detail ? 48 : 24, M = detail ? 32 : 16;
  const pos = [], uv = [], idx = [];
  const p = [0, 0, 0];
  for (let j = 0; j <= M; j++) {
    const lat = Math.PI / 2 - (j / M) * Math.PI;
    for (let i = 0; i <= N; i++) {
      const lon = -Math.PI + (i / N) * Math.PI * 2;
      headAt(sh, lon, lat, 0, p);
      pos.push(p[0], p[1], p[2]);
      uv.push(0.5 + lon / (2 * LON_MAX), 0.5 + lat / (2 * LAT_MAX));
    }
  }
  const W = N + 1;
  for (let j = 0; j < M; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
      if (j > 0) idx.push(a, c, b);
      if (j < M - 1) idx.push(b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // stitch normals across the back seam and at the poles
  const n = g.attributes.normal;
  for (let j = 0; j <= M; j++) {
    const a = j * W, b = j * W + N;
    const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b);
    const l = Math.hypot(x, y, z) || 1;
    n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);
  }
  for (let i = 0; i <= N; i++) { n.setXYZ(i, 0, 1, 0); n.setXYZ(M * W + i, 0, -1, 0); }
  _cache.set(key, g);
  return g;
}
