// The island seen from above, and the three places residents hang out in (park, cafe, plaza).
import * as THREE from '../three.js';
import { clayMaterial } from './clay.js';
import { blob, jitter, xform } from './geo.js';
import { Prop, TAU, dq, box, cyl, ball, mat, flat, bar } from './props.js';
import { OUT, at, SEASON_GRASS, seasonIndex } from './outdoor.js';
import { propMaterial } from './studio.js';
import { Diorama, Actor, PHASE_LOOK } from './diorama.js';
import { dayPhase } from '../model/life.js';

export const SITES = {
  apartment: { x: 0, z: -5.3, yaw: 0, n: 'てのひら荘', h: 2.4, r: 2.3 },
  hatter: { x: -3.95, z: -2.5, yaw: 0.32, n: '帽子屋', h: 3.0, r: 1.2 },
  grocer: { x: 3.95, z: -2.5, yaw: -0.32, n: '食料品店', h: 2.6, r: 1.2 },
  boutique: { x: -4.05, z: 1.1, yaw: 0.36, n: '服屋', h: 2.6, r: 1.2 },
  interior: { x: 4.05, z: 1.1, yaw: -0.36, n: 'インテリア屋', h: 2.7, r: 1.2 },
  plaza: { x: 0, z: 0.1, yaw: 0, n: 'ひろば', h: 1.7, r: 1.9 },
  park: { x: -3.0, z: 4.9, yaw: 0, n: 'こうえん', h: 2.2, r: 1.8 },
  cafe: { x: 3.15, z: 4.75, yaw: -0.3, n: 'カフェ', h: 2.9, r: 1.3 },
};
const SEA = ['#2b3d74', '#8fd3e6', '#6cc3e6', '#8ea6dc'];
const C = ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#8a6244', '#b9bcc0'];
const blobby = (rx, rz, y, h, k = 0.07, ph = 0) => blob(rx, h, rz, [0, y, 0], null, 40, 6, dq((q) => { const a = Math.atan2(q[2], q[0]); const m = 1 + k * Math.sin(a * 3 + ph) + k * 0.6 * Math.sin(a * 5 + ph * 2); q[0] *= m; q[2] *= m; if (q[1] > 0.35) q[1] = 0.35 + (q[1] - 0.35) * 0.12; }));
const mesh = (P, cast = true) => { const m = new THREE.Mesh(P.build(), propMaterial()); m.castShadow = cast; m.receiveShadow = true; return m; };
const newProp = (phase, season) => { const P = new Prop(C); P.night = phase === 0; P.season = season; return P; };

export class IslandScene {
  constructor(dio) { this.dio = dio; this.group = new THREE.Group(); dio.pivot.add(this.group); this.sites = {}; }
  // info: { floors, lit: [window states], phase, season }
  build(info) {
    const g = this.group, phase = info.phase, season = info.season;
    this.info = info;
    // sea
    const sea = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshBasicMaterial({ color: SEA[phase] }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -0.32; sea.receiveShadow = true; sea.userData.ownMat = true; g.add(sea);
    // land: sand skirt, grass top, paths
    const G = newProp(phase, season), grass = SEASON_GRASS[season];
    G.add(blobby(7.45, 9.5, -0.62, 0.8, 0.06, 0.4), '#ecd9a8', 0.03);
    G.add(blobby(6.6, 8.6, -0.52, 1.2, 0.06, 0.4), grass, 0.03);
    const path = season === 3 ? '#d9c9a4' : '#ecdcb0';
    G.add(box(1.0, 0.05, 11.6, [0, -0.02, 1.6], { n: 9, b: 0.01 }), path, 0.006);
    G.add(box(6.6, 0.05, 0.8, [0, -0.02, -1.9], { n: 9, b: 0.01 }), path, 0.006);
    G.add(box(6.6, 0.05, 0.8, [0, -0.02, 1.75], { n: 9, b: 0.01 }), path, 0.006);
    G.add(box(5.2, 0.05, 0.7, [0, -0.02, 5.4], { n: 9, b: 0.01 }), path, 0.006);
    G.add(cyl(2.0, 0.06, [0, -0.02, 0.1], { seg: 24 }), '#d9d2c4', 0.006);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; G.add(mat(0.3, 'circle', 0.01, [Math.cos(a) * 1.45, 0.045, 0.1 + Math.sin(a) * 1.45]), i % 2 ? '#c9c2b4' : '#ece6da', 0); }
    const gm = mesh(G, false); g.add(gm); this.ground = gm;
    // buildings (one mesh each so they can be tapped)
    for (const id in SITES) {
      const s = SITES[id]; if (id === 'plaza' || id === 'park') continue;
      const P = newProp(phase, season);
      let meta = null;
      if (id === 'apartment') { OUT.apartment(P, { floors: info.floors, lit: info.lit }); meta = P.meta; }
      else OUT[id](P);
      const m = mesh(P); m.position.set(s.x, 0, s.z); m.rotation.y = s.yaw; g.add(m);
      this.sites[id] = { mesh: m, h: id === 'apartment' ? meta.top + 0.5 : s.h };
      this.dio.addPick(m, { place: id });
      if (id === 'apartment') this._sign(m, meta);
    }
    // plaza and park furniture
    const Z = newProp(phase, season);
    at(Z, (Q) => OUT.fountain(Q, { r: 0.72 }), [0, 0.02, 0.1], 0, 1);
    at(Z, (Q) => OUT.bench(Q), [-1.35, 0.02, -1.0], 0.9, 0.8); at(Z, (Q) => OUT.bench(Q), [1.35, 0.02, -1.0], -0.9, 0.8);
    const pz = mesh(Z); g.add(pz); this.sites.plaza = { mesh: pz, h: SITES.plaza.h }; this.dio.addPick(pz, { place: 'plaza' });
    const K = newProp(phase, season), pk = SITES.park;
    at(K, (Q) => OUT.swing(Q), [pk.x - 0.9, 0, pk.z - 0.5], 0.3, 0.85); at(K, (Q) => OUT.pond(Q, { r: 0.8 }), [pk.x + 0.9, 0, pk.z + 0.5], 0, 1);
    at(K, (Q) => OUT.bench(Q), [pk.x + 0.7, 0, pk.z - 1.0], -0.2, 0.8); at(K, (Q) => OUT.tree(Q, { h: 1.5, r: 0.7 }), [pk.x - 1.9, 0, pk.z + 0.6], 0, 1);
    at(K, (Q) => OUT.flowers(Q), [pk.x - 0.4, 0, pk.z + 1.3], 0, 1); at(K, (Q) => OUT.tree(Q, { kind: 'pine', h: 1.3, r: 0.55 }), [pk.x - 2.2, 0, pk.z - 0.9], 0, 1);
    const km = mesh(K); g.add(km); this.sites.park = { mesh: km, h: pk.h }; this.dio.addPick(km, { place: 'park' });
    // cafe terrace + everything decorative
    const D = newProp(phase, season), cf = SITES.cafe;
    at(D, (Q) => OUT.parasol(Q), [cf.x - 1.7, 0, cf.z + 0.9], 0, 0.75); at(D, (Q) => OUT.stool(Q), [cf.x - 2.2, 0, cf.z + 1.1], 0, 0.75); at(D, (Q) => OUT.stool(Q), [cf.x - 1.25, 0, cf.z + 1.25], 0, 0.75);
    const trees = [[-5.3, -4.4, 0], [-2.9, -5.9, 1], [3.0, -6.0, 0], [5.3, -4.5, 2], [-5.7, -0.7, 2], [5.8, -0.6, 0], [-5.5, 3.2, 1], [5.6, 3.3, 3], [1.5, 6.9, 0], [-1.3, 7.2, 2], [-2.1, 2.9, 0], [2.1, 2.9, 1], [-1.9, -3.4, 3], [1.9, -3.4, 0]];
    trees.forEach(([x, z, c], i) => at(D, (Q) => OUT.tree(Q, i % 4 === 3 ? { kind: 'pine', h: 1.3, r: 0.55 } : { h: 1.2 + (i % 3) * 0.2, r: 0.55 + (i % 2) * 0.1, c, fruit: i === 6 ? '#f08a2c' : null }), [x, 0, z], i, 1));
    [[-1.2, 3.6], [1.3, -0.9 - 2.2], [-5.0, 5.6], [4.9, 6.2], [2.3, 0.2 + 3.1], [-2.6, -0.3]].forEach(([x, z], i) => at(D, (Q) => OUT.bush(Q, { r: 0.28 + (i % 2) * 0.08, flower: i % 2 ? '#f0706a' : null }), [x, 0, z], i));
    [[-0.9, 2.6], [0.9, 2.6], [-0.9, -2.6], [0.9, -2.6], [-0.85, 6.2], [0.85, 6.2]].forEach(([x, z]) => at(D, (Q) => OUT.lamp(Q), [x, 0, z], 0, 0.8));
    [[-3.2, 7.3, 0.3], [4.6, -5.6, 0.25], [-6.0, 1.6, 0.2], [3.5, 7.2, 0.22]].forEach(([x, z, s2], i) => at(D, (Q) => OUT.rock(Q, { s: s2, a: i }), [x, -0.02, z]));
    [[-2.6, 6.4], [2.6, 3.9 - 7.7], [5.2, 1.9 + 1.0], [-5.1, 2.6]].forEach(([x, z], i) => at(D, (Q) => OUT.flowers(Q, { n: 5, r: 0.35 }), [x, 0, z], i));
    at(D, (Q) => OUT.pier(Q), [0, -0.3, 9.0]); at(D, (Q) => OUT.boat(Q), [1.1, -0.36, 9.6], 0.5, 1);
    at(D, (Q) => OUT.board(Q), [1.15, 0, -3.5], -0.25, 0.75);
    at(D, (Q) => OUT.fence(Q, { n: 5 }), [-3.0, 0, 6.75], 0, 0.8); 
    g.add(mesh(D));
    // clouds drifting overhead
    this.clouds = [];
    const cm = clayMaterial(phase === 0 ? '#8f98c4' : phase === 3 ? '#ffd9c4' : '#ffffff', { amp: 0.004 });
    for (let i = 0; i < 4; i++) {
      const P = new Prop(C); for (const [dx, dy, r] of [[-0.5, 0, 0.42], [0, 0.12, 0.56], [0.55, 0, 0.4], [0.1, -0.08, 0.46]]) P.add(ball(r, [dx, dy, 0], { sy: 0.7 }), '#ffffff', 0.03);
      const c = new THREE.Mesh(P.build(), cm); c.position.set(-9 + i * 5.6, 4.6 + (i % 2) * 1.2, -10.5 + (i % 2) * 1.6); c.scale.setScalar(0.9 + (i % 3) * 0.3); c.castShadow = false; if (i === 0) c.userData.ownMat = true;
      g.add(c); this.clouds.push(c);
    }
    this.dio.tickers.push((dt) => { for (const c of this.clouds) { c.position.x += dt * 0.12; if (c.position.x > 12) c.position.x = -12; } });
    this.dio.frame = { w: 13.9, h: 16.6 + Math.max(0, info.floors - 3) * 0.6, cy: 0.7 + Math.max(0, info.floors - 3) * 0.3, cz: 0.5 };
  }
  _sign(parent, meta) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
    const x = cv.getContext('2d');
    x.fillStyle = '#fbf2dc'; x.beginPath(); x.roundRect(2, 2, 252, 60, 16); x.fill();
    x.strokeStyle = '#8a5f3f'; x.lineWidth = 5; x.stroke();
    x.fillStyle = '#6f4426'; x.font = '900 38px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('てのひら荘', 128, 34);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.42), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, transparent: true }));
    m.position.set(0, meta.top + 0.42, meta.d / 2 + 0.02); m.userData.ownMat = true; m.material.userData.tex = tex;
    const post = new THREE.Mesh(box(1.8, 0.5, 0.08, [0, 0, 0], { n: 8 }), clayMaterial('#8a5f3f', { amp: 0.003 })); post.position.set(0, meta.top + 0.17, meta.d / 2 - 0.04); post.userData.ownMat = true;
    parent.add(post); parent.add(m);
  }
  // world position above a site (for labels)
  labelPoint(id, out = new THREE.Vector3()) { const s = SITES[id]; out.set(s.x, this.sites[id].h, s.z); return this.dio.pivot.localToWorld(out); }
  // a few standing points around a site for the residents who are there
  spotsFor(id, n = 4) {
    const s = SITES[id], out = [];
    const anims = { park: ['stretch', 'zone', 'jump', 'peer'], plaza: ['dance', 'talk', 'clap', 'peer'], cafe: ['drink', 'talk', 'zone', 'eat'], apartment: ['idle', 'wave', 'zone', 'stretch'] }[id] || ['peer', 'think', 'idle', 'talk'];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.6, front = id !== 'park' && id !== 'plaza';
      const r = front ? 0.5 + (i % 2) * 0.45 : s.r * (0.45 + (i % 2) * 0.3);
      const x = s.x + (front ? (i - (n - 1) / 2) * 0.62 + Math.sin(s.yaw) * 1.5 : Math.cos(a) * r), z = s.z + (front ? Math.cos(s.yaw) * 1.5 + r * 0.5 : Math.sin(a) * r * 0.8 + (id === 'plaza' ? 0 : 0.2));
      out.push({ id: id + i, x, z, yaw: front ? (i % 2 ? Math.PI : 0) + s.yaw * 0.5 : Math.atan2(s.x - x, s.z - z) + (i % 2 ? Math.PI : 0), anim: anims[i % anims.length], dur: [4, 9], direct: true });
    }
    return out;
  }
}

// ---------------------------------------------------------------------------------------------
// A close-up of one place. Returns the spots residents can use there.
export function buildPlace(dio, kind, phase, season, decor = null) {
  const g = new THREE.Group(); dio.pivot.add(g);
  const W = 7.2, D = 5.4;
  const G = newProp(phase, season);
  const top = { park: SEASON_GRASS[season], cafe: '#c79a66', plaza: '#d9d2c4' }[kind];
  G.add(jitter(box(W + 0.5, 0.5, D + 0.5, [0, -0.5, 0], { n: 6, b: 0.14 }), 0.01, 2, 3), '#e6d2a6', 0);
  G.add(box(W, 0.08, D, [0, -0.04, 0], { n: 6, b: 0.03 }), top, 0.008);
  const spots = [];
  const sit = (x, z, h, yaw, anims, id) => spots.push({ id, x: x + Math.sin(yaw) * 0.5, z: z + Math.cos(yaw) * 0.5, yaw, sit: { x, z, h, yaw }, anims, dur: [8, 15] });
  const stand = (x, z, yaw, anims, id, more) => spots.push({ id, x, z, yaw, anims, dur: [4, 8], ...more });
  const P = newProp(phase, season);
  if (kind === 'park') {
    for (let i = 0; i < 18; i++) G.add(mat(0.12 + (i % 3) * 0.05, 'circle', 0.012, [((i * 37) % 64) / 10 - 3.2, 0.04, ((i * 23) % 46) / 10 - 2.3], [1.6, 1, 1]), i % 2 ? '#b4d98a' : '#9cc974', 0);
    at(P, (Q) => OUT.tree(Q, { h: 1.9, r: 0.9, c: 0 }), [-2.7, 0, -1.9], 0, 1.35); at(P, (Q) => OUT.tree(Q, { h: 1.6, r: 0.75, c: 1, fruit: '#f08a2c' }), [2.9, 0, -2.0], 0, 1.35); at(P, (Q) => OUT.tree(Q, { kind: 'pine', h: 1.7, r: 0.7 }), [0.4, 0, -2.2], 0, 1.35);
    for (let i = 0; i < 4; i++) at(P, (Q) => OUT.fence(Q, { n: 4 }), [-2.55 + i * 1.7, 0, -2.55]);
    at(P, (Q) => OUT.bench(Q, { w: 1.3 }), [-1.5, 0, -1.25]); at(P, (Q) => OUT.swing(Q), [1.7, 0, -0.9]); at(P, (Q) => OUT.pond(Q, { r: 0.85 }), [1.9, 0, 1.3]);
    at(P, (Q) => OUT.flowers(Q, { n: 9, r: 0.55 }), [-2.5, 0, 1.2]); at(P, (Q) => OUT.lamp(Q), [-0.35, 0, -2.1]); at(P, (Q) => OUT.bush(Q, { r: 0.36, flower: '#f6c9d2' }), [3.1, 0, 0.1]); at(P, (Q) => OUT.rock(Q, { s: 0.3 }), [-3.1, 0, -0.3]);
    sit(-1.82, -1.2, 0.36, 0, ['sit', 'sitRead', 'sitNod', 'sitEat'], 'bench1'); sit(-1.18, -1.2, 0.36, 0, ['sit', 'sitTalk', 'sitNod'], 'bench2');
    spots.push({ id: 'swing', x: 1.7, z: -0.2, yaw: 0, sit: { x: 1.7, z: -0.88, h: 0.36, yaw: 0 }, anims: ['swing'], ex: 'joy', dur: [8, 14] });
    stand(0.75, 1.45, 1.4, ['peer', 'zone', 'water'], 'pond'); stand(-1.7, 1.45, -1.3, ['water', 'peer', 'search'], 'flowers'); stand(-0.2, 0.6, 0, ['stretch', 'jump', 'dance', 'zone', 'wave'], 'lawn'); stand(0.5, -0.4, 0.3, ['stretch', 'think', 'idle', 'sweep'], 'lawn2'); stand(-2.4, -0.7, -0.8, ['zone', 'peer'], 'tree');
  } else if (kind === 'cafe') {
    for (let i = 0; i < 9; i++) G.add(box(W, 0.012, 0.03, [0, 0.04, -2.4 + i * 0.6]), '#a87f54', 0);
    at(P, (Q) => OUT.cafe(Q), [-0.6, 0, -1.55], 0, 1.75); at(P, (Q) => OUT.board(Q), [2.75, 0, -1.6], -0.4, 0.9);
    at(P, (Q) => OUT.tree(Q, { h: 1.2, r: 0.55, c: 2 }), [3.1, 0, -2.3]); at(P, (Q) => OUT.parasol(Q, { c: ['#c9574a', '#fbf6ea'] }), [3.0, 0, -0.45], 0, 0.95); at(P, (Q) => OUT.stool(Q, { c: '#4fb3d9' }), [2.45, 0, -0.2]); at(P, (Q) => OUT.bush(Q, { r: 0.34, flower: '#f0706a' }), [-3.2, 0, -0.4]);
    const T = [[-1.9, 0.75], [0.25, 1.35], [2.2, 0.55]];
    T.forEach(([x, z], i) => { at(P, (Q) => OUT.cafeTable(Q, { c: i === 1 ? '#f8e7a0' : null }), [x, 0, z]); at(P, (Q) => OUT.stool(Q, { c: i % 2 ? '#f2cd45' : '#e0605a' }), [x, 0, z - 0.72]); at(P, (Q) => OUT.stool(Q, { c: i % 2 ? '#e0605a' : '#4fb3d9' }), [x + 0.74, 0, z + 0.05]);
      spots.push({ id: 'ta' + i, x: x - 0.6, z: z - 0.72, yaw: 0, sit: { x, z: z - 0.72, h: 0.38, yaw: 0 }, anims: ['sitEat', 'sit', 'sitTalk', 'sitRead'], dur: [9, 16] });
      spots.push({ id: 'tb' + i, x: x + 0.74, z: z + 0.6, yaw: -Math.PI / 2, sit: { x: x + 0.74, z: z + 0.05, h: 0.38, yaw: -Math.PI / 2 }, anims: ['sitTalk', 'sit', 'sitEat', 'sitNod'], dur: [9, 16] }); });
    stand(2.2, -0.9, 0.5, ['think', 'peer'], 'menu'); stand(-1.3, 0.05, Math.PI, ['talk', 'peer'], 'door'); stand(-3.0, 1.5, 0.9, ['drink', 'zone'], 'side');
  } else {
    for (let r = 0; r < 6; r++) for (let i = 0; i < 8; i++) if ((r + i) % 2) G.add(box(0.86, 0.012, 0.86, [-3.15 + i * 0.9, 0.04, -2.25 + r * 0.9], { n: 8, b: 0.004 }), '#cfc8ba', 0);
    at(P, (Q) => OUT.stage(Q), [-1.5, 0, -1.75]); at(P, (Q) => OUT.fountain(Q, { r: 0.85 }), [1.9, 0, 0.0]); at(P, (Q) => OUT.board(Q), [2.9, 0, -2.0], -0.3, 0.9);
    at(P, (Q) => OUT.bench(Q, { w: 1.3 }), [-2.3, 0, 1.3], 0.5); at(P, (Q) => OUT.lamp(Q), [0.35, 0, -2.3]); at(P, (Q) => OUT.lamp(Q), [3.3, 0, 1.9]); at(P, (Q) => OUT.tree(Q, { h: 1.5, r: 0.7, c: 3 }), [-3.2, 0, -2.2], 0, 1.4); at(P, (Q) => OUT.bush(Q, { r: 0.3 }), [3.2, 0, -0.9]);
    stand(-1.9, -1.7, 0, ['dance', 'strum', 'cheer', 'talk'], 'stage1', { y: 0.25 }); stand(-1.0, -1.6, 0, ['dance', 'strum', 'jump'], 'stage2', { y: 0.25 });
    stand(-1.9, 0.1, Math.PI, ['clap', 'cheer', 'peer'], 'watch1'); stand(-0.9, 0.35, Math.PI, ['clap', 'zone', 'think'], 'watch2');
    stand(0.75, 0.3, 1.5, ['peer', 'zone', 'wave'], 'fountain'); stand(2.35, -1.25, 0.4, ['think', 'peer'], 'board'); stand(0.6, 1.7, 0, ['talk', 'wave', 'stretch', 'idle'], 'front');
    const c = Math.cos(0.5), s = Math.sin(0.5);
    for (const k of [-0.32, 0.32]) { const x = -2.3 + k * c, z = 1.3 - k * s; spots.push({ id: 'pb' + k, x: x + s * 0.55, z: z + c * 0.55, yaw: 0.5, sit: { x, z, h: 0.36, yaw: 0.5 }, anims: ['sit', 'sitTalk', 'sitNod', 'sitRead'], dur: [8, 15] }); }
  }
  if (decor) festDecor(g, P, decor, phase);
  const gm = mesh(G, false); g.add(gm);
  g.add(mesh(P));
  dio.frame = { w: W + 1.7, h: 7.4, cy: 0.7, cz: 0.1 };
  return spots;
}
// Things strung over a place while an event is on: bunting, paper lanterns, or wishes on strips.
const FEST_COL = ['#e0605a', '#f2cd45', '#4fb3d9', '#7fae7a', '#fbf6ea', '#c98ad9'];
function festDecor(g, P, decor, phase) {
  const posts = [[-3.5, -2.55], [3.5, -2.55], [-3.5, 2.5], [3.5, 2.5]], H = 2.5;
  for (const [x, z] of posts) { P.add(cyl(0.045, H, [x, 0, z]), '#8a6a4c', 0.004); P.add(ball(0.08, [x, H + 0.04, z]), '#f2cd45', 0); }
  const lines = [[posts[0], posts[1], 13], [posts[0], posts[2], 9], [posts[1], posts[3], 9]];
  const E = new Prop(C);                       // the bits that glow at night
  for (const [p, q, n] of lines) {
    const sag = 0.42, yaw = Math.atan2(q[0] - p[0], q[1] - p[1]) + Math.PI / 2;
    const pt = (t) => [p[0] + (q[0] - p[0]) * t, H - Math.sin(t * Math.PI) * sag, p[1] + (q[1] - p[1]) * t];
    const pts = []; for (let i = 0; i <= 8; i++) pts.push(pt(i / 8));
    P.add(bar(pts, 0.012, 16, 4), '#6b5444', 0);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = pt((i + 0.5) / n), c = FEST_COL[i % FEST_COL.length];
      if (decor === 'lanterns') {
        const T = phase === 0 ? E : P, lc = ['#f6a04a', '#f2cd45', '#f0806a'][i % 3];
        T.add(ball(0.13, [x, y - 0.2, z], { sy: 1.15, seg: 8 }), phase === 0 ? ['#ffd27a', '#ffe9a0', '#ffb38a'][i % 3] : lc, 0);
        P.add(cyl(0.05, 0.035, [x, y - 0.075, z]), '#4a3628', 0); P.add(cyl(0.05, 0.035, [x, y - 0.36, z]), '#4a3628', 0);
      } else if (decor === 'wishes') {
        P.add(xform(box(0.1, 0.34, 0.012, [0, -0.36, 0], { b: 0.004 }), { rot: [0, yaw, (i % 3 - 1) * 0.12], pos: [x, y, z] }), c, 0);
        if (i % 4 === 1) P.add(xform(flat(0.09, 'star', 0.016, [0, -0.08, 0]), { rot: [0, yaw, 0], pos: [x, y, z] }), '#f2cd45', 0);
      } else P.add(xform(flat(0.17, 'tri', 0.014, [0, -0.085, 0], [0, 0, Math.PI]), { rot: [0, yaw, 0], pos: [x, y, z] }), c, 0);
    }
  }
  if (E.list.length) { const m = new THREE.Mesh(E.build(), new THREE.MeshBasicMaterial({ vertexColors: true })); m.userData.ownMat = true; g.add(m); }
}

// ---------------------------------------------------------------------------------------------
const pick = (l) => l[Math.floor(Math.random() * l.length)];
function wander(actor, spots, taken) {
  actor.next = () => {
    const free = spots.filter((s) => !taken.has(s.id) || taken.get(s.id) === actor);
    const s = pick(free.filter((x) => x !== actor._src) || free) || pick(spots);
    for (const [k, v] of taken) if (v === actor) taken.delete(k);
    taken.set(s.id, actor); actor._src = s;
    return { ...s, anim: s.anims ? pick(s.anims) : s.anim, ex: s.ex || (Math.random() < 0.4 ? 'smile' : null) };
  };
}

export const IslandView = {
  dio: null, scene: null, onPlace: null, onActor: null,
  // residents: [{ r, where, lit }] ; everyone who is out and awake walks around their place
  open(list, now = Date.now()) {
    if (!this.dio) { this.dio = new Diorama({ pitch: 0.84, yawRange: [-0.55, 0.55], shadowBox: 11 }); this.dio.lights.key.shadow.mapSize.set(2048, 2048); this.dio.onTap = (hit) => { if (!hit) return; if (hit.kind === 'actor') this.onActor && this.onActor(hit.actor.data); else if (hit.data.place) this.onPlace && this.onPlace(hit.data.place); }; }
    const d = this.dio; d.clear(); d.yaw = d.yawTarget = 0;
    const phase = dayPhase(now), season = seasonIndex(new Date(now));
    d.setPhase(phase);
    const n = list.length, floors = Math.min(6, Math.max(2, Math.ceil((n + 1) / 5)));
    const lit = []; let k = 0;
    for (let i = 0; i < floors * 5; i++) { if (i === 2) { lit.push(0); continue; } const e = list[k++]; lit.push(e ? e.lit : 0); }
    this.scene = new IslandScene(d);
    this.scene.build({ floors, lit, phase, season });
    const out = list.filter((e) => e.where !== 'home').slice(0, 8), taken = new Map(), per = {};
    for (const e of out) {
      const a = d.addActor(new Actor(e.r, { detail: 0, faceRes: 96, scale: 0.5, blob: true }));
      a.speed = 0.7;
      const spots = per[e.where] || (per[e.where] = this.scene.spotsFor(e.where, 4));
      wander(a, spots, taken);
      a.place(a.next());
    }
    return d;
  },
  labelPoint(id) { return this.dio.project(this.scene.labelPoint(id)); },
};

export const PlaceView = {
  dio: null, kind: null, onActor: null,
  open(kind, residents, now = Date.now(), decor = null) {
    if (!this.dio) { this.dio = new Diorama({ pitch: 0.68, yawRange: [-0.4, 0.4], shadowBox: 6 }); this.dio.onTap = (hit) => { if (hit && hit.kind === 'actor') this.onActor && this.onActor(hit.actor); }; }
    const d = this.dio; d.clear(); d.yaw = d.yawTarget = 0;
    const phase = dayPhase(now);
    d.setPhase(phase);
    this.kind = kind;
    const spots = buildPlace(d, kind, phase, seasonIndex(new Date(now)), decor), taken = new Map();
    this.spots = spots; this.taken = taken;
    for (const r of residents.slice(0, 6)) this.add(r, true);
    return d;
  },
  add(r, instant = false) {
    const a = this.dio.addActor(new Actor(r, { detail: 1 }));
    wander(a, this.spots, this.taken);
    if (instant) a.place(a.next()); else { a.setPos(0, 2.9, Math.PI); }
    return a;
  },
  headPoint(actor) { return this.dio.project(actor.headTop(new THREE.Vector3())); },
};
