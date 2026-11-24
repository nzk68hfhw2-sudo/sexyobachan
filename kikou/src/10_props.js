// ---- effects, kickable props, shopping carts, traffic, pigeons ---------------------------
// merged vertex-coloured geometry from [geometry, matrix4-args, colour] parts
function buildMerged(parts) {
  var pos = [], nor = [], col = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3(), c = new THREE.Color();
  for (var i = 0; i < parts.length; i++) {
    var g = parts[i][0].index ? parts[i][0].toNonIndexed() : parts[i][0], a = parts[i][1], m = mat4(a[0], a[1], a[2], a[3], a[4], a[5], a[6] || 0, a[7] || 0, a[8] || 0);
    n3.getNormalMatrix(m); c.set(parts[i][2]).convertSRGBToLinear();
    var p = g.attributes.position.array, n = g.attributes.normal.array;
    for (var j = 0; j < p.length; j += 3) { v.set(p[j], p[j + 1], p[j + 2]).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.set(n[j], n[j + 1], n[j + 2]).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
  }
  var bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); bg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); bg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
  return bg;
}
var VC_MAT = null;
function vcMat() { return VC_MAT || (VC_MAT = new THREE.MeshLambertMaterial({ vertexColors: true })); }

// ---- particles + rings -----------------------------------------------------------------------
var FX = { n: 160, i: 0, parts: [], pts: null, rings: [] };
function initFx() {
  var g = new THREE.BufferGeometry(), pos = new Float32Array(FX.n * 3), col = new Float32Array(FX.n * 3);
  for (var i = 0; i < FX.n; i++) { pos[i * 3 + 1] = -100; FX.parts.push({ life: 0, vx: 0, vy: 0, vz: 0, g: 0 }); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var m = new THREE.PointsMaterial({ size: 0.34, map: dotTex(), transparent: true, depthWrite: false, vertexColors: true, sizeAttenuation: true });
  FX.pts = new THREE.Points(g, m); FX.pts.frustumCulled = false; RENDER.scene.add(FX.pts);
  var rg = new THREE.PlaneGeometry(1, 1); rg.rotateX(-PI / 2);
  for (var j = 0; j < 5; j++) { var r = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, depthWrite: false, opacity: 0 })); r.visible = false; RENDER.scene.add(r); FX.rings.push({ m: r, t: 1, max: 8 }); }
}
var _fc = null;
function fxPart(x, y, z, vx, vy, vz, color, life, grav) {
  _fc = _fc || new THREE.Color();
  var i = FX.i = (FX.i + 1) % FX.n, p = FX.parts[i], pa = FX.pts.geometry.attributes.position.array, ca = FX.pts.geometry.attributes.color.array;
  pa[i * 3] = x; pa[i * 3 + 1] = y; pa[i * 3 + 2] = z; _fc.set(color); ca[i * 3] = _fc.r; ca[i * 3 + 1] = _fc.g; ca[i * 3 + 2] = _fc.b;
  p.vx = vx; p.vy = vy; p.vz = vz; p.life = life; p.g = grav == null ? 9 : grav;
  FX.pts.geometry.attributes.color.needsUpdate = true;
}
function fxDust(x, y, z) { for (var i = 0; i < 7; i++) fxPart(x + rnd(-0.3, 0.3), y + 0.15, z + rnd(-0.3, 0.3), rnd(-1.5, 1.5), rnd(0.5, 1.8), rnd(-1.5, 1.5), 0xd8cdb8, rnd(0.4, 0.7), 2); }
function fxSplash(x, y, z, n) { for (var i = 0; i < n; i++) fxPart(x + rnd(-0.3, 0.3), y, z + rnd(-0.3, 0.3), rnd(-2.2, 2.2), rnd(2, 5.5), rnd(-2.2, 2.2), i % 2 ? 0xcdeeff : 0xffffff, rnd(0.5, 0.9), 11); }
function fxStars(x, y, z) { for (var i = 0; i < 10; i++) fxPart(x, y, z, rnd(-2.5, 2.5), rnd(1, 4), rnd(-2.5, 2.5), 0xffe14a, rnd(0.5, 0.9), 6); }
function fxFeathers(x, y, z) { for (var i = 0; i < 4; i++) fxPart(x, y, z, rnd(-1, 1), rnd(0.5, 2), rnd(-1, 1), 0xe6ebf2, rnd(0.8, 1.3), 2.5); }
function fxNotes(x, y, z) { fxPart(x + rnd(-0.4, 0.4), y, z + rnd(-0.4, 0.4), rnd(-0.4, 0.4), rnd(1.2, 2), rnd(-0.4, 0.4), pick([0xff6fae, 0x6fd0ff, 0xffe14a, 0x8ef08a]), 0.9, -0.5); }
function fxRing(x, y, z, color, max) {
  var r = FX.rings[0]; for (var i = 1; i < FX.rings.length; i++) if (FX.rings[i].t > r.t) r = FX.rings[i];
  r.t = 0; r.max = max || 8; r.m.visible = true; r.m.position.set(x, y, z); r.m.material.color.set(color);
}
function updateFx(dt) {
  var pa = FX.pts.geometry.attributes.position.array, any = false;
  for (var i = 0; i < FX.n; i++) {
    var p = FX.parts[i]; if (p.life <= 0) continue; any = true;
    p.life -= dt; p.vy -= p.g * dt; pa[i * 3] += p.vx * dt; pa[i * 3 + 1] += p.vy * dt; pa[i * 3 + 2] += p.vz * dt;
    if (p.life <= 0) pa[i * 3 + 1] = -100;
  }
  if (any) FX.pts.geometry.attributes.position.needsUpdate = true;
  for (var j = 0; j < FX.rings.length; j++) {
    var r = FX.rings[j]; if (r.t >= 1) { r.m.visible = false; continue; }
    r.t += dt * 1.6; var s = 0.5 + smooth(r.t) * r.max * 2; r.m.scale.set(s, 1, s); r.m.material.opacity = (1 - r.t) * 0.85;
  }
}

// ---- kickable props ------------------------------------------------------------------------------
var PROPS = [], KICKS = 0;
function coneGeo() { var G = rigGeo(); return buildMerged([[G.cone, [0, 0.36, 0, 0.2, 0.68, 0.2], 0xf2662a], [G.box, [0, 0.02, 0, 0.44, 0.04, 0.44], 0xf2662a], [G.cyl, [0, 0.38, 0, 0.115, 0.1, 0.115], 0xffffff]]); }
function cartGeo() {
  var G = rigGeo(), s = 0xb9c0c8, parts = [];
  parts.push([G.box, [0, 0.42, 0, 0.56, 0.03, 0.9], s], [G.box, [0.28, 0.66, 0, 0.03, 0.5, 0.9], s], [G.box, [-0.28, 0.66, 0, 0.03, 0.5, 0.9], s], [G.box, [0, 0.66, 0.45, 0.56, 0.5, 0.03], s], [G.box, [0, 0.66, -0.45, 0.56, 0.5, 0.03], s]);
  parts.push([G.box, [0, 1.02, -0.56, 0.62, 0.04, 0.04], 0x2f9b4a], [G.box, [0.27, 0.92, -0.5, 0.03, 0.26, 0.03], s], [G.box, [-0.27, 0.92, -0.5, 0.03, 0.26, 0.03], s]);
  parts.push([G.box, [0.24, 0.22, 0.36, 0.03, 0.4, 0.03], s], [G.box, [-0.24, 0.22, 0.36, 0.03, 0.4, 0.03], s], [G.box, [0.24, 0.22, -0.36, 0.03, 0.4, 0.03], s], [G.box, [-0.24, 0.22, -0.36, 0.03, 0.4, 0.03], s]);
  var w = [[0.24, 0.36], [-0.24, 0.36], [0.24, -0.36], [-0.24, -0.36]]; for (var i = 0; i < 4; i++) parts.push([G.cyl, [w[i][0], 0.07, w[i][1], 0.07, 0.05, 0.07, 0, 0, PI / 2], 0x22252a]);
  return buildMerged(parts);
}
function spawnProps() {
  var G = rigGeo(), cg = coneGeo(), kg = cartGeo(), canG = new THREE.CylinderGeometry(0.055, 0.055, 0.17, 8), ballG = new THREE.SphereGeometry(0.2, 12, 9);
  for (var i = 0; i < PROP_SPAWN.length; i++) {
    var s = PROP_SPAWN[i], m, r = 0.25;
    if (s.type === 'cone') { m = new THREE.Mesh(cg, vcMat()); r = 0.24; }
    else if (s.type === 'cart') { m = new THREE.Mesh(kg, vcMat()); r = 0.5; }
    else if (s.type === 'can') { m = new THREE.Mesh(canG, lamb(pick([0xd8322a, 0x2a6fd6, 0x2f9b4a, 0xf2c230]))); r = 0.09; }
    else { m = new THREE.Mesh(ballG, lamb(pick([0xffffff, 0xf2c230, 0xff7aa8]))); r = 0.2; }
    m.castShadow = true; RENDER.scene.add(m);
    var p = { type: s.type, x: s.x, y: 0, z: s.z, vx: 0, vy: 0, vz: 0, yaw: s.type === 'cart' ? PI : Math.random() * 6, spin: 0, roll: 0, r: r, mesh: m, home: s, rest: true, gone: 0, ridden: false, tip: 0 };
    if (s.type === 'cart') { p.col = { minx: 0, maxx: 0, minz: 0, maxz: 0, y0: 0, y1: 1.0, dyn: true, active: true, thin: true, tag: 'cart' }; DYN.push(p.col); }
    PROPS.push(p);
  }
}
function resetProps() { for (var i = 0; i < PROPS.length; i++) { var p = PROPS[i]; p.x = p.home.x; p.z = p.home.z; p.y = 0; p.vx = p.vy = p.vz = 0; p.gone = 0; p.rest = true; p.ridden = false; p.tip = 0; p.yaw = p.type === 'cart' ? PI : p.yaw; p.mesh.visible = true; } KICKS = 0; }
function removeProp(p, respawn) { p.gone = respawn || 30; p.mesh.visible = false; }
function nearestProp(x, z, r) {
  var best = null, bd = r * r;
  for (var i = 0; i < PROPS.length; i++) { var p = PROPS[i]; if (p.gone > 0 || p.ridden || (p.type !== 'cone' && p.type !== 'cart')) continue; var d = dist2(x, z, p.x, p.z); if (d < bd) { bd = d; best = p; } }
  return best ? { p: best, d2: bd } : null;
}
function kickProp(p, vx, vz, up) {
  p.vx = vx; p.vz = vz; p.vy = up; p.rest = false; p.spin = rnd(-8, 8);
  if (p.type === 'can') { SFX.can(volAt(p.x, p.z, 25)); if (PL && dist2(p.x, p.z, PL.x, PL.z) < 4) { KICKS++; if (KICKS >= 10) zukan('kick'); } }
  else SFX.kick(volAt(p.x, p.z, 25) * 0.7);
}
var _pr = { x: 0, z: 0 };
function updateProps(dt) {
  for (var i = 0; i < PROPS.length; i++) {
    var p = PROPS[i];
    if (p.gone > 0) { p.gone -= dt; if (p.gone <= 0) { p.x = p.home.x; p.z = p.home.z; p.y = 0; p.vx = p.vy = p.vz = 0; p.mesh.visible = true; p.rest = true; } continue; }
    if (p.ridden) { p.mesh.position.set(p.x, p.y, p.z); p.mesh.rotation.set(0, p.yaw, 0); if (p.col) p.col.active = false; continue; }
    // player contact
    var dx = p.x - PL.x, dz = p.z - PL.z, d2 = dx * dx + dz * dz, rr = p.r + P_R;
    if (p.type !== 'cart' && d2 < rr * rr && Math.abs(PL.y - p.y) < 0.9 && PL.speed > 0.8 && !PL.ctx) {
      var d = Math.sqrt(d2) || 0.01, k = (PL.act && PL.act.id === 'dive') ? 1.8 : 1.25, sp = Math.max(PL.speed, 2.5) * k;
      kickProp(p, dx / d * sp * 0.5 + PL.vx * 0.7 * k, dz / d * sp * 0.5 + PL.vz * 0.7 * k, 2 + PL.speed * 0.35);
      p.x = PL.x + dx / d * (rr + 0.02); p.z = PL.z + dz / d * (rr + 0.02);
    }
    if (p.type === 'cart' && !p.rest && Math.abs(p.vx) + Math.abs(p.vz) > 3) npcDodge(p.x, p.z, 2.2);
    if (!p.rest) {
      p.vy -= GRAV * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt;
      _pr.x = p.x; _pr.z = p.z;
      if (resolveXZ(_pr, p.r, p.y, 0.4, p.col)) { var nx = _pr.x - p.x, nz = _pr.z - p.z, nl = Math.sqrt(nx * nx + nz * nz); if (nl > 1e-4) { nx /= nl; nz /= nl; var vn = p.vx * nx + p.vz * nz; if (vn < 0) { p.vx -= 1.6 * vn * nx; p.vz -= 1.6 * vn * nz; if (vn < -3) (p.type === 'can' ? SFX.can : SFX.kick)(volAt(p.x, p.z, 20) * 0.6); } } p.x = _pr.x; p.z = _pr.z; }
      var g = groundAt(p.x, p.z, p.y + 0.1, 0);
      if (inWater(p.x, p.z, p.y) === 'fountain' && p.y <= 0.4 && p.type !== 'cart') { g = 0.36; p.vx *= 1 - dt * 3; p.vz *= 1 - dt * 3; }
      if (p.y <= g) {
        p.y = g; if (p.vy < -2.5) { p.vy = -p.vy * 0.42; if (p.type === 'can') SFX.can(volAt(p.x, p.z, 20) * 0.5); } else p.vy = 0;
        var fr = p.type === 'ball' ? 0.8 : p.type === 'cart' ? 0.9 : 3.2; p.vx *= Math.max(0, 1 - fr * dt); p.vz *= Math.max(0, 1 - fr * dt); p.spin *= Math.max(0, 1 - 3 * dt);
        if (p.vx * p.vx + p.vz * p.vz < 0.03 && Math.abs(p.vy) < 0.1) { p.rest = true; p.vx = p.vz = 0; p.spin = 0; }
      }
      p.yaw += p.spin * dt; p.roll += Math.sqrt(p.vx * p.vx + p.vz * p.vz) * dt / Math.max(p.r, 0.1);
    }
    var m = p.mesh; m.position.set(p.x, p.y + (p.type === 'ball' ? 0.2 : p.type === 'can' ? 0.055 : 0), p.z);
    if (p.type === 'can') m.rotation.set(PI / 2, p.yaw, p.roll, 'YXZ');
    else if (p.type === 'ball') m.rotation.set(p.roll, p.yaw, 0);
    else if (p.type === 'cone') { var tip = p.rest ? p.tip : (p.tip = Math.min(1.45, p.tip + dt * 6)); m.rotation.set(tip, p.yaw, 0, 'YXZ'); if (tip > 0.5) m.position.y += 0.2; }
    else m.rotation.set(0, p.yaw, 0);
    if (p.col) { p.col.active = true; p.col.minx = p.x - 0.42; p.col.maxx = p.x + 0.42; p.col.minz = p.z - 0.42; p.col.maxz = p.z + 0.42; p.col.y0 = p.y; p.col.y1 = p.y + 1.0; }
  }
}

// ---- traffic ---------------------------------------------------------------------------------------
var CARS = [];
function spawnCars() {
  var defs = [[-90, 1, 0xf2f2f2], [10, 1, 0xd8a52a], [70, -1, 0x3a6fd0], [-30, -1, 0xc23a3a], [-150, 1, 0x6fbf73], [130, -1, 0x8a8f96]];
  for (var i = 0; i < defs.length; i++) {
    var d = defs[i], mesh = buildCarMesh(d[2], false); RENDER.scene.add(mesh);
    var c = { x: d[0], z: d[1] > 0 ? -2 : 2, dir: d[1], spd: 8, max: 7.5 + (i % 3), mesh: mesh, blockedT: 0, honkT: 0, x0: d[0] };
    c.col = { minx: 0, maxx: 0, minz: c.z - 0.8, maxz: c.z + 0.8, y0: 0, y1: 1.6, dyn: true, active: true, car: c, dx: 0, dz: 0, tag: 'car' };
    DYN.push(c.col); CARS.push(c);
  }
}
function resetCars() { for (var i = 0; i < CARS.length; i++) { CARS[i].x = CARS[i].x0; CARS[i].spd = 8; CARS[i].blockedT = 0; } }
var CAR_LINES = ['あぶないよ！', 'どいてくれ〜！', 'ちょっと！？', '何やってんの！', 'ひぃっ…', '警察よぶよ！'];
function updateCars(dt) {
  var i, j;
  for (i = 0; i < CARS.length; i++) {
    var c = CARS[i], stopD = 3.2 + c.spd * 0.75, block = false, byPlayer = false, ahead;
    // obstacles ahead in my lane: player, NPCs, other cars, carts
    if (PL && GAME.mode !== 'title' && PL.ride !== c.col && Math.abs(PL.z - c.z) < 1.5 && PL.y < 1.3) { ahead = (PL.x - c.x) * c.dir; if (ahead > 0.5 && ahead < stopD) { block = true; byPlayer = true; } }
    for (j = 0; j < NPCS.length && !block; j++) { var n = NPCS[j]; if (Math.abs(n.z - c.z) < 1.4) { ahead = (n.x - c.x) * c.dir; if (ahead > 0.5 && ahead < stopD) block = true; } }
    for (j = 0; j < CARS.length && !block; j++) { var o = CARS[j]; if (o !== c && o.dir === c.dir) { ahead = (o.x - c.x) * c.dir; if (ahead > 0 && ahead < stopD + 3.6) block = true; } }
    for (j = 0; j < PROPS.length && !block; j++) { var p = PROPS[j]; if (p.type === 'cart' && !p.ridden && Math.abs(p.z - c.z) < 1.3) { ahead = (p.x - c.x) * c.dir; if (ahead > 0.5 && ahead < stopD) block = true; } }
    c.spd = block ? Math.max(0, c.spd - 26 * dt) : Math.min(c.max, c.spd + 3.2 * dt);
    if (block && c.spd < 0.5) {
      c.blockedT += dt; c.honkT -= dt;
      if (byPlayer && c.blockedT > 0.8) {
        if (c.honkT <= 0) { c.honkT = 2.6 + Math.random(); SFX.honk(volAt(c.x, c.z, 40)); sayAt(c.x + c.dir * 0.6, 1.9, c.z, pick(CAR_LINES), 1.8); addSus(5); addKP(25 * comboMult(), '車を止めた'); }
        if (PL.act && PL.act.id === 'dead') zukan('traffic');
      }
    } else { c.blockedT = 0; }
    var ox = c.x; c.x += c.dir * c.spd * dt;
    if (c.x * c.dir > 116) { c.x = -c.dir * 116; ox = c.x; }
    c.mesh.position.set(c.x, 0, c.z); c.mesh.rotation.y = c.dir > 0 ? PI / 2 : -PI / 2;
    c.col.minx = c.x - 1.72; c.col.maxx = c.x + 1.72; c.col.dx = c.x - ox; c.col.active = Math.abs(c.x) < 100;
  }
}

// ---- pigeons ----------------------------------------------------------------------------------------
var PIGEONS = [], PG_LISTEN = 0, PG_LT = 0;
function spawnPigeons() {
  var G = rigGeo();
  var body = buildMerged([[G.ball, [0, 0.14, 0, 0.1, 0.085, 0.15], 0x8f9aa8], [G.ball, [0, 0.25, 0.1, 0.055, 0.06, 0.055], 0x7a8696], [G.cone, [0, 0.245, 0.165, 0.018, 0.05, 0.018, PI / 2], 0xe9a23a], [G.ball, [0, 0.19, 0.07, 0.062, 0.05, 0.06], 0x4e9a7a], [G.box, [0, 0.14, -0.15, 0.08, 0.015, 0.1], 0x5c6672], [G.cyl, [0.03, 0.03, 0, 0.008, 0.06, 0.008], 0xe07a6a], [G.cyl, [-0.03, 0.03, 0, 0.008, 0.06, 0.008], 0xe07a6a]]);
  var wing = new THREE.BoxGeometry(0.22, 0.012, 0.14); wing.translate(0.11, 0, 0);
  for (var h = 0; h < PIGEON_HOME.length; h++) for (var i = 0; i < PIGEON_HOME[h].n; i++) {
    var H = PIGEON_HOME[h], g = new THREE.Group(), b = new THREE.Mesh(body, vcMat()); g.rotation.order = 'YXZ'; b.castShadow = true; g.add(b);
    var wl = new THREE.Mesh(wing, lamb(0x7f8a98)), wr = new THREE.Mesh(wing, lamb(0x7f8a98)); wl.position.set(0.05, 0.17, 0); wr.position.set(-0.05, 0.17, 0); wr.scale.x = -1; g.add(wl); g.add(wr);
    RENDER.scene.add(g);
    PIGEONS.push({ g: g, wl: wl, wr: wr, home: H, x: H.x + rnd(-3, 3), y: 0, z: H.z + rnd(-3, 3), yaw: rnd(0, 6), st: 'walk', t: rnd(0, 3), tx: H.x, tz: H.z, vx: 0, vy: 0, vz: 0, ph: rnd(0, 6) });
  }
}
function resetPigeons() { for (var i = 0; i < PIGEONS.length; i++) { var p = PIGEONS[i]; p.x = p.home.x + rnd(-3, 3); p.z = p.home.z + rnd(-3, 3); p.y = 0; p.st = 'walk'; p.t = rnd(0, 3); } }
function scarePigeons(x, z, r, byShout) {
  var n = 0;
  for (var i = 0; i < PIGEONS.length; i++) {
    var p = PIGEONS[i]; if (p.st === 'fly') continue;
    var d2 = dist2(x, z, p.x, p.z); if (d2 > r * r) continue;
    var d = Math.sqrt(d2) || 1, a = Math.atan2(p.x - x, p.z - z) + rnd(-0.6, 0.6);
    p.st = 'fly'; p.t = rnd(7, 12); p.vx = Math.sin(a) * rnd(4, 6); p.vz = Math.cos(a) * rnd(4, 6); p.vy = rnd(4, 6); n++;
    if (n < 4) fxFeathers(p.x, p.y + 0.3, p.z);
  }
  if (n) { SFX.flap(volAt(x, z, 30)); if (byShout && n >= 5) zukan('hatofoe'); }
  return n;
}
function updatePigeons(dt) {
  var listen = 0, holdStill = PL.kik && PL.kik.kps && PL.speed < 0.5 && !PL.hidden && (PL.act || PL.ctx);
  for (var i = 0; i < PIGEONS.length; i++) {
    var p = PIGEONS[i], dp2 = dist2(p.x, p.z, PL.x, PL.z); p.t -= dt; p.ph += dt;
    if (p.st !== 'fly') {
      if (dp2 < 9 && PL.speed > 2.6 && Math.abs(PL.y - p.y) < 2) { scarePigeons(PL.x, PL.z, 4.5); }
      for (var c = 0; c < CARS.length; c++) if (Math.abs(CARS[c].x - p.x) < 3 && Math.abs(CARS[c].z - p.z) < 1.5) scarePigeons(p.x, p.z, 2);
    }
    if (p.st === 'fly') {
      p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt;
      if (p.t > 2.5) { p.vy = damp(p.vy, p.y > 7 ? 0 : 2.5, 2, dt); var ca = Math.atan2(p.vx, p.vz) + dt * 0.7, sp = 5.5; p.vx = Math.sin(ca) * sp; p.vz = Math.cos(ca) * sp; if (dist2(p.x, p.z, p.home.x, p.home.z) > 900) { var ha = Math.atan2(p.home.x - p.x, p.home.z - p.z); p.vx = Math.sin(ha) * sp; p.vz = Math.cos(ha) * sp; } }
      else { // come home and land
        var hx = p.home.x + Math.sin(i * 2.4) * 3, hz = p.home.z + Math.cos(i * 2.4) * 3, k = Math.max(p.t, 0.05);
        p.vx = (hx - p.x) / k; p.vz = (hz - p.z) / k; p.vy = (0 - p.y) / k;
        if (p.t <= 0.06) { p.st = 'walk'; p.y = 0; p.t = rnd(1, 3); p.x = hx; p.z = hz; }
      }
      p.yaw = Math.atan2(p.vx, p.vz);
      var f = Math.sin(p.ph * 26) * 0.9; p.wl.rotation.z = f; p.wr.rotation.z = -f; p.wl.visible = p.wr.visible = true; p.g.rotation.x = 0;
    } else {
      p.wl.visible = p.wr.visible = false;
      var gather = holdStill && dp2 < 81 && PL.y < 1;
      if (gather) {
        var d = Math.sqrt(dp2), ring = 2.0 + (i % 4) * 0.45; p.yaw = dampAng(p.yaw, Math.atan2(PL.x - p.x, PL.z - p.z), 6, dt);
        if (d > ring + 0.3) { p.x += Math.sin(p.yaw) * 1.1 * dt; p.z += Math.cos(p.yaw) * 1.1 * dt; } else if (d < 5) listen++;
        p.g.rotation.x = Math.sin(p.ph * 9 + i) * 0.12;
      } else {
        if (p.t <= 0) { p.t = rnd(1.5, 4.5); p.tx = p.home.x + rnd(-4, 4); p.tz = p.home.z + rnd(-4, 4); p.peck = Math.random() < 0.5; if (Math.random() < 0.04) SFX.coo(volAt(p.x, p.z, 14)); }
        var dd = dist2(p.x, p.z, p.tx, p.tz);
        if (dd > 0.1 && !p.peck) { p.yaw = dampAng(p.yaw, Math.atan2(p.tx - p.x, p.tz - p.z), 5, dt); p.x += Math.sin(p.yaw) * 0.7 * dt; p.z += Math.cos(p.yaw) * 0.7 * dt; p.g.rotation.x = Math.sin(p.ph * 14) * 0.1; }
        else p.g.rotation.x = Math.max(0, Math.sin(p.ph * 7)) * 0.7;
      }
      p.y = 0;
    }
    p.g.position.set(p.x, p.y, p.z); p.g.rotation.y = p.yaw;
  }
  PG_LISTEN = listen;
  if (listen >= 5 && PL.act && PL.act.id === 'dance') { PG_LT += dt; if (PG_LT > 4) zukan('hatoking'); } else PG_LT = 0;
}
