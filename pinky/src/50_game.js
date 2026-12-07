// =============================================================================
// Game core: nail sessions (hands, tray, rails, curing, finishing), tool sounds,
// hooks used by the paint engine / tray / input.
// =============================================================================
var SESSION = null;
var TOOL_HINT = {
  file: '爪先を左右になでて形と長さを整えます', pusher: '爪の根元をなでて甘皮を押し上げます', wipe: 'はみ出しをこすって拭き取ります',
  base: 'まずはベースコート。爪全体にさっと', polish: '根元から先へ、すっと塗るとムラなし。2度塗りで発色アップ',
  sponge: 'ぽんぽん叩いてグラデーション', french: '爪先を横になぞるとフレンチライン', glitter: 'なでた場所にラメがのります',
  magnet: 'なぞった所に光の帯が集まります（マグネットカラーの上で）', mirror: 'こするとメタリックなミラーに', aurora: 'こするとオーロラに',
  ink: 'タップでインクがじゅわっと広がります', marble: '塗れているうちになぞるとマーブル模様', tortoise: 'ぽんぽん置いてべっ甲柄',
  stone: 'タップで天然石風の模様', fine: '細筆でラインが描けます', dot: 'タップでドット', draw: 'タップで模様を描きます', sticker: 'タップでシールを貼ります',
  part: 'タップで置く・ドラッグで動かす', top: '仕上げのトップコート（ツヤ・マット）', oil: '甘皮のまわりをなでて保湿'
};
var HAND_REST_POSE = { curl: [-0.05, -0.16, -0.16, -0.16, -0.16] };

// ---- hands -----------------------------------------------------------------------
function makeHand(def, mirror) {
  def = def || {};
  var hand = createHand({ skin: def.skin || '#efc2a6', age: def.age, len: def.len, thick: def.thick, palm: def.palm, sixth: def.sixth, extraJoint: def.extraJoint, longF: def.longF, moles: mirror ? def.molesR : def.moles });
  RENDER.scene.add(hand.group); addNailsToHand(hand);
  hand.def = def;
  hand.nails.forEach(function (n) {
    n.shape = { type: def.nailShape || 'round', len: (def.nailLen == null ? 1.5 : def.nailLen) * 0.001 };
    n.p.cuticle = def.cuticle == null ? 0.8 : def.cuticle;
    if (def.hangnail === n.fi) n.p.hangnail = 1;
    rebuildNailMesh(n);
    if (def.bare) prepaintBare(n, def.bare);
  });
  applyHandPose(hand, def.pose || HAND_REST_POSE);
  placeHandInWorld(hand, mirror);
  var rings = mirror ? def.ringsR : def.rings;
  (rings || []).forEach(function (r) { addRing(hand, r.fi, r.col || '#e6c27a', r.stone); });
  hand.group.updateMatrixWorld(true);
  return hand;
}
function prepaintBare(n, hex) { // old polish (e.g. regular's previous colour) left on the nail
  n.gCol.save(); n.gCol.fillStyle = hex; n.gCol.globalAlpha = 0.85; var b = n.nailBox; n.gCol.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); n.gCol.restore();
  n.dirty.col = true; nailSync(n);
}
function addRing(hand, fi, col, stone) {
  var f = hand.fingers[fi]; if (!f) return; var bone = hand.bones[f.bones[0]];
  var d = hand.H.skeleton.bones[f.bones[0]], r = (d.r1 || 0.009) * 1.05 + 0.0008;
  var mat = new THREE.MeshPhysicalMaterial({ color: col, metalness: 1, roughness: 0.18, clearcoat: 0.6 });
  var ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0011, 10, 40), mat);
  ring.scale.set(1.08, 0.86, 1);
  ring.position.set(0, -0.0006, (d.len || 0.04) * 0.55); bone.add(ring);
  if (stone) { var s = new THREE.Mesh(partGeometry(PARTS_BY_ID.st_clear), partMaterial(PARTS_BY_ID.st_clear)); s.scale.setScalar(0.9); s.position.set(0, r * 0.86 + 0.0012, (d.len || 0.04) * 0.55); bone.add(s); }
  hand.rings = hand.rings || []; hand.rings.push(ring);
}
function disposeHand(hand) {
  if (!hand) return;
  RENDER.scene.remove(hand.group);
  hand.nails.forEach(function (n) { ['texCol', 'texFx', 'texCov', 'texMask'].forEach(function (k) { if (n[k]) n[k].dispose(); }); if (n.mat) n.mat.dispose(); if (n.decalMat) n.decalMat.dispose(); });
  if (hand.mat) hand.mat.dispose();
}

// ---- session ------------------------------------------------------------------------
// o: { mode:'free'|'practice'|'biz', hand:def, cust:rigDef|null, both:bool, order, steps:bool, onFinish(res), onTouch(n,tool,x,y), onTick(dt) }
function startSession(o) {
  endSession();
  var S = SESSION = { o: o, mode: o.mode, t: 0, hands: [], hi: 0, strokes: 0, wipeUses: 0, touched: {}, cureCount: 0, finished: false };
  S.hands.push(makeHand(o.hand, !!o.rightFirst));
  if (o.both) { var h2 = makeHand(o.hand, !o.rightFirst); h2.group.visible = false; S.hands.push(h2); }
  GAME.hands = S.hands; GAME.hand = S.hands[0];
  if (o.cust) { GAME.rig = createCustomerRig(o.cust); attachArm(GAME.rig, GAME.hand); }
  clearUndo();
  PAINT.onTouch = o.onTouch || null; PAINT.lockedNails = null; PAINT.onChange = function () { activeNails().forEach(function (n) { try { n._has = !!nailHasDesign(n); } catch (e) { } }); if (S.onChange) S.onChange(); };
  PAINT.tool = 'view'; PAINT.opt.shape = (o.hand && o.hand.nailShape) || 'round'; PAINT.opt.len = Math.round(((o.hand && o.hand.nailLen) || 1.5));
  TRAY.hideDone = false; TRAY.cureDue = false;
  buildTray(UIS.bands.tray); setTab('prep', true);
  showHUD(true); buildRails();
  INPUT.locked = false; INPUT.onTapNail = null; INPUT.onTapEmpty = null; INPUT.onLook = GAME.rig ? function () { lookUp(); } : null;
  TRAY.onAction = sessionAction;
  overviewView(true);
  try { buildEnvMap(); } catch (e) { }
  return S;
}
function endSession() {
  var S = SESSION; if (!S) return;
  PAINT.stroke && strokeCancel();
  if (typeof SFX !== 'undefined' && AUD.ready) { SFX.stopLoop('brush'); SFX.stopLoop('file'); SFX.stopLoop('rub'); }
  S.hands.forEach(disposeHand); GAME.hands = []; GAME.hand = null;
  if (GAME.rig) { disposeRig(GAME.rig); GAME.rig = null; }
  PAINT.onTouch = null; PAINT.drops.length = 0; clearUndo(); PART_SEL = null;
  setLED(false); setLampOver(false, true);
  SESSION = null;
}
function switchHand() {
  var S = SESSION; if (!S || S.hands.length < 2 || INPUT.locked) return;
  if (PAINT.stroke) strokeEnd();
  S.hands[S.hi].group.visible = false;
  S.hi = 1 - S.hi; GAME.hand = S.hands[S.hi]; GAME.hand.group.visible = true;
  if (GAME.rig) attachArm(GAME.rig, GAME.hand);
  PART_SEL = null; overviewView();
  toast(GAME.hand.mirror ? '右手' : '左手', 0.9);
  sfx('whoosh', { vol: 0.25 });
}
function activeNails() { return GAME.hand ? GAME.hand.nails : []; }
function allNails() { var a = []; (GAME.hands || []).forEach(function (h) { a = a.concat(h.nails); }); return a; }

// ---- rails (undo / redo / overview / look / hand switch) ------------------------------
function buildRails() {
  var B = UIS.bands; B.rail.innerHTML = ''; B.railL.innerHTML = '';
  B.bUndo = ibtn('undo', uiUndo, 'sm', B.rail);
  B.bRedo = ibtn('redo', uiRedo, 'sm', B.rail);
  if (GAME.rig) B.bLook = ibtn('eye', function () { lookUp(); }, 'sm', B.rail);
  if (SESSION && SESSION.hands.length > 1) B.bSwap = ibtn('swap', switchHand, 'sm', B.railL);
  B.bHelp = ibtn('hint', function () { openGuide(); }, 'sm', B.railL);
  railLabels();
  updateRails();
}
function railLabels() {
  var B = UIS.bands;
  [[B.bUndo, 'もどす'], [B.bRedo, 'すすむ'], [B.bLook, 'お顔'], [B.bSwap, '左右'], [B.bHelp, 'あそびかた']].forEach(function (p) { if (!p[0] || p[0]._lb) return; p[0]._lb = 1; p[0].style.position = 'relative'; var s = el('span', 'pp-rl', p[1], p[0]); });
}
function updateRails() {
  var B = UIS.bands; if (!B.bUndo) return;
  B.bUndo.classList.toggle('off', !PAINT.undo.length); B.bRedo.classList.toggle('off', !PAINT.redo.length);
}
function lookUp() {
  if (!GAME.rig || INPUT.locked) return;
  if (PAINT.stroke) strokeEnd();
  faceView();
  if (SESSION && SESSION.onLook) SESSION.onLook();
  UIS.lookBack && UIS.lookBack.remove();
  var L = UIS.layout, b = btn('手元にもどる', 'cream small', function () { b.remove(); UIS.lookBack = null; overviewView(); if (SESSION && SESSION.onLookEnd) SESSION.onLookEnd(); }, 'hand', UIS.bands.top);
  b.style.position = 'absolute'; b.style.left = '50%'; b.style.transform = 'translateX(-50%)'; b.style.top = (L.handBottom - 52) + 'px'; b.style.pointerEvents = 'auto';
  UIS.lookBack = b;
}
function leaveLook() { if (UIS.lookBack) { UIS.lookBack.remove(); UIS.lookBack = null; } }

// ---- hooks for paint / tray / input ----------------------------------------------------------
function toolSound(S, v) {
  if (typeof SFX === 'undefined' || !AUD.ready) return;
  var t = S.tool, lv = clamp(v / 110, 0.1, 1);
  if (t === 'file') SFX.loop('file', clamp(v / 70, 0.15, 1));
  else if (/^(polish|base|top|french|fine|glitter|magnet)$/.test(t)) SFX.loop('brush', lv * (t === 'fine' ? 0.5 : 0.85));
  else if (/^(wipe|mirror|aurora|pusher|oil|marble|sponge)$/.test(t)) SFX.loop('rub', lv * 0.8);
}
function onPolishPicked(p) {
  GAME.recentColors = GAME.recentColors || [];
  var i = GAME.recentColors.indexOf(p.hex); if (i >= 0) GAME.recentColors.splice(i, 1);
  GAME.recentColors.unshift(p.hex); GAME.recentColors.length = Math.min(GAME.recentColors.length, 4);
  if (SESSION) { SESSION.lastPolish = p.id; var ids = SESSION.rackIds || []; if (ids.indexOf(p.id) < 0) { ids.unshift(p.id); ids.length = Math.min(ids.length, 8); SESSION.rackIds = ids; try { setRackBottles(ids); } catch (e) { } } }
  if (SESSION && SESSION.onPolish) SESSION.onPolish(p);
}
function onToolChanged(t) {
  if (INPUT.focus < 0 && t !== 'view' && GAME.hand && !SESSION_NOAUTO()) {
    // auto-focus the first nail so painting is possible right away
    focusNail(1);
  }
  if (SESSION && SESSION.onTool) SESSION.onTool(t);
}
function SESSION_NOAUTO() { return SESSION && SESSION.noAutoFocus; }
function toolHint(t) { refreshGuide(true); }
// one always-visible line that says what to do next
function refreshGuide(force) {
  var txt = '';
  if (SESSION && !SESSION.finished && UIS.hud && GAME.hand && !INPUT.locked && CAM.mode !== 'face' && CAM.mode !== 'lamp' && !UIS.photoOpen) {
    if (INPUT.focus < 0) txt = PAINT.tool === 'view' ? '下の指ボタンか爪をタップして、塗る指をえらんでね' : '指ボタンで指をえらぶと、塗りはじめられます';
    else if (PAINT.tool === 'view') txt = (INPUT.focus >= 5 ? 'この指' : INPUT.focus === 1 ? '人さし指' : FINGER_NAMES[INPUT.focus]) + 'をえらび中。下のトレイから道具をえらんでね';
    else txt = TOOL_HINT[PAINT.tool] || '';
  }
  if (!force && UIS.guideTxt === txt) return; UIS.guideTxt = txt;
  setStepLabel(txt);
}
function onStrokeStart(S) {
  if (!SESSION) return;
  SESSION.strokes++;
  if (S.tool === 'wipe') SESSION.wipeUses++;
  SESSION.touched[S.n.fi + (GAME.hand && GAME.hand.mirror ? 5 : 0)] = 1;
  if (SESSION.onStrokeStart) SESSION.onStrokeStart(S);
}
function onStrokeEnd() { updateRails(); if (SESSION && SESSION.onStrokeEnd) SESSION.onStrokeEnd(); }
function onViewChanged(v, n) { if (v !== 'face') leaveLook(); if (SESSION && SESSION.onView) SESSION.onView(v, n); }

// ---- tray actions ----------------------------------------------------------------------------
function sessionAction(t) {
  if (!SESSION || INPUT.locked) return;
  switch (t) {
    case 'autoprep': autoPrep(); break;
    case 'mixer': openMixer(); break;
    case 'cure': cureNails(); break;
    case 'copy': copyAction(); break;
    case 'done': finishAction(); break;
  }
}
function autoPrep() {
  var nails = activeNails(); pushUndo(nails);
  var shape = PAINT.opt.shape, len = PAINT.opt.len * 0.001;
  INPUT.locked = true; sfx('file', { vol: 0.4 });
  if (AUD.ready) SFX.loop('file', 0.6);
  nails.forEach(function (n, i) {
    after(0.18 * i, function () {
      if (n.growing) { n.fileCount = (n.fileCount || 0) + 1; }
      n.shape = { type: shape, len: n.growing ? n.shape.len : len }; n.morph = 1; n.prevShape = null; n.p.cuticle = 0.05; n.fileDust = 0;
      rebuildNailMesh(n); nailSync(n);
      try { spawnDust(n, 80); } catch (e) { }
    });
  });
  after(0.18 * nails.length + 0.2, function () { if (AUD.ready) SFX.stopLoop('file'); INPUT.locked = false; sfx('sparkle', { vol: 0.5 }); toast('形と甘皮を整えました'); updateRails(); paintChanged(); if (SESSION && SESSION.onAutoPrep) SESSION.onAutoPrep(); });
}
function copyAction() {
  var src = INPUT.focus >= 0 ? GAME.hand.nails[INPUT.focus] : null;
  if (!src || !nailHasDesign(src)) { toast('コピー元の爪をタップして選んでね'); sfx('uiNo'); return; }
  var dst = activeNails().filter(function (n) { return n !== src && (!PAINT.lockedNails || PAINT.lockedNails.indexOf(n) < 0); });
  if (SESSION.onCopy && SESSION.onCopy(src, dst) === false) return;
  pushUndo(dst);
  dst.forEach(function (n) { copyNailDesign(src, n); });
  sfx('sparkle'); toast('ほかの爪にコピーしました'); updateRails(); paintChanged();
}
// LED lamp slides over the hand, cures every wet coat
var LAMP_HOME = null;
function setLampOver(on, instant) {
  var L = ROOM.lamp; if (!L || !GAME) return;
  if (!LAMP_HOME) LAMP_HOME = L.position.clone();
  var tgt = LAMP_HOME.clone();
  if (on && GAME.hand) { var c = GAME.hand.group.localToWorld(V3(0, 0, 0.085)); tgt.set(c.x, LAMP_HOME.y, c.z); }
  if (instant) { L.position.copy(tgt); return; }
  var from = L.position.clone(), t0 = 0;
  ROOM.lampAnim = function (dt) { t0 += dt / 0.55; var k = easeInOut(Math.min(1, t0)); L.position.lerpVectors(from, tgt, k); L.position.y = tgt.y + Math.sin(k * PI) * 0.05; if (t0 >= 1) ROOM.lampAnim = null; };
}
function cureNails(opts) {
  opts = opts || {};
  return new Promise(function (res) {
    if (!GAME.hand) return res();
    var wet = activeNails().filter(function (n) { return n.p.wet; });
    if (!wet.length && !opts.force) { toast('かためるコートがありません'); sfx('uiNo'); return res(); }
    INPUT.locked = true; leaveLook(); updateNailNav();
    camSet({ tgt: GAME.hand.group.localToWorld(V3(0.0, 0.02, 0.07)), dir: [0.25, 0.75, 0.62], fit: [0.3, 0.26], speed: 3.5, mode: 'lamp' });
    setLampOver(true);
    var dur = opts.dur || 3.2;
    after(0.6, function () { setLED(true); sfx('ledOn'); if (AUD.ready) SFX.loop('hum', 0.5); if (SESSION && SESSION.onCure) SESSION.onCure(dur); });
    var bar = el('div', 'pp-cure', '<div class="fill"></div><span>LEDライトで硬化中</span>', UIS.bands.top);
    var L = UIS.layout; bar.style.top = (L.handBottom - 46) + 'px';
    var t0 = performance.now();
    var iv = setInterval(function () { var k = (performance.now() - t0) / 1000 / (dur + 0.6); bar.firstChild.style.width = Math.min(100, k * 100) + '%'; }, 60);
    after(0.6 + dur, function () {
      clearInterval(iv); bar.remove();
      setLED(false); if (AUD.ready) SFX.stopLoop('hum'); sfx('ledDone');
      activeNails().forEach(function (n) { if (n.p.wet) { n.p.wet = 0; n.p.cured = 1; n.dirty.cov = true; nailSync(n); } });
      if (SESSION) SESSION.cureCount++;
      TRAY.cureDue = false; renderItems();
      after(0.3, function () { setLampOver(false); });
      after(0.8, function () { INPUT.locked = false; overviewView(); res(); });
    });
  });
}
function finishAction() {
  var S = SESSION; if (!S || S.finished) return;
  var wet = allNails().filter(function (n) { return n.p.wet; });
  var go = function () {
    if (S.o.confirmDone === false) return doFinish();
    choose('仕上がりはこれでOK？', [{ label: 'まだ塗る', cls: 'cream' }, { label: '完成！', cls: '', icon: 'check' }]).then(function (i) { if (i === 1) doFinish(); });
  };
  if (wet.length) { mirurSay('ライトでかためてから仕上げるにゃ', 'tip', { dur: 3 }); cureNails().then(go); return; }
  go();
}
function doFinish() {
  var S = SESSION; if (!S || S.finished) return; S.finished = true;
  if (PAINT.stroke) strokeEnd();
  leaveLook(); setStepLabel('');
  if (S.o.onFinish) S.o.onFinish(S);
}

// ---- update -----------------------------------------------------------------------------------
var _gameUpdateHooks = [];
function gameUpdate(dt, t) {
  if (ROOM.lampAnim) ROOM.lampAnim(dt);
  if (SESSION) { SESSION.t += dt; if (SESSION.o.onTick) SESSION.o.onTick(dt); }
  for (var i = 0; i < _gameUpdateHooks.length; i++) _gameUpdateHooks[i](dt, t);
  if (UIS.bands) { updateNailNav(); refreshGuide(); }
  // wet coats on a nail awaiting the lamp -> remind
  if (SESSION && !TRAY.cureDue && GAME.hand && GAME.hand.nails.some(function (n) { return n.p.wet && n.lastTool === 'top'; })) { TRAY.cureDue = true; if (TRAY.tab === 'finish') renderItems(); }
}

// ---- how-to-play guide ---------------------------------------------------------------------------
function openGuide(onClose) {
  var steps = [
    ['hand', '1. 指をえらぶ', '画面下の指ボタン（親指〜小指）をタップ。爪を直接タップしてもOK。「全体」で手ぜんたいにもどります。'],
    ['bottle', '2. 道具をえらぶ', '下のトレイから。下準備 → カラー → アート → パーツ → 仕上げ の順に進めるときれいに仕上がります。'],
    ['brush', '3. 爪をなぞる', '1本指でなぞって塗ります。根元から先へ、すっと。2本指でズーム・回転。'],
    ['undo', '4. まちがえたら', '右の「もどす」でやり直し。はみ出しは下準備の「ウッドスティック」で拭き取れます。'],
    ['lamp', '5. 仕上げる', '仕上げの「トップ」を塗り、「ライト」でかためて、「完成！」をタップ。'],
    ['eye', '6. お客さんの顔', '右の「お顔」か、上にスワイプでお客さんの顔を見られます。']
  ];
  return modal('あそびかた', 'HOW TO PLAY', function (b, api) {
    var l = el('div', 'pp-list', null, b);
    steps.forEach(function (s) { el('div', 'pp-guide', icon(s[0]) + '<div><b>' + s[1] + '</b><span>' + s[2] + '</span></div>', l); });
    var r = el('div', 'pp-row', null, b); btn('わかった！', '', function () { SAVE.guideSeen = true; persist(); api.close(); }, 'check', r);
  }, { scroll: true, reserve: 110, tapeCls: 'pink', onClose: onClose });
}
function guideOnce() { return new Promise(function (res) { if (SAVE.guideSeen) return res(); openGuide(res); }); }
