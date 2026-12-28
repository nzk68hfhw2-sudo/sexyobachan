// Clay body: torso, arms, legs as separate pieces on pivots so they can be posed.
import * as THREE from '../../three.js';
import { loft, limbRings, blob, merge } from '../geo.js';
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

// Builds the posable skeleton (groups only). Returns { root, hips, torso, armL, armR, legL, legR, headPivot, dims }.
export function buildBody(body) {
  const d = bodyDims(body);
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = d.hipY;
  root.add(hips);
  const torso = new THREE.Group();
  hips.add(torso);
  const arm = (side) => { const g = new THREE.Group(); g.position.set(side * d.rx * 0.9, d.torsoLen * 0.9, 0); torso.add(g); return g; };
  const leg = (side) => { const g = new THREE.Group(); g.position.set(side * d.rx * 0.5, 0.01, 0); hips.add(g); return g; };
  const armL = arm(1), armR = arm(-1), legL = leg(1), legR = leg(-1);
  const headPivot = new THREE.Group();
  headPivot.position.y = d.torsoLen + 0.085;
  torso.add(headPivot);
  return { root, hips, torso, armL, armR, legL, legR, headPivot, dims: d };
}

// The bare clay body, added to a Kit as the skin layer (layer 0).
export function skinInto(K) {
  const d = K.d;
  const neck = loft([
    { y: d.torsoLen * 0.98, rx: 0.074, rz: 0.074 },
    { y: d.torsoLen + 0.13, rx: 0.07, rz: 0.07 },
  ], 12, { capBot: false });
  K.add('torso', merge([loft(torsoRings(d), 20), neck]), 0, 0.004);
  const r = d.limbR;
  K.both('arm', (bone) => {
    const limb = loft(limbRings(d.armLen, r, r * 0.88), 12);
    const hand = blob(r * 1.28, r * 1.36, r * 1.2, [0, -d.armLen - r * 0.55, 0], null, 12, 9);
    K.add(bone, merge([limb, hand]), 0, 0.003);
  });
  const lr = r * 1.22;
  K.both('leg', (bone) => {
    const limb = loft(limbRings(d.legLen, lr, lr * 0.9, { roundBot: false }), 12, { capBot: true });
    const foot = blob(lr * 1.06, d.footH * 0.8, lr * 1.6, [0, -d.legLen - d.footH * 0.3, lr * 0.5], null, 12, 8, (x, y, z) => [x * (1 - 0.14 * Math.max(0, z)), Math.max(y, -0.74), z]);
    K.add(bone, merge([limb, foot]), 0, 0.003);
  });
}
