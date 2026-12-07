// =============================================================================
// Nails: geometry conforming to the fingertip, shapes, paint canvases, material
// Canvas space: x across the nail (left->right), y from the cuticle side (top) to the tip (bottom)
// =============================================================================
var NAIL_SHAPES = [
  { id: 'square', name: 'スクエア' }, { id: 'squoval', name: 'スクエアオフ' }, { id: 'round', name: 'ラウンド' },
  { id: 'oval', name: 'オーバル' }, { id: 'almond', name: 'アーモンド' }, { id: 'point', name: 'ポイント' }
];
var NAIL_CW = 160;          // canvas width (px)
var NAIL_MAXFREE = 0.013;   // max free edge length (m)

function shapeHalfWidth(type, s, Ln, Lbed, bodyW) {
  // half-width at distance s from cuticle, nail total length Ln
  var base = bodyW * (0.80 + 0.20 * smooth(0, 0.32 * Lbed, s));
  if (s > Lbed) base *= 1 - 0.05 * Math.min(1, (s - Lbed) / 0.01);
  var e = Ln - s; if (e <= 0) return type === 'square' || type === 'squoval' ? 0 : 0;
  var a, t;
  switch (type) {
    case 'square': a = 0.00055; if (e < a) return (base - a) + Math.sqrt(Math.max(0, a * a - (a - e) * (a - e))); return base;
    case 'squoval': a = base * 0.38; if (e < a) return (base - a) + Math.sqrt(Math.max(0, a * a - (a - e) * (a - e))); return base;
    case 'round': a = base; if (e < a) return Math.sqrt(Math.max(0, a * a - (a - e) * (a - e))); return base;
    case 'oval': a = Math.min(base * 1.7, Ln * 0.6); if (e < a) { t = (a - e) / a; return base * Math.sqrt(Math.max(0, 1 - t * t)); } return base;
    case 'almond': a = Math.min(base * 2.6, Ln * 0.62); if (e < a) { t = (a - e) / a; return base * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.1))) * (1 - 0.12 * t); } return base;
    case 'point': a = Math.min(base * 3.6, Ln * 0.7); if (e < a) { t = (a - e) / a; return base * Math.pow(Math.max(0, 1 - Math.pow(t, 1.25)), 0.85); } return base;
  }
  return base;
}

// ---- per-finger surface heightmap (distal-bone local frame) -------------------
function nailHeightMap(hand, fi) {
  var fg = hand.fingers[fi], d = hand.H.skeleton.bones[fg.distal];
  var sdf = HANDGEN.fingerSDF(hand.H, fi);
  var nl = fg.nail, L3 = d.len, r3 = d.r1;
  var zb = L3 + r3 * 0.42;
  var Wc = nl.hw + 0.0033, zA = nl.zc - 0.0045, zE = zb + NAIL_MAXFREE + 0.001;
  var step = 0.0002, nx = Math.ceil(2 * Wc / step) + 1, nz = Math.ceil((zE - zA) / step) + 1;
  var Hm = new Float32Array(nx * nz), hit = new Uint8Array(nx * nz);
  var f = d.frame, top = nl.yTop + 0.006;
  for (var k = 0; k < nz; k++) {
    var z = zA + k * step;
    for (var i = 0; i < nx; i++) {
      var x = -Wc + i * step, y = top, ok = 0;
      for (var it = 0; it < 48; it++) {
        var w = HANDGEN.toWorld(f, [x, y, z]);
        var dd = sdf(w[0], w[1], w[2]);
        if (dd < 0.00003) { ok = 1; break; }
        y -= Math.max(dd * 0.9, 0.00004);
        if (y < -r3 * 0.6) break;
      }
      Hm[i + k * nx] = y; hit[i + k * nx] = ok;
    }
  }
  return { nx: nx, nz: nz, step: step, Wc: Wc, zA: zA, zE: zE, zb: zb, zc: nl.zc, hw: nl.hw, H: Hm, hit: hit, yTop: nl.yTop };
}
function hmSample(hm, x, z) {
  var fx = (x + hm.Wc) / hm.step, fz = (z - hm.zA) / hm.step;
  var i = clamp(Math.floor(fx), 0, hm.nx - 2), k = clamp(Math.floor(fz), 0, hm.nz - 2), tx = clamp(fx - i, 0, 1), tz = clamp(fz - k, 0, 1);
  var a = hm.H[i + k * hm.nx], b = hm.H[i + 1 + k * hm.nx], c = hm.H[i + (k + 1) * hm.nx], d = hm.H[i + 1 + (k + 1) * hm.nx];
  return lerp(lerp(a, b, tx), lerp(c, d, tx), tz);
}
function hmHit(hm, x, z) { var i = clamp(Math.round((x + hm.Wc) / hm.step), 0, hm.nx - 1), k = clamp(Math.round((z - hm.zA) / hm.step), 0, hm.nz - 1); return hm.hit[i + k * hm.nx]; }
// height of the nail plate (follows the bed, then extends straight from the hyponychium)
function plateY(hm, x, z) {
  var zb = hm.zb;
  if (z <= zb) return hmSample(hm, x, Math.min(z, zb));
  var y0 = hmSample(hm, x, zb), y1 = hmSample(hm, x, zb - 0.0012);
  var slope = clamp((y0 - y1) / 0.0012, -0.30, 0.04);
  var dz = z - zb;
  return y0 + slope * dz - 1.2 * dz * dz;
}

// ---- nail object -------------------------------------------------------------
function createNail(hand, fi) {
  var hm = nailHeightMap(hand, fi);
  var Lc = hm.zE - hm.zA, Wd = 2 * hm.Wc;
  var W = NAIL_CW, H = Math.round(clamp(W * Lc / Wd, 280, 440));
  var n = {
    hand: hand, fi: fi, hm: hm, W: W, H: H, ppmX: W / (Wd * 1000), ppmY: H / (Lc * 1000), mmW: Wd * 1000, mmH: Lc * 1000,
    col: mkCanvas(W, H), mask: mkCanvas(W, H), fxD: new Uint8Array(W * H * 4), covD: new Uint8Array(W * H * 4),
    shape: { type: 'round', len: 0.0015 }, prevShape: null, morph: 1,
    p: { cuticle: 1, oil: 0, wet: 0, cured: 0, glitType: 0, glitCol: '#ffffff', chromeType: 0, magCol: '#ffffff', magPos: [0.5, 0.5], magDir: 0, magSet: 0, shiftCol: '#7fd6ff' },
    parts: [], dirty: { col: true, fx: true, cov: true }
  };
  n.ppm = (n.ppmX + n.ppmY) / 2;
  n.gCol = n.col.getContext('2d'); n.gMask = n.mask.getContext('2d');
  n.texCol = toTex(n.col, { aniso: 4 });
  n.texFx = new THREE.DataTexture(n.fxD, W, H, THREE.RGBAFormat); n.texCov = new THREE.DataTexture(n.covD, W, H, THREE.RGBAFormat);
  [n.texFx, n.texCov].forEach(function (t) { t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; });
  // v of cuticle / hyponychium in canvas units
  n.vZc = (hm.zc - hm.zA) / Lc; n.vZb = (hm.zb - hm.zA) / Lc;
  n.texMask = toTex(n.mask, { srgb: false, nomip: true });
  n.mat = makeNailMaterial(n);
  n.decalMat = makeDecalMaterial(n);
  var bone = hand.bones[hand.fingers[fi].distal];
  n.bone = bone;
  n.group = new THREE.Group(); bone.add(n.group);
  // bone-local: our frame == bone local frame (bone rest quaternion is the frame) — so no transform needed
  buildDecalMesh(n);
  rebuildNailMesh(n);
  return n;
}
function nailLenNatural(n) { return n.hm.zb - n.hm.zc; }
// canvas coords helpers
function nailXZtoUV(n, x, z) { return [(x + n.hm.Wc) / (2 * n.hm.Wc), (z - n.hm.zA) / (n.hm.zE - n.hm.zA)]; }
function nailUVtoXZ(n, u, v) { return [u * 2 * n.hm.Wc - n.hm.Wc, n.hm.zA + v * (n.hm.zE - n.hm.zA)]; }

function nailOutline(n, sh) {
  // returns array of [x,z] (bone-local) around the nail
  var hm = n.hm, Lbed = hm.zb - hm.zc + 0.0002, Ln = Lbed + sh.len, bodyW = hm.hw;
  var pts = [], NS = 40;
  var type = sh.type;
  function hwAt(s) { var a = shapeHalfWidth(type, s, Ln, Lbed, bodyW); if (n.prevShape && n.morph < 1) a = lerp(shapeHalfWidth(n.prevShape.type, s, Ln, Lbed, bodyW), a, n.morph); return a; }
  for (var i = 0; i <= NS; i++) { var s = Ln * i / NS; var w = hwAt(s); pts.push([w, hm.zc - 0.0004 + s + 0.0018 * (1 - i / NS) * 0]); }
  return { hwAt: hwAt, Ln: Ln, Lbed: Lbed };
}

function rebuildNailMesh(n) {
  var sh = n.shape, O = nailOutline(n, sh), hm = n.hm;
  var NU = 13, NV = 30, Ln = O.Ln;
  var top = [], uvs = [], side = [];
  var thick = 0.00042, lift = 0.00022;
  function vS(j) { var t = j / NV; return Ln * (1 - Math.pow(1 - t, 1.25)); } // denser near the tip
  var rows = [];
  for (var j = 0; j <= NV; j++) {
    var s = vS(j), hw = O.hwAt(s), row = [];
    for (var i = 0; i <= NU; i++) {
      var u = (i / NU) * 2 - 1;
      var x = u * hw;
      var z = hm.zc - 0.0005 + s + 0.0019 * u * u * Math.pow(1 - s / Ln, 3);
      var y = plateY(hm, x, z) + lift;
      var tuck = 1 - smooth(0, 0.0013, s);
      y -= tuck * 0.0011;
      // C-curve sharpening toward the free edge on long nails
      if (z > hm.zb) y -= (z - hm.zb) * 0.06 * u * u;
      row.push([x, y, z]);
    }
    rows.push(row);
  }
  var P = [], UV = [], S = [], I = [], NU2 = [];
  var curJ = 0, curI = 0;
  function pushV(p, s_) { var uv = nailXZtoUV(n, p[0], p[2]); P.push(p[0], p[1], p[2]); UV.push(uv[0], 1 - uv[1]); S.push(s_); NU2.push((curI / NU) * 2 - 1, vS(curJ) / Ln); return P.length / 3 - 1; }
  // top
  var tIdx = [];
  for (var j = 0; j <= NV; j++) { tIdx.push([]); for (var i = 0; i <= NU; i++) { curJ = j; curI = i; tIdx[j].push(pushV(rows[j][i], 1)); } }
  for (var j = 0; j < NV; j++) for (var i = 0; i < NU; i++) { var a = tIdx[j][i], b = tIdx[j][i + 1], c = tIdx[j + 1][i + 1], d = tIdx[j + 1][i]; I.push(a, d, b, b, d, c); }
  // bottom (offset down)
  var bIdx = [];
  for (var j = 0; j <= NV; j++) { bIdx.push([]); for (var i = 0; i <= NU; i++) { curJ = j; curI = i; var p = rows[j][i]; bIdx[j].push(pushV([p[0] * 0.985, p[1] - thick, p[2] - 0.0001], 0)); } }
  for (var j = 0; j < NV; j++) for (var i = 0; i < NU; i++) { var a = bIdx[j][i], b = bIdx[j][i + 1], c = bIdx[j + 1][i + 1], d = bIdx[j + 1][i]; I.push(a, b, d, b, c, d); }
  // rim (sides + tip)
  var ring = [];
  for (var j = 0; j <= NV; j++) ring.push([j, NU]);
  for (var i = NU - 1; i >= 0; i--) ring.push([NV, i]);
  for (var j = NV - 1; j >= 0; j--) ring.push([j, 0]);
  for (var r = 0; r < ring.length - 1; r++) {
    var A = ring[r], B = ring[r + 1];
    curJ = A[0]; curI = A[1];
    var t0 = pushV(rows[A[0]][A[1]], 0.5), t1 = pushV(rows[B[0]][B[1]], 0.5);
    var pa = rows[A[0]][A[1]], pb = rows[B[0]][B[1]];
    var b0 = pushV([pa[0] * 0.985, pa[1] - thick, pa[2] - 0.0001], 0.5), b1 = pushV([pb[0] * 0.985, pb[1] - thick, pb[2] - 0.0001], 0.5);
    I.push(t0, b0, t1, t1, b0, b1);
  }
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(S, 1));
  g.setAttribute('aNU', new THREE.Float32BufferAttribute(NU2, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  if (n.mesh) { n.mesh.geometry.dispose(); n.mesh.geometry = g; }
  else { n.mesh = new THREE.Mesh(g, n.mat); n.mesh.receiveShadow = true; n.mesh.castShadow = true; n.mesh.userData.nail = n; n.group.add(n.mesh); }
  n.outline = O;
  drawNailMask(n);
}

function drawNailMask(n) {
  var g = n.gMask, W = n.W, H = n.H, O = n.outline, hm = n.hm;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#fff'; g.beginPath();
  var NS = 48, pts = [];
  for (var i = 0; i <= NS; i++) { var s = O.Ln * i / NS; pts.push([O.hwAt(s), hm.zc - 0.0005 + s]); }
  function P(x, z) { var uv = nailXZtoUV(n, x, z); return [uv[0] * W, uv[1] * H]; }
  for (var i = 0; i <= NS; i++) { var q = P(pts[i][0], pts[i][1] + 0.0019 * Math.pow(1 - i / NS, 3)); if (i === 0) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); }
  for (var i = NS; i >= 0; i--) { var q = P(-pts[i][0], pts[i][1] + 0.0019 * Math.pow(1 - i / NS, 3)); g.lineTo(q[0], q[1]); }
  // cuticle arc (center slightly further back)
  var hw0 = O.hwAt(0);
  for (var i = 0; i <= 16; i++) { var u = -1 + 2 * i / 16; var q = P(u * hw0, hm.zc - 0.0005 + 0.0019 * u * u); g.lineTo(q[0], q[1]); }
  g.closePath(); g.fill();
  n.maskData = g.getImageData(0, 0, W, H).data;
  if (n.texMask) n.texMask.needsUpdate = true;
  // bounding box in canvas px
  var p0 = P(-hm.hw, hm.zc - 0.0005), p1 = P(hm.hw, hm.zc - 0.0005 + O.Ln);
  n.nailBox = [p0[0], p0[1], p1[0], p1[1]];
  n.areaPx = 0; for (var k = 3; k < n.maskData.length; k += 4) if (n.maskData[k] > 127) n.areaPx++;
}
function nailMaskAt(n, x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= n.W || y >= n.H) return 0; return n.maskData[(x + y * n.W) * 4 + 3] / 255; }

// ---- skin decal (overflow paint on skin) + invisible paint proxy --------------
function buildDecalMesh(n) {
  var hm = n.hm, NX = 30, NZ = Math.round(30 * (hm.zE - hm.zA) / (2 * hm.Wc));
  var P = [], UV = [], A = [], valid = [];
  for (var k = 0; k <= NZ; k++) for (var i = 0; i <= NX; i++) {
    var u = i / NX, v = k / NZ, x = -hm.Wc + u * 2 * hm.Wc, z = hm.zA + v * (hm.zE - hm.zA);
    var ok = hmHit(hm, x, z) && z < hm.zb + 0.0012;
    var y = ok ? hmSample(hm, x, z) + 0.00012 : plateY(hm, clamp(x, -hm.hw, hm.hw), Math.max(z, hm.zA)) + 0.0003;
    P.push(x, y, z); UV.push(u, 1 - v); A.push(ok ? 1 : 0); valid.push(ok);
  }
  var Iall = [], Ival = [];
  for (var k = 0; k < NZ; k++) for (var i = 0; i < NX; i++) {
    var a = i + k * (NX + 1), b = a + 1, c = a + NX + 2, d = a + NX + 1;
    Iall.push(a, d, b, b, d, c);
    if (valid[a] && valid[b] && valid[c] && valid[d]) Ival.push(a, d, b, b, d, c);
  }
  var pos = new THREE.Float32BufferAttribute(P, 3), uv = new THREE.Float32BufferAttribute(UV, 2);
  var gD = new THREE.BufferGeometry(); gD.setAttribute('position', pos); gD.setAttribute('uv', uv); gD.setAttribute('aValid', new THREE.Float32BufferAttribute(A, 1)); gD.setIndex(Ival); gD.computeVertexNormals();
  var gP = new THREE.BufferGeometry(); gP.setAttribute('position', pos.clone()); gP.setAttribute('uv', uv.clone()); gP.setIndex(Iall); gP.computeBoundingSphere();
  n.decal = new THREE.Mesh(gD, n.decalMat); n.decal.renderOrder = 2; n.group.add(n.decal);
  var pm = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
  n.proxy = new THREE.Mesh(gP, pm); n.proxy.userData.nail = n; n.group.add(n.proxy);
}

// ---- materials -----------------------------------------------------------------
var NAIL_SHARED = null;
function nailShared() {
  if (!NAIL_SHARED) NAIL_SHARED = { uTime: { value: 0 }, uKeyDir: { value: new THREE.Vector3(0.3, 1, 0.4).normalize() }, uFillDir: { value: new THREE.Vector3(-0.6, 0.4, -0.3).normalize() }, uFace: { value: null } };
  return NAIL_SHARED;
}
function makeNailMaterial(n) {
  var S = nailShared();
  var U = {
    tFx: { value: n.texFx }, tCov: { value: n.texCov },
    uMm: { value: new THREE.Vector2(n.mmW, n.mmH) },
    uZb: { value: n.vZb }, uZc: { value: n.vZc },
    uCuticle: { value: 1 }, uOil: { value: 0 }, uWet: { value: 0 },
    uBed: { value: new THREE.Color('#e9a9a6') }, uDark: { value: 0 },
    uGlitCol: { value: new THREE.Color('#ffffff') }, uGlitType: { value: 0 },
    uChromeType: { value: 0 }, uMagCol: { value: new THREE.Color('#ffffff') }, uMagPos: { value: new THREE.Vector2(0.5, 0.5) }, uMagDir: { value: 0 }, uMagSet: { value: 0 },
    uShiftCol: { value: new THREE.Color('#7fd6ff') },
    uFaceAmt: { value: 0 }, uBleed: { value: 0 }, uUnder: { value: 0 }, uUnderPos: { value: new THREE.Vector2(0.5, 0.5) }, uTeeth: { value: 0 }, uLift: { value: 0 }, uHi: { value: 0 }
  };
  var m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.05, map: n.texCol });
  m.userData.U = U;
  m.onBeforeCompile = function (sh) {
    for (var k in U) sh.uniforms[k] = U[k];
    sh.uniforms.uTime = S.uTime; sh.uniforms.uKeyDir = S.uKeyDir; sh.uniforms.uFillDir = S.uFillDir; sh.uniforms.uFace = S.uFace;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aSide; attribute vec2 aNU; varying float vSide; varying vec2 vNU; uniform float uLift; uniform float uZb;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSide = aSide; vNU = aNU;\n{ float vv = 1.0 - uv.y; transformed.y += uLift * smoothstep(uZb - 0.12, uZb + 0.05, vv) * 0.0022; }');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NAIL_FRAG_PARS)
      .replace('#include <map_fragment>', NAIL_FRAG_MAP)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = nRough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = nMetal;')
      .replace('#include <normal_fragment_maps>', NAIL_FRAG_NORMAL)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = nCC; material.clearcoatRoughness = max(nCCR, 0.03);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + NAIL_FRAG_EMIT);
  };
  m.customProgramCacheKey = function () { return 'pp-nail'; };
  return m;
}
var NAIL_FRAG_PARS = [
  'varying float vSide; varying vec2 vNU;',
  'uniform sampler2D tFx; uniform sampler2D tCov; uniform sampler2D uFace;',
  'uniform vec2 uMm; uniform float uZb; uniform float uZc; uniform float uCuticle; uniform float uOil; uniform float uWet;',
  'uniform vec3 uBed; uniform float uDark; uniform vec3 uGlitCol; uniform float uGlitType; uniform float uChromeType;',
  'uniform vec3 uMagCol; uniform vec2 uMagPos; uniform float uMagDir; uniform float uMagSet; uniform vec3 uShiftCol;',
  'uniform float uFaceAmt; uniform float uBleed; uniform float uUnder; uniform vec2 uUnderPos; uniform float uTeeth; uniform float uHi;',
  'uniform float uTime; uniform vec3 uKeyDir; uniform vec3 uFillDir;',
  GLSL_NOISE,
  'vec3 ppRainbow(float t){ return 0.55 + 0.45*cos(6.2831*(vec3(0.0,0.33,0.67)+t)); }',
  'float nRough; float nMetal; float nCC; float nCCR; vec3 nEmit; float nGlit; vec3 nGlitCol; vec3 nGlitTilt; float nChrome; float nMag; float nShift; float hProc;'
].join('\n');
var NAIL_FRAG_MAP = [
  'vec2 cuv = vec2(vUv.x, 1.0 - vUv.y);',
  'vec4 pc = texture2D(map, vUv); pc = mapTexelToLinear(pc);',
  'vec4 fxs = texture2D(tFx, vUv); vec4 cvs = texture2D(tCov, vUv);',
  'float vv = cuv.y;',
  'float bed = smoothstep(uZb + 0.004, uZb - 0.006, vv);',
  'vec3 nat = mix(vec3(0.93,0.90,0.84), uBed, bed);',
  'float lx = (cuv.x - 0.5)*2.0;',
  'float lun = smoothstep(uZc + 0.075, uZc + 0.035, vv + lx*lx*0.06);',
  'nat = mix(nat, vec3(0.95,0.86,0.84), lun*0.55*bed);',
  'nat = mix(nat, uBed*1.08, smoothstep(uZb - 0.03, uZb, vv)*bed*0.35);',
  'nat *= 0.988 + 0.014*sin(cuv.x*uMm.x*6.0 + ppNoise2(cuv*vec2(20.0,3.0))*2.0);',
  'float cutF = smoothstep(uZc + 0.045, uZc + 0.005, vv) * uCuticle;',
  'nat = mix(nat, vec3(0.90,0.76,0.72), cutF*0.75);',
  'nat = mix(nat, vec3(0.04,0.02,0.02), uDark*bed);',
  'if (vSide < 0.75) nat = mix(vec3(0.92,0.88,0.82), nat, 0.5);',
  'float pa = pc.a * step(0.25, vSide);',
  'vec3 col = mix(nat, pc.rgb, pa);',
  // red bleed anomaly
  'float bl = smoothstep(0.0, 0.25, uBleed*1.35 - vv*1.1 + (ppNoise2(cuv*vec2(16.0,9.0))-0.5)*0.45 + (ppNoise2(cuv*vec2(40.0,30.0))-0.5)*0.12);',
  'col = mix(col, vec3(0.32,0.012,0.02), bl*step(0.01,uBleed));',
  // under-nail thing
  'float ub = smoothstep(0.16, 0.0, length((cuv - uUnderPos)*vec2(1.0,1.6))) * uUnder;',
  'col *= 1.0 - ub*0.8;',
  // color shift (偏光)
  'nShift = cvs.a;',
  // chrome / aurora powder
  'nChrome = fxs.b;',
  'nMag = fxs.a;',
  'nGlit = 0.0;',
  // glitter flakes
  '{ vec2 pm = cuv*uMm; float gs = uGlitType < 0.5 ? 0.17 : (uGlitType < 1.5 ? 0.46 : 0.8);',
  '  vec2 gc = floor(pm/gs); vec2 gf = fract(pm/gs); vec2 rn = ppHash22(gc);',
  '  float present = step(rn.x + 0.03, fxs.g*0.95);',
  '  vec2 ctr = 0.3 + 0.4*ppHash22(gc+7.31);',
  '  vec2 dd = gf - ctr; float ang = rn.y*6.283; vec2 rd = vec2(cos(ang)*dd.x - sin(ang)*dd.y, sin(ang)*dd.x + cos(ang)*dd.y);',
  '  float shp = uGlitType < 0.5 ? length(dd) : (uGlitType < 1.5 ? max(abs(rd.x),abs(rd.y))*1.15 : (abs(rd.x)*0.8+abs(rd.y)*1.3));',
  '  float rr = uGlitType < 1.5 ? 0.30 : 0.40;',
  '  nGlit = present * smoothstep(rr, rr*0.82, shp) * step(0.25, vSide);',
  '  vec2 tl = ppHash22(gc+3.17)*2.0-1.0; nGlitTilt = vec3(tl*0.85, 0.0);',
  '  float hue = ppHash2(gc+1.7);',
  '  nGlitCol = uGlitType < 0.5 ? uGlitCol : (uGlitType < 1.5 ? mix(uGlitCol, ppRainbow(hue), 0.75) : mix(vec3(0.85,0.9,1.0), ppRainbow(hue*0.6+0.4), 0.6));',
  '}',
  'col = mix(col, nGlitCol*0.45, nGlit*0.85);',
  'col = mix(col, col*0.75, nMag*0.25);',
  // teeth anomaly
  'col = mix(col, vec3(0.86,0.78,0.58)*(0.85+0.15*sin(cuv.x*uMm.x*5.0)), uTeeth);',
  'float ao = smoothstep(0.0, 0.07, vNU.y) * mix(1.0, smoothstep(1.0, 0.82, abs(vNU.x)), bed*0.8);',
  'col *= mix(0.55, 1.0, ao);',
  'diffuseColor.rgb = col;',
  // roughness / metal / coat
  'float topG = cvs.g, matte = cvs.b;',
  'nRough = mix(0.34, 0.20, pa);',
  'nRough = mix(nRough, 0.05, uWet*pa);',
  'nRough = mix(nRough, 0.035, topG);',
  'nRough = mix(nRough, 0.62, matte);',
  'nRough = mix(nRough, 0.05, nChrome*(1.0-matte*0.6));',
  'nRough = mix(nRough, 0.16, nGlit);',
  'nRough = mix(nRough, 0.38, uTeeth);',
  'nRough = mix(nRough, 0.12, bl);',
  'nMetal = clamp(nChrome*0.95 + nGlit*0.6, 0.0, 1.0);',
  'nCC = mix(0.25, 0.7, pa); nCC = mix(nCC, 1.0, max(topG, uWet*pa)); nCC *= 1.0 - matte; nCC = mix(nCC, 1.0, bl);',
  'nCCR = mix(0.12, 0.03, max(topG, uWet)); nCCR = mix(nCCR, 0.2, 1.0 - pa);',
  'hProc = 0.0;',
  'if (uWet > 0.01) hProc += (ppNoise2(cuv*uMm*0.7 + vec2(uTime*0.05, uTime*0.03)) - 0.5) * 0.06 * uWet * pa;',
  'hProc += ub*0.6;',
  'hProc += uTeeth*sin(cuv.x*uMm.x*5.0)*0.25;',
  'if (nChrome > 0.01) { float nv0 = 0.0; }'
].join('\n');
var NAIL_FRAG_NORMAL = [
  '#include <normal_fragment_maps>',
  '{ vec2 dSTdx = dFdx(vUv); vec2 dSTdy = dFdy(vUv);',
  '  float H0 = texture2D(tFx, vUv).r;',
  '  float dBx = texture2D(tFx, vUv + dSTdx).r - H0; float dBy = texture2D(tFx, vUv + dSTdy).r - H0;',
  '  vec2 dh = vec2(dBx, dBy) * 0.00028 + vec2(dFdx(hProc), dFdy(hProc)) * 0.0003;',
  '  normal = ppPerturb(-vViewPosition, normal, dh, faceDirection); }',
  'vec3 Vv = normalize(vViewPosition);',
  'float NdV = clamp(dot(normal, Vv), 0.0, 1.0);',
  // chrome & aurora tint the specular colour through diffuseColor (metal)
  'if (nChrome > 0.01) {',
  '  vec3 chromeC = uChromeType < 0.5 ? vec3(0.96,0.96,0.98) : (uChromeType < 1.5 ? vec3(1.0,0.80,0.42) : mix(vec3(0.95), ppRainbow(NdV*1.3 + cuv.y*0.5 + cuv.x*0.3), 0.6));',
  '  if (uChromeType > 1.5) chromeC = mix(chromeC, diffuseColor.rgb*1.4 + 0.25, 0.35);',
  '  diffuseColor.rgb = mix(diffuseColor.rgb, chromeC, nChrome);',
  '}',
  'if (nShift > 0.01) diffuseColor.rgb = mix(diffuseColor.rgb, uShiftCol, nShift*pow(1.0 - NdV, 0.9)*0.95);'
].join('\n');
var NAIL_FRAG_EMIT = [
  '{ vec3 Lv = normalize((viewMatrix*vec4(uKeyDir,0.0)).xyz); vec3 Lf = normalize((viewMatrix*vec4(uFillDir,0.0)).xyz);',
  '  if (nGlit > 0.01) {',
  '    vec3 fn = normalize(normal + nGlitTilt);',
  '    vec3 rf = reflect(-Vv, fn);',
  '    float sp = pow(max(dot(rf, Lv), 0.0), 60.0)*3.0 + pow(max(dot(rf, Lf), 0.0), 40.0)*1.2 + pow(max(rf.y,0.0),12.0)*0.25;',
  '    reflectedLight.directSpecular += nGlitCol * sp * nGlit * 2.2;',
  '  }',
  '  if (nMag > 0.01) {',
  '    vec2 dir = vec2(cos(uMagDir), sin(uMagDir)); vec2 perp = vec2(-dir.y, dir.x);',
  '    vec2 d = (cuv - uMagPos) * vec2(uMm.x, uMm.y);',
  '    float shift = dot(Vv.xy, perp)*3.5;',
  '    float dist = dot(d, perp) + shift;',
  '    float wdt = mix(9.0, 1.6, uMagSet);',
  '    float band = exp(-dist*dist/(wdt*wdt));',
  '    float sp2 = step(0.55, ppHash2(floor(cuv*uMm*14.0)));',
  '    vec3 mc = uMagCol * band * nMag * mix(0.35, 1.25, uMagSet) * (0.65 + 0.35*sp2) * (0.5 + 0.8*pow(max(dot(reflect(-Vv,normal),Lv),0.0),2.0) + 0.4);',
  '    reflectedLight.directSpecular += mc;',
  '  }',
  '  if (uFaceAmt > 0.01) { vec3 rv = reflect(-Vv, normal); vec2 fu = 0.5 + rv.xy*vec2(0.55,0.65); vec3 fc = texture2D(uFace, fu).rgb; fc = fc*fc; reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, fc*1.4, uFaceAmt*max(nChrome, 0.35)); }',
  '  if (uOil > 0.01) { float oz = smoothstep(uZc + 0.08, uZc - 0.02, vv); reflectedLight.directSpecular += vec3(1.0,0.95,0.85) * pow(max(dot(reflect(-Vv,normal),Lv),0.0),30.0)*oz*uOil*0.8; }',
  '  if (uHi > 0.0) reflectedLight.indirectDiffuse += vec3(1.0,0.7,0.85)*uHi*0.25;',
  '}'
].join('\n');

function makeDecalMaterial(n) {
  var m = new THREE.MeshPhysicalMaterial({ map: n.texCol, transparent: true, roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  var MU = { tMask: { value: n.texMask } };
  m.onBeforeCompile = function (sh) {
    sh.uniforms.tMask = MU.tMask;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aValid; varying float vValid;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvValid = aValid;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vValid; uniform sampler2D tMask;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= smoothstep(0.6, 1.0, vValid) * (1.0 - texture2D(tMask, vUv).a);');
  };
  m.customProgramCacheKey = function () { return 'pp-decal'; };
  return m;
}

// ---- sync canvases & params to GPU ------------------------------------------------
function nailSync(n) {
  if (n.dirty.col) { n.texCol.needsUpdate = true; n.dirty.col = false; }
  if (n.dirty.fx) { n.texFx.needsUpdate = true; n.dirty.fx = false; }
  if (n.dirty.cov) { n.texCov.needsUpdate = true; n.dirty.cov = false; }
  var U = n.mat.userData.U, p = n.p;
  U.uCuticle.value = p.cuticle; U.uOil.value = p.oil; U.uWet.value = p.wet;
  U.uGlitType.value = p.glitType; U.uGlitCol.value.set(p.glitCol); U.uChromeType.value = p.chromeType;
  U.uMagCol.value.set(p.magCol); U.uMagPos.value.set(p.magPos[0], p.magPos[1]); U.uMagDir.value = p.magDir; U.uMagSet.value = p.magSet;
  U.uShiftCol.value.set(p.shiftCol);
}
// data textures: row 0 of the array is the BOTTOM of the canvas (V=1) -> use ndi()
function ndi(n, x, y) { return ((n.H - 1 - y) * n.W + x) * 4; }
function nailClear(n) {
  n.gCol.clearRect(0, 0, n.W, n.H); n.fxD.fill(0); n.covD.fill(0);
  n.dirty.col = n.dirty.fx = n.dirty.cov = true;
}
function addNailsToHand(hand) {
  hand.nails = hand.fingers.map(function (f, i) { return createNail(hand, i); });
  return hand.nails;
}
