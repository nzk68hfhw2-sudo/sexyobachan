// ---- player ----------------------------------------------------------------------------
var PL = null;
var P_R = 0.34, P_H = 1.7, GRAV = 23, JUMP_V = 8.9, RUN_SPD = 6.2;
var _pp = { x: 0, z: 0 };

function initPlayer() {
  var rig = makeRig({ shirt: 0xffffff, tie: 0xd8322a, pants: 0x2b3a55, shoes: 0x1d1d1d, hair: 0x1e1a18, hairStyle: 0, face: 0, sleeve: 'long', cast: true });
  RENDER.scene.add(rig.root);
  PL = {
    rig: rig, x: 0, y: 0, z: 9.5, vx: 0, vy: 0, vz: 0, yaw: PI, camYaw: PI, camPitch: 0.3, camDist: 5.6, camX: 0, camY: 3, camZ: 14,
    onGround: true, act: null, actT: 0, ctx: null, ctxIt: null, kik: null, script: null, stun: 0, stunAnim: null,
    hat: 'none', item: null, speed: 0, ph: 0, t: 0, spinA: 0, spinT: 0, hidden: false, zone: 'plaza', water: null, waterT: 0,
    cart: null, cartSpd: 0, cartDist: 0, ride: null, surfT: 0, tiltX: 0, airT: 0, bridgeDist: 0, crawlZ0: null, fallY: 0, bathOn: false
  };
  // leek prop in the right hand
  var G = rigGeo(), lk = new THREE.Group();
  var w = new THREE.Mesh(G.cyl, lamb(0xf4f4e6)); w.scale.set(0.03, 0.55, 0.03); w.position.y = 0.2; lk.add(w);
  var gr = new THREE.Mesh(G.cyl, lamb(0x4d9c3a)); gr.scale.set(0.04, 0.4, 0.04); gr.position.y = 0.66; lk.add(gr);
  var g2 = new THREE.Mesh(G.cyl, lamb(0x5aae45)); g2.scale.set(0.03, 0.3, 0.03); g2.position.set(0.05, 0.7, 0); g2.rotation.z = -0.3; lk.add(g2);
  lk.rotation.x = PI; lk.visible = false; rig.aR.hand.add(lk); PL.leekMesh = lk;
  setPlayerHat(SAVE.hat || 'none');
}
function setPlayerHat(id) { if (!HATS[id]) id = 'none'; PL.hat = id; setHat(PL.rig, id); }
function resetPlayer(x, z, yaw) {
  PL.x = x; PL.z = z; PL.y = groundAt(x, z, 3); PL.vx = PL.vy = PL.vz = 0; PL.yaw = yaw; PL.camYaw = yaw; PL.camPitch = 0.3;
  PL.act = PL.ctx = PL.kik = PL.script = null; PL.stun = 0; PL.hidden = false; PL.cart = null; PL.cartSpd = 0; PL.ride = null; PL.tiltX = 0; PL.spinA = 0; PL.spinT = 0;
  PL.rig.snap = true; PL.rig.root.visible = true; PL.onGround = true;
  var cd = PL.camDist; PL.camX = x - Math.sin(yaw) * cd; PL.camZ = z - Math.cos(yaw) * cd; PL.camY = PL.y + 3;
}
function stopAct() { if (PL.act && PL.act.kind === 'hold') flushPop(0, true); PL.act = null; PL.spinT = 0; PL.crawlZ0 = null; hudActState(); }
function endCtx(silent) {
  var c = PL.ctx, it = PL.ctxIt; if (!c) return;
  PL.ctx = null; PL.ctxIt = null; PL.hidden = false;
  if (c.id === 'nap') { PL.y = 0.5; PL.vy = 3; }
  if (c.id === 'hide' && !silent) { PL.script = { type: 'popout', t: 0 }; PL.vy = 6.5; SFX.swoosh(); npcStartle(PL.x, PL.z, 6); }
  hudActState();
}
// perform one of the 奇行 from the action bar
function doAct(a) {
  if (GAME.mode !== 'play' || PL.stun > 0 || PL.script || !a || !actUnlocked(a)) return;
  if (PL.cart) leaveCart();
  if (PL.ctx) endCtx(true);
  if (a.kind === 'hold') {
    if (PL.act === a) { stopAct(); return; }
    if (PL.act) stopAct();
    PL.act = a; PL.actT = 0; startCombo(a);
    if (a.id === 'crawl') PL.crawlZ0 = PL.z;
    if (a.id === 'laugh') SFX.laughBig();
    if (a.id === 'fly' && PL.onGround) { PL.vy = 6; PL.onGround = false; SFX.wing(); }
    if (a.id === 'dead') SFX.thump();
  } else {
    if (PL.act && PL.act.kind === 'inst') return;
    if (PL.act) stopAct();
    PL.act = a; PL.actT = 0; startCombo(a);
    if (a.id === 'shout') { SFX.shout(PL.hat === 'hato'); fxRing(PL.x, PL.y + 0.1, PL.z, 0xffe066, 9); fxRing(PL.x, PL.y + 1.2, PL.z, 0xffffff, 6); scarePigeons(PL.x, PL.z, 11, true); camShake(0.25); if (KIK) after(0.05, function () { payInstant(a); if (npcWitness(a, 0).n > 0) zukan('first'); }); }
    if (a.id === 'dive') { var sp = 9.5; PL.vx = Math.sin(PL.yaw) * sp; PL.vz = Math.cos(PL.yaw) * sp; if (PL.onGround) { PL.vy = 3.6; PL.onGround = false; } SFX.swoosh(); after(0.05, function () { payInstant(a); }); }
  }
  hudActState();
}
function startCtx(def, it) {
  if (PL.act) stopAct(); if (PL.cart) leaveCart();
  PL.ctx = def; PL.ctxIt = it; PL.vx = PL.vz = PL.vy = 0; KIK.t = 0;
  if (def.id === 'nap') { PL.x = it.x; PL.z = it.z; PL.y = it.y; PL.yaw = it.ry + PI / 2; SFX.thump(); }
  else if (def.id === 'hide') { PL.x = it.x; PL.z = it.z; PL.hidden = true; SFX.can(1.5); SFX.thump(); }
  else { PL.x = it.x; PL.z = it.z; PL.yaw = it.face; }
  if (def.id === 'worship') zukan('vend');
  startCombo(def); hudActState();
}
function stunPlayer(sec, anim) { if (PL.act) stopAct(); if (PL.ctx) endCtx(true); PL.stun = sec; PL.stunAnim = anim || 'tumble'; PL.stunT = 0; hudActState(); }

// ---- context interaction -------------------------------------------------------------------
var NEAR_IT = null;
function findInteract() {
  if (PL.script || PL.stun > 0) return null;
  if (PL.cart) return { type: 'leavecart', label: 'カートから降りる' };
  if (PL.ctx) return { type: 'endctx', label: PL.ctx.id === 'hide' ? '飛び出す！' : 'やめる' };
  var best = null, bd = 1e9, i, d;
  for (i = 0; i < INTERACT.length; i++) {
    var it = INTERACT[i]; d = dist2(PL.x, PL.z, it.x, it.z);
    if (d < it.r * it.r && d < bd && Math.abs(PL.y - (it.gy || 0)) < 1.3) { bd = d; best = it; }
  }
  var p = nearestProp(PL.x, PL.z, 1.7);
  if (p && p.d2 < bd && Math.abs(PL.y - p.p.y) < 1.2) { best = p.p.type === 'cone' ? { type: 'cone', label: 'カラーコーンをかぶる', prop: p.p } : { type: 'cart', label: 'カートに乗る', prop: p.p }; }
  if (best && best.type === 'leek' && PL.item === 'leek') return { type: 'leek', label: 'ネギを戻す' };
  return best;
}
function doInteract() {
  var it = NEAR_IT; if (!it || GAME.mode !== 'play') return;
  if (it.type === 'endctx') return endCtx();
  if (it.type === 'leavecart') return leaveCart(true);
  if (!PL.onGround && it.type !== 'cart') return;
  if (it.type === 'bench') startCtx(XACTS.nap, it);
  else if (it.type === 'trash') startCtx(XACTS.hide, it);
  else if (it.type === 'vend') startCtx(XACTS.worship, it);
  else if (it.type === 'bell') { startCtx(XACTS.bell, it); PL.bellT = 0; }
  else if (it.type === 'leek') { PL.item = PL.item === 'leek' ? null : 'leek'; PL.leekMesh.visible = PL.item === 'leek'; SFX.wear(); if (PL.item) toast('ネギを手に入れた。なぜか誇らしい。'); }
  else if (it.type === 'booth') openHatMenu();
  else if (it.type === 'cone') { removeProp(it.prop, 40); setPlayerHat('cone'); SAVE.hats.cone = 1; SAVE.hat = 'cone'; SFX.wear(); zukan('cone'); stunPlayer(0.5, 'wearcone'); writeSave(); }
  else if (it.type === 'cart') rideCart(it.prop);
  else if (it.type === 'slide') { if (PL.act) stopAct(); PL.script = { type: 'slide', t: 0 }; }
  else if (it.type === 'swing') { if (PL.act) stopAct(); PL.script = { type: 'swing', t: 0, amp: 0.25, ph: 0, loop: 0 }; startCombo(XACTS.swing); }
  hudActState();
}
function rideCart(p) { if (PL.act) stopAct(); if (PL.ctx) endCtx(true); PL.cart = p; p.ridden = true; PL.cartSpd = 0; PL.x = p.x; PL.z = p.z; PL.yaw = p.yaw; PL.y = p.y; SFX.can(1); startCombo(XACTS.cart); hudActState(); }
function leaveCart(hop) {
  var p = PL.cart; if (!p) return; PL.cart = null; p.ridden = false;
  p.vx = Math.sin(PL.yaw) * PL.cartSpd; p.vz = Math.cos(PL.yaw) * PL.cartSpd; p.yaw = PL.yaw;
  if (hop) { PL.vy = 6; PL.onGround = false; PL.x -= Math.sin(PL.yaw) * 0.7; PL.z -= Math.cos(PL.yaw) * 0.7; }
  PL.cartSpd = 0; hudActState();
}

// ---- main update ------------------------------------------------------------------------------
function updatePlayer(dt) {
  var p = PL, mv = readMove(), i;
  p.t += dt; p.kik = null; p.rig.root.visible = true;
  // camera look
  var sens = 0.0042 * SAVE.settings.sens;
  p.camYaw -= INPUT.lookDX * sens; p.camPitch = clamp(p.camPitch + INPUT.lookDY * sens * (SAVE.settings.invertY ? -1 : 1), -0.35, 1.25);
  INPUT.lookDX = INPUT.lookDY = 0;
  var K = INPUT.keys; if (K['arrowleft'] && K['shift']) p.camYaw += dt * 2; if (K['arrowright'] && K['shift']) p.camYaw -= dt * 2;
  var fx = Math.sin(p.camYaw), fz = Math.cos(p.camYaw);
  var wx = fx * (-mv.z) + (-fz) * mv.x, wz = fz * (-mv.z) + fx * mv.x, mag = mv.mag;
  var jump = consume('jump'), wantAct = consume('act'), inter = consume('interact');
  if (wantAct) { doAct(ACT_SEL); }
  for (i = 0; i <= 9; i++) if (consume('slot' + i)) { var idx = i === 0 ? 9 : i - 1, lst = unlockedActs(); if (lst[idx]) { selectAct(lst[idx]); doAct(lst[idx]); } }
  if (consume('next')) cycleAct(1); if (consume('prev')) cycleAct(-1);
  NEAR_IT = findInteract();
  if (inter) doInteract();

  var prevY = p.y, anim = 'idle', animS = 0, face = 'smile', a = p.act;

  if (p.script) { updateScript(dt, mv, jump); return finishPlayer(dt); }

  if (p.stun > 0) {
    p.stun -= dt; p.stunT += dt; mag = 0; jump = false; anim = p.stunAnim; animS = 0;
    face = p.stunAnim === 'dizzy' ? 'dizzy' : 'derp';
    p.vx = damp(p.vx, 0, 3, dt); p.vz = damp(p.vz, 0, 3, dt);
    if (p.stun <= 0 && p.stunAnim === 'tumble') { p.stun = 0.35; p.stunAnim = 'getup'; }
  }
  else if (p.ctx) {
    var c = p.ctx; anim = c.anim; face = c.id === 'nap' ? 'dead' : c.id === 'hide' ? 'neutral' : 'derp';
    if (mag > 0.55 || jump) { endCtx(); }
    else {
      p.kik = c.kps ? c : null; if (c.id === 'hide') p.kik = c;
      if (c.id === 'bell') { p.bellT -= dt; if (p.bellT <= 0) { p.bellT = 0.24; SFX.bell(); GAME.bells++; if (GAME.bells >= 20) zukan('bell'); } }
      p.vx = p.vz = 0; p.vy = 0; p.speed = 0; p.onGround = true; if (c.id === 'nap') p.y = p.ctxIt.y + 0.1;
      p.zone = zoneAt(p.x, p.z, p.y); finishAnim(anim, 0, face, dt); return finishPlayer(dt, true);
    }
    mag = 0; jump = false;
  }
  else if (p.cart) { updateCart(dt, mv, wx, wz, jump); anim = 'surf'; face = 'yell'; if (p.cart && Math.abs(p.cartSpd) > 3) p.kik = XACTS.cart; finishAnim(anim, 0, face, dt); return finishPlayer(dt); }

  // ---- action-specific movement ----
  var spd = RUN_SPD * mag, accel = p.onGround ? 14 : 5, faceMove = true, dirX = wx, dirZ = wz;
  if (p.water === 'fountain') spd *= 0.7;
  if (a && p.stun <= 0) {
    p.actT += dt; face = 'derp'; anim = a.anim;
    if (a.kind === 'hold') {
      p.kik = a;
      if (a.move === 0) {
        if (mag > 0.6 || jump) { stopAct(); a = null; anim = 'idle'; face = 'smile'; }
        else { spd = 0; jump = false; if (a.id === 'dead') face = 'dead'; if (a.id === 'laugh') { face = 'laugh'; if (Math.floor(p.actT / 2.6) !== Math.floor((p.actT - dt) / 2.6)) SFX.laughBig(); } }
      } else {
        spd = a.move * mag; animS = 1;
        if (a.low && jump) { stopAct(); a = null; jump = false; }
        else if (a.id === 'spin') {
          p.spinA += dt * 17; p.spinT += dt; faceMove = false;
          if (p.spinT > 6.5) { stunPlayer(2.6, 'dizzy'); SFX.dizzy(); zukan('dizzy'); popup('目が回った…', 'dim'); a = null; }
          else if (p.spinT > 4.5) face = 'dizzy';
        }
        else if (a.id === 'moon') { faceMove = false; if (mag > 0.1) p.yaw = dampAng(p.yaw, Math.atan2(-wx, -wz), 10, dt); }
        else if (a.id === 'worm') { spd *= 0.4 + 1.6 * Math.max(0, Math.cos(p.t * 4.2)); }
        else if (a.id === 'fly') {
          if (jump) { p.vy = Math.min(p.vy + 6.5, 7.5); p.onGround = false; jump = false; SFX.wing(); }
          if (!p.onGround) { if (p.vy < -2.2) p.vy = damp(p.vy, -2.2, 6, dt); spd = a.move * Math.max(mag, 0.35); if (mag < 0.1) { dirX = Math.sin(p.yaw); dirZ = Math.cos(p.yaw); } }
          if (p.y > 10) zukan('flight');
        }
        else if (a.id === 'bridge') { if (p.zone === 'arcade') { p.bridgeDist += p.speed * dt; if (p.bridgeDist > 40) zukan('yokai'); } }
        else if (a.id === 'crawl') { if (p.crawlZ0 != null && ((p.crawlZ0 < -4.2 && p.z > 4.2) || (p.crawlZ0 > 4.2 && p.z < -4.2))) zukan('soldier'); if (p.water) anim = 'swim'; }
        else if (a.id === 'tpose') { faceMove = mag > 0.1; }
      }
    } else { // instant
      if (a.id === 'shout') { spd *= 0.4; face = 'yell'; }
      if (a.id === 'dive') { spd = -1; face = 'yell'; if (p.onGround) { p.vx = damp(p.vx, 0, 2.2, dt); p.vz = damp(p.vz, 0, 2.2, dt); if (Math.random() < dt * 30) fxDust(p.x, p.y, p.z); } }
      if (p.actT >= a.dur) { p.act = null; a = null; hudActState(); }
    }
  }
  if (!a && p.stun <= 0 && !p.ctx) {
    // automatic "situations"
    if (p.water === 'fountain' && p.onGround) { p.kik = XACTS.bath; p.waterT += dt; if (p.waterT > 10) zukan('bath'); if (!p.bathOn) { p.bathOn = true; startCombo(XACTS.bath); } }
    else p.bathOn = false;
    if (p.ride && p.ride.car && Math.abs(p.ride.car.spd) > 2.5) { p.kik = XACTS.surf; anim = 'surf'; face = 'yell'; p.surfT += dt; if (p.surfT > 5) zukan('surf'); if (!p.surfOn) { p.surfOn = true; startCombo(XACTS.surf); } }
    else { p.surfOn = false; if (!p.ride) p.surfT = 0; }
  }
  // ---- velocity ----
  if (spd >= 0 && p.stun <= 0) {
    var tx = 0, tz = 0; if (mag > 0.02 || (a && a.id === 'fly' && !p.onGround)) { var l = Math.sqrt(dirX * dirX + dirZ * dirZ) || 1; tx = dirX / l * spd; tz = dirZ / l * spd; }
    p.vx = damp(p.vx, tx, accel, dt); p.vz = damp(p.vz, tz, accel, dt);
    if (faceMove && (tx || tz)) p.yaw = dampAng(p.yaw, Math.atan2(tx, tz), 12, dt);
  }
  if (jump && p.onGround && p.stun <= 0) { p.vy = JUMP_V; p.onGround = false; SFX.jump(); }
  movePlayer(dt);
  // ---- animation pick ----
  if (p.stun > 0 || (a && anim)) { /* keep */ }
  else if (anim === 'surf') { /* keep */ }
  else if (!p.onGround && p.airT > 0.12) anim = 'air';
  else if (p.speed > 3.6) { anim = 'run'; animS = 1; }
  else if (p.speed > 0.35) { anim = 'walk'; animS = 1; }
  if (a && a.move > 0 && a.kind === 'hold') animS = 1;
  if (animS) { var rate = anim === 'run' || anim === 'ninja' ? 1.55 : anim === 'crawl' ? 5.5 : anim === 'bridge' ? 3.2 : anim === 'moon' ? 3.0 : 2.5; var pp = p.ph; p.ph += p.speed * dt * rate; if (p.onGround && Math.floor(pp / PI) !== Math.floor(p.ph / PI) && (anim === 'run' || anim === 'walk' || anim === 'ninja')) { if (p.water) { SFX.splash(); fxSplash(p.x, 0.45, p.z, 5); } else SFX.step(anim === 'walk' ? 0.6 : 1); } }
  finishAnim(anim, p.ph, face, dt);
  finishPlayer(dt);
}
function movePlayer(dt) {
  var p = PL, lowH = (p.act && p.act.low) ? 0.7 : P_H;
  // ride on moving things
  if (p.ride && p.onGround) { p.x += p.ride.dx || 0; p.z += p.ride.dz || 0; }
  var ox = p.x, oz = p.z;
  p.x += p.vx * dt; p.z += p.vz * dt;
  _pp.x = p.x; _pp.z = p.z;
  var hit = resolveXZ(_pp, P_R, p.y, lowH); p.x = _pp.x; p.z = _pp.z;
  if (hit && p.act && p.act.id === 'dive' && p.speed > 5) { stunPlayer(1.1, 'tumble'); SFX.bonk(); camShake(0.3); fxStars(p.x, p.y + 1.2, p.z); p.vx *= -0.3; p.vz *= -0.3; }
  p.speed = Math.sqrt((p.x - ox) * (p.x - ox) + (p.z - oz) * (p.z - oz)) / Math.max(dt, 1e-4);
  // vertical
  p.vy -= GRAV * dt; if (p.vy < -30) p.vy = -30;
  var ny = p.y + p.vy * dt;
  if (p.vy > 0) { var cl = ceilAt(p.x, p.z, p.y + 1.0, ny + P_H + 0.05); if (cl < 1e8) { ny = Math.min(ny, cl - P_H - 0.02); p.vy = 0; } }
  var g = groundAt(p.x, p.z, Math.max(p.y, ny), P_R * 0.6), gh = GROUND_HIT;
  if (ny <= g) {
    if (!p.onGround && p.vy < -4) { SFX.land(); if (p.vy < -13) { fxDust(p.x, g, p.z); camShake(0.15); } if (p.water) { SFX.splash(); fxSplash(p.x, 0.45, p.z, 14); } }
    ny = g; p.vy = 0; p.onGround = true; p.airT = 0; p.ride = gh && gh.dyn ? gh : null;
  } else { if (ny - g > 0.06) { p.onGround = false; p.airT += dt; p.ride = null; } else { ny = g; p.vy = 0; } }
  p.y = ny;
  var w = inWater(p.x, p.z, p.y); if (w && !p.water) { SFX.splash(); fxSplash(p.x, 0.45, p.z, 16); } if (!w) p.waterT = 0; p.water = w;
  p.zone = zoneAt(p.x, p.z, p.y);
}
function finishAnim(anim, s, face, dt) {
  var p = PL, R = p.rig;
  animPose(R, anim, p.stun > 0 ? p.stunT : p.t, s);
  if (p.item === 'leek' && (anim === 'idle' || anim === 'walk' || anim === 'run' || anim === 'dance' || anim === 'air')) { R.pose.aRx = 2.9 + Math.sin(p.t * 9) * (anim === 'dance' ? 0.4 : 0.05); R.pose.aRz = 0.1; R.pose.eR = 0.1; }
  rigFace(R, face);
  rigApply(R, dt, anim === 'tumble' ? 60 : 14);
}
function finishPlayer(dt, skipMove) {
  var p = PL, R = p.rig;
  if (!p.act || p.act.id !== 'spin') p.spinA = dampAng(p.spinA, 0, 8, dt);
  R.root.position.set(p.x, p.y + (p.ctx && p.ctx.id === 'hide' ? 0.12 : 0), p.z);
  R.root.rotation.set(p.tiltX, p.yaw + p.spinA, 0, 'YXZ');
  R.blob.visible = !RENDER.shadows; R.blob.position.y = 0.03;
  if (p.water === 'fountain') R.blob.visible = false;
  updateCamera(dt);
}
function unlockedActs() { var l = []; for (var i = 0; i < ACTS.length; i++) if (actUnlocked(ACTS[i])) l.push(ACTS[i]); return l; }
var ACT_SEL = ACTS[0];
function selectAct(a) { ACT_SEL = a; hudActState(); }
function cycleAct(d) { var l = unlockedActs(), i = l.indexOf(ACT_SEL); i = (i + d + l.length) % l.length; selectAct(l[i]); SFX.pop(1.2); scrollActBar(); }

// ---- cart ----------------------------------------------------------------------------------------
function updateCart(dt, mv, wx, wz, jump) {
  var p = PL, c = p.cart;
  if (jump) { leaveCart(true); return; }
  var mag = mv.mag;
  if (mag > 0.1) { var want = Math.atan2(wx, wz), df = angDiff(p.yaw, want); p.yaw += clamp(df, -2.4 * dt, 2.4 * dt); if (Math.abs(df) < 1.6) p.cartSpd = damp(p.cartSpd, 10 * mag, 1.2, dt); else p.cartSpd = damp(p.cartSpd, 0, 3, dt); }
  else p.cartSpd = damp(p.cartSpd, 0, 0.5, dt);
  var ox = p.x, oz = p.z;
  p.x += Math.sin(p.yaw) * p.cartSpd * dt; p.z += Math.cos(p.yaw) * p.cartSpd * dt;
  _pp.x = p.x; _pp.z = p.z; var hit = resolveXZ(_pp, 0.5, p.y, 1.2, c.col); p.x = _pp.x; p.z = _pp.z;
  p.speed = Math.sqrt((p.x - ox) * (p.x - ox) + (p.z - oz) * (p.z - oz)) / Math.max(dt, 1e-4);
  p.cartDist += p.speed * dt; if (p.cartDist > 100) zukan('cart');
  if (Math.random() < dt * p.cartSpd * 1.5) SFX.can(0.25);
  var g = groundAt(p.x, p.z, p.y + 0.2, 0.2); p.vy -= GRAV * dt; p.y += p.vy * dt; if (p.y <= g) { p.y = g; p.vy = 0; p.onGround = true; }
  p.zone = zoneAt(p.x, p.z, p.y); p.water = inWater(p.x, p.z, p.y);
  if (hit && p.cartSpd > 5.5 && p.speed < p.cartSpd * 0.6) { // crash!
    var s = p.cartSpd; leaveCart(false); c.vx = -Math.sin(p.yaw) * 3; c.vz = -Math.cos(p.yaw) * 3; c.vy = 4; c.spin = 6;
    p.vx = Math.sin(p.yaw) * s * 0.7; p.vz = Math.cos(p.yaw) * s * 0.7; p.vy = 6.5; p.onGround = false; p.y += 0.3;
    stunPlayer(1.5, 'tumble'); SFX.bonk(); SFX.can(1.5); camShake(0.45); fxStars(p.x, p.y + 1.3, p.z);
    var W = npcWitness(XACTS.cart, 1); addKP(60 * (0.5 + W.n * 0.5), 'クラッシュ！');
    return;
  }
  c.x = p.x; c.z = p.z; c.y = p.y; c.yaw = p.yaw;
  if (p.water === 'fountain') { leaveCart(false); stunPlayer(1.2, 'tumble'); SFX.splash(); fxSplash(p.x, 0.5, p.z, 24); addKP(120, '噴水にダイブ！'); }
}

// ---- scripted bits (slide / swing / popout) -----------------------------------------------------------
function updateScript(dt, mv, jump) {
  var p = PL, s = p.script, R = p.rig; s.t += dt; p.vx = p.vz = 0; p.kik = null;
  if (s.type === 'popout') {
    p.vy -= GRAV * dt; p.y += p.vy * dt; var g = groundAt(p.x, p.z, p.y + 1.2, 0.2); if (p.y < g && p.vy < 0) { p.y = g; p.vy = 0; }
    animPose(R, 'popout', p.t, 0); rigFace(R, 'yell'); rigApply(R, dt, 30);
    if (s.t > 0.75) { p.script = null; p.x += Math.sin(p.yaw) * 0.9; p.z += Math.cos(p.yaw) * 0.9; _pp.x = p.x; _pp.z = p.z; resolveXZ(_pp, P_R, 0, P_H); p.x = _pp.x; p.z = _pp.z; p.y = 0; }
    return;
  }
  if (s.type === 'slide') {
    var SL = SPOT.slide;
    if (s.t < 0.55) { p.x = SL.x; p.z = SL.z; p.y = 1.82; p.yaw = PI / 2; animPose(R, 'wearcone', p.t, 0); rigFace(R, 'smile'); if (!s.snd) { s.snd = 1; SFX.jump(); R.snap = true; } }
    else if (s.t < 1.75) {
      var k = (s.t - 0.55) / 1.2, e = k * k; p.x = lerp(SL.x + 0.6, SL.x + 5.3, e); p.y = lerp(2.05, 0.25, e); p.z = SL.z; p.tiltX = 0.4;
      animPose(R, 'dive', p.t, 0); rigFace(R, 'yell'); p.kik = XACTS.slide; if (!s.snd2) { s.snd2 = 1; SFX.slide(); startCombo(XACTS.slide); }
    } else {
      p.script = null; p.tiltX = 0; p.y = 0; p.vx = 5; p.vz = 0; stunPlayer(0.7, 'tumble'); fxDust(p.x, 0, p.z); SFX.land(); zukan('slide');
      var W = npcWitness(XACTS.slide, 1); addKP(40 * (0.5 + 0.5 * W.n) * comboMult(), '頭から滑り台'); return;
    }
    rigApply(R, dt, 20); p.zone = 'park'; return;
  }
  if (s.type === 'swing') {
    var sw = SWING[0], L = 2.0;
    if (jump || mv.mag > 0.7 && s.t > 0.6 && !s.loop) { // hop off
      var v = Math.cos(s.ph) * s.amp * 2.6 * L; p.script = null; p.tiltX = 0; p.vz = v; p.vy = 4; p.onGround = false; sw.a = 0; sw.pivot.rotation.x = 0; return;
    }
    var a;
    if (!s.loop) {
      s.amp = Math.min(3.05, s.amp + dt * 0.42); s.ph += dt * 2.6; a = Math.sin(s.ph) * s.amp;
      if (s.amp >= 3.05 && Math.sin(s.ph) > 0.98) { s.loop = 1; s.la = a; SFX.swoosh(); }
      if (Math.floor(s.ph / PI) !== Math.floor((s.ph - dt * 2.6) / PI)) SFX.creak();
    } else { s.la += dt * 9; a = s.la; if (a > 3.05 + TAU * 1.0) { // released at the top of the arc
        p.script = null; p.tiltX = 0; p.vz = 10; p.vx = 0; p.vy = 9; p.onGround = false; p.y += 0.3; sw.a = 0; sw.pivot.rotation.x = 0; stunPlayer(1.6, 'tumble'); SFX.shout(true); camShake(0.3); zukan('swing');
        var W2 = npcWitness(XACTS.swing, 1); addKP(150 * (0.6 + 0.4 * W2.n), '大車輪！'); return;
      } }
    sw.pivot.rotation.x = -a;
    p.x = sw.x; p.z = sw.z + Math.sin(a) * L; p.y = 2.6 - Math.cos(a) * L + 0.03; p.yaw = 0; p.tiltX = -a;
    p.kik = XACTS.swing; animPose(R, 'swingpose', p.t, Math.cos(s.ph)); rigFace(R, s.amp > 2 ? 'yell' : 'derp'); rigApply(R, dt, 20); p.zone = 'park'; p.onGround = false;
  }
}

// ---- camera -----------------------------------------------------------------------------------------
var CAMSH = 0;
function camShake(v) { CAMSH = Math.max(CAMSH, v); }
function updateCamera(dt) {
  var p = PL, cam = RENDER.camera, portrait = RENDER.w < RENDER.h;
  var dist = (portrait ? 6.4 : 5.4) + (p.cart ? 1.5 : 0) + (p.script && p.script.type === 'swing' ? 2 : 0);
  var ty = p.y + 1.35 + (p.act && p.act.low ? -0.5 : 0), tx = p.x, tz = p.z;
  var cp = Math.cos(p.camPitch), sp = Math.sin(p.camPitch), dx = -Math.sin(p.camYaw) * cp, dy = sp, dz = -Math.cos(p.camYaw) * cp;
  // pull the camera in if something is between it and the player
  var d = dist, n = 14;
  for (var i = 1; i <= n; i++) { var k = i / n * dist; var cx = tx + dx * k, cy = ty + dy * k, cz = tz + dz * k; if (cy < 0.25) { d = Math.max(0.8, k - dist / n); break; } if (solidAt(cx, cy, cz)) { d = Math.max(0.8, k - dist / n * 1.2); break; } }
  p.camDist = d < p.camDist ? d : damp(p.camDist, d, 5, dt);
  var X = tx + dx * p.camDist, Y = Math.max(ty + dy * p.camDist, 0.3), Z = tz + dz * p.camDist;
  if (CAMSH > 0) { X += (Math.random() - 0.5) * CAMSH; Y += (Math.random() - 0.5) * CAMSH; CAMSH = Math.max(0, CAMSH - dt * 1.2); }
  cam.position.set(X, Y, Z); cam.lookAt(tx, ty + (portrait ? 0.35 : 0.15), tz);
  updateSun(p.x, p.z);
}
