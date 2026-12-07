// =============================================================================
// Menus: save, settings, pause, colour mixer, start screen
// =============================================================================
CSS_TEXT += '\n' + [
  '.pp-rl{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:1px;font:700 9px ' + STYLE.fontUI + ';color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6);white-space:nowrap;pointer-events:none;}',
  '.pp-rail{gap:18px;}',
  '.pp-step{left:12px;right:12px;transform:none;background:none;box-shadow:none;padding:0;text-align:center;white-space:normal;height:30px;display:flex;align-items:flex-end;justify-content:center;}',
  '.pp-step span{display:inline-block;padding:4px 12px;border-radius:12px;background:rgba(255,250,243,.93);box-shadow:0 2px 8px rgba(0,0,0,.18);font:700 12px ' + STYLE.fontUI + ';line-height:1.3;color:#8a5a68;}',
  '.pp-fbar{position:absolute;left:0;right:0;height:40px;display:flex;justify-content:center;gap:5px;padding:0 12px;pointer-events:none;}',
  '.pp-fchip{pointer-events:auto;position:relative;flex:1;max-width:64px;height:40px;border-radius:20px;border:2px solid #fff;background:rgba(255,250,243,.93);box-shadow:0 2px 8px rgba(40,20,30,.25);display:flex;align-items:center;justify-content:center;font:700 12px ' + STYLE.fontUI + ';color:#8a5a68;white-space:nowrap;}',
  '.pp-fchip.all{background:rgba(232,246,241,.95);color:#2e5654;}',
  '.pp-fchip.on{background:linear-gradient(180deg,#f7a9be,#e8879f);color:#fff;box-shadow:0 2px 0 #c25d78,0 3px 10px rgba(40,20,30,.3);}',
  '.pp-fchip.has::after{content:"";position:absolute;right:3px;top:3px;width:8px;height:8px;border-radius:4px;background:#5fb59c;border:1.5px solid #fff;}',
  '.pp-fchip.odd{background:rgba(60,40,50,.85);color:#e9c9d2;border-color:#8a6a78;}',
  '.pp-fchip.pp-press{transform:scale(.95);}',
  '.pp-guide{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:12px;background:#fff;border:1.5px solid #f3e3d3;}',
  '.pp-guide svg{width:26px;height:26px;flex:none;color:#c9637e;margin-top:2px;}',
  '.pp-guide b{display:block;font:900 14px ' + STYLE.fontUI + ';color:#c9637e;}',
  '.pp-guide span{display:block;font:500 12.5px ' + STYLE.fontUI + ';line-height:1.55;color:#5b3a44;}',
  '.pp-cure{position:absolute;left:50%;transform:translateX(-50%);width:220px;height:30px;border-radius:15px;background:rgba(40,26,46,.78);overflow:hidden;box-shadow:0 0 18px rgba(157,125,255,.6);}',
  '.pp-cure .fill{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#8f7bff,#d6c8ff);}',
  '.pp-cure span{position:relative;display:block;text-align:center;line-height:30px;font:700 12px ' + STYLE.fontUI + ';color:#fff;letter-spacing:.1em;}',
  '.pp-mixprev{width:84px;height:84px;border-radius:50%;margin:4px auto 8px;border:4px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.25),inset -8px -8px 0 rgba(0,0,0,.08),inset 8px 8px 0 rgba(255,255,255,.35);}',
  '.pp-mixrow{display:flex;align-items:center;gap:8px;margin:6px 0;}',
  '.pp-mixrow .pp-sw{width:30px;height:30px;}',
  '.pp-mixrow input{flex:1;}',
  '.pp-input{width:100%;height:40px;border-radius:12px;border:1.5px solid #f1dfc9;padding:0 12px;font:700 15px ' + STYLE.fontUI + ';color:#5b3a44;background:#fff;-webkit-user-select:text;user-select:text;pointer-events:auto;}',
  '.pp-palette{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-height:96px;overflow-y:auto;padding:4px;}',
  '.pp-palette .pp-sw{width:28px;height:28px;}',
  '.pp-start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;pointer-events:auto;background:radial-gradient(ellipse at 50% 40%,#3a2638,#1c1826 70%);}',
  '.pp-start .tap{font:700 18px ' + STYLE.fontUI + ';color:#ffe3ea;letter-spacing:.12em;animation:ppBlink 1.8s infinite;}',
  '.pp-start .ear{display:flex;align-items:center;gap:8px;font:500 12px ' + STYLE.fontUI + ';color:#cbb6c4;}',
  '.pp-start .ear svg{width:20px;height:20px;}',
  '.pp-start .ld{font:500 11px ' + STYLE.fontUI + ';color:#8d7a88;}'
].join('\n');

// ---- save --------------------------------------------------------------------------------
function persist() { try { if (!lsSet('pp_save_v1', SAVE)) { /* quota: drop oldest album entries */ if (SAVE.album && SAVE.album.length > 5) { SAVE.album.splice(0, 3); lsSet('pp_save_v1', SAVE); } } } catch (e) { } }

// ---- settings ----------------------------------------------------------------------------
function seg(parent, label, items, cur, fn) {
  var w = el('div', 'pp-set', null, parent); el('label', null, esc(label), w);
  var s = el('div', 'pp-seg', null, w);
  items.forEach(function (it) { var d = el('div', it[0] === cur ? 'on' : '', esc(it[1]), s); onTap(d, function () { [].forEach.call(s.children, function (c) { c.classList.remove('on'); }); d.classList.add('on'); fn(it[0]); }, 'uiTick'); });
  return w;
}
function slider(parent, label, v, fn) {
  var w = el('div', 'pp-set', null, parent); el('label', null, esc(label), w);
  var i = el('input', 'pp-slider', null, w); i.type = 'range'; i.min = 0; i.max = 100; i.value = Math.round(v * 100);
  i.addEventListener('input', function () { fn(i.value / 100); });
  i.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  return w;
}
function openSettings(onClose) {
  var s = SAVE.settings;
  return modal('設定', 'SETTINGS', function (b, api) {
    seg(b, '画質', [['auto', '自動'], ['low', '低'], ['mid', '中'], ['high', '高']], s.quality, function (v) { s.quality = v; applyQualitySetting(); persist(); });
    seg(b, '塗りアシスト', [['high', '強'], ['mid', '弱'], ['low', 'オフ']], s.assist, function (v) { s.assist = v; persist(); });
    seg(b, '読み上げ音声', [[true, 'オン'], [false, 'オフ']], s.tts !== false, function (v) { s.tts = v; if (!v) VOICE.stop(); persist(); });
    seg(b, '読み上げの速さ', [[0.85, 'ゆっくり'], [1, 'ふつう'], [1.2, 'はやい']], s.ttsRate, function (v) { s.ttsRate = v; persist(); });
    slider(b, 'BGM', s.bgm, function (v) { s.bgm = v; applyVolumes(); persist(); });
    slider(b, '効果音', s.sfx, function (v) { s.sfx = v; applyVolumes(); persist(); });
    slider(b, 'ボイス', s.voice, function (v) { s.voice = v; persist(); });
    seg(b, '怖さの強さ（営業モード）', [['normal', 'ふつう'], ['mild', 'ひかえめ']], s.scare, function (v) { s.scare = v; persist(); });
    var r = el('div', 'pp-row', null, b); btn('とじる', 'cream', function () { api.close(); }, 'close', r);
  }, { scroll: true, reserve: 120, onClose: onClose, tapeCls: 'pink' });
}
function applyQualitySetting() {
  var q = SAVE.settings.quality, Q = q === 'low' ? 0 : q === 'mid' ? 1 : q === 'high' ? 2 : detectQuality();
  if (Q !== RENDER.Q) setQuality(Q);
}

// ---- pause ----------------------------------------------------------------------------------
function openPause() {
  if (UIS.pauseOpen) return; UIS.pauseOpen = true;
  GAME.paused = true; if (PAINT.stroke) strokeEnd();
  var api = modal('ひと休み', 'PAUSE', function (b, api) {
    var l = el('div', 'pp-list', null, b);
    btn('つづける', '', function () { api.close(); }, 'play', l);
    if (typeof openNotebook === 'function' && GAME.mode === 'biz') btn('営業ノートを見る', 'cream', function () { api.close(); openNotebook(); }, 'book', l);
    btn('あそびかた', 'cream', function () { api.close(); openGuide(); }, 'hint', l);
    btn('設定', 'cream', function () { api.close(); openSettings(function () { }); }, 'gear', l);
    if (GAME.mode === 'biz') btn('この日を最初からやり直す', 'cream', function () { api.close(); if (typeof restartDay === 'function') restartDay(); }, 'rotate', l);
    btn('タイトルにもどる', 'cream', function () { api.close(); if (typeof goTitle === 'function') goTitle(); }, 'home', l);
  }, { onClose: function () { UIS.pauseOpen = false; GAME.paused = false; } });
  return api;
}

// ---- colour mixer ---------------------------------------------------------------------------
function openMixer() {
  var picks = [{ hex: PAINT.color || '#F4A9BC', w: 1 }, { hex: '#FFFFFF', w: 0 }, { hex: '#141416', w: 0 }];
  var slot = 0, prev, rows = [];
  var base = POLISH.filter(function (p) { return owned(p.pack) && p.type !== 'glitter'; }).map(function (p) { return p.hex; });
  modal('調色パレット', 'COLOR MIXER', function (b, api) {
    prev = el('div', 'pp-mixprev', null, b);
    picks.forEach(function (pk, i) {
      var r = el('div', 'pp-mixrow', null, b), sw = el('div', 'pp-sw' + (i === 0 ? ' on' : ''), null, r); sw.style.background = pk.hex;
      onTap(sw, function () { slot = i; rows.forEach(function (x, j) { x.sw.classList.toggle('on', j === i); }); }, 'uiTick');
      var inp = el('input', 'pp-slider', null, r); inp.type = 'range'; inp.min = 0; inp.max = 100; inp.value = pk.w * 100;
      inp.addEventListener('input', function () { pk.w = inp.value / 100; upd(); }); inp.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      rows.push({ sw: sw, inp: inp });
    });
    var pal = el('div', 'pp-palette pp-scroll', null, b);
    base.forEach(function (h) { var s = el('div', 'pp-sw', null, pal); s.style.background = h; onTap(s, function () { picks[slot].hex = h; rows[slot].sw.style.background = h; if (picks[slot].w < 0.05) { picks[slot].w = 0.5; rows[slot].inp.value = 50; } upd(); }, 'uiTick'); });
    var name = el('input', 'pp-input', null, b); name.placeholder = 'カラーの名前（例：ゆめいろピンク）'; name.maxLength = 14; name.style.marginTop = '8px';
    name.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    var r = el('div', 'pp-row', null, b);
    btn('やめる', 'cream', function () { api.close(); }, 'close', r);
    btn('保存して使う', '', function () {
      var hex = mixResult(); SAVE.mixes = SAVE.mixes || [];
      var id = 'mx' + Date.now().toString(36);
      var nm = (name.value || '').trim().slice(0, 14) || ('オリジナル' + (SAVE.mixes.length + 1));
      SAVE.mixes.push({ id: id, name: nm, hex: hex, type: 'cream', mix: true });
      if (SAVE.mixes.length > 24) SAVE.mixes.shift();
      POLISH_BY_ID[id] = SAVE.mixes[SAVE.mixes.length - 1];
      persist(); api.close();
      PAINT.polish = id; PAINT.color = hex; TRAY.colorGroup = 'all'; selectTool('polish'); sfx('sparkle');
      toast('「' + nm + '」を作りました');
    }, 'save', r);
    upd();
  }, { tapeCls: 'pink' });
  function mixResult() { var cs = [], ws = []; picks.forEach(function (p) { if (p.w > 0.01) { cs.push(p.hex); ws.push(p.w); } }); if (!cs.length) return '#ffffff'; return paintMix(cs, ws); }
  function upd() { prev.style.background = mixResult(); }
}
function registerMixes() { (SAVE.mixes || []).forEach(function (m) { POLISH_BY_ID[m.id] = m; }); }

// ---- start screen ("tap to start": unlocks audio + speech) ---------------------------------------
function showStart(next) {
  var o = el('div', 'pp-start', null, UI);
  var m = mirurCanvas('wave', 256); m.style.width = '120px'; m.style.height = '120px'; m.className = 'pp-bob'; o.appendChild(m);
  el('div', 'pp-logo', 'Pinky Promise<small>恐怖のネイルサロン</small>', o);
  el('div', 'tap', 'タップしてはじめる', o);
  el('div', 'ear', icon('speaker') + 'イヤホン推奨・音が出ます', o);
  var ld = el('div', 'ld', '', o);
  var go = false;
  o.addEventListener('pointerup', function () {
    if (go) return; go = true;
    audioUnlock(); VOICE.prime();
    sfx('chime');
    o.style.transition = 'opacity .5s'; o.style.opacity = '0';
    setTimeout(function () { o.remove(); next(); }, 500);
  });
  return o;
}
