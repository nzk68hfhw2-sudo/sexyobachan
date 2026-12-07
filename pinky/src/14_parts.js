// =============================================================================
// 3D nail parts: stones (faceted), pearls, studs, 3D ribbon / bear / flower
// part data: { id, u, v, rot, s }  (u,v canvas-normalized; rot radians; s scale)
// =============================================================================
var PART_GEO = {}, PART_MAT = {};
var PART_SEL = null; // { n, i }
function partData(p) { return { id: p.id, u: p.u, v: p.v, rot: p.rot || 0, s: p.s || 1 }; }

function partGeometry(def) {
  var key = def.kind + ':' + (def.cut || def.shape || '');
  if (PART_GEO[key]) return PART_GEO[key];
  var g;
  function lathe(pts, seg, rot) { var v = pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }); var G = new THREE.LatheGeometry(v, seg, rot || 0); return G; }
  function ext(shape, depth, bevel, bs) {
    var G = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bs, bevelSegments: 4, curveSegments: 18 });
    G.rotateX(-PI / 2); G.computeBoundingBox(); var bb = G.boundingBox; G.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, -(bb.max.z + bb.min.z) / 2);
    return G;
  }
  switch (def.kind) {
    case 'stone': {
      // brilliant-ish cut: table, crown facets, girdle, pavilion (sunk into the gel)
      var P = [[0.0001, 0.30], [0.27, 0.30], [0.43, 0.17], [0.5, 0.06], [0.5, 0.02], [0.30, -0.12], [0.0001, -0.30]];
      if (def.cut === 'square') { g = lathe(P, 4, PI / 4); g.scale(1.25, 1, 1.25); }
      else { g = lathe(P, def.cut === 'round' ? 12 : 10); }
      if (def.cut === 'marquise') g.scale(0.55, 0.9, 1.0);
      if (def.cut === 'tear') { var pa = g.attributes.position; for (var i = 0; i < pa.count; i++) { var z = pa.getZ(i), x = pa.getX(i); var t = (z + 0.5); pa.setX(i, x * (0.45 + 0.55 * t)); pa.setZ(i, z * 1.15); } g.scale(0.8, 0.9, 1); }
      g = g.toNonIndexed(); g.computeVertexNormals();
      g.translate(0, 0.12, 0); break;
    }
    case 'pearl': g = new THREE.SphereGeometry(0.5, 28, 18); g.translate(0, 0.28, 0); break;
    case 'stud': {
      if (def.shape === 'star') { var s = new THREE.Shape(); for (var i = 0; i < 10; i++) { var r = i % 2 ? 0.22 : 0.5, a = -PI / 2 + i * PI / 5; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); g = ext(s, 0.06, 0.07, 0.05); }
      else if (def.shape === 'heart') { var h = new THREE.Shape(); h.moveTo(0, -0.42); h.bezierCurveTo(-0.55, -0.05, -0.45, 0.42, 0, 0.18); h.bezierCurveTo(0.45, 0.42, 0.55, -0.05, 0, -0.42); g = ext(h, 0.08, 0.08, 0.06); }
      else { g = new THREE.SphereGeometry(0.5, 22, 12, 0, TAU, 0, PI / 2); g.scale(1, 0.55, 1); }
      break;
    }
    case 'ribbon': {
      var sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(-0.15, 0.25, -0.55, 0.38, -0.55, 0.08); sh.bezierCurveTo(-0.55, -0.2, -0.2, -0.12, 0, 0); sh.bezierCurveTo(0.2, -0.12, 0.55, -0.2, 0.55, 0.08); sh.bezierCurveTo(0.55, 0.38, 0.15, 0.25, 0, 0);
      var tails = new THREE.Shape(); tails.moveTo(-0.06, -0.02); tails.lineTo(-0.3, -0.5); tails.lineTo(-0.16, -0.44); tails.lineTo(0, -0.08); tails.lineTo(0.16, -0.44); tails.lineTo(0.3, -0.5); tails.lineTo(0.06, -0.02); tails.closePath();
      var g1 = ext(sh, 0.06, 0.09, 0.07), g2 = ext(tails, 0.03, 0.04, 0.03), knot = new THREE.SphereGeometry(0.11, 16, 10); knot.scale(1, 0.9, 1); knot.translate(0, 0.16, 0);
      g = mergeGeos([g1, g2, knot]); break;
    }
    case 'bear': {
      var head = new THREE.SphereGeometry(0.4, 28, 18); head.scale(1, 0.55, 0.9); head.translate(0, 0.2, 0.04);
      var e1 = new THREE.SphereGeometry(0.15, 16, 10); e1.scale(1, 0.6, 1); e1.translate(-0.3, 0.2, -0.27);
      var e2 = e1.clone(); e2.translate(0.6, 0, 0);
      var mz = new THREE.SphereGeometry(0.16, 16, 10); mz.scale(1.2, 0.55, 0.9); mz.translate(0, 0.36, 0.18);
      g = mergeGeos([head, e1, e2, mz]);
      // colour attribute: muzzle lighter, inner ear lighter
      var pa2 = g.attributes.position, cols = [];
      for (var i = 0; i < pa2.count; i++) { var y = pa2.getY(i), z = pa2.getZ(i), x = pa2.getX(i); var c = 1; if (y > 0.3 && z > 0.12 && Math.abs(x) < 0.2) c = 1.35; cols.push(c, c, c); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      break;
    }
    case 'flower': {
      var parts = [];
      for (var i = 0; i < 5; i++) { var p = new THREE.SphereGeometry(0.22, 16, 10); p.scale(1, 0.38, 1.25); p.translate(0, 0.1, 0.24); p.rotateY(i * TAU / 5); parts.push(p); }
      var c = new THREE.SphereGeometry(0.12, 14, 10); c.scale(1, 0.7, 1); c.translate(0, 0.2, 0); parts.push(c);
      g = mergeGeos(parts);
      var pa3 = g.attributes.position, cl = [];
      for (var i = 0; i < pa3.count; i++) { var x = pa3.getX(i), z = pa3.getZ(i), y = pa3.getY(i); var r = Math.sqrt(x * x + z * z); var yel = r < 0.12 && y > 0.12; cl.push(yel ? 1.0 : 1, yel ? 0.85 : 1, yel ? 0.35 : 1); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      break;
    }
  }
  g.computeBoundingSphere();
  PART_GEO[key] = g;
  return g;
}
function mergeGeos(list) {
  var P = [], N = [], I = [], off = 0;
  list.forEach(function (g) {
    if (!g.index) g = g; var gi = g.index ? g : g;
    var pa = gi.attributes.position, na = gi.attributes.normal;
    for (var i = 0; i < pa.count; i++) { P.push(pa.getX(i), pa.getY(i), pa.getZ(i)); N.push(na.getX(i), na.getY(i), na.getZ(i)); }
    if (gi.index) { var ix = gi.index.array; for (var k = 0; k < ix.length; k++) I.push(ix[k] + off); } else { for (var k = 0; k < pa.count; k++) I.push(k + off); }
    off += pa.count;
  });
  var G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setIndex(I);
  return G;
}
function partMaterial(def) {
  if (PART_MAT[def.id]) return PART_MAT[def.id];
  var m;
  switch (def.kind) {
    case 'stone':
      m = new THREE.MeshPhysicalMaterial({ color: def.color, metalness: 0.15, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.0, flatShading: true, envMapIntensity: 2.6, reflectivity: 1 });
      m.onBeforeCompile = function (sh) {
        sh.uniforms.uAB = { value: def.ab ? 1 : 0.35 };
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uAB;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); vec3 vd = normalize(vViewPosition); float h = fract(sin(dot(fn.xy*31.7+fn.z*7.1, vec2(12.9898,78.233)))*43758.5453); float f = pow(abs(dot(fn, vd)), 3.0); vec3 rb = 0.5 + 0.5*cos(6.2831*(vec3(0.0,0.33,0.67) + h + f)); totalEmissiveRadiance += rb * (0.12 + 0.9*step(0.72, h)*f) * uAB * diffuseColor.rgb; totalEmissiveRadiance += vec3(1.0)*step(0.93, h)*0.6; }');
      };
      m.customProgramCacheKey = function () { return 'pp-stone' + (def.ab ? 1 : 0); };
      break;
    case 'pearl':
      m = new THREE.MeshPhysicalMaterial({ color: def.color, roughness: 0.22, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.4 });
      m.onBeforeCompile = function (sh) {
        sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ vec3 vd = normalize(vViewPosition); float fr = pow(1.0 - abs(dot(normal, vd)), 2.0); reflectedLight.indirectSpecular += (0.5 + 0.5*cos(6.2831*(vec3(0.0,0.2,0.5) + fr*0.8))) * fr * 0.35; reflectedLight.indirectDiffuse += vec3(0.08,0.06,0.07); }');
      };
      m.customProgramCacheKey = function () { return 'pp-pearl'; };
      break;
    case 'stud': m = new THREE.MeshStandardMaterial({ color: def.color, metalness: 1, roughness: 0.16, envMapIntensity: 1.8 }); break;
    case 'ribbon': m = new THREE.MeshPhysicalMaterial({ color: def.color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }); break;
    case 'bear': m = new THREE.MeshPhysicalMaterial({ color: def.color, roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.15, vertexColors: true }); break;
    case 'flower': m = new THREE.MeshPhysicalMaterial({ color: def.color, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1, vertexColors: true }); break;
  }
  PART_MAT[def.id] = m;
  return m;
}
// small dark features for the bear (eyes / nose) as one shared geometry
var BEAR_FACE = null;
function bearFace() {
  if (BEAR_FACE) return BEAR_FACE;
  var a = new THREE.SphereGeometry(0.045, 10, 8); a.translate(-0.13, 0.42, 0.05);
  var b = a.clone(); b.translate(0.26, 0, 0);
  var c = new THREE.SphereGeometry(0.05, 10, 8); c.scale(1.2, 0.8, 1); c.translate(0, 0.46, 0.22);
  BEAR_FACE = { g: mergeGeos([a, b, c]), m: new THREE.MeshPhysicalMaterial({ color: '#2a1810', roughness: 0.2, clearcoat: 1 }) };
  return BEAR_FACE;
}

function partSurface(n, u, v) {
  var xz = nailUVtoXZ(n, u, v), hm = n.hm, e = 0.0004;
  var y = plateY(hm, xz[0], xz[1]);
  var dx = (plateY(hm, xz[0] + e, xz[1]) - plateY(hm, xz[0] - e, xz[1])) / (2 * e);
  var dz = (plateY(hm, xz[0], xz[1] + e) - plateY(hm, xz[0], xz[1] - e)) / (2 * e);
  var nrm = new THREE.Vector3(-dx, 1, -dz).normalize();
  return { p: new THREE.Vector3(xz[0], y + 0.00062, xz[1]), n: nrm };
}
var _pq1 = null, _pq2 = null, _pup = null;
function placePartMesh(n, i) {
  var pd = n.parts[i], def = PARTS_BY_ID[pd.id]; if (!def) return;
  var o = n.partMeshes[i];
  if (!o) {
    o = new THREE.Group();
    var m = new THREE.Mesh(partGeometry(def), partMaterial(def)); m.castShadow = true; o.add(m);
    if (def.kind === 'bear') { var bf = bearFace(); o.add(new THREE.Mesh(bf.g, bf.m)); }
    o.userData.part = { n: n, i: i };
    m.userData.part = o.userData.part;
    n.group.add(o); n.partMeshes[i] = o;
  }
  o.userData.part.i = i;
  if (!_pq1) { _pq1 = new THREE.Quaternion(); _pq2 = new THREE.Quaternion(); _pup = new THREE.Vector3(0, 1, 0); }
  var S = partSurface(n, pd.u, pd.v);
  o.position.copy(S.p);
  _pq1.setFromUnitVectors(_pup, S.n); _pq2.setFromAxisAngle(_pup, pd.rot || 0);
  o.quaternion.copy(_pq1).multiply(_pq2);
  var sc = def.size * 0.001 * (pd.s || 1);
  o.scale.set(sc, sc, sc);
}
function setNailParts(n, list) {
  if (!n.partMeshes) n.partMeshes = [];
  n.partMeshes.forEach(function (o) { if (o) n.group.remove(o); });
  n.partMeshes = [];
  n.parts = (list || []).map(partData);
  for (var i = 0; i < n.parts.length; i++) placePartMesh(n, i);
  if (PART_SEL && PART_SEL.n === n && PART_SEL.i >= n.parts.length) PART_SEL = null;
}
function refreshParts(n) { if (n.parts) for (var i = 0; i < n.parts.length; i++) placePartMesh(n, i); }
function partTap(n, x, y) {
  var u = x / n.W, v = y / n.H;
  // tap near an existing part -> select it
  var best = -1, bd = 1e9;
  (n.parts || []).forEach(function (p, i) { var dx = (p.u - u) * n.mmW, dy = (p.v - v) * n.mmH, d = Math.sqrt(dx * dx + dy * dy); var def = PARTS_BY_ID[p.id]; if (d < def.size * (p.s || 1) * 0.6 + 0.5 && d < bd) { bd = d; best = i; } });
  if (best >= 0) { PART_SEL = { n: n, i: best }; paintChanged(); return; }
  // keep it on the nail
  if (nailMaskAt(n, x, y) < 0.5) {
    if (assistLevel() === 'low') { /* allowed to fall off: refuse */ if (typeof SFX !== 'undefined') SFX.play('uiNo'); return; }
    var b = n.nailBox, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    for (var t = 0; t < 20 && nailMaskAt(n, x, y) < 0.6; t++) { x = lerp(x, cx, 0.2); y = lerp(y, cy, 0.2); }
    u = x / n.W; v = y / n.H;
  }
  if ((n.parts || []).length >= 8) { if (typeof SFX !== 'undefined') SFX.play('uiNo'); return; }
  pushUndo([n]);
  var pid = PAINT.opt.part;
  n.parts.push({ id: pid, u: u, v: v, rot: PARTS_BY_ID[pid].kind === 'stone' ? 0 : 0, s: 1 });
  if (!n.partMeshes) n.partMeshes = [];
  placePartMesh(n, n.parts.length - 1);
  PART_SEL = { n: n, i: n.parts.length - 1 };
  var o = n.partMeshes[n.parts.length - 1]; o.userData.pop = 0;
  if (typeof SFX !== 'undefined') SFX.play('partPlace');
  paintChanged();
}
var PART_DRAG = null;
function partDragBegin(n, i) { pushUndo([n]); PART_SEL = { n: n, i: i }; PART_DRAG = { n: n, i: i }; if (typeof SFX !== 'undefined') SFX.play('tweezer'); paintChanged(); }
function partDragMove(x, y) {
  var D = PART_DRAG; if (!D) return; var n = D.n;
  if (nailMaskAt(n, x, y) < 0.4 && assistLevel() !== 'low') return;
  n.parts[D.i].u = x / n.W; n.parts[D.i].v = y / n.H; placePartMesh(n, D.i);
}
function partDragEnd() { if (PART_DRAG) { PART_DRAG = null; if (typeof SFX !== 'undefined') SFX.play('partPlace'); paintChanged(); } }
function partAdjust(what) {
  if (!PART_SEL) return; var n = PART_SEL.n, i = PART_SEL.i, p = n.parts[i]; if (!p) { PART_SEL = null; return; }
  pushUndo([n]);
  if (what === 'rot') p.rot = (p.rot || 0) + PI / 8;
  if (what === 'big') p.s = clamp((p.s || 1) + 0.15, 0.55, 1.6);
  if (what === 'small') p.s = clamp((p.s || 1) - 0.15, 0.55, 1.6);
  if (what === 'del') { n.parts.splice(i, 1); setNailParts(n, n.parts); PART_SEL = null; if (typeof SFX !== 'undefined') SFX.play('uiBack'); paintChanged(); return; }
  placePartMesh(n, i); if (typeof SFX !== 'undefined') SFX.play('uiTick'); paintChanged();
}
function updatePartsFx(dt, t) {
  // selection pulse
  if (PART_SEL) { var n = PART_SEL.n, o = n.partMeshes && n.partMeshes[PART_SEL.i]; if (o) { var def = PARTS_BY_ID[n.parts[PART_SEL.i].id]; var sc = def.size * 0.001 * (n.parts[PART_SEL.i].s || 1) * (1 + 0.06 * Math.sin(t * 8)); o.scale.set(sc, sc, sc); } }
}
