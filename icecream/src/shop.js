// The shop: room, counters, dipping case, cold plate, soft-serve machine, shelves, decoration
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { G, std, mesh, rig, fuse } from './core.js';
import { checkerTex, stripeTex, terrazzoTex, labelTex, radialSprite, mkCanvas, canvasTex, FONT, roundRect, paintBase, FS, iceNormal } from './tex.js';
import { BASES, VESSELS, byId } from './data.js';
import { buildVessel, buildStand } from './vessels.js';
import { buildButtMachine } from './butt.js';
import { MENU_BOARD, SIGNS } from './texts.js';
import { TAU, RNG, rgbCss, lerp } from './util.js';
import { decoTick } from './deco.js';

export const CT = 0.95;  // front counter top
export const BT = 0.9;   // back counter top
const PINK = 0xffb9cf, MINT = 0xbfeadb, CREAM = 0xfff6e6, LAV = 0xd9ccf5, YEL = 0xffe9a8, WHITE = 0xffffff, WOOD = 0xe2b98c, ROSE = 0xff8fb3;

export const shop = {
  group: null, tubs: [], tubPage: 0, tubPages: 1, tubStrip: null,
  WORK: new THREE.Vector3(0.12, CT, -0.1), PLATE: new THREE.Vector3(0.54, CT + 0.035, -0.08), PLATE_R: 0.2,
  CASE: new THREE.Vector3(-1.15, CT, 0), SOFT: new THREE.Vector3(0.35, BT, -2.65), BUTT: new THREE.Vector3(1.78, BT, -2.66), SHELF: new THREE.Vector3(-1.25, 0, -2.86),
  CUSTOMER: new THREE.Vector3(-0.3, 0, 1.3), DOOR: new THREE.Vector3(1.55, 0, 4.7),
  soft: null, butt: null, shelfSlots: [], bell: null, register: null, plate: null, stand: null, door: null, lamps: [],
  // what the shop decoration (deco.js) recolours: wall stripe textures (one shared canvas) + wainscot, floor checker,
  // sign canvas + counter trim, lamp bulbs + glows, the two bells. Colours and canvas repaints only.
  deco: { wall: [], wains: null, floor: null, sign: null, trim: [], bulbs: [], glows: [], brass: [] },
};
const RB = (w, h, d, r = 0.02, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, r);
function box(parent, w, h, d, mat, x, y, z, r = 0, shadow = 3) { const m = mesh(r ? RB(w, h, d, r) : new THREE.BoxGeometry(w, h, d), mat, x, y, z, shadow); parent.add(m); return m; }
function far(parent, w, h, d, mat, x, y, z, r) { const m = mesh(RB(w, h, d, r, 1), mat, x, y, z); parent.add(m); return m; }
function cyl(parent, r1, r2, h, mat, x, y, z, seg = 24, shadow = 3) { const m = mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z, shadow); parent.add(m); return m; }
function plane(parent, w, h, mat, x, y, z, ry = 0, shadow = 2) { const m = mesh(new THREE.PlaneGeometry(w, h), mat, x, y, z, shadow); m.rotation.y = ry; parent.add(m); return m; }
const glassMat = () => new THREE.MeshPhysicalMaterial({ color: 0xf2fdff, roughness: 0.02, transparent: true, opacity: 0.16, envMapIntensity: 3.0, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide, depthWrite: false });

export function buildShop() {
  const g = (shop.group = new THREE.Group()); G.scene.add(g);
  buildRoom(g); buildFrontCounter(g); buildBackCounter(g); buildDecor(g);
  definePoses();
  return shop;
}

function buildRoom(g) {
  // floor
  const ft = checkerTex(0xffd3df, 0xfff7ea, 2); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(7, 9);
  const floor = mesh(new THREE.PlaneGeometry(6.8, 8.6), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.42, metalness: 0.0, envMapIntensity: 0.9 }), 0, 0, 0.9, 2); floor.rotation.x = -Math.PI / 2; g.add(floor);
  // walls: mint wainscot + candy stripes
  const st = stripeTex(0xfff3e4, 0xffdbe6, 2); st.wrapS = st.wrapT = THREE.RepeatWrapping;
  const wallMat = (rx) => { const t = st.clone(); t.needsUpdate = true; t.repeat.set(rx, 1); shop.deco.wall.push(t); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); };
  const wains = (shop.deco.wains = std(MINT, 0.75)), trim = std(WHITE, 0.6); shop.deco.floor = ft;
  const was = [], trs = [];
  const wall = (w, x, z, ry) => {
    plane(g, w, 3.2, wallMat(w * 1.6), x, 1.6, z, ry);
    const wa = plane(g, w, 0.95, wains, x, 0.475, z, ry); wa.position.x += Math.sin(ry) * 0.004; wa.position.z += Math.cos(ry) * 0.004; was.push(wa);
    trs.push(box(g, ry % Math.PI ? 0.03 : w, 0.05, ry % Math.PI ? w : 0.03, trim, x + Math.sin(ry) * 0.012, 0.97, z + Math.cos(ry) * 0.012, 0, 0));
  };
  wall(6.8, 0, -3.2, 0); wall(8.6, -3.4, 0.9, Math.PI / 2); wall(8.6, 3.4, 0.9, -Math.PI / 2);
  fuse(was); fuse(trs); // one wainscot, one rail: the three walls share their materials
  // front wall with door + windows (seen behind the customer)
  const fw = new THREE.Group(); fw.position.set(0, 0, 5.2); g.add(fw);
  const fwm = wallMat(1.2);
  const seg = (w, h, x, y) => { const m = mesh(new THREE.PlaneGeometry(w, h), fwm, x, y, 0, 2); m.rotation.y = Math.PI; fw.add(m); return m; };
  fuse([seg(6.8, 0.75, 0, 2.83), seg(6.8, 0.5, 0, 0.25), seg(0.5, 2.0, -3.15, 1.5), seg(0.5, 2.0, 3.15, 1.5), seg(0.45, 2.0, 0.55, 1.5), seg(0.4, 2.0, 2.55, 1.5)]);
  // outside: bright sky card
  const sky = mkCanvas(64, 128), sx = sky.getContext('2d'), sg = sx.createLinearGradient(0, 0, 0, 128);
  sg.addColorStop(0, '#bfe8ff'); sg.addColorStop(0.6, '#eaf8ff'); sg.addColorStop(1, '#fff3d9'); sx.fillStyle = sg; sx.fillRect(0, 0, 64, 128);
  sx.fillStyle = 'rgba(255,255,255,0.9)'; for (const [x, y, r] of [[14, 36, 9], [24, 32, 11], [34, 37, 8], [46, 70, 7], [54, 67, 9]]) { sx.beginPath(); sx.arc(x, y, r, 0, TAU); sx.fill(); }
  const skyM = new THREE.MeshBasicMaterial({ map: canvasTex(sky), toneMapped: false });
  const outside = mesh(new THREE.PlaneGeometry(7, 3.4), skyM, 0, 1.6, 0.35, 0); outside.rotation.y = Math.PI; fw.add(outside);
  // window frames
  const frame = (x, w) => {
    const fm = std(WHITE, 0.5); // five metres from every camera: one mesh, corners rounded with a single step
    fuse([far(fw, w + 0.08, 0.06, 0.08, fm, x, 2.48, 0, 0.01), far(fw, w + 0.08, 0.08, 0.14, fm, x, 0.5, -0.02, 0.01),
      far(fw, 0.06, 2.0, 0.08, fm, x - w / 2, 1.5, 0, 0.01), far(fw, 0.06, 2.0, 0.08, fm, x + w / 2, 1.5, 0, 0.01),
      box(fw, 0.035, 2.0, 0.05, fm, x, 1.5, 0), box(fw, w, 0.035, 0.05, fm, x, 1.7, 0)]);
    const gl = mesh(new THREE.PlaneGeometry(w, 2.0), glassMat(), x, 1.5, 0.01, 0); gl.rotation.y = Math.PI; gl.renderOrder = 3; fw.add(gl);
  };
  frame(-1.3, 3.15);
  // door (right side from inside), with bell
  const door = new THREE.Group(); door.position.set(2.2, 0, 0); fw.add(door); shop.door = door;
  const leaf = new THREE.Group(); leaf.position.set(-0.6, 0, 0); door.add(leaf); shop.doorLeaf = leaf;
  const dm = std(ROSE, 0.5);
  fuse([far(leaf, 1.2, 0.5, 0.06, dm, 0.6, 0.25, 0, 0.015), far(leaf, 1.2, 0.14, 0.06, dm, 0.6, 2.43, 0, 0.015), far(leaf, 0.14, 2.5, 0.06, dm, 0.07, 1.25, 0, 0.015), far(leaf, 0.14, 2.5, 0.06, dm, 1.13, 1.25, 0, 0.015)]);
  const dg = mesh(new THREE.PlaneGeometry(0.95, 1.85), glassMat(), 0.6, 1.43, 0, 0); dg.rotation.y = Math.PI; dg.renderOrder = 3; leaf.add(dg);
  cyl(leaf, 0.03, 0.03, 0.3, std(0xffe28a, 0.3, 0.9), 0.22, 1.15, -0.06, 12);
  const bellG = new THREE.Group(); bellG.position.set(1.6, 2.62, -0.12); fw.add(bellG); shop.doorBell = bellG;
  const brass = std(0xf2c14e, 0.25, 0.95); shop.deco.brass.push(brass);
  bellG.add(mesh(new THREE.SphereGeometry(0.06, 16, 10, 0, TAU, 0, Math.PI * 0.6), brass, 0, -0.05, 0));
  bellG.add(mesh(new THREE.SphereGeometry(0.014, 8, 6), brass, 0, -0.1, 0));
  bellG.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 6), brass, 0, 0.02, 0));
  // ceiling
  const ceil = mesh(new THREE.PlaneGeometry(6.8, 8.6), std(0xfffaf2, 1), 0, 3.2, 0.9, 0); ceil.rotation.x = Math.PI / 2; g.add(ceil);
}

function scallops(parent, x0, x1, y, z, r = 0.07, cols = [ROSE, WHITE]) {
  const n = Math.round((x1 - x0) / (r * 2)), geo = new THREE.CylinderGeometry(r, r, 0.02, 12, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI);
  const mats = [];
  for (let i = 0; i < n; i++) { const m = mesh(geo, std(cols[i % cols.length], 0.6), x0 + r + i * r * 2, y, z, 1); parent.add(m); if (i % cols.length === 0) mats.push(m.material); }
  return mats; // materials of the first colour (the trim the decoration recolours)
}

function buildFrontCounter(g) {
  const body = std(PINK, 0.6), top = new THREE.MeshStandardMaterial({ map: terrazzoTex(), roughness: 0.22, envMapIntensity: 1.1 });
  // body with candy-stripe front
  box(g, 4.9, CT - 0.06, 0.92, body, 0, (CT - 0.06) / 2, 0, 0.03);
  const fs = stripeTex(0xffffff, 0xffc7d8, 8); fs.wrapS = THREE.RepeatWrapping; fs.repeat.set(5, 1);
  const front = plane(g, 4.86, 0.66, new THREE.MeshStandardMaterial({ map: fs, roughness: 0.6 }), 0, 0.42, 0.463, 0);
  void front;
  box(g, 4.9, 0.08, 0.94, std(WHITE, 0.5), 0, 0.04, 0, 0.01);
  // top slab (with a hole look for the tub well, built from 4 pieces)
  const cx = shop.CASE.x, ww = 0.7, wd = 0.94;
  // world-space UVs so the terrazzo chips keep one size on every slab piece
  const wuv = (m) => { const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + m.position.x) * 2.1, (p.getZ(i) + m.position.z + p.getY(i)) * 2.1); uv.needsUpdate = true; };
  wuv(box(g, 2.45 - (cx + ww / 2) + 0.05, 0.06, 1.02, top, (cx + ww / 2 + 2.5) / 2, CT - 0.03, 0, 0.012));
  wuv(box(g, (cx - ww / 2) + 2.5, 0.06, 1.02, top, (-2.5 + cx - ww / 2) / 2, CT - 0.03, 0, 0.012));
  wuv(box(g, ww + 0.02, 0.06, 0.05, top, cx, CT - 0.03, 0.485, 0.012)); wuv(box(g, ww + 0.02, 0.06, 0.05, top, cx, CT - 0.03, -0.485, 0.012));
  shop.deco.trim = scallops(g, -2.45, 2.45, CT - 0.075, 0.512);
  // ---- tub well ----
  const well = std(0xdff3f7, 0.35, 0.3);
  box(g, ww, 0.02, wd, well, cx, CT - 0.19, 0, 0, 2);
  const frost = new THREE.MeshStandardMaterial({ color: 0xeefaff, roughness: 0.3, metalness: 0.4 });
  fuse([box(g, 0.012, 0.18, wd, frost, cx - ww / 2, CT - 0.1, 0, 0, 2), box(g, 0.012, 0.18, wd, frost, cx + ww / 2, CT - 0.1, 0, 0, 2),
    box(g, ww, 0.18, 0.012, frost, cx, CT - 0.1, 0.466, 0, 2), box(g, ww, 0.18, 0.012, frost, cx, CT - 0.1, -0.466, 0, 2)]);
  const strip = (shop.tubStrip = new THREE.Group()); strip.position.set(cx, CT - 0.175, 0); g.add(strip);
  // sneeze guard: slanted glass on the customer side with chrome posts
  const gm = glassMat(), chrome = std(0xe6eaee, 0.15, 1);
  const guard = mesh(new THREE.PlaneGeometry(1.5, 0.5), gm, cx - 0.1, CT + 0.24, 0.36, 0); guard.rotation.x = -0.5; guard.renderOrder = 4; g.add(guard);
  const guardTop = mesh(new THREE.PlaneGeometry(1.5, 0.22), gm, cx - 0.1, CT + 0.455, 0.13, 0); guardTop.rotation.x = -Math.PI / 2; guardTop.renderOrder = 4; g.add(guardTop);
  const posts = [box(g, 1.52, 0.014, 0.014, chrome, cx - 0.1, CT + 0.457, 0.24), box(g, 1.52, 0.014, 0.014, chrome, cx - 0.1, CT + 0.457, 0.02)];
  for (const sx of [-0.75, 0.75]) { const p = cyl(g, 0.012, 0.012, 0.47, chrome, cx - 0.1 + sx, CT + 0.225, 0.26, 8); p.rotation.x = -0.25; posts.push(p, cyl(g, 0.02, 0.026, 0.02, chrome, cx - 0.1 + sx, CT + 0.01, 0.31, 12)); }
  shop.guard = [guard, guardTop, fuse(posts)];

  // ---- cone stand (travels with the stack: kept as its own object) ----
  shop.stand = buildStand(); shop.stand.position.copy(shop.WORK); g.add(shop.stand);

  // ---- cold plate ----
  const pl = (shop.plate = new THREE.Group()); pl.position.copy(shop.PLATE); pl.position.y = CT; g.add(pl);
  const stone = new THREE.MeshPhysicalMaterial({ color: 0xe9eef2, roughness: 0.16, metalness: 0.75, clearcoat: 0.6, clearcoatRoughness: 0.3, envMapIntensity: 1.3 });
  pl.add(mesh(RB(0.5, 0.03, 0.5, 0.012), std(0xcfe7ef, 0.4, 0.2), 0, 0.015, 0));
  const disc = mesh(new THREE.CylinderGeometry(shop.PLATE_R, shop.PLATE_R + 0.005, 0.012, 48), stone, 0, 0.036, 0); pl.add(disc); shop.plateDisc = disc;
  const rimM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, normalMap: iceNormal(), transparent: true, opacity: 0.75 });
  const rim = mesh(new THREE.TorusGeometry(shop.PLATE_R + 0.004, 0.006, 6, 48), rimM, 0, 0.04, 0, 0); rim.rotation.x = Math.PI / 2; pl.add(rim);
  pl.visible = false;

  // ---- service bell ----
  const bell = (shop.bell = new THREE.Group()); bell.position.set(-0.3, CT, 0.26); g.add(bell);
  const brass = std(0xf6c654, 0.22, 0.95); shop.deco.brass.push(brass);
  bell.add(mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.012, 24), std(0x7a5a4a, 0.6), 0, 0.006, 0));
  const dome = mesh(new THREE.SphereGeometry(0.052, 20, 9, 0, TAU, 0, Math.PI / 2), brass, 0, 0.014, 0); bell.add(dome); shop.bellDome = dome;
  bell.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 8), brass, 0, 0.072, 0)); bell.add(mesh(new THREE.SphereGeometry(0.011, 10, 8), brass, 0, 0.086, 0));

  // ---- cash register (retro, pastel) ----
  const reg = (shop.register = new THREE.Group()); reg.position.set(1.72, CT, 0.02); reg.rotation.y = Math.PI + 0.25; g.add(reg);
  const rm = new THREE.MeshPhysicalMaterial({ color: MINT, roughness: 0.3, clearcoat: 0.6 }), rk = std(CREAM, 0.5);
  reg.add(mesh(RB(0.36, 0.1, 0.34, 0.02), rm, 0, 0.05, 0));
  const drawer = mesh(RB(0.32, 0.06, 0.3, 0.012), std(0xa9dccb, 0.4), 0, 0.05, 0.03); reg.add(drawer); shop.drawer = drawer;
  const up = mesh(RB(0.34, 0.2, 0.22, 0.03), rm, 0, 0.19, -0.05); up.rotation.x = -0.35; reg.add(up);
  const keys = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const k = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.016, 12), r === 0 && c === 3 ? std(ROSE, 0.4) : rk, -0.09 + c * 0.06, 0.2 + r * 0.045, 0.075 - r * 0.02); k.rotation.x = -0.35 + Math.PI / 2; reg.add(k); if (k.material === rk) keys.push(k); }
  fuse(keys);
  const disp = mesh(RB(0.22, 0.07, 0.05, 0.012), std(0x7a5a6a, 0.4), 0, 0.345, -0.1); reg.add(disp);
  const dispTex = labelTex('¥0', { w: 256, h: 80, bg: '#2d3b36', color: '#9dffb8', size: 50, radius: 8 });
  const dispFace = mesh(new THREE.PlaneGeometry(0.2, 0.055), new THREE.MeshBasicMaterial({ map: dispTex, toneMapped: false }), 0, 0.345, -0.074, 0); reg.add(dispFace); shop.regDisplay = dispTex;
  // little things on the counter
  const jar = new THREE.Group(); jar.position.set(-2.05, CT, 0.1); g.add(jar);
  jar.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 24, 1, true), glassMat(), 0, 0.1, 0, 0)); jar.add(mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.02, 24), std(ROSE, 0.4), 0, 0.21, 0)); jar.add(mesh(new THREE.SphereGeometry(0.02, 10, 8), std(ROSE, 0.4), 0, 0.23, 0));
  const rr = RNG(4); for (let i = 0; i < 26; i++) jar.add(mesh(new THREE.SphereGeometry(0.017, 8, 6), std([0xff9fb8, 0xfff27a, 0x92dcf6, 0xbdec8c, 0xd9ccf5][i % 5], 0.35), rr.range(-0.06, 0.06), 0.02 + rr() * 0.12, rr.range(-0.06, 0.06), 0));
  const tip = new THREE.Group(); tip.position.set(1.2, CT, 0.25); g.add(tip);
  tip.add(mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.09, 20, 1, true), glassMat(), 0, 0.045, 0, 0));
  const tl = mesh(new THREE.PlaneGeometry(0.07, 0.035), new THREE.MeshBasicMaterial({ map: labelTex('チップ', { w: 128, h: 64, size: 34, border: '#ff8fb3' }), transparent: true }), 0, 0.05, -0.052, 0); tl.rotation.y = Math.PI; tip.add(tl);
  for (let i = 0; i < 5; i++) { const c = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.003, 12), std(0xf2c14e, 0.3, 0.9), rr.range(-0.02, 0.02), 0.004 + i * 0.0035, rr.range(-0.02, 0.02), 0); tip.add(c); }
}

// one tub of ice cream in the case
function makeTub(base) {
  const t = new THREE.Group();
  const steel = std(0xe9eef0, 0.25, 0.85);
  const shell = mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.16, 32, 1, true), steel, 0, 0.08, 0, 2); shell.material.side = THREE.DoubleSide; t.add(shell);
  const lip = mesh(new THREE.TorusGeometry(0.136, 0.006, 6, 32), steel, 0, 0.16, 0, 0); lip.rotation.x = Math.PI / 2; t.add(lip);
  const cv = mkCanvas(FS), ctx = cv.getContext('2d');
  ctx.save(); ctx.beginPath(); ctx.arc(FS / 2, FS / 2, FS / 2, 0, TAU); ctx.clip(); paintBase(ctx, base.id, FS / 2, FS / 2, FS / 2, base.idx + 1); ctx.restore();
  const tex = canvasTex(cv);
  // lumpy surface
  const sg = new THREE.CircleGeometry(0.131, 40, 0, TAU); sg.rotateX(-Math.PI / 2);
  const sp = sg.attributes.position, r = RNG(base.idx * 13 + 1);
  const ph = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), d = Math.hypot(x, z) / 0.131; sp.setY(i, (Math.sin(x * 40 + ph[0]) * Math.cos(z * 36 + ph[1]) * 0.006 + Math.sin((x + z) * 22 + ph[2]) * 0.005) * (1 - d * d * 0.6) + d * d * 0.012); }
  sg.computeVertexNormals();
  const ghost = base.look === 'ghost';
  const sm = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.75, normalMap: iceNormal(), normalScale: new THREE.Vector2(0.9, 0.9), sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff), transparent: ghost, opacity: ghost ? 0.22 : 1 });
  const surf = mesh(sg, sm, 0, 0.125, 0, 2); t.add(surf);
  // name tag (tilted toward the staff side camera)
  const tag = mesh(new THREE.PlaneGeometry(0.2, 0.062), new THREE.MeshBasicMaterial({ map: labelTex(base.name, { w: 256, h: 80, size: 44, border: base.neta ? '#9b8ad6' : '#ff9fc0', bg: base.neta ? '#f3efff' : '#fffdf7' }), transparent: true, toneMapped: false }), 0, 0.2, -0.125, 0);
  tag.rotation.y = Math.PI; tag.rotation.x = 0.95; tag.renderOrder = 7; t.add(tag);
  t.userData = { base: base.id, surf, canvas: cv, ctx, tex, level: 0 };
  return t;
}
// lay out tubs for the unlocked flavours: pages of 6 (2 columns x 3 rows)
export function layoutTubs(unlockedIds) {
  const strip = shop.tubStrip;
  for (const t of shop.tubs) strip.remove(t);
  shop.tubs = [];
  const list = BASES.filter((b) => unlockedIds.includes(b.id));
  list.forEach((b, i) => {
    const t = makeTub(b), page = Math.floor(i / 6), k = i % 6, colI = k % 2, row = Math.floor(k / 2);
    // camera looks from -z toward +z: screen-left is +x. Put the first tub at top-left.
    t.position.set(page * -1.4 + (colI === 0 ? 0.165 : -0.165), 0, 0.31 - row * 0.31);
    t.userData.page = page; strip.add(t); shop.tubs.push(t);
  });
  shop.tubPages = Math.max(1, Math.ceil(list.length / 6));
  shop.tubPage = Math.min(shop.tubPage, shop.tubPages - 1);
  setTubPage(shop.tubPage, true);
}
export function setTubPage(p, instant) {
  shop.tubPage = p; shop.tubStripX = p * 1.4;
  if (instant) { shop.tubStrip.position.x = shop.CASE.x + shop.tubStripX; for (const t of shop.tubs) t.visible = t.userData.page === p; }
  else for (const t of shop.tubs) t.visible = Math.abs(t.userData.page - p) <= 1;
}
export function updateShop(dt, time) {
  decoTick(); // the saved decoration is put on before the first frame is drawn (and again after the save was reset)
  const strip = shop.tubStrip, tx = shop.CASE.x + (shop.tubStripX || 0);
  if (Math.abs(strip.position.x - tx) > 0.001) {
    strip.position.x = lerp(strip.position.x, tx, 1 - Math.exp(-12 * dt));
    for (const t of shop.tubs) { const wx = strip.position.x + t.position.x - shop.CASE.x; t.visible = Math.abs(wx) < 0.36; }
  }
  if (shop.soft) shop.soft.update(dt, time);
  if (shop.butt) shop.butt.update(dt);
  if (shop.buttLight) shop.buttLight.intensity = 1.1 + Math.sin(time * 13) * 0.05 + (Math.sin(time * 2.3) > 0.97 ? -0.6 : 0);
  if (shop.bellT > 0) { shop.bellT -= dt; shop.bellDome.scale.setScalar(1 + Math.sin(shop.bellT * 60) * 0.04 * shop.bellT * 3); }
  if (shop.doorBellT > 0) { shop.doorBellT -= dt; shop.doorBell.rotation.z = Math.sin(shop.doorBellT * 22) * 0.5 * Math.min(1, shop.doorBellT); }
  for (const l of shop.lamps) l.rotation.z = Math.sin(time * 0.8 + l.userData.ph) * 0.015;
}

// ---- soft-serve machine ----------------------------------------------------
function buildSoftMachine() {
  const m = new THREE.Group();
  const bodyM = new THREE.MeshPhysicalMaterial({ color: 0xcdeee3, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25 });
  const chrome = std(0xe6eaee, 0.14, 1), dark = std(0x6d7f86, 0.5, 0.3), cream = std(CREAM, 0.5);
  m.add(mesh(RB(0.74, 0.86, 0.52, 0.05, 4), bodyM, 0, 0.43, 0));
  m.add(mesh(RB(0.66, 0.36, 0.03, 0.02), chrome, 0, 0.6, 0.262));
  // hopper lids
  for (const sx of [-0.18, 0.18]) { m.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 28), cream, sx, 0.875, -0.02)); m.add(mesh(new THREE.SphereGeometry(0.025, 12, 8), std(ROSE, 0.4), sx, 0.905, -0.02)); }
  // drip tray
  m.add(mesh(RB(0.66, 0.03, 0.2, 0.012, 2), chrome, 0, 0.05, 0.33));
  const slats = []; for (let i = 0; i < 7; i++) { const b = mesh(new THREE.BoxGeometry(0.6, 0.004, 0.008), dark, 0, 0.068, 0.26 + i * 0.024, 0); m.add(b); slats.push(b); }
  fuse(slats);
  const NX = [-0.2, 0, 0.2], levers = [], nozzles = [], labels = [];
  NX.forEach((x, i) => {
    // dispensing head
    m.add(mesh(RB(0.11, 0.12, 0.1, 0.02), chrome, x, 0.56, 0.31));
    const noz = mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.05, 12), chrome, x, 0.475, 0.33); m.add(noz);
    const star = mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.012, 6), dark, x, 0.447, 0.33, 0); m.add(star);
    const n = new THREE.Object3D(); n.position.set(x, 0.442, 0.33); m.add(n); nozzles.push(n);
    // lever
    const piv = new THREE.Group(); piv.position.set(x, 0.61, 0.355); m.add(piv);
    piv.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8), chrome, 0, 0.07, 0));
    const knobM = new THREE.MeshPhysicalMaterial({ color: i === 1 ? 0xffd35c : ROSE, roughness: 0.3, clearcoat: 0.8, emissive: 0x000000 });
    const knob = mesh(new THREE.SphereGeometry(0.032, 16, 12), knobM, 0, 0.15, 0); knob.scale.set(1, 1.25, 1); piv.add(knob);
    piv.rotation.x = -0.25; piv.userData = { idx: i, knob, knobM, down: 0 }; levers.push(piv);
    // flavour plate
    const tex = labelTex('—', { w: 192, h: 80, size: 36, border: '#ff9fc0' });
    const lab = mesh(new THREE.PlaneGeometry(0.17, 0.07), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), x, 0.725, 0.279, 0); m.add(lab); labels.push(lab);
  });
  const lampM = new THREE.MeshStandardMaterial({ color: 0x9dffb8, emissive: 0x35e07a, emissiveIntensity: 0.6 });
  m.add(mesh(new THREE.SphereGeometry(0.012, 8, 6), lampM, 0.3, 0.74, 0.28, 0));
  const api = {
    group: m, levers, nozzles, labels, sel: 0, flow: 0, hidden: [false, false, false],
    setLabel(i, text, neta) { const old = labels[i].material.map; labels[i].material.map = labelTex(text, { w: 192, h: 80, size: 34, border: neta ? '#9b8ad6' : '#ff9fc0' }); old.dispose(); },
    nozzleWorld(i, out) { return nozzles[i].getWorldPosition(out); },
    update(dt, time) {
      levers.forEach((l, i) => {
        const target = api.flow > 0 && i === api.sel ? 1 : 0; l.userData.down = lerp(l.userData.down, target, 1 - Math.exp(-16 * dt));
        l.rotation.x = -0.25 + l.userData.down * 0.95;
        l.userData.knobM.emissive.setHex(i === api.sel ? 0x552233 : 0x000000); l.userData.knobM.emissiveIntensity = i === api.sel ? 0.6 + Math.sin(time * 5) * 0.3 : 0;
        l.visible = !api.hidden[i];
      });
      lampM.emissiveIntensity = api.flow > 0 ? 1.6 + Math.sin(time * 30) * 0.5 : 0.6;
      m.position.x = api.baseX + (api.flow > 0 ? Math.sin(time * 90) * 0.0012 : 0);
    },
  };
  return api;
}

function buildBackCounter(g) {
  const body = std(LAV, 0.6), top = new THREE.MeshStandardMaterial({ color: 0xfffaf3, roughness: 0.3 });
  box(g, 6.2, BT - 0.05, 0.75, body, 0, (BT - 0.05) / 2, -2.72, 0.03);
  box(g, 6.3, 0.05, 0.82, top, 0, BT - 0.025, -2.72, 0.012);
  for (let i = 0; i < 6; i++) { box(g, 0.9, 0.62, 0.02, std(0xe8defa, 0.5), -2.55 + i * 1.02, 0.42, -2.335, 0.02); cyl(g, 0.018, 0.018, 0.012, std(ROSE, 0.4), -2.25 + i * 1.02, 0.6, -2.32, 12).rotation.x = Math.PI / 2; }
  // soft machine
  const soft = (shop.soft = buildSoftMachine()); soft.group.position.copy(shop.SOFT); soft.baseX = shop.SOFT.x; g.add(soft.group);
  // butt machine in the corner
  const butt = (shop.butt = buildButtMachine(SIGNS.buttWarn)); butt.group.position.copy(shop.BUTT); g.add(butt.group);
  const bl = (shop.buttLight = new THREE.PointLight(0xffb48a, 1.1, 2.6, 1.6)); bl.position.set(shop.BUTT.x - 0.1, 2.35, -2.0); g.add(bl);
  // bare bulb above it
  const cord = cyl(g, 0.004, 0.004, 0.75, std(0x4a4a4a, 0.8), shop.BUTT.x - 0.1, 2.82, -2.0, 6, 0); void cord;
  g.add(mesh(new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffe2b8, toneMapped: false }), shop.BUTT.x - 0.1, 2.42, -2.0, 0));
  // curtain rail half-hiding it (pulled aside)
  const cm = new THREE.MeshStandardMaterial({ color: 0xb9a4d6, roughness: 0.9, side: THREE.DoubleSide });
  const curtain = new THREE.Group(); curtain.position.set(shop.BUTT.x + 0.62, 0, -2.25); g.add(curtain);
  for (let i = 0; i < 5; i++) { const f = mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.2, 10, 1, true), cm, i * 0.075, 1.5, (i % 2) * 0.03, 1); curtain.add(f); }
  box(g, 1.5, 0.03, 0.03, std(0xe6eaee, 0.2, 1), shop.BUTT.x, 2.62, -2.25);

  // ---- vessel shelf (3 x 3 cubbies on the wall) ----
  const sh = new THREE.Group(); sh.position.copy(shop.SHELF); g.add(sh);
  const wood = std(0xffe6c9, 0.6), back = std(0xfff3f6, 0.8);
  const SW = 1.2, SHH = 1.32, y0 = BT + 0.02, cw = SW / 3, ch = SHH / 3;
  box(sh, SW + 0.06, SHH + 0.06, 0.03, back, 0, y0 + SHH / 2, -0.11);
  for (let i = 0; i <= 3; i++) box(sh, SW + 0.06, 0.028, 0.3, wood, 0, y0 + i * ch, 0.03, 0.008);
  for (let i = 0; i <= 3; i++) box(sh, 0.028, SHH + 0.03, 0.3, wood, -SW / 2 + i * cw, y0 + SHH / 2, 0.03, 0.008);
  scallops(sh, -SW / 2 - 0.03, SW / 2 + 0.03, y0 + SHH + 0.012, 0.19, 0.05, [MINT, WHITE]);
  VESSELS.forEach((v, i) => {
    const colI = i % 3, row = Math.floor(i / 3);
    const slot = new THREE.Group(); slot.position.set(SW / 2 - cw / 2 - colI * cw, y0 + SHH - (row + 1) * ch + 0.016, 0.06); sh.add(slot);
    const ves = buildVessel(v.id); const s = v.kind === 'cone' ? 1.05 : 1.15; ves.group.scale.setScalar(s);
    if (v.kind === 'cone') { ves.group.position.y = 0.035; const ring = mesh(new THREE.TorusGeometry(0.04, 0.005, 6, 20), std(ROSE, 0.4), 0, 0.14, 0); ring.rotation.x = Math.PI / 2; slot.add(ring); slot.add(mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.012, 16), std(ROSE, 0.4), 0, 0.006, 0)); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; slot.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.135, 6), std(ROSE, 0.4), Math.cos(a) * 0.043, 0.073, Math.sin(a) * 0.043, 0)); } }
    slot.add(ves.group);
    const tag = mesh(new THREE.PlaneGeometry(cw * 0.86, 0.06), new THREE.MeshBasicMaterial({ map: labelTex(v.name, { w: 256, h: 44, size: 26, bg: v.neta ? '#f3efff' : '#fffdf7', border: v.neta ? '#9b8ad6' : '#ffb9cf', bw: 4, radius: 12 }), transparent: true, toneMapped: false }), 0, ch - 0.075, 0.12, 0); slot.add(tag);
    const hit = mesh(new THREE.BoxGeometry(cw * 0.95, ch * 0.95, 0.3), new THREE.MeshBasicMaterial({ visible: false }), 0, ch / 2 - 0.02, 0, 0); slot.add(hit);
    // lock cover
    const cover = mesh(new THREE.PlaneGeometry(cw - 0.03, ch - 0.03), new THREE.MeshBasicMaterial({ map: labelTex('？', { w: 128, h: 128, size: 70, bg: '#e9e2f5', color: '#b8a8d8', radius: 14 }), transparent: true, opacity: 0.93, toneMapped: false }), 0, ch / 2 - 0.016, 0.175, 0); slot.add(cover);
    slot.userData = { id: v.id, ves: ves.group, hit, cover, baseY: ves.group.position.y };
    shop.shelfSlots.push(slot);
  });
  // ---- menu board ----
  const mb = mkCanvas(512, 384), x = mb.getContext('2d');
  x.fillStyle = '#5b4a63'; roundRect(x, 0, 0, 512, 384, 22); x.fill(); x.fillStyle = '#3f3547'; roundRect(x, 14, 14, 484, 356, 12); x.fill();
  x.textAlign = 'center'; x.fillStyle = '#ffd6e4'; x.font = `800 40px ${FONT}`; x.fillText(MENU_BOARD.title, 256, 62);
  x.strokeStyle = '#ffd6e4'; x.lineWidth = 3; x.setLineDash([8, 8]); x.beginPath(); x.moveTo(60, 80); x.lineTo(452, 80); x.stroke(); x.setLineDash([]);
  x.font = `700 25px ${FONT}`; x.textAlign = 'left';
  const cols = ['#fff6d6', '#c9f2e3', '#ffe1ea', '#e2d9ff'];
  MENU_BOARD.lines.slice(0, 8).forEach((ln, i) => { x.fillStyle = cols[i % 4]; let s = 25; do { x.font = `700 ${s}px ${FONT}`; s--; } while (x.measureText(ln).width > 430 && s > 12); x.fillText(ln, 42, 118 + i * 30); });
  x.fillStyle = '#b9a8c6'; x.textAlign = 'center'; let fs2 = 19; do { x.font = `700 ${fs2}px ${FONT}`; fs2--; } while (x.measureText(MENU_BOARD.footer).width > 450 && fs2 > 10); x.fillText(MENU_BOARD.footer, 256, 358);
  const board = mesh(new THREE.PlaneGeometry(1.45, 1.09), new THREE.MeshStandardMaterial({ map: canvasTex(mb), roughness: 0.85 }), 0.35, 2.42, -3.18, 2); g.add(board);
  box(g, 1.55, 0.05, 0.04, std(0xffe6c9, 0.6), 0.35, 1.85, -3.17, 0.01);
  // shop sign above the shelf
  const sg = mkCanvas(512, 128), sx = sg.getContext('2d');
  sx.fillStyle = '#ff8fb3'; roundRect(sx, 0, 0, 512, 128, 40); sx.fill(); sx.fillStyle = '#fffdf7'; roundRect(sx, 10, 10, 492, 108, 32); sx.fill();
  sx.fillStyle = '#ff6f9f'; sx.textAlign = 'center'; sx.textBaseline = 'middle'; sx.font = `800 50px ${FONT}`; sx.fillText(SIGNS.shop, 256, 68);
  const sign = mesh(new THREE.PlaneGeometry(1.3, 0.325), new THREE.MeshStandardMaterial({ map: (shop.deco.sign = canvasTex(sg)), roughness: 0.5, transparent: true }), shop.SHELF.x, 2.72, -3.17, 0); g.add(sign);
  // jars on the back counter
  const rr = RNG(12);
  for (let i = 0; i < 5; i++) {
    const j = new THREE.Group(); j.position.set(-2.75 + i * 0.2 + (i > 2 ? 3.2 : 0), BT, -2.75 + rr.range(-0.08, 0.08)); g.add(j);
    const h = rr.range(0.14, 0.24);
    j.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, h, 18, 1, true), glassMat(), 0, h / 2, 0, 0)); j.add(mesh(new THREE.CylinderGeometry(0.066, 0.066, h * 0.7, 14), std([ROSE, 0xffe28a, 0xa4ead4, 0xd9ccf5, 0xffc04a][i], 0.6), 0, h * 0.36, 0, 1)); j.add(mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.02, 18), std(WHITE, 0.4), 0, h + 0.01, 0));
  }
}

function buildDecor(g) {
  // pendant lamps over the front counter
  for (const [i, x] of [-1.6, 0.1, 1.8].entries()) {
    const l = new THREE.Group(); l.position.set(x, 3.2, 0.05); l.userData.ph = i * 2; g.add(l); shop.lamps.push(l);
    l.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.9, 6), std(0xffffff, 0.5), 0, -0.45, 0, 0));
    const shade = mesh(new THREE.SphereGeometry(0.2, 24, 12, 0, TAU, 0, Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: [MINT, PINK, YEL][i], roughness: 0.4, side: THREE.DoubleSide }), 0, -1.05, 0, 0); l.add(shade);
    const bulb = mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff6dc, toneMapped: false }), 0, -1.02, 0, 0); l.add(bulb); shop.deco.bulbs.push(bulb.material);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialSprite('glow'), color: 0xfff0c8, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(0.8, 0.8, 1); glow.position.y = -1.05; l.add(glow); shop.deco.glows.push(glow.material);
  }
  // bunting along the back wall
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.09, 0, 0, 0.09, 0, 0, 0, -0.2, 0], 3)); tri.computeVertexNormals();
  const cols = [ROSE, YEL, MINT, LAV, 0xffffff, 0x92dcf6];
  for (let i = 0; i < 26; i++) { const t = i / 25, x = lerp(-3.2, 3.2, t), y = 3.02 - Math.sin(t * Math.PI * 3) * 0.08 - 0.06; const f = mesh(tri, new THREE.MeshStandardMaterial({ color: cols[i % 6], roughness: 0.8, side: THREE.DoubleSide }), x, y, -3.16, 0); f.rotation.z = Math.cos(t * Math.PI * 3) * 0.15; g.add(f); }
  // giant ice cream statue by the door
  const st = new THREE.Group(); st.position.set(2.75, 0, 3.9); g.add(st);
  st.add(mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.08, 24), std(WHITE, 0.5), 0, 0.04, 0));
  st.add(mesh(new THREE.ConeGeometry(0.27, 0.95, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8b877, roughness: 0.7, side: THREE.DoubleSide }), 0, 0.55, 0).rotateX(Math.PI));
  st.add(mesh(new THREE.SphereGeometry(0.31, 24, 18), std(0xff9fb8, 0.6), 0, 1.2, 0)); st.add(mesh(new THREE.SphereGeometry(0.25, 24, 18), std(0xfff1cf, 0.6), 0, 1.62, 0)); st.add(mesh(new THREE.SphereGeometry(0.06, 12, 10), std(0xe02f3a, 0.3), 0, 1.9, 0));
  // potted plant
  const pl = new THREE.Group(); pl.position.set(-2.9, 0, 4.2); g.add(pl);
  pl.add(mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.35, 18), std(0xffffff, 0.5), 0, 0.175, 0));
  const leafM = std(0x8fd3a0, 0.7); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, lf = mesh(new THREE.SphereGeometry(0.16, 10, 8), leafM, Math.cos(a) * 0.14, 0.62 + (i % 3) * 0.16, Math.sin(a) * 0.14); lf.scale.set(0.5, 1.2, 0.5); lf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); pl.add(lf); }
  // posters on the side walls
  SIGNS.poster.slice(0, 4).forEach((txt, i) => {
    const left = i % 2 === 0, c = mkCanvas(256, 340), x = c.getContext('2d');
    x.fillStyle = ['#fff6d6', '#e6f7f1', '#ffe9f0', '#efe9ff'][i]; x.fillRect(0, 0, 256, 340); x.strokeStyle = ['#ffb23f', '#4fbf9a', '#ff7fa8', '#8f7bd6'][i]; x.lineWidth = 10; x.strokeRect(8, 8, 240, 324);
    x.fillStyle = '#6b4a5a'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const chars = txt.length > 9 ? Math.ceil(txt.length / 2) : txt.length, lines = txt.length > 9 ? [txt.slice(0, chars), txt.slice(chars)] : [txt];
    lines.forEach((ln, k) => { let s = 44; do { x.font = `800 ${s}px ${FONT}`; s -= 2; } while (x.measureText(ln).width > 210 && s > 12); x.fillText(ln, 128, 170 + (k - (lines.length - 1) / 2) * 56); });
    x.fillStyle = ['#ff9fb8', '#a4ead4', '#fff27a', '#d9ccf5'][i]; x.beginPath(); x.arc(128, 62, 26, 0, TAU); x.fill(); x.fillStyle = '#e8b877'; x.beginPath(); x.moveTo(104, 74); x.lineTo(152, 74); x.lineTo(128, 118); x.fill();
    const p = mesh(new THREE.PlaneGeometry(0.62, 0.82), new THREE.MeshStandardMaterial({ map: canvasTex(c), roughness: 0.8 }), left ? -3.385 : 3.385, 1.85, 0.6 + Math.floor(i / 2) * 1.7, 0); p.rotation.y = left ? Math.PI / 2 : -Math.PI / 2; g.add(p);
  });
  // welcome mat + clock
  const mat = mesh(new THREE.PlaneGeometry(1.3, 0.75), new THREE.MeshStandardMaterial({ map: labelTex('いらっしゃいませ', { w: 512, h: 296, bg: '#ffb9cf', color: '#ffffff', size: 62, radius: 40, border: '#ffffff', bw: 8 }), roughness: 0.95, transparent: true }), 1.6, 0.006, 4.3, 2); mat.rotation.x = -Math.PI / 2; mat.rotation.z = Math.PI; g.add(mat);
  const clock = new THREE.Group(); clock.position.set(-1.9, 2.55, -3.17); g.add(clock);
  clock.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 28).rotateX(Math.PI / 2), std(MINT, 0.4))); clock.add(mesh(new THREE.CircleGeometry(0.17, 28), std(WHITE, 0.6), 0, 0, 0.017, 0));
  const h1 = mesh(new THREE.BoxGeometry(0.014, 0.1, 0.004), std(0x6b4a5a, 0.5), 0, 0.04, 0.022, 0); h1.rotation.z = -1; clock.add(h1); const h2 = mesh(new THREE.BoxGeometry(0.01, 0.14, 0.004), std(0x6b4a5a, 0.5), 0.03, 0.05, 0.024, 0); h2.rotation.z = -0.5; clock.add(h2);
  void byId; void rgbCss;
}

// ---- camera poses -----------------------------------------------------------
// The rig fits {w,h} (half extents at the look target) into the screen area left free by the UI, so one pose
// works for any aspect. What a fixed pose cannot know is where things BEHIND the target end up on a narrow
// portrait screen; the helpers below project world points through a pose (same maths as rig.update, without
// sway / orbit) so poses can be composed for the actual screen.
const UPV = new THREE.Vector3(0, 1, 0);
export function poseProj(p, ui = {}) {
  const top = ui.top == null ? G.uiTop : ui.top, bot = ui.bottom == null ? G.uiBottom : ui.bottom;
  const tan = Math.tan(((p.fov || 38) * Math.PI) / 360), asp = G.w / G.h, free = Math.min(1, Math.max(0.3, (G.h - top - bot) / G.h));
  const dist = Math.max(p.h / (tan * free), p.w / (tan * asp));
  const d = new THREE.Vector3(p.d[0], p.d[1], p.d[2]).normalize(); if (ui.orbit) d.applyAxisAngle(UPV, ui.orbit);
  const f = d.clone().negate(), r = new THREE.Vector3().crossVectors(f, UPV).normalize(), u = new THREE.Vector3().crossVectors(r, f);
  const c = new THREE.Vector3(p.t[0], p.t[1], p.t[2]).addScaledVector(d, dist), v = new THREE.Vector3(), shift = (top - bot) / 2;
  return (x, y, z) => { v.set(x, y, z).sub(c); const zc = v.dot(f); return { x: G.w / 2 + ((v.dot(r) / zc) / (tan * asp)) * (G.w / 2), y: G.h / 2 - ((v.dot(u) / zc) / tan) * (G.h / 2) + shift, z: zc }; };
}
// Title: the shop sign and the menu blackboard on the back wall sit in the free band between the logo and the buttons.
export function titlePose(band) {
  const B = TITLE, p = { t: B.t.slice(), d: B.d, w: B.w, h: B.h, fov: B.fov, s: B.s }, ui = { top: 0, bottom: 0 };
  const Y1 = 3.02, Y0 = 1.84, bx = 0.35, bz = -3.18; // top of the blackboard / bunting line .. bottom of the blackboard
  const span = () => { let a = 1e9, b = -1e9; for (const o of [-0.32, 0, 0.32]) { ui.orbit = o; const pr = poseProj(p, ui); a = Math.min(a, pr(bx, Y1, bz).y); b = Math.max(b, pr(bx, Y0, bz).y); } return [a, b - a]; };
  const need = Math.max(60, band.bottom - band.top);
  for (let i = 0; i < 3; i++) { const got = span()[1]; if (got <= need) break; const k = Math.min(1.6, (got / need) * 1.02); p.h *= k; p.w *= k; } // short screens: pull back until the board fits
  for (let i = 0; i < 2; i++) { const [a, got] = span(); p.t[1] += ((band.top - a) / got) * (Y1 - Y0); } // pan up / down (camera and target together)
  return p;
}
// While the ice cream is being made the customer waits on the other side of the counter. A portrait phone has no
// room to show them next to the vessel: at the ordering spot the screen edge cut their face in half (work / top
// poses), and the top-down poses (scoop / mix) would show a pair of legs. So they wait at the nearest spot along the
// counter where every making shot has them either completely in the picture or completely out of it.
// hw: half width of this customer, top: height of the top of the head, plate: the cold plate is installed.
export function waitSpot(hw, top, plate) {
  const P = rig.poses, C = shop.CUSTOMER, W = shop.WORK, uis = [{ top: 62, bottom: 100 }, { top: 62, bottom: 250 }];
  // half extents the stations ask for (workSt.enter / topPose in stations.js: they grow with the stack); y0: what the
  // counter does not hide; col: the x range the vessel (and plate) occupy, which the customer must not stand behind
  const shots = [
    { p: plate ? P.workPlate : P.work, hs: [0.34, 0.56], ws: plate ? [0.42, 0.42] : [0.3, 0.3], y0: 1, col: [W.x - 0.2, plate ? shop.PLATE.x + 0.25 : W.x + 0.2] },
    { p: P.top, hs: [0.2, 0.42], ws: [0.17, 0.2], y0: 1, col: [W.x - 0.2, W.x + 0.2] },
    { p: P.scoop, hs: [P.scoop.h, P.scoop.h], ws: [P.scoop.w, P.scoop.w], y0: 0 },
  ];
  if (plate) shots.push({ p: P.mix, hs: [P.mix.h, P.mix.h], ws: [P.mix.w, P.mix.w], y0: 0 });
  const ok = (x, n) => {
    for (let s = 0; s < n; s++) for (let i = 0; i < 2; i++) for (const ui of uis) {
      const sh = shots[s], pr = poseProj({ t: sh.p.t, d: sh.p.d, fov: sh.p.fov, h: sh.hs[i], w: sh.ws[i] }, ui);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const dx of [-hw, hw]) for (const y of [sh.y0, top + 0.04]) for (const dz of [-0.35, 0.35]) { const q = pr(x + dx, y, C.z + dz); if (q.z < 0.05) continue; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
      const outside = x1 < -10 || x0 > G.w + 10 || y1 < -10 || y0 > G.h + 10;
      let inside = false;
      if (sh.col && x0 >= 8 && x1 <= G.w - 8 && y0 >= ui.top + 4) { const a = pr(sh.col[0], CT + 0.3, W.z).x, b = pr(sh.col[1], CT + 0.3, W.z).x; inside = x0 >= Math.max(a, b) + 14 || x1 <= Math.min(a, b) - 14; }
      if (!outside && !inside) return false;
    }
    return true;
  };
  // clean: false = no spot in the room works for the top-down shots too (very wide screens); the caller hides them there
  for (const n of [shots.length, 2]) for (let i = 0; i <= 62; i++) for (const sg of [-1, 1]) { const x = C.x + sg * i * 0.05; if (Math.abs(x) <= 2.9 && ok(x, n)) return { x, clean: n > 2 }; }
  return { x: C.x, clean: true };
}
const TITLE = { t: [0.25, 1.2, -1.0], d: [0.32, 0.3, 1], w: 1.25, h: 1.25, fov: 40, s: 4.2 };
function definePoses() {
  const P = rig.poses, W = shop.WORK;
  P.title = TITLE;
  P.counter = { t: [shop.CUSTOMER.x, 1.3, shop.CUSTOMER.z], d: [0, 0.15, -1], w: 0.5, h: 0.5, fov: 38, s: 2.2 }; // game.js frames each customer (custPose); this is the fallback
  P.scoop = { t: [shop.CASE.x, CT - 0.02, -0.02], d: [0, 1, -0.7], w: 0.37, h: 0.5, fov: 36, s: 1.1 };
  P.work = { t: [W.x, CT + 0.25, W.z], d: [0, 0.3, -1], w: 0.3, h: 0.36, fov: 36, s: 0.9 };
  P.workPlate = { t: [(W.x + shop.PLATE.x) / 2 + 0.03, CT + 0.22, W.z], d: [0, 0.36, -1], w: 0.42, h: 0.34, fov: 36, s: 1.0 };
  P.mix = { t: [shop.PLATE.x, CT + 0.03, shop.PLATE.z - 0.02], d: [0, 1, -0.62], w: 0.27, h: 0.3, fov: 36, s: 0.8 };
  P.top = { t: [W.x, CT + 0.27, W.z], d: [0, 0.42, -1], w: 0.2, h: 0.27, fov: 34, s: 0.7 };
  P.vessel = { t: [shop.SHELF.x, BT + 0.68, shop.SHELF.z + 0.1], d: [0, 0.1, 1], w: 0.66, h: 0.74, fov: 36, s: 1.6 };
  P.soft = { t: [shop.SOFT.x, BT + 0.4, shop.SOFT.z + 0.33], d: [0, 0.25, 1], w: 0.38, h: 0.45, fov: 36, s: 1.0 };
  P.butt = { t: [shop.BUTT.x, BT + 0.5, shop.BUTT.z + 0.36], d: [-0.14, 0.14, 1], w: 0.42, h: 0.56, fov: 36, s: 1.1 };
}
