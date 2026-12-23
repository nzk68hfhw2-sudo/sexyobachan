// ---------------------------------------------------------------------------
// Procedural 3D models for toppings, sprinkle grains, mix-in bits and the
// hand tools (shakers / bottles / jars). No external assets.
// Scale reference: one scoop of ice cream has radius 0.085.
// ---------------------------------------------------------------------------
import * as THREE from 'three';
import { TOPPINGS, MIXINS, RIBBONS, BASES, VESSELS, byId, mixinById } from './data.js';
import { TAU, noise3, fbm3, RNG, lerp, clamp, smooth, mixHex } from './util.js';

const V3 = THREE.Vector3;
const _c = new THREE.Color(), _c2 = new THREE.Color();
const _v = new V3(), _s = new V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const UP = new V3(0, 1, 0);
const FONT = '"Hiragino Maru Gothic ProN","Hiragino Sans","Arial Rounded MT Bold","Yu Gothic",sans-serif';

// ---- caches ---------------------------------------------------------------
const _mats = {}, _geos = {}, _tpl = {}, _grain = {};
function G(k, f) { return _geos[k] || (_geos[k] = f()); }
function MAT(k) {
  if (_mats[k]) return _mats[k];
  let m;
  switch (k) {
    case 'matte': m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }); break;
    case 'matteD': m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }); break;
    case 'paper': m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, flatShading: true }); break;
    case 'semi': m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }); break;
    case 'wet': m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.26 }); break;
    case 'wetD': m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, side: THREE.DoubleSide }); break;
    case 'gloss': m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 }); break;
    case 'metal': m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 1 }); break;
    case 'glass': m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.06, transparent: true, opacity: 0.26, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.05 }); break;
    case 'flame': m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); break;
    // grain (InstancedMesh) materials: white, tinted per instance
    case 'g_matte': m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 }); break;
    case 'g_matteD': m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide }); break;
    case 'g_semi': m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }); break;
    case 'g_gloss': m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 }); break;
    case 'g_vc': m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, vertexColors: true }); break;
    case 'g_flat': m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, flatShading: true }); break;
    default: m = new THREE.MeshStandardMaterial({ color: 0xff00ff });
  }
  return (_mats[k] = m);
}
function texMat(k, f) { return _mats[k] || (_mats[k] = f()); }

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
const css = (hex) => '#' + ('000000' + (hex >>> 0).toString(16)).slice(-6);

// ---- geometry helpers ------------------------------------------------------
function xf(p, r, s) {
  const m = new THREE.Matrix4();
  _q.setFromEuler(_e.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0));
  if (s == null) _s.set(1, 1, 1); else if (typeof s === 'number') _s.set(s, s, s); else _s.set(s[0], s[1], s[2]);
  return m.compose(_v.set(p ? p[0] : 0, p ? p[1] : 0, p ? p[2] : 0), _q, _s);
}
function alignY(a, b) { // matrix that puts a unit-Y segment's centre between a and b
  const A = new V3(a[0], a[1], a[2]), B = new V3(b[0], b[1], b[2]);
  const d = B.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  return { m: new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new V3(1, 1, 1)), len };
}

// merge [{g, m, c}] into one indexed geometry with position/normal/color
function mergeParts(parts) {
  let nv = 0, ni = 0;
  for (const p of parts) { if (!p.g.attributes.normal) p.g.computeVertexNormals(); nv += p.g.attributes.position.count; ni += p.g.index ? p.g.index.count : p.g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const nm = new THREE.Matrix3();
  let vo = 0, io = 0;
  for (const p of parts) {
    const P = p.g.attributes.position, N = p.g.attributes.normal, C = p.g.attributes.color;
    if (p.m) nm.getNormalMatrix(p.m);
    _c.set(p.c == null ? 0xffffff : p.c);
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i); if (p.m) _v.applyMatrix4(p.m);
      pos[(vo + i) * 3] = _v.x; pos[(vo + i) * 3 + 1] = _v.y; pos[(vo + i) * 3 + 2] = _v.z;
      _v.fromBufferAttribute(N, i); if (p.m) _v.applyMatrix3(nm).normalize();
      nor[(vo + i) * 3] = _v.x; nor[(vo + i) * 3 + 1] = _v.y; nor[(vo + i) * 3 + 2] = _v.z;
      if (C) { col[(vo + i) * 3] = C.getX(i) * _c.r; col[(vo + i) * 3 + 1] = C.getY(i) * _c.g; col[(vo + i) * 3 + 2] = C.getZ(i) * _c.b; }
      else { col[(vo + i) * 3] = _c.r; col[(vo + i) * 3 + 1] = _c.g; col[(vo + i) * 3 + 2] = _c.b; }
    }
    if (p.g.index) { const I = p.g.index; for (let i = 0; i < I.count; i++) idx[io++] = I.getX(i) + vo; }
    else for (let i = 0; i < P.count; i++) idx[io++] = vo + i;
    vo += P.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

// Collects parts per material and bakes them into one mesh per material.
class Kit {
  constructor() { this.b = {}; }
  add(mat, g, p, r, s, c) { (this.b[mat] || (this.b[mat] = [])).push({ g, m: xf(p, r, s), c }); return this; }
  addM(mat, g, m, c) { (this.b[mat] || (this.b[mat] = [])).push({ g, m, c }); return this; }
  cap(mat, a, b, r, c, capSeg = 1, radial = 6) { // capsule between two points
    const al = alignY(a, b);
    return this.addM(mat, new THREE.CapsuleGeometry(r, al.len, capSeg, radial), al.m, c);
  }
  into(group) {
    for (const k in this.b) { const m = new THREE.Mesh(mergeParts(this.b[k]), MAT(k)); m.castShadow = true; group.add(m); }
    return group;
  }
}

function smoothNormals(g) { // vertex normals, welded across coincident positions (hides seams / facets)
  g.computeVertexNormals();
  const P = g.attributes.position, N = g.attributes.normal, map = new Map();
  for (let i = 0; i < P.count; i++) {
    const k = Math.round(P.getX(i) * 2e5) + '_' + Math.round(P.getY(i) * 2e5) + '_' + Math.round(P.getZ(i) * 2e5);
    let a = map.get(k); if (!a) { a = [0, 0, 0, []]; map.set(k, a); }
    a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); a[3].push(i);
  }
  map.forEach((a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; for (const i of a[3]) N.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); });
  return g;
}
function jitter(g, amp, freq, seed = 0, smoothIt = true) { // noise displacement along normals (position based => seams stay closed)
  if (!g.attributes.normal) g.computeVertexNormals();
  const P = g.attributes.position, N = g.attributes.normal;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    const n = (noise3(x * freq + seed * 7.1, y * freq + seed * 3.3, z * freq + seed) * 2 - 1) * amp;
    P.setXYZ(i, x + N.getX(i) * n, y + N.getY(i) * n, z + N.getZ(i) * n);
  }
  if (smoothIt) smoothNormals(g); else g.computeVertexNormals();
  return g;
}
function lathe(pts, seg = 16) { return new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(Math.max(0, p[0]), p[1])), seg); }
function roundedCylPts(r, h, cr, arc = 4, y0 = 0) {
  const pts = [[0, y0]];
  for (let i = 0; i <= arc; i++) { const a = -Math.PI / 2 + (i / arc) * (Math.PI / 2); pts.push([r - cr + Math.cos(a) * cr, y0 + cr + Math.sin(a) * cr]); }
  for (let i = 0; i <= arc; i++) { const a = (i / arc) * (Math.PI / 2); pts.push([r - cr + Math.cos(a) * cr, y0 + h - cr + Math.sin(a) * cr]); }
  pts.push([0, y0 + h]);
  return pts;
}
function roundedCyl(r, h, cr, seg = 14, arc = 4) { return lathe(roundedCylPts(r, h, cr, arc), seg); }

// Tube swept along points with a radius function. Options: cross(a,t), twist, up (fixed-up frame), sx/sz, color(t), cap
function sweep(pts, rFn, radial = 8, o = {}) {
  const n = pts.length, pos = [], idx = [], col = o.color ? [] : null;
  const T = new V3(), N = new V3(), B = new V3(), P = new V3();
  T.subVectors(pts[1], pts[0]).normalize();
  if (o.up) N.copy(o.up); else { N.set(1, 0, 0); if (Math.abs(T.x) > 0.9) N.set(0, 0, 1); }
  N.addScaledVector(T, -N.dot(T)).normalize();
  const sx = o.sx || 1, sz = o.sz || 1;
  for (let i = 0; i < n; i++) {
    T.subVectors(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)]).normalize();
    if (o.up) N.copy(o.up);
    N.addScaledVector(T, -N.dot(T)).normalize();
    B.crossVectors(T, N);
    const t = i / (n - 1), r = rFn(t);
    if (col) _c.set(o.color(t));
    for (let j = 0; j < radial; j++) {
      const a0 = (j / radial) * TAU, a = a0 + (o.twist || 0) * t, m = o.cross ? o.cross(a0, t) : 1;
      P.copy(pts[i]).addScaledVector(N, Math.cos(a) * r * m * sx).addScaledVector(B, Math.sin(a) * r * m * sz);
      pos.push(P.x, P.y, P.z); if (col) col.push(_c.r, _c.g, _c.b);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) {
    const a = i * radial + j, b = i * radial + ((j + 1) % radial), c = a + radial, d = b + radial;
    idx.push(a, b, c, b, d, c);
  }
  if (o.cap !== false) {
    let ci = pos.length / 3; pos.push(pts[0].x, pts[0].y, pts[0].z); if (col) { _c.set(o.color(0)); col.push(_c.r, _c.g, _c.b); }
    for (let j = 0; j < radial; j++) idx.push(ci, (j + 1) % radial, j);
    ci++; const e = pts[n - 1], base = (n - 1) * radial; pos.push(e.x, e.y, e.z); if (col) { _c.set(o.color(1)); col.push(_c.r, _c.g, _c.b); }
    for (let j = 0; j < radial; j++) idx.push(ci, base + j, base + ((j + 1) % radial));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function curvePts(list, n) { return new THREE.CatmullRomCurve3(list.map((p) => new V3(p[0], p[1], p[2]))).getPoints(n); }

// Rings stacked along +Y (x=cos a, z=sin a convention), wrapped, outward facing. fn(t, a, i, j) -> [x,y,z]
function ringGrid(rings, radial, fn, o = {}) {
  const pos = [], idx = [], col = o.color ? [] : null;
  for (let i = 0; i < rings; i++) for (let j = 0; j < radial; j++) {
    const t = i / (rings - 1), a = (j / radial) * TAU, p = fn(t, a, i, j);
    pos.push(p[0], p[1], p[2]); if (col) { _c.set(o.color(t, a)); col.push(_c.r, _c.g, _c.b); }
  }
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < radial; j++) {
    const a = i * radial + j, b = i * radial + ((j + 1) % radial), c = a + radial, d = b + radial;
    idx.push(a, c, b, b, c, d);
  }
  const fan = (ring, top) => {
    let x = 0, y = 0, z = 0; const base = ring * radial;
    for (let j = 0; j < radial; j++) { x += pos[(base + j) * 3]; y += pos[(base + j) * 3 + 1]; z += pos[(base + j) * 3 + 2]; }
    const ci = pos.length / 3; pos.push(x / radial, y / radial + (top ? (o.tip || 0) : 0), z / radial);
    if (col) { _c.set(o.color(top ? 1 : 0, 0)); col.push(_c.r, _c.g, _c.b); }
    for (let j = 0; j < radial; j++) { const a = base + j, b = base + ((j + 1) % radial); if (top) idx.push(ci, b, a); else idx.push(ci, a, b); }
  };
  if (o.capBottom !== false) fan(0, false);
  if (o.capTop !== false) fan(rings - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function mesh(g, m) { const o = new THREE.Mesh(g, m); o.castShadow = true; return o; }
function labelTex(text, bg = '#fffaf0', fg = '#7a4a3a', edge = '#ffb3c8') {
  return canvasTex(160, 72, (x, w, h) => {
    x.fillStyle = edge; x.fillRect(0, 0, w, h);
    x.fillStyle = bg; const r = 12; x.beginPath(); x.moveTo(6 + r, 6); x.arcTo(w - 6, 6, w - 6, h - 6, r); x.arcTo(w - 6, h - 6, 6, h - 6, r); x.arcTo(6, h - 6, 6, 6, r); x.arcTo(6, 6, w - 6, 6, r); x.fill();
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    let fs = 30; x.font = 'bold ' + fs + 'px ' + FONT;
    const tw = x.measureText(text).width; if (tw > w - 26) { fs = Math.max(11, Math.floor(fs * (w - 26) / tw)); x.font = 'bold ' + fs + 'px ' + FONT; }
    x.fillText(text, w / 2, h / 2 + 2);
  });
}
function speckTex(colors, seed) {
  return canvasTex(64, 64, (x, w, h) => {
    const r = RNG(seed || 7);
    x.fillStyle = css(mixHex(colors[0], 0x000000, 0.18)); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { x.fillStyle = css(mixHex(r.pick(colors), r.chance(0.5) ? 0xffffff : 0x000000, r.range(0, 0.18))); const s = r.range(2, 6); x.beginPath(); x.ellipse(r() * w, r() * h, s, s * r.range(0.5, 1), r() * 3.14, 0, TAU); x.fill(); }
  }, [3, 1]);
}

// ===========================================================================
// PLACE / STICK toppings (templates are built once, then cloned)
// ===========================================================================
const DEFS = {
  // ---- さくらんぼ -----------------------------------------------------------
  cherry() {
    const g = new THREE.Group(), inner = new THREE.Group(), k = new Kit(), R = 0.017;
    const pts = [];
    for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + (i / 14) * Math.PI, r = R * Math.cos(a); pts.push([r, R * 0.93 + R * 0.93 * Math.sin(a) - 0.0055 * Math.exp(-Math.pow(r / (R * 0.4), 2)) * (a > 0 ? 1 : 0)]); }
    k.add('gloss', lathe(pts, 20), null, null, [1, 1, 0.96], 0xb50f2a);
    k.add('semi', sweep(curvePts([[0, 0.0275, 0], [0.0015, 0.04, 0.001], [0.007, 0.056, 0.003], [0.017, 0.068, 0.003]], 12), (t) => 0.001 + 0.0009 * smooth(0.82, 1, t), 6), null, null, null, 0x6f8a34);
    k.into(inner); inner.rotation.z = 0.16; g.add(inner);
    g.userData = { r: 0.019, h: 0.07 };
    return g;
  },
  // ---- いちご ---------------------------------------------------------------
  ichigo() {
    const g = new THREE.Group(), inner = new THREE.Group(), k = new Kit(), H = 0.04;
    const rad = (t) => 0.0195 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.75);
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([rad(t), t * H]); }
    const body = lathe(pts, 18);
    { const P = body.attributes.position, col = []; for (let i = 0; i < P.count; i++) { const t = P.getY(i) / H; _c.set(mixHex(0xf2a08a, 0xe0182e, smooth(0.0, 0.28, t))); col.push(_c.r, _c.g, _c.b); } body.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
    k.add('gloss', body);
    const seed = new THREE.OctahedronGeometry(1, 0), r = RNG(11);
    for (let i = 0; i < 38; i++) {
      const t = 0.15 + 0.78 * ((i + 0.5) / 38), a = i * 2.39996 + r.range(-0.15, 0.15), rr = rad(t) - 0.0002;
      k.add('semi', seed, [Math.cos(a) * rr, t * H, Math.sin(a) * rr], [0, -a, 0], [0.0005, 0.0011, 0.0008], 0xf2d470);
    }
    // calyx (へた)
    const pos = [], n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + r.range(-0.1, 0.1), w = 0.36, tipR = 0.021 * r.range(0.85, 1.1), tipY = 0.0105 * r.range(0.8, 1.2);
      const c = [0, -0.0008, 0], l = [Math.cos(a - w) * 0.009, 0.0012, Math.sin(a - w) * 0.009], rr = [Math.cos(a + w) * 0.009, 0.0012, Math.sin(a + w) * 0.009];
      const m = [Math.cos(a) * 0.0145, 0.0036, Math.sin(a) * 0.0145], tip = [Math.cos(a) * tipR, tipY, Math.sin(a) * tipR];
      pos.push(...c, ...l, ...m, ...c, ...m, ...rr, ...l, ...tip, ...m, ...m, ...tip, ...rr);
    }
    const cal = new THREE.BufferGeometry(); cal.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cal.computeVertexNormals();
    k.add('matteD', cal, null, null, null, 0x4c9a38);
    k.cap('matteD', [0, -0.001, 0], [0.001, -0.007, 0.001], 0.0011, 0x5a8f30, 1, 5);
    k.into(inner);
    const th = 0.95; inner.rotation.z = th; inner.rotation.y = -0.5; inner.position.set(Math.sin(th) * 0.016, 0.0185 - Math.cos(th) * 0.016, 0);
    g.add(inner); g.userData = { r: 0.024, h: 0.036 };
    return g;
  },
  // ---- クッキー -------------------------------------------------------------
  cookie() {
    const g = new THREE.Group(), inner = new THREE.Group(), k = new Kit(), r = RNG(5);
    const disc = jitter(lathe([[0, 0], [0.012, -0.0002], [0.024, 0], [0.027, 0.0015], [0.028, 0.004], [0.027, 0.0066], [0.023, 0.008], [0.012, 0.0087], [0, 0.0088]], 22), 0.0009, 260, 2);
    k.add('matte', disc, null, null, null, 0xd8a258);
    const chip = new THREE.IcosahedronGeometry(1, 0);
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + r.range(-0.4, 0.4), d = Math.sqrt((i % 10 + 0.6) / 10) * 0.022, top = i < 10; k.add('semi', chip, [Math.cos(a) * d, top ? 0.0084 : 0.0003, Math.sin(a) * d], [r() * 3, r() * 3, 0], [r.range(0.003, 0.0044), 0.0021, r.range(0.003, 0.0044)], 0x3a2010); }
    k.into(inner);
    const ph = Math.PI / 2 - 0.38; inner.rotation.x = ph; inner.position.y = 0.028 * Math.sin(ph) - 0.008;
    g.add(inner); g.userData = { r: 0.028, h: 0.046 };
    return g;
  },
  // ---- マシュマロ -----------------------------------------------------------
  marshmallow() {
    const g = new THREE.Group(), k = new Kit();
    const m = jitter(roundedCyl(0.0125, 0.019, 0.0045, 16, 4), 0.0006, 160, 4);
    k.add('matte', m, [-0.007, -0.001, 0.002], [0.1, 0, 0.12], null, 0xfffaf4);
    k.add('matte', m, [0.0125, 0.0115, -0.003], [0.3, 0.5, Math.PI / 2 - 0.28], null, 0xffc4d8);
    k.into(g); g.userData = { r: 0.026, h: 0.026 };
    return g;
  },
  // ---- ホイップ（星口金のねじれ） -------------------------------------------
  whip() {
    const g = new THREE.Group(), k = new Kit(), R = 0.0275, H = 0.038;
    const geo = ringGrid(19, 32, (t, a) => {
      const base = 0.82 + 0.18 * smooth(0, 0.14, t);
      const rr = R * (0.05 + 0.95 * Math.pow(1 - t, 0.78)) * base;
      const aa = a + 2.4 * t;
      const m = 1 - 0.27 * Math.pow(Math.abs(Math.sin(4 * a)), 0.8) * (1 - 0.5 * t);
      const cx = 0.006 * t * t * t, cz = 0.003 * t * t;
      return [cx + Math.cos(aa) * rr * m, H * Math.pow(t, 0.92), cz + Math.sin(aa) * rr * m];
    }, { tip: 0.0035 });
    k.add('semi', geo, null, null, null, 0xfffaf0);
    k.into(g); g.userData = { r: R, h: 0.042 };
    return g;
  },
  // ---- マカロン -------------------------------------------------------------
  macaron() {
    const g = new THREE.Group(), inner = new THREE.Group(), k = new Kit();
    const shell = lathe([[0, 0], [0.0195, 0], [0.0215, 0.0012], [0.0222, 0.0035], [0.0212, 0.0062], [0.0178, 0.0088], [0.011, 0.0102], [0, 0.0106]], 18);
    const pied = jitter(new THREE.TorusGeometry(0.0203, 0.0021, 5, 24), 0.0011, 900, 3);
    const A = 0xffaec6, B = 0xf79bb6;
    k.add('semi', shell, [0, 0.0106, 0], [Math.PI, 0, 0], null, A);
    k.add('matte', pied, [0, 0.0098, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8], B);
    k.add('semi', roundedCyl(0.0192, 0.0046, 0.0018, 20, 2), [0, 0.0102, 0], null, null, 0xfff2de);
    k.add('matte', pied, [0, 0.0152, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8], B);
    k.add('semi', shell, [0, 0.0144, 0], null, null, A);
    k.into(inner); inner.rotation.set(0.1, 0, 0.3); inner.position.set(0.002, 0.004, 0);
    g.add(inner); g.userData = { r: 0.023, h: 0.03 };
    return g;
  },
  // ---- ミントの葉 -----------------------------------------------------------
  mintleaf() {
    const g = new THREE.Group();
    const mat = texMat('leaf', () => new THREE.MeshStandardMaterial({
      roughness: 0.55, side: THREE.DoubleSide, map: canvasTex(64, 128, (x, w, h) => {
        const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#4fae58'); gr.addColorStop(0.5, '#74cf74'); gr.addColorStop(1, '#4fae58');
        x.fillStyle = gr; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(200,245,170,0.85)'; x.lineCap = 'round'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke();
        x.lineWidth = 1.4;
        for (let i = 0; i < 8; i++) { const y = 8 + i * 15; x.beginPath(); x.moveTo(w / 2, y); x.quadraticCurveTo(w * 0.72, y + 6, w - 2, y + 20); x.stroke(); x.beginPath(); x.moveTo(w / 2, y); x.quadraticCurveTo(w * 0.28, y + 6, 2, y + 20); x.stroke(); }
      }),
    }));
    const leaf = G('leaf', () => {
      const U = 10, V = 6, L = 0.04, pos = [], uv = [], idx = [];
      for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) {
        const u = i / U, v = (j / V) * 2 - 1;
        const w = 0.0145 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.8) * (1 + 0.06 * Math.sin(u * 44));
        const x = v * w;
        pos.push(x, Math.abs(x) * 0.2 + 0.006 * Math.sin(Math.PI * u) - 0.005 * u * u, u * L);
        uv.push(v * 0.5 + 0.5, u);
      }
      for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + 1, c = a + V + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals();
      return ge;
    });
    const a = mesh(leaf, mat); a.rotation.set(-0.5, 0.5, 0.1); a.position.y = 0.001;
    const b = mesh(leaf, mat); b.rotation.set(-0.7, -1.4, -0.15); b.scale.setScalar(0.82); b.position.y = 0.001;
    const c = mesh(leaf, mat); c.rotation.set(-1.0, 2.7, 0); c.scale.setScalar(0.5); c.position.y = 0.002;
    g.add(a, b, c);
    new Kit().cap('matte', [0, -0.004, 0], [0, 0.004, 0], 0.0012, 0x4e9a40, 1, 5).into(g);
    g.userData = { r: 0.035, h: 0.028 };
    return g;
  },
  // ---- 目玉焼き -------------------------------------------------------------
  medamayaki() {
    const g = new THREE.Group(), k = new Kit(), RINGS = 9, SEG = 30, pos = [], col = [], idx = [];
    const yx = 0.004, yz = -0.003;
    const hgt = (x, z, f) => {
      const r2 = x * x + z * z, d2 = (x - yx) * (x - yx) + (z - yz) * (z - yz);
      return -(r2 / (2 * 0.085)) * 0.92 + 0.0026 * Math.sqrt(Math.max(0, 1 - Math.pow(f, 5))) + 0.0022 * Math.exp(-d2 / (0.015 * 0.015)) + 0.0007 * noise3(x * 300, 1.7, z * 300) * (1 - f);
    };
    pos.push(0, hgt(0, 0, 0), 0); _c.set(0xfdfcf6); col.push(_c.r, _c.g, _c.b);
    for (let i = 1; i <= RINGS; i++) for (let j = 0; j < SEG; j++) {
      const f = Math.pow(i / RINGS, 0.8), a = (j / SEG) * TAU;
      const R = 0.036 * (1 + 0.2 * (fbm3(Math.cos(a) * 1.3 + 4, Math.sin(a) * 1.3, 2.2, 2) * 2 - 1) + 0.07 * Math.sin(3 * a + 1) + 0.04 * Math.sin(7 * a));
      const x = Math.cos(a) * R * f, z = Math.sin(a) * R * f;
      pos.push(x, hgt(x, z, f), z);
      const crisp = smooth(0.8, 1, f) * (0.45 + 0.55 * noise3(Math.cos(a) * 3, Math.sin(a) * 3, 9));
      _c.set(mixHex(0xfdfcf6, 0xc98a3c, clamp(crisp, 0, 1))); col.push(_c.r, _c.g, _c.b);
    }
    for (let j = 0; j < SEG; j++) idx.push(0, 1 + ((j + 1) % SEG), 1 + j);
    for (let i = 0; i < RINGS - 1; i++) for (let j = 0; j < SEG; j++) { const a = 1 + i * SEG + j, b = 1 + i * SEG + ((j + 1) % SEG), c = a + SEG, d = b + SEG; idx.push(a, b, c, b, d, c); }
    const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); w.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); w.setIndex(idx); w.computeVertexNormals();
    k.add('wetD', w);
    k.add('gloss', new THREE.SphereGeometry(1, 20, 9, 0, TAU, 0, Math.PI / 2), [yx, 0.0036, yz], null, [0.0128, 0.0088, 0.0128], 0xffa012);
    k.into(g); g.userData = { r: 0.038, h: 0.013 };
    return g;
  },
  // ---- たくあん -------------------------------------------------------------
  takuan() {
    const g = new THREE.Group(), k = new Kit();
    const sh = new THREE.Shape(); sh.moveTo(-0.022, 0); sh.absarc(0, 0, 0.022, Math.PI, 0, true); sh.lineTo(-0.022, 0);
    const sl = new THREE.ExtrudeGeometry(sh, { depth: 0.0036, bevelEnabled: true, bevelSize: 0.0009, bevelThickness: 0.0009, bevelSegments: 2, curveSegments: 16 });
    sl.translate(0, -0.009, -0.0018);
    { const P = sl.attributes.position, col = []; for (let i = 0; i < P.count; i++) { const r = Math.hypot(P.getX(i), P.getY(i) + 0.009) / 0.0229; _c.set(mixHex(0xf7d92a, 0xd9a80e, smooth(0.86, 1, r) * 0.8 + 0.25 * noise3(P.getX(i) * 200, P.getY(i) * 200, 0))); col.push(_c.r, _c.g, _c.b); } sl.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
    k.add('semi', sl, [-0.006, 0.0028, 0], [-Math.PI / 2 + 0.06, 0.25, 0]);
    k.add('semi', sl, [0.008, 0.0072, 0.003], [-Math.PI / 2 - 0.1, -0.35, 0.3]);
    k.into(g); g.userData = { r: 0.03, h: 0.014 };
    return g;
  },
  // ---- 入れ歯 ---------------------------------------------------------------
  ireba() {
    const g = new THREE.Group(), root = new THREE.Group();
    const arch = (s) => { const f = s * 1.9; return new V3(0.021 * Math.sin(f), 0, 0.028 * Math.cos(f) - 0.0095); };
    // arc-length table
    const N = 200, tab = [0]; let prev = arch(-1);
    for (let i = 1; i <= N; i++) { const p = arch(-1 + (2 * i) / N); tab.push(tab[i - 1] + p.distanceTo(prev)); prev = p; }
    const total = tab[N];
    const sAt = (len) => { let i = 1; while (i < N && tab[i] < len) i++; const f = (len - tab[i - 1]) / (tab[i] - tab[i - 1] || 1); return -1 + (2 * (i - 1 + f)) / N; };
    const tooth = new THREE.CapsuleGeometry(0.5, 0.6, 1, 6);
    const jaw = (upper) => {
      const k = new Kit(), pts = [];
      for (let i = 0; i <= 22; i++) { const p = arch(-1 + (2 * i) / 22); p.y = 0.0036; pts.push(p); }
      k.add('gloss', sweep(pts, () => 0.0043, 8, { up: UP, sx: 1.05, sz: 0.85 }), null, null, null, 0xf08a9c);
      // widths: molar, molar, premolar, premolar, canine, lateral, central | mirrored
      const kinds = [[0.0064, 0.0046, 0.0052], [0.0062, 0.0046, 0.0054], [0.0048, 0.0038, 0.0058], [0.0046, 0.0036, 0.006], [0.0046, 0.003, 0.0072], [0.0046, 0.0021, 0.0064], [0.0058, 0.0021, 0.007]];
      const seq = kinds.concat(kinds.slice().reverse()), sum = seq.reduce((a, t) => a + t[0], 0), sc = (total * 0.97) / sum;
      let len = total * 0.015;
      seq.forEach((t, i) => {
        const w = t[0] * sc; const s = sAt(len + w / 2); len += w;
        const p = arch(s), q = arch(s + 0.01), tx = q.x - p.x, tz = q.z - p.z, ang = Math.atan2(-tz, tx);
        const h = t[2] * (upper ? 1.06 : 0.94);
        k.add('gloss', tooth, [p.x, 0.0052 + h * 0.5, p.z], [0, ang, (i % 2 ? 0.03 : -0.03)], [w * 0.96, h / 1.6, t[1]], i === 3 && !upper ? 0xf3e7b0 : 0xfffdf2);
      });
      if (upper) k.add('gloss', new THREE.SphereGeometry(1, 14, 5, 0, TAU, Math.PI / 2, Math.PI / 2), [0, 0.0048, 0.0035], null, [0.0196, 0.0062, 0.0205], 0xf5a0ae);
      return k.into(new THREE.Group());
    };
    const lower = jaw(false); root.add(lower);
    const jawG = new THREE.Group(); jawG.name = 'jaw'; jawG.position.set(0, 0.0125, -0.019);
    const up = jaw(true); up.rotation.z = Math.PI; up.position.set(0, 0.0125, 0.019);
    jawG.add(up); jawG.rotation.x = -0.42; root.add(jawG);
    root.rotation.x = 0.06; root.position.y = 0.0008;
    g.add(root); g.userData = { r: 0.027, h: 0.036 };
    return g;
  },
  // ---- 小さいおじさん（体育座り） -------------------------------------------
  ojisan() {
    const g = new THREE.Group(), k = new Kit();
    const SUIT = 0x6c7a8e, PANTS = 0x4c5668, SKIN = 0xf3c7a0, HAIR = 0x2b2a2c, SHOE = 0x2a211e;
    // torso (leans forward a little) + shirt + tie
    { const al = alignY([0, 0.0075, -0.0065], [0, 0.0315, -0.0015]); const m = al.m.clone().multiply(new THREE.Matrix4().makeScale(1.08, 1, 0.86)); k.addM('matte', new THREE.CapsuleGeometry(0.0102, al.len - 0.008, 2, 9), m, SUIT); }
    k.add('matte', new THREE.SphereGeometry(1, 8, 6), [0, 0.0295, 0.0062], [0.2, 0, 0], [0.0046, 0.0062, 0.0022], 0xffffff);
    k.add('matte', new THREE.BoxGeometry(1, 1, 1), [0, 0.0262, 0.0086], [0.22, 0, 0], [0.0021, 0.0105, 0.0009], 0xd83a3a);
    k.add('matte', new THREE.BoxGeometry(1, 1, 1), [0, 0.0322, 0.0078], [0.22, 0, 0.78], [0.0026, 0.0026, 0.001], 0xd83a3a);
    for (const sgn of [-1, 1]) {
      const hip = [sgn * 0.0062, 0.0078, -0.003], knee = [sgn * 0.0074, 0.0272, 0.0158], foot = [sgn * 0.0074, 0.0048, 0.0235];
      k.cap('matte', hip, knee, 0.005, PANTS); k.cap('matte', knee, foot, 0.0043, PANTS);
      k.add('semi', new THREE.SphereGeometry(1, 8, 6), [sgn * 0.0074, 0.0032, 0.0272], null, [0.0043, 0.0034, 0.0068], SHOE);
      const sh = [sgn * 0.0112, 0.0302, -0.001], el = [sgn * 0.0142, 0.0205, 0.0095], hand = [sgn * 0.0038, 0.0212, 0.0222];
      k.cap('matte', sh, el, 0.0039, SUIT); k.cap('matte', el, hand, 0.0035, SUIT);
      k.add('matte', new THREE.SphereGeometry(0.0037, 8, 6), hand, null, null, SKIN);
    }
    k.into(g);
    // head
    const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 0.0352, 0.0002);
    const h = new Kit(), HR = 0.0135, cy = 0.0122, cz = 0.002;
    h.add('matte', new THREE.SphereGeometry(HR, 16, 11), [0, cy, cz], null, [1, 0.97, 0.98], SKIN);
    for (const sgn of [-1, 1]) {
      h.add('matte', new THREE.SphereGeometry(1, 8, 6), [sgn * 0.0133, cy - 0.001, cz], null, [0.0016, 0.0032, 0.0026], SKIN);
      h.add('semi', new THREE.SphereGeometry(0.0011, 6, 4), [sgn * 0.005, cy + 0.0012, cz + 0.0123], null, null, 0x1a1a1a);
      h.add('semi', new THREE.TorusGeometry(0.0041, 0.00052, 5, 14), [sgn * 0.0051, cy + 0.0012, cz + 0.0129], [0, sgn * 0.28, 0], null, 0x22262c);
      h.add('semi', new THREE.BoxGeometry(1, 1, 1), [sgn * 0.0048, cy + 0.0068, cz + 0.0122], [0, 0, -sgn * 0.36], [0.0034, 0.0007, 0.0008], HAIR);
      h.cap('semi', [sgn * 0.0091, cy + 0.0014, cz + 0.0118], [sgn * 0.0135, cy + 0.001, cz + 0.001], 0.00042, 0x22262c, 1, 4);
      h.add('matte', new THREE.SphereGeometry(1, 6, 4), [sgn * 0.0082, cy - 0.0038, cz + 0.0102], null, [0.0024, 0.0015, 0.001], 0xf7a8a0);
    }
    h.add('semi', new THREE.BoxGeometry(1, 1, 1), [0, cy + 0.0016, cz + 0.0137], null, [0.0024, 0.0005, 0.0005], 0x22262c);
    h.add('matte', new THREE.SphereGeometry(0.0022, 7, 5), [0, cy - 0.0021, cz + 0.0136], null, null, 0xeeae8c);
    h.add('semi', new THREE.TorusGeometry(0.0026, 0.00045, 4, 8, Math.PI), [0, cy - 0.0082, cz + 0.0113], [0.2, 0, 0], null, 0x7a3b30);
    // バーコード
    for (let i = 0; i < 6; i++) {
      const z = -0.0068 + i * 0.0027, rr = Math.sqrt(Math.max(1e-8, (HR + 0.0002) * (HR + 0.0002) - z * z));
      h.add('semi', new THREE.TorusGeometry(rr, 0.0005, 3, 10, 2.3), [0, cy, cz + z], [0, 0, Math.PI / 2 - 1.15 + (i % 2 ? 0.06 : -0.04)], null, HAIR);
    }
    h.add('matte', new THREE.SphereGeometry(HR * 1.035, 16, 5, Math.PI - 0.45, Math.PI + 0.9, 1.3, 0.85), [0, cy, cz], null, [1, 0.97, 0.98], HAIR);
    h.into(head); head.rotation.x = 0.12; g.add(head);
    g.userData = { r: 0.022, h: 0.062 };
    return g;
  },
  // ---- 梅干し ---------------------------------------------------------------
  umeboshi() {
    const g = new THREE.Group(), k = new Kit(), s = new THREE.SphereGeometry(1, 22, 15), P = s.attributes.position, col = [];
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).normalize();
      const w = Math.pow(Math.abs(fbm3(_v.x * 2.6 + 3, _v.y * 2.6, _v.z * 2.6 + 8, 2) * 2 - 1), 0.6), w2 = Math.pow(Math.abs(noise3(_v.x * 6, _v.y * 6 + 5, _v.z * 6) * 2 - 1), 0.7);
      const d = 0.8 + 0.2 * w * (0.6 + 0.4 * w2) - 0.1 * smooth(0.7, 1, _v.y);
      P.setXYZ(i, _v.x * d, _v.y * d, _v.z * d);
      _c.set(mixHex(0x7c1526, 0xc23448, clamp(w * 1.1, 0, 1))); col.push(_c.r, _c.g, _c.b);
    }
    s.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); smoothNormals(s);
    k.add('wet', s, [0, 0.0105, 0], [0.2, 0, 0.15], [0.0148, 0.0126, 0.0148]);
    k.into(g); g.userData = { r: 0.015, h: 0.022 };
    return g;
  },
  // ---- エビフライ -----------------------------------------------------------
  ebifry() {
    const g = new THREE.Group(), k = new Kit(), r = RNG(21);
    const pts = curvePts([[-0.03, 0.0105, 0.002], [-0.014, 0.0145, -0.002], [0.004, 0.0155, -0.003], [0.02, 0.0125, 0]], 15);
    const rad = (t) => lerp(0.0112, 0.0058, Math.pow(t, 1.15)) * Math.min(1, 0.5 + 0.5 * Math.sqrt(t / 0.1));
    const body = sweep(pts, rad, 12);
    { const P = body.attributes.position, N = body.attributes.normal, col = [];
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = noise3(x * 900 + 3, y * 900, z * 900), d = (n - 0.3) * 0.0034;
        P.setXYZ(i, x + N.getX(i) * d, y + N.getY(i) * d, z + N.getZ(i) * d); _c.set(mixHex(0xbf721a, 0xf0b048, n)); col.push(_c.r, _c.g, _c.b); }
      body.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); body.computeVertexNormals(); }
    k.add('matte', body);
    const crumb = new THREE.TetrahedronGeometry(1, 0); crumb.computeVertexNormals();
    for (let i = 0; i < 90; i++) {
      const t = r.range(0.02, 0.97), p = pts[Math.round(t * 15)], a = r() * TAU, rr = rad(t) * r.range(0.92, 1.12);
      k.add('matte', crumb, [p.x + r.range(-0.002, 0.002), p.y + Math.cos(a) * rr, p.z + Math.sin(a) * rr], [r() * 6, r() * 6, r() * 6], r.range(0.0014, 0.0027), mixHex(0xc47a1c, 0xf6c060, r()));
    }
    // tail
    k.add('gloss', new THREE.SphereGeometry(1, 8, 6), [0.0225, 0.012, 0], [0, 0, -0.2], [0.0055, 0.0046, 0.0046], 0xe8532c);
    const fin = new THREE.SphereGeometry(1, 10, 6); { const P = fin.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); const w = 0.35 + 0.65 * smooth(-1, 0.6, x); P.setZ(i, P.getZ(i) * w); } fin.computeVertexNormals(); }
    k.add('gloss', fin, [0.0325, 0.0125, 0.0052], [0.25, -0.5, 0.25], [0.0105, 0.0014, 0.0056], 0xee5a2e);
    k.add('gloss', fin, [0.0325, 0.0125, -0.0052], [-0.25, 0.5, 0.25], [0.0105, 0.0014, 0.0056], 0xee5a2e);
    k.into(g); g.userData = { r: 0.038, h: 0.028 };
    return g;
  },

  // ======================= STICK ==========================================
  // ---- ウエハース -----------------------------------------------------------
  wafer() {
    const g = new THREE.Group();
    const mat = texMat('wafer', () => {
      const t = canvasTex(32, 32, (x, w) => {
        x.fillStyle = '#f0d49a'; x.fillRect(0, 0, w, w);
        const gr = x.createRadialGradient(w / 2, w / 2, 1, w / 2, w / 2, w * 0.62); gr.addColorStop(0, '#b98a48'); gr.addColorStop(0.75, '#e2bf80'); gr.addColorStop(1, '#f6e2b4');
        x.fillStyle = gr; x.fillRect(3, 3, w - 6, w - 6);
      }, [3, 11]);
      return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.5, roughness: 0.85 });
    });
    const W = 0.03, H = 0.112, y0 = -0.036;
    for (const z of [-0.0021, 0.0021]) { const m = mesh(G('waferBox', () => new THREE.BoxGeometry(W, H, 0.0024)), mat); m.position.set(0, y0 + H / 2, z); g.add(m); }
    new Kit().add('matte', new THREE.BoxGeometry(W - 0.0012, H - 0.0012, 0.0019), [0, y0 + H / 2, 0], null, null, 0xffd0dc).into(g);
    g.userData = { r: 0.016, h: 0.076 };
    return g;
  },
  // ---- チョコ棒（ねじりビスケット＋チョコがけ＋ピンクの線） -----------------
  chocobou() {
    const g = new THREE.Group(), k = new Kit(), y0 = -0.035, y1 = 0.105;
    const line = []; for (let i = 0; i <= 12; i++) line.push(new V3(0, lerp(y0, y1 - 0.004, i / 12), 0));
    k.add('matte', sweep(line, () => 0.0046, 12, { twist: 7, cross: (a) => 1 + 0.1 * Math.cos(6 * a) }), null, null, null, 0xe2b574);
    const coat = ringGrid(12, 14, (t, a) => {
      const yb = 0.006 + 0.0045 * Math.sin(3 * a + 1) + 0.002 * Math.sin(7 * a), y = lerp(yb, y1, t);
      const top = t > 0.86 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.86) / 0.145, 2))) : 1;
      const rr = 0.0066 * top * (1 + 0.07 * Math.cos(6 * a + y * 60)) * (0.9 + 0.1 * smooth(0, 0.1, t));
      return [Math.cos(a) * rr, y, Math.sin(a) * rr];
    }, { tip: 0.0006 });
    k.add('gloss', coat, null, null, null, 0x4a2814);
    const hel = []; for (let i = 0; i <= 44; i++) { const t = i / 44, a = t * TAU * 3.5; hel.push(new V3(Math.cos(a) * 0.007, lerp(0.02, 0.097, t), Math.sin(a) * 0.007)); }
    k.add('semi', sweep(hel, () => 0.001, 5), null, null, null, 0xff9cc2);
    k.into(g); g.userData = { r: 0.008, h: 0.105 };
    return g;
  },
  // ---- はた -----------------------------------------------------------------
  hata() {
    const g = new THREE.Group(), k = new Kit();
    k.add('matte', new THREE.CylinderGeometry(0.0011, 0.0004, 0.122, 6), [0, 0.026, 0], null, null, 0xe9d3a2);
    k.add('gloss', new THREE.SphereGeometry(0.0021, 8, 6), [0, 0.0875, 0], null, null, 0xff5d7e);
    k.into(g);
    const mat = texMat('flag', () => new THREE.MeshStandardMaterial({
      roughness: 0.85, side: THREE.DoubleSide, map: canvasTex(192, 124, (x, w, h) => {
        x.fillStyle = '#fff8e6'; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#9fe3cf' : '#ffb3cc'; x.beginPath(); x.arc(8 + i * 16, 0, 9, 0, TAU); x.fill(); x.beginPath(); x.arc(8 + i * 16, h, 9, 0, TAU); x.fill(); }
        const cx = w * 0.5, cy = h * 0.5;
        x.fillStyle = '#e9b765'; x.beginPath(); x.moveTo(cx - 20, cy + 4); x.lineTo(cx + 20, cy + 4); x.lineTo(cx, cy + 46); x.closePath(); x.fill();
        x.strokeStyle = '#c98f3c'; x.lineWidth = 2; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(cx + i * 8, cy + 4); x.lineTo(cx + i * 3, cy + 40); x.stroke(); }
        x.fillStyle = '#ff9fc0'; x.beginPath(); x.arc(cx, cy - 8, 25, 0, TAU); x.fill();
        x.fillStyle = '#ffd0e0'; x.beginPath(); x.arc(cx - 9, cy - 17, 7, 0, TAU); x.fill();
        x.fillStyle = '#6b3a3a'; x.beginPath(); x.arc(cx - 9, cy - 9, 3, 0, TAU); x.arc(cx + 9, cy - 9, 3, 0, TAU); x.fill();
        x.strokeStyle = '#6b3a3a'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy - 5, 9, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke();
        x.fillStyle = '#e8304f'; x.beginPath(); x.arc(cx + 4, cy - 35, 7, 0, TAU); x.fill();
        const star = (sx, sy, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, r = i % 2 ? 4 : 9; x.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } x.fill(); };
        star(34, 42, '#ffd84a'); star(160, 84, '#ffd84a'); star(156, 36, '#8fd8f2'); star(36, 88, '#c9a0ff');
      }),
    }));
    const fg = G('flag', () => { const p = new THREE.PlaneGeometry(0.042, 0.027, 10, 1), P = p.attributes.position; for (let i = 0; i < P.count; i++) { const u = (P.getX(i) + 0.021) / 0.042; P.setZ(i, 0.0022 * Math.sin(u * TAU * 1.15) * u); } p.computeVertexNormals(); return p; });
    const f = mesh(fg, mat); f.position.set(0.022, 0.0705, 0); g.add(f);
    g.userData = { r: 0.022, h: 0.09 };
    return g;
  },
  // ---- かさ -----------------------------------------------------------------
  kasa() {
    const g = new THREE.Group(), k = new Kit(), n = 10, R = 0.033, ay = 0.078;
    k.add('matte', new THREE.CylinderGeometry(0.001, 0.0005, 0.118, 6), [0, 0.022, 0], null, null, 0xe9d3a2);
    const pos = [], col = [], fr = [0, 0.4, 0.82, 1];
    const pt = (f, i) => { const a = (i / (2 * n)) * TAU, ridge = i % 2 === 0, rr = R * f * (ridge ? 1 : 0.9), y = ay - f * (ridge ? 0.0125 : 0.0165) - 0.004 * f * f; return [Math.cos(a) * rr, y, Math.sin(a) * rr]; };
    for (let b = 0; b < 3; b++) for (let i = 0; i < 2 * n; i++) {
      const p = Math.floor(i / 2), i2 = (i + 1) % (2 * n);
      const base = p % 2 ? 0xff5c9c : 0xfff1c4, c = b === 2 ? (p % 2 ? 0xd93a7e : 0x7fd9c4) : b === 1 ? base : (p % 2 ? 0xff7fb0 : 0xfff7dc);
      const A = pt(fr[b], i), B = pt(fr[b], i2), C = pt(fr[b + 1], i), D = pt(fr[b + 1], i2);
      _c.set(c);
      const tri = (p1, p2, p3) => { pos.push(...p1, ...p2, ...p3); for (let q = 0; q < 3; q++) col.push(_c.r, _c.g, _c.b); };
      if (b > 0) tri(A, B, C); tri(B, D, C);
    }
    const can = new THREE.BufferGeometry(); can.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); can.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); can.computeVertexNormals();
    k.add('paper', can);
    const rib = new THREE.CylinderGeometry(0.00035, 0.00035, 1, 3);
    for (let i = 0; i < n; i++) { const a = ((i * 2) / (2 * n)) * TAU, e = pt(0.97, i * 2), al = alignY([0, 0.05, 0], [e[0], e[1] - 0.0006, e[2]]); k.addM('matte', rib, al.m.clone().multiply(new THREE.Matrix4().makeScale(1, al.len, 1)), 0xd9c08a); }
    k.add('matte', new THREE.CylinderGeometry(0.0023, 0.0023, 0.007, 8), [0, 0.0485, 0], null, null, 0xfff1c4);
    k.add('matte', new THREE.SphereGeometry(0.0022, 8, 6), [0, ay + 0.0005, 0], null, null, 0xffe07a);
    k.into(g); g.rotation.z = 0; g.userData = { r: R, h: 0.082 };
    return g;
  },
  // ---- ろうそく -------------------------------------------------------------
  candle() {
    const g = new THREE.Group(), k = new Kit();
    const mat = texMat('candle', () => new THREE.MeshStandardMaterial({
      roughness: 0.42, map: canvasTex(32, 32, (x, w) => { x.fillStyle = '#fffaf6'; x.fillRect(0, 0, w, w); x.fillStyle = '#ff8cb4'; for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + 8, 0); x.lineTo(i * 16 + 8 + 32, 32); x.lineTo(i * 16 + 32, 32); x.fill(); } }, [2, 5]),
    }));
    const body = mesh(G('candleB', () => new THREE.CylinderGeometry(0.0042, 0.0042, 0.088, 12, 1)), mat); body.position.y = 0.012; g.add(body);
    k.add('semi', new THREE.SphereGeometry(1, 10, 6), [0, 0.0558, 0], null, [0.0045, 0.0016, 0.0045], 0xfff4ee);
    k.add('semi', new THREE.SphereGeometry(1, 8, 6), [0.0041, 0.049, 0.001], null, [0.0014, 0.0045, 0.0014], 0xfff4ee);
    k.add('matte', new THREE.CylinderGeometry(0.00045, 0.00045, 0.006, 4), [0, 0.0595, 0], [0, 0, 0.15], null, 0x2a2420);
    k.into(g);
    const flame = new THREE.Group(); flame.name = 'flame'; flame.position.set(0, 0.0605, 0);
    const fp = []; for (let i = 0; i <= 12; i++) { const t = i / 12; fp.push([0.0036 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.55)), 1.1) * (1 - 0.25 * t), t * 0.015]); }
    const fk = new Kit(); fk.add('flame', lathe(fp, 10), null, null, null, 0xff9a1e); fk.add('flame', lathe(fp, 8), [0, 0.0012, 0], null, [0.55, 0.6, 0.55], 0xfff2a8);
    fk.into(flame); flame.children.forEach((m) => { m.castShadow = false; });
    flame.children[0].material = texMat('flameM', () => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, opacity: 0.92, depthWrite: false }));
    g.add(flame); g.userData = { r: 0.005, h: 0.076 };
    return g;
  },
  // ---- ネジ -----------------------------------------------------------------
  neji() {
    const g = new THREE.Group(), k = new Kit(), yT = -0.036, yH = 0.045, r0 = 0.0052, pitch = 0.0046;
    const shaft = ringGrid(46, 12, (t, a) => {
      const y = lerp(yT, yH, t), tri = 1 - Math.abs(2 * (((y / pitch + a / TAU) % 1 + 1) % 1) - 1);
      const taper = Math.min(1, (y - yT) / 0.014 + 0.04), shank = 1 - smooth(yH - 0.007, yH - 0.003, y);
      const rr = (r0 + 0.0015 * tri * shank) * taper;
      return [Math.cos(a) * rr, y, Math.sin(a) * rr];
    }, { capTop: false });
    k.add('metal', shaft, null, null, null, 0xc9cdd3);
    k.add('metal', lathe([[0.004, yH - 0.0005], [0.0125, yH], [0.0132, yH + 0.0016], [0.0122, yH + 0.0048], [0.0085, yH + 0.0072], [0.0035, yH + 0.008], [0, yH + 0.0081]], 20), null, null, null, 0xd4d8de);
    k.add('metal', new THREE.BoxGeometry(0.0105, 0.0018, 0.0019), [0, yH + 0.0074, 0], null, null, 0x2c3036);
    k.add('metal', new THREE.BoxGeometry(0.0019, 0.0018, 0.0105), [0, yH + 0.0074, 0], null, null, 0x2c3036);
    k.into(g); g.userData = { r: 0.013, h: 0.053 };
    return g;
  },
  // ---- 長ねぎ ---------------------------------------------------------------
  naganegi() {
    const g = new THREE.Group(), k = new Kit();
    const colF = (t) => (t < 0.5 ? mixHex(0xfafaf0, 0xd5eaa4, smooth(0.36, 0.5, t)) : mixHex(0xd5eaa4, 0x3f8f34, smooth(0.5, 0.82, t)));
    k.add('semi', sweep(curvePts([[0, -0.036, 0], [0.0005, 0.01, 0], [0.002, 0.05, 0.001], [0.004, 0.078, 0.001]], 14), (t) => lerp(0.0098, 0.0084, t) * (1 + 0.12 * smooth(0.12, 0, t)), 12, { color: colF }));
    const leaves = [[[0.004, 0.074, 0.001], [0.004, 0.095, 0.002], [-0.002, 0.118, 0.004], [-0.012, 0.132, 0.006]], [[0.004, 0.074, 0.001], [0.007, 0.094, -0.001], [0.015, 0.11, -0.004], [0.027, 0.117, -0.007]], [[0.004, 0.074, 0.001], [0.0045, 0.092, 0.003], [0.007, 0.108, 0.008], [0.008, 0.124, 0.016]]];
    leaves.forEach((l, i) => k.add('semi', sweep(curvePts(l, 10), (t) => lerp(0.0066, 0.0042, t), 8, { color: (t) => mixHex(0x3f8f34, 0x2c7528, t), sz: 0.8 }), null, [0, i * 0.3, 0]));
    k.into(g); g.userData = { r: 0.02, h: 0.134 };
    return g;
  },
  // ---- わりばし -------------------------------------------------------------
  waribashi() {
    const g = new THREE.Group(), k = new Kit(), L = 0.15, y0 = -0.035;
    const st = new THREE.CylinderGeometry(0.0046, 0.0028, L, 4, 1).toNonIndexed(); st.rotateY(Math.PI / 4); st.computeVertexNormals();
    k.add('matte', st, [-0.0036, y0 + L / 2, 0], [0, 0, -0.006], null, 0xecd9aa);
    k.add('matte', st, [0.0036, y0 + L / 2, 0], [0, 0, 0.006], null, 0xe2c990);
    k.add('matte', new THREE.BoxGeometry(0.0118, 0.024, 0.0058), [0, y0 + L - 0.013, 0], null, null, 0xe9d4a2);
    k.add('matte', new THREE.BoxGeometry(0.0007, 0.005, 0.0062), [0, y0 + L - 0.001, 0], null, null, 0x9a8052);
    k.into(g); g.userData = { r: 0.008, h: 0.115 };
    return g;
  },
};

function fallbackTopping() {
  const g = new THREE.Group(); new Kit().add('semi', new THREE.SphereGeometry(0.012, 10, 8), [0, 0.01, 0], null, null, 0xff88aa).into(g);
  g.userData = { r: 0.012, h: 0.022 }; return g;
}
const LINKS = ['jaw', 'head', 'flame'];
export function buildTopping(id) {
  let t = _tpl[id];
  if (!t) {
    t = _tpl[id] = (DEFS[id] ? DEFS[id]() : fallbackTopping());
    t.traverse((o) => { if (o.isMesh && o.parent && o.parent.name !== 'flame') o.castShadow = true; });
  }
  const g = t.clone(true);
  for (const n of LINKS) { const o = g.getObjectByName(n); if (o) Object.defineProperty(g.userData, n, { value: o, enumerable: false, writable: true }); }
  return g;
}

// ===========================================================================
// GRAINS (InstancedMesh pieces): unit-sized geometry (longest side ~1),
// thin axis = Y so "Y along the surface normal" lays them flat.
// ===========================================================================
function chunkGeo(seed, detail, amp, sy = 1) {
  const g = new THREE.IcosahedronGeometry(0.5, detail), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i); const d = 1 + (noise3(_v.x * 2.3 + seed, _v.y * 2.3, _v.z * 2.3 + seed * 2) * 2 - 1) * amp; P.setXYZ(i, _v.x * d, _v.y * d * sy, _v.z * d); }
  return g;
}
function capsuleGrain() { const g = new THREE.CapsuleGeometry(0.2, 0.6, 1, 5); g.rotateZ(Math.PI / 2); return g; }
function starGeo() {
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + Math.PI / 2, r = i % 2 ? 0.23 : 0.5; if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1, curveSegments: 1 });
  g.translate(0, 0, -0.06); g.rotateX(-Math.PI / 2); return g;
}
function flakeGeo(seed, n, wav) { // thin wavy irregular flake in XZ
  const r = RNG(seed), pos = [0, 0, 0], idx = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = 0.5 * r.range(0.6, 1); pos.push(Math.cos(a) * rr, wav * Math.sin(a * 2 + seed) + wav * r.range(-0.5, 0.5), Math.sin(a) * rr * 0.8); }
  for (let i = 0; i < n; i++) idx.push(0, 1 + ((i + 1) % n), 1 + i);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function curlGeo() { // かつおぶし: thin curled shaving
  const U = 7, pos = [], idx = [];
  for (let i = 0; i <= U; i++) { const u = i / U, a = (u - 0.5) * 2.6, w = 0.2 * (0.6 + 0.4 * Math.sin(Math.PI * u)) * (1 + 0.25 * Math.sin(u * 17));
    const x = Math.sin(a) * 0.36, y = (1 - Math.cos(a)) * 0.3 + 0.03 * Math.sin(u * 23), tw = 0.5 * (u - 0.5);
    pos.push(x, y - w * Math.sin(tw) * 0.3, -w, x, y + w * Math.sin(tw) * 0.3, w); }
  for (let i = 0; i < U; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function ringSlice(inner, th) { // 輪切り（穴あき）
  return lathe([[inner, -th], [0.5, -th], [0.5, th], [inner, th], [inner, -th]], 14);
}

const GRAINS = {
  // ---- sprinkles ----
  colorspray: () => ({ geometry: G('cap', capsuleGrain), material: MAT('g_semi'), colors: [0xff7fb0, 0x7fd4ff, 0xfff07a, 0xb4ee88, 0xffffff, 0xffa85c, 0xc9a0ff], size: 0.0062, flat: false }),
  chocospray: () => ({ geometry: G('cap', capsuleGrain), material: MAT('g_semi'), colors: [0x4a2a18, 0x3a1f10, 0x5c3620], size: 0.0062, flat: false }),
  nuts: () => ({ geometry: G('nut', () => { const g = chunkGeo(3, 0, 0.45, 0.75); g.computeVertexNormals(); return g; }), material: MAT('g_flat'), colors: [0xd9ae72, 0xc9965a, 0xeed0a0, 0xa9743c], size: 0.0052, flat: false }),
  hoshi: () => ({ geometry: G('star', starGeo), material: MAT('g_semi'), colors: [0xffe45c, 0xfff3a0, 0xffb3d0, 0xffffff, 0xa9e6ff], size: 0.0075, flat: true }),
  kinakoko: () => ({ geometry: G('dust', () => new THREE.OctahedronGeometry(0.5, 0)), material: MAT('g_matte'), colors: [0xdcbb72, 0xcfa95e, 0xe8cd8e], size: 0.0019, flat: false }),
  aonori: () => ({ geometry: G('fl5', () => flakeGeo(5, 5, 0.05)), material: MAT('g_matteD'), colors: [0x3f7a2c, 0x2f6a22, 0x55913a, 0x254f1c], size: 0.0034, flat: true }),
  katsuo: () => ({ geometry: G('curl', curlGeo), material: MAT('g_matteD'), colors: [0xe2b28a, 0xd09a70, 0xf0c8a4, 0xc48860], size: 0.014, flat: true }),
  // ---- mix-ins ----
  chocochip: () => ({ geometry: G('chip', () => lathe([[0, -0.3], [0.36, -0.3], [0.5, -0.2], [0.46, 0], [0.3, 0.2], [0.12, 0.38], [0, 0.5]], 8)), material: MAT('g_semi'), colors: [0x3d2414, 0x321c0e, 0x4a2c18], size: 0.011, flat: true }),
  cookie: () => ({ geometry: G('ckc', () => { const g = chunkGeo(8, 0, 0.5, 0.8); g.computeVertexNormals(); return g; }), material: MAT('g_flat'), colors: [0x3a2a22, 0x2c1e18, 0xf4efe2, 0x3a2a22], size: 0.014, flat: false }),
  popcandy: () => ({ geometry: G('cry', () => { const g = new THREE.OctahedronGeometry(0.5, 0); g.scale(0.7, 1, 0.6); g.rotateZ(0.5); g.computeVertexNormals(); return g; }), material: MAT('g_gloss'), colors: [0xff5fa2, 0x5fd4ff, 0xff8fc0, 0x8fe2ff, 0xfff27a], size: 0.008, flat: false }),
  almond: () => ({ geometry: G('alm', () => {
    const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.quadraticCurveTo(-0.1, 0.34, 0.5, 0); sh.quadraticCurveTo(-0.1, -0.34, -0.5, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -0.035); g.rotateX(-Math.PI / 2);
    const P = g.attributes.position, N = g.attributes.normal, col = []; for (let i = 0; i < P.count; i++) { const side = Math.abs(N.getY(i)) < 0.5; _c.set(side ? 0x9a5c2a : 0xffffff); col.push(_c.r, _c.g, _c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
  }), material: MAT('g_vc'), colors: [0xf3e0bb, 0xe9cf9e, 0xf8ead0], size: 0.016, flat: true }),
  marshmallow: () => ({ geometry: G('mm', () => { const g = roundedCyl(0.38, 0.8, 0.14, 8, 2); g.translate(0, -0.4, 0); return g; }), material: MAT('g_matte'), colors: [0xfffafa, 0xffd6e6, 0xfff4d6, 0xd6f0ff], size: 0.012, flat: false }),
  ichigobits: () => ({ geometry: G('ichb', () => smoothNormals(chunkGeo(13, 1, 0.3, 0.8))), material: MAT('g_gloss'), colors: [0xe63d5c, 0xd42a4a, 0xf06078], size: 0.012, flat: false }),
  brownie: () => ({ geometry: G('brw', () => { const g = new THREE.BoxGeometry(0.62, 0.55, 0.62, 2, 2, 2); return jitter(g, 0.07, 3.1, 4, false); }), material: MAT('g_matte'), colors: [0x4a2c1a, 0x3c2212, 0x5a3620], size: 0.014, flat: false }),
  mochi: () => ({ geometry: G('mochi', () => { const g = new THREE.SphereGeometry(0.5, 10, 6); g.scale(1, 0.78, 1); return g; }), material: MAT('g_semi'), colors: [0xfdfdf8, 0xfff8f0, 0xffe3ec], size: 0.014, flat: false }),
  cornflake: () => ({ geometry: G('fl9', () => flakeGeo(9, 8, 0.13)), material: MAT('g_matteD'), colors: [0xf0b545, 0xe8a030, 0xf6c860, 0xd98f28], size: 0.016, flat: true }),
  gummy: () => ({ geometry: G('gum', () => { // オリジナルの「おまんじゅう顔」形：ドーム＋小さなツノ2つ
    const dome = lathe([[0, -0.3], [0.38, -0.3], [0.5, -0.18], [0.5, 0], [0.42, 0.2], [0.24, 0.34], [0, 0.4]], 10);
    const bump = new THREE.SphereGeometry(0.15, 6, 4);
    const g = mergeParts([{ g: dome }, { g: bump, m: xf([0.24, 0.32, 0]) }, { g: bump, m: xf([-0.24, 0.32, 0]) }]); g.deleteAttribute('color'); return g;
  }), material: MAT('g_gloss'), colors: [0x6fe06a, 0xff6f6f, 0xffc84a, 0xff9a4a, 0xb48cff], size: 0.013, flat: true }),
  negi: () => ({ geometry: G('negi', () => ringSlice(0.3, 0.16)), material: MAT('g_semi'), colors: [0x7fc65a, 0x5fae44, 0xa8dc82, 0xe9f7d0], size: 0.011, flat: true }),
  tenkasu: () => ({ geometry: G('tenk', () => smoothNormals(chunkGeo(17, 1, 0.55, 0.85))), material: MAT('g_matte'), colors: [0xf0cf7a, 0xe6ba58, 0xf6dc98, 0xd9a444], size: 0.01, flat: false }),
  wagomu: () => ({ geometry: G('wag', () => { const g = new THREE.TorusGeometry(0.46, 0.04, 4, 18); g.rotateX(Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setXYZ(i, x, P.getY(i) + 0.08 * Math.sin(x * 5) + 0.05 * Math.cos(z * 6), z * 0.72 + 0.1 * Math.sin(x * 4)); } g.computeVertexNormals(); return g; }), material: MAT('g_semi'), colors: [0xd9a05a, 0xc98a44, 0xe2b070], size: 0.018, flat: true }),
  jari: () => ({ geometry: G('jari', () => smoothNormals(chunkGeo(23, 1, 0.3, 0.7))), material: MAT('g_matte'), colors: [0x9a9a98, 0x6d6d6b, 0xb5b2aa, 0x82807c, 0xc4bca8], size: 0.011, flat: false }),
};
function grain(id) {
  if (_grain[id]) return _grain[id];
  const f = GRAINS[id];
  const o = f ? f() : { geometry: G('dust', () => new THREE.OctahedronGeometry(0.5, 0)), material: MAT('g_matte'), colors: [iconColor(id)], size: 0.004, flat: false };
  return (_grain[id] = o);
}
export function buildSprinkle(id) { return grain(id); }
export function buildMixin(id) { return grain(id); }

// ===========================================================================
// TOOLS: shakers / bottles / jars
// ===========================================================================
const PASTEL = [0xffb3c8, 0x9fe3cf, 0xffe08a, 0xb8c8ff, 0xffc4a0, 0xc9a8ff, 0xa8e6a0, 0xffa8a8];
function plastic(k, color, opt) { return texMat('pl_' + k, () => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }, opt || {}))); }

// upright squeeze bottle: bottom at y=0, nozzle tip at y=H. returns {group, H}
function squeezeBottle(key, color, capColor, labelText, H = 0.112) {
  const g = new THREE.Group(), bh = H - 0.034;
  const body = G('sqB' + H, () => lathe([[0, 0], [0.015, 0], [0.0188, 0.002], [0.02, 0.006], [0.02, bh * 0.32], [0.0188, bh * 0.52], [0.02, bh * 0.72], [0.0195, bh - 0.012], [0.015, bh - 0.003], [0.0105, bh], [0.0105, bh + 0.002]], 20));
  g.add(mesh(body, plastic(key, mixHex(color, 0xffffff, 0.1))));
  const k = new Kit();
  k.add('semi', lathe([[0.0118, bh + 0.001], [0.0122, bh + 0.008], [0.0075, bh + 0.011], [0.005, bh + 0.02], [0.0022, H - 0.001], [0, H]], 14), null, null, null, capColor);
  k.into(g);
  if (labelText) {
    const lm = texMat('lbl_' + key, () => new THREE.MeshStandardMaterial({ map: labelTex(labelText), roughness: 0.8 }));
    const l = mesh(G('sqL', () => new THREE.CylinderGeometry(0.0203, 0.0203, 0.024, 12, 1, true, -1.15, 2.3)), lm); l.position.y = bh * 0.2 + 0.004; l.castShadow = false; g.add(l);
  }
  return g;
}
function mayoBottle(key, color) { // やわらかいしずく形の容器＋赤キャップ＋星口
  const g = new THREE.Group(), H = 0.11;
  const body = G('mayoB', () => jitter(lathe([[0, 0.004], [0.01, 0.0015], [0.02, 0.006], [0.0245, 0.018], [0.025, 0.032], [0.022, 0.05], [0.016, 0.068], [0.0105, 0.082], [0.009, 0.088]], 20), 0.0008, 60, 2));
  g.add(mesh(body, plastic(key, color, { roughness: 0.45, clearcoat: 0.3 })));
  const k = new Kit();
  k.add('semi', lathe([[0.0098, 0.086], [0.0108, 0.088], [0.0108, 0.096], [0.0085, 0.098], [0, 0.098]], 14), null, null, null, 0xe2382e);
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 0.0026 : 0.0048; if (i) st.lineTo(Math.cos(a) * r, Math.sin(a) * r); else st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new THREE.ExtrudeGeometry(st, { depth: H - 0.098, bevelEnabled: false }); sg.rotateX(-Math.PI / 2);
  k.add('semi', sg, [0, 0.098, 0], null, null, 0xfff6ec);
  k.into(g);
  return g;
}
function fishBottle() { // おべんとうのタレびん（魚形）。口が y=0、体は +Y
  const g = new THREE.Group(), L = 0.078, y0 = 0.008;
  const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([0.0035 + 0.0165 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.75) * (1 - 0.25 * t), y0 + t * L]); }
  const bodyG = G('fishB', () => { const b = lathe(pts, 16); b.scale(1, 1, 0.58); return b; });
  const liquid = mesh(bodyG, texMat('soyL', () => new THREE.MeshStandardMaterial({ color: 0x2a1408, roughness: 0.25 }))); liquid.scale.set(0.9, 0.97, 0.86); liquid.position.y = 0.0012; liquid.castShadow = false; g.add(liquid);
  const shell = mesh(bodyG, texMat('soyS', () => new THREE.MeshPhysicalMaterial({ color: 0xfff4e0, roughness: 0.12, transparent: true, opacity: 0.24, depthWrite: false, clearcoat: 1 }))); shell.renderOrder = 2; g.add(shell);
  const k = new Kit();
  k.add('semi', lathe([[0, 0], [0.0022, 0], [0.0048, 0.002], [0.0052, 0.009], [0.004, 0.0105], [0, 0.0105]], 10), null, null, null, 0xe2382e);
  const tail = new THREE.Shape(); tail.moveTo(0, 0); tail.lineTo(0.017, 0.024); tail.quadraticCurveTo(0, 0.016, -0.017, 0.024); tail.lineTo(0, 0);
  const tg = new THREE.ExtrudeGeometry(tail, { depth: 0.0022, bevelEnabled: false }); tg.translate(0, 0, -0.0011);
  k.add('semi', tg, [0, y0 + L - 0.006, 0], null, null, 0xd8c8a8);
  for (const s of [-1, 1]) { k.add('semi', new THREE.SphereGeometry(1, 8, 6), [0.004, y0 + 0.02, s * 0.0079], null, [0.003, 0.003, 0.0011], 0xffffff); k.add('semi', new THREE.SphereGeometry(1, 6, 5), [0.004, y0 + 0.0195, s * 0.0087], null, [0.0015, 0.0015, 0.0008], 0x1a1a1a); }
  k.into(g);
  return g;
}
function shaker(id) { // outlet at origin facing -Y, body extends +Y
  const g = new THREE.Group(), t = byId[id], gr = grain(id), k = new Kit();
  const lidC = id === 'aonori' ? 0x3d9a48 : id === 'katsuo' ? 0xe0503a : id === 'kinakoko' ? 0xe9c36a : 0xd8dce2, metal = lidC === 0xd8dce2;
  k.add(metal ? 'metal' : 'semi', lathe([[0, 0], [0.018, 0], [0.0205, 0.0015], [0.021, 0.004], [0.021, 0.013], [0.0195, 0.0145]], 20), null, null, null, lidC);
  const hole = new THREE.CircleGeometry(id === 'katsuo' ? 0.0034 : 0.0021, 8);
  const holes = id === 'katsuo' ? [[0, 0], [0.009, 0.003], [-0.008, 0.005], [0.001, -0.01]] : [[0, 0], [0.008, 0], [-0.008, 0], [0.004, 0.007], [-0.004, 0.007], [0.004, -0.007], [-0.004, -0.007]];
  for (const h of holes) k.add('matte', hole, [h[0], -0.0003, h[1]], [Math.PI / 2, 0, 0], null, 0x23262b);
  k.into(g);
  const cm = texMat('cont_' + id, () => new THREE.MeshStandardMaterial({ map: speckTex(gr.colors, t.idx + 3), roughness: 0.85 }));
  const cont = mesh(G('shCont', () => new THREE.CylinderGeometry(0.0178, 0.0178, 0.058, 16, 1)), cm); cont.position.y = 0.0145 + 0.029; cont.castShadow = false; g.add(cont);
  const gl = mesh(G('shGlass', () => lathe([[0.0195, 0.013], [0.0198, 0.02], [0.0198, 0.094], [0.017, 0.103], [0.009, 0.106], [0, 0.1065]], 20)), MAT('glass')); gl.renderOrder = 2; g.add(gl);
  return g;
}
const CAPC = { s_choco: 0xfff3e2, s_caramel: 0xfff3e2, s_ichigo: 0xffffff, s_renyu: 0x8fd0f2 };
export function buildTool(id) {
  const t = byId[id], g = new THREE.Group();
  if (!t) return g;
  if (t.kind === 'sprinkle') { g.add(shaker(id)); g.userData = { h: 0.1065 }; return g; }
  if (id === 's_shoyu') { g.add(fishBottle()); g.userData = { h: 0.105 }; return g; }
  let b; const H = id === 's_mayo' ? 0.11 : 0.112;
  if (id === 's_mayo') b = mayoBottle(id, t.c); else b = squeezeBottle(id, t.c, CAPC[id] || 0xfff3e2, t.name, H);
  b.rotation.z = Math.PI; b.position.y = H; g.add(b); g.userData = { h: H };
  return g;
}
export function buildRibbonBottle(id) {
  const t = byId[id], g = new THREE.Group();
  if (!t) return g;
  g.add(id === 'r_mayo' ? mayoBottle(id, t.c) : squeezeBottle(id, t.c, id === 'r_ketchup' ? 0xffffff : id === 'r_milk' ? 0x8fd0f2 : 0xfff3e2, t.name, 0.11));
  g.userData = { h: 0.11, r: 0.022 };
  return g;
}
export function buildMixinJar(id) {
  const t = mixinById[id], g = new THREE.Group();
  if (!t) return g;
  const gr = grain(id), k = new Kit(), lid = PASTEL[t.idx % PASTEL.length];
  const cm = texMat('cont_' + id, () => new THREE.MeshStandardMaterial({ map: speckTex(gr.colors, t.idx + 3), roughness: 0.85 }));
  const cont = mesh(G('jarCont', () => new THREE.CylinderGeometry(0.0312, 0.0312, 0.05, 16, 1)), cm); cont.position.y = 0.003 + 0.025; cont.castShadow = false; g.add(cont);
  const n = 10, im = new THREE.InstancedMesh(gr.geometry, gr.material, n), r = RNG(t.idx * 31 + 5), M4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.024, s = gr.size * r.range(0.9, 1.25);
    _q.setFromEuler(_e.set(r.range(-0.5, 0.5), r() * TAU, r.range(-0.5, 0.5)));
    M4.compose(_v.set(Math.cos(a) * d, 0.054 + r.range(-0.001, 0.003), Math.sin(a) * d), _q, _s.set(s, s, s)); im.setMatrixAt(i, M4);
    im.setColorAt(i, _c.set(r.pick(gr.colors)));
  }
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; g.add(im);
  k.add('semi', lathe([[0, 0.076], [0.0335, 0.076], [0.036, 0.078], [0.036, 0.085], [0.033, 0.088], [0.012, 0.0885], [0, 0.0885]], 16), null, null, null, lid);
  k.add('semi', new THREE.SphereGeometry(0.0072, 12, 8), [0, 0.0925, 0], null, [1, 0.8, 1], mixHex(lid, 0xffffff, 0.35));
  k.into(g);
  const gl = mesh(G('jarGlass', () => lathe([[0, 0], [0.03, 0], [0.0335, 0.002], [0.0345, 0.007], [0.0345, 0.068], [0.033, 0.075], [0.031, 0.077]], 18)), MAT('glass')); gl.renderOrder = 2; g.add(gl);
  const lm = texMat('jl_' + id, () => new THREE.MeshStandardMaterial({ map: labelTex(t.name), roughness: 0.85 }));
  const lab = mesh(G('jarLabel', () => new THREE.CylinderGeometry(0.0349, 0.0349, 0.024, 10, 1, true, -0.62, 1.24)), lm); lab.position.y = 0.03; lab.castShadow = false; lab.renderOrder = 3; g.add(lab);
  g.userData = { h: 0.098, r: 0.036 };
  return g;
}

// ---- representative colour for UI fallbacks -------------------------------
const ICON = {
  cherry: 0xc4122f, ichigo: 0xe0182e, cookie: 0xd8a258, marshmallow: 0xffc4d8, whip: 0xfffaf0, macaron: 0xffaec6, mintleaf: 0x57b45c,
  medamayaki: 0xffa012, takuan: 0xf7d92a, ireba: 0xf08a9c, ojisan: 0x6c7a8e, umeboshi: 0xb02a3c, ebifry: 0xd98f2b,
  wafer: 0xf0d49a, chocobou: 0x4a2814, hata: 0xff9fc0, kasa: 0xff5c9c, candle: 0xff8cb4, neji: 0xc9cdd3, naganegi: 0x8fc46a, waribashi: 0xecd9aa,
  cone: 0xe3b469, cup: 0xffd6e3, waffle: 0xd79a4a, chococone: 0x5a3018, ichigocone: 0xffa9c0, glass: 0xcfeefc, yunomi: 0x6f8f86, chikuwa: 0xe9d2a6, uekibachi: 0xc46a3c,
  plate: 0xcfe8f2, triple: 0xffc4d8, twist: 0xbfe6d8, turbo: 0xf3c7a0,
};
export function iconColor(id) {
  if (ICON[id] != null) return ICON[id];
  const o = byId[id];
  if (o && o.c != null) return o.c;
  return 0xffb3c8;
}

// keep tree-shaking honest about imported tables used only for validation in dev tools
export const _ids = () => ({ toppings: TOPPINGS.map((t) => t.id), mixins: MIXINS.map((t) => t.id), ribbons: RIBBONS.map((t) => t.id), bases: BASES.length, vessels: VESSELS.length });
