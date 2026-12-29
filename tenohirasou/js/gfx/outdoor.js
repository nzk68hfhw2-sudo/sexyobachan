// Outdoor clay pieces: trees, benches, the fountain, and every building on the island.
// Each builder adds coloured pieces to a Prop; `at()` places a finished piece somewhere else.
import { blob, sweep, taper, xform } from './geo.js';
import { Prop, FURN, TAU, LEAF, dq, box as box0, cyl as cyl0, turn as turn0, ball as ball0, rod, bar, flat, mat } from './props.js';
// Outdoor pieces are seen from far away: fewer segments than furniture (big walls ask for more with `seg`).
const box = (w, h, d, pos, o = {}) => box0(w, h, d, pos, { seg: 8, ...o });
const cyl = (r, h, pos, o = {}) => cyl0(r, h, pos, { seg: 10, ...o });
const turn = (pts, pos, o = {}) => turn0(pts, pos, { seg: 12, ...o });
const ball = (r, pos, o = {}) => ball0(r, pos, { seg: r < 0.12 ? 6 : 10, hseg: r < 0.12 ? 4 : 7, ...o });
import './props2.js';

export const SEASON_LEAF = [
  ['#f4b8c8', '#f8cdd6', '#8fbf6f', '#f0a4b8'],     // spring: blossom
  ['#5fa55a', '#4f8f50', '#7fbf6a', '#3f7f4a'],     // summer
  ['#e8963a', '#d9603a', '#e8c04a', '#c9502a'],     // autumn
  ['#f2f4f2', '#dfe8e6', '#7f9f8a', '#ffffff'],     // winter: snow
];
export const SEASON_GRASS = ['#a6cf7a', '#8fc46a', '#c2bf6a', '#e6ece4'];
export function seasonIndex(date = new Date()) { const m = date.getMonth() + 1; return m >= 3 && m <= 5 ? 0 : m >= 6 && m <= 8 ? 1 : m >= 9 && m <= 11 ? 2 : 3; }
export const SEASON_NAMES = ['はる', 'なつ', 'あき', 'ふゆ'];

// build a piece on its own and drop it into P at pos / yaw / scale
export function at(P, fn, pos = [0, 0, 0], yaw = 0, scale = 1, colors = null) {
  const Q = new Prop(colors || P.c, { sky: P.sky }); Q.night = P.night; Q.season = P.season;
  fn(Q);
  for (const g of Q.list) { xform(g, { pos, rot: yaw ? [0, yaw, 0] : null, scale }); P.list.push(g); }
  return Q.meta;
}
const WOOD = '#a87f54', WOOD2 = '#8a6244', STONE = '#b8b4aa', STONE2 = '#9a968c', WHITE = '#fbf6ea', GLASS = '#a9d6e6', DARK = '#4a4038';

export const OUT = {
  tree(P, o = {}) {
    const L = SEASON_LEAF[P.season ?? 1], h = o.h ?? 1.5, r = o.r ?? 0.62, k = o.kind || 'round';
    P.add(turn([[0, 0.13], [h * 0.3, 0.09], [h * 0.62, 0.07]], [0, 0, 0], { seg: 8 }), WOOD2, 0.012);
    if (k === 'pine') { const c = P.season === 3 ? ['#5f8f72', '#f2f4f2'] : ['#3f7f56', '#4f8f60']; for (let i = 0; i < 3; i++) { P.add(turn([[0, r * (1 - i * 0.24)], [h * 0.36, 0.02]], [0, h * (0.36 + i * 0.26), 0], { seg: 9 }), c[0], 0.02); if (P.season === 3) P.add(turn([[0, r * (0.62 - i * 0.16)], [h * 0.2, 0.02]], [0, h * (0.52 + i * 0.26), 0], { seg: 9 }), c[1], 0.01); } }
    else { P.add(ball(r, [0, h * 0.62 + r * 0.6, 0], { sy: 0.9 }), L[o.c ?? 0], 0.05); P.add(ball(r * 0.66, [r * 0.5, h * 0.62 + r * 0.3, r * 0.15]), L[((o.c ?? 0) + 1) % 4], 0.04); P.add(ball(r * 0.6, [-r * 0.45, h * 0.62 + r * 0.42, -r * 0.2]), L[((o.c ?? 0) + 3) % 4], 0.04); if (o.fruit) for (let i = 0; i < 5; i++) { const a = i * 1.9; P.add(ball(0.07, [Math.cos(a) * r * 0.8, h * 0.62 + r * (0.4 + (i % 3) * 0.25), Math.abs(Math.sin(a)) * r * 0.8]), o.fruit, 0); } }
  },
  bush(P, o = {}) { const L = SEASON_LEAF[P.season ?? 1], r = o.r ?? 0.3; P.add(ball(r, [0, r * 0.7, 0], { sy: 0.8 }), L[1], 0.03); P.add(ball(r * 0.7, [r * 0.7, r * 0.5, 0.05], { sy: 0.8 }), L[2], 0.025); if (o.flower) for (let i = 0; i < 4; i++) P.add(ball(0.045, [Math.cos(i * 1.7) * r * 0.7, r * (0.9 + (i % 2) * 0.3), Math.sin(i * 1.7) * r * 0.6]), o.flower, 0); },
  flowers(P, o = {}) { const n = o.n ?? 6, c = o.c || ['#f0706a', '#f2cd45', '#fbf6ea', '#c98ad9']; for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / n) * (o.r ?? 0.45), x = Math.cos(a) * r, z = Math.sin(a) * r; P.add(rod([x, 0, z], [x, 0.16, z], 0.012), LEAF[1], 0); P.add(ball(0.055, [x, 0.19, z]), c[i % c.length], 0.004); } },
  rock(P, o = {}) { const s = o.s ?? 0.3; P.add(blob(s, s * 0.6, s * 0.8, [0, s * 0.3, 0], [0, o.a ?? 0.4, 0], 8, 6), o.c || STONE, 0.03); },
  lamp(P) { P.add(cyl(0.09, 0.06, [0, 0, 0]), DARK, 0.003); P.add(cyl(0.03, 1.5, [0, 0, 0]), DARK, 0.003); P.add(box(0.2, 0.24, 0.2, [0, 1.5, 0], { n: 5, top: 1.15 }), P.night ? '#ffe9a0' : '#f4ecd4', 0.004); P.add(turn([[0, 0.17], [0.08, 0.02]], [0, 1.74, 0], { n: 5 }), DARK, 0.003); },
  bench(P, o = {}) { FURN.sofa(P, { kind: 'bench', back: 1, w: o.w ?? 1.1, frameSlot: o.c || WOOD }); },
  swing(P) { FURN.sofa(P, { kind: 'swing', frameSlot: '#d9604a' }); },
  fence(P, o = {}) { const n = o.n ?? 4, w = 0.42; for (let i = 0; i <= n; i++) P.add(box(0.07, 0.42, 0.07, [(i - n / 2) * w, 0, 0], { top: 0.7 }), WHITE, 0.004); for (const y of [0.14, 0.3]) P.add(box(n * w, 0.05, 0.03, [0, y, 0]), WHITE, 0.004); },
  pond(P, o = {}) { const r = o.r ?? 0.9; P.add(xform(blob(r * 1.12, 0.05, r * 0.9, [0, 0.01, 0], null, 18, 5, dq((q) => { const a = Math.atan2(q[2], q[0]); const m = 1 + 0.12 * Math.sin(a * 3); q[0] *= m; q[2] *= m; })), {}), STONE, 0.01); P.add(xform(blob(r, 0.03, r * 0.78, [0, 0.04, 0], null, 18, 5, dq((q) => { const a = Math.atan2(q[2], q[0]); const m = 1 + 0.12 * Math.sin(a * 3); q[0] *= m; q[2] *= m; })), {}), '#7fc4de', 0.004); for (let i = 0; i < 2; i++) { const x = -0.2 + i * 0.4, z = 0.1 - i * 0.25; P.add(blob(0.1, 0.07, 0.07, [x, 0.12, z]), i ? '#fbf6ea' : '#f2cd45', 0.004); P.add(ball(0.055, [x + 0.09, 0.2, z]), i ? '#fbf6ea' : '#f2cd45', 0.003); P.add(flat(0.025, 'tri', 0.015, [x + 0.16, 0.2, z], [0, 0, -1.57]), '#e8892b', 0); } P.add(mat(0.12, 'circle', 0.01, [r * 0.45, 0.06, r * 0.3]), LEAF[0], 0); },
  fountain(P, o = {}) { const r = o.r ?? 0.9; P.add(turn([[0, r], [0.26, r * 1.03], [0.32, r * 0.98]], [0, 0, 0], { seg: 20 }), STONE, 0.01); P.add(cyl(r * 0.88, 0.03, [0, 0.27, 0], { seg: 20 }), '#7fc4de', 0.003); P.add(turn([[0, 0.2], [0.5, 0.1], [0.56, 0.42], [0.62, 0.44]], [0, 0.26, 0], { seg: 14 }), STONE2, 0.008); P.add(cyl(0.38, 0.02, [0, 0.86, 0]), '#7fc4de', 0.002); P.add(turn([[0, 0.07], [0.3, 0.05], [0.34, 0.16]], [0, 0.86, 0]), STONE2, 0.006); P.add(ball(0.1, [0, 1.26, 0]), '#bfe6f2', 0.006); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; P.add(bar([[0, 1.24, 0], [Math.cos(a) * 0.2, 1.2, Math.sin(a) * 0.2], [Math.cos(a) * 0.3, 0.92, Math.sin(a) * 0.3]], taper(0.03, { start: 0.2, end: 0.3 }), 6, 5), '#bfe6f2', 0); } },
  parasol(P, o = {}) { const c = o.c || ['#e0605a', WHITE]; OUT.cafeTable(P, o); P.add(cyl(0.022, 2.25, [0, 0, 0]), DARK, 0.002); P.add(turn([[0, 0.72], [0.05, 0.68], [0.3, 0.04]], [0, 1.95, 0], { seg: 10 }), c[0], 0.01); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; P.add(ball(0.075, [Math.cos(a) * 0.68, 1.95, Math.sin(a) * 0.68], { sy: 0.6 }), c[i % 2], 0.004); } P.add(ball(0.05, [0, 2.28, 0]), c[1], 0); },
  cafeTable(P, o = {}) { P.add(cyl(0.2, 0.03, [0, 0, 0]), STONE2, 0.003); P.add(cyl(0.035, 0.56, [0, 0.03, 0]), STONE2, 0.003); P.add(cyl(0.4, 0.045, [0, 0.58, 0], { seg: 18 }), o.c || WHITE, 0.005); P.add(cyl(0.05, 0.07, [0.12, 0.625, 0.05]), '#e0605a', 0.002); },
  stool(P, o = {}) { P.add(cyl(0.2, 0.05, [0, 0.33, 0]), o.c || '#e0605a', 0.004); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; P.add(rod([Math.cos(a) * 0.08, 0.33, Math.sin(a) * 0.08], [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17], 0.022), DARK, 0); } },
  stage(P) { P.add(box(2.4, 0.22, 1.3, [0, 0, 0], { n: 7, seg: 16 }), WOOD, 0.008); P.add(box(2.5, 0.05, 1.4, [0, 0.2, 0], { n: 7, seg: 16 }), '#c79a66', 0.006); for (const s of [-1, 1]) P.add(cyl(0.05, 1.7, [s * 1.1, 0.24, -0.55]), WHITE, 0.004); P.add(bar([[-1.1, 1.94, -0.55], [0, 2.3, -0.55], [1.1, 1.94, -0.55]], 0.05, 12, 6), '#e0605a', 0.004); for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7; P.add(flat(0.1, 'tri', 0.01, [-1.1 + t * 2.2, 1.86 + Math.sin(t * Math.PI) * 0.34 - 0.1, -0.55], [0, 0, Math.PI]), ['#f2cd45', '#4fb3d9', '#f0706a', '#6cc07a'][i % 4], 0); } },
  board(P, o = {}) { for (const s of [-1, 1]) P.add(box(0.07, 1.25, 0.07, [s * 0.42, 0, 0]), WOOD2, 0.004); P.add(box(1.0, 0.66, 0.06, [0, 0.55, 0], { n: 8 }), WOOD, 0.005); P.add(box(0.86, 0.52, 0.02, [0, 0.62, 0.03], { n: 9 }), '#3f6f5a', 0.003); for (let i = 0; i < 3; i++) P.add(box(0.2, 0.24 - (i % 2) * 0.06, 0.012, [-0.27 + i * 0.27, 0.74 + (i % 2) * 0.04, 0.045], { rot: [0, 0, (i - 1) * 0.08], n: 9, b: 0.003 }), [WHITE, '#f8e7a0', '#f6c9d2'][i], 0); P.add(turn([[0, 0.56], [0.06, 0.02]], [0, 1.22, 0], { n: 6, sz: 0.14 }), '#d9604a', 0.004); },
  boat(P) { P.add(blob(0.62, 0.2, 0.3, [0, 0.06, 0], null, 12, 8, dq((q) => { if (q[1] > 0.1) q[1] = 0.1; })), '#e0605a', 0.008); P.add(box(0.8, 0.03, 0.4, [0, 0.07, 0], { n: 3 }), WHITE, 0.004); P.add(cyl(0.02, 0.9, [0, 0.08, 0]), WOOD2, 0); P.add(flat(0.3, 'tri', 0.01, [0.17, 0.55, 0], null, [0.6, 1.1, 1]), WHITE, 0.004); P.add(flat(0.06, 'tri', 0.01, [0.06, 0.98, 0], [0, 0, -1.57]), '#f2cd45', 0); },
  pier(P) { P.add(box(0.9, 0.08, 2.0, [0, 0.16, 0], { n: 9 }), '#c79a66', 0.006); for (let i = 0; i < 5; i++) P.add(box(0.92, 0.012, 0.03, [0, 0.24, -0.8 + i * 0.4]), WOOD2, 0); for (const s of [-1, 1]) for (const z of [-0.8, 0, 0.85]) P.add(cyl(0.06, 0.5, [s * 0.42, -0.14, z]), WOOD2, 0.004); },
  // ------------------------------------------------------------------ buildings (door faces +z)
  shop(P, o) {
    const w = o.w ?? 2.2, h = o.h ?? 1.5, d = o.d ?? 1.7, wall = o.wall, roof = o.roof, trim = o.trim || WHITE;
    P.add(box(w, h, d, [0, 0, 0], { n: 8, b: 0.05, seg: 20 }), wall, 0.012);
    P.add(box(w + 0.08, 0.14, d + 0.08, [0, 0, 0], { n: 8, seg: 16 }), STONE2, 0.006);
    if (o.roofKind === 'gable') { P.add(xform(flat(w * 0.56, 'tri', d / 2 + 0.1, [0, 0, 0]), { scale: [1, 0.62, 1], pos: [0, h + w * 0.26, 0] }), roof, 0.012); }
    else if (o.roofKind === 'round') P.add(blob(w / 2 + 0.08, h * 0.42, d / 2 + 0.08, [0, h, 0], null, 14, 8, dq((q) => { if (q[1] < 0) q[1] = 0; })), roof, 0.012);
    else { P.add(box(w + 0.2, 0.2, d + 0.2, [0, h - 0.02, 0], { n: 8, b: 0.05, seg: 20 }), roof, 0.01); P.add(box(w - 0.3, 0.1, d - 0.3, [0, h + 0.16, 0], { n: 8 }), trim, 0.006); }
    // door, window, awning
    const dx = o.doorX ?? -w * 0.22;
    P.add(box(0.5, 0.92, 0.06, [dx, 0.12, d / 2], { n: 6, top: o.roundDoor ? 0.6 : 1 }), o.door || WOOD2, 0.005); P.add(ball(0.035, [dx + 0.16, 0.56, d / 2 + 0.05]), '#d9b45a', 0);
    P.add(box(0.5, 0.05, 0.2, [dx, 0.1, d / 2 + 0.1]), STONE, 0.003);
    const wx = o.winX ?? w * 0.2, ww = o.winW ?? w * 0.38;
    P.add(box(ww + 0.1, 0.68, 0.05, [wx, 0.42, d / 2], { n: 8 }), trim, 0.004); P.add(box(ww, 0.58, 0.03, [wx, 0.47, d / 2 + 0.02], { n: 9 }), P.night ? '#ffe2a0' : GLASS, 0.002);
    if (o.awning) { for (let i = 0; i < 6; i++) P.add(box((w * 0.9) / 6, 0.05, 0.5, [-w * 0.375 + i * (w * 0.15), 1.16, d / 2 + 0.2], { rot: [0.5, 0, 0], b: 0.01 }), i % 2 ? WHITE : o.awning, 0.004); }
    for (let i = 0; i < 2; i++) P.add(box(d * 0.26, 0.4, 0.03, [0, 0.62, 0], { n: 8, rot: [0, Math.PI / 2, 0] }), P.night ? '#ffe2a0' : GLASS, 0.002), xform(P.list[P.list.length - 1], { pos: [(i ? 1 : -1) * (w / 2 + 0.005), 0, 0] });
  },
  boutique(P) {
    OUT.shop(P, { wall: '#f6d6d2', roof: '#e08aa0', awning: '#e08aa0', winW: 0.9, winX: 0.42 });
    // a dress in the window and a big shirt on the roof
    P.add(turn([[0, 0.17], [0.26, 0.06], [0.36, 0.1], [0.42, 0.04]], [0.42, 0.5, 0.88], { seg: 10, sz: 0.4 }), '#f2cd45', 0.004);
    at(P, (Q) => { Q.add(box(0.62, 0.62, 0.16, [0, 0, 0], { n: 5 }), '#7fb8de', 0.01); for (const s of [-1, 1]) Q.add(box(0.3, 0.24, 0.15, [s * 0.4, 0.36, 0], { n: 4, rot: [0, 0, s * -0.5] }), '#7fb8de', 0.008); Q.add(flat(0.1, 'circle', 0.09, [0, 0.62, 0], null, [1, 0.5, 1]), '#f6d6d2', 0); Q.add(rod([0, 0.62, 0], [0, 0.82, 0], 0.02), DARK, 0); }, [0, 1.74, 0.2], 0, 1.05);
  },
  hatter(P) {
    OUT.shop(P, { w: 1.8, h: 1.7, wall: '#d6c6ee', roof: '#6f5a9a', roofKind: 'flat', awning: '#9a7fc9', winW: 0.62, winX: 0.36, roundDoor: 1 });
    // a giant top hat for a roof
    P.add(cyl(1.05, 0.1, [0, 1.86, 0], { seg: 20 }), '#3f3a4a', 0.008); P.add(cyl(0.62, 0.95, [0, 1.94, 0], { r1: 0.68, seg: 18 }), '#3f3a4a', 0.01); P.add(cyl(0.64, 0.16, [0, 1.98, 0], { seg: 18 }), '#d9604a', 0.004); P.add(flat(0.08, 'star', 0.02, [0, 2.06, 0.64]), '#f2cd45', 0);
  },
  grocer(P) {
    OUT.shop(P, { wall: '#f2e6c0', roof: '#5f9a5a', roofKind: 'gable', awning: '#5f9a5a', winW: 0.8, winX: 0.44 });
    for (let i = 0; i < 3; i++) { P.add(box(0.42, 0.24, 0.3, [0.05 + i * 0.46, 0, 1.12], { top: 1.1 }), WOOD, 0.006); for (let k = 0; k < 4; k++) P.add(ball(0.075, [-0.05 + i * 0.46 + (k % 2) * 0.16, 0.28, 1.06 + Math.floor(k / 2) * 0.13]), ['#e0463a', '#f08a2c', '#8fbf4f'][i], 0.004); }
    P.add(ball(0.3, [0, 2.2, 0.72], { sz: 0.5 }), '#e0463a', 0.008); P.add(flat(0.09, 'leaf', 0.03, [0.08, 2.54, 0.72], [0, 0, -0.7]), '#5f9a5a', 0);
  },
  interior(P) {
    OUT.shop(P, { wall: '#e6d2b0', roof: '#b9773f', roofKind: 'flat', awning: '#d9a441', winW: 0.9, winX: 0.42, trim: '#fbf2dc' });
    at(P, (Q) => FURN.sofa(Q, { kind: 'armchair', backShape: 'round' }), [-0.3, 1.74, 0.1], 0.3, 1.25, ['#e0805a', WHITE, '#f2cd45', WHITE, WOOD2, STONE2]);
    at(P, (Q) => FURN.lamp(Q, { kind: 'floor' }), [0.65, 1.74, 0.2], 0, 0.9, ['#f2cd45', WHITE, WHITE, WHITE, WOOD2, DARK]);
    P.add(cyl(0.14, 0.24, [0.42, 0.5, 0.9], { r1: 0.1 }), '#f2cd45', 0.004);
  },
  cafe(P) {
    OUT.shop(P, { w: 2.3, wall: '#f4ead4', roof: '#8a5f3f', roofKind: 'flat', awning: '#c9574a', winW: 0.95, winX: 0.45, door: '#5a4032' });
    // a giant cup on the roof
    P.add(turn([[0, 0.3], [0.5, 0.42]], [0.3, 1.74, 0], { seg: 16 }), WHITE, 0.008); P.add(cyl(0.37, 0.02, [0.3, 2.2, 0]), '#6f4426', 0); P.add(sweep([[0.7, 2.1, 0], [0.95, 2.0, 0], [0.68, 1.86, 0]], () => 0.05, 8, 6), WHITE, 0.004);
    P.add(cyl(0.5, 0.05, [0.3, 1.72, 0], { seg: 16 }), '#c9574a', 0.004);
    for (const s of [-1, 1]) P.add(bar([[0.3 + s * 0.1, 2.3, 0], [0.3 + s * 0.16, 2.46, 0], [0.3 + s * 0.08, 2.6, 0]], taper(0.022), 6, 4), WHITE, 0);
  },
  // the apartment: `floors` storeys of five rooms; lit = array of window states (0 dark, 1 lit, 2 away)
  apartment(P, o = {}) {
    const floors = o.floors ?? 2, fh = 0.92, w = 4.7, d = 1.9, lit = o.lit || [];
    P.add(box(w + 0.16, 0.16, d + 0.16, [0, 0, 0], { n: 9, seg: 16 }), STONE2, 0.008);
    for (let f = 0; f < floors; f++) {
      const y = 0.12 + f * fh;
      P.add(box(w, fh + 0.02, d, [0, y, 0], { n: 9, b: 0.04, seg: 20 }), f % 2 ? '#f2e0c0' : '#f6e8cf', 0.01);
      P.add(box(w + 0.1, 0.07, d * 0.42, [0, y + fh - 0.05, d / 2 - 0.1], { n: 9 }), '#c98a6a', 0.005);      // corridor ledge
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.9, st = lit[f * 5 + i];
        if (f === 0 && i === 2) { P.add(box(0.5, 0.74, 0.06, [x, y + 0.02, d / 2], { n: 6, top: 0.7 }), '#8a5f3f', 0.005); P.add(ball(0.03, [x + 0.15, y + 0.38, d / 2 + 0.05]), '#d9b45a', 0); continue; }
        P.add(box(0.56, 0.52, 0.05, [x, y + 0.22, d / 2], { n: 7 }), WHITE, 0.004);
        P.add(box(0.46, 0.42, 0.03, [x, y + 0.27, d / 2 + 0.02], { n: 9 }), st === 1 ? (P.night ? '#ffe08a' : '#bfe3f2') : st === 2 ? (P.night ? '#4a5270' : '#9fb8c4') : st === 3 ? (P.night ? '#39405c' : '#8fa8b8') : '#d9d2c4', 0.002);
        P.add(box(0.03, 0.42, 0.035, [x, y + 0.27, d / 2 + 0.025]), WHITE, 0);
        if (st != null && st !== 0) P.add(box(0.6, 0.06, 0.14, [x, y + 0.17, d / 2 + 0.07]), '#c98a6a', 0.003);
        if (st === 1 && (i + f) % 2 === 0) for (let k = 0; k < 3; k++) P.add(ball(0.05, [x - 0.18 + k * 0.18, y + 0.27, d / 2 + 0.08]), [LEAF[0], '#f0706a', LEAF[2]][k], 0.004);
      }
    }
    const top = 0.12 + floors * fh;
    P.add(box(w + 0.3, 0.16, d + 0.3, [0, top - 0.02, 0], { n: 9, b: 0.05, seg: 20 }), '#c9574a', 0.01);
    P.add(box(w - 0.5, 0.1, d - 0.5, [0, top + 0.12, 0], { n: 9 }), '#b84a40', 0.006);
    P.add(cyl(0.22, 0.3, [-1.6, top + 0.12, -0.3], { seg: 12 }), STONE, 0.006); P.add(turn([[0, 0.26], [0.12, 0.03]], [-1.6, top + 0.42, -0.3], { seg: 12 }), '#8fa8b8', 0.004);
    P.add(cyl(0.02, 0.6, [1.7, top + 0.12, -0.4]), DARK, 0); P.add(flat(0.16, 'tri', 0.01, [1.86, top + 0.6, -0.4], [0, 0, -1.57], [0.7, 1, 1]), '#f2cd45', 0);
    P.meta = { top, w, d };
  },
};
