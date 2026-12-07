// GRAND CITY — open-world city runner (three.js)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const $ = (id) => document.getElementById(id);
const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const V3 = THREE.Vector3;

window.addEventListener('error', (e) => {
  const d = document.createElement('div'); d.id = 'err';
  d.textContent = 'エラー: ' + (e.message || e) + '\n' + (e.filename || '') + ':' + (e.lineno || '');
  document.body.appendChild(d);
});

// =====================================================================
// AUDIO — BGM loops, and every user gesture retries playback so it always sounds
// =====================================================================
const bgm = new Audio();
bgm.src = 'assets/bgm.mp3';
bgm.loop = true;
bgm.preload = 'auto';
bgm.setAttribute('playsinline', '');
bgm.setAttribute('webkit-playsinline', '');
bgm.volume = 0.85;
let bgmOn = true;
let actx = null;
function ensureCtx() {
  try {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
    if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
  } catch (e) { /* ignore */ }
}
function tryPlay() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ignore */ }
  ensureCtx();
  if (!bgmOn) return;
  if (bgm.paused) {
    const p = bgm.play();
    if (p && p.catch) p.catch(() => {});
  }
}
// any gesture anywhere (re)starts the music if it is not playing
['pointerdown', 'touchend', 'mousedown', 'click', 'keydown'].forEach((ev) =>
  window.addEventListener(ev, tryPlay, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) bgm.pause(); else if (gateDone) tryPlay();
});
bgm.addEventListener('ended', () => { bgm.currentTime = 0; tryPlay(); }); // safety for browsers ignoring loop
try { const p = bgm.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* autoplay attempt */ }

function chime() {
  if (!actx) return;
  const t = actx.currentTime;
  [988, 1319, 1976].forEach((f, i) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    const s = t + i * 0.07;
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(0.22, s + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.4);
    o.connect(g); g.connect(actx.destination); o.start(s); o.stop(s + 0.45);
  });
}
function whoosh() {
  if (!actx) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(1400, t + 0.35);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.55);
}

// =====================================================================
// RENDERER / SCENE
// =====================================================================
const renderer = new THREE.WebGLRenderer({ antialias: !isTouch, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
$('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const HORIZON = new THREE.Color(0xf0a07e);
scene.fog = new THREE.FogExp2(HORIZON.getHex(), 0.00085);
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 4000);

// sky dome
{
  const g = new THREE.SphereGeometry(3000, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x1b2150) }, mid: { value: new THREE.Color(0x7a5a9a) }, bot: { value: HORIZON }, sun: { value: new V3(-0.7, 0.12, -0.7).normalize() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform vec3 sun; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = mix(bot, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.15, 0.6, h));
      if(h<0.0) c = mix(bot, vec3(0.35,0.25,0.3), smoothstep(0.0,-0.2,h));
      float s = max(dot(vP, sun), 0.0); c += vec3(1.0,0.6,0.35)*pow(s, 60.0)*1.2 + vec3(1.0,0.5,0.3)*pow(s,6.0)*0.25;
      gl_FragColor = vec4(c,1.0); }`,
  });
  const sky = new THREE.Mesh(g, m); sky.renderOrder = -1; sky.frustumCulled = false;
  scene.add(sky);
  scene.userData.sky = sky;
}
scene.add(new THREE.HemisphereLight(0xa9b8ee, 0x5a4540, 1.7));
const sun = new THREE.DirectionalLight(0xffb98a, 2.6);
const SUN_DIR = new V3(-0.7, 0.42, -0.58).normalize();
sun.castShadow = true;
sun.shadow.mapSize.set(isTouch ? 1024 : 2048, isTouch ? 1024 : 2048);
const SC = sun.shadow.camera; SC.left = -70; SC.right = 70; SC.top = 70; SC.bottom = -70; SC.near = 1; SC.far = 1200;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);

// =====================================================================
// RNG
// =====================================================================
let seed = 20261207;
function rand() { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const pick = (a) => a[Math.floor(rand() * a.length)];
const rr = (a, b) => a + (b - a) * rand();

// =====================================================================
// CITY LAYOUT
// =====================================================================
const N = 21, BLOCK = 70, ROAD = 18, CELL = BLOCK + ROAD, SIZE = N * CELL + ROAD, HALF = SIZE / 2, C = (N - 1) / 2;
const CURB = 0.25;
const blockMin = (i) => -HALF + ROAD + i * CELL;
const roadCenter = (k) => -HALF + ROAD / 2 + k * CELL;
const blocks = [];
const KIND_NAME = { plaza: 'セントラルプラザ', down: 'ダウンタウン', mid: 'ミッドタウン', res: '住宅街', harbor: 'ハーバー地区', park: '公園' };
for (let i = 0; i < N; i++) {
  blocks.push([]);
  for (let j = 0; j < N; j++) {
    const r = Math.hypot(i - C, j - C);
    let kind = r < 0.5 ? 'plaza' : r <= 3.2 ? 'down' : r <= 6.5 ? 'mid' : r <= 9.3 ? 'res' : 'harbor';
    if (kind !== 'plaza' && kind !== 'harbor' && rand() < (kind === 'down' ? 0.05 : 0.1)) kind = 'park';
    blocks[i].push({ i, j, kind, r, rects: [] });
  }
}
function blockAt(x, z) {
  const lx = x + HALF - ROAD, lz = z + HALF - ROAD;
  const i = Math.floor(lx / CELL), j = Math.floor(lz / CELL);
  if (i < 0 || j < 0 || i >= N || j >= N) return null;
  const fx = lx - i * CELL, fz = lz - j * CELL;
  return { b: blocks[i][j], inside: fx < BLOCK && fz < BLOCK, fx, fz };
}
function areaName(x, z) {
  const lx = x + HALF - ROAD / 2, lz = z + HALF - ROAD / 2;
  const i = Math.min(N - 1, Math.max(0, Math.floor(lx / CELL))), j = Math.min(N - 1, Math.max(0, Math.floor(lz / CELL)));
  return KIND_NAME[blocks[i][j].kind];
}

// ---------- facade textures ----------
function facade(type) {
  const S = 512, cv = document.createElement('canvas'), ev = document.createElement('canvas');
  cv.width = cv.height = ev.width = ev.height = S;
  const g = cv.getContext('2d'), e = ev.getContext('2d');
  const wall = { glass: '#3d4f66', office: '#c9c3b8', brick: '#9a5a45', ware: '#8c8f93' }[type];
  g.fillStyle = wall; g.fillRect(0, 0, S, S);
  e.fillStyle = '#000'; e.fillRect(0, 0, S, S);
  if (type === 'brick') { // brick texture noise
    for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < S; x += 16) { g.fillStyle = `rgba(${60 + rand() * 40},${20 + rand() * 20},10,.18)`; g.fillRect(x, y, 15, 7); }
  }
  const cell = 64;
  for (let fy = 0; fy < 8; fy++) for (let fx = 0; fx < 8; fx++) {
    const x = fx * cell, y = fy * cell;
    let wx, wy, ww, wh;
    if (type === 'glass') { wx = x + 3; wy = y + 4; ww = cell - 6; wh = cell - 8; }
    else if (type === 'ware') { wx = x + 18; wy = y + 22; ww = cell - 36; wh = 14; }
    else { wx = x + 14; wy = y + 14; ww = cell - 28; wh = cell - 26; }
    const lit = rand() < (type === 'ware' ? 0.15 : 0.32);
    if (lit) {
      const c = pick(['#ffd9a0', '#ffe8c2', '#fff4dc', '#ffc978', '#cfe6ff']);
      g.fillStyle = c; g.fillRect(wx, wy, ww, wh);
      e.fillStyle = c; e.fillRect(wx, wy, ww, wh);
      e.globalAlpha = 0.5; e.fillStyle = '#000'; e.fillRect(wx, wy + wh * (0.3 + rand() * 0.5), ww, wh); e.globalAlpha = 1;
    } else {
      const gr = g.createLinearGradient(wx, wy, wx + ww, wy + wh);
      if (type === 'glass') { gr.addColorStop(0, '#1d3550'); gr.addColorStop(0.5, '#4a7195'); gr.addColorStop(1, '#22344a'); }
      else { gr.addColorStop(0, '#1e2430'); gr.addColorStop(1, '#3a4356'); }
      g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
    }
  }
  // keep the very edge pixels = wall colour (used for roofs)
  g.fillStyle = wall; g.fillRect(0, 0, 3, 3);
  const mk = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  return { map: mk(cv), emi: mk(ev) };
}
const FTYPES = ['glass', 'office', 'brick', 'ware'];
const MATS = {};
for (const t of FTYPES) {
  const f = facade(t);
  MATS[t] = new THREE.MeshStandardMaterial({
    map: f.map, emissiveMap: f.emi, emissive: 0xffffff, emissiveIntensity: 1.15, vertexColors: true,
    roughness: t === 'glass' ? 0.35 : 0.85, metalness: t === 'glass' ? 0.35 : 0.0,
  });
}

// ---------- geometry accumulator ----------
class Acc {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  quad(a, b, c, d, nrm, uv, col) {
    const o = this.p.length / 3;
    for (const v of [a, b, c, d]) { this.p.push(v[0], v[1], v[2]); this.n.push(nrm[0], nrm[1], nrm[2]); this.c.push(col.r, col.g, col.b); }
    this.u.push(...uv);
    this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  // facade box: T = metres per texture tile (8 bays x 8 floors)
  box(x0, y0, z0, x1, y1, z1, col, roofCol, T = 28) {
    const w = x1 - x0, d = z1 - z0;
    const ux = Math.max(1, Math.round(w / (T / 8))) / 8, uz = Math.max(1, Math.round(d / (T / 8))) / 8;
    const v0 = y0 / T, v1 = y1 / T;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [0, v0, ux, v0, ux, v1, 0, v1], col);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], [0, v0, ux, v0, ux, v1, 0, v1], col);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], [0, v0, uz, v0, uz, v1, 0, v1], col);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], [0, v0, uz, v0, uz, v1, 0, v1], col);
    const r = 0.001;
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [r, r, r, r, r, r, r, r], roofCol || col);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    g.computeBoundingSphere();
    return g;
  }
}
const col = (h) => new THREE.Color(h);

// chunked accumulators for culling
const CH = 4, NCH = Math.ceil(N / CH);
const chunks = [];
for (let a = 0; a < NCH * NCH; a++) { const o = {}; for (const t of FTYPES) o[t] = new Acc(); chunks.push(o); }
const groundAcc = new Acc();

// instance collectors
const trees = [], lamps = [];
const SIDEWALK = col(0x8d8a86), PARK = col(0x4f8a3c), PLAZA = col(0xd8c7a8);

function tint(type) {
  const base = { glass: [0xffffff, 0xd8e6ff, 0xc8f0e8, 0xe8e0ff], office: [0xffffff, 0xf0e6d8, 0xdfe6ee, 0xe9dccb, 0xcfd6c9], brick: [0xffffff, 0xd9b8a8, 0xf0d0b0, 0xc9a090, 0xe8e0d8], ware: [0xffffff, 0xd0d8e0, 0xe0d0c0, 0xb8c4c8] }[type];
  return col(pick(base));
}

function addBuilding(b, x0, z0, x1, z1, h, type) {
  const ch = chunks[Math.floor(b.i / CH) * NCH + Math.floor(b.j / CH)];
  const acc = ch[type];
  const c = tint(type);
  const roof = c.clone().multiplyScalar(0.55);
  const base = CURB;
  if (h > 45 && (x1 - x0) > 14 && (z1 - z0) > 14 && rand() < 0.8) {
    // setback tower
    const h1 = h * rr(0.55, 0.75);
    acc.box(x0, base, z0, x1, base + h1, z1, c, roof);
    const ix = (x1 - x0) * rr(0.12, 0.22), iz = (z1 - z0) * rr(0.12, 0.22);
    acc.box(x0 + ix, base + h1, z0 + iz, x1 - ix, base + h, z1 - iz, c, roof);
    if (h > 130) {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      acc.box(cx - 1.2, base + h, cz - 1.2, cx + 1.2, base + h + h * 0.12, cz + 1.2, roof, roof);
    }
  } else {
    acc.box(x0, base, z0, x1, base + h, z1, c, roof);
  }
  // rooftop units
  const n = Math.floor(rand() * 3);
  for (let k = 0; k < n; k++) {
    const w = rr(2, 5), d = rr(2, 5);
    const ux = rr(x0 + 2, Math.max(x0 + 2, x1 - 2 - w)), uz = rr(z0 + 2, Math.max(z0 + 2, z1 - 2 - d));
    if (h < 45) acc.box(ux, base + h, uz, ux + w, base + h + rr(1.5, 3), uz + d, roof, roof);
  }
  b.rects.push({ x0, x1, z0, z1, h: base + h });
}

for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
  const b = blocks[i][j];
  const bx = blockMin(i), bz = blockMin(j);
  // curb / sidewalk slab
  groundAcc.box(bx, 0, bz, bx + BLOCK, CURB, bz + BLOCK, SIDEWALK, SIDEWALK, 1000);
  // lamps on the four corners and side middles
  for (const [lx, lz] of [[1.2, 1.2], [BLOCK - 1.2, 1.2], [1.2, BLOCK - 1.2], [BLOCK - 1.2, BLOCK - 1.2], [BLOCK / 2, 1.2], [BLOCK / 2, BLOCK - 1.2], [1.2, BLOCK / 2], [BLOCK - 1.2, BLOCK / 2]]) lamps.push([bx + lx, bz + lz]);
  if (b.kind === 'park') {
    groundAcc.box(bx + 4, CURB, bz + 4, bx + BLOCK - 4, CURB + 0.06, bz + BLOCK - 4, PARK, PARK, 1000);
    for (let k = 0; k < 26; k++) trees.push([bx + rr(7, BLOCK - 7), bz + rr(7, BLOCK - 7), rr(0.8, 1.5)]);
    continue;
  }
  if (b.kind === 'plaza') {
    groundAcc.box(bx + 4, CURB, bz + 4, bx + BLOCK - 4, CURB + 0.03, bz + BLOCK - 4, PLAZA, PLAZA, 1000);
    continue;
  }
  // sidewalk trees
  if (b.kind === 'res' || b.kind === 'mid') {
    for (let s = 10; s < BLOCK - 8; s += 14) {
      if (rand() < 0.6) trees.push([bx + s, bz + 2.6, 0.7]);
      if (rand() < 0.6) trees.push([bx + s, bz + BLOCK - 2.6, 0.7]);
    }
  }
  const m = 5, x0 = bx + m, z0 = bz + m, W = BLOCK - 2 * m, G = 3;
  let nx, nz;
  if (b.kind === 'down') { nx = pick([1, 2, 2]); nz = pick([1, 2]); }
  else if (b.kind === 'mid') { nx = pick([2, 2, 3]); nz = pick([1, 2, 3]); }
  else if (b.kind === 'res') { nx = pick([3, 3, 4]); nz = pick([2, 3]); }
  else { nx = pick([1, 2]); nz = pick([1, 2]); }
  const cw = (W - G * (nx - 1)) / nx, cd = (W - G * (nz - 1)) / nz;
  for (let a = 0; a < nx; a++) for (let c2 = 0; c2 < nz; c2++) {
    let lx0 = x0 + a * (cw + G), lz0 = z0 + c2 * (cd + G), lx1 = lx0 + cw, lz1 = lz0 + cd;
    const ins = b.kind === 'down' ? rr(0, 1.5) : rr(0.5, 3);
    lx0 += ins; lz0 += ins; lx1 -= ins; lz1 -= ins;
    let h, type;
    if (b.kind === 'down') { h = (55 + Math.pow(rand(), 1.6) * 170) * (1.25 - b.r / 3.2 * 0.45); type = rand() < 0.62 ? 'glass' : 'office'; }
    else if (b.kind === 'mid') { h = 16 + Math.pow(rand(), 1.3) * 60; type = pick(['office', 'office', 'glass', 'brick']); }
    else if (b.kind === 'res') { h = 7 + rand() * 14; type = rand() < 0.7 ? 'brick' : 'office'; if (rand() < 0.12) continue; }
    else { h = 8 + rand() * 9; type = 'ware'; }
    addBuilding(b, lx0, lz0, lx1, lz1, h, type);
  }
}

// landmark tower in the plaza
const towerGroup = new THREE.Group();
{
  const pb = blocks[C][C];
  const mat = new THREE.MeshStandardMaterial({ color: 0xf4eee8, roughness: 0.5, metalness: 0.05, emissive: 0x3a2a30 });
  const glow = new THREE.MeshBasicMaterial({ color: 0xffc070 });
  const segs = [[11, 9, 60], [9, 7, 60], [7, 5, 70], [5, 3.2, 60], [3.2, 0.4, 90]];
  let y = CURB;
  for (const [r0, r1, h] of segs) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 8), mat);
    m.position.y = y + h / 2; m.castShadow = true; m.receiveShadow = true; towerGroup.add(m);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 0.6, r1 + 0.6, 1.2, 8), glow);
    ring.position.y = y + h; towerGroup.add(ring);
    y += h;
  }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3344 }));
  beacon.position.y = y + 1; towerGroup.add(beacon); towerGroup.userData.beacon = beacon;
  // fountain ring
  const f = new THREE.Mesh(new THREE.TorusGeometry(15, 0.6, 8, 40), new THREE.MeshStandardMaterial({ color: 0xbfb4a0, roughness: 0.8 }));
  f.rotation.x = Math.PI / 2; f.position.y = CURB + 0.5; towerGroup.add(f);
  const water = new THREE.Mesh(new THREE.CircleGeometry(15, 40), new THREE.MeshStandardMaterial({ color: 0x4f8fb8, roughness: 0.1, metalness: 0.3 }));
  water.rotation.x = -Math.PI / 2; water.position.y = CURB + 0.35; towerGroup.add(water);
  scene.add(towerGroup);
  pb.rects.push({ x0: -11.5, x1: 11.5, z0: -11.5, z1: 11.5, h: 400 });
}

// build chunk meshes
for (const ch of chunks) for (const t of FTYPES) {
  const a = ch[t]; if (!a.p.length) continue;
  const m = new THREE.Mesh(a.geometry(), MATS[t]);
  m.castShadow = true; m.receiveShadow = true; scene.add(m);
}
{
  const gm = new THREE.Mesh(groundAcc.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  gm.receiveShadow = true; scene.add(gm);
  // asphalt slab
  const asphalt = new THREE.Mesh(new THREE.BoxGeometry(SIZE, 4, SIZE), new THREE.MeshStandardMaterial({ color: 0x4d4f58, roughness: 0.9 }));
  asphalt.position.y = -2; asphalt.receiveShadow = true; scene.add(asphalt);
  // sea
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshStandardMaterial({ color: 0x2d4f78, roughness: 0.15, metalness: 0.5 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -1.6; scene.add(sea);
  // road dashes
  const dc = document.createElement('canvas'); dc.width = 64; dc.height = 4;
  const dg = dc.getContext('2d'); dg.fillStyle = '#fff'; dg.fillRect(0, 0, 36, 4);
  const dt = new THREE.CanvasTexture(dc); dt.wrapS = THREE.RepeatWrapping;
  const acc = new Acc(), w = 0.18, rep = SIZE / 7, yy = 0.03, white = col(0xffffff);
  for (let k = 0; k <= N; k++) {
    const c = roadCenter(k);
    acc.quad([-HALF, yy, c + w], [HALF, yy, c + w], [HALF, yy, c - w], [-HALF, yy, c - w], [0, 1, 0], [0, 0, rep, 0, rep, 1, 0, 1], white);
    acc.quad([c - w, yy + 0.002, HALF], [c + w, yy + 0.002, HALF], [c + w, yy + 0.002, -HALF], [c - w, yy + 0.002, -HALF], [0, 1, 0], [0, 0, 0, 1, rep, 1, rep, 0], white);
  }
  // rotate uv on vertical strips: uv for those quads uses u along length (handled above by ordering)
  const dm = new THREE.Mesh(acc.geometry(), new THREE.MeshBasicMaterial({ map: dt, color: 0xe9e2c8, transparent: true, alphaTest: 0.5, depthWrite: false }));
  scene.add(dm);
  // crosswalks
  const cw = new Acc(), cwc = col(0xdedad0);
  for (let a = 0; a <= N; a++) for (let b2 = 0; b2 < N; b2++) {
    const rc = roadCenter(a), bm = blockMin(b2);
    for (const zz of [bm + 1.6, bm + BLOCK - 1.6]) {
      if (zz < -HALF + 2 || zz > HALF - 2) continue;
      for (let s = -ROAD / 2 + 1.5; s < ROAD / 2 - 1; s += 1.6) {
        cw.quad([rc + s, 0.025, zz + 1.2], [rc + s + 0.8, 0.025, zz + 1.2], [rc + s + 0.8, 0.025, zz - 1.2], [rc + s, 0.025, zz - 1.2], [0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0], cwc);
        cw.quad([zz - 1.2, 0.025, rc + s + 0.8], [zz + 1.2, 0.025, rc + s + 0.8], [zz + 1.2, 0.025, rc + s], [zz - 1.2, 0.025, rc + s], [0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0], cwc);
      }
    }
  }
  const cwm = new THREE.Mesh(cw.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }));
  cwm.receiveShadow = true; scene.add(cwm);
}

// trees (instanced)
{
  const trunkG = new THREE.CylinderGeometry(0.14, 0.24, 2.6, 6); trunkG.translate(0, 1.3, 0);
  const crownG = new THREE.IcosahedronGeometry(1.9, 0); crownG.translate(0, 3.8, 0);
  const tm = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: 0x5a3e2b, roughness: 1 }), trees.length);
  const cm = new THREE.InstancedMesh(crownG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), trees.length);
  const o = new THREE.Object3D(), cc = new THREE.Color();
  trees.forEach(([x, z, s], k) => {
    o.position.set(x, CURB, z); o.rotation.y = rand() * 6; o.scale.setScalar(s); o.updateMatrix();
    tm.setMatrixAt(k, o.matrix); cm.setMatrixAt(k, o.matrix);
    cc.setHSL(rr(0.22, 0.33), rr(0.35, 0.55), rr(0.25, 0.38)); cm.setColorAt(k, cc);
  });
  cm.castShadow = true; tm.castShadow = true;
  scene.add(tm, cm);
}
// street lamps
{
  const poleG = new THREE.CylinderGeometry(0.07, 0.1, 6, 5); poleG.translate(0, 3, 0);
  const headG = new THREE.BoxGeometry(0.5, 0.25, 0.5); headG.translate(0, 6.1, 0);
  const pm = new THREE.InstancedMesh(poleG, new THREE.MeshStandardMaterial({ color: 0x2a2c33, roughness: 0.6, metalness: 0.5 }), lamps.length);
  const hm = new THREE.InstancedMesh(headG, new THREE.MeshBasicMaterial({ color: 0xffe2a8 }), lamps.length);
  const o = new THREE.Object3D();
  lamps.forEach(([x, z], k) => { o.position.set(x, CURB, z); o.updateMatrix(); pm.setMatrixAt(k, o.matrix); hm.setMatrixAt(k, o.matrix); });
  scene.add(pm, hm);
}

// =====================================================================
// TRAFFIC
// =====================================================================
const cars = [];
let carBody, carLights;
{
  const paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let k = 0; k < n; k++) { a[k * 3] = c.r; a[k * 3 + 1] = c.g; a[k * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const body = paint(new THREE.BoxGeometry(1.9, 0.75, 4.4).translate(0, 0.65, 0), col(0xffffff));
  const cab = paint(new THREE.BoxGeometry(1.7, 0.62, 2.3).translate(0, 1.33, -0.25), col(0x2a3140));
  const wheels = paint(new THREE.BoxGeometry(2.0, 0.55, 3.0).translate(0, 0.32, 0), col(0x15161a));
  const bodyG = mergeGeometries([body, cab, wheels]);
  const hl = paint(new THREE.BoxGeometry(1.5, 0.2, 0.06).translate(0, 0.75, 2.21), col(0xfff6d8));
  const tl = paint(new THREE.BoxGeometry(1.5, 0.2, 0.06).translate(0, 0.75, -2.21), col(0xff2a2a));
  const lightG = mergeGeometries([hl, tl]);
  let k = 0;
  const PALETTE = [0xd63a3a, 0xf2f2f2, 0x1d1f26, 0x2f6fd6, 0xf2c230, 0x8a8f99, 0x2f9d6a, 0xff8a3d, 0x6a3fd6, 0xc0c4cc];
  for (let r = 0; r <= N; r++) for (const axis of [0, 1]) for (const dir of [1, -1]) {
    const n = 3;
    for (let q = 0; q < n; q++) {
      const v = rr(9, 15);
      cars.push({ r, axis, dir, s: -HALF + (q + rand()) * (SIZE / n), v, cur: v, lane: roadCenter(r) + dir * (axis === 0 ? 3.6 : -3.6), color: col(pick(PALETTE)) });
      k++;
    }
  }
  carBody = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.4 }), cars.length);
  carLights = new THREE.InstancedMesh(lightG, new THREE.MeshBasicMaterial({ vertexColors: true }), cars.length);
  cars.forEach((c, i) => carBody.setColorAt(i, c.color));
  carBody.castShadow = true;
  carBody.frustumCulled = false; carLights.frustumCulled = false;
  scene.add(carBody, carLights);
}
const _o = new THREE.Object3D();
function carPos(c, out) {
  if (c.axis === 0) out.set(c.s, 0, c.lane); else out.set(c.lane, 0, c.s);
  return out;
}
const _cp = new V3();
function updateCars(dt) {
  for (let i = 0; i < cars.length; i++) {
    const c = cars[i];
    // stop for the player if they are in front of the car
    carPos(c, _cp);
    const dx = player.pos.x - _cp.x, dz = player.pos.z - _cp.z;
    const along = (c.axis === 0 ? dx : dz) * c.dir, lat = c.axis === 0 ? dz : dx;
    let target = c.v;
    if (Math.abs(lat) < 1.9 && along > 0 && along < 11 && player.pos.y < 3) target = along < 4.5 ? 0 : c.v * (along - 4.5) / 6.5;
    c.cur += (target - c.cur) * Math.min(1, dt * (target < c.cur ? 6 : 1.5));
    c.s += c.cur * c.dir * dt;
    if (c.s > HALF) c.s -= SIZE; if (c.s < -HALF) c.s += SIZE;
    carPos(c, _o.position);
    _o.rotation.set(0, c.axis === 0 ? (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (c.dir > 0 ? 0 : Math.PI), 0);
    _o.updateMatrix();
    carBody.setMatrixAt(i, _o.matrix); carLights.setMatrixAt(i, _o.matrix);
  }
  carBody.instanceMatrix.needsUpdate = true; carLights.instanceMatrix.needsUpdate = true;
}

// =====================================================================
// STARS (collectibles)
// =====================================================================
const stars = [];
let starMesh, starGot = 0;
{
  for (let k = 0; k < 40; k++) {
    let x, z;
    if (rand() < 0.75) { const r = Math.floor(rand() * (N + 1)), s = rr(-HALF + 20, HALF - 20); if (rand() < 0.5) { x = s; z = roadCenter(r); } else { x = roadCenter(r); z = s; } }
    else { const b = blocks[Math.floor(rand() * N)][Math.floor(rand() * N)]; x = blockMin(b.i) + 2.5; z = blockMin(b.j) + rr(5, BLOCK - 5); }
    stars.push({ p: new V3(x, 1.5, z), got: false });
  }
  const g = new THREE.OctahedronGeometry(0.75, 0); g.scale(1, 1.3, 0.45);
  starMesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xffd04a, emissive: 0xffa500, emissiveIntensity: 1.2, metalness: 0.5, roughness: 0.3 }), stars.length);
  starMesh.frustumCulled = false; scene.add(starMesh);
}
function updateStars(t) {
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    _o.position.copy(s.p); _o.position.y += Math.sin(t * 2 + i) * 0.25;
    _o.rotation.set(0, t * 2 + i, 0); _o.scale.setScalar(s.got ? 0 : 1); _o.updateMatrix();
    starMesh.setMatrixAt(i, _o.matrix);
    if (!s.got && state === 'play') {
      const dx = player.pos.x - s.p.x, dz = player.pos.z - s.p.z, dy = (player.pos.y + 1) - s.p.y;
      if (dx * dx + dz * dz < 2.6 && Math.abs(dy) < 1.8) {
        s.got = true; starGot++; chime(); updateStarHud();
        toast(starGot === stars.length ? 'コンプリート！全スター獲得！' : `★ スターゲット！ ${starGot} / ${stars.length}`);
      }
    }
  }
  starMesh.instanceMatrix.needsUpdate = true;
}
function updateStarHud() { $('stars').textContent = `★ ${starGot} / ${stars.length}`; }
let toastT = 0;
function toast(m) { const e = $('toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 1800); }

// =====================================================================
// COLLISION
// =====================================================================
function forRectsNear(x, z, fn) {
  const lx = x + HALF - ROAD, lz = z + HALF - ROAD;
  const i0 = Math.floor(lx / CELL), j0 = Math.floor(lz / CELL);
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
    if (i < 0 || j < 0 || i >= N || j >= N) continue;
    const rs = blocks[i][j].rects;
    for (let k = 0; k < rs.length; k++) fn(rs[k]);
  }
}
function pushOut(p, rad) {
  forRectsNear(p.x, p.z, (r) => {
    if (p.y > r.h) return;
    const cx = Math.max(r.x0, Math.min(p.x, r.x1)), cz = Math.max(r.z0, Math.min(p.z, r.z1));
    let dx = p.x - cx, dz = p.z - cz; const d2 = dx * dx + dz * dz;
    if (d2 > rad * rad) return;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + dx / d * rad; p.z = cz + dz / d * rad; }
    else { // inside: escape via nearest edge
      const e = [p.x - r.x0, r.x1 - p.x, p.z - r.z0, r.z1 - p.z], m = Math.min(...e);
      if (m === e[0]) p.x = r.x0 - rad; else if (m === e[1]) p.x = r.x1 + rad; else if (m === e[2]) p.z = r.z0 - rad; else p.z = r.z1 + rad;
    }
  });
}
function solidAt(x, y, z, pad) {
  let hit = false;
  const lx = x + HALF - ROAD, lz = z + HALF - ROAD;
  const i = Math.floor(lx / CELL), j = Math.floor(lz / CELL);
  if (i < 0 || j < 0 || i >= N || j >= N) return false;
  const rs = blocks[i][j].rects;
  for (let k = 0; k < rs.length && !hit; k++) { const r = rs[k]; if (y < r.h + pad && x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad) hit = true; }
  return hit;
}
function groundY(x, z) {
  const q = blockAt(x, z);
  if (!q || !q.inside) return 0;
  if ((q.b.kind === 'park') && q.fx > 4 && q.fx < BLOCK - 4 && q.fz > 4 && q.fz < BLOCK - 4) return CURB + 0.06;
  return CURB;
}
function snapToRoad(x, z) {
  x = Math.max(-HALF + 3, Math.min(HALF - 3, x)); z = Math.max(-HALF + 3, Math.min(HALF - 3, z));
  const kx = Math.round((x + HALF - ROAD / 2) / CELL), kz = Math.round((z + HALF - ROAD / 2) / CELL);
  const rx = roadCenter(kx), rz = roadCenter(kz);
  if (Math.abs(x - rx) < Math.abs(z - rz)) x = rx; else z = rz;
  return [x, z];
}

// =====================================================================
// PLAYER: load GLB, auto-rig it, procedural run animation
// =====================================================================
const player = { pos: new V3(0, CURB, 26), vel: new V3(), vy: 0, onGround: true, facing: 0, phase: 0, amp: 0, rig: null, group: new THREE.Group() };
scene.add(player.group);
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function autoRig(src) {
  const geo = src.geometry;
  const B = {}, bones = [];
  const bone = (name, x, y, z, parent) => {
    const b = new THREE.Bone(); b.name = name; b.userData.wp = new V3(x, y, z);
    if (parent) { b.position.set(x - parent.userData.wp.x, y - parent.userData.wp.y, z - parent.userData.wp.z); parent.add(b); }
    else b.position.set(x, y, z);
    b.userData.rest = b.position.clone();
    B[name] = b; b.userData.idx = bones.length; bones.push(b); return b;
  };
  bone('hips', 0, -0.06, -0.01);
  bone('spine', 0, 0.18, -0.02, B.hips);
  bone('chest', 0, 0.44, -0.03, B.spine);
  bone('head', 0, 0.68, -0.03, B.chest);
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    bone('ua' + k, 0.19 * s, 0.55, -0.03, B.chest);
    bone('fa' + k, 0.285 * s, 0.25, -0.02, B['ua' + k]);
    bone('th' + k, 0.1 * s, -0.1, -0.01, B.hips);
    bone('sh' + k, 0.155 * s, -0.52, -0.04, B['th' + k]);
    bone('ft' + k, 0.18 * s, -0.86, -0.04, B['sh' + k]);
  }
  const pos = geo.attributes.position, n = pos.count;
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const I = (nm) => B[nm].userData.idx;
  for (let v = 0; v < n; v++) {
    const x = pos.getX(v), y = pos.getY(v), ax = Math.abs(x), k = x >= 0 ? 'L' : 'R';
    const w = new Map();
    const add = (nm, val) => { if (val > 1e-4) w.set(I(nm), (w.get(I(nm)) || 0) + val); };
    // torso weights by height
    const torso = (s) => {
      if (y < -0.02) add('hips', s);
      else if (y < 0.12) { const t = (y + 0.02) / 0.14; add('hips', s * (1 - t)); add('spine', s * t); }
      else if (y < 0.34) add('spine', s);
      else if (y < 0.5) { const t = (y - 0.34) / 0.16; add('spine', s * (1 - t)); add('chest', s * t); }
      else if (y < 0.63) add('chest', s);
      else if (y < 0.72) { const t = (y - 0.63) / 0.09; add('chest', s * (1 - t)); add('head', s * t); }
      else add('head', s);
    };
    // arm membership
    let arm = 0;
    if (y < -0.22) arm = 0;
    else if (y < 0.42) { const thr = y > 0.3 ? 0.18 : Math.min(0.255, 0.18 + (0.3 - y) * 0.25); arm = ax > thr ? 1 : 0; }
    else if (y < 0.66) arm = smooth(0.15, 0.22, ax) * (1 - smooth(0.58, 0.66, y));
    // leg membership
    const leg = arm > 0.5 ? 0 : smooth(-0.06, -0.2, y);
    if (arm > 0) {
      const tf = smooth(0.31, 0.2, y); // 0 = upper arm, 1 = forearm
      add('ua' + k, arm * (1 - tf)); add('fa' + k, arm * tf);
      // shoulder blend into chest
    }
    if (leg > 0) {
      const kn = smooth(-0.46, -0.58, y), ft = smooth(-0.82, -0.9, y);
      add('th' + k, leg * (1 - kn)); add('sh' + k, leg * kn * (1 - ft)); add('ft' + k, leg * ft);
    }
    const rest = 1 - Math.min(1, arm) - leg;
    if (rest > 0) torso(rest);
    const arr = [...w.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    let sum = 0; for (const e of arr) sum += e[1];
    for (let q = 0; q < 4; q++) { si[v * 4 + q] = arr[q] ? arr[q][0] : 0; sw[v * 4 + q] = arr[q] ? arr[q][1] / sum : 0; }
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const mesh = new THREE.SkinnedMesh(geo, src.material);
  mesh.add(B.hips);
  mesh.updateMatrixWorld(true);
  const skel = new THREE.Skeleton(bones);
  mesh.bind(skel);
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return { mesh, B };
}

function fallbackModel() {
  // simple capsule-man if the GLB fails to load, still rigged-like
  const g = new THREE.CapsuleGeometry(0.3, 1.2, 4, 8);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xdd8855 }));
  return { mesh: m, B: null };
}

function animatePlayer(dt, speed, airborne, t) {
  const R = player.rig; if (!R || !R.B) return;
  const B = R.B;
  const targetAmp = airborne ? 0.6 : Math.min(1.15, speed / 6.5);
  player.amp += (targetAmp - player.amp) * Math.min(1, dt * 8);
  const amp = player.amp;
  if (!airborne) player.phase += dt * Math.PI * 2 * (speed > 0.2 ? 0.95 + speed * 0.075 : 0);
  const p = player.phase, s = Math.sin(p), c = Math.cos(p);
  const idle = Math.sin(t * 1.8);
  // legs
  const legSwing = 0.85 * amp;
  B.thL.rotation.x = -s * legSwing;
  B.thR.rotation.x = s * legSwing;
  B.shL.rotation.x = amp * (0.15 + 1.25 * Math.max(0, c));
  B.shR.rotation.x = amp * (0.15 + 1.25 * Math.max(0, -c));
  B.ftL.rotation.x = -0.3 * amp * Math.max(0, -s);
  B.ftR.rotation.x = -0.3 * amp * Math.max(0, s);
  // arms (opposite to legs), elbows bent while running
  B.uaL.rotation.x = s * 0.9 * amp;
  B.uaR.rotation.x = -s * 0.9 * amp;
  B.uaL.rotation.z = 0.07 * amp + idle * 0.012;
  B.uaR.rotation.z = -0.07 * amp - idle * 0.012;
  B.faL.rotation.x = -(0.15 + 1.2 * amp) + Math.min(0, s) * 0.3 * amp;
  B.faR.rotation.x = -(0.15 + 1.2 * amp) + Math.min(0, -s) * 0.3 * amp;
  // body
  B.spine.rotation.x = 0.16 * amp + idle * 0.01;
  B.chest.rotation.y = s * 0.22 * amp;
  B.hips.rotation.y = -s * 0.14 * amp;
  B.head.rotation.x = -0.1 * amp;
  B.head.rotation.y = -s * 0.12 * amp;
  B.hips.position.y = B.hips.userData.rest.y + (airborne ? 0 : Math.abs(c) * 0.07 * amp - 0.03 * amp) + idle * 0.004 * (1 - amp);
  if (airborne) { B.thL.rotation.x = -0.7; B.thR.rotation.x = 0.35; B.shL.rotation.x = 1.0; B.shR.rotation.x = 0.4; B.uaL.rotation.x = -0.6; B.uaR.rotation.x = 0.7; }
}

// =====================================================================
// LOADING
// =====================================================================
let loaded = false, gateDone = false, state = 'gate';
function setProgress(f) { const p = Math.round(f * 100); $('loadBar').style.width = p + '%'; $('loadTxt').textContent = p >= 100 ? '準備OK！' : `読み込み中… ${p}%`; }
setProgress(0.05);
function loadModel() {
  // model is shipped as base64 text (works on any static host, incl. ones that only serve text/json/media)
  const fail = (err) => { console.error(err); player.rig = fallbackModel(); player.rig.mesh.position.y = 0.9; player.group.add(player.rig.mesh); onLoaded(); };
  fetch('assets/player.glb.txt').then((r) => { if (!r.ok) throw new Error('model ' + r.status); return r.text(); }).then((t) => {
    setProgress(0.7);
    const bin = atob(t.trim()), u8 = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
    new GLTFLoader().parse(u8.buffer, '', onModel, fail);
  }).catch(fail);
}
loadModel();
function onModel(gltf) {
  let src = null; gltf.scene.traverse((o) => { if (o.isMesh && !src) src = o; });
  try { player.rig = autoRig(src); } catch (e) { console.error(e); player.rig = fallbackModel(); }
  player.rig.mesh.position.y = 0.952;
  player.group.add(player.rig.mesh);
  onLoaded();
}
function onLoaded() {
  loaded = true; setProgress(1);
  const b = $('loginBtn'); b.disabled = false; b.textContent = 'ログイン';
}

// gate → login
$('gate').addEventListener('click', () => {
  tryPlay();
  gateDone = true;
  $('gate').classList.add('hide');
  $('login').classList.remove('hide');
  state = 'login';
  try { const nm = localStorage.getItem('gc_name'); if (nm) $('pname').value = nm; } catch (e) { /* ignore */ }
});

// login → play
let transT = 0;
const camFrom = new V3(), lookFrom = new V3();
$('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!loaded) return;
  tryPlay();
  const nm = ($('pname').value || '').trim() || 'サバイバー';
  try { localStorage.setItem('gc_name', nm); } catch (er) { /* ignore */ }
  $('hudName').textContent = nm;
  $('login').classList.add('hide');
  $('hud').classList.remove('hide');
  if (isTouch) { $('joy').classList.remove('hide'); $('tbtns').classList.remove('hide'); $('help').classList.add('hide'); }
  document.activeElement && document.activeElement.blur && document.activeElement.blur();
  camFrom.copy(camera.position); lookFrom.copy(curLook);
  state = 'play'; transT = 0;
  player.facing = Math.PI; camYaw = 0; camPitch = 0.28;
  bgm.volume = 0.55;
  whoosh();
  updateStarHud();
  toast(`ようこそ、${nm}！`);
});

// =====================================================================
// INPUT
// =====================================================================
const keys = {};
let camYaw = 0, camPitch = 0.28, camDist = 7, camDistCur = 7;
window.addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  keys[e.code] = true;
  if (state === 'play') {
    if (e.code === 'KeyM') toggleMap();
    if (e.code === 'Space') { jumpReq = true; e.preventDefault(); }
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
let jumpReq = false, dashTouch = false;
const joy = { id: null, x: 0, y: 0, cx: 0, cy: 0 };
const look = { id: null, x: 0, y: 0 };
const cvs = renderer.domElement;
cvs.addEventListener('pointerdown', (e) => {
  if (state !== 'play') return;
  if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; try { cvs.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } }
});
cvs.addEventListener('pointermove', (e) => {
  if (e.pointerId !== look.id) return;
  const k = isTouch ? 0.006 : 0.005;
  camYaw -= (e.clientX - look.x) * k; camPitch = Math.max(-0.25, Math.min(1.2, camPitch + (e.clientY - look.y) * k));
  look.x = e.clientX; look.y = e.clientY;
});
const endLook = (e) => { if (e.pointerId === look.id) look.id = null; };
cvs.addEventListener('pointerup', endLook); cvs.addEventListener('pointercancel', endLook);
cvs.addEventListener('wheel', (e) => { camDist = Math.max(3, Math.min(25, camDist * (e.deltaY > 0 ? 1.1 : 0.9))); }, { passive: true });
// joystick
const jz = $('joy'), jk = jz.querySelector('i');
jz.addEventListener('pointerdown', (e) => { joy.id = e.pointerId; const r = jz.getBoundingClientRect(); joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2; jz.setPointerCapture(e.pointerId); moveJoy(e); });
jz.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) moveJoy(e); });
const endJoy = (e) => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; jk.style.transform = ''; };
jz.addEventListener('pointerup', endJoy); jz.addEventListener('pointercancel', endJoy);
function moveJoy(e) {
  let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy; const m = Math.hypot(dx, dy), R = 55;
  if (m > R) { dx = dx / m * R; dy = dy / m * R; }
  joy.x = dx / R; joy.y = dy / R; jk.style.transform = `translate(${dx}px,${dy}px)`;
}
$('tJump').addEventListener('pointerdown', (e) => { e.stopPropagation(); jumpReq = true; });
$('tDash').addEventListener('pointerdown', (e) => { e.stopPropagation(); dashTouch = !dashTouch; $('tDash').classList.toggle('on', dashTouch); });
$('btnBgm').addEventListener('click', () => {
  bgmOn = !bgmOn; $('btnBgm').textContent = bgmOn ? 'BGM ON' : 'BGM OFF';
  if (bgmOn) tryPlay(); else bgm.pause();
});
$('sound').addEventListener('click', () => tryPlay());
setInterval(() => { $('sound').classList.toggle('hide', !(gateDone && bgmOn && bgm.paused)); }, 700);

// =====================================================================
// MAP (minimap + big map with warp)
// =====================================================================
const MAPS = 1024, mapK = MAPS / SIZE;
const mapCanvas = document.createElement('canvas'); mapCanvas.width = mapCanvas.height = MAPS;
{
  const g = mapCanvas.getContext('2d');
  g.fillStyle = '#3b3d45'; g.fillRect(0, 0, MAPS, MAPS);
  const mx = (x) => (x + HALF) * mapK;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const b = blocks[i][j];
    g.fillStyle = b.kind === 'park' ? '#4f8a3c' : b.kind === 'plaza' ? '#d8c7a8' : '#8d8a86';
    g.fillRect(mx(blockMin(i)), mx(blockMin(j)), BLOCK * mapK, BLOCK * mapK);
    for (const r of b.rects) {
      const hh = Math.min(1, r.h / 200);
      g.fillStyle = `rgb(${Math.round(200 - hh * 120)},${Math.round(190 - hh * 120)},${Math.round(205 - hh * 90)})`;
      g.fillRect(mx(r.x0), mx(r.z0), (r.x1 - r.x0) * mapK, (r.z1 - r.z0) * mapK);
    }
  }
  g.fillStyle = '#ff3344'; g.beginPath(); g.arc(mx(0), mx(0), 7, 0, 7); g.fill();
}
const mini = $('mini'), mg = mini.getContext('2d');
function drawMini() {
  const W = mini.width, view = 300 * 1.6;
  const cx = (player.pos.x + HALF) * mapK, cz = (player.pos.z + HALF) * mapK;
  mg.save();
  mg.fillStyle = '#2d4f78'; mg.fillRect(0, 0, W, W);
  mg.beginPath(); mg.arc(W / 2, W / 2, W / 2, 0, 7); mg.clip();
  mg.translate(W / 2, W / 2); mg.rotate(camYaw); // camera-up map
  mg.drawImage(mapCanvas, cx - view / 2, cz - view / 2, view, view, -W / 2, -W / 2, W, W);
  const sc = W / view;
  mg.fillStyle = '#ffd04a';
  for (const s of stars) if (!s.got) {
    const x = ((s.p.x + HALF) * mapK - cx) * sc, y = ((s.p.z + HALF) * mapK - cz) * sc;
    if (Math.abs(x) < W / 2 && Math.abs(y) < W / 2) { mg.beginPath(); mg.arc(x, y, 6, 0, 7); mg.fill(); }
  }
  mg.restore();
  // player arrow (pointing to facing direction relative to camera)
  mg.save(); mg.translate(W / 2, W / 2); mg.rotate(-(player.facing - camYaw) + Math.PI);
  mg.fillStyle = '#fff'; mg.strokeStyle = '#000'; mg.lineWidth = 3;
  mg.beginPath(); mg.moveTo(0, -16); mg.lineTo(11, 12); mg.lineTo(0, 6); mg.lineTo(-11, 12); mg.closePath(); mg.stroke(); mg.fill();
  mg.restore();
}
const big = $('bigCanvas'), bg = big.getContext('2d');
function drawBig() {
  bg.fillStyle = '#2d4f78'; bg.fillRect(0, 0, 1024, 1024);
  const pad = 40, S = 1024 - pad * 2;
  bg.drawImage(mapCanvas, pad, pad, S, S);
  const m = (v) => pad + (v + HALF) / SIZE * S;
  bg.fillStyle = '#ffd04a';
  for (const s of stars) if (!s.got) { bg.beginPath(); bg.arc(m(s.p.x), m(s.p.z), 7, 0, 7); bg.fill(); }
  bg.fillStyle = '#fff'; bg.strokeStyle = '#e33'; bg.lineWidth = 4;
  bg.beginPath(); bg.arc(m(player.pos.x), m(player.pos.z), 11, 0, 7); bg.fill(); bg.stroke();
  bg.font = 'bold 26px sans-serif'; bg.fillStyle = '#fff'; bg.textAlign = 'center';
  bg.fillText('YOU', m(player.pos.x), m(player.pos.z) - 18);
  bg.fillText('HARBOR', 512, 30); bg.fillText('DOWNTOWN', 512, 512 + 60);
}
function toggleMap(force) {
  const el = $('bigmap'); const show = force !== undefined ? force : el.classList.contains('hide');
  el.classList.toggle('hide', !show);
  if (show) drawBig();
}
$('btnMap').addEventListener('click', () => toggleMap());
mini.addEventListener('click', () => toggleMap(true));
$('mapClose').addEventListener('click', () => toggleMap(false));
big.addEventListener('click', (e) => {
  const r = big.getBoundingClientRect();
  const u = (e.clientX - r.left) / r.width * 1024, v = (e.clientY - r.top) / r.height * 1024;
  const pad = 40, S = 1024 - pad * 2;
  let x = (u - pad) / S * SIZE - HALF, z = (v - pad) / S * SIZE - HALF;
  [x, z] = snapToRoad(x, z);
  player.pos.set(x, 0, z); player.vy = 0; player.vel.set(0, 0, 0);
  whoosh(); toggleMap(false); toast('ワープ！ ' + areaName(x, z));
});

// =====================================================================
// LOOP
// =====================================================================
const clock = new THREE.Clock();
const curLook = new V3(0, 1.5, 26);
const tmp = new V3(), tmp2 = new V3();
let hudT = 0;
function step() {
  const dt = Math.min(0.05, clock.getDelta());
  const t = clock.elapsedTime;
  let speedH = 0, airborne = false;

  if (state === 'play') {
    // input
    let ix = 0, iz = 0;
    if (keys.KeyW || keys.ArrowUp) iz += 1;
    if (keys.KeyS || keys.ArrowDown) iz -= 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    if (keys.KeyQ) camYaw += dt * 2; if (keys.KeyE) camYaw -= dt * 2;
    if (joy.id !== null || joy.x || joy.y) { ix += joy.x; iz -= joy.y; }
    const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
    const dash = keys.ShiftLeft || keys.ShiftRight || dashTouch;
    const maxV = dash ? 14 : 7;
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    const tx = (fx * iz + rx * ix) * maxV, tz = (fz * iz + rz * ix) * maxV;
    const acc = player.onGround ? 12 : 4;
    player.vel.x += (tx - player.vel.x) * Math.min(1, dt * acc);
    player.vel.z += (tz - player.vel.z) * Math.min(1, dt * acc);
    if (jumpReq && player.onGround) { player.vy = dash ? 11 : 9; player.onGround = false; }
    jumpReq = false;
    player.vy -= 26 * dt;
    player.pos.x += player.vel.x * dt; player.pos.z += player.vel.z * dt; player.pos.y += player.vy * dt;
    pushOut(player.pos, 0.42);
    // cars push
    for (const c of cars) {
      carPos(c, _cp);
      const dx = player.pos.x - _cp.x, dz = player.pos.z - _cp.z;
      if (Math.abs(dx) < 3 && Math.abs(dz) < 3 && player.pos.y < 1.6) {
        const hx = c.axis === 0 ? 2.5 : 1.25, hz = c.axis === 0 ? 1.25 : 2.5;
        if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
          if (hx - Math.abs(dx) < hz - Math.abs(dz)) player.pos.x = _cp.x + Math.sign(dx || 1) * hx; else player.pos.z = _cp.z + Math.sign(dz || 1) * hz;
        }
      }
    }
    player.pos.x = Math.max(-HALF + 1, Math.min(HALF - 1, player.pos.x));
    player.pos.z = Math.max(-HALF + 1, Math.min(HALF - 1, player.pos.z));
    const gy = groundY(player.pos.x, player.pos.z);
    if (player.pos.y <= gy) { player.pos.y = gy; player.vy = 0; player.onGround = true; }
    else if (player.pos.y - gy > 0.3) player.onGround = false;
    else if (player.vy <= 0) { player.pos.y = gy; player.vy = 0; player.onGround = true; }
    airborne = !player.onGround;
    speedH = Math.hypot(player.vel.x, player.vel.z);
    if (speedH > 0.3) {
      const tgt = Math.atan2(player.vel.x, player.vel.z);
      let d = tgt - player.facing; d = Math.atan2(Math.sin(d), Math.cos(d));
      player.facing += d * Math.min(1, dt * 12);
    }
  } else {
    player.pos.y = CURB;
  }
  player.group.position.copy(player.pos);
  player.group.rotation.y = player.facing;
  animatePlayer(dt, speedH, airborne, t);

  // camera
  const head = tmp.set(player.pos.x, player.pos.y + 1.55, player.pos.z);
  if (state === 'play') {
    const cp = Math.cos(camPitch);
    const dir = tmp2.set(Math.sin(camYaw) * cp, Math.sin(camPitch), Math.cos(camYaw) * cp);
    // pull camera in front of buildings
    let maxD = camDist;
    for (let k = 1; k <= 24; k++) {
      const d = (k / 24) * camDist;
      if (solidAt(head.x + dir.x * d, head.y + dir.y * d, head.z + dir.z * d, 0.35)) { maxD = Math.max(1.2, d - 0.6); break; }
    }
    camDistCur += (maxD - camDistCur) * Math.min(1, dt * (maxD < camDistCur ? 20 : 3));
    const want = new V3(head.x + dir.x * camDistCur, Math.max(0.5, head.y + dir.y * camDistCur), head.z + dir.z * camDistCur);
    transT = Math.min(1, transT + dt / 1.4);
    const e = transT * transT * (3 - 2 * transT);
    camera.position.lerpVectors(camFrom, want, e);
    curLook.lerpVectors(lookFrom, head, e);
    camera.lookAt(curLook);
  } else {
    // 3D login screen: slow orbit around the hero with the tower behind
    const a = Math.sin(t * 0.18) * 0.75;
    const R = 5.2 + Math.sin(t * 0.11) * 0.6;
    camera.position.set(player.pos.x + Math.sin(a) * R, player.pos.y + 1.6 + Math.sin(t * 0.23) * 0.4, player.pos.z + Math.cos(a) * R);
    const off = window.innerWidth > 640 ? -1.1 : 0; // keep hero to the right of the login panel
    curLook.set(player.pos.x + Math.cos(a) * off, player.pos.y + (window.innerWidth > 640 ? 1.6 : 0.9), player.pos.z - Math.sin(a) * off);
    camera.lookAt(curLook);
    player.facing = a * 0.4;
  }
  scene.userData.sky.position.copy(camera.position);
  sun.position.copy(player.pos).addScaledVector(SUN_DIR, 500);
  sun.target.position.copy(player.pos);

  updateCars(dt);
  updateStars(t);
  towerGroup.userData.beacon.visible = Math.sin(t * 4) > 0;

  if (state === 'play') {
    hudT -= dt;
    if (hudT <= 0) {
      hudT = 0.15;
      $('hudSpeed').textContent = Math.round(speedH * 3.6);
      $('hudArea').textContent = areaName(player.pos.x, player.pos.z);
    }
    drawMini();
  }
  renderer.render(scene, camera);
  requestAnimationFrame(step);
}
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onResize);
requestAnimationFrame(step);
window.__gc = { player, camera, blocks, stars, get state() { return state; } };
