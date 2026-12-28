// Clay body: torso, arms, legs as separate pieces on pivots so they can be posed.
import * as THREE from '../../three.js';
import { loft, limbRings, blob, merge, jitter, xform } from '../geo.js';
import { lerp } from '../../core/rng.js';

export function bodyDims(body) {
  const h = body.h ?? 0.5, w = body.w ?? 0.5;
  const legLen = lerp(0.3, 0.52, h);
  const torsoLen = lerp(0.5, 0.64, h);
  const armLen = lerp(0.38, 0.5, h);
  const rx = lerp(0.2, 0.31, w), rz = lerp(0.145, 0.245, w);
  const limbR = lerp(0.058, 0.086, w);
  const footH = 0.062;
  return { legLen, torsoLen, armLen, rx, rz, limbR, footH, belly: Math.max(0, w - 0.5) * 0.32, hipY: legLen + footH, w, h };
}

// rings describing the torso (y from the hip joint), scaled by `k` for clothing shells
export function torsoRings(d, k = 1, y0 = -0.1, y1 = 2) {
  const T = d.torsoLen, b = d.belly;
  const all = [
    { y: -0.1, rx: 0.5, rz: 0.5 },
    { y: -0.07, rx: 0.8, rz: 0.8 },
    { y: -0.01, rx: 0.97, rz: 0.97 },
    { y: T * 0.16, rx: 1.0, rz: 1.0 + b * 0.5, z: b * 0.03 },
    { y: T * 0.42, rx: 0.93 + b * 0.5, rz: 0.96 + b * 1.1, z: b * 0.06 },
    { y: T * 0.68, rx: 0.94 + b * 0.2, rz: 0.96 + b * 0.4, z: b * 0.03 },
    { y: T * 0.86, rx: 0.9, rz: 0.88 },
    { y: T * 0.96, rx: 0.72, rz: 0.72 },
    { y: T * 1.02, rx: 0.45, rz: 0.48 },
    { y: T * 1.05, rx: 0.2, rz: 0.22 },
  ];
  return all.filter((r) => r.y >= y0 - 1e-6 && r.y <= y1 + 1e-6)
    .map((r) => ({ y: r.y, rx: r.rx * d.rx * k, rz: r.rz * d.rz * k, z: r.z || 0 }));
}

// Builds the posable skeleton + skin meshes. Returns { root, hips, torso, armL, armR, legL, legR, headPivot, dims }.
export function buildBody(body, skinMat) {
  const d = bodyDims(body);
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = d.hipY;
  root.add(hips);
  const torso = new THREE.Group();
  hips.add(torso);

  const mk = (geo, mat, parent) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  // torso + neck
  const neck = loft([
    { y: d.torsoLen * 0.98, rx: 0.074, rz: 0.074 },
    { y: d.torsoLen + 0.13, rx: 0.07, rz: 0.07 },
  ], 12, { capBot: false });
  mk(jitter(merge([loft(torsoRings(d), 20), neck]), 0.004, 7, 1), skinMat, torso);

  const arm = (side) => {
    const g = new THREE.Group();
    g.position.set(side * d.rx * 0.9, d.torsoLen * 0.9, 0);
    torso.add(g);
    const r = d.limbR;
    const limb = loft(limbRings(d.armLen, r, r * 0.88), 12);
    const hand = blob(r * 1.28, r * 1.36, r * 1.2, [0, -d.armLen - r * 0.55, 0], null, 12, 9);
    mk(jitter(merge([limb, hand]), 0.003, 9, 2 + side), skinMat, g);
    return g;
  };
  const leg = (side) => {
    const g = new THREE.Group();
    g.position.set(side * d.rx * 0.5, 0.01, 0);
    hips.add(g);
    const r = d.limbR * 1.22;
    mk(jitter(loft(limbRings(d.legLen, r, r * 0.9, { roundBot: false }), 12, { capBot: true }), 0.003, 9, 5 + side), skinMat, g);
    return g;
  };
  const armL = arm(1), armR = arm(-1), legL = leg(1), legR = leg(-1);

  const headPivot = new THREE.Group();
  headPivot.position.y = d.torsoLen + 0.085;
  torso.add(headPivot);

  return { root, hips, torso, armL, armR, legL, legR, headPivot, dims: d };
}

// Plain starter outfit (tee, shorts, shoes) until the wardrobe system dresses the resident.
export function buildBaseWear(rig, mats) {
  const d = rig.dims;
  const out = [];
  const mk = (geo, mat, parent) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    parent.add(m);
    out.push(m);
    return m;
  };
  // tee
  const tee = torsoRings(d, 1.07, d.torsoLen * 0.16, d.torsoLen * 0.97);
  tee.push({ y: d.torsoLen * 1.0, rx: 0.115, rz: 0.11 });
  mk(jitter(loft(tee, 20, { capTop: false, capBot: false }), 0.004, 7, 11), mats.top, rig.torso);
  for (const [g, side] of [[rig.armL, 1], [rig.armR, -1]]) {
    const r = d.limbR * 1.3;
    const L = d.armLen * 0.36;
    const sleeve = loft([
      { y: -L, rx: r * 1.04 }, { y: -L * 0.5, rx: r * 1.03 }, { y: 0, rx: r * 1.02 }, { y: r * 0.42, rx: r * 0.86 }, { y: r * 0.7, rx: r * 0.5 }, { y: r * 0.8, rx: r * 0.15 },
    ], 12, { capBot: false });
    mk(jitter(sleeve, 0.003, 9, 20 + side), mats.top, g);
  }
  // shorts
  const sh = torsoRings(d, 1.075, -0.1, d.torsoLen * 0.2);
  mk(jitter(loft(sh, 20, { capTop: false }), 0.004, 7, 12), mats.bottom, rig.hips);
  for (const [g, side] of [[rig.legL, 1], [rig.legR, -1]]) {
    const r = d.limbR * 1.22;
    const L = d.legLen * 0.46;
    const tube = loft([{ y: -L, rx: r * 1.16 }, { y: -L * 0.5, rx: r * 1.15 }, { y: 0.02, rx: r * 1.12 }, { y: 0.05, rx: r * 0.7 }], 12, { capBot: false });
    mk(jitter(tube, 0.003, 9, 30 + side), mats.bottom, g);
    // shoe
    const shoe = blob(r * 1.25, d.footH * 0.95, r * 1.95, [0, -d.legLen - d.footH * 0.25, r * 0.62], null, 14, 9, (x, y, z) => [x * (1 - 0.14 * Math.max(0, z)), Math.max(y, -0.72), z]);
    mk(shoe, mats.shoe, g);
  }
  return out;
}

export { xform };
