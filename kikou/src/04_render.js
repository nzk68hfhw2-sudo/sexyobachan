// ---- renderer / scene / sky / static-geometry batching / collision grid ---------
var RENDER = { w: 0, h: 0, pr: 1, renderer: null, scene: null, camera: null, sun: null, hemi: null, sky: null, shadows: true, fpsAvg: 60, autoT: 0 };

function initRender() {
  var r;
  try { r = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { showFatal('WebGL を開始できませんでした', String(e && e.message)); throw e; }
  RENDER.renderer = r;
  r.outputEncoding = THREE.sRGBEncoding;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  CANVAS_HOST.appendChild(r.domElement);
  var sc = RENDER.scene = new THREE.Scene();
  sc.fog = new THREE.Fog(0xbfe3ff, 60, 210);
  RENDER.camera = new THREE.PerspectiveCamera(62, 1, 0.3, 420);
  RENDER.hemi = new THREE.HemisphereLight(0xdfefff, 0x8f8a78, 0.62); sc.add(RENDER.hemi);
  var sun = RENDER.sun = new THREE.DirectionalLight(0xfff3dd, 0.95);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  var sh = sun.shadow.camera; sh.left = -34; sh.right = 34; sh.top = 34; sh.bottom = -34; sh.near = 1; sh.far = 160;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
  sc.add(sun); sc.add(sun.target);
  // sky dome (gradient shader, colours driven by time of day)
  var skyMat = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color(0x3d8fe8) }, bot: { value: new THREE.Color(0xcfeaff) }, sunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, sunCol: { value: new THREE.Color(0xfff6d0) } },
    vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 top;uniform vec3 bot;uniform vec3 sunDir;uniform vec3 sunCol;varying vec3 vP;void main(){float h=clamp(vP.y*1.25+0.08,0.0,1.0);vec3 c=mix(bot,top,pow(h,0.6));float s=max(dot(normalize(vP),normalize(sunDir)),0.0);c+=sunCol*(pow(s,350.0)*1.5+pow(s,10.0)*0.22);gl_FragColor=vec4(c,1.0);}',
    side: THREE.BackSide, depthWrite: false, fog: false
  });
  RENDER.sky = new THREE.Mesh(new THREE.SphereGeometry(380, 24, 12), skyMat); RENDER.sky.frustumCulled = false; sc.add(RENDER.sky);
  // clouds
  var cm = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.92 });
  RENDER.cloudMat = cm; RENDER.clouds = new THREE.Group();
  var cg = new THREE.SphereGeometry(1, 8, 6);
  for (var i = 0; i < 14; i++) {
    var c = new THREE.Group(), n = 3 + Math.floor(WR() * 3);
    for (var j = 0; j < n; j++) { var m = new THREE.Mesh(cg, cm); m.position.set(j * 9 - n * 4.5 + WR() * 3, WR() * 3, WR() * 5); m.scale.set(9 + WR() * 6, 4 + WR() * 2.5, 6 + WR() * 4); c.add(m); }
    var a = WR() * TAU, d = 150 + WR() * 150; c.position.set(Math.cos(a) * d, 70 + WR() * 50, Math.sin(a) * d); c.rotation.y = WR() * TAU;
    RENDER.clouds.add(c);
  }
  sc.add(RENDER.clouds);
  window.addEventListener('resize', resizeRender); window.addEventListener('orientationchange', function () { setTimeout(resizeRender, 300); });
  applyQuality(); resizeRender();
}
function qualityLevel() {
  var q = SAVE.settings.quality;
  if (q === 'AUTO') return RENDER.autoLevel || 'MEDIUM';
  return q;
}
function applyQuality() {
  var q = qualityLevel(), dpr = window.devicePixelRatio || 1;
  RENDER.pr = q === 'LOW' ? Math.min(dpr, 1) : q === 'MEDIUM' ? Math.min(dpr, 1.5) : Math.min(dpr, 2);
  RENDER.shadows = q !== 'LOW';
  if (RENDER.sun) { RENDER.sun.castShadow = RENDER.shadows; var ms = q === 'HIGH' ? 2048 : 1024; if (RENDER.sun.shadow.mapSize.x !== ms) { RENDER.sun.shadow.mapSize.set(ms, ms); if (RENDER.sun.shadow.map) { RENDER.sun.shadow.map.dispose(); RENDER.sun.shadow.map = null; } } }
  if (RENDER.renderer) { RENDER.renderer.setPixelRatio(RENDER.pr); RENDER.renderer.shadowMap.needsUpdate = true; }
}
function resizeRender() {
  var w = ROOT.clientWidth || window.innerWidth, h = ROOT.clientHeight || window.innerHeight;
  RENDER.w = w; RENDER.h = h;
  RENDER.renderer.setPixelRatio(RENDER.pr); RENDER.renderer.setSize(w, h, false);
  RENDER.camera.aspect = w / h;
  RENDER.camera.fov = w < h ? 68 : 58; // a bit wider in portrait
  RENDER.camera.updateProjectionMatrix();
}
// automatic quality: watch the frame rate and step down / up
function autoQuality(dt) {
  RENDER.fpsAvg = lerp(RENDER.fpsAvg, 1 / Math.max(dt, 0.001), 0.03);
  if (SAVE.settings.quality !== 'AUTO') return;
  RENDER.autoT += dt; if (RENDER.autoT < 4) return; RENDER.autoT = 0;
  var lv = RENDER.autoLevel || 'MEDIUM', nl = lv;
  if (RENDER.fpsAvg < 34) nl = lv === 'HIGH' ? 'MEDIUM' : 'LOW';
  else if (RENDER.fpsAvg > 57 && !RENDER.autoDropped) nl = lv === 'LOW' ? 'MEDIUM' : 'HIGH';
  if (nl !== lv) { if (RENDER.fpsAvg < 34) RENDER.autoDropped = true; RENDER.autoLevel = nl; applyQuality(); resizeRender(); }
}

// time of day: t 0 (morning) .. 1 (dusk)
var SKY_KEYS = [
  { t: 0.0, top: 0x4a9bea, bot: 0xd8eeff, sun: 0xfff1d8, si: 0.8, hi: 0.6, fog: 0xcbe6ff, el: 0.75, az: -0.9 },
  { t: 0.45, top: 0x2f86e6, bot: 0xc6e6ff, sun: 0xffffff, si: 0.86, hi: 0.62, fog: 0xc2e2ff, el: 1.15, az: -0.1 },
  { t: 0.75, top: 0x4d8fd8, bot: 0xffe2b8, sun: 0xffe2b0, si: 0.82, hi: 0.56, fog: 0xf2dcc0, el: 0.6, az: 0.8 },
  { t: 1.0, top: 0x5b5fa8, bot: 0xff9a5c, sun: 0xff9c5a, si: 0.7, hi: 0.5, fog: 0xf0a878, el: 0.22, az: 1.25 }
];
var _c1, _c2;
function setTimeOfDay(t) {
  if (!_c1) { _c1 = new THREE.Color(); _c2 = new THREE.Color(); }
  t = clamp(t, 0, 1); var i = 0; while (i < SKY_KEYS.length - 2 && t > SKY_KEYS[i + 1].t) i++;
  var a = SKY_KEYS[i], b = SKY_KEYS[i + 1], k = clamp((t - a.t) / (b.t - a.t), 0, 1);
  var u = RENDER.sky.material.uniforms;
  u.top.value.copy(_c1.setHex(a.top)).lerp(_c2.setHex(b.top), k);
  u.bot.value.copy(_c1.setHex(a.bot)).lerp(_c2.setHex(b.bot), k);
  RENDER.sun.color.copy(_c1.setHex(a.sun)).lerp(_c2.setHex(b.sun), k);
  u.sunCol.value.copy(RENDER.sun.color);
  RENDER.sun.intensity = lerp(a.si, b.si, k); RENDER.hemi.intensity = lerp(a.hi, b.hi, k);
  RENDER.scene.fog.color.copy(_c1.setHex(a.fog)).lerp(_c2.setHex(b.fog), k);
  RENDER.cloudMat.color.copy(_c1.setHex(0xffffff)).lerp(RENDER.scene.fog.color, 0.35);
  var el = lerp(a.el, b.el, k), az = lerp(a.az, b.az, k);
  RENDER.sunDir = RENDER.sunDir || new THREE.Vector3();
  RENDER.sunDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az) * 0.8 + 0.25).normalize();
  u.sunDir.value.copy(RENDER.sunDir);
}
function updateSun(px, pz) {
  var s = RENDER.sun, d = RENDER.sunDir; if (!d) return;
  // snap the shadow frustum to texels so shadows do not swim
  var sx = Math.round(px / 2) * 2, sz = Math.round(pz / 2) * 2;
  s.target.position.set(sx, 0, sz); s.position.set(sx + d.x * 80, d.y * 80, sz + d.z * 80); s.target.updateMatrixWorld();
  RENDER.sky.position.set(px, 0, pz);
}

// ---- static geometry batching (vertex-coloured, merged per 40m cell) --------------
var BATCH = {}, _bm = null, _bn = null, _bv = null, _bcol = null;
var _unitBox = null;
function bAddGeom(geom, m4, color, shade) {
  if (!_bm) { _bn = new THREE.Matrix3(); _bv = new THREE.Vector3(); _bcol = new THREE.Color(); }
  var g = geom.index ? geom.toNonIndexed() : geom;
  var p = g.attributes.position.array, n = g.attributes.normal.array;
  var e = m4.elements, key = Math.floor((e[12] + 200) / 40) + '_' + Math.floor((e[14] + 200) / 40);
  var b = BATCH[key] || (BATCH[key] = { pos: [], nor: [], col: [] });
  _bn.getNormalMatrix(m4); _bcol.set(color);
  if (shade) { var k = 1 + (WR() - 0.5) * shade; _bcol.r *= k; _bcol.g *= k; _bcol.b *= k; }
  _bcol.convertSRGBToLinear();
  for (var i = 0; i < p.length; i += 3) {
    _bv.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(m4); b.pos.push(_bv.x, _bv.y, _bv.z);
    _bv.set(n[i], n[i + 1], n[i + 2]).applyMatrix3(_bn).normalize(); b.nor.push(_bv.x, _bv.y, _bv.z);
    b.col.push(_bcol.r, _bcol.g, _bcol.b);
  }
  if (g !== geom) g.dispose();
}
var _M = null, _Q = null, _E = null, _S = null, _P = null;
function mat4(x, y, z, sx, sy, sz, rx, ry, rz) {
  if (!_M) { _M = new THREE.Matrix4(); _Q = new THREE.Quaternion(); _E = new THREE.Euler(); _S = new THREE.Vector3(); _P = new THREE.Vector3(); }
  _E.set(rx || 0, ry || 0, rz || 0, 'YXZ'); _Q.setFromEuler(_E); _P.set(x, y, z); _S.set(sx, sy, sz);
  return _M.compose(_P, _Q, _S);
}
// box with its bottom at y
function bBox(x, y, z, sx, sy, sz, col, ry, shade) {
  if (!_unitBox) _unitBox = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  bAddGeom(_unitBox, mat4(x, y + sy / 2, z, sx, sy, sz, 0, ry || 0, 0), col, shade);
}
// box given by centre and full rotation
function bBoxR(x, y, z, sx, sy, sz, col, rx, ry, rz) {
  if (!_unitBox) _unitBox = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  bAddGeom(_unitBox, mat4(x, y, z, sx, sy, sz, rx, ry, rz), col);
}
function bCyl(x, y, z, rTop, rBot, h, col, seg, rx, rz) {
  var g = new THREE.CylinderGeometry(rTop, rBot, h, seg || 10);
  bAddGeom(g, mat4(x, y + h / 2, z, 1, 1, 1, rx || 0, 0, rz || 0), col); g.dispose();
}
function bCylR(x, y, z, r, len, col, rx, ry, rz, seg) { // cylinder by centre + rotation
  var g = new THREE.CylinderGeometry(r, r, len, seg || 8);
  bAddGeom(g, mat4(x, y, z, 1, 1, 1, rx, ry, rz), col); g.dispose();
}
function bSph(x, y, z, r, col, sy, sx, sz, shade) {
  var g = new THREE.SphereGeometry(r, 9, 7);
  bAddGeom(g, mat4(x, y, z, sx || 1, sy || 1, sz || 1, 0, WR() * 6, 0), col, shade); g.dispose();
}
var STATIC_MAT = null;
function finalizeBatches(parent) {
  STATIC_MAT = STATIC_MAT || new THREE.MeshLambertMaterial({ vertexColors: true });
  for (var k in BATCH) {
    var b = BATCH[k], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.nor), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(b.col), 3));
    g.computeBoundingSphere();
    var m = new THREE.Mesh(g, STATIC_MAT); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false;
    parent.add(m);
  }
  BATCH = {};
}

// ---- collision -----------------------------------------------------------------
// static axis-aligned boxes in a uniform grid; dynamic ones (cars, cart) in DYN.
var COLS = [], CGRID = {}, CCELL = 8, DYN = [];
var WORLD = { minx: -78, maxx: 78, minz: -80, maxz: 57 };
var STEP_H = 0.45;
function addCol(minx, minz, maxx, maxz, y0, y1, tag) {
  var c = { minx: minx, minz: minz, maxx: maxx, maxz: maxz, y0: y0, y1: y1, tag: tag || '' };
  COLS.push(c);
  for (var gx = Math.floor(minx / CCELL); gx <= Math.floor(maxx / CCELL); gx++)
    for (var gz = Math.floor(minz / CCELL); gz <= Math.floor(maxz / CCELL); gz++) {
      var k = gx + '_' + gz; (CGRID[k] || (CGRID[k] = [])).push(c);
    }
  return c;
}
// solid box: draws and collides. (x,z) centre, y bottom.
function solidBox(x, y, z, sx, sy, sz, col, tag, shade) {
  bBox(x, y, z, sx, sy, sz, col, 0, shade);
  return addCol(x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2, y, y + sy, tag);
}
function colCyl(x, z, r, y0, y1, tag) { return addCol(x - r * 0.8, z - r * 0.8, x + r * 0.8, z + r * 0.8, y0, y1, tag); }
var _near = [];
function colsNear(x, z, r) {
  _near.length = 0;
  var x0 = Math.floor((x - r) / CCELL), x1 = Math.floor((x + r) / CCELL), z0 = Math.floor((z - r) / CCELL), z1 = Math.floor((z + r) / CCELL);
  for (var gx = x0; gx <= x1; gx++) for (var gz = z0; gz <= z1; gz++) {
    var l = CGRID[gx + '_' + gz]; if (!l) continue;
    for (var i = 0; i < l.length; i++) if (_near.indexOf(l[i]) < 0) _near.push(l[i]);
  }
  for (var j = 0; j < DYN.length; j++) if (DYN[j].active) _near.push(DYN[j]);
  return _near;
}
var GROUND_HIT = null;
function groundAt(x, z, feetY, r) {
  var l = colsNear(x, z, r || 0.1), best = 0; GROUND_HIT = null; r = r || 0;
  for (var i = 0; i < l.length; i++) {
    var c = l[i];
    if (c.pass) continue;
    if (x > c.minx - r && x < c.maxx + r && z > c.minz - r && z < c.maxz + r && c.y1 <= feetY + STEP_H && c.y1 > best) { best = c.y1; GROUND_HIT = c; }
  }
  return best;
}
// push a circle out of the boxes that overlap its vertical span. returns true if it touched something.
var HIT_COL = null;
function resolveXZ(p, r, feetY, height, ignore) {
  var hit = false; HIT_COL = null;
  for (var it = 0; it < 2; it++) {
    var l = colsNear(p.x, p.z, r + 0.2);
    for (var i = 0; i < l.length; i++) {
      var c = l[i];
      if (c === ignore || c.pass) continue;
      if (c.y1 <= feetY + STEP_H || c.y0 >= feetY + height) continue;
      var nx = clamp(p.x, c.minx, c.maxx), nz = clamp(p.z, c.minz, c.maxz), dx = p.x - nx, dz = p.z - nz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      hit = true; HIT_COL = c;
      if (d2 > 1e-8) { var d = Math.sqrt(d2), k = (r - d) / d; p.x += dx * k; p.z += dz * k; }
      else { // centre is inside: push out along the shallowest axis
        var a = p.x - c.minx, b = c.maxx - p.x, e = p.z - c.minz, f = c.maxz - p.z, m = Math.min(a, b, e, f);
        if (m === a) p.x = c.minx - r; else if (m === b) p.x = c.maxx + r; else if (m === e) p.z = c.minz - r; else p.z = c.maxz + r;
      }
    }
  }
  if (p.x < WORLD.minx) { p.x = WORLD.minx; hit = true; } if (p.x > WORLD.maxx) { p.x = WORLD.maxx; hit = true; }
  if (p.z < WORLD.minz) { p.z = WORLD.minz; hit = true; } if (p.z > WORLD.maxz) { p.z = WORLD.maxz; hit = true; }
  return hit;
}
function solidAt(x, y, z) {
  var l = colsNear(x, z, 0.1);
  for (var i = 0; i < l.length; i++) { var c = l[i]; if (!c.pass && !c.thin && x > c.minx && x < c.maxx && z > c.minz && z < c.maxz && y > c.y0 && y < c.y1) return true; }
  return false;
}
function ceilAt(x, z, y0, y1) { // lowest underside between y0 and y1
  var l = colsNear(x, z, 0.1), best = 1e9;
  for (var i = 0; i < l.length; i++) { var c = l[i]; if (!c.pass && x > c.minx && x < c.maxx && z > c.minz && z < c.maxz && c.y0 >= y0 && c.y0 < y1 && c.y0 < best) best = c.y0; }
  return best;
}
// is the straight line between two ground points free of tall obstacles?
function clearLine(ax, az, bx, bz) {
  var d = Math.sqrt(dist2(ax, az, bx, bz)), n = Math.ceil(d / 1.2);
  for (var i = 1; i < n; i++) { var k = i / n; if (solidAt(lerp(ax, bx, k), 1.0, lerp(az, bz, k))) return false; }
  return true;
}
