// A resident as a 3D clay figure: builds itself from resident data, rebuilds only what
// changed, blinks, changes expression and plays stop-motion style animations.
import * as THREE from '../../three.js';
import { clayMaterial } from '../clay.js';
import { headGeometry, headBottom, shapeOf, FACE_W, FACE_H } from './head.js';
import { paintFace, NEUTRAL } from './face.js';
import { buildHair } from './hair.js';
import { buildSkinParts, buildGlasses } from './parts3d.js';
import { buildBody, skinInto, bodyDims } from './body.js';
import { lerp, clamp } from '../../core/rng.js';
import { merge } from '../geo.js';
import { fabricMaterial, setLayer, LAYERS } from '../fabric.js';
import { Kit, TPL, BONES } from './wearkit.js';
import './wear.js';
import './wearhead.js';
import './wearacc.js';
import { resolveOutfit } from '../../model/wardrobe.js';

export const EXPRESSIONS = {
  neutral: {},
  smile: { mouthCurve: 0.7, browDy: 0.25 },
  joy: { eyeMode: 'happy', mouthCurve: 0.9, mouthOpen: 0.6, browDy: 0.45, blush: 0.45 },
  laugh: { eyeMode: 'squeeze', mouthCurve: 0.8, mouthOpen: 0.95, browDy: 0.35 },
  angry: { browRot: -1, browDy: -0.55, mouthCurve: -0.9 },
  sad: { browRot: 1, browDy: 0.15, mouthCurve: -0.85, lid: 0.3, lookY: 0.5 },
  surprised: { eyeMode: 'wide', browDy: 1, mouthMode: 'o' },
  sleepy: { lid: 0.62, browDy: -0.25, mouthCurve: -0.1 },
  wink: { winkR: 1, mouthCurve: 0.75, browDy: 0.3 },
  shy: { blush: 1, lookX: 0.7, lookY: 0.6, mouthCurve: 0.35, browRot: 0.4 },
  smug: { lid: 0.32, mouthCurve: 0.55, browRot: -0.35, browDy: 0.2 },
  think: { lookX: -0.75, lookY: -0.7, mouthCurve: -0.25, browDy: 0.35 },
  asleep: { lid: 1, mouthCurve: 0.2, browDy: 0.15 },
  yum: { eyeMode: 'happy', mouthCurve: 0.6, browDy: 0.3, blush: 0.3 },
  yuck: { eyeMode: 'squeeze', mouthCurve: -0.9, browRot: 0.7, browDy: -0.2 },
  hungry: { lid: 0.25, mouthCurve: -0.55, browRot: 0.8, lookY: 0.4 },
};
export const EXPRESSION_LABELS = {
  neutral: 'ふつう', smile: 'にこ', joy: 'うれしい', laugh: 'わらう', angry: 'おこ', sad: 'かなしい',
  surprised: 'びっくり', sleepy: 'ねむい', wink: 'ウインク', shy: 'てれ', smug: 'どや', think: 'かんがえ中',
  asleep: 'すやすや', yum: 'おいしい', yuck: 'うえっ', hungry: 'はらぺこ',
};

const STOP_FPS = 12; // poses update "on twos" like stop-motion clay animation
const P0 = { y: 0, rx: 0, ry: 0, rz: 0, hx: 0, hy: 0, hz: 0, aLx: 0, aLz: 0.16, aRx: 0, aRz: -0.16, lLx: 0, lRx: 0, sq: 0 };

// name -> { dur (0 = loops), fn(t, P, seed) }
const ANIMS = {
  idle: { dur: 0, fn(t, P, s) {
    P.y = Math.sin(t * 2.1 + s) * 0.007;
    P.rz = Math.sin(t * 0.8 + s) * 0.022;
    P.hz = Math.sin(t * 0.63 + s * 2) * 0.045;
    P.hx = Math.sin(t * 0.41 + s) * 0.03;
    P.aLz = 0.17 + Math.sin(t * 2.1 + s) * 0.025; P.aRz = -0.17 - Math.sin(t * 2.1 + s) * 0.025;
    P.aLx = Math.sin(t * 0.8 + s) * 0.05; P.aRx = -Math.sin(t * 0.8 + s) * 0.05;
  } },
  wave: { dur: 1.8, fn(t, P) {
    P.aRz = -2.55 + Math.sin(t * 11) * 0.36; P.aRx = -0.1;
    P.hz = -0.13; P.rz = -0.04; P.y = Math.abs(Math.sin(t * 5.5)) * 0.015;
  } },
  happy: { dur: 1.5, fn(t, P) {
    P.y = Math.abs(Math.sin(t * 8.4)) * 0.1;
    P.aLz = 2.3 + Math.sin(t * 16) * 0.2; P.aRz = -2.3 - Math.sin(t * 16) * 0.2;
    P.hx = -0.12; P.lLx = Math.sin(t * 8.4) * 0.12; P.lRx = -Math.sin(t * 8.4) * 0.12;
  } },
  nod: { dur: 0.9, fn(t, P) { P.hx = Math.max(0, Math.sin(t * 13)) * 0.32; } },
  shake: { dur: 1.0, fn(t, P) { P.hy = Math.sin(t * 14) * 0.38; P.rx = 0.03; } },
  surprise: { dur: 1.1, fn(t, P) {
    const k = Math.exp(-t * 3);
    P.y = Math.sin(Math.min(t * 6, Math.PI)) * 0.12; P.rx = -0.16 * k;
    P.aLz = 0.2 + 1.2 * k; P.aRz = -0.2 - 1.2 * k; P.hx = -0.15 * k;
  } },
  sad: { dur: 2.2, fn(t, P) { P.hx = 0.34; P.rx = 0.1; P.aLz = 0.06; P.aRz = -0.06; P.y = -0.012; P.hz = Math.sin(t * 1.4) * 0.05; } },
  talk: { dur: 0, fn(t, P, s) {
    P.y = Math.sin(t * 2.1 + s) * 0.007;
    P.hx = Math.sin(t * 5.2) * 0.045; P.hz = Math.sin(t * 2.3) * 0.06;
    P.aLx = -0.5 + Math.sin(t * 3.1) * 0.22; P.aLz = 0.42 + Math.sin(t * 2.3) * 0.14;
    P.aRz = -0.18; P.aRx = Math.sin(t * 1.7) * 0.08;
  } },
  think: { dur: 0, fn(t, P) {
    P.aRx = -2.05; P.aRz = 0.42 + Math.sin(t * 1.5) * 0.03; P.hz = 0.14; P.hx = 0.04; P.rz = 0.03;
    P.aLx = -0.5; P.aLz = -0.55;
  } },
  dance: { dur: 0, fn(t, P) {
    const b = t * 6.2;
    P.y = Math.abs(Math.sin(b)) * 0.06; P.rz = Math.sin(b) * 0.13; P.hz = -Math.sin(b) * 0.16;
    P.aLz = 1.5 + Math.sin(b) * 0.9; P.aRz = -1.5 + Math.sin(b) * 0.9;
    P.lLx = Math.max(0, Math.sin(b)) * -0.35; P.lRx = Math.max(0, -Math.sin(b)) * -0.35;
    P.ry = Math.sin(b * 0.5) * 0.25;
  } },
  bow: { dur: 1.4, fn(t, P) { const k = Math.sin(Math.min(1, t / 1.3) * Math.PI); P.rx = 0.55 * k; P.hx = 0.2 * k; P.aLz = 0.08; P.aRz = -0.08; } },
  pon: { dur: 0.45, fn(t, P, s) { ANIMS.idle.fn(t, P, s); P.sq = Math.exp(-t * 9) * Math.cos(t * 26) * 0.09; } },
  // ---- everyday life (used by actors in rooms and around the island)
  walk: { dur: 0, fn(t, P, s) {
    const b = t * 9.5;
    P.lLx = Math.sin(b) * 0.62; P.lRx = -Math.sin(b) * 0.62;
    P.aLx = -Math.sin(b) * 0.5; P.aRx = Math.sin(b) * 0.5; P.aLz = 0.14; P.aRz = -0.14;
    P.y = Math.abs(Math.sin(b)) * 0.035; P.rz = Math.sin(b) * 0.035; P.hz = -Math.sin(b) * 0.03; P.rx = 0.04;
  } },
  trudge: { dur: 0, fn(t, P) {            // low spirits or an empty stomach
    const b = t * 5.5;
    P.lLx = Math.sin(b) * 0.36; P.lRx = -Math.sin(b) * 0.36; P.aLx = -Math.sin(b) * 0.12; P.aRx = Math.sin(b) * 0.12;
    P.aLz = 0.06; P.aRz = -0.06; P.rx = 0.16; P.hx = 0.3; P.y = Math.abs(Math.sin(b)) * 0.012;
  } },
  skip: { dur: 0, fn(t, P) {              // a very good mood
    const b = t * 8;
    P.lLx = Math.sin(b) * 0.7; P.lRx = -Math.sin(b) * 0.7; P.y = Math.abs(Math.sin(b)) * 0.11;
    P.aLz = 0.9 + Math.sin(b) * 0.5; P.aRz = -0.9 + Math.sin(b) * 0.5; P.hz = Math.sin(b * 0.5) * 0.12;
  } },
  sit: { dur: 0, fn(t, P, s) {
    P.lLx = -1.5; P.lRx = -1.5; P.aLx = -0.35; P.aRx = -0.35; P.aLz = 0.1; P.aRz = -0.1;
    P.hz = Math.sin(t * 0.7 + s) * 0.05; P.hx = Math.sin(t * 0.45 + s) * 0.04; P.rx = 0.03;
    P.lLx += Math.sin(t * 2.2 + s) * 0.05; P.lRx -= Math.sin(t * 2.2 + s) * 0.05;
  } },
  sitEat: { dur: 0, fn(t, P) {
    const k = Math.max(0, Math.sin(t * 3.4));
    P.lLx = -1.5; P.lRx = -1.5; P.aLx = -0.75; P.aLz = -0.12;
    P.aRx = -0.9 - k * 1.15; P.aRz = 0.2 + k * 0.3; P.hx = 0.16 - k * 0.12; P.rx = 0.1;
  } },
  sitRead: { dur: 0, fn(t, P, s) {
    P.lLx = -1.5; P.lRx = -1.5; P.aLx = -1.25; P.aRx = -1.25; P.aLz = -0.32; P.aRz = 0.32;
    P.hx = 0.26 + Math.sin(t * 0.5 + s) * 0.03; P.hy = Math.sin(t * 0.33) * 0.1;
  } },
  sitNod: { dur: 0, fn(t, P) {            // dozing off in a seat
    const k = (t % 3.2) / 3.2;
    P.lLx = -1.5; P.lRx = -1.5; P.aLx = -0.3; P.aRx = -0.3;
    P.hx = k < 0.8 ? 0.1 + k * 0.5 : 0.5 - (k - 0.8) * 2.4; P.hz = 0.08; P.rx = 0.08;
  } },
  sitTalk: { dur: 0, fn(t, P) {
    P.lLx = -1.5; P.lRx = -1.5; P.aRx = -0.3; P.aRz = -0.1;
    P.aLx = -0.9 + Math.sin(t * 3.1) * 0.25; P.aLz = 0.3 + Math.sin(t * 2.3) * 0.15; P.hx = Math.sin(t * 5.2) * 0.04; P.hz = Math.sin(t * 2.3) * 0.06;
  } },
  sitCheer: { dur: 0, fn(t, P) {          // watching something exciting
    const k = Math.sin(t * 7);
    P.lLx = -1.5 + k * 0.1; P.lRx = -1.5 - k * 0.1; P.aLz = 1.9 + k * 0.3; P.aRz = -1.9 - k * 0.3; P.y = Math.abs(k) * 0.02; P.hx = -0.08;
  } },
  sleep: { dur: 0, fn(t, P) { P.aLz = 0.3; P.aRz = -0.3; P.lLx = 0.04; P.lRx = -0.04; P.sq = Math.sin(t * 1.5) * 0.012; P.hz = 0.1; P.hx = 0.42; } },
  eat: { dur: 0, fn(t, P) {
    const k = Math.max(0, Math.sin(t * 3.4));
    P.aRx = -0.9 - k * 1.15; P.aRz = 0.2 + k * 0.3; P.aLx = -0.7; P.aLz = -0.15; P.hx = 0.12 - k * 0.1;
  } },
  drink: { dur: 0, fn(t, P) {
    const k = Math.max(0, Math.sin(t * 1.6));
    P.aRx = -1.0 - k * 1.1; P.aRz = 0.25 + k * 0.25; P.hx = -k * 0.22; P.aLz = 0.14;
  } },
  stretch: { dur: 0, fn(t, P) {
    const k = Math.sin(t * 1.5);
    P.aLz = 2.85; P.aRz = -2.85; P.rz = k * 0.24; P.hz = k * 0.1; P.y = 0.01; P.lLx = 0.02;
  } },
  jump: { dur: 0, fn(t, P) {              // jumping jacks
    const b = t * 7, k = Math.sin(b) * 0.5 + 0.5;
    P.y = Math.abs(Math.sin(b * 0.5)) * 0.13; P.aLz = 0.3 + k * 2.4; P.aRz = -0.3 - k * 2.4; P.lLx = k * 0.12; P.lRx = -k * 0.12;
  } },
  zone: { dur: 0, fn(t, P, s) {           // staring into space
    P.hx = -0.2 + Math.sin(t * 0.3 + s) * 0.04; P.hz = 0.12 + Math.sin(t * 0.21) * 0.05; P.rz = Math.sin(t * 0.4 + s) * 0.03;
    P.aLz = 0.08; P.aRz = -0.08; P.rx = -0.03;
  } },
  fiddle: { dur: 0, fn(t, P) {            // busy with something in front of them
    P.aLx = -1.25 + Math.sin(t * 5.2) * 0.22; P.aRx = -1.25 - Math.sin(t * 5.2) * 0.22; P.aLz = -0.22; P.aRz = 0.22;
    P.hx = 0.18; P.rx = 0.07; P.hz = Math.sin(t * 1.3) * 0.05;
  } },
  strum: { dur: 0, fn(t, P) {
    P.aLx = -1.1; P.aLz = 0.5; P.aRx = -0.9 + Math.sin(t * 9) * 0.3; P.aRz = 0.35; P.hz = Math.sin(t * 2.2) * 0.14; P.rz = Math.sin(t * 2.2) * 0.05;
    P.lRx = Math.max(0, Math.sin(t * 4.4)) * -0.18;
  } },
  water: { dur: 0, fn(t, P) { P.aRx = -1.25; P.aRz = 0.1 + Math.sin(t * 2) * 0.06; P.rx = 0.2; P.hx = 0.22; P.aLz = 0.3; } },
  peer: { dur: 0, fn(t, P) {              // looking at something far away
    P.aLx = 0.35; P.aRx = 0.35; P.aLz = -0.25; P.aRz = 0.25; P.hy = Math.sin(t * 0.5) * 0.3; P.hx = -0.06; P.y = Math.max(0, Math.sin(t * 0.8)) * 0.03;
  } },
  sweep: { dur: 0, fn(t, P) {
    const k = Math.sin(t * 3.6);
    P.aLx = -1.0 + k * 0.25; P.aRx = -0.8 + k * 0.25; P.aLz = -0.3; P.aRz = 0.3; P.ry = k * 0.3; P.rx = 0.16; P.hx = 0.16;
  } },
  cheer: { dur: 0, fn(t, P) {
    P.y = Math.abs(Math.sin(t * 8.4)) * 0.09; P.aLz = 2.3 + Math.sin(t * 16) * 0.2; P.aRz = -2.3 - Math.sin(t * 16) * 0.2; P.hx = -0.12;
  } },
  clap: { dur: 0, fn(t, P) {
    const k = Math.abs(Math.sin(t * 9));
    P.aLx = -1.3; P.aRx = -1.3; P.aLz = -0.55 + k * 0.4; P.aRz = 0.55 - k * 0.4; P.y = k * 0.012; P.hz = Math.sin(t * 2) * 0.06;
  } },
  mope: { dur: 0, fn(t, P) { P.hx = 0.36; P.rx = 0.12; P.aLz = 0.05; P.aRz = -0.05; P.hz = Math.sin(t * 1.2) * 0.05; P.y = -0.012; } },
  hungry: { dur: 0, fn(t, P) {            // both hands on the stomach
    P.aLx = -0.7; P.aRx = -0.7; P.aLz = -0.75; P.aRz = 0.75; P.rx = 0.14; P.hx = 0.2; P.sq = Math.max(0, Math.sin(t * 2.5)) * 0.02;
  } },
  search: { dur: 0, fn(t, P) {            // looking for something on the floor
    P.rx = 0.5; P.hx = 0.1; P.hy = Math.sin(t * 2.4) * 0.5; P.aLx = -0.6; P.aRx = -0.6; P.aLz = 0.3; P.aRz = -0.3;
  } },
  swing: { dur: 0, fn(t, P) {             // legs pumping on a swing
    const k = Math.sin(t * 2.4);
    P.lLx = -1.2 - k * 0.5; P.lRx = -1.2 - k * 0.5; P.aLz = 0.9; P.aRz = -0.9; P.aLx = -0.4; P.aRx = -0.4; P.rx = -k * 0.2; P.hx = k * 0.1;
  } },
};
export const ANIM_NAMES = Object.keys(ANIMS);

let _uid = 0;

export class Character {
  // opts: detail (1 = close-up quality), headOnly, faceRes (canvas width)
  constructor(data, opts = {}) {
    this.opts = { detail: 1, headOnly: false, faceRes: FACE_W, ...opts };
    this.group = new THREE.Group();
    this.uid = ++_uid;
    this.seed = Math.random() * 10;
    this.sig = {};
    this.mats = {};
    this.rig = null;
    this.headGroup = new THREE.Group();
    this.ex = { ...NEUTRAL };
    this.exBase = {};          // current expression preset values
    this.exprName = 'neutral';
    this.blink = 0; this.blinkT = 1 + Math.random() * 3; this.blinkPhase = -1;
    this.look = { x: 0, y: 0, t: 2 + Math.random() * 3 };
    this.mouth = 0;            // talking mouth openness (set by voice)
    this.anim = 'idle'; this.animT = 0; this.prevPose = { ...P0 }; this.blend = 1;
    this.stepAcc = 0; this.time = 0;
    this.alive = true;         // false = no automatic blinking/glancing (static portraits)
    this._painted = '';
    this._initFace();
    this.apply(data);
  }

  _initFace() {
    const w = this.opts.faceRes, h = Math.round((w * FACE_H) / FACE_W);
    this.faceCanvas = document.createElement('canvas');
    this.faceCanvas.width = w; this.faceCanvas.height = h;
    this.faceCtx = this.faceCanvas.getContext('2d');
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    this.faceTex.anisotropy = 4;
    this.mats.head = clayMaterial('#ffffff', { map: this.faceTex, detail: !!this.opts.detail, mottle: 0.05 });
    this.mats.skin = clayMaterial('#ffffff', { detail: !!this.opts.detail });
    this.mats.skinParts = clayMaterial('#ffffff', { detail: !!this.opts.detail });
    this.mats.skinParts.vertexColors = true;
    this.mats.hair = clayMaterial('#333333', { detail: !!this.opts.detail, side: THREE.DoubleSide, amp: 0.005, freq: 34, rough: 0.8 });
    this.mats.rim = clayMaterial('#222222', { detail: false, rough: 0.5 });
    this.mats.lens = new THREE.MeshStandardMaterial({ color: '#cfe6ee', transparent: true, opacity: 0.15, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide });
    this.mats.wear = fabricMaterial({ detail: !!this.opts.detail });
    this.wearMeshes = {};
  }

  // Apply (possibly changed) resident data; rebuilds only the pieces whose inputs changed.
  apply(data) {
    this.data = data;
    const f = data.face, c = data.col, S = this.sig;
    const set = (key, val, fn) => { if (S[key] !== val) { S[key] = val; fn(); return true; } return false; };

    this.mats.skin.color.set(c.skin);
    this.mats.skinParts.color.set(c.skin);
    this.mats.hair.color.set(c.hair);
    this.mats.rim.color.set(c.glasses || '#2a2320');

    if (!this.opts.headOnly) {
      if (set('body', `${data.body.h}|${data.body.w}`, () => this._buildBody())) S.wear = null;
    } else if (!this.headGroup.parent) {
      this.group.add(this.headGroup);
    }
    // everything worn (and the skin of the body) is one mesh per bone
    setLayer(this.mats.wear, 0, [c.skin]);
    const worn = this.opts.mannequin ? (data.wear || []) : (data.wear || resolveOutfit(data.outfit));
    const wearKey = `${f.shape}|${this.opts.headOnly ? 'h' : ''}|${worn.map((w) => w.key || JSON.stringify([w.tpl, w.p])).join('+')}|${worn.some((w) => w.cat === 'glasses') ? (f.eyeT || []).join(',') : ''}`;
    set('wear', wearKey, () => this._buildWear(worn));
    worn.forEach((w, i) => { if (i + 1 < LAYERS) setLayer(this.mats.wear, i + 1, w.colors, w.pattern || 0, w.rough ?? 0.88); });
    const kit = this.kit || {};

    const headChanged = set('head', `${f.shape}|${this.opts.detail}`, () => {
      this._swap('headMesh', new THREE.Mesh(headGeometry(f.shape, this.opts.detail), this.mats.head), false);
      this._seatHead();
    });
    set('hair', `${f.shape}|${f.front}|${f.back}|${JSON.stringify(kit.hair || 0)}`, () => {
      const g = this.opts.mannequin ? null : buildHair(f.shape, f.front, f.back, this.opts.detail, kit.hair);
      this._swap('hairMesh', g ? new THREE.Mesh(g, this.mats.hair) : null);
    });
    set('parts', `${f.shape}|${f.ear}|${f.nose}|${(f.noseT || []).join(',')}|${kit.hideEars ? 1 : 0}`, () => {
      const g = this.opts.mannequin ? null : buildSkinParts(f, { ears: !kit.hideEars });
      this._swap('partsMesh', g ? new THREE.Mesh(g, g.attributes.color ? this.mats.skinParts : this.mats.skin) : null);
    });
    set('glasses', `${f.shape}|${f.glasses}|${(f.eyeT || []).join(',')}|${kit.lens ? S.wear : ''}|${kit.noGlasses ? 1 : 0}`, () => {
      // worn eyewear replaces the resident's own glasses
      const own = kit.lens || kit.noGlasses || this.opts.mannequin ? null : buildGlasses(f);
      this._swap('rimMesh', own ? new THREE.Mesh(own.rim, this.mats.rim) : null);
      const L = kit.lens || own;
      this._swap('lensMesh', L && L.lens ? new THREE.Mesh(L.lens, this.mats.lens) : null);
      if (L && L.lens) { this.mats.lens.color.set(L.tint); this.mats.lens.opacity = L.opacity; this.lensMesh.castShadow = false; }
    });
    if (headChanged && this.rig) this._seatHead();
    this._painted = '';
    this._paint();
  }

  _swap(key, mesh, disposeGeo = true) {
    const old = this[key];
    if (old) { this.headGroup.remove(old); if (disposeGeo) old.geometry.dispose(); }
    this[key] = mesh;
    if (mesh) { mesh.castShadow = true; this.headGroup.add(mesh); }
  }

  _seatHead() {
    const sh = shapeOf(this.data.face.shape);
    this.headGroup.position.y = this.opts.headOnly ? 0 : -headBottom(sh) - 0.05;
  }

  _buildBody() {
    if (this.rig) {
      this.rig.headPivot.remove(this.headGroup);
      this.group.remove(this.rig.root);
      for (const k in this.wearMeshes) if (k !== 'head' && this.wearMeshes[k]) { this.wearMeshes[k].geometry.dispose(); this.wearMeshes[k] = null; }
    }
    this.rig = buildBody(this.data.body);
    this.group.add(this.rig.root);
    this.rig.headPivot.add(this.headGroup);
    if (this.data.face) this._seatHead();
  }

  _buildWear(worn) {
    const f = this.data.face;
    const K = new Kit(this.rig ? this.rig.dims : bodyDims({ h: 0.5, w: 0.5 }), shapeOf(f.shape), f);
    K.mannequin = !!this.opts.mannequin;
    K.begin(0);
    if (this.rig) skinInto(K);
    K.end();
    const ctx = { under: worn.some((w) => w.cat === 'outer'), bottom: worn.some((w) => w.cat === 'bottom') };
    worn.forEach((w, i) => {
      if (i + 1 >= LAYERS || !TPL[w.tpl]) return;
      K.begin(i + 1, w.ps || 14, !!w.flat);
      K.cat = w.cat;
      TPL[w.tpl](K, w.p || {}, ctx);
      K.end();
    });
    for (const bone of BONES) {
      const old = this.wearMeshes[bone];
      if (old) { old.parent && old.parent.remove(old); old.geometry.dispose(); }
      const parent = bone === 'head' ? this.headGroup : this.rig && this.rig[bone];
      const geo = parent ? merge(K.bones[bone]) : null;
      if (!parent) for (const g of K.bones[bone]) g.dispose();
      let mesh = null;
      if (geo) { mesh = new THREE.Mesh(geo, this.mats.wear); mesh.castShadow = true; parent.add(mesh); }
      this.wearMeshes[bone] = mesh;
    }
    if (this.rig) this.rig.root.position.y = K.lift || 0;
    this.kit = { hair: K.hair, lens: K.lens, hideEars: K.hideEars, noGlasses: K.noGlasses, lift: K.lift || 0 };
  }

  setExpression(name) {
    if (!EXPRESSIONS[name]) name = 'neutral';
    this.exprName = name;
    this.exBase = EXPRESSIONS[name];
  }

  play(name, { hold = false } = {}) {
    if (!ANIMS[name]) return;
    this.prevPose = { ...this._pose };
    this.blend = 0;
    this.anim = name; this.animT = 0; this.animHold = hold;
  }

  setMouth(v) { this.mouth = clamp(v, 0, 1); }

  get headHeight() {
    return this.opts.headOnly ? 0 : this.rig.dims.hipY + this.rig.dims.torsoLen + 0.085 + this.headGroup.position.y;
  }
  get totalHeight() { return this.headHeight + shapeOf(this.data.face.shape).top * shapeOf(this.data.face.shape).h * 0.5; }

  update(dt) {
    this.time += dt;
    // --- face life: blinking and glancing
    if (this.alive) {
      this.blinkT -= dt;
      if (this.blinkT <= 0 && this.blinkPhase < 0) { this.blinkPhase = 0; this.blinkT = 1.8 + Math.random() * 3.6; }
      this.look.t -= dt;
      if (this.look.t <= 0) {
        this.look.t = 1.6 + Math.random() * 4;
        if (Math.random() < 0.45) { this.look.x = 0; this.look.y = 0; }
        else { this.look.x = (Math.random() * 2 - 1) * 0.8; this.look.y = (Math.random() * 2 - 1) * 0.45; }
      }
    }
    this.stepAcc += dt;
    const step = 1 / STOP_FPS;
    if (this.stepAcc < step) return;
    const adv = Math.floor(this.stepAcc / step) * step;
    this.stepAcc -= adv;

    if (this.blinkPhase >= 0) {
      this.blink = [0.55, 1, 0.5, 0][this.blinkPhase];
      this.blinkPhase++;
      if (this.blinkPhase > 3) { this.blinkPhase = -1; this.blink = 0; }
    }
    this.mouth = Math.max(0, this.mouth - adv * 5);
    this._paint();
    if (!this.rig) return;

    // --- body pose
    this.animT += adv;
    const A = ANIMS[this.anim];
    if (A.dur && this.animT > A.dur && !this.animHold) { this.play('idle'); }
    const P = { ...P0 };
    ANIMS[this.anim].fn(this.animT, P, this.seed);
    this.blend = Math.min(1, this.blend + adv * 5.5);
    if (this.blend < 1) for (const k in P) P[k] = lerp(this.prevPose[k], P[k], this.blend);
    this._pose = P;
    const r = this.rig;
    r.hips.position.y = r.dims.hipY + P.y + (this.seat || 0);   // seat: raise or lower the hips to sit on something
    r.hips.rotation.y = P.ry;
    r.torso.rotation.set(P.rx, 0, P.rz);
    r.headPivot.rotation.set(P.hx, P.hy + this.look.x * 0.12, P.hz);
    r.armL.rotation.set(P.aLx, 0, P.aLz);
    r.armR.rotation.set(P.aRx, 0, P.aRz);
    r.legL.rotation.x = P.lLx - P.rx * 0.2;
    r.legR.rotation.x = P.lRx - P.rx * 0.2;
    this.group.scale.set(1 + P.sq * 0.6, 1 - P.sq, 1 + P.sq * 0.6);
  }
  _pose = { ...P0 };

  _paint() {
    if (this.opts.mannequin) {      // a plain display dummy: no face
      const key = 'm' + this.data.col.skin;
      if (this._painted !== key) { this._painted = key; this.faceCtx.fillStyle = this.data.col.skin; this.faceCtx.fillRect(0, 0, this.faceCanvas.width, this.faceCanvas.height); this.faceTex.needsUpdate = true; }
      return;
    }
    const b = this.exBase, ex = this.ex;
    const lid = b.lid || 0;
    ex.blinkL = Math.max(this.blink, lid);
    ex.blinkR = Math.max(this.blink, lid, b.winkR || 0);
    ex.eyeMode = b.eyeMode || 'open';
    ex.lookX = b.lookX ?? this.look.x; ex.lookY = b.lookY ?? this.look.y;
    ex.browDy = b.browDy || 0; ex.browRot = b.browRot || 0;
    ex.mouthCurve = b.mouthCurve || 0;
    ex.mouthOpen = Math.max(b.mouthOpen || 0, this.mouth);
    ex.mouthMode = this.mouth > 0.1 ? null : (b.mouthMode || null);
    ex.blush = b.blush || 0;
    const key = `${ex.blinkL.toFixed(2)}|${ex.blinkR.toFixed(2)}|${ex.eyeMode}|${ex.lookX.toFixed(2)}|${ex.lookY.toFixed(2)}|${ex.browDy}|${ex.browRot}|${ex.mouthCurve}|${ex.mouthOpen.toFixed(2)}|${ex.mouthMode}|${ex.blush}`;
    if (key === this._painted) return;
    this._painted = key;
    paintFace(this.faceCtx, this.faceCanvas.width, this.faceCanvas.height, this.data.face, this.data.col, ex);
    this.faceTex.needsUpdate = true;
  }

  dispose() {
    this.group.traverse((o) => { if (o.isMesh && o !== this.headMesh) o.geometry.dispose(); });
    // Materials are left to the garbage collector on purpose: disposing one releases its shader
    // program, and the next character would have to compile the same program again.
    this.faceTex.dispose();
    if (this.group.parent) this.group.parent.remove(this.group);
  }
}
