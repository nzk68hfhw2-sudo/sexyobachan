// =============================================================================
// Boot & main loop
// =============================================================================
var SAVE = null;
var GAME = { t: 0, dt: 0, hand: null, hands: [], rig: null, paused: false };
var LOOP = { last: 0, still: false, fpsAcc: 0, fpsN: 0, fps: 60 };

function placeHandInWorld(hand, mirror) {
  hand.group.scale.set(mirror ? -1 : 1, 1, 1);
  hand.group.position.set(0, TABLE_Y + 0.036, 0.0);
  hand.mirror = !!mirror;
}
function tick(now) {
  if (!LOOP.still) requestAnimationFrame(tick);
  var t = now / 1000, raw = Math.min(0.5, Math.max(0.001, t - (LOOP.last || t))), dt = Math.min(0.05, raw);
  LOOP.last = t; GAME.t += dt; GAME.dt = dt;
  LOOP.fpsAcc += dt; LOOP.fpsN++; if (LOOP.fpsAcc > 1) { LOOP.fps = LOOP.fpsN / LOOP.fpsAcc; LOOP.fpsAcc = 0; LOOP.fpsN = 0; }
  try {
    updateTimers(raw);
    if (typeof gameUpdate === 'function') gameUpdate(dt, GAME.t);
    updateDrops(dt);
    updateRoom(dt, GAME.t);
    updateRig(GAME.rig, dt, GAME.t);
    updatePartsFx(dt, GAME.t);
    updateParticles(dt);
    if (NAIL_SHARED) NAIL_SHARED.uTime.value = GAME.t;
    if (!GAME.no3d) renderFrame(dt, GAME.t);
  } catch (e) { console.error(e); if (!LOOP.errShown) { LOOP.errShown = true; if (TEST) showFatal('loop error', e.stack || e.message); } }
}
function devScene() {
  var q = {}; try { location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var a = kv.split('='); q[a[0]] = a[1] == null ? '1' : decodeURIComponent(a[1]); }); } catch (e) { }
  var hand = createHand({ skin: '#efc2a6' }); RENDER.scene.add(hand.group); addNailsToHand(hand);
  applyHandPose(hand, { curl: [-0.05, -0.16, -0.16, -0.16, -0.16] });
  placeHandInWorld(hand, false);
  GAME.hand = hand;
  var rig = createCustomerRig({ skin: '#efc2a6', hair: 'bob', hairCol: '#4a2e26', cloth: '#f3dfe6', lip: '#d9707e', iris: '#5a3a2a', earring: 'pearl', necklace: true });
  attachArm(rig, hand); GAME.rig = rig;
  buildEnvMap();
  camSet({ tgt: [0, 0.0, 0.06], dir: [0, Math.sin(1.05), Math.cos(1.05)], fit: [0.13, 0.27] }, true);
  if (q.view === 'face') camSet({ tgt: [0, 0.4, -0.66], dir: [0, 0.05, 1], dist: 0.75, fov: 34 }, true);
  if (q.view === 'room') camSet({ tgt: [0, 0.3, -0.6], dir: [0.2, 0.25, 1], dist: 2.0, fov: 50 }, true);
  if (q.view === 'nail') { var n = hand.nails[2]; var wp = n.mesh.localToWorld(V3(0, 0.002, (n.hm.zc + n.hm.zb) / 2)); camSet({ tgt: wp, dir: [0, 0.8, 0.6], fit: [0.03, 0.035] }, true); }
}
function boot() {
  SAVE = loadSave();
  setupPage();
  loadThree(function () {
    try {
      initRenderer();
      buildRoom(RENDER.scene, RENDER.Q);
      initParticles();
      setHandZone(0, RENDER.h);
      initUI(); initInput(); VOICE.init(); registerMixes(); applyInterior();
      var qs = location.search;
      if (TEST && /dev/.test(qs)) devScene();
      else if (TEST && /auto=free/.test(qs)) { audioUnlock(); beginFree({ skin: SKIN_TONES[1], nailLen: 2 }); }
      else if (TEST && /auto=practice/.test(qs)) { audioUnlock(); startPractice(); }
      else if (TEST && /auto=biz/.test(qs)) { audioUnlock(); SAVE.warned = true; SAVE.started = true; var dm = /day=(\d)/.exec(qs); startDay(dm ? +dm[1] : 1); }
      else if (TEST && /auto=title/.test(qs)) { audioUnlock(); showTitle(); }
      else showStart(showTitle);
      LOOP.still = TEST && /still/.test(location.search);
      if (LOOP.still) { RENDER.draw = function () { tick(performance.now()); return RENDER.frames; }; tick(performance.now()); }
      else requestAnimationFrame(tick);
      window.__ppReady = true;
    } catch (e) { console.error(e); showFatal('起動エラー', (e && (e.stack || e.message)) || String(e)); }
  });
}
function loadSave() {
  var s = lsGet('pp_save_v1', null) || {};
  s.settings = s.settings || {};
  var d = { quality: 'auto', assist: 'mid', tts: true, ttsRate: 1, bgm: 0.7, sfx: 0.85, voice: 1, scare: 'normal', subs: true };
  for (var k in d) if (s.settings[k] == null) s.settings[k] = d[k];
  return s;
}
if (TEST) window.__ppEval = function (c) { return eval(c); };
boot();
