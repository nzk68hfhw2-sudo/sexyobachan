// DOM user interface. Everything (elements + CSS) is created here; nothing is expected from the host page.
import { G } from './core.js';
import { FONT } from './tex.js';
import { sfx } from './audio.js';
import { clamp } from './util.js';

const CSS = `
#ti-root{position:fixed;left:0;top:0;right:0;bottom:0;width:100%;height:100%;overflow:hidden;background:#ffe6ee;z-index:2147483000;font-family:${FONT};color:#6b4a4a;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:none;font-weight:800;line-height:1.35;-webkit-text-size-adjust:100%;text-align:left}
.ti-r *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
.ti-b{font:inherit;color:inherit;border:0;background:none;cursor:pointer;touch-action:manipulation;outline:none;-webkit-appearance:none;appearance:none}
.ti-layer{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none}
.ti-layer>*{pointer-events:auto}
.ti-hide{display:none!important}
.ti-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:#ff8fb3;color:#fff!important;border-radius:18px;padding:10px 20px;min-height:48px;min-width:64px;font-size:17px;box-shadow:0 5px 0 #e0648d,0 8px 14px rgba(180,80,120,.25);transition:transform .08s,box-shadow .08s;letter-spacing:.04em;text-shadow:0 1px 0 rgba(160,60,100,.4)}
.ti-btn:active{transform:translateY(4px);box-shadow:0 1px 0 #e0648d,0 2px 4px rgba(180,80,120,.25)}
.ti-btn.mint{background:#7fd9bd;box-shadow:0 5px 0 #56b598,0 8px 14px rgba(60,140,120,.25);text-shadow:0 1px 0 rgba(40,110,90,.4)}
.ti-btn.mint:active{box-shadow:0 1px 0 #56b598}
.ti-btn.cream{background:#fff6e0;color:#8a5f4a!important;box-shadow:0 5px 0 #e6cfa2,0 8px 14px rgba(150,110,60,.2);text-shadow:none}
.ti-btn.cream:active{box-shadow:0 1px 0 #e6cfa2}
.ti-btn.lav{background:#b9a4e6;box-shadow:0 5px 0 #9480c8,0 8px 14px rgba(90,70,150,.25)}
.ti-btn.lav:active{box-shadow:0 1px 0 #9480c8}
.ti-btn.small{padding:6px 14px;min-height:44px;min-width:60px;font-size:14px;border-radius:14px;box-shadow:0 4px 0 #e0648d}
.ti-btn.big{min-height:58px;font-size:21px;border-radius:20px;letter-spacing:.1em}
.ti-btn.small.mint{box-shadow:0 4px 0 #56b598}.ti-btn.small.cream{box-shadow:0 4px 0 #e6cfa2}.ti-btn.small.lav{box-shadow:0 4px 0 #9480c8}
.ti-btn[disabled]{filter:grayscale(.7);opacity:.55;pointer-events:none}
/* ---- title ---- */
#ti-title{display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 34px) 18px calc(env(safe-area-inset-bottom,0px) + 16px);pointer-events:auto;background:linear-gradient(rgba(255,230,238,0) 42%,rgba(255,230,238,.6) 100%)}
.ti-logo{position:relative;background:#fffdf7;border:6px solid #ff8fb3;border-radius:34px;padding:14px 26px 12px;text-align:center;box-shadow:0 8px 0 #e0648d,0 16px 26px rgba(180,80,120,.3);transform:rotate(-2deg);animation:ti-swing 3.2s ease-in-out infinite;cursor:default}
.ti-logo:before,.ti-logo:after{content:"";position:absolute;top:-34px;width:5px;height:30px;background:#c9a27c;border-radius:3px}
.ti-logo:before{left:22%}.ti-logo:after{right:22%}
.ti-logo small{display:block;font-size:21px;color:#ffb23f;letter-spacing:.18em;text-shadow:0 2px 0 #fff}
.ti-logo b{display:block;font-size:38px;color:#ff6f9f;letter-spacing:.04em;line-height:1.1;text-shadow:0 3px 0 #ffd6e4;white-space:nowrap}
.ti-logo i{position:absolute;right:-16px;top:-22px;font-style:normal;width:54px;height:54px}
.ti-logo.wig i{animation:ti-wig .3s ease-in-out}
.ti-logo.wig b{animation:ti-wig2 .3s ease-in-out}
@keyframes ti-swing{0%,100%{transform:rotate(-2.4deg)}50%{transform:rotate(1.8deg)}}
@keyframes ti-wig{0%,100%{transform:rotate(0) scale(1)}30%{transform:rotate(-24deg) scale(1.25)}65%{transform:rotate(18deg) scale(1.15)}}
@keyframes ti-wig2{0%,100%{transform:scale(1)}40%{transform:scale(1.07,.93)}70%{transform:scale(.97,1.04)}}
.ti-tbot{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}
.ti-tbot .ti-tip{order:1}.ti-tbot .ti-tmenu{order:2}
.ti-combo{background:rgba(255,253,247,.93);border-radius:16px;padding:6px 14px 7px;font-size:12px;text-align:center;color:#8a5f6a;box-shadow:0 3px 0 rgba(200,140,160,.35);width:min(340px,100%);overflow:hidden;line-height:1.3}
.ti-combo span,.ti-combo b,.ti-combo u{display:block;white-space:nowrap}
.ti-combo b{font-size:21px;color:#ff6f9f;line-height:1.3}
.ti-combo span small{font-size:10.5px;color:#96707c}
.ti-combo u{text-decoration:none;font-size:10px;color:#96707c;font-weight:700}
.ti-tmenu{display:flex;flex-direction:column;gap:13px;width:min(320px,90%)}
.ti-tmenu .ti-btn{font-size:20px;min-height:56px}
.ti-trow{display:flex;gap:12px}.ti-trow .ti-btn{flex:1;font-size:16px;min-height:48px;padding:8px}
.ti-tip{font-size:12.5px;color:#8f6572;text-align:center;min-height:46px;width:min(340px,100%);background:rgba(255,253,247,.8);border-radius:12px;padding:5px 10px;display:flex;align-items:center;justify-content:center;text-wrap:balance}
/* ---- hud ---- */
#ti-hud{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 0;display:flex;align-items:flex-start;gap:8px;pointer-events:none}
#ti-hud>*{pointer-events:auto}
.ti-pill{background:#fffdf7;border:3px solid #ffb9cf;border-radius:999px;padding:5px 12px 5px 8px;font-size:16px;display:flex;align-items:center;gap:6px;box-shadow:0 3px 0 rgba(224,100,141,.45);min-height:40px}
.ti-coin{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3a8,#f5b92e 60%,#d9951a);border:2px solid #c98a12;display:inline-block;flex:none}
.ti-ic{width:44px;height:44px;border-radius:15px;background:#fffdf7;border:3px solid #ffb9cf;box-shadow:0 3px 0 rgba(224,100,141,.45);display:flex;align-items:center;justify-content:center;font-size:11px;flex-direction:column;line-height:1;color:#a8697c;position:relative}
.ti-ic:active{transform:translateY(3px);box-shadow:none}
.ti-ic svg{width:21px;height:21px;display:block}
.ti-ic:after{content:attr(data-l);font-size:8.5px;letter-spacing:-.04em;margin-top:1px;white-space:nowrap;color:#9a6578}
.ti-ic em{position:absolute;right:-5px;top:-6px;background:#ff5f8f;color:#fff;border-radius:999px;font-size:10px;font-style:normal;padding:2px 5px;min-width:16px;text-align:center}
.ti-sp{flex:1}
#ti-ticket{position:absolute;left:10px;top:calc(env(safe-area-inset-top,0px) + 60px);max-width:68%;background:#fffef6;border-radius:6px 6px 12px 12px;padding:7px 10px 9px;font-size:12px;box-shadow:0 4px 10px rgba(120,80,90,.22);border-top:7px solid #ff9fc0;display:flex;gap:8px;align-items:center;transform-origin:0 0;transition:transform .18s}
#ti-ticket canvas{width:48px;height:60px;flex:none;border-radius:8px;background:#fff3f7}
#ti-ticket div{white-space:pre-wrap;line-height:16px;max-height:79px;overflow:hidden;min-width:0;word-break:break-all}
#ti-ticket.more div{max-height:63px;margin-bottom:13px}
#ti-ticket.more:after{content:"▼ タップで ぜんぶ みる";position:absolute;right:9px;bottom:4px;font-size:10px;line-height:13px;color:#ff6f9f}
#ti-ticket.big{transform:scale(1.28);z-index:5}#ti-ticket.big div{max-height:none;margin-bottom:0}#ti-ticket.big:after{display:none}
#ti-ticket b{color:#ff6f9f;font-size:11px;line-height:15px;display:block}
.ti-nb{white-space:nowrap}
/* ---- bottom ---- */
#ti-bottom{position:absolute;left:0;right:0;bottom:0;pointer-events:none}
#ti-bottom>*{pointer-events:auto}
#ti-hint{margin:0 auto 6px;width:max-content;max-width:92%;background:rgba(255,253,247,.94);border-radius:999px;padding:5px 14px;font-size:13.5px;color:#a0566f;box-shadow:0 3px 0 rgba(224,100,141,.3);text-align:center;text-wrap:balance;pointer-events:none!important;transition:opacity .2s}
#ti-tray{display:flex;gap:8px;overflow-x:auto;overflow-y:hidden;padding:6px 10px 8px;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x;background:linear-gradient(rgba(255,246,250,0),rgba(255,240,246,.92) 40%)}
#ti-tray::-webkit-scrollbar{display:none}
.ti-item{flex:none;width:66px;background:#fffdf7;border:3px solid #ffd3e0;border-radius:16px;padding:3px 1px 3px;display:flex!important;flex-direction:column;align-items:center;gap:1px;font-size:10px!important;line-height:1.15;position:relative;box-shadow:0 3px 0 rgba(224,150,175,.55);transition:transform .1s;color:#8a5f6a!important;min-height:76px}
.ti-item img,.ti-item .ti-dot{width:40px;height:40px;border-radius:12px;display:block;pointer-events:none}
.ti-item .ti-dot{border-radius:50%;border:3px solid #fff;box-shadow:inset 0 -5px 8px rgba(0,0,0,.12)}
.ti-item span{display:flex;flex-wrap:wrap;align-items:center;align-content:center;justify-content:center;column-gap:.25em;text-align:center;width:100%;height:2.3em;overflow:hidden;text-wrap:balance;line-break:strict}.ti-item span i{font-style:normal;min-width:0}
.ti-item.sel{border-color:#ff6f9f;background:#fff0f5;transform:translateY(-6px);box-shadow:0 8px 0 rgba(224,100,141,.5)}
.ti-item.neta{border-color:#d3c6f2}.ti-item.neta.sel{border-color:#8f7bd6;background:#f4f0ff}
.ti-item b{position:absolute;left:-4px;top:-6px;background:#7fd9bd;color:#fff;border-radius:8px;font-size:9px;padding:1px 5px;white-space:nowrap}
.ti-item b.k1{background:#ffb23f}.ti-item b.k2{background:#9b8ad6}.ti-item b.k3{background:#6fb7ff}
#ti-tabs{display:flex;align-items:stretch;gap:8px;padding:7px 6px calc(env(safe-area-inset-bottom,0px) + 8px);background:#fffdf7;border-top:4px solid #ff9fc0;box-shadow:0 -4px 12px rgba(180,90,120,.16)}
.ti-tab{flex:1;min-width:44px;border-radius:14px;background:#fff0f5;padding:6px 2px 5px!important;font-size:11px!important;display:flex!important;flex-direction:column;align-items:center;gap:2px;color:#9a6578!important;border:2px solid transparent!important;min-height:52px;position:relative}
.ti-tab svg{width:24px;height:24px}.ti-tab span{white-space:nowrap;letter-spacing:-.03em}
.ti-tab.on{background:#ff8fb3;color:#fff!important;box-shadow:0 3px 0 #e0648d;transform:translateY(-3px)}
.ti-tab.odd{background:#f1ecfb;color:#8f7bd6!important}.ti-tab.odd.on{background:#9b8ad6;color:#fff!important;box-shadow:0 3px 0 #7a68b8}
.ti-tab.bell{flex:1.15;margin-left:4px;background:#ffd35c;color:#8a5a12!important;box-shadow:0 3px 0 #d9a520}
.ti-tab.bell[disabled]{opacity:.45;filter:grayscale(.6)}
.ti-tab.bell.ring{animation:ti-ring 1s ease-in-out infinite}
@keyframes ti-ring{0%,100%{transform:rotate(0)}20%{transform:rotate(-7deg)}40%{transform:rotate(6deg)}60%{transform:rotate(-3deg)}}
/* ---- bubble: the customer talks from a sheet under them (thumb side), the tail points up ---- */
#ti-bwrap{position:absolute;left:0;right:0;bottom:0;--bh:244px;--pw:100px;--ph:126px;min-height:calc(var(--bh) + env(safe-area-inset-bottom,0px) + 12px);padding:0 12px calc(env(safe-area-inset-bottom,0px) + 12px);display:flex;flex-direction:column;justify-content:flex-start;align-items:center;pointer-events:none}
#ti-bubble{position:relative;width:100%;max-width:480px;background:#fffef9;border:4px solid #ffb9cf;border-radius:26px;padding:9px 14px 12px;box-shadow:0 6px 0 rgba(224,100,141,.35);transform-origin:50% 0;animation:ti-pop .32s cubic-bezier(.2,1.5,.4,1) both;pointer-events:auto}
#ti-bubble:after{content:"";position:absolute;left:var(--tail,50%);top:-18px;margin-left:-13px;border:13px solid transparent;border-top-width:0;border-bottom:15px solid #ffb9cf}
#ti-bubble .nm{font-size:12px;color:#ff6f9f;display:block;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ti-bubble .row{display:flex;gap:12px;align-items:center}
#ti-bubble canvas{width:var(--pw);height:var(--ph);flex:none;border-radius:16px;background:#fff3f7;box-shadow:inset 0 0 0 2px #ffe3ec}
#ti-bubble .tx{flex:1;font-size:16px;white-space:pre-wrap;line-height:1.42;min-width:0;word-break:break-all;color:#6b4a4a}
#ti-bubble .tx.l2{font-size:14.5px}#ti-bubble .tx.l3{font-size:13px;line-height:1.36}
#ti-bubble .go{margin-top:10px;display:flex}
#ti-bubble .go .ti-btn{flex:1}
@media (min-height:780px){#ti-bwrap{--bh:280px;--pw:128px;--ph:161px}}
@keyframes ti-pop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}
/* ---- toast / floats ---- */
#ti-toast{position:absolute;left:0;right:0;top:38%;text-align:center;pointer-events:none;z-index:3}
#ti-floats{z-index:3}
#ti-toast>span{display:inline-block;background:rgba(255,253,247,.96);border:3px solid #ff9fc0;border-radius:999px;padding:8px 18px;font-size:17px;color:#d9507f;box-shadow:0 5px 0 rgba(224,100,141,.3);animation:ti-toast 1.9s ease both;max-width:88%;text-wrap:balance}
@keyframes ti-toast{0%{transform:scale(.5) translateY(10px);opacity:0}12%{transform:scale(1.08);opacity:1}20%{transform:scale(1)}80%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-16px)}}
.ti-float{position:absolute;font-size:22px;color:#ff9a1f;text-shadow:0 2px 0 #fff,0 -2px 0 #fff,2px 0 0 #fff,-2px 0 0 #fff;pointer-events:none;animation:ti-float 1.2s ease-out both;white-space:nowrap;transform:translate(-50%,-50%)}
@keyframes ti-float{0%{opacity:0;margin-top:10px}15%{opacity:1}100%{opacity:0;margin-top:-70px}}
/* ---- panels ---- */
#ti-modal{background:rgba(120,70,95,.38);display:flex;align-items:flex-end;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 14px) 12px calc(env(safe-area-inset-bottom,0px) + 18px);pointer-events:auto;animation:ti-fade .18s both}
@keyframes ti-fade{0%{opacity:0}100%{opacity:1}}
.ti-panel{position:relative;background:#fffaf2;border-radius:26px;width:100%;max-width:460px;max-height:100%;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 10px 0 rgba(120,70,95,.25),0 24px 40px rgba(120,70,95,.35);animation:ti-pop .28s cubic-bezier(.2,1.4,.4,1) both;border:5px solid #fff}
.ti-phead{background:#ff8fb3;color:#fff;padding:8px 10px 8px 16px;display:flex;align-items:center;gap:8px;font-size:19px;letter-spacing:.06em;min-height:52px;flex:none}
.ti-phead>span{white-space:nowrap;min-width:0;flex:0 1 auto}
.ti-phead .x{margin-left:auto;width:44px;height:44px;border-radius:50%;background:#fff;color:#ff6f9f!important;font-size:24px;line-height:1;display:flex!important;align-items:center;justify-content:center;box-shadow:0 3px 0 rgba(120,60,90,.28);flex:none}
.ti-phead .x:active{transform:translateY(2px);box-shadow:none}
.ti-pbody{padding:12px 12px 14px;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;font-size:14px;overscroll-behavior:contain}
.ti-pbody.more{-webkit-mask-image:linear-gradient(#000 calc(100% - 34px),rgba(0,0,0,.15));mask-image:linear-gradient(#000 calc(100% - 34px),rgba(0,0,0,.15))}
.ti-more{position:absolute;left:50%;bottom:8px;margin-left:-22px;width:44px;height:22px;border-radius:999px;background:rgba(255,143,179,.92);color:#fff;font-size:12px;line-height:22px;text-align:center;pointer-events:none;box-shadow:0 2px 0 rgba(224,100,141,.6);animation:ti-nudge 1.1s ease-in-out infinite}
@keyframes ti-nudge{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}
.ti-chips{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:10px 10px 2px;flex:none}
.ti-chips.c4{grid-template-columns:repeat(4,1fr)}
.ti-chips.c4 .ti-chip{font-size:12.5px!important;letter-spacing:-.03em}
.ti-chip{min-height:44px;padding:4px 4px!important;border-radius:14px;background:#ffe8f0;color:#b0557a!important;font-size:13.5px!important;display:flex!important;align-items:center;justify-content:center;white-space:nowrap}
.ti-chip.on{background:#ff8fb3;color:#fff!important;box-shadow:0 3px 0 #e0648d}
.ti-row{display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;padding:8px 10px;margin-bottom:8px;box-shadow:0 2px 0 #f3dfe6}
.ti-row img,.ti-row .ti-dot{width:46px;height:46px;border-radius:12px;flex:none}
.ti-row .ti-dot{border-radius:50%;border:3px solid #fff;box-shadow:inset 0 -5px 8px rgba(0,0,0,.12),0 0 0 2px #f3dfe6}
.ti-row .nm{flex:1;min-width:0;font-size:14.5px}.ti-row .nm small{display:block;font-size:11px;color:#96707c;font-weight:700}
.ti-row.own{opacity:.78}.ti-row.neta{background:#f7f3ff;box-shadow:0 2px 0 #e3daf6}
.ti-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ti-card{background:#fff;border-radius:14px;padding:5px;text-align:center;font-size:10.5px!important;line-height:1.2;box-shadow:0 2px 0 #f3dfe6;display:block!important;color:#8a5f6a!important;position:relative;min-height:110px}
.ti-card img{width:100%;aspect-ratio:1/1;border-radius:10px;background:#fff3f7;display:block;object-fit:cover}
.ti-card .ph{width:100%;aspect-ratio:1/1;border-radius:10px;background:#fbeef2;display:flex;align-items:center;justify-content:center;font-size:26px;color:#f0c4d2}
.ti-card span{display:block;margin-top:3px;max-height:2.4em;overflow:hidden}
.ti-card em{position:absolute;left:4px;top:4px;background:#ffd35c;color:#8a5a12;border-radius:8px;font-style:normal;font-size:9px;padding:1px 5px}
.ti-stars{display:flex;justify-content:center;gap:4px;margin:6px 0}
.ti-star{width:38px;height:38px;opacity:.18;transform:scale(.7);transition:transform .25s cubic-bezier(.2,2,.4,1),opacity .2s}
.ti-star.on{opacity:1;transform:scale(1)}
.ti-big{font-size:19px;text-align:center;color:#d9507f;margin:4px 0;text-wrap:balance}
.ti-note{background:#fff;border-radius:14px;padding:9px 11px;font-size:13.5px;margin:8px 0;box-shadow:0 2px 0 #f3dfe6;font-weight:700}
.ti-note b{color:#ff6f9f}
.ti-badge{display:inline-block;background:#ffd35c;color:#8a5a12;border-radius:999px;padding:2px 10px;font-size:12px;margin:2px 3px}
.ti-badge.new{background:#ff6f9f;color:#fff}.ti-badge.sp{background:#9b8ad6;color:#fff}
.ti-money{display:flex;justify-content:space-between;font-size:14px;padding:2px 6px;font-weight:700}.ti-money.sum{font-size:20px;color:#ff9a1f;border-top:2px dashed #f0d4dc;margin-top:4px;padding-top:6px;font-weight:800}
.ti-foot{display:flex;gap:10px;justify-content:center;padding:4px 12px 14px;flex-wrap:wrap;flex:none}
.ti-foot .ti-btn{min-height:52px}.ti-foot .ti-btn.main{flex:1 1 150px;max-width:260px}
.ti-slider{flex:1;min-width:0;width:100%;height:44px;-webkit-appearance:none;appearance:none;background:transparent;touch-action:none}
.ti-slider::-webkit-slider-runnable-track{height:12px;border-radius:8px;background:#ffd6e4}
.ti-slider::-webkit-slider-thumb{-webkit-appearance:none;width:34px;height:34px;border-radius:50%;background:#ff8fb3;border:4px solid #fff;margin-top:-11px;box-shadow:0 3px 0 #e0648d}
.ti-slider::-moz-range-track{height:12px;border-radius:8px;background:#ffd6e4}
.ti-slider::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#ff8fb3;border:4px solid #fff}
.ti-set{display:flex;align-items:center;gap:10px;margin:6px 0;font-size:15px;min-height:48px}.ti-set>span{flex:none;width:120px;white-space:nowrap}
.ti-tut{text-align:center}.ti-tut .n{display:inline-flex;width:40px;height:40px;border-radius:50%;background:#ffd35c;color:#8a5a12;align-items:center;justify-content:center;font-size:20px;margin-bottom:6px}
.ti-tut h3{font-size:19px;color:#ff6f9f;margin-bottom:6px}.ti-tut p{font-size:14.5px;font-weight:700;white-space:pre-wrap;min-height:5.5em}
.ti-dots{display:flex;gap:6px;justify-content:center;margin:8px 0}.ti-dots i{width:9px;height:9px;border-radius:50%;background:#ffd6e4}.ti-dots i.on{background:#ff6f9f}
#ti-load{background:#ffe6ee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-size:17px;color:#ff6f9f;pointer-events:auto}
#ti-load .c{width:64px;height:64px;animation:ti-bob 1s ease-in-out infinite}
@keyframes ti-bob{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-12px) rotate(6deg)}}
.ti-pager{flex:none;display:flex!important;align-items:center;gap:8px;padding:0 4px;font-size:13px}
.ti-pager button{width:48px;height:48px;border-radius:50%;background:#ff8fb3;color:#fff!important;font-size:20px!important;box-shadow:0 4px 0 #e0648d}
.ti-pager button:active{transform:translateY(3px);box-shadow:none}
@media (min-width:700px){.ti-grid{grid-template-columns:repeat(4,1fr)}#ti-tray{justify-content:center}#ti-tabs{justify-content:center}.ti-tab{max-width:110px}#ti-modal{align-items:center}}
@media (min-width:700px) and (min-aspect-ratio:5/4){#ti-modal.side{justify-content:flex-end;padding-right:max(4%,calc(env(safe-area-inset-right,0px) + 12px));background:rgba(120,70,95,.2)}}
@media (max-height:700px){.ti-logo{padding:10px 22px 9px;border-width:5px}.ti-logo b{font-size:32px}.ti-logo small{font-size:17px}.ti-tmenu .ti-btn{min-height:50px;font-size:18px}.ti-trow .ti-btn{min-height:46px;font-size:15px}.ti-tmenu{gap:10px}.ti-tbot{gap:8px}#ti-title{padding-top:calc(env(safe-area-inset-top,0px) + 30px)}}
@media (max-height:520px){.ti-tmenu{flex-direction:row;flex-wrap:wrap;width:min(560px,96%)}.ti-tmenu>.ti-btn{flex:1 1 40%}.ti-trow{flex:1 1 100%}.ti-tip{display:none}}
`;

// Tray CSS (kept apart from the main sheet): a fixed bar of category tabs + pinned actions over ONE scrolling row of cards,
// and the flavour-case pager with page chips. Top padding of the row = room for the raised selected card and its badge.
const TRAY_CSS = `
#ti-tray{display:block;overflow:visible;padding:0;touch-action:none}
.ti-tbar{display:flex;gap:8px;padding:4px 8px 0;align-items:stretch;max-width:560px;margin:0 auto}
.ti-cat{flex:1 1 0;min-width:44px;min-height:46px;border-radius:14px;background:#fff6f9;color:#b07a8a!important;font-size:13.5px!important;border:3px solid #ffd3e0!important;position:relative;white-space:nowrap;box-shadow:0 3px 0 rgba(224,150,175,.45)}
.ti-cat.on{background:#ff8fb3;color:#fff!important;border-color:#ff8fb3!important;box-shadow:0 3px 0 #e0648d}
.ti-cat i,.ti-pg i.m{position:absolute;right:-3px;top:-4px;width:13px;height:13px;border-radius:50%;background:#ffb23f;border:2px solid #fff}
.ti-pin{flex:none;min-width:52px;min-height:46px;border-radius:14px;background:#fffdf7;border:3px solid #bfeadb!important;color:#3f9c80!important;font-size:10px!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px;line-height:1.1;box-shadow:0 3px 0 rgba(86,181,152,.45);white-space:nowrap}
.ti-pin svg{width:21px;height:21px;display:block}
.ti-pin.sel{background:#7fd9bd;color:#fff!important;border-color:#56b598!important;box-shadow:0 3px 0 #56b598}
.ti-pin.gray{border-color:#e3dcd6!important;color:#a39a94!important;box-shadow:0 3px 0 #d9d0c9}
.ti-pin:active,.ti-cat:active,.ti-pg:active{transform:translateY(2px)}
.ti-tcards{position:relative;display:flex;gap:8px;overflow-x:auto;overflow-y:hidden;padding:11px 8px 6px;min-height:93px;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x}
.ti-tcards::-webkit-scrollbar{display:none}
.ti-tcards:empty:after{content:"しいれで かえるよ";margin:auto;font-size:13px;color:#b08a94}
.ti-pgr{width:100%;justify-content:center;gap:2px;padding:6px 3px 8px}
.ti-pgr>.ti-ar{flex:none;width:44px}
.ti-pager .ti-pg{flex:1 1 44px;min-width:36px;max-width:58px;width:auto;height:48px;border-radius:13px;background:#fff6f9;border:3px solid #ffd3e0!important;box-shadow:none;position:relative;display:flex!important;align-items:center;justify-content:center}
.ti-pager .ti-pg.on{background:#fff;border-color:#ff6f9f!important;box-shadow:0 3px 0 #e0648d;transform:translateY(-2px)}
.ti-pg u{display:grid;grid-template-columns:12px 12px;gap:2px;opacity:.7}.ti-pg.on u{opacity:1}
.ti-pg u i{width:12px;height:12px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(120,70,95,.22)}
.ti-tcards>:first-child{margin-left:auto}.ti-tcards>:last-child{margin-right:auto}
`;
// card labels wrap to two lines, between words: at a space, in front of a well-known last word (カラー|スプレー), or
// where hiragana is followed by a katakana / kanji word (おほしさま|シュガー); six characters in one word get smaller type
const LAB2 = /^(.{2,})(スプレー|ソース|チップ|フレーク|コーン|ケーキ|ベリー|シュガー|おじさん|うつわ)$/, LAB1 = /^(.*[ぁ-ん])([ァ-ヶ一-龠].*)$/;
const lab = (s) => { const sp = s.indexOf(' ') > 0, m = sp ? s.split(' ') : (LAB2.exec(s) || LAB1.exec(s) || [0, s]).slice(1); return m.length < 2 && s.length === 6 ? `<i style="font-size:9.5px">${esc(s)}</i>` : m.map((t) => `<i>${esc(t)}</i>`).join(sp ? ' ' : ''); }; // (the space stays in the text; between flex items it takes no room)
const HERA = '<svg viewBox="0 0 24 24"><path d="M12 3v8M7 11h10v7a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// "Reasons to play" (★5 combo, daily goals, rare events, receipt, customer book): CSS kept apart from the main sheet.
// The DOM helpers that use it are added to `ui` at the end of this file.
const META_CSS = `
#ti-side{position:absolute;right:10px;top:calc(env(safe-area-inset-top,0px) + 60px);display:flex;flex-direction:column;align-items:flex-end;gap:5px;pointer-events:none}
#ti-side>button{pointer-events:auto}
#ti-shade{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;opacity:0;transition:opacity .6s;background:radial-gradient(ellipse 85% 56% at 50% 47%,rgba(16,12,44,0) 28%,rgba(16,12,44,.8) 100%)}
#ti-shade.on{opacity:1;animation:ti-flick .9s linear}
@keyframes ti-flick{0%{opacity:0}18%{opacity:.9}26%{opacity:.15}48%{opacity:1}58%{opacity:.4}70%,100%{opacity:1}}
.ti-gchip{min-height:44px;min-width:78px;padding:3px 10px 5px!important;border-radius:16px;background:#fffdf7;border:3px solid #ffd98a!important;box-shadow:0 3px 0 rgba(224,165,32,.45);display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:10.5px!important;color:#a8742a!important;line-height:1.1}
.ti-gchip:active,.ti-gbar:active{transform:translateY(2px);box-shadow:none}
.ti-gd{display:flex;gap:4px}
.ti-gd i{width:13px;height:13px;border-radius:50%;background:#f6ecd4;box-shadow:inset 0 0 0 2px #e8d3a0}
.ti-gd i.d{background:#ffb23f;box-shadow:inset 0 0 0 2px #e0951a;animation:ti-pulse .8s ease-in-out infinite}
.ti-gd i.c{background:#7fd9bd;box-shadow:inset 0 0 0 2px #56b598}
@keyframes ti-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.4)}}
.ti-tag{background:rgba(255,253,247,.95);border-radius:999px;padding:3px 10px;font-size:11.5px;color:#96707c;box-shadow:0 2px 0 rgba(200,140,160,.3);white-space:nowrap;pointer-events:none!important;animation:ti-pop .3s cubic-bezier(.2,1.5,.4,1) both}
#ti-ticket:not(.ti-hide)~#ti-side .ti-tag:not(.ev){display:none}
.ti-tag.cb{background:#ffb23f;color:#fff;box-shadow:0 2px 0 #e0951a}
.ti-tag.ev{background:#7d68c4;color:#fff;box-shadow:0 2px 0 #5b4a9a}
.ti-tag.hot{background:#ff5f6f;box-shadow:0 2px 0 #d63a4c;animation:ti-pulse .5s ease-in-out infinite}
#ti-ticket{max-width:calc(100% - 118px)}
#ti-ticket .ti-btn{flex:none;margin-left:2px}
.ti-tbot .ti-gbar{order:1}
.ti-gbar{width:min(340px,100%);min-height:46px;border-radius:16px;background:rgba(255,253,247,.95);border:3px solid #ffd98a!important;box-shadow:0 3px 0 rgba(224,165,32,.45);display:flex!important;align-items:center;justify-content:center;gap:10px;font-size:14.5px!important;color:#a8742a!important;padding:2px 12px!important}
.ti-gbar .ti-gd i{width:16px;height:16px}
.ti-ban{position:absolute;left:50%;top:-70px;width:max-content;max-width:94%;background:#7d68c4;color:#fff;border-radius:18px;padding:6px 18px 8px;text-align:center;font-size:18px;line-height:1.25;letter-spacing:.06em;box-shadow:0 5px 0 #5b4a9a,0 10px 18px rgba(60,40,110,.3);animation:ti-ban 3.2s cubic-bezier(.2,1.4,.4,1) both;pointer-events:none}
.ti-ban small{display:block;font-size:11.5px;font-weight:700;letter-spacing:0;white-space:nowrap}
@keyframes ti-ban{0%{transform:translate(-50%,30px) scale(.4);opacity:0}8%,90%{transform:translate(-50%,0) scale(1);opacity:1}100%{transform:translate(-50%,-16px) scale(1);opacity:0}}
#ti-bubble .ev{display:inline-block;background:#efe9ff;color:#6a55b0;border-radius:10px;padding:2px 9px;font-size:11.5px;margin-bottom:4px;word-break:keep-all}
#ti-bubble .go{gap:10px}
#ti-bubble .go .alt{flex:0 0 auto;font-size:15px}
.ti-badge.cb{background:#ffb23f;color:#fff;animation:ti-pulse .7s ease-in-out 3}
.ti-badge.mem{background:#7fd9bd;color:#fff}
.ti-badge.gl{opacity:.35;word-break:keep-all}.ti-badge.gl.on{opacity:1;animation:ti-pop .35s cubic-bezier(.3,1.7,.5,1)}
.ti-money.ex{color:#d9861a}.ti-money.neg{color:#d63a4c}
.ti-brk{text-align:center;font-size:12.5px;color:#96707c;margin:2px 0}
.ti-goal{background:#fff;border-radius:16px;padding:9px 10px;margin-bottom:8px;box-shadow:0 2px 0 #f3dfe6;display:flex;align-items:center;gap:10px;min-height:64px}
.ti-goal.ok{background:#f1fbf6;box-shadow:0 2px 0 #cfeee1}
.ti-goal .t{flex:1;min-width:0;font-size:14px;word-break:keep-all}
.ti-goal small{display:block;font-size:11px;color:#96707c;font-weight:700}
.ti-goal u{text-decoration:none;font-size:12px;color:#3f9a76;flex:none}
.ti-bar{height:8px;border-radius:5px;background:#f6e9ee;margin-top:5px;overflow:hidden}
.ti-bar i{display:block;height:100%;background:#ffb23f;border-radius:5px}
.ti-rc{position:relative;background:#fff;color:#5a4a44;font-size:13px;padding:12px 14px 10px;margin:0 8px 12px;line-height:1.5;font-weight:700;filter:drop-shadow(0 2px 3px rgba(120,80,90,.22));animation:ti-print 1.25s steps(12) both}
.ti-rc:after{content:"";position:absolute;left:0;right:0;bottom:-9px;height:9px;background:linear-gradient(135deg,#fff 6px,transparent 0) 0 0/12px 9px,linear-gradient(-135deg,#fff 6px,transparent 0) 0 0/12px 9px}
@keyframes ti-print{0%{clip-path:inset(0 0 100% 0);transform:translateY(-14px)}100%{clip-path:inset(-8px -8px -16px -8px);transform:none}}
.ti-rc h4{text-align:center;font-size:15px;letter-spacing:.1em}
.ti-rc p{text-align:center;font-size:12px;word-break:keep-all}
.ti-rc hr{border:0;border-top:2px dashed #dcd2ca;margin:6px 0}
.ti-rc .r{display:flex;justify-content:space-between;gap:8px}
.ti-rc .w{display:flex;gap:9px;align-items:center;margin:4px 0;font-size:12px;line-height:1.35}
.ti-rc .w img{width:50px;height:50px;border-radius:10px;flex:none}
.ti-rc b{color:#d9507f}.ti-rc i{font-style:normal;color:#e0a520}
.ti-cu{min-height:0}
.ti-cu small{display:block;font-size:9.5px;color:#96707c;line-height:1.25;min-height:2.5em}
.ti-cu small b,.ti-cd i{color:#e0a520;font-style:normal}
.ti-cu.un img{filter:brightness(0);opacity:.17;background:none}
.ti-cd{display:flex;gap:10px;align-items:center;font-size:12.5px;font-weight:700;line-height:1.6}
.ti-cd img{width:104px;height:104px;border-radius:18px;background:#fff3f7;flex:none}
.ti-cd .ti-big{text-align:left;margin:0}
.ti-cu-u{display:flex;gap:10px;align-items:center;white-space:pre-wrap;font-size:12.5px}
.ti-cu-u canvas{width:56px;height:70px;flex:none;border-radius:10px;background:#fff3f7}
.ti-rl h5{font-size:11.5px;color:#ff6f9f;margin:8px 0 2px}
.ti-rl p{font-size:12.5px;font-weight:700;padding:3px 2px;border-bottom:1px dashed #f3dfe6;white-space:pre-wrap}
.ti-rl p.q{color:#d9c5cc}
@media (max-height:700px){.ti-gbar{min-height:44px;font-size:13.5px!important}}
`;

export const SVG = {
  cone: '<svg viewBox="0 0 48 48"><path d="M14 22l10 23 10-23z" fill="#e8b877" stroke="#c98f4a" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="15" r="11" fill="#ff9fb8" stroke="#e0648d" stroke-width="2"/><circle cx="20" cy="11" r="3" fill="#fff" opacity=".7"/></svg>',
  vessel: '<svg viewBox="0 0 24 24"><path d="M6 6h12l-6 16z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 11h8M9.5 15h5" stroke="currentColor" stroke-width="1.6"/></svg>',
  scoop: '<svg viewBox="0 0 24 24"><circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M13.5 13.5L21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  mix: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 8a4 4 0 1 0 4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  soft: '<svg viewBox="0 0 24 24"><path d="M12 2c2 2 .5 3.5-1.5 4.5S7 9 9 10.5 5 13 8 15h8c3-2-1-3 0-4.500S15 8 14 6.500 13 3 12 2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 16h8l-4 6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  top: '<svg viewBox="0 0 24 24"><circle cx="12" cy="15" r="5.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 9.500C12 6 14 4 17 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  odd: '<svg viewBox="0 0 24 24"><path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .6-1.500 1.300-1.500 2.800" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="19" r="1.500" fill="currentColor"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M4 17a8 8 0 0 1 16 0z" fill="currentColor"/><rect x="3" y="18" width="18" height="2.500" rx="1.200" fill="currentColor"/><circle cx="12" cy="6.500" r="1.800" fill="currentColor"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v13c-3-1-5-1-8 1-3-2-5-2-8-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 6v13" stroke="currentColor" stroke-width="2"/></svg>',
  cart: '<svg viewBox="0 0 24 24"><path d="M3 4h3l2.500 11h10L21 7H7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="10" cy="19" r="1.700" fill="currentColor"/><circle cx="17" cy="19" r="1.700" fill="currentColor"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.200" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.500 7 .800-5.200 4.800 1.500 7L12 17.500 5.700 21l1.500-7L2 9.300l7-.800z" fill="#ffd35c" stroke="#e0a520" stroke-width="1.400" stroke-linejoin="round"/></svg>',
  spin: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.500-5.800" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><path d="M20 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

// Toys CSS (sound book + shop decoration tab), a sheet of its own that is added the first time one of them is drawn.
const TOYS_CSS = `
.ti-sg{display:flex;justify-content:space-between;align-items:baseline;font-size:14px;color:#d9507f;margin:12px 4px 6px}
.ti-sg i{font-style:normal;font-size:11.5px;color:#96707c}
.ti-sgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ti-sr{display:flex;align-items:center;gap:7px;min-height:46px;padding:5px 8px 5px 6px;background:#fff;border-radius:14px;box-shadow:0 2px 0 #f3dfe6;font-size:13px;text-align:left;line-height:1.2;width:100%}
.ti-sr i{flex:none;width:28px;height:28px;border-radius:50%;background:#ffe8f0;color:#ff6f9f;font-style:normal;font-size:16px;line-height:1;display:flex;align-items:center;justify-content:center}
.ti-sr span{flex:1;min-width:0}
.ti-sr small{display:block;font-size:9.5px;color:#a895a0;font-weight:700}
.ti-sr.un{background:#f4eff3;color:#b3a3ad;box-shadow:none}.ti-sr.un i{background:#e8e0e6;color:#b3a3ad}
.ti-sr:active{transform:translateY(2px)}
.ti-sr.on{animation:ti-snd .35s ease-out}.ti-sr.on i{background:#ff8fb3;color:#fff}
.ti-sr.no{animation:ti-sno .25s}
@keyframes ti-snd{0%{background:#ffc4d8;transform:scale(.94)}30%{background:#ffd9e5;transform:scale(1.05)}100%{background:#fff;transform:scale(1)}}
@keyframes ti-sno{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.ti-dv{position:relative;height:96px;border-radius:16px;overflow:hidden;margin:8px 0 2px;box-shadow:0 2px 0 #f3dfe6}
.ti-dv u{position:absolute;left:0;right:0;bottom:20px;height:20px;border-top:3px solid #fff}
.ti-dv s{position:absolute;left:-20%;right:-20%;bottom:0;height:20px}
.ti-dv b{position:absolute;left:50%;top:9px;transform:translateX(-50%);background:#fffdf7;border:4px solid;border-radius:14px;padding:1px 12px;font-size:15px;white-space:nowrap}
.ti-dv i{position:absolute;left:13%;top:16px;width:14px;height:14px;border-radius:50%}
.ti-dv em{position:absolute;right:13%;bottom:24px;width:20px;height:14px;border-radius:12px 12px 3px 3px;box-shadow:0 2px 0 rgba(0,0,0,.18)}
.ti-dv span{position:absolute;left:0;top:0;right:0;bottom:0;mix-blend-mode:multiply;pointer-events:none}
.ti-drow{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.ti-do{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:80px;padding:6px 2px;background:#fff;border-radius:14px;box-shadow:0 2px 0 #f3dfe6;font-size:11.5px;line-height:1.15;text-align:center;border:3px solid transparent}
.ti-do i{width:36px;height:24px;border-radius:8px;box-shadow:0 0 0 2px #fff,0 0 0 3.5px #ecd9e0;flex:none}
.ti-do span{min-height:2.3em;display:flex;align-items:center}
.ti-do em{font-style:normal;font-size:11px;color:#c58a1e}
.ti-do.sel{border-color:#7fd9bd;background:#f1fbf7}.ti-do.sel em{color:#3f9a76}
.ti-do.pv{border-color:#ffb23f;background:#fff8e8}
.ti-do:active{transform:translateY(2px)}
.ti-dbuy{margin:8px 0 2px;display:flex}.ti-dbuy .ti-btn{flex:1}
`;
let toysSheet = null;
export function toysCss() { if (!toysSheet) { toysSheet = el('style'); toysSheet.textContent = TOYS_CSS; (document.head || document.documentElement).appendChild(toysSheet); } }

export function el(tag, cls, html) { const e = document.createElement(tag); if (tag === 'button') cls = 'ti-b ' + (cls || ''); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
export function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function press(btn, fn, sound = 'tap') {
  btn.addEventListener('click', (e) => { e.stopPropagation(); sfx.unlock(); if (sound) sfx.play(sound, { pan: G.w ? clamp(((e.clientX || G.w / 2) / G.w) * 2 - 1, -1, 1) * 0.5 : 0 }); fn(e); });
  return btn;
}
// one-line text that must never wrap: shrink the type until it fits `max` px
function fitLine(e, max) { e.style.fontSize = ''; const w = e.scrollWidth; if (w > max && max > 40) e.style.fontSize = Math.max(7, Math.floor(parseFloat(getComputedStyle(e).fontSize) * (max / w) * 20) / 20) + 'px'; }
// Japanese text may break anywhere, which cuts words in two (「コー / ン」) and leaves one character alone on the last
// line. keep(): escaped HTML in which the pieces between spaces / brackets / ・ stay whole while they are short (max
// characters), and a long piece breaks after a の or anywhere but before its last three characters.
export function keep(s, max = 9) {
  return String(s).split('\n').map((line) => {
    const ps = line.replace(/([ 　])/g, '\u0001$1\u0001').replace(/([）］」・、。！？])/g, '$1\u0001').replace(/([（［「〜])/g, '\u0001$1').split('\u0001').filter((p) => p);
    const nb = (p) => `<span class="ti-nb">${esc(p)}</span>`;
    return ps.map((p) => {
      if (p === ' ' || p === '　' || p.length < 2) return esc(p);
      if (p.length <= max) return nb(p);
      const cs = []; // a long piece (「ガラスのうつわのダブルのソフトのせ。」): may break after each の, never just before its last characters
      for (const c of p.replace(/の/g, 'の\u0001').split('\u0001')) { if (c && cs.length && (c.length < 3 || cs[cs.length - 1].length < 3)) cs[cs.length - 1] += c; else if (c) cs.push(c); }
      return cs.map((c) => (c.length <= max ? nb(c) : esc(c.slice(0, -3)) + nb(c.slice(-3)))).join('');
    }).join('');
  }).join('\n');
}
export function button(label, cls, fn, sound) { const b = el('button', 'ti-btn ' + (cls || ''), label); return press(b, fn, sound); }
export function iconHtml(icon, color) { return icon ? `<img src="${icon}" alt="">` : `<i class="ti-dot" style="background:#${(color == null ? 0xffb3c8 : color).toString(16).padStart(6, '0')}"></i>`; }

export const ui = {
  root: null, els: {}, tabCb: null, trayCb: null, toastT: 0,
  init(root) {
    this.root = root; root.classList.add('ti-r');
    const st = el('style'); st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
    const mk = (id, cls) => { const e = el('div', cls || 'ti-layer'); e.id = id; root.appendChild(e); this.els[id] = e; return e; };
    mk('ti-canvas').style.pointerEvents = 'auto';
    const hud = mk('ti-hud', ' '); hud.classList.add('ti-hide');
    const ticket = mk('ti-ticket', ' '); ticket.classList.add('ti-hide');
    const bottom = mk('ti-bottom', ' '); bottom.classList.add('ti-hide');
    for (const id of ['ti-hint', 'ti-tray', 'ti-tabs']) { const e = el('div'); e.id = id; bottom.appendChild(e); this.els[id] = e; }
    this.els['ti-hint'].style.opacity = 0;
    mk('ti-floats');
    const bubble = el('div', 'ti-hide'); bubble.id = 'ti-bubble'; mk('ti-bwrap', ' ').appendChild(bubble); this.els['ti-bubble'] = bubble;
    mk('ti-toast', ' ');
    mk('ti-title').classList.add('ti-hide');
    mk('ti-modal').classList.add('ti-hide');
    const load = mk('ti-load'); load.innerHTML = `<div class="c">${SVG.cone}</div><div>じゅんびちゅう…</div>`;
    // HUD
    hud.innerHTML = `<div class="ti-pill"><i class="ti-coin"></i><span id="ti-money">0</span></div><div class="ti-sp"></div>`;
    this.els.money = hud.querySelector('#ti-money');
    const hb = (svg, label, key) => { const b = el('button', 'ti-ic', svg); b.setAttribute('aria-label', label); b.setAttribute('data-l', label); press(b, () => this.hudCb && this.hudCb(key)); hud.appendChild(b); this.els['hb_' + key] = b; return b; };
    hb(SVG.cart, 'しいれ', 'shop'); hb(SVG.book, 'ずかん', 'zukan'); hb(SVG.gear, 'せってい', 'settings'); hb(SVG.home, 'タイトル', 'home');
    press(ticket, () => ticket.classList.toggle('big'), 'ticket');
    ticket.innerHTML = '<canvas width="96" height="120"></canvas><div></div>';
    window.addEventListener('resize', () => { this.measure(); if (this.fitTitle && !this.els['ti-title'].classList.contains('ti-hide')) this.fitTitle(); });
    return this.els['ti-canvas'];
  },
  loading(on, text) { const l = this.els['ti-load']; l.classList.toggle('ti-hide', !on); if (text) l.lastChild.textContent = text; },
  measure() {
    const b = this.els['ti-bottom'], h = this.els['ti-hud'];
    G.uiBottom = b.classList.contains('ti-hide') ? 0 : b.offsetHeight;
    G.uiTop = h.classList.contains('ti-hide') ? 0 : h.offsetHeight + 6;
  },
  // ---- title ----
  showTitle(o) {
    const t = this.els['ti-title']; t.classList.remove('ti-hide'); t.innerHTML = '';
    const logo = el('div', 'ti-logo', `<i>${SVG.cone}</i><small>たのしい</small><b>アイス屋さん</b>`);
    if (o.onLogo) logo.addEventListener('click', () => { sfx.unlock(); const lv = o.onLogo() || 0; if (lv > 0) { logo.classList.remove('wig'); void logo.offsetWidth; logo.classList.add('wig'); } });
    t.appendChild(logo); this.els.logo = logo;
    const combo = el('div', 'ti-combo', `<span>つくれる アイスは ぜんぶで <small>（ちゃんと かぞえました）</small></span><b>${esc(o.comboShort)}</b><u>＝ ${esc(o.comboFull)} 通り</u>`);
    const menu = el('div', 'ti-tmenu');
    menu.appendChild(button('おみせを ひらく', '', o.onStart, 'start'));
    menu.appendChild(button('じゆうに つくる', 'mint', o.onFree, 'start'));
    const row = el('div', 'ti-trow');
    row.appendChild(button('ずかん', 'cream', o.onZukan)); row.appendChild(button('せってい', 'cream', o.onSettings));
    menu.appendChild(row);
    const tip = el('div', 'ti-tip', '<span>' + keep(o.tip || '', 7) + '</span>'); this.els.tip = tip;
    const bot = el('div', 'ti-tbot'); this.els.tbot = bot;
    bot.appendChild(combo); bot.appendChild(menu); bot.appendChild(tip); if (o.goals) bot.appendChild(o.goals); t.appendChild(bot);
    this.fitTitle = () => { for (const e of combo.children) fitLine(e, combo.clientWidth - 24); };
    this.fitTitle();
  },
  // free band of the title between the logo and the lower block (px from the top of the screen)
  titleBand() { const r = this.root.getBoundingClientRect(), a = this.els.logo.getBoundingClientRect(), b = this.els.tbot.getBoundingClientRect(); return { top: a.bottom - r.top + 12, bottom: b.top - r.top }; },
  setTip(text) { if (this.els.tip) this.els.tip.innerHTML = '<span>' + keep(text, 7) + '</span>'; },
  hideTitle() { this.els['ti-title'].classList.add('ti-hide'); },
  // ---- hud ----
  showHud(on) { this.els['ti-hud'].classList.toggle('ti-hide', !on); this.els['ti-bottom'].classList.toggle('ti-hide', !on); if (!on) { this.els['ti-ticket'].classList.add('ti-hide'); this.showSide(false); } this.measure(); },
  showBottom(on) { this.els['ti-bottom'].classList.toggle('ti-hide', !on); this.measure(); },
  setMoney(v) { this.els.money.textContent = Math.round(v).toLocaleString('en-US'); },
  setTicket(text, drawFn, title, btn) {
    const t = this.els['ti-ticket']; if (t.children[2]) t.children[2].remove();
    if (!text) { t.classList.add('ti-hide'); return; }
    t.classList.remove('ti-hide', 'big', 'more'); const d = t.children[1]; d.innerHTML = `<b>${esc(title || 'ごちゅうもん')}</b>${keep(text, 12)}`;
    const cv = t.firstChild; if (drawFn) { cv.style.display = ''; drawFn(cv); } else cv.style.display = 'none';
    if (btn) t.appendChild(button(btn.label, 'small cream', btn.fn, null));
    t.classList.toggle('more', d.scrollHeight > d.clientHeight + 2); // longer than four lines: three and a "tap to see it all" line
  },
  // ---- tabs ----
  setTabs(tabs, active, cb, bell) {
    const box = this.els['ti-tabs']; box.innerHTML = ''; this.tabCb = cb; this.tabEls = {};
    for (const t of tabs) {
      const b = el('button', 'ti-tab' + (t.odd ? ' odd' : '') + (t.id === active ? ' on' : ''), `${SVG[t.icon] || ''}<span${t.label.length >= 5 ? ' style="font-size:9.5px;letter-spacing:-.09em"' : ''}>${esc(t.label)}</span>`);
      press(b, () => cb(t.id), 'tab'); box.appendChild(b); this.tabEls[t.id] = b;
    }
    if (bell) { const b = el('button', 'ti-tab bell', `${SVG.bell}<span>${esc(bell.label)}</span>`); press(b, bell.fn, null); box.appendChild(b); this.els.bell = b; }
    this.measure();
  },
  activeTab(id) { for (const k in this.tabEls) this.tabEls[k].classList.toggle('on', k === id); },
  setBell(enabled, ring) { const b = this.els.bell; if (!b) return; b.disabled = !enabled; b.classList.toggle('ring', !!ring && enabled); },
  // ---- tray ----
  // items: [{id,label,icon,color,badge,badgeK,sel,neta,sound, cat, pin,ic,gray}] or DOM nodes (put above the cards, full width)
  //   cat: the card is shown only while that category is open.  pin: 'l' | 'r' = small button in the fixed bar (never scrolls)
  // o: { cats:[{id,label,dot}], cat, onCat(id), show: id of a card to scroll into view }
  setTray(items, cb, o = {}) {
    if (!this.trayCss) { this.trayCss = el('style'); this.trayCss.textContent = TRAY_CSS; (document.head || document.documentElement).appendChild(this.trayCss); }
    const tr = this.els['ti-tray'], keep = this.trayRow && o.cat === this.trayCat ? this.trayRow.scrollLeft : 0;
    tr.innerHTML = ''; this.trayCb = cb; this.trayEls = {}; this.trayRow = null; this.trayCat = o.cat;
    if (!items || !items.length) { tr.style.display = 'none'; this.measure(); return; }
    tr.style.display = 'block';
    const mk = (it, cls, html) => { const b = el('button', cls + (it.sel ? ' sel' : ''), html); press(b, () => cb && cb(it.id, it), it.sound === undefined ? 'pickup' : it.sound); this.trayEls[it.id] = b; return b; };
    const cats = o.cats || [], bar = el('div', 'ti-tbar'), row = el('div', 'ti-tcards');
    const pins = (side) => { for (const it of items) if (it.pin === side) bar.appendChild(mk(it, 'ti-pin' + (it.gray ? ' gray' : ''), `${it.ic === 'hera' ? HERA : SVG[it.ic] || ''}<span>${esc(it.label)}</span>`)); };
    pins('l');
    for (const c of cats) { const b = el('button', 'ti-cat' + (c.id === o.cat ? ' on' : ''), esc(c.label) + (c.dot ? '<i></i>' : '')); press(b, () => { if (c.id !== o.cat) o.onCat(c.id); }, 'toggle'); bar.appendChild(b); }
    pins('r');
    if (bar.firstChild) tr.appendChild(bar);
    for (const it of items) {
      if (it instanceof HTMLElement) { tr.appendChild(it); continue; }
      if (it.pin || (it.cat && it.cat !== o.cat)) continue;
      row.appendChild(mk(it, 'ti-item' + (it.neta ? ' neta' : ''), `${iconHtml(it.icon, it.color)}<span>${lab(it.label)}</span>${it.badge ? `<b class="k${it.badgeK || 0}">${esc(it.badge)}</b>` : ''}`));
    }
    if (row.firstChild || cats.length) {
      tr.appendChild(row); this.trayRow = row; const b = this.trayEls[o.show];
      row.addEventListener('wheel', (e) => { row.scrollLeft += e.deltaY; }, { passive: true }); // mouse wheel scrolls the cards sideways
      row.scrollLeft = b && b.parentNode === row ? b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2 : keep;
    }
    this.measure();
  },
  traySelect(id) { for (const k in this.trayEls) this.trayEls[k].classList.toggle('sel', k === id); },
  // flavour-case pager: ◀ [one chip per page: its tubs as colour dots, same 2 x 3 layout as the case] ▶
  // pages: [{cols:[hex,...], mark}]; go(delta, page) is called with delta ±1 (arrows) or 0 + page index (chips)
  pager(pages, cur, go) {
    const p = el('div', 'ti-pager ti-pgr'), a = el('button', 'ti-ar', '◀'), b = el('button', 'ti-ar', '▶');
    a.setAttribute('aria-label', 'まえの ページ'); b.setAttribute('aria-label', 'つぎの ページ');
    press(a, () => go(-1), 'page'); p.appendChild(a);
    pages.forEach((pg, i) => {
      const c = el('button', 'ti-pg' + (i === cur ? ' on' : ''), `<u>${pg.cols.map((h) => `<i style="background:#${h.toString(16).padStart(6, '0')}"></i>`).join('')}</u>${pg.mark ? '<i class="m"></i>' : ''}`);
      c.setAttribute('aria-label', i + 1 + ' ページ'); press(c, () => go(0, i), i === cur ? null : 'page'); p.appendChild(c);
    });
    press(b, () => go(1), 'page'); p.appendChild(b); return p;
  },
  setHint(text) { const h = this.els['ti-hint']; h.style.opacity = text ? 1 : 0; if (text) h.innerHTML = keep(text); },
  // ---- bubble ----
  // o: { name, text, draw (order picture), button, onButton, onTap (tap anywhere on the sheet), tail (0..1 across the screen),
  //      note (one line above the text: the rule of a rare event), alt: { label, fn } (smaller button next to the main one) }
  showBubble(o) {
    const b = this.els['ti-bubble']; b.classList.remove('ti-hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    b.innerHTML = '';
    if (o.name) b.appendChild(el('span', 'nm', esc(o.name)));
    if (o.note) b.appendChild(el('span', 'ev', esc(o.note)));
    const n = String(o.text).length + (String(o.text).split('\n').length - 1) * 8, row = el('div', 'row');
    if (o.draw) { const cv = el('canvas'); cv.width = 256; cv.height = 322; o.draw(cv); row.appendChild(cv); }
    row.appendChild(el('div', 'tx' + (o.draw ? (n > 110 ? ' l3' : n > 60 ? ' l2' : '') : n > 80 ? ' l2' : ''), keep(o.text))); b.appendChild(row);
    if (o.button) { const g = el('div', 'go'); if (o.alt) g.appendChild(button(o.alt.label, 'big cream alt', o.alt.fn, null)); g.appendChild(button(o.button, 'big', o.onButton, 'tap')); b.appendChild(g); }
    b.onclick = o.onTap ? () => { sfx.play('tap'); const f = o.onTap; o.onTap = null; if (f) f(); } : null;
    if (o.tail != null) b.style.setProperty('--tail', clamp(o.tail * G.w - b.offsetLeft, 34, b.offsetWidth - 34) + 'px'); // (offset*: the sheet is still popping up, its rect is scaled)
  },
  // y (px) of the top edge of the speech sheet: where it is now, or where it will appear
  bubbleTop() { return this.els['ti-bwrap'].getBoundingClientRect().top - this.root.getBoundingClientRect().top; },
  hideBubble() { this.els['ti-bubble'].classList.add('ti-hide'); },
  // ---- toast / floating text ----
  toast(text) { const t = this.els['ti-toast']; t.innerHTML = ''; const s = el('span', '', keep(text)); t.appendChild(s); clearTimeout(this.toastT); this.toastT = setTimeout(() => { if (s.parentNode) s.remove(); }, 1950); },
  float(text, x, y, color) { const f = el('div', 'ti-float', esc(text)); f.style.left = x + 'px'; f.style.top = y + 'px'; if (color) f.style.color = color; this.els['ti-floats'].appendChild(f); setTimeout(() => f.remove(), 1250); },
  // ---- modal ----
  modal(title, body, opts = {}) {
    const m = this.els['ti-modal']; m.classList.remove('ti-hide'); m.classList.toggle('side', !!opts.side); m.innerHTML = '';
    if (this.modalObs) this.modalObs.disconnect();
    const p = el('div', 'ti-panel');
    const head = el('div', 'ti-phead', `<span>${esc(title)}</span>`);
    if (opts.color) head.style.background = opts.color;
    if (opts.close !== false) { const x = el('button', 'x', '×'); x.setAttribute('aria-label', 'とじる'); press(x, () => this.closeModal(), 'close'); head.appendChild(x); }
    p.appendChild(head);
    if (opts.chips) p.appendChild(opts.chips);
    const pb = el('div', 'ti-pbody'); if (typeof body === 'string') pb.innerHTML = body; else pb.appendChild(body); p.appendChild(pb);
    if (opts.foot) { const f = el('div', 'ti-foot'); opts.foot.forEach((b) => f.appendChild(b)); p.appendChild(f); }
    m.appendChild(p); this.modalClose = opts.onClose; this.modalOpen = true;
    // a list longer than the panel: fade the last rows and show a small arrow until the end is reached
    const more = el('div', 'ti-more ti-hide', '▼'); p.appendChild(more);
    const upd = () => { const on = pb.scrollHeight - pb.scrollTop - pb.clientHeight > 10; pb.classList.toggle('more', on); more.classList.toggle('ti-hide', !on); if (on) more.style.bottom = p.clientHeight - pb.offsetTop - pb.offsetHeight + 6 + 'px'; };
    pb.addEventListener('scroll', upd, { passive: true });
    if (typeof MutationObserver === 'function') { this.modalObs = new MutationObserver(upd); this.modalObs.observe(pb, { childList: true, subtree: true }); }
    upd(); fitLine(head.firstChild, head.clientWidth - (opts.close !== false ? 86 : 30)); // a long title gets smaller type instead of a second line
    // only a tap that starts AND ends on the dimmed backdrop closes (a scroll or drag that slips off the panel does not)
    let downOn = null; m.onpointerdown = (e) => { downOn = e.target; };
    m.onclick = (e) => { if (e.target === m && downOn === m && opts.close !== false) { sfx.play('close'); this.closeModal(); } downOn = null; };
    return pb;
  },
  closeModal() { const m = this.els['ti-modal']; if (m.classList.contains('ti-hide')) return; if (this.modalObs) { this.modalObs.disconnect(); this.modalObs = null; } m.classList.add('ti-hide'); m.innerHTML = ''; this.modalOpen = false; const cb = this.modalClose; this.modalClose = null; if (cb) cb(); },
  // o.danger: the yes button wakes up a moment later, so a double tap on the button that opened the dialog cannot confirm it
  confirm(text, yesLabel, onYes, noLabel = 'やめる', o = {}) {
    const body = el('div', 'ti-big', esc(text)); body.style.whiteSpace = 'pre-wrap';
    const yes = button(yesLabel, 'main', () => { this.closeModal(); onYes(); });
    if (o.danger) { yes.disabled = true; setTimeout(() => { yes.disabled = false; }, 900); }
    this.modal(o.title || 'かくにん', body, { foot: [button(noLabel, 'cream', () => this.closeModal(), 'close'), yes], color: o.color });
  },
  chips(list, active, cb) {
    const box = el('div', 'ti-chips' + (list.length > 6 ? ' c4' : '')); const els = {}; // seven tabs: 4 + 3, not 3 + 3 + 1
    list.forEach((c) => { const b = el('button', 'ti-chip' + (c.id === active ? ' on' : ''), esc(c.label)); press(b, () => { for (const k in els) els[k].classList.toggle('on', k === c.id); cb(c.id); }, 'tab'); box.appendChild(b); els[c.id] = b; });
    return box;
  },
};

// ---- "reasons to play": side column of the HUD (goal chip + small status tags), event banner, title goal bar ----
Object.assign(ui, {
  // right-hand column under the HUD buttons, order mode only: [おだい ●○○] and tags (day, combo, event / countdown)
  showSide(on) {
    let s = this.els.side;
    if (!s) {
      if (!on) return;
      const st = el('style'); st.textContent = META_CSS; (document.head || document.documentElement).appendChild(st);
      s = this.els.side = el('div'); s.id = 'ti-side'; this.root.insertBefore(s, this.els['ti-floats']);
      const c = this.els.gchip = el('button', 'ti-gchip', 'おだい<span class="ti-gd"></span>'); c.setAttribute('aria-label', 'きょうの おだい');
      press(c, () => this.goalCb && this.goalCb()); s.appendChild(c); this.tags = {};
    }
    s.classList.toggle('ti-hide', !on);
  },
  // st: the three goals of the day, 0 = open, 1 = done (reward waiting), 2 = reward taken
  goalDots(st) {
    const h = st.map((v) => `<i class="${v > 1 ? 'c' : v ? 'd' : ''}"></i>`).join('');
    for (const e of [this.els.gchip, this.els.gbar]) if (e) e.querySelector('.ti-gd').innerHTML = h;
    if (this.els.gbar) this.els.gbar.lastChild.textContent = st.filter((v) => v).length + ' / 3';
  },
  goalBar(fn) { // for the title screen
    if (!this.els.side) { this.showSide(true); this.showSide(false); } // (the CSS comes with the side column)
    const b = this.els.gbar = el('button', 'ti-gbar', 'きょうの おだい<span class="ti-gd"></span><span></span>'); return press(b, fn, 'open');
  },
  // small status pill in the side column; an empty text removes it
  setTag(key, text, cls) {
    if (!this.els.side) return; let t = this.tags[key];
    if (!text) { if (t) { t.remove(); delete this.tags[key]; } return; }
    if (!t) { t = this.tags[key] = el('div'); this.els.side.appendChild(t); }
    t.className = 'ti-tag ' + (cls || ''); t.textContent = text;
  },
  // rare event: its name and rule pop up just above the speech sheet for three seconds
  banner(title, sub) {
    const w = this.els['ti-bwrap'], old = w.querySelector('.ti-ban'); if (old) old.remove();
    if (!title) return;
    const b = el('div', 'ti-ban', `${esc(title)}<small>${esc(sub || '')}</small>`); w.appendChild(b); setTimeout(() => b.remove(), 3300);
  },
  // power cut: dark corners over the 3D view, under everything else of the UI (CSS only); quick = gone at once
  shade(on, quick) {
    let e = this.els.shade;
    if (!e) { if (!on) return; e = this.els.shade = el('div'); e.id = 'ti-shade'; this.root.insertBefore(e, this.root.firstChild); }
    e.classList.toggle('on', !!on); e.style.transition = quick ? 'none' : '';
  },
});
