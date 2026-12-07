// =============================================================================
// Tool tray: tabs (下準備 / カラー / アート / パーツ / 仕上げ), option row, items
// =============================================================================
var TRAY = { tab: 'prep', el: null, opts: null, items: null, enabled: true, onAction: null, colorGroup: 'all', done: {} };
var TRAY_TABS = [
  { id: 'prep', name: '下準備', icon: 'file' }, { id: 'color', name: 'カラー', icon: 'bottle' }, { id: 'art', name: 'アート', icon: 'brush' },
  { id: 'parts', name: 'パーツ', icon: 'part' }, { id: 'finish', name: '仕上げ', icon: 'top' }
];
var TOOL_DEF = {
  file: { name: 'ファイル', icon: 'file' }, pusher: { name: 'プッシャー', icon: 'pusher' }, wipe: { name: 'ウッドスティック', icon: 'wipe' }, autoprep: { name: 'おまかせ', icon: 'auto', action: true },
  base: { name: 'ベース', icon: 'base' }, polish: { name: 'カラー', icon: 'bottle' }, mixer: { name: '調色', icon: 'mixer', action: true },
  sponge: { name: 'グラデ', icon: 'sponge' }, french: { name: 'フレンチ', icon: 'french' }, glitter: { name: 'ラメ', icon: 'glitter' }, magnet: { name: 'マグネット', icon: 'magnet' },
  mirror: { name: 'ミラー', icon: 'mirror' }, aurora: { name: 'オーロラ', icon: 'aurora' }, ink: { name: 'ニュアンス', icon: 'ink' }, marble: { name: 'マーブル', icon: 'marble' },
  tortoise: { name: 'べっ甲', icon: 'tortoise' }, stone: { name: '天然石', icon: 'stone' }, fine: { name: '細筆', icon: 'fine' }, dot: { name: 'ドット', icon: 'dot' }, draw: { name: '手描き', icon: 'draw' }, sticker: { name: 'シール', icon: 'sticker' },
  part: { name: 'ピンセット', icon: 'part' },
  top: { name: 'トップ', icon: 'top' }, cure: { name: 'ライト', icon: 'lamp', action: true }, oil: { name: 'オイル', icon: 'oil' }, copy: { name: '5本にコピー', icon: 'copy', action: true }, done: { name: '完成！', icon: 'check', action: true }
};
var ART_COLORS = ['#FFFFFF', '#141416', '#E6C27A', '#D9D9DE', '#E8879F', '#F4A9BC', '#9ED9C6', '#A9D6EE', '#CDB8E6', '#F8EBA0', '#E0284F', '#2DA66A', '#1F5FC4', '#8C6A57', '#6E1E2E'];
function owned(pack) { return !pack || (SAVE.owned && SAVE.owned[pack]) || GAME.allUnlocked; }
function buildTray(parent) {
  parent.innerHTML = '';
  var wrap = el('div', 'pp-trayin', null, parent);
  var tabs = el('div', 'pp-tabs', null, wrap);
  TRAY.tabEls = {};
  TRAY_TABS.forEach(function (t) { var e = el('div', 'pp-tab', icon(t.icon) + t.name, tabs); onTap(e, function () { setTab(t.id); }, 'uiTick'); TRAY.tabEls[t.id] = e; });
  TRAY.opts = el('div', 'pp-sub2', null, wrap);
  TRAY.items = el('div', 'pp-items pp-scroll', null, wrap); TRAY.items.style.touchAction = 'pan-x';
  TRAY.opts.style.touchAction = 'pan-x';
  TRAY.el = wrap;
  setTab(TRAY.tab || 'prep', true);
}
function trayHeight() { var oh = TRAY.opts && TRAY.opts.childNodes.length ? 36 : 0; return 6 + 34 + oh + 82 + 2; }
function setTab(id, silent) {
  TRAY.tab = id;
  for (var k in TRAY.tabEls) TRAY.tabEls[k].classList.toggle('on', k === id);
  renderItems();
  var defTool = { prep: 'file', color: 'polish', art: null, parts: 'part', finish: 'top' }[id];
  if (tabOfTool(PAINT.tool) !== id) selectTool(defTool || 'view', true); else renderOpts();
}
function tabOfTool(t) { if (/^(file|pusher|wipe)$/.test(t)) return 'prep'; if (/^(base|polish)$/.test(t)) return 'color'; if (t === 'part') return 'parts'; if (/^(top|oil)$/.test(t)) return 'finish'; if (TOOL_DEF[t]) return 'art'; return null; }
function toolsForTab(id) {
  switch (id) {
    case 'prep': return ['file', 'pusher', 'wipe', 'autoprep'];
    case 'color': return ['base'];
    case 'art': return ART_TOOLS.map(function (a) { return a.id; });
    case 'parts': return [];
    case 'finish': return ['top', 'cure', 'oil', 'wipe', 'copy', 'done'];
  }
  return [];
}
function renderItems() {
  var box = TRAY.items; box.innerHTML = '';
  var id = TRAY.tab;
  toolsForTab(id).forEach(function (t) {
    var d = TOOL_DEF[t], at = null; ART_TOOLS.forEach(function (a) { if (a.id === t) at = a; });
    var lock = at && !owned(at.pack);
    if (t === 'done' && TRAY.hideDone) return;
    var e = el('div', 'pp-tool' + (PAINT.tool === t ? ' on' : '') + (lock ? ' lock' : ''), icon(lock ? 'lock' : d.icon) + '<span>' + d.name + '</span>', box);
    if (t === 'done') { e.style.background = 'linear-gradient(180deg,#f7a9be,#e8879f)'; e.style.color = '#fff'; e.querySelector('svg').style.color = '#fff'; }
    if (t === 'cure' && TRAY.cureDue) e.appendChild(el('div', 'dot'));
    onTap(e, function () {
      if (lock) { toast('ショップで「' + (SHOP_BY_ID[at.pack] ? SHOP_BY_ID[at.pack].name : '') + '」を買うと使えます'); sfx('uiNo'); return; }
      if (d.action) { if (TRAY.onAction) TRAY.onAction(t); return; }
      selectTool(t);
    }, 'uiTick');
  });
  if (id === 'color') {
    POLISH.forEach(function (p) {
      if (!owned(p.pack)) return;
      if (TRAY.colorGroup !== 'all' && polishGroup(p) !== TRAY.colorGroup) return;
      addBottle(box, p);
    });
    (SAVE.mixes || []).forEach(function (p) { if (TRAY.colorGroup === 'all' || TRAY.colorGroup === 'mix') addBottle(box, p); });
    var mx = el('div', 'pp-tool', icon('mixer') + '<span>調色</span>', box); onTap(mx, function () { if (TRAY.onAction) TRAY.onAction('mixer'); }, 'uiTick');
  }
  if (id === 'parts') {
    PARTS.forEach(function (p) {
      var lock = !owned(p.pack);
      var e = el('div', 'pp-tool' + (PAINT.opt.part === p.id && PAINT.tool === 'part' ? ' on' : '') + (lock ? ' lock' : ''), null, box);
      var c = partThumb(p); c.style.width = '34px'; c.style.height = '34px'; e.appendChild(c);
      el('span', null, p.name.replace(/（.*?）/, ''), e);
      onTap(e, function () { if (lock) { toast('ショップで買うと使えます'); sfx('uiNo'); return; } PAINT.opt.part = p.id; selectTool('part'); }, 'uiTick');
    });
  }
  setTrayHeight(trayHeight());
}
function polishGroup(p) { if (p.mix) return 'mix'; if (p.pack) return 'shop'; var c = p.id.charAt(0); return { p: 'pastel', v: 'vivid', m: 'muted', b: 'basic', s: 'sheer', g: 'glitter' }[c] || 'basic'; }
function addBottle(box, p) {
  var e = el('div', 'pp-bottle' + (PAINT.tool === 'polish' && PAINT.polish === p.id ? ' on' : ''), '<div class="cap"></div><div class="body"></div><div class="nm"></div>', box);
  var b = e.querySelector('.body');
  var bg = p.hex;
  if (p.type === 'glitter') bg = 'radial-gradient(circle at 30% 30%,rgba(255,255,255,.8) 0 2px,transparent 3px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.7) 0 1.5px,transparent 2.5px),radial-gradient(circle at 45% 75%,rgba(255,255,255,.7) 0 1.5px,transparent 2.5px),' + p.hex;
  if (p.type === 'magnet') bg = 'linear-gradient(115deg,' + p.hex + ' 30%,' + p.mag + ' 50%,' + p.hex + ' 70%)';
  if (p.type === 'shift') bg = 'linear-gradient(135deg,' + p.hex + ',' + p.shift + ')';
  if (p.type === 'sheer') { b.style.opacity = '0.75'; }
  b.style.background = bg;
  e.querySelector('.nm').textContent = p.name;
  onTap(e, function () {
    PAINT.polish = p.id; PAINT.color = p.hex; selectTool('polish');
    sfx('capClick');
    if (typeof onPolishPicked === 'function') onPolishPicked(p);
  }, false);
}
var PART_THUMB = {};
function partThumb(p) {
  var c = mkCanvas(68, 68), g = c.getContext('2d');
  if (PART_THUMB[p.id]) { g.drawImage(PART_THUMB[p.id], 0, 0); return c; }
  g.translate(34, 34);
  var col = p.color;
  if (p.kind === 'stone') { var gr = g.createRadialGradient(-6, -6, 2, 0, 0, 22); gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, col); gr.addColorStop(1, mixHex(col, '#555', 0.4)); g.fillStyle = gr; g.beginPath(); if (p.cut === 'marquise') g.ellipse(0, 0, 11, 22, 0, 0, TAU); else if (p.cut === 'square') g.rect(-17, -17, 34, 34); else if (p.cut === 'tear') { g.moveTo(0, -22); g.quadraticCurveTo(18, 6, 0, 20); g.quadraticCurveTo(-18, 6, 0, -22); } else g.arc(0, 0, 20, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * TAU / 8; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); } g.stroke(); if (p.ab) { g.fillStyle = 'rgba(150,200,255,.35)'; g.beginPath(); g.arc(6, 6, 10, 0, TAU); g.fill(); } }
  else if (p.kind === 'pearl') { var gr = g.createRadialGradient(-7, -7, 2, 0, 0, 20 * p.size / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(0.6, col); gr.addColorStop(1, mixHex(col, '#9a8a8a', 0.5)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 9 * p.size, 0, TAU); g.fill(); }
  else if (p.kind === 'stud') { var gr = g.createLinearGradient(-20, -20, 20, 20); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.5, col); gr.addColorStop(1, mixHex(col, '#5a4020', 0.5)); g.fillStyle = gr; if (p.shape === 'star') { starPath(g, 0, 0, 22, 9, 5); g.fill(); } else if (p.shape === 'heart') { heartPath(g, 0, 2, 20); g.fill(); } else { g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); } }
  else { var c2 = stickerCanvas(p.kind === 'bear' ? 'bear' : p.kind === 'ribbon' ? 'ribbon' : 'flower'); g.drawImage(c2, -26, -26, 52, 52); }
  PART_THUMB[p.id] = c;
  var c3 = mkCanvas(68, 68); c3.getContext('2d').drawImage(c, 0, 0); return c3;
}
function selectTool(t, quiet) {
  if (PAINT.stroke) strokeEnd();
  PAINT.tool = t;
  if (t !== 'part') PART_SEL = null;
  var tb = tabOfTool(t);
  if (tb && tb !== TRAY.tab) { TRAY.tab = tb; for (var k in TRAY.tabEls) TRAY.tabEls[k].classList.toggle('on', k === tb); }
  renderItems(); renderOpts();
  if (typeof onToolChanged === 'function') onToolChanged(t);
  if (!quiet) { var d = TOOL_DEF[t]; if (d && typeof toolHint === 'function') toolHint(t); }
}
function opt(box, label, on, fn, ic) { var e = el('div', 'pp-opt' + (on ? ' on' : ''), (ic ? icon(ic) : '') + label, box); onTap(e, function () { fn(); renderOpts(); }, 'uiTick'); return e; }
function swatch(box, hex, on, fn) { var e = el('div', 'pp-sw' + (on ? ' on' : ''), null, box); e.style.background = hex; onTap(e, function () { fn(); renderOpts(); }, 'uiTick'); }
function renderOpts() {
  var b = TRAY.opts; b.innerHTML = ''; var t = PAINT.tool, O = PAINT.opt;
  var colorRow = function () { var list = ART_COLORS.slice(); (GAME.recentColors || []).forEach(function (h) { if (list.indexOf(h) < 0) list.unshift(h); }); list.slice(0, 18).forEach(function (h) { swatch(b, h, PAINT.color.toLowerCase() === h.toLowerCase(), function () { PAINT.color = h; }); }); };
  var sizes = function () { ['S', 'M', 'L'].forEach(function (s, i) { opt(b, s, (O.dot | 0) === i, function () { O.dot = i; }); }); };
  switch (t) {
    case 'file':
      NAIL_SHAPES.forEach(function (s) { opt(b, s.name, O.shape === s.id, function () { O.shape = s.id; }); });
      opt(b, '短く', false, function () { O.len = Math.max(0, O.len - 1); toast('長さ ' + O.len + 'mm', 0.8); }, 'minus');
      opt(b, '長く', false, function () { O.len = Math.min(12, O.len + 1); toast('長さ ' + O.len + 'mm', 0.8); }, 'plus');
      break;
    case 'polish': case 'base':
      [['all', 'ぜんぶ'], ['pastel', 'パステル'], ['vivid', 'ビビッド'], ['muted', 'くすみ'], ['basic', 'ベーシック'], ['sheer', 'シアー'], ['glitter', 'ラメ'], ['shop', 'ショップ'], ['mix', 'オリジナル']].forEach(function (g) { if (g[0] === 'shop' && !POLISH.some(function (p) { return p.pack && owned(p.pack); })) return; if (g[0] === 'mix' && !(SAVE.mixes || []).length) return; opt(b, g[1], TRAY.colorGroup === g[0], function () { TRAY.colorGroup = g[0]; renderItems(); }); });
      break;
    case 'sponge': case 'fine': case 'ink': colorRow(); break;
    case 'dot': sizes(); colorRow(); break;
    case 'draw': sizes(); DRAW_SHAPES.forEach(function (s) { opt(b, s.name, O.draw === s.id, function () { O.draw = s.id; }); }); colorRow(); break;
    case 'french': opt(b, '色はカラーで選択', false, function () { setTab('color'); }); break;
    case 'glitter':
      [['こまかい', 0], ['ホロ', 1], ['オーロラ', 2]].forEach(function (g) { opt(b, g[0], O.glit === g[1], function () { O.glit = g[1]; }); });
      ['#F2F4FA', '#FFD98A', '#FFC4DC', '#BFE0FF', '#E2C8FF', '#FF5A70', '#6CF0A8'].forEach(function (h) { swatch(b, h, O.glitCol === h, function () { O.glitCol = h; }); });
      break;
    case 'magnet': [['たて', 0], ['ななめ', 1], ['よこ', 2], ['ななめ2', 3]].forEach(function (g) { opt(b, g[0], (O.magDir | 0) === g[1], function () { O.magDir = g[1]; }); }); break;
    case 'mirror': [['シルバー', 0], ['ゴールド', 1]].forEach(function (g) { opt(b, g[0], (O.powder | 0) === g[1], function () { O.powder = g[1]; }); }); break;
    case 'stone': STONE_STYLES.forEach(function (s, i) { opt(b, s.name, (O.stone | 0) === i, function () { O.stone = i; }); }); break;
    case 'sticker': sizes(); STICKERS.forEach(function (s) { if (!owned(s.pack)) return; var e = el('div', 'pp-opt' + (O.sticker === s.id ? ' on' : ''), null, b); var c = stickerCanvas(s.id); var im = mkCanvas(40, 40); im.getContext('2d').drawImage(c, 0, 0, 40, 40); im.style.width = '20px'; im.style.height = '20px'; e.appendChild(im); el('span', null, s.name, e); onTap(e, function () { O.sticker = s.id; renderOpts(); }, 'uiTick'); }); break;
    case 'part':
      opt(b, '回す', false, function () { partAdjust('rot'); }, 'rotate'); opt(b, '大きく', false, function () { partAdjust('big'); }, 'plus'); opt(b, '小さく', false, function () { partAdjust('small'); }, 'minus'); opt(b, 'はずす', false, function () { partAdjust('del'); }, 'trash');
      break;
    case 'top': [['ツヤ', 'gloss'], ['マット', 'matte']].forEach(function (g) { opt(b, g[0], O.top === g[1], function () { O.top = g[1]; }); }); break;
  }
  setTrayHeight(trayHeight());
}
