// =============================================================================
// Customers: 3D bust (head with painted face, hair, body, arms connected to the hand)
// =============================================================================
var CUST = null; // current customer 3D rig
var HEAD_POS = [0, 0.43, -0.66];

function headGeometry(o) {
  var g = new THREE.SphereGeometry(0.1, 48, 36);
  var p = g.attributes.position, uv = g.attributes.uv;
  for (var i = 0; i < p.count; i++) {
    var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    var nx = x / 0.1, ny = y / 0.1, nz = z / 0.1;
    // egg shape: narrower jaw, taller skull
    var jaw = ny < 0 ? 1 - 0.28 * Math.pow(-ny, 1.4) : 1 - 0.04 * ny;
    x *= 0.78 * jaw * (o.wide || 1); z *= 0.9 * (ny < 0 ? 1 - 0.12 * -ny : 1); y *= 1.12 * (o.long || 1);
    if (ny < -0.6) y -= (ny + 0.6) * 0.012 * -1;
    // facial relief (front = +z)
    if (nz > 0.2) {
      var f = smooth(0.2, 0.7, nz);
      var nose = Math.exp(-(nx * nx) / 0.006 - Math.pow(ny + 0.08, 2) / 0.05) * 0.016 * f;
      var noseTip = Math.exp(-(nx * nx) / 0.01 - Math.pow(ny + 0.25, 2) / 0.008) * 0.006;
      var brow = Math.exp(-Math.pow(ny - 0.22, 2) / 0.01) * 0.004 * f;
      var sockets = -Math.exp(-Math.pow(Math.abs(nx) - 0.33, 2) / 0.018 - Math.pow(ny - 0.1, 2) / 0.012) * 0.006 * f;
      var cheek = Math.exp(-Math.pow(Math.abs(nx) - 0.42, 2) / 0.03 - Math.pow(ny + 0.12, 2) / 0.03) * 0.004 * f;
      var lips = Math.exp(-(nx * nx) / 0.03 - Math.pow(ny + 0.47, 2) / 0.006) * 0.0045 * f;
      var chin = Math.exp(-(nx * nx) / 0.04 - Math.pow(ny + 0.78, 2) / 0.02) * 0.004 * f;
      z += nose + noseTip + brow + sockets + cheek + lips + chin;
    }
    p.setXYZ(i, x, y, z);
    // planar front projection for the face canvas
    uv.setXY(i, 0.5 + x / 0.17, 0.5 + y / 0.19);
  }
  g.computeVertexNormals();
  return g;
}

// ---- face painting ---------------------------------------------------------------------
function drawFace(F, ex) {
  // F: face definition, ex: expression {open, smile, mouth, blush, brow, creepy, look:[x,y]}
  var c = F.canvas, g = c.getContext('2d'), W = 512;
  var sk = hexToRgb(F.skin), skin = 'rgb(' + sk + ')';
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = skin; g.fillRect(0, 0, W, W);
  // soft shading
  var gr = g.createRadialGradient(256, 230, 60, 256, 256, 290); gr.addColorStop(0, 'rgba(255,240,235,0.25)'); gr.addColorStop(1, 'rgba(120,60,50,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, W, W);
  var cr = ex.creepy || 0, gray = F.gray || 0;
  if (gray > 0) { g.fillStyle = 'rgba(150,160,165,' + gray * 0.7 + ')'; g.fillRect(0, 0, W, W); }
  // blush
  var bl = clamp((F.blush || 0.15) + (ex.blush || 0), 0, 1);
  [[170, 330], [342, 330]].forEach(function (p) { var rg = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 52); rg.addColorStop(0, 'rgba(240,110,130,' + (0.42 * bl) + ')'); rg.addColorStop(1, 'rgba(240,110,130,0)'); g.fillStyle = rg; g.fillRect(p[0] - 60, p[1] - 60, 120, 120); });
  // age lines
  if (F.age > 60) { g.strokeStyle = 'rgba(120,70,60,0.28)'; g.lineWidth = 2; [[-1], [1]].forEach(function (d) { g.beginPath(); g.moveTo(256 + d * 62, 320); g.quadraticCurveTo(256 + d * 80, 370, 256 + d * 58, 405); g.stroke(); g.beginPath(); g.moveTo(256 + d * 135, 250); g.lineTo(256 + d * 150, 262); g.moveTo(256 + d * 135, 262); g.lineTo(256 + d * 152, 270); g.stroke(); }); }
  // brows
  var by = 205 - (ex.brow || 0) * 10;
  g.strokeStyle = F.browCol || '#4a3028'; g.lineCap = 'round'; g.lineWidth = F.browW || 9;
  [[-1], [1]].forEach(function (d) { g.beginPath(); g.moveTo(256 + d * 40, by + 6 + (ex.browIn || 0) * 6); g.quadraticCurveTo(256 + d * 85, by - 10, 256 + d * 128, by + 4); g.stroke(); });
  // eyes
  var eo = clamp(ex.open == null ? 1 : ex.open, 0, 1.4), es = ex.smile || 0;
  [[-1], [1]].forEach(function (d) {
    var cx = 256 + d * 84, cy = 262, w = 46 + cr * 6, h = 26 * eo + cr * 10;
    g.save();
    if (eo < 0.12 || es > 0.85) { // closed / happy arc
      g.strokeStyle = '#2a1a1c'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - w * 0.8, cy + 2); g.quadraticCurveTo(cx, cy - 16 * (es > 0.85 ? 1 : 0.2), cx + w * 0.8, cy + 2); g.stroke(); g.restore(); return;
    }
    // eyeshadow
    if (F.shadow) { var sg = g.createRadialGradient(cx, cy - 10, 4, cx, cy - 10, 60); sg.addColorStop(0, F.shadow); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(cx - 70, cy - 70, 140, 100); }
    // almond
    g.beginPath(); g.moveTo(cx - w, cy); g.bezierCurveTo(cx - w * 0.5, cy - h * (1.3 - es * 0.4), cx + w * 0.5, cy - h * (1.3 - es * 0.4), cx + w, cy - 3); g.bezierCurveTo(cx + w * 0.5, cy + h * (0.9 - es * 0.5), cx - w * 0.5, cy + h * (0.9 - es * 0.5), cx - w, cy); g.closePath();
    g.fillStyle = F.black ? '#050304' : (cr > 0.5 ? '#f4efe6' : '#fbf6f2'); g.fill();
    g.clip();
    if (!F.black) {
      var lx = (ex.look ? ex.look[0] : 0) * 12, ly = (ex.look ? ex.look[1] : 0) * 6;
      var ir = 21 - cr * 9, ic = F.iris || '#5a3a2a';
      var ig = g.createRadialGradient(cx + lx, cy + ly - 4, 2, cx + lx, cy + ly, ir); ig.addColorStop(0, mixHex(ic, '#ffffff', 0.25)); ig.addColorStop(0.7, ic); ig.addColorStop(1, '#1a0f0c');
      g.fillStyle = ig; g.beginPath(); g.arc(cx + lx, cy + ly, ir, 0, TAU); g.fill();
      g.fillStyle = '#0c0606'; g.beginPath(); g.arc(cx + lx, cy + ly, ir * (0.45 - cr * 0.3), 0, TAU); g.fill();
      if (cr < 0.6) { g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(cx + lx - 7, cy + ly - 8, 6, 0, TAU); g.fill(); g.beginPath(); g.arc(cx + lx + 6, cy + ly + 6, 2.5, 0, TAU); g.fill(); }
    } else { g.fillStyle = 'rgba(120,0,10,0.6)'; g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fill(); }
    // upper lid shadow
    var lg = g.createLinearGradient(0, cy - h, 0, cy); lg.addColorStop(0, 'rgba(60,30,30,0.45)'); lg.addColorStop(1, 'rgba(60,30,30,0)'); g.fillStyle = lg; g.fillRect(cx - w, cy - h * 1.4, w * 2, h * 1.4);
    g.restore();
    // lash line
    g.strokeStyle = '#1e1214'; g.lineWidth = F.lash ? 7 : 5; g.beginPath(); g.moveTo(cx - w - 2, cy + 1); g.bezierCurveTo(cx - w * 0.5, cy - h * (1.35 - es * 0.4), cx + w * 0.5, cy - h * (1.35 - es * 0.4), cx + w + 6 * d * 0 + 4, cy - 6); g.stroke();
    if (F.lash) { g.lineWidth = 2.5; for (var k = 0; k < 5; k++) { var t = 0.3 + k * 0.15, px = cx - w + 2 * w * t, py = cy - h * 1.05 * Math.sin(PI * t) - 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + d * 3 + (t - 0.5) * 10, py - 9); g.stroke(); } }
    // crease
    g.strokeStyle = 'rgba(90,50,45,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - w * 0.7, cy - h * 1.1 - 6); g.quadraticCurveTo(cx, cy - h * 1.6 - 8, cx + w * 0.8, cy - h * 0.9 - 6); g.stroke();
    if (F.glasses) { g.strokeStyle = F.glasses; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy + 4, 62, 46, 0, 0, TAU); g.stroke(); }
    if (F.tears) { g.strokeStyle = F.tears; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 8, cy + 18); g.bezierCurveTo(cx - 12, cy + 80, cx + 4, cy + 120, cx - 6, cy + 190); g.stroke(); }
  });
  if (F.glasses) { g.strokeStyle = F.glasses; g.lineWidth = 5; g.beginPath(); g.moveTo(232, 258); g.quadraticCurveTo(256, 248, 280, 258); g.stroke(); }
  // nose
  g.strokeStyle = 'rgba(120,60,50,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(244, 345); g.quadraticCurveTo(256, 352, 268, 345); g.stroke();
  g.fillStyle = 'rgba(110,50,45,0.35)'; g.beginPath(); g.ellipse(246, 342, 5, 3, 0.3, 0, TAU); g.ellipse(266, 342, 5, 3, -0.3, 0, TAU); g.fill();
  // mouth
  var mo = clamp(ex.mouth || 0, 0, 1), ms = (ex.mSmile == null ? 0.3 : ex.mSmile) + cr * 1.6, mw = 40 + ms * 14 + cr * 50;
  var my = 405, lip = F.lip || '#d9707e';
  g.fillStyle = '#4a1418';
  g.beginPath(); g.moveTo(256 - mw, my - ms * 8); g.quadraticCurveTo(256, my + 6 + mo * 34 + ms * 10, 256 + mw, my - ms * 8); g.quadraticCurveTo(256, my + 2 - ms * 4, 256 - mw, my - ms * 8); g.fill();
  if (mo > 0.25 || cr > 0.5) { g.fillStyle = cr > 0.6 ? '#e8e0cc' : '#f6f0ea'; g.beginPath(); g.moveTo(256 - mw * 0.75, my - ms * 6 + 2); g.quadraticCurveTo(256, my + 6 + mo * 6, 256 + mw * 0.75, my - ms * 6 + 2); g.lineTo(256 + mw * 0.7, my - ms * 5 - 2); g.quadraticCurveTo(256, my - 1, 256 - mw * 0.7, my - ms * 5 - 2); g.fill(); if (cr > 0.6) { g.strokeStyle = 'rgba(60,20,20,0.7)'; g.lineWidth = 2; for (var k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(256 + k * mw / 7, my - 4); g.lineTo(256 + k * mw / 7, my + 8); g.stroke(); } } }
  // lips
  g.strokeStyle = lip; g.lineWidth = 9; g.beginPath(); g.moveTo(256 - mw, my - ms * 8); g.quadraticCurveTo(256 - mw * 0.4, my - 14 - ms * 3, 256, my - 8); g.quadraticCurveTo(256 + mw * 0.4, my - 14 - ms * 3, 256 + mw, my - ms * 8); g.stroke();
  g.lineWidth = 11; g.beginPath(); g.moveTo(256 - mw * 0.85, my - ms * 6 + 3); g.quadraticCurveTo(256, my + 14 + mo * 34 + ms * 10, 256 + mw * 0.85, my - ms * 6 + 3); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(256, my + 10 + mo * 30, 10, 3, 0, 0, TAU); g.fill();
  // moles
  (F.moles || []).forEach(function (m) { g.fillStyle = 'rgba(70,40,35,0.85)'; g.beginPath(); g.arc(m[0], m[1], m[2] || 4, 0, TAU); g.fill(); });
  // blood / horror marks
  if (F.blood) { g.fillStyle = 'rgba(110,8,16,0.9)'; for (var k = 0; k < 3; k++) { g.beginPath(); g.moveTo(230 + k * 25, my + 20); g.quadraticCurveTo(232 + k * 25, my + 80, 228 + k * 25, my + 120); g.lineTo(236 + k * 25, my + 120); g.quadraticCurveTo(238 + k * 25, my + 70, 240 + k * 25, my + 20); g.fill(); } }
  if (F.stitch) { g.strokeStyle = '#2a1410'; g.lineWidth = 3; g.beginPath(); g.moveTo(256 + mw, my - 4); g.lineTo(256 + mw + 70, my - 40); g.stroke(); for (var k = 0; k < 6; k++) { var px = 256 + mw + k * 12, py = my - 4 - k * 6.5; g.beginPath(); g.moveTo(px - 4, py - 7); g.lineTo(px + 4, py + 7); g.stroke(); } }
  F.tex.needsUpdate = true;
}

// ---- hair -------------------------------------------------------------------------------
var HAIR_TEX = null;
function hairTexture() {
  if (HAIR_TEX) return HAIR_TEX;
  var c = noiseCanvas(256, 256, function (x, y) { var v = 200 + (vnoise(x * 0.9, y * 0.02) - 0.5) * 90 + (vnoise(x * 3.1, y * 0.05) - 0.5) * 40; return [v, v, v]; });
  HAIR_TEX = toTex(c, { repeat: [3, 1] }); return HAIR_TEX;
}
function buildHair(style, colr) {
  var g = new THREE.Group();
  var mat = new THREE.MeshPhysicalMaterial({ color: colr, map: hairTexture(), roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.4, sheen: new THREE.Color(colr).multiplyScalar(0.6) });
  function cap(r, thetaLen, sx, sy, sz, y, z) { var s = new THREE.SphereGeometry(r, 36, 20, 0, TAU, 0, thetaLen); s.scale(sx, sy, sz); var m = new THREE.Mesh(s, mat); m.position.set(0, y || 0, z || 0); g.add(m); return m; }
  var back = function (len, w) { var s = new THREE.CylinderGeometry(0.075 * w, 0.085 * w, len, 28, 1, true, PI * 0.15, PI * 1.7); s.translate(0, -len / 2, 0); var m = new THREE.Mesh(s, mat); m.position.set(0, 0.02, -0.012); m.scale.set(1, 1, 0.9); m.material.side = THREE.DoubleSide; g.add(m); return m; };
  // skull cover
  var sk = new THREE.SphereGeometry(0.104, 36, 20, PI / 2 + PI * 0.3, TAU - PI * 0.6, 0, PI * 0.6); sk.scale(0.82, 1.15, 0.96); var skm = new THREE.Mesh(sk, mat); skm.position.set(0, 0.004, -0.006); skm.material.side = THREE.DoubleSide; g.add(skm);
  cap(0.104, PI * 0.3, 0.82, 1.15, 0.96, 0.004, -0.006);
  // bangs
  var bangs = new THREE.SphereGeometry(0.106, 28, 10, -PI * 0.35, PI * 0.7, PI * 0.18, PI * 0.2); bangs.scale(0.82, 1.15, 0.98); var bm = new THREE.Mesh(bangs, mat); bm.rotation.y = PI / 2 * 0; g.add(bm); bm.position.set(0, -0.004, 0.002);
  bm.rotation.y = 0; bm.geometry.rotateY(PI / 2); // center on +z
  switch (style) {
    case 'long': back(0.24, 1.0); break;
    case 'bob': back(0.1, 1.02); break;
    case 'bun': { var b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), mat); b.position.set(0, 0.09, -0.07); g.add(b); break; }
    case 'pony': { var p = new THREE.ConeGeometry(0.035, 0.22, 16, 1, true); p.translate(0, -0.11, 0); var pm = new THREE.Mesh(p, mat); pm.position.set(0, 0.06, -0.1); pm.rotation.x = 0.35; g.add(pm); break; }
    case 'twin': [-1, 1].forEach(function (d) { var p = new THREE.ConeGeometry(0.03, 0.2, 14, 1, true); p.translate(0, -0.1, 0); var pm = new THREE.Mesh(p, mat); pm.position.set(d * 0.085, 0.05, -0.03); pm.rotation.z = d * 0.25; g.add(pm); }); break;
    case 'short': break;
    case 'hood': { var h = new THREE.SphereGeometry(0.125, 30, 18, 0, TAU, 0, PI * 0.7); h.scale(0.9, 1.15, 1.0); var hm = new THREE.Mesh(h, new THREE.MeshStandardMaterial({ color: '#e9e4de', roughness: 0.95, side: THREE.DoubleSide })); hm.position.set(0, 0.0, -0.01); g.add(hm); break; }
  }
  g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
  return g;
}

// ---- body + arms --------------------------------------------------------------------------
function buildTorso(def) {
  var prof = [[0.0001, -0.42], [0.15, -0.42], [0.155, -0.2], [0.14, -0.05], [0.16, 0.08], [0.18, 0.16], [0.15, 0.21], [0.06, 0.245], [0.045, 0.26], [0.0001, 0.26]];
  var geo = new THREE.LatheGeometry(prof.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 36);
  geo.scale(1.0 * (def.build || 1), 1, 0.62);
  var mat = new THREE.MeshPhysicalMaterial({ color: def.cloth || '#f2f2f2', roughness: 0.85, sheen: new THREE.Color(def.cloth || '#fff').multiplyScalar(0.4) });
  var m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  return m;
}
function ellTube(points, radii, mat, segs) {
  // tube along points with elliptical radii [[rx,ry],...] (per point)
  var curve = new THREE.CatmullRomCurve3(points.map(function (p) { return p.isVector3 ? p : V3(p[0], p[1], p[2]); }));
  var N = segs || 24, R8 = 16, P = [], NN = [], I = [];
  var frames = curve.computeFrenetFrames(N, false);
  for (var i = 0; i <= N; i++) {
    var t = i / N, c = curve.getPointAt(t), T = frames.tangents[i], Nn = frames.normals[i], B = frames.binormals[i];
    var fi = t * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(fi)), f = fi - k;
    var rx = lerp(radii[k][0], radii[k + 1][0], f), ry = lerp(radii[k][1], radii[k + 1][1], f);
    // keep "up" roughly world Y for an elliptical (flattened) cross-section
    var up = V3(0, 1, 0); var side = V3().crossVectors(T, up).normalize(); var u2 = V3().crossVectors(side, T).normalize();
    for (var j = 0; j <= R8; j++) {
      var a = j / R8 * TAU, ca = Math.cos(a), sa = Math.sin(a);
      P.push(c.x + side.x * ca * rx + u2.x * sa * ry, c.y + side.y * ca * rx + u2.y * sa * ry, c.z + side.z * ca * rx + u2.z * sa * ry);
      var nv = V3(side.x * ca / rx + u2.x * sa / ry, side.y * ca / rx + u2.y * sa / ry, side.z * ca / rx + u2.z * sa / ry).normalize(); NN.push(nv.x, nv.y, nv.z);
    }
  }
  for (var i = 0; i < N; i++) for (var j = 0; j < R8; j++) { var a = i * (R8 + 1) + j, b = a + R8 + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setIndex(I);
  var m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}

function createCustomerRig(def) {
  var grp = new THREE.Group(); grp.name = 'customer';
  RENDER.scene.add(grp);
  var body = new THREE.Group(); body.position.set(0, 0.02, -0.68); grp.add(body);
  var torso = buildTorso(def); body.add(torso);
  // neck
  var skinHex = def.skin || '#efc2a6';
  var faceSkin = mixHex(skinHex, '#ffffff', 0.06);
  var skinMat = new THREE.MeshPhysicalMaterial({ color: faceSkin, roughness: 0.55, clearcoat: 0.05, sheen: new THREE.Color('#ffb0a0').multiplyScalar(0.25) });
  var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.1 * (def.neck || 1), 20), skinMat); neck.position.set(0, 0.3 + 0.05 * ((def.neck || 1) - 1), -0.005); body.add(neck);
  // head
  var head = new THREE.Group(); head.position.set(0, HEAD_POS[1] - 0.02 + 0.12 * ((def.neck || 1) - 1), HEAD_POS[2] + 0.68); body.add(head);
  var F = { canvas: mkCanvas(512, 512), skin: faceSkin, iris: def.iris, lip: def.lip, shadow: def.shadow, browCol: def.browCol, lash: def.lash, glasses: def.glasses, age: def.age || 25, blush: def.blush, moles: def.faceMoles, gray: 0 };
  F.tex = toTex(F.canvas);
  var headMat = new THREE.MeshPhysicalMaterial({ map: F.tex, roughness: 0.5, clearcoat: 0.08, sheen: new THREE.Color('#ff9f90').multiplyScalar(0.2) });
  var hU = { uJump: { value: 0 } };
  headMat.onBeforeCompile = function (sh) {
    sh.uniforms.uJump = hU.uJump;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uJump;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * uJump * 1.6;');
  };
  var hm = new THREE.Mesh(headGeometry({ wide: def.wide, long: def.long }), headMat); hm.castShadow = true; head.add(hm);
  // ears
  [-1, 1].forEach(function (d) { var e = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), skinMat); e.scale.set(0.45, 1, 0.8); e.position.set(d * 0.079, 0.0, -0.005); head.add(e); if (def.earring) { var er = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), def.earring === 'pearl' ? partMaterial(PARTS_BY_ID.pearl_w) : ROOM.mats.gold); er.position.set(d * 0.08, -0.025, 0); head.add(er); } });
  var hair = buildHair(def.hair || 'bob', def.hairCol || '#3a2622'); head.add(hair);
  if (def.headband) { var hb = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.006, 8, 40, PI), new THREE.MeshPhysicalMaterial({ color: def.headband, roughness: 0.3, clearcoat: 1 })); hb.rotation.set(-0.2, 0, 0); hb.scale.set(0.86, 1.18, 1); hb.position.set(0, 0.01, 0.0); head.add(hb); }
  if (def.necklace) { var nk = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.0025, 6, 40), ROOM.mats.gold); nk.rotation.x = PI / 2 + 0.35; nk.position.set(0, 0.25, 0.02); body.add(nk); }
  var rig = { def: def, grp: grp, body: body, torso: torso, head: head, headMesh: hm, headMat: headMat, hU: hU, hair: hair, F: F, skinMat: skinMat, ex: { open: 1, smile: 0, mouth: 0, mSmile: 0.3, blush: 0, brow: 0, look: [0, 0.2] }, exGoal: {}, blinkT: 2, talk: 0, t: 0, arm: null, idle: 1, lookAt: 0 };
  drawFace(F, rig.ex);
  return rig;
}
function rigSetSkinGray(rig, k) { rig.F.gray = k; rig.skinMat.color.set(mixHex(rig.F.skin, '#9aa3a6', k)); rig.faceDirty = true; }
function attachArm(rig, hand) {
  if (rig.arm) { rig.grp.remove(rig.arm.grp); rig.arm = null; }
  var g = new THREE.Group(); rig.grp.add(g);
  hand.group.updateMatrixWorld(true);
  var mir = hand.group.scale.x < 0 ? -1 : 1;
  function hw(x, y, z) { return hand.group.localToWorld(V3(x, y, z)); }
  var wrist = hw(0.0006, -0.0027, -0.062), w2 = hw(0.0004, -0.003, -0.13), el = hw(0.0, 0.0, -0.32);
  var sh = V3(mir * 0.165, 0.2, -0.66), elbow = V3(el.x * 0.4 + mir * 0.08, TABLE_Y + 0.045, el.z);
  // forearm (skin) - matches wrist ellipse of the hand mesh
  var skin = hand.mat;
  var fa = ellTube([wrist, w2, V3(elbow.x * 0.6, TABLE_Y + 0.04, (w2.z + elbow.z) / 2), elbow], [[0.031, 0.0195], [0.033, 0.021], [0.036, 0.026], [0.037, 0.03]], skin, 20);
  g.add(fa);
  // sleeve from mid-forearm to the shoulder
  var sleeveMat = new THREE.MeshPhysicalMaterial({ color: rig.def.cloth || '#eee', roughness: 0.85, sheen: new THREE.Color(rig.def.cloth || '#fff').multiplyScalar(0.4) });
  var startS = V3().lerpVectors(w2, elbow, 0.35 + (rig.def.sleeve || 0) * 0.5);
  var sl = ellTube([startS, elbow, V3().lerpVectors(elbow, sh, 0.5).add(V3(0, 0.02, 0)), sh], [[0.044, 0.038], [0.047, 0.043], [0.05, 0.048], [0.055, 0.055]], sleeveMat, 18);
  g.add(sl);
  // cuff ring
  var cuff = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.004, 8, 24), sleeveMat); cuff.position.copy(startS); cuff.lookAt(elbow); g.add(cuff);
  // other arm resting in lap (mostly hidden)
  var sh2 = V3(-mir * 0.165, 0.2, -0.66);
  var oa = ellTube([sh2, V3(-mir * 0.2, -0.05, -0.6), V3(-mir * 0.12, -0.18, -0.42)], [[0.055, 0.055], [0.05, 0.05], [0.045, 0.045]], sleeveMat, 10); g.add(oa);
  rig.arm = { grp: g, mat: sleeveMat };
}
function setRigExpression(rig, e) { for (var k in e) rig.exGoal[k] = e[k]; }
function updateRig(rig, dt, t) {
  if (!rig) return;
  rig.t += dt;
  var E = rig.ex, G = rig.exGoal, changed = rig.faceDirty;
  for (var k in G) { if (k === 'look') { var lx = lerp(E.look[0], G.look[0], 1 - Math.exp(-6 * dt)), ly = lerp(E.look[1], G.look[1], 1 - Math.exp(-6 * dt)); if (Math.abs(lx - E.look[0]) + Math.abs(ly - E.look[1]) > 0.01) { E.look = [lx, ly]; changed = true; } continue; } var v = damp(E[k] || 0, G[k], 8, dt); if (Math.abs(v - (E[k] || 0)) > 0.01) { E[k] = v; changed = true; } }
  // blink
  rig.blinkT -= dt;
  var openMul = 1;
  if (rig.blinkT < 0) { if (rig.blinkT < -0.13) rig.blinkT = RR(2, 5) * (rig.def.noBlink ? 99 : 1); else openMul = 0.05; }
  // talk
  var mouth = E.mouth || 0;
  if (rig.talk > 0) { mouth = 0.15 + 0.45 * Math.abs(Math.sin(rig.t * 13 + Math.sin(rig.t * 5.3) * 2)) * (0.6 + 0.4 * Math.sin(rig.t * 2.7)); changed = true; }
  var since = rig.t - (rig.lastDraw || 0);
  if ((changed || openMul < 1 || rig.wasBlink) && since > 1 / 15) {
    var ex = Object.assign({}, E); ex.open = (E.open == null ? 1 : E.open) * openMul; ex.mouth = mouth;
    drawFace(rig.F, ex); rig.lastDraw = rig.t; rig.faceDirty = false; rig.wasBlink = openMul < 1;
  }
  // idle motion
  var b = rig.body, h = rig.head, idle = rig.idle;
  b.rotation.z = Math.sin(rig.t * 0.7) * 0.01 * idle;
  rig.torso.scale.y = 1 + Math.sin(rig.t * 1.8) * 0.004 * idle;
  h.rotation.x = Math.sin(rig.t * 0.53) * 0.03 * idle + (rig.def.tiltX || 0) + (rig.lookDown || 0) * 0.35;
  h.rotation.y = Math.sin(rig.t * 0.41) * 0.05 * idle + (rig.headTurn || 0);
  h.rotation.z = Math.sin(rig.t * 0.37) * 0.02 * idle + (rig.def.tilt || 0);
}
function disposeRig(rig) {
  if (!rig) return;
  RENDER.scene.remove(rig.grp);
  rig.grp.traverse(function (o) { if (o.isMesh && o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
  if (rig.F && rig.F.tex) rig.F.tex.dispose();
}
// jumpscare: project a face image onto the head (feathered into darkness)
function rigFaceImage(rig, img, crop) {
  var c = texFaceFromImage(img, crop || { cx: 0.5, cy: 0.5, s: 1 });
  var t = toTex(c); rig.headMat.map = t; rig.headMat.needsUpdate = true; rig.hU.uJump.value = 0.6; rig.jumpTex = t;
  rig.hair.visible = false;
}
function rigFaceRestore(rig) { if (!rig || !rig.jumpTex) return; rig.headMat.map = rig.F.tex; rig.headMat.needsUpdate = true; rig.hU.uJump.value = 0; rig.jumpTex.dispose(); rig.jumpTex = null; rig.hair.visible = true; }
