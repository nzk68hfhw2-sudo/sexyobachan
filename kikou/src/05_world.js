// ---- the town: 奇行町 (Kikō-chō) -------------------------------------------------
// x: west(-) → east(+)   z: north(-) → south(+)   1 unit = 1 m
var WORLD_G = null;          // THREE.Group holding all static meshes
var INTERACT = [];           // things with a context action
var NODES = {}, NODE_LIST = []; // pedestrian waypoint graph
var SPOT = {
  fountain: { x: 0, z: 24, r: 4.3 }, statue: { x: -13, z: 14 }, saisen: { x: 0, z: -72.2 }, koban: { x: 24, z: -6.2 },
  pond: { x: -44, z: 43, r: 4.6 }, slide: { x: -62, z: 18 }, swing: { x: -50, z: 15.5 }, booth: { x: -21, z: 38.5 }
};
var PROP_SPAWN = [];         // dynamic props: {type,x,z}
var PIGEON_HOME = [{ x: -9, z: 31, n: 6 }, { x: -37, z: 26, n: 7 }, { x: 4, z: -64, n: 4 }];
var SWING = null, FOUNTAIN_FX = null, WATER_MATS = [];

// textured quads merged per texture
var TBATCH = {};
function tQuad(tex, ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, u, v) {
  var k = tex.uuid, b = TBATCH[k] || (TBATCH[k] = { tex: tex, pos: [], uv: [], nor: [] });
  var ux = bx - ax, uy = by - ay, uz = bz - az, vx = dx - ax, vy = dy - ay, vz = dz - az;
  var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
  b.pos.push(ax, ay, az, bx, by, bz, cx, cy, cz, ax, ay, az, cx, cy, cz, dx, dy, dz);
  b.uv.push(0, 0, u, 0, u, v, 0, 0, u, v, 0, v);
  for (var i = 0; i < 6; i++) b.nor.push(nx, ny, nz);
}
function tWall(tex, x0, z0, x1, z1, y0, y1, tw, th) {
  var len = Math.sqrt((x1 - x0) * (x1 - x0) + (z1 - z0) * (z1 - z0));
  tQuad(tex, x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y1, z0, Math.max(1, Math.round(len / tw)), Math.max(1, Math.round((y1 - y0) / th)));
}
function tFloor(tex, x0, z0, x1, z1, y, tile) {
  tQuad(tex, x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0, (x1 - x0) / tile, (z1 - z0) / tile);
}
function finalizeTBatches(parent) {
  for (var k in TBATCH) {
    var b = TBATCH[k], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.nor), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(b.uv), 2));
    var mat = new THREE.MeshLambertMaterial({ map: b.tex });
    if (b.tex.isGround) { mat.polygonOffset = true; mat.polygonOffsetFactor = -b.tex.layer; mat.polygonOffsetUnits = -b.tex.layer * 2; }
    var m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = !b.tex.isGround; m.matrixAutoUpdate = false;
    if (b.tex.isGround) m.renderOrder = -10 + b.tex.layer;
    parent.add(m);
  }
  TBATCH = {};
}
var GLAYER = { walk: 0, asphalt: 1, brick: 2, tile: 2, grass: 2, dirt: 3, stone: 4, sand: 4 };
function ground(kind, x0, z0, x1, z1, tile) {
  var t = groundTex(kind); t.isGround = true; t.layer = GLAYER[kind] || 0;
  tFloor(t, x0, z0, x1, z1, 0.004 * t.layer, tile || 4);
}
function building(x0, z0, x1, z1, h, base, win, kind, roofCol) {
  var t = wallTex(base, win || '#7fb7e6', kind || 0);
  tWall(t, x0, z1, x1, z1, 0, h, 4, 3); tWall(t, x1, z0, x0, z0, 0, h, 4, 3);
  tWall(t, x1, z1, x1, z0, 0, h, 4, 3); tWall(t, x0, z0, x0, z1, 0, h, 4, 3);
  bBox((x0 + x1) / 2, h, (z0 + z1) / 2, x1 - x0 + 0.4, 0.35, z1 - z0 + 0.4, roofCol || 0x8a8d92);
  addCol(x0, z0, x1, z1, 0, h + 0.35, 'bld');
}
function addSign(tex, x, y, z, w, h, ry, lit) {
  var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshLambertMaterial({ map: tex }));
  m.position.set(x, y, z); m.rotation.y = ry || 0; m.matrixAutoUpdate = false; m.updateMatrix(); WORLD_G.add(m); return m;
}
function addNode(id, x, z) { var n = { id: id, x: x, z: z, e: [] }; NODES[id] = n; NODE_LIST.push(n); return n; }
function link() { for (var i = 0; i < arguments.length - 1; i++) { var a = NODES[arguments[i]], b = NODES[arguments[i + 1]]; a.e.push(b); b.e.push(a); } }

// ---- small prefabs ---------------------------------------------------------------
function tree(x, z, s, kind) {
  s = s || 1;
  bCyl(x, 0, z, 0.22 * s, 0.32 * s, 2.6 * s, 0x7a5a3a, 7);
  var c = kind === 1 ? 0x2f7d3c : kind === 2 ? 0xf4a9c4 : 0x4c9a3f;
  bSph(x, 3.6 * s, z, 2.0 * s, c, 0.85, 1, 1, 0.14);
  bSph(x + 1.0 * s, 3.0 * s, z + 0.4 * s, 1.4 * s, c, 0.85, 1, 1, 0.14);
  bSph(x - 0.9 * s, 3.1 * s, z - 0.6 * s, 1.5 * s, c, 0.85, 1, 1, 0.14);
  colCyl(x, z, 0.4 * s, 0, 2.6 * s, 'tree');
}
function bush(x, z, s) { bSph(x, 0.45 * s, z, 0.9 * s, 0x3f8f3a, 0.7, 1, 1, 0.15); }
function lamp(x, z) {
  bCyl(x, 0, z, 0.07, 0.1, 4.2, 0x3b4048, 6); bBox(x, 4.2, z, 0.5, 0.12, 0.5, 0x3b4048); bSph(x, 4.05, z, 0.22, 0xfff6c8);
  colCyl(x, z, 0.14, 0, 4.2, 'pole');
}
function pole(x, z) { bCyl(x, 0, z, 0.13, 0.16, 8, 0x8b8f93, 6); bBox(x, 7.2, z, 1.8, 0.12, 0.12, 0x6d7074); bBox(x, 6.6, z, 1.2, 0.1, 0.1, 0x6d7074); bCyl(x + 0.25, 5.6, z, 0.22, 0.22, 0.6, 0x9da1a6, 8); colCyl(x, z, 0.2, 0, 8, 'pole'); }
function bench(x, z, ry, label) {
  var along = Math.abs(Math.sin(ry || 0)) > 0.5; // true: long axis on z
  var sx = along ? 0.55 : 1.9, sz = along ? 1.9 : 0.55;
  bBox(x, 0.42, z, sx, 0.08, sz, 0xb07a45);
  var bx = along ? (Math.sin(ry) > 0 ? -0.26 : 0.26) : 0, bz = along ? 0 : (Math.cos(ry || 0) > 0 ? -0.26 : 0.26);
  bBox(x + bx, 0.5, z + bz, along ? 0.07 : 1.9, 0.5, along ? 1.9 : 0.07, 0xa06c3b);
  var lx = along ? 0 : 0.8, lz = along ? 0.8 : 0;
  bBox(x - lx, 0, z - lz, 0.1, 0.42, 0.1, 0x3b4048); bBox(x + lx, 0, z + lz, 0.1, 0.42, 0.1, 0x3b4048);
  addCol(x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2, 0, 0.5, 'bench');
  INTERACT.push({ type: 'bench', x: x, z: z, r: 1.6, label: 'ベンチで寝る', ry: along ? 0 : PI / 2, y: 0.5 });
}
function trashCan(x, z, col) {
  bCyl(x, 0, z, 0.36, 0.3, 0.95, col || 0x4d8f5b, 10); bCyl(x, 0.95, z, 0.39, 0.39, 0.06, 0x2f3338, 10);
  colCyl(x, z, 0.36, 0, 1.0, 'trash');
  INTERACT.push({ type: 'trash', x: x, z: z, r: 1.5, label: 'ゴミ箱に入る' });
}
function vending(x, z, ry, body, accent) {
  var dx = Math.abs(Math.sin(ry)) > 0.5;
  bBox(x, 0, z, dx ? 0.75 : 1.05, 1.9, dx ? 1.05 : 0.75, body);
  var fx = Math.sin(ry) * 0.385, fz = Math.cos(ry) * 0.385;
  addSign(vendTex('#' + ('000000' + body.toString(16)).slice(-6), accent), x + fx, 0.95, z + fz, 0.97, 1.82, ry, true);
  addCol(x - (dx ? 0.38 : 0.53), z - (dx ? 0.53 : 0.38), x + (dx ? 0.38 : 0.53), z + (dx ? 0.53 : 0.38), 0, 1.9, 'vend');
  INTERACT.push({ type: 'vend', x: x + Math.sin(ry) * 1.3, z: z + Math.cos(ry) * 1.3, r: 1.5, label: '自販機を拝む', face: ry + PI, vx: x, vz: z });
}
function fenceLine(x0, z0, x1, z1, h, col) {
  var len = Math.sqrt((x1 - x0) * (x1 - x0) + (z1 - z0) * (z1 - z0)), horiz = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  bBox(cx, h - 0.12, cz, horiz ? len : 0.07, 0.08, horiz ? 0.07 : len, col); bBox(cx, h * 0.45, cz, horiz ? len : 0.05, 0.06, horiz ? 0.05 : len, col);
  var n = Math.round(len / 1.5);
  for (var i = 0; i <= n; i++) bBox(lerp(x0, x1, i / n), 0, lerp(z0, z1, i / n), 0.09, h, 0.09, col);
  var c = addCol(Math.min(x0, x1) - 0.08, Math.min(z0, z1) - 0.08, Math.max(x0, x1) + 0.08, Math.max(z0, z1) + 0.08, 0, h, 'fence'); c.thin = true;
}
function wallLine(x0, z0, x1, z1, h, col, th) {
  th = th || 0.3; var horiz = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  var sx = horiz ? Math.abs(x1 - x0) : th, sz = horiz ? th : Math.abs(z1 - z0);
  solidBox((x0 + x1) / 2, 0, (z0 + z1) / 2, sx, h, sz, col, 'wall'); bBox((x0 + x1) / 2, h, (z0 + z1) / 2, sx + 0.12, 0.08, sz + 0.12, 0x77797c);
}
function house(x0, z0, x1, z1, wallCol, roofCol, doorSide) {
  var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, h = 5.2;
  var t = wallTex(wallCol, '#8fc3ea', 1);
  tWall(t, x0, z1, x1, z1, 0, h, 4, 2.6); tWall(t, x1, z0, x0, z0, 0, h, 4, 2.6); tWall(t, x1, z1, x1, z0, 0, h, 4, 2.6); tWall(t, x0, z0, x0, z1, 0, h, 4, 2.6);
  // gabled roof (two slabs) with the ridge along the longer side
  var ridgeX = w >= d, half = (ridgeX ? d : w) / 2 + 0.5, rise = 1.9, sl = Math.sqrt(half * half + rise * rise), ang = Math.atan2(rise, half);
  if (ridgeX) { bBoxR(cx, h + rise / 2, cz - half / 2, w + 0.8, 0.16, sl, roofCol, ang, 0, 0); bBoxR(cx, h + rise / 2, cz + half / 2, w + 0.8, 0.16, sl, roofCol, -ang, 0, 0); bBox(cx, h, cz, w - 0.05, rise * 0.92, 0.3, parseInt(wallCol.slice(1), 16)); }
  else { bBoxR(cx - half / 2, h + rise / 2, cz, sl, 0.16, d + 0.8, roofCol, 0, 0, ang); bBoxR(cx + half / 2, h + rise / 2, cz, sl, 0.16, d + 0.8, roofCol, 0, 0, -ang); bBox(cx, h, cz, 0.3, rise * 0.92, d - 0.05, parseInt(wallCol.slice(1), 16)); }
  addCol(x0, z0, x1, z1, 0, h + rise, 'bld');
  // door
  var dx = doorSide === 'W' ? x0 - 0.03 : doorSide === 'E' ? x1 + 0.03 : cx, dz = doorSide === 'S' ? z1 + 0.03 : doorSide === 'N' ? z0 - 0.03 : cz;
  if (doorSide === 'W' || doorSide === 'E') bBox(dx, 0, dz, 0.08, 2.1, 1.0, 0x6b4a2e); else bBox(dx, 0, dz, 1.0, 2.1, 0.08, 0x6b4a2e);
}
function shopFrontTex(o) {
  return canvasTex(256, 96, function (g, w, h) {
    g.fillStyle = o.inside || '#3b3028'; g.fillRect(0, 0, w, h);
    var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,200,.35)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    var cols = o.goods || ['#e44', '#fc3', '#4b6', '#39d', '#f8a', '#fff'];
    for (var r = 0; r < 3; r++) {
      g.fillStyle = '#8a6a48'; g.fillRect(6, 24 + r * 22, 170, 4);
      for (var x = 8; x < 172; x += 9 + (r * 3 + x) % 5) { g.fillStyle = cols[(x * 7 + r * 3) % cols.length]; var hh = 8 + (x * 13 + r * 5) % 9; g.fillRect(x, 24 + r * 22 - hh, 7, hh); }
    }
    g.fillStyle = '#d7ecf5'; g.fillRect(188, 14, 58, 82); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(194, 20, 10, 70);
    g.strokeStyle = '#555'; g.lineWidth = 3; g.strokeRect(188, 14, 58, 82); g.beginPath(); g.moveTo(217, 14); g.lineTo(217, 96); g.stroke();
    g.fillStyle = o.frame || '#555'; g.fillRect(0, 0, w, 7); g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h); g.fillRect(180, 0, 5, h);
  });
}
// a shop in the arcade. side: -1 west row (faces east), +1 east row (faces west)
function shop(side, z0, name, sub, o) {
  var L = 9.6, z1 = z0 - L, zc = (z0 + z1) / 2, xf = side * 4, xb = side * 14, xc = side * 9, h = o.h || 6.4;
  var t = wallTex(o.wall, '#9cc7e8', 1);
  // back + sides (front is the shop face)
  tWall(t, Math.min(xf, xb), z0, Math.max(xf, xb), z0, 0, h, 4, 3.2); tWall(t, Math.max(xf, xb), z1, Math.min(xf, xb), z1, 0, h, 4, 3.2);
  if (side < 0) tWall(t, xb, z1, xb, z0, 0, h, 4, 3.2); else tWall(t, xb, z0, xb, z1, 0, h, 4, 3.2);
  if (side < 0) tWall(t, xf, z0, xf, z1, 2.9, h, 4, 3.5); else tWall(t, xf, z1, xf, z0, 2.9, h, 4, 3.5);
  bBox(xc, h, zc, 10.3, 0.3, L + 0.1, o.roof || 0x80838a);
  addCol(Math.min(xf, xb), z1, Math.max(xf, xb), z0, 0, h + 0.3, 'bld');
  var ry = side < 0 ? PI / 2 : -PI / 2;
  addSign(shopFrontTex(o), xf - side * 0.03, 1.45, zc, L - 0.1, 2.9, ry, false);
  // awning (sloped) + sign board
  bBoxR(xf - side * 0.75, 3.05, zc, 1.7, 0.1, L - 0.3, o.awning, 0, 0, side * 0.32);
  bBox(xf - side * 0.12, 3.5, zc, 0.24, 1.25, L - 0.6, o.board || 0xffffff);
  addSign(signTex(name, { bg: o.signBg, fg: o.signFg, sub: sub, border: o.signBorder, w: 512, h: 80 }), xf - side * 0.25, 4.12, zc, L - 0.9, 1.1, ry, true);
  addCol(Math.min(xf, xf - side * 1.55), z1 + 0.2, Math.max(xf, xf - side * 1.55), z0 - 0.2, 2.8, 3.0, 'awning');
}
function crate(x, y, z, s, col) { return solidBox(x, y, z, s, s, s, col || 0xc49a5a, 'crate', 0.1); }
function goodsStand(x, z, sx, sz, cols) {
  solidBox(x, 0, z, sx, 0.7, sz, 0xb98c56, 'stand');
  var nx = Math.max(1, Math.round(sx / 0.42)), nz = Math.max(1, Math.round(sz / 0.42));
  for (var i = 0; i < nx; i++) for (var j = 0; j < nz; j++) bSph(x - sx / 2 + (i + 0.5) * sx / nx, 0.78, z - sz / 2 + (j + 0.5) * sz / nz, 0.16, cols[(i * 3 + j * 5) % cols.length], 0.8);
}

// ---- cars (also used for moving traffic) ------------------------------------------
var CAR_GEO = null;
function buildCarMesh(color, truck) {
  if (!CAR_GEO) CAR_GEO = { box: new THREE.BoxGeometry(1, 1, 1), wheel: new THREE.CylinderGeometry(0.3, 0.3, 0.22, 12) };
  var g = new THREE.Group();
  var body = new THREE.MeshLambertMaterial({ color: color }), dark = new THREE.MeshLambertMaterial({ color: 0x22252a }), glass = new THREE.MeshLambertMaterial({ color: 0x9fd0ea }), lightM = new THREE.MeshBasicMaterial({ color: 0xfff3b0 }), red = new THREE.MeshBasicMaterial({ color: 0xdd2222 });
  function part(mat, sx, sy, sz, x, y, z) { var m = new THREE.Mesh(CAR_GEO.box, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; }
  // forward = +z (local)
  part(body, 1.5, 0.62, 3.4, 0, 0.62, 0);
  if (truck) { part(body, 1.5, 0.75, 1.15, 0, 1.28, 1.05); part(glass, 1.42, 0.42, 0.06, 0, 1.36, 1.64); part(body, 1.5, 0.22, 2.1, 0, 1.04, -0.6); part(dark, 1.36, 0.02, 1.96, 0, 1.16, -0.6); }
  else { part(body, 1.5, 0.68, 2.9, 0, 1.26, -0.15); part(glass, 1.42, 0.44, 0.06, 0, 1.3, 1.31); part(glass, 1.42, 0.4, 0.06, 0, 1.3, -1.61); part(glass, 1.52, 0.4, 2.2, 0, 1.3, -0.15); }
  part(lightM, 0.3, 0.16, 0.05, -0.5, 0.72, 1.71); part(lightM, 0.3, 0.16, 0.05, 0.5, 0.72, 1.71);
  part(red, 0.26, 0.14, 0.05, -0.52, 0.72, -1.71); part(red, 0.26, 0.14, 0.05, 0.52, 0.72, -1.71);
  part(dark, 1.54, 0.14, 3.44, 0, 0.36, 0);
  var ws = [[-0.72, 1.1], [0.72, 1.1], [-0.72, -1.1], [0.72, -1.1]];
  for (var i = 0; i < 4; i++) { var w = new THREE.Mesh(CAR_GEO.wheel, dark); w.rotation.z = PI / 2; w.position.set(ws[i][0], 0.3, ws[i][1]); g.add(w); }
  return g;
}
function parkedCar(x, z, ry, color, truck) {
  var g = buildCarMesh(color, truck); g.position.set(x, 0, z); g.rotation.y = ry; WORLD_G.add(g);
  var alongZ = Math.abs(Math.cos(ry)) > 0.5, hx = alongZ ? 0.78 : 1.72, hz = alongZ ? 1.72 : 0.78;
  addCol(x - hx, z - hz, x + hx, z + hz, 0, truck ? 1.17 : 1.6, 'pcar');
  if (truck) { var fz = Math.cos(ry) * 1.05, fx = Math.sin(ry) * 1.05; addCol(x + fx - (alongZ ? 0.78 : 0.6), z + fz - (alongZ ? 0.6 : 0.78), x + fx + (alongZ ? 0.78 : 0.6), z + fz + (alongZ ? 0.6 : 0.78), 0, 1.66, 'pcar'); }
}

// ---- build everything ---------------------------------------------------------------
function buildWorld() {
  WORLD_G = new THREE.Group(); RENDER.scene.add(WORLD_G);
  var i, j;

  // ===== ground =====
  ground('walk', -130, -130, 130, 110, 4);
  ground('asphalt', -130, -4, 130, 4, 4);
  ground('asphalt', 44, -52, 50, -4, 4); ground('asphalt', -46, -40, -40, -4, 4);
  ground('asphalt', -74, -44, -46, -24, 4); ground('asphalt', 28, 9, 60, 27, 4);
  ground('asphalt', -18, -58, -14, -7, 4); ground('asphalt', 14, -58, 18, -7, 4); ground('asphalt', -46, -42, -18, -36, 4);
  ground('brick', -4, -58, 4, -7, 4);
  ground('tile', -24, 7, 24, 42, 4);
  ground('grass', -74, 9, -28, 54, 5);
  ground('dirt', -74, 20, -28, 24, 4); ground('dirt', -53, 9, -49, 20, 4); ground('dirt', -40, 24, -36, 40, 4);
  ground('sand', -70, 27, -64, 33, 3);
  ground('dirt', -16, -80, 16, -58, 4); ground('stone', -2, -76, 2, -58, 2);
  ground('grass', -78, -80, -16, -60, 5); ground('grass', 16, -80, 78, -60, 5);

  // curbs & road paint
  bBox(0, 0, -4.1, 260, 0.12, 0.25, 0xa3a39c); bBox(0, 0, 4.1, 260, 0.12, 0.25, 0xa3a39c);
  for (i = -126; i < 130; i += 6) { if (Math.abs(i) < 5 || Math.abs(i + 43) < 5 || Math.abs(i - 47) < 5) continue; bBox(i, 0.012, 0, 3, 0.012, 0.16, 0xf2f2ee); }
  var cw = [0, -43, 47];
  for (j = 0; j < cw.length; j++) for (i = -3; i <= 3; i++) bBox(cw[j] + i * 0.9, 0.012, 0, 0.5, 0.012, 7.2, 0xf2f2ee);
  for (i = -22; i > -40; i -= 4) bBox(-43, 0.012, i, 0.14, 0.012, 2, 0xf2f2ee);
  for (i = -12; i > -50; i -= 4) bBox(47, 0.012, i, 0.14, 0.012, 2, 0xf2f2ee);
  // parking bays
  for (i = 0; i < 6; i++) bBox(34 + i * 4.4, 0.012, 12, 0.12, 0.012, 5, 0xf2f2ee);
  for (i = 0; i < 6; i++) bBox(-72 + i * 4.6, 0.012, -27, 0.12, 0.012, 5, 0xf2f2ee);

  // ===== main road furniture =====
  for (i = -72; i <= 72; i += 24) { if (Math.abs(i) < 6) continue; pole(i + 3, -7.25); }
  for (i = -66; i <= 66; i += 22) { if (Math.abs(i) < 8 || Math.abs(i + 44) < 6 || Math.abs(i - 44) < 6) continue; lamp(i, 7.2); }
  // traffic lights at the central crosswalk
  var tl = [[4.2, -4.6], [-4.2, 4.6]];
  for (i = 0; i < 2; i++) { bCyl(tl[i][0], 0, tl[i][1], 0.09, 0.11, 3.4, 0x4a4f57, 6); bBox(tl[i][0], 2.6, tl[i][1], 0.34, 0.8, 0.3, 0x2b2e33); bSph(tl[i][0], 3.18, tl[i][1] + (i ? -0.16 : 0.16), 0.11, 0xee3333); bSph(tl[i][0], 2.84, tl[i][1] + (i ? -0.16 : 0.16), 0.11, 0x22cc66); colCyl(tl[i][0], tl[i][1], 0.14, 0, 3.4, 'pole'); }
  // red post box, bus stop
  solidBox(8, 0, 6.6, 0.5, 1.15, 0.5, 0xd8322a, 'post'); bBox(8, 1.15, 6.6, 0.56, 0.1, 0.56, 0xb82720); bBox(8, 0.78, 6.34, 0.3, 0.05, 0.03, 0x222222);
  bCyl(-60, 0, -6.6, 0.05, 0.05, 2.5, 0x666a70, 6); bCyl(-60, 2.5, -6.6, 0.42, 0.42, 0.06, 0x2a6fd6, 12, PI / 2, 0); colCyl(-60, -6.6, 0.12, 0, 2.5, 'pole');
  addSign(signTex('バス', { bg: '#2a6fd6', fg: '#fff', w: 128, h: 128 }), -60, 2.53, -6.56, 0.6, 0.6, 0, true);
  bench(-57, -6.7, 0);
  solidBox(-57, 2.3, -7.2, 4, 0.1, 1.6, 0x7fb6d6, 'roof'); bCyl(-58.9, 0, -7.9, 0.05, 0.05, 2.3, 0x666a70, 6); bCyl(-55.1, 0, -7.9, 0.05, 0.05, 2.3, 0x666a70, 6);

  // ===== shopping arcade (north of the road) =====
  // gate
  solidBox(-4.5, 0, -8.2, 0.6, 5.6, 0.6, 0xd8453a, 'gate'); solidBox(4.5, 0, -8.2, 0.6, 5.6, 0.6, 0xd8453a, 'gate');
  var gc = solidBox(0, 4.6, -8.2, 9.6, 1.4, 0.5, 0xfdf3d6, 'gate');
  bBox(0, 6.0, -8.2, 10.4, 0.25, 0.9, 0xd8453a);
  var gateT = signTex('奇妙銀座商店街', { bg: '#fdf3d6', fg: '#c8281e', w: 512, h: 80, border: '#e7a81c' });
  addSign(gateT, 0, 5.3, -7.93, 9.0, 1.25, 0, true); addSign(gateT, 0, 5.3, -8.47, 9.0, 1.25, PI, true);
  var W = [
    ['やおや ネギ一番', '新鮮やさい・くだもの', { wall: '#e9dfc4', awning: 0x3f9b4a, signBg: '#2f8a3c', signFg: '#fff', inside: '#4a3a26', goods: ['#e44', '#f90', '#6b3', '#fd4', '#a5d', '#fff'] }],
    ['鮮魚 魚辰', '活きがいいよ！', { wall: '#dfe7ee', awning: 0x2b6fc2, signBg: '#fff', signFg: '#1b4f9c', signBorder: '#1b4f9c', inside: '#2c4458', goods: ['#9cd', '#e77', '#ccd', '#f9b', '#58a'] }],
    ['珍文堂書店', '本・雑誌・謎の古書', { wall: '#d9c7a8', awning: 0x7a4a2c, signBg: '#3a2a1c', signFg: '#f3e2b8', inside: '#3a2c20', goods: ['#a33', '#353', '#235', '#963', '#eee', '#532'] }],
    ['純喫茶 まぼろし', 'COFFEE & ナポリタン', { wall: '#c8a98a', awning: 0x8d2a2a, signBg: '#5a1c1c', signFg: '#ffe9b0', inside: '#2a1a16', goods: ['#b85', '#fff', '#d44', '#863'] }],
    ['奇の湯', '天然(?)温泉・サウナ', { wall: '#e6dccf', awning: 0x5a3f9c, signBg: '#fff', signFg: '#5a3f9c', signBorder: '#5a3f9c', inside: '#3a3448', goods: ['#fff', '#fd6', '#9cf'], h: 7.4 }]
  ];
  var E = [
    ['クスリのヘンテコ', 'くすり・日用品', { wall: '#f1ead9', awning: 0xf08a1c, signBg: '#f08a1c', signFg: '#fff', inside: '#e9eef0', goods: ['#e55', '#3a8', '#39d', '#fc3', '#fff', '#f7a'] }],
    ['ベーカリー こむぎ', '焼きたてパン', { wall: '#eed9b6', awning: 0xc98b3f, signBg: '#fff6e0', signFg: '#8a5320', signBorder: '#c98b3f', inside: '#5a4028', goods: ['#d9a35a', '#c28a45', '#eac27a', '#f4d9a0'] }],
    ['デンキのピカリ', '家電・修理・電球1個から', { wall: '#e3e6ea', awning: 0xf5d21f, signBg: '#f5d21f', signFg: '#d8232a', inside: '#1e2530', goods: ['#4cf', '#fff', '#888', '#f55', '#5f8'] }],
    ['バーバー山田', 'カット ¥1,800', { wall: '#eef2f5', awning: 0x2a5fb0, signBg: '#fff', signFg: '#2a5fb0', signBorder: '#d8232a', inside: '#cfd8dc', goods: ['#fff', '#9bd', '#567'] }],
    ['だがし ふしぎ屋', 'あたり付き！', { wall: '#e5d2b0', awning: 0xd8322a, signBg: '#d8322a', signFg: '#fff59a', inside: '#4a3020', goods: ['#f44', '#fd3', '#4c6', '#39f', '#f7c', '#f90', '#fff'] }]
  ];
  for (i = 0; i < 5; i++) { shop(-1, -10 - i * 9.6, W[i][0], W[i][1], W[i][2]); shop(1, -10 - i * 9.6, E[i][0], E[i][1], E[i][2]); }
  // 八百屋 stands (with takeable leeks)
  goodsStand(-3.3, -12.4, 1.1, 2.2, [0xe5442e, 0xf39a1e, 0xf6d743]); goodsStand(-3.3, -16.6, 1.1, 2.2, [0x6dbb3c, 0x9a59c7, 0xe5442e]);
  solidBox(-3.4, 0, -14.5, 0.6, 0.8, 0.6, 0x7a9cc0, 'stand');
  for (i = 0; i < 5; i++) { bCylR(-3.4 + (i - 2) * 0.09, 1.15, -14.5 + (i % 2) * 0.1, 0.035, 0.9, 0xf4f4e6, 0.12 * (i - 2), 0, 0.1 * (i - 2), 6); bCylR(-3.4 + (i - 2) * 0.12, 1.75, -14.5 + (i % 2) * 0.1, 0.045, 0.5, 0x4d9c3a, 0.2 * (i - 2), 0, 0.14 * (i - 2), 6); }
  INTERACT.push({ type: 'leek', x: -2.6, z: -14.5, r: 1.5, label: 'ネギを手に取る' });
  // fish shop ice boxes, book wagon, cafe sign, sweets shop gacha
  solidBox(-3.3, 0, -22, 1.2, 0.6, 2.6, 0xdfeef5, 'stand'); for (i = 0; i < 4; i++) bSph(-3.3, 0.66, -23 + i * 0.65, 0.22, [0x8fb6d6, 0xe98a8a, 0xb8c2cc, 0xf2a7b5][i], 0.4, 1.0, 1.6);
  solidBox(-3.3, 0, -31.5, 1.0, 0.85, 2.4, 0x7a5232, 'stand'); for (i = 0; i < 8; i++) bBox(-3.3, 0.85, -32.5 + i * 0.28, 0.7, 0.3 + (i % 3) * 0.06, 0.2, [0xa33a3a, 0x355e3a, 0x2c4a7a, 0xd9b44a][i % 4]);
  solidBox(-3.5, 0, -38.2, 0.5, 1.1, 0.6, 0x3a2a1c, 'stand'); addSign(signTex('モーニング', { bg: '#3a2a1c', fg: '#ffe9b0', sub: '8:00〜11:00', w: 128, h: 128 }), -3.24, 0.62, -38.2, 0.56, 0.86, PI / 2, false);
  bCyl(-9, 7.4, -53, 0.55, 0.7, 6.5, 0xb8b0a4, 10);
  solidBox(3.4, 0, -12.5, 0.8, 1.3, 1.6, 0xffffff, 'stand'); for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) bBox(3.0, 0.2 + i * 0.4, -13.1 + j * 0.4, 0.06, 0.3, 0.3, [0xe55555, 0x33aa88, 0x3399dd, 0xffcc33][(i + j) % 4]);
  solidBox(3.3, 0, -22.5, 1.1, 0.75, 2.0, 0xc79a5e, 'stand'); for (i = 0; i < 5; i++) bSph(3.3, 0.84, -23.3 + i * 0.4, 0.17, 0xd9a35a, 0.7, 1.4, 1);
  solidBox(3.4, 0, -31.5, 0.9, 1.4, 1.4, 0x30343c, 'stand'); bBox(2.93, 0.5, -31.5, 0.04, 0.7, 1.1, 0x6fd0ff);
  // barber pole
  bCyl(3.6, 0, -40.5, 0.14, 0.14, 0.6, 0xdddddd, 8); for (i = 0; i < 6; i++) bCyl(3.6, 0.6 + i * 0.2, -40.5, 0.12, 0.12, 0.2, [0xd8232a, 0xffffff, 0x2a5fb0][i % 3], 8); bSph(3.6, 1.9, -40.5, 0.17, 0xdddddd); colCyl(3.6, -40.5, 0.18, 0, 2, 'pole');
  solidBox(3.4, 0, -50.5, 0.7, 1.3, 0.7, 0xd8322a, 'stand'); bSph(3.4, 1.55, -50.5, 0.36, 0xdff3ff); solidBox(3.4, 0, -51.5, 0.7, 1.3, 0.7, 0x2a6fd6, 'stand'); bSph(3.4, 1.55, -51.5, 0.36, 0xdff3ff);
  bench(0, -29, 0); bench(0, -45, PI);
  // string flags across the street
  for (j = 0; j < 9; j++) { var fz = -11.5 - j * 5.6; bBox(0, 5.55, fz, 8, 0.03, 0.03, 0x555555); for (i = 0; i < 9; i++) bBoxR(-3.6 + i * 0.9, 5.3, fz, 0.34, 0.44, 0.02, [0xe5442e, 0xf6d743, 0x3f9b4a, 0x2a6fd6, 0xffffff][(i + j) % 5], 0, 0, PI / 4 * 0); }
  // back alleys: trash, crates
  trashCan(-16.8, -14); trashCan(-16.8, -15.2, 0x3d6fa8); crate(-15, 0, -30, 0.9); crate(-15, 0, -31, 0.9, 0xb98a4a); crate(-15, 0.9, -30.5, 0.8);
  trashCan(16.8, -26); crate(15, 0, -44, 0.9); crate(15.1, 0, -45, 0.9, 0xb98a4a);
  solidBox(-17.2, 0, -48, 0.8, 1.1, 1.4, 0x9ea4aa, 'ac'); solidBox(17.2, 0, -36, 0.8, 1.1, 1.4, 0x9ea4aa, 'ac');

  // ===== shrine =====
  wallLine(-78, -59.5, -16, -59.5, 1.7, 0xb9b6ad); wallLine(16, -59.5, 78, -59.5, 1.7, 0xb9b6ad);
  wallLine(-16, -80, -16, -59.5, 1.3, 0xb9b6ad); wallLine(16, -80, 16, -59.5, 1.3, 0xb9b6ad);
  // torii
  bCyl(-3, 0, -60, 0.3, 0.36, 5.4, 0xd8382c, 10); bCyl(3, 0, -60, 0.3, 0.36, 5.4, 0xd8382c, 10); colCyl(-3, -60, 0.4, 0, 5.4, 'torii'); colCyl(3, -60, 0.4, 0, 5.4, 'torii');
  bBox(0, 4.3, -60, 7.4, 0.36, 0.36, 0xd8382c); bBox(0, 5.3, -60, 9.0, 0.42, 0.55, 0xd8382c); bBox(0, 5.72, -60, 9.6, 0.2, 0.7, 0x2a2a2e); bBox(0, 4.66, -60, 0.7, 0.64, 0.12, 0x2a2a2e);
  addSign(signTex('奇行神社', { bg: '#2a2a2e', fg: '#e8c75a', vertical: true, w: 64, h: 128 }), 0, 4.98, -59.93, 0.5, 0.6, 0, true);
  // lanterns, komainu (guardian dogs... sort of)
  var lx = [-5, 5];
  for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) { var sxp = lx[i], szp = -63 - j * 5; solidBox(sxp, 0, szp, 0.6, 0.3, 0.6, 0x9c9d98, 'lant'); bCyl(sxp, 0.3, szp, 0.16, 0.2, 1.1, 0x9c9d98, 6); bBox(sxp, 1.4, szp, 0.5, 0.45, 0.5, 0xfff0b8); bCyl(sxp, 1.85, szp, 0, 0.5, 0.35, 0x8a8b86, 4); colCyl(sxp, szp, 0.3, 0, 2.2, 'lant'); }
  for (i = 0; i < 2; i++) { var kx = i ? 3.6 : -3.6; solidBox(kx, 0, -70, 0.9, 0.8, 1.2, 0xa9aaa5, 'koma'); bSph(kx, 1.15, -70.1, 0.4, 0x9a9b96, 1.0, 1, 1.3); bSph(kx, 1.62, -69.75, 0.3, 0x9a9b96); bSph(kx - 0.2, 1.86, -69.8, 0.1, 0x9a9b96); bSph(kx + 0.2, 1.86, -69.8, 0.1, 0x9a9b96); bCyl(kx - 0.16, 0.8, -69.6, 0.07, 0.08, 0.55, 0x9a9b96, 6); bCyl(kx + 0.16, 0.8, -69.6, 0.07, 0.08, 0.55, 0x9a9b96, 6); addCol(kx - 0.4, -70.5, kx + 0.4, -69.5, 0.8, 1.9, 'koma'); }
  // main hall
  solidBox(0, 0, -77, 11, 0.7, 5.6, 0x9c9d98, 'hall'); solidBox(0, 0, -73.9, 4.4, 0.35, 0.9, 0xa9aaa5, 'hall');
  solidBox(0, 0.7, -77.6, 9, 3.4, 4, 0x8a4a2e, 'hall'); bBox(0, 0.7, -75.55, 3.4, 2.6, 0.1, 0x3a2418); bBox(-0.86, 0.7, -75.5, 0.06, 2.6, 0.06, 0xe8c75a); bBox(0.86, 0.7, -75.5, 0.06, 2.6, 0.06, 0xe8c75a);
  for (i = 0; i < 4; i++) { var px = [-4.2, -1.9, 1.9, 4.2][i]; bCyl(px, 0.7, -74.7, 0.17, 0.17, 3.4, 0xb8382c, 8); }
  bBoxR(0, 5.2, -75.3, 12.4, 0.22, 4.4, 0x39434a, 0.5, 0, 0); bBoxR(0, 5.2, -78.9, 12.4, 0.22, 4.4, 0x39434a, -0.5, 0, 0); bBox(0, 4.1, -77.1, 11, 1.1, 3.2, 0x8a4a2e); bBox(0, 6.15, -77.1, 12.8, 0.26, 0.5, 0x2a3136);
  addCol(-6.2, -80, 6.2, -73.4, 4.0, 6.4, 'hallroof');
  // offering box + bell
  solidBox(0, 0.35, -73.4, 1.6, 0.85, 0.8, 0x6a4a2a, 'saisen'); for (i = 0; i < 6; i++) bBox(-0.62 + i * 0.25, 1.2, -73.4, 0.07, 0.03, 0.74, 0x3a2a18);
  addSign(signTex('奉納', { bg: '#6a4a2a', fg: '#e8c75a', w: 128, h: 64 }), 0, 0.82, -72.99, 0.9, 0.42, 0, false);
  bCyl(0, 1.3, -73.0, 0.035, 0.035, 2.4, 0xd8382c, 5); bSph(0, 3.72, -73.0, 0.2, 0xe8c75a); bBox(0, 3.9, -73.4, 0.2, 0.12, 1.2, 0x6a4a2a);
  INTERACT.push({ type: 'bell', x: 0, z: -72.0, r: 1.5, label: '鈴を鳴らしまくる', face: PI });
  // shrine trees
  var st = [[-12, -64], [-13, -72], [-10, -78], [12, -64], [13, -72], [10, -78], [-8, -68], [8, -68]];
  for (i = 0; i < st.length; i++) tree(st[i][0], st[i][1], 1.4, 1);
  for (i = 0; i < 26; i++) { var tx = WR.range(-76, 76), tz = WR.range(-79, -62); if (Math.abs(tx) < 18) continue; tree(tx, tz, 1.1 + WR() * 0.7, WR() < 0.7 ? 1 : 0); }

  // ===== north-west block =====
  building(-38, -36, -18, -12, 18, '#e8e2d5', '#8dbfe6', 2, 0x8f9299);
  addSign(signTex('メゾン奇行', { bg: '#e8e2d5', fg: '#7a5a3a', w: 256, h: 48 }), -28, 2.6, -11.96, 5, 0.9, 0, false);
  building(-74, -22, -50, -10, 14, '#c9d3dc', '#6aa6d8', 0, 0x70757c);
  addSign(signTex('奇行商事', { bg: '#1d3a66', fg: '#fff', sub: 'KIKO TRADING Co.', w: 256, h: 64 }), -62, 12.2, -9.95, 9, 2.2, 0, false);
  bBox(-62, 0, -9.9, 3, 2.6, 0.12, 0x9fd0ea);
  building(-62, -58, -18, -42, 9, '#d9c9b0', '#8dbfe6', 2, 0x8a7f72);
  // parking lot + warehouse you can climb
  parkedCar(-69.7, -27.2, 0, 0xe8e8e8); parkedCar(-60.5, -27.4, PI, 0x3a6fd0, true); parkedCar(-51.3, -27, 0, 0xd8a52a);
  building(-74, -58, -64, -46, 3.4, '#b8bcc2', '#7fa9c9', 1, 0x6f747a);
  crate(-63.3, 0, -47, 1.0); crate(-63.3, 0, -48.1, 1.0, 0xb98a4a); crate(-63.4, 1.0, -47.6, 0.9); crate(-62.2, 0, -47.4, 0.8, 0xd0a868);
  solidBox(-63.3, 0, -50.2, 1.1, 2.0, 1.6, 0x4a7fb5, 'cont'); solidBox(-63.3, 0, -52.6, 1.1, 2.8, 2.6, 0xc05a3a, 'cont');
  addSign(signTex('月極駐車場', { bg: '#fff', fg: '#1b4f9c', sub: '無断駐車 罰金一万円', subFg: '#d8232a', w: 256, h: 96, border: '#1b4f9c' }), -46.4, 1.6, -34, 2.6, 1.0, -PI / 2, false);
  bCyl(-46.3, 0, -35.2, 0.04, 0.04, 2.1, 0x777777, 5); bCyl(-46.3, 0, -32.8, 0.04, 0.04, 2.1, 0x777777, 5);
  fenceLine(-74, -44.2, -64.5, -44.2, 1.4, 0x8a8f96); fenceLine(-46.2, -44, -46.2, -40.5, 1.4, 0x8a8f96);
  wallLine(-78, -44, -74.2, -44, 2, 0xb9b6ad);
  vending(-39.4, -10.5, -PI / 2, 0x2a6fd6, '#1b4f9c');
  trashCan(-39.5, -39); tree(-48, -9.5, 0.9); tree(-76, -8.5, 0.9);

  // ===== north-east block =====
  // koban (police box)
  solidBox(24, 0, -12, 8, 3.6, 8, 0xf4f1e8, 'koban'); bBox(24, 3.6, -12, 8.6, 0.3, 8.6, 0x5a6470);
  bBox(24, 0, -7.95, 2.2, 2.3, 0.1, 0x9fd0ea); bBox(21.4, 1.0, -7.95, 1.6, 1.1, 0.1, 0x9fd0ea); bBox(26.6, 1.0, -7.95, 1.6, 1.1, 0.1, 0x9fd0ea);
  addSign(signTex('交番', { bg: '#f4f1e8', fg: '#1d3a66', sub: 'KOBAN', w: 256, h: 96 }), 24, 3.0, -7.94, 3.2, 1.0, 0, true);
  bSph(24, 3.9, -8.2, 0.24, 0xe8231c); bCyl(24, 3.6, -8.2, 0.07, 0.07, 0.2, 0x333333, 6);
  solidBox(19.3, 0, -7.6, 0.9, 1.3, 0.12, 0x2f6b3a, 'board'); addSign(signTex('この顔にピンときたら', { bg: '#fff', fg: '#d8232a', sub: '（あなたです）', w: 256, h: 128, border: '#2f6b3a' }), 19.3, 0.78, -7.53, 0.8, 0.9, 0, false);
  building(18, -40, 40, -20, 12, '#d8dde3', '#6aa6d8', 0, 0x767b82);
  addSign(signTex('ビジネスホテル ねむい', { bg: '#243a5c', fg: '#ffe9a0', w: 512, h: 64 }), 29, 10.4, -19.95, 12, 1.5, 0, false);
  house(32, -17, 42, -9.5, '#f0e6d2', 0x7a4a3a, 'S');
  vending(30.4, -8.3, 0, 0xd8322a, '#b3201c'); vending(29.2, -8.3, 0, 0xffffff, '#2a6fd6');
  house(52, -18, 64, -9.5, '#e6eef2', 0x44566a, 'W'); house(52, -31, 64, -21, '#f3e6c4', 0x8a3f2f, 'W');
  house(52, -43, 64, -33.5, '#e9e2ee', 0x55506a, 'W'); house(52, -56, 64, -46, '#e2efdc', 0x4f6a4a, 'W');
  house(20, -56, 42, -44, '#efe1cf', 0x6a4a3a, 'E');
  building(66, -40, 78, -9, 15, '#e3d6c6', '#8dbfe6', 2, 0x8f8478);
  wallLine(44, -52.4, 50, -52.4, 1.8, 0xb9b6ad); wallLine(42.2, -44, 43.8, -44, 1.5, 0xb9b6ad, 0.2);
  // garbage station
  trashCan(51.2, -20.2, 0x3d6fa8); trashCan(51.2, -32.6); solidBox(43.4, 0, -42, 0.9, 0.5, 1.6, 0x6f8fd0, 'bags'); bSph(43.4, 0.7, -42.3, 0.4, 0xf4f4f4, 0.8); bSph(43.5, 0.7, -41.6, 0.38, 0xf4f4f4, 0.8);
  addSign(signTex('燃えるゴミ 月・木', { bg: '#fff', fg: '#1d3a66', w: 256, h: 64, border: '#3f9b4a' }), 43.5, 1.5, -43.84, 1.3, 0.4, 0, false);
  pole(43.4, -30); pole(50.6, -8.6);
  bCyl(45.2, 0, -8, 0.04, 0.04, 2.3, 0x888888, 5); addSign(signTex('止まれ', { bg: '#d8232a', fg: '#fff', w: 128, h: 96 }), 45.2, 2.4, -7.95, 0.7, 0.55, 0, true);
  tree(70, -50, 1.1); tree(74, -45, 0.9); bush(68, -43, 1); bush(72, -55, 1.2);

  // ===== plaza + station (south) =====
  // fountain
  var F = SPOT.fountain, rg = new THREE.TorusGeometry(4.75, 0.42, 6, 28); bAddGeom(rg, mat4(F.x, 0.38, F.z, 1, 1, 1.2, PI / 2, 0, 0), 0xc9c6bd); rg.dispose();
  for (i = 0; i < 24; i++) { var a = i / 24 * TAU, c0 = addCol(F.x + Math.cos(a) * 4.75 - 0.5, F.z + Math.sin(a) * 4.75 * 1.0 - 0.5, F.x + Math.cos(a) * 4.75 + 0.5, F.z + Math.sin(a) * 4.75 + 0.5, 0, 0.72, 'rim'); c0.thin = true; }
  bCyl(F.x, 0, F.z, 4.6, 4.6, 0.12, 0x7fb9d6, 24);
  bCyl(F.x, 0, F.z, 0.9, 1.1, 1.3, 0xc9c6bd, 12); bCyl(F.x, 1.3, F.z, 1.9, 0.5, 0.3, 0xd4d1c8, 14); bCyl(F.x, 1.6, F.z, 0.35, 0.45, 1.0, 0xc9c6bd, 10); bCyl(F.x, 2.6, F.z, 1.0, 0.3, 0.22, 0xd4d1c8, 12); bSph(F.x, 3.05, F.z, 0.3, 0xc9c6bd);
  colCyl(F.x, F.z, 1.1, 0, 1.6, 'fpillar'); colCyl(F.x, F.z, 0.5, 1.6, 2.8, 'fpillar');
  var wt = groundTex('water'), wm = new THREE.MeshLambertMaterial({ map: wt, transparent: true, opacity: 0.82 }); WATER_MATS.push(wm);
  var wg = new THREE.CircleGeometry(4.5, 24); var wmesh = new THREE.Mesh(wg, wm); wmesh.rotation.x = -PI / 2; wmesh.position.set(F.x, 0.42, F.z); WORLD_G.add(wmesh);
  var uv = wg.attributes.uv; for (i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 3);
  // statue
  var S = SPOT.statue; solidBox(S.x, 0, S.z, 1.7, 0.3, 1.7, 0xa9aaa5, 'ped'); solidBox(S.x, 0.3, S.z, 1.3, 1.1, 1.3, 0xb9bab5, 'ped');
  addSign(signTex('初代町長', { bg: '#3a3a3a', fg: '#e8c75a', sub: '「人と違うことをしなさい」', w: 256, h: 96 }), S.x, 0.9, S.z + 0.66, 1.0, 0.5, 0, false);
  buildStatue(S.x, 1.4, S.z);
  // clock
  bCyl(13, 0, 14, 0.12, 0.16, 4.4, 0x3b4048, 8); solidBox(13, 4.4, 14, 1.0, 1.0, 0.4, 0x3b4048, 'clock'); colCyl(13, 14, 0.2, 0, 4.4, 'pole');
  var clockT = canvasTex(128, 128, function (g) { g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 5; g.stroke(); for (var q = 0; q < 12; q++) { var an = q / 12 * TAU; g.beginPath(); g.moveTo(64 + Math.cos(an) * 46, 64 + Math.sin(an) * 46); g.lineTo(64 + Math.cos(an) * 54, 64 + Math.sin(an) * 54); g.stroke(); } g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 28); g.stroke(); g.beginPath(); g.moveTo(64, 64); g.lineTo(88, 76); g.stroke(); });
  var ck = addSign(clockT, 13, 4.9, 14.21, 0.9, 0.9, 0, true); ck.material.transparent = true; var ck2 = addSign(clockT, 13, 4.9, 13.79, 0.9, 0.9, PI, true); ck2.material.transparent = true;
  // benches, planters, lamps, bins
  bench(-8, 12, PI); bench(8, 12, PI); bench(-9.5, 36, 0); bench(9.5, 36, 0); bench(-19, 22, PI / 2); bench(19, 26, -PI / 2);
  var pl = [[-21, 11], [21, 11], [-21, 33], [21, 34], [-14, 39.5], [14, 39.5]];
  for (i = 0; i < pl.length; i++) { solidBox(pl[i][0], 0, pl[i][1], 2.4, 0.55, 2.4, 0xc7b79a, 'planter'); bBox(pl[i][0], 0.55, pl[i][1], 2.1, 0.06, 2.1, 0x5a4630); for (j = 0; j < 7; j++) bSph(pl[i][0] + WR.range(-0.8, 0.8), 0.72, pl[i][1] + WR.range(-0.8, 0.8), 0.24, [0xf25c7a, 0xffd23f, 0xffffff, 0xf58fd0, 0xff8a3d][j % 5], 0.8); bSph(pl[i][0], 0.62, pl[i][1], 0.9, 0x4c9a3f, 0.35); }
  lamp(-22.5, 20); lamp(22.5, 22); lamp(-6, 40.5); lamp(6, 40.5); lamp(-12, 8.2); lamp(12, 8.2);
  trashCan(16.5, 38.5); trashCan(-16, 9.2, 0x3d6fa8);
  // phone booth (costume change)
  var B = SPOT.booth; bBox(B.x, 0, B.z, 1.2, 0.1, 1.2, 0x55606a); bBox(B.x, 2.4, B.z, 1.3, 0.25, 1.3, 0x3f9b6a);
  for (i = 0; i < 4; i++) bBox(B.x + (i % 2 ? 0.56 : -0.56), 0.1, B.z + (i < 2 ? 0.56 : -0.56), 0.1, 2.3, 0.1, 0x3f9b6a);
  bBox(B.x, 0.1, B.z - 0.56, 1.1, 2.3, 0.04, 0xbfe6f2); bBox(B.x - 0.56, 0.1, B.z, 0.04, 2.3, 1.1, 0xbfe6f2); bBox(B.x + 0.56, 0.1, B.z, 0.04, 2.3, 1.1, 0xbfe6f2);
  bBox(B.x, 1.0, B.z - 0.4, 0.4, 0.5, 0.25, 0x6fcf8a);
  addCol(B.x - 0.62, B.z - 0.62, B.x + 0.62, B.z - 0.5, 0, 2.6, 'booth'); addCol(B.x - 0.62, B.z - 0.62, B.x - 0.5, B.z + 0.62, 0, 2.6, 'booth'); addCol(B.x + 0.5, B.z - 0.62, B.x + 0.62, B.z + 0.62, 0, 2.6, 'booth');
  addSign(signTex('でんわ', { bg: '#3f9b6a', fg: '#fff', w: 128, h: 32 }), B.x, 2.52, B.z + 0.66, 1.1, 0.22, 0, true);
  INTERACT.push({ type: 'booth', x: B.x, z: B.z + 0.5, r: 1.4, label: '電話ボックスで変身' });
  // station
  building(-22, 43, 22, 56, 8, '#efe6d6', '#7fb7e6', 0, 0x9a6a4a);
  bBox(0, 0, 42.95, 9, 3.4, 0.14, 0x33373d); bBox(0, 0, 42.9, 8.4, 3.1, 0.14, 0x1c1f24);
  for (i = 0; i < 4; i++) bBox(-3 + i * 2, 0, 42.7, 0.5, 1.0, 0.9, 0xc9cdd2);
  solidBox(0, 3.6, 41.6, 14, 0.25, 3.2, 0xb8674a, 'canopy'); bCyl(-6.5, 0, 40.3, 0.12, 0.12, 3.6, 0x55606a, 8); bCyl(6.5, 0, 40.3, 0.12, 0.12, 3.6, 0x55606a, 8); colCyl(-6.5, 40.3, 0.16, 0, 3.6, 'pole'); colCyl(6.5, 40.3, 0.16, 0, 3.6, 'pole');
  addSign(signTex('奇行町駅', { bg: '#1d3a66', fg: '#fff', sub: 'Kikōchō Station', w: 512, h: 128 }), 0, 5.6, 42.94, 11, 2.4, PI, true);
  bBox(0, 8.35, 49.5, 5, 2.2, 5, 0xefe6d6); bBoxR(0, 11.1, 49.5, 4.2, 4.2, 4.2, 0x9a6a4a, 0.62, PI / 4, 0.0);
  addSign(signTex('きっぷ', { bg: '#2f8a3c', fg: '#fff', w: 128, h: 48 }), -9, 2.6, 42.94, 2, 0.7, PI, true); bBox(-9, 0.6, 42.9, 3, 1.7, 0.12, 0x9aa3ad);
  // railway behind the station (scenery)
  bBox(0, 0, 62, 260, 0.5, 8, 0x8b8377); bBox(0, 0.5, 60.6, 260, 0.1, 0.12, 0x555555); bBox(0, 0.5, 62.4, 260, 0.1, 0.12, 0x555555);
  for (i = -120; i < 124; i += 16) bCyl(i, 0.5, 65, 0.12, 0.12, 6, 0x6d7074, 6);
  wallLine(-78, 57.3, -22, 57.3, 2.2, 0xa9a69c); wallLine(22, 57.3, 78, 57.3, 2.2, 0xa9a69c);
  tree(-26, 44, 1.0, 2); tree(26, 46, 1.0, 2); tree(-26, 52, 0.9, 2); tree(26.5, 53, 0.9, 2); tree(26.5, 33, 1.0);

  // ===== park (south-west) =====
  var PK = { x0: -74, x1: -28, z0: 9, z1: 54 }, fc = 0x3f7a55;
  fenceLine(PK.x0, PK.z0, -54.5, PK.z0, 1.0, fc); fenceLine(-47.5, PK.z0, PK.x1, PK.z0, 1.0, fc);
  fenceLine(PK.x1, PK.z0, PK.x1, 21, 1.0, fc); fenceLine(PK.x1, 29, PK.x1, PK.z1, 1.0, fc);
  fenceLine(PK.x0, PK.z1, PK.x1, PK.z1, 1.0, fc); fenceLine(PK.x0, PK.z0, PK.x0, PK.z1, 1.0, fc);
  solidBox(-28, 0, 20.6, 0.5, 1.3, 0.5, 0xa9aaa5, 'gatep'); solidBox(-28, 0, 29.4, 0.5, 1.3, 0.5, 0xa9aaa5, 'gatep');
  addSign(signTex('なかよし公園', { bg: '#a9aaa5', fg: '#2a2a2a', vertical: true, w: 48, h: 160 }), -27.74, 0.7, 29.4, 0.36, 1.1, PI / 2, false);
  // slide: ladder on the west, chute to the east
  var SL = SPOT.slide;
  solidBox(SL.x, 1.7, SL.z, 1.5, 0.12, 1.3, 0xf2c230, 'slideTop');
  for (i = 0; i < 4; i++) { bCyl(SL.x + (i % 2 ? 0.68 : -0.68), 0, SL.z + (i < 2 ? 0.58 : -0.58), 0.06, 0.06, 2.7, 0x3a7bd5, 6); }
  bBox(SL.x, 2.6, SL.z - 0.58, 1.4, 0.07, 0.07, 0x3a7bd5); bBox(SL.x, 2.6, SL.z + 0.58, 1.4, 0.07, 0.07, 0x3a7bd5);
  bBoxR(SL.x + 2.75, 0.95, SL.z, 4.6, 0.1, 1.0, 0xe5533c, 0, 0, -0.40); bBoxR(SL.x + 2.75, 1.13, SL.z - 0.52, 4.6, 0.3, 0.06, 0xc9442f, 0, 0, -0.40); bBoxR(SL.x + 2.75, 1.13, SL.z + 0.52, 4.6, 0.3, 0.06, 0xc9442f, 0, 0, -0.40);
  bBoxR(SL.x - 1.25, 0.9, SL.z - 0.4, 0.07, 2.1, 0.07, 0x3a7bd5, 0, 0, -0.42); bBoxR(SL.x - 1.25, 0.9, SL.z + 0.4, 0.07, 2.1, 0.07, 0x3a7bd5, 0, 0, -0.42);
  for (i = 0; i < 5; i++) bBox(SL.x - 1.62 + i * 0.19, 0.3 + i * 0.33, SL.z, 0.08, 0.05, 0.8, 0x9aa3ad);
  addCol(SL.x - 0.8, SL.z - 0.7, SL.x + 4.9, SL.z + 0.7, 0, 0.5, 'slide').pass = true;
  INTERACT.push({ type: 'slide', x: SL.x - 2.2, z: SL.z, r: 1.7, label: '滑り台を頭から滑る' });
  INTERACT.push({ type: 'slide', x: SL.x + 5.0, z: SL.z, r: 1.6, label: '滑り台を頭から滑る' });
  // swings
  var SW = SPOT.swing;
  bCylR(SW.x, 2.6, SW.z, 0.07, 4.2, 0x3a7bd5, 0, 0, PI / 2, 8);
  for (i = 0; i < 2; i++) { var ex = SW.x + (i ? 2.1 : -2.1); bBoxR(ex, 1.3, SW.z - 0.7, 0.08, 2.95, 0.08, 0x3a7bd5, 0.5, 0, 0); bBoxR(ex, 1.3, SW.z + 0.7, 0.08, 2.95, 0.08, 0x3a7bd5, -0.5, 0, 0); colCyl(ex, SW.z, 0.2, 0, 2.6, 'pole'); }
  SWING = []; var chM = new THREE.MeshLambertMaterial({ color: 0x8a8f96 }), seatM = new THREE.MeshLambertMaterial({ color: 0xe5533c });
  for (i = 0; i < 2; i++) {
    var pv = new THREE.Group(); pv.position.set(SW.x + (i ? 0.9 : -0.9), 2.6, SW.z);
    var c1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.0, 0.03), chM); c1.position.set(-0.28, -1.0, 0); var c2 = c1.clone(); c2.position.x = 0.28;
    var seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.26), seatM); seat.position.y = -2.0; seat.castShadow = true;
    pv.add(c1); pv.add(c2); pv.add(seat); WORLD_G.add(pv); SWING.push({ pivot: pv, a: 0, v: 0, x: pv.position.x, z: SW.z });
  }
  INTERACT.push({ type: 'swing', x: SW.x - 0.9, z: SW.z + 1.2, r: 1.8, label: 'ブランコを全力でこぐ' });
  // sandbox, jungle gym, pond, toilet, benches
  for (i = 0; i < 4; i++) { var hz = i < 2; bBox(hz ? -67 : (i === 2 ? -70.1 : -63.9), 0, hz ? (i ? 33.1 : 26.9) : 30, hz ? 6.4 : 0.2, 0.22, hz ? 0.2 : 6.4, 0xb9b6ad); }
  bSph(-66, 0.1, 29, 0.5, 0xdcc98e, 0.6); bBox(-68.4, 0.05, 31.2, 0.3, 0.3, 0.3, 0xe5533c, 0.5); bCyl(-65, 0.05, 31.6, 0.12, 0.16, 0.3, 0x3a7bd5, 8);
  var JG = { x: -66, z: 42 };
  for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) bCyl(JG.x - 1.2 + i * 1.2, 0, JG.z - 1.2 + j * 1.2, 0.045, 0.045, 2.4, [0xe5533c, 0xf2c230, 0x3a7bd5][(i + j) % 3], 5);
  for (var lv = 1; lv <= 2; lv++) for (i = 0; i < 3; i++) { bBox(JG.x, lv * 1.2 - 0.03, JG.z - 1.2 + i * 1.2, 2.5, 0.06, 0.06, 0x3fae6a); bBox(JG.x - 1.2 + i * 1.2, lv * 1.2 - 0.03, JG.z, 0.06, 0.06, 2.5, 0x3fae6a); }
  addCol(JG.x - 1.3, JG.z - 1.3, JG.x + 1.3, JG.z + 1.3, 0, 1.2, 'gym'); addCol(JG.x - 0.7, JG.z - 0.7, JG.x + 0.7, JG.z + 0.7, 1.2, 2.4, 'gym');
  var PD = SPOT.pond; bCyl(PD.x, 0, PD.z, 5.2, 5.4, 0.1, 0x8a8b86, 18);
  var pm = new THREE.Mesh(new THREE.CircleGeometry(4.8, 20), wm); pm.rotation.x = -PI / 2; pm.position.set(PD.x, 0.12, PD.z); WORLD_G.add(pm);
  for (i = 0; i < 11; i++) { var pa = i / 11 * TAU + 0.2; bSph(PD.x + Math.cos(pa) * 5.1, 0.12, PD.z + Math.sin(pa) * 5.1, 0.45 + WR() * 0.25, 0x9a9b96, 0.6, 1, 1, 0.12); }
  bSph(PD.x + 1.5, 0.14, PD.z - 1, 0.5, 0x4c9a3f, 0.08); bSph(PD.x - 2, 0.14, PD.z + 1.4, 0.4, 0x4c9a3f, 0.08); bSph(PD.x - 1.9, 0.2, PD.z + 1.4, 0.1, 0xf58fd0);
  solidBox(-71, 0, 49.5, 5, 3, 6, 0xdfe5e0, 'wc'); bBox(-71, 3, 49.5, 5.6, 0.25, 6.6, 0x4a6a8a); bBox(-68.45, 0, 48, 0.1, 2.1, 0.9, 0x2a6fd6); bBox(-68.45, 0, 51, 0.1, 2.1, 0.9, 0xd8456a);
  addSign(signTex('トイレ', { bg: '#fff', fg: '#333', w: 128, h: 48 }), -68.44, 2.5, 49.5, 1.6, 0.5, PI / 2, false);
  bench(-40, 18, 0); bench(-56, 26.5, 0); bench(-33.5, 34, PI / 2); bench(-52, 46, 0);
  bCyl(-31, 0, 44, 0.2, 0.26, 0.9, 0xa9aaa5, 8); bCyl(-31, 0.9, 44, 0.3, 0.3, 0.06, 0x8a8b86, 8); colCyl(-31, 44, 0.26, 0, 1, 'tap');
  trashCan(-30, 30.5); lamp(-46, 24.6); lamp(-60, 24.6); lamp(-37, 44);
  var pt = [[-72, 12, 1.2], [-66, 11.5, 1], [-58, 12, 1.1, 2], [-44, 11.5, 1, 2], [-34, 12, 1.2], [-31, 17, 0.9, 2], [-72, 22, 1], [-72, 36, 1.3], [-58, 34, 1.2, 2], [-52, 39, 1], [-60, 50, 1.3], [-48, 51.5, 1, 2], [-36, 51, 1.2], [-31, 50, 1], [-45, 29, 1.1], [-66, 49, 1.0, 2], [-34, 39, 0.8]];
  for (i = 0; i < pt.length; i++) tree(pt[i][0], pt[i][1], pt[i][2], pt[i][3] || 0);
  for (i = 0; i < 12; i++) bush(WR.range(-73, -30), WR() < 0.5 ? WR.range(10.2, 11.5) : WR.range(52, 53.4), 0.8 + WR() * 0.5);
  building(-78.5, 8, -75, 56, 7, '#d6cfc2', '#8dbfe6', 1, 0x7d7468);

  // ===== convenience store (south-east) =====
  building(36, 28, 58, 42, 4.4, '#f4f4f0', '#bfe6f2', 1, 0x8f9499);
  bBox(47, 0, 27.93, 18, 3.0, 0.1, 0xcfeaf5); bBox(47, 0, 27.9, 2.6, 2.6, 0.12, 0xe9f6fb); for (i = 0; i < 7; i++) bBox(38.6 + i * 2.8, 0, 27.9, 0.12, 3.0, 0.14, 0x777b80);
  bBox(47, 3.1, 27.75, 22.2, 1.2, 0.3, 0xffffff); bBox(47, 3.1, 27.58, 22.2, 0.28, 0.06, 0x2f9b4a); bBox(47, 3.95, 27.58, 22.2, 0.2, 0.06, 0xf08a1c);
  addSign(signTex('ヘンナーマート', { bg: '#fff', fg: '#2f9b4a', w: 512, h: 64 }), 47, 3.55, 27.58, 9, 0.62, PI, true);
  var cs = canvasTex(256, 96, function (g, w, h) { g.fillStyle = '#eaf4f8'; g.fillRect(0, 0, w, h); for (var r = 0; r < 3; r++) { g.fillStyle = '#b8c2c8'; g.fillRect(0, 26 + r * 24, w, 3); for (var x = 4; x < w; x += 10) { g.fillStyle = ['#e44', '#fc3', '#4b6', '#39d', '#f8a', '#fff', '#f90', '#a6d'][(x * 3 + r * 5) % 8]; g.fillRect(x, 26 + r * 24 - 14, 8, 14); } } });
  addSign(cs, 47, 1.5, 27.86, 17.6, 2.9, PI, true);
  solidBox(32, 0, 9.6, 0.5, 7, 0.5, 0x8a8f96, 'pole'); bBox(32, 7, 9.6, 3.2, 2.0, 0.5, 0xffffff);
  var poleT = signTex('ヘンナーマート', { bg: '#2f9b4a', fg: '#fff', sub: '24じかん', w: 256, h: 160 }); addSign(poleT, 32, 8.0, 9.33, 3.0, 1.8, PI, true); addSign(poleT, 32, 8.0, 9.87, 3.0, 1.8, 0, true);
  parkedCar(51.6, 12.2, 0, 0xc23a3a); parkedCar(42.8, 12.4, PI, 0xf2f2f2, true);
  trashCan(39, 27.2, 0x3d6fa8); trashCan(40, 27.2); trashCan(41, 27.2, 0xc9a23a);
  vending(56.5, 27.2, PI, 0xffffff, '#d8322a');
  fenceLine(60.2, 9, 60.2, 27, 1.0, 0x8a8f96); wallLine(28, 27.5, 28, 42, 1.6, 0xb9b6ad); wallLine(28, 42, 36, 42, 1.6, 0xb9b6ad);
  for (i = 0; i < 5; i++) bBox(35.3 + i * 4.4, 0, 9.6, 1.8, 0.14, 0.3, 0xd8d8d0);
  building(62, 12, 78, 44, 16, '#dcd3e0', '#8dbfe6', 2, 0x847d8a);
  solidBox(27, 0, 44.5, 0.4, 1.0, 0.4, 0xb9b6ad, 'ped'); tree(31.5, 33, 1.0); tree(26.5, 10, 0.9); bush(29.5, 30.5, 1);
  // cart corral
  bBox(33.4, 0.9, 23.2, 0.06, 0.06, 3.2, 0x9aa3ad); bBox(35.4, 0.9, 23.2, 0.06, 0.06, 3.2, 0x9aa3ad); for (i = 0; i < 4; i++) bCyl(i % 2 ? 33.4 : 35.4, 0, i < 2 ? 21.7 : 24.7, 0.04, 0.04, 0.9, 0x9aa3ad, 5);
  addSign(signTex('カートおきば', { bg: '#2f9b4a', fg: '#fff', w: 256, h: 48 }), 34.4, 1.25, 24.72, 1.9, 0.36, PI, false);

  // ===== scenery beyond the playable area =====
  var bc = ['#d9d2c5', '#cdd6de', '#e6dccb', '#d5cadb', '#c9d8cf', '#e2d2c2'];
  for (i = 0; i < 9; i++) { var bz0 = -78 + i * 15; building(-100, bz0, -82, bz0 + 13, 9 + ((i * 7) % 5) * 3.5, bc[i % 6], '#8dbfe6', i % 3, 0x80838a); building(82, bz0, 100, bz0 + 13, 8 + ((i * 5) % 5) * 3.5, bc[(i + 2) % 6], '#8dbfe6', (i + 1) % 3, 0x80838a); }
  for (i = 0; i < 12; i++) { var bx0 = -110 + i * 19; building(bx0, 70, bx0 + 16, 86, 10 + ((i * 3) % 6) * 3, bc[(i + 1) % 6], '#8dbfe6', i % 3, 0x80838a); }
  wallLine(78.6, -80, 78.6, -7.5, 2.4, 0xb9b6ad); wallLine(78.6, 7.5, 78.6, 57, 2.4, 0xb9b6ad); wallLine(-78.9, -80, -78.9, -7.5, 2.4, 0xb9b6ad);
  // edge-of-town signs + overpasses that hide where the traffic comes from
  for (i = 0; i < 2; i++) {
    var rx = i ? 79.5 : -79.5, sg = i ? 1 : -1;
    for (j = 0; j < 9; j++) bBox(rx, 0.014, -3.6 + j * 0.9, 0.5, 0.012, 0.45, j % 2 ? 0xf2c230 : 0x222222);
    bCyl(rx, 0, -7.4, 0.05, 0.05, 2.6, 0x777777, 5); addSign(signTex('この先 ふつうの町', { bg: '#fff', fg: '#d8232a', sub: '(奇行できません)', w: 256, h: 96, border: '#d8232a' }), rx - sg * 0.1, 2.3, -7.4, 2.6, 1.0, -sg * PI / 2, false);
    bBox(sg * 119, 5.2, 0, 22, 7, 30, 0xb5ada0); bBox(sg * 119, 12.2, 0, 23, 0.4, 31, 0x80838a); bBox(sg * 119, 0, -9.5, 22, 5.2, 11, 0xa8a094); bBox(sg * 119, 0, 9.5, 22, 5.2, 11, 0xa8a094);
    bBox(sg * 116, 0, 0, 14, 5.2, 8, 0x14161a); bBox(sg * 108.2, 4.6, 0, 0.5, 0.9, 8.2, 0xf2c230);
  }
  for (i = 0; i < 16; i++) { var hx = -120 + i * 16; bSph(hx, -6, -108 - (i % 3) * 8, 26 + (i % 4) * 5, i % 2 ? 0x4a8f45 : 0x5a9f4d, 0.7); }

  // ===== dynamic prop spawns =====
  PROP_SPAWN.push({ type: 'cone', x: -47.5, z: -25.5 }, { type: 'cone', x: -47.5, z: -30 }, { type: 'cone', x: -56, z: -43 }, { type: 'cone', x: 36, z: 16.5 }, { type: 'cone', x: 38.2, z: 17 }, { type: 'cone', x: 5.6, z: 6.3 }, { type: 'cone', x: -5.6, z: -6.3 }, { type: 'cone', x: 45.2, z: -22 });
  PROP_SPAWN.push({ type: 'can', x: -16.3, z: -13 }, { type: 'can', x: 15.6, z: -27 }, { type: 'can', x: 38.6, z: 26 }, { type: 'can', x: -29.2, z: 31.5 }, { type: 'can', x: 17.6, z: 37.6 }, { type: 'can', x: 30, z: -6.9 }, { type: 'can', x: 44.5, z: -41 });
  PROP_SPAWN.push({ type: 'ball', x: -56, z: 34 }, { type: 'ball', x: -41, z: 31 }, { type: 'ball', x: 8, z: 28 });
  PROP_SPAWN.push({ type: 'cart', x: 34.4, z: 22.4 }, { type: 'cart', x: 34.4, z: 24.0 });

  // ===== pedestrian waypoints =====
  var nd = [['n0', -70, -5.5], ['n1', -43, -5.5], ['n2', -20, -5.5], ['n3', 0, -5.5], ['n4', 24, -5.5], ['n5', 47, -5.5], ['n6', 70, -5.5],
    ['s0', -70, 5.5], ['s1', -51, 5.5], ['s2', -43, 5.5], ['s3', -26, 5.7], ['s4', 0, 5.5], ['s5', 27, 5.5], ['s6', 47, 5.5], ['s7', 70, 5.5],
    ['a1', 0, -12], ['a2', 0.6, -24], ['a3', -0.6, -36], ['a4', 0.5, -48], ['a5', 0, -57], ['h1', 0, -65], ['h2', 0, -70.8],
    ['p1', 0, 10], ['p2', -12, 18.5], ['p3', 12.5, 18.5], ['p4', -11, 32], ['p5', 11, 32], ['p6', 0, 38.5], ['p7', -22, 25], ['p8', 22.5, 17],
    ['k1', -31, 25], ['k2', -42, 22], ['k3', -56, 22], ['k4', -60, 38], ['k5', -38, 36], ['k6', -51, 12],
    ['c1', 27, 13], ['c2', 46, 25.5], ['c3', 32, 19],
    ['r1', 47, -14], ['r2', 47, -30], ['r3', 47, -47], ['w1', -43, -16], ['w2', -43, -34], ['w3', -57, -34]];
  for (i = 0; i < nd.length; i++) addNode(nd[i][0], nd[i][1], nd[i][2]);
  link('n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'); link('s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7');
  link('n1', 's2'); link('n3', 's4'); link('n5', 's6');
  link('n3', 'a1', 'a2', 'a3', 'a4', 'a5', 'h1', 'h2');
  link('s4', 'p1', 'p2', 'p4', 'p6', 'p5', 'p3', 'p1'); link('p2', 'p7', 'p4'); link('p3', 'p8', 'p5'); link('s3', 'p7'); link('p7', 'k1', 'k2', 'k3', 'k4', 'k5', 'k1'); link('k2', 'k6', 's1'); link('k3', 'k6');
  link('p8', 'c1', 'c3', 'c2'); link('s5', 'c1');
  link('n5', 'r1', 'r2', 'r3'); link('n1', 'w1', 'w2', 'w3');
  NODES.n1.cross = NODES.s2.cross = NODES.n3.cross = NODES.s4.cross = NODES.n5.cross = NODES.s6.cross = true;

  finalizeBatches(WORLD_G); finalizeTBatches(WORLD_G);
}

// bronze statue of the first mayor (striking a questionable pose)
function buildStatue(x, y, z) {
  var c = 0x7a6a3c, d = 0x6a5c33;
  bCyl(x - 0.14, y, z, 0.09, 0.1, 0.85, d, 7); bCyl(x + 0.14, y, z, 0.09, 0.1, 0.85, d, 7);
  bCyl(x, y + 0.85, z, 0.2, 0.24, 0.62, c, 8); bSph(x, y + 1.72, z, 0.21, c);
  bCylR(x + 0.42, y + 1.62, z, 0.065, 0.7, c, 0, 0, -0.75, 7);  // left arm up-out
  bCylR(x - 0.36, y + 1.2, z + 0.2, 0.065, 0.62, c, 0.9, 0, 0.5, 7); // right arm on hip-ish
  bCyl(x, y + 1.9, z, 0.24, 0.24, 0.05, d, 10); bCyl(x, y + 1.95, z, 0.15, 0.15, 0.2, d, 10); // hat
}

// ---- zones ---------------------------------------------------------------------------
var ZONES = {
  road: '車道', plaza: '駅前広場', fountain: '噴水', park: '公園', arcade: '商店街', shrine: '神社', store: 'コンビニ',
  koban: '交番前', homes: '住宅街', lot: '駐車場', alley: '路地裏', high: '高い所', street: '歩道', pond: '池'
};
function zoneAt(x, z, y) {
  if (dist2(x, z, SPOT.fountain.x, SPOT.fountain.z) < SPOT.fountain.r * SPOT.fountain.r) return 'fountain';
  if (dist2(x, z, SPOT.pond.x, SPOT.pond.z) < SPOT.pond.r * SPOT.pond.r) return 'pond';
  if (y > 2.6) return 'high';
  if (z > -4 && z < 4) return 'road';
  if (dist2(x, z, SPOT.koban.x, SPOT.koban.z) < 64) return 'koban';
  if (z <= -58 && Math.abs(x) < 16) return 'shrine';
  if (Math.abs(x) < 4.2 && z < -7 && z > -58) return 'arcade';
  if (x > -24 && x < 24 && z > 7 && z < 43) return 'plaza';
  if (x > -74 && x < -28 && z > 9 && z < 54) return 'park';
  if (x > 28 && x < 60 && z > 9 && z < 28) return 'store';
  if (x > 43 && x < 51 && z < -7) return 'homes';
  if (x > -74 && x < -46 && z < -24 && z > -46) return 'lot';
  if ((Math.abs(x) > 14 && Math.abs(x) < 18 && z < -7 && z > -58) || (x < -18 && x > -46 && z < -36 && z > -42)) return 'alley';
  return 'street';
}
function inWater(x, z, y) {
  var f = SPOT.fountain; if (y < 0.5 && dist2(x, z, f.x, f.z) < 4.3 * 4.3 && dist2(x, z, f.x, f.z) > 1.2 * 1.2) return 'fountain';
  var p = SPOT.pond; if (y < 0.3 && dist2(x, z, p.x, p.z) < p.r * p.r) return 'pond';
  return null;
}
function updateWorldFx(dt, t) {
  for (var i = 0; i < WATER_MATS.length; i++) { var m = WATER_MATS[i].map; m.offset.x = t * 0.03; m.offset.y = Math.sin(t * 0.5) * 0.05; }
}
