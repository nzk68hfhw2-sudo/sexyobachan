// =====================================================================
// DISTRICTS — what stands in the street: traffic signals, stop lines, road signs, and the things that
// make each district look like itself (containers and cranes in the port, chimneys in the industrial
// zone, hedges and golden chairs uptown, benches and billboards downtown).
// Everything here uses its own random numbers: the city's layout hangs on the seeded rand() in main.js.
// =====================================================================
import './51_sky.js'; // load order: the previous file first
import * as THREE from 'three';
import { Acc, BLOCK, CHUNK, CURB, HALF, N, ROAD, blockMin, blocks, camera, chunkFar, chunkInstances, col, roadCenter, scene } from './main.js';
import { onFrame } from './50_gfx.js';

let seed = 5252;
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd(), pk = (a) => a[Math.floor(rnd() * a.length)];

// a geometry made of coloured boxes: [x0, y0, z0, x1, y1, z1, colour]
function boxGeo(list) {
  const a = new Acc();
  for (const [x0, y0, z0, x1, y1, z1, c] of list) { const cc = col(c); a.box(x0, y0, z0, x1, y1, z1, cc, cc); a.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], [0, 0, 0, 0, 0, 0, 0, 0], cc); }
  return a.geometry();
}
const M4 = new THREE.Matrix4(), O = new THREE.Object3D();
function at(x, y, z, ry = 0, s = 1) { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.setScalar(s); O.updateMatrix(); return O.matrix.clone(); }
const lit = (o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });

// ---------------------------------------------------------------- traffic signals
// One cycle for the whole city: north–south goes, then east–west. Cars read signalFor() (11_cars.js).
const CYCLE = 26;
let sigT = 0;
/** 'g' | 'y' | 'r' for traffic moving along x (axis 0) or along z (axis 1) */
export function signalFor(axis) {
  const t = (sigT + (axis === 0 ? CYCLE / 2 : 0)) % CYCLE;
  return t < 10 ? 'g' : t < 12.5 ? 'y' : 'r';
}
const lampTex = {};
for (const st of ['g', 'y', 'r']) { // 3 texels: red, yellow, green — one of them bright
  const d = new Uint8Array(12), on = { r: 0, y: 1, g: 2 }[st], C3 = [[255, 40, 30], [255, 190, 30], [40, 255, 120]];
  for (let k = 0; k < 3; k++) { const f = k === on ? 1 : 0.13; d.set([C3[k][0] * f, C3[k][1] * f, C3[k][2] * f, 255], k * 4); }
  const t = new THREE.DataTexture(d, 3, 1); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; lampTex[st] = t;
}
const lampMat = [new THREE.MeshBasicMaterial({ map: lampTex.r }), new THREE.MeshBasicMaterial({ map: lampTex.r })]; // [faces traffic on x, faces traffic on z]
for (const m of lampMat) m.color.setScalar(1.8); // brighter than white: glows with bloom
{
  // a pole at the corner, an arm reaching over the road, the lights hanging from its end
  const AX = -4.3, HY = 5.0;
  const poleG = boxGeo([[-0.1, 0, -0.1, 0.1, 6.1, 0.1, 0x2a2c33], [AX - 0.1, 5.95, -0.07, 0.1, 6.1, 0.07, 0x2a2c33], [AX - 0.33, HY - 0.95, -0.33, AX + 0.33, HY + 0.95, 0.33, 0x1b1c20]]);
  // lamps: three squares on each of two opposite faces; u picks the texel
  const lampG = (alongX) => {
    const a = new Acc(), w = col(0xffffff);
    for (const side of [-1, 1]) for (let k = 0; k < 3; k++) {
      const y0 = HY + 0.82 - k * 0.6, y1 = y0 - 0.44, u = (k + 0.5) / 3, d = 0.34 * side, h = 0.22 * side;
      if (alongX) a.quad([AX + d, y1, -h], [AX + d, y1, h], [AX + d, y0, h], [AX + d, y0, -h], [side, 0, 0], [u, 0, u, 0, u, 1, u, 1], w);
      else a.quad([AX + h, y1, d], [AX - h, y1, d], [AX - h, y0, d], [AX + h, y0, d], [0, 0, side], [u, 0, u, 0, u, 1, u, 1], w);
    }
    return a.geometry();
  };
  const items = [];
  for (let a = 0; a <= N; a++) for (let b = 0; b <= N; b++) {
    const cx = roadCenter(a), cz = roadCenter(b), o = ROAD / 2 + 0.7;
    for (const s of [-1, 1]) { const x = cx + s * o, z = cz + s * o; if (Math.abs(x) > HALF - 1 || Math.abs(z) > HALF - 1) continue; items.push({ x, z, matrix: at(x, 0, z, s > 0 ? 0 : Math.PI) }); } // the far corner's arm points the other way
  }
  chunkInstances(items, poleG, lit(), 300);
  chunkInstances(items.map(({ x, z, matrix }) => ({ x, z, matrix })), lampG(true), lampMat[0], 300);
  chunkInstances(items.map(({ x, z, matrix }) => ({ x, z, matrix })), lampG(false), lampMat[1], 300);
}

/*@slice*/
// ---------------------------------------------------------------- stop lines and words painted on the road
{
  const lines = new Acc(), words = new Acc(), white = col(0xe6e2d6), y = 0.028;
  const WORDS = ['とまれ', '徐行', 'とまれ', 'バス'];
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 1024; const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  WORDS.forEach((w, k) => { g.font = `900 ${w.length > 3 ? 58 : 74}px sans-serif`; g.save(); g.translate(128, k * 256 + 128); g.scale(1, 2.6); g.fillText(w, 0, 0); g.restore(); }); // stretched along the road, as painted words are
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  for (let a = 0; a <= N; a++) for (let b = 0; b < N; b++) {
    const rc = roadCenter(a), bm = blockMin(b);
    for (const dir of [-1, 1]) {
      const s = dir > 0 ? bm + BLOCK - 3.8 : bm + 3.8; // just short of the crosswalk
      if (Math.abs(s) > HALF - ROAD) continue;
      // traffic along z keeps to x = rc - dir*3.6, traffic along x keeps to z = rc + dir*3.6 (11_cars.js)
      const lz = rc - dir * 4.4, lx = rc + dir * 4.4;
      lines.quad([lz - 4.1, y, s + 0.22], [lz + 4.1, y, s + 0.22], [lz + 4.1, y, s - 0.22], [lz - 4.1, y, s - 0.22], [0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0], white);
      lines.quad([s - 0.22, y, lx + 4.1], [s + 0.22, y, lx + 4.1], [s + 0.22, y, lx - 4.1], [s - 0.22, y, lx - 4.1], [0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0], white);
      for (const alongZ of [true, false]) {
        if (rnd() > 0.22) continue;
        const k = Math.floor(rnd() * WORDS.length), v0 = 1 - (k + 1) / 4, v1 = 1 - k / 4, c = s - dir * 7, hw = 1.5, hl = 3.2, lane = alongZ ? rc - dir * 3.6 : rc + dir * 3.6;
        // the top of the word is further along the direction of travel
        if (alongZ) words.quad([lane + hw * dir, y, c - hl * dir], [lane - hw * dir, y, c - hl * dir], [lane - hw * dir, y, c + hl * dir], [lane + hw * dir, y, c + hl * dir], [0, 1, 0], [0, v0, 1, v0, 1, v1, 0, v1], white);
        else words.quad([c - hl * dir, y, lane - hw * dir], [c - hl * dir, y, lane + hw * dir], [c + hl * dir, y, lane + hw * dir], [c + hl * dir, y, lane - hw * dir], [0, 1, 0], [0, v0, 1, v0, 1, v1, 0, v1], white);
      }
    }
  }
  const flat = { polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false };
  scene.add(new THREE.Mesh(lines.geometry(), new THREE.MeshBasicMaterial({ color: 0xcfcabb, ...flat })));
  scene.add(new THREE.Mesh(words.geometry(), new THREE.MeshBasicMaterial({ map: tex, color: 0xd8d2c0, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, ...flat })));
}

/*@slice*/
// ---------------------------------------------------------------- road signs (8 designs on one texture)
{
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const cell = (k, fn) => { g.save(); g.translate((k % 4) * 256 + 128, Math.floor(k / 4) * 256 + 128); fn(); g.restore(); };
  const txt = (s, y, px, c = '#111') => { g.fillStyle = c; g.font = `900 ${px}px sans-serif`; g.fillText(s, 0, y); };
  cell(0, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill(); g.strokeStyle = '#d32'; g.lineWidth = 26; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.stroke(); txt('40', -14, 96, '#124'); txt('km/h', 62, 30, '#124'); });
  cell(1, () => { g.fillStyle = '#1560c0'; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill(); txt('↑', -10, 150, '#fff'); txt('直進', 80, 34, '#fff'); });
  cell(2, () => { g.rotate(Math.PI / 4); g.fillStyle = '#f5c400'; g.fillRect(-88, -88, 176, 176); g.strokeStyle = '#111'; g.lineWidth = 8; g.strokeRect(-78, -78, 156, 156); g.rotate(-Math.PI / 4); txt('！', -4, 120); txt('注意', 76, 26); });
  cell(3, () => { g.fillStyle = '#d32'; g.beginPath(); g.moveTo(-118, -100); g.lineTo(118, -100); g.lineTo(0, 110); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.stroke(); txt('止まれ', -40, 52, '#fff'); });
  cell(4, () => { g.fillStyle = '#1560c0'; g.fillRect(-110, -110, 220, 220); txt('P', -22, 150, '#fff'); txt('駐車場', 78, 34, '#fff'); });
  cell(5, () => { g.fillStyle = '#0a7a48'; g.fillRect(-124, -70, 248, 140); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(-116, -62, 232, 124); txt('← 港', -26, 44, '#fff'); txt('駅 →', 30, 44, '#fff'); });
  cell(6, () => { g.rotate(Math.PI / 4); g.fillStyle = '#f5c400'; g.fillRect(-88, -88, 176, 176); g.strokeStyle = '#111'; g.lineWidth = 8; g.strokeRect(-78, -78, 156, 156); g.rotate(-Math.PI / 4); g.fillStyle = '#111'; g.fillRect(-56, 8, 112, 10); g.beginPath(); g.arc(0, 8, 30, Math.PI, 0); g.fill(); txt('段差あり', 82, 26); });
  cell(7, () => { g.fillStyle = '#fff'; g.fillRect(-120, -84, 240, 168); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(-112, -76, 224, 152); txt('この先', -34, 46); txt('工事中', 26, 46, '#b3261e'); });
  g.fillStyle = '#5a5e66'; g.fillRect(1016, 504, 8, 8); // a grey corner for the poles
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xd0d0d0, alphaTest: 0.5, side: THREE.DoubleSide });
  const cells = new Map(), white = col(0xffffff), PU = [0.996, 0.004, 0.996, 0.004, 0.996, 0.004, 0.996, 0.004];
  const accAt = (x, z) => { const k = Math.floor(x / CHUNK) + ',' + Math.floor(z / CHUNK); if (!cells.has(k)) cells.set(k, { a: new Acc(), x: 0, z: 0, n: 0 }); const c = cells.get(k); c.x += x; c.z += z; c.n++; return c.a; };
  for (const row of blocks) for (const b of row) {
    if (b.kind === 'plaza') continue;
    const bx = blockMin(b.i), bz = blockMin(b.j);
    for (let side = 0; side < 4; side++) {
      if (rnd() > 0.34) continue;
      const u = BLOCK * (rnd() < 0.5 ? 0.27 : 0.73), e = 0.9, k = Math.floor(rnd() * 8);
      const [x, z, alongX] = side === 0 ? [bx + u, bz + e, true] : side === 1 ? [bx + u, bz + BLOCK - e, true] : side === 2 ? [bx + e, bz + u, false] : [bx + BLOCK - e, bz + u, false];
      const a = accAt(x, z), y0 = CURB, yT = 2.5, s = 0.62, u0 = (k % 4) / 4, v0 = 1 - (Math.floor(k / 4) + 1) / 2, uv = [u0, v0, u0 + 0.25, v0, u0 + 0.25, v0 + 0.5, u0, v0 + 0.5];
      // pole: two crossed thin quads; plate: one quad facing along the street (seen from both sides)
      a.quad([x - 0.05, y0, z], [x + 0.05, y0, z], [x + 0.05, yT + s, z], [x - 0.05, yT + s, z], [0, 0, 1], PU, white);
      a.quad([x, y0, z - 0.05], [x, y0, z + 0.05], [x, yT + s, z + 0.05], [x, yT + s, z - 0.05], [1, 0, 0], PU, white);
      if (alongX) a.quad([x, yT - s, z - s], [x, yT - s, z + s], [x, yT + s, z + s], [x, yT + s, z - s], [1, 0, 0], uv, white);
      else a.quad([x - s, yT - s, z], [x + s, yT - s, z], [x + s, yT + s, z], [x - s, yT + s, z], [0, 0, 1], uv, white);
    }
  }
  for (const c of cells.values()) { const m = new THREE.Mesh(c.a.geometry(), mat); scene.add(m); chunkFar.push({ m, x: c.x / c.n, z: c.z / c.n, far: 240 }); }
}

/*@slice*/
// ---------------------------------------------------------------- things on the pavement, by district
export const benches = []; // [x, z, ry]: residents sit on them (64_citylook.js)
const roofProps = []; // { r, it, y }: things standing on a roof; they vanish with the building and come back with it
{
  const P = { hedge: [], bench: [], hydrant: [], mailbox: [], busstop: [], container: [], statue: [], fence: [] };
  const side = (b, s, u, e) => { const bx = blockMin(b.i), bz = blockMin(b.j); return s === 0 ? [bx + u, bz + e, 0] : s === 1 ? [bx + u, bz + BLOCK - e, Math.PI] : s === 2 ? [bx + e, bz + u, Math.PI / 2] : [bx + BLOCK - e, bz + u, -Math.PI / 2]; };
  const put = (list, x, z, ry, color, s = 1) => list.push({ x, z, matrix: at(x, CURB, z, ry, s), color });
  const CONT = [0xc0392b, 0x1f6fb2, 0x2e8b57, 0xd98e04, 0x7d3c98, 0x8a8f98, 0xe8e2d0];
  for (const row of blocks) for (const b of row) {
    if (b.kind === 'plaza' || b.kind === 'park') continue;
    const d = b.dist;
    for (let s = 0; s < 4; s++) {
      if (rnd() < 0.4) { const [x, z, ry] = side(b, s, rr(8, BLOCK - 8), 0.7); put(P.hydrant, x, z, ry); }
      if (d === 'lux' || d === 'res') {
        for (let u = 11; u < BLOCK - 10; u += 7.2) if (rnd() < (d === 'lux' ? 0.8 : 0.35)) { const [x, z, ry] = side(b, s, u, 4.3); put(d === 'lux' ? P.hedge : P.fence, x, z, ry, d === 'lux' ? new THREE.Color().setHSL(rr(0.28, 0.36), 0.5, rr(0.2, 0.3)) : undefined); }
        if (rnd() < 0.45) { const [x, z, ry] = side(b, s, rr(9, BLOCK - 9), 3.6); put(P.mailbox, x, z, ry); }
      }
      if (d === 'lux' && rnd() < 0.3) { const [x, z, ry] = side(b, s, pk([6, BLOCK - 6]), 3); put(P.statue, x, z, ry); }
      if (d === 'down' || d === 'mid') {
        if (rnd() < 0.5) { const [x, z, ry] = side(b, s, rr(12, BLOCK - 12), 3.7); put(P.bench, x, z, ry); benches.push([x, z, ry]); }
        if (rnd() < 0.22) { const [x, z, ry] = side(b, s, rr(14, BLOCK - 14), 2.2); put(P.busstop, x, z, ry); }
      }
      if (d === 'harbor' || d === 'ind') {
        for (let u = 9; u < BLOCK - 9; u += 6.6) if (rnd() < (d === 'harbor' ? 0.55 : 0.2)) {
          const [x, z, ry] = side(b, s, u, 3.3), c = col(pk(CONT));
          put(P.container, x, z, ry, c); if (rnd() < 0.4) P.container.push({ x, z, matrix: at(x, CURB + 2.6, z, ry), color: col(pk(CONT)) });
        }
      }
    }
  }
  chunkInstances(P.hedge, boxGeo([[-3.3, 0, -0.45, 3.3, 1.0, 0.45, 0xffffff]]), new THREE.MeshLambertMaterial(), 260);
  chunkInstances(P.fence, boxGeo([[-3.4, 0.75, -0.04, 3.4, 0.85, 0.04, 0xf2efe8], [-3.4, 0.35, -0.04, 3.4, 0.45, 0.04, 0xf2efe8], [-3.4, 0, -0.06, -3.25, 1, 0.06, 0xf2efe8], [-0.07, 0, -0.06, 0.07, 1, 0.06, 0xf2efe8], [3.25, 0, -0.06, 3.4, 1, 0.06, 0xf2efe8]]), lit(), 200);
  chunkInstances(P.bench, boxGeo([[-0.9, 0.4, -0.25, 0.9, 0.48, 0.25, 0x8a5a36], [-0.9, 0.48, 0.2, 0.9, 0.95, 0.27, 0x8a5a36], [-0.85, 0, -0.2, -0.75, 0.4, 0.2, 0x30323a], [0.75, 0, -0.2, 0.85, 0.4, 0.2, 0x30323a]]), lit(), 180);
  chunkInstances(P.hydrant, boxGeo([[-0.14, 0, -0.14, 0.14, 0.62, 0.14, 0xc9302c], [-0.2, 0.36, -0.07, 0.2, 0.5, 0.07, 0xc9302c], [-0.1, 0.62, -0.1, 0.1, 0.72, 0.1, 0xe8e2d0]]), lit(), 130);
  chunkInstances(P.mailbox, boxGeo([[-0.05, 0, -0.05, 0.05, 0.9, 0.05, 0x55585f], [-0.22, 0.9, -0.16, 0.22, 1.3, 0.16, 0xd0342c], [-0.16, 1.14, -0.17, 0.16, 1.19, -0.15, 0x1b1c20]]), lit(), 150);
  chunkInstances(P.busstop, boxGeo([[-1.6, 0, 0.5, -1.5, 2.4, 0.6, 0x4a4e58], [1.5, 0, 0.5, 1.6, 2.4, 0.6, 0x4a4e58], [-1.75, 2.4, -0.5, 1.75, 2.5, 0.7, 0x7fb6d8], [-1.5, 0.5, 0.52, 1.5, 2.2, 0.56, 0xaec8d8], [-1.2, 0.4, 0.05, 1.2, 0.48, 0.4, 0x8a5a36], [1.9, 0, -0.3, 1.98, 2.6, -0.22, 0x4a4e58], [1.72, 2.1, -0.34, 2.16, 2.6, -0.3, 0xf5c400]]), lit(), 220);
  chunkInstances(P.container, boxGeo([[-3, 0, -1.2, 3, 2.55, 1.2, 0xffffff], [-3.02, 0.2, -1.22, -2.9, 2.35, 1.22, 0xcccccc], [2.9, 0.2, -1.22, 3.02, 2.35, 1.22, 0xcccccc]]), new THREE.MeshLambertMaterial({ vertexColors: true }), 320, { castShadow: true });
  // Sunset Hills: a golden statue on a plinth — a figure with one arm raised
  chunkInstances(P.statue, boxGeo([[-0.7, 0, -0.7, 0.7, 0.9, 0.7, 0xe8e4dc], [-0.22, 0.9, -0.1, -0.04, 1.5, 0.1, 0xf2c230], [0.04, 0.9, -0.1, 0.22, 1.5, 0.1, 0xf2c230], [-0.26, 1.5, -0.13, 0.26, 2.15, 0.13, 0xf2c230], [-0.15, 2.2, -0.15, 0.15, 2.5, 0.15, 0xf2c230], [-0.4, 1.6, -0.08, -0.26, 2.12, 0.08, 0xf2c230], [0.26, 2.0, -0.08, 0.4, 2.7, 0.08, 0xf2c230]]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.6 }), 240, { castShadow: true });

  // ---- roofs: chimneys and tanks (工業地), water tanks (住宅街), billboards (繁華街 / ミッドタウン)
  const chim = [], tank = [], water = [], frames = [], panels = [[], [], [], [], [], []];
  for (const row of blocks) for (const b of row) for (const r of b.rects) {
    const w = r.x1 - r.x0, dp = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, d = b.dist;
    if (d === 'ind') {
      if (rnd() < 0.55 && w > 12 && dp > 12) { const it = { x: cx + rr(-w, w) * 0.25, z: cz + rr(-dp, dp) * 0.25, s: rr(0.8, 1.3), ry: 0, chim: true }; chim.push(it); roofProps.push({ r, it }); }
      if (rnd() < 0.5 && w > 16 && dp > 16) { const it = { x: cx + pk([-1, 1]) * w * 0.28, z: cz + pk([-1, 1]) * dp * 0.28, s: rr(0.8, 1.25), ry: 0 }; tank.push(it); roofProps.push({ r, it }); }
    } else if ((d === 'res' || d === 'lux') && rnd() < 0.3 && w > 8 && dp > 8) { const it = { x: cx + rr(-1, 1), z: cz + rr(-1, 1), s: rr(0.8, 1.1), ry: rr(0, 6) }; water.push(it); roofProps.push({ r, it }); }
    else if ((d === 'down' || d === 'mid') && !r.sb && r.h > 22 && r.h < 110 && w > 16 && rnd() < 0.2) {
      const k = Math.floor(rnd() * 6), front = rnd() < 0.5, it = { x: cx, z: front ? r.z1 - 0.6 : r.z0 + 0.6, s: Math.min(1.5, w / 16), ry: front ? 0 : Math.PI };
      frames.push(it); roofProps.push({ r, it }); const p = { ...it }; panels[k].push(p); roofProps.push({ r, it: p });
    }
  }
  const roofOf = new Map(roofProps.map((p) => [p.it, p.r]));
  const onRoof = (list) => { for (const it of list) it.matrix = at(it.x, roofOf.get(it).h, it.z, it.ry, it.s); return list; };
  // chimney: red and white bands
  const chimG = new THREE.CylinderGeometry(1.1, 1.6, 24, 10, 6, true); chimG.translate(0, 12, 0);
  { const c = [], p = chimG.attributes.position; for (let i = 0; i < p.count; i++) { const band = Math.floor(p.getY(i) / 4 - 0.01) % 2 === 0; c.push(band ? 0.82 : 0.9, band ? 0.2 : 0.88, band ? 0.16 : 0.84); } chimG.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
  chunkInstances(onRoof(chim), chimG, lit(), 0, { castShadow: true });
  const tankG = new THREE.CylinderGeometry(3.2, 3.2, 5.5, 14); tankG.translate(0, 2.75, 0);
  chunkInstances(onRoof(tank), tankG, new THREE.MeshStandardMaterial({ color: 0xb9c0c6, roughness: 0.45, metalness: 0.6 }), 600, { castShadow: true });
  chunkInstances(onRoof(water), boxGeo([[-0.9, 1.1, -0.9, 0.9, 2.5, 0.9, 0xd8d2c4], [-0.8, 0, -0.8, -0.68, 1.1, -0.68, 0x4a4e58], [0.68, 0, -0.8, 0.8, 1.1, -0.68, 0x4a4e58], [-0.8, 0, 0.68, -0.68, 1.1, 0.8, 0x4a4e58], [0.68, 0, 0.68, 0.8, 1.1, 0.8, 0x4a4e58]]), lit(), 300);
  chunkInstances(onRoof(frames), boxGeo([[-6.2, 0, -0.15, -5.9, 7.6, 0.15, 0x30323a], [5.9, 0, -0.15, 6.2, 7.6, 0.15, 0x30323a], [-6.2, 1.5, -0.12, 6.2, 7.6, 0.0, 0x1b1c20]]), lit(), 700);
  // billboards: six advertisements for the city's own businesses
  const ADS = [['サンセット観光', '夕日のきれいな街へ', '#ff4fa3', '#1a0a1e'], ['HOTEL SUNSET', 'ご予約 受付中', '#ffd23c', '#101820'], ['みなと銀行', 'あなたの街の銀行', '#ff7a3c', '#fff6e6'], ['COFFEE', 'いれたて 毎朝7時から', '#7ae9ff', '#0a1430'], ['ラーメン 一番星', 'ダウンタウン店 OPEN', '#ffffff', '#b3261e'], ['GRAND CITY', 'ようこそ', '#f5c400', '#0c0c0c']];
  ADS.forEach(([t1, t2, fg, bg], k) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 ${t1.length > 6 ? 54 : 84}px sans-serif`; g.fillText(t1, 256, 102); g.font = '700 34px sans-serif'; g.fillText(t2, 256, 196);
    g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, 492, 236);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(11.8, 5.9); geo.translate(0, 4.55, 0.02);
    const m = new THREE.MeshBasicMaterial({ map: tex }); m.color.setScalar(1.25);
    chunkInstances(onRoof(panels[k]), geo, m, 700);
  });

  // 港: gantry cranes on the south quay, reaching over the water
  const cranes = [];
  for (let k = 0; k < 7; k++) { const x = -HALF + 120 + k * ((HALF * 2 - 240) / 6) + rr(-20, 20); if (Math.abs(x) < 250) continue; cranes.push({ x, z: HALF - 5, matrix: at(x, 0, HALF - 5, 0, rr(0.9, 1.15)) }); }
  chunkInstances(cranes, boxGeo([[-7, 0, -3, -6, 30, -2, 0xd9480f], [6, 0, -3, 7, 30, -2, 0xd9480f], [-7, 0, 2, -6, 30, 3, 0xd9480f], [6, 0, 2, 7, 30, 3, 0xd9480f], [-7.5, 30, -3.5, 7.5, 32, 3.5, 0xd9480f], [-1.2, 32, -12, 1.2, 34, 46, 0xe8590c], [-2, 26.5, 8, 2, 30, 13, 0xf1f3f5], [-0.2, 12, 30, 0.2, 32, 30.4, 0x30323a], [-1.6, 9.6, 28.8, 1.6, 12, 31.6, 0x1f6fb2]]), lit(), 0, { castShadow: true });
}

/*@slice*/
// ---------------------------------------------------------------- smoke from the chimneys
const puffs = [];
{
  const chims = roofProps.filter((p) => p.it.chim);
  const g = new THREE.IcosahedronGeometry(1, 0), m = new THREE.MeshBasicMaterial({ color: 0x8d8f96, transparent: true, opacity: 0.5, depthWrite: false });
  const mesh = new THREE.InstancedMesh(g, m, Math.max(1, chims.length * 3)); mesh.frustumCulled = false; mesh.count = 0; scene.add(mesh);
  for (const c of chims) for (let k = 0; k < 3; k++) puffs.push({ c, o: k / 3 });
  puffs.mesh = mesh;
}

let roofT = 0, lastSig = '';
onFrame((dt) => {
  sigT += dt;
  const a = signalFor(0), b = signalFor(1);
  if (a + b !== lastSig) { lastSig = a + b; lampMat[0].map = lampTex[a]; lampMat[1].map = lampTex[b]; }
  // roof props follow their building: gone while it is rubble, back (at the new height) when it has grown again
  roofT -= dt;
  if (roofT <= 0) {
    roofT = 0.5;
    for (const p of roofProps) {
      const gone = !!(p.r.dead || p.r.growing), it = p.it;
      if (!it.m || (gone === !!p.gone && p.h === p.r.h)) continue;
      p.gone = gone; p.h = p.r.h;
      if (gone) M4.makeScale(0, 0, 0).setPosition(it.x, -50, it.z); else M4.copy(at(it.x, p.r.h, it.z, it.ry, it.s));
      it.m.setMatrixAt(it.k, M4); it.m.instanceMatrix.needsUpdate = true;
    }
  }
  // smoke: only the chimneys within sight
  const mesh = puffs.mesh; let n = 0;
  for (const p of puffs) {
    const it = p.c.it; if (p.c.gone || Math.hypot(it.x - camera.position.x, it.z - camera.position.z) > 520) continue;
    const f = (sigT * 0.11 + p.o + it.x * 0.01) % 1, top = p.c.r.h + 24 * it.s;
    O.position.set(it.x + f * 9 + Math.sin(f * 9 + p.o * 6) * 1.2, top + f * 20, it.z + f * 3); O.rotation.set(f * 3, f * 2, 0); O.scale.setScalar(1.4 + f * 5); O.updateMatrix();
    mesh.setMatrixAt(n++, O.matrix);
  }
  mesh.count = n; if (n) mesh.instanceMatrix.needsUpdate = true;
});
