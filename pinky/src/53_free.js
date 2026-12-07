// =============================================================================
// Free nail, photo mode, album
// =============================================================================
CSS_TEXT += '\n' + [
  '.pp-frame{position:absolute;left:50%;transform:translateX(-50%);border:2px solid rgba(255,255,255,.85);border-radius:6px;box-shadow:0 0 0 2000px rgba(20,14,22,.35);pointer-events:none;}',
  '.pp-photobar{position:absolute;left:12px;right:12px;display:flex;flex-direction:column;gap:6px;pointer-events:auto;}',
  '.pp-photobar .row{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;}.pp-photobar .row::-webkit-scrollbar{display:none;}',
  '.pp-shutter{width:68px;height:68px;border-radius:50%;background:#fff;border:5px solid #e8879f;box-shadow:0 4px 14px rgba(0,0,0,.35);margin:0 auto;pointer-events:auto;}',
  '.pp-shutter:active{transform:scale(.94);}'
].join('\n');
var MODEL_DEF = { skin: '#efc2a6', hair: 'long', hairCol: '#5a3a2e', cloth: '#f6e3ea', lip: '#e38c98', iris: '#5a3a2a', earring: 'pearl', blush: 0.5 };

function startFreeNail() {
  GAME.mode = 'free'; resetFX();
  var def = { skin: SKIN_TONES[1], len: 1, thick: 1, nailShape: 'round', nailLen: 2 };
  modal('ハンドモデルをえらぶ', 'FREE NAIL', function (b, api) {
    var w = el('div', 'pp-set', null, b); el('label', null, '肌の色', w);
    var row = el('div', 'pp-row', null, w); row.style.marginTop = '0';
    SKIN_TONES.slice(0, 7).forEach(function (h, i) { var s = el('div', 'pp-sw' + (i === 1 ? ' on' : ''), null, row); s.style.background = h; onTap(s, function () { def.skin = h; [].forEach.call(row.children, function (c) { c.classList.remove('on'); }); s.classList.add('on'); }, 'uiTick'); });
    seg(b, '指の長さ', [[0.93, '短め'], [1, 'ふつう'], [1.08, '長め']], 1, function (v) { def.len = v; });
    seg(b, '指の太さ', [[0.9, 'ほっそり'], [1, 'ふつう'], [1.1, 'ふっくら']], 1, function (v) { def.thick = v; });
    seg(b, '爪の長さ', [[0.5, 'ショート'], [2, 'ふつう'], [5, 'ロング']], 2, function (v) { def.nailLen = v; });
    var r = el('div', 'pp-row', null, b);
    btn('もどる', 'cream', function () { api.close(); showTitle(); }, 'back', r);
    btn('はじめる', '', function () { api.close(); beginFree(def); }, 'check', r);
  }, { scroll: true, reserve: 100, tapeCls: 'pink' });
}
function beginFree(def) {
  MUSIC.play(Math.random() < 0.5 ? 'salon_a' : 'salon_b');
  if (AUD.ready) SFX.loop('rain', 0.25);
  startSession({ mode: 'free', hand: def, cust: MODEL_DEF, both: true, onFinish: function () { openPhotoMode(function () { SESSION.finished = false; }); } });
  setClock(0, 0, 0); UIS.bands.time.firstChild.textContent = 'FREE';
  guideOnce().then(function () { mirurSay('にゃっほー！かわいくなろ！ 下の指ボタンで指をえらんでね', 'wave', { dur: 4 }); });
}

// ---- photo mode ---------------------------------------------------------------------------
var POSES = [
  { id: 'flat', name: 'ふんわり', curl: [-0.05, -0.16, -0.16, -0.16, -0.16] },
  { id: 'fan', name: 'ひろげる', curl: [-0.1, -0.05, -0.05, -0.05, -0.08], spread: 1.2 },
  { id: 'soft', name: 'まるめる', curl: [0.1, 0.35, 0.45, 0.55, 0.6] },
  { id: 'peace', name: 'ピース', curl: [0.5, -0.05, -0.05, 1.2, 1.25], spread: 0.6 },
  { id: 'pinky', name: 'ゆびきり', curl: [0.6, 1.2, 1.25, 1.2, -0.1] },
  { id: 'point', name: 'ゆびさし', curl: [0.4, -0.05, 1.2, 1.25, 1.25] }
];
var PROPS = [{ id: 'none', name: 'なし' }, { id: 'flower', name: 'お花' }, { id: 'cake', name: 'ケーキ' }, { id: 'cosme', name: 'コスメ' }, { id: 'cloth', name: 'サテン' }];
var FILTERS = [['ナチュラル', 0], ['ふんわり', 1], ['セピア', 2], ['フィルム', 3], ['ビビッド', 4]];
function buildProp(id) {
  var g = new THREE.Group(), m = function (c, o) { return new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.5 }, o || {})); };
  var y = TABLE_Y;
  if (id === 'flower') { [[0.11, 0.1, '#f4a9bc'], [0.14, 0.02, '#fff1f3'], [-0.12, 0.12, '#cdb8e6']].forEach(function (f) { var fl = new THREE.Group(); for (var i = 0; i < 9; i++) { var p = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), m(f[2], { sheen: new THREE.Color('#fff') })); var a = i * 2.4; p.position.set(Math.cos(a) * 0.008 * Math.sqrt(i), 0.012 - i * 0.0006, Math.sin(a) * 0.008 * Math.sqrt(i)); p.scale.set(1, 0.5, 0.8); fl.add(p); } fl.position.set(f[0], y + 0.004, f[1]); g.add(fl); var st = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.12, 6), m('#5f9a6a')); st.rotation.z = PI / 2; st.rotation.y = 0.5; st.position.set(f[0] + 0.05, y + 0.003, f[1] + 0.03); g.add(st); }); }
  if (id === 'cake') { var c = new THREE.Group(); var base = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.035, 3, 1, false, 0, 1.0), m('#fff3e0')); base.position.y = 0.0175; c.add(base); var cr = new THREE.Mesh(new THREE.SphereGeometry(0.01, 12, 10), m('#ffffff', { roughness: 0.3 })); cr.position.set(0.02, 0.038, 0.012); c.add(cr); var st = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 10), m('#e0284f', { roughness: 0.2, clearcoat: 1 })); st.scale.y = 1.2; st.position.set(0.02, 0.048, 0.012); c.add(st); var pl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.004, 40), m('#ffffff', { roughness: 0.15, clearcoat: 1 })); c.add(pl); c.position.set(0.13, y, 0.06); g.add(c); }
  if (id === 'cosme') { var lp = new THREE.Group(); var tb = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 20), m('#cfae6b', { metalness: 1, roughness: 0.2 })); tb.rotation.z = PI / 2; lp.add(tb); var tip = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 20), m('#c9375a', { clearcoat: 1 })); tip.rotation.z = PI / 2; tip.position.x = 0.04; lp.add(tip); lp.position.set(0.12, y + 0.008, 0.1); lp.rotation.y = 0.4; g.add(lp); var pf = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.06, 0.03), m('#f9dde3', { transparent: true, opacity: 0.7, roughness: 0.05, clearcoat: 1 })); pf.position.set(-0.13, y + 0.03, 0.06); g.add(pf); var cap = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), m('#cfae6b', { metalness: 1, roughness: 0.2 })); cap.position.set(-0.13, y + 0.068, 0.06); g.add(cap); }
  if (id === 'cloth') { var geo = new THREE.PlaneGeometry(0.6, 0.5, 40, 30); var pa = geo.attributes.position; for (var i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * 30) * 0.006 + Math.cos(pa.getY(i) * 22 + pa.getX(i) * 9) * 0.004); geo.computeVertexNormals(); var cl = new THREE.Mesh(geo, m('#f4c2d0', { roughness: 0.32, sheen: new THREE.Color('#ffffff'), clearcoat: 0.3 })); cl.rotation.x = -PI / 2; cl.position.set(0, y + 0.0035, 0.04); cl.receiveShadow = true; g.add(cl); }
  g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
function setPose(hand, P) {
  applyHandPose(hand, P); hand.group.updateMatrixWorld(true);
  if (GAME.rig && GAME.hand === hand) attachArm(GAME.rig, hand);
}
function openPhotoMode(onBack, opts) {
  opts = opts || {};
  var hand = GAME.hand; if (!hand) return;
  INPUT.locked = false; PAINT.tool = 'view'; PART_SEL = null; leaveLook();
  var L = UIS.layout, prevHUD = UIS.hud; UIS.photoOpen = true;
  UIS.bands.tray.style.display = 'none'; UIS.bands.rail.style.display = 'none'; UIS.bands.railL.style.display = 'none'; updateNailNav(); setStepLabel('');
  var top = L.handTop, bottom = L.H - Math.max(SAFE.b, 8) - 150;
  setHandZone(top, bottom);
  var fs = Math.min(L.W - 40, bottom - top - 20);
  overviewView();
  var ov = el('div', null, null, UIS.bands.top); ov.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  var fr = el('div', 'pp-frame', null, ov); fr.style.width = fs + 'px'; fr.style.height = fs + 'px'; fr.style.top = ((top + bottom) / 2 - fs / 2) + 'px';
  var bar = el('div', 'pp-photobar', null, ov); bar.style.bottom = (Math.max(SAFE.b, 8) + 4) + 'px';
  var prop = null, st = { pose: 'flat', prop: 'none', filt: 0 };
  function row(items, key, fn) { var r = el('div', 'row', null, bar); items.forEach(function (it) { var o = el('div', 'pp-opt' + (st[key] === it[1] ? ' on' : ''), esc(it[0]), r); onTap(o, function () { st[key] = it[1]; [].forEach.call(r.children, function (c) { c.classList.remove('on'); }); o.classList.add('on'); fn(it[1]); }, 'uiTick'); }); }
  row(POSES.map(function (p) { return [p.name, p.id]; }), 'pose', function (id) { POSES.forEach(function (p) { if (p.id === id) setPose(hand, p); }); });
  row(PROPS.map(function (p) { return [p.name, p.id]; }), 'prop', function (id) { if (prop) RENDER.scene.remove(prop); prop = id === 'none' ? null : buildProp(id); if (prop) RENDER.scene.add(prop); });
  row(FILTERS, 'filt', function (v) { FX.filter = v; });
  var r3 = el('div', 'pp-row', null, bar); r3.style.marginTop = '2px'; r3.style.alignItems = 'center';
  btn(opts.backLabel || 'もどる', 'cream small', function () { close(); onBack && onBack(); }, 'back', r3);
  var sh = el('div', 'pp-shutter', null, r3);
  onTap(sh, function () {
    sfx('shutter'); FX.flash = 1; after(0.05, function () { FX.flash = 0.6; }); after(0.15, function () { FX.flash = 0; });
    var c = captureImage(720, 720, st.filt, fs);
    decoratePhoto(c);
    var url = c.toDataURL('image/jpeg', 0.9);
    MUSIC.jingle('photo');
    var fi = fullImage(url, '長押しで画像を保存できます', null);
    var row2 = fi.querySelector('.pp-row');
    btn('アルバムに保存', '', function () { saveToAlbum(c, opts.meta); fi.remove(); toast('アルバムに保存しました'); }, 'album', row2);
  }, false);
  btn(opts.doneLabel || 'おわる', 'small', function () { close(); if (opts.onDone) opts.onDone(); else goTitle(); }, 'check', r3);
  function close() { UIS.photoOpen = false; ov.remove(); if (prop) RENDER.scene.remove(prop); FX.filter = 0; setPose(hand, POSES[0]); UIS.bands.tray.style.display = ''; layoutChanged(); buildRails(); overviewView(); }
  return { close: close };
}
function decoratePhoto(c) {
  var g = c.getContext('2d'), W = c.width;
  g.font = '400 ' + Math.round(W * 0.045) + 'px ' + STYLE.fontLogo; g.fillStyle = 'rgba(255,255,255,.9)'; g.textAlign = 'right'; g.textBaseline = 'bottom';
  g.shadowColor = 'rgba(232,135,159,.9)'; g.shadowBlur = 8; g.fillText('Pinky Promise', W - 18, W - 14); g.shadowBlur = 0;
}

// ---- album ----------------------------------------------------------------------------------
function serializeNail(n) {
  var w = 64, h = Math.round(n.H * w / n.W), c = mkCanvas(w, h); c.getContext('2d').drawImage(n.col, 0, 0, w, h);
  return { s: n.shape.type, l: n.shape.len, c: c.toDataURL('image/png'), p: { glitType: n.p.glitType, glitCol: n.p.glitCol, chromeType: n.p.chromeType, topType: n.p.topType, magCol: n.p.magCol, magSet: n.p.magSet, magDir: n.p.magDir, magPos: n.p.magPos }, parts: (n.parts || []).map(partData) };
}
function saveToAlbum(photo, meta) {
  var t = mkCanvas(320, 320); t.getContext('2d').drawImage(photo, 0, 0, 320, 320);
  var id = 'a' + Date.now().toString(36);
  var entry = { id: id, d: Date.now(), img: t.toDataURL('image/jpeg', 0.82), meta: meta || { mode: GAME.mode }, nails: activeNails().map(serializeNail) };
  SAVE.album = SAVE.album || [];
  try { if (!lsSet('pp_album_' + id, entry)) throw 0; } catch (e) { while (SAVE.album.length) { var old = SAVE.album.shift(); try { localStorage.removeItem('pp_album_' + old.id); } catch (e2) { } if (lsSet('pp_album_' + id, entry)) break; } }
  SAVE.album.push({ id: id, d: entry.d });
  while (SAVE.album.length > 30) { var o = SAVE.album.shift(); try { localStorage.removeItem('pp_album_' + o.id); } catch (e) { } }
  persist();
}
function openAlbum() {
  var list = (SAVE.album || []).slice().reverse();
  modal('アルバム', 'ALBUM  ' + list.length + '/30', function (b, api) {
    if (!list.length) el('div', 'pp-p', 'まだ写真がありません。施術のあとに撮影して保存できます。', b);
    var g = el('div', 'pp-grid', null, b);
    list.forEach(function (a) {
      var e = lsGet('pp_album_' + a.id, null); if (!e) return;
      var th = el('div', 'pp-thumb', null, g); th.style.backgroundImage = 'url(' + e.img + ')';
      onTap(th, function () {
        var fi = fullImage(e.img, '長押しで画像を保存できます');
        var r = fi.querySelector('.pp-row');
        btn('消す', 'cream', function () { SAVE.album = SAVE.album.filter(function (x) { return x.id !== a.id; }); try { localStorage.removeItem('pp_album_' + a.id); } catch (er) { } persist(); fi.remove(); api.close(); openAlbum(); }, 'trash', r);
      });
    });
    var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); }, 'close', r);
  }, { scroll: true, reserve: 120, tapeCls: 'pink' });
}
