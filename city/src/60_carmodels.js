// =====================================================================
// CAR MODELS — the detailed look of the cars near the camera. 11_cars.js still owns every car (where it is, what it does)
// and still draws the far ones as boxes; this file draws the near ones instead: a lofted body per car type (one
// InstancedMesh each), its glass (one each) and the wheels of all of them (one). Nothing here is loaded from a file.
// Also here: the lean, tyre smoke and skid marks of the car being driven, and the view from inside it.
// =====================================================================
import './56_places.js'; // load order: the previous file first
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { $, camPitch, camYaw, camera, isTouch, keys, player, scene, state } from './main.js';
import { _o, carBody, carLights, cars, drive, paintCar } from './11_cars.js';
import { heli } from './18_heli.js';
import { tod } from './24_time.js';
import { tank } from './29_tank.js';
import { taxi } from './42_taxi.js';
import { patrols } from './46_patrol.js';
import { gfx, onFrame, onLevel } from './50_gfx.js';
import { COLORS, bikes, boats, ride } from './54_rides.js';
import { myCar } from './56_places.js';
import { onLang, tr } from './i18n/i18n.ts';

// ---------- the types ----------
// L length, W half width, g ground clearance, b belt line (where the glass begins), r wheel radius, ax the two axles,
// p the roof line seen from the side: [how far back from the nose 0…1, height], pl pillars, tu how wide the roof is,
// tp how much the ends narrow seen from above, n how common in traffic, dl door lines
const TY = {
  sedan: { L: 4.5, W: 0.9, g: 0.2, b: 0.92, r: 0.33, ax: [0.19, 0.8], p: [[0, 0.68], [0.05, 0.77], [0.31, 0.92], [0.44, 1.42], [0.72, 1.4], [0.86, 0.99], [1, 0.9]], pl: [0.57], tu: 0.78, tp: 0.14, n: 30 },
  kei: { L: 3.4, W: 0.74, g: 0.2, b: 0.9, r: 0.28, ax: [0.2, 0.83], p: [[0, 0.72], [0.05, 0.84], [0.2, 0.92], [0.31, 1.62], [0.93, 1.6], [1, 0.96]], pl: [0.6], tu: 0.9, tp: 0.1, n: 16 },
  suv: { L: 4.7, W: 0.96, g: 0.32, b: 1.1, r: 0.4, ax: [0.2, 0.8], p: [[0, 0.88], [0.05, 1.02], [0.28, 1.1], [0.38, 1.74], [0.9, 1.72], [0.97, 1.12], [1, 1.02]], pl: [0.54, 0.74], tu: 0.84, tp: 0.1, cl: 1, n: 14 },
  van: { L: 4.9, W: 0.93, g: 0.24, b: 1.05, r: 0.34, ax: [0.17, 0.8], p: [[0, 0.82], [0.04, 0.97], [0.12, 1.05], [0.24, 1.92], [0.97, 1.9], [1, 1.02]], pl: [0.42, 0.7], tu: 0.9, tp: 0.08, n: 10 },
  sports: { L: 4.4, W: 0.95, g: 0.14, b: 0.84, r: 0.32, ax: [0.2, 0.8], p: [[0, 0.56], [0.06, 0.7], [0.2, 0.8], [0.35, 0.84], [0.5, 1.18], [0.66, 1.16], [0.9, 0.9], [1, 0.84]], pl: [], tu: 0.72, tp: 0.18, n: 8 },
  truck: { L: 6.4, W: 1.05, g: 0.4, b: 1.25, r: 0.45, ax: [0.15, 0.78], p: [[0, 0.95], [0.02, 1.2], [0.06, 2.2], [0.27, 2.2], [0.29, 0.98], [1, 0.95]], pl: [], dl: [0.08, 0.26], tu: 0.92, tp: 0.05, ns: 1, top: 3.02, n: 8 },
  bus: { L: 9, W: 1.2, g: 0.32, b: 1.3, r: 0.48, ax: [0.2, 0.76], p: [[0, 1.25], [0.012, 1.3], [0.03, 2.95], [0.985, 2.95], [1, 1.3]], pl: [0.14, 0.27, 0.4, 0.53, 0.66, 0.79, 0.92], dl: [0.05, 0.13], tu: 0.96, tp: 0.04, ns: 1, n: 5 },
  taxi: { n: 9 }, police: { two: 1, n: 0 }, my: { L: 4.5, W: 0.95, g: 0.16, b: 0.86, r: 0.34, ax: [0.2, 0.8], p: [[0, 0.6], [0.05, 0.72], [0.2, 0.82], [0.33, 0.86], [0.47, 1.26], [0.66, 1.24], [0.88, 0.96], [1, 0.9]], pl: [0.6], tu: 0.74, tp: 0.16, my: 1 },
};
for (const k of ['taxi', 'police']) TY[k] = { ...TY.sedan, ...TY[k], [k]: 1 };
for (const k in TY) { const S = TY[k]; S.H = Math.max(...S.p.map((q) => q[1])); S.top = S.top || S.H + 0.06; S.e = Math.max(0, (S.L - 5) / 2); S.name = k; }
// which car is what: decided once, from this file's own random numbers (the city's shared sequence is not touched)
{
  let s = 20261216; const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const names = Object.keys(TY).filter((k) => TY[k].n), sum = names.reduce((a, k) => a + TY[k].n, 0);
  for (const c of cars) {
    let v = rnd() * sum, k = 0; while (v >= TY[names[k]].n) v -= TY[names[k++]].n;
    c.ty = c.mine ? 'my' : names[k]; c.e = TY[c.ty].e;
    if (c.ty === 'taxi') paintCar(c, 0xf2c230);
  }
}
// the player's own car can be any of the dealer's types (66_freedom.js): the same body, with a cabin to sit in
for (const k of ['kei', 'sedan', 'van', 'suv', 'truck', 'sports']) TY['my_' + k] = { ...TY[k], my: 1, n: 0 };
/** make car c (the player's own) a car of the dealer's type id ('my' is the custom car) */
export function setCarType(c, id) { c.ty = TY['my_' + id] ? 'my_' + id : 'my'; c.e = TY[c.ty].e; }

// ---------- materials ----------
// One shader for the paint, the trim and the lamps of a car: the vertex attribute k says which (0 paint: the car's own colour,
// 1 trim: the colour of the part, 2 head lamp, 3 tail lamp, 4 / 5 the two halves of a police light bar); the instance
// attribute st is how hard the car is braking (0…1), or -1 for a burnt wreck.
const U = { value: new THREE.Vector4(0, 0.3, 2.4, 0) }; // head lamps, tail lamps, brake lamps, which half of the light bar
function lit(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uL = U;
    s.vertexShader = 'attribute float k,st;varying float vK,vS;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvK=k;vS=st;vColor.rgb=k<.5?instanceColor.rgb:color;if(st<0.)vColor.rgb=vColor.rgb*.04+.012;');
    s.fragmentShader = 'uniform vec4 uL;varying float vK,vS;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(vK>1.5&&vS>=0.)totalEmissiveRadiance+=vColor.rgb*(vK<2.5?uL.x:vK<3.5?uL.y+vS*uL.z:abs(uL.w-vK+4.)<.5?5.:.2);');
  };
  return m;
}
const P0 = { vertexColors: true, roughness: 0.35, metalness: 0.4 }, P1 = { vertexColors: true, roughness: 0.5, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 };
// [the light paint of 低 / 中, the clear-coated paint of 高 and up] — and the same pair again, two-sided, for the player's own car (it is seen from inside)
const paints = [lit(new THREE.MeshStandardMaterial(P0)), lit(new THREE.MeshPhysicalMaterial(P1)), lit(new THREE.MeshStandardMaterial({ ...P0, side: THREE.DoubleSide })), lit(new THREE.MeshPhysicalMaterial({ ...P1, side: THREE.DoubleSide }))];
const glassM = new THREE.MeshStandardMaterial({ color: 0x18222c, transparent: true, opacity: 0.84, roughness: 0.05, metalness: 0.85 });
const wheelM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.25 });
let hi = false; // 高 and up: clear coat, and the sky's small cube map (51_sky.js makes it) mirrored in paint and glass
const DARK = 0x101114, WHITE = new THREE.Color(1, 1, 1), SOOT = new THREE.Color(0x0a0a0a);

// ---------- geometry ----------
function tag(g, c, k) {
  g.deleteAttribute('uv'); if (g.index) g = g.toNonIndexed();
  const n = g.attributes.position.count, a = new Float32Array(n * 3), q = new THREE.Color(c);
  for (let i = 0; i < n; i++) q.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('k', new THREE.BufferAttribute(new Float32Array(n).fill(k), 1));
  return g;
}
const ARC = [-1, -0.86, -0.55, 0, 0.55, 0.86, 1];
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _n = new THREE.Vector3();
/** The body of one car type: cross-sections along the car, joined into a skin. Returns [body, glass] geometries. */
function build(S) {
  const { L, W, g, b, r, H } = S, Ra = r + 0.07, P = S.p, zf = (t) => L / 2 - t * L;
  const O = [[], [], []], G = []; // the body: positions, colours, k — the glass: positions
  const top = (t) => { let i = 0; while (i < P.length - 2 && P[i + 1][0] < t) i++; const [a, ya] = P[i], [c, yc] = P[i + 1]; return ya + (yc - ya) * Math.max(0, Math.min(1, (t - a) / (c - a))); };
  let ts = P.map((q) => q[0]).concat([0.015, 0.04, 0.96, 0.985]);
  for (const a of S.ax) for (const s of ARC) ts.push(a + s * Ra / L);
  for (const p of S.pl) ts.push(p - 0.05 / L, p + 0.05 / L);
  ts = ts.sort((x, y) => x - y).filter((t, i, a) => !i || t - a[i - 1] > 0.004);
  // one cross-section (the right half, from the sill up to the middle of the roof); a cap is the same section folded onto the middle
  const sec = (t, cap) => {
    const e = Math.min(t, 1 - t) * L, w = W * (1 - S.tp * Math.max(0, 1 - e / 0.5) ** 2), y = top(t), bb = Math.min(y, b), gh = y - bb, k = Math.min(1, gh / (H - b));
    let ys = g + 0.06 * Math.max(0, 1 - e / 0.4);
    for (const a of S.ax) { const d = (t - a) * L; if (Math.abs(d) < Ra) ys = Math.max(ys, Math.min(bb - 0.14, r + Math.sqrt(Ra * Ra - d * d))); } // the wheel arch
    const wr = w - 0.1 + (W * S.tu - w + 0.1) * k, yt = bb + gh + 0.008;
    const q = [[w - 0.22, ys], [w - 0.02, ys], [w, ys + 0.07], [w + 0.012, (ys + bb) / 2 + 0.04], [w, bb - 0.05], [w - 0.05, bb], [wr, bb + gh * 0.94 + 0.004], [wr - 0.09, yt], [wr * 0.5, yt + 0.04], [0, yt + 0.05]];
    if (cap) for (const p of q) p[0] = 0;
    q.gh = gh; return q;
  };
  const tri = (dst, a, bq, c, ry, col, k) => { // a triangle, turned to face away from the inside of the car
    _a.fromArray(a); _b.fromArray(bq).sub(_a); _c.fromArray(c).sub(_a); _n.crossVectors(_b, _c); if (_n.lengthSq() < 1e-10) return;
    _a.set((a[0] + bq[0] + c[0]) / 3, (a[1] + bq[1] + c[1]) / 3 - ry, (a[2] + bq[2] + c[2]) / 3); _a.z -= Math.max(-L / 2 + 0.3, Math.min(L / 2 - 0.3, _a.z));
    if (_n.dot(_a) < 0) [bq, c] = [c, bq];
    if (dst === G) G.push(...a, ...bq, ...c); else { O[0].push(...a, ...bq, ...c); for (let i = 0; i < 3; i++) { O[1].push(col.r, col.g, col.b); O[2].push(k); } }
  };
  const st = [sec(0, 1), ...ts.map((t) => sec(t)), sec(1, 1)], tt = [0, ...ts, 1], dark = new THREE.Color(DARK);
  for (let i = 0; i < st.length - 1; i++) {
    const A = st[i], B = st[i + 1], za = zf(tt[i]), zb = zf(tt[i + 1]), mid = (tt[i] + tt[i + 1]) / 2, cap = !i || i === st.length - 2;
    const pillar = S.pl.some((p) => Math.abs(mid - p) < 0.05 / L), slope = !cap && Math.abs(A.gh - B.gh) > 0.2; // slope: a windscreen or a rear window
    for (let j = 0; j < 9; j++) {
      const glass = !pillar && (j === 5 ? Math.max(A.gh, B.gh) > 0.3 : j > 6 && slope), trim = j < 1 || (S.cl && j < 3) || (S.two && j < 4);
      for (const sx of [1, -1]) {
        const pa = [A[j][0] * sx, A[j][1], za], pb = [A[j + 1][0] * sx, A[j + 1][1], za], pc = [B[j + 1][0] * sx, B[j + 1][1], zb], pd = [B[j][0] * sx, B[j][1], zb], ry = j ? b * 0.7 : 9;
        tri(glass ? G : O, pa, pb, pc, ry, trim ? dark : WHITE, trim ? 1 : 0); tri(glass ? G : O, pa, pc, pd, ry, trim ? dark : WHITE, trim ? 1 : 0);
      }
    }
  }
  const geo = (pos) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return q; };
  const skin = geo(O[0]); skin.setAttribute('color', new THREE.Float32BufferAttribute(O[1], 3)); skin.setAttribute('k', new THREE.Float32BufferAttribute(O[2], 1));
  // ---- the parts added to the skin: lamps, grille, plates, mirrors, door lines, the dark tub inside, seats
  const parts = [toCreasedNormals(skin, 0.7)];
  const put = (q, x, y, z, c, k = 1) => parts.push(tag(q.translate(x, y, z), c, k));
  const bx = (w, h, d, x, y, z, c, k, rx) => { const q = new THREE.BoxGeometry(w, h, d); if (rx) q.rotateX(rx); put(q, x, y, z, c, k); };
  const two = (w, h, d, x, y, z, c, k, rx) => { bx(w, h, d, x, y, z, c, k, rx); bx(w, h, d, -x, y, z, c, k, rx); };
  const y0 = top(0), y1 = top(1), wn = W * (1 - S.tp), zF = L / 2, gF = g + 0.06, yh = Math.min(y0 - 0.1, g + 0.5), yl = Math.min(y1, b) - 0.1;
  let li = P.length - 1; while (P[li][1] <= b + 0.2) li--;
  const cw = P[P.findIndex((q, i) => P[i + 1][1] > b + 0.2)][0], ce = P[li][0], cz = zf(cw); // the cowl (foot of the windscreen) and the end of the roof
  two(0.34, 0.12, 0.08, wn - 0.21, yh, zF, 0xfff6d8, 2); bx(2 * wn - 0.84, 0.1, 0.06, 0, yh, zF, DARK); // head lamps, grille
  bx(2 * wn - 0.3, 0.12, 0.06, 0, gF + 0.09, zF, DARK); bx(0.34, 0.13, 0.03, 0, (yh + gF) / 2 + 0.03, zF + 0.03, 0xf2f2ea); // air intake, number plate
  two(0.32, 0.12, 0.08, wn - 0.2, yl, -zF, 0xff2a2a, 3); bx(0.34, 0.13, 0.03, 0, yl - 0.02, -zF - 0.03, 0xf2f2ea); bx(2 * wn - 0.3, 0.1, 0.06, 0, gF + 0.08, -zF, DARK); // tail lamps, plate, rear valance
  two(0.15, 0.1, 0.07, W + 0.06, b + 0.07, cz - 0.12, 0xffffff, 0); // mirrors
  const dl = S.dl || [cw + 0.012, ...S.pl.slice(0, 1), ce - 0.02];
  dl.forEach((t, i) => { two(0.012, b - g - 0.14, 0.014, W + 0.008, (b + g) / 2 + 0.03, zf(t), 0x08090b); if (i) two(0.02, 0.03, 0.13, W + 0.012, b - 0.13, zf(t) + 0.14, 0xc8ccd2); }); // door lines, handles
  const tw = 2 * W - 0.08 - 1.28 * r, yLow = y0 - 0.08, ze = zf(P[li + 1][0]) + 0.06;
  bx(tw, yLow - g, L - 0.3, 0, (yLow + g) / 2, 0, 0x0b0c0e); bx(tw, b - 0.03 - yLow, cz - ze, 0, (b - 0.03 + yLow) / 2, (cz + ze) / 2, 0x0b0c0e); // the tub: what is behind the arches and under the glass
  const sh = Math.min(0.46, H - b - 0.12), sx = 0.38 * W / 0.9;
  if (S.my) { // the player's own car: a cabin to sit in
    const SEAT = 0x3a3d47, sy = g + 0.3;
    two(0.46, 0.12, 0.5, sx, sy, cz - 0.95, SEAT); two(0.46, 0.6, 0.1, sx, sy + 0.32, cz - 1.24, SEAT, 1, -0.2); two(0.22, 0.14, 0.08, sx, sy + 0.66, cz - 1.31, SEAT); // seats: cushion, back, head rest
    bx(tw, 0.24, 0.34, 0, b - 0.13, cz - 0.2, 0x2b2e36); bx(0.34, 0.1, 0.1, -sx, b + 0.01, cz - 0.3, 0x1c1e24); bx(0.26, 0.05, 0.02, -sx, b + 0.0, cz - 0.352, 0x7fe0ff, 2); // dashboard, instrument hood, dials
    bx(0.24, 0.16, 0.02, 0, b - 0.12, cz - 0.375, 0x3a6a8a, 2); bx(0.2, 0.22, 0.9, 0, sy + 0.05, cz - 0.85, 0x2b2e36); // screen, centre console
    put(new THREE.TorusGeometry(0.17, 0.022, 6, 16).rotateX(-0.35), -sx, b + 0.02, cz - 0.55, 0x4a4e58); bx(0.05, 0.05, 0.3, -sx, b - 0.03, cz - 0.42, 0x1c1e24, 1, -0.35); bx(0.3, 0.035, 0.03, -sx, b + 0.02, cz - 0.55, 0x4a4e58); // steering wheel
    two(0.05, 0.34, 1.2, W - 0.1, b - 0.2, cz - 0.9, 0x2b2e36); // door trim
  }
  if (S.name === 'my') { // the custom car: a wing and two exhausts
    bx(2 * wn - 0.2, 0.03, 0.24, 0, y1 + 0.17, -zF + 0.16, 0xffffff, 0); two(0.05, 0.16, 0.1, wn - 0.3, y1 + 0.08, -zF + 0.16, DARK); two(0.1, 0.08, 0.12, 0.42, g + 0.05, -zF, 0x8a8f99); // wing, exhausts
    bx(0.5, 0.03, 0.03, 0, y1 + 0.02, -zF + 0.03, 0xff2a2a, 3);
  } else if (!S.ns && !S.my) { two(0.46, sh + 0.1, 0.12, sx, b + sh / 2 - 0.05, cz - 0.9, 0x1d1f24); bx(tw - 0.1, sh, 0.12, 0, b + sh / 2 - 0.05, zf(ce) + 0.15, 0x1d1f24); } // seat backs seen through the glass
  if (S.taxi) bx(0.4, 0.15, 0.18, 0, H + 0.14, zf(0.52), 0xffe9a0, 2); // roof sign
  if (S.police) { bx(1.2, 0.05, 0.3, 0, H + 0.08, zf(0.55), DARK); bx(0.56, 0.12, 0.26, -0.29, H + 0.15, zf(0.55), 0xff2020, 4); bx(0.56, 0.12, 0.26, 0.29, H + 0.15, zf(0.55), 0x2060ff, 5); } // light bar
  if (S.name === 'truck') bx(2 * W, 2, L * 0.69, 0, 2, zf(0.3) - L * 0.345, 0xdfe2e6); // cargo box
  if (S.name === 'bus') for (let i = 0; i < 9; i++) two(0.8, 0.55, 0.1, 0.68, b + 0.22, zf(0.13 + i * 0.095), 0x23303a); // rows of seats
  if (S.name === 'bus') bx(1.3, 0.2, 0.04, 0, 2.72, zf(0.028) + 0.03, 0xffb040, 2); // destination sign
  return [mergeGeometries(parts), toCreasedNormals(geo(G), 0.7)];
}
// one wheel for every car: tyre and rim turned on a lathe, 1 m in radius (scaled to the car), the outside facing +x
const wheelG = (() => {
  const g = new THREE.LatheGeometry([[0.97, -0.3], [1, -0.24], [1, 0.24], [0.96, 0.31], [0.7, 0.32], [0.66, 0.27], [0.6, 0.2], [0.22, 0.24], [0, 0.26]].map((p) => new THREE.Vector2(p[0], p[1])), 12).rotateZ(-Math.PI / 2);
  const p = g.attributes.position, a = new Float32Array(p.count * 3), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const rad = Math.hypot(p.getY(i), p.getZ(i)); q.set(rad > 0.68 ? 0x0d0d0f : rad < 0.3 || (i / 9 | 0) % 2 ? 0xaab0ba : 0x26282d).toArray(a, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
})();

// ---------- the instanced meshes ----------
const CAP = 48; // the most detailed cars of one type at a time
function inst(g, m, n, shadow) { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0; o.visible = false; o.castShadow = !!shadow; o.setColorAt(0, WHITE); scene.add(o); return o; }
// (a detailed car throws its shadow with the old box, stretched to its size: the shadow map draws 12 triangles instead of the whole body)
const shade = inst(carBody.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), CAP + patrols.length, 1);
const wheels = inst(wheelG, wheelM, (CAP + patrols.length) * 4), kinds = {}; // kinds: the types built so far (a type is built the first time one of its cars comes near)
function kind(name) {
  const S = TY[name], n = S.my ? 1 : S.police ? patrols.length : CAP, [bg, gg] = build(S);
  const st = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); bg.setAttribute('st', st);
  return (kinds[name] = { S, st, n: 0, tris: (bg.attributes.position.count + gg.attributes.position.count) / 3, body: inst(bg, paints[(S.my ? 2 : 0) + (hi ? 1 : 0)], n), glass: inst(gg, glassM, n) });
}
onLevel((P) => { hi = P.reflections; for (const k in kinds) kinds[k].body.material = paints[(kinds[k].S.my ? 2 : 0) + (hi ? 1 : 0)]; });
// how far the detailed cars reach, and how many at most: [metres, cars] (低 keeps the boxes everywhere)
const LOD = { low: [0, 0], medium: isTouch ? [16, 3] : [38, 8], high: isTouch ? [42, 12] : [80, 30], ultra: [120, CAP] };

// ---------- the other machines: bike, boat, helicopter, tank — finer shapes on the same objects (中 and up; 低 keeps the old ones) ----------
{
  const P = [], part = (q, x, y, z, c) => P.push(tag(q.translate(x, y, z), c, 0)), done = () => mergeGeometries(P.splice(0));
  const cyl = (r1, r2, h, n, rx, rz) => { const q = new THREE.CylinderGeometry(r1, r2, h, n); if (rx) q.rotateX(rx); if (rz) q.rotateZ(rz); return q; };
  const b = (w, h, d, x, y, z, c, rx) => { const q = new THREE.BoxGeometry(w, h, d); if (rx) q.rotateX(rx); part(q, x, y, z, c); };
  const GREY = 0x8a8f99, BLK = 0x15161a, STEEL = 0xc8ccd2, SNOW = 0xf2f4f8, BLUE = 0x2f6fd6, NAVY = 0x16263a, H = Math.PI / 2;
  const bike = (c) => {
    for (const z of [0.78, -0.72]) { part(new THREE.TorusGeometry(0.29, 0.07, 6, 14).rotateY(H), 0, 0.36, z, BLK); part(cyl(0.23, 0.23, 0.05, 10, 0, H), 0, 0.36, z, GREY); } // wheels
    b(0.3, 0.24, 0.52, 0, 0.93, 0.14, c); b(0.24, 0.32, 0.4, 0, 0.76, 0.44, c, -0.3); b(0.26, 0.09, 0.62, 0, 0.9, -0.4, 0x1d1f26); b(0.3, 0.36, 0.46, 0, 0.5, 0.04, GREY); // tank, fairing, seat, engine
    part(cyl(0.05, 0.06, 0.9, 8, H), 0.19, 0.42, -0.5, STEEL); for (const s of [-1, 1]) part(cyl(0.03, 0.03, 0.78, 6, -0.36), s * 0.11, 0.7, 0.66, STEEL); // exhaust, fork
    b(0.7, 0.05, 0.05, 0, 1.13, 0.5, 0x1d1f26); b(0.18, 0.16, 0.1, 0, 0.98, 0.72, 0xfff6d8); b(0.14, 0.04, 0.46, 0, 0.76, 0.78, c); b(0.16, 0.05, 0.5, 0, 0.78, -0.72, c); b(0.12, 0.06, 0.04, 0, 0.84, -0.98, 0xff2a2a); // bars, lamp, mudguards, tail lamp
    return done();
  };
  const boat = (c) => {
    const hull = (w, h, y, col) => { // a box drawn to a point at the bow, narrower at the keel
      const q = new THREE.BoxGeometry(w, h, 7.4, 2, 1, 8), p = q.attributes.position;
      for (let i = 0; i < p.count; i++) { const t = (p.getZ(i) + 3.7) / 7.4; p.setX(i, p.getX(i) * (t > 0.45 ? 1 - ((t - 0.45) / 0.55) ** 2 * 0.94 : 1) * (h > 0.5 && p.getY(i) < 0 ? 0.6 : 1)); }
      q.computeVertexNormals(); part(q, 0, y, 0.65, col);
    };
    hull(2.6, 0.95, 0.27, c); hull(2.72, 0.1, 0.8, SNOW);
    b(1.5, 0.5, 1.3, 0, 1.1, -1.3, SNOW); b(1.42, 0.42, 1.22, 0, 1.56, -1.3, NAVY); b(1.56, 0.06, 1.4, 0, 1.8, -1.3, SNOW); b(1.6, 0.2, 0.5, 0, 0.95, 0.9, 0xb08a5a); b(0.5, 0.75, 0.5, 0, 0.95, -3.2, 0x1d1f26); // cabin, glass, roof, bench, engine
    return done();
  };
  const swap = [], BK = {}; // [mesh, the old shape, the new one]
  for (const v of bikes) { const c = COLORS[v.i % COLORS.length]; swap.push([v.m, v.m.geometry, BK[c] || (BK[c] = bike(c))]); }
  for (const v of boats) swap.push([v.m, v.m.geometry, boat(COLORS[(v.i * 3 + 1) % COLORS.length])]);
  // helicopter: a rounded cabin with a glass nose, a tapering boom, tube skids
  const cab = tag(new THREE.SphereGeometry(1, 12, 8).rotateX(H).scale(0.95, 0.85, 2), 0, 0), cp = cab.attributes.position, cc = cab.attributes.color, k = new THREE.Color();
  for (let i = 0; i < cp.count; i += 3) { // the glass: whole panels of the front, above the waist
    const x = cp.getX(i) + cp.getX(i + 1) + cp.getX(i + 2), y = cp.getY(i) + cp.getY(i + 1) + cp.getY(i + 2), z = Math.min(cp.getZ(i), cp.getZ(i + 1), cp.getZ(i + 2));
    k.set(z > 0.3 && Math.sin((Math.floor(Math.atan2(y, x) / Math.PI * 6) + 0.5) * Math.PI / 6) > -0.3 ? NAVY : BLUE); for (let j = 0; j < 3; j++) k.toArray(cc.array, (i + j) * 3); }
  P.push(cab.translate(0, 1.5, 0.25));
  part(cyl(0.12, 0.32, 3.8, 8, -H), 0, 1.8, -3.3, BLUE); b(0.12, 1.5, 0.8, 0, 2.5, -4.9, SNOW); b(1.4, 0.08, 0.5, 0, 1.95, -4.7, SNOW); b(0.9, 0.45, 1.6, 0, 2.3, -0.2, BLUE); b(0.3, 0.4, 0.3, 0, 2.55, 0, BLK); // boom, fin, tailplane, engine cover, mast
  for (const s of [-1, 1]) { part(cyl(0.06, 0.06, 3.3, 6, H), s * 0.95, 0.06, 0.2, BLK); b(0.08, 0.75, 0.08, s * 0.9, 0.42, 1, BLK); b(0.08, 0.75, 0.08, s * 0.9, 0.42, -0.7, BLK); } // skids
  swap.push([heli.grp.children[0], heli.grp.children[0].geometry, done()]);
  // tank: road wheels on the tracks, track guards, lamps, an exhaust; a hatch and an aerial on the turret
  for (const s of [-1, 1]) { for (let z = -2.2; z < 2.3; z += 1.1) part(cyl(0.4, 0.4, 0.06, 10, 0, H), s * 2.2, 0.47, z, 0x3a4030); b(0.95, 0.1, 5.7, s * 1.75, 1.02, 0, 0x4a5a30); b(0.24, 0.16, 0.1, s * 1.15, 1.4, 2.62, 0xfff6d8); }
  b(0.5, 0.3, 0.6, 0.9, 1.7, -2.3, BLK);
  const hullX = new THREE.Mesh(done(), wheelM); tank.grp.add(hullX);
  part(cyl(0.42, 0.42, 0.1, 10), -0.4, 0.85, -0.3, 0x3c4a25); part(cyl(0.015, 0.015, 1.8, 4), 0.9, 1.7, -1, BLK); b(0.9, 0.6, 0.3, 0, 0.42, 1.3, 0x55653a);
  const turX = new THREE.Mesh(done(), wheelM); tank.tur.add(turX);
  onLevel((Q, lv) => { const lo = lv === 'low'; for (const q of swap) q[0].geometry = q[lo ? 1 : 2]; hullX.visible = turX.visible = !lo; });
}

// ---------- tyre smoke and skid marks (the car being driven) ----------
const PUFFS = 28, MARKS = 140, puffs = [], ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const smoke = inst(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xcfd2d6, transparent: true, opacity: 0.16, depthWrite: false }), PUFFS);
const skid = inst(new THREE.PlaneGeometry(0.2, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x08080a, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MARKS);
for (let i = 0; i < PUFFS; i++) puffs.push({ t: 0, x: 0, y: 0, z: 0, s: 1 });
let puffN = 0, markN = 0, puffT = 0; const last = [null, null]; // (last: where each rear wheel laid its previous mark)
smoke.count = PUFFS; for (let i = 0; i < PUFFS; i++) smoke.setMatrixAt(i, ZERO);

// ---------- the view from inside ----------
export const carView = { inside: false, foot: false }; // foot: the view from the eyes, on foot (66_freedom.js)
let hidden = false; // the player's figure is put away while the view is inside
export function toggleView() { if (state !== 'play') return; if (drive.car) carView.inside = !carView.inside; else if (!ride.v && !heli.ride && !tank.ride) carView.foot = !carView.foot; }
addEventListener('keydown', (e) => { if (e.code === 'KeyP' && !e.repeat) toggleView(); });
let viewBtn = null;
if (isTouch) {
  viewBtn = document.createElement('button'); viewBtn.id = 'tView'; viewBtn.className = 'hide';
  viewBtn.style.cssText = 'position:absolute;right:calc(max(20px,env(safe-area-inset-right)) + 158px);bottom:max(14px,env(safe-area-inset-bottom));width:62px;height:62px;border-radius:50%;border:2px solid var(--cy);background:var(--pn);color:var(--cy);font-weight:900;font-size:13px;pointer-events:auto';
  $('hud').appendChild(viewBtn);
  viewBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); toggleView(); });
  onLang(() => { viewBtn.textContent = tr('視点', 'VIEW'); });
}
// the sign on the roof while the player works as a taxi
const sign = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.18), new THREE.MeshBasicMaterial({ color: 0xffe14a })); sign.visible = false; scene.add(sign);

// ---------- every frame ----------
const near = [], _w = new THREE.Object3D(), _mc = new THREE.Matrix4(), _m = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _v = new THREE.Vector3(), _s = new THREE.Vector3();
_w.rotation.order = 'YXZ';
let wn = 0, flashT = 0;
/** one detailed car: body, glass and four wheels. o: x y z yaw rx rz; sp speed; lean: [pitch, roll] of the body on its springs */
function draw(K, o, color, burnt, brake, spin, steer, pitch, roll) {
  const S = K.S, i = K.n++, flip = Math.cos(o.rx) * Math.cos(o.rz) < 0, r = S.r;
  const y = o.y + (Math.abs(Math.sin(o.rx)) + Math.abs(Math.sin(o.rz))) * 0.6 + (flip ? S.H : 0);
  _o.position.set(o.x, y, o.z); _o.rotation.set(o.rx, o.yaw, o.rz); _o.updateMatrix(); _mc.copy(_o.matrix);
  if (pitch || roll) { _o.rotation.set(o.rx + pitch, o.yaw, o.rz + roll); _o.updateMatrix(); }
  shade.setMatrixAt(wn / 4, _m.copy(_mc).scale(_s.set(S.W / 0.95, S.H / 1.64, S.L / 4.4)));
  K.body.setMatrixAt(i, _o.matrix); K.glass.setMatrixAt(i, _o.matrix); K.body.setColorAt(i, color); K.glass.setColorAt(i, burnt ? SOOT : WHITE); K.st.array[i] = burnt ? -1 : brake;
  for (let k = 0; k < 4; k++) {
    const left = k & 1, front = k < 2;
    _w.position.set((W_X(S)) * (left ? 1 : -1), r, (0.5 - S.ax[front ? 0 : 1]) * S.L); _w.rotation.set(left ? spin : -spin, (front ? steer : 0) + (left ? 0 : Math.PI), 0); _w.scale.setScalar(r); _w.updateMatrix();
    _m.multiplyMatrices(_mc, _w.matrix); wheels.setMatrixAt(wn, _m); wheels.setColorAt(wn++, burnt ? SOOT : WHITE);
    if (!front && o === drive.car) trail(left, _m.elements[12], _m.elements[14], o);
  }
  return _o.matrix;
}
const W_X = (S) => S.W - 0.02 - 0.32 * S.r;
let slipping = false;
/** the rear wheels of the driven car: smoke and a mark on the road while it slides or brakes hard */
function trail(k, x, z, c) {
  if (!slipping || c.y > 0.02) { last[k] = null; return; }
  const p = last[k];
  if (p) {
    const dx = x - p[0], dz = z - p[1], d = Math.hypot(dx, dz);
    if (d < 0.7) return;
    if (d < 4) { _w.position.set((x + p[0]) / 2, 0.04, (z + p[1]) / 2); _w.rotation.set(0, Math.atan2(dx, dz), 0); _w.scale.set(1.2, 1, d + 0.05); _w.updateMatrix(); skid.setMatrixAt(markN++ % MARKS, _w.matrix); skid.count = Math.min(markN, MARKS); skid.visible = true; skid.instanceMatrix.needsUpdate = true; }
  }
  last[k] = [x, z];
  if (puffT <= 0) { const q = puffs[puffN++ % PUFFS]; q.t = 0.9; q.x = x; q.y = 0.25; q.z = z; q.s = 0.22 + Math.random() * 0.16; if (k) puffT = 0.05; }
}
onFrame((dt) => {
  const [R, max] = LOD[gfx.level], cx = camera.position.x, cz = camera.position.z, dc = state === 'play' ? drive.car : null;
  if (!dc) carView.inside = false;
  const inside = carView.inside;
  for (const k in kinds) kinds[k].n = 0;
  wn = 0; near.length = 0;
  if (R) for (const c of cars) { const d = (c.x - cx) ** 2 + (c.z - cz) ** 2; if (d < R * R) { c.d = c === dc ? 0 : d; near.push(c); } }
  if (near.length > max) { near.sort((p, q) => p.d - q.d); near.length = max; }
  if (inside && !near.includes(dc)) near.push(dc); // the view from inside needs the real car, whatever the quality
  // lamps: on by themselves after dark; the light bar of a police car blinks
  const dark = Math.max(0, Math.min(1, (tod.emi - 1.25) / 0.4));
  flashT += dt; U.value.set(dark * 2.6, 0.25 + dark * 0.9, 2.2 + dark, Math.floor(flashT * 6) % 2);
  const env = hi ? scene.environment : null;
  for (const m of [paints[1], paints[3], glassM]) if (m.envMap !== env) { m.envMap = env; m.envMapIntensity = m === glassM ? 1 : 0.55; m.needsUpdate = true; }
  puffT -= dt;
  let cam = null, roofY = 0;
  for (const c of near) {
    const K = kinds[c.ty] || kind(c.ty), S = K.S, me = c === dc, sp = me ? drive.v : c.mode ? 0 : c.cur;
    const acc = dt > 0 && c.ps !== undefined ? (sp - c.ps) / dt : 0; c.ps = sp;
    c.sn = ((c.sn || 0) + sp * dt / S.r) % 6.2832;
    const braking = me ? acc * Math.sign(sp) < -Math.abs(sp) * 0.75 - 4 || keys.KeyV : c.mode === 0 && (acc < -1.5 || sp < 0.4);
    c.bk = braking ? 1 : Math.max(0, (c.bk || 0) - dt * 5);
    let pitch = 0, roll = 0, steer = 0;
    if (me) { // the springs: the nose lifts when it pulls away and dips under the brakes; the body leans out of a corner
      const k = Math.min(1, dt * 6), sl = drive.slip || 0;
      c.lp = (c.lp || 0) + (Math.max(-0.05, Math.min(0.045, -acc * 0.0022)) - (c.lp || 0)) * k;
      c.lr = (c.lr || 0) + (Math.max(-0.07, Math.min(0.07, -(drive.steer || 0) * Math.min(1, Math.abs(sp) / 22) * 0.06 * (1 + sl))) - (c.lr || 0)) * k;
      pitch = c.lp; roll = c.lr; steer = -(drive.steer || 0) * 0.5;
      slipping = Math.abs(sp) > 7 && (sl > 0.2 || (braking && Math.abs(sp) > 12));
    }
    c.di = K.n;
    const M = draw(K, c, c.color, c.burnt, c.bk, c.sn, steer, pitch, roll);
    carBody.setMatrixAt(c.i, ZERO); carLights.setMatrixAt(c.i, ZERO); // its box steps aside
    if (me) {
      roofY = S.top;
      if (inside) cam = _v.set(-0.38 * S.W / 0.9, S.b + 0.3, (0.5 - S.p[S.p.findIndex((q, i) => S.p[i + 1][1] > S.b + 0.2)][0]) * S.L - (S.my ? 1.08 : 0.75)).applyMatrix4(M);
      sign.visible = taxi.st > 0;
      if (sign.visible) { sign.position.set(0, S.H + 0.14, 0).applyMatrix4(M); sign.rotation.y = c.yaw; }
    }
  }
  if (!dc || !near.includes(dc)) { sign.visible = false; slipping = false; last[0] = last[1] = null; }
  // police cars (46_patrol.js): the same, in their own colours
  for (const p of patrols) {
    const on = p.on && R > 0 && (p.x - cx) ** 2 + (p.z - cz) ** 2 < R * R;
    for (let k = 0; k < p.grp.children.length; k++) p.grp.children[k].visible = !on;
    if (on) { p.rx = p.rz = 0; p.sn = ((p.sn || 0) + p.v * dt / 0.33) % 6.2832; draw(kinds.police || kind('police'), p, WHITE, false, 0, p.sn, 0, 0, 0); }
  }
  for (const k in kinds) {
    const K = kinds[k]; K.body.count = K.glass.count = K.n; K.body.visible = K.glass.visible = K.n > 0;
    if (K.n) { K.body.instanceMatrix.needsUpdate = K.glass.instanceMatrix.needsUpdate = K.body.instanceColor.needsUpdate = K.glass.instanceColor.needsUpdate = K.st.needsUpdate = true; }
  }
  wheels.count = wn; shade.count = wn / 4; wheels.visible = shade.visible = wn > 0;
  if (wn) { wheels.instanceMatrix.needsUpdate = wheels.instanceColor.needsUpdate = shade.instanceMatrix.needsUpdate = true; carBody.instanceMatrix.needsUpdate = carLights.instanceMatrix.needsUpdate = true; }
  // smoke drifts up, swells and thins out
  let live = false;
  for (let i = 0; i < PUFFS; i++) { const q = puffs[i]; if (q.t <= 0) continue; q.t -= dt; q.y += dt * 0.9; live = true; const s = q.t <= 0 ? 0 : q.s * (2.2 - q.t * 1.4) * Math.min(1, q.t * 3); _w.position.set(q.x, q.y, q.z); _w.rotation.set(0, 0, 0); _w.scale.setScalar(s); _w.updateMatrix(); smoke.setMatrixAt(i, _w.matrix); }
  if (live || smoke.visible) smoke.instanceMatrix.needsUpdate = true;
  smoke.visible = live;
  // the player stands on the roof of the car (as before), at the height of this car's roof — or sits inside, out of sight
  if (dc && roofY && !inside) player.group.position.y = dc.y + roofY;
  if (inside !== hidden) { hidden = inside; player.group.visible = !inside; }
  if (cam) { camera.position.copy(cam); camera.quaternion.setFromEuler(_e.set(Math.max(-0.7, Math.min(0.5, 0.24 - camPitch)), camYaw, 0)); }
  if (viewBtn) viewBtn.classList.toggle('hide', !dc);
});
/** for the automated tests: what is drawn in detail right now (near: each detailed car with what its model was given; box: is car i drawn as a box) */
export function carModelsInfo(i) {
  const types = {}, a = carBody.instanceMatrix.array, shown = (k) => a[k * 16] !== 0 || a[k * 16 + 2] !== 0 || a[k * 16 + 1] !== 0;
  for (const k in kinds) types[k] = { count: kinds[k].body.count, tris: kinds[k].tris, len: kinds[k].S.L, roof: kinds[k].S.H };
  return { level: gfx.level, radius: LOD[gfx.level][0], types, wheels: wheels.count, wheelTris: wheelG.index.count / 3, inside: carView.inside, marks: skid.count, smoke: smoke.visible, clearcoat: hi,
    near: near.map((c) => { const K = kinds[c.ty]; return { i: c.i, ty: c.ty, st: K.st.array[c.di], color: new THREE.Color().fromArray(K.body.instanceColor.array, c.di * 3).getHexString(), box: shown(c.i) }; }), box: i === undefined ? null : shown(i) };
}
