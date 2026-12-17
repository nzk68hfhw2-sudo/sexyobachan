// =====================================================================
// INTERIORS — the shops you can walk into. A door, an awning and lit glass on the ground floor of every shop
// (instanced: three draw calls for the whole city), and the room behind it: built when you go in, from a
// number that belongs to the building (the same shop is the same inside every time), sized by the building,
// laid out by the kind of shop, and thrown away when you leave — one room in memory at a time.
// The room stands far outside the city, as the two rooms of 56_places.js used to; those two (safehouse,
// boutique) are made here now as well. What you can do inside is at the end of the file.
// Random numbers: this file has its own (the city's layout hangs on the seeded rand() of main.js).
// =====================================================================
import './60_carmodels.js'; // load order: the previous file first
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { $, CURB, N, blocks, camPitch, camYaw, camera, chime, col, isTouch, mapHooks, player, redrawMap, scene, setCamPitch, setCamYaw, solidAt, state, toast, whoosh } from './main.js';
import { world } from './10_destroy.js';
import { banner } from './13_chaos.js';
import { healPlayer, hp } from './17_enemies.js';
import { setTod, tod } from './24_time.js';
import { perk, shop } from './43_shop.js';
import { signFor, signWide } from './44_neon.js';
import { onFrame } from './50_gfx.js';
import { hideOut, wanted } from './53_wanted.js';
import { book, chat, closeMenu, openMenu, spots, ui, yen } from './55_story.js';
import { houseMenu, stationMenu, wardrobe } from './56_places.js';
import { bridge } from './98_bridge.js';
import { CLOTHES_SHOPS, HOSPITAL, POLICE, SAFEHOUSES, STATIONS } from './game/catalog.ts';
import { ITEM_MAX, bankMove, earn, spend } from './game/progress.ts';
import { game, onProgress } from './game/state.ts';
import { key } from './ui/keys.ts';
import { lang, onLang, tr } from './i18n/i18n.ts';

const L = (p) => p[lang() === 'en' ? 1 : 0];
const hash = (a, b) => { let h = Math.imul(a | 0, 0x9E3779B1) ^ Math.imul(b | 0, 0x85EBCA6B); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); return (h ^ (h >>> 12)) >>> 0; };
const seeded = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let R = Math.random; // the numbers of the room being built
const rf = (a, b) => a + (b - a) * R(), rp = (a) => a[Math.floor(R() * a.length)];
const css = (c) => '#' + c.toString(16).padStart(6, '0');

// ---------- geometry: coloured parts, gathered in lists and merged ----------
// every part carries its colour and a tag: 0 furniture, 1 staff, 2 screens (their light moves), 3 window panes, 4 light on the floor
let G = [], TG = 0, CB = [], MX = 1, W = 9, D = 8, HW = 4.5, HD = 4, H = 3.4;
const DARK = 0x2a2c33, METAL = 0xb8bcc4, WOOD = 0x8a5a3c, WHITE = 0xf2f0ea, GOLD = 0xffd84a;
const GOODS = [0xff4d4d, 0xffd84a, 0x4dc3ff, 0x7dff8a, 0xff8ad0, 0xffffff, 0xff9a3a, 0x9a7aff], BOOKS = [0x8a3a2a, 0x2a5a8a, 0x3a7a4a, 0xc9a04a, 0x6a3a7a, 0xe8e0d0], MEDS = [0xffffff, 0xbfe8ff, 0x9affc8, 0xff9a9a];
const P = (g, c, e) => { g.userData = { c, e, m: TG }; G.push(g); return g; };
const bx = (w, h, d, x, y, z, c, e) => P(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), c, e);
const cy = (r, h, x, y, z, c, e, r2 = r, n = 10) => P(new THREE.CylinderGeometry(r2, r, h, n).translate(x, y + h / 2, z), c, e);
const ball = (r, x, y, z, c, e) => P(new THREE.SphereGeometry(r, 8, 6).translate(x, y, z), c, e);
const _m = new THREE.Matrix4();
/** build something at the origin facing +z (towards the door), then turn it by quarter turns and move it */
function grp(fn, x, z, rot = 0) { let k = G.length; fn(); _m.makeRotationY(rot * Math.PI / 2).setPosition(x, 0, z); for (; k < G.length; k++) G[k].applyMatrix4(_m); }
/** the same, in the room: mirrored rooms swap left and right; cw × cd is what the player cannot walk through */
function put(fn, x, z, rot = 0, cw = 0, cd = 0) {
  if (MX < 0) { x = -x; if (rot & 1) rot = 4 - rot; }
  grp(fn, x, z, rot);
  if (cw) { if (rot & 1) [cw, cd] = [cd, cw]; CB.push([x - cw / 2, x + cw / 2, z - cd / 2, z + cd / 2]); }
}
/** merge the parts gathered since `from`, one geometry per tag; colours are baked with a fixed light (tops bright, sides darker) */
function bake(from = 0) {
  const out = {};
  for (const g of G.splice(from)) {
    const { c, e, m } = g.userData, n = g.attributes.position.count, nor = g.attributes.normal, a = new Float32Array(n * 3), q = col(c);
    for (let i = 0; i < n; i++) { const s = e ? 1 : 0.62 + 0.3 * Math.abs(nor.getY(i)) + 0.12 * nor.getX(i) + 0.1 * nor.getZ(i); a[i * 3] = q.r * s; a[i * 3 + 1] = q.g * s; a[i * 3 + 2] = q.b * s; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); (out[m] || (out[m] = [])).push(g);
  }
  for (const m in out) { const list = out[m]; out[m] = mergeGeometries(list); for (const g of list) g.dispose(); }
  return out;
}
const basic = (o) => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false, ...o });

// ---------- furniture (all built at the origin, facing +z) ----------
const table = (w, d, h = 0.72, c = WOOD) => { bx(w, 0.06, d, 0, h - 0.06, 0, c); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(0.07, h - 0.06, 0.07, a * (w / 2 - 0.1), 0, b * (d / 2 - 0.1), DARK); };
const rtable = (c) => { cy(0.42, 0.05, 0, 0.69, 0, c, 0, 0.42, 14); cy(0.05, 0.69, 0, 0, 0, DARK, 0, 0.05, 6); cy(0.26, 0.03, 0, 0, 0, DARK); };
const chair = (c) => { bx(0.42, 0.05, 0.42, 0, 0.42, 0, c); bx(0.42, 0.48, 0.05, 0, 0.47, -0.19, c); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(0.04, 0.42, 0.04, a * 0.18, 0, b * 0.18, DARK); };
const stool = (c) => { cy(0.19, 0.07, 0, 0.58, 0, c); cy(0.03, 0.58, 0, 0, 0, METAL, 0, 0.03, 6); cy(0.17, 0.02, 0, 0, 0, METAL); };
const sofa = (w, c) => { bx(w, 0.4, 0.8, 0, 0, 0, c); bx(w, 0.5, 0.2, 0, 0.4, -0.3, c); for (const a of [-1, 1]) bx(0.18, 0.6, 0.8, a * (w / 2 - 0.09), 0, 0, c); };
const bench = (w, c) => { bx(w, 0.08, 0.45, 0, 0.4, 0, c); for (const a of [-1, 1]) bx(0.08, 0.4, 0.4, a * (w / 2 - 0.2), 0, 0, DARK); };
const plant = () => { cy(0.2, 0.4, 0, 0, 0, 0xc9a27a, 0, 0.26); for (let k = 0; k < 4; k++) ball(rf(0.2, 0.3), rf(-0.15, 0.15), 0.6 + k * 0.22, rf(-0.15, 0.15), k & 1 ? 0x3f8a4c : 0x2f6a3c); };
const lamp = (c = 0xffe9b0) => { cy(0.012, 0.9, 0, H - 0.9, 0, DARK, 0, 0.012, 4); cy(0.24, 0.2, 0, H - 1.08, 0, c, 0, 0.06); ball(0.07, 0, H - 1.1, 0, 0xfff2c0, 1); };
const light = (w, d, x, z) => bx(w, 0.04, d, x, H - 0.05, z, 0xffffff, 1); // a ceiling panel
/** shelves full of goods; with no back panel the goods show from both sides */
function shelf(w, h, pal, dp = 0.42, back = 1) {
  if (back) bx(w, h, 0.05, 0, 0, -dp / 2, 0x4a4038);
  for (let y = 0.14; y < h - 0.2; y += 0.44) {
    bx(w, 0.04, dp, 0, y - 0.04, 0, 0x6a5a48);
    for (let x = -w / 2 + 0.06; x < w / 2 - 0.3;) { const gw = rf(0.13, 0.3), gh = rf(0.18, 0.34); if (R() < 0.9) bx(gw, gh, dp - 0.08, x + gw / 2, y, 0, rp(pal)); x += gw + 0.03; }
  }
  bx(w, 0.05, dp, 0, h, 0, 0x6a5a48); for (const a of [-1, 1]) bx(0.05, h, dp, a * (w / 2), 0, 0, 0x4a4038);
}
const SKIN = [0xf1c9a5, 0xe0ac7e, 0xc68a5c, 0x8d5a3c], HAIR = [0x2a1c14, 0x4a2f1c, 0x111318, 0x8a5a2c, 0x9a9aa2];
/** a person: standing, or sitting on a seat of height `sit` */
function person(shirt, sit = 0) {
  const y = sit || 0.82, skin = rp(SKIN), legs = rp([0x2a3140, 0x3a3a48, 0x5a4a3a, 0x1f3a5a]);
  for (const a of [-0.1, 0.1]) { if (sit) { bx(0.14, 0.13, 0.42, a, y - 0.05, 0.2, legs); bx(0.12, y, 0.12, a, 0, 0.38, legs); } else bx(0.14, y, 0.16, a, 0, 0, legs); bx(0.09, 0.5, 0.1, a * 2.7, y + 0.04, 0, shirt); }
  cy(0.2, 0.56, 0, y, 0, shirt, 0, 0.17, 8); ball(0.14, 0, y + 0.72, 0, skin); ball(0.15, 0, y + 0.77, -0.04, rp(HAIR));
}
const lift = () => { bx(2, 2.5, 0.12, 0, 0, 0.06, 0x8a8f99); for (const a of [-0.44, 0.44]) bx(0.85, 2.2, 0.04, a, 0, 0.14, 0xc8ccd4); bx(0.3, 0.12, 0.03, 0, 2.3, 0.14, 0xff9a3a, 1); bx(0.08, 0.14, 0.03, 1.15, 1.1, 0.03, GOLD, 1); };
const bed = (c, w = 1.5) => { bx(w, 0.3, 2.1, 0, 0, 0, 0x7a5236); bx(w - 0.1, 0.18, 2, 0, 0.3, 0, WHITE); bx(w - 0.08, 0.06, 1.3, 0, 0.48, 0.32, c); bx(w * 0.45, 0.12, 0.35, 0, 0.48, -0.75, WHITE); bx(w, 0.95, 0.08, 0, 0, -1.06, 0x7a5236); };
const tv = (w = 1.3) => { bx(w + 0.3, 0.45, 0.4, 0, 0, 0, DARK); TG = 2; bx(w, w * 0.56, 0.06, 0, 0.52, 0, 0x8ad8ff, 1); TG = 0; };
const lockers = (w) => { bx(w, 1.9, 0.5, 0, 0, 0, 0x8a9aa8); for (let x = -w / 2 + 0.3; x < w / 2; x += 0.6) for (const y of [0.5, 1.4]) bx(0.04, 0.16, 0.04, x + 0.2, y, 0.26, DARK); };
const cross = (c) => { bx(0.9, 0.3, 0.04, 0, 2.2, 0.03, c, 1); bx(0.3, 0.9, 0.04, 0, 1.9, 0.03, c, 1); };
const NEON = [0xff4ad0, 0x4affea, 0xffe14a, 0x7dff8a, 0xff8a3a, 0x9ab8ff];
const cab = (c) => { bx(0.75, 1, 0.8, 0, 0, 0, c); bx(0.75, 0.75, 0.45, 0, 1, -0.17, c); bx(0.75, 0.18, 0.5, 0, 1.75, -0.15, WHITE, 1); bx(0.75, 0.08, 0.4, 0, 0.95, 0.25, DARK); cy(0.02, 0.12, -0.15, 1.03, 0.25, 0xff4d4d); TG = 2; bx(0.6, 0.5, 0.04, 0, 1.12, 0.07, rp(NEON), 1); TG = 0; };
/** a window on a wall: the pane shows the sky of the hour, and its light lies on the floor */
const pane = (x, z, rot, w = 1.8, y = 1, h = 1.5) => put(() => {
  bx(w + 0.2, h + 0.2, 0.05, 0, y - 0.1, 0.02, WHITE); bx(0.05, h, 0.03, 0, y, 0.07, WHITE); bx(w, 0.05, 0.03, 0, y + h / 2, 0.07, WHITE);
  TG = 3; P(new THREE.PlaneGeometry(w, h).translate(0, y + h / 2, 0.055), 0xffffff, 1);
  TG = 4; P(new THREE.PlaneGeometry(w, 2.6).rotateX(-Math.PI / 2).translate(0, 0.02, 1.5), 0xffffff, 1); TG = 0;
}, x, z, rot);

// ---------- the room in use ----------
const OX = 2600, OZ = 2600;
export const indoor = { room: null, back: null, place: null };
let room = null, inSpots = [], dark = null, busy = false;
const free = (x, z) => !(Math.abs(x) < 1.5 && z > HD - 2.7); // the way in from the door stays clear
const spot = (x, z, r, label, act) => inSpots.push({ x: OX + x * MX, z: OZ + z, r, label, act });
const QT = [1, 0, -1, 0];
let KD = null; // the kind of the room being built (or in use)
const who = () => L(KD.who || ['店員', 'Clerk']);
/** a counter with someone behind it, and the place in front where the player talks to them */
function desk(x, z, rot, cw, c, shirt, label, act) {
  put(() => { bx(cw, 0.95, 0.6, 0, 0, 0, c); bx(cw + 0.1, 0.06, 0.74, 0, 0.95, 0, 0xe8dcc8); TG = 1; grp(() => person(shirt), 0, -0.75); TG = 0; }, x, z, rot, cw, 0.74);
  spot(x + QT[(rot + 3) % 4] * 1.05, z + QT[rot] * 1.05, 1.7, label || (() => tr(`${who()}に話しかける`, `Talk to the ${who().toLowerCase()}`)), act);
}
const tset = (x, z, c, cc) => put(() => { rtable(c); lamp(); for (const s of [-1, 1]) grp(() => { chair(cc); if (R() < 0.3) person(rp(GOODS), 0.45); else seats.push([OX + (x + s * 0.75) * MX, OZ + z, -s * MX]); }, s * 0.75, 0, s < 0 ? 1 : 3); }, x, z, 0, 1.9, 0.8);
/** the free chairs of the room in use: [x, z, which way the sitter faces along x] (66_freedom.js lets the player sit on them) */
export const seats = [];
/** more lines for the menus of the room in use: fn(kind) → items (66_freedom.js: a part-time job) */
export const extra = { fn: null };
const board = (x, c = 0xfff2c0) => put(() => { bx(2.2, 0.95, 0.05, 0, 1.75, 0.03, 0x22262e); for (let k = 0; k < 4; k++) bx(1.7 - k * 0.25, 0.05, 0.02, -k * 0.12, 2.5 - k * 0.19, 0.07, c, 1); }, x, -HD);

// ---------- what each kind of place looks like inside ----------
// LAY[kind](door): furniture, staff and the spots of one room; the room is W × D, the door in the middle of the wall at z = +HD
const LAY = {
  cafe() {
    desk(-HW + 2.6, -HD + 1.5, 0, 3.6, 0x7a5236, 0x2f6a4a, 0, () => foodMenu('cafe'));
    put(() => { bx(0.55, 0.5, 0.4, -1.2, 1.01, 0, METAL); bx(0.9, 0.35, 0.45, 1, 1.01, 0, 0xbfe8ff, 1); for (let k = 0; k < 4; k++) bx(0.14, 0.12, 0.14, 0.7 + k * 0.2, 1.05, 0, rp(GOODS)); }, -HW + 2.6, -HD + 1.5);
    board(-HW + 2.6);
    for (let x = -HW + 1.8; x <= HW - 1.5; x += 2.8) for (let z = -HD + 4.3; z <= HD - 1.4; z += 2.5) if (free(x, z)) tset(x, z, 0x9a6a40, 0x3a5a4a);
    put(plant, HW - 0.7, -HD + 0.7); put(plant, HW - 0.7, -HD + 2);
  },
  ramen() {
    const cw = W - 3.4, z = -HD + 2.7;
    put(() => {
      bx(cw, 1, 0.55, 0, 0, 0, 0x8a4a2a); bx(cw + 0.1, 0.06, 0.8, 0, 1, 0.1, 0xd8b890);
      for (let x = -cw / 2 + 0.5; x < cw / 2; x += 0.95) { grp(() => { stool(0xb03a2a); if (R() < 0.35) { person(rp(GOODS), 0.62); cy(0.11, 0.1, 0, 1.06, 0.55, WHITE, 0, 0.17); } }, x, 0.9, 2); cy(0.14, 0.34, x, H - 1.2, 0.3, 0xff5a3a, 1, 0.14, 8); }
      for (let x = -cw / 2; x < cw / 2 - 0.1; x += 0.62) bx(0.56, 0.5, 0.03, x + 0.3, H - 0.62, -0.2, 0x8a1f2a);
      TG = 1; grp(() => person(WHITE), -cw / 4, -1); TG = 0;
    }, 0, z, 0, cw, 1);
    put(() => { bx(cw, 0.9, 0.6, 0, 0, 0, METAL); for (let k = -1; k < 2; k++) { cy(0.24, 0.32, k * 1.1, 0.9, 0, 0x8a8f99); ball(0.2, k * 1.1, 1.36, 0, WHITE, 1); } }, 0, -HD + 0.4, 0, cw, 0.6);
    put(() => { bx(0.7, 1.6, 0.5, 0, 0, 0, 0xd8d8d8); for (let k = 0; k < 9; k++) bx(0.12, 0.08, 0.02, -0.18 + (k % 3) * 0.18, 0.9 + Math.floor(k / 3) * 0.16, 0.26, rp(GOODS), 1); }, HW - 0.4, HD - 1.6, 3, 0.7, 0.5);
    spot(0, z + 1.7, 2.3, () => tr('ラーメンをたのむ', 'Order ramen'), () => foodMenu('ramen'));
    for (let x = -HW + 1.8; x <= HW - 1.5; x += 3.2) for (let zz = z + 3.4; zz <= HD - 1.4; zz += 2.5) if (free(x, zz)) tset(x, zz, 0x8a4a2a, 0x3a3a48);
  },
  izakaya() {
    const cw = D - 3.6;
    desk(-HW + 1.95, -0.7, 1, cw, 0x5a3a22, 0x2a3a5a, 0, () => foodMenu('izakaya'));
    put(() => shelf(cw, 2, [0x3f8a4c, 0xc98a2a, 0xe8e0d0, 0x8a1f2a], 0.3), -HW + 0.2, -0.7, 1);
    for (let z = -0.7 - cw / 2 + 0.5; z < -0.7 + cw / 2; z += 1) put(() => { stool(0x2a2c33); if (R() < 0.4) person(rp(GOODS), 0.62); cy(0.15, 0.36, -0.5, H - 1.15, 0, 0xffb04a, 1, 0.15, 8); }, -HW + 2.85, z, 3);
    const pw = Math.min(4.6, W * 0.38), pd = D - 2.6;
    put(() => {
      bx(pw, 0.24, pd, 0, 0, 0, 0xc8b07a); bx(pw, 0.3, 0.08, 0, 0, pd / 2, 0x5a3a22);
      for (let z = -pd / 2 + 1.2; z < pd / 2 - 0.6; z += 2.1) { bx(1.3, 0.3, 0.8, 0, 0.24, z, 0x5a3a22); for (const a of [-1, 1]) for (const b of [-0.35, 0.35]) { bx(0.45, 0.06, 0.45, a * 1.05, 0.24, z + b, 0x8a1f2a); if (R() < 0.3) grp(() => person(rp(GOODS), 0.3), a * 1.05, z + b, a < 0 ? 1 : 3); } }
    }, HW - pw / 2, -1.2, 0, pw, pd);
  },
  konbini() {
    desk(-HW + 1.6, HD - 3.6, 1, 2.6, 0xe8e8ee, 0x3a8ad8, 0, () => itemMenu('konbini'));
    put(() => { shelf(W - 0.8, 2, GOODS); bx(W - 0.8, 0.12, 0.5, 0, 2.06, 0, 0xcfefff, 1); }, 0, -HD + 0.3, 0, W - 0.8, 0.5);
    for (let x = -HW + 4.2; x <= HW - 1.4; x += 2.3) { put(() => shelf(D - 5.4, 1.45, GOODS, 0.8, 0), x, -0.7, 1, D - 5.4, 0.8); light(0.3, D - 3, x * MX + 1.15 * MX, -0.5); }
    put(() => shelf(2.6, 1.6, BOOKS, 0.3), HW - 0.22, HD - 2.6, 3, 2.6, 0.35);
  },
  pharmacy() {
    desk(0, -HD + 1.5, 0, 3.2, WHITE, WHITE, 0, () => itemMenu('pharmacy'));
    put(() => cross(0x2fd07a), 0, -HD);
    for (const s of [-1, 1]) { put(() => shelf(D - 3.4, 2, MEDS), s * (HW - 0.3), -0.3, s < 0 ? 1 : 3, D - 3.4, 0.45); if (W > 10) put(() => shelf(2.2, 1.1, MEDS, 0.7, 0), s * 2.4, 0.9, 0, 2.2, 0.7); }
    light(W - 3, 0.3, 0, 0); put(plant, HW - 0.7, HD - 0.7);
  },
  book() {
    put(() => shelf(W - 0.8, 2.3, BOOKS), 0, -HD + 0.3, 0, W - 0.8, 0.5);
    put(() => shelf(D - 3.6, 2.3, BOOKS), -HW + 0.3, -0.2, 1, D - 3.6, 0.45);
    for (let z = -HD + 2.8; z <= HD - 3.4; z += 2.2) put(() => shelf(W - 5.6, 1.6, BOOKS, 0.7, 0), -1.2, z, 0, W - 5.6, 0.7);
    desk(HW - 1.5, HD - 3.3, 3, 2.2, 0x5a3a22, 0x7a5236, 0, bookMenu);
    put(() => { sofa(1, 0x8a3a2a); cy(0.03, 1.5, 0.9, 0, 0, DARK); cy(0.22, 0.25, 0.9, 1.5, 0, 0xffe9b0, 1, 0.1); }, HW - 1, -HD + 1.6, 3, 0.9, 1.6);
    light(0.3, D - 2, HW - 2.6, 0);
  },
  arcade() {
    for (let x = -HW + 0.9; x <= HW - 2.4; x += 1.05) put(() => cab(rp(NEON)), x, -HD + 0.55, 0, 0.8, 0.9);
    for (let z = -HD + 3.5; z <= HD - 3.2; z += 2.7) for (let x = -HW + 1.6; x <= HW - 3.6; x += 1.05) if (free(x, z + 1)) put(() => { cab(rp(NEON)); if (R() < 0.4) grp(() => person(rp(GOODS)), 0, 0.8, 2); }, x, z, 0, 0.8, 0.9);
    put(() => { bx(1.1, 1.1, 0.9, 0, 0, 0, GOLD); bx(1.1, 0.9, 0.5, 0, 1.1, -0.2, GOLD); bx(1.1, 0.25, 0.6, 0, 2, -0.15, 0xff4ad0, 1); TG = 2; bx(0.9, 0.6, 0.04, 0, 1.25, 0.07, 0x4affea, 1); TG = 0; }, HW - 0.55, -HD + 2.6, 3, 1.1, 0.9);
    spot(HW - 1.9, -HD + 2.6, 1.8, () => tr('ゲームで遊ぶ', 'Play the game'), arcadeMenu);
    desk(HW - 1.5, HD - 3, 3, 2, 0x3a2a5a, 0xff4ad0, 0, arcadeMenu);
    put(() => { bx(1, 0.9, 1, 0, 0, 0, 0xff8ad0); bx(0.96, 1, 0.96, 0, 0.9, 0, 0xbfe8ff, 1); for (let k = 0; k < 7; k++) ball(0.14, rf(-0.3, 0.3), 1.05, rf(-0.3, 0.3), rp(GOODS)); }, -HW + 0.7, HD - 1.4, 1, 1, 1);
  },
  karaoke() {
    put(() => { bx(5, 0.25, 2, 0, 0, 0, 0x5a3a7a); for (const a of [-2.1, 2.1]) bx(0.6, 1.1, 0.5, a, 0.25, -0.5, DARK); cy(0.02, 1.3, 1.1, 0.25, 0.4, METAL); ball(0.06, 1.1, 1.58, 0.4, DARK); TG = 2; bx(3.4, 1.5, 0.06, 0, 1.1, -0.9, 0x7ad8ff, 1); TG = 0; }, 0, -HD + 1.1, 0, 5, 2.1);
    put(() => { ball(0.22, 0, H - 0.4, 0, WHITE, 1); cy(0.01, 0.3, 0, H - 0.3, 0, DARK); for (let k = 0; k < 6; k++) cy(0.3, 0.015, Math.sin(k * 1.05) * 1.8, 0, Math.cos(k * 1.05) * 1.3, NEON[k], 1, 0.3, 12); }, 0, 1.2);
    desk(-HW + 2.2, HD - 1.2, 2, 2.2, 0x3a2a5a, 0xe84a9a, 0, () => restMenu('karaoke'));
    for (const s of [-1, 1]) { put(() => { sofa(D - 5.6, 0x7a3a8a); for (let k = -1; k < 2; k++) if (R() < 0.45) grp(() => person(rp(GOODS), 0.4), k * 0.9, 0.1); }, s * (HW - 0.5), 0.9, s < 0 ? 1 : 3, D - 5.6, 0.9); put(() => { table(1.6, 0.7, 0.45, DARK); for (let k = 0; k < 3; k++) cy(0.05, 0.16, rf(-0.6, 0.6), 0.45, rf(-0.2, 0.2), rp(GOODS)); }, s * (HW - 1.9), 0.9, 1, 1.6, 0.7); }
    spot(0, -HD + 3, 2, () => tr('マイクをにぎる', 'Take the microphone'), () => restMenu('karaoke'));
  },
  cinema() {
    put(() => { TG = 2; bx(W - 3.4, 2.9, 0.08, 0, 1.3, 0.05, WHITE, 1); TG = 0; for (const a of [-1, 1]) bx(0.8, 4.4, 0.25, a * (HW - 0.8), 0.2, 0.15, 0x8a1f2a); }, 0, -HD);
    for (let z = -HD + 4; z <= HD - 3.4; z += 1.25) {
      for (let x = 1.25; x <= HW - 1; x += 0.75) for (const s of [-1, 1]) grp(() => { bx(0.6, 0.12, 0.55, 0, 0.4, 0, 0x9a2030); bx(0.6, 0.7, 0.12, 0, 0.4, -0.27, 0x9a2030); bx(0.07, 0.5, 0.5, 0.33, 0.15, 0, DARK); if (R() < 0.25) person(rp(GOODS), 0.5); }, s * x, z, 2);
      for (const s of [-1, 1]) { CB.push(s < 0 ? [-HW + 0.6, -0.9, z - 0.35, z + 0.35] : [0.9, HW - 0.6, z - 0.35, z + 0.35]); bx(0.1, 0.03, 0.1, s * 0.75, 0, z, GOLD, 1); }
    }
    desk(HW - 1.5, HD - 1.9, 3, 2.4, 0x8a1f2a, 0x8a1f2a, 0, () => restMenu('cinema'));
    put(() => { bx(0.8, 1, 0.6, 0, 0, 0, 0xd0342c); bx(0.7, 0.7, 0.5, 0, 1, 0, 0xfff2a0, 1); }, -HW + 0.6, HD - 1.4, 1, 0.8, 0.6);
  },
  bath() {
    const pw = W - 3, pd = D * 0.36;
    put(() => { bx(pw, 0.45, pd, 0, 0, 0, 0xdfe8ee); bx(pw - 0.5, 0.02, pd - 0.5, 0, 0.44, 0, 0x6ad0e8, 1); for (let k = 0; k < 3; k++) if (R() < 0.6) { const x = rf(-pw / 2 + 0.7, pw / 2 - 0.7); ball(0.14, x, 0.66, 0, rp(SKIN)); bx(0.3, 0.05, 0.2, x, 0.8, 0, WHITE); } cy(0.3, 1.2, pw / 2 - 0.5, 0.45, -pd / 2 + 0.3, 0xb8a890); }, 0, -HD + pd / 2 + 0.3, 0, pw, pd);
    for (let z = -HD + pd + 1.6; z <= HD - 1.6; z += 1.1) put(() => { bx(0.6, 0.8, 0.04, 0, 0.7, 0.03, 0xcfefff, 1); cy(0.17, 0.26, 0, 0, 0.6, 0xffd84a); cy(0.13, 0.16, 0.4, 0, 0.5, 0xe8c070, 0, 0.16); bx(0.04, 0.3, 0.2, 0, 0.5, 0.1, METAL); }, -HW, z, 1);
    put(() => lockers(2.4), HW - 0.3, HD - 2.4, 3, 2.4, 0.5);
    desk(HW - 1.6, -HD + pd + 2, 3, 1.8, 0x7a5236, 0x3a8ad8, 0, () => restMenu('bath'));
    light(W - 4, 0.3, 0, 1);
    for (const x of [-1.6, 1.6]) put(() => { bench(2, 0xc9a27a); if (R() < 0.6) person(WHITE, 0.44); }, x * 1.4, HD - 2.9, 2, 2, 0.5);
    put(plant, -HW + 0.7, HD - 0.7);
  },
  bank() {
    const cw = (W - 3) / 2;
    for (const s of [-1, 1]) { desk(s * cw / 2, -HD + 1.7, 0, cw, 0x3a4a6a, 0x2a3a5a, 0, bankMenu); for (let x = -cw / 2 + 0.2; x < cw / 2; x += 1.2) put(() => bx(0.05, 0.7, 0.05, 0, 1, 0.3, GOLD), s * cw / 2 + x, -HD + 1.7); }
    put(() => bx(W - 3, 0.05, 0.08, 0, 1.7, 0.3, GOLD), 0, -HD + 1.7);
    for (let k = 0; k < 3; k++) put(() => { bx(0.8, 1.7, 0.6, 0, 0, 0, 0x2a5a8a); bx(0.5, 0.1, 0.2, 0, 0.85, 0.35, METAL); bx(0.6, 0.2, 0.03, 0, 1.45, 0.31, WHITE, 1); TG = 2; bx(0.5, 0.4, 0.03, 0, 1, 0.31, 0x7ad8ff, 1); TG = 0; }, -HW + 0.35, k * 1.1 - 0.2, 1, 0.8, 0.6);
    spot(-HW + 1.5, 0.9, 2, () => 'ATM', bankMenu);
    for (const x of [-1.3, 1.3]) for (const z of [0.2, 1.8]) { cy(0.05, 0.95, x, 0, z, GOLD); if (z < 1) bx(0.04, 0.04, 1.6, x, 0.85, z + 0.8, 0x8a1f2a); }
    put(() => { sofa(2.2, 0x3a4a6a); if (R() < 0.6) person(rp(GOODS), 0.4); }, HW - 0.5, 0.8, 3, 2.2, 0.9); put(plant, HW - 0.7, HD - 0.7);
    put(() => { P(new THREE.CylinderGeometry(0.95, 0.95, 0.2, 20).rotateX(Math.PI / 2).translate(0, 1.3, 0.1), METAL); P(new THREE.TorusGeometry(0.35, 0.05, 6, 14).translate(0, 1.3, 0.25), DARK); }, HW - 1.4, -HD);
  },
  hotel(d) {
    desk(0, -HD + 1.7, 0, 4.2, 0x5a3a22, 0x8a1f2a, 0, () => hotelMenu(d));
    put(() => { bx(2.4, 1.1, 0.06, 0, 1.5, 0.03, 0x3a2a1c); for (let k = 0; k < 18; k++) bx(0.1, 0.12, 0.03, -1 + (k % 6) * 0.4, 1.65 + Math.floor(k / 6) * 0.3, 0.07, GOLD, 1); }, 0, -HD);
    bx(4.4, 0.02, 3, 0, 0, 1, 0x8a1f2a); bx(4, 0.025, 2.6, 0, 0, 1, 0xb8443a);
    put(() => { sofa(2.4, 0x2f5a4a); if (R() < 0.5) person(rp(GOODS), 0.4); }, -HW + 0.5, 0.8, 1, 2.4, 0.9); put(() => table(1.1, 0.6, 0.4), -HW + 1.9, 0.8, 1, 1.1, 0.6);
    if (d.r) { put(lift, HW, -0.4, 3); spot(HW - 1.3, -0.4, 1.8, () => tr('エレベーターで屋上へ', 'Take the lift to the roof'), () => toRoof(d)); }
    put(plant, -HW + 0.7, -HD + 0.7); put(plant, HW - 0.7, -HD + 0.7);
    for (let k = 0; k < 6; k++) ball(0.09, Math.sin(k) * 0.5, H - 0.6, 1 + Math.cos(k) * 0.5, 0xfff2c0, 1); cy(0.02, 0.5, 0, H - 0.5, 1, GOLD);
  },
  hosp() {
    desk(-HW + 2.7, -HD + 1.7, 0, 3.6, WHITE, WHITE, 0, hospMenu); put(() => cross(0xff4d4d), -HW + 2.7, -HD);
    for (let z = 0.4; z <= HD - 2.2; z += 1.5) for (const x of [-HW + 2.2, -HW + 5]) if (free(x, z) && x < HW - 4) put(() => { bench(2.4, 0x6ab0d8); if (R() < 0.5) grp(() => person(rp(GOODS), 0.44), rf(-0.8, 0.8), 0.05); }, x, z, 2, 2.4, 0.5);
    for (let k = 0; k < 2; k++) put(() => { bed(0xbfe8d8, 1.1); bx(0.03, 0.03, 2.2, -0.75, 2.1, 0, METAL); bx(0.04, 1.7, 1.2, -0.75, 0.4, -0.4, 0xbfe8d8); cy(0.02, 1.7, 0.7, 0, -0.8, METAL); bx(0.14, 0.2, 0.06, 0.7, 1.5, -0.8, WHITE, 1); }, HW - 1 - k * 2.4, -HD + 1.25, 0, 1.3, 2.2);
    put(() => shelf(1.6, 1.9, MEDS), HW - 0.3, HD - 2.4, 3, 1.6, 0.45); light(W - 4, 0.3, 0, 0.5);
  },
  police() {
    desk(-1, -HD + 2.5, 0, 3.4, 0x2a3a5a, 0x2a4a9a, 0, policeMenu);
    put(() => P(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 5).rotateX(Math.PI / 2).translate(0, 2.4, 0.04), GOLD, 1), -1, -HD);
    put(() => { for (let x = -1.4; x <= 1.5; x += 0.24) cy(0.03, H - 0.3, x, 0, 1.1, METAL, 0, 0.03, 5); for (let z = -1; z < 1.1; z += 0.24) cy(0.03, H - 0.3, -1.5, 0, z, METAL, 0, 0.03, 5); bx(1.9, 0.4, 0.7, 0.4, 0, -0.6, 0x6a5a48); bx(1.8, 0.1, 0.65, 0.4, 0.4, -0.6, 0x8a9aa8); }, HW - 1.5, -HD + 1.1, 0, 3, 2.3);
    put(() => lockers(2.4), -HW + 0.3, -0.3, 1, 2.4, 0.5);
    put(() => { table(1.5, 0.7); bx(0.5, 0.35, 0.04, 0, 0.82, -0.1, DARK); TG = 2; bx(0.44, 0.28, 0.02, 0, 0.86, -0.07, 0x7ad8ff, 1); TG = 0; grp(() => { chair(DARK); person(0x2a4a9a, 0.45); }, 0, 0.6, 2); }, -HW + 2.4, HD - 2.4, 0, 1.5, 1.4);
    put(() => { bench(2.4, 0x6a5a48); if (R() < 0.5) person(rp(GOODS), 0.44); }, HW - 0.4, HD - 2.6, 3, 2.4, 0.5);
    put(() => { bx(2, 1.1, 0.05, 0, 1.4, 0.03, 0x8a6a48); for (let k = 0; k < 5; k++) bx(0.3, 0.4, 0.02, -0.75 + k * 0.38, rf(1.5, 1.9), 0.06, rp([WHITE, 0xfff2a0, 0xbfe8ff])); }, -HW + 2.2, -HD);
    light(W - 4, 0.3, 0, 0.5);
  },
  station() {
    put(() => { bx(W - 1, 0.9, 1.5, 0, 0, 0, 0x5a5e66); bx(W - 1, 1.7, 1.4, 0, 0.9, 0, 0x39a0d8); bx(W - 1, 0.25, 1.42, 0, 1.2, 0, 0xffe14a); for (let x = -HW + 1.4; x < HW - 1.4; x += 1.5) bx(1, 0.7, 0.04, x + 0.5, 1.6, 0.71, 0xcfefff, 1); }, 0, -HD + 0.8, 0, W - 1, 1.6);
    for (let x = -HW + 2.6; x <= HW - 2.5; x += 1.5) put(() => { bx(0.35, 1, 1.5, 0, 0, 0, 0xc8ccd4); bx(0.25, 0.03, 0.4, 0, 1, 0.4, 0x39d98a, 1); }, x, -0.1, 0, 0.35, 1.5);
    for (const s of [-1, 1]) put(() => bx(1.7, 1, 0.1, 0, 0, 0, 0xc8ccd4), s * (HW - 0.85), -0.1, 0, 1.7, 0.2);
    for (let k = 0; k < 3; k++) put(() => { bx(0.8, 1.8, 0.5, 0, 0, 0, 0x3a8ad8); bx(0.5, 0.08, 0.16, 0, 0.9, 0.3, METAL); TG = 2; bx(0.55, 0.45, 0.03, 0, 1.05, 0.26, 0xbfe8ff, 1); TG = 0; }, -HW + 0.3, HD - 1.6 - k, 1, 0.8, 0.5);
    spot(-HW + 1.5, HD - 2.6, 2, () => tr('きっぷを買う（ファストトラベル）', 'Buy a ticket (fast travel)'), stationMenu);
    desk(HW - 1.5, HD - 2.8, 3, 2.2, 0x5a5e66, 0x2a3a5a, 0, stationMenu);
    put(() => { bx(2.6, 0.9, 0.05, 0, 2, 0.03, DARK); for (let k = 0; k < 3; k++) bx(2.2, 0.06, 0.02, 0, 2.25 + k * 0.2, 0.06, NEON[k + 1], 1); }, HW, 1.2, 3);
    light(W - 3, 0.3, 0, 1.6);
  },
  lobby(d) {
    for (const s of [-1, 1]) for (const z of [-HD + 2.6, HD - 2.6]) put(() => cy(0.3, H, 0, 0, 0, 0xe8e0d0, 0, 0.3, 12), s * (HW - 2.2), z, 0, 0.6, 0.6);
    desk(-HW + 1.9, 0, 1, 3, DARK, 0x2a3a5a, 0, () => chat(tr('受付：屋上へは、おくのエレベーターをどうぞ', 'Reception: the lifts at the back go up to the roof')));
    for (const x of [-1.3, 1.3]) put(lift, x, -HD);
    spot(0, -HD + 1.3, 2.3, () => tr('エレベーターで屋上へ', 'Take the lift to the roof'), () => toRoof(d));
    bx(3.4, 0.02, D - 4, 0, 0, 0.5, 0x2a3a5a);
    put(() => { sofa(2.4, 0x5a5e66); if (R() < 0.5) person(rp(GOODS), 0.4); }, HW - 0.5, 0.3, 3, 2.4, 0.9);
    put(plant, HW - 0.7, -HD + 0.7); put(plant, -HW + 0.7, -HD + 0.7);
    put(() => { bx(1.4, 1.8, 0.05, 0, 0.9, 0.03, DARK); for (let k = 0; k < 7; k++) bx(1.1, 0.06, 0.02, 0, 1.1 + k * 0.2, 0.06, k ? WHITE : GOLD, 1); }, HW, HD - 2.6, 3);
  },
  cloth() {
    desk(0, -HD + 1.5, 0, 3.4, 0xff8ad0, 0x2a2c33, () => tr('店員に服を見せてもらう', 'Ask the clerk to show you clothes'), () => wardrobe(true));
    for (const s of [-1, 1]) {
      put(() => { bx(0.04, 0.04, D - 4, 0, 1.55, 0, METAL); for (const a of [-1, 1]) bx(0.05, 1.55, 0.05, 0, 0, a * (D / 2 - 2), METAL); for (let z = -D / 2 + 2.2; z < D / 2 - 2.2; z += 0.2) bx(0.5, 0.75, 0.05, 0, 0.75, z, rp(GOODS)); }, s * (HW - 0.5), 0, 0, 0.6, D - 4);
      put(() => { cy(0.4, 0.15, 0, 0, 0, WHITE, 0, 0.4, 12); grp(() => person(rp(GOODS)), 0, 0); G.slice(-7).forEach((g) => g.translate(0, 0.15, 0)); }, s * 2.6, 1.3, 0, 0.8, 0.8);
    }
    put(() => { bx(1, 2, 0.05, 0, 0.1, 0.03, GOLD); bx(0.86, 1.86, 0.03, 0, 0.17, 0.06, 0xdff4ff, 1); }, HW - 2.4, -HD);
    put(() => shelf(2, 1.2, [0x2a2c33, 0x8a3a2a, WHITE, 0xff8ad0], 0.4), -HW + 2.2, -HD + 0.3, 0, 2, 0.45);
    light(0.3, D - 3, 0, 0.5);
  },
  home(d) {
    const v = SAFEHOUSES.indexOf(d.place), c = [0x4a6fd0, 0xd0683a, 0xb8443a][v], s = v === 1 ? -1 : 1, bw = v === 2 ? 2.1 : 1.5;
    put(() => bed(c, bw), -s * (HW - 1.3 - (v === 2 ? 3 : 0)), -HD + 1.25, 0, bw, 2.2);
    spot(-s * (HW - 1.3 - (v === 2 ? 3 : 0)) + s * (bw / 2 + 0.6), -HD + 1.8, 2, () => tr('ベッド（眠る・セーブ・着替え）', 'Bed (sleep, save, wardrobe)'), () => houseMenu(d.place));
    put(() => { bx(1.6, 2.2, 0.6, 0, 0, 0, 0x7a5236); bx(0.02, 2, 0.02, 0, 0.1, 0.31, DARK); for (const a of [-0.1, 0.1]) bx(0.04, 0.2, 0.04, a, 1, 0.32, GOLD); }, s * (HW - 1.1), -HD + 0.4, 0, 1.6, 0.6);
    spot(s * (HW - 1.1), -HD + 1.4, 1.7, () => tr('クローゼットを開ける', 'Open the wardrobe'), () => wardrobe(false));
    const tx = v === 2 ? -HW + 0.3 : s * 0.3, tz = v === 2 ? 1 : -HD + 0.35, tr_ = v === 2 ? 1 : 0;
    put(() => tv(v === 2 ? 2 : 1.3), tx, tz, tr_, 1.6, 0.5);
    put(() => sofa(v ? 2.4 : 1.8, [0x3a3a48, 0x2f5a4a, WHITE][v]), v === 2 ? -HW + 3 : s * 0.3, v === 2 ? 1 : -HD + 3, v === 2 ? 3 : 2, v ? 2.4 : 1.8, 0.9);
    bx(2.6, 0.02, 1.8, v === 2 ? -HW + 1.8 : s * 0.3, 0, v === 2 ? 1 : -HD + 1.7, [0xc9b7d6, 0x8a3a2a, 0x2a3a5a][v]);
    put(() => { bx(2.2, 0.9, 0.6, 0, 0, 0, WHITE); bx(2.3, 0.05, 0.65, 0, 0.9, 0, [0x8a6a48, 0x3a3a48, 0x22262e][v]); bx(0.5, 0.02, 0.4, -0.5, 0.94, 0, METAL, 1); bx(0.7, 1.8, 0.65, 1.6, 0, 0, 0xdfe6ee); }, s * (HW - 0.4), 1, s < 0 ? 1 : 3, 3, 0.7);
    put(plant, -s * (HW - 0.6), HD - 0.7);
    if (v === 1) { // the harbour loft: a surfboard, crates, a lifebuoy on the wall
      put(() => { bx(0.5, 2.1, 0.08, 0, 0, 0.1, 0x39d98a); bx(0.1, 2.1, 0.09, 0, 0, 0.1, WHITE); }, 2.6, -HD);
      put(() => { bx(0.8, 0.7, 0.8, 0, 0, 0, 0xa8824a); bx(0.6, 0.5, 0.6, 0.1, 0.7, 0, 0x8a6a3a); }, HW - 0.7, HD - 1.2, 0, 0.8, 0.8);
      put(() => P(new THREE.TorusGeometry(0.32, 0.09, 6, 14).translate(0, 2.1, 0.1), 0xff4d4d), -0.6, -HD);
    }
    if (v === 2) { // the hills: a piano, a fireplace, lamps
      put(() => { bx(1.5, 0.3, 1.9, 0, 0.6, 0, 0x111318); bx(1.5, 0.08, 0.3, 0, 0.62, 1.05, 0x111318); bx(1.3, 0.03, 0.22, 0, 0.7, 1.05, WHITE, 1); for (const a of [-0.6, 0.6]) for (const b of [-0.8, 0.8]) bx(0.08, 0.6, 0.08, a, 0, b, 0x111318); bx(0.7, 0.45, 0.35, 0, 0, 1.6, 0x3a2a1c); }, HW - 3.2, -HD + 1.5, 0, 1.6, 2.6);
      put(() => { bx(2, 1.3, 0.4, 0, 0, 0.2, 0xd8d0c0); bx(2.3, 0.1, 0.5, 0, 1.3, 0.2, WHITE); bx(1.1, 0.8, 0.1, 0, 0, 0.38, 0x1a1210); bx(0.9, 0.4, 0.05, 0, 0.02, 0.42, 0xff8a3a, 1); }, -HW, -2.7, 1);
      for (const a of [-1, 1]) put(lamp, a * 2.4, 1.5);
    } else put(lamp, 0, 0.5);
  },
};

// ---------- the kinds of place ----------
// n: name, c: colour of the awning and the map icon, ch: the map icon's letter, sg: the words on the shop sign (44_neon.js),
// fl: floor [pattern, colour, colour], wl: wall [pattern, colour, colour], win: windows (1 left, 2 right, 4 back, 8 small and high),
// min: the smallest room, hi: what the staff say when you come in
const REC = ['受付', 'Reception'];
const K = {
  cafe: { n: ['カフェ', 'Cafe'], c: 0xff9a5a, ch: '食F', sg: ['CAFE ひだまり', '喫茶 こもれび'], fl: [0, 0xb98a5a, 0xa87a4c], wl: [0, 0xf2e6d0, 0x7a9a7a], win: 3 },
  ramen: { n: ['ラーメン屋', 'Ramen shop'], c: 0xe0452a, ch: '食F', sg: ['ラーメン 一番星'], fl: [3, 0x8a8478, 0x5a554c], wl: [0, 0xe8d8b8, 0x8a2a1c], win: 8 + 3 },
  izakaya: { n: ['居酒屋', 'Izakaya'], c: 0xc8782a, ch: '食F', sg: ['居酒屋 みなと', '定食 おかわり'], fl: [0, 0x6a4a30, 0x5a3c26], wl: [0, 0xd8c8a0, 0x4a3020], win: 8 + 2 },
  konbini: { n: ['コンビニ', 'Convenience store'], c: 0x3ac0e8, ch: '店S', sg: ['OPEN 24H', 'スーパー マルシェ'], fl: [1, 0xf0f0f0, 0xd8dde4], wl: [0, 0xf6f6f6, 0x3ac0e8], win: 0, min: [11, 9] },
  pharmacy: { n: ['薬局', 'Pharmacy'], c: 0x2fd07a, ch: '薬+', sg: ['みどり薬局'], fl: [1, 0xf4f4f0, 0xd0ead8], wl: [0, 0xfafaf6, 0x2fd07a], win: 0 },
  book: { n: ['書店', 'Bookshop'], c: 0x9a7a4a, ch: '本B', sg: ['ブックストア'], fl: [2, 0x7a3a34, 0x5a2a26], wl: [1, 0xe8dcc0, 0x6a4a30], win: 2 },
  arcade: { n: ['ゲームセンター', 'Arcade'], c: 0xc04ae8, ch: '遊G', sg: ['GAME CENTER'], fl: [4, 0x1a1430, 0xff4ad0], wl: [1, 0x2a2048, 0x4a3a8a], win: 0, hi: ['ようこそ！ 光っているゲーム機で遊べます', 'Welcome! The golden machine is ready to play'] },
  karaoke: { n: ['カラオケ', 'Karaoke'], c: 0xe84a9a, ch: '♪K', sg: ['カラオケ 24H'], fl: [2, 0x3a2a5a, 0x7a4a9a], wl: [1, 0x4a2a5a, 0x6a3a7a], win: 0 },
  cinema: { n: ['映画館', 'Cinema'], c: 0xb8202a, ch: '映M', sg: ['シネマ'], fl: [2, 0x5a1a22, 0x3a1016], wl: [1, 0x3a2028, 0x2a161c], win: 0, min: [12, 12], H: 5 },
  bath: { n: ['銭湯', 'Bath house'], c: 0x4a9ae8, ch: '湯O', sg: ['銭湯 さくら湯', 'サウナ ゆけむり'], fl: [1, 0xe8f0f4, 0xa8d0e0], wl: [2, 0xf0f6f8, 0x8ac0d8], win: 8 + 4 },
  bank: { n: ['銀行', 'Bank'], c: 0x3a5a9a, ch: '銀$', sg: ['みらい銀行'], fl: [3, 0xd8d4c8, 0xa8a498], wl: [0, 0xf0ece0, 0x3a4a6a], win: 2, min: [11, 9] },
  hotel: { who: REC, n: ['ホテル', 'Hotel'], c: 0xd0a030, ch: 'HH', sg: ['HOTEL SUNSET'], fl: [3, 0xe0d8c8, 0xb8a888], wl: [1, 0xf0e4c8, 0x7a4a30], win: 0, min: [12, 9], hi: ['ようこそ。ごゆっくりどうぞ', 'Welcome. Enjoy your stay'] },
  hosp: { who: REC, n: ['病院', 'Hospital'], c: 0xff6a6a, ch: '病+', sg: ['セントラル病院'], fl: [1, 0xf4f6f4, 0xd8e8e4], wl: [0, 0xfafcfa, 0x8ad0c0], win: 8 + 2, min: [12, 9], hi: ['今日はどうされましたか？', 'How are you feeling today?'] },
  police: { who: REC, n: ['警察署', 'Police station'], c: 0x5a8cff, ch: '警P', sg: ['警察署'], fl: [3, 0xb8bcc4, 0x8a8f99], wl: [0, 0xe0e4e8, 0x2a3a5a], win: 8 + 1, min: [12, 9], hi: ['何かありましたか？', 'Can we help you?'] },
  station: { who: REC, n: ['駅', 'Station'], c: 0x5ad8ff, ch: '駅S', sg: ['駅'], fl: [3, 0xc8ccd0, 0x9aa0a8], wl: [2, 0xe8ecf0, 0xb8c0c8], win: 0, min: [13, 10], hi: ['ご利用ありがとうございます', 'Thank you for travelling with us'] },
  lobby: { who: REC, n: ['オフィスビル', 'Office building'], c: 0x8a9aa8, ch: '上R', sg: ['オフィスビル'], fl: [3, 0xe8e4dc, 0xc0b8a8], wl: [0, 0xf4f0e8, 0x8a8478], win: 0, min: [12, 10], H: 4.2, hi: ['いらっしゃいませ。屋上へはエレベーターをどうぞ', 'Welcome. The lifts go up to the roof'] },
  cloth: { n: ['服屋', 'Clothes shop'], c: 0xff8ad0, ch: '服C', sg: ['ブティック'], fl: [0, 0xd8c0a0, 0xc8b090], wl: [1, 0xf0e2ee, 0xe0c8dc], win: 0, size: [12, 9] },
  home: { n: ['隠れ家', 'Safehouse'], c: 0x6aff8a, ch: '家H', sg: [], fl: [0, 0xb9a27a, 0xa8926c], wl: [0, 0xd8cfc0, 0xb8a890], win: 4 },
};
// the three safehouses differ: [size, floor, wall, windows, what the windows show, ceiling]
const HOMES = [[[9, 8], [0, 0xb9a27a, 0xa8926c], [0, 0xe0d6c4, 0x9ab0c8], 4, 1, 3.4], [[12, 9], [0, 0x7a5a3c, 0x6a4c32], [3, 0xa8563a, 0x8a4630], 2, 2, 3.8], [[15, 10], [3, 0xf0ece4, 0xd0c8b8], [0, 0xfaf6ee, 0xd4b06a], 4, 3, 4.2]];
// which shops a street has: a hand of cards, dealt by the building's number
const MIX = 'cafe,cafe,cafe,ramen,ramen,ramen,izakaya,izakaya,konbini,konbini,konbini,konbini,pharmacy,pharmacy,book,book,arcade,arcade,karaoke,karaoke,cinema,bath,bath,bank,bank,hotel,hotel'.split(',');

// ---------- textures (made for one room, thrown away with it) ----------
let trash = [];
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; trash.push(t); return t;
}
// one tile of floor is 2 m × 2 m: planks, checks, carpet, stone slabs, a glowing grid
const floorTex = ([k, a, b]) => canvasTex(128, 128, (g) => {
  g.fillStyle = css(a); g.fillRect(0, 0, 128, 128); g.fillStyle = g.strokeStyle = css(b);
  if (k === 0) for (let i = 0; i < 8; i++) { g.globalAlpha = 0.25 + R() * 0.6; g.fillRect(0, i * 16, 128, 15); g.globalAlpha = 0.5; g.fillStyle = '#000'; g.fillRect((i * 53) % 128, i * 16, 2, 16); g.fillRect(0, i * 16 + 15, 128, 1); g.fillStyle = css(b); }
  else if (k === 1) { for (let i = 0; i < 16; i++) if ((i + (i >> 2)) & 1) g.fillRect((i & 3) * 32, (i >> 2) * 32, 32, 32); g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 32, 0, 1, 128); g.fillRect(0, i * 32, 128, 1); } }
  else if (k === 2) { for (let i = 0; i < 260; i++) { g.globalAlpha = 0.35; g.fillRect(R() * 128, R() * 128, 3, 3); } g.globalAlpha = 0.7; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 8); g.lineTo(120, 64); g.lineTo(64, 120); g.lineTo(8, 64); g.closePath(); g.stroke(); }
  else if (k === 3) { for (let i = 0; i < 60; i++) { g.globalAlpha = 0.12; g.fillRect(R() * 128, R() * 128, 14, 5); } g.globalAlpha = 0.8; g.fillRect(0, 0, 128, 2); g.fillRect(0, 0, 2, 128); g.fillRect(0, 64, 128, 2); g.fillRect(64, 0, 2, 128); }
  else { g.shadowColor = css(b); g.shadowBlur = 8; g.lineWidth = 2; for (let i = 0; i < 2; i++) { g.strokeRect(i * 64 + 1, -4, 0.1, 136); g.strokeRect(-4, i * 64 + 1, 136, 0.1); } }
});
// a wall tile is 2 m wide and as high as the room: plain with a dado, stripes, tiles, bricks; the top edge is the ceiling's colour
const wallTex = ([k, a, b]) => canvasTex(128, 256, (g) => {
  g.fillStyle = css(a); g.fillRect(0, 0, 128, 256);
  if (k === 1) { g.fillStyle = css(b); g.globalAlpha = 0.45; for (let i = 0; i < 4; i++) g.fillRect(i * 32, 0, 14, 256); }
  else if (k > 1) { g.strokeStyle = css(b); g.lineWidth = 2; const h = k === 2 ? 32 : 16; for (let y = 16; y < 256; y += h) { g.strokeRect(-4, y, 136, 0.1); for (let x = (y / h) & 1 ? 0 : 32; x < 128; x += 64) g.strokeRect(x, y, 0.1, h); } }
  g.globalAlpha = 1;
  if (k < 2) { g.fillStyle = css(b); g.fillRect(0, 170, 128, 86); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 168, 128, 4); }
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 246, 128, 10); g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 128, 12);
});
// what a window shows: a white sky (it takes the colour of the hour) and dark shapes: 0 a street, 1 the towers of downtown, 2 the sea, 3 the hills
const viewTex = (k) => canvasTex(128, 64, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 64); sky.addColorStop(0, '#fff'); sky.addColorStop(1, '#c8d0dc'); g.fillStyle = sky; g.fillRect(0, 0, 128, 64);
  if (k === 2) { g.fillStyle = '#5a86b0'; g.fillRect(0, 40, 128, 24); g.fillStyle = '#39486a'; g.fillRect(70, 33, 34, 7); g.fillRect(82, 25, 10, 8); g.fillStyle = '#e8eef4'; for (let i = 0; i < 12; i++) g.fillRect(R() * 128, 42 + R() * 20, 8, 1); return; }
  if (k === 3) { g.fillStyle = '#fff'; g.beginPath(); g.arc(96, 18, 8, 0, 7); g.fill(); for (const [c, y, f] of [['#6a9a6a', 44, 0.05], ['#3f7a4c', 52, 0.09]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 64); for (let x = 0; x <= 128; x += 4) g.lineTo(x, y + Math.sin(x * f + y) * 7); g.lineTo(128, 64); g.fill(); } return; }
  for (let x = 0; x < 128;) { const w = 8 + R() * 12, h = k ? 18 + R() * 40 : 8 + R() * 18; g.fillStyle = '#39405a'; g.fillRect(x, 64 - h, w, h); g.fillStyle = '#fff0b0'; for (let y = 64 - h + 3; y < 62; y += 5) for (let u = x + 2; u < x + w - 2; u += 4) if (R() < 0.45) g.fillRect(u, y, 2, 2); x += w + 1; }
});

/** builds the room of a door and returns it: { g: the group in the scene, cb: what the player cannot walk through, … } */
function build(d) {
  const k = K[d.kind], hm = d.kind === 'home' ? HOMES[SAFEHOUSES.indexOf(d.place)] : null;
  KD = k; R = seeded(d.seed); trash = []; G = []; CB = []; inSpots = []; TG = 0; seats.length = 0;
  MX = hm || d.kind === 'cloth' || R() < 0.5 ? 1 : -1;
  const min = k.min || [9, 8], sz = hm ? hm[0] : k.size || [Math.max(min[0], Math.min(14, Math.round(d.len * 0.6))), Math.max(min[1], Math.min(11, Math.round(d.dep * 0.5)))];
  W = sz[0]; D = sz[1]; HW = W / 2; HD = D / 2; H = hm ? hm[5] : k.H || 3.4;
  const g = new THREE.Group(), win = hm ? hm[3] : k.win;
  // the shell: floor, four walls and the ceiling, seen from inside only (the camera looks in through the wall behind it)
  const sh = (f) => { const p = [], u = [], c = [], ix = []; f((q, uw, vh, s, top) => { const o = p.length / 3; p.push(...q); u.push(0, top ? 0.99 : 0, uw, top ? 0.99 : 0, uw, top ? 0.99 : vh, 0, top ? 0.99 : vh); for (let i = 0; i < 4; i++) c.push(s, s, s); ix.push(o, o + 1, o + 2, o, o + 2, o + 3); });
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.setIndex(ix); return b; };
  const add = (geo, mat) => { trash.push(geo, mat); const m = new THREE.Mesh(geo, mat); g.add(m); return m; };
  add(sh((q) => q([-HW, 0, HD, HW, 0, HD, HW, 0, -HD, -HW, 0, -HD], W / 2, D / 2, 1)), basic({ map: floorTex(hm ? hm[1] : k.fl) }));
  add(sh((q) => {
    q([-HW, 0, -HD, HW, 0, -HD, HW, H, -HD, -HW, H, -HD], W / 2, 1, 1); q([-HW, 0, HD, -HW, 0, -HD, -HW, H, -HD, -HW, H, HD], D / 2, 1, 0.86);
    q([HW, 0, -HD, HW, 0, HD, HW, H, HD, HW, H, -HD], D / 2, 1, 0.8); q([HW, 0, HD, -HW, 0, HD, -HW, H, HD, HW, H, HD], W / 2, 1, 0.74);
    q([-HW, H, -HD, HW, H, -HD, HW, H, HD, -HW, H, HD], 1, 1, 0.93, 1);
  }), basic({ map: wallTex(hm ? hm[2] : k.wl) }));
  // windows, the door you came in by, and everything the kind of place has
  const hi = win & 8 ? [1.4, 2.1, 0.8] : [1.8, 1, 1.5];
  if (win & 4) for (let x = -HW + 2; x <= HW - 1.9; x += 3) pane(x, -HD, 0, ...hi);
  for (const s of [1, 2]) if (win & s) for (let z = -HD + 2; z <= HD - 1.9; z += 3) pane(s < 2 ? -HW : HW, z, s < 2 ? 1 : 3, ...hi);
  // (the door and its sign face into the room only: the camera looks in through that wall)
  for (const [w, h, y, c, e] of [[1.5, 2.35, 0, 0x3a2a1c], [1.3, 2.25, 0, 0x7a5236], [0.08, 0.3, 1, GOLD, 1], [0.9, 0.24, 2.45, 0x39d98a, 1]]) P(new THREE.PlaneGeometry(w, h).rotateY(Math.PI).translate(w < 0.1 ? 0.45 : 0, y + h / 2, HD - 0.02 - w * 0.01), c, e);
  bx(1.5, 0.02, 0.9, 0, 0, HD - 0.7, 0x4a5a4a);
  LAY[d.kind](d);
  spot(0, HD - 0.8, 1.5, () => tr('外に出る', 'Go outside'), leave);
  const parts = bake(), r = { d, g, cb: CB, hw: HW, hd: HD, kind: d.kind, sig: 0, tris: 0 };
  for (const m in parts) {
    const geo = parts[m], mesh = add(geo, m === '3' ? new THREE.MeshBasicMaterial({ map: viewTex(hm ? hm[4] : 0), fog: false, toneMapped: false }) : m === '4' ? new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }) : basic());
    r['m' + m] = mesh; r.tris += geo.index.count / 3;
    if (m === '0') { const a = geo.attributes.position.array; let s = a.length; for (let i = 0; i < a.length; i += 7) s = (s * 31 + Math.round(a[i] * 50)) | 0; r.sig = s; } // a fingerprint of the furniture, for the tests
  }
  g.position.set(OX, 0, OZ); scene.add(g); r.trash = trash; shops.made += trash.length; return r;
}

// ---------- in and out ----------
const fd = document.createElement('div'); fd.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .16s;z-index:40'; $('app').appendChild(fd);
/** a short fade to black, the change in the dark, and back */
function fade(fn) { if (busy) return; busy = true; fd.style.opacity = 1; setTimeout(() => { busy = false; fn(); fd.style.opacity = 0; }, 170); }
const doors = [], byPlace = new Map();
/** go in by a door — or to a place of 56_places.js (a safehouse, a boutique), which has a door of its own */
export function goIn(d) {
  d = byPlace.get(d) || d;
  if (wanted.phase === 'chase' && (d.kind !== 'home' || !hideOut())) { toast(tr('警察に追われている間は入れません', 'You cannot go in while the police are chasing you')); return; }
  fade(() => {
    if (state !== 'play' || indoor.room) return;
    room = build(d); for (const s of inSpots) { s.when = () => room && room.d === d; spots.push(s); }
    if (!dark) { dark = new THREE.Mesh(new THREE.BoxGeometry(90, 60, 90), new THREE.MeshBasicMaterial({ color: 0x0b0814, side: THREE.BackSide, fog: false })); scene.add(dark); }
    dark.visible = true; dark.position.set(OX, 29.6, OZ); // its floor is just under the room's: the sea stays out of sight
    indoor.room = d.kind === 'home' ? 'safe' : d.kind === 'cloth' ? 'shop' : d.kind; indoor.place = d.place; indoor.back = { x: player.pos.x, z: player.pos.z, yaw: camYaw, pitch: camPitch };
    player.indoor = true; world.indoor = true;
    player.pos.set(OX, 0, OZ + room.hd - 1.4); player.vel.set(0, 0, 0); player.vy = 0; player.onGround = true; player.facing = Math.PI; player.climb = null; player.roof = null;
    setCamYaw(0); setCamPitch(0.55); whoosh();
    if (d.kind === 'home') hideOut(); else chat(who() + tr('：', ': ') + L(KD.hi || ['いらっしゃいませ！', 'Welcome!']));
  });
}
/** out at once (a load, a knock-out, a warp): the room is thrown away, the player stands in front of the door again */
export function goOut() {
  if (!indoor.room) return; const b = indoor.back;
  scene.remove(room.g); for (const t of room.trash) { t.dispose(); shops.freed++; } for (const s of inSpots) spots.splice(spots.indexOf(s), 1);
  room = null; inSpots = []; dark.visible = false; chat(); indoor.room = null; player.indoor = false; world.indoor = false;
  player.pos.set(b.x, CURB, b.z); player.vel.set(0, 0, 0); player.vy = 0; setCamYaw(b.yaw); setCamPitch(b.pitch); whoosh();
}
const leave = () => fade(goOut);
/** the lift: out of the room and onto the roof of the building it belongs to */
function toRoof(d) {
  const r = d.r; if (!r || r.dead) return;
  fade(() => { goOut(); player.pos.set((r.x0 + r.x1) / 2, r.h + 0.1, (r.z0 + r.z1) / 2); banner(tr('屋上', 'ROOFTOP'), tr(`高さ ${Math.round(r.h)} m`, `${Math.round(r.h)} m up`)); });
}

// ---------- the doors of the city ----------
// a door: { r: the building (null: none nearby), e: which wall, wx, wz: the foot of the door, yaw, x, z: where the player stands to go in,
//           len, dep: the building's size along and behind that wall, kind, seed, place?: the place of the catalogue it belongs to }
const FACE = [[1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2], [0, 1, 0], [0, -1, Math.PI]];
const used = new Set();
function addDoor(r, e, u, kind, seed, place) {
  const [nx, nz, yaw] = FACE[e], lx = r.x1 - r.x0, lz = r.z1 - r.z0, len = e < 2 ? lz : lx;
  u = len < 6.6 ? len / 2 : Math.max(3.3, Math.min(len - 3.3, u));
  const wx = e === 0 ? r.x1 : e === 1 ? r.x0 : r.x0 + u, wz = e === 2 ? r.z1 : e === 3 ? r.z0 : r.z0 + u;
  if (solidAt(wx + nx * 1.6, 1, wz + nz * 1.6, 0.5)) return null; // another building stands in front of that wall
  const d = { r, e, wx, wz, yaw, x: wx + nx * 1.6, z: wz + nz * 1.6, len, dep: e < 2 ? lx : lz, sx: Math.min(1, (len - 0.6) / 6.3), kind, seed, place };
  used.add(r); doors.push(d);
  signFor(r, wx + nx * 0.3, r.base + 4.05, wz + nz * 0.3, yaw, Math.max(0.6, Math.min(1.05, (len - 1) / signWide.W)), K[kind].sg.length ? signWide.words.indexOf(K[kind].sg[seed % K[kind].sg.length]) : -1);
  return d;
}
{
  const all = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const r of blocks[i][j].rects) if (!r.tower) all.push(r);
  // the places of the catalogue first: each takes the wall of the nearest building
  const special = [[HOSPITAL, 'hosp'], [POLICE, 'police'], ...STATIONS.map((s) => [s, 'station']), ...CLOTHES_SHOPS.map((s) => [s, 'cloth']), ...SAFEHOUSES.map((s) => [s, 'home'])];
  for (const [p, kind] of special) {
    let best = null, bd = kind === 'station' ? 34 : 12, d = null; const seed = hash(p.at.x * 8, p.at.z * 8);
    for (const r of all) { if (used.has(r)) continue; const q = Math.hypot(p.at.x - Math.max(r.x0, Math.min(p.at.x, r.x1)), p.at.z - Math.max(r.z0, Math.min(p.at.z, r.z1))); if (q < bd) { bd = q; best = r; } }
    if (best) { const r = best, dx = p.at.x < r.x0 ? -1 : p.at.x > r.x1 ? 1 : 0, dz = p.at.z < r.z0 ? -1 : p.at.z > r.z1 ? 1 : 0, ax = dx && (!dz || Math.abs(p.at.x - (dx < 0 ? r.x0 : r.x1)) >= Math.abs(p.at.z - (dz < 0 ? r.z0 : r.z1))); d = addDoor(r, ax ? (dx > 0 ? 0 : 1) : dz > 0 ? 2 : 3, ax ? p.at.z - r.z0 : p.at.x - r.x0, kind, seed, p); }
    if (kind === 'home' || kind === 'cloth') byPlace.set(p, d || { r: null, kind, seed, place: p, len: 12, dep: 12 });
  }
  // then the shops: the buildings that carry signs (44_neon.js chose the wall that faces the street)
  for (const r of all) {
    if (r.signE === undefined || used.has(r)) continue;
    const h = hash(r.x0 * 8, r.z0 * 8); if (h % 100 >= 26) continue;
    addDoor(r, r.signE, (r.signE < 2 ? r.z1 - r.z0 : r.x1 - r.x0) / 2, r.h - r.base > 50 && (h >>> 8) % 10 < 3 ? 'lobby' : MIX[(h >>> 8) % MIX.length], h);
  }
}
// the look of a door: frame and lit glass, an awning in the shop's colour, light on the pavement at night
const CAP = 40, FAR = isTouch ? 90 : 130, doorMesh = [], _o = new THREE.Object3D();
{
  for (const a of [-0.53, 0.53]) { bx(1, 2.25, 0.04, a, 0.12, 0.1, 0xffe6b0, 1); bx(0.05, 0.6, 0.05, a * 0.2, 0.9, 0.14, 0xd0d4dc); }
  bx(2.3, 2.6, 0.1, 0, 0, 0.05, 0x23252c); bx(1.6, 0.02, 0.9, 0, 0, 0.6, 0x7a2f2f);
  for (const a of [-2.05, 2.05]) { bx(1.7, 0.55, 0.1, a, 0, 0.05, 0x3a3d46); bx(1.7, 1.9, 0.08, a, 0.55, 0.04, 0x23252c); bx(1.5, 1.7, 0.04, a, 0.65, 0.07, 0xffdf9a, 1); bx(1.5, 0.05, 0.05, a, 1.25, 0.08, 0x8a6a3a); for (let k = -1; k < 2; k++) bx(0.26, 0.3, 0.05, a + k * 0.42, 1.3, 0.08, GOODS[(k + 3) * (a > 0 ? 1 : 2)]); }
  TG = 1; for (let k = 0; k < 8; k++) { P(new THREE.BoxGeometry(0.775, 0.07, 1.3).rotateX(0.33).translate(-2.71 + k * 0.775, 2.95, 0.62), k & 1 ? 0xffffff : 0xc4c4c4); bx(0.775, 0.22, 0.04, -2.71 + k * 0.775, 2.52, 1.22, k & 1 ? 0xffffff : 0xc4c4c4); } TG = 0;
  const geo = bake(), glow = new THREE.PlaneGeometry(6, 3.4).rotateX(-Math.PI / 2).translate(0, 0.045, 1.8), gc = new Float32Array(12); gc.set([1, 0.8, 0.5, 1, 0.8, 0.5]); // the edge at the wall is bright, the far edge black
  glow.setAttribute('color', new THREE.BufferAttribute(gc, 3));
  for (const [g, m] of [[geo[0], basic({ fog: true })], [geo[1], basic({ fog: true })], [glow, basic({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true })]]) { const im = new THREE.InstancedMesh(g, m, CAP); im.frustumCulled = false; im.count = 0; scene.add(im); doorMesh.push(im); }
  doorMesh[2].renderOrder = 4;
}
let near = null, doorT = 0;
/** twice a second: the doors near the camera are drawn (three draw calls, however many there are) */
function showDoors() {
  let n = 0; const cx = camera.position.x, cz = camera.position.z;
  if (!indoor.room) for (const d of doors) {
    if (n >= CAP || d.r.dead || Math.hypot(d.wx - cx, d.wz - cz) > FAR) continue;
    _o.position.set(d.wx, d.r.base, d.wz); _o.rotation.y = d.yaw; _o.scale.set(d.sx, 1, 1); _o.updateMatrix();
    for (const m of doorMesh) m.setMatrixAt(n, _o.matrix); doorMesh[1].setColorAt(n, col(K[d.kind].c)); n++;
  }
  for (const m of doorMesh) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; } if (doorMesh[1].instanceColor) doorMesh[1].instanceColor.needsUpdate = true;
  const day = Math.min(1, tod.hemi.intensity / 2.3); doorMesh[1].material.color.setScalar(0.3 + 0.7 * day); doorMesh[2].material.color.setScalar(Math.max(0, 0.75 - day) * 0.7);
}
// one "press E" spot serves every door: it sits at the nearest one. Not during a mission (the shops are shut to you until it is over),
// and never in the way of someone who has a job to offer
const doorSpot = { x: 0, z: 0, r: 2.3, when: () => !!near && !indoor.room && !book.run && !near.r.dead && !spots.some((s) => s.mission && Math.hypot(s.x - player.pos.x, s.z - player.pos.z) < s.r && s.when()), label: () => tr(`${L(K[near.kind].n)}に入る`, `Enter: ${L(K[near.kind].n)}`), act: () => goIn(near) };
spots.push(doorSpot);

// ---------- the map: the shops ----------
function icon(g, x, y, d, r) { g.fillStyle = css(K[d.kind].c); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#000'; g.font = `bold ${Math.round(r * 1.3)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(K[d.kind].ch[lang() === 'en' ? 1 : 0], x, y + 0.5); g.textBaseline = 'alphabetic'; }
const onMap = (d) => !d.place && !d.r.dead; // (the places of the catalogue have their icons already)
mapHooks.mini.push((g, to, W) => { if (!indoor.room) for (const d of doors) if (onMap(d) && Math.abs(d.x - player.pos.x) + Math.abs(d.z - player.pos.z) < 260) { const [x, y] = to(d.x, d.z); if (Math.hypot(x, y) < W / 2 - 10) icon(g, x, y, d, 8); } });
mapHooks.big.push((g, m) => { for (const d of doors) if (onMap(d)) icon(g, m(d.x), m(d.z), d, 6); });

// ---------- what you can do inside ----------
const pay = (n) => (spend(game.prog, n) ? (chime(), true) : (toast(tr('お金が足りません', 'Not enough money')), false));
const purse = () => `${tr('所持金', 'Money')} ${yen(game.prog.money)}`;
/** a menu whose lines are worked out again after every choice (the money in its heading too) */
function menu(title, sub, items) { const open = () => openMenu('placeUI', title, sub(), () => [...items(), ...(extra.fn && room ? extra.fn(room.kind) : [])].map((it) => (it.act ? { ...it, act: () => { if (it.act() === true) return true; open(); } } : it))); open(); }
const title = () => L(KD.n), thanks = () => chat(who() + tr('：ありがとうございました！', ': Thank you!'));
// meals: [name, price, health, effect, seconds]. Effects: 1 faster on foot and on wheels, 2 health comes back slowly, 3 longer hover
const FX = [0, ['スピードアップ', 'Speed up'], ['じわじわ回復', 'Slow healing'], ['ホバー時間アップ', 'Longer hover']];
const FOOD = {
  cafe: [[['コーヒー', 'Coffee'], 300, 20, 1, 60], [['ケーキセット', 'Cake set'], 700, 45, 1, 100], [['サンドイッチ', 'Sandwich'], 500, 40, 0, 0]],
  ramen: [[['ラーメン', 'Ramen'], 800, 60, 2, 60], [['大もりラーメン', 'Large ramen'], 1200, 100, 2, 90], [['ギョーザ', 'Dumplings'], 400, 30, 0, 0]],
  izakaya: [[['からあげ定食', 'Fried chicken set meal'], 900, 70, 2, 60], [['やきとり', 'Grilled skewers'], 500, 35, 3, 90], [['ソフトドリンク', 'Soft drink'], 300, 20, 0, 0]],
  konbini: [[['おべんとう', 'Boxed lunch'], 600, 50, 0, 0]], pharmacy: [[['えいようドリンク', 'Energy drink'], 400, 30, 1, 90]],
};
export const fx = { k: 0, t: 0 };
const fxNote = (f) => (f[3] ? `　${L(FX[f[3]])} ${f[4]}${tr('秒', ' s')}` : '');
function eat(f) { if (!pay(f[1])) return; healPlayer(f[2]); if (f[3]) { fx.k = f[3]; fx.t = f[4]; } toast(tr(`体力 +${f[2]}`, `Health +${f[2]}`) + fxNote(f)); thanks(); }
const foodLines = (k) => FOOD[k].map((f, i) => ({ id: 'food' + i, label: `${L(f[0])}　${tr('体力', 'Health')} +${f[2]}${fxNote(f)}`, right: yen(f[1]), act: () => eat(f) }));
const foodMenu = (k) => menu(title(), purse, () => foodLines(k));
// things to carry: [id, name, price, where it is sold]
const ITEMS = [['snack', ['おにぎり', 'Rice ball'], 300, 'konbini', ['体力 +40', 'Health +40']], ['kit', ['救急キット', 'First-aid kit'], 1500, 'pharmacy', ['体力を全回復', 'Full health']]];
function itemMenu(k) {
  menu(title(), () => `${purse()}　${tr('買ったものは持ち歩いて、あとで使えます', 'What you buy here is carried and used later')}（${key('item')}）`, () => [
    ...ITEMS.filter((it) => it[3] === k).map(([id, name, price, , note]) => { const n = game.prog.items[id]; return { id, label: `${L(name)}　${L(note)}　${tr('持ち歩き', 'carried')} ${n} / ${ITEM_MAX[id]}`, right: n >= ITEM_MAX[id] ? 'MAX' : yen(price), disabled: n >= ITEM_MAX[id], act: () => { if (pay(price)) { game.prog.items[id]++; thanks(); } } }; }),
    ...foodLines(k)]);
}
/** the item button: a rice ball for a scratch, a first-aid kit when things are bad */
export function useItem() {
  const it = game.prog.items; if (state !== 'play' || ui.open) return;
  if (!it.snack && !it.kit) { toast(tr('回復アイテムを持っていません（コンビニや薬局で買えます）', 'No healing items (convenience stores and pharmacies sell them)')); return; }
  if (hp.v >= hp.max) { toast(tr('体力は満タンです', 'Your health is full')); return; }
  if (it.kit && (!it.snack || hp.v < hp.max * 0.45)) { it.kit--; healPlayer(hp.max); toast(tr('救急キットを使った：体力 全回復', 'First-aid kit used: full health')); }
  else { it.snack--; healPlayer(40); toast(tr('おにぎりを食べた：体力 +40', 'Rice ball eaten: health +40')); }
  chime();
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyZ' && !e.repeat) useItem();
  if (ui.open && ui.open.stop && !e.repeat && (e.code === 'KeyE' || e.code === 'Enter')) { e.preventDefault(); ui.open.stop(); }
});
// places where you rest: [what you do, price, health, effect, seconds, hours that pass, what the banner says]
const REST = {
  karaoke: [['1曲うたう', 'Sing a song'], 400, 30, 3, 120, 0, ['いい気分！', 'FEELING GREAT']],
  cinema: [['映画を観る（時間が進む）', 'Watch a film (time passes)'], 900, 50, 1, 120, 1, ['いい映画だった', 'WHAT A FILM']],
  bath: [['おふろに入る', 'Take a bath'], 500, 999, 2, 60, 0, ['さっぱりした', 'FRESH AND CLEAN']],
  hotel: [['とまる（時間が進む・全回復・セーブ）', 'Stay the night (time passes, full health, game is saved)'], 1500, 999, 0, 0, 2, ['ぐっすり眠った', 'You slept well']],
};
function rest(k) {
  const f = REST[k]; if (!pay(f[1])) return;
  closeMenu(); fade(() => {
    healPlayer(f[2]); if (f[3]) { fx.k = f[3]; fx.t = f[4]; }
    if (f[5]) { setTod((tod.cur + f[5]) % 4, true); game.prog.tod = tod.cur; }
    if (k === 'hotel') window.dispatchEvent(new CustomEvent('gc-autosave'));
    banner(L(f[6]), k === 'hotel' ? tr('セーブしました', 'Game saved') : tr(`体力 +${Math.min(f[2], hp.max)}`, `Health +${Math.min(f[2], hp.max)}`) + fxNote(f));
  });
  return true;
}
const restLine = (k) => ({ id: 'rest', label: L(REST[k][0]), right: yen(REST[k][1]), act: () => rest(k) });
const restMenu = (k) => menu(title(), purse, () => [restLine(k)]);
const hotelMenu = (d) => menu(title(), purse, () => [restLine('hotel'), ...(d.r ? [{ id: 'roof', label: tr('エレベーターで屋上へ', 'Take the lift to the roof'), right: '→', act: () => { toRoof(d); return true; } }] : [])]);
const hospMenu = () => menu(title(), purse, () => [{ id: 'heal', label: tr('手当てを受ける（体力を全回復）', 'Get treated (full health)'), right: yen(600), disabled: hp.v >= hp.max, act: () => { if (pay(600)) { healPlayer(hp.max); chat(tr('先生：これで大丈夫。お大事に', 'Doctor: You are fine now. Take care')); return true; } } }]);
/** what it costs to settle a wanted level at the desk (less than being caught, and nothing else is lost) */
export const fineFor = (level) => 200 + level * 600;
const policeMenu = () => menu(title(), purse, () => {
  const lv = wanted.level;
  return [{ id: 'fine', label: lv ? tr(`罰金を払って手配を消す（手配度 ${lv}）`, `Pay the fine and clear your wanted level (${lv})`) : tr('いまは手配されていません', 'You are not wanted right now'), right: lv ? yen(fineFor(lv)) : '', disabled: !lv,
    act: () => { if (pay(fineFor(lv))) { wanted.setHeat(0); world.heat = 0; banner(tr('手配解除', 'WANTED LEVEL CLEARED'), tr('罰金を払いました', 'You paid the fine')); return true; } } }];
});
const bankMenu = () => menu(tr('銀行 ATM', 'Bank ATM'), () => `${purse()}　${tr('あずけているお金', 'In the bank')} ${yen(game.prog.bank)}　${tr('あずけたお金は、罰金や治療費を取られません', 'Money in the bank is safe from fines and hospital fees')}`, () => {
  const p = game.prog, line = (id, ja, en, n) => ({ id, label: tr(ja, en), right: yen(Math.abs(n)), disabled: !n, act: () => { bankMove(p, n); chime(); } });
  return [tr('あずける', 'Deposit'), line('in1', '1,000 あずける', 'Deposit 1,000', Math.min(1000, p.money)), line('in10', '10,000 あずける', 'Deposit 10,000', Math.min(10000, p.money)), line('inAll', '全部あずける', 'Deposit everything', p.money),
    tr('おろす', 'Withdraw'), line('out1', '1,000 おろす', 'Withdraw 1,000', -Math.min(1000, p.bank)), line('out10', '10,000 おろす', 'Withdraw 10,000', -Math.min(10000, p.bank)), line('outAll', '全部おろす', 'Withdraw everything', -p.bank)];
});
const bookMenu = () => menu(title(), purse, () => {
  const all = STATIONS.every((s) => game.prog.travel.includes(s.id));
  return [{ id: 'guide', label: tr('マップガイド（すべての駅へファストトラベルできる）', 'City guide (fast travel to every station)'), right: all ? tr('持っている', 'owned') : yen(2000), disabled: all, act: () => { if (pay(2000)) { for (const s of STATIONS) if (!game.prog.travel.includes(s.id)) game.prog.travel.push(s.id); redrawMap(); thanks(); } } }];
});
// the arcade's one game, "Perfect Stop": a light runs along a bar; stop it inside the gold zone, five times, each time faster and narrower
const PRIZE = [0, 0, 150, 300, 600, 1500], PLAY = 200;
const arcadeMenu = () => menu(title(), purse, () => [{ id: 'play', label: tr('「ぴったりストップ」で遊ぶ（5回止めて、当たるほどお金がもらえる）', 'Play "Perfect Stop" (five stops; the more hits, the bigger the prize)'), right: yen(PLAY), act: () => { if (pay(PLAY)) { setTimeout(perfectStop); return true; } } }]);
function perfectStop() {
  const root = document.createElement('div'), el = (t, p) => { const e = document.createElement(t); p.appendChild(e); return e; }; root.id = 'placeUI';
  const box = el('div', root), h = el('h2', box), sub = el('div', box), cv = el('canvas', box), go = el('button', box), x = el('button', box), g = cv.getContext('2d');
  box.className = 'box'; sub.className = 'sub'; cv.width = 480; cv.height = 90; cv.style.cssText = 'position:static;width:100%;height:auto;border-radius:10px;background:#0b0814'; h.textContent = tr('ぴったりストップ', 'Perfect Stop');
  go.dataset.id = 'stop'; go.innerHTML = `<span>${tr('ストップ！', 'STOP!')}</span><span>${key('use')}</span>`; x.dataset.id = 'close'; x.dataset.back = '1'; x.innerHTML = `<span>${tr('とじる', 'Close')}</span><span>Esc</span>`; x.addEventListener('click', closeMenu);
  let round = 0, hits = 0, pos = 0, zc = 0.5, zw = 0.2, t0 = performance.now(), wait = 0;
  const set = () => { zw = 0.2 - round * 0.025; zc = zw / 2 + Math.random() * (1 - zw); t0 = performance.now(); sub.textContent = tr(`${round + 1} / 5 回目　当たり ${hits}`, `Stop ${round + 1} of 5　hits ${hits}`); };
  const stop = root.stop = () => {
    if (round >= 5 || performance.now() < wait) return; const hit = Math.abs(pos - zc) <= zw / 2; if (hit) { hits++; chime(); } round++; wait = performance.now() + 450; root.dataset.hits = hits; root.dataset.round = round;
    if (round < 5) { set(); return; }
    earn(game.prog, PRIZE[hits]); go.disabled = true; sub.textContent = tr(`おわり！ 当たり ${hits} / 5　もらったお金 ${yen(PRIZE[hits])}`, `Finished! ${hits} of 5 hits　prize ${yen(PRIZE[hits])}`);
  };
  const draw = () => {
    if (ui.open !== root) return; requestAnimationFrame(draw);
    if (round < 5 && performance.now() >= wait) { const u = (performance.now() - t0) / 1000 * (0.55 + round * 0.2) % 2; pos = u < 1 ? u : 2 - u; }
    g.clearRect(0, 0, 480, 90); g.fillStyle = '#2a2048'; g.fillRect(10, 30, 460, 30); g.fillStyle = '#ffd84a'; g.fillRect(10 + (zc - zw / 2) * 460, 30, zw * 460, 30);
    g.fillStyle = performance.now() < wait ? '#ff4ad0' : '#4affea'; g.fillRect(6 + pos * 460, 20, 8, 50);
  };
  go.addEventListener('click', stop); cv.addEventListener('pointerdown', stop); root.addEventListener('click', (e) => { if (e.target === root) closeMenu(); });
  $('app').appendChild(root); ui.open = root; bridge.paused = true; set(); draw();
}

// ---------- every frame ----------
const hud = document.createElement('span'), pill = document.createElement('button'); let hudT = 0, hudSig = '';
hud.id = 'hudFx'; $('hudNow').appendChild(hud); pill.className = 'hide';
if (isTouch) { pill.id = 'tItem'; pill.style.fontSize = '12px'; $('tbtns').prepend(pill); } else { pill.id = 'btnItem'; pill.classList.add('pill'); $('btnRow').appendChild(pill); } // a phone has it with the round buttons
pill.addEventListener('pointerdown', (e) => { e.stopPropagation(); useItem(); });
onLang(() => { hudSig = ''; }); onProgress(() => { fx.k = fx.t = 0; });
const _c = new THREE.Color();
onFrame((dt) => {
  const t = performance.now() / 1000, p = player.pos;
  // what a meal left behind
  if (fx.k && (fx.t -= dt) <= 0) { fx.k = 0; toast(tr('食事の効果が切れた', 'The meal has worn off')); }
  perk.spd = (1 + (shop.lv.spd || 0) * 0.06) * (fx.k === 1 ? 1.15 : 1); perk.kia = (1 + (shop.lv.kia || 0) * 0.3) * (fx.k === 3 ? 1.4 : 1);
  if (fx.k === 2 && state === 'play') healPlayer(dt * 1.5);
  hudT -= dt; if (hudT <= 0) {
    hudT = 0.25; const it = game.prog.items, n = it.snack + it.kit, sig = `${fx.k}${Math.ceil(fx.t)}|${n}|${key('item')}`;
    if (sig !== hudSig) { hudSig = sig; hud.textContent = fx.k ? `${L(FX[fx.k])} ${Math.ceil(fx.t)}` : ''; pill.classList.toggle('hide', !n); pill.textContent = `${tr('回復', 'HEAL')} ×${n}` + (isTouch ? '' : ` (${key('item')})`); }
  }
  doorT -= dt; if (doorT <= 0) { doorT = 0.5; showDoors(); }
  if (state !== 'play') return;
  if (!room) { // the nearest door within reach
    near = null; let bd = doorSpot.r;
    if (Math.abs(p.x) < 940 && Math.abs(p.z) < 940) for (const d of doors) if (!d.place || (d.kind !== 'home' && d.kind !== 'cloth')) { const q = Math.abs(d.x - p.x) + Math.abs(d.z - p.z); if (q < bd * 1.5 && Math.hypot(d.x - p.x, d.z - p.z) < bd) { bd = Math.hypot(d.x - p.x, d.z - p.z); near = d; } }
    if (near) { doorSpot.x = near.x; doorSpot.z = near.z; }
    return;
  }
  // inside: the walls and the furniture are solid, the screens flicker, the staff breathe, the windows have the sky of the hour
  const m = 0.32, px = Math.max(-room.hw + 0.45, Math.min(room.hw - 0.45, p.x - OX)), pz = Math.max(-room.hd + 0.45, Math.min(room.hd - 0.45, p.z - OZ));
  p.x = OX + px; p.z = OZ + pz; if (p.y < 0) p.y = 0;
  for (const [x0, x1, z0, z1] of room.cb) if (px > x0 - m && px < x1 + m && pz > z0 - m && pz < z1 + m) {
    const a = px - x0 + m, b = x1 + m - px, c = pz - z0 + m, e = z1 + m - pz, k = Math.min(a, b, c, e);
    if (k === a) p.x = OX + x0 - m; else if (k === b) p.x = OX + x1 + m; else if (k === c) p.z = OZ + z0 - m; else p.z = OZ + z1 + m;
    break;
  }
  if (room.m1) room.m1.position.y = Math.sin(t * 2.2) * 0.012;
  if (room.m2) room.m2.material.color.setHSL((t * 0.07) % 1, 0.35, 0.72 + 0.1 * Math.sin(t * 9) * Math.sin(t * 2.3));
  const u = scene.userData.sky.material.uniforms; _c.copy(u.mid.value).lerp(u.bot.value, 0.5).multiplyScalar(1.25);
  if (room.m3) room.m3.material.color.copy(_c); if (room.m4) room.m4.material.color.copy(_c);
});
/** for the tests and the debug hook: the doors, the room in memory, what the player carries */
export const shops = { made: 0, freed: 0, doors, K, FOOD, REST, PRIZE, PLAY, fx, goIn, useItem, fineFor, get room() { return room && { kind: room.kind, seed: room.d.seed, sig: room.sig, tris: room.tris, w: room.hw * 2, d: room.hd * 2, cb: room.cb.length, spots: inSpots.map((s) => ({ x: s.x, z: s.z, label: s.label() })) }; } };
