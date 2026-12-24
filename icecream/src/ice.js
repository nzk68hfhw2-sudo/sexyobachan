// Ice cream itself: scoops, swirls (soft serve / the other thing), the stack with wobble physics and melting
import * as THREE from 'three';
import { G } from './core.js';
import { buildVessel } from './vessels.js';
import { iceNormal, softNormal, lumpNormal, flavorCanvas, canvasTex, avgColor, mkCanvas } from './tex.js';
import { byId, canonRecipe } from './data.js';
import { buildMixin, buildSprinkle } from './toppings3d.js';
import { RNG, TAU, fbm3, smooth, lerp, clamp, rand, mixHex, damp } from './util.js';
import { addDebris, steam } from './fx.js';

export const SR = 0.085; // scoop radius

// ---------------------------------------------------------------------------
// scoop shape
// ---------------------------------------------------------------------------
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpV3 = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4();
const UP = new THREE.Vector3(0, 1, 0);
// point on the scoop surface for a unit direction (variant = shape seed)
export function scoopPoint(dx, dy, dz, seed, out) {
  const th = Math.acos(clamp(dy, -1, 1)) / Math.PI; // 0 top .. 1 bottom
  let r = 1 + (fbm3(dx * 1.7 + seed, dy * 1.7 + seed * 2, dz * 1.7, 3) - 0.5) * 0.16;
  // disher streaks: concentric ridges around a tilted axis
  const ax = 0.35, ay = 0.8, az = 0.48, dot = dx * ax + dy * ay + dz * az;
  r += Math.sin(dot * 26 + fbm3(dx * 3, dy * 3, dz * 3 + seed, 2) * 5) * 0.012 * smooth(0.75, 0.2, th);
  r += (fbm3(dx * 9 + seed, dy * 9, dz * 9, 2) - 0.5) * 0.04;
  // craggy torn surface: small pits and crumbs, real geometry (not a stretched texture)
  const cr = fbm3(dx * 21 + seed * 2, dy * 21, dz * 21 + seed, 2);
  r += (cr - 0.5) * 0.03 - Math.pow(Math.max(0, fbm3(dx * 13, dy * 13 + seed, dz * 13, 1) - 0.62), 1.3) * 0.16;
  // ruffled skirt where the scoop was torn from the tub
  const bump = Math.exp(-Math.pow((th - 0.69) / 0.075, 2));
  const phi = Math.atan2(dz, dx);
  const frill = 0.35 + 1.0 * fbm3(dx * 4.5 + seed * 3, seed, dz * 4.5, 2) + 0.22 * Math.sin(phi * 9 + seed * 5 + fbm3(dx * 2, 0, dz * 2, 1) * 6);
  r += 0.2 * bump * frill;
  let x = dx * r, y = dy * r, z = dz * r;
  y -= 0.05 * bump * frill;
  const tuck = lerp(1, 0.5, smooth(0.8, 1, th)); x *= tuck; z *= tuck;
  if (y < -0.5) y = -0.5 + (y + 0.5) * 0.12;
  out.set(x * SR, y * SR, z * SR);
  return out;
}
const scoopGeos = [];
function scoopGeometry(variant) {
  if (scoopGeos[variant]) return scoopGeos[variant];
  const NU = 80, NV = 52, seed = 3.7 + variant * 11.3;
  const pos = new Float32Array((NU + 1) * (NV + 1) * 3), uv = new Float32Array((NU + 1) * (NV + 1) * 2), uv1 = new Float32Array((NU + 1) * (NV + 1) * 2), idx = [];
  const p = new THREE.Vector3();
  for (let i = 0; i <= NV; i++) for (let j = 0; j <= NU; j++) {
    const th = (i / NV) * Math.PI, ph = ((j % NU) / NU) * TAU, k = i * (NU + 1) + j;
    scoopPoint(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph), seed, p);
    pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z;
    const tn = i / NV; uv[k * 2] = 0.5 + tn * Math.cos(ph) * 0.49; uv[k * 2 + 1] = 0.5 + tn * Math.sin(ph) * 0.49;
    uv1[k * 2] = (j / NU) * 2; uv1[k * 2 + 1] = tn; // lat-long set for the grain normal map (even density at the equator)
  }
  for (let i = 0; i < NV; i++) for (let j = 0; j < NU; j++) { const a = i * (NU + 1) + j, b = a + NU + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let i = 0; i <= NV; i++) { // weld the seam + poles
    const a = i * (NU + 1), b = a + NU; tmpV.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, tmpV.x, tmpV.y, tmpV.z); n.setXYZ(b, tmpV.x, tmpV.y, tmpV.z);
  }
  for (let j = 0; j <= NU; j++) { n.setXYZ(j, 0, 1, 0); n.setXYZ(NV * (NU + 1) + j, 0, -1, 0); }
  g.userData.shared = true; g.userData.seed = seed;
  g.computeBoundingSphere();
  return (scoopGeos[variant] = g);
}

let _nLL = null;
function iceNormalLL() { if (!_nLL) { _nLL = iceNormal().clone(); _nLL.channel = 1; _nLL.needsUpdate = true; } return _nLL; }
function iceMaterial(map, base) {
  const ghost = base && base.look === 'ghost';
  const m = new THREE.MeshPhysicalMaterial({
    map, normalMap: iceNormalLL(), normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.8, metalness: 0,
    sheen: 0.7, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xffffff),
  });
  if (ghost) { m.transparent = true; m.opacity = 0.2; m.roughness = 0.05; m.depthWrite = false; m.envMapIntensity = 2.5; m.sheen = 0; m.normalScale.set(0.3, 0.3); }
  return m;
}

// ---------------------------------------------------------------------------
// Piece base (anything that sits in the stack)
// ---------------------------------------------------------------------------
let pieceSeq = 1;
class PieceBase {
  constructor(type) {
    this.type = type; this.id = pieceSeq++;
    this.group = new THREE.Group(); this.body = null;
    this.bottom = 0; this.top = 0.05; this.supportR = 0.05; this.radius = SR;
    this.ox = 0; this.oz = 0; this.melt = 0; this.meltRate = 1 / 150; this.weight = 1;
    this.color = 0xffffff; this.tops = []; this.grains = {}; this.sauces = {}; this.topW = 0; this.topMx = 0; this.topMz = 0;
    this.squash = 0; this.squashV = 0;
  }
  spec() { return {}; }
  // sprinkle grain stuck on this piece (local position/normal)
  addGrain(id, lp, ln, scale = 1) {
    let g = this.grains[id];
    if (!g) {
      const s = buildSprinkle(id), cap = 140;
      const im = new THREE.InstancedMesh(s.geometry, s.material, cap); im.count = 0; im.castShadow = true; im.frustumCulled = false;
      g = this.grains[id] = { im, n: 0, cap, s }; this.group.add(im);
    }
    if (g.n >= g.cap) return false;
    const s = g.s;
    tmpQ.setFromUnitVectors(UP, ln);
    const spin = new THREE.Quaternion().setFromAxisAngle(UP, rand(0, TAU));
    tmpQ.multiply(spin);
    if (!s.flat) tmpQ.multiply(spin.setFromAxisAngle(tmpV.set(0, 0, 1), rand(-0.35, 0.35)));
    const sc = s.size * scale * rand(0.8, 1.2);
    tmpM.compose(tmpV2.copy(lp).addScaledVector(ln, s.flat ? 0.0008 : 0.0016), tmpQ, tmpV3.set(sc, sc, sc));
    g.im.setMatrixAt(g.n, tmpM); g.im.setColorAt(g.n, col.setHex(s.colors[Math.floor(Math.random() * s.colors.length)]));
    g.n++; g.im.count = g.n; g.im.instanceMatrix.needsUpdate = true; if (g.im.instanceColor) g.im.instanceColor.needsUpdate = true;
    return true;
  }
  addSauce(id, lp, ln, size) {
    let g = this.sauces[id];
    if (!g) {
      const def = byId[id], cap = 260;
      const mat = new THREE.MeshPhysicalMaterial({ color: def.c, roughness: def.mat === 'mayo' ? 0.4 : 0.16, clearcoat: 0.9, clearcoatRoughness: 0.12 });
      const im = new THREE.InstancedMesh(sauceGeo(), mat, cap); im.count = 0; im.castShadow = false; im.frustumCulled = false;
      g = this.sauces[id] = { im, n: 0, cap }; this.group.add(im);
    }
    const i = g.n % g.cap;
    tmpQ.setFromUnitVectors(UP, ln);
    tmpM.compose(tmpV2.copy(lp).addScaledVector(ln, -size * 0.12), tmpQ, tmpV3.set(size, size * 0.42, size));
    g.im.setMatrixAt(i, tmpM); g.n++; g.im.count = Math.min(g.n, g.cap); g.im.instanceMatrix.needsUpdate = true;
  }
  addTop(id, obj) { this.group.add(obj); this.tops.push({ id, obj }); }
  dispose() {
    this.group.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
    if (this.body && this.body.material) { if (this.ownTex) this.ownTex.dispose(); this.body.material.dispose(); }
    for (const k in this.grains) this.grains[k].im.dispose();
    for (const k in this.sauces) { this.sauces[k].im.material.dispose(); this.sauces[k].im.dispose(); }
  }
}
const col = new THREE.Color();
let _sauceGeo = null;
function sauceGeo() { if (!_sauceGeo) { _sauceGeo = new THREE.SphereGeometry(1, 10, 7); _sauceGeo.userData.shared = true; } return _sauceGeo; }

// ---------------------------------------------------------------------------
// Scoop
// ---------------------------------------------------------------------------
export class Scoop extends PieceBase {
  // recipe: {a,b,ratio,mix,mixins,ribbon}; canvas optional (hand-mixed flavour picture)
  constructor(recipe, canvas) {
    super('scoop');
    this.recipe = canonRecipe(recipe);
    const seed = (Math.random() * 1e6) | 0, base = byId[this.recipe.a];
    const cv = canvas || flavorCanvas(this.recipe, seed);
    this.canvas = cv; this.ownTex = canvasTex(cv); this.color = avgColor(cv);
    const ghost = !this.recipe.b && base.look === 'ghost';
    const variant = Math.floor(Math.random() * 3);
    const body = new THREE.Mesh(scoopGeometry(variant), iceMaterial(this.ownTex, ghost ? base : null));
    body.castShadow = !ghost; body.receiveShadow = true; body.rotation.y = rand(0, TAU);
    if (ghost) body.renderOrder = 8;
    this.body = body; this.group.add(body); this.ghost = ghost;
    this.shapeSeed = scoopGeometry(variant).userData.seed;
    this.bottom = SR * 0.47; this.top = SR * 0.62; this.supportR = SR * 0.62; this.radius = SR;
    this.meltRate = 1 / 140;
    // mix-in chunks poking out of the surface
    const rng = RNG(seed + 9);
    for (const id of this.recipe.mixins) {
      const s = buildMixin(id), n = 16, im = new THREE.InstancedMesh(s.geometry, s.material, n), d = new THREE.Object3D();
      for (let i = 0; i < n; i++) {
        const y = rng.range(-0.25, 1), a = rng() * TAU, rr = Math.sqrt(1 - y * y);
        scoopPoint(rr * Math.cos(a), y, rr * Math.sin(a), this.shapeSeed, d.position); d.position.multiplyScalar(0.985);
        d.position.applyAxisAngle(UP, body.rotation.y);
        d.rotation.set(rng() * 6, rng() * 6, rng() * 6); const sc = s.size * rng.range(0.8, 1.25); d.scale.set(sc, sc, sc); d.updateMatrix();
        im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.setHex(rng.pick(s.colors)));
      }
      im.castShadow = true; this.group.add(im);
    }
  }
  spec() { return Object.assign({ type: 'scoop' }, this.recipe); }
}

// ---------------------------------------------------------------------------
// Swirl: a tube extruded along a spiral the player draws by circling a finger
// ---------------------------------------------------------------------------
export const SW = {
  soft: { R0: 0.047, tr: 0.0305, H: 0.165, turns: 4.3, ring: 18, rings: 230, sec: 3.3, squash: 0.9 },
  poop: { R0: 0.05, tr: 0.035, H: 0.135, turns: 3.2, ring: 14, rings: 190, sec: 3.6, squash: 0.94 },
};
export class Swirl extends PieceBase {
  // kind 'soft' | 'poop'; spec {a,b} or {gold}
  constructor(kind, sp = {}, scale = 1) {
    super(kind);
    const K = (this.K = sp.k ? Object.assign({}, SW[kind], sp.k) : SW[kind]); this.kind = kind; this.sp = sp; this.scale = scale; // sp.k: shape overrides (back machine: thin / oversized)
    this.seed = Math.random() * 100;
    this.maxRings = K.rings + 16; this.nr = 0; this.t = 0; this.phi = sp.phi0 || 0; this.phiAbs = 0;
    this.accT = 0; this.accPhi = 0; this.rate = null; this.done = false; this.good = 0; this.total = 0; this.laps = 0;
    const nv = this.maxRings * K.ring;
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3); this.colr = new Float32Array(nv * 3); this.uvs = new Float32Array(nv * 2);
    const idx = new Uint16Array((this.maxRings - 1) * K.ring * 6);
    for (let i = 1, k = 0; i < this.maxRings; i++) for (let j = 0; j < K.ring; j++) {
      const a = (i - 1) * K.ring + j, b = (i - 1) * K.ring + ((j + 1) % K.ring), c = i * K.ring + j, d = i * K.ring + ((j + 1) % K.ring);
      idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.colr, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uvs, 2).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setDrawRange(0, 0);
    this.geo = g;
    let mat;
    if (kind === 'poop') {
      mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: sp.gold ? 0.22 : 0.42, metalness: sp.gold ? 0.9 : 0, clearcoat: sp.gold ? 1 : 0.5, clearcoatRoughness: 0.3, envMapIntensity: sp.gold ? 1.6 : 0.55, normalMap: lumpNormal(), normalScale: new THREE.Vector2(0.55, 0.55), side: THREE.DoubleSide });
      this.cA = new THREE.Color(sp.gold ? 0xd9a514 : 0x84522a); this.cB = new THREE.Color(sp.gold ? 0xffe06a : 0xb9844a);
      this.color = sp.gold ? 0xf2c230 : 0x6b4423; this.meltRate = 0; this.weight = 1.2;
    } else {
      const A = byId[sp.a], B = sp.b && sp.b !== sp.a ? byId[sp.b] : null;
      this.cA = new THREE.Color(A.c); this.cB = new THREE.Color(B ? B.c : A.c); this.twoTone = !!B;
      this.ghost = !B && A.look === 'ghost';
      mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff), normalMap: softNormal(), normalScale: new THREE.Vector2(0.35, 0.35), side: THREE.DoubleSide });
      if (this.ghost) { mat.transparent = true; mat.opacity = 0.2; mat.roughness = 0.05; mat.depthWrite = false; mat.envMapIntensity = 2.5; }
      this.color = B ? mixHex(A.c, B.c, 0.5) : A.c; this.meltRate = 1 / 105;
    }
    const body = new THREE.Mesh(g, mat); body.castShadow = !this.ghost; body.receiveShadow = true; body.frustumCulled = false;
    this.body = body; this.group.add(body);
    this.head = new THREE.Vector3(K.R0 * scale * Math.cos(this.phi), 0, K.R0 * scale * Math.sin(this.phi));
    this.prevC = null; this.bottom = 0; this.top = 0.02; this.supportR = 0.03; this.radius = (K.R0 + K.tr) * scale;
    this._c = new THREE.Vector3(); this._T = new THREE.Vector3(); this._Tp = new THREE.Vector3(); this._N = new THREE.Vector3(); this._B = new THREE.Vector3(); this._c0 = null;
  }
  spec() { return this.kind === 'poop' ? { type: 'poop', gold: !!this.sp.gold, z: this.sp.z || 0 } : (this.twoTone ? { type: 'soft', a: this.sp.a, b: this.sp.b } : { type: 'soft', a: this.sp.a }); }
  get full() { return this.t >= 1; }
  centerAt(t, phi, out) {
    const K = this.K, s = this.scale, rc = (K.R0 * Math.pow(1 - t, 0.8) + 0.003) * s;
    return out.set(Math.cos(phi) * rc, (K.tr * 0.62 + K.H * Math.pow(t, 0.88)) * s, Math.sin(phi) * rc);
  }
  tubeR(t) { const K = this.K; return K.tr * this.scale * (1 - 0.5 * t) * Math.sqrt(smooth(0, 0.035, t)); } // starts as a rounded, closed tip
  profile(a, t) {
    if (this.kind === 'soft') return 1 - 0.24 * (1 - Math.abs(Math.cos(3 * (a + t * 9))));
    return 1 + (fbm3(a * 0.9 + this.seed, t * 26, this.seed, 2) - 0.5) * 0.2;
  }
  // dT: fraction of the whole swirl to extrude, dPhi: how far the player's finger turned meanwhile (any sign).
  // Rings are laid one by one (several per frame when a frame is long), each with its own small share of the
  // turning, and the turning speed eases from ring to ring: the cream is viscous. So neither a 50 ms frame nor
  // a burst of turning from a sparse pointer event can kink or tear the tube.
  feed(dT, dPhi) {
    if (this.done) return 0;
    const K = this.K, step = 1 / K.rings, w0 = K.turns * TAU; // w0: ideal turning per unit of t
    this.accT += dT; this.accPhi += dPhi;
    let added = 0;
    while (this.accT >= step && this.t < 1) {
      const raw = this.accPhi * (step / this.accT); this.accT -= step; this.accPhi -= raw;
      this.rate = this.rate === null ? raw / step : this.rate + (raw / step - this.rate) * 0.14;
      const x = Math.abs(this.rate) / w0;
      this.total += step; if (x > 0.45 && x < 4.5) this.good += step; // rhythm score: is the hand turning at a sensible speed?
      // It flows out at a fixed speed, so a faster hand cannot wind it (much) tighter: the angle per ring stays bounded.
      // A slower hand (big circles are slow) is helped along a little; no turning still gives a straight rod.
      const dp = (this.rate < 0 ? -1 : 1) * (x > 1 ? 1 + 0.25 * (1 - Math.exp(-(x - 1) / 1.2)) : x * (1.6 - 0.6 * x)) * w0 * step;
      this.t = Math.min(1, this.t + step); this.phi += dp; this.phiAbs += Math.abs(dp);
      this.addRing(this.centerAt(this.t, this.phi, this._c), this.tubeR(this.t), this.t);
      added++;
    }
    const laps = Math.floor(this.phiAbs / TAU); let lap = false; if (laps > this.laps) { this.laps = laps; lap = true; }
    if (added) this.flush();
    return lap ? 2 : added ? 1 : 0;
  }
  // next cross-section at centre c. Its orientation is carried along the path (rotation-minimising frame), so the
  // ring never flips or twists against the previous one, whatever way the path bends (reversals, the horn, a straight rod).
  addRing(c, tr, t, flat, free) {
    if (!this.prevC) { this.prevC = c.clone(); this._c0 = { t, flat }; this.head.copy(c); return; } // the first ring waits until the direction is known
    const T = this._T.subVectors(c, this.prevC), N = this._N;
    if (T.lengthSq() < 1e-14) return;
    T.normalize();
    if (this._c0) {
      N.set(this.prevC.x, 0, this.prevC.z); if (N.lengthSq() < 1e-10) N.set(Math.cos(this.phi), 0, Math.sin(this.phi));
      N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-8) N.set(-T.y, T.x, 0);
      N.normalize();
      const f0 = this._c0; this._c0 = null; this.putRing(this.prevC, 0.0002, f0.t, f0.flat); // closed starting tip
    } else {
      N.applyQuaternion(tmpQ.setFromUnitVectors(this._Tp, T)); N.addScaledVector(T, -N.dot(T)).normalize();
    }
    this._Tp.copy(T);
    this.putRing(c, tr, t, flat, free);
    this.prevC.copy(c); this.head.copy(c);
  }
  putRing(c, tr, t, flat, free) {
    if (this.nr >= this.maxRings) return;
    const K = this.K, i = this.nr, N = this._N, B = this._B.crossVectors(this._T, N);
    const sq = flat == null ? K.squash : flat; // soft things sag a little: squashed vertically (world up), not along the ring
    // Near the top the coil winds tighter than the tube is thick: its inner side would cross the axis and come out as a
    // fold on the far side. It is stopped at the axis instead (the laps close up into a solid core). The horn stands on
    // the axis and is let go again over its first rings (free 0..1).
    const rc = Math.hypot(c.x, c.z), lim = rc > 1e-5 && !(free >= 1) ? -(free || 0) * tr : -1;
    for (let j = 0; j < K.ring; j++) {
      const a = (j / K.ring) * TAU, pr = this.profile(a, t) * tr, ca = Math.cos(a), sa = Math.sin(a), k = (i * K.ring + j) * 3;
      const ox = N.x * ca + B.x * sa, oy = N.y * ca + B.y * sa, oz = N.z * ca + B.z * sa;
      let px = c.x + ox * pr, pz = c.z + oz * pr; const d = (px * c.x + pz * c.z) / (rc || 1);
      const cut = d < lim; if (cut) { const e = (lim - d) / rc; px += c.x * e; pz += c.z * e; }
      this.pos[k] = px; this.pos[k + 1] = c.y + oy * pr * sq; this.pos[k + 2] = pz;
      // provisional normal (refined when the next ring arrives); at the core the surface faces up or down
      this.nor[k] = cut ? 0 : ox; this.nor[k + 1] = cut ? (oy < 0 ? -1 : 1) : oy; this.nor[k + 2] = cut ? 0 : oz;
      let cr, cg, cb;
      if (this.kind === 'poop') {
        const n = fbm3(t * 30 + this.seed, a * 1.3, this.seed * 2, 3), m = clamp(n * 1.5 - 0.25, 0, 1);
        cr = lerp(this.cA.r, this.cB.r, m); cg = lerp(this.cA.g, this.cB.g, m); cb = lerp(this.cA.b, this.cB.b, m);
      } else {
        const s = this.twoTone ? smooth(-0.3, 0.3, Math.cos(a + t * 7)) : 0, v = 0.97 + 0.06 * fbm3(t * 40, a, this.seed, 1);
        cr = lerp(this.cA.r, this.cB.r, s) * v; cg = lerp(this.cA.g, this.cB.g, s) * v; cb = lerp(this.cA.b, this.cB.b, s) * v;
      }
      this.colr[k] = cr; this.colr[k + 1] = cg; this.colr[k + 2] = cb;
      const u = (i * K.ring + j) * 2; this.uvs[u] = (j / K.ring) * 2; this.uvs[u + 1] = i * 0.07;
    }
    this.nr++;
    if (i >= 2) this.ringNormals(i - 1);
  }
  ringNormals(i) { // smooth normals for ring i from its neighbours
    const R = this.K.ring, P = this.pos, i0 = Math.max(0, i - 1), i1 = Math.min(this.nr - 1, i + 1);
    for (let j = 0; j < R; j++) {
      const jl = (j + R - 1) % R, jr = (j + 1) % R;
      const a = (i * R + jl) * 3, b = (i * R + jr) * 3, c = (i0 * R + j) * 3, d = (i1 * R + j) * 3, k = (i * R + j) * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz); if (l < 1e-12) continue; nx /= l; ny /= l; nz /= l; // (squeezed to nothing at the core: the provisional one stays)
      if (nx * this.nor[k] + ny * this.nor[k + 1] + nz * this.nor[k + 2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      this.nor[k] = nx; this.nor[k + 1] = ny; this.nor[k + 2] = nz;
    }
  }
  flush() {
    const g = this.geo; g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.color.needsUpdate = true; g.attributes.uv.needsUpdate = true;
    g.setDrawRange(0, Math.max(0, this.nr - 1) * this.K.ring * 6);
  }
  // close the swirl with a little horn that curls on in the direction it was being wound
  finish() {
    if (this.done) return; this.done = true;
    const K = this.K, s = this.scale, n = 12, t = Math.max(this.t, 0.02);
    if (this.nr < 2) { this.addRing(this.centerAt(this.t, this.phi, this._c), this.tubeR(0.01), 0.01); this.addRing(this.centerAt(this.t + 0.01, this.phi + 0.1, this._c), this.tubeR(0.01), 0.01); }
    const c0 = this.head.clone(), tr0 = this.tubeR(t), x = clamp(Math.abs(this.rate || 0) / (K.turns * TAU), 0, 1);
    const hornH = (this.kind === 'soft' ? 0.05 : 0.04) * s * (0.6 + 0.4 * t), hook = (this.kind === 'soft' ? 0.016 : 0.01) * s * (0.25 + 0.75 * x);
    const ax = -c0.x, az = -c0.z, ha = this.phi + (this.rate < 0 ? -1.6 : 1.6); // pull toward the axis
    for (let k = 1; k <= n; k++) {
      const f = k / n, e = f * f * (3 - 2 * f);
      const c = this._c.set(c0.x + ax * e * 0.9 + Math.cos(ha) * hook * Math.sin(f * Math.PI) * 1.2, c0.y + hornH * (0.25 * f + 0.75 * f * f), c0.z + az * e * 0.9 + Math.sin(ha) * hook * Math.sin(f * Math.PI) * 1.2);
      this.addRing(c, Math.max(0.0004, tr0 * Math.pow(1 - f, 1.15)), Math.min(1, t + f * 0.02), lerp(K.squash, 1, e), f * 3);
    }
    this.ringNormals(this.nr - 1); this.flush();
    this.geo.computeBoundingSphere(); this.geo.computeBoundingBox(); this.body.frustumCulled = true;
    this.height = this.head.y;
    this.top = Math.max(0.03, this.head.y - 0.035 * s); this.supportR = lerp(0.045, 0.022, clamp(t, 0, 1)) * s;
    this.weight = (this.kind === 'poop' ? 1.2 : 1) * (0.4 + 0.6 * t);
  }
  // 0..1 how nicely it was wound
  quality() {
    const K = this.K, x = this.phiAbs / TAU / (K.turns * Math.max(0.05, this.t)); // wound turns vs the ideal for this height
    const q1 = 1 - Math.min(1, x < 1 ? (1 - x) / 0.7 : x - 1), q2 = this.total > 0 ? this.good / this.total : 0;
    return clamp(0.55 * q1 + 0.45 * q2, 0, 1);
  }
  // build automatically with ideal motion (previews / tests)
  auto(amount = 1) { const n = 90; for (let i = 0; i < n; i++) this.feed(amount / n, (this.K.turns * TAU * amount) / n); this.finish(); return this; }
}

// ---------------------------------------------------------------------------
// The stack: vessel + up to 3 pieces, wobble, topple, melt, drips
// ---------------------------------------------------------------------------
export class Stack {
  constructor() {
    this.root = new THREE.Group();     // station anchor moves this
    this.sway = new THREE.Group();     // rotates around the hand point
    this.root.add(this.sway);
    this.vessel = null; this.pieces = [];
    this.lean = new THREE.Vector2(); this.leanV = new THREE.Vector2(); this.leanT = new THREE.Vector2();
    this.maxPieces = 2; this.floorY = 0.95; this.melting = false;
    this.stats = { toppled: 0, dropped: 0, offsets: [], swirlQ: [] };
    this.drips = []; this.dripTimer = 2; this.onTopple = null; this.onDrip = null; this.onWobble = null;
    this.wobbleCool = 0; this.hasContent = false; this.spin = 0;
    this.dripGeo = new THREE.SphereGeometry(1, 8, 6);
    G.scene.add(this.root);
  }
  setVessel(id) {
    this.clear();
    this.vessel = buildVessel(id);
    this.sway.add(this.vessel.group);
    this.sway.position.y = this.vessel.lift;
  }
  clear() {
    for (const p of this.pieces) { this.sway.remove(p.group); p.dispose(); }
    // nested groups: piece i is child of piece i-1 — removing the first removes all
    this.pieces.length = 0;
    if (this.vessel) { this.sway.remove(this.vessel.group); this.vessel = null; }
    for (const d of this.drips) d.m.parent && d.m.parent.remove(d.m);
    this.drips.length = 0;
    this.lean.set(0, 0); this.leanV.set(0, 0); this.melting = false;
    this.stats = { toppled: 0, dropped: 0, offsets: [], swirlQ: [] };
    this.hasContent = false; this.sway.rotation.set(0, 0, 0); this.spin = 0;
  }
  get top() { return this.pieces[this.pieces.length - 1] || null; }
  // stack-local Y where the next piece's bottom rests (ignoring lean)
  topY() {
    if (!this.vessel) return 0;
    let y = this.vessel.seatY;
    for (const p of this.pieces) y += p.bottom + p.top * (1 - 0.14 * p.melt);
    return y + this.vessel.lift;
  }
  // stack-local XZ of the top support point
  topXZ(out) { let x = 0, z = 0; for (const p of this.pieces) { x += p.ox; z += p.oz; } return out.set(x, z); }
  supportR() { const t = this.top; return t ? t.supportR : this.vessel.mouthR; }
  canAdd() { return this.vessel && this.pieces.length < this.maxPieces; }
  parentFor() { const t = this.top; return t ? t.group : this.sway; }
  // attach a piece (already built) at offset from the support centre
  addPiece(piece, ox = 0, oz = 0) {
    const prev = this.top, parent = this.parentFor();
    const y = prev ? prev.top + piece.bottom : this.vessel.seatY + piece.bottom;
    piece.ox = ox; piece.oz = oz; piece.restY = y;
    piece.group.position.set(ox, y, oz); piece.group.rotation.set(0, 0, 0);
    parent.add(piece.group);
    this.pieces.push(piece);
    this.stats.offsets.push(Math.hypot(ox, oz) / Math.max(0.01, prev ? prev.supportR : this.vessel.mouthR));
    this.melting = true; this.hasContent = true;
    return piece;
  }
  kick(ix, iz) { this.leanV.x += ix; this.leanV.y += iz; }
  bounce(piece, v = 2.2) { piece.squashV = -v; }
  totalTopW() { let w = 0; for (const p of this.pieces) w += p.topW; return w; }
  countTop(id) { let n = 0; for (const p of this.pieces) { for (const t of p.tops) if (t.id === id) n++; if (p.grains[id]) n += p.grains[id].n >= 6 ? 1 : 0; if (p.sauces[id]) n += p.sauces[id].n >= 4 ? 1 : 0; } return n; }
  toppings() {
    const out = {};
    for (const p of this.pieces) {
      for (const t of p.tops) out[t.id] = (out[t.id] || 0) + 1;
      for (const k in p.grains) if (p.grains[k].n >= 6) out[k] = (out[k] || 0) + 1;
      for (const k in p.sauces) if (p.sauces[k].n >= 4) out[k] = (out[k] || 0) + 1;
    }
    return out;
  }
  result() { return { vessel: this.vessel ? this.vessel.id : null, pieces: this.pieces.map((p) => p.spec()), toppings: this.toppings() }; }
  bodies() { return this.pieces.map((p) => p.body); }
  pieceOf(mesh) { return this.pieces.find((p) => p.body === mesh) || null; }
  // register weight of a topping at a stack-local offset (affects balance)
  addWeight(piece, w, lx, lz) { piece.topW += w; piece.topMx += w * lx; piece.topMz += w * lz; }
  // centre of mass of pieces j.. relative to their support point (stack-local XZ)
  comAbove(j, out) {
    let w = 0, mx = 0, mz = 0, x = 0, z = 0;
    for (let i = 0; i < this.pieces.length; i++) {
      const p = this.pieces[i]; if (i >= j) { x += p.ox; z += p.oz; const pw = p.weight + p.topW; w += pw; mx += p.weight * x + p.topW * x + p.topMx; mz += p.weight * z + p.topW * z + p.topMz; }
    }
    out.w = w; out.x = w ? mx / w : 0; out.z = w ? mz / w : 0; return out;
  }
  topple(j, dirx, dirz) {
    if (j >= this.pieces.length) return;
    const lost = this.pieces.splice(j);
    const l = Math.hypot(dirx, dirz) || 1; dirx /= l; dirz /= l;
    const xf = lost.map((p) => { p.group.updateWorldMatrix(true, false); const wp = new THREE.Vector3(), wq = new THREE.Quaternion(), ws = new THREE.Vector3(); p.group.matrixWorld.decompose(wp, wq, ws); return { wp, wq, ws }; });
    lost.forEach((p) => { p.group.parent && p.group.parent.remove(p.group); });
    lost.forEach((p, k) => {
      p.group.position.copy(xf[k].wp); p.group.quaternion.copy(xf[k].wq); p.group.scale.copy(xf[k].ws);
      G.scene.add(p.group);
      const sp = 0.35 + k * 0.18;
      addDebris(p.group, new THREE.Vector3(dirx * sp + rand(-0.08, 0.08), 0.5 + k * 0.25, dirz * sp + rand(-0.08, 0.08)), this.floorY, { radius: p.radius, life: 2.2, onLand: (o) => { if (this.onSplat) this.onSplat(o, p); } });
      setTimeout(() => p.dispose(), 4500);
    });
    this.stats.toppled += lost.length;
    this.leanV.multiplyScalar(0.2);
    if (this.onTopple) this.onTopple(lost);
    this.hasContent = this.pieces.length > 0;
  }
  update(dt) {
    if (!this.vessel) return;
    const n = this.pieces.length;
    // ---- balance ----
    const com = this._com || (this._com = {});
    if (n) {
      // check every joint: is the mass above still over its support?
      for (let j = 0; j < n; j++) {
        this.comAbove(j, com);
        const sup = j === 0 ? this.vessel.mouthR : this.pieces[j - 1].supportR;
        let px = 0, pz = 0; for (let i = 0; i < j; i++) { px += this.pieces[i].ox; pz += this.pieces[i].oz; }
        const ex = com.x - px + this.lean.x * 0.05 * (n - j), ez = com.z - pz + this.lean.y * 0.05 * (n - j);
        let topW = 0; for (let i = j; i < n; i++) topW += this.pieces[i].topW;
        const limit = sup * (1.12 - 0.045 * topW) + 0.012;
        if (Math.hypot(ex, ez) > limit || topW > 4.2 + (j === 0 ? 1.2 : 0)) {
          this.grace = (this.grace || 0) + dt;
          if (this.grace > 0.25) { this.grace = 0; this.topple(Math.max(j, topW > 4.2 && j === 0 ? n - 1 : j), ex || rand(-1, 1), ez || rand(-1, 1)); return; }
        }
      }
      this.comAbove(0, com);
      const k = 0.26 / this.vessel.mouthR;
      this.leanT.set(clamp(com.x * k, -0.3, 0.3), clamp(com.z * k, -0.3, 0.3));
    } else this.leanT.set(0, 0);
    const w0 = [16, 15, 9.5, 6][Math.min(3, n)], zeta = [0.6, 0.5, 0.26, 0.13][Math.min(3, n)];
    const ax = -w0 * w0 * (this.lean.x - this.leanT.x) - 2 * zeta * w0 * this.leanV.x, az = -w0 * w0 * (this.lean.y - this.leanT.y) - 2 * zeta * w0 * this.leanV.y;
    this.leanV.x += ax * dt; this.leanV.y += az * dt; this.lean.x += this.leanV.x * dt; this.lean.y += this.leanV.y * dt;
    const la = this.lean.length();
    if (n >= 2 && la > 0.47) { this.topple(n - 1, this.lean.x, this.lean.y); return; }
    this.wobbleCool -= dt;
    if (n >= 2 && this.leanV.length() > 0.9 && this.wobbleCool <= 0) { this.wobbleCool = 0.5; if (this.onWobble) this.onWobble(la); }
    // apply: each level bends a bit more than the one below
    for (let i = 0; i < n; i++) {
      const p = this.pieces[i], g = 0.42 + i * 0.1;
      p.group.rotation.z = -this.lean.x * g; p.group.rotation.x = this.lean.y * g;
      // landing squash spring
      p.squashV += (-220 * p.squash - 16 * p.squashV) * dt; p.squash += p.squashV * dt;
      const m = p.melt, sy = (1 - 0.2 * m) * (1 + p.squash * 0.12), sxz = (1 + 0.1 * m) * (1 - p.squash * 0.07);
      p.group.scale.set(sxz, sy, sxz);
      p.group.position.y = p.restY - (p.type === 'scoop' ? p.bottom * 0.2 * m : 0);
      // ---- melting ----
      if (this.melting && p.meltRate > 0 && p.melt < 1) {
        p.melt = Math.min(1, p.melt + p.meltRate * dt * (this.meltMul || 1));
        if (p.body.material.roughness !== undefined && !p.ghost) p.body.material.roughness = (p.type === 'scoop' ? 0.8 : 0.62) - 0.42 * p.melt;
      }
    }
    this.sway.rotation.z = -this.lean.x * 0.1; this.sway.rotation.x = this.lean.y * 0.1;
    // ---- drips from the lowest piece ----
    const p0 = this.pieces[0];
    if (p0 && p0.melt > 0.22 && this.melting) {
      this.dripTimer -= dt * (0.4 + p0.melt * 2.2);
      if (this.dripTimer <= 0 && this.drips.length < 7) { this.dripTimer = rand(1.2, 2.6); this.spawnDrip(p0); }
    }
    for (let i = this.drips.length - 1; i >= 0; i--) {
      const d = this.drips[i], v = this.vessel;
      if (d.state === 0) { // sliding down the vessel wall
        d.u += dt * d.sp * (0.5 + d.u);
        const u = Math.min(1, d.u), r = lerp(v.rTop, v.rBot, u) + 0.0025, y = lerp(d.y0, 0.004, u);
        d.m.position.set(Math.cos(d.a) * r, y, Math.sin(d.a) * r);
        const st = 1 + Math.min(1.6, d.sp * 4); d.m.scale.set(d.s, d.s * st, d.s);
        if (d.u >= 1) { d.state = 1; d.m.getWorldPosition(tmpV); this.vessel.group.remove(d.m); G.scene.add(d.m); d.m.position.copy(tmpV); d.vy = 0; }
      } else if (d.state === 1) { // falling
        d.vy -= 6 * dt; d.m.position.y += d.vy * dt;
        if (d.m.position.y <= this.floorY + 0.002) { d.m.position.y = this.floorY + 0.0015; d.state = 2; d.t = 0; d.m.scale.set(d.s * 1.6, d.s * 0.25, d.s * 1.6); if (this.onDrip) this.onDrip(d.m.position); }
      } else { d.t += dt; if (d.t > 6) { d.m.parent && d.m.parent.remove(d.m); this.drips.splice(i, 1); } }
    }
  }
  spawnDrip(p) {
    const v = this.vessel, m = new THREE.Mesh(this.dripGeo, this.dripMat(p));
    const d = { m, a: rand(0, TAU), u: 0, sp: rand(0.12, 0.3), s: rand(0.0055, 0.0095), state: 0, y0: v.kind === 'cone' ? v.seatY - 0.005 : v.h, t: 0 };
    v.group.add(m); this.drips.push(d);
  }
  dripMat(p) {
    if (!p._dripMat) p._dripMat = new THREE.MeshPhysicalMaterial({ color: p.color, roughness: 0.2, clearcoat: 0.6 });
    return p._dripMat;
  }
  dropAllDrips() { for (const d of this.drips) d.m.parent && d.m.parent.remove(d.m); this.drips.length = 0; }
  // world-space ray hit against the ice bodies -> {point, normal(world), piece}
  hit(raycaster) {
    const bodies = this.bodies(); if (!bodies.length) return null;
    const hs = raycaster.intersectObjects(bodies, false); if (!hs.length) return null;
    const h = hs[0], piece = this.pieceOf(h.object);
    const n = h.face ? tmpV.copy(h.face.normal).transformDirection(h.object.matrixWorld).clone() : new THREE.Vector3(0, 1, 0);
    if (n.dot(raycaster.ray.direction) > 0) n.negate();
    return { point: h.point.clone(), normal: n, piece };
  }
  maxMelt() { let m = 0; for (const p of this.pieces) m = Math.max(m, p.melt); return m; }
  steamTop(n = 1, color) { const t = this.top; if (!t) return; t.group.getWorldPosition(tmpV); tmpV.y += (t.height || t.top) * 0.9; steam(tmpV, n, { color }); }
}
void mkCanvas; void damp;
