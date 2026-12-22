/* ============================================================
   見た目（スタイル）。名前はすべて gk- で始めて、すごろく側とぶつからないようにする
   大きさは --u（画面幅390pxを1とした倍率）から計算する
   ============================================================ */
var FONT_FUDE = "'Yuji Syuku','Hiragino Mincho ProN','Hiragino Mincho Pro','Yu Mincho','YuMincho','Noto Serif JP','Noto Serif CJK JP','HG明朝E','MS PMincho',serif";
var FONT_MARU = "'Zen Maru Gothic','Hiragino Maru Gothic ProN','Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic','YuGothic','Noto Sans JP','Noto Sans CJK JP',Meiryo,sans-serif";

function U(n) { return 'calc(var(--u)*' + n + ')'; }

function buildCSS() {
  var c = [];
  function add() { c.push(Array.prototype.join.call(arguments, '')); }
  var FILL = 'position:absolute;left:0;top:0;right:0;bottom:0;';

  add('.gk-app{', FILL, 'overflow:hidden;background:#080e28;color:#f4ecd9;font-family:', FONT_MARU, ';font-weight:500;line-height:1.4;',
    '-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none;-webkit-tap-highlight-color:rgba(0,0,0,0);',
    '-webkit-text-size-adjust:100%;text-size-adjust:100%;overscroll-behavior:none;text-align:left;letter-spacing:0;font-size:', U(14), ';--u:1px}');
  add('.gk-app *,.gk-app *:before,.gk-app *:after{box-sizing:border-box;margin:0;padding:0;border:0}');
  add('.gk-fude{font-family:', FONT_FUDE, ';font-weight:400}');

  /* ---- 夜空 ---- */
  add('.gk-sky{', FILL, 'pointer-events:none;background:radial-gradient(130% 70% at 50% 0%,#22367c 0%,#14235a 34%,#0b1437 68%,#060a20 100%)}');
  add('.gk-sky i{display:block;', FILL, '}');
  add('.gk-sky-wave{background-image:var(--gk-wave);background-size:30px 15px;opacity:.085}');
  add('.gk-st1{background-image:var(--gk-stars1);background-size:256px 256px;animation:gk-tw 5.2s ease-in-out infinite alternate}');
  add('.gk-st2{background-image:var(--gk-stars2);background-size:331px 331px;background-position:90px 40px;animation:gk-tw 7.4s ease-in-out -2s infinite alternate}');
  add('.gk-st3{background-image:var(--gk-stars3);background-size:419px 419px;background-position:30px 150px;animation:gk-tw2 9.6s ease-in-out -4s infinite alternate}');
  add('@keyframes gk-tw{0%{opacity:.35}100%{opacity:1}}');
  add('@keyframes gk-tw2{0%{opacity:1}100%{opacity:.4}}');
  add('.gk-sky-glow{background:radial-gradient(60% 34% at 50% 108%,rgba(216,67,43,.22),rgba(216,67,43,0) 70%),radial-gradient(70% 30% at 20% -6%,rgba(120,150,255,.18),rgba(120,150,255,0) 70%)}');
  /* すやり霞 */
  add('.gk-kasumi{position:absolute;left:0;right:0;height:', U(78), ';pointer-events:none;opacity:.9;transition:opacity .3s}');
  add('.gk-inplay .gk-kasumi{opacity:0}');
  add('.gk-kasumi-t{top:', U(-6), '}.gk-kasumi-b{bottom:', U(-8), '}');
  add('.gk-kasumi b{position:absolute;display:block;height:', U(13), ';border-radius:', U(7), ';background-image:linear-gradient(90deg,rgba(243,220,152,0),rgba(243,220,152,.0) 2%,rgba(255,255,255,0) 100%),var(--gk-gold);background-size:auto,192px 192px;',
    'box-shadow:inset 0 1px 0 rgba(255,250,220,.6),inset 0 -1px 0 rgba(120,84,20,.5),0 2px 10px rgba(240,200,110,.28);animation:gk-drift 16s ease-in-out infinite alternate}');
  add('@keyframes gk-drift{0%{transform:translateX(', U(-7), ')}100%{transform:translateX(', U(7), ')}}');

  /* ---- 舞台と画面の切り替え ---- */
  add('.gk-stage{position:absolute;top:0;bottom:0;top:env(safe-area-inset-top,0px);bottom:env(safe-area-inset-bottom,0px)}');
  add('.gk-scr{', FILL, 'display:none;flex-direction:column}');
  add('.gk-scr.gk-on{display:flex}');
  add('.gk-fadein{animation:gk-fade .28s ease-out both}');
  add('.gk-fadeout{animation:gk-fade .2s ease-in reverse both;pointer-events:none}');
  add('@keyframes gk-fade{0%{opacity:0}100%{opacity:1}}');

  /* 音ボタン */
  add('.gk-snd{position:absolute;z-index:60;right:', U(8), ';width:', U(36), ';height:', U(36), ';border-radius:50%;background:rgba(10,16,48,.72);box-shadow:inset 0 0 0 1.5px rgba(217,178,90,.85),0 2px 6px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;cursor:pointer}');
  add('.gk-snd svg{width:58%;height:58%;display:block}');
  add('.gk-snd:after{content:"";position:absolute;left:-8px;top:-8px;right:-8px;bottom:-8px}');
  add('.gk-snd .gk-snd-off{display:none}.gk-snd.gk-muted .gk-snd-on{display:none}.gk-snd.gk-muted .gk-snd-off{display:block}');
  add('.gk-snd.gk-tap{animation:gk-tapb .18s ease-out}');
  add('@keyframes gk-tapb{0%{transform:scale(.86)}100%{transform:scale(1)}}');

  /* ---- 共通の質感 ---- */
  add('.gk-washi{background-color:#f3ebd7;background-image:var(--gk-washi);background-size:180px 180px}');
  add('.gk-goldbg{background-color:#d9b25a;background-image:var(--gk-gold);background-size:192px 192px}');
  add('.gk-kasure{-webkit-mask-image:var(--gk-kasure);mask-image:var(--gk-kasure);-webkit-mask-size:100% 100%;mask-size:100% 100%}');
  add('.gk-kasure2{-webkit-mask-image:var(--gk-kasure2);mask-image:var(--gk-kasure2);-webkit-mask-size:100% 100%;mask-size:100% 100%}');
  add('.gk-goldtext{color:#e9c56a;background-image:linear-gradient(180deg,rgba(255,250,225,.55),rgba(255,250,225,0) 45%,rgba(120,80,10,.25)),var(--gk-gold);background-size:auto,192px 192px;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}');

  /* ---- 取り札 ---- */
  add('.gk-card{position:absolute;width:var(--cw);height:var(--ch);will-change:transform;-webkit-backface-visibility:hidden;backface-visibility:hidden}');
  add('.gk-card-in{', FILL, 'border-radius:calc(var(--cw)*.055);background-color:#f3ebd7;background-image:var(--gk-washi);background-size:180px 180px;',
    'box-shadow:0 1px 0 #e6dcc2,0 calc(var(--cw)*.022) 0 #cbbf9f,0 calc(var(--cw)*.04) 0 #a89b78,0 calc(var(--cw)*.075) calc(var(--cw)*.1) rgba(20,14,0,.5),0 calc(var(--cw)*.02) calc(var(--cw)*.03) rgba(20,14,0,.4)}');
  add('.gk-card-fr{position:absolute;left:calc(var(--cw)*.022);top:calc(var(--cw)*.022);right:calc(var(--cw)*.022);bottom:calc(var(--cw)*.022);border:calc(var(--cw)*.062) solid #1b2a66;border-radius:calc(var(--cw)*.04);',
    'box-shadow:inset 0 0 0 calc(var(--cw)*.016) #caa24c,inset 0 0 0 calc(var(--cw)*.024) rgba(120,84,20,.35),0 0 0 .5px rgba(10,16,50,.6);overflow:hidden}');
  add('.gk-card-fr:before{content:"";', FILL, 'background:linear-gradient(160deg,rgba(255,255,255,.5),rgba(255,255,255,0) 38%,rgba(120,96,50,.14) 100%);pointer-events:none}');
  add('.gk-art{position:absolute;left:50%;bottom:calc(var(--cw)*.03);width:var(--aw);height:var(--aw);margin-left:calc(var(--aw)*-.5);display:block;overflow:visible}');
  add('.gk-kana{position:absolute;right:calc(var(--cw)*.015);top:calc(var(--cw)*.015);width:calc(var(--cw)*.47);height:calc(var(--cw)*.47);background-image:var(--gk-stamp);background-size:100% 100%;',
    'display:flex;align-items:center;justify-content:center;color:#fff8e8;font-family:', FONT_FUDE, ';font-size:calc(var(--cw)*.325);line-height:1;text-shadow:0 0 1px rgba(120,20,10,.6)}');
  add('.gk-kana span{display:block;transform:translateY(-3%)}');
  add('.gk-star{position:absolute;left:calc(var(--cw)*.07);top:calc(var(--cw)*.07);width:calc(var(--cw)*.15);height:calc(var(--cw)*.15);opacity:.85}');
  add('.gk-card.gk-hit .gk-card-in{animation:gk-press .11s ease-out}');
  add('@keyframes gk-press{0%{transform:scale(.93) translateY(3%)}100%{transform:scale(1)}}');
  add('.gk-card.gk-shake .gk-card-in{animation:gk-shake .36s cubic-bezier(.3,.6,.4,1)}');
  add('@keyframes gk-shake{0%{transform:translateX(0) scale(.95)}14%{transform:translateX(-9%) rotate(-3deg)}30%{transform:translateX(8%) rotate(2.5deg)}46%{transform:translateX(-6%) rotate(-2deg)}62%{transform:translateX(4%) rotate(1deg)}80%{transform:translateX(-2%)}100%{transform:none}}');
  add('.gk-card.gk-hint{z-index:3}');
  add('.gk-card.gk-hint:before{content:"";position:absolute;left:calc(var(--cw)*-.05);top:calc(var(--cw)*-.05);right:calc(var(--cw)*-.05);bottom:calc(var(--cw)*-.05);border-radius:calc(var(--cw)*.09);box-shadow:0 0 0 calc(var(--cw)*.045) #fff0b8,0 0 calc(var(--cw)*.24) calc(var(--cw)*.1) rgba(255,214,110,1);animation:gk-hint .5s ease-in-out infinite alternate;pointer-events:none}');
  add('.gk-card.gk-hint .gk-card-in{animation:gk-hintbob .5s ease-in-out infinite alternate}');
  add('@keyframes gk-hintbob{0%{transform:scale(1)}100%{transform:scale(1.05) translateY(-2%)}}');
  add('@keyframes gk-hint{0%{opacity:.35;transform:scale(.98)}100%{opacity:1;transform:scale(1.06)}}');
  add('.gk-card.gk-fly{z-index:50;pointer-events:none}');
  add('.gk-card.gk-fly .gk-card-in{box-shadow:0 1px 0 #e6dcc2,0 2px 0 #cbbf9f,0 calc(var(--cw)*.22) calc(var(--cw)*.26) rgba(8,6,0,.42)}');
  add('.gk-ote{position:absolute;left:50%;top:52%;z-index:5;white-space:nowrap;padding:.12em .42em .16em;font-size:calc(var(--cw)*.24);line-height:1.1;color:#fff6e6;background:#d6402a;border-radius:.18em;box-shadow:0 0 0 1.5px #d6402a,0 0 3px rgba(214,64,40,.8);',
    'font-family:', FONT_FUDE, ';transform:translate(-50%,-50%) rotate(-9deg);animation:gk-ote .5s ease-out both;pointer-events:none}');
  add('@keyframes gk-ote{0%{opacity:0;transform:translate(-50%,-50%) rotate(-9deg) scale(2)}16%{opacity:1;transform:translate(-50%,-50%) rotate(-9deg) scale(.94)}26%{transform:translate(-50%,-50%) rotate(-9deg) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) rotate(-9deg) scale(1)}}');

  /* ---- スタート画面 ---- */
  add('.gk-start{align-items:center;justify-content:space-between;padding:', U(66), ' ', U(22), ' ', U(14), '}');
  add('.gk-sub{display:flex;align-items:center;font-size:', U(14.5), ';letter-spacing:.28em;color:#f0d38a;white-space:nowrap;text-shadow:0 1px 6px rgba(0,0,0,.6)}');
  add('.gk-sub:before,.gk-sub:after{content:"";display:block;width:', U(30), ';height:1px;margin:0 ', U(10), ';background:linear-gradient(90deg,rgba(240,211,138,0),#f0d38a)}');
  add('.gk-sub:after{transform:scaleX(-1)}');
  add('.gk-titlebox{display:flex;flex-direction:column;align-items:center;animation:gk-float 6s ease-in-out infinite alternate}');
  add('@keyframes gk-float{0%{transform:translateY(', U(-4), ')}100%{transform:translateY(', U(5), ')}}');
  add('.gk-t1{font-size:', U(43), ';line-height:1.15;white-space:nowrap;letter-spacing:.02em;filter:drop-shadow(0 2px 0 rgba(60,36,0,.9)) drop-shadow(0 6px 10px rgba(0,0,0,.55))}');
  add('.gk-t2{position:relative;display:flex;margin-top:', U(14), '}');
  add('.gk-orbit{position:absolute;left:50%;top:50%;width:', U(372), ';height:', U(372), ';margin:', U(-186), ' 0 0 ', U(-186), ';transform:rotate(-13deg) scaleY(.3);pointer-events:none}');
  add('.gk-orbit i{display:block;', FILL, 'border-radius:50%;border:', U(1.6), ' solid rgba(240,211,138,.55);box-shadow:0 0 ', U(10), ' rgba(240,200,110,.35),inset 0 0 ', U(10), ' rgba(240,200,110,.2)}');
  add('.gk-orbit b{display:block;', FILL, 'animation:gk-orbit 15s linear infinite}');
  add('.gk-orbit b:after{content:"";position:absolute;left:50%;top:', U(-5), ';width:', U(10), ';height:', U(10), ';margin-left:', U(-5), ';border-radius:50%;background:#fff6d8;box-shadow:0 0 ', U(8), ' ', U(3), ' rgba(255,226,150,.9);transform:scaleY(3.33)}');
  add('@keyframes gk-orbit{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}');
  add('.gk-tc{position:relative;width:', U(92), ';height:', U(122), ';margin:0 ', U(5), ';--cw:', U(92), ';--ch:', U(122), '}');
  add('.gk-tc:nth-child(2){transform:rotate(-7deg) translateY(', U(5), ')}.gk-tc:nth-child(3){transform:rotate(2deg) translateY(', U(-5), ')}.gk-tc:nth-child(4){transform:rotate(8deg) translateY(', U(6), ')}');
  add('.gk-tc b{', FILL, 'display:flex;align-items:center;justify-content:center;font-weight:400;font-size:', U(70), ';line-height:1;color:#1c1b2a;font-family:', FONT_FUDE, '}');
  add('.gk-tc u{position:absolute;right:', U(9), ';bottom:', U(9), ';width:', U(16), ';height:', U(16), ';background-image:var(--gk-stamp);background-size:100% 100%;text-decoration:none}');
  add('.gk-rules{position:relative;width:100%;max-width:', U(330), ';padding:', U(13), ' ', U(16), ' ', U(13), ' ', U(18), ';border-radius:', U(4), ';box-shadow:0 1px 0 #e6dcc2,0 ', U(3), ' 0 #b9ab86,0 ', U(10), ' ', U(18), ' rgba(0,0,0,.5);color:#1c1b2a}');
  add('.gk-rules:before{content:"";position:absolute;left:', U(5), ';top:', U(5), ';right:', U(5), ';bottom:', U(5), ';border:1px solid rgba(214,64,40,.42);border-radius:', U(2), ';pointer-events:none}');
  add('.gk-rules-h{position:absolute;left:50%;top:', U(-11), ';transform:translateX(-50%) rotate(-2deg);padding:0 ', U(12), ';height:', U(22), ';line-height:', U(21), ';font-size:', U(13), ';letter-spacing:.2em;color:#fff6e6;background:#d6402a;border-radius:', U(3), ';white-space:nowrap;box-shadow:0 0 3px rgba(214,64,40,.7)}');
  add('.gk-rule{display:flex;align-items:center;font-size:', U(15.5), ';font-weight:700;line-height:1.25;padding:', U(4.5), ' 0;white-space:nowrap}');
  add('.gk-rule i{flex:none;display:flex;align-items:center;justify-content:center;width:', U(24), ';height:', U(24), ';margin-right:', U(10), ';font-style:normal;font-size:', U(14), ';color:#fff6e6;background-image:var(--gk-stamp);background-size:100% 100%;font-family:', FONT_FUDE, ';font-weight:400}');
  add('.gk-btn{position:relative;flex:none;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:', U(34), ';padding:', U(3.5), ';background-color:#d9b25a;background-image:var(--gk-gold);background-size:192px 192px;box-shadow:0 ', U(5), ' 0 #6d4a12,0 ', U(12), ' ', U(20), ' rgba(0,0,0,.55),0 0 ', U(26), ' rgba(240,196,100,.28);transition:transform .08s}');
  add('.gk-btn-in{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:', U(31), ';background:linear-gradient(180deg,#f0603f 0%,#d6402a 46%,#b22c1a 100%);box-shadow:inset 0 ', U(2), ' 0 rgba(255,214,190,.65),inset 0 ', U(-4), ' ', U(8), ' rgba(90,10,0,.5);color:#fff8e8;font-family:', FONT_FUDE, ';white-space:nowrap;text-shadow:0 ', U(2), ' 0 rgba(110,20,8,.7)}');
  add('.gk-btn.gk-down{transform:translateY(', U(4), ') scale(.985);box-shadow:0 ', U(1), ' 0 #6d4a12,0 ', U(5), ' ', U(10), ' rgba(0,0,0,.5)}');
  add('.gk-btn-start{width:', U(250), ';height:', U(70), ';animation:gk-breathe 1.9s ease-in-out infinite alternate}');
  add('.gk-btn-start .gk-btn-in{font-size:', U(30), ';letter-spacing:.18em;padding-left:.18em}');
  add('@keyframes gk-breathe{0%{filter:brightness(1)}100%{filter:brightness(1.09)}}');
  add('.gk-author{align-self:flex-end;font-size:', U(11), ';line-height:1.2;color:rgba(244,236,217,.86);letter-spacing:.06em;white-space:nowrap;padding:', U(3), ' ', U(10), ';border-radius:', U(10), ';background:rgba(6,10,32,.6);position:relative;z-index:2}');

  /* ---- プレイ画面 ---- */
  add('.gk-play{align-items:stretch}');
  add('.gk-hud{flex:none;position:relative;height:var(--hudh);display:flex;align-items:center;padding:0 ', U(52), ' 0 ', U(10), ';background:linear-gradient(180deg,rgba(7,11,36,.94),rgba(14,22,60,.86));box-shadow:0 2px 10px rgba(0,0,0,.4)}');
  add('.gk-time{flex:none;display:flex;align-items:baseline;justify-content:flex-end;width:', U(70), ';transform-origin:60% 60%}');
  add('.gk-time-n{font-family:', FONT_FUDE, ';font-size:', U(35), ';line-height:1;color:#fbf3df;text-shadow:0 2px 0 rgba(0,0,0,.5)}');
  add('.gk-time-u{font-size:', U(12), ';margin-left:', U(2), ';color:#e2c170}');
  add('.gk-warn .gk-time-n{color:#ff6a48}');
  add('.gk-warn .gk-time{animation:gk-pulse .5s ease-in-out infinite alternate}');
  add('@keyframes gk-pulse{0%{transform:scale(1)}100%{transform:scale(1.22)}}');
  add('.gk-money{flex:1;display:flex;flex-direction:column;align-items:center;min-width:0}');
  add('.gk-lbl{font-size:', U(10), ';line-height:1.1;letter-spacing:.22em;color:#e2c170;white-space:nowrap;padding-left:.22em}');
  add('.gk-odo{display:flex;align-items:baseline;justify-content:center;font-family:', FONT_FUDE, ';font-size:', U(27), ';line-height:1.12;color:#f8e3a6;text-shadow:0 2px 0 rgba(0,0,0,.5)}');
  add('.gk-odo-col{display:block;height:1.12em;width:.6em;overflow:hidden;text-align:center}');
  add('.gk-odo-col.gk-off{display:none}');
  add('.gk-odo-st{display:block;transition:transform .42s cubic-bezier(.2,.85,.25,1.08);will-change:transform}');
  add('.gk-odo-st i{display:block;height:1.12em;line-height:1.12em;font-style:normal}');
  add('.gk-odo-cm{display:block;width:.3em;text-align:center}.gk-odo-cm.gk-off{display:none}');
  add('.gk-odo-en{font-size:.48em;margin-left:.25em;color:#fbf3df;font-family:', FONT_MARU, ';font-weight:700}');
  add('.gk-odo.gk-bump{animation:gk-bump .26s ease-out}');
  add('.gk-odo.gk-drop{animation:gk-drop .3s ease-out}');
  add('@keyframes gk-bump{0%{transform:scale(1.2)}100%{transform:scale(1)}}');
  add('@keyframes gk-drop{0%{transform:translateY(', U(4), ');color:#ff7a5a}100%{transform:none}}');
  add('.gk-left{flex:none;display:flex;flex-direction:column;align-items:center;width:', U(74), '}');
  add('.gk-left-r{display:flex;align-items:baseline}');
  add('.gk-left-n{font-family:', FONT_FUDE, ';font-size:', U(27), ';line-height:1.12;color:#fbf3df;min-width:1.2em;text-align:right;text-shadow:0 2px 0 rgba(0,0,0,.5)}');
  add('.gk-left-u{font-size:', U(12), ';margin-left:', U(2), ';color:#e2c170;font-weight:700}');
  add('.gk-left.gk-bump .gk-left-n{animation:gk-bump .26s ease-out}');
  add('.gk-gauge{position:absolute;left:0;right:0;bottom:', U(-3), ';height:', U(5), ';background:#050818;box-shadow:inset 0 1px 0 rgba(0,0,0,.6),0 1px 0 rgba(217,178,90,.5);overflow:hidden}');
  add('.gk-gauge b{display:block;width:100%;height:100%;transform-origin:0 50%;background:linear-gradient(90deg,#d6402a 0%,#e99a45 45%,#f6dc8e 100%);will-change:transform}');
  add('.gk-warn .gk-gauge b{background:#ff5236}');

  add('.gk-yomi{flex:none;position:relative;height:var(--yomih);margin:var(--m) var(--side) 0;border-radius:', U(3), ';display:flex;align-items:center;justify-content:center;box-shadow:0 1px 0 #e6dcc2,0 ', U(3), ' 0 #b9ab86,0 ', U(8), ' ', U(14), ' rgba(0,0,0,.5);color:#1c1b2a}');
  add('.gk-yomi:before,.gk-yomi:after{content:"";position:absolute;top:0;bottom:0;width:', U(11), ';background-color:#d9b25a;background-image:var(--gk-gold);background-size:192px 192px}');
  add('.gk-yomi:before{left:0;border-radius:', U(3), ' 0 0 ', U(3), ';box-shadow:inset -1px 0 0 rgba(110,76,16,.6),1px 0 3px rgba(60,40,0,.25)}');
  add('.gk-yomi:after{right:0;border-radius:0 ', U(3), ' ', U(3), ' 0;box-shadow:inset 1px 0 0 rgba(110,76,16,.6),-1px 0 3px rgba(60,40,0,.25)}');
  add('.gk-yomi-fr{position:absolute;left:', U(16), ';right:', U(16), ';top:', U(5), ';bottom:', U(5), ';border-top:1px solid rgba(214,64,40,.4);border-bottom:1px solid rgba(214,64,40,.4);pointer-events:none}');
  add('.gk-yomi-in{position:relative;text-align:left;font-weight:700;white-space:nowrap;line-height:1.32;will-change:transform,opacity}');
  add('.gk-yomi-in span{display:block}');
  add('.gk-yomi-in em{font-style:normal;font-family:', FONT_FUDE, ';font-weight:400;color:#d6402a;font-size:1.72em;line-height:1;margin-right:.05em;vertical-align:-.1em;text-shadow:0 0 1.5px rgba(214,64,40,.55)}');
  add('.gk-yomi-in.gk-yin{animation:gk-yin .15s ease-out both}');
  add('.gk-yomi-in.gk-out{animation:gk-yout .14s ease-in both}');
  add('@keyframes gk-yin{0%{opacity:0;transform:translateY(', U(7), ')}100%{opacity:1;transform:none}}');
  add('@keyframes gk-yout{0%{opacity:1}100%{opacity:0;transform:translateY(', U(-5), ')}}');
  add('.gk-yomi-meas{position:absolute;visibility:hidden;left:0;top:0;white-space:nowrap;font-weight:700;font-size:100px;line-height:1.32;pointer-events:none}');
  add('.gk-yomi-meas span{display:block;width:-webkit-max-content;width:max-content}');
  add('.gk-yomi-meas em{font-style:normal;font-family:', FONT_FUDE, ';font-weight:400;font-size:1.72em;line-height:1;margin-right:.05em}');

  add('.gk-field{flex:none;position:relative;align-self:center;width:var(--fw);height:var(--fh);margin-top:var(--m);padding:var(--heri);border-radius:', U(3), ';background-color:#121a40;background-image:var(--gk-heri);background-size:20px 35px;',
    'box-shadow:0 0 0 1px #05081c,inset 0 0 0 1px rgba(226,188,100,.35),0 ', U(10), ' ', U(22), ' rgba(0,0,0,.6)}');
  add('.gk-tatami{position:relative;width:100%;height:100%;background-color:#c6bb81;background-image:var(--gk-tatami);background-size:192px 192px;box-shadow:inset 0 0 0 1px rgba(40,34,10,.7),inset 0 ', U(3), ' ', U(9), ' rgba(40,30,6,.5)}');
  add('.gk-tatami:before{content:"";', FILL, 'background:radial-gradient(90% 70% at 50% 18%,rgba(255,250,214,.2),rgba(255,250,214,0) 60%),radial-gradient(120% 100% at 50% 40%,rgba(30,22,0,0) 55%,rgba(30,22,0,.26) 100%);pointer-events:none}');
  add('.gk-lockv{', FILL, 'background:rgba(120,14,6,.2);opacity:0;pointer-events:none;z-index:40}');
  add('.gk-lockv.gk-go{animation:gk-lockv var(--lock) linear both}');
  add('@keyframes gk-lockv{0%{opacity:1}80%{opacity:.85}100%{opacity:0}}');
  add('.gk-combo{position:absolute;left:50%;top:', U(-15), ';z-index:55;padding:0 ', U(14), ';height:', U(30), ';line-height:', U(29), ';white-space:nowrap;font-size:', U(19), ';letter-spacing:.08em;color:#fff6e6;background:linear-gradient(180deg,#e2512f,#bf3320);border-radius:', U(4), ';box-shadow:0 0 0 1.5px #f0d38a,0 4px 10px rgba(0,0,0,.45);font-family:', FONT_FUDE, ';transform:translateX(-50%);animation:gk-combo .72s ease-out both;pointer-events:none}');
  add('@keyframes gk-combo{0%{opacity:0;transform:translateX(-50%) scale(.5)}18%{opacity:1;transform:translateX(-50%) scale(1.14)}30%{transform:translateX(-50%) scale(1)}78%{opacity:1}100%{opacity:0;transform:translateX(-50%) translateY(', U(-8), ')}}');

  add('.gk-tray{flex:1;position:relative;min-height:0;margin:var(--m) var(--side) 0;display:none}');
  add('.gk-tray.gk-on{display:block}');
  add('.gk-tray-bg{position:absolute;left:0;right:0;top:50%;height:var(--trayh);margin-top:calc(var(--trayh)*-.5);border-radius:', U(5), ';background:linear-gradient(180deg,rgba(6,10,34,.62),rgba(14,22,60,.5));box-shadow:inset 0 0 0 1px rgba(217,178,90,.4),inset 0 ', U(3), ' ', U(10), ' rgba(0,0,0,.5)}');
  add('.gk-tray-l{position:absolute;left:', U(9), ';top:50%;transform:translateY(-50%);width:1em;font-size:', U(11), ';line-height:1.2;letter-spacing:0;color:rgba(226,193,112,.85);text-align:center;word-break:break-all;white-space:normal}');
  add('.gk-mini{position:absolute;--cw:var(--mw);--ch:var(--mh);--aw:var(--maw);width:var(--mw);height:var(--mh);pointer-events:none}');
  add('.gk-mini.gk-land{animation:gk-land .2s ease-out}');
  add('@keyframes gk-land{0%{margin-top:', U(-3), '}100%{margin-top:0}}');

  /* 手ごたえ（輪・浮かぶ金額） */
  add('.gk-ring{position:absolute;z-index:56;width:var(--cw);height:var(--cw);margin:calc(var(--cw)*-.5) 0 0 calc(var(--cw)*-.5);border-radius:50%;border:', U(3.5), ' solid rgba(255,246,214,.95);box-shadow:0 0 ', U(10), ' rgba(250,214,130,.8),inset 0 0 ', U(8), ' rgba(250,214,130,.5);pointer-events:none;animation:gk-ring .34s cubic-bezier(.1,.7,.3,1) both}');
  add('@keyframes gk-ring{0%{opacity:1;transform:scale(.3)}100%{opacity:0;transform:scale(1.75)}}');
  add('.gk-pop{position:absolute;z-index:58;white-space:nowrap;pointer-events:none;font-family:', FONT_FUDE, ';font-size:', U(27), ';line-height:1;color:#ffe9a8;text-shadow:0 0 2px #2a1600,0 2px 0 #5a3600,0 0 10px rgba(0,0,0,.7);transform:translate(-50%,-50%);animation:gk-popup .78s cubic-bezier(.2,.8,.3,1) both}');
  add('.gk-pop.gk-neg{color:#ff8a6c;text-shadow:0 0 2px #2a0600,0 2px 0 #5a1000,0 0 10px rgba(0,0,0,.7)}');
  add('.gk-pop small{display:block;margin-top:', U(4), ';font-size:.62em;color:#fff6e6;background:#d6402a;border-radius:', U(3), ';padding:', U(2), ' ', U(7), ' ', U(3), ';text-shadow:none;box-shadow:0 0 0 1px #f0d38a;text-align:center}');
  add('@keyframes gk-popup{0%{opacity:0;transform:translate(-50%,-10%) scale(.6)}16%{opacity:1;transform:translate(-50%,-70%) scale(1.18)}30%{transform:translate(-50%,-80%) scale(1)}72%{opacity:1}100%{opacity:0;transform:translate(-50%,-170%) scale(1)}}');

  /* ---- 合図・終了 ---- */
  add('.gk-over{', FILL, 'z-index:70;pointer-events:none;display:flex;align-items:center;justify-content:center;flex-direction:column}');
  add('.gk-veil{', FILL, 'background:radial-gradient(80% 60% at 50% 50%,rgba(6,10,32,.5),rgba(6,10,32,.82));opacity:0;transition:opacity .25s}');
  add('.gk-veil.gk-on{opacity:1}');
  add('.gk-cue{position:relative;font-family:', FONT_FUDE, ';font-size:', U(74), ';line-height:1.1;white-space:nowrap;color:#fff8e6;text-shadow:0 0 ', U(3), ' #1a1000,0 ', U(4), ' 0 #7a4c10,0 0 ', U(26), ' rgba(250,210,120,.75),0 ', U(8), ' ', U(18), ' rgba(0,0,0,.6);opacity:0}');
  add('.gk-cue:before{content:"";position:absolute;left:-30%;right:-30%;top:-35%;bottom:-35%;z-index:-1;background:radial-gradient(50% 50% at 50% 50%,rgba(6,10,32,.72),rgba(6,10,32,.45) 55%,rgba(6,10,32,0) 100%)}');
  add('.gk-cue.gk-a{animation:gk-cue-a .7s cubic-bezier(.2,.8,.3,1) both}');
  add('.gk-cue.gk-b{animation:gk-cue-b .5s cubic-bezier(.2,.8,.3,1) both;color:#ffe9a8}');
  add('@keyframes gk-cue-a{0%{opacity:0;transform:scale(.7)}22%{opacity:1;transform:scale(1.04)}100%{opacity:1;transform:scale(1)}}');
  add('@keyframes gk-cue-b{0%{opacity:0;transform:scale(1.9)}22%{opacity:1;transform:scale(.96)}36%{transform:scale(1)}50%{opacity:1}100%{opacity:0;transform:scale(1.14)}}');
  add('.gk-hanko{position:relative;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-family:', FONT_FUDE, ';color:#fff6e6;background:#d6402a;box-shadow:0 0 0 ', U(3), ' #d6402a,0 0 ', U(5), ' ', U(2), ' rgba(214,64,40,.75);border-radius:', U(8), '}');
  add('.gk-hanko:before{content:"";position:absolute;left:', U(5), ';top:', U(5), ';right:', U(5), ';bottom:', U(5), ';border:', U(2), ' solid rgba(255,246,230,.92);border-radius:', U(5), '}');
  add('.gk-stop{font-size:', U(62), ';line-height:1;padding:', U(20), ' ', U(24), ' ', U(24), ' ', U(28), ';opacity:0}');
  add('.gk-stop.gk-go{animation:gk-slam .46s cubic-bezier(.3,.7,.3,1) both}');
  add('@keyframes gk-slam{0%{opacity:0;transform:rotate(-8deg) scale(3)}30%{opacity:1;transform:rotate(-8deg) scale(.9)}45%{transform:rotate(-8deg) scale(1.05)}60%,100%{opacity:1;transform:rotate(-8deg) scale(1)}}');
  add('.gk-allc{position:relative;margin-bottom:', U(22), ';font-family:', FONT_FUDE, ';font-size:', U(44), ';line-height:1.1;letter-spacing:.12em;padding-left:.12em;white-space:nowrap;opacity:0;filter:drop-shadow(0 3px 0 #4a2c00) drop-shadow(0 0 14px rgba(255,220,130,.7))}');
  add('.gk-allc.gk-go{animation:gk-allc .5s cubic-bezier(.2,.8,.3,1) both}');
  add('@keyframes gk-allc{0%{opacity:0;transform:translateY(', U(16), ') scale(.7)}60%{opacity:1;transform:scale(1.08)}100%{opacity:1;transform:none}}');
  add('.gk-flash{', FILL, 'z-index:65;pointer-events:none;opacity:0;box-shadow:inset 0 0 ', U(60), ' ', U(18), ' rgba(255,40,20,.75)}');
  add('.gk-flash.gk-go{animation:gk-flash .42s ease-out both}');
  add('@keyframes gk-flash{0%{opacity:1}100%{opacity:0}}');
  add('.gk-quake{animation:gk-quake .34s linear}');
  add('@keyframes gk-quake{0%{transform:translate(0,0)}15%{transform:translate(0,', U(7), ')}35%{transform:translate(', U(-3), ',', U(-4), ')}55%{transform:translate(', U(2), ',', U(3), ')}75%{transform:translate(', U(-1), ',', U(-1), ')}100%{transform:none}}');
  add('.gk-fx{', FILL, 'z-index:80;pointer-events:none;width:100%;height:100%;display:block}');

  /* ---- 結果画面 ---- */
  add('.gk-result{align-items:stretch}');
  add('.gk-res-sc{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain;padding:', U(50), ' ', U(14), ' ', U(18), '}');
  add('.gk-snd.gk-low{top:auto !important;right:auto;left:', U(13), ';bottom:', U(28), '}');
  add('.gk-byobu{position:relative;margin:0 ', U(2), ';padding:', U(16), ' ', U(14), ' ', U(18), ';border-radius:', U(3), ';text-align:center;color:#1c1b2a;box-shadow:0 0 0 ', U(3), ' #14100c,0 0 0 ', U(4.5), ' #caa24c,0 ', U(12), ' ', U(22), ' rgba(0,0,0,.6);overflow:hidden}');
  add('.gk-byobu:before{content:"";', FILL, 'background:repeating-linear-gradient(90deg,rgba(60,36,0,.26) 0,rgba(60,36,0,0) 7%,rgba(255,250,220,.16) 12.5%,rgba(255,250,220,0) 18%,rgba(60,36,0,.26) 25%);pointer-events:none}');
  add('.gk-byobu:after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:50%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,252,230,.75),rgba(255,255,255,0));opacity:0;pointer-events:none}');
  add('.gk-byobu.gk-shine:after{opacity:1;animation:gk-shine 2.4s ease-in-out infinite}');
  add('.gk-byobu.gk-shine{box-shadow:0 0 0 ', U(3), ' #14100c,0 0 0 ', U(4.5), ' #f3dc98,0 0 ', U(34), ' ', U(6), ' rgba(255,216,120,.6),0 ', U(12), ' ', U(22), ' rgba(0,0,0,.6)}');
  add('@keyframes gk-shine{0%{transform:translateX(0)}55%,100%{transform:translateX(420%)}}');
  add('.gk-by-h{position:relative;font-size:', U(13), ';letter-spacing:.3em;padding-left:.3em;font-weight:700;color:#3a2606}');
  add('.gk-by-n{position:relative;display:flex;align-items:baseline;justify-content:center;font-family:', FONT_FUDE, ';font-size:', U(62), ';line-height:1.12;color:#17151f;text-shadow:0 1px 0 rgba(255,248,214,.6)}');
  add('.gk-by-n small{font-size:.36em;margin-left:.2em;font-family:', FONT_MARU, ';font-weight:700}');
  add('.gk-by-t{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;height:', U(64), ';margin-top:', U(2), '}');
  add('.gk-rank{font-size:', U(25), ';line-height:1;padding:', U(10), ' ', U(18), ' ', U(11), ';letter-spacing:.1em;opacity:0}');
  add('.gk-rank.gk-go{animation:gk-slam2 .4s cubic-bezier(.3,.7,.3,1) both}');
  add('@keyframes gk-slam2{0%{opacity:0;transform:rotate(-4deg) scale(2.8)}32%{opacity:1;transform:rotate(-4deg) scale(.9)}48%{transform:rotate(-4deg) scale(1.05)}64%,100%{opacity:1;transform:rotate(-4deg) scale(1)}}');
  add('.gk-rank-l{display:flex;align-items:center;margin-bottom:', U(5), ';font-size:', U(11), ';line-height:1.2;letter-spacing:.3em;padding-left:.3em;font-weight:700;color:#3a2606;white-space:nowrap}');
  add('.gk-rank-l:before,.gk-rank-l:after{content:"";display:block;width:', U(22), ';height:1px;margin:0 ', U(8), ';background:rgba(58,38,6,.55)}');
  add('.gk-paper{position:relative;margin:', U(16), ' ', U(2), ' 0;padding:', U(16), ' ', U(14), ' ', U(10), ';border-radius:', U(3), ';color:#1c1b2a;box-shadow:0 1px 0 #e6dcc2,0 ', U(3), ' 0 #b9ab86,0 ', U(10), ' ', U(18), ' rgba(0,0,0,.5)}');
  add('.gk-paper-h{position:absolute;left:', U(12), ';top:', U(-10), ';height:', U(22), ';line-height:', U(21), ';padding:0 ', U(11), ';font-size:', U(13), ';letter-spacing:.18em;color:#fff6e6;background:#1b2a66;border-radius:', U(3), ';white-space:nowrap;box-shadow:0 2px 4px rgba(0,0,0,.3)}');
  add('.gk-row{display:flex;align-items:baseline;padding:', U(6.5), ' ', U(2), ';border-bottom:1px dashed rgba(60,50,30,.32);font-size:', U(14.5), ';font-weight:700;opacity:0}');
  add('.gk-row.gk-go{animation:gk-rowin .3s ease-out both}');
  add('@keyframes gk-rowin{0%{opacity:0;transform:translateX(', U(-10), ')}100%{opacity:1;transform:none}}');
  add('.gk-row:last-child{border-bottom:0}');
  add('.gk-row b{flex:none;width:', U(98), ';white-space:nowrap}');
  add('.gk-row i{flex:1;font-style:normal;font-weight:500;font-size:', U(12.5), ';color:#5a5040;white-space:nowrap;overflow:hidden}');
  add('.gk-row s{flex:none;text-decoration:none;font-family:', FONT_FUDE, ';font-weight:400;font-size:', U(19), ';white-space:nowrap}');
  add('.gk-row.gk-zero{color:rgba(28,27,42,.42)}.gk-row.gk-zero i{color:rgba(28,27,42,.38)}');
  add('.gk-row.gk-minus s{color:#c2321e}');
  add('.gk-li{display:flex;align-items:center;padding:', U(8), ' ', U(2), ';border-bottom:1px dashed rgba(60,50,30,.3)}');
  add('.gk-li:last-child{border-bottom:0}');
  add('.gk-li-c{flex:none;position:relative;--cw:', U(46), ';--ch:', U(64), ';--aw:', U(34), ';width:', U(46), ';height:', U(64), ';margin:0 ', U(13), ' ', U(4), ' ', U(2), '}');
  add('.gk-li:nth-child(odd) .gk-li-c{transform:rotate(-2.5deg)}.gk-li:nth-child(even) .gk-li-c{transform:rotate(2deg)}');
  add('.gk-li-t{flex:1;min-width:0;font-size:', U(14), ';font-weight:700;line-height:1.5}');
  add('.gk-li-t span{display:block}');
  add('.gk-li-t em{font-style:normal;font-family:', FONT_FUDE, ';font-weight:400;color:#d6402a;font-size:1.4em;line-height:1;margin-right:.04em}');
  add('.gk-missed .gk-li{opacity:.5}');
  add('.gk-sep{margin:', U(14), ' 0 ', U(2), ';padding-top:', U(12), ';border-top:1px solid rgba(60,50,30,.4);font-size:', U(12), ';letter-spacing:.2em;font-weight:700;color:#6a5f4a}');
  add('.gk-none{padding:', U(12), ' 0 ', U(8), ';font-size:', U(13), ';color:#6a5f4a;text-align:center}');
  add('.gk-foot{flex:none;position:relative;display:flex;justify-content:center;padding:', U(12), ' ', U(16), ' ', U(16), ';background:linear-gradient(180deg,rgba(6,10,32,0),rgba(6,10,32,.92) 34%)}');
  add('.gk-foot:before{content:"";position:absolute;left:0;right:0;top:', U(-18), ';height:', U(18), ';background:linear-gradient(180deg,rgba(6,10,32,0),rgba(6,10,32,.6));pointer-events:none}');
  add('.gk-btn-end{width:', U(260), ';height:', U(60), '}');
  add('.gk-btn-end .gk-btn-in{font-size:', U(25), ';letter-spacing:.2em;padding-left:.2em}');
  add('.gk-btn-end.gk-done{cursor:default;box-shadow:0 ', U(2), ' 0 #3a3020,0 ', U(6), ' ', U(12), ' rgba(0,0,0,.5);transform:translateY(', U(3), ');filter:saturate(.35)}');
  add('.gk-btn-end.gk-done .gk-btn-in{font-size:', U(19), ';letter-spacing:.08em;padding-left:.08em;background:linear-gradient(180deg,#6c6a78,#4c4a58);color:#e8e2d2;text-shadow:none}');
  return c.join('\n');
}
