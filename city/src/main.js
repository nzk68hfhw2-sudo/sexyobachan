// GRAND CITY — open-world city runner (three.js)
import { applyShake, blast, damage, rectAt, setShake, shake, world } from './10_destroy.js';
import { _o, drive, driveCar, playerVsCars, toggleCar, updateCars } from './11_cars.js';
import { hitEntities } from './12_npc.js';
import { addChaos, updateChaos } from './13_chaos.js';
import { aimTarget } from './14_aim.js';
import { flyHeli, heli, heliSound } from './18_heli.js';
import { driveTank, rideH, tank } from './29_tank.js';
import { kiaiStep } from './36_fly.js';
import { perk } from './43_shop.js';
import { bridge } from './98_bridge.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { settings } from './settings/settings.ts';
import { onLang, tr } from './i18n/i18n.ts';
import { Animator, BONES, footLift } from './anim/anim.ts';
import { SEA_LIMIT, SWIM_Y, offLand, seaGround } from './world/sea.ts';
import { driveRide, ride, scare } from './54_rides.js';
import { renderFrame, resizeGfx } from './50_gfx.js';
import { gunLayer, stepSound, thud } from './gfx/feel.js';

export const $ = (id) => document.getElementById(id);
export const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
export const V3 = THREE.Vector3;

// =====================================================================
// LOADING — the gauge on the start screen
// Up to 40% belongs to the loader in the page (the program arriving: see vite.config.ts). From 40 to 70 the city is
// being built: the build runs this file and the numbered ones a slice at a time (the /*@slice*/ marks; vite.config.ts)
// and reports how far it is through window.__gcStep. The last 30 is the character model arriving.
// (Declared before anything else: the gauge is moved between slices, while the rest of this file is still to run.)
// =====================================================================
export let loaded = false, gateDone = false, state = 'gate';
let buildF = 0, arrived = 0, modelDone = false, booted = false;
let shownP = 40;
function showProgress() {
  if (loaded) { $('loadBar').style.width = '100%'; $('loadTxt').textContent = tr('準備OK！', 'Ready!'); return; }
  shownP = Math.max(shownP, Math.min(99, Math.round(40 + 30 * buildF + 30 * (modelDone ? 1 : arrived * 0.9)))); // (the model's last 10% is turning it into a mesh)
  $('loadBar').style.width = shownP + '%';
  // the label names what is still on its way over the network for as long as something is; after that, the building
  $('loadTxt').textContent = modelDone ? tr(`街を建設中… ${shownP}%`, `Building the city… ${shownP}%`) : tr(`キャラクターを読み込み中… ${shownP}%`, `Loading character… ${shownP}%`);
}
window.__gcStep = (i, n) => { buildF = Math.min(1, i / n); showProgress(); };
showProgress();

window.addEventListener('error', (e) => {
  const d = document.createElement('div'); d.id = 'err';
  d.textContent = tr('エラー: ', 'Error: ') + (e.message || e) + '\n' + (e.filename || '') + ':' + (e.lineno || '');
  document.body.appendChild(d);
});

// =====================================================================
// AUDIO — BGM loops, and every user gesture retries playback so it always sounds
// =====================================================================
function mkTrack(src, vol) {
  const a = new Audio(); a.src = src; a.loop = true; a.preload = 'auto'; a.baseVol = vol; a.volume = vol * settings.get().volBgm;
  a.setAttribute('playsinline', ''); a.setAttribute('webkit-playsinline', '');
  a.addEventListener('ended', () => { a.currentTime = 0; tryPlay(); }); // safety for browsers ignoring loop
  // The music stops only when the player switches it off. Anything else that pauses it (on phones the system does,
  // when a voice line starts speaking) is answered by starting it again — now, and a few more times in case the
  // system is still holding the speaker.
  a.addEventListener('pause', () => { if (a === bgm && bgmOn && !document.hidden && !msrc) for (const ms of [0, 150, 500, 1200, 2500]) setTimeout(tryPlay, ms); });
  return a;
}
const MUSIC = 'assets/bgm.mp3';
const TRACKS = { title: mkTrack('assets/title.mp3', 0.9), game: mkTrack(MUSIC, 0.6) };
let curTrack = 'title';
let bgm = TRACKS.title;
let bgmOn = true;
// The in-game track also plays through Web Audio once it has been downloaded and decoded: phones pause an <audio>
// element for a moment whenever the speech synthesiser starts a line (every achievement banner has one), and sound
// made with Web Audio is left alone. Until it is ready, or where it cannot be fetched, the <audio> element plays.
let mbuf = null, msrc = null, mgain = null, mAt = 0, mOff = 0, mAsked = false;
function loadMusic() {
  if (mAsked) return; mAsked = true;
  if (window.__gcBase !== undefined) return; // the one-script build runs where fetch is refused: the <audio> element plays there
  try {
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const oc = new OC(2, 1, 32000); // (32 kHz: a third less memory than the speaker's own rate)
    fetch(MUSIC).then((r) => { if (!r.ok) throw new Error(MUSIC + ' ' + r.status); return r.arrayBuffer(); })
      .then((b) => new Promise((ok, ng) => { const p = oc.decodeAudioData(b, ok, ng); if (p && p.catch) p.catch(ng); }))
      .then((b) => { mbuf = b; music(); }).catch(() => {});
  } catch (e) { /* the <audio> element keeps playing */ }
}
function musicStop() {
  if (!msrc) return;
  mOff = (mOff + actx.currentTime - mAt) % mbuf.duration;
  try { msrc.onended = null; msrc.stop(); msrc.disconnect(); } catch (e) { /* ignore */ }
  msrc = null;
  try { TRACKS.game.currentTime = mOff; } catch (e) { /* ignore */ }
}
// Moves the in-game track between the two ways of playing it, whichever is possible right now.
function music() {
  const want = bgmOn && !document.hidden && curTrack === 'game' && mbuf && actx && actx.state === 'running';
  if (!want) { musicStop(); return; }
  if (msrc) return;
  if (!mgain) { mgain = actx.createGain(); mgain.connect(actx.destination); }
  mgain.gain.value = TRACKS.game.baseVol * settings.get().volBgm;
  if (!TRACKS.game.paused) mOff = TRACKS.game.currentTime % mbuf.duration;
  msrc = actx.createBufferSource(); msrc.buffer = mbuf; msrc.loop = true; msrc.connect(mgain);
  msrc.start(0, mOff); mAt = actx.currentTime;
  TRACKS.game.pause();
}
export let actx = null;
// every sound effect goes through one gain node, so the 効果音 volume setting reaches all of them
let sfxGain = null;
export function sfxOut() { if (!sfxGain) { sfxGain = actx.createGain(); sfxGain.gain.value = settings.get().volSfx; sfxGain.connect(actx.destination); } return sfxGain; }
settings.onChange((st) => { for (const k in TRACKS) TRACKS[k].volume = TRACKS[k].baseVol * st.volBgm; if (sfxGain) sfxGain.gain.value = st.volSfx; if (mgain) mgain.gain.value = TRACKS.game.baseVol * st.volBgm; });
function ensureCtx() {
  try {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { actx = new AC(); actx.onstatechange = () => { music(); if (!msrc) tryPlay(); }; loadMusic(); } }
    if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
  } catch (e) { /* ignore */ }
}
function setTrack(n) {
  if (n !== curTrack) { musicStop(); TRACKS[curTrack].pause(); curTrack = n; bgm = TRACKS[n]; bgm.currentTime = 0; mOff = 0; }
  tryPlay();
}
export function bgmInfo() { return { on: bgmOn, paused: bgm.paused && !msrc, track: curTrack, time: msrc ? (mOff + actx.currentTime - mAt) % mbuf.duration : bgm.currentTime, web: !!msrc }; }
export function bgmEl() { return bgm; } // for the tests
export function tryPlay() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ignore */ }
  ensureCtx();
  if (!bgmOn) return;
  music();
  if (!msrc && bgm.paused) {
    const p = bgm.play();
    if (p && p.catch) p.catch(() => {});
  }
}
// any gesture anywhere (re)starts the music if it is not playing
['pointerdown', 'touchend', 'mousedown', 'click', 'keydown'].forEach((ev) =>
  window.addEventListener(ev, tryPlay, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { musicStop(); bgm.pause(); } else if (gateDone) tryPlay();
});
try { const p = bgm.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* autoplay attempt */ }

export function chime() {
  if (!actx) return;
  const t = actx.currentTime;
  [988, 1319, 1976].forEach((f, i) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    const s = t + i * 0.07;
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(0.22, s + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.4);
    o.connect(g); g.connect(sfxOut()); o.start(s); o.stop(s + 0.45);
  });
}
export function whoosh() {
  if (!actx) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(1400, t + 0.35);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  o.connect(g); g.connect(sfxOut()); o.start(t); o.stop(t + 0.55);
}

// =====================================================================
// RENDERER / SCENE
// =====================================================================
export const renderer = new THREE.WebGLRenderer({ antialias: !isTouch, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
$('app').appendChild(renderer.domElement);

export const scene = new THREE.Scene();
const HORIZON = new THREE.Color(0xf0a07e);
scene.fog = new THREE.FogExp2(HORIZON.getHex(), 0.00085);
export const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 4000);

// sky dome
{
  const g = new THREE.SphereGeometry(3000, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x1b2150) }, mid: { value: new THREE.Color(0x7a5a9a) }, bot: { value: HORIZON }, sun: { value: new V3(-0.7, 0.12, -0.7).normalize() }, moon: { value: new V3(0.35, 0.75, 0.3).normalize() }, night: { value: 0 } }, // night: 0…1, how much of the stars and the moon shows (51_sky.js)
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform vec3 sun; uniform vec3 moon; uniform float night; varying vec3 vP;
      void main(){ vec3 d = normalize(vP); float h = d.y; vec3 c = mix(bot, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.15, 0.6, h));
      if(h<0.0) c = mix(bot, vec3(0.35,0.25,0.3), smoothstep(0.0,-0.2,h));
      float s = max(dot(d, sun), 0.0); c += vec3(1.0,0.6,0.35)*pow(s, 60.0)*1.2 + vec3(1.0,0.5,0.3)*pow(s,6.0)*0.25 + vec3(1.0,0.92,0.75)*smoothstep(0.9993, 0.9996, s)*1.4;
      if (night > 0.01 && h > 0.0) { // stars: one in a few hundred cells of the dome holds one; the moon: a disc with a halo
        vec3 q = d * 100.0, id = floor(q), f = fract(q) - 0.5; float r = fract(sin(dot(id, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        c += vec3(0.9,0.95,1.0) * step(0.982, r) * smoothstep(0.3, 0.05, length(f)) * (0.5 + 0.5 * fract(r * 91.7)) * smoothstep(0.02, 0.3, h) * night;
        float m = max(dot(d, moon), 0.0); c += (vec3(0.93,0.95,1.0) * smoothstep(0.9990, 0.9993, m) + vec3(0.3,0.4,0.65) * pow(m, 48.0) * 0.45) * night; }
      gl_FragColor = vec4(c,1.0); }`,
  });
  const sky = new THREE.Mesh(g, m); sky.renderOrder = -1; sky.frustumCulled = false;
  scene.add(sky);
  scene.userData.sky = sky;
}
scene.add(new THREE.HemisphereLight(0xa9b8ee, 0x5a4540, 1.7));
export const sun = new THREE.DirectionalLight(0xffb98a, 2.6);
export const SUN_DIR = new V3(-0.7, 0.42, -0.58).normalize(); // where the light comes from; follows the time of day (24_time.js)
sun.castShadow = true;
sun.shadow.mapSize.set(isTouch ? 1024 : 2048, isTouch ? 1024 : 2048);
const SC = sun.shadow.camera; SC.left = -70; SC.right = 70; SC.top = 70; SC.bottom = -70; SC.near = 1; SC.far = 1200;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);

// =====================================================================
// RNG
// =====================================================================
let seed = 20261207;
export function rand() { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
export const pick = (a) => a[Math.floor(rand() * a.length)];
export const rr = (a, b) => a + (b - a) * rand();

// =====================================================================
// CITY LAYOUT
// =====================================================================
export const N = 21, BLOCK = 70, ROAD = 18, CELL = BLOCK + ROAD, SIZE = N * CELL + ROAD, HALF = SIZE / 2, C = (N - 1) / 2;
export const CURB = 0.25;
export const blockMin = (i) => -HALF + ROAD + i * CELL;
export const roadCenter = (k) => -HALF + ROAD / 2 + k * CELL;
export const blocks = [];
for (let i = 0; i < N; i++) {
  blocks.push([]);
  for (let j = 0; j < N; j++) {
    const r = Math.hypot(i - C, j - C);
    let kind = r < 0.5 ? 'plaza' : r <= 3.2 ? 'down' : r <= 6.5 ? 'mid' : r <= 9.3 ? 'res' : 'harbor';
    if (kind !== 'plaza' && kind !== 'harbor' && rand() < (kind === 'down' ? 0.05 : 0.1)) kind = 'park';
    blocks[i].push({ i, j, kind, r, rects: [] });
  }
}
// Districts: the same blocks, named by where they are. No random number is used here, so the layout
// (which hangs on one sequence of rand()) is exactly what it was before districts existed.
// east side of the residential ring = 高級街, north half of the outer ring = 工業地, the rest of it = 港.
for (const row of blocks) for (const b of row) b.dist = b.kind === 'res' && b.i - C > Math.abs(b.j - C) * 1.1 ? 'lux' : b.kind === 'harbor' && b.j < C ? 'ind' : b.kind;
const DIST_NAME = {
  plaza: ['セントラルプラザ', 'Central Plaza'], down: ['ダウンタウン', 'Downtown'], mid: ['ミッドタウン', 'Midtown'], res: ['住宅街', 'Residential'],
  harbor: ['ハーバー地区', 'Harbor'], park: ['公園', 'Park'], lux: ['サンセットヒルズ', 'Sunset Hills'], ind: ['工業地帯', 'Industrial Zone'],
};
function blockAt(x, z) {
  const lx = x + HALF - ROAD, lz = z + HALF - ROAD;
  const i = Math.floor(lx / CELL), j = Math.floor(lz / CELL);
  if (i < 0 || j < 0 || i >= N || j >= N) return null;
  const fx = lx - i * CELL, fz = lz - j * CELL;
  return { b: blocks[i][j], inside: fx < BLOCK && fz < BLOCK, fx, fz };
}
export function areaName(x, z) {
  const lx = x + HALF - ROAD / 2, lz = z + HALF - ROAD / 2;
  const i = Math.min(N - 1, Math.max(0, Math.floor(lx / CELL))), j = Math.min(N - 1, Math.max(0, Math.floor(lz / CELL)));
  return tr(...DIST_NAME[blocks[i][j].dist]);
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
export const MATS = {};
for (const t of FTYPES) {
  /*@slice*/
  const f = facade(t);
  MATS[t] = new THREE.MeshStandardMaterial({
    map: f.map, emissiveMap: f.emi, emissive: 0xffffff, emissiveIntensity: 1.15, vertexColors: true,
    roughness: t === 'glass' ? 0.35 : 0.85, metalness: t === 'glass' ? 0.35 : 0.0,
  });
}

// ---------- geometry accumulator ----------
export class Acc {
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
export const col = (h) => new THREE.Color(h);

// chunked accumulators for culling
const CH = 4, NCH = Math.ceil(N / CH);
const chunks = [];
for (let a = 0; a < NCH * NCH; a++) { const o = {}; for (const t of FTYPES) o[t] = new Acc(); chunks.push(o); }
const groundAcc = new Acc();

// instance collectors
const trees = [], lamps = [];
const SIDEWALK = col(0x8d8a86), PARK = col(0x4f8a3c), PLAZA = col(0xd8c7a8);

const DIST_TINT = { lux: [0xffffff, 0xfff6e0, 0xf6efe6, 0xffeecc, 0xf0f4ff], ind: [0xb0a8a0, 0x9a8f88, 0xc4a890, 0x8f9aa0] }; // 高級街 is white and cream, 工業地 is soot and rust
function tint(type, dist) {
  if (DIST_TINT[dist]) return col(pick(DIST_TINT[dist])).multiplyScalar(dist === 'lux' ? 1.5 : 1); // pick() uses one random number whatever the list; 高級街 is brighter than the wall texture alone allows
  const base = { glass: [0xffffff, 0xd8e6ff, 0xc8f0e8, 0xe8e0ff], office: [0xffffff, 0xf0e6d8, 0xdfe6ee, 0xe9dccb, 0xcfd6c9], brick: [0xffffff, 0xd9b8a8, 0xf0d0b0, 0xc9a090, 0xe8e0d8], ware: [0xffffff, 0xd0d8e0, 0xe0d0c0, 0xb8c4c8] }[type];
  return col(pick(base));
}

function addBuilding(b, x0, z0, x1, z1, h, type) {
  const ch = chunks[Math.floor(b.i / CH) * NCH + Math.floor(b.j / CH)];
  const acc = ch[type];
  const v0 = acc.p.length / 3;
  const c = tint(type, b.dist);
  const roof = c.clone().multiplyScalar(0.55);
  const base = CURB;
  let sb = 0, six = 0, siz = 0; // setback: the lower part's share of the height, and how far the upper part is inset
  if (h > 45 && (x1 - x0) > 14 && (z1 - z0) > 14 && rand() < 0.8) {
    // setback tower
    const h1 = h * rr(0.55, 0.75);
    acc.box(x0, base, z0, x1, base + h1, z1, c, roof);
    const ix = (x1 - x0) * rr(0.12, 0.22), iz = (z1 - z0) * rr(0.12, 0.22);
    acc.box(x0 + ix, base + h1, z0 + iz, x1 - ix, base + h, z1 - iz, c, roof);
    sb = h1 / h; six = ix; siz = iz;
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
  const hp = 10 + Math.cbrt((x1 - x0) * (z1 - z0) * h) * 2.2;
  b.rects.push({ x0, x1, z0, z1, h: base + h, base, acc, v0, v1: acc.p.length / 3, hp, max: hp, b, sb, ix: six, iz: siz });
}

for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
  if (j === 0 && i % 3 === 0) { /*@slice*/ }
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
    if (b.dist === 'lux') type = type === 'brick' ? 'office' : 'glass'; // 高級街: pale stone and glass instead of brick
    addBuilding(b, lx0, lz0, lx1, lz1, h, type);
  }
}

// landmark tower in the plaza
export const towerGroup = new THREE.Group();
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
  f.rotation.x = Math.PI / 2; f.position.y = CURB + 0.5; scene.add(f);
  const water = new THREE.Mesh(new THREE.CircleGeometry(15, 40), new THREE.MeshStandardMaterial({ color: 0x4f8fb8, roughness: 0.1, metalness: 0.3 }));
  water.rotation.x = -Math.PI / 2; water.position.y = CURB + 0.35; scene.add(water);
  scene.add(towerGroup);
  pb.rects.push({ x0: -11.5, x1: 11.5, z0: -11.5, z1: 11.5, h: 400, base: CURB, tower: true, hp: 1800, max: 1800, b: pb });
}

// build chunk meshes
/*@slice*/
for (const ch of chunks) for (const t of FTYPES) {
  const a = ch[t]; if (!a.p.length) continue;
  const m = new THREE.Mesh(a.geometry(), MATS[t]);
  m.castShadow = true; m.receiveShadow = true; scene.add(m);
  a.mesh = m; a.orig = m.geometry.attributes.position.array.slice(); a.ocol = m.geometry.attributes.color.array.slice();
}
/*@slice*/
{
  const gm = new THREE.Mesh(groundAcc.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  gm.receiveShadow = true; scene.add(gm);
  scene.userData.groundMat = gm.material;
  // asphalt slab
  const asphalt = new THREE.Mesh(new THREE.BoxGeometry(SIZE, 4, SIZE), new THREE.MeshStandardMaterial({ color: 0x4d4f58, roughness: 0.9 }));
  asphalt.position.y = -2; asphalt.receiveShadow = true; scene.add(asphalt);
  scene.userData.roadMat = asphalt.material; // the weather makes these two wet (51_sky.js)
  // sea
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshStandardMaterial({ color: 0x2d4f78, roughness: 0.15, metalness: 0.5 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -1.6; scene.add(sea);
  scene.userData.sea = sea; // ripples are added by 51_sky.js
  sea.renderOrder = 1; // after everything solid: the sheet lies under the whole city, and drawn last its hidden part costs nothing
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

// Street furniture is spread over a grid of chunks: one InstancedMesh is skipped or drawn as a whole, so a single
// citywide mesh drew every tree and lamp of the city in every frame (and every tree again for the shadow).
// With chunks, three.js skips the ones off screen and outside the shadow, and thin parts are hidden far away.
/*@slice*/
export const CHUNK = 160;
export const chunkFar = []; // { m, x, z, far }: mesh hidden when its chunk centre is further than `far` from the camera
export function chunkInstances(items, geo, mat, far, opts = {}) { // items: [{ x, z, matrix, color? }]
  const cells = new Map();
  for (const it of items) { const k = Math.floor(it.x / CHUNK) + ',' + Math.floor(it.z / CHUNK); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(it); }
  for (const list of cells.values()) {
    const m = new THREE.InstancedMesh(geo, mat, list.length); let sx = 0, sz = 0;
    list.forEach((it, k) => { m.setMatrixAt(k, it.matrix); if (it.color) m.setColorAt(k, it.color); sx += it.x; sz += it.z; it.m = m; it.k = k; }); // it.m / it.k: where this item ended up, for callers that move or hide single instances later
    m.computeBoundingSphere(); m.castShadow = !!opts.castShadow; m.receiveShadow = !!opts.receiveShadow; scene.add(m);
    if (far) chunkFar.push({ m, x: sx / list.length, z: sz / list.length, far });
  }
}
export function updateChunks() { for (const c of chunkFar) c.m.visible = Math.hypot(c.x - camera.position.x, c.z - camera.position.z) < c.far; }
// trees (instanced)
{
  const trunkG = new THREE.CylinderGeometry(0.14, 0.24, 2.6, 6); trunkG.translate(0, 1.3, 0);
  const crownG = new THREE.IcosahedronGeometry(1.9, 0); crownG.translate(0, 3.8, 0);
  const o = new THREE.Object3D();
  const items = trees.map(([x, z, s]) => { // same order and the same random numbers as when this was one mesh
    o.position.set(x, CURB, z); o.rotation.y = rand() * 6; o.scale.setScalar(s); o.updateMatrix();
    return { x, z, matrix: o.matrix.clone(), color: new THREE.Color().setHSL(rr(0.22, 0.33), rr(0.35, 0.55), rr(0.25, 0.38)) };
  });
  chunkInstances(items.map(({ x, z, matrix }) => ({ x, z, matrix })), trunkG, new THREE.MeshStandardMaterial({ color: 0x5a3e2b, roughness: 1 }), 420, { castShadow: true }); // a trunk is thinner than a pixel beyond this
  chunkInstances(items, crownG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), 0, { castShadow: true });
}
/*@slice*/
// street lamps
{
  const poleG = new THREE.CylinderGeometry(0.07, 0.1, 6, 5); poleG.translate(0, 3, 0);
  const headG = new THREE.BoxGeometry(0.5, 0.25, 0.5); headG.translate(0, 6.1, 0);
  const o = new THREE.Object3D();
  const items = lamps.map(([x, z]) => { o.position.set(x, CURB, z); o.updateMatrix(); return { x, z, matrix: o.matrix.clone() }; });
  chunkInstances(items, poleG, new THREE.MeshStandardMaterial({ color: 0x2a2c33, roughness: 0.6, metalness: 0.5 }), 380);
  chunkInstances(items, headG, new THREE.MeshBasicMaterial({ color: 0xffe2a8 }), 0);
}

/*@slice*/
// =====================================================================
// STARS (collectibles)
// =====================================================================
export const stars = [];
export let starMesh, starGot = 0;
export function setStarGot(v) { return (starGot = v); } // starGot is assigned from other files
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
        toast(tr(`★ スターをゲット！（${starGot}個め）`, `★ Star collected! (${starGot})`)); addChaos(200, null, true);
      }
    }
  }
  _o.scale.setScalar(1); // shared helper: cars reuse it next frame
  starMesh.instanceMatrix.needsUpdate = true;
}
export function updateStarHud() { $('stars').textContent = `★ ${starGot}`; }
let toastT = 0;
export function toast(m) { const e = $('toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 1800); }

// =====================================================================
// COLLISION
// =====================================================================
export function forRectsNear(x, z, fn) {
  const lx = x + HALF - ROAD, lz = z + HALF - ROAD;
  const i0 = Math.floor(lx / CELL), j0 = Math.floor(lz / CELL);
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
    if (i < 0 || j < 0 || i >= N || j >= N) continue;
    const rs = blocks[i][j].rects;
    for (let k = 0; k < rs.length; k++) fn(rs[k]);
  }
}
export function pushOut(p, rad) {
  forRectsNear(p.x, p.z, (r) => {
    if (p.y > r.h - 0.3) return; // on or above the roof
    let x0 = r.x0, x1 = r.x1, z0 = r.z0, z1 = r.z1;
    if (r.sb && p.y > r.base + (r.h - r.base) * r.sb - 0.3) { x0 += r.ix; x1 -= r.ix; z0 += r.iz; z1 -= r.iz; } // above the setback only the upper part is solid
    const cx = Math.max(x0, Math.min(p.x, x1)), cz = Math.max(z0, Math.min(p.z, z1));
    let dx = p.x - cx, dz = p.z - cz; const d2 = dx * dx + dz * dz;
    if (d2 > rad * rad) return;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + dx / d * rad; p.z = cz + dz / d * rad; }
    else { // inside: escape via nearest edge
      const e = [p.x - x0, x1 - p.x, p.z - z0, z1 - p.z], m = Math.min(...e);
      if (m === e[0]) p.x = x0 - rad; else if (m === e[1]) p.x = x1 + rad; else if (m === e[2]) p.z = z0 - rad; else p.z = z1 + rad;
    }
  });
}
export function solidAt(x, y, z, pad) {
  let hit = false;
  const lx = x + HALF - ROAD, lz = z + HALF - ROAD;
  const i = Math.floor(lx / CELL), j = Math.floor(lz / CELL);
  if (i < 0 || j < 0 || i >= N || j >= N) return false;
  const rs = blocks[i][j].rects;
  for (let k = 0; k < rs.length && !hit; k++) { const r = rs[k]; if (y < r.h + pad && x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad) hit = true; }
  return hit;
}
// the highest roof (or setback ledge) under x,z that is not above y0 — where something falling from y0 lands. -1: none
let roofHit = null;
export function roofUnder(x, z, y0) {
  roofHit = null;
  const i = Math.floor((x + HALF - ROAD) / CELL), j = Math.floor((z + HALF - ROAD) / CELL);
  if (i < 0 || j < 0 || i >= N || j >= N) return -1;
  const rs = blocks[i][j].rects; let best = -1;
  for (let k = 0; k < rs.length; k++) {
    const r = rs[k]; if (x <= r.x0 || x >= r.x1 || z <= r.z0 || z >= r.z1) continue;
    const top = !r.sb || (x > r.x0 + r.ix && x < r.x1 - r.ix && z > r.z0 + r.iz && z < r.z1 - r.iz) ? r.h : r.base + (r.h - r.base) * r.sb;
    if (top <= y0 + 0.05 && top > best) { best = top; roofHit = r; }
  }
  return best;
}
export function groundY(x, z) {
  if (offLand(x, z)) return player.indoor ? 0 : seaGround(x, z); // a room's floor (56_places.js), a pier's deck, or the depth a swimmer floats at
  const q = blockAt(x, z);
  if (!q || !q.inside) return 0;
  if ((q.b.kind === 'park') && q.fx > 4 && q.fx < BLOCK - 4 && q.fz > 4 && q.fz < BLOCK - 4) return CURB + 0.06;
  return CURB;
}
export function snapToRoad(x, z) {
  x = Math.max(-HALF + 3, Math.min(HALF - 3, x)); z = Math.max(-HALF + 3, Math.min(HALF - 3, z));
  const kx = Math.round((x + HALF - ROAD / 2) / CELL), kz = Math.round((z + HALF - ROAD / 2) / CELL);
  const rx = roadCenter(kx), rz = roadCenter(kz);
  if (Math.abs(x - rx) < Math.abs(z - rz)) x = rx; else z = rz;
  return [x, z];
}

// =====================================================================
// PLAYER: load GLB, auto-rig it, procedural run animation
// =====================================================================
export const player = { char: 'A', pos: new V3(0, CURB, 26), vel: new V3(), vy: 0, onGround: true, facing: 0, phase: 0, amp: 0, rig: null, group: new THREE.Group() };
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

// The two selectable characters are the same model: B wears different colours and is tuned differently (CHARS).
// Each has its own skeleton, so both can stand side by side on the select screen.
const CHARS = { A: { speed: 1, jump: 1 }, B: { speed: 1.15, jump: 0.9 } };
const rigs = { A: null, B: null };
function placeSlots() {
  // select screen = side by side, play = the chosen one at the origin
  const sel = state !== 'play';
  slotA.position.x = sel ? -1.5 : 0; slotB.position.x = sel ? 1.5 : 0;
  slotA.visible = sel || player.char === 'A'; slotB.visible = sel || player.char === 'B';
  player.rig = rigs[player.char];
}
// The skeleton follows the animator (src/anim/anim.ts): states blended by weight, steps tied to the distance covered.
const animator = new Animator(), _foot = new V3();
const CLIMB_T = 0.62; // seconds a ledge climb takes
function animatePlayer(dt, speed, airborne) {
  placeSlots();
  const R = player.rig; if (!R || !R.B) return;
  const B = R.B, play = state === 'play';
  player.hitT = Math.max(0, (player.hitT || 0) - dt);
  const pose = animator.update(dt, { speed, airborne, vy: player.vy, climb: player.climb ? player.climb.t / CLIMB_T : -1, enter: player.enterK >= 0 ? player.enterK : -1, hit: play ? player.hitT : 0, swimming: !!player.swim });
  for (const id in rigs) { // both skeletons take the pose: on the select screen the two stand next to each other
    const Q = rigs[id].B;
    for (let k = 0; k < BONES.length; k++) Q[BONES[k]].rotation.set(pose[k * 3], pose[k * 3 + 1], pose[k * 3 + 2]);
    Q.hips.position.y = Q.hips.userData.rest.y + pose[BONES.length * 3];
  }
  // foot grounding: a foot over a kerb or a roof's edge rests on it (the bones' positions are last frame's: close enough)
  if (play && !airborne && !player.climb && !player.swim) {
    for (const k of ['L', 'R']) {
      B['ft' + k].getWorldPosition(_foot);
      const rise = Math.max(groundY(_foot.x, _foot.z), roofUnder(_foot.x, _foot.z, player.pos.y + 0.4)) - player.pos.y;
      if (rise > 0.02) { const f = footLift(rise); B['th' + k].rotation.x += f.thigh; B['sh' + k].rotation.x += f.shin; }
    }
  }
}
export function animInfo() { return { state: animator.state, phase: animator.phase, weights: { ...animator.weights }, climb: !!player.climb, hitT: player.hitT || 0 }; }

// =====================================================================
// LOADING
// =====================================================================
// `part(f)` is told how much of the file has arrived (0…1). `approx` is its size in bytes, used when the server does
// not say (or says the size of a compressed copy).
const PLAYER_FILE_BYTES = 371536; // size of assets/player.glb.txt (tools/assets/make-player.mjs prints it)
// The model file stores its vertices packed (16-bit positions with the real size on the mesh's node, 8-bit normals).
// The rig below reads positions in metres, so this unpacks them into ordinary float attributes, node transform applied.
function plainGeometry(mesh) {
  mesh.updateWorldMatrix(true, false);
  const g = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) {
    const a = mesh.geometry.attributes[name]; if (!a) continue;
    const f = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent(i, c);
    g.setAttribute(name, new THREE.BufferAttribute(f, a.itemSize));
  }
  g.setIndex(mesh.geometry.index);
  g.applyMatrix4(mesh.matrixWorld); g.normalizeNormals();
  return g;
}
function loadB64(url, ok, fail, part, approx) {
  fetch(url).then((r) => {
    if (!r.ok) throw new Error(url + ' ' + r.status);
    if (!r.body || !r.body.getReader || typeof TextDecoder === 'undefined') return r.text();
    const len = +r.headers.get('content-length') || 0, total = len && !r.headers.get('content-encoding') ? len : approx;
    const rd = r.body.getReader(), dec = new TextDecoder(); let got = 0, text = '';
    const next = () => rd.read().then((x) => { if (x.done) return text + dec.decode(); got += x.value.length; text += dec.decode(x.value, { stream: true }); part(Math.min(1, got / total)); return next(); });
    return next();
  }).then((t) => {
    const bin = atob(t.trim()), u8 = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', ok, fail);
  }).catch(fail);
}
const part = (f) => { arrived = Math.max(arrived, Math.min(1, f)); showProgress(); }; // how much of the model is here
const slotA = new THREE.Group(), slotB = new THREE.Group();
player.group.add(slotA, slotB);
const B_TINT = 0x9fc4ff; // character B: the same clothes under a cool blue light
function setRigs(a, b, y) { rigs.A = a; rigs.B = b; a.mesh.position.y = b.mesh.position.y = y; slotA.add(a.mesh); slotB.add(b.mesh); player.rig = rigs[player.char]; onLoaded(); }
function fallbackRigs() { const a = fallbackModel(), b = fallbackModel(); b.mesh.material.color.setHex(B_TINT); setRigs(a, b, 0.9); }
loadB64('assets/player.glb.txt', (gltf) => {
  let src = null; gltf.scene.traverse((o) => { if (o.isMesh && !src) src = o; });
  try {
    src = { geometry: plainGeometry(src), material: src.material };
    const mat = src.material.clone(); mat.color.setHex(B_TINT);
    setRigs(autoRig(src), autoRig({ geometry: src.geometry.clone(), material: mat }), 0.952);
  } catch (e) { console.error(e); fallbackRigs(); }
}, (err) => { console.error(err); fallbackRigs(); }, part, PLAYER_FILE_BYTES);
// Ready = the model is in and every file of the game has run (boot.ts says so with the gc-ready event).
function onLoaded() { modelDone = true; finishLoading(); }
function finishLoading() {
  showProgress();
  if (!modelDone || !booted || loaded) return;
  loaded = true; showProgress(); $('gate').classList.remove('loading');
  const b = $('loginBtn'); b.disabled = false; b.textContent = tr('ログイン', 'Log in');
}
window.addEventListener('gc-ready', () => { booted = true; buildF = 1; $('gate').classList.remove('wait'); tapLabel(); finishLoading(); });

// gate → login
$('gate').addEventListener('click', () => {
  tryPlay();
  if (!booted) return; // the rest of the game is still being built: the gate says "じゅんび中…" until it is
  gateDone = true;
  $('gate').classList.add('hide');
  $('login').classList.remove('hide');
  state = 'login';
  try { const nm = localStorage.getItem('gc_name'); if (nm) $('pname').value = nm; } catch (e) { /* ignore */ }
});
// The gate is on screen before this code has arrived, and a tap in that gap did nothing: it shows "じゅんび中…" until the game is built.
function tapLabel() { $('tapTxt').textContent = booted ? tr('タップしてスタート', 'Tap to start') : tr('じゅんび中…', 'Getting ready…'); }
onLang(tapLabel);

// login -> character select -> play
let transT = 0, chosen = 'A';
const camFrom = new V3(), lookFrom = new V3();
$('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!loaded) return;
  tryPlay();
  const nm = ($('pname').value || '').trim() || tr('サバイバー', 'Survivor');
  try { localStorage.setItem('gc_name', nm); } catch (er) { /* ignore */ }
  $('hudName').textContent = nm;
  $('login').classList.add('hide');
  $('select').classList.remove('hide');
  document.activeElement && document.activeElement.blur && document.activeElement.blur();
  state = 'select'; whoosh();
  pickChar('A');
});
function pickChar(c) {
  chosen = c;
  document.querySelectorAll('#select .card').forEach((el) => el.classList.toggle('on', el.dataset.c === c));
}
document.querySelectorAll('#select .card').forEach((el) => el.addEventListener('click', () => { pickChar(el.dataset.c); whoosh(); }));
$('startBtn').addEventListener('click', () => {
  setTrack('game');
  $('select').classList.add('hide');
  $('hud').classList.remove('hide');
  if (isTouch) { $('joy').classList.remove('hide'); $('tbtns').classList.remove('hide'); $('help').classList.add('hide'); }
  player.char = chosen;
  camFrom.copy(camera.position); lookFrom.copy(curLook);
  state = 'play'; transT = 0;
  player.facing = Math.PI; camYaw = 0; camPitch = 0.28;
  buildWeaponBar(); equip(0);
  whoosh(); updateStarHud();
  toast(tr(`ようこそ、${$('hudName').textContent}！`, `Welcome, ${$('hudName').textContent}!`));
});

// =====================================================================
// INPUT
// =====================================================================
export const keys = {};
export const padIn = { x: 0, y: 0, lx: 0, ly: 0 }; // gamepad sticks: move (x, y) and look (lx, ly), each -1..1 (src/input/dom.ts)
export let camYaw = 0, camPitch = 0.28, camDist = 7, camDistCur = 7;
export function setCamYaw(v) { return (camYaw = v); } // camYaw is assigned from other files
export function setCamPitch(v) { return (camPitch = v); } // camPitch is assigned from other files
window.addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  keys[e.code] = true;
  if (state === 'play' && e.code === 'KeyE' && !e.repeat) toggleCar();
  if (state === 'play') { const dg = e.code.match(/^(?:Digit|Numpad)(\d)$/); if (dg) equip((+dg[1] + 9) % 10); if (e.code === 'KeyF' || e.code === 'KeyG') { if (!e.repeat || GUNS[weapon.i].auto) weapon.firing = true; } if (e.code === 'KeyR') equip(weapon.i + 1); if (e.code === 'KeyT') equip(weapon.i - 1); }
  if (state === 'play') {
    if (e.code === 'KeyM') toggleMap();
    if (e.code === 'Space') { jumpReq = true; e.preventDefault(); }
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; if (e.code === 'KeyF' || e.code === 'KeyG') weapon.firing = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
export let jumpReq = false, dashTouch = false;
export function setJumpReq(v) { return (jumpReq = v); } // jumpReq is assigned from other files
const joy = { id: null, x: 0, y: 0, cx: 0, cy: 0 };
export const joyOn = () => joy.id !== null; // a thumb is on the phone's stick
export const look = { id: null, x: 0, y: 0 };
const cvs = renderer.domElement;
cvs.addEventListener('contextmenu', (e) => e.preventDefault());
cvs.addEventListener('pointerdown', (e) => {
  if (state !== 'play') return;
  if (e.pointerType === 'mouse' && e.button === 0) { weapon.firing = true; return; }
  if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; try { cvs.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } }
});
cvs.addEventListener('pointermove', (e) => {
  if (e.pointerId !== look.id) return;
  const k = isTouch ? 0.006 : 0.005;
  drive.lastLook = clock.elapsedTime;
  const sv = settings.get(), ks = k * sv.sens;
  camYaw -= (e.clientX - look.x) * ks; camPitch = Math.max(-0.25, Math.min(1.2, camPitch + (e.clientY - look.y) * ks * (sv.invertY ? -1 : 1)));
  look.x = e.clientX; look.y = e.clientY;
});
const endLook = (e) => { if (e.pointerId === look.id) look.id = null; };
window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.button === 0) weapon.firing = false; });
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
$('tFire').addEventListener('pointerdown', (e) => { e.stopPropagation(); weapon.firing = true; });
$('tFire').addEventListener('pointerup', () => { weapon.firing = false; });
$('tFire').addEventListener('pointercancel', () => { weapon.firing = false; });
$('tJump').addEventListener('pointerdown', (e) => { e.stopPropagation(); jumpReq = true; keys.Space = true; });
$('tJump').addEventListener('pointerup', () => { keys.Space = false; });
$('tJump').addEventListener('pointercancel', () => { keys.Space = false; });
$('tDash').addEventListener('pointerdown', (e) => { e.stopPropagation(); dashTouch = !dashTouch; $('tDash').classList.toggle('on', dashTouch); });
// BGM is on at every start (it is not remembered when switched off); two buttons switch it: one on the start screen, one in the HUD.
function setBgm(on) {
  bgmOn = on; $('btnBgm').textContent = bgmOn ? 'BGM ON' : 'BGM OFF';
  const g = $('gateBgm'); g.textContent = bgmOn ? '♪ BGM ON（押すとオフ）' : '♪ BGM OFF（押すとオン）'; g.classList.toggle('off', !bgmOn); g.setAttribute('aria-pressed', String(bgmOn));
  if (bgmOn) tryPlay(); else { musicStop(); bgm.pause(); }
}
$('btnBgm').addEventListener('click', () => setBgm(!bgmOn));
$('gateBgm').addEventListener('click', (e) => { e.stopPropagation(); setBgm(!bgmOn); }); // (a tap anywhere else on the start screen starts the game)
$('sound').addEventListener('click', () => tryPlay());
setInterval(() => { if (gateDone && bgmOn && !document.hidden && bgm.paused && !msrc) tryPlay(); $('sound').classList.toggle('hide', !(gateDone && bgmOn && bgm.paused && !msrc)); }, 700); // (keeps the music going; the button shows only where the browser refuses)

// =====================================================================
// MAP (minimap + big map with warp)
// =====================================================================
/*@slice*/
export const MAPS = 1024, mapK = MAPS / SIZE;
export const mapCanvas = document.createElement('canvas'); mapCanvas.width = mapCanvas.height = MAPS;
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
export const miniMarks = []; // { x, z, c, on, near? } — drawn as diamonds, pinned to the rim when out of range (near: only shown when in range)
export const mapHooks = { mini: [], big: [], click: null }; // later files draw on both maps and take the big map's clicks (56_places.js)
let liteN = 0;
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
  if (!tank.ride) { const x = ((tank.x + HALF) * mapK - cx) * sc, y = ((tank.z + HALF) * mapK - cz) * sc; if (Math.abs(x) < W / 2 && Math.abs(y) < W / 2) { mg.fillStyle = '#7dff5a'; mg.strokeStyle = '#000'; mg.lineWidth = 3; mg.strokeRect(x - 7, y - 7, 14, 14); mg.fillRect(x - 7, y - 7, 14, 14); } }
  for (const m of miniMarks) if (m.on) { let x = ((m.x + HALF) * mapK - cx) * sc, y = ((m.z + HALF) * mapK - cz) * sc; const d = Math.hypot(x, y), R = W / 2 - 13; if (d > R) { if (m.near) continue; x *= R / d; y *= R / d; } mg.fillStyle = m.c; mg.strokeStyle = '#000'; mg.lineWidth = 3; mg.beginPath(); mg.moveTo(x, y - 12); mg.lineTo(x + 10, y); mg.lineTo(x, y + 12); mg.lineTo(x - 10, y); mg.closePath(); mg.stroke(); mg.fill(); }
  for (const f of mapHooks.mini) f(mg, (wx, wz) => [((wx + HALF) * mapK - cx) * sc, ((wz + HALF) * mapK - cz) * sc], W);
  mg.restore();
  // player arrow (pointing to facing direction relative to camera)
  mg.save(); mg.translate(W / 2, W / 2); mg.rotate(-(player.facing - camYaw) + Math.PI);
  mg.fillStyle = '#fff'; mg.strokeStyle = '#000'; mg.lineWidth = 3;
  mg.beginPath(); mg.moveTo(0, -16); mg.lineTo(11, 12); mg.lineTo(0, 6); mg.lineTo(-11, 12); mg.closePath(); mg.stroke(); mg.fill();
  mg.restore();
}
const big = $('bigCanvas'), bg = big.getContext('2d');
// the view of the big map: k = zoom (1 = the whole city), (cx, cy) = the canvas point shown in the middle
export const mapView = { k: 1, cx: 512, cy: 512 };
function setMapView(k, cx, cy) {
  k = Math.max(1, Math.min(5, k)); const h = 512 / k;
  mapView.k = k; mapView.cx = Math.max(h, Math.min(1024 - h, cx)); mapView.cy = Math.max(h, Math.min(1024 - h, cy));
}
export function zoomMap(f) { setMapView(mapView.k * f, mapView.cx, mapView.cy); drawBig(); }
function drawBig() {
  bg.setTransform(1, 0, 0, 1, 0, 0);
  bg.fillStyle = '#2d4f78'; bg.fillRect(0, 0, 1024, 1024);
  bg.setTransform(mapView.k, 0, 0, mapView.k, 512 - mapView.cx * mapView.k, 512 - mapView.cy * mapView.k);
  const pad = 40, S = 1024 - pad * 2;
  bg.drawImage(mapCanvas, pad, pad, S, S);
  const m = (v) => pad + (v + HALF) / SIZE * S;
  bg.fillStyle = '#ffd04a';
  for (const s of stars) if (!s.got) { bg.beginPath(); bg.arc(m(s.p.x), m(s.p.z), 7, 0, 7); bg.fill(); }
  bg.fillStyle = '#fff'; bg.strokeStyle = '#e33'; bg.lineWidth = 4;
  bg.beginPath(); bg.arc(m(player.pos.x), m(player.pos.z), 11, 0, 7); bg.fill(); bg.stroke();
  bg.font = 'bold 26px "GC Body",sans-serif'; bg.fillStyle = '#fff'; bg.textAlign = 'center';
  bg.fillText('YOU', m(player.pos.x), m(player.pos.z) - 18);
  for (const f of mapHooks.big) f(bg, m);
  bg.setTransform(1, 0, 0, 1, 0, 0);
}
function toggleMap(force) {
  const el = $('bigmap'); const show = force !== undefined ? force : el.classList.contains('hide');
  el.classList.toggle('hide', !show);
  if (show) { const S = 944, m = (v) => 40 + (v + HALF) / SIZE * S; setMapView(2.4, m(player.pos.x), m(player.pos.z)); drawBig(); } // it opens zoomed in on where you are
}
$('btnMap').addEventListener('click', () => toggleMap());
mini.addEventListener('click', () => toggleMap(true));
$('mapClose').addEventListener('click', () => toggleMap(false));
// the big map takes a tap (a place), a drag (move the view), two fingers or the wheel (zoom)
const mapPts = new Map(); let mapDrag = false, mapPinch = 0;
const mapAt = (e) => { const r = big.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, (e.clientY - r.top) / r.height * 1024, 1024 / r.width]; };
big.addEventListener('pointerdown', (e) => { mapPts.set(e.pointerId, [e.clientX, e.clientY]); if (mapPts.size === 1) mapDrag = false; else { mapDrag = true; mapPinch = 0; } try { big.setPointerCapture(e.pointerId); } catch (er) { /* not a live pointer */ } });
big.addEventListener('pointermove', (e) => {
  const p = mapPts.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p[0], dy = e.clientY - p[1], sc = mapAt(e)[2];
  if (mapPts.size === 1) {
    if (!mapDrag && Math.hypot(dx, dy) < 8) return; // still a tap
    mapDrag = true; setMapView(mapView.k, mapView.cx - dx * sc / mapView.k, mapView.cy - dy * sc / mapView.k);
  } else if (mapPts.size === 2) {
    p[0] = e.clientX; p[1] = e.clientY; const [a, b] = [...mapPts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (mapPinch > 0 && d > 0) setMapView(mapView.k * d / mapPinch, mapView.cx, mapView.cy);
    mapPinch = d; drawBig(); return;
  }
  p[0] = e.clientX; p[1] = e.clientY; drawBig();
});
const mapUp = (e) => {
  if (!mapPts.delete(e.pointerId)) return;
  if (e.type !== 'pointerup' || mapDrag || mapPts.size) return;
  const [u, v] = mapAt(e), U = (u - 512) / mapView.k + mapView.cx, V = (v - 512) / mapView.k + mapView.cy, pad = 40, S = 1024 - pad * 2;
  const x = (U - pad) / S * SIZE - HALF, z = (V - pad) / S * SIZE - HALF;
  if (mapHooks.click) { mapHooks.click(x, z); drawBig(); } // a destination, or fast travel from a station (56_places.js)
};
big.addEventListener('pointerup', mapUp); big.addEventListener('pointercancel', mapUp);
big.addEventListener('wheel', (e) => { e.preventDefault(); zoomMap(e.deltaY > 0 ? 1 / 1.25 : 1.25); }, { passive: false });
$('mapZoomIn').addEventListener('click', () => zoomMap(1.5)); $('mapZoomOut').addEventListener('click', () => zoomMap(1 / 1.5));
export function redrawMap() { if (!$('bigmap').classList.contains('hide')) drawBig(); }

// =====================================================================
// WEAPONS — ten guns here (later files add more to GUNS), all available from the start, infinite ammo
// =====================================================================
export const GUNS = [
  { n: 'ピストル', en: 'Pistol', rate: 0.2, auto: false, speed: 160, spread: 0.004, pel: 1, snd: [900, 0.12, 0.5], c: 0xffe27a, parts: [[.05, .07, .26, 0, .05, .1, 0], [.05, .13, .06, 0, -.04, .0, 1], [.035, .035, .1, 0, .03, .27, 0]], muz: .33 },
  { n: 'リボルバー', en: 'Revolver', rate: 0.42, auto: false, speed: 170, spread: 0.003, pel: 1, snd: [500, 0.2, 0.9], c: 0xffd070, parts: [[.045, .06, .3, 0, .06, .12, 2], [.06, .07, .08, 0, .05, .06, 1], [.05, .14, .06, 0, -.04, .0, 1], [.03, .03, .16, 0, .05, .36, 2]], muz: .46 },
  { n: 'サブマシンガン', en: 'Submachine gun', rate: 0.055, auto: true, speed: 150, spread: 0.03, pel: 1, snd: [1400, 0.07, 0.35], c: 0xffe27a, parts: [[.06, .1, .34, 0, .05, .12, 0], [.04, .2, .05, 0, -.12, .1, 1], [.05, .12, .06, 0, -.04, -.02, 1], [.03, .03, .14, 0, .06, .35, 2]], muz: .44 },
  { n: 'アサルトライフル', en: 'Assault rifle', rate: 0.09, auto: true, speed: 190, spread: 0.014, pel: 1, snd: [1000, 0.1, 0.55], c: 0xffd45a, parts: [[.06, .1, .55, 0, .05, .2, 0], [.05, .2, .06, 0, -.12, .18, 1], [.07, .13, .26, 0, .03, -.2, 1], [.03, .03, .3, 0, .07, .6, 2], [.04, .04, .12, 0, .13, .22, 2]], muz: .76 },
  { n: 'ショットガン', en: 'Shotgun', rate: 0.75, auto: false, speed: 130, spread: 0.07, pel: 9, snd: [380, 0.28, 1.0], c: 0xffc060, parts: [[.06, .08, .75, 0, .05, .3, 1], [.07, .06, .3, 0, -.03, .38, 0], [.07, .12, .22, 0, .0, -.2, 1], [.04, .04, .1, 0, .04, .78, 2]], muz: .84 },
  { n: 'スナイパー', en: 'Sniper rifle', rate: 1.1, auto: false, speed: 420, spread: 0.0005, pel: 1, snd: [300, 0.35, 1.0], c: 0xfff0b0, parts: [[.05, .08, 1.0, 0, .05, .35, 0], [.06, .12, .3, 0, .02, -.3, 1], [.05, .05, .3, 0, .13, .3, 2], [.025, .025, .28, 0, .07, 1.0, 2]], muz: 1.15 },
  { n: 'ミニガン', en: 'Minigun', rate: 0.03, auto: true, speed: 170, spread: 0.05, pel: 1, snd: [1100, 0.06, 0.4], c: 0xffb040, parts: [[.1, .12, .3, 0, .05, .0, 1], [.025, .025, .6, .04, .09, .4, 2], [.025, .025, .6, -.04, .09, .4, 2], [.025, .025, .6, 0, .02, .4, 2], [.07, .07, .05, 0, .05, .7, 0]], muz: .72 },
  { n: 'ロケットランチャー', en: 'Rocket launcher', rate: 1.3, auto: false, speed: 60, spread: 0, pel: 1, rocket: true, snd: [200, 0.4, 1.0], c: 0xff7a30, parts: [[.12, .12, .9, 0, .08, .15, 0], [.16, .16, .1, 0, .08, .62, 1], [.05, .1, .08, 0, -.02, .05, 1]], muz: .72 },
  { n: 'レーザーガン', en: 'Laser gun', rate: 0.13, auto: true, speed: 260, spread: 0.004, pel: 1, laser: true, snd: [1800, 0.15, 0.0], c: 0x40e8ff, parts: [[.06, .09, .4, 0, .05, .15, 3], [.04, .04, .22, 0, .05, .42, 4], [.05, .12, .06, 0, -.04, .0, 1]], muz: .55 },
  { n: 'プラズマキャノン', en: 'Plasma cannon', rate: 0.55, auto: false, speed: 80, spread: 0.01, pel: 1, plasma: true, snd: [260, 0.3, 0.0], c: 0xb050ff, parts: [[.1, .1, .5, 0, .06, .15, 3], [.14, .14, .12, 0, .06, .5, 4], [.05, .12, .06, 0, -.05, .0, 1]], muz: .62 },
];
export const GCOL = [new THREE.MeshStandardMaterial({ color: 0x2a2d34, roughness: 0.45, metalness: 0.7 }), new THREE.MeshStandardMaterial({ color: 0x5a3b26, roughness: 0.8 }), new THREE.MeshStandardMaterial({ color: 0x8e949e, roughness: 0.3, metalness: 0.9 }), new THREE.MeshStandardMaterial({ color: 0x3a3f4d, roughness: 0.3, metalness: 0.6 }), new THREE.MeshBasicMaterial({ color: 0x9ff8ff })];
GUNS.forEach((g) => {
  const grp = new THREE.Group();
  for (const [sx, sy, sz, x, y, z, ci] of g.parts) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), g.plasma && ci === 4 ? new THREE.MeshBasicMaterial({ color: 0xd890ff }) : GCOL[ci]);
    m.position.set(x, y, z); m.castShadow = true; grp.add(m);
  }
  const mz = new THREE.Object3D(); mz.position.set(0, 0.06, g.muz); grp.add(mz);
  g.mesh = grp; g.muzzle = mz;
});
[2, 5, 1.2, 2.2, 1.6, 16, 1.4, 70, 2.6, 28].forEach((d, k) => { GUNS[k].dmg = d; });
GUNS[7].splash = 11; GUNS[9].splash = 6;
// how hard each gun kicks the camera (radians; it settles back by itself), and what its sound has on top of the plain shot (gfx/feel.js)
[0.012, 0.028, 0.006, 0.009, 0.045, 0.06, 0.004, 0.05, 0.003, 0.02].forEach((k, i) => { GUNS[i].kick = k; });
['', 'tail', '', '', 'pump', 'tail', '', 'whoosh', 'zap', 'zap'].forEach((l, i) => { GUNS[i].lay = l; });
export const weapon = { i: 0, cd: 0, kick: 0, firing: false, holder: new THREE.Group() };
player.group.add(weapon.holder);
weapon.holder.position.set(0.28, 1.02, 0.32);
// muzzle flash: a bright core, a tongue along the barrel and a cross of thin spikes; turned to a new angle at every shot
const flashGeo = new THREE.SphereGeometry(0.12, 6, 4);
{
  const p = flashGeo.attributes.position, c = p.count; // pull the sphere's points out into spikes: forward (z) most, sideways in a cross
  for (let k = 0; k < c; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), ax = Math.abs(x), ay = Math.abs(y); const s = z > 0.06 ? 3.6 : ax > 0.1 || ay > 0.1 ? 2.4 : 1; p.setXYZ(k, x * (ax > 0.1 ? s : 1), y * (ay > 0.1 ? s : 1), z * (z > 0.06 ? s : 1)); }
}
export const flash = new THREE.Mesh(flashGeo, new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
flash.visible = false; scene.add(flash);
let recoil = 0; // the camera's kick from the last shots, radians upward; dies away in a fraction of a second
export function addRecoil(v) { recoil = Math.min(0.09, recoil + v); }
export let flashT = 0;
export function setFlashT(v) { return (flashT = v); } // flashT is assigned from other files
/** a gun's name in the current language (guns added by later files may carry only the Japanese name) */
export const gunName = (g) => (g.en ? tr(g.n, g.en) : g.n);
export function equip(k) {
  k = (k + GUNS.length) % GUNS.length;
  weapon.holder.remove(...weapon.holder.children);
  weapon.i = k; weapon.holder.add(GUNS[k].mesh); weapon.cd = 0.15;
  document.querySelectorAll('#weapons button').forEach((b, q) => b.classList.toggle('on', q === k));
  const wc = $('wCur'); if (wc) { wc.textContent = `${k + 1}. ${gunName(GUNS[k])}`; $('weapons').classList.remove('open'); }
  if (state === 'play') toast(`${k < 10 ? (k + 1) % 10 : '★'}: ${gunName(GUNS[k])}`);
}
function buildWeaponBar() {
  const el = $('weapons'); if (el.childElementCount) return;
  GUNS.forEach((g, k) => {
    const b = document.createElement('button'); b.innerHTML = `<i>${k < 10 ? (k + 1) % 10 : '★'}</i>${gunName(g)}`;
    b.addEventListener('pointerdown', (e) => { e.stopPropagation(); equip(k); });
    el.appendChild(b);
  });
}
// projectiles + impact sparks
export const PJ = [], SP = [];
const pjGeo = new THREE.BoxGeometry(1, 1, 1), spGeo = new THREE.IcosahedronGeometry(1, 0);
function mkMat(c) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }); }
for (let k = 0; k < 90; k++) { const m = new THREE.Mesh(pjGeo, mkMat(0xffe27a)); m.visible = false; scene.add(m); PJ.push({ m, v: new V3(), life: 0, type: '' }); }
for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(spGeo, mkMat(0xffc860)); m.visible = false; scene.add(m); SP.push({ m, life: 0, max: 0.3, r: 1 }); }
export function spark(p, r, c, life) { const s = SP.find((x) => x.life <= 0); if (!s) return; s.m.position.copy(p); s.m.material.color.setHex(c); s.life = s.max = life || 0.25; s.r = r; s.m.visible = true; }
export let noiseBuf = null;
export function setNoiseBuf(v) { return (noiseBuf = v); } // noiseBuf is assigned from other files
let lastShotSnd = 0;
export function gunSound(g) {
  if (!actx) return;
  const t = actx.currentTime, [f0, d, nz] = g.snd;
  if (t - lastShotSnd < 0.045) return; lastShotSnd = t; // the fastest guns fire more often than the ear can tell apart: every shot does not need its own voices
  const f = f0 * (0.95 + Math.random() * 0.1); // no two shots quite alike
  if (g.lay) gunLayer(actx, sfxOut(), g.lay, f);
  if (!noiseBuf) { noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.6, actx.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const gn = actx.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.5, t + 0.005); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); gn.connect(sfxOut());
  if (nz > 0) { const n = actx.createBufferSource(); n.buffer = noiseBuf; const fl = actx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(f * 4, t); fl.frequency.exponentialRampToValueAtTime(f, t + d); const ng = actx.createGain(); ng.gain.value = nz; n.connect(fl); fl.connect(ng); ng.connect(gn); n.start(t); n.stop(t + d + 0.05); }
  const o = actx.createOscillator(); o.type = g.laser ? 'sawtooth' : g.plasma ? 'square' : 'sine';
  o.frequency.setValueAtTime(g.laser ? f : f * 0.4, t); o.frequency.exponentialRampToValueAtTime(g.laser ? f * 0.25 : 40, t + d);
  const og = actx.createGain(); og.gain.value = g.laser || g.plasma ? 0.5 : 0.8; o.connect(og); og.connect(gn); o.start(t); o.stop(t + d + 0.05);
}
const _mz = new V3(), _tg = new V3(), _dir = new V3();
function fire() {
  const g = GUNS[weapon.i];
  weapon.cd = g.rate; weapon.kick = 1;
  g.muzzle.getWorldPosition(_mz);
  if (g.shoot) { aimTarget(_tg); _dir.copy(_tg).sub(_mz).normalize(); g.shoot(_mz, _dir); addRecoil(g.kick || 0.015); gunSound(g); return; }
  aimTarget(_tg);
  for (let q = 0; q < g.pel; q++) {
    const p = PJ.find((x) => x.life <= 0); if (!p) break;
    _dir.copy(_tg).sub(_mz).normalize();
    _dir.x += (Math.random() - 0.5) * g.spread * 2; _dir.y += (Math.random() - 0.5) * g.spread * 2; _dir.z += (Math.random() - 0.5) * g.spread * 2; _dir.normalize();
    p.m.position.copy(_mz); p.v.copy(_dir).multiplyScalar(g.speed); p.life = 2.2; p.g = g; p.m.visible = true;
    p.m.material.color.setHex(g.c);
    const L = g.rocket ? 0.7 : g.plasma ? 0.5 : g.laser ? 2.2 : 1.2, W = g.rocket ? 0.22 : g.plasma ? 0.5 : g.laser ? 0.07 : 0.045;
    p.m.scale.set(W, W, L); p.m.lookAt(_mz.x + _dir.x, _mz.y + _dir.y, _mz.z + _dir.z);
  }
  flash.position.copy(_mz); flash.lookAt(_tg); flash.rotateZ(Math.random() * 6.283); flash.scale.setScalar((g.rocket ? 2.2 : g.pel > 1 ? 1.8 : 1) * (0.85 + Math.random() * 0.4)); flash.material.color.setHex(g.laser ? 0x70f0ff : g.plasma ? 0xc080ff : 0xffe9a0); flash.visible = true; flashT = 0.05;
  addRecoil(g.kick || 0.015); if (g.kick > 0.04) setShake(Math.max(shake, 0.12));
  gunSound(g);
}
function updateWeapons(dt) {
  weapon.cd -= dt; weapon.kick = Math.max(0, weapon.kick - dt * 9);
  weapon.holder.position.z = 0.32 - weapon.kick * 0.07; weapon.holder.rotation.x = -weapon.kick * 0.12;
  if (flashT > 0) { flashT -= dt; if (flashT <= 0) flash.visible = false; }
  if (state === 'play' && weapon.firing && weapon.cd <= 0 && !tank.ride) { // (the helicopter's door is open: you can shoot from it)
    if (!GUNS[weapon.i].auto) weapon.firing = false;
    fire(); scare(player.pos.x, player.pos.z, 24);
    player.facing += Math.atan2(Math.sin(camYaw + Math.PI - player.facing), Math.cos(camYaw + Math.PI - player.facing)) * 0.5;
  }
  for (const p of PJ) {
    if (p.life <= 0) continue;
    p.life -= dt;
    const steps = Math.ceil(p.v.length() * dt / 1.5), sdt = dt / steps; let dead = p.life <= 0;
    for (let k = 0; k < steps && !dead; k++) {
      p.m.position.addScaledVector(p.v, sdt);
      const q = p.m.position;
      const hr = q.y < 0.15 ? null : rectAt(q.x, q.y, q.z, 0);
      if (q.y < 0.15 || hr || hitEntities(q, p.g, p.v)) {
        dead = true;
        if (hr && p.g.dmg) damage(hr, p.g.dmg);
        if (p.g.onHit) p.g.onHit(q);
        if (p.g.splash) { spark(q, p.g.splash * 0.45, p.g.rocket ? 0xff9a40 : p.g.c, 0.45); spark(q, p.g.splash * 0.25, 0xffe9a0, 0.3); blast(q.x, q.y, q.z, p.g.splash, p.g.dmg); }
        else spark(q, 0.6, p.g.c, 0.25);
      }
    }
    if (dead) { p.life = 0; p.m.visible = false; }
  }
  for (const s of SP) {
    if (s.life <= 0) continue; s.life -= dt;
    const u = 1 - Math.max(0, s.life) / s.max; s.m.scale.setScalar(s.r * (0.3 + u)); s.m.material.opacity = 0.95 * (1 - u);
    if (s.life <= 0) s.m.visible = false;
  }
}

// =====================================================================
// LOOP
// =====================================================================
export const clock = new THREE.Clock();
let stepD = 0;
/** the player came down hard (k: 0…1): a thud, a ring of dust, a jolt */
function landed(k) {
  if (actx) thud(actx, sfxOut(), k);
  setShake(Math.max(shake, 0.12 + 0.3 * k));
  for (let a = 0; a < 4; a++) { tmp.set(player.pos.x + Math.sin(a * 1.571 + 0.6) * 0.55, player.pos.y + 0.15, player.pos.z + Math.cos(a * 1.571 + 0.6) * 0.55); spark(tmp, 0.5 + 0.5 * k, 0x8a8078, 0.35); }
}
// the camera while driving: it looks a little ahead of the vehicle, and the view widens with speed
const lead = new V3(), prevPos = new V3(0, CURB, 26); let fovCur = 60;
const curLook = new V3(0, 1.5, 26);
const tmp = new V3(), tmp2 = new V3();
let hudT = 0;
export function step() {
  if (bridge.paused) { heliSound(0); clock.elapsedTime -= clock.getDelta(); renderFrame(0); requestAnimationFrame(step); return; } // paused: the picture stays, time does not move
  const dt = Math.min(0.05, clock.getDelta());
  bridge.simSec += dt; // simulated seconds: slower than real time when the frame rate drops under 20
  const pf0 = performance.now();
  const t = clock.elapsedTime;
  let speedH = 0, airborne = false;

  if (state === 'play') {
    // input
    let ix = 0, iz = 0;
    if (keys.KeyW || keys.ArrowUp) iz += 1;
    if (keys.KeyS || keys.ArrowDown) iz -= 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    if (keys.KeyQ) camYaw += dt * 2; if (keys.KeyC) camYaw -= dt * 2;
    if (joy.id !== null || joy.x || joy.y) { ix += joy.x; iz -= joy.y; }
    if (padIn.x || padIn.y) { ix += padIn.x; iz -= padIn.y; }
    if (padIn.lx || padIn.ly) { const sv = settings.get(); camYaw -= padIn.lx * dt * 2.8 * sv.sens; camPitch = Math.max(-0.25, Math.min(1.2, camPitch + padIn.ly * dt * 1.7 * sv.sens * (sv.invertY ? -1 : 1))); }
    const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
    const dash = keys.ShiftLeft || keys.ShiftRight || dashTouch;
    const maxV = (dash ? 14 : 7) * perk.spd * CHARS[player.char].speed * (player.swim ? 0.42 : 1);
    if (heli.ride || tank.ride || drive.car || ride.v) { player.roof = null; player.swim = false; }
    if (heli.ride) { flyHeli(dt, ix, iz, dash); speedH = heli.sp; } else if (tank.ride) { driveTank(dt, ix, iz, dash); speedH = Math.abs(tank.v); } else if (drive.car) { driveCar(dt, ix, iz, dash); speedH = Math.abs(drive.v); } else if (ride.v) { driveRide(dt, ix, iz, dash); speedH = ride.v ? Math.abs(ride.v.v) : 0; } else {
    if (player.vy > (player.vyEnd || 0) + 9.9) player.hitT = 0.7; // something threw the player (a jump is 9 to 11 from standing, and is not counted: see below)
    if (player.climb) { // pulling up onto a ledge: up first, then over
      const c = player.climb; c.t += dt; const k = Math.min(1, c.t / CLIMB_T), up = Math.min(1, k / 0.68), ov = Math.max(0, (k - 0.5) / 0.5), sm = (v) => v * v * (3 - 2 * v);
      player.pos.set(c.x0 + (c.x1 - c.x0) * sm(ov), c.y0 + (c.y1 - c.y0) * sm(up), c.z0 + (c.z1 - c.z0) * sm(ov)); player.vel.set(0, 0, 0); player.vy = 0; jumpReq = false; speedH = 0; airborne = false;
      if (k >= 1 || (c.r && c.r.dead)) { player.climb = null; player.onGround = !(c.r && c.r.dead); }
    } else {
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    const tx = (fx * iz + rx * ix) * maxV, tz = (fz * iz + rz * ix) * maxV;
    const acc = player.onGround ? 12 : 4;
    player.vel.x += (tx - player.vel.x) * Math.min(1, dt * acc);
    player.vel.z += (tz - player.vel.z) * Math.min(1, dt * acc);
    if (jumpReq && player.onGround && !player.swim) { player.vy = (dash ? 11 : 9) * CHARS[player.char].jump; player.onGround = false; player.vyEnd = player.vy; }
    jumpReq = false;
    player.vy -= world.grav * dt;
    kiaiStep(dt);
    const py0 = player.pos.y;
    player.pos.x += player.vel.x * dt; player.pos.z += player.vel.z * dt; player.pos.y += player.vy * dt;
    const roofRaw = roofUnder(player.pos.x, player.pos.z, py0), roofR = roofHit, roof = roofRaw < 0 ? -99 : roofRaw; // roofs are solid from above (no roof here: nothing to stand on, so the sea can be deeper than -1)
    if (player.pos.y < roof) player.pos.y = roof;
    pushOut(player.pos, 0.42);
    playerVsCars();
    if (!player.indoor) { player.pos.x = Math.max(-SEA_LIMIT, Math.min(SEA_LIMIT, player.pos.x)); player.pos.z = Math.max(-SEA_LIMIT, Math.min(SEA_LIMIT, player.pos.z)); } // the land ends at ±HALF: beyond it are the piers and the sea
    const gy = Math.max(groundY(player.pos.x, player.pos.z), roof), wasAir = !player.onGround, vyIn = player.vy;
    if (player.pos.y <= gy) { player.pos.y = gy; player.vy = 0; player.onGround = true; }
    else if (player.pos.y - gy > 0.3) player.onGround = false;
    else if (player.vy <= 0) { player.pos.y = gy; player.vy = 0; player.onGround = true; }
    airborne = !player.onGround;
    player.swim = player.onGround && player.pos.y <= SWIM_Y + 0.05 && offLand(player.pos.x, player.pos.z); // floating: head out of the water
    if (wasAir && player.onGround && vyIn < -9 && !player.swim) landed(Math.min(1, (-vyIn - 9) / 22)); // a real drop, not a step off the kerb
    if (player.swim) player.pos.y = SWIM_Y + Math.sin(t * 2.1) * 0.06;
    player.roof = player.onGround && roof > 1 ? roofR : null;
    speedH = Math.hypot(player.vel.x, player.vel.z);
    if (player.onGround && !player.swim && speedH > 2) { // footsteps: one per stride, quicker and louder at a run; a sprint kicks up a little dust
      stepD += speedH * dt;
      if (stepD > (speedH > 9 ? 2.5 : 1.55)) { stepD = 0; if (actx) stepSound(actx, sfxOut(), speedH > 9); if (speedH > 11) { tmp.set(player.pos.x, player.pos.y + 0.12, player.pos.z); spark(tmp, 0.38, 0x8a8078, 0.28); } }
    }
    // ledge grab: in the air, pushing toward a wall whose top is within reach → climb onto it
    if (airborne && il > 0.3 && player.vy < 7) {
      const tl = Math.hypot(tx, tz) || 1, px = player.pos.x + tx / tl * 0.95, pz = player.pos.z + tz / tl * 0.95, top = roofUnder(px, pz, player.pos.y + 2.3);
      if (top > player.pos.y + 0.35 && roofHit && !roofHit.dead && roofUnder(player.pos.x, player.pos.z, player.pos.y + 2.3) < top - 0.1) {
        player.climb = { t: 0, x0: player.pos.x, y0: player.pos.y, z0: player.pos.z, x1: px, y1: top, z1: pz, r: roofHit }; player.facing = Math.atan2(tx, tz); world.climbs = (world.climbs || 0) + 1;
      }
    }
    }
    if (speedH > 0.3) {
      const tgt = Math.atan2(player.vel.x, player.vel.z);
      let d = tgt - player.facing; d = Math.atan2(Math.sin(d), Math.cos(d));
      player.facing += d * Math.min(1, dt * 12);
    }
    } // on foot
  } else {
    player.pos.y = CURB; player.roof = null;
  }
  player.vyEnd = player.vy;
  player.enterT = Math.max(0, (player.enterT || 0) - dt); player.enterK = player.enterT > 0 ? 1 - player.enterT / 0.45 : -1; // getting into / onto a vehicle
  player.group.position.copy(player.pos);
  player.group.rotation.y = player.facing;
  animatePlayer(dt, ride.v ? 0 : speedH, airborne); // on a bike or a boat the legs stay still

  // camera
  const head = tmp.set(player.pos.x, player.pos.y + (drive.car || ride.v ? 0.9 : 1.55) + rideH(), player.pos.z);
  if (state === 'play') {
    const cp = Math.cos(camPitch);
    const dir = tmp2.set(Math.sin(camYaw) * cp, Math.sin(camPitch), Math.cos(camYaw) * cp);
    // pull camera in front of buildings
    const camD = drive.car || heli.ride || tank.ride ? camDist * 1.9 : ride.v ? camDist * (ride.v.kind === 'boat' ? 2.1 : 1.45) : camDist;
    let maxD = camD;
    for (let k = 1; k <= 24; k++) {
      const d = (k / 24) * camD;
      if (solidAt(head.x + dir.x * d, head.y + dir.y * d, head.z + dir.z * d, 0.35)) { maxD = Math.max(1.2, d - 0.6); break; }
    }
    camDistCur += (maxD - camDistCur) * Math.min(1, dt * (maxD < camDistCur ? 20 : 3));
    const want = new V3(head.x + dir.x * camDistCur, Math.max(0.5, head.y + dir.y * camDistCur), head.z + dir.z * camDistCur);
    transT = Math.min(1, transT + dt / 1.4);
    const e = transT * transT * (3 - 2 * transT);
    camera.position.lerpVectors(camFrom, want, e);
    curLook.lerpVectors(lookFrom, head, e);
    // on wheels (or tracks) the view leads the vehicle by up to 5 m in the direction it is travelling, eased so a bump does not jerk it
    const onWheels = drive.car || tank.ride || (ride.v && ride.v.kind !== 'boat');
    if (onWheels && dt > 0) { tmp2.set(player.pos.x - prevPos.x, 0, player.pos.z - prevPos.z).multiplyScalar(0.13 / dt); if (tmp2.lengthSq() > 25) tmp2.setLength(5); } else tmp2.set(0, 0, 0);
    lead.lerp(tmp2, Math.min(1, dt * 2.2)); curLook.add(lead);
    camera.lookAt(curLook);
    if (recoil > 1e-4) { camera.rotateX(recoil); recoil *= Math.pow(0.0004, dt); }
    // field of view: wider at speed in a vehicle, a touch wider at a sprint
    const fovTo = 60 + (onWheels || heli.ride || ride.v ? Math.min(1, speedH / 50) * 13 : speedH > 11 ? 4 : 0);
    fovCur += (fovTo - fovCur) * Math.min(1, dt * 2.5);
    if (Math.abs(fovCur - camera.fov) > 0.05) { camera.fov = fovCur; camera.updateProjectionMatrix(); }
    applyShake(dt);
  } else {
    // 3D login screen: slow orbit around the hero with the tower behind
    const a = Math.sin(t * 0.18) * 0.75;
    const R = 5.2 + Math.sin(t * 0.11) * 0.6;
    camera.position.set(player.pos.x + Math.sin(a) * R, player.pos.y + 1.6 + Math.sin(t * 0.23) * 0.4, player.pos.z + Math.cos(a) * R);
    const sel = state === 'select';
    const off = sel ? 0 : (window.innerWidth > 640 ? -1.1 : 0); // keep hero to the right of the login panel
    curLook.set(player.pos.x + Math.cos(a) * off, player.pos.y + (sel ? 1.1 : window.innerWidth > 640 ? 1.6 : 0.9), player.pos.z - Math.sin(a) * off);
    if (sel) camera.position.set(player.pos.x + Math.sin(a * 0.3) * 6.5, player.pos.y + 1.6, player.pos.z + Math.cos(a * 0.3) * 6.5);
    camera.lookAt(curLook);
    player.facing = state === 'select' ? 0 : a * 0.4;
  }
  prevPos.copy(player.pos);
  scene.userData.sky.position.copy(camera.position);
  sun.position.copy(player.pos).addScaledVector(SUN_DIR, 500);
  sun.target.position.copy(player.pos);

  updateCars(dt);
  updateWeapons(dt);
  updateChaos(dt, t);
  updateStars(t);
  towerGroup.userData.beacon.visible = Math.sin(t * 4) > 0;

  if (state === 'play') {
    hudT -= dt;
    if (hudT <= 0) {
      hudT = 0.15;
      $('hudSpeed').textContent = Math.round(speedH * 3.6);
      $('hudArea').textContent = areaName(player.pos.x, player.pos.z);
    }
    if (!isTouch || (liteN & 3) === 0) drawMini(); // phones redraw the minimap every 4th frame
  }
  // phones: the shadow map is redrawn every 3rd frame (it is a second drawing of the whole city)
  if (isTouch) { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = liteN % 3 === 0; }
  liteN++;
  const pf1 = performance.now();
  renderFrame(dt);
  const pf = bridge.perf; pf.frames++; pf.updMs += pf1 - pf0; pf.renMs += performance.now() - pf1; // totals for the benchmark (tools/bench)
  requestAnimationFrame(step);
}
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (booted) resizeGfx(); // (50_gfx.js has not run yet while the city is being built; it reads the size when it does)
}
window.addEventListener('resize', onResize);
