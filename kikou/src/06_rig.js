// ---- humanoid rig: a tiny hierarchical puppet with procedural poses -----------------
// facing = +z (local). left side = +x.
var RG = null, MATC = {};
function lamb(col) { return MATC[col] || (MATC[col] = new THREE.MeshLambertMaterial({ color: col })); }
function rigGeo() {
  if (RG) return RG;
  var g = {};
  g.torso = new THREE.CylinderGeometry(0.2, 0.165, 0.5, 9); g.torso.translate(0, 0.27, 0); g.torso.scale(1, 1, 0.72);
  g.pelvis = new THREE.CylinderGeometry(0.17, 0.16, 0.2, 9); g.pelvis.translate(0, -0.03, 0); g.pelvis.scale(1, 1, 0.75);
  g.skirt = new THREE.CylinderGeometry(0.17, 0.3, 0.44, 10); g.skirt.translate(0, -0.2, 0); g.skirt.scale(1, 1, 0.85);
  g.head = new THREE.SphereGeometry(0.24, 16, 12);
  g.cap = new THREE.SphereGeometry(0.212, 14, 8, 0, TAU, 0, PI * 0.45);
  g.ball = new THREE.SphereGeometry(1, 10, 8);
  g.box = new THREE.BoxGeometry(1, 1, 1);
  g.cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  g.cone = new THREE.CylinderGeometry(0.04, 1, 1, 10);
  g.upper = new THREE.CylinderGeometry(0.06, 0.052, 0.3, 7); g.upper.translate(0, -0.15, 0);
  g.fore = new THREE.LatheGeometry([new THREE.Vector2(0.001, 0), new THREE.Vector2(0.05, 0), new THREE.Vector2(0.044, -0.24), new THREE.Vector2(0.062, -0.29), new THREE.Vector2(0.055, -0.345), new THREE.Vector2(0.001, -0.37)].reverse(), 7);
  g.thigh = new THREE.CylinderGeometry(0.088, 0.07, 0.42, 7); g.thigh.translate(0, -0.21, 0);
  g.shin = new THREE.CylinderGeometry(0.066, 0.052, 0.4, 7); g.shin.translate(0, -0.2, 0);
  g.foot = new THREE.BoxGeometry(0.12, 0.08, 0.26); g.foot.translate(0, -0.42, 0.06);
  g.blob = new THREE.PlaneGeometry(1.1, 1.1); g.blob.rotateX(-PI / 2);
  RG = g; return g;
}
var POSE_KEYS = ['hy', 'hz', 'hx', 'hrx', 'hry', 'hrz', 'spx', 'spy', 'spz', 'hdx', 'hdy', 'hdz', 'aLx', 'aLy', 'aLz', 'eL', 'aRx', 'aRy', 'aRz', 'eR', 'lLx', 'lLz', 'kL', 'lRx', 'lRz', 'kR'];
function newPose() { var p = {}; for (var i = 0; i < POSE_KEYS.length; i++) p[POSE_KEYS[i]] = 0; p.aLz = p.aRz = 0.14; return p; }
function resetPose(p) { for (var i = 0; i < POSE_KEYS.length; i++) p[POSE_KEYS[i]] = 0; p.aLz = p.aRz = 0.14; }

var SKINS = ['#f6d3b3', '#eec39a', '#d9a577', '#fbe0c8'];
function makeRig(o) {
  o = o || {}; var G = rigGeo(), R = { o: o };
  var skin = o.skin || SKINS[0], skinHex = parseInt(skin.slice(1), 16);
  var mShirt = lamb(o.shirt == null ? 0xffffff : o.shirt), mPants = lamb(o.pants == null ? 0x2b3a55 : o.pants), mShoe = lamb(o.shoes == null ? 0x222222 : o.shoes), mSkin = lamb(skinHex), mHair = lamb(o.hair == null ? 0x1e1a18 : o.hair);
  var sleeve = o.sleeve === 'short' ? mSkin : mShirt, legM = o.shorts ? mSkin : mPants;
  var cast = !!o.cast;
  function mesh(geo, mat, parent, x, y, z) { var m = new THREE.Mesh(geo, mat); if (x != null) m.position.set(x, y, z); m.castShadow = cast; parent.add(m); return m; }
  R.root = new THREE.Group();
  R.hips = new THREE.Group(); R.hips.rotation.order = 'YXZ'; R.root.add(R.hips);
  mesh(G.pelvis, o.skirt ? mShirt : mPants, R.hips);
  if (o.skirt) mesh(G.skirt, lamb(o.skirtCol == null ? o.pants : o.skirtCol), R.hips);
  R.spine = new THREE.Group(); R.hips.add(R.spine);
  var torso = mesh(G.torso, mShirt, R.spine); if (o.fat) torso.scale.set(o.fat, 1, o.fat * 1.1);
  if (o.tie != null) { var tie = mesh(G.box, lamb(o.tie), R.spine, 0, 0.36, 0.142); tie.scale.set(0.05, 0.26, 0.02); }
  if (o.jacket != null) { var jk = mesh(G.torso, lamb(o.jacket), R.spine); jk.scale.set(1.08, 1.0, 1.06); jk.position.z = -0.012; var sh = mesh(G.box, mShirt, R.spine, 0, 0.36, 0.13); sh.scale.set(0.13, 0.3, 0.03); }
  if (o.apron != null) { var ap = mesh(G.box, lamb(o.apron), R.spine, 0, 0.2, 0.135); ap.scale.set(0.3, 0.42, 0.03); }
  if (o.bag != null) { var bg = mesh(G.box, lamb(o.bag), R.spine, 0, 0.26, -0.2); bg.scale.set(0.3, 0.36, 0.14); }
  R.neck = new THREE.Group(); R.neck.position.y = 0.52; R.spine.add(R.neck);
  R.headMat = new THREE.MeshLambertMaterial({ map: faceTex(skin, o.face || 0, 'neutral') });
  R.head = mesh(G.head, R.headMat, R.neck, 0, 0.21, 0);
  R.hatSlot = new THREE.Group(); R.hatSlot.position.y = 0.21; R.hatSlot.scale.setScalar(1.2); R.neck.add(R.hatSlot);
  R.hairG = new THREE.Group(); R.hairG.position.y = 0.21; R.hairG.scale.setScalar(1.2); R.neck.add(R.hairG);
  var hs = o.hairStyle || 0, hm, cap;
  function capMesh(tilt) { cap = mesh(G.cap, mHair, R.hairG); cap.rotation.x = (tilt == null ? -0.35 : tilt) - 0.22; return cap; }
  if (hs === 0) capMesh();
  else if (hs === 1) { capMesh(-0.3); hm = mesh(G.cyl, mHair, R.hairG, 0, -0.1, -0.1); hm.scale.set(0.19, 0.34, 0.12); }
  else if (hs === 2) { capMesh(); hm = mesh(G.ball, mHair, R.hairG, 0, 0.22, -0.06); hm.scale.set(0.09, 0.09, 0.09); }
  else if (hs === 3) { hm = mesh(G.cyl, mHair, R.hairG, 0, -0.02, -0.03); hm.scale.set(0.205, 0.09, 0.2); }
  else if (hs === 4) { hm = mesh(G.ball, mHair, R.hairG, 0, 0.07, -0.04); hm.scale.set(0.25, 0.21, 0.24); }
  else if (hs === 5) { capMesh(-0.15); cap.material = lamb(o.capCol == null ? 0xe5533c : o.capCol); hm = mesh(G.box, cap.material, R.hairG, 0, 0.09, 0.2); hm.scale.set(0.24, 0.025, 0.2); }
  else if (hs === 6) { capMesh(); hm = mesh(G.ball, mHair, R.hairG, 0.21, 0.0, -0.04); hm.scale.set(0.07, 0.1, 0.07); hm = mesh(G.ball, mHair, R.hairG, -0.21, 0.0, -0.04); hm.scale.set(0.07, 0.1, 0.07); }
  else if (hs === 7) { // police cap
    capMesh(-0.3); var pc = lamb(0x1d2f55); hm = mesh(G.cyl, pc, R.hairG, 0, 0.17, 0); hm.scale.set(0.215, 0.09, 0.215); hm = mesh(G.box, lamb(0x111111), R.hairG, 0, 0.13, 0.19); hm.scale.set(0.26, 0.02, 0.16); hm = mesh(G.ball, lamb(0xe8c75a), R.hairG, 0, 0.17, 0.215); hm.scale.set(0.035, 0.035, 0.012);
  } else if (hs === 8) { capMesh(-0.3); hm = mesh(G.ball, mHair, R.hairG, 0, 0.02, -0.25); hm.scale.set(0.07, 0.16, 0.07); hm.rotation.x = 0.5; }
  // arms
  function arm(side) {
    var sh = new THREE.Group(); sh.position.set(side * 0.255, 0.45, 0); R.spine.add(sh);
    mesh(G.upper, sleeve, sh);
    var elb = new THREE.Group(); elb.position.y = -0.3; sh.add(elb);
    mesh(G.fore, o.sleeve === 'long' ? mShirt : mSkin, elb);
    if (o.sleeve === 'long') { var hd = mesh(G.ball, mSkin, elb, 0, -0.31, 0); hd.scale.set(0.058, 0.066, 0.058); }
    var hand = new THREE.Group(); hand.position.y = -0.33; elb.add(hand);
    return { sh: sh, el: elb, hand: hand };
  }
  R.aL = arm(1); R.aR = arm(-1);
  function leg(side) {
    var hp = new THREE.Group(); hp.position.set(side * 0.1, -0.04, 0); R.hips.add(hp);
    mesh(G.thigh, legM, hp);
    var kn = new THREE.Group(); kn.position.y = -0.42; hp.add(kn);
    mesh(G.shin, (o.shorts || o.skirt) ? mSkin : mPants, kn); mesh(G.foot, mShoe, kn);
    return { hp: hp, kn: kn };
  }
  R.lL = leg(1); R.lR = leg(-1);
  // props
  R.phone = mesh(G.box, lamb(0x15171c), R.aR.hand, 0, -0.03, 0.03); R.phone.scale.set(0.075, 0.15, 0.015); R.phone.visible = false;
  if (o.cane) { var cn = mesh(G.cyl, lamb(0x6a4a2a), R.aR.hand, 0, -0.3, 0.02); cn.scale.set(0.014, 0.75, 0.014); }
  R.blob = new THREE.Mesh(G.blob, RIG_BLOB || (RIG_BLOB = new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false })));
  R.blob.position.y = 0.03; R.blob.renderOrder = 2; R.root.add(R.blob);
  R.scale = o.scale || 1; R.root.scale.setScalar(R.scale);
  R.pose = newPose(); R.cur = newPose(); R.face = 'neutral'; R.t = Math.random() * 10; R.snap = true;
  R.skin = skin; R.faceStyle = o.face || 0;
  return R;
}
var RIG_BLOB = null;
function rigFace(R, expr) { if (R.face === expr) return; R.face = expr; R.headMat.map = faceTex(R.skin, R.faceStyle, expr); }
function rigApply(R, dt, rate) {
  var c = R.cur, p = R.pose, k = R.snap ? 1 : 1 - Math.exp(-(rate || 14) * dt), i, key; R.snap = false;
  for (i = 0; i < POSE_KEYS.length; i++) { key = POSE_KEYS[i]; c[key] += (p[key] - c[key]) * k; }
  R.hips.position.set(c.hx, 0.88 + c.hy, c.hz); R.hips.rotation.set(c.hrx, c.hry, c.hrz);
  R.spine.rotation.set(c.spx, c.spy, c.spz); R.neck.rotation.set(c.hdx, c.hdy, c.hdz);
  R.aL.sh.rotation.set(-c.aLx, c.aLy, c.aLz); R.aL.el.rotation.x = -c.eL;
  R.aR.sh.rotation.set(-c.aRx, -c.aRy, -c.aRz); R.aR.el.rotation.x = -c.eR;
  R.lL.hp.rotation.set(-c.lLx, 0, c.lLz); R.lL.kn.rotation.x = c.kL;
  R.lR.hp.rotation.set(-c.lRx, 0, -c.lRz); R.lR.kn.rotation.x = c.kR;
}

// ---- poses --------------------------------------------------------------------------
// t: seconds on the character's own clock. s: phase for locomotion (advances with distance).
function gait(p, s, amp, knee, arm, elbow) {
  var a = Math.sin(s), c = Math.cos(s);
  p.lLx = a * amp; p.lRx = -a * amp; p.kL = Math.max(0, c) * knee + 0.05; p.kR = Math.max(0, -c) * knee + 0.05;
  p.aLx = -a * arm; p.aRx = a * arm; p.eL = p.eR = elbow; p.spy = a * 0.08; p.hy = Math.cos(s * 2) * 0.025 * amp;
}
var ANIM = {
  idle: function (p, t) { p.spx = Math.sin(t * 1.8) * 0.02; p.eL = p.eR = 0.12; p.hdy = Math.sin(t * 0.5) * 0.12; },
  walk: function (p, t, s) { gait(p, s, 0.52, 0.8, 0.45, 0.25); },
  oldwalk: function (p, t, s) { gait(p, s, 0.3, 0.45, 0.15, 0.3); p.spx = 0.3; p.hdx = -0.2; p.aRx = 0.5; p.eR = 0.5; },
  run: function (p, t, s) { gait(p, s, 0.95, 1.5, 0.95, 1.35); p.hrx = 0.2; p.hy -= 0.03; },
  air: function (p, t) { p.aLz = p.aRz = 1.9 + Math.sin(t * 20) * 0.2; p.lLx = 0.7; p.kL = 1.2; p.lRx = -0.3; p.kR = 0.7; p.spx = -0.1; },
  crawl: function (p, t, s) {
    var a = Math.sin(s), c = Math.cos(s);
    p.hrx = 1.42; p.hy = -0.69; p.hry = a * 0.14; p.hdx = -1.0; p.spz = a * 0.1;
    p.aLx = 2.5 + a * 0.5; p.aRx = 2.5 - a * 0.5; p.aLz = 0.55; p.aRz = 0.55; p.eL = 1.0 - a * 0.6; p.eR = 1.0 + a * 0.6;
    p.lLx = 0.15 + Math.max(0, -a) * 0.5; p.lRx = 0.15 + Math.max(0, a) * 0.5; p.lLz = 0.3 + Math.max(0, -a) * 0.4; p.lRz = 0.3 + Math.max(0, a) * 0.4; p.kL = Math.max(0, -a) * 1.2; p.kR = Math.max(0, a) * 1.2;
  },
  swim: function (p, t, s) {
    ANIM.crawl(p, t, t * 7); p.hy = -0.55; p.aLx = 1.6 + Math.sin(t * 7) * 1.5; p.aRx = 1.6 - Math.sin(t * 7) * 1.5; p.eL = p.eR = 0.2; p.kL = Math.max(0, Math.sin(t * 16)) * 0.8; p.kR = Math.max(0, -Math.sin(t * 16)) * 0.8; p.lLz = p.lRz = 0.1;
  },
  spin: function (p, t) { p.aLz = p.aRz = 1.5; p.lRx = 0.5; p.kR = 1.5; p.lRz = 0.5; p.hdz = 0.2; p.hy = Math.sin(t * 8) * 0.03; p.spx = -0.08; },
  dogeza: function (p, t) {
    var b = Math.max(0, Math.sin(t * 9)) * 0.28;
    p.hy = -0.6; p.hz = -0.1; p.hrx = 1.3 - b; p.lLx = p.lRx = 2.42 - b; p.kL = p.kR = 2.55; p.lLz = p.lRz = 0.12;
    p.aLx = p.aRx = 2.5; p.aLz = p.aRz = 0.3; p.eL = p.eR = 0.5; p.hdx = 0.3 - b;
  },
  tpose: function (p, t) { p.aLz = p.aRz = PI / 2; p.hy = 0.04; },
  bridge: function (p, t, s) {
    var a = Math.sin(s);
    p.hry = PI; p.hrx = -1.32; p.hy = -0.3 + Math.cos(s * 2) * 0.02; p.hdx = -1.15;
    p.aLx = -1.45 + a * 0.35; p.aRx = -1.45 - a * 0.35; p.aLz = p.aRz = 0.25; p.eL = Math.max(0, -a) * 0.5; p.eR = Math.max(0, a) * 0.5;
    p.lLx = 0.15 - a * 0.35; p.lRx = 0.15 + a * 0.35; p.kL = 1.42 - a * 0.3; p.kR = 1.42 + a * 0.3; p.lLz = p.lRz = 0.22;
  },
  hop: function (p, t) {
    var a = Math.sin(t * 7.5), c = Math.cos(t * 7.5);
    p.hx = a * 0.85; p.hy = -0.16 + Math.abs(c) * 0.2; p.hrz = -c * 0.22; p.spx = 0.3;
    p.lLz = 0.3 + Math.max(0, c) * 0.5; p.lRz = 0.3 + Math.max(0, -c) * 0.5; p.kL = 0.7; p.kR = 0.7; p.lLx = p.lRx = 0.45;
    p.aLz = 0.9 + c * 0.5; p.aRz = 0.9 - c * 0.5; p.eL = p.eR = 0.9;
  },
  dive: function (p, t) { p.hrx = 1.5; p.hy = -0.66; p.aLx = p.aRx = 3.0; p.aLz = p.aRz = 0.12; p.hdx = -1.0; p.lLx = 0.1; p.lRx = 0.02; p.kL = 0.2 + Math.sin(t * 25) * 0.15; p.kR = 0.2 - Math.sin(t * 25) * 0.15; },
  dead: function (p, t) {
    var tw = (t % 2.4) < 0.18 ? 0.35 : 0;
    p.hrx = -1.52; p.hy = -0.74; p.aLz = 1.25; p.aRz = 0.9; p.eR = 0.5; p.lLz = 0.32; p.lRz = 0.2; p.kR = tw; p.lRx = tw * 0.6; p.hdy = 0.5; p.hdx = -0.1;
  },
  ninja: function (p, t, s) { gait(p, s, 1.0, 1.6, 0, 0.1); p.hrx = 0.62; p.hdx = -0.5; p.aLx = p.aRx = -1.25; p.aLz = p.aRz = 0.3; p.hy -= 0.06; },
  moon: function (p, t, s) {
    var a = Math.sin(s), c = Math.cos(s);
    p.lLx = a * 0.42; p.lRx = -a * 0.42; p.kL = Math.max(0, -c) * 0.75; p.kR = Math.max(0, c) * 0.75; p.hy = -0.03;
    p.aLx = a * 0.25; p.aRx = -a * 0.25; p.eL = p.eR = 0.5; p.hdx = 0.25; p.spx = 0.06; p.hry = a * 0.12; p.aLz = p.aRz = 0.2;
  },
  laugh: function (p, t) {
    var s = Math.sin(t * 17);
    p.lLz = p.lRz = 0.34; p.aLz = p.aRz = 0.95; p.aLx = p.aRx = -0.2; p.eL = p.eR = 2.1; p.aLy = p.aRy = -1.1;
    p.hrx = -0.22; p.spx = -0.1 + s * 0.035; p.hdx = -0.45 + s * 0.05; p.hy = s * 0.012;
  },
  worm: function (p, t) {
    var a = (Math.sin(t * 4.2) + 1) / 2; // 0 flat .. 1 arched
    p.hrx = 1.45 - a * 0.75; p.hy = -0.7 + a * 0.52; p.spx = a * 1.25; p.hdx = -0.9 + a * 0.5; p.hz = -a * 0.2;
    p.aLx = p.aRx = 2.7 - a * 1.6; p.aLz = p.aRz = 0.15; p.lLx = p.lRx = a * 1.45; p.kL = p.kR = 0.05;
  },
  fly: function (p, t) { var s = Math.sin(t * 15); p.hrx = 0.55; p.aLz = p.aRz = 1.45 + s * 0.85; p.eL = p.eR = 0.3 - s * 0.2; p.lLx = -0.35; p.lRx = -0.2; p.kL = 0.3; p.kR = 0.5; p.hdx = -0.45; },
  dance: function (p, t) {
    var k = Math.floor(t / 3.6) % 3, b = t * 8.4, s = Math.sin(b), c = Math.cos(b);
    if (k === 0) { // pumping
      p.aLx = 2.7 + s * 0.4; p.aRx = 2.7 - s * 0.4; p.eL = 0.6 + s * 0.6; p.eR = 0.6 - s * 0.6; p.aLz = p.aRz = 0.3;
      p.hrz = s * 0.2; p.hx = s * 0.1; p.hy = -0.08 + Math.abs(c) * 0.08; p.kL = p.kR = 0.5; p.lLx = p.lRx = 0.25; p.hdz = -s * 0.25; p.spz = -s * 0.15;
    } else if (k === 1) { // sideways wave + knee lifts
      p.aLz = 1.4 + s * 0.5; p.aRz = 1.4 - s * 0.5; p.eL = 1.2 + c * 0.6; p.eR = 1.2 - c * 0.6; p.aLx = p.aRx = 0.3;
      p.lLx = Math.max(0, s) * 1.3; p.kL = Math.max(0, s) * 1.6; p.lRx = Math.max(0, -s) * 1.3; p.kR = Math.max(0, -s) * 1.6; p.hy = Math.abs(s) * 0.06; p.hry = s * 0.4; p.hdy = -s * 0.4;
    } else { // wiggle
      p.spz = Math.sin(b * 0.5) * 0.45; p.hrz = -Math.sin(b * 0.5) * 0.35; p.hx = Math.sin(b * 0.5) * 0.16; p.aLx = p.aRx = 3.0; p.aLz = 0.35 + s * 0.3; p.aRz = 0.35 - s * 0.3; p.eL = p.eR = 0.5 + c * 0.4;
      p.kL = p.kR = 0.6 + c * 0.3; p.lLx = p.lRx = 0.3 + c * 0.15; p.hy = -0.1; p.hdz = Math.sin(b * 0.5) * 0.3;
    }
  },
  shout: function (p, t) { var s = Math.sin(t * 30) * 0.03; p.hrx = -0.2; p.spx = -0.22 + s; p.hdx = -0.42; p.aLx = p.aRx = 1.5; p.aLz = p.aRz = 0.75; p.eL = p.eR = 2.05; p.aLy = p.aRy = -0.6; p.lLz = p.lRz = 0.25; p.kL = p.kR = 0.2; p.lLx = p.lRx = 0.1; },
  worship: function (p, t) { var b = (Math.sin(t * 6) + 1) / 2; p.spx = 0.25 + b * 0.75; p.hrx = 0.1 + b * 0.25; p.hdx = 0.2; p.aLx = p.aRx = 1.25; p.aLz = p.aRz = -0.3; p.eL = p.eR = 1.5; p.kL = p.kR = 0.15 + b * 0.2; p.lLx = p.lRx = 0.08 + b * 0.1; },
  bell: function (p, t) { var s = Math.sin(t * 16); p.aLx = 2.5 + s * 0.35; p.aRx = 2.5 + s * 0.35; p.aLz = p.aRz = -0.12; p.eL = p.eR = 0.5 - s * 0.4; p.hy = -0.05 + s * 0.05; p.kL = p.kR = 0.3 - s * 0.2; p.lLx = p.lRx = 0.15; p.hdx = -0.5; p.spz = s * 0.06; },
  sit: function (p, t) { p.hy = -0.38; p.lLx = p.lRx = 1.45; p.kL = p.kR = 1.4; p.aLx = p.aRx = 1.0; p.aLz = p.aRz = 0.45; p.eL = p.eR = 0.9; },
  swingpose: function (p, t, s) { // s = swing angle
    p.hy = 0; p.lLx = p.lRx = 0.2 + s * 0.2; p.kL = p.kR = 0.15 + Math.max(0, -s) * 1.2; p.aLx = p.aRx = 2.2; p.aLz = p.aRz = 0.5; p.eL = p.eR = 0.4; p.hrx = -s * 0.35; p.hdx = -0.2;
  },
  hide: function (p, t) { p.hy = -0.5; p.lLx = p.lRx = 2.0; p.kL = p.kR = 2.5; p.aLx = p.aRx = 0.9; p.eL = p.eR = 2.2; p.spx = 0.4; p.hdx = 0.3; },
  popout: function (p, t) { p.aLz = p.aRz = 2.5; p.eL = p.eR = 0.2; p.hdx = -0.3; p.spx = -0.15; p.hy = 0.0; p.lLx = p.lRx = 0.4; p.kL = p.kR = 0.8; },
  surf: function (p, t) { p.hy = -0.14; p.lLz = p.lRz = 0.35; p.kL = p.kR = 0.55; p.lLx = p.lRx = 0.3; p.aLz = 1.5 + Math.sin(t * 5) * 0.25; p.aRz = 1.5 - Math.sin(t * 5) * 0.25; p.hrz = Math.sin(t * 5) * 0.1; p.hry = 0.9; p.hdy = -0.9; },
  tumble: function (p, t) { p.hrx = t * 11; p.hy = -0.45; p.lLx = p.lRx = 1.6; p.kL = p.kR = 2.0; p.aLx = p.aRx = 1.0; p.eL = p.eR = 1.8; p.spx = 0.5; },
  dizzy: function (p, t) { p.hrz = Math.sin(t * 3.3) * 0.28; p.hx = Math.sin(t * 3.3) * 0.2; p.hrx = Math.cos(t * 2.7) * 0.18; p.aLz = 0.5 + Math.sin(t * 5) * 0.3; p.aRz = 0.5 - Math.sin(t * 5) * 0.3; p.kL = p.kR = 0.35; p.lLx = p.lRx = 0.18; p.hdz = Math.sin(t * 4) * 0.4; },
  getup: function (p, t) { p.hy = -0.45; p.hrx = 0.7; p.kL = 1.9; p.lLx = 1.6; p.kR = 2.3; p.lRx = 0.6; p.aLx = p.aRx = 0.9; p.eL = p.eR = 0.4; },
  wearcone: function (p, t) { p.aLx = p.aRx = 2.9; p.aLz = p.aRz = -0.1; p.eL = p.eR = 1.0; p.hdx = -0.1; },
  // --- NPC reactions ---
  stare: function (p, t) { p.aRx = 1.1; p.eR = 2.3; p.aRz = -0.2; p.aLx = 0.5; p.eL = 1.5; p.aLz = -0.3; p.hdz = 0.15; p.spx = 0.05; p.hrz = 0.05; },
  film: function (p, t) { p.aRx = 1.5; p.eR = 0.75; p.aRz = -0.1; p.aLx = 1.45; p.eL = 0.9; p.aLz = -0.2; p.hdx = 0.05; p.hy = Math.sin(t * 2) * 0.01; },
  nlaugh: function (p, t) { var s = Math.sin(t * 18); p.spx = 0.32 + s * 0.05; p.aLx = 0.7; p.eL = 1.7; p.aLz = -0.3; p.aRx = 1.4; p.eR = 0.3; p.aRz = 0.1; p.hdx = -0.2 + s * 0.06; p.hy = s * 0.012; p.kL = p.kR = 0.2; p.lLx = p.lRx = 0.1; },
  flee: function (p, t, s) { gait(p, s, 1.0, 1.5, 0, 0); p.hrx = 0.25; p.aLx = p.aRx = 0.3; p.aLz = 2.5 + Math.sin(t * 22) * 0.35; p.aRz = 2.5 - Math.sin(t * 22) * 0.35; p.eL = p.eR = 0.4; },
  scold: function (p, t) { var s = Math.sin(t * 13); p.aRx = 1.45 + s * 0.18; p.eR = 0.15; p.aRz = 0.0; p.aLz = 0.8; p.eL = 1.9; p.aLy = -1.0; p.spx = 0.14; p.hdx = 0.05 + s * 0.04; },
  clap: function (p, t) { var s = Math.sin(t * 20); p.aLx = p.aRx = 1.25; p.eL = p.eR = 1.2; p.aLz = -0.12 + Math.max(0, s) * 0.3; p.aRz = -0.12 + Math.max(0, s) * 0.3; p.hy = Math.abs(Math.sin(t * 6)) * 0.03; },
  worry: function (p, t) { p.spx = 0.35; p.hdx = 0.25; p.aLx = p.aRx = 1.2; p.eL = p.eR = 2.0; p.aLz = p.aRz = -0.2; p.kL = p.kR = 0.3; p.lLx = p.lRx = 0.15; p.hx = Math.sin(t * 3) * 0.03; },
  call: function (p, t) { p.aRx = 0.55; p.eR = 2.55; p.aRz = 0.35; p.aRy = 0.3; p.hdz = -0.12; p.aLx = 0.3; p.eL = 0.6; p.hdy = Math.sin(t * 1.5) * 0.3; },
  cower: function (p, t) { var s = Math.sin(t * 30) * 0.015; p.hy = -0.42 + s; p.lLx = p.lRx = 1.9; p.kL = p.kR = 2.3; p.spx = 0.5; p.aLx = p.aRx = 2.6; p.eL = p.eR = 2.0; p.aLz = p.aRz = 0.3; p.hdx = 0.4; },
  whistle: function (p, t) { p.aRx = 1.3; p.eR = 2.4; p.aRz = -0.25; p.aLx = 1.5; p.eL = 0.1; p.aLz = 0.0; p.hrx = 0.1; },
  salute: function (p, t) { p.aRz = 1.35; p.eR = 2.3; p.aRx = 0.2; p.aRy = -0.4; },
  grab: function (p, t) { p.aLx = p.aRx = 1.4; p.eL = p.eR = 0.3; p.aLz = p.aRz = -0.1; p.hrx = 0.15; },
  bow: function (p, t) { p.spx = 0.9; p.hrx = 0.2; p.hdx = 0.3; p.aLz = p.aRz = 0.1; },
  peck: function (p, t) { p.spx = 0.6; p.hdx = 0.5; }
};
function animPose(R, name, t, s) { resetPose(R.pose); (ANIM[name] || ANIM.idle)(R.pose, t, s || 0); }

// ---- hats (player cosmetics; some NPC use) --------------------------------------------
var HATS = {
  none: { name: 'なし', mult: 1.0 },
  cone: { name: 'カラーコーン', mult: 1.2 },
  bag: { name: '紙袋', mult: 1.15 },
  afro: { name: 'アフロ', mult: 1.15 },
  tono: { name: 'ちょんまげ', mult: 1.25 },
  hato: { name: 'ハトの頭', mult: 1.35 }
};
function setHat(R, id) {
  var s = R.hatSlot, G = rigGeo(), m; while (s.children.length) s.remove(s.children[0]);
  R.hairG.visible = !(id === 'bag' || id === 'afro' || id === 'hato' || id === 'tono');
  R.head.visible = id !== 'hato';
  function add(geo, col, x, y, z, sx, sy, sz) { m = new THREE.Mesh(geo, lamb(col)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; s.add(m); return m; }
  if (id === 'cone') { add(G.cone, 0xf2662a, 0, 0.36, 0, 0.26, 0.62, 0.26); add(G.box, 0xf2662a, 0, 0.06, 0, 0.5, 0.03, 0.5); add(G.cyl, 0xffffff, 0, 0.36, 0, 0.142, 0.1, 0.142); }
  else if (id === 'bag') { add(G.box, 0xc9a26a, 0, 0.04, 0, 0.46, 0.56, 0.44); add(G.box, 0x1b1b1f, 0.085, 0.03, 0.222, 0.07, 0.07, 0.01); add(G.box, 0x1b1b1f, -0.085, 0.03, 0.222, 0.07, 0.07, 0.01); add(G.box, 0xb08a55, 0, 0.3, 0, 0.47, 0.03, 0.45); }
  else if (id === 'afro') { add(G.ball, 0x1e1a18, 0, 0.1, -0.05, 0.36, 0.33, 0.35); }
  else if (id === 'tono') { add(G.cap, 0x1e1a18, 0, 0, 0, 1.02, 0.5, 1.02).position.y = 0.0; m.scale.set(1.02, 0.5, 1.02); add(G.ball, 0x1e1a18, 0, 0.0, -0.05, 0.215, 0.12, 0.2).position.y = -0.02; add(G.cyl, 0x1e1a18, 0, 0.23, 0.02, 0.035, 0.2, 0.035).rotation.x = 1.25; add(G.ball, 0x1e1a18, 0, 0.2, -0.1, 0.05, 0.05, 0.05); }
  else if (id === 'hato') { add(G.ball, 0x8f9aa8, 0, 0.02, 0, 0.23, 0.25, 0.23); add(G.cone, 0xe9a23a, 0, 0.0, 0.3, 0.07, 0.2, 0.07).rotation.x = PI / 2; add(G.ball, 0xf08a1c, 0.12, 0.08, 0.17, 0.05, 0.05, 0.03); add(G.ball, 0xf08a1c, -0.12, 0.08, 0.17, 0.05, 0.05, 0.03); add(G.ball, 0x111111, 0.125, 0.08, 0.19, 0.022, 0.022, 0.02); add(G.ball, 0x111111, -0.125, 0.08, 0.19, 0.022, 0.022, 0.02); add(G.cyl, 0x4e9a7a, 0, -0.17, 0, 0.17, 0.1, 0.17); }
  R.hat = id;
}
