// =============================================================================
// Salon room: table, cushion, towel, LED lamp, bottles, mirror, neon, window, curtain
// World: hand rests near origin, +Z toward the technician (camera), customer at -Z
// =============================================================================
var ROOM = { objs: {}, mats: {}, upd: [] };
var TABLE_Y = -0.036;

function stdMat(o) { return new THREE.MeshStandardMaterial(o); }
function physMat(o) { return new THREE.MeshPhysicalMaterial(o); }
function roundedRectShape(w, h, r) {
  var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function archShape(w, h) { var s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, PI, false); s.lineTo(-r, 0); return s; }
function addMesh(parent, geo, mat, x, y, z, opt) {
  var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0);
  if (opt) { if (opt.rx) m.rotation.x = opt.rx; if (opt.ry) m.rotation.y = opt.ry; if (opt.rz) m.rotation.z = opt.rz; if (opt.cast) m.castShadow = true; if (opt.recv) m.receiveShadow = true; if (opt.s) m.scale.setScalar(opt.s); if (opt.name) m.name = opt.name; }
  parent.add(m); return m;
}

function buildRoom(scene, Q) {
  var R0 = new THREE.Group(); R0.name = 'room'; scene.add(R0); ROOM.group = R0;
  var M = ROOM.mats;
  var aniso = Q >= 2 ? 8 : 4;
  M.wall = stdMat({ map: toTex(texWallpaper(), { repeat: [6, 2], aniso: aniso }), roughness: 0.85 });
  M.wains = stdMat({ map: toTex(texWainscot(), { repeat: [5, 1], aniso: aniso }), roughness: 0.6 });
  M.floor = stdMat({ map: toTex(texFloor(), { repeat: [4, 4], aniso: aniso }), roughness: 0.55, metalness: 0 });
  M.ceil = stdMat({ color: '#fff4ef', roughness: 0.9 });
  M.gold = stdMat({ color: '#d6b06a', metalness: 1, roughness: 0.28 });
  M.cream = stdMat({ color: '#fff7ee', roughness: 0.5 });
  M.mint = stdMat({ color: '#9ed9c6', roughness: 0.55 });
  M.pinkVel = physMat({ map: toTex(texVelvet('#f2a7bc'), { repeat: [2, 2] }), roughness: 0.9, sheen: new THREE.Color('#ffd6e3') });
  M.mintVel = physMat({ map: toTex(texVelvet('#9ed9c6'), { repeat: [2, 2] }), roughness: 0.9, sheen: new THREE.Color('#e3fff6') });
  M.marble = physMat({ map: toTex(texMarble('#fbf1ef', '#d9b3ba'), { aniso: aniso }), roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.12 });
  M.towel = stdMat({ map: toTex(texTowel(), { repeat: [1.6, 1.6] }), roughness: 1 });
  M.white = physMat({ color: '#fbf8f6', roughness: 0.32, clearcoat: 0.6 });
  M.dark = stdMat({ color: '#141018', roughness: 1 });
  M.plantLeaf = stdMat({ color: '#4f9a6b', roughness: 0.55, side: THREE.DoubleSide });
  M.pot = physMat({ color: '#f7c9d4', roughness: 0.35, clearcoat: 0.5 });
  M.woodDark = stdMat({ map: toTex(texWoodDark()), roughness: 0.6 });

  var FLOOR = -0.75, CEIL = 1.75, BACK = -1.45, LEFT = -1.35, RIGHT = 1.35, FRONT = 1.35;
  ROOM.bounds = { FLOOR: FLOOR, CEIL: CEIL, BACK: BACK, LEFT: LEFT, RIGHT: RIGHT, FRONT: FRONT };
  // ---- shell ----
  var W = RIGHT - LEFT, D = FRONT - BACK, Hh = CEIL - FLOOR;
  addMesh(R0, new THREE.PlaneGeometry(W, D), M.floor, 0, FLOOR, (FRONT + BACK) / 2, { rx: -PI / 2, recv: true });
  addMesh(R0, new THREE.PlaneGeometry(W, D), M.ceil, 0, CEIL, (FRONT + BACK) / 2, { rx: PI / 2 });
  var wallH = Hh - 0.8, wy = FLOOR + 0.8 + wallH / 2;
  function wall(w, x, z, ry, len) {
    addMesh(R0, new THREE.PlaneGeometry(len, wallH), M.wall, x, wy, z, { ry: ry });
    addMesh(R0, new THREE.PlaneGeometry(len, 0.8), M.wains, x, FLOOR + 0.4, z, { ry: ry });
    var rail = addMesh(R0, new THREE.BoxGeometry(len, 0.025, 0.02), M.gold, x, FLOOR + 0.8, z, { ry: ry });
  }
  wall(0, 0, BACK, 0, W); wall(0, LEFT, (FRONT + BACK) / 2, PI / 2, D); wall(0, RIGHT, (FRONT + BACK) / 2, -PI / 2, D); wall(0, 0, FRONT, PI, W);

  // ---- table ----
  var tg = new THREE.Group(); R0.add(tg); ROOM.table = tg;
  var topG = new THREE.ExtrudeGeometry(roundedRectShape(1.0, 0.62, 0.12), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 10 });
  topG.rotateX(-PI / 2);
  var top = addMesh(tg, topG, M.marble, 0, TABLE_Y - 0.036, -0.12, { recv: true });
  var trimG = new THREE.ExtrudeGeometry(roundedRectShape(1.02, 0.64, 0.125), { depth: 0.012, bevelEnabled: false, curveSegments: 10 }); trimG.rotateX(-PI / 2);
  addMesh(tg, trimG, M.gold, 0, TABLE_Y - 0.048, -0.12);
  addMesh(tg, new THREE.BoxGeometry(0.9, 0.6, 0.5), M.cream, 0, TABLE_Y - 0.36, -0.12);
  // towel (gently crumpled)
  var twG = new THREE.PlaneGeometry(0.26, 0.34, 24, 24); twG.rotateX(-PI / 2);
  var tp = twG.attributes.position; for (var i = 0; i < tp.count; i++) { var x = tp.getX(i), z = tp.getZ(i); tp.setY(i, (vnoise(x * 30 + 3, z * 30) - 0.5) * 0.004 + 0.002 * Math.sin(z * 40)); }
  twG.computeVertexNormals();
  ROOM.towel = addMesh(tg, twG, M.towel, 0.0, TABLE_Y + 0.0015, 0.05, { recv: true });
  // arm cushion
  var cu = new THREE.SphereGeometry(1, 32, 16); cu.scale(0.075, 0.03, 0.13);
  ROOM.cushion = addMesh(tg, cu, M.pinkVel, 0, TABLE_Y + 0.006, -0.16, { recv: true, cast: true });
  // LED lamp (dome) on the right
  var lamp = new THREE.Group(); lamp.position.set(0.24, TABLE_Y, -0.04); tg.add(lamp); ROOM.lamp = lamp;
  var shell = new THREE.SphereGeometry(0.085, 32, 16, 0, TAU, 0, PI / 2); shell.scale(1, 0.62, 1.15);
  M.lampShell = physMat({ color: '#fdf6f8', roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide });
  var ls = addMesh(lamp, shell, M.lampShell, 0, 0, 0, { cast: true });
  addMesh(lamp, new THREE.CylinderGeometry(0.086, 0.088, 0.008, 32), M.gold, 0, 0.004, 0);
  M.ledGlow = new THREE.MeshBasicMaterial({ color: '#9d7dff', transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false });
  var glow = new THREE.SphereGeometry(0.08, 24, 12, 0, TAU, 0, PI / 2); glow.scale(1, 0.6, 1.12);
  ROOM.ledGlow = addMesh(lamp, glow, M.ledGlow, 0, 0.001, 0);
  ROOM.ledLight = new THREE.PointLight('#8f7bff', 0, 0.5, 2); ROOM.ledLight.position.set(0, 0.025, 0); lamp.add(ROOM.ledLight);
  // label on lamp
  var lbl = mkCanvas(256, 64), lg = lbl.getContext('2d'); lg.fillStyle = '#e8879f'; lg.font = '40px "Pacifico", cursive'; lg.textAlign = 'center'; lg.fillText('Pinky', 128, 46);
  var lblM = new THREE.MeshBasicMaterial({ map: toTex(lbl), transparent: true }); var lblP = addMesh(lamp, new THREE.PlaneGeometry(0.06, 0.015), lblM, 0, 0.034, 0.095, { rx: -0.6 });
  // bottle rack on the table (left back)
  ROOM.rack = new THREE.Group(); ROOM.rack.position.set(-0.26, TABLE_Y, -0.2); ROOM.rack.rotation.y = 0.35; tg.add(ROOM.rack);
  var acr = physMat({ color: '#ffffff', opacity: 0.35, transparent: true, roughness: 0.05, clearcoat: 1, depthWrite: false });
  addMesh(ROOM.rack, new THREE.BoxGeometry(0.2, 0.012, 0.05), acr, 0, 0.006, 0); addMesh(ROOM.rack, new THREE.BoxGeometry(0.2, 0.03, 0.05), acr, 0, 0.015, -0.05);
  ROOM.rackBottles = [];
  // tablet & phone
  ROOM.tabletCanvas = mkCanvas(512, 384); ROOM.tabletTex = toTex(ROOM.tabletCanvas);
  var tab = new THREE.Group(); tab.position.set(-0.27, TABLE_Y + 0.004, 0.04); tab.rotation.y = 0.5; tg.add(tab); ROOM.tablet = tab;
  addMesh(tab, new THREE.BoxGeometry(0.16, 0.008, 0.12), stdMat({ color: '#f5e4ea', roughness: 0.4 }), 0, 0, 0, { cast: true });
  ROOM.tabletScreen = addMesh(tab, new THREE.PlaneGeometry(0.148, 0.108), new THREE.MeshBasicMaterial({ map: ROOM.tabletTex, toneMapped: false }), 0, 0.0045, 0, { rx: -PI / 2 });
  ROOM.phoneCanvas = mkCanvas(128, 256); ROOM.phoneTex = toTex(ROOM.phoneCanvas);
  var ph = new THREE.Group(); ph.position.set(0.25, TABLE_Y + 0.004, 0.16); ph.rotation.y = -0.4; tg.add(ph); ROOM.phone = ph;
  addMesh(ph, new THREE.BoxGeometry(0.04, 0.006, 0.08), stdMat({ color: '#2a2230', roughness: 0.3 }), 0, 0, 0);
  ROOM.phoneScreen = addMesh(ph, new THREE.PlaneGeometry(0.036, 0.074), new THREE.MeshBasicMaterial({ map: ROOM.phoneTex, toneMapped: false }), 0, 0.0032, 0, { rx: -PI / 2 });
  // tool tray (decor)
  var tray = new THREE.Group(); tray.position.set(0.2, TABLE_Y, 0.2); tray.rotation.y = 0.2; tg.add(tray);
  addMesh(tray, new THREE.BoxGeometry(0.12, 0.006, 0.07), M.gold, 0, 0.003, 0);
  for (var i = 0; i < 4; i++) { var st = addMesh(tray, new THREE.CylinderGeometry(0.0025, 0.0025, 0.1, 8), i % 2 ? M.cream : stdMat({ color: ['#f4a9bc', '#9ed9c6'][i >> 1], roughness: 0.4 }), -0.04 + i * 0.025, 0.009, 0, { rz: PI / 2 }); }

  // ---- back wall: arch mirror, neon, shelves ----
  var mirrorW = 0.95, mirrorH = 1.25, mirrorY = -0.15;
  var frameG = new THREE.ExtrudeGeometry(archShape(mirrorW + 0.08, mirrorH + 0.04), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 3, curveSegments: 24 });
  addMesh(R0, frameG, M.gold, 0, mirrorY - 0.02, BACK + 0.005);
  ROOM.mirror = buildMirror(R0, archShape(mirrorW, mirrorH), 0, mirrorY, BACK + 0.045, Q);
  // vanity bulbs
  ROOM.bulbs = [];
  var bulbM = new THREE.MeshBasicMaterial({ color: '#fff1d8', toneMapped: false });
  for (var i = 0; i < 9; i++) { var a = PI * i / 8; var bx = Math.cos(a) * (mirrorW / 2 + 0.07), by = mirrorY + mirrorH - mirrorW / 2 + Math.sin(a) * (mirrorW / 2 + 0.07); ROOM.bulbs.push(addMesh(R0, new THREE.SphereGeometry(0.018, 12, 8), bulbM, bx, by, BACK + 0.06)); }
  ROOM.bulbMat = bulbM;
  // neon sign
  var neonC = texNeon('Pinky Promise', 'NAIL SALON');
  M.neon = new THREE.MeshBasicMaterial({ map: toTex(neonC), transparent: true, toneMapped: false, depthWrite: false, color: new THREE.Color(2.2, 2.2, 2.2) });
  ROOM.neon = addMesh(R0, new THREE.PlaneGeometry(1.0, 0.31), M.neon, 0, 1.33, BACK + 0.03);
  ROOM.neonLight = new THREE.PointLight('#ff5fa2', 0.45, 3.2, 2); ROOM.neonLight.position.set(0, 1.25, BACK + 0.4); R0.add(ROOM.neonLight);
  // shelves with bottles
  buildShelves(R0, BACK);
  // plants
  buildPlant(R0, -1.05, FLOOR, BACK + 0.35, 1.0); buildPlant(R0, 1.05, FLOOR, BACK + 0.35, 0.8);
  // ---- left wall: staff-room doorway with lace curtain; karte shelf ----
  buildCurtain(R0, LEFT, -0.55);
  var shelfG = new THREE.Group(); shelfG.position.set(LEFT + 0.18, FLOOR, 0.55); shelfG.rotation.y = PI / 2; R0.add(shelfG);
  addMesh(shelfG, new THREE.BoxGeometry(0.9, 1.3, 0.3), M.cream, 0, 0.65, 0);
  for (var r = 0; r < 4; r++) for (var k = 0; k < 9; k++) { addMesh(shelfG, new THREE.BoxGeometry(0.035 + R() * 0.03, 0.22, 0.22), stdMat({ color: pick(['#f4a9bc', '#9ed9c6', '#fff7ee', '#cdb8e6', '#f8eba0']), roughness: 0.6 }), -0.38 + k * 0.09, 0.2 + r * 0.3, 0.02); }
  // ---- right wall: rainy window ----
  ROOM.window = buildWindow(R0, RIGHT, -0.45);
  // sofa under window
  var sofa = new THREE.Group(); sofa.position.set(RIGHT - 0.35, FLOOR, 0.35); sofa.rotation.y = -PI / 2; R0.add(sofa);
  addMesh(sofa, new THREE.BoxGeometry(1.1, 0.35, 0.5), M.mintVel, 0, 0.25, 0); addMesh(sofa, new THREE.BoxGeometry(1.1, 0.45, 0.14), M.mintVel, 0, 0.6, -0.2);
  // ---- front wall (behind technician): entrance door, clock, Mirur poster ----
  var door = new THREE.Group(); door.position.set(0.55, FLOOR, FRONT - 0.01); door.rotation.y = PI; R0.add(door);
  addMesh(door, new THREE.BoxGeometry(0.9, 2.1, 0.04), M.gold, 0, 1.05, 0);
  M.doorGlass = physMat({ color: '#1c2234', roughness: 0.05, metalness: 0.2, clearcoat: 1 });
  addMesh(door, new THREE.PlaneGeometry(0.76, 1.6), M.doorGlass, 0, 1.15, 0.025);
  ROOM.clockCanvas = mkCanvas(256, 256); ROOM.clockTex = toTex(ROOM.clockCanvas);
  ROOM.clock = addMesh(R0, new THREE.CircleGeometry(0.16, 40), new THREE.MeshStandardMaterial({ map: ROOM.clockTex, roughness: 0.4 }), -0.5, 1.2, FRONT - 0.02, { ry: PI });
  var poster = addMesh(R0, new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: toTex(mirurCanvas('wave', 512)), transparent: true, roughness: 0.6 }), -0.95, 0.75, BACK + 0.02);
  ROOM.poster = poster;
  // pendant lights
  ROOM.pendants = [];
  for (var i = 0; i < 2; i++) {
    var px = i ? 0.35 : -0.35, pg = new THREE.Group(); pg.position.set(px, CEIL, -0.3); R0.add(pg);
    addMesh(pg, new THREE.CylinderGeometry(0.002, 0.002, 0.7, 4), M.dark, 0, -0.35, 0);
    var shade = new THREE.SphereGeometry(0.12, 24, 12, 0, TAU, 0, PI * 0.55); addMesh(pg, shade, physMat({ color: '#f7c9d4', roughness: 0.3, side: THREE.DoubleSide, clearcoat: 1 }), 0, -0.72, 0);
    ROOM.pendants.push(addMesh(pg, new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff2dc', toneMapped: false }), 0, -0.76, 0));
  }
  // customer chair
  var ch = new THREE.Group(); ch.position.set(0, FLOOR, -0.72); R0.add(ch); ROOM.chair = ch;
  var back = new THREE.SphereGeometry(0.34, 32, 16, 0, PI, 0, PI); back.scale(1, 1.25, 0.35);
  addMesh(ch, back, M.pinkVel, 0, 0.95, -0.12, { ry: PI });
  addMesh(ch, new THREE.CylinderGeometry(0.3, 0.28, 0.14, 28), M.pinkVel, 0, 0.5, 0);
  addMesh(ch, new THREE.CylinderGeometry(0.03, 0.05, 0.42, 10), M.gold, 0, 0.21, 0);
  // rug (shop item)
  ROOM.rug = addMesh(R0, new THREE.CircleGeometry(0.7, 40), stdMat({ color: '#f9c9d6', roughness: 1 }), 0, FLOOR + 0.003, 0.1, { rx: -PI / 2, recv: true }); ROOM.rug.visible = false;
  buildLights(scene, Q);
  updateClockFace(17, 0);
  drawTablet({ title: 'ご予約', rows: [] });
  drawPhone(null);
  return R0;
}

function buildLights(scene, Q) {
  var hemi = new THREE.HemisphereLight(0xfff0f4, 0x6b5058, 0.12); scene.add(hemi); ROOM.hemi = hemi;
  var key = new THREE.SpotLight(0xfff0e4, 0.95, 3, 0.55, 0.7, 1.2);
  key.position.set(0.12, 0.95, 0.22); key.target.position.set(0, -0.02, 0.04); scene.add(key); scene.add(key.target);
  key.castShadow = true; var sm = Q >= 2 ? 2048 : Q >= 1 ? 1024 : 512; key.shadow.mapSize.set(sm, sm); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.0008; key.shadow.radius = 4;
  key.shadow.camera.near = 0.4; key.shadow.camera.far = 1.6; ROOM.key = key;
  var fill = new THREE.DirectionalLight(0xffd8e6, 0.2); fill.position.set(-0.8, 0.5, 0.6); scene.add(fill); ROOM.fill = fill;
  var win = new THREE.DirectionalLight(0x9fb4ff, 0.14); win.position.set(1.2, 0.4, -0.4); scene.add(win); ROOM.winLight = win;
  var faceL = new THREE.PointLight(0xfff0e8, 0.3, 1.6, 2); faceL.position.set(0, 0.55, -0.1); scene.add(faceL); ROOM.faceLight = faceL;
  ROOM.base = { hemi: 0.12, key: 0.95, fill: 0.2, win: 0.14, face: 0.3, neon: 0.45 };
}

// ---- mirror with planar reflection -------------------------------------------------
function buildMirror(parent, shape, x, y, z, Q) {
  var geo = new THREE.ShapeGeometry(shape, 24);
  var size = Q >= 2 ? 512 : 256;
  var rt = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  var mat = new THREE.ShaderMaterial({
    uniforms: { tRef: { value: rt.texture }, uTexMat: { value: new THREE.Matrix4() }, uOn: { value: 1 }, uTint: { value: new THREE.Color('#f3e9ee') }, uGhost: { value: null }, uGhostAmt: { value: 0 }, uTime: { value: 0 }, uDark: { value: 0 } },
    vertexShader: 'uniform mat4 uTexMat; varying vec4 vRefUv; varying vec2 vUv; varying vec3 vWp; void main(){ vUv = uv; vec4 wp = modelMatrix*vec4(position,1.0); vWp = wp.xyz; vRefUv = uTexMat*wp; gl_Position = projectionMatrix*viewMatrix*wp; }',
    fragmentShader: [
      'uniform sampler2D tRef; uniform sampler2D uGhost; uniform float uOn; uniform vec3 uTint; uniform float uGhostAmt; uniform float uTime; uniform float uDark; varying vec4 vRefUv; varying vec2 vUv; varying vec3 vWp;',
      'float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
      'void main(){ vec2 ruv = vRefUv.xy/vRefUv.w; vec3 c = texture2D(tRef, ruv).rgb; c = mix(vec3(0.16,0.14,0.18), c, uOn);',
      '  float smudge = h(floor(vWp.xy*60.0))*0.04; c = c*uTint*0.92 + smudge*0.3;',
      '  float edge = smoothstep(0.0, 0.03, min(min(vUv.x, 1.0-vUv.x), min(vUv.y, 1.0-vUv.y))); c *= mix(0.6, 1.0, edge);',
      '  if (uGhostAmt > 0.001) { vec2 g = (ruv - 0.5)*vec2(1.0, 1.0) + 0.5; vec3 gc = texture2D(uGhost, clamp(g + vec2(sin(uTime*30.0)*0.003, 0.0), 0.0, 1.0)).rgb; float gm = smoothstep(0.5, 0.2, length(g - 0.5)); c = mix(c, gc*1.2, uGhostAmt*gm); }',
      '  c *= 1.0 - uDark;',
      '  gl_FragColor = vec4(c, 1.0);',
      '  #include <encodings_fragment>',
      '}'
    ].join('\n')
  });
  var m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m);
  var cam = new THREE.PerspectiveCamera(50, 1, 0.05, 10); cam.layers.enable(2);
  var M = { mesh: m, rt: rt, cam: cam, mat: mat, every: Q >= 2 ? 1 : 2, frame: 0, enabled: Q >= 1 };
  return M;
}
var _mv = {};
function renderMirror(renderer, scene, viewCam) {
  var M = ROOM.mirror; if (!M || !M.enabled) { if (M) M.mat.uniforms.uOn.value = 0.25; return; }
  M.frame++; if (M.frame % M.every) return;
  if (!_mv.n) { _mv.n = new THREE.Vector3(); _mv.p = new THREE.Vector3(); _mv.v = new THREE.Vector3(); _mv.t = new THREE.Vector3(); _mv.q = new THREE.Vector3(); _mv.fr = new THREE.Frustum(); _mv.pm = new THREE.Matrix4(); _mv.box = new THREE.Box3(); }
  // visible?
  _mv.pm.multiplyMatrices(viewCam.projectionMatrix, viewCam.matrixWorldInverse); _mv.fr.setFromProjectionMatrix(_mv.pm);
  if (!M.mesh.geometry.boundingBox) M.mesh.geometry.computeBoundingBox();
  _mv.box.copy(M.mesh.geometry.boundingBox).applyMatrix4(M.mesh.matrixWorld);
  if (!_mv.fr.intersectsBox(_mv.box)) return;
  var mp = M.mesh.getWorldPosition(_mv.p), nrm = _mv.n.set(0, 0, 1).applyQuaternion(M.mesh.getWorldQuaternion(_mv.wq || (_mv.wq = new THREE.Quaternion())));
  var cp = _mv.v.setFromMatrixPosition(viewCam.matrixWorld);
  var d = _mv.t.copy(cp).sub(mp).dot(nrm);
  if (d <= 0) return;
  M.cam.position.copy(cp).addScaledVector(nrm, -2 * d);
  _mv.box.getCenter(_mv.q);
  M.cam.up.set(0, 1, 0); M.cam.lookAt(_mv.q);
  var dist = M.cam.position.distanceTo(_mv.q), rad = _mv.box.getSize(_mv.t).length() * 0.5;
  M.cam.fov = clamp(2 * Math.atan(rad / dist) * 180 / PI * 1.1, 10, 100); M.cam.aspect = 1; M.cam.near = Math.max(0.05, d * 0.9); M.cam.far = 8;
  M.cam.updateProjectionMatrix(); M.cam.updateMatrixWorld();
  var tm = M.mat.uniforms.uTexMat.value;
  tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); tm.multiply(M.cam.projectionMatrix); tm.multiply(M.cam.matrixWorldInverse);
  M.mesh.visible = false;
  var oldRT = renderer.getRenderTarget(), oldShadow = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(M.rt); renderer.clear(); renderer.render(scene, M.cam);
  renderer.setRenderTarget(oldRT); renderer.shadowMap.autoUpdate = oldShadow;
  M.mesh.visible = true; M.mat.uniforms.uOn.value = 1;
}

// ---- shelves with instanced bottles ----------------------------------------------
var BOTTLE_GEO = null;
function bottleGeos() {
  if (BOTTLE_GEO) return BOTTLE_GEO;
  var body = new THREE.LatheGeometry([[0.0001, 0], [0.012, 0], [0.0135, 0.002], [0.0135, 0.026], [0.011, 0.031], [0.006, 0.033], [0.0001, 0.033]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 18);
  var cap = new THREE.CylinderGeometry(0.0055, 0.0062, 0.03, 14); cap.translate(0, 0.048, 0);
  BOTTLE_GEO = { body: body, cap: cap };
  return BOTTLE_GEO;
}
function buildShelves(parent, BACK) {
  var G = bottleGeos();
  var cols = POLISH.slice();
  var n = cols.length, sp = [];
  var bodyM = physMat({ roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4 });
  var capM = stdMat({ color: '#f6eef0', roughness: 0.25, metalness: 0.1 });
  var body = new THREE.InstancedMesh(G.body, bodyM, n), cap = new THREE.InstancedMesh(G.cap, capM, n);
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1.25, 1.25, 1.25), pos = new THREE.Vector3(), col = new THREE.Color();
  var idx = 0;
  [-1, 1].forEach(function (side) {
    var x0 = side * 0.88;
    for (var row = 0; row < 4; row++) {
      var y = 0.05 + row * 0.27;
      addMesh(parent, new THREE.BoxGeometry(0.62, 0.016, 0.13), ROOM.mats.cream, x0, y - 0.008, BACK + 0.07);
      addMesh(parent, new THREE.BoxGeometry(0.62, 0.006, 0.004), ROOM.mats.gold, x0, y - 0.004, BACK + 0.135);
      for (var k = 0; k < 13 && idx < n; k++) {
        pos.set(x0 - 0.27 + k * 0.045, y, BACK + 0.07 + (k % 2) * 0.02);
        m4.compose(pos, q, sc); body.setMatrixAt(idx, m4); cap.setMatrixAt(idx, m4);
        col.set(cols[idx].hex); body.setColorAt(idx, col);
        idx++;
      }
    }
  });
  body.count = idx; cap.count = idx;
  body.instanceMatrix.needsUpdate = true; if (body.instanceColor) body.instanceColor.needsUpdate = true;
  parent.add(body); parent.add(cap);
  ROOM.shelfBottles = body;
}
function setRackBottles(ids) {
  var G = bottleGeos();
  ROOM.rackBottles.forEach(function (b) { ROOM.rack.remove(b); });
  ROOM.rackBottles = [];
  ids.slice(0, 8).forEach(function (id, i) {
    var p = POLISH_BY_ID[id]; if (!p) return;
    var g = new THREE.Group(); g.position.set(-0.08 + (i % 4) * 0.05, i < 4 ? 0.012 : 0.03, i < 4 ? 0.0 : -0.05); ROOM.rack.add(g);
    addMesh(g, G.body, physMat({ color: p.hex, roughness: 0.08, clearcoat: 1, metalness: p.type === 'glitter' || p.type === 'magnet' ? 0.5 : 0 }), 0, 0, 0, { cast: true });
    addMesh(g, G.cap, stdMat({ color: '#f6eef0', roughness: 0.25 }), 0, 0, 0);
    ROOM.rackBottles.push(g);
  });
}
function buildPlant(parent, x, y, z, s) {
  var g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  var pot = new THREE.CylinderGeometry(0.16, 0.12, 0.3, 24); addMesh(g, pot, ROOM.mats.pot, 0, 0.15, 0);
  var leaf = new THREE.SphereGeometry(0.1, 10, 6); leaf.scale(0.55, 0.06, 1.3); leaf.translate(0, 0, 0.12);
  for (var i = 0; i < 18; i++) {
    var l = addMesh(g, leaf, ROOM.mats.plantLeaf, 0, 0.32 + R() * 0.55, 0);
    l.rotation.y = R() * TAU; l.rotation.x = -0.3 - R() * 0.7; l.scale.setScalar(0.7 + R() * 0.6);
  }
}
function buildCurtain(parent, LEFT, z) {
  var g = new THREE.Group(); g.position.set(LEFT + 0.01, ROOM.bounds.FLOOR, z); g.rotation.y = PI / 2; parent.add(g); ROOM.curtainGroup = g;
  // dark staff room behind
  addMesh(g, new THREE.BoxGeometry(0.9, 2.0, 0.6), new THREE.MeshBasicMaterial({ color: '#05040a', side: THREE.BackSide }), 0, 1.0, -0.3);
  addMesh(g, new THREE.BoxGeometry(0.98, 0.06, 0.05), ROOM.mats.gold, 0, 2.02, 0.01);
  var geo = new THREE.PlaneGeometry(0.88, 1.85, 24, 30);
  var mat = new THREE.MeshStandardMaterial({ map: toTex(texLace(), { repeat: [2, 2] }), transparent: true, side: THREE.DoubleSide, roughness: 0.9, depthWrite: false, alphaTest: 0.02 });
  var U = { uTime: { value: 0 }, uPush: { value: 0 }, uPushPos: { value: new THREE.Vector2(0, 0.9) } };
  mat.onBeforeCompile = function (sh) {
    sh.uniforms.uTime = U.uTime; sh.uniforms.uPush = U.uPush; sh.uniforms.uPushPos = U.uPushPos;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uPush; uniform vec2 uPushPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat hang = (0.925 - position.y) / 1.85; transformed.z += sin(position.x*14.0 + uTime*1.3)*0.012*hang + sin(position.x*5.0 - uTime*0.7)*0.02*hang; transformed.z += uPush * exp(-dot(position.xy - uPushPos, position.xy - uPushPos)*18.0) * 0.12;');
  };
  ROOM.curtainU = U;
  ROOM.curtain = addMesh(g, geo, mat, 0, 1.0, 0.03);
  // things that can appear behind / through the curtain
  ROOM.curtainSlot = new THREE.Group(); ROOM.curtainSlot.position.set(0, 1.0, -0.05); g.add(ROOM.curtainSlot);
}
function buildWindow(parent, RIGHT, z) {
  var g = new THREE.Group(); g.position.set(RIGHT - 0.01, 0.35, z); g.rotation.y = -PI / 2; parent.add(g);
  addMesh(g, new THREE.BoxGeometry(1.08, 1.08, 0.05), ROOM.mats.cream, 0, 0, -0.02);
  var city = toTex(texCity());
  city.generateMipmaps = true; city.minFilter = THREE.LinearMipmapLinearFilter;
  var mat = new THREE.ShaderMaterial({
    uniforms: { tCity: { value: city }, uTime: { value: 0 }, uRain: { value: 1 }, uFlash: { value: 0 }, uDusk: { value: 0.2 }, uFigure: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: [
      'uniform sampler2D tCity; uniform float uTime; uniform float uRain; uniform float uFlash; uniform float uDusk; uniform float uFigure; varying vec2 vUv;',
      'float h1(float n){ return fract(sin(n)*43758.5453); } vec3 h3(float p){ vec3 q = fract(vec3(p)*vec3(.1031,.11369,.13787)); q += dot(q, q.yzx+19.19); return fract(vec3((q.x+q.y)*q.z,(q.x+q.z)*q.y,(q.y+q.z)*q.x)); }',
      'vec2 drops(vec2 uv, float t, float scale){ vec2 aspect = vec2(2.0,1.0); vec2 u = uv*scale*aspect; u.y += t*0.25; vec2 id = floor(u); vec2 st = fract(u)-vec2(0.5,0.0); vec3 n = h3(id.x*35.2+id.y*2376.1);',
      '  float x = n.x - 0.5; float y = uv.y*20.0; x += sin(y+sin(y))*0.0*(0.5-abs(x)); x *= 0.7; float ti = fract(t+n.z); y = (smoothstep(0.0,0.85,ti)*smoothstep(1.0,0.85,ti)-0.5)*0.9+0.5;',
      '  vec2 p = vec2(x, y); float d = length((st-p)*aspect.yx); float m = smoothstep(0.32, 0.0, d); float trail = smoothstep(0.15, 0.0, abs(st.x-x)*2.0) * smoothstep(-0.05,0.05,st.y-y) * (1.0-st.y) * 0.3;',
      '  return vec2(m + trail, m); }',
      'void main(){ vec2 uv = vUv; float t = uTime*0.35;',
      '  vec2 d1 = drops(uv, t, 6.0); vec2 d2 = drops(uv*1.7+3.1, t*0.8, 7.0); float dr = (d1.x + d2.x*0.7) * uRain;',
      '  vec2 off = vec2(dFdx(dr), dFdy(dr))*3.0;',
      '  float blur = mix(2.5, 0.5, clamp(dr,0.0,1.0)) * uRain + 0.6;',
      '  vec3 c = texture2D(tCity, uv + off, blur).rgb;',
      '  float streak = step(0.985, fract(sin(floor(uv.x*120.0)*13.7)*7.3 + uv.y*0.0)) * fract(uv.y*3.0 + uTime*4.0 + floor(uv.x*120.0)*0.37); c += vec3(0.25,0.28,0.35)*smoothstep(0.85,1.0,streak)*uRain*0.6;',
      '  c = mix(c, vec3(0.32,0.22,0.36), uDusk*0.5); c += uFlash*vec3(0.7,0.75,0.9);',
      '  if (uFigure > 0.001) { vec2 fp = (uv - vec2(0.62, 0.18))*vec2(9.0, 3.0); float body = smoothstep(1.0, 0.8, length(fp*vec2(1.0,0.45))); float head = smoothstep(0.35, 0.25, length((uv - vec2(0.62, 0.42))*vec2(9.0,6.5))); c = mix(c, vec3(0.02,0.015,0.02), (body+head)*uFigure); }',
      '  gl_FragColor = vec4(c*1.15, 1.0);',
      '  #include <encodings_fragment>',
      '}'
    ].join('\n'),
    extensions: { derivatives: true, shaderTextureLOD: true }
  });
  var m = addMesh(g, new THREE.PlaneGeometry(0.96, 0.96), mat, 0, 0, 0.01);
  // frame cross
  addMesh(g, new THREE.BoxGeometry(0.03, 0.96, 0.02), ROOM.mats.cream, 0, 0, 0.02); addMesh(g, new THREE.BoxGeometry(0.96, 0.03, 0.02), ROOM.mats.cream, 0, 0.1, 0.02);
  // sill plant
  return { mesh: m, mat: mat };
}

// ---- dynamic surfaces ----------------------------------------------------------------
function updateClockFace(h, m, glitch) {
  var c = ROOM.clockCanvas; if (!c) return; var g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256); g.fillStyle = '#fff7ee'; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill();
  g.strokeStyle = '#cfae6b'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#e8879f'; for (var i = 0; i < 12; i++) { var a = i * TAU / 12; g.beginPath(); g.arc(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100, i % 3 ? 4 : 8, 0, TAU); g.fill(); }
  var ha = ((h % 12) + m / 60) / 12 * TAU, ma = m / 60 * TAU;
  if (glitch) { ha = -ha; ma = -ma * 3; }
  g.strokeStyle = '#5b3a44'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 58, 128 - Math.cos(ha) * 58); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 88, 128 - Math.cos(ma) * 88); g.stroke();
  g.fillStyle = '#cfae6b'; g.beginPath(); g.arc(128, 128, 9, 0, TAU); g.fill();
  ROOM.clockTex.needsUpdate = true;
}
function drawTablet(o) {
  var c = ROOM.tabletCanvas; if (!c) return; var g = c.getContext('2d');
  g.fillStyle = o.dark ? '#0d0a10' : '#fff7f9'; g.fillRect(0, 0, 512, 384);
  if (o.image) { g.drawImage(o.image, 0, 0, 512, 384); ROOM.tabletTex.needsUpdate = true; return; }
  g.fillStyle = '#f9dde3'; g.fillRect(0, 0, 512, 56);
  g.drawImage(mirurCanvas(o.mirur || 'normal', 128), 8, 2, 52, 52);
  g.fillStyle = '#5b3a44'; g.font = '700 26px "Zen Maru Gothic", sans-serif'; g.fillText(o.title || '', 70, 38);
  (o.rows || []).forEach(function (r, i) {
    var y = 76 + i * 54; g.fillStyle = r.hi ? '#ffe3ea' : '#ffffff'; roundRect(g, 14, y, 484, 46, 10); g.fill();
    g.fillStyle = r.col || '#5b3a44'; g.font = '700 22px "Zen Maru Gothic", sans-serif'; g.fillText(r.t || '', 28, y + 31);
    g.fillStyle = '#b07a88'; g.font = '500 18px "Zen Maru Gothic", sans-serif'; g.fillText(r.s || '', 250, y + 31);
  });
  ROOM.tabletTex.needsUpdate = true;
}
function drawPhone(o) {
  var c = ROOM.phoneCanvas; if (!c) return; var g = c.getContext('2d');
  g.fillStyle = o ? (o.bg || '#2a1f33') : '#09070c'; g.fillRect(0, 0, 128, 256);
  if (o && o.image) { g.drawImage(o.image, -40, 30, 208, 172); }
  if (o && o.text) { g.fillStyle = '#fff'; g.font = '700 16px "Zen Maru Gothic"'; g.textAlign = 'center'; g.fillText(o.text, 64, 220); g.textAlign = 'left'; }
  if (o && o.ring) { g.fillStyle = '#9ed9c6'; g.beginPath(); g.arc(64, 120, 30, 0, TAU); g.fill(); }
  ROOM.phoneTex.needsUpdate = true;
}
function setLED(on) { ROOM.ledOn = on; }
function updateRoom(dt, t) {
  if (ROOM.curtainU) ROOM.curtainU.uTime.value = t;
  if (ROOM.window) ROOM.window.mat.uniforms.uTime.value = t;
  if (ROOM.mirror) ROOM.mirror.mat.uniforms.uTime.value = t;
  var tgt = ROOM.ledOn ? 1 : 0; ROOM.ledAmt = damp(ROOM.ledAmt || 0, tgt, 6, dt);
  if (ROOM.ledGlow) { ROOM.mats.ledGlow.opacity = ROOM.ledAmt * (0.55 + 0.05 * Math.sin(t * 50)); ROOM.ledLight.intensity = ROOM.ledAmt * 2.2; }
  for (var i = 0; i < ROOM.upd.length; i++) ROOM.upd[i](dt, t);
}
