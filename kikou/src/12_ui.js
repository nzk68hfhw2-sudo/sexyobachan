// ---- UI: HUD, action bar, bubbles, popups, screens ----------------------------------------
// Layout rules: nothing in the top (safe-area + 110px) band, buttons >= 56px, 16px side margins.
var UI_CSS = [
  '.kk-f{font-family:"Dela Gothic One","Hiragino Sans","Yu Gothic",sans-serif;font-weight:400;}',
  '.kk-ol{text-shadow:-2px -2px 0 #1b1b1f,2px -2px 0 #1b1b1f,-2px 2px 0 #1b1b1f,2px 2px 0 #1b1b1f,0 3px 0 #1b1b1f;}',
  '.kk-stick{position:absolute;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.16);border:3px solid rgba(255,255,255,.55);pointer-events:none;}',
  '.kk-stick .knob{position:absolute;left:32px;top:32px;width:56px;height:56px;border-radius:50%;background:rgba(255,255,255,.75);border:3px solid #1b1b1f;}',
  '#kk-hud{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;transition:opacity .25s;}',
  '#kk-hud.off{opacity:0;visibility:hidden;}',
  '.kk-top{position:absolute;top:calc(var(--top-safe) + 4px);left:16px;right:16px;display:flex;align-items:flex-start;justify-content:space-between;gap:8px;}',
  '.kk-kp{background:#1b1b1f;border:3px solid #ffd23f;border-radius:14px;padding:4px 10px 6px;min-width:128px;box-shadow:0 4px 0 rgba(0,0,0,.35);}',
  '.kk-kp .rank{font-size:11px;color:#ffd23f;white-space:nowrap;line-height:1.3;}',
  '.kk-kp .num{font-size:24px;line-height:1.05;color:#fff;white-space:nowrap;}',
  '.kk-kp .num small{font-size:11px;color:#ffd23f;margin-left:3px;}',
  '.kk-kp .bar{height:5px;background:#3a3a44;border-radius:3px;margin-top:3px;overflow:hidden;}.kk-kp .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff7a3d,#ffd23f);}',
  '.kk-mid{display:flex;flex-direction:column;align-items:center;gap:3px;flex:1;min-width:0;}',
  '.kk-clock{background:rgba(255,255,255,.92);color:#1b1b1f;border:3px solid #1b1b1f;border-radius:12px;padding:2px 10px;font-size:17px;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.3);}',
  '.kk-clock.end{background:#ff5a4a;color:#fff;animation:kkblink .6s infinite;}',
  '.kk-stars{font-size:20px;letter-spacing:2px;color:#ff3b30;height:24px;white-space:nowrap;}',
  '.kk-stars.on{animation:kkblink .5s infinite;}',
  '@keyframes kkblink{50%{opacity:.45}}',
  '.kk-btn{display:flex;align-items:center;justify-content:center;border:3px solid #1b1b1f;background:#fff;color:#1b1b1f;border-radius:16px;box-shadow:0 4px 0 #1b1b1f;font-family:inherit;font-weight:800;cursor:pointer;padding:0;margin:0;-webkit-appearance:none;appearance:none;}',
  '.kk-btn:active,.kk-btn.on{transform:translateY(3px);box-shadow:0 1px 0 #1b1b1f;}',
  '.kk-pause{width:56px;height:56px;font-size:22px;flex:none;}',
  '.kk-sub{position:absolute;left:16px;top:calc(var(--top-safe) + 72px);display:flex;flex-direction:column;gap:6px;align-items:flex-start;}',
  '.kk-map{width:104px;height:104px;border-radius:50%;border:3px solid #1b1b1f;background:#cfd6c8;box-shadow:0 3px 0 rgba(0,0,0,.3);overflow:hidden;}',
  '.kk-map canvas{width:100%;height:100%;display:block;}',
  '.kk-combo{font-size:20px;color:#ffd23f;opacity:0;transition:opacity .2s;white-space:nowrap;transform-origin:left center;}',
  '.kk-combo.show{opacity:1;}.kk-combo.bump{animation:kkbump .25s;}',
  '.kk-combo .cb{display:block;width:92px;height:5px;background:rgba(0,0,0,.5);border-radius:3px;margin-top:2px;overflow:hidden;}.kk-combo .cb i{display:block;height:100%;background:#ffd23f;}',
  '@keyframes kkbump{0%{transform:scale(1.5)}100%{transform:scale(1)}}',
  '.kk-eye{font-size:14px;background:rgba(27,27,31,.78);border-radius:10px;padding:2px 9px;white-space:nowrap;opacity:0;transition:opacity .2s;}',
  '.kk-eye.show{opacity:1;}.kk-eye b{color:#ffd23f;}',
  '.kk-hint{position:absolute;right:16px;top:calc(var(--top-safe) + 72px);max-width:58%;background:rgba(27,27,31,.78);border-radius:10px;padding:5px 9px;font-size:12px;line-height:1.35;text-align:left;}',
  '.kk-hint b{color:#ffd23f;display:block;font-size:10px;}',
  '.kk-toasts{position:absolute;left:16px;right:16px;top:calc(var(--top-safe) + 126px);display:flex;flex-direction:column;align-items:flex-end;gap:5px;}',
  '.kk-toast{background:#fff;color:#1b1b1f;border:3px solid #1b1b1f;border-radius:12px;padding:6px 12px;font-size:13px;box-shadow:0 3px 0 rgba(0,0,0,.35);animation:kktin .25s;max-width:64%;text-align:left;}',
  '.kk-toast.zukan{background:#ffd23f;}.kk-toast.warn{background:#ff5a4a;color:#fff;}.kk-toast.gift{background:#8ef0b0;}.kk-toast.out{opacity:0;transform:translateX(30px);transition:all .3s;}',
  '@keyframes kktin{0%{opacity:0;transform:translateX(40px)}100%{opacity:1;transform:none}}',
  '.kk-pops{position:absolute;left:50%;top:40%;width:0;height:0;}',
  '.kk-pop{position:absolute;left:0;top:0;white-space:nowrap;font-size:22px;color:#fff;transform:translate(-50%,0);animation:kkpop 1s forwards;}',
  '.kk-pop.mid{color:#ffd23f;font-size:24px;}.kk-pop.big{color:#ff8a3d;font-size:28px;animation-duration:1.5s;}.kk-pop.dim{color:#cfd3da;font-size:17px;}',
  '@keyframes kkpop{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}15%{opacity:1;transform:translate(-50%,0) scale(1.15)}30%{transform:translate(-50%,-6px) scale(1)}100%{opacity:0;transform:translate(-50%,-70px) scale(1)}}',
  '.kk-tags{position:absolute;left:50%;top:calc(40% + 34px);transform:translateX(-50%);display:flex;gap:4px;white-space:nowrap;opacity:0;transition:opacity .2s;}',
  '.kk-tags.show{opacity:1;}.kk-tags span{background:#ff5a8a;border:2px solid #1b1b1f;border-radius:8px;padding:0 6px;font-size:11px;}',
  '.kk-bub{position:absolute;left:0;top:0;background:#fff;color:#1b1b1f;border:2.5px solid #1b1b1f;border-radius:12px;padding:3px 9px;font-size:13px;white-space:nowrap;transform:translate(-50%,-100%);display:none;will-change:transform;}',
  '.kk-bub:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#1b1b1f;border-bottom:0;}',
  '.kk-bub.cop{background:#dbe8ff;}',
  '.kk-banner{position:absolute;left:16px;right:16px;top:calc(var(--top-safe) + 214px);text-align:center;pointer-events:none;opacity:0;transform:scale(.6);transition:all .3s cubic-bezier(.2,1.6,.4,1);}',
  '.kk-banner.show{opacity:1;transform:scale(1);}',
  '.kk-banner .a{font-size:22px;color:#fff;}.kk-banner .b{font-size:38px;color:#ffd23f;line-height:1.2;}.kk-banner .c{display:inline-block;margin-top:6px;font-size:13px;background:#1b1b1f;border-radius:10px;padding:4px 10px;}',
  // bottom controls
  '.kk-bar{position:absolute;left:0;right:0;bottom:calc(var(--bot-safe) + 2px);height:74px;overflow-x:auto;overflow-y:hidden;white-space:nowrap;padding:4px 16px;scrollbar-width:none;text-align:center;touch-action:none;}',
  '.kk-bar::-webkit-scrollbar{display:none;}',
  '.kk-chip{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;vertical-align:top;width:62px;height:62px;margin-right:6px;border:3px solid #1b1b1f;border-radius:14px;background:#fff;color:#1b1b1f;box-shadow:0 4px 0 #1b1b1f;position:relative;}',
  '.kk-chip i{font-style:normal;font-size:24px;line-height:1.1;}.kk-chip span{font-size:9px;line-height:1.1;max-width:58px;overflow:hidden;white-space:nowrap;}',
  '.kk-chip.sel{background:#ffd23f;}.kk-chip.act{background:#ff5a4a;color:#fff;transform:translateY(3px);box-shadow:0 1px 0 #1b1b1f;}',
  '.kk-chip.lock{background:#8d9099;color:#4a4d55;box-shadow:0 4px 0 #4a4d55;border-color:#4a4d55;}',
  '.kk-chip .fr{position:absolute;left:5px;right:5px;bottom:3px;height:3px;background:#d8dbe0;border-radius:2px;overflow:hidden;}.kk-chip .fr b{display:block;height:100%;background:#2fbf6a;}',
  '.kk-chip .key{position:absolute;left:3px;top:1px;font-size:9px;color:#8d9099;}',
  '.kk-do{position:absolute;right:16px;bottom:calc(var(--bot-safe) + 88px);width:88px;height:88px;border-radius:50%;flex-direction:column;background:#ffd23f;font-size:11px;line-height:1.15;}',
  '.kk-do i{font-style:normal;font-size:30px;line-height:1;}.kk-do.act{background:#ff5a4a;color:#fff;}',
  '.kk-jump{position:absolute;right:114px;bottom:calc(var(--bot-safe) + 84px);width:66px;height:66px;border-radius:50%;font-size:12px;flex-direction:column;}',
  '.kk-jump i{font-style:normal;font-size:20px;line-height:1;}',
  '.kk-int{position:absolute;right:16px;bottom:calc(var(--bot-safe) + 188px);min-height:56px;padding:0 16px;border-radius:28px;background:#8ef0b0;font-size:14px;display:none;white-space:nowrap;}',
  '.kk-int.show{display:flex;}.kk-int kbd{font:inherit;background:#1b1b1f;color:#fff;border-radius:6px;padding:0 6px;margin-right:6px;font-size:12px;}',
  '.kk-keys{position:absolute;left:16px;bottom:calc(var(--bot-safe) + 84px);font-size:11px;line-height:1.5;background:rgba(27,27,31,.6);border-radius:10px;padding:6px 10px;text-align:left;}',
  // screens
  '.kk-scr{position:absolute;left:0;top:0;right:0;bottom:0;display:none;flex-direction:column;align-items:center;justify-content:center;padding:calc(var(--top-safe) + 8px) 16px calc(var(--bot-safe) + 8px);pointer-events:auto;text-align:center;}',
  '.kk-scr.show{display:flex;}.kk-scr.dim{background:rgba(20,22,30,.62);}',
  '.kk-card{background:#fffdf4;color:#1b1b1f;border:4px solid #1b1b1f;border-radius:20px;box-shadow:0 8px 0 rgba(0,0,0,.4);padding:16px;width:100%;max-width:430px;max-height:100%;display:flex;flex-direction:column;}',
  '.kk-card h2{margin:0 0 8px;font-size:22px;font-weight:400;}',
  '.kk-scroll{overflow-y:auto;touch-action:none;flex:1;min-height:0;}',
  '.kk-big{min-height:58px;padding:0 18px;font-size:18px;width:100%;margin-top:10px;}',
  '.kk-big.y{background:#ffd23f;}.kk-big.r{background:#ff5a4a;color:#fff;}.kk-big.g{background:#8ef0b0;}.kk-big small{font-size:11px;margin-left:8px;opacity:.75;}',
  '.kk-logo{font-size:44px;line-height:1.05;color:#ffd23f;transform:rotate(-4deg);margin-bottom:2px;}',
  '.kk-logo span{display:block;}.kk-logo .l2{color:#fff;font-size:34px;}.kk-logo .l3{display:inline-block;background:#ff5a4a;color:#fff;border:4px solid #1b1b1f;border-radius:14px;padding:0 12px;font-size:36px;transform:rotate(6deg);text-shadow:none;margin-top:2px;}',
  '.kk-tag{font-size:13px;margin:8px 0 6px;background:#1b1b1f;border-radius:10px;padding:3px 12px;}',
  '.kk-menu{width:100%;max-width:340px;display:flex;flex-direction:column;align-items:center;}',
  '.kk-title{justify-content:space-between;}.kk-ttop{display:flex;flex-direction:column;align-items:center;}.kk-title .kk-big{min-height:56px;margin-top:8px;}',
  '@media (orientation:landscape){.kk-title{flex-direction:row;justify-content:space-around;align-items:center;}.kk-title .kk-menu{max-width:300px;}}',
  '.kk-foot{font-size:11px;margin-top:10px;opacity:.9;background:rgba(27,27,31,.6);border-radius:10px;padding:3px 10px;}',
  '.kk-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:2px dashed #d9d3c2;font-size:14px;text-align:left;}',
  '.kk-row input[type=range]{width:55%;height:32px;accent-color:#ff5a4a;}',
  '.kk-seg{display:flex;gap:4px;}.kk-seg button{min-width:52px;min-height:44px;font-size:11px;border-radius:10px;box-shadow:0 3px 0 #1b1b1f;}.kk-seg button.sel{background:#ffd23f;}',
  '.kk-z{display:flex;gap:8px;align-items:center;padding:7px 2px;border-bottom:2px dashed #d9d3c2;text-align:left;}',
  '.kk-z .ic{width:34px;height:34px;border-radius:10px;border:3px solid #1b1b1f;display:flex;align-items:center;justify-content:center;font-size:17px;background:#e6e2d6;flex:none;}',
  '.kk-z.done .ic{background:#ffd23f;}.kk-z .nm{font-size:14px;}.kk-z .ht{font-size:11px;color:#6a6d75;font-weight:500;}.kk-z .pt{margin-left:auto;font-size:11px;color:#c0452c;white-space:nowrap;}',
  '.kk-z:not(.done) .nm{color:#8d9099;}',
  '.kk-news{background:#f4efe1;border:3px solid #1b1b1f;border-radius:6px;padding:8px 10px;text-align:left;margin-bottom:8px;}',
  '.kk-news .hd{display:flex;justify-content:space-between;border-bottom:3px double #1b1b1f;font-size:11px;padding-bottom:2px;margin-bottom:5px;}',
  '.kk-news .hl{font-size:21px;line-height:1.2;}.kk-news .sb{font-size:12px;margin-top:4px;font-weight:500;line-height:1.45;}',
  '.kk-st{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;font-size:13px;text-align:left;margin:4px 0;}',
  '.kk-st div{display:flex;justify-content:space-between;border-bottom:2px dashed #d9d3c2;padding:3px 0;}.kk-st b{color:#c0452c;}',
  '.kk-tot{font-size:30px;color:#c0452c;line-height:1.1;}.kk-tot small{font-size:13px;color:#1b1b1f;}',
  '.kk-rb{height:14px;background:#e0dbcc;border:3px solid #1b1b1f;border-radius:9px;overflow:hidden;margin:4px 0 2px;}.kk-rb i{display:block;height:100%;background:linear-gradient(90deg,#ff7a3d,#ffd23f);transition:width 1.2s;}',
  '.kk-talk{position:absolute;left:16px;right:16px;bottom:calc(var(--bot-safe) + 10px);max-width:460px;margin:0 auto;}',
  '.kk-cop{display:flex;gap:10px;align-items:center;text-align:left;font-size:15px;margin-bottom:4px;}.kk-cop i{font-style:normal;font-size:38px;}',
  '.kk-hats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px;}',
  '.kk-hats button{min-height:72px;flex-direction:column;font-size:12px;border-radius:14px;}.kk-hats button i{font-style:normal;font-size:24px;}.kk-hats button.sel{background:#ffd23f;}.kk-hats button.lock{background:#b9bcc4;color:#666;}',
  '.kk-how{text-align:left;font-size:14px;line-height:1.6;font-weight:500;}.kk-how b{color:#c0452c;font-weight:800;}',
  '.kk-fade{position:absolute;left:0;top:0;right:0;bottom:0;background:#000;opacity:0;pointer-events:none;transition:opacity .35s;}.kk-fade.on{opacity:1;}',
  '@media (orientation:landscape) and (max-height:520px){.kk-hint{display:none;}.kk-toasts{top:calc(var(--top-safe) + 4px);right:84px;left:40%;}.kk-toast{max-width:100%;font-size:12px;}.kk-banner{top:calc(var(--top-safe) + 64px);}.kk-banner .b{font-size:28px;}.kk-sub{flex-direction:row;align-items:center;}.kk-card{padding:10px;}.kk-keys{display:none !important;}.kk-hint{max-width:34%;}.kk-map{width:84px;height:84px;}.kk-logo{font-size:32px;}.kk-logo .l2{font-size:24px;}.kk-logo .l3{font-size:26px;}.kk-big{min-height:56px;margin-top:6px;}.kk-do{bottom:calc(var(--bot-safe) + 84px);}.kk-int{bottom:calc(var(--bot-safe) + 96px);right:200px;}}'
].join('\n');

var HUD = {}, SCR = {}, BUBS = [], TOUCH_UI = false;
function initUI() {
  var h = HUD.root = el('div', 'off', '', UI); h.id = 'kk-hud';
  var top = el('div', 'kk-top', '', h);
  HUD.kp = el('div', 'kk-kp', '<div class="rank"></div><div class="num kk-f">0<small>KP</small></div><div class="bar"><i></i></div>', top);
  var mid = el('div', 'kk-mid', '', top);
  HUD.clock = el('div', 'kk-clock kk-f', '9:00', mid); HUD.stars = el('div', 'kk-stars kk-ol', '', mid);
  HUD.pause = el('button', 'kk-btn kk-pause', '⏸', top); onTap(HUD.pause, function () { pauseGame(); });
  var sub = el('div', 'kk-sub', '', h);
  HUD.map = el('div', 'kk-map', '<canvas width="208" height="208"></canvas>', sub); HUD.mapC = HUD.map.firstChild.getContext('2d');
  HUD.combo = el('div', 'kk-combo kk-f kk-ol', '', sub); HUD.eye = el('div', 'kk-eye', '', sub);
  HUD.hint = el('div', 'kk-hint', '', h);
  HUD.toasts = el('div', 'kk-toasts', '', h);
  HUD.pops = el('div', 'kk-pops kk-f kk-ol', '', h); HUD.tags = el('div', 'kk-tags', '', h);
  HUD.bubs = el('div', '', '', h);
  for (var i = 0; i < 8; i++) BUBS.push({ el: el('div', 'kk-bub', '', HUD.bubs), t: 0, who: null });
  HUD.banner = el('div', 'kk-banner kk-f kk-ol', '<div class="a"></div><div class="b"></div><div class="c"></div>', UI);
  HUD.bar = el('div', 'kk-bar kk-scroll pe', '', h);
  HUD.bar.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  HUD.doBtn = el('button', 'kk-btn kk-do', '', h); onPress(HUD.doBtn, function () { audioInit(); press('act'); });
  HUD.jump = el('button', 'kk-btn kk-jump', '<i>⤴</i>ジャンプ', h); onPress(HUD.jump, function () { press('jump'); INPUT.jumpHeld = true; }, function () { INPUT.jumpHeld = false; });
  HUD.int = el('button', 'kk-btn kk-int', '', h); onPress(HUD.int, function () { press('interact'); });
  HUD.keys = el('div', 'kk-keys', 'WASD 移動 ／ マウスドラッグ 視点 ／ Space ジャンプ<br>1〜0・F 奇行 ／ Q,R 選択 ／ E 調べる ／ Esc ポーズ', h);
  HUD.fade = el('div', 'kk-fade', '', UI);
  buildScreens();
  dragScroll(HUD.bar, true);
  var sl = UI.querySelectorAll('.kk-scr .kk-scroll'); for (var q = 0; q < sl.length; q++) dragScroll(sl[q], false);
}
function showScreen(name) { for (var k in SCR) SCR[k].classList.toggle('show', k === name); HUD.fadeTimer = 0; }
function fadeTo(on) { HUD.fade.classList.toggle('on', !!on); }

// ---- action bar ---------------------------------------------------------------------------------
function buildActBar() {
  var b = HUD.bar; b.innerHTML = ''; HUD.chips = [];
  var r = curRank(), n = 0;
  for (var i = 0; i < ACTS.length; i++) (function (a) {
    var un = r >= a.rank;
    var c = el('div', 'kk-chip pe' + (un ? '' : ' lock'), '<i>' + (un ? a.icon : '🔒') + '</i><span>' + (un ? a.name : RANKS[a.rank].name) + '</span>' + (un ? '<div class="fr"><b></b></div>' : ''), b);
    if (un) { n++; if (n <= 10) el('span', 'key', String(n % 10), c); }
    var sx = 0, moved = false;
    c.addEventListener('pointerdown', function (e) { sx = e.clientX; moved = false; });
    c.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - sx) > 10) moved = true; });
    c.addEventListener('click', function (e) { e.stopPropagation(); audioInit(); if (moved) return; if (!un) { toast('🔒 ランク「' + RANKS[a.rank].name + '」で解放（' + fmt(RANKS[a.rank].kp) + 'KP）'); SFX.back(); return; } selectAct(a); doAct(a); });
    HUD.chips.push({ el: c, a: a, fr: un ? c.querySelector('.fr b') : null });
  })(ACTS[i]);
  if (!actUnlocked(ACT_SEL)) ACT_SEL = ACTS[0];
  hudActState();
}
function scrollActBar() { for (var i = 0; i < HUD.chips.length; i++) if (HUD.chips[i].a === ACT_SEL) { var e = HUD.chips[i].el; HUD.bar.scrollLeft = e.offsetLeft - HUD.bar.clientWidth / 2 + 31; } }
function hudActState() {
  if (!HUD.chips) return;
  for (var i = 0; i < HUD.chips.length; i++) { var c = HUD.chips[i]; c.el.classList.toggle('sel', c.a === ACT_SEL); c.el.classList.toggle('act', !!PL && PL.act === c.a); }
  var active = PL && PL.act && PL.act.kind === 'hold' && PL.act === ACT_SEL;
  HUD.doBtn.innerHTML = '<i>' + ACT_SEL.icon + '</i>' + (active ? 'やめる' : ACT_SEL.name.length > 6 ? ACT_SEL.name.slice(0, 6) + '…' : ACT_SEL.name);
  HUD.doBtn.classList.toggle('act', !!active);
}
function hudComboBump() { var c = HUD.combo; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
function hudStars() { var s = GAME.stars; HUD.stars.textContent = s ? '★★★'.slice(0, s) + '☆☆☆'.slice(0, 3 - s) : ''; HUD.stars.classList.toggle('on', s >= 2); }

// ---- toasts / popups / banner / bubbles -------------------------------------------------------------
function toast(text, cls) {
  if (!HUD.toasts) return;
  while (HUD.toasts.children.length >= 2) HUD.toasts.removeChild(HUD.toasts.firstChild);
  var t = el('div', 'kk-toast ' + (cls || ''), text, HUD.toasts);
  setTimeout(function () { t.classList.add('out'); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 320); }, cls === 'zukan' || cls === 'gift' ? 3600 : 2600);
}
var POP_N = 0;
function popup(text, cls) {
  if (!HUD.pops || HUD.pops.children.length > 7) return;
  var p = el('div', 'kk-pop ' + (cls || ''), text, HUD.pops); POP_N++;
  p.style.left = ((POP_N % 3) - 1) * 34 + 'px'; p.style.top = (cls === 'big' ? -46 : (POP_N % 2) * 12) + 'px';
  setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, cls === 'big' ? 1500 : 1000);
}
var BANNER_T = null;
function showBanner(a, b, c) {
  var e = HUD.banner; e.children[0].textContent = a; e.children[1].textContent = b; e.children[2].textContent = c || ''; e.children[2].style.display = c ? 'inline-block' : 'none';
  e.classList.add('show'); clearTimeout(BANNER_T); BANNER_T = setTimeout(function () { e.classList.remove('show'); }, 3200);
}
function bubble(who, text, dur) {
  var b = null, i;
  for (i = 0; i < BUBS.length; i++) if (BUBS[i].who === who) { b = BUBS[i]; break; }
  if (!b) for (i = 0; i < BUBS.length; i++) if (BUBS[i].t <= 0) { b = BUBS[i]; break; }
  if (!b) { b = BUBS[0]; for (i = 1; i < BUBS.length; i++) if (BUBS[i].t < b.t) b = BUBS[i]; }
  b.who = who; b.t = dur || 2.2; b.el.textContent = text; b.el.classList.toggle('cop', who.type === 'police');
}
function sayAt(x, y, z, text, dur) { bubble({ x: x, y: 0, z: z, h: y, fixed: true }, text, dur); }
var _bv = null;
function updateBubbles(dt) {
  _bv = _bv || new THREE.Vector3(); var cam = RENDER.camera, w = RENDER.w, h = RENDER.h;
  for (var i = 0; i < BUBS.length; i++) {
    var b = BUBS[i]; if (b.t <= 0) { if (b.who) { b.who = null; b.el.style.display = 'none'; } continue; }
    b.t -= dt; var o = b.who;
    _bv.set(o.x, (o.y || 0) + o.h + 0.12, o.z); var dist = _bv.distanceTo(cam.position); _bv.project(cam);
    if (_bv.z > 1 || dist > 34 || Math.abs(_bv.x) > 1.1 || Math.abs(_bv.y) > 1.1) { b.el.style.display = 'none'; continue; }
    var sx = (_bv.x * 0.5 + 0.5) * w, sy = (-_bv.y * 0.5 + 0.5) * h, sc = clamp(1.25 - dist / 30, 0.6, 1.1);
    b.el.style.display = 'block'; b.el.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) translate(-50%,-100%) scale(' + sc.toFixed(2) + ')';
    b.el.style.opacity = b.t < 0.3 ? b.t / 0.3 : 1;
  }
}

// ---- minimap ---------------------------------------------------------------------------------------------
var MAPBASE = null, MAP_S = 2.2; // px per metre
function buildMapBase() {
  var c = document.createElement('canvas'); c.width = Math.ceil(164 * MAP_S); c.height = Math.ceil(146 * MAP_S); var g = c.getContext('2d');
  function R(col, x0, z0, x1, z1) { g.fillStyle = col; g.fillRect((x0 + 82) * MAP_S, (z0 + 84) * MAP_S, (x1 - x0) * MAP_S, (z1 - z0) * MAP_S); }
  R('#cfcabd', -82, -84, 82, 62); R('#70747c', -82, -4, 82, 4); R('#70747c', 44, -52, 50, -4); R('#70747c', -46, -40, -40, -4); R('#70747c', -74, -44, -46, -24); R('#70747c', 28, 9, 60, 27);
  R('#dba17c', -4, -58, 4, -7); R('#ecdcb8', -24, 7, 24, 42); R('#86c267', -74, 9, -28, 54); R('#c9b083', -16, -80, 16, -58); R('#78b060', -78, -80, -16, -60); R('#78b060', 16, -80, 78, -60);
  g.fillStyle = '#5fc0ee'; g.beginPath(); g.arc((0 + 82) * MAP_S, (24 + 84) * MAP_S, 4.6 * MAP_S, 0, TAU); g.fill(); g.beginPath(); g.arc((SPOT.pond.x + 82) * MAP_S, (SPOT.pond.z + 84) * MAP_S, 4.8 * MAP_S, 0, TAU); g.fill();
  for (var i = 0; i < COLS.length; i++) { var k = COLS[i]; if (k.tag === 'bld' || k.tag === 'koban' || k.tag === 'wc') R(k.tag === 'koban' ? '#5a7fd0' : '#8a8478', k.minx, k.minz, k.maxx, k.maxz); else if (k.tag === 'tree') { g.fillStyle = '#3f8f3a'; g.beginPath(); g.arc((k.minx + k.maxx) / 2 * MAP_S + 82 * MAP_S, (k.minz + k.maxz) / 2 * MAP_S + 84 * MAP_S, 1.6 * MAP_S, 0, TAU); g.fill(); } }
  g.fillStyle = '#d8382c'; g.fillRect((-4 + 82) * MAP_S, (-61 + 84) * MAP_S, 8 * MAP_S, 1.5 * MAP_S);
  MAPBASE = c;
}
function drawMap() {
  var g = HUD.mapC, S = 208, c = S / 2, sc = 1.5;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#b9b4a8'; g.fillRect(0, 0, S, S);
  g.translate(c, c); g.rotate(PL.camYaw - PI); g.scale(sc, sc); g.translate(-(PL.x + 82) * MAP_S, -(PL.z + 84) * MAP_S);
  g.drawImage(MAPBASE, 0, 0);
  function dot(x, z, r, col) { g.fillStyle = col; g.beginPath(); g.arc((x + 82) * MAP_S, (z + 84) * MAP_S, r, 0, TAU); g.fill(); }
  for (var i = 0; i < NPCS.length; i++) { var n = NPCS[i]; dot(n.x, n.z, 2.6, WATCHING[n.st] ? '#ffd23f' : n.st === 'flee' ? '#ff5a4a' : '#ffffff'); }
  for (i = 0; i < CARS.length; i++) dot(CARS[i].x, CARS[i].z, 3, '#33363c');
  for (i = 0; i < POLICE.length; i++) if (POLICE[i].st !== 'off') dot(POLICE[i].x, POLICE[i].z, 4.2, (Math.floor(now() * 4) % 2) ? '#2a5fff' : '#ff3b30');
  g.setTransform(1, 0, 0, 1, c, c); g.rotate(PL.camYaw - PL.yaw);
  g.fillStyle = '#ff3b30'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.stroke(); g.fill();
}

// ---- per-frame HUD -------------------------------------------------------------------------------------------
var HUD_T = 0, HINT_I = 0, HINT_T = 0, KP_SHOWN = -1;
function updateHUD(dt) {
  HUD_T += dt; updateBubbles(dt);
  var kp = Math.floor(GAME.kp);
  if (kp !== KP_SHOWN) { KP_SHOWN = kp; HUD.kp.children[1].firstChild.nodeValue = fmt(kp); }
  var c = GAME.combo, ce = HUD.combo;
  if (c >= 2) { ce.classList.add('show'); ce.innerHTML = c + ' COMBO <small>×' + comboMult().toFixed(2) + '</small><span class="cb"><i style="width:' + clamp(GAME.comboT / 7 * 100, 0, 100).toFixed(0) + '%"></i></span>'; } else ce.classList.remove('show');
  if (PL.kik && PL.kik.kps) { HUD.eye.classList.add('show'); HUD.eye.innerHTML = KIK.watch > 0 ? '👁 <b>' + KIK.watch + '</b>人が見ている' : '👁 だれも見ていない…'; } else HUD.eye.classList.remove('show');
  var tg = KIK.tagT > 0 && KIK.tags && KIK.tags.length;
  HUD.tags.classList.toggle('show', !!tg); if (tg) { var s = KIK.tags.join('|'); if (s !== HUD.tagStr) { HUD.tagStr = s; HUD.tags.innerHTML = '<span>' + KIK.tags.join('</span><span>') + '</span>'; } }
  var it = NEAR_IT; if (it !== HUD.lastIt) { HUD.lastIt = it; HUD.int.classList.toggle('show', !!it); if (it) HUD.int.innerHTML = (TOUCH_UI ? '' : '<kbd>E</kbd>') + it.label; }
  if (Math.floor(HUD_T * 12) !== Math.floor((HUD_T - dt) * 12)) drawMap();
  if (Math.floor(HUD_T * 2) !== Math.floor((HUD_T - dt) * 2)) { // twice a second
    var tot = totalKP(), r = rankOf(tot), nx = RANKS[r + 1];
    HUD.kp.children[0].textContent = RANKS[r].name; HUD.kp.children[2].firstChild.style.width = (nx ? clamp((tot - RANKS[r].kp) / (nx.kp - RANKS[r].kp) * 100, 0, 100) : 100) + '%';
    if (GAME.free) { HUD.clock.textContent = 'フリー'; HUD.clock.classList.remove('end'); }
    else { var m = 9 * 60 + GAME.time / GAME.dayLen * 9 * 60, hh = Math.floor(m / 60), mm = Math.floor(m % 60 / 10) * 10; HUD.clock.textContent = GAME.day + '日目 ' + hh + ':' + (mm < 10 ? '0' : '') + mm; HUD.clock.classList.toggle('end', GAME.dayLen - GAME.time < 30); }
    for (var i = 0; i < HUD.chips.length; i++) if (HUD.chips[i].fr) HUD.chips[i].fr.style.width = (freshOf(HUD.chips[i].a.id) * 100).toFixed(0) + '%';
    var touch = isTouchDevice(); if (touch !== TOUCH_UI || HUD.keysInit == null) { TOUCH_UI = touch; HUD.keysInit = 1; HUD.keys.style.display = touch ? 'none' : 'block'; HUD.lastIt = undefined; }
    HINT_T -= 0.5; if (HINT_T <= 0) nextHint();
  }
}
function nextHint() {
  HINT_T = 9; var todo = [], r = curRank();
  for (var i = 0; i < ZUKAN.length; i++) if (!SAVE.zukan[ZUKAN[i].id]) todo.push(ZUKAN[i]);
  if (!todo.length) { HUD.hint.innerHTML = '<b>📖 奇行図鑑</b>コンプリート！'; return; }
  var z = todo[Math.min(todo.length - 1, (HINT_I++) % Math.min(todo.length, 6))];
  HUD.hint.innerHTML = '<b>📖 つぎの奇行（' + zukanCount() + '/' + ZUKAN.length + '）</b>' + z.hint;
}

// ---- screens ---------------------------------------------------------------------------------------------------
function bigBtn(parent, html, cls, fn) { var b = el('button', 'kk-btn kk-big ' + (cls || ''), html, parent); onTap(b, function () { audioInit(); SFX.ui(); fn(); }); return b; }
function buildScreens() {
  var s;
  // title
  s = SCR.title = el('div', 'kk-scr kk-title', '', UI);
  var tt = el('div', 'kk-ttop', '', s);
  el('div', 'kk-logo kk-f kk-ol', '<span>奇行</span><span class="l2">シミュレーター</span><span class="l3">3D</span>', tt);
  el('div', 'kk-tag', '〜 人前でやるほど、えらい 〜', tt);
  var m = el('div', 'kk-menu', '', s);
  HUD.tStart = bigBtn(m, '▶ はじめる', 'y', function () { startGame(false); });
  HUD.tFree = bigBtn(m, '🕊 フリーモード<small>時間無制限</small>', '', function () { startGame(true); });
  HUD.tZukan = bigBtn(m, '📖 奇行図鑑', '', function () { openZukan('title'); });
  bigBtn(m, '⚙ せってい', '', function () { openSettings('title'); });
  HUD.tFoot = el('div', 'kk-foot', '', m);
  // how to play
  s = SCR.how = el('div', 'kk-scr dim', '', UI); var c = el('div', 'kk-card', '<h2 class="kk-f">あそびかた</h2>', s);
  HUD.howBody = el('div', 'kk-how kk-scroll', '', c);
  bigBtn(c, 'わかった（わかってない）', 'y', function () { SAVE.tutDone = 1; writeSave(); showScreen(null); beginDay(); });
  // pause
  s = SCR.pause = el('div', 'kk-scr dim', '', UI); c = el('div', 'kk-card', '<h2 class="kk-f">ひとやすみ</h2>', s);
  bigBtn(c, '▶ つづける', 'y', function () { resumeGame(); });
  bigBtn(c, '📖 奇行図鑑', '', function () { openZukan('pause'); });
  bigBtn(c, '⚙ せってい', '', function () { openSettings('pause'); });
  HUD.pEnd = bigBtn(c, '🌇 今日はもう帰る', '', function () { showScreen(null); endDay(); });
  bigBtn(c, '🏠 タイトルへ', 'r', function () { toTitle(true); });
  // settings
  s = SCR.settings = el('div', 'kk-scr dim', '', UI); c = el('div', 'kk-card', '<h2 class="kk-f">せってい</h2>', s);
  var body = el('div', 'kk-scroll', '', c);
  function slider(label, key, min, max, cb) { var r = el('div', 'kk-row', '<span>' + label + '</span>', body), i = el('input', 'pe', '', r); i.type = 'range'; i.min = min; i.max = max; i.step = 0.05; i.value = SAVE.settings[key]; i.addEventListener('input', function () { SAVE.settings[key] = +i.value; if (cb) cb(); }); i.addEventListener('change', function () { writeSave(); SFX.pop(); }); i.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); }
  slider('🎵 音楽', 'bgm', 0, 1, applyVolumes); slider('🔊 効果音', 'sfx', 0, 1, applyVolumes); slider('👆 視点の速さ', 'sens', 0.4, 2.2);
  var qr = el('div', 'kk-row', '<span>🖥 画質</span>', body), seg = el('div', 'kk-seg', '', qr); HUD.qBtns = [];
  ['AUTO', 'LOW', 'MEDIUM', 'HIGH'].forEach(function (q) { var b = el('button', 'kk-btn', q === 'AUTO' ? '自動' : q === 'LOW' ? '低' : q === 'MEDIUM' ? '中' : '高', seg); onTap(b, function () { SAVE.settings.quality = q; RENDER.autoDropped = false; applyQuality(); resizeRender(); writeSave(); SFX.ui(); refreshSettings(); }); HUD.qBtns.push([b, q]); });
  var ir = el('div', 'kk-row', '<span>↕ 上下の視点を反転</span>', body), ib = el('button', 'kk-btn', '', ir); ib.style.cssText = 'min-width:72px;min-height:44px;font-size:13px;'; HUD.invBtn = ib;
  onTap(ib, function () { SAVE.settings.invertY = !SAVE.settings.invertY; writeSave(); SFX.ui(); refreshSettings(); });
  var dr = el('div', 'kk-row', '<span>🗑 セーブデータ</span>', body), db = el('button', 'kk-btn', '消す', dr); db.style.cssText = 'min-width:72px;min-height:44px;font-size:13px;background:#ff5a4a;color:#fff;';
  var armed = 0; onTap(db, function () { if (!armed) { armed = 1; db.textContent = '本当に？'; setTimeout(function () { armed = 0; db.textContent = '消す'; }, 2500); return; } resetSave(); SFX.fail(); toTitle(false); });
  bigBtn(c, 'もどる', 'y', function () { showScreen(HUD.setBack); });
  // zukan
  s = SCR.zukan = el('div', 'kk-scr dim', '', UI); c = el('div', 'kk-card', '', s);
  HUD.zHead = el('h2', 'kk-f', '', c); HUD.zBody = el('div', 'kk-scroll', '', c);
  bigBtn(c, 'もどる', 'y', function () { showScreen(HUD.zBack); });
  // hats
  s = SCR.hats = el('div', 'kk-scr dim', '', UI); c = el('div', 'kk-card', '<h2 class="kk-f">電話ボックスで変身</h2><div style="font-size:12px;font-weight:500">かぶりものをすると、奇行ポイントにボーナス。</div>', s);
  HUD.hatBody = el('div', 'kk-hats', '', c);
  bigBtn(c, 'これで行く', 'y', function () { showScreen(null); resumeGame(true); });
  // police talk
  s = SCR.talk = el('div', 'kk-scr', '', UI); c = el('div', 'kk-card kk-talk', '', s);
  HUD.talkTop = el('div', 'kk-cop', '', c); HUD.talkBody = el('div', '', '', c);
  // result
  s = SCR.result = el('div', 'kk-scr dim', '', UI); c = el('div', 'kk-card', '', s);
  HUD.resBody = el('div', 'kk-scroll', '', c); HUD.resBtns = el('div', '', '', c);
}
function refreshSettings() { for (var i = 0; i < HUD.qBtns.length; i++) HUD.qBtns[i][0].classList.toggle('sel', HUD.qBtns[i][1] === SAVE.settings.quality); HUD.invBtn.textContent = SAVE.settings.invertY ? 'ON' : 'OFF'; HUD.invBtn.classList.toggle('sel', !!SAVE.settings.invertY); if (SAVE.settings.invertY) HUD.invBtn.style.background = '#ffd23f'; else HUD.invBtn.style.background = '#fff'; }
function openSettings(back) { HUD.setBack = back; refreshSettings(); showScreen('settings'); }
function openZukan(back) {
  HUD.zBack = back; HUD.zHead.textContent = '奇行図鑑 ' + zukanCount() + '/' + ZUKAN.length;
  var h = '';
  for (var i = 0; i < ZUKAN.length; i++) { var z = ZUKAN[i], d = !!SAVE.zukan[z.id]; h += '<div class="kk-z' + (d ? ' done' : '') + '"><div class="ic">' + (d ? '✔' : '？') + '</div><div><div class="nm">' + (d ? z.name : '？？？') + '</div><div class="ht">' + z.hint + '</div></div><div class="pt">+' + fmt(z.kp) + '</div></div>'; }
  HUD.zBody.innerHTML = h; HUD.zBody.scrollTop = 0; showScreen('zukan');
}
var HAT_ICON = { none: '🙂', cone: '🔶', bag: '🛍', afro: '🎤', tono: '🏯', hato: '🐦' };
var HAT_HOW = { cone: '町のカラーコーンをかぶる', bag: 'ランク「ちょっと変な人」', afro: 'ランク「町の変人」', tono: 'ランク「奇行師範」', hato: '図鑑「ハトの王」' };
function openHatMenu() {
  zukan('change'); pauseGame(true);
  var draw = function () {
    HUD.hatBody.innerHTML = '';
    for (var id in HATS) (function (id) {
      var has = !!SAVE.hats[id] || (HAT_UNLOCK[id] != null && rankOf(SAVE.totalKP + GAME.kp) >= HAT_UNLOCK[id]);
      var b = el('button', 'kk-btn' + (PL.hat === id ? ' sel' : '') + (has ? '' : ' lock'), '<i>' + (has ? HAT_ICON[id] : '🔒') + '</i>' + HATS[id].name + '<span style="font-size:10px;font-weight:500">' + (has ? (HATS[id].mult > 1 ? '×' + HATS[id].mult : '') : HAT_HOW[id]) + '</span>', HUD.hatBody);
      onTap(b, function () { if (!has) { SFX.back(); return; } setPlayerHat(id); SAVE.hat = id; writeSave(); SFX.wear(); draw(); });
    })(id);
  };
  draw(); showScreen('hats');
}
function refreshTitle() {
  var tot = SAVE.totalKP, r = rankOf(tot);
  HUD.tStart.innerHTML = SAVE.days > 0 ? '▶ つづきから<small>' + (SAVE.days + 1) + '日目</small>' : '▶ はじめる';
  HUD.tFree.style.display = SAVE.days > 0 ? 'flex' : 'none';
  HUD.tZukan.innerHTML = '📖 奇行図鑑<small>' + zukanCount() + '/' + ZUKAN.length + '</small>';
  HUD.tFoot.innerHTML = 'ランク：' + RANKS[r].name + '　通算 ' + fmt(tot) + ' KP　v' + GAME_VERSION;
}
function showHow() {
  var touch = isTouchDevice();
  HUD.howBody.innerHTML = [
    'あなたは <b>奇行町</b> に引っ越してきた、ごく普通の会社員。',
    '今日からここで <b>奇行</b> にはげみます。',
    '',
    touch ? '🕹 <b>画面の左側をドラッグ</b>で移動、<b>右側をドラッグ</b>で見回す。' : '🕹 <b>WASD</b>で移動、<b>マウスドラッグ</b>で見回す、<b>Space</b>でジャンプ。',
    touch ? '🤪 下に並んだ<b>奇行ボタン</b>をタップ！ もう一度タップでやめる。' : '🤪 下の<b>奇行ボタン</b>をクリック、または<b>数字キー</b>・<b>F</b>。',
    '👁 <b>見ている人が多いほど</b>奇行ポイント(KP)がたまる。',
    '🔁 同じ奇行は飽きられる。<b>ちがう奇行をつなげてコンボ</b>！',
    '🚨 やりすぎると通報されて <b>警官</b> が来る。逃げるか、言い訳するか。',
    '📖 町のあちこちに <b>図鑑</b> のネタがある。いろいろ試そう。',
    GAME.free ? '' : '🌇 1日は約5分。夕方のチャイムで今日の成績発表。'
  ].join('<br>');
  showScreen('how');
}
