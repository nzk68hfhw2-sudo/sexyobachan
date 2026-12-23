// ---------------------------------------------------------------------------
// Customers: procedural chibi characters (no skinning, Object3D joints only).
//   createCustomer(look, seed) -> { group, height, headAnchor, handAnchor,
//     update(dt), setTalking, setWalking, lookAt, play(anim,onDone), hold, state, dispose }
// group origin = feet, +Z = facing direction, height ~1.25 at scale 1.
// ---------------------------------------------------------------------------
import * as THREE from 'three';
import { RNG, clamp, clamp01, lerp, damp, TAU, ease } from './util.js';

// ---- shared geometry cache -------------------------------------------------
const GEO = {};
const geo = (key, make) => GEO[key] || (GEO[key] = make());
const gSph = (w = 16, h = 12) => geo('s' + w + '_' + h, () => new THREE.SphereGeometry(1, w, h));
const gCap = (r, len) => geo('c' + r + '_' + len, () => new THREE.CapsuleGeometry(r, len, 3, 8));
const gCyl = (rt, rb, h, seg = 16) => geo('y' + rt + '_' + rb + '_' + h + '_' + seg, () => new THREE.CylinderGeometry(rt, rb, h, seg));
const gBox = (x, y, z) => geo('b' + x + '_' + y + '_' + z, () => new THREE.BoxGeometry(x, y, z));
const gCone = (r, h, seg = 10) => geo('k' + r + '_' + h + '_' + seg, () => new THREE.ConeGeometry(r, h, seg));
const gArc = (R, tube, arc = Math.PI) => geo('a' + R + '_' + tube + '_' + arc, () => new THREE.TorusGeometry(R, tube, 5, 10, arc));
const gTor = (R, tube, seg = 20) => geo('t' + R + '_' + tube + '_' + seg, () => new THREE.TorusGeometry(R, tube, 5, seg));
const gDome = (theta, w = 24, h = 10) => geo('d' + theta + '_' + w, () => new THREE.SphereGeometry(1, w, h, 0, TAU, 0, theta));
const gHalfLow = () => geo('hl', () => new THREE.SphereGeometry(1, 16, 6, 0, TAU, Math.PI / 2, Math.PI / 2));

const Z = new THREE.Vector3(0, 0, 1), DOWN = new THREE.Vector3(0, -1, 0);
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), N1 = new THREE.Vector3();
const Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E1 = new THREE.Euler();
const C1 = new THREE.Color();

// ---- shared (never tinted) materials ----------------------------------------
let SM = null;
function shared() {
  if (SM) return SM;
  const s = (c, r, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, o || {}));
  SM = {
    black: s(0x221c28, 0.22), white: s(0xffffff, 0.3), mouth: s(0x7a2e3a, 0.6), tongue: s(0xff8fa3, 0.45),
    brow: s(0x3a2c2a, 0.7), gold: s(0xf2c64a, 0.3, { metalness: 0.7 }), metal: s(0x9aa4b4, 0.35, { metalness: 0.6 }),
    glass: s(0x2a3040, 0.1, { metalness: 0.3 }), lens: s(0xdff4ff, 0.05, { transparent: true, opacity: 0.35 }),
    red: s(0xe8485a, 0.5), wood: s(0xb98a5a, 0.7),
  };
  return SM;
}

// ---- effect sprites ----------------------------------------------------------
let FX = null;
function fxTex() {
  if (FX) return FX;
  const mk = (draw) => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.translate(32, 32); draw(g);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  FX = {
    heart: mk((g) => { g.fillStyle = '#ff6f9c'; g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-34, -2, -18, -30, 0, -10); g.bezierCurveTo(18, -30, 34, -2, 0, 22); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-10, -10, 5, 3.5, -0.6, 0, TAU); g.fill(); }),
    spark: mk((g) => { g.fillStyle = '#fff3a0'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 : 28, a = (i / 8) * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); }),
    star: mk((g) => { g.fillStyle = '#ffd84a'; g.strokeStyle = '#e8a820'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = (i / 10) * TAU - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }),
    tear: mk((g) => { g.fillStyle = '#7fd0ff'; g.beginPath(); g.moveTo(0, -26); g.bezierCurveTo(22, 4, 16, 24, 0, 24); g.bezierCurveTo(-16, 24, -22, 4, 0, -26); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-5, 10, 3, 6, 0.3, 0, TAU); g.fill(); }),
    puff: mk((g) => { const gr = g.createRadialGradient(0, 0, 2, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill(); }),
    anger: mk((g) => { g.strokeStyle = '#ff3b4e'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.save(); g.rotate((i * Math.PI) / 2); g.beginPath(); g.moveTo(7, 24); g.quadraticCurveTo(7, 7, 24, 7); g.stroke(); g.restore(); } }),
    q: mk((g) => { g.fillStyle = '#6fb8ff'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('?', 0, 3); g.fillText('?', 0, 3); }),
    ex: mk((g) => { g.fillStyle = '#ff5a4e'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.font = 'bold 56px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('!', 0, 3); g.fillText('!', 0, 3); }),
    note: mk((g) => { g.fillStyle = '#ff9fc4'; g.beginPath(); g.ellipse(-8, 16, 10, 7, -0.4, 0, TAU); g.fill(); g.fillRect(0, -22, 4, 38); g.beginPath(); g.moveTo(2, -22); g.quadraticCurveTo(22, -18, 20, 0); g.quadraticCurveTo(14, -10, 2, -10); g.fill(); }),
  };
  return FX;
}

// ---- look completion -----------------------------------------------------------
const SKINS = [0xffe2cc, 0xffd6b8, 0xf7cba4, 0xebb88e, 0xd09a6e, 0xa87450, 0xffe9dc];
const CLOTHES = [0xffb3c7, 0xa8dcff, 0xb9ecc0, 0xffe98f, 0xd5baff, 0x8fd6c4, 0x9fe0e0, 0xff9fa8, 0xc8e6a0, 0xf7b6e6, 0x9fb8ff];
const HAIRC = [0x3a2a22, 0x5a3a22, 0x8a5a2e, 0x241e2a, 0xd9a05a, 0xb8b8c0, 0xe8d8b0, 0xc8605a, 0x6a4a3a];
const HAIRS = ['short', 'bob', 'twin', 'bun', 'afro', 'bald', 'long', 'short', 'bob'];
const HATS = ['none', 'none', 'none', 'none', 'cap', 'straw', 'none', 'none'];
const KIND_DEF = {
  human: {}, sumo: { scale: 1.16, fat: 1.45, hair: 'mage', hat: 'none', hairColor: 0x241e2a, body: 0x9fc4ea },
  ninja: { body: 0x39405e, hair: 'none', hat: 'none', glasses: false, mustache: false, scale: 0.95 },
  kappa: { skin: 0x93d48a, hair: 'none', hat: 'none', glasses: false, mustache: false, scale: 0.95, fat: 1.05 },
  alien: { hair: 'none', hat: 'none', glasses: false, mustache: false, scale: 0.9, fat: 0.9 },
  ghost: { skin: 0xf6f8ff, hair: 'none', hat: 'none', glasses: false, mustache: false, scale: 1, fat: 1 },
  robot: { skin: 0xc4d6e4, hair: 'none', hat: 'none', glasses: false, mustache: false, scale: 1, fat: 1 },
  pigeon: { skin: 0x9ba5b6, hair: 'none', hat: 'none', glasses: false, mustache: false, scale: 1, fat: 1 },
  invisible: { hair: 'none', scale: 1.05, fat: 1, mustache: false },
};
function completeLook(look, seed) {
  const r = RNG((seed >>> 0) || 12345);
  const kind = look && KIND_DEF[look.kind] ? look.kind : 'human';
  const rnd = {
    kind, skin: r.pick(SKINS), body: r.pick(CLOTHES), hair: r.pick(HAIRS), hairColor: r.pick(HAIRC), hat: r.pick(HATS),
    glasses: r.chance(0.18), mustache: r.chance(0.1), scale: r.range(0.86, 1.08), fat: r.range(0.9, 1.2),
    accent: r.pick(CLOTHES), detail: r.int(0, 4), r2: r(),
  };
  if (kind === 'alien') rnd.skin = r.pick([0xa8ecd0, 0xc9b8ff, 0xffc4e4, 0xb8e4ff]);
  if (kind === 'invisible') { rnd.hat = 'tophat'; rnd.glasses = true; }
  const o = Object.assign(rnd, KIND_DEF[kind]);
  if (look) for (const k in look) if (look[k] !== undefined && look[k] !== null) o[k] = look[k];
  o.kind = kind;
  if (kind === 'invisible') { if (!o.hat || o.hat === 'none') o.hat = 'tophat'; if (!o.glasses) o.glasses = true; }
  if (o.hat !== 'none' && (o.hair === 'afro' || o.hair === 'bun')) o.hair = 'short';
  o.scale = clamp(+o.scale || 1, 0.5, 1.6); o.fat = clamp(+o.fat || 1, 0.7, 1.7);
  return o;
}
const shade = (hex, k) => C1.set(hex).multiplyScalar(k).getHex();
const tintTo = (hex, to, k) => C1.set(hex).lerp(new THREE.Color(to), k).getHex();

// ---- per-kind dimensions (unscaled; y from the floor) ------------------------
const DIMS = {
  human: { hr: 0.25, hrx: 0.27, headY: 1.0, neckY: 0.78, bodyY: 0.53, bodyR: [0.19, 0.26, 0.17], hipY: 0.3, shY: 0.7, shX: 0.185, armLen: 0.24, armR: 0.05, handR: 0.058, hipX: 0.085, legLen: 0.24, legR: 0.062, hover: 0 },
  pigeon: { hr: 0.17, hrx: 0.17, headY: 1.06, neckY: 0.7, bodyY: 0.5, bodyR: [0.21, 0.25, 0.27], hipY: 0.3, shY: 0.6, shX: 0.2, armLen: 0.3, armR: 0.05, handR: 0.05, hipX: 0.08, legLen: 0.25, legR: 0.022, hover: 0 },
  ghost: { hr: 0.27, hrx: 0.27, headY: 0.93, neckY: 0.5, bodyY: 0.5, bodyR: [0.3, 0.3, 0.3], hipY: 0.3, shY: 0.68, shX: 0.27, armLen: 0.15, armR: 0.05, handR: 0.055, hipX: 0.08, legLen: 0.2, legR: 0.05, hover: 0.1 },
  robot: { hr: 0.2, hrx: 0.23, headY: 1.05, neckY: 0.82, bodyY: 0.56, bodyR: [0.19, 0.22, 0.15], hipY: 0.32, shY: 0.72, shX: 0.215, armLen: 0.25, armR: 0.04, handR: 0.05, hipX: 0.09, legLen: 0.26, legR: 0.05, hover: 0 },
};
DIMS.sumo = DIMS.ninja = DIMS.kappa = DIMS.alien = DIMS.invisible = DIMS.human;

// =============================================================================
export function createCustomer(lookIn, seed) {
  const o = completeLook(lookIn || {}, seed);
  const kind = o.kind, D = DIMS[kind] || DIMS.human, S = shared();
  const rng = RNG(((seed >>> 0) || 7) ^ 0x9e3779b9);
  const fat = o.fat, sc = o.scale;
  const mats = [];
  const mk = (color, opt = {}) => {
    const m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: opt.r === undefined ? 0.72 : opt.r, metalness: opt.m || 0 }, opt.x || {}));
    mats.push({ m, base: new THREE.Color(color), skin: !!opt.skin, op: m.opacity });
    return m;
  };
  const add = (parent, g, m, x = 0, y = 0, z = 0, sx = 1, sy, sz) => {
    const me = new THREE.Mesh(g, m); me.position.set(x, y, z); me.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); parent.add(me); return me;
  };

  // ---- rig ----
  const group = new THREE.Group(); group.name = 'customer-' + kind;
  const rig = new THREE.Group(); rig.scale.setScalar(sc); group.add(rig);
  const root = new THREE.Group(); rig.add(root);
  const bodyPivot = new THREE.Group(); bodyPivot.position.y = D.hipY; root.add(bodyPivot);
  const headPivot = new THREE.Group(); headPivot.position.y = D.neckY - D.hipY; bodyPivot.add(headPivot);
  const headG = new THREE.Group(); headG.position.y = D.headY - D.neckY; headPivot.add(headG);
  const hatG = new THREE.Group(); headG.add(hatG);
  const shX = D.shX * (0.55 + 0.45 * fat);
  const mkArm = (side) => { const a = new THREE.Group(); a.position.set(side * shX, D.shY - D.hipY, 0); bodyPivot.add(a); a.userData = { side, seg: null, hand: null }; return a; };
  const armL = mkArm(1), armR = mkArm(-1);
  const mkLeg = (side) => { const l = new THREE.Group(); l.position.set(side * D.hipX * (0.6 + 0.4 * fat), D.hipY, 0); root.add(l); return l; };
  const legL = mkLeg(1), legR = mkLeg(-1);
  const handAnchor = new THREE.Object3D(); bodyPivot.add(handAnchor);
  const headAnchor = new THREE.Object3D(); group.add(headAnchor);
  const fxG = new THREE.Group(); group.add(fxG);
  let topY = D.headY + D.hr;        // highest point (for headAnchor)
  let face = null;                   // expression interface
  let extra = {};                    // kind specific animated bits

  const addArm = (arm, sleeveMat, handMat, o2 = {}) => {
    const r = o2.r || D.armR, len = D.armLen;
    arm.userData.seg = add(arm, gCap(r, Math.max(0.02, len - r * 1.2)), sleeveMat, 0, -len / 2, 0);
    arm.userData.hand = add(arm, gSph(12, 9), handMat, 0, -len, 0, o2.hr || D.handR);
    arm.userData.len = len;
  };
  const addLeg = (leg, legMat, shoeMat, o2 = {}) => {
    const r = o2.r || D.legR, len = D.legLen;
    if (legMat) add(leg, gCap(r, Math.max(0.02, len - 0.1)), legMat, 0, -len / 2 + 0.02, 0);
    if (shoeMat) add(leg, gSph(10, 7), shoeMat, 0, -len - 0.012, 0.03, o2.sx || 0.078, o2.sy || 0.05, o2.sz || 0.115);
  };

  // conformal patch on an ellipsoid (a spherical cap whose pole points to +Z, tilted by `down`)
  const patch = (parent, m, cx, cy, cz, rx, ry, rz, theta, down = 0, yaw = 0) => {
    const g = new THREE.Group(); g.position.set(cx, cy, cz); g.scale.set(rx * 1.012, ry * 1.012, rz * 1.012); parent.add(g);
    const me = new THREE.Mesh(gDome(theta, 20, 6), m); me.rotation.set(Math.PI / 2 + down, 0, 0); const h = new THREE.Group(); h.rotation.y = yaw; h.add(me); g.add(h); return me;
  };

  // ---- face builder (eyes / brows / mouth / cheeks on an ellipsoid or flat head) ----
  function buildFace(P) {
    const fg = new THREE.Group(); headG.add(fg);
    const place = (obj, x, y, lift = 0) => {
      if (P.flatZ != null) { obj.position.set(x, y, P.flatZ + lift); return obj; }
      if (P.surf) { const z = P.surf(x, y); N1.set(x, Math.max(0, y), z).normalize(); obj.position.set(x, y, z).addScaledVector(N1, lift); obj.quaternion.setFromUnitVectors(Z, N1); return obj; }
      const nx = x / P.rx, ny = y / P.ry, nz = Math.sqrt(Math.max(0.03, 1 - nx * nx - ny * ny)), z = nz * P.rz;
      N1.set(x / (P.rx * P.rx), y / (P.ry * P.ry), z / (P.rz * P.rz)).normalize();
      obj.position.set(x, y, z).addScaledVector(N1, lift); obj.quaternion.setFromUnitVectors(Z, N1); return obj;
    };
    const R = P.eyeR || 0.036, beadMat = P.beadMat || S.black, whiteMat = P.whiteMat || S.white, arcMat = P.arcMat || S.black;
    const eyes = [];
    const eyeDefs = P.eyes || [[-(P.eyeX || 0.095), P.eyeY === undefined ? -0.02 : P.eyeY, 1], [P.eyeX || 0.095, P.eyeY === undefined ? -0.02 : P.eyeY, 1]];
    for (const [ex, ey, es] of eyeDefs) {
      const g = place(new THREE.Group(), ex, ey, 0.002); fg.add(g);
      const r = R * es, inner = new THREE.Group(); g.add(inner);
      const bead = add(inner, gSph(12, 8), beadMat, 0, 0, 0, r, r * (P.eyeTall || 1.18), r * 0.55);
      let pup = null;
      if (P.iris) pup = add(inner, gSph(8, 6), S.black, 0, 0, r * 0.36, r * 0.52, r * 0.58, r * 0.3);
      const hl = P.noHL ? null : add(inner, gSph(8, 6), S.white, r * 0.32, r * 0.42, r * 0.44, r * 0.3, r * 0.3, r * 0.16);
      const hl2 = P.noHL ? null : add(inner, gSph(8, 6), S.white, -r * 0.3, -r * 0.3, r * 0.47, r * 0.15, r * 0.15, r * 0.1);
      const arc = add(g, gArc(0.034, 0.0085), arcMat, 0, 0, r * 0.25, es * R / 0.036);
      const white = add(g, gSph(10, 6), whiteMat, 0, 0, 0, r * 1.3, r * 1.4, r * 0.5);
      const dot = add(g, gSph(8, 6), P.dotMat || S.black, 0, 0, r * 0.48, r * 0.3, r * 0.3, r * 0.14);
      eyes.push({ g, inner, bead, pup, hl, hl2, arc, white, dot, r });
    }
    // brows
    const brows = [];
    if (P.brows !== false) {
      for (const side of [-1, 1]) {
        const g = place(new THREE.Group(), side * (P.eyeX || 0.095), (P.eyeY === undefined ? -0.02 : P.eyeY) + (P.browDY || 0.075), 0.004); fg.add(g);
        const b = add(g, gCap(0.0075, 0.042), P.browMat || S.brow); b.rotation.z = Math.PI / 2;
        brows.push({ g, b, side });
      }
    }
    // cheeks
    const cheeks = [];
    if (P.cheeks) {
      const cm = mk(P.cheeks, { r: 0.8, x: { transparent: true, opacity: 0.55, depthWrite: false } }); cm.userData.cheek = 1;
      for (const side of [-1, 1]) { const c = place(add(fg, gSph(10, 6), cm), side * (P.cheekX || 0.155), P.cheekY === undefined ? -0.075 : P.cheekY, 0.001); c.scale.set(0.042, 0.03, 0.006); cheeks.push(c); }
    }
    // mouth
    let mouth = null;
    const mY = P.mouthY === undefined ? -0.095 : P.mouthY;
    if (P.mouth === 'std' || P.mouth === 'led') {
      const mg = place(new THREE.Group(), 0, mY, 0.004); fg.add(mg);
      const dark = P.mouthMat || S.mouth, line = P.lineMat || P.mouthMat || S.brow, ms = P.mouthS || 1;
      const arc = add(mg, gArc(0.034, 0.0085), line);
      const oval = add(mg, gSph(12, 8), dark);
      const half = add(mg, gHalfLow(), dark);
      const bar = add(mg, gCap(0.0065, 0.04), line); bar.rotation.z = Math.PI / 2;
      let tongue = null, lick = null;
      if (P.mouth === 'std') {
        tongue = add(mg, gSph(8, 6), S.tongue, 0, 0, 0.004);
        lick = add(mg, gSph(8, 6), S.tongue, 0, -0.028, 0.008, 0.02, 0.03, 0.012);
      }
      mouth = {
        mode: 'smile',
        apply(mode, talkK) {
          arc.visible = oval.visible = half.visible = bar.visible = false; if (tongue) tongue.visible = false; if (lick) lick.visible = false;
          if (talkK >= 0 && mode !== 'scream' && mode !== 'bigsmile' && mode !== 'lick') { oval.visible = true; oval.scale.set(0.024 * ms, (0.006 + 0.026 * talkK) * ms, 0.01); oval.position.set(0, -0.004, 0); return; }
          switch (mode) {
            case 'smile': arc.visible = true; arc.rotation.z = Math.PI; arc.scale.setScalar(ms); arc.position.set(0, 0.014 * ms, 0); break;
            case 'frown': arc.visible = true; arc.rotation.z = 0; arc.scale.setScalar(0.8 * ms); arc.position.set(0, -0.02 * ms, 0); break;
            case 'flat': bar.visible = true; bar.scale.set(1, ms, 1); break;
            case 'tiny': oval.visible = true; oval.scale.set(0.011 * ms, 0.011 * ms, 0.008); oval.position.set(0, 0, 0); break;
            case 'open': oval.visible = true; oval.scale.set(0.022 * ms, 0.028 * ms, 0.01); oval.position.set(0, -0.006, 0); break;
            case 'scream': oval.visible = true; oval.scale.set(0.044 * ms, 0.06 * ms, 0.012); oval.position.set(0, -0.022, 0);
              if (tongue) { tongue.visible = true; tongue.scale.set(0.028, 0.02, 0.006); tongue.position.set(0, -0.058, 0.008); } break;
            case 'bigsmile': half.visible = true; half.scale.set(0.05 * ms, 0.046 * ms, 0.012); half.position.set(0, 0.012, 0);
              if (tongue) { tongue.visible = true; tongue.scale.set(0.026, 0.014, 0.006); tongue.position.set(0, -0.022, 0.006); } break;
            case 'lick': arc.visible = true; arc.rotation.z = Math.PI; arc.scale.setScalar(ms); arc.position.set(0, 0.014 * ms, 0); if (lick) lick.visible = true; break;
            default: arc.visible = true;
          }
        },
      };
    } else if (P.mouth === 'beak') {
      const bg = place(new THREE.Group(), 0, mY, 0); fg.add(bg);
      const up = new THREE.Group(), lo = new THREE.Group(); bg.add(up); bg.add(lo);
      P.beak(up, lo);
      mouth = {
        mode: 'smile',
        apply(mode, talkK) {
          let open = { smile: 0.05, frown: 0, flat: 0, tiny: 0.1, open: 0.5, scream: 1, bigsmile: 0.6, lick: 0.35 }[mode]; if (open === undefined) open = 0;
          if (talkK >= 0 && mode !== 'scream') open = 0.1 + 0.6 * talkK;
          lo.rotation.x = open * 0.6; up.rotation.x = -open * 0.14;
        },
      };
    }
    const st = { eyes: 'bead', mouth: 'smile', brow: 0, browY: 0, lx: 0, ly: 0 };
    return {
      st, eyes, fg,
      set(eyesMode, mouthMode, brow, browY) { if (eyesMode) st.eyes = eyesMode; if (mouthMode) st.mouth = mouthMode; if (brow !== undefined) st.brow = brow; st.browY = browY || 0; },
      apply(blinkK, talkK) {
        for (const e of eyes) {
          const m = st.eyes;
          const beadOn = m === 'bead' || m === 'sparkle' || m === 'half' || m === 'angry';
          e.inner.visible = beadOn; e.arc.visible = m === 'happy' || m === 'closed'; e.white.visible = m === 'wide' || m === 'white'; e.dot.visible = m === 'wide';
          if (beadOn) {
            let sy = 1, s = 1; if (m === 'half') sy = 0.5; if (m === 'angry') sy = 0.78; if (m === 'sparkle') s = 1.3;
            e.inner.scale.set(s, s * sy * (1 - 0.92 * blinkK), 1);
            e.inner.position.set(st.lx * e.r * 0.4, st.ly * e.r * 0.35 - (m === 'half' ? e.r * 0.2 : 0), 0);
            if (e.hl) { const hs = m === 'sparkle' ? 1.5 : 1; e.hl.scale.set(e.r * 0.3 * hs, e.r * 0.3 * hs, e.r * 0.16); e.hl2.scale.set(e.r * 0.15 * hs, e.r * 0.15 * hs, e.r * 0.1); }
          } else if (m === 'happy') { e.arc.rotation.z = 0; e.arc.position.y = -e.r * 0.35; }
          else if (m === 'closed') { e.arc.rotation.z = Math.PI; e.arc.position.y = e.r * 0.35; }
        }
        for (const b of brows) { b.g.rotation.z = 0; b.b.rotation.z = Math.PI / 2 + b.side * st.brow; b.b.position.y = st.browY * 0.022 - Math.abs(st.brow) * 0.006; }
        if (mouth) mouth.apply(st.mouth, talkK);
      },
    };
  }

  // ---- hats / glasses (attach to hatG / headG; head centre = origin) ----
  function buildHat(type, hr) {
    const acc = mk(o.accent, { r: 0.7 }), k = hr / 0.25; hatG.scale.setScalar(k);
    let top = hr;
    if (type === 'cap') {
      const d = add(hatG, gDome(Math.PI / 2), acc, 0, 0.055, -0.005, 0.285, 0.235, 0.28);
      d.rotation.x = -0.1; add(hatG, gSph(14, 8), acc, 0, 0.095, 0.27, 0.15, 0.014, 0.13).rotation.x = 0.12;
      add(hatG, gSph(8, 6), mk(shade(o.accent, 0.8)), 0, 0.287, -0.03, 0.022); top = 0.31;
    } else if (type === 'tophat') {
      const bl = mk(0x2c2a36, { r: 0.45 }); hatG.rotation.z = -0.06;
      add(hatG, gCyl(0.25, 0.25, 0.02, 24), bl, 0, 0.2, 0); add(hatG, gCyl(0.165, 0.155, 0.25, 24), bl, 0, 0.33, 0);
      add(hatG, gCyl(0.16, 0.16, 0.045, 24), acc, 0, 0.235, 0); top = 0.47;
    } else if (type === 'straw') {
      const st = mk(0xf2d58a, { r: 0.9 });
      add(hatG, gCyl(0.37, 0.39, 0.016, 28), st, 0, 0.165, 0).rotation.x = -0.06; add(hatG, gDome(Math.PI / 2), st, 0, 0.16, 0, 0.215, 0.15, 0.215);
      add(hatG, gCyl(0.218, 0.22, 0.04, 24), S.red, 0, 0.185, 0); top = 0.32;
    } else if (type === 'helmet') {
      const y = mk(0xffd84a, { r: 0.35 });
      add(hatG, gDome(Math.PI / 2), y, 0, 0.04, 0, 0.295, 0.25, 0.29); add(hatG, gTor(0.29, 0.016, 28), y, 0, 0.045, 0).rotation.x = Math.PI / 2;
      add(hatG, gBox(0.05, 0.02, 0.3), y, 0, 0.285, 0.0); add(hatG, gSph(10, 6), y, 0, 0.06, 0.29, 0.13, 0.012, 0.07);
      add(hatG, gBox(0.07, 0.022, 0.01), mk(0x4fbf6a), 0, 0.15, 0.272).rotation.x = -0.4; add(hatG, gBox(0.022, 0.07, 0.01), mats[mats.length - 1].m, 0, 0.15, 0.272).rotation.x = -0.4; top = 0.31;
    } else if (type === 'chef') {
      const w = mk(0xffffff, { r: 0.85 });
      add(hatG, gCyl(0.175, 0.185, 0.13, 24), w, 0, 0.245, 0);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; add(hatG, gSph(12, 8), w, Math.cos(a) * 0.11, 0.37, Math.sin(a) * 0.11, 0.115); }
      add(hatG, gSph(12, 8), w, 0, 0.41, 0, 0.14); top = 0.56;
    } else if (type === 'crown') {
      add(hatG, gCyl(0.13, 0.12, 0.075, 20), S.gold, 0, 0.255, 0);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3; add(hatG, gCone(0.036, 0.09, 4), S.gold, Math.cos(a) * 0.105, 0.33, Math.sin(a) * 0.105); add(hatG, gSph(8, 6), S.red, Math.cos(a) * 0.105, 0.385, Math.sin(a) * 0.105, 0.017); }
      add(hatG, gSph(8, 6), mk(0x6fd0ff, { r: 0.2 }), 0, 0.255, 0.128, 0.022); top = 0.4;
    }
    return top * k;
  }
  function buildGlasses(type, P) {
    const g = new THREE.Group(); headG.add(g); const ex = P.eyeX || 0.095, ey = P.eyeY === undefined ? -0.02 : P.eyeY, z = P.rz * 0.96 + 0.012;
    const frame = type === 'monocle' ? S.gold : S.glass;
    const ring = (x) => { const r = add(g, gTor(0.058, 0.0075, 14), frame, x, ey, z); r.rotation.y = x * 1.6; add(g, gSph(10, 4), type === 'sun' ? S.glass : S.lens, x, ey, z - 0.004, 0.055, 0.055, 0.006).rotation.y = x * 1.6; };
    if (type === 'monocle') { ring(ex); const ch = add(g, gArc(0.11, 0.003, 2.2), S.gold, ex + 0.1, ey - 0.07, z - 0.05); ch.rotation.set(0, -1.1, Math.PI + 0.5); }
    else { ring(-ex); ring(ex); add(g, gCap(0.006, 0.05), frame, 0, ey + 0.012, z + 0.012).rotation.z = Math.PI / 2;
      if (kind === 'invisible') for (const s of [-1, 1]) { const t = add(g, gCap(0.005, 0.16), frame, s * (ex + 0.075), ey + 0.01, z - 0.1); t.rotation.set(Math.PI / 2, 0, s * 0.25); } }
    return g;
  }

  // ---- human-ish head (human / sumo / ninja / invisible parts) ----
  function buildHair(type, hairMat) {
    const hr = D.hr, hx = D.hrx, pad = 0.013;
    const capMesh = (theta, tilt) => { const m = add(headG, gDome(theta), hairMat, 0, 0.004, -0.004, hx + pad, hr + pad, hr + pad); m.rotation.x = -tilt; return m; };
    const hatOn = o.hat !== 'none';
    const fringe = (n, y, w) => { if (hatOn) y -= 0.035; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * w; const f = add(headG, gSph(10, 6), hairMat, Math.sin(a) * (hx + 0.002), y + Math.cos(a * 2.2) * 0.012, Math.cos(a) * (hr + 0.001), 0.062, hatOn ? 0.04 : 0.05, hatOn ? 0.014 : 0.026); f.rotation.y = a; f.rotation.z = (i - (n - 1) / 2) * 0.12; } };
    if (type === 'short') { capMesh(0.52 * Math.PI, 0.5); fringe(5, 0.125, 1.5); }
    else if (type === 'bob') { capMesh(0.63 * Math.PI, 0.7); fringe(6, 0.1, 1.7); for (const s of [-1, 1]) add(headG, gSph(10, 7), hairMat, s * (hx - 0.028), -0.075, 0.0, 0.05, 0.13, 0.14); }
    else if (type === 'long') { capMesh(0.63 * Math.PI, 0.7); fringe(6, 0.1, 1.7); add(headG, gSph(14, 10), hairMat, 0, -0.17, -0.13, 0.25, 0.3, 0.13); for (const s of [-1, 1]) add(headG, gSph(10, 7), hairMat, s * (hx - 0.03), -0.12, -0.03, 0.055, 0.2, 0.13); }
    else if (type === 'twin') {
      capMesh(0.52 * Math.PI, 0.5); fringe(5, 0.125, 1.5);
      extra.tails = [];
      for (const s of [-1, 1]) { const t = new THREE.Group(); t.position.set(s * (hx + 0.02), 0.06, -0.03); headG.add(t); add(t, gSph(10, 7), hairMat, s * 0.035, -0.1, 0, 0.07, 0.125, 0.07); add(t, gSph(8, 6), S.red, s * 0.008, -0.005, 0, 0.032); t.userData.s = s; extra.tails.push(t); }
    } else if (type === 'bun') { capMesh(0.52 * Math.PI, 0.5); fringe(5, 0.125, 1.5); add(headG, gSph(12, 8), hairMat, 0, 0.275, -0.06, 0.095); topY = D.headY + 0.37; }
    else if (type === 'afro') { add(headG, gSph(20, 14), hairMat, 0, 0.13, -0.1, 0.33, 0.31, 0.32); topY = D.headY + 0.44; }
    else if (type === 'bald') { for (const s of [-1, 1]) add(headG, gSph(10, 7), hairMat, s * (hx - 0.012), 0.0, -0.08, 0.05, 0.075, 0.12); }
    else if (type === 'mage') { capMesh(0.5 * Math.PI, 0.55); const m = add(headG, gCap(0.035, 0.12), hairMat, 0, 0.275, -0.02); m.rotation.x = Math.PI / 2 - 0.25; add(headG, gSph(10, 7), hairMat, 0, 0.24, -0.12, 0.055); topY = D.headY + 0.32; }
  }

  function buildHumanBody(skinMat, clothMat, opt = {}) {
    const bw = D.bodyR[0] * fat, bd = D.bodyR[2] * (0.6 + 0.4 * fat);
    add(bodyPivot, gSph(20, 14), clothMat, 0, D.bodyY - D.hipY, 0, bw, D.bodyR[1], bd);
    add(headPivot, gCyl(0.07, 0.08, 0.08, 12), skinMat, 0, 0.0, 0);
    addArm(armL, clothMat, skinMat); addArm(armR, clothMat, skinMat);
    const pants = mk(opt.pants || shade(o.body, 0.62)), shoe = mk(opt.shoe || tintTo(o.accent, 0x554444, 0.45), { r: 0.5 });
    addLeg(legL, pants, shoe); addLeg(legR, pants, shoe);
    return { bw, bd };
  }

  // =============================== kinds ===================================
  const faceP = { rx: D.hrx, ry: D.hr, rz: D.hr * 0.98, mouth: 'std', cheeks: 0xff8fa8 };

  if (kind === 'human' || kind === 'sumo') {
    const skin = mk(o.skin, { skin: 1, r: 0.62 }), cloth = mk(o.body), hair = mk(o.hairColor, { r: 0.55 });
    add(headG, gSph(24, 16), skin, 0, 0, 0, D.hrx, D.hr, D.hr * 0.98);
    for (const s of [-1, 1]) add(headG, gSph(8, 6), skin, s * (D.hrx - 0.005), -0.02, -0.01, 0.03, 0.045, 0.035);
    const { bw, bd } = buildHumanBody(skin, cloth);
    buildHair(o.hair, hair);
    if (kind === 'sumo') {
      const obi = mk(0x3d4a78), wh = mk(0xffffff);
      add(bodyPivot, gCyl(bw * 1.03, bw * 1.035, 0.075, 24), obi, 0, 0.19, 0, 1, 1, bd / bw);
      for (const s of [-1, 1]) { const c = add(bodyPivot, gCap(0.016, 0.2), wh, s * 0.045, 0.37, bd * 0.84); c.rotation.set(-0.35, 0, s * 0.5); }
      for (let i = 0; i < 5; i++) add(bodyPivot, gSph(8, 6), wh, Math.sin(i * 2.4) * bw * 0.6, 0.02 + (i % 3) * 0.04, bd * (0.88 - Math.abs(Math.sin(i * 2.4)) * 0.25), 0.02, 0.02, 0.008);
      faceP.cheekX = 0.165; faceP.cheeks = 0xff9a9a;
    } else {
      const acc = mk(o.accent), d = o.detail;
      const fz = (y) => bd * Math.sqrt(Math.max(0.05, 1 - Math.pow((y - 0.23) / D.bodyR[1], 2)));
      if (d === 0) { for (let i = 0; i < 3; i++) add(bodyPivot, gSph(8, 6), acc, 0, 0.14 + i * 0.075, fz(0.14 + i * 0.075) + 0.002, 0.017); }
      else if (d === 1) { for (const s of [-1, 1]) { const b = add(bodyPivot, gCone(0.04, 0.06, 8), acc, s * 0.035, 0.405, fz(0.405) + 0.012); b.rotation.z = s * Math.PI / 2; } add(bodyPivot, gSph(8, 6), acc, 0, 0.405, fz(0.405) + 0.016, 0.018); }
      else if (d === 2) { const sf = add(bodyPivot, gTor(0.105, 0.036, 16), acc, 0, 0.44, 0.0); sf.rotation.x = Math.PI / 2; sf.scale.set(1.05, 1, 0.9); add(bodyPivot, gCap(0.032, 0.11), acc, 0.07, 0.36, fz(0.36) + 0.02).rotation.z = 0.2; }
      else if (d === 3) { patch(bodyPivot, mk(0xffffff, { r: 0.9 }), 0, 0.23, 0, bw, D.bodyR[1], bd, 0.78, 0.38); add(bodyPivot, gSph(8, 6), acc, 0, 0.17, fz(0.17) + 0.006, 0.03, 0.03, 0.01); }
      else { add(bodyPivot, gCyl(bw * 1.025, bw * 1.03, 0.05, 24), acc, 0, 0.2, 0, 1, 1, bd / bw); }
    }
    if (o.mustache) { for (const s of [-1, 1]) { const m = add(headG, gSph(8, 6), hair, s * 0.032, -0.066, D.hr * 0.97, 0.042, 0.016, 0.014); m.rotation.z = s * -0.28; } add(headG, gSph(8, 6), skin, 0, -0.04, D.hr * 0.985, 0.022, 0.018, 0.02); faceP.mouthY = -0.108; faceP.mouthS = 0.85; }
    face = buildFace(faceP);
    if (o.hat !== 'none') topY = Math.max(topY, D.headY + buildHat(o.hat, D.hr));
    if (o.glasses) buildGlasses(o.glasses === true ? 'std' : o.glasses, faceP);
  } else if (kind === 'ninja') {
    const skin = mk(o.skin, { skin: 1, r: 0.62 }), cloth = mk(o.body, { r: 0.85 }), dark = mk(shade(o.body, 0.75), { r: 0.85 }), red = mk(0xe04a5a);
    add(headG, gSph(24, 16), cloth, 0, 0, 0, D.hrx + 0.006, D.hr + 0.006, D.hr * 0.98 + 0.006);
    const band = add(headG, geo('ninband', () => new THREE.SphereGeometry(1, 24, 6, Math.PI / 2 - 0.82, 1.64, 1.27, 0.52)), skin, 0, 0, 0, D.hrx + 0.011, D.hr + 0.011, D.hr * 0.98 + 0.011); band.userData.k = 1;
    add(bodyPivot, gSph(20, 14), cloth, 0, D.bodyY - D.hipY, 0, D.bodyR[0] * fat, D.bodyR[1], D.bodyR[2] * (0.6 + 0.4 * fat));
    addArm(armL, cloth, dark); addArm(armR, cloth, dark); addLeg(legL, cloth, dark); addLeg(legR, cloth, dark);
    add(bodyPivot, gCyl(D.bodyR[0] * fat * 1.025, D.bodyR[0] * fat * 1.03, 0.05, 24), red, 0, 0.2, 0, 1, 1, D.bodyR[2] * (0.6 + 0.4 * fat) / (D.bodyR[0] * fat));
    const sf = add(headPivot, gTor(0.11, 0.04, 16), red, 0, 0.0, 0.01); sf.rotation.x = Math.PI / 2;
    extra.flaps = [];
    for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 0.03, 0.06, -(D.hr + 0.005)); headG.add(f); const m = add(f, gSph(10, 6), red, 0, -0.005, -0.09, 0.022, 0.008, 0.1); m.userData.k = 1; f.rotation.set(0.5, s * 0.25, 0); f.userData.s = s; extra.flaps.push(f); }
    add(headG, gTor(D.hr + 0.008, 0.016, 24), red, 0, 0.075, 0).rotation.x = Math.PI / 2 - 0.02;
    const sw = add(bodyPivot, gBox(0.022, 0.46, 0.022), mk(0x2a2630, { r: 0.4 }), 0.03, 0.34, -0.17); sw.rotation.z = 0.7; const hd = add(bodyPivot, gBox(0.032, 0.12, 0.032), red, 0.22, 0.565, -0.17); hd.rotation.z = 0.7;
    face = buildFace(Object.assign(faceP, { mouth: 'none', cheeks: null, rx: D.hrx + 0.012, ry: D.hr + 0.012, rz: D.hr * 0.98 + 0.012, browDY: 0.068 }));
  } else if (kind === 'invisible') {
    const glove = mk(0xffffff, { r: 0.6 }), shoe = mk(0x7a4a36, { r: 0.4 }), sc2 = mk(o.body);
    for (const arm of [armL, armR]) { arm.userData.len = D.armLen; arm.userData.hand = add(arm, gSph(10, 7), glove, 0, -D.armLen, 0, 0.062); add(arm.userData.hand, gCyl(0.72, 0.85, 0.7, 12), glove, 0, 1.0, 0); }
    addLeg(legL, null, shoe); addLeg(legR, null, shoe);
    const sf = add(headPivot, gTor(0.105, 0.04, 16), sc2, 0, 0.0, 0); sf.rotation.x = Math.PI / 2;
    add(headPivot, gCap(0.034, 0.13), sc2, 0.08, -0.1, 0.09).rotation.z = 0.15;
    topY = D.headY + buildHat(o.hat, D.hr);
    extra.glasses = buildGlasses(o.glasses === true ? 'std' : o.glasses, faceP);
    face = null;
  } else if (kind === 'kappa') {
    const skin = mk(o.skin, { skin: 1, r: 0.55 }), belly = mk(0xf4f2c8), shell = mk(0x7a9a48, { r: 0.5 }), shellD = mk(0x5f7d38, { r: 0.5 }), beak = mk(0xffd24a, { r: 0.4 }), dish = mk(0xeafaff, { r: 0.08 }), fr = mk(0x3f7d4a);
    add(headG, gSph(24, 16), skin, 0, 0, 0, D.hrx, D.hr, D.hr * 0.98);
    const bw = D.bodyR[0] * fat, bd = D.bodyR[2] * (0.6 + 0.4 * fat);
    add(bodyPivot, gSph(20, 14), skin, 0, 0.23, 0, bw, D.bodyR[1], bd);
    patch(bodyPivot, belly, 0, 0.23, 0, bw, D.bodyR[1], bd, 0.8, 0.22);
    add(bodyPivot, gSph(20, 14), shell, 0, 0.25, -bd * 0.55, bw * 1.02, 0.25, bd * 0.75);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; add(bodyPivot, gSph(8, 6), shellD, Math.cos(a) * 0.09, 0.25 + Math.sin(a) * 0.11, -bd * 1.22 + Math.abs(Math.cos(a)) * 0.012, 0.04, 0.045, 0.015); }
    add(bodyPivot, gSph(8, 6), shellD, 0, 0.25, -bd * 1.29, 0.045, 0.05, 0.015);
    add(headPivot, gCyl(0.07, 0.08, 0.08, 12), skin);
    addArm(armL, skin, skin, { hr: 0.062 }); addArm(armR, skin, skin, { hr: 0.062 });
    for (const a of [armL, armR]) a.userData.hand.scale.set(0.066, 0.05, 0.07);
    addLeg(legL, skin, beak, { sx: 0.09, sy: 0.035, sz: 0.13 }); addLeg(legR, skin, beak, { sx: 0.09, sy: 0.035, sz: 0.13 });
    for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.28; const c = add(headG, gCone(0.05, 0.13, 5), fr, Math.cos(a) * 0.155, 0.2, Math.sin(a) * 0.15 - 0.01); c.scale.set(1, 1, 0.45); V1.set(Math.cos(a), -0.55, Math.sin(a)).normalize(); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V1); c.rotateY(Math.PI / 2 - a); }
    add(headG, gSph(18, 8), dish, 0, 0.252, -0.01, 0.135, 0.02, 0.135); add(headG, gTor(0.132, 0.012, 20), dish, 0, 0.256, -0.01).rotation.x = Math.PI / 2;
    face = buildFace(Object.assign(faceP, { mouth: 'beak', mouthY: -0.075, cheeks: 0xffc4d0, cheekY: -0.06, cheekX: 0.17, eyeY: 0.0,
      beak(up, lo) { add(up, gSph(12, 8), beak, 0, 0.01, 0.02, 0.085, 0.03, 0.075); add(lo, gSph(12, 8), mk(0xf0b83a, { r: 0.4 }), 0, -0.012, 0.012, 0.07, 0.022, 0.06); } }));
    topY = D.headY + 0.275;
  } else if (kind === 'alien') {
    const skin = mk(o.skin, { skin: 1, r: 0.45 }), suit = mk(o.body, { r: 0.4, m: 0.25 }), glow = mk(0xfff09a, { r: 0.3, x: { emissive: 0xffd84a, emissiveIntensity: 1.2 } });
    const hrx = 0.285; faceP.rx = hrx;
    add(headG, gSph(24, 16), skin, 0, 0, 0, hrx, D.hr, D.hr * 0.98);
    add(headG, gSph(20, 14), skin, 0, 0.09, -0.02, 0.24, 0.2, 0.225);
    const bw = D.bodyR[0] * fat * 0.92, bd = D.bodyR[2] * 0.95;
    add(bodyPivot, gSph(20, 14), suit, 0, 0.23, 0, bw, D.bodyR[1], bd);
    add(bodyPivot, gCyl(bw * 1.025, bw * 1.03, 0.04, 24), glow, 0, 0.2, 0, 1, 1, bd / bw);
    const em = add(bodyPivot, gTor(0.04, 0.012, 14), glow, 0, 0.34, bd * 0.86); em.rotation.x = -0.35;
    add(headPivot, gCyl(0.06, 0.075, 0.08, 12), skin);
    addArm(armL, suit, skin); addArm(armR, suit, skin);
    const boot = mk(0xf4f4ff, { r: 0.3, m: 0.3 }); addLeg(legL, suit, boot); addLeg(legR, suit, boot);
    extra.ant = [];
    for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.1, D.hr * 0.98 + 0.02, -0.02); headG.add(a); add(a, gCyl(0.008, 0.011, 0.17, 6), skin, 0, 0.085, 0); add(a, gSph(10, 7), glow, 0, 0.185, 0, 0.035); a.rotation.z = -s * 0.35; a.userData.s = s; extra.ant.push(a); }
    face = buildFace(Object.assign(faceP, { eyes: [[-0.115, -0.025, 0.95], [0.115, -0.025, 0.95], [0, 0.075, 1.15]], brows: false, cheeks: 0xff9fd0, mouthY: -0.115, mouthS: 0.8, cheekY: -0.095, cheekX: 0.17, beadMat: mk(0x2a2458, { r: 0.12 }) }));
    topY = D.headY + D.hr + 0.24;
  } else if (kind === 'ghost') {
    const sheet = mk(o.skin, { skin: 1, r: 0.55, x: { transparent: true, opacity: 0.86, emissive: 0x8fa4e0, emissiveIntensity: 0.28, side: THREE.DoubleSide } });
    const lg = geo('ghost', () => {
      const pts = [new THREE.Vector2(0.335, 0.2), new THREE.Vector2(0.32, 0.27), new THREE.Vector2(0.3, 0.42), new THREE.Vector2(0.282, 0.66), new THREE.Vector2(0.27, 0.93)];
      for (let i = 1; i <= 9; i++) { const a = (i / 9) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0.001, 0.27 * Math.cos(a)), 0.93 + 0.27 * Math.sin(a))); }
      const g = new THREE.LatheGeometry(pts, 36); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0.45) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - (y - 0.2) / 0.25; const w = Math.sin(a * 8); p.setY(i, y + w * 0.05 * Math.max(0, k)); const rr = 1 + w * 0.05 * Math.max(0, k); p.setX(i, p.getX(i) * rr); p.setZ(i, p.getZ(i) * rr); } }
      g.computeVertexNormals(); return g;
    });
    extra.sheet = add(bodyPivot, lg, sheet, 0, -D.hipY, 0);
    addArm(armL, sheet, sheet); addArm(armR, sheet, sheet);
    face = buildFace(Object.assign(faceP, { surf(x, y) { const r = y >= 0 ? Math.sqrt(Math.max(0.01, 0.0729 - y * y)) : 0.27 - y * 0.05; return Math.sqrt(Math.max(0.001, r * r - x * x)); }, rx: 0.27, ry: 0.27, rz: 0.27, brows: true, cheeks: 0xffa8c8, eyeTall: 1.45, eyeR: 0.038, eyeX: 0.09, eyeY: 0.0, mouthY: -0.09, browDY: 0.085 }));
    extra.sheetMat = sheet; topY = 1.2;
  } else if (kind === 'robot') {
    const metal = mk(o.skin, { skin: 1, r: 0.38, m: 0.45 }), dark = mk(0x4a5468, { r: 0.4, m: 0.5 }), panel = mk(0x2c3344, { r: 0.3, m: 0.2 }), acc = mk(o.body, { r: 0.4 });
    const led = mk(0xfff3a0, { r: 0.3, x: { emissive: 0xffd84a, emissiveIntensity: 1.6 } }), off = mk(0x4a5262, { r: 0.4 }), redL = mk(0xff6a6a, { r: 0.3, x: { emissive: 0xff3a3a, emissiveIntensity: 1.4 } });
    extra.led = led; extra.redL = redL;
    const rb = (w, h, d, r) => geo('rb' + w + h + d, () => { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, r, 1.5 * Math.PI, TAU); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(d - 2 * r) / 2); return g; });
    add(headG, rb(0.44, 0.36, 0.36, 0.05), metal);
    add(headG, rb(0.34, 0.25, 0.04, 0.015), panel, 0, -0.005, 0.185);
    for (const s of [-1, 1]) { const e = add(headG, gCyl(0.045, 0.045, 0.06, 12), dark, s * 0.25, 0, 0); e.rotation.z = Math.PI / 2; }
    add(headG, gCyl(0.008, 0.008, 0.13, 6), dark, 0, 0.245, 0); extra.antBall = add(headG, gSph(10, 7), redL, 0, 0.325, 0, 0.032);
    add(headPivot, gCyl(0.06, 0.06, 0.09, 12), dark, 0, 0.01, 0);
    add(bodyPivot, rb(0.38, 0.4, 0.28, 0.045), metal, 0, 0.26, 0);
    add(bodyPivot, gCyl(0.062, 0.062, 0.02, 20), mk(0xffffff, { r: 0.3 }), -0.08, 0.33, 0.148).rotation.x = Math.PI / 2;
    extra.needle = add(bodyPivot, gBox(0.007, 0.05, 0.006), redL, -0.08, 0.33, 0.162); extra.needle.geometry = geo('needle', () => { const g = new THREE.BoxGeometry(0.008, 0.05, 0.006); g.translate(0, 0.02, 0); return g; });
    [0xff8fa8, 0x8fd0ff, 0xb9ecc0].forEach((c, i) => add(bodyPivot, gSph(8, 6), mk(c, { r: 0.3 }), 0.045 + i * 0.045, 0.36, 0.15, 0.017));
    add(bodyPivot, gBox(0.13, 0.05, 0.012), acc, 0.09, 0.27, 0.148);
    const addRoboArm = (arm) => { arm.userData.len = D.armLen; arm.userData.seg = add(arm, gCyl(0.036, 0.036, D.armLen - 0.03, 10), dark, 0, -D.armLen / 2, 0); add(arm, gSph(8, 6), metal, 0, 0, 0, 0.05); const h = new THREE.Group(); h.position.y = -D.armLen; arm.add(h); add(h, gSph(8, 6), metal, 0, 0, 0, 0.045); for (const s of [-1, 1]) add(h, gBox(0.02, 0.06, 0.04), dark, s * 0.032, -0.045, 0); arm.userData.hand = h; arm.userData.handKeep = 1; };
    addRoboArm(armL); addRoboArm(armR);
    for (const leg of [legL, legR]) { add(leg, gCyl(0.042, 0.042, D.legLen - 0.06, 10), dark, 0, -D.legLen / 2 + 0.03, 0); add(leg, rb(0.13, 0.07, 0.19, 0.025), metal, 0, -D.legLen + 0.035, 0.03); }
    face = buildFace({ flatZ: 0.208, rx: 1, ry: 1, rz: 0.2, eyeX: 0.085, eyeY: 0.025, eyeR: 0.042, eyeTall: 1, noHL: true, beadMat: led, arcMat: led, whiteMat: off, dotMat: led, brows: false, mouth: 'led', mouthY: -0.075, mouthMat: led, lineMat: led, cheeks: null });
    topY = D.headY + 0.36;
  } else if (kind === 'pigeon') {
    const body = mk(o.skin, { skin: 1, r: 0.7 }), headM = mk(shade(o.skin, 0.8), { skin: 1, r: 0.65 }), wing = mk(shade(o.skin, 0.7), { r: 0.7 }), bar = mk(0x2e2f3a), neckG = mk(0x6fc0a0, { r: 0.3, m: 0.35 }), neckP = mk(0xa888d8, { r: 0.3, m: 0.35 }), pink = mk(0xf08a90, { r: 0.5 }), beakM = mk(0x4a4650, { r: 0.4 }), belly = mk(tintTo(o.skin, 0xffffff, 0.45));
    const bg = new THREE.Group(); bg.position.y = D.bodyY - D.hipY; bg.rotation.x = 0.3; bodyPivot.add(bg);
    add(bg, gSph(20, 14), body, 0, 0, 0, D.bodyR[0] * fat, D.bodyR[1], D.bodyR[2]);
    patch(bg, belly, 0, 0, 0, D.bodyR[0] * fat, D.bodyR[1], D.bodyR[2], 0.85, 0.75);
    const tail = add(bg, gSph(10, 6), wing, 0, -0.12, -0.3, 0.1, 0.035, 0.17); tail.rotation.x = -0.5; extra.tail = tail;
    add(headPivot, gCyl(0.095, 0.13, 0.3, 14), headM, 0, 0.16, 0.035).rotation.x = 0.16;
    add(headPivot, gCyl(0.118, 0.128, 0.07, 14), neckG, 0, 0.1, 0.025).rotation.x = 0.16;
    add(headPivot, gCyl(0.11, 0.119, 0.06, 14), neckP, 0, 0.165, 0.036).rotation.x = 0.16;
    headG.position.set(0, D.headY - D.neckY, 0.07);
    add(headG, gSph(20, 14), headM, 0, 0, 0, D.hr, D.hr, D.hr);
    for (const arm of [armL, armR]) {
      const s = arm.userData.side; arm.userData.len = D.armLen; arm.userData.noStretch = 1;
      arm.userData.seg = add(arm, gSph(12, 8), wing, s * 0.012, -D.armLen * 0.55, -0.03, 0.045, D.armLen * 0.62, 0.15);
      for (let i = 0; i < 2; i++) add(arm, gBox(0.012, 0.022, 0.2), bar, s * 0.05, -D.armLen * (0.62 + i * 0.22), -0.03);
      arm.userData.hand = add(arm, gSph(8, 6), wing, 0, -D.armLen, -0.02, 0.035, 0.06, 0.08);
    }
    for (const leg of [legL, legR]) { add(leg, gCyl(0.018, 0.018, D.legLen, 6), pink, 0, -D.legLen / 2, 0); for (let i = -1; i <= 1; i++) { const t = add(leg, gCap(0.014, 0.075), pink, i * 0.035, -D.legLen + 0.012, 0.045); t.rotation.set(Math.PI / 2, 0, -i * 0.45); } }
    const orange = mk(0xff9a3a, { r: 0.25 });
    face = buildFace({ rx: D.hr, ry: D.hr, rz: D.hr, eyes: [[-0.118, 0.025, 1], [0.118, 0.025, 1]], eyeR: 0.036, eyeTall: 1, iris: true, beadMat: orange, brows: false, cheeks: null, mouth: 'beak', mouthY: -0.035,
      beak(up, lo) { const u = add(up, gCone(0.036, 0.11, 8), beakM, 0, 0.004, 0.045); u.rotation.x = Math.PI / 2; u.scale.set(1, 1, 0.6); add(up, gSph(8, 6), mk(0xf4f4f4, { r: 0.6 }), 0, 0.022, 0.012, 0.034, 0.02, 0.03); const l = add(lo, gCone(0.028, 0.085, 8), beakM, 0, -0.012, 0.035); l.rotation.x = Math.PI / 2; l.scale.set(1, 1, 0.45); } });
  }

  // shadows
  group.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = false; } });

  // ---- anchors ----
  const holdPos = new THREE.Vector3(0, D.shY - D.hipY + (kind === 'pigeon' ? 0.02 : 0.06), (kind === 'robot' ? 0.34 : kind === 'pigeon' ? 0.4 : D.bodyR[2] * (0.6 + 0.4 * fat) + 0.14));
  const eatPos = new THREE.Vector3(0, D.headY - D.hipY - D.hr * 0.62, (kind === 'pigeon' ? 0.42 : D.hr + 0.1));
  if (kind === 'ghost') { holdPos.set(0, 0.36, 0.42); eatPos.set(0, 0.5, 0.42); }
  handAnchor.position.copy(holdPos);
  const height = topY * sc;
  headAnchor.position.set(0, height + 0.1, 0);

  // ---- particles ----
  const parts = [];
  function emit(tex, x, y, z, vx, vy, vz, o2 = {}) {
    if (parts.length > 60) return;
    const T = fxTex();
    const m = new THREE.SpriteMaterial({ map: T[tex], transparent: true, depthWrite: false, opacity: 0, color: o2.color === undefined ? 0xffffff : o2.color });
    const s = new THREE.Sprite(m); s.position.set(x, y, z); fxG.add(s); s.renderOrder = 5;
    const SZ = 1.55; parts.push({ s, m, vx, vy, vz, g: o2.g || 0, life: o2.life || 0.9, t: 0, s0: (o2.s0 || 0.08) * sc * SZ, s1: (o2.s1 === undefined ? (o2.s0 || 0.08) : o2.s1) * sc * SZ, spin: o2.spin || 0, drag: o2.drag || 0, op: o2.op || 1 });
    s.scale.setScalar(0.001);
  }
  function updateParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt; const k = p.t / p.life;
      if (k >= 1) { fxG.remove(p.s); p.m.dispose(); parts.splice(i, 1); continue; }
      p.vy -= p.g * dt; if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; p.vz *= d; }
      p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
      const sz = lerp(p.s0, p.s1, Math.min(1, k * 2.5)) * ease.outBack(Math.min(1, p.t * 7)); p.s.scale.setScalar(Math.max(0.0001, sz));
      p.m.opacity = p.op * Math.min(1, k * 10) * Math.min(1, (1 - k) * 3.5); p.m.rotation += p.spin * dt;
    }
  }
  // positions in group-local space
  const HP = new THREE.Vector3();
  function headPos(dx = 0, dy = 0, dz = 0) { headG.updateWorldMatrix(true, false); group.updateWorldMatrix(true, false); V1.set(dx, dy, dz); headG.localToWorld(V1); group.worldToLocal(V1); return HP.copy(V1); }
  const rs = (a) => (Math.random() * 2 - 1) * a;

  // ---- pose ----
  const REST = 0.2;
  const zero = () => ({ ry: 0, rx: 0, rz: 0, yaw: 0, sq: 0, lean: 0, twist: 0, hx: 0, hy: 0, hz: 0, hpz: 0, aLx: 0, aLz: REST, aRx: 0, aRz: REST, lL: 0, lR: 0, hat: 0, melt: 0, eat: 0 });
  const cur = zero(), tgt = zero();
  let time = rng() * 10, state = 'idle', st = null, onDone = null, talking = false, walking = false, holding = false;
  let holdW = 0, shx = 0, blush = 0, blushT = 0, whiteK = 0, whiteT = 0, flap = 0, lam = 18;
  let blinkT = 1 + rng() * 3, blinkK = 0, talkPh = 0, lookYaw = 0, lookPitch = 0, glanceT = 2 + rng() * 4, glance = 0;
  let lookTarget = null; const lookV = new THREE.Vector3();
  const timers = {};
  const every = (key, iv, dt, fn) => { timers[key] = (timers[key] || 0) + dt; while (timers[key] >= iv) { timers[key] -= iv; fn(); } };
  const F = (e, m, b, by) => { if (face) face.set(e, m, b === undefined ? 0 : b, by); };
  const emblem = (tex, o2 = {}) => { const h = headPos(0, 0, 0); emit(tex, h.x + (o2.x || 0.2) * sc, h.y + (D.hr + 0.1) * sc, h.z + 0.1 * sc, 0, 0.22, 0, { life: o2.life || 1.0, s0: 0.11, s1: o2.s || 0.15, drag: 3 }); };
  const noFace = !face || kind === 'ninja';

  const ANIMS = {
    hello: { dur: 1.4, start() { F('happy', 'bigsmile'); if (noFace) emblem('note'); },
      fn(p, t, k) { const w = Math.sin(Math.min(1, k * 5) * Math.PI / 2) * (k > 0.85 ? (1 - k) / 0.15 : 1); p.aRz = lerp(REST, 2.45 + Math.sin(t * 15) * 0.32, w); p.aRx = -0.15 * w; p.hz = -0.12 * w; p.ry = Math.max(0, Math.sin(k * Math.PI * 2)) * 0.04 * (k < 0.5 ? 1 : 0); flap = kind === 'pigeon' ? 0 : 0; } },
    think: { dur: 1.6, start() { F('bead', 'flat', 0.12, 0.5); emblem('q', { x: 0.24, life: 1.4 }); },
      fn(p, t, k) { const w = Math.min(1, k * 6) * Math.min(1, (1 - k) * 6); p.hz = 0.3 * w; p.hy = 0.15 * w; p.hx = -0.08 * w; p.aRx = -2.05 * w; p.aRz = lerp(REST, -0.42, w); if (face) { face.st.lx = -0.9 * w; face.st.ly = 0.9 * w; } } },
    happy: { dur: 1.5, start() { F('happy', 'bigsmile'); },
      fn(p, t, k, dt) { const h = Math.abs(Math.sin(k * Math.PI * 3)); p.ry = h * 0.15; p.sq = (0.5 - h) * 0.1; p.aLz = 2.3 + Math.sin(t * 13) * 0.3; p.aRz = 2.3 - Math.sin(t * 13) * 0.3; p.hz = Math.sin(t * 6.5) * 0.14; flap = 1; every('hp', 0.22, dt, () => { const h2 = headPos(); emit(Math.random() < 0.5 ? 'spark' : 'note', h2.x + rs(0.3) * sc, h2.y + (0.15 + Math.random() * 0.2) * sc, h2.z + 0.15 * sc, rs(0.2), 0.35, 0, { life: 0.8, s0: 0.07, s1: 0.1, drag: 1.5, spin: rs(2) }); }); } },
    wow: { dur: 1.6, start() { F('sparkle', 'open', -0.1, 1); },
      fn(p, t, k, dt) { const w = Math.min(1, k * 7) * Math.min(1, (1 - k) * 5); p.lean = -0.3 * w; p.hx = -0.22 * w; p.aLz = lerp(REST, 1.25, w); p.aRz = lerp(REST, 1.25, w); p.aLx = p.aRx = -0.5 * w; p.hat = 0.08 * w * (0.5 + 0.5 * Math.sin(t * 9)); p.ry = Math.sin(Math.min(1, k * 6) * Math.PI) * 0.05; every('wow', 0.13, dt, () => { const h = headPos(); const a = Math.random() * TAU, r = (0.3 + Math.random() * 0.12) * sc; emit('spark', h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.9, h.z + 0.18 * sc, 0, 0.05, 0, { life: 0.55, s0: 0.02, s1: 0.13, spin: 3 }); }); } },
    meh: { dur: 1.4, start() { F('half', 'flat', 0, -0.3); },
      fn(p, t, k, dt) { const w = Math.min(1, k * 5) * Math.min(1, (1 - k) * 5); p.lean = 0.1 * w; p.sq = -0.035 * w; p.hz = 0.13 * w; p.hx = 0.08 * w; p.aLz = p.aRz = lerp(REST, 0.06, w); if (st.t > 0.25 && !st.f1) { st.f1 = 1; const h = headPos(D.hrx * 0.85, D.hr * 0.55, D.hr * 0.5); emit('tear', h.x, h.y, h.z, 0, -0.1, 0, { life: 0.9, s0: 0.07, g: 0.25 }); } if (st.t > 0.8 && !st.f2) { st.f2 = 1; const h = headPos(0.02, -0.1, D.hr + 0.03); emit('puff', h.x, h.y, h.z, 0.03, -0.04, 0.12, { life: 0.8, s0: 0.03, s1: 0.13, op: 0.7 }); } } },
    sad: { dur: 1.8, start() { F('bead', 'frown', -0.5, 0.3); },
      fn(p, t, k, dt) { const w = Math.min(1, k * 4) * Math.min(1, (1 - k) * 5); p.hx = 0.45 * w; p.lean = 0.22 * w; p.sq = -0.03 * w; p.aLz = p.aRz = lerp(REST, 0.05, w); p.aLx = p.aRx = -0.12 * w; if (face) face.st.ly = -0.8 * w; every('sad', 0.55, dt, () => { const s = Math.random() < 0.5 ? -1 : 1; const h = headPos(s * 0.1, -0.05, D.hr); emit('tear', h.x, h.y, h.z, 0, -0.05, 0.03, { life: 0.7, s0: 0.05, g: 1.2 }); }); } },
    cry: { dur: 2.0, start() { F('closed', 'scream', -0.6, 0.4); },
      fn(p, t, k, dt) { const w = Math.min(1, k * 6) * Math.min(1, (1 - k) * 6); p.hx = -0.3 * w; p.lean = -0.08 * w; p.ry = Math.abs(Math.sin(t * 12)) * 0.018 * w; p.aLx = p.aRx = -2.35 * w; p.aLz = p.aRz = lerp(REST, -0.32, w); p.hz = Math.sin(t * 9) * 0.06 * w; flap = 0.5; every('cry', 0.06, dt, () => { for (const s of [-1, 1]) { const h = headPos(s * 0.12, 0.0, D.hr * 0.9); emit('tear', h.x, h.y, h.z, s * (0.45 + Math.random() * 0.35), 0.7 + Math.random() * 0.5, 0.15, { life: 0.75, s0: 0.05, g: 3.2 }); } }); } },
    angry: { dur: 2.0, start() { F('angry', 'frown', 0.62, -0.2); blushT = 0.6; emblem('anger', { x: 0.2, life: 1.8, s: 0.15 }); },
      fn(p, t, k, dt) { const w = Math.min(1, k * 6) * Math.min(1, (1 - k) * 6); const s = Math.sin(t * 15); p.lL = Math.max(0, s) * -0.9 * w; p.lR = Math.max(0, -s) * -0.9 * w; p.ry = Math.abs(Math.cos(t * 15)) * 0.025 * w; p.rz = s * 0.045 * w; p.lean = 0.14 * w; p.aLx = p.aRx = 0.3 * w; p.aLz = p.aRz = lerp(REST, 0.5, w) + Math.sin(t * 40) * 0.04 * w; p.hx = 0.08 * w; flap = 0.7; if (face) face.st.mouth = Math.sin(t * 7) > 0.2 ? 'open' : 'frown'; if (k > 0.85) blushT = 0; every('ang', 0.16, dt, () => { for (const sd of [-1, 1]) { const h = headPos(sd * D.hrx * 0.6, D.hr * 0.9, 0); emit('puff', h.x, h.y, h.z, sd * 0.25, 0.55, 0, { life: 0.6, s0: 0.05, s1: 0.16, drag: 2, op: 0.85 }); } }); } },
    scream: { dur: 1.8, start() { F('wide', 'scream', -0.25, 1.2); emblem('ex', { x: 0.22, life: 0.9 }); for (let i = 0; i < 6; i++) { const h = headPos(); const a = Math.PI * (0.15 + 0.7 * (i / 5)); emit('tear', h.x + Math.cos(a) * 0.25 * sc, h.y + Math.sin(a) * 0.22 * sc, h.z + 0.1, Math.cos(a) * 0.9, Math.sin(a) * 0.9 + 0.3, 0, { life: 0.5, s0: 0.05, g: 3 }); } },
      fn(p, t, k) { const w = Math.min(1, k * 10) * Math.min(1, (1 - k) * 6); p.aLz = p.aRz = lerp(REST, 2.75 + Math.sin(t * 38) * 0.1, w); p.lean = -0.18 * w; p.hx = -0.15 * w; p.hat = 0.16 * w; shx = Math.sin(t * 75) * 0.013 * w; p.ry = Math.sin(Math.min(1, k * 8) * Math.PI) * 0.07; p.lL = Math.sin(t * 30) * 0.2 * w; p.lR = -p.lL; flap = 1; } },
    faint: { dur: 1.6, lam: 40, hold: true, start() { F('white', 'tiny', -0.3, 0.6); if (noFace && kind !== 'ninja') emblem('star'); },
      fn(p, t, k, dt) {
        const tt = Math.min(t, 1.6);
        if (kind === 'ghost') { const m = ease.inOut(clamp01((tt - 0.3) / 0.9)); p.melt = m; p.rz = tt < 0.3 ? Math.sin(tt * 22) * 0.1 : 0; p.hx = -0.2 * (1 - m); }
        else if (kind === 'robot') { const m = clamp01((tt - 0.2) / 0.5); p.rz = 0.16 * m + (tt < 0.25 ? Math.sin(tt * 60) * 0.03 : 0); p.hx = 0.5 * ease.outBounce(m); p.hz = 0.12 * m; p.aLz = p.aRz = 0.05; p.lean = 0.12 * m; extra.dead = m; every('smk', t < 2.2 ? 0.14 : 0.6, dt, () => { const h = headPos(rs(0.12), 0.2, 0); emit('puff', h.x, h.y, h.z, rs(0.08), 0.35, 0, { life: 1.2, s0: 0.06, s1: 0.26, color: 0x70747c, op: 0.8, drag: 0.6 }); }); if (tt > 0.2 && !st.f1) { st.f1 = 1; for (let i = 0; i < 5; i++) { const h = headPos(); emit('spark', h.x + rs(0.2), h.y + rs(0.15), h.z + 0.2, rs(0.8), 0.6 + rs(0.4), 0.3, { life: 0.4, s0: 0.07, s1: 0.02, g: 3 }); } } }
        else {
          if (tt < 0.32) { p.rz = Math.sin(tt * 21) * 0.09; p.hx = -0.2 * (tt / 0.32); }
          else { const f = clamp01((tt - 0.32) / 0.5), a = ease.inQuad(f); let b = 0; if (f >= 1) { const u = tt - 0.82; b = Math.abs(Math.sin(u * 13)) * 0.16 * Math.exp(-u * 6); } p.rx = -(Math.PI / 2) * a + b; p.hx = -0.25; p.aLz = p.aRz = 1.35; p.aLx = p.aRx = -0.2;
            if (f >= 1 && !st.f1) { st.f1 = 1; for (let i = 0; i < 4; i++) { const a2 = (i / 4) * TAU + 0.5; emit('star', Math.cos(a2) * 0.2, 0.25, -topY * sc * 0.8 + Math.sin(a2) * 0.15, Math.cos(a2) * 0.5, 1.1 + Math.random() * 0.4, Math.sin(a2) * 0.3, { life: 1.0, s0: 0.1, s1: 0.07, g: 2.2, spin: 4 }); emit('puff', Math.cos(a2) * 0.25, 0.06, -topY * sc * 0.5, Math.cos(a2) * 0.5, 0.15, Math.sin(a2) * 0.3, { life: 0.7, s0: 0.1, s1: 0.3, op: 0.6, drag: 2 }); } }
            if (t > 1.7) { const tw = (t % 1.9); p.lL = tw < 0.25 ? Math.sin(tw * 50) * 0.25 : 0; } }
        }
      } },
    rave: { dur: 2.2, lam: 30, start() { F('happy', 'bigsmile'); },
      fn(p, t, k, dt) { p.yaw = TAU * 2 * ease.inOut(clamp01(k / 0.8)); p.ry = Math.abs(Math.sin(k * Math.PI * 4)) * 0.14 * (k < 0.85 ? 1 : 0); p.aLz = 2.5 + Math.sin(t * 12) * 0.25; p.aRz = 2.5 - Math.sin(t * 12) * 0.25; p.hx = -0.12; flap = 1; if (k > 0.8 && face) face.st.eyes = 'sparkle'; every('rv', 0.09, dt, () => { const h = headPos(); const a = Math.random() * TAU; emit(Math.random() < 0.65 ? 'heart' : 'spark', h.x + Math.cos(a) * 0.22 * sc, h.y + 0.1 * sc, h.z + Math.sin(a) * 0.22 * sc, Math.cos(a) * 0.5, 0.7 + Math.random() * 0.5, Math.sin(a) * 0.3 + 0.1, { life: 1.0, s0: 0.05, s1: 0.13, drag: 1.6, spin: rs(1.5) }); }); } },
    eat: { dur: 1.7, start() { F('happy', 'smile'); },
      fn(p, t, k) { const up = ease.inOut(clamp01(k / 0.28)) * (1 - ease.inOut(clamp01((k - 0.66) / 0.22))); p.eat = up; const lick = k > 0.34 && k < 0.62; p.hx = 0.16 * up + (lick ? Math.sin((k - 0.34) / 0.28 * Math.PI * 2) * 0.12 : 0); p.lean = 0.08 * up; if (face) { face.st.mouth = lick ? 'lick' : k > 0.66 ? 'bigsmile' : 'smile'; }
        if (k > 0.7) { p.hz = Math.sin(t * 16) * 0.12; p.ry = Math.abs(Math.sin(t * 10)) * 0.03; if (!st.f1) { st.f1 = 1; const h = headPos(0.2, 0.2, 0.1); emit('heart', h.x, h.y, h.z, 0.1, 0.4, 0, { life: 0.9, s0: 0.05, s1: 0.13, drag: 2 }); } } } },
    shock: { dur: 1.2, lam: 40, start() { F('wide', 'tiny', -0.2, 1.2); emblem('ex', { x: 0.22, life: 0.9 }); },
      fn(p, t, k) { const w = k < 0.75 ? Math.min(1, k * 14) : 1 - (k - 0.75) / 0.25; whiteT = 0.82 * w; p.lean = -0.14 * w; p.hx = -0.1 * w; p.ry = Math.sin(clamp01(k * 9) * Math.PI) * 0.06; p.aLz = p.aRz = lerp(REST, 0.75, w); p.hat = 0.2 * w * Math.max(0, 1 - k * 2.2); st.freeze = w > 0.5; } },
    bow: { dur: 1.4, start() { F('happy', 'smile'); },
      fn(p, t, k) { const w = ease.inOut(clamp01(k / 0.32)) * (1 - ease.inOut(clamp01((k - 0.62) / 0.3))); p.lean = 0.95 * w; p.hx = 0.25 * w; p.aLz = p.aRz = lerp(REST, 0.08, w); p.aLx = p.aRx = -0.25 * w; } },
  };

  function resetFace() { if (face) { face.set('bead', 'smile', 0, 0); face.st.lx = face.st.ly = 0; } }
  function play(anim, done) {
    if (!ANIMS[anim]) anim = 'idle';
    // unwind spin so we never rotate back
    cur.yaw = cur.yaw % TAU; if (cur.yaw > Math.PI) cur.yaw -= TAU;
    blushT = 0; whiteT = 0; shx = 0; extra.dead = 0;
    for (const k in timers) timers[k] = 0;
    resetFace();
    if (anim === 'idle') { state = 'idle'; st = null; onDone = null; lam = 18; if (done) done(); return; }
    state = anim; st = { a: ANIMS[anim], t: 0, done: false }; onDone = done || null; lam = st.a.lam || 18;
    st.a.start();
  }

  function applyArm(arm, x, z, target) {
    const u = arm.userData, side = u.side;
    E1.set(x, 0, z * side, 'XYZ'); Q1.setFromEuler(E1);
    let stretch = 1;
    if (holdW > 0.002) {
      V2.copy(target).sub(arm.position); const len = V2.length(); V2.multiplyScalar(1 / Math.max(1e-5, len));
      Q2.setFromUnitVectors(DOWN, V2); Q1.slerp(Q2, holdW);
      if (!u.noStretch) stretch = lerp(1, clamp(len / u.len, 0.7, 1.7), holdW);
    }
    arm.quaternion.copy(Q1);
    if (u.seg && !u.noStretch) { u.seg.scale.y = stretch; u.seg.position.y = -u.len * stretch / 2; }
    if (u.hand && !u.noStretch) u.hand.position.y = -u.len * stretch;
  }
  const TG = new THREE.Vector3();

  function update(dt) {
    dt = Math.min(dt, 0.05); time += dt;
    const p = tgt, z0 = zero(); for (const k in z0) p[k] = z0[k];
    flap = 0; shx = 0; let freeze = false;
    // --- state anim ---
    if (st) {
      st.t += dt; const a = st.a, k = clamp01(st.t / a.dur);
      a.fn(p, st.t, k, dt); freeze = !!st.freeze;
      if (k >= 1 && !st.done) {
        st.done = true; const cb = onDone; onDone = null;
        if (!a.hold) { state = 'idle'; st = null; lam = 18; blushT = 0; whiteT = 0; resetFace(); cur.yaw = 0; tgt.yaw = 0; }
        if (cb) cb();
      }
    }
    // --- idle layer ---
    if (!freeze && state !== 'faint') {
      p.sq += Math.sin(time * 2.3) * 0.012; p.rz += Math.sin(time * 1.1) * 0.012; p.hz += Math.sin(time * 0.9 + 1) * 0.025; p.hx += Math.sin(time * 1.37) * 0.015;
      if (D.hover) p.ry += D.hover + Math.sin(time * 1.8) * 0.035;
      if (kind === 'pigeon' && state === 'idle') { const ph = (time * 1.9) % 2; p.hpz += ph < 1 ? 0.065 : 0; p.hy += Math.sin(Math.floor(time * 0.7) * 2.4) * 0.35; }
      if (kind === 'ninja' && state === 'idle' && face) face.st.lx = Math.sin(Math.floor(time * 1.3) * 1.9) > 0.3 ? Math.sin(Math.floor(time * 1.3) * 7.1) : 0;
    } else if (state === 'faint' && D.hover && kind === 'ghost') p.ry += D.hover * (1 - p.melt);
    if (walking && state !== 'faint') {
      const w = time * 9.5; p.lL += Math.sin(w) * 0.65; p.lR -= Math.sin(w) * 0.65; p.ry += Math.abs(Math.sin(w)) * 0.03; p.rz += Math.sin(w) * 0.07; p.aLx -= Math.sin(w) * 0.45; p.aRx += Math.sin(w) * 0.45;
      if (kind === 'pigeon') { p.hpz += Math.sin(w) > 0 ? 0.07 : 0; }
    }
    // --- look ---
    let ty = 0, tp = 0;
    if (lookTarget && state !== 'faint') {
      group.updateWorldMatrix(true, false); lookV.copy(lookTarget); group.worldToLocal(lookV); lookV.y -= D.headY * sc;
      ty = clamp(Math.atan2(lookV.x, lookV.z), -0.75, 0.75); tp = clamp(Math.atan2(lookV.y, Math.hypot(lookV.x, lookV.z)), -0.45, 0.45);
    }
    lookYaw = damp(lookYaw, ty, 8, dt); lookPitch = damp(lookPitch, tp, 8, dt);
    p.hy += lookYaw * 0.55; p.hx += -lookPitch * 0.5;
    glanceT -= dt; if (glanceT <= 0) { glanceT = 1.5 + Math.random() * 4; glance = Math.random() < 0.5 ? 0 : rs(0.8); }
    if (face && state === 'idle' && kind !== 'ninja') { face.st.lx = damp(face.st.lx, clamp(lookYaw * 1.6 + (lookTarget ? 0 : glance), -1, 1), 10, dt); face.st.ly = damp(face.st.ly, clamp(lookPitch * 2, -1, 1), 10, dt); }

    // --- damp & apply ---
    const L = lam; for (const k in cur) cur[k] = damp(cur[k], p[k], k === 'hpz' ? 45 : L, dt);
    holdW = damp(holdW, holding || cur.eat > 0.02 ? 1 : 0, 12, dt);
    const m = cur.melt;
    root.position.set(shx, cur.ry * (1 - m), 0);
    root.rotation.set(cur.rx, cur.yaw, cur.rz);
    root.scale.set((1 - cur.sq * 0.5) * (1 + m * 0.55), (1 + cur.sq) * (1 - m * 0.86), (1 - cur.sq * 0.5) * (1 + m * 0.55));
    bodyPivot.rotation.set(cur.lean, 0, cur.twist);
    if (kind === 'ghost') { bodyPivot.rotation.x += cur.hx * 0.5; bodyPivot.rotation.z += cur.hz * 0.6; headPivot.rotation.set(0, cur.hy, 0); extra.sheet.rotation.y = time * 0.5 - cur.hy; }
    else headPivot.rotation.set(cur.hx, cur.hy, cur.hz);
    headPivot.position.z = cur.hpz;
    hatG.position.y = cur.hat; hatG.rotation.x = -cur.hat * 1.2;
    legL.rotation.x = cur.lL; legR.rotation.x = cur.lR;
    // hand anchor + arms
    handAnchor.position.lerpVectors(holdPos, eatPos, cur.eat); handAnchor.rotation.x = -0.3 * cur.eat;
    const fl = flap ? flap * Math.abs(Math.sin(time * 26)) * 1.25 : 0;
    const pf = kind === 'pigeon' ? 1 : 0;
    applyArm(armL, cur.aLx, cur.aLz + fl * pf, TG.copy(handAnchor.position).add(V1.set(0.05, -0.03, -0.015)));
    applyArm(armR, cur.aRx, cur.aRz + fl * pf, TG.copy(handAnchor.position).add(V1.set(-0.05, -0.03, -0.015)));

    // --- face ---
    blinkT -= dt; if (blinkT <= 0) { blinkT = 1.6 + Math.random() * 3.5; blinkK = 1; }
    blinkK = Math.max(0, blinkK - dt * 7.5);
    const bk = blinkK > 0 ? Math.sin(Math.min(1, blinkK) * Math.PI) : 0;
    let talkK = -1; if (talking && state !== 'faint') { talkPh += dt * (13 + Math.sin(time * 3.1) * 4); talkK = Math.abs(Math.sin(talkPh)) * (0.55 + 0.45 * Math.sin(talkPh * 0.37 + 1)); talkK = Math.max(0, talkK); }
    if (face) face.apply(bk, talkK);
    if (talking && !face && extra.glasses) extra.glasses.position.y = Math.abs(Math.sin(talkPh += dt * 13)) * 0.006; // invisible man: glasses bob while talking
    // --- kind extras ---
    if (extra.tails) for (const t of extra.tails) t.rotation.z = t.userData.s * (0.1 + Math.sin(time * 3 + t.userData.s) * 0.06) - cur.hz * 0.8 + (cur.ry * 2) * t.userData.s;
    if (extra.flaps) for (const f of extra.flaps) { f.rotation.x = 0.5 + Math.sin(time * 5 + f.userData.s) * 0.25 + cur.ry * 3; f.rotation.y = f.userData.s * 0.25 + Math.sin(time * 3.3) * 0.2; }
    if (extra.ant) for (const a of extra.ant) { a.rotation.z = -a.userData.s * 0.35 + Math.sin(time * 4 + a.userData.s * 2) * 0.12 - cur.hz; a.rotation.x = Math.sin(time * 3.1 + a.userData.s) * 0.12 + cur.ry * 4; }
    if (extra.tail) extra.tail.rotation.x = -0.5 + Math.sin(time * 6) * 0.05 + (flap ? Math.sin(time * 26) * 0.2 : 0);
    if (kind === 'robot') {
      const dead = extra.dead || 0; extra.led.emissiveIntensity = (1.6 + Math.sin(time * 5) * 0.15) * (1 - dead) * (dead > 0 && Math.sin(time * 40) > 0.3 ? 0.3 : 1);
      extra.redL.emissiveIntensity = dead ? 0.1 : (Math.sin(time * 6) > 0 ? 1.8 : 0.4); extra.needle.rotation.z = dead ? 1.4 : Math.sin(time * 2.3) * 0.9 + (st ? Math.sin(time * 30) * 0.4 : 0);
    }
    if (kind === 'ghost') { extra.sheetMat.opacity = 0.86 * (1 - m * 0.35); }
    // --- tints ---
    blush = damp(blush, blushT, 8, dt); whiteK = damp(whiteK, whiteT, 22, dt);
    if (Math.abs(blush - (update._b || 0)) > 0.004 || Math.abs(whiteK - (update._w || 0)) > 0.004) {
      update._b = blush; update._w = whiteK;
      for (const e of mats) { e.m.color.copy(e.base); if (e.skin && blush > 0.001) e.m.color.lerp(C1.set(0xff5a4a), blush * (kind === 'human' || kind === 'sumo' || kind === 'ninja' ? 1 : kind === 'kappa' || kind === 'alien' ? 0.3 : 0.55)); if (whiteK > 0.001) e.m.color.lerp(C1.set(0xf4f6fa), whiteK); }
    }
    updateParts(dt);
  }

  const api = {
    group, height, headAnchor, handAnchor, update, play, look: o,
    setTalking(b) { talking = !!b; }, setWalking(b) { walking = !!b; },
    lookAt(v) { if (v) { if (!lookTarget) lookTarget = new THREE.Vector3(); lookTarget.copy(v); } else lookTarget = null; },
    hold(b) { holding = !!b; },
    dispose() {
      for (const p2 of parts) { fxG.remove(p2.s); p2.m.dispose(); } parts.length = 0;
      for (const e of mats) e.m.dispose();
      if (group.parent) group.parent.remove(group);
    },
  };
  Object.defineProperty(api, 'state', { enumerable: true, get() { return state; } });
  resetFace(); update(0.016);
  return api;
}
