/* モフッター 3D: 住人の見た目トークンから three.js のモデルを組み立て、アイコンと写真を描く */
(function () {
'use strict';
const T = window.THREE, M3 = window.Mofu3D = { ok: false };
if (!T) return;
let R;
try { R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); } catch (e) { return; }
R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setPixelRatio(1);
R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); M3.ok = false; });
R.domElement.addEventListener('webglcontextrestored', () => { M3.ok = true; });
M3.ok = true;

const PI = Math.PI, K = '#211c1b';
const hx = v => '#' + String(v).replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- 形と素材の使い回し ---------- */
const G = {};
const geo = (k, f) => G[k] || (G[k] = f());
const SPH = () => geo('s', () => new T.SphereGeometry(1, 40, 28));
const HS = () => geo('hs', () => new T.SphereGeometry(1, 32, 14, 0, PI * 2, 0, PI / 2));
const CONE = () => geo('c', () => new T.ConeGeometry(1, 1, 24));
const CYL = () => geo('y', () => new T.CylinderGeometry(1, 1, 1, 28));
const BOX = () => geo('b', () => new T.BoxGeometry(1, 1, 1));
const OCT = () => geo('o', () => new T.OctahedronGeometry(1));
const torus = (r, t, len) => geo('t' + r + '|' + t + '|' + len, () => new T.TorusGeometry(r, t, 8, 40, len));
function mochify(g) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y < 0) { const k = 1 + .1 * Math.sin(-y * PI); p.setXYZ(i, x * k, y * .72, z * k); }
  }
  return g;
}
const MOCHI = () => geo('m', () => mochify(new T.SphereGeometry(1, 48, 32)));
const shellGeo = (ps, pl, ts, tl, mo) => geo('sh' + [ps, pl, ts, tl, mo].join('|'), () => { const g = new T.SphereGeometry(1, 28, 18, ps, pl, ts, tl); return mo ? mochify(g) : g; });

const MAT = new Map();
function mat(col, o) {
  o = o || {};
  const r = o.r == null ? .5 : o.r, k = [col, r, o.m || 0, o.op || 1, o.e || '', o.ei || 1, o.ds ? 1 : 0].join('|');
  let m = MAT.get(k);
  if (!m) {
    m = new T.MeshStandardMaterial({ color: new T.Color(col), roughness: r, metalness: o.m || 0 });
    if (o.op && o.op < 1) { m.transparent = true; m.opacity = o.op; m.depthWrite = o.op > .5; }
    if (o.e) { m.emissive = new T.Color(o.e); m.emissiveIntensity = o.ei || 1; }
    if (o.ds) m.side = T.DoubleSide;
    MAT.set(k, m);
  }
  return m;
}
function mk(parent, g, m, x, y, z, sx, sy, sz, rx, ry, rz) {
  const o = new T.Mesh(g, m);
  o.position.set(x || 0, y || 0, z || 0);
  o.scale.set(sx == null ? 1 : sx, sy == null ? (sx == null ? 1 : sx) : sy, sz == null ? (sx == null ? 1 : sx) : sz);
  if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0);
  o.castShadow = true; parent.add(o); return o;
}
/* 楕円体の表面の点と法線。u=左右の角度、v=上下の角度 */
function surf(F, u, v) {
  let x = Math.sin(u) * Math.cos(v), y = Math.sin(v), z = Math.cos(u) * Math.cos(v);
  const n = V(x / F.rx, y / F.ry, z / F.rz).normalize();
  if (F.mochi && y < 0) { const k = 1 + .1 * Math.sin(-y * PI); x *= k; z *= k; y *= .72; }
  return { pos: V(F.c.x + x * F.rx, F.c.y + y * F.ry, F.c.z + z * F.rz), n };
}

/* ---------- 住人モデル ---------- */
function build(L, mood) {
  const g = new T.Group(), sp = L.sp || 'mofu', c = hx(L.c || 'fffdf8');
  const op = L.ghost ? .5 : (sp === 'jelly' ? .86 : 0);
  const m = (col, o) => mat(col, op ? Object.assign({}, o, { op, r: sp === 'jelly' ? .12 : (o && o.r) }) : o);
  const S = (col, x, y, z, sx, sy, sz, o, rx, ry, rz) => mk(g, SPH(), m(col, o), x, y, z, sx, sy, sz, rx, ry, rz);
  const ein = hx(L.ear || 'f3a9bb');
  const shell = (F, ps, pl, ts, tl, col, grow, o) => { const s = mk(g, shellGeo(ps, pl, ts, tl, !!F.mochi), m(col, o), F.c.x, F.c.y, F.c.z, F.rx * grow, F.ry * grow, F.rz * grow); s.castShadow = false; return s; };
  const put = (F, u, v, off) => { const h = new T.Group(), p = surf(F, u, v); h.position.copy(p.pos).addScaledVector(p.n, off || 0); h.lookAt(h.position.clone().add(p.n)); g.add(h); return h; };
  const catEars = (x, y, z, s, col) => {
    [-1, 1].forEach(d => {
      mk(g, CONE(), m(col), d * x, y, z, .21 * s, .42 * s, .12 * s, 0, 0, -d * .3);
      mk(g, CONE(), m(ein), d * x, y - .02 * s, z + .075 * s, .12 * s, .28 * s, .05 * s, 0, 0, -d * .3);
    });
  };
  const roundEars = (x, y, z, r, col, inner) => [-1, 1].forEach(d => { S(col, d * x, y, z, r, r, r * .5); if (inner) S(inner, d * x, y, z + r * .32, r * .55, r * .55, r * .25); });

  let F, top, hs = 1, ring, arm = c;
  const mofuBody = (rx, ry, rz, col, o) => {
    const cy = ry * .72;
    mk(g, MOCHI(), m(col, o), 0, cy, 0, rx, ry, rz);
    F = { c: V(0, cy, 0), rx, ry, rz, mochi: true, s: 1.45, eu: .43, ev: .12, mv: -.12, nv: -.01 }; top = V(0, cy + ry * .97, 0);
    ring = { y: cy * .52, rx: rx * .985, rz: rz * .985, tilt: .1 };
  };
  const paws = (col, armCol) => {
    [-1, 1].forEach(d => {
      S(col, d * .4 * F.rx / 1.22, .09, F.rz * .78, .2, .12, .24);
      S(armCol || col, d * F.rx * .93, F.c.y * .8, F.rz * .42, .17, .2, .2);
    });
    S(col, 0, .34, -F.rz * .97, .16);
  };

  if (sp === 'mofu' || sp === 'jelly' || sp === 'koala' || sp === 'chip' || sp === 'bear' || sp === 'eleph' || sp === 'mandu') {
    if (sp === 'mandu') mofuBody(1.3, .8, 1.0, c, { r: .6 }); else mofuBody(1.22, .92, 1.04, c);
    if (L.dress) arm = hx(L.dress);
    if (sp === 'mofu' && !L.noear) catEars(.68, top.y + .0, .02, 1.3, c);
    if (sp === 'koala') { roundEars(.98, 1.38, 0, .4, c, '#e9dfe2'); S('#2a2423', 0, F.c.y + .02, F.rz + .02, .11, .17, .09, { r: .3 }); F.nose = false; F.mv = -.3; F.ev = .18; F.eu = .36; F.s = 1.3; }
    if (sp === 'chip') { roundEars(.62, 1.5, 0, .2, c, '#e9c9a0'); shell(F, PI / 2 - .13, .26, 0, .34 * PI, '#5d3b1c', 1.012); [-1, 1].forEach(d => { const p = surf(F, d * .7, -.22); S('#f0d9b5', p.pos.x, p.pos.y, p.pos.z - .05, .3, .26, .22); }); }
    if (sp === 'bear') { roundEars(.74, 1.44, 0, .27, c, '#f3ddb4'); S('#f3ddb4', 0, F.c.y - .12, F.rz - .02, .32, .24, .16); S('#2a2423', 0, F.c.y - .02, F.rz + .13, .09, .065, .05, { r: .3 }); F.nose = false; F.mouth = false; F.ev = .18; }
    if (sp === 'eleph') {
      [-1, 1].forEach(d => S(c, d * 1.3, 1.0, -.1, .5, .62, .1, null, 0, d * .45, 0));
      for (let i = 0; i < 8; i++) { const t = i / 7; S(c, 0, F.c.y + .05 - t * .55, F.rz - .02 + Math.sin(t * PI * .9) * .34, .15 - t * .05); }
      F.nose = false; F.mouth = false; F.ev = .22;
    }
    if (sp === 'mandu') {
      for (let i = -6; i <= 6; i++) { const a = i * .17; S('#e9d9b4', Math.sin(a) * 1.3, F.c.y + Math.cos(a) * .8, 0, .11, .1, .16); }
      [-1, 1].forEach(d => S('#d9c39a', d * 1.12, .98, .12, .13, .42, .3, null, 0, 0, d * .35));
      F.nose = 'dog'; F.tongue = true;
    }
    paws(sp === 'jelly' ? c : c, arm);
  } else if (sp === 'cat' || sp === 'kit') {
    const hd = { c: V(0, 1.6, .02), rx: .7, ry: .6, rz: .62 };
    S(c, 0, .7, 0, .6, .72, .55); S(c, hd.c.x, hd.c.y, hd.c.z, hd.rx, hd.ry, hd.rz);
    const light = L.belly ? hx(L.belly) : c;
    if (L.belly) { S(light, 0, .66, .3, .4, .5, .3); S(light, 0, hd.c.y - .2, hd.c.z + .36, .36, .26, .3); }
    [-1, 1].forEach(d => { S(light, d * .3, .08, .34, .17, .1, .25); S(c, d * .6, .88, .18, .14, .3, .15, null, 0, 0, d * .3); });
    mk(g, torus(.5, .085, PI * .95), m(c), .5, .5, -.42, 1, 1, 1, 0, .9, -.4);
    if (!L.noear) catEars(.42, 2.12, .02, .95, c); else [-1, 1].forEach(d => S(c, d * .46, 2.05, .2, .17, .1, .16));
    [-1, 1].forEach(d => [0, 1].forEach(i => mk(g, CYL(), m('#ffffff', { r: .6 }), d * .78, hd.c.y - .12 - i * .08, .42, .008, .36, .008, 0, 0, PI / 2 + d * (i ? .12 : -.05))));
    F = hd; F.eu = .42; F.ev = .1; F.s = 1.05; F.mv = -.24; F.nv = -.08;
    top = V(0, hd.c.y + hd.ry * .96, 0); hs = .62; ring = { y: 1.2, rx: .46, rz: .42, tilt: .15 };
    if (L.tabby) { const t = hx(L.tabby); [-1, 0, 1].forEach(k => mk(g, shellGeo(PI / 2 - .09 + k * .3, .18, .5 * PI - .5, 1.0, false), m(t), 0, .7, 0, .61, .73, .56).castShadow = false); }
    if (L.tabby) { const t = hx(L.tabby); [-1, 0, 1].forEach(k => shell(hd, PI / 2 - .06 + k * .28, .12, .03 * PI, .2 * PI, t, 1.012)); }
    if (L.patch) { const pc = hx(L.patch); shell(hd, PI / 2 + .3, 1.0, .03 * PI, .3 * PI, pc, 1.012); }
  } else if (sp === 'dog') {
    const dk = '#7a4622', b = new T.Group(); b.rotation.y = .75; g.add(b);
    mk(b, SPH(), m(c), 0, .68, -.95, .46, .42, 1.12);
    [[.26, -.15], [-.26, -.15], [.26, -1.7], [-.26, -1.7]].forEach(p => { mk(b, CYL(), m(c), p[0], .22, p[1], .11, .44, .11); mk(b, SPH(), m(dk), p[0], .06, p[1] + .04, .13, .07, .16); });
    mk(b, CONE(), m(dk), 0, 1.1, -2.1, .06, .7, .06, -.7, 0, 0);
    const hc0 = V(.3, 1.08, .36);
    S(c, hc0.x, hc0.y, hc0.z, .5, .46, .5); S(c, hc0.x, hc0.y - .12, hc0.z + .45, .25, .2, .32); S(K, hc0.x, hc0.y - .05, hc0.z + .76, .085, .07, .07, { r: .25 });
    [-1, 1].forEach(d => S(dk, hc0.x + d * .5, hc0.y - .18, hc0.z, .13, .42, .26, null, 0, 0, d * .12));
    F = { c: hc0, rx: .5, ry: .46, rz: .5, eu: .52, ev: .28, s: 1.0, nose: false, mouth: false };
    top = V(hc0.x, hc0.y + .44, hc0.z); hs = .5; ring = { y: .86, rx: .4, rz: .4, tilt: 0, x: .28, z: .1 };
  } else if (sp === 'bichon') {
    const body = L.dress ? hx(L.dress) : c, hd = V(0, 1.78, .04);
    const fib = (n, f) => { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; f(Math.cos(a) * r, y, Math.sin(a) * r, i); } };
    S(c, hd.x, hd.y, hd.z, .52);
    fib(30, (x, y, z, i) => { if (z > .3 && y < .6 && y > -.65) return; S(c, hd.x + x * .5, hd.y + y * .48, hd.z + z * .46, .2 + (i % 4) * .025); });
    S(body, 0, .86, 0, .5, .52, .5);
    fib(22, (x, y, z, i) => S(body, x * .5, .86 + y * .5, z * .5, .2 + (i % 3) * .03));
    [[.28, .24], [-.28, .24], [.28, -.24], [-.28, -.24]].forEach(p => { S(c, p[0], .34, p[1], .19); S(c, p[0], .13, p[1] + .03, .2, .14, .22); });
    S(c, 0, 1.1, -.6, .2);
    S(K, hd.x, hd.y - .06, hd.z + .52, .075, .06, .06, { r: .25 });
    F = { c: hd, rx: .52, ry: .52, rz: .52, eu: .38, ev: .16, s: 1.25, nose: false, mv: -.34, tongue: true };
    top = V(0, hd.y + .62, 0); hs = .62; ring = { y: 1.32, rx: .42, rz: .42, tilt: .1 };
  } else if (sp === 'penguin') {
    mofuBody(.96, 1.12, .9, c, { r: .4 });
    shell(F, PI / 2 - .8, 1.6, .2 * PI, .76 * PI, '#fffdf8', 1.012);
    mk(g, CONE(), m('#f2a03a'), 0, F.c.y + .12, F.rz + .08, .1, .22, .08, PI / 2);
    [-1, 1].forEach(d => { S(c, d * .98, F.c.y - .05, .05, .13, .5, .3, null, 0, 0, d * .28); S('#f2a03a', d * .36, .06, .62, .24, .08, .32); });
    F.nose = false; F.mouth = false; F.eu = .3; F.ev = .36; F.s = 1.15; ring.y = .5;
  } else if (sp === 'human') {
    const hair = hx(L.hair || '2a1c16'), hsy = L.hs || 'short', cloth = hx(L.cloth || ['6f8fb0', 'c9737a', '6fa88a', 'd9a441', '8a78b8', '4f6a8f', 'b86a4a'][Array.from((L.hair || '') + (L.c || '') + (L.hs || '')).reduce((a, ch) => a + ch.charCodeAt(0), 0) % 7]), hd = { c: V(0, 1.72, 0), rx: .6, ry: .58, rz: .58 };
    mk(g, geo('hb', () => new T.CylinderGeometry(.4, .62, 1.05, 28)), m(cloth, { r: .7 }), 0, .53, 0);
    S(cloth, 0, 1.05, 0, .46, .22, .42, { r: .7 });
    [-1, 1].forEach(d => { S(cloth, d * .56, .78, .05, .14, .34, .16, { r: .7 }, 0, 0, d * .2); S(c, d * .63, .47, .1, .11); });
    S(c, 0, hd.c.y, 0, hd.rx, hd.ry, hd.rz);
    [-1, 1].forEach(d => S(c, d * .6, hd.c.y - .03, 0, .09, .11, .06));
    if (hsy !== 'bald') {
      shell(hd, PI / 2 + .95, PI * 2 - 1.9, 0, (hsy === 'long' ? .86 : .6) * PI, hair, 1.07, { r: .65 });
      shell(hd, 0, PI * 2, 0, .3 * PI, hair, 1.075, { r: .65 });
      if (hsy === 'bun') S(hair, 0, hd.c.y + .68, -.1, .24, .22, .24, { r: .65 });
      if (hsy === 'perm') for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; S(hair, Math.cos(a) * .5, hd.c.y + .36 + (i % 2) * .1, Math.sin(a) * .46 - .08, .22, .22, .22, { r: .7 }); }
    } else shell(hd, PI / 2 + 1.3, PI * 2 - 2.6, .36 * PI, .26 * PI, hair, 1.05, { r: .7 });
    F = hd; F.eu = .36; F.ev = .04; F.s = .95; F.nose = false; F.mv = -.38; F.human = true;
    top = V(0, hd.c.y + .6, 0); hs = .7; ring = { y: 1.2, rx: .36, rz: .34, tilt: .1 };
  } else if (sp === 'frog') {
    mofuBody(1.26, .8, 1.0, c, { r: .35 }); paws(c);
    [-1, 1].forEach(d => { S(c, d * .5, 1.28, .3, .3); S('#ffffff', d * .5, 1.3, .46, .2, .2, .12, { r: .2 }); S(K, d * .5, 1.3, .56, .09, .1, .04, { r: .2 }); });
    mk(put(F, 0, -.12, .01), torus(.5, .018, 1.5), m(K), 0, .36, 0, 1, 1, 1, 0, 0, PI + (PI - 1.5) / 2);
    F.eyes = false; F.nose = false; F.mouth = false; top = V(0, 1.5, 0);
  } else if (sp === 'pudding') {
    mk(g, CYL(), m('#ffffff', { r: .3 }), 0, .03, 0, 1.3, .06, 1.3);
    mk(g, geo('pd', () => new T.CylinderGeometry(.62, .96, 1.05, 40)), m('#f6d77a', { r: .18 }), 0, .6, 0);
    mk(g, geo('pc', () => new T.CylinderGeometry(.6, .64, .1, 40)), m('#7a4319', { r: .15 }), 0, 1.16, 0);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; S('#7a4319', Math.cos(a) * .63, 1.08 - (i % 3) * .05, Math.sin(a) * .63, .07, .1 + (i % 3) * .05, .05, { r: .15 }); }
    F = { c: V(0, .52, 0), rx: .84, ry: .9, rz: .84, eu: .36, ev: .14, s: 1.2, nose: false, mv: -.1 };
    top = V(0, 1.2, 0); hs = .7; ring = { y: .3, rx: .9, rz: .9, tilt: 0 };
  } else if (sp === 'garlic') {
    const pts = [[0, 0], [.5, .03], [.88, .3], [.98, .68], [.8, 1.08], [.42, 1.38], [.16, 1.62], [.06, 1.85], [0, 1.98]].map(p => new T.Vector2(p[0], p[1]));
    mk(g, geo('gl', () => new T.LatheGeometry(new T.SplineCurve(pts).getPoints(40), 40)), m('#fbf6ea', { r: .45 }));
    for (let i = 0; i < 6; i++) mk(g, torus(.98, .012, PI * .8), m('#d9cfb8'), 0, .62, 0, 1, 1.25, 1, 0, i / 6 * PI, PI * .1).castShadow = false;
    F = { c: V(0, .66, 0), rx: .97, ry: .8, rz: .97, eu: .3, ev: .1, s: 1.25, nose: false, mv: -.14 };
    top = V(0, 1.9, 0); hs = .4; ring = { y: .3, rx: .9, rz: .9, tilt: 0 };
  } else if (sp === 'snail') {
    S('#f3e3b5', 0, .26, .1, 1.3, .26, .45); S('#f3e3b5', -1.0, .5, .2, .32, .34, .32);
    S('#c9a06a', .25, 1.0, -.1, .82, .82, .5, { r: .35 });
    [.62, .4, .18].forEach(r => mk(g, torus(r, .035, PI * 2), m('#7a5a30'), .25, 1.0, .36 + (0.62 - r) * .22));
    [-1, 1].forEach(d => { mk(g, CYL(), m('#f3e3b5'), -1.02 + d * .14, 1.0, .25, .035, .5, .035, 0, 0, d * -.15); S('#ffffff', -1.0 + d * .2, 1.28, .25, .11); S(K, -1.0 + d * .2, 1.28, .345, .05, .05, .03); });
    mk(g, torus(.08, .015, PI), m(K), -1.0, .46, .52, 1, 1, 1, 0, 0, PI);
    F = { c: V(-1.0, .5, .2), rx: .32, ry: .34, rz: .32, eyes: false, nose: false, mouth: false };
    top = V(-1.0, .84, .2); hs = .3; ring = null;
  } else if (sp === 'apple') {
    S(c, 0, .95, 0, 1.0, .95, 1.0, { r: .2 });
    mk(g, CYL(), m('#6a4a2a'), .05, 1.98, 0, .035, .4, .035, 0, 0, -.2); S('#6fae5a', .32, 2.1, 0, .26, .04, .12, null, 0, 0, .3);
    F = { c: V(0, .95, 0), rx: 1, ry: .95, rz: 1, eu: .34, ev: .08, s: 1.4, nose: false, mv: -.22, tongue: true };
    top = V(0, 1.9, 0); ring = null;
  }

  /* 模様 */
  if (F.mochi) {
    if (L.belly && sp !== 'penguin') shell(F, PI / 2 - .78, 1.56, .5 * PI, .43 * PI, hx(L.belly), 1.01);
    if (L.dress) shell(F, 0, PI * 2, .57 * PI, .43 * PI, hx(L.dress), 1.015, { r: .7 });
    if (L.patch) { const pc = hx(L.patch); shell(F, PI / 2 + .3, 1.05, .03 * PI, .3 * PI, pc, 1.012); shell(F, PI / 2 - 1.5, .7, .06 * PI, .22 * PI, pc, 1.012); }
    if (L.tabby) {
      const t = hx(L.tabby);
      [-1, 0, 1].forEach(k => shell(F, PI / 2 - .055 + k * .27, .11, .02 * PI, (k ? .2 : .25) * PI, t, 1.012));
      [.36, .45, .54].forEach(th => { shell(F, PI - .45, .9, th * PI, .035 * PI, t, 1.012); shell(F, PI * 2 - .45, .9, th * PI, .035 * PI, t, 1.012); });
    }
    if (L.bald) { shell(F, 0, PI * 2, 0, .2 * PI, '#f6d3c6', 1.012, { r: .3 }); [-1, 0, 1].forEach(k => mk(g, torus(.16, .01, PI * .7), m(K), k * .12, top.y - .02, 0, 1, 1, 1, 0, PI / 2 + k * .5, .3).castShadow = false); }
    if (L.hairline) shell(F, PI / 2 - .55, 1.1, .1 * PI, .16 * PI, '#f6d3c6', 1.012, { r: .35 });
    if (L.pepperoni) {
      shell(F, 0, PI * 2, 0, .3 * PI, '#c8402f', 1.014, { r: .4 });
      [[.3, .95], [-.5, 1.05], [.9, .8], [-1.2, .9], [0, 1.25], [1.6, 1.0]].forEach((p, i) => { const h = put(F, p[0], p[1], .015); mk(h, SPH(), m(i % 2 ? '#f2c94c' : '#8a1f1a'), 0, 0, 0, .1, .1, .03); });
      [[.9, .1], [-1.0, -.1], [.4, -.45]].forEach(p => mk(put(F, p[0], p[1], .01), SPH(), m('#c8402f'), 0, 0, 0, .13, .13, .03));
    }
    if (L.spots) { const t = hx(L.spots); [[1.0, .15], [-.95, -.2], [.55, -.5], [-1.4, .35], [.25, .8], [-.4, .9]].forEach(p => mk(put(F, p[0], p[1], .01), SPH(), m(t), 0, 0, 0, .12, .12, .03)); }
  }
  face(g, m, F, L, mood, put);

  /* 首まわり */
  if (ring) {
    const rg = new T.Group(); rg.position.set(ring.x || 0, ring.y, ring.z || 0); rg.rotation.x = ring.tilt; g.add(rg);
    const band = (col, t, o) => mk(rg, torus(1, t / ring.rx, PI * 2), m(col, o), 0, 0, 0, ring.rx * 1.01, ring.rz * 1.01, 1.6, PI / 2);
    if (L.collar) { band(hx(L.collar), .045); mk(rg, SPH(), m('#f2c94c', { m: .6, r: .3 }), 0, -.06, ring.rz + .05, .08); }
    if (L.scarf) { band(hx(L.scarf), .1, { r: .8 }); mk(rg, SPH(), m(hx(L.scarf), { r: .8 }), ring.rx * .5, -.2, ring.rz * .85, .1, .26, .06); }
    if (L.chain) { band('#e0b23a', .032, { m: .85, r: .25 }); mk(rg, SPH(), m('#e0b23a', { m: .85, r: .25 }), 0, -.1, ring.rz + .03, .09, .11, .04); }
    if (L.pearl) for (let i = 0; i < 34; i++) { const a = i / 34 * PI * 2; mk(rg, SPH(), m('#fffaf2', { r: .15 }), Math.sin(a) * ring.rx * 1.02, 0, Math.cos(a) * ring.rz * 1.02, .05); }
    if (L.tie) { const tc = hx(L.tie); mk(rg, CONE(), m(tc), 0, -.2, ring.rz + .03, .09, .34, .04, PI); mk(rg, SPH(), m(tc), 0, 0, ring.rz + .03, .07, .06, .05); }
  }

  /* 頭の上 */
  const H = new T.Group(); H.position.copy(top); H.scale.setScalar(hs); g.add(H);
  const hc = hx(L.hc || 'd6303c');
  const h = (geom, col, x, y, z, sx, sy, sz, o, rx, ry, rz) => mk(H, geom, m(col, o), x, y, z, sx, sy, sz, rx, ry, rz);
  if (L.beret) { h(SPH(), '#d6303c', .1, .02, 0, .64, .17, .58, { r: .8 }, 0, 0, -.14); h(CYL(), '#d6303c', .1, .2, 0, .02, .1, .02); }
  switch (L.hat) {
    case 'cap': h(HS(), hc, 0, -.22, 0, .62, .6, .62, { r: .7 }); h(CYL(), hc, 0, -.14, .62, .38, .03, .46, { r: .7 }, .12); break;
    case 'fedora': h(CYL(), hc, 0, -.08, 0, .86, .035, .86, { r: .7 }); h(geo('fd', () => new T.CylinderGeometry(.42, .5, .44, 28)), hc, 0, .14, 0, 1, 1, 1, { r: .7 }); h(CYL(), '#1a1616', 0, -.02, 0, .51, .09, .51); break;
    case 'witch': h(CYL(), hc, 0, -.1, 0, .78, .035, .78); h(CONE(), hc, .04, .38, 0, .46, .96, .46, null, 0, 0, -.08); h(SPH(), '#f2c94c', .08, .88, 0, .06); break;
    case 'chef': h(CYL(), '#ffffff', 0, .04, 0, .42, .32, .42, { r: .8 }); [[0, 0], [.26, 0], [-.26, 0], [0, .26], [0, -.26]].forEach(p => h(SPH(), '#ffffff', p[0], .32, p[1], .27, .22, .27, { r: .8 })); break;
    case 'crown': h(geo('cr', () => new T.CylinderGeometry(.42, .4, .2, 28, 1, true)), hc, 0, 0, 0, 1, 1, 1, { m: .8, r: .25, ds: 1 }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; h(CONE(), hc, Math.cos(a) * .4, .18, Math.sin(a) * .4, .09, .22, .09, { m: .8, r: .25 }); } h(SPH(), '#d6303c', 0, .02, .42, .05); break;
    case 'beanie': h(HS(), hc, 0, -.34, 0, .72, .66, .68, { r: .9 }); h(SPH(), hc, 0, .36, 0, .13, .13, .13, { r: .9 }); break;
    case 'straw': h(CYL(), hc, 0, -.12, 0, 1.0, .03, 1.0, { r: .85 }, .05, 0, .05); h(HS(), hc, 0, -.14, 0, .52, .46, .52, { r: .85 }); h(CYL(), '#c0503a', 0, -.06, 0, .525, .08, .525); break;
    case 'helmet': h(HS(), hc, 0, -.4, 0, .8, .68, .78, { r: .3, m: .3 }); h(CYL(), '#f2c94c', 0, -.3, 0, .785, .05, .765); break;
  }
  const side = F.rx / (hs || 1) * .52;
  if (L.ribbon) { const rc = hx(L.ribbon === true ? 'f58fb0' : L.ribbon); [-1, 1].forEach(d => h(CONE(), rc, side + d * .13, -.08, F.rz * .3 / hs, .13, .24, .07, null, 0, 0, d * PI / 2)); h(SPH(), rc, side, -.08, F.rz * .3 / hs, .06); }
  if (L.flower) { const fc = hx(L.flower), fx = -side, fz = F.rz * .34 / hs; for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; h(SPH(), fc, fx + Math.cos(a) * .1, -.06 + Math.sin(a) * .1, fz, .075, .075, .04); } h(SPH(), '#fff3b0', fx, -.06, fz + .03, .05); }
  if (L.leaf) { h(CYL(), '#5a8a4a', 0, .08, 0, .015, .16, .015); h(SPH(), '#6fae5a', .12, .18, 0, .2, .03, .1, null, 0, 0, .4); }
  if (L.halo) mk(H, torus(.36, .035, PI * 2), m('#f2c94c', { e: '#f2c94c', ei: .5 }), 0, .34, 0, 1, 1, 1, PI / 2);
  if (L.antenna) { h(CYL(), '#55504c', 0, .16, 0, .02, .36, .02); h(SPH(), '#e23b3b', 0, .38, 0, .075, .075, .075, { e: '#e23b3b', ei: .5 }); }
  if (L.horn) [-1, 1].forEach(d => h(CONE(), '#b3202a', d * .27, .06, .12, .08, .3, .08, null, 0, 0, -d * .2));
  if (L.cloud) { [[-.2, 0], [.05, .08], [.3, 0]].forEach(p => h(SPH(), '#9aa1aa', p[0], .62 + p[1], 0, .22, .17, .2)); [-.2, .05, .3].forEach(x => h(SPH(), '#6fa8dc', x, .36, 0, .025, .06, .025)); }
  if (L.wing) {
    const wg = geo('wg', () => { const s = new T.Shape(); [[0, 0], [.72, .46], [.5, .14], [.78, 0], [.46, -.1], [.6, -.42], [0, -.26]].forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); return new T.ShapeGeometry(s); });
    [-1, 1].forEach(d => mk(g, wg, m('#3a2a4a', { ds: 1 }), d * F.rx * .92, F.c.y + .35, -.25, d * 1.1, 1.1, 1, 0, d * -.3, 0));
  }
  if (L.hphone) {
    mk(g, torus(1, .05, PI), m('#2b2b33', { r: .35 }), F.c.x, F.c.y, F.c.z, F.rx * 1.03, (top.y - F.c.y) * 1.06, 1);
    [-1, 1].forEach(d => mk(g, CYL(), m('#2b2b33', { r: .35 }), F.c.x + d * F.rx * 1.03, F.c.y, F.c.z, .19 * hs, .1, .19 * hs, 0, 0, PI / 2));
  }
  if (L.bandage && F.eyes !== false) { const b = put(F, .34, .62, .012); [0, PI / 2].forEach(r => mk(b, SPH(), m('#f0c79a'), 0, 0, 0, .13, .04, .012, 0, 0, r + .4)); }
  if (L.sweat) S('#7fc4ea', F.c.x + F.rx * .78, top.y - .2, F.c.z + F.rz * .45, .05, .09, .05, { r: .15 });
  if (L.sparkle) [[.95, .2, .3], [-1.0, .0, .2], [.6, .5, -.2]].forEach((p, i) => mk(g, OCT(), m('#f7d048', { e: '#f7d048', ei: .5 }), F.c.x + p[0] * F.rx * 1.15, top.y + p[1] * .4, p[2], .06 + i * .012, .12 + i * .02, .06 + i * .012));
  if (L.phone) mk(g, BOX(), m('#e9a7a0', { r: .3, m: .4 }), F.c.x + F.rx * .9, .34, F.rz * .86, .19, .32, .03, -.15, -.3, .12);

  if (L.small) g.scale.setScalar(.66);
  return g;
}

function face(g, m, F, L, mood, put) {
  const s = F.s || 1, md = mood || 'normal';
  const S = (h, col, x, y, z, sx, sy, sz, o) => mk(h, SPH(), m(col, o), x * s, y * s, z * s, sx * s, (sy == null ? sx : sy) * s, (sz == null ? sx : sz) * s);
  const A = (h, col, r, t, len, up, x, y, rot) => { const a = mk(h, torus(r, t, len), m(col), (x || 0) * s, (y || 0) * s, .005, s, s, s, 0, 0, (up ? 0 : PI) + (PI - len) / 2 + (rot || 0)); a.castShadow = false; return a; };
  const eu = F.eu == null ? .4 : F.eu, ev = F.ev == null ? .1 : F.ev, ecol = hx(L.eye || '1f1b1a');
  let st = L.eyes || 'dot';
  if (md === 'happy') st = 'closed'; else if (md === 'sad') st = 'uru'; else if (md === 'shock') st = 'wide';
  if (F.eyes !== false) [-1, 1].forEach(d => {
    const h = put(F, d * eu, ev, 0), col = (st === 'odd' && d > 0) ? hx(L.eye2 || 'c9902f') : ecol;
    switch (st) {
      case 'big': case 'odd': case 'uru':
        S(h, col === '#1f1b1a' ? '#3a2f2a' : col, 0, 0, 0, .115, .125, .055, { r: .2 }); S(h, K, 0, 0, .03, .07, .078, .04, { r: .15 });
        S(h, '#ffffff', -.04, .05, .06, .032, .032, .018, { r: .2, e: '#ffffff', ei: .7 });
        if (st === 'uru') S(h, '#ffffff', .04, -.04, .06, .02, .02, .012, { r: .2, e: '#ffffff', ei: .7 });
        break;
      case 'wide': S(h, '#ffffff', 0, 0, 0, .12, .13, .045, { r: .25 }); S(h, K, 0, 0, .03, .062, .07, .03, { r: .15 }); S(h, '#ffffff', -.02, .025, .055, .018, .018, .01, { e: '#ffffff', ei: .7 }); break;
      case 'sleepy': S(h, K, 0, -.01, 0, .085, .05, .045, { r: .2 }); S(h, hx(L.c || 'fffdf8'), 0, .035, .012, .1, .05, .05); A(h, K, .09, .014, PI * .7, true, 0, -.045); break;
      case 'closed': A(h, K, .075, .017, PI * .85, true, 0, -.03); break;
      case 'spiral': S(h, '#ffffff', 0, 0, 0, .115, .125, .04, { r: .3 }); mk(h, torus(.065, .012, PI * 2), m(K), 0, 0, .042 * s, s, s, s); S(h, K, d * .02, -.015, .04, .028, .03, .015); break;
      case 'x': [-1, 1].forEach(q => mk(h, SPH(), m(K), 0, 0, .01, .11 * s, .02 * s, .02 * s, 0, 0, q * PI / 4)); break;
      default: S(h, ecol, 0, 0, 0, .085, .098, .055, { r: .12 }); S(h, '#ffffff', -.03, .04, .05, .026, .026, .014, { r: .2, e: '#ffffff', ei: .7 });
    }
    if (md === 'angry') mk(h, SPH(), m(K), 0, .15 * s, .02, .13 * s, .028 * s, .025 * s, 0, 0, -d * .45);
    if (L.tear || md === 'sad') S(h, '#7fc4ea', d * .04, -.2, .03, .04, .07, .03, { r: .15 });
  });
  const nv = F.nv == null ? 0 : F.nv, mv = F.mv == null ? -.1 : F.mv;
  if (F.nose === 'dog') S(put(F, 0, nv + .02, 0), K, 0, 0, 0, .07, .055, .05, { r: .25 });
  else if (F.nose !== false) S(put(F, 0, nv, 0), '#ee93aa', 0, 0, 0, .042, .032, .03, { r: .35 });
  if (F.mouth !== false) {
    const h = put(F, 0, mv, 0);
    if (L.open || md === 'nyoon' || md === 'shock') { S(h, '#5a2a2a', 0, -.02, 0, .065, .085, .03, { r: .4 }); S(h, '#f28ca6', 0, -.06, .018, .04, .035, .02); }
    else if (L.lips) { [-1, 1].forEach(d => S(h, '#f28ca6', d * .035, .022, 0, .048, .036, .04, { r: .3 })); S(h, '#ee7f9c', 0, -.035, 0, .055, .04, .04, { r: .3 }); }
    else if (L.frown || md === 'sad' || md === 'angry') A(h, K, .06, .013, PI * .7, true, 0, -.06);
    else if (L.smirk) A(h, K, .07, .013, PI * .7, false, .01, .02, .3);
    else if (F.human) A(h, K, .09, .014, PI * .7, false, 0, .04);
    else { A(h, K, .05, .013, PI * .9, false, -.05, .02); A(h, K, .05, .013, PI * .9, false, .05, .02); }
    if (L.tongue || F.tongue) S(h, '#f28ca6', 0, -.055, .01, .035, .045, .02, { r: .35 });
    if (L.fang) [-1, 1].forEach(d => mk(h, CONE(), m('#ffffff'), d * .04 * s, -.03 * s, .02, .016 * s, .05 * s, .016 * s, PI));
    if (L.stache) { const sh = put(F, 0, mv + .07 * s, .012); [-1, 1].forEach(d => { const a = mk(sh, torus(.11, .028, PI * .95), m('#221c1b'), d * .13 * s, .02 * s, 0, s, s, s, 0, 0, PI + (PI - PI * .95) / 2 + d * .55); a.castShadow = false; }); }
    if (L.mask) S(put(F, 0, mv + .02, .02), '#ffffff', 0, 0, 0, .21, .13, .04, { r: .8 });
  }
  if (L.cheek || L.cheek2) [-1, 1].forEach(d => S(put(F, d * (eu + .27), ev - .2 * s, 0), L.cheek2 ? '#ff4f86' : '#ff9db8', 0, 0, 0, L.cheek2 ? .15 : .11, L.cheek2 ? .1 : .07, .02, { r: .6, op: .9 }));
  if (L.brow && F.eyes !== false) [-1, 1].forEach(d => mk(put(F, d * eu, ev + .2 * s, .005), SPH(), m('#1c1a1a'), 0, 0, 0, .15 * s, .042 * s, .03 * s, 0, 0, -d * .12));
  if ((L.glasses || L.shades) && F.eyes !== false) {
    const a = surf(F, -eu, ev).pos, b = surf(F, eu, ev).pos, w = a.distanceTo(b);
    [-1, 1].forEach(d => {
      const h = put(F, d * eu, ev, .05 * s);
      if (L.shades) S(h, '#151212', 0, 0, 0, .17, .115, .05, { r: .12 });
      else { const r = mk(h, torus(.15, .015, PI * 2), m('#221c1b', { r: .3 }), 0, 0, 0, s, s, s); r.castShadow = false; S(h, '#dff1ff', 0, 0, -.01, .145, .145, .01, { op: .28, r: .1 }); }
    });
    const br = put(F, 0, ev + .02, .08 * s); mk(br, SPH(), m('#221c1b'), 0, 0, 0, Math.max(.02, (w - .3 * s) / 2), .014, .014);
  }
}

/* ---------- 小物 ---------- */
const EMO = new Map();
function emojiTex(e) {
  let t = EMO.get(e);
  if (!t) {
    if (EMO.size > 40) { EMO.forEach(x => x.dispose()); EMO.clear(); }
    const cv = document.createElement('canvas'); cv.width = cv.height = 160; const x = cv.getContext('2d');
    x.font = '120px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 80, 88);
    t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; EMO.set(e, t);
  }
  return t;
}
function prop3d(e) {
  const g = new T.Group(), a = (geom, col, x, y, z, sx, sy, sz, o, rx, ry, rz) => mk(g, geom, mat(col, o), x, y, z, sx, sy, sz, rx, ry, rz);
  switch (e) {
    case '🍢': a(CYL(), '#d9b98a', 0, .75, 0, .025, 1.4, .025); [[.95, '#b5642a'], [.68, '#8fb85a'], [.42, '#b5642a']].forEach(p => a(SPH(), p[1], 0, p[0], 0, .17, .13, .17, { r: .35 })); g.rotation.z = -.35; g.position.y = .1; break;
    case '🍡': a(CYL(), '#d9b98a', 0, .7, 0, .025, 1.3, .025); [[1.05, '#f7a8c0'], [.75, '#fffdf8'], [.45, '#9fcf8a']].forEach(p => a(SPH(), p[1], 0, p[0], 0, .19)); g.rotation.z = -.3; break;
    case '🥖': a(SPH(), '#d9a05a', 0, .85, 0, .17, .85, .17, { r: .7 }); [-.4, 0, .4].forEach(y => a(SPH(), '#f1d3a0', 0, .85 + y, .12, .1, .05, .08, null, 0, 0, .5)); g.rotation.z = -.3; break;
    case '🍎': a(SPH(), '#f48fb1', 0, .42, 0, .44, .42, .44, { r: .2 }); a(CYL(), '#6a4a2a', 0, .9, 0, .02, .18, .02); a(SPH(), '#6fae5a', .12, .95, 0, .12, .02, .06); [-1, 1].forEach(d => { a(SPH(), '#ffffff', d * .15, .5, .38, .09, .09, .05); a(SPH(), K, d * .15 + d * .02, .49, .42, .035); }); a(SPH(), '#f28ca6', 0, .33, .42, .05, .07, .03); break;
    case '📱': a(BOX(), '#2a2a33', 0, .5, 0, .46, .86, .05, { r: .3, m: .4 }); a(BOX(), '#8fd0f0', 0, .5, .03, .4, .76, .01, { e: '#8fd0f0', ei: .6 }); g.rotation.set(-.15, -.3, .1); break;
    case '💧': a(CYL(), '#9fd6f0', 0, .42, 0, .2, .7, .2, { op: .7, r: .1 }); a(CYL(), '#ffffff', 0, .46, 0, .205, .26, .205); a(CYL(), '#3a7fd0', 0, .84, 0, .1, .12, .1); break;
    case '☕': a(CYL(), '#ffffff', 0, .28, 0, .28, .5, .28, { r: .3 }); a(CYL(), '#5a3a22', 0, .535, 0, .25, .01, .25); mk(g, torus(.16, .04, PI * 2), mat('#ffffff'), .3, .3, 0); a(CYL(), '#ffffff', 0, .02, 0, .42, .04, .42); break;
    case '🎤': a(SPH(), '#b8bcc4', 0, 1.0, 0, .2, .2, .2, { m: .7, r: .3 }); a(CYL(), '#22222a', 0, .52, 0, .07, .8, .07); g.rotation.z = -.4; break;
    case '💴': [0, 1, 2].forEach(i => a(BOX(), i === 2 ? '#cfe3c0' : '#b5cfa5', i * .03, .05 + i * .09, 0, .8, .08, .42, null, 0, i * .15, 0)); a(CYL(), '#8a9f7a', .06, .28, 0, .12, .005, .12); break;
    case '📚': [['#c9504a', 0], ['#4a7fb0', .12], ['#e0b23a', -.08]].forEach((p, i) => a(BOX(), p[0], 0, .09 + i * .17, 0, .7, .16, .5, { r: .7 }, 0, p[1], 0)); break;
    case '🎂': a(CYL(), '#fffaf2', 0, .26, 0, .5, .44, .5); a(CYL(), '#f7a8c0', 0, .5, 0, .51, .06, .51); for (let i = 0; i < 6; i++) { const q = i / 6 * PI * 2; a(SPH(), '#e23b3b', Math.cos(q) * .36, .58, Math.sin(q) * .36, .07); } break;
    case '🥤': a(CYL(), '#f58fb0', 0, .42, 0, .2, .8, .2, { m: .6, r: .3 }); a(CYL(), '#d9d9de', 0, .83, 0, .18, .03, .18, { m: .8, r: .3 }); break;
    case '🍜': mk(g, HS(), mat('#c9382f', { ds: 1 }), 0, .46, 0, .5, .42, .5, PI); a(CYL(), '#e8862e', 0, .42, 0, .46, .02, .46, { r: .2 }); a(SPH(), '#fffdf8', .1, .45, .05, .12, .04, .12); a(SPH(), '#6fae5a', -.15, .45, -.1, .08, .03, .08); break;
    case '💻': a(BOX(), '#b8bcc4', 0, .03, .1, .9, .05, .6, { m: .6, r: .3 }); a(BOX(), '#b8bcc4', 0, .38, -.22, .9, .62, .04, { m: .6, r: .3 }, -.2); a(BOX(), '#8fd0f0', 0, .38, -.2, .82, .54, .01, { e: '#8fd0f0', ei: .6 }, -.2); break;
    case '📷': a(BOX(), '#2a2a33', 0, .34, 0, .7, .44, .3, { r: .4 }); a(CYL(), '#55555f', 0, .34, .2, .16, .16, .16, { m: .5, r: .3 }, PI / 2); a(BOX(), '#2a2a33', -.18, .6, 0, .2, .1, .2); break;
    case '🪻': a(CYL(), '#5a8a4a', 0, .5, 0, .02, 1.0, .02); for (let i = 0; i < 9; i++) a(SPH(), '#6f8fe0', Math.cos(i * 2.4) * .08, .72 + i * .05, Math.sin(i * 2.4) * .08, .075); break;
    default: {
      const p = new T.Mesh(geo('pl', () => new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: emojiTex(e), transparent: true, alphaTest: .05 }));
      p.position.y = .7; p.scale.setScalar(1.25); g.add(p);
      const sh = new T.Mesh(SPH(), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .16 })); sh.scale.set(.42, .005, .2); sh.position.y = .012; g.add(sh);
    }
  }
  return g;
}

/* ---------- 背景セット ---------- */
const SIGN = new Map();
function signTex(text, fg, bg) {
  const k = text + fg + bg; let t = SIGN.get(k);
  if (!t) {
    const n = Array.from(text).length, cv = document.createElement('canvas'); cv.height = 128; cv.width = Math.max(128, n * 110 + 40);
    const x = cv.getContext('2d'); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, cv.width, cv.height); }
    x.fillStyle = fg; x.font = '800 96px "Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, cv.width / 2, 70, cv.width - 20);
    t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; SIGN.set(k, t);
  }
  return t;
}
function setHelpers(sc) {
  const h = {};
  h.box = (w, hh, d, col, x, y, z, o, rz) => { const b = mk(sc, BOX(), mat(col, Object.assign({ r: .8 }, o)), x, y, z, w, hh, d, 0, 0, rz || 0); b.receiveShadow = true; return b; };
  h.cyl = (r, hh, col, x, y, z, o, rx, rz) => mk(sc, CYL(), mat(col, Object.assign({ r: .7 }, o)), x, y, z, r, hh, r, rx || 0, 0, rz || 0);
  h.sph = (col, x, y, z, sx, sy, sz, o) => mk(sc, SPH(), mat(col, Object.assign({ r: .7 }, o)), x, y, z, sx, sy, sz);
  h.cone = (r, hh, col, x, y, z, o, rx) => mk(sc, CONE(), mat(col, Object.assign({ r: .7 }, o)), x, y, z, r, hh, r, rx || 0);
  h.floor = (col, o) => { const f = mk(sc, geo('fl', () => new T.PlaneGeometry(60, 40)), mat(col, Object.assign({ r: .9 }, o)), 0, 0, 0, 1, 1, 1, -PI / 2); f.castShadow = false; f.receiveShadow = true; return f; };
  h.wall = (col, z) => { const w = mk(sc, geo('wl', () => new T.PlaneGeometry(60, 20)), mat(col, { r: .95 }), 0, 6, z == null ? -3.2 : z); w.castShadow = false; w.receiveShadow = true; return w; };
  h.sign = (text, hh, x, y, z, fg, bg, rz) => { const t = signTex(text, fg, bg || ''), w = hh * t.image.width / t.image.height; const p = new T.Mesh(geo('pl', () => new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: t, transparent: !bg })); p.position.set(x, y, z); p.scale.set(w, hh, 1); if (rz) p.rotation.z = rz; sc.add(p); return p; };
  h.glow = (col, x, y, z, i, d) => { const l = new T.PointLight(new T.Color(col), i, d || 12); l.position.set(x, y, z); sc.add(l); };
  return h;
}
const SETS = {
  yakitori(h) {
    h.wall('#3a2217'); h.floor('#5a3a22'); h.box(14, 1.0, 1.0, '#8a5a33', 0, .5, -2.4); h.box(14, .08, 1.1, '#b57c48', 0, 1.04, -2.4);
    h.box(7.6, .8, .06, '#7a1f1f', 0, 3.7, -2.9); h.sign('やきとり赤羽', .58, 0, 3.7, -2.85, '#f4e6c8');
    [-3.4, 3.6].forEach(x => { h.sph('#e2452f', x, 2.6, -2.2, .38, .48, .38, { e: '#e2452f', ei: .7 }); h.cyl(.2, .08, '#1a100b', x, 3.06, -2.2); h.cyl(.2, .08, '#1a100b', x, 2.14, -2.2); });
    [[1.4, 1.9, .3], [1.8, 2.4, .24], [1.1, 2.7, .2]].forEach(p => h.sph('#ffffff', p[0], p[1], -2.3, p[2], p[2], p[2], { op: .18 }).castShadow = false);
    h.glow('#ffb060', 0, 3, 1.5, .5); return { bg: '#2a1810', hemi: .6, key: .6 };
  },
  konbini(h) {
    h.floor('#2a2f45'); h.box(10, 3.6, .5, '#f2f5f2', 0, 1.8, -3.2); h.box(10, .3, .54, '#3f9b5a', 0, 3.45, -3.2); h.box(10, .26, .54, '#3a7fd0', 0, 3.17, -3.2);
    h.sign('モフマート', .46, 0, 2.75, -2.92, '#3f9b5a');
    h.box(4.8, 1.9, .05, '#fff6c9', -2.0, 1.25, -2.93, { e: '#fff2b0', ei: .85 }); h.box(4.6, .06, .3, '#d8cf9c', -2.0, 1.2, -2.8); h.box(4.6, .06, .3, '#d8cf9c', -2.0, 1.75, -2.8);
    h.box(1.9, 2.2, .05, '#cfe9f7', 2.9, 1.1, -2.93, { e: '#cfe9f7', ei: .6 });
    h.sph('#f6efc2', 4.6, 4.9, -8, .5, .5, .5, { e: '#f6efc2', ei: 1 }); h.glow('#fff2c0', -1.5, 1.6, -1.2, .7, 9);
    return { bg: '#161d3a', hemi: .5, key: .45, keycol: '#b8c8ff' };
  },
  station(h) {
    h.floor('#a9a39a'); h.box(8.6, 3.8, .6, '#d9d5cc', 0, 1.9, -3.4); h.box(8.6, .85, .64, '#4a6f8a', 0, 3.38, -3.4); h.sign('モフ山駅', .55, -.4, 3.38, -3.06, '#ffffff');
    [-2.6, -.2, 2.2].forEach(x => h.box(1.6, 1.7, .05, '#8fb3c9', x, 1.6, -3.08, { r: .2 }));
    h.sph('#ffffff', 3.4, 3.38, -3.05, .3, .3, .04); h.box(.03, .2, .02, '#333', 3.4, 3.46, -3.0); h.box(.14, .03, .02, '#333', 3.46, 3.38, -3.0);
    h.box(16, .012, .14, '#ffffff', 0, .006, 1.7); [[-4.6, 4.4, -9], [3.6, 5.0, -10]].forEach(p => [[0, 0, .7], [.8, .2, .9], [1.7, 0, .65]].forEach(q => h.sph('#ffffff', p[0] + q[0], p[1] + q[1], p[2], q[2])));
    return { bg: '#bfe1f2', hemi: .85, key: .7 };
  },
  room(h) {
    h.wall('#efe4d0'); h.floor('#c79a6a', { r: .6 });
    h.box(2.9, 2.2, .06, '#ffffff', 2.7, 2.7, -3.16); h.box(2.6, 1.9, .07, '#a9d8f0', 2.7, 2.7, -3.15, { e: '#a9d8f0', ei: .55 }); h.box(.08, 1.9, .09, '#ffffff', 2.7, 2.7, -3.14); h.box(2.6, .08, .09, '#ffffff', 2.7, 2.7, -3.14);
    h.box(1.5, 1.1, .06, '#8a6a4a', -3.0, 2.9, -3.16); h.box(1.25, .85, .07, '#f7c9c0', -3.0, 2.9, -3.15);
    h.cyl(2.3, .02, '#e9b7a8', 0, .012, .2, { r: 1 }).receiveShadow = true;
    h.box(1.3, .7, .9, '#d9b48a', -3.9, .35, -2.4); h.cyl(.16, .34, '#b8644a', -3.9, .87, -2.4); h.sph('#6fa85c', -3.9, 1.3, -2.4, .34);
    return { bg: '#efe4d0', hemi: .85, key: .65 };
  },
  mountain(h) {
    h.floor('#8fc27a');
    h.sph('#fffdf8', 0, 2.0, -12, 6.0, 4.6, 3.2, { r: .6 }); [-1, 1].forEach(d => mk(h.sc, CONE(), mat('#fffdf8', { r: .6 }), d * 3.1, 6.4, -12, 1.0, 2.0, .6, 0, 0, -d * .3));
    [-1, 1].forEach(d => { h.sph('#1f1b1a', d * 1.7, 3.6, -9.0, .3, .34, .15); }); h.sph('#ee93aa', 0, 3.1, -8.85, .14, .1, .1);
    h.sph('#6fa85c', -7.5, -2.6, -6, 5); h.sph('#7fb86a', 8, -3.0, -7, 5.6); h.sph('#ffe08a', -5.4, 5.6, -11, .85, .85, .85, { e: '#ffe08a', ei: 1 });
    return { bg: '#bfe6f4', hemi: .9, key: .7 };
  },
  cafe(h) {
    h.wall('#dcefe2'); h.floor('#b9825a', { r: .6 });
    h.box(2.5, 1.6, .08, '#2f4a3c', -2.9, 2.8, -3.14); h.sign('MENU', .34, -2.9, 3.25, -3.08, '#ffffff'); [2.9, 2.6, 2.3].forEach((y, i) => h.box(1.7 - i * .3, .06, .02, '#bfe0c9', -3.0 - i * .1, y, -3.08));
    [[1.4, 3.5], [3.0, 3.85]].forEach(p => { h.cyl(.012, 2.4, '#555', p[0], p[1] + 1.3, -1.6); h.cone(.34, .3, '#f2b84a', p[0], p[1], -1.6, { e: '#f2b84a', ei: .6 }); });
    h.box(5.4, 1.15, .9, '#d9a276', 2.6, .57, -2.6); h.box(5.5, .08, 1.0, '#f1d9b8', 2.6, 1.18, -2.6);
    h.cyl(.16, .3, '#ffffff', 1.3, 1.37, -2.5); h.cyl(.22, .24, '#f7a8c0', 3.4, 1.34, -2.5);
    return { bg: '#dcefe2', hemi: .85, key: .65 };
  },
  mall(h) {
    h.wall('#d6d3cf'); h.floor('#c4beb4', { r: .35 });
    [-3.2, 0, 3.2].forEach(x => { h.box(2.8, 3.1, .1, '#a9a6a2', x, 1.55, -3.14); for (let i = 0; i < 9; i++) h.box(2.8, .04, .13, '#8d8a86', x, .3 + i * .33, -3.12); });
    h.box(2.0, .95, .04, '#ffffff', 0, 1.9, -3.04); h.sign('テナント', .34, 0, 2.1, -3.0, '#c33333'); h.sign('募集中', .34, 0, 1.7, -3.0, '#c33333');
    h.box(2.4, .08, .36, '#fbf6d8', -2.6, 4.3, -1.5, { e: '#fbf6d8', ei: .8 }); h.box(2.4, .08, .36, '#77736e', 2.8, 4.3, -1.5);
    return { bg: '#c9c6c2', hemi: .7, key: .5 };
  },
  lab(h) {
    h.wall('#dfeaf2'); h.floor('#b8c6d2', { r: .4 });
    [2.2, 3.2].forEach(y => h.box(3.4, .1, .5, '#9fb2c2', -2.9, y, -3.0));
    [[-4.0, '#8fd0c0'], [-3.2, '#f5b0c8'], [-2.4, '#f2c94c']].forEach((p, i) => { h.cone(.24, .46, p[1], p[0], 2.48, -3.0, { op: .75, r: .1 }); h.cyl(.06, .2, '#e6eef5', p[0], 2.78, -3.0, { op: .7 }); h.cyl(.14, .44, i % 2 ? '#8fd0c0' : '#b0a8f0', p[0] + .3, 3.47, -3.0, { op: .75, r: .1 }); });
    h.box(2.8, 1.8, .12, '#22303c', 2.6, 2.7, -3.1); [[-1, -.3], [-.5, .3], [0, -.1], [.5, .5], [1, .1]].forEach(p => h.sph('#6fe0a0', 2.6 + p[0], 2.7 + p[1], -3.02, .07, .07, .03, { e: '#6fe0a0', ei: 1 }));
    h.box(5.2, .95, .9, '#cfd9e2', 2.6, .47, -2.6); h.cyl(.2, .5, '#8fd0c0', 1.2, 1.2, -2.5, { op: .7, r: .1 });
    return { bg: '#dfeaf2', hemi: .9, key: .6 };
  },
  alley(h) {
    h.wall('#231b3a'); h.floor('#151026', { r: .25, m: .2 }); h.box(1.2, 8, 9, '#2b2244', -5.6, 4, -.5); h.box(1.2, 8, 9, '#2b2244', 5.9, 4, -.5);
    h.box(2.3, .9, .06, '#1a1430', -2.9, 3.1, -3.14); h.sign('裏モフ', .56, -2.9, 3.1, -3.08, '#ff8fc0');
    h.box(2.0, .8, .06, '#1a1430', 3.0, 2.2, -3.14); h.sign('飴あり', .5, 3.0, 2.2, -3.08, '#8ff0f4');
    h.sph('#f6efc2', .6, 5.2, -9, .5, .5, .5, { e: '#f6efc2', ei: 1 });
    h.cyl(.3, .7, '#3a3058', -4.2, .35, -2.2); h.cyl(.32, .06, '#4a4068', -4.2, .72, -2.2);
    h.glow('#ff5fa2', -2.6, 2.6, -1.4, 1.0, 9); h.glow('#5fe0e6', 3.0, 2.0, -1.4, .8, 9);
    return { bg: '#1c1630', hemi: .42, key: .4, keycol: '#c8b8ff' };
  },
  hotel(h) {
    h.wall('#e3d6a8'); h.floor('#7a6a4a');
    h.box(3.6, .6, 2.1, '#b8b0a0', -2.9, .3, -2.0); h.box(3.65, .22, 1.35, '#8a5a7a', -2.9, .68, -1.6); h.sph('#f4f1ea', -4.0, .78, -2.6, .5, .18, .34);
    h.box(2.3, 1.0, .06, '#6a4a2a', 2.8, 2.9, -3.16, null, -.13); h.sign('★1.2', .5, 2.8, 2.9, -3.1, '#c9902f', '#ffffff', -.13);
    h.sph('#8a7a3a', -1.2, 3.4, -3.18, .7, .9, .01, { op: .28 }).castShadow = false; h.sph('#8a7a3a', .4, 1.6, -3.18, .4, .3, .01, { op: .22 }).castShadow = false;
    h.cyl(.03, .9, '#555', 4.3, .45, -2.4); h.cone(.3, .36, '#d9c48a', 4.3, 1.05, -2.4, { e: '#d9c48a', ei: .3 });
    return { bg: '#e3d6a8', hemi: .7, key: .55, keycol: '#fff0c8' };
  },
  office(h) {
    h.wall('#e6ebee'); h.floor('#c9b79c', { r: .6 });
    h.box(3.4, 2.1, .05, '#bfe1f2', -2.9, 2.8, -3.16, { e: '#bfe1f2', ei: .5 }); for (let i = 0; i < 7; i++) h.box(3.4, .07, .1, '#ffffff', -2.9, 1.9 + i * .3, -3.1);
    h.box(3.4, .1, 1.2, '#dccbb0', 2.8, 1.0, -2.4); [-1.5, 1.5].forEach(d => h.box(.1, 1.0, 1.1, '#b8a88c', 2.8 + d, .5, -2.4));
    h.box(1.6, 1.0, .08, '#2a3440', 2.8, 1.8, -2.6); h.box(1.45, .85, .02, '#8fc4e8', 2.8, 1.8, -2.55, { e: '#8fc4e8', ei: .6 }); h.box(.14, .3, .1, '#5a6470', 2.8, 1.2, -2.6);
    h.cyl(.3, .5, '#b8644a', 4.8, .25, -2.2); [[0, 1.0, .5], [.25, 1.4, .36], [-.2, 1.5, .32]].forEach(p => h.sph('#5fa86a', 4.8 + p[0], p[1], -2.2, p[2]));
    return { bg: '#e6ebee', hemi: .9, key: .6 };
  },
  school(h) {
    h.floor('#9cc47f'); h.box(7.8, 3.5, 1.2, '#b8644a', 0, 1.75, -4.6); mk(h.sc, geo('rf', () => new T.ConeGeometry(1, 1, 4)), mat('#8a4432', { r: .8 }), 0, 4.2, -4.6, 6.0, 1.5, 1.4, 0, PI / 4);
    [-2.9, -1.6, 1.6, 2.9].forEach(x => [1.2, 2.6].forEach(y => h.box(.85, .95, .05, '#f6e9c8', x, y, -3.98, { e: '#f6e9c8', ei: .25 })));
    h.box(1.3, 1.8, .05, '#5a3324', 0, .9, -3.98); h.sign('モフ山MIT', .42, 0, 2.3, -3.96, '#ffffff'); h.sph('#ffffff', 0, 3.9, -3.9, .3, .3, .05);
    [[-5.0, -2.8], [5.2, -3.4]].forEach(p => { h.cyl(.16, 1.3, '#7a5a3a', p[0], .65, p[1]); h.sph('#6fa85c', p[0], 2.0, p[1], .95); });
    return { bg: '#c9e7f5', hemi: .9, key: .7 };
  },
  pinkmura(h) {
    h.floor('#f8c8d8');
    [[-3.6, '#f59ab8'], [3.8, '#b9dba0']].forEach(p => { h.box(2.6, 1.9, 1.8, '#fff6ee', p[0], .95, -3.8); h.sph(p[1], p[0], 2.05, -3.8, 1.75, .6, 1.3, { r: .35 }); h.cyl(1.5, .14, '#fff6ee', p[0], 1.92, -3.8); h.box(.6, 1.1, .05, p[1], p[0], .55, -2.88); });
    h.cyl(1.2, .34, '#e9dfe2', .2, .17, -4.4); h.cyl(1.05, .02, '#b9dba0', .2, .35, -4.4, { r: .15 }); h.cyl(.12, .9, '#e9dfe2', .2, .7, -4.4); h.sph('#b9dba0', .2, 1.22, -4.4, .22);
    [[-1.6, 5.2, -10], [4.0, 4.4, -9]].forEach(p => [[0, 0, .6], [.7, .15, .8], [1.5, 0, .55]].forEach(q => h.sph('#ffffff', p[0] + q[0], p[1] + q[1], p[2], q[2])));
    return { bg: '#ffe3ec', hemi: .95, key: .6, keycol: '#fff0f4' };
  },
  chill(h) {
    h.floor('#7fae6a'); h.sph('#f59a5a', 0, 2.2, -14, 3.0, 3.0, .2, { e: '#f59a5a', ei: .9 });
    [-5.0, -3.6, 3.6, 5.0].forEach((x, i) => [-.35, 0, .35].forEach(t => mk(h.sc, CONE(), mat('#4f8a4a', { r: .8 }), x + t * 1.2, .9 + (t ? 0 : .3), -2.6 - (i % 2) * .5, .22, 2.0, .1, 0, 0, -t * 1.2)));
    [[-2.5, 2.9], [2.8, 3.5], [0, 4.3]].forEach(p => h.sph('#ffffff', p[0], p[1], -3.5, 2.6, .22, .8, { op: .22 }).castShadow = false);
    return { bg: '#f6d9a0', hemi: .85, key: .6, keycol: '#ffd9a0' };
  },
  seoul(h) {
    h.floor('#22386a', { r: .2, m: .3 });
    [[-5.2, 3.0, 1.3], [-3.6, 4.4, 1.0], [3.6, 3.8, 1.2], [5.3, 2.8, 1.5]].forEach((p, i) => { h.box(p[2], p[1], 1, '#27325c', p[0], p[1] / 2, -7); for (let k = 0; k < 4; k++) h.box(.14, .18, .05, '#f6e39a', p[0] - .25 + (k % 2) * .5, .8 + k * (p[1] / 5) + (i % 2) * .2, -6.48, { e: '#f6e39a', ei: 1 }); });
    mk(h.sc, torus(1, .02, PI), mat('#e8862e', { e: '#e8862e', ei: .9 }), 0, .1, -5.2, 4.2, 1.7, 3); for (let i = -3; i <= 3; i++) h.box(.03, Math.cos(i / 4.2 * PI / 2 * 1.2) * 1.6, .03, '#e8862e', i * 1.05, Math.cos(i / 4.2 * PI / 2 * 1.2) * .8 + .1, -5.2, { e: '#e8862e', ei: .7 });
    h.box(9, .14, .5, '#3a4a7a', 0, .12, -5.2); h.sign('미친산', .62, -2.9, 3.9, -4.2, '#ff9db8');
    h.glow('#ffb070', 0, 2.5, 2, .5, 12); return { bg: '#17203f', hemi: .5, key: .5, keycol: '#b8c8ff' };
  },
  shanghai(h) {
    h.floor('#22090f', { r: .35 }); h.wall('#3a1420', -9);
    h.cyl(.3, 3.6, '#6a2638', 0, 1.8, -7); h.sph('#8a3048', 0, 2.5, -7, .7); h.sph('#8a3048', 0, 4.0, -7, .42); h.cone(.08, 1.2, '#8a3048', 0, 4.9, -7);
    [[-4.6, 3.2, 1.4], [-2.9, 2.2, 1.1], [3.2, 2.6, 1.2], [4.9, 3.6, 1.4]].forEach(p => h.box(p[2], p[1], 1, '#5a2030', p[0], p[1] / 2, -7.5));
    [-4.2, -1.6, 1.8, 4.4].forEach((x, i) => { h.sph('#e2352f', x, 4.1 - (i % 2) * .25, -2.6, .34, .42, .34, { e: '#e2352f', ei: .7 }); h.cyl(.05, .3, '#f2c94c', x, 3.55 - (i % 2) * .25, -2.6); });
    h.box(3.6, .8, .06, '#22090f', 3.0, 2.4, -3.3); h.sign('毛福山商城', .5, 3.0, 2.4, -3.24, '#f2c94c');
    h.glow('#ff6050', 0, 3, 1, .7, 12); return { bg: '#3a1420', hemi: .5, key: .5, keycol: '#ffd0c0' };
  },
  stage(h) {
    h.wall('#201832'); h.floor('#3a2a4a', { r: .3 });
    [[-3.4, '#ff7ab0'], [0, '#fff3b0'], [3.4, '#7ad6ff']].forEach(p => { const c = mk(h.sc, geo('sp', () => new T.ConeGeometry(1, 1, 28, 1, true)), mat(p[1], { op: .13, e: p[1], ei: .8, ds: 1 }), p[0], 3.6, -1.4, 1.5, 7.4, 1.5); c.castShadow = false; });
    for (let i = 0; i < 8; i++) { const x = -5.6 + i * 1.6, y = -.25 + (i % 3) * .12; h.sph('#0d0a14', x, y, 4.4, .78, .6, .6).castShadow = false; [-1, 1].forEach(d => mk(h.sc, CONE(), mat('#0d0a14'), x + d * .4, y + .62, 4.4, .13, .3, .08, 0, 0, -d * .3).castShadow = false); }
    h.glow('#ff7ab0', -3, 3, 2, .6, 12); h.glow('#7ad6ff', 3, 3, 2, .6, 12);
    return { bg: '#191326', hemi: .45, key: .8 };
  },
  sky(h) {
    h.floor('#f4fbff', { r: 1 });
    [[-4.2, 3.0, -6], [3.4, 3.9, -7], [-.5, 4.9, -9], [4.6, .4, -3.6], [-5.0, .3, -3.2]].forEach(p => [[0, 0, .8], [.9, .25, 1.05], [1.9, 0, .75], [1.0, -.3, .8]].forEach(q => h.sph('#ffffff', p[0] + q[0], p[1] + q[1], p[2], q[2], q[2] * .8, q[2])));
    return { bg: '#bfe3f6', hemi: 1.0, key: .55 };
  }
};

/* ---------- 撮影 ---------- */
function lights(sc, o) {
  o = o || {};
  sc.add(new T.HemisphereLight(0xffffff, 0x9d94a8, (o.hemi == null ? .82 : o.hemi) * .58));
  const d = new T.DirectionalLight(new T.Color(o.keycol || '#ffffff'), (o.key == null ? .62 : o.key) * .95);
  d.position.set(3.2, 7.5, 6); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.radius = 5; d.shadow.bias = -.0006;
  const c = d.shadow.camera; c.left = -7; c.right = 7; c.top = 7; c.bottom = -7; c.near = .5; c.far = 30; sc.add(d);
  const f = new T.PointLight(0xffffff, o.fill == null ? .1 : o.fill, 30); f.position.set(-4, 2.5, 5); sc.add(f);
}
function fitCam(cam, obj, pad) {
  const b = new T.Box3().setFromObject(obj), c = b.getCenter(V(0, 0, 0)), s = b.getSize(V(0, 0, 0));
  const half = Math.max(s.y, s.x / cam.aspect) / 2 * (pad || 1.16), dist = half / Math.tan(cam.fov * PI / 360) + s.z / 2;
  cam.position.set(c.x, c.y + dist * .2, c.z + dist); cam.lookAt(c.x, c.y - s.y * .03, c.z); return { c, s, dist };
}
function avatarScene(L, tint) {
  const sc = new T.Scene(); sc.background = new T.Color(tint || '#e6ecf2');
  lights(sc, { hemi: .8, key: .6 });
  const fl = new T.Mesh(geo('sf', () => new T.PlaneGeometry(40, 40)), new T.ShadowMaterial({ opacity: .16 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; sc.add(fl);
  const g = build(L); sc.add(g); return { sc, g };
}
M3.avatarURL = function (L, tint) {
  if (!M3.ok) return null;
  try {
    const { sc, g } = avatarScene(L, tint), cam = new T.PerspectiveCamera(26, 1, .1, 100);
    g.rotation.y = -.12; fitCam(cam, g, 1.1);
    R.setSize(176, 176, false); R.render(sc, cam);
    return R.domElement.toDataURL('image/jpeg', .9);
  } catch (e) { return null; }
};
let c2;
M3.sceneURL = function (im, L, withL) {
  if (!M3.ok) return null;
  try {
    const sc = new T.Scene(), h = setHelpers(sc); h.sc = sc;
    const o = (SETS[im.bg] || SETS.sky)(h); sc.background = new T.Color(o.bg); lights(sc, o);
    const g = build(L, im.mood); g.position.set(withL ? .5 : -.5, 0, .2); g.rotation.y = .14;
    if (im.mood === 'nyoon') { g.scale.y *= 1.6; g.scale.x *= .88; g.scale.z *= .88; }
    sc.add(g);
    if (withL) { const w = build(withL, 'normal'); w.position.set(-2.3, 0, -.5); w.rotation.y = .35; w.scale.multiplyScalar(.92); sc.add(w); }
    if (im.prop) { const p = prop3d(im.prop); p.position.set(withL ? 2.75 : 2.15, p.position.y, .7); p.rotation.y -= .2; sc.add(p); }
    const cam = new T.PerspectiveCamera(30, 1.6, .1, 120); cam.position.set(.35, 2.05, 8.3); cam.lookAt(.25, 1.12, 0);
    R.setSize(640, 400, false); R.render(sc, cam);
    if (!c2) { c2 = document.createElement('canvas'); c2.width = 640; c2.height = 400; }
    const x = c2.getContext('2d'); x.drawImage(R.domElement, 0, 0, 640, 400);
    if (im.cap) {
      x.save(); x.translate(26, 24); x.rotate(-.05); x.font = '800 30px "Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif';
      const w = Math.min(560, x.measureText(im.cap).width + 36); x.fillStyle = '#fff'; x.strokeStyle = '#3b2f2b'; x.lineWidth = 4;
      x.beginPath(); const r = 12; x.moveTo(r, 0); x.arcTo(w, 0, w, 52, r); x.arcTo(w, 52, 0, 52, r); x.arcTo(0, 52, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#3b2f2b'; x.textBaseline = 'middle'; x.fillText(im.cap, 18, 28, w - 30); x.restore();
    }
    return c2.toDataURL('image/jpeg', .86);
  } catch (e) { return null; }
};

/* ---------- プロフィールの回せる3Dビュー ---------- */
let VW = null;
M3.viewer = function (box, L, tint) {
  if (!M3.ok || !box) return;
  try {
    if (!VW) {
      const r = new T.WebGLRenderer({ antialias: true }); r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
      r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      const cv = r.domElement; cv.className = 'v3dc'; cv.setAttribute('aria-label', '3Dモデル。ドラッグで回せます'); cv.setAttribute('role', 'img');
      VW = { r, cv, cam: new T.PerspectiveCamera(26, 1, .1, 100), key: '', drag: null, ry: -.2, rx: 0, raf: 0, still: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches };
      cv.addEventListener('pointerdown', e => { VW.drag = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (er) { } });
      cv.addEventListener('pointermove', e => { if (!VW.drag) return; VW.ry += (e.clientX - VW.drag.x) * .012; VW.rx = Math.max(-.5, Math.min(.6, VW.rx + (e.clientY - VW.drag.y) * .008)); VW.drag = { x: e.clientX, y: e.clientY }; VW.touched = true; if (VW.still) draw(); });
      ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { VW.drag = null; }));
    }
    const key = JSON.stringify(L) + tint;
    if (key !== VW.key) {
      VW.key = key; const a = avatarScene(L, tint); VW.sc = a.sc; VW.g = a.g; VW.ry = -.2; VW.rx = 0; VW.touched = false;
      VW.piv = new T.Group(); a.sc.add(VW.piv); VW.piv.add(a.g);
      const f = fitCam(VW.cam, a.g, 1.18); VW.cam.position.set(f.c.x, f.c.y + f.dist * .2, f.c.z + f.dist * 1.04); VW.cam.lookAt(f.c.x, f.c.y, f.c.z);
    }
    if (VW.cv.parentNode !== box) box.appendChild(VW.cv);
    const w = box.clientWidth || 200; VW.r.setSize(w, w, false);
    cancelAnimationFrame(VW.raf); loop();
  } catch (e) { }
};
function draw() { VW.piv.rotation.y = VW.ry; VW.g.rotation.x = VW.rx; VW.r.render(VW.sc, VW.cam); }
function loop() {
  if (!VW.cv.isConnected) return;
  if (!VW.drag && !VW.touched && !VW.still) VW.ry += .008;
  draw(); if (!VW.still) VW.raf = requestAnimationFrame(loop);
}
})();
