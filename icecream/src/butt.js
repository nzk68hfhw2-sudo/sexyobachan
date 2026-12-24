// The machine in the back. Everything else in the shop is cute. This is not.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { skinNormal, labelTex } from './tex.js';
import { clamp, lerp, TAU, smooth, rand, damp } from './util.js';
import { std, mesh, G, fuse } from './core.js';

// Pressure gauge: how long the lever is held before the finger starts to circle decides what comes out.
// charge < ZN[0]: nothing (it retracts) | < ZN[1]: thin and runny | < ZN[2]: the green zone, glossy | above: far too much
export const ZN = [0.18, 0.45, 0.75];
export const zoneOf = (c) => (c < ZN[0] ? 0 : c < ZN[1] ? 1 : c < ZN[2] ? 2 : 3);
const SWEEP = 1.25; // needle: +SWEEP rad (left, empty) .. -SWEEP rad (right, full)
const ZCOL = [0xff2200, 0xffb300, 0x1fe06a, 0xff2200]; // lamp colour per zone

// smooth union of two spheres (cheeks) + a broad one behind (hips)
const C = 0.112, R = 0.165, K = 0.02;
function smin(a, b, k) { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); }
function sdf(x, y, z, info) {
  const yy = y / 1.1;
  const d1 = Math.hypot(x - C, yy, z) - R, d2 = Math.hypot(x + C, yy, z) - R;
  const cheeks = smin(d1, d2, K);
  const hips = Math.hypot(x / 1.25, (y - 0.12) / 1.0, (z + 0.12) / 0.9) - 0.19;
  if (info) { info.crease = 1 - Math.abs(clamp(0.5 + (0.5 * (d2 - d1)) / (K * 2.2), 0, 1) * 2 - 1); info.hips = hips < cheeks ? 1 : 0; }
  return smin(cheeks, hips, 0.07);
}
function surf(dx, dy, dz, out, info) {
  const ox = 0, oy = 0.02, oz = -0.04;
  let t0 = 0, t1 = 0.02;
  while (t1 < 0.6 && sdf(ox + dx * t1, oy + dy * t1, oz + dz * t1) < 0) { t0 = t1; t1 += 0.012; }
  for (let i = 0; i < 14; i++) { const tm = (t0 + t1) / 2; if (sdf(ox + dx * tm, oy + dy * tm, oz + dz * tm) < 0) t0 = tm; else t1 = tm; }
  out.set(ox + dx * t1, oy + dy * t1, oz + dz * t1);
  if (info) sdf(out.x, out.y, out.z, info);
  return out;
}

function buttGeometry() {
  const NU = 72, NV = 48, n = (NU + 1) * (NV + 1);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  const p = new THREE.Vector3(), info = {}, skin = new THREE.Color(0xf4c6a8), blush = new THREE.Color(0xf7a091), shade = new THREE.Color(0xc98972), c = new THREE.Color();
  for (let i = 0; i <= NV; i++) for (let j = 0; j <= NU; j++) {
    const th = (i / NV) * Math.PI, ph = ((j % NU) / NU) * TAU, k = i * (NU + 1) + j;
    const dx = Math.sin(th) * Math.cos(ph), dy = Math.cos(th), dz = Math.sin(th) * Math.sin(ph);
    surf(dx, dy, dz, p, info);
    pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z;
    // rosy cheeks, darker crease
    const side = p.x > 0 ? 1 : -1, bx = p.x - side * C, by = p.y / 1.1 + 0.02, bz = p.z, bl = Math.hypot(bx, by, bz) || 1;
    const bdot = Math.max(0, (bx / bl) * side * 0.45 + (by / bl) * -0.15 + (bz / bl) * 0.88);
    c.copy(skin).lerp(blush, Math.pow(bdot, 5) * 0.55);
    c.lerp(shade, info.crease * 0.95 * smooth(-0.1, 0.05, p.z) * (1 - info.hips * 0.6));
    c.lerp(shade, smooth(0.0, -0.2, p.y) * 0.25);
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    uv[k * 2] = j / NU; uv[k * 2 + 1] = i / NV;
  }
  for (let i = 0; i < NV; i++) for (let j = 0; j < NU; j++) { const a = i * (NU + 1) + j, b = a + NU + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  const nr = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i <= NV; i++) { const a = i * (NU + 1), b = a + NU; v.set(nr.getX(a) + nr.getX(b), nr.getY(a) + nr.getY(b), nr.getZ(a) + nr.getZ(b)).normalize(); nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z); }
  return g;
}

export function buildButtMachine(warnTexts) {
  const group = new THREE.Group();
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0xf3ecd2, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const dark = std(0x8f8a78, 0.6, 0.2), chrome = std(0xdfe3e6, 0.18, 1), red = new THREE.MeshPhysicalMaterial({ color: 0xd9342b, roughness: 0.3, clearcoat: 0.8 });
  const W = 0.82, H = 1.0, D = 0.56;
  const body = mesh(new RoundedBoxGeometry(W, H, D, 4, 0.05), enamel, 0, H / 2, 0); group.add(body);
  const plinth = mesh(new THREE.BoxGeometry(W * 0.96, 0.05, D * 0.96), dark, 0, 0.025, 0); group.add(plinth);
  // recessed bay under the butt, with drip tray
  const bay = mesh(new RoundedBoxGeometry(0.5, 0.5, 0.06, 3, 0.03), std(0xd9d2b6, 0.55), 0, 0.3, D / 2 - 0.02); group.add(bay);
  const tray = mesh(new RoundedBoxGeometry(0.44, 0.03, 0.26, 2, 0.012), chrome, 0, 0.045, D / 2 + 0.1); group.add(tray);
  const slats = []; for (let i = 0; i < 9; i++) { const b = mesh(new THREE.BoxGeometry(0.4, 0.004, 0.008), dark, 0, 0.062, D / 2 + 0.0 + i * 0.025, 0); group.add(b); slats.push(b); }
  fuse(slats);
  // collar where it comes out of the cabinet
  const collar = mesh(new THREE.TorusGeometry(0.265, 0.03, 12, 48), chrome, 0, 0.72, D / 2 - 0.005); collar.scale.set(1.12, 0.92, 0.6); group.add(collar);
  const bolts = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, b = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 6), dark, Math.cos(a) * 0.3, 0.72 + Math.sin(a) * 0.245, D / 2 + 0.012, 1); b.rotation.x = Math.PI / 2; group.add(b); bolts.push(b); }
  fuse(bolts);

  // ---- the butt ----
  const pivot = new THREE.Group(); pivot.position.set(0, 0.74, D / 2 + 0.02); pivot.rotation.x = 0.42; group.add(pivot);
  const jig = new THREE.Group(); pivot.add(jig);
  const uni = { uTime: { value: 0 }, uJig: { value: 0 }, uClench: { value: 0 } };
  const skinMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.52, sheen: 0.55, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xffd9cc), normalMap: skinNormal(), normalScale: new THREE.Vector2(0.12, 0.12), clearcoat: 0.06, clearcoatRoughness: 0.5 });
  skinMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uJig; uniform float uClench;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float bw = sin(position.y * 34.0 - uTime * 27.0) * cos(position.x * 13.0 + uTime * 8.0);
        float bm = smoothstep(-0.12, 0.1, position.z);
        transformed += normal * bw * uJig * 0.011 * bm;
        transformed.x *= 1.0 - uClench * 0.07 * bm;
        transformed.z += uClench * 0.012 * bm * (1.0 - abs(position.x) * 4.0);`);
  };
  const butt = new THREE.Mesh(buttGeometry(), skinMat); butt.castShadow = true; butt.receiveShadow = true; jig.add(butt);

  // ---- the exit (a tidy cartoon asterisk) ----
  const hd = new THREE.Vector3(0, -0.6, 0.8).normalize(), hp = surf(hd.x, hd.y, hd.z, new THREE.Vector3());
  const hole = new THREE.Group(); hole.position.copy(hp).addScaledVector(hd, 0.004); hole.scale.setScalar(1.7); hole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), hd); jig.add(hole);
  const hDark = std(0x4f2925, 0.9), hRing = new THREE.MeshStandardMaterial({ color: 0xd88a7b, roughness: 0.6 }), hLine = std(0xc27869, 0.7);
  const disc = mesh(new THREE.SphereGeometry(0.011, 16, 10), hDark, 0, 0, 0.002, 0); disc.scale.z = 0.4; hole.add(disc);
  const ring = mesh(new THREE.TorusGeometry(0.0125, 0.0045, 8, 20), hRing, 0, 0, 0.003, 0); hole.add(ring);
  const creases = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, cr = mesh(new THREE.CapsuleGeometry(0.0016, 0.011, 2, 5), hLine, Math.cos(a) * 0.025, Math.sin(a) * 0.025, 0.0015, 0);
    cr.rotation.z = a + Math.PI / 2; hole.add(cr); creases.push(cr);
  }
  const nozzle = new THREE.Object3D(); nozzle.position.set(0, 0, 0.012); hole.add(nozzle);

  // ---- cabinet details ----
  // pressure gauge: a big dial on a canister that stands proud of the cabinet (clear of the cheek, readable from the
  // station camera). The face shows the three zones at the angles the needle really sweeps.
  const gauge = new THREE.Group(); gauge.position.set(-0.3, 0.955, D / 2 + 0.1); gauge.scale.setScalar(1.6); group.add(gauge);
  const gBody = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.075, 28), chrome, 0, 0, -0.0225); gBody.rotation.x = Math.PI / 2; gauge.add(gBody);
  const gTex = (() => {
    const t = labelTex('', { w: 128, h: 128, bg: '#fffdf4', radius: 64 }), ctx = t.image.getContext('2d'), A = (v) => Math.PI * 1.5 + (v * 2 - 1) * SWEEP;
    const arc = (v0, v1, col, w) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(64, 70, 41, A(v0), A(v1)); ctx.stroke(); };
    arc(0, 1, '#e9e2d6', 17); arc(ZN[0], ZN[1], '#ffc83d', 17); arc(ZN[1], ZN[2], '#3fcf7f', 21); arc(ZN[2], 1, '#ff5252', 17);
    ctx.strokeStyle = '#fffdf4'; ctx.lineWidth = 2.5; for (const v of ZN) { const a = A(v); ctx.beginPath(); ctx.moveTo(64 + Math.cos(a) * 29, 70 + Math.sin(a) * 29); ctx.lineTo(64 + Math.cos(a) * 53, 70 + Math.sin(a) * 53); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.font = '900 17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const am = A((ZN[1] + ZN[2]) / 2); ctx.fillText('★', 64 + Math.cos(am) * 41, 71 + Math.sin(am) * 41);
    ctx.fillStyle = '#7a5a4a'; ctx.font = '800 16px sans-serif'; ctx.fillText('あつ', 64, 104); t.needsUpdate = true; return t;
  })();
  const gFace = mesh(new THREE.CircleGeometry(0.052, 28), new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.4 }), 0, 0, 0.0155, 0); gauge.add(gFace);
  const needle = new THREE.Group(); needle.position.set(0, -0.005, 0.018); gauge.add(needle);
  needle.add(mesh(new THREE.BoxGeometry(0.006, 0.044, 0.002), std(0x3a2a20, 0.5), 0, 0.019, 0, 0));
  needle.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 10).rotateX(Math.PI / 2), dark, 0, 0, 0, 0));
  // warning lamp (its colour follows the gauge zone while charging)
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xff5544, emissive: 0xff2200, emissiveIntensity: 0, roughness: 0.3 });
  const lamp = mesh(new THREE.SphereGeometry(0.03, 16, 10), lampMat, 0.3, 0.935, D / 2 + 0.012, 0); lamp.scale.setScalar(1.35); group.add(lamp);
  const lampBase = mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.016, 16).rotateX(Math.PI / 2), chrome, 0.3, 0.935, D / 2 + 0.004); lampBase.scale.setScalar(1.35); group.add(lampBase);
  // lever on the right side
  const leverPivot = new THREE.Group(); leverPivot.position.set(W / 2 + 0.03, 0.62, 0.08); group.add(leverPivot);
  group.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 16).rotateZ(Math.PI / 2), chrome, W / 2 + 0.02, 0.62, 0.08));
  const arm = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 10), chrome, 0, 0.12, 0); leverPivot.add(arm);
  const knob = mesh(new THREE.SphereGeometry(0.038, 18, 12), red, 0, 0.25, 0); leverPivot.add(knob);
  leverPivot.rotation.x = -0.5;
  // pipes
  const pipe = (pts, r = 0.016) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))); return mesh(new THREE.TubeGeometry(c, 24, r, 8), chrome); };
  group.add(pipe([[-W / 2 - 0.01, 0.2, 0.1], [-W / 2 - 0.06, 0.3, 0.1], [-W / 2 - 0.06, 0.7, 0.05], [-W / 2 - 0.01, 0.82, 0.0]]));
  group.add(pipe([[-0.2, H, -0.1], [-0.2, H + 0.09, -0.1], [0.05, H + 0.12, -0.12], [0.2, H + 0.06, -0.1], [0.2, H, -0.1]], 0.02));
  // stickers
  const texts = warnTexts && warnTexts.length ? warnTexts : ['のぞかない', 'なかみは ひみつ'];
  const st = (txt, x, y, w, h, rot, bg, colr) => { const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: labelTex(txt, { w: 256, h: Math.round((256 * h) / w), bg, color: colr, border: colr, bw: 5, radius: 10, size: Math.round(((256 * h) / w) * 0.42) }), roughness: 0.7 }), x, y, D / 2 + 0.002, 2); m.rotation.z = rot; group.add(m); return m; };
  st(texts[0], 0.0, 0.5, 0.26, 0.075, -0.04, '#fff36b', '#3a2a20');
  if (texts[1]) st(texts[1], -0.22, 0.2, 0.2, 0.07, 0.07, '#ffffff', '#d9342b');
  if (texts[2]) st(texts[2], 0.24, 0.16, 0.18, 0.065, -0.1, '#ffe1ea', '#8a4a5a');
  const plate = mesh(new THREE.PlaneGeometry(0.3, 0.07), new THREE.MeshStandardMaterial({ map: labelTex('とくせいソフト？', { w: 320, h: 76, bg: '#fbe9a9', color: '#8a5a2c', border: '#c79a3a', bw: 5, radius: 12, size: 40 }), roughness: 0.4, metalness: 0.3 }), 0, 0.975, D / 2 - 0.02, 2);
  plate.position.set(0, 1.02, 0.1); plate.rotation.x = -0.5; group.add(plate);

  // tick: tickle level 0..1 (the gauge creeps up with it) | wig: giggling wiggle | lean: sway under a stroking finger
  // mad: annoyance 0..1 (blush, puffed up, shaking) | sulkT: seconds left turned away | zone: lamp colour | held: pressure of the running flow
  const state = { charge: 0, open: 0, flow: 0, jig: 0, jigV: 0, squash: 0, squashV: 0, lever: 0, time: 0, lampOn: 0, tick: 0, wig: 0, lean: 0, leanV: 0, mad: 0, sulkT: 0, sulk: 0, zone: 0, held: 0, show: 0, rattle: 0 };
  const api = {
    group, butt, hole, nozzle, lever: leverPivot, knob, lamp, gauge, needle, state, hitTargets: [knob, arm, butt],
    jiggle(a = 1) { state.squashV += 5 * a; state.jig = Math.max(state.jig, a); },
    setCharge(v) { state.charge = v; }, setOpen(v) { state.open = v; }, setFlow(v) { state.flow = v; }, setLever(v) { state.leverT = v; },
    setZone(z) { state.zone = z; lampMat.emissive.setHex(ZCOL[z] || ZCOL[0]); lampMat.color.setHex(z === 1 ? 0xffd45a : z === 2 ? 0x6dffa6 : 0xff5544); },
    // stroked by dx (fraction of the screen width, signed): sway with the finger and wiggle
    stroke(dx, amt) { state.leanV += clamp(dx, -0.2, 0.2) * 42; state.wig = Math.min(1.2, state.wig + amt); },
    giggle(a) { state.squashV += 2.4 * a * (Math.random() < 0.5 ? 1 : -1); state.jig = Math.max(state.jig, 0.5 * a); state.wig = Math.min(1.2, state.wig + 0.45 * a); },
    twitch() { state.squashV += 2.6; state.jig = Math.max(state.jig, 0.45); state.leanV += rand(-1.6, 1.6); state.wig = Math.max(state.wig, 0.3); },
    rattle() { state.rattle = 1; }, // the locked lever is tried
    nozzleWorld(out) { return nozzle.getWorldPosition(out); },
    update(dt) {
      const s = state; s.time += dt;
      uni.uTime.value = s.time;
      s.jig = Math.max(0, s.jig - dt * 1.4);
      s.wig = Math.max(0, s.wig - dt * 1.7); s.mad = Math.max(0, s.mad - dt * 0.42); s.tick = Math.max(0, s.tick - dt * 0.055); s.rattle = Math.max(0, s.rattle - dt * 3);
      if (s.sulkT > 0) s.sulkT -= dt;
      const sulk0 = s.sulk; s.sulk = damp(s.sulk, s.sulkT > 0 ? 1 : 0, s.sulkT > 0 ? 9 : 5, dt);
      const tremble = s.charge * (0.35 + 0.65 * Math.abs(Math.sin(s.time * 31)));
      uni.uJig.value = s.jig + tremble * 0.5 + s.flow * 0.22 * (0.6 + 0.4 * Math.sin(s.time * 17)) + s.wig * 0.5 + s.mad * 0.55 * Math.abs(Math.sin(s.time * 37));
      uni.uClench.value = Math.max(s.charge, s.sulk * 0.85, s.mad * 0.5);
      s.squashV += (-140 * s.squash - 9 * s.squashV) * dt; s.squash += s.squashV * dt;
      s.leanV += (-90 * s.lean - 9 * s.leanV) * dt; s.lean += s.leanV * dt;
      const q = s.squash, puff = 1 + s.mad * 0.075;
      jig.scale.set((1 + q * 0.05) * puff, (1 - q * 0.07 + s.charge * 0.02) * puff, (1 + q * 0.04) * puff);
      jig.rotation.z = Math.sin(s.time * 43) * 0.012 * s.charge + q * 0.02 + s.lean * 0.16 + Math.sin(s.time * 26) * 0.035 * s.wig + Math.sin(s.time * 51) * 0.014 * s.mad;
      jig.rotation.y = s.sulk * 0.62 + s.lean * 0.1; jig.rotation.x = s.sulk * 0.1;
      jig.position.x = (Math.random() - 0.5) * 0.004 * (s.charge + s.mad * 0.7);
      skinMat.color.setRGB(1, 1 - s.mad * 0.2, 1 - s.mad * 0.26); // blush: a colour, no new shader
      const op = 1 + s.open * 1.7 + Math.sin(s.time * 20) * 0.08 * (s.charge + s.flow);
      disc.scale.set(op, op, 0.4); ring.scale.set(op, op, 1);
      creases.forEach((c, i) => { const a = (i / 8) * TAU, r = 0.025 + 0.012 * s.open + s.charge * 0.002 * Math.sin(s.time * 30 + i); c.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.0015); });
      s.lever = lerp(s.lever, s.leverT || 0, 1 - Math.exp(-14 * dt));
      leverPivot.rotation.x = -0.5 + s.lever * 1.25 + Math.sin(s.time * 60) * 0.09 * s.rattle;
      // the needle shows the pressure being built up, the pressure of the running flow, or how tickled it is
      s.show = damp(s.show, Math.max(s.charge, s.flow ? s.held : 0, s.tick), 14, dt);
      needle.rotation.z = lerp(SWEEP, -SWEEP, clamp(s.show + Math.sin(s.time * 3) * 0.008 + (s.charge + s.flow) * Math.sin(s.time * 47) * 0.012, 0, 1));
      const z = s.zone, blink = s.charge > 0.02 ? (z === 2 ? 1 : Math.sin(s.time * (z === 3 ? 38 : 16)) > 0 ? 1 : 0.15) : s.flow > 0 ? 0.8 : s.sulkT > 0 ? (Math.sin(s.time * 5) > 0 ? 0.5 : 0) : 0;
      lampMat.emissiveIntensity = blink * 2.4;
      // something still moves by itself: keep drawing at full rate until it has come to rest
      if (s.wig > 0.02 || s.mad > 0.02 || Math.abs(s.squashV) > 0.05 || Math.abs(s.leanV) > 0.02 || Math.abs(s.sulk - sulk0) > 0.0005 || s.rattle > 0) G.animating = true;
    },
  };
  void rand;
  return api;
}
