// WebGL context loss (debug build): lose the context with WEBGL_lose_context at several moments and check that the
// game carries on where it was - by itself when the context comes back, through 「タップで さいかい」 when it does not,
// and with a brand-new renderer when the old context never returns.
//   node tools/build.mjs --dev && node tools/glloss.mjs <outDir>     (look at the gl_*.png pairs afterwards)
import { open } from './lib.mjs';
const out = process.argv[2] || '.';
const T = await open({ w: 414, h: 896, dpr: +process.env.ICE_DPR || 1 });
const { page } = T;
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
const settle = async (ms = 700) => { await T.waitFor('!window.__ice.rig.moving', 90000); await T.sleep(ms); };
const frames = (n = 3) => page.evaluate((n) => new Promise((res) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : res()); f(); }), n);
const shot = async (name) => { await I(`I.G.wake(1)`); await frames(4); await T.shot(`${out}/gl_${name}.png`); };
const state = () => I(`return JSON.stringify({lost:I.G.lost,paused:I.G.paused,phase:I.S.phase,station:I.S.station,pieces:I.ST.stack.pieces.length,order:!!I.S.order,time:+I.G.time.toFixed(2),audio:I.sfx._debug&&I.sfx._debug.ctx?I.sfx._debug.ctx.state:'?',canvases:document.querySelectorAll('#ti-canvas canvas').length,q:I.qualityInfo()})`);
let fails = 0;
const check = (ok, msg) => { console.log((ok ? '  ok   ' : '  FAIL ') + msg); if (!ok) fails++; };
await I(`I.G.lockQuality=true; I.S.save.tut=1; I.unlockAll(); I.S.save.money=9999; I.S.save.served=20; I.rig.orbit=0;`);

// 1) title: the context comes back by itself after a moment
await settle(); await shot('1_title_before');
let t0 = await I(`return I.G.time`);
await I(`I.glTest.lose()`); await T.waitFor('window.__ice.G.lost', 5000);
console.log('title, lost:', await state());
check(await I(`return I.G.paused`), 'loop paused while the context is lost');
await T.sleep(400); await I(`I.glTest.restore()`);
await T.waitFor('!window.__ice.G.lost', 60000); await shot('1_title_after');
console.log('title, restored:', await state());
check(!(await I(`return I.glTest.overlay`)), 'no overlay needed when the context returns by itself');
check((await I(`return I.G.time`)) - t0 < 1.5, 'game time did not run on while lost');

// 2) mid-order with a stack on the counter: no automatic return -> overlay -> tap
await I(`I.startMode('order')`);
await T.waitFor(`!!document.querySelector('#ti-bubble button')`, 90000);
await T.tapText('つくる').catch(async () => { await I(`document.querySelector('#ti-bubble button').click()`); });
await T.waitFor(`window.__ice.S.phase==='make'`, 30000);
await I(`I.autoBuild({vessel:'waffle',pieces:[{type:'scoop',a:'strawberry'},{type:'scoop',a:'choco',b:'mint',ratio:1,mix:0},{type:'soft',a:'vanilla',b:'matcha'}],toppings:['cherry','colorspray','s_choco','wafer']}); I.ST.stack.melting=false; I.goStation('top');`);
await settle(1200); await shot('2_order_before');
const before = await I(`return JSON.stringify([I.S.order, I.ST.stack.result()])`);
await I(`I.glTest.lose()`); await T.waitFor('window.__ice.G.lost', 5000);
await T.waitFor('window.__ice.glTest.overlay', 10000).catch(() => {});
check(await I(`return I.glTest.overlay`), '「タップで さいかい」 shown when the context does not come back');
await T.shot(`${out}/gl_2_overlay.png`);
await T.tap(207, 448);
await T.waitFor('!window.__ice.G.lost', 60000); await shot('2_order_after');
console.log('order, restored by tap:', await state());
check((await I(`return JSON.stringify([I.S.order, I.ST.stack.result()])`)) === before, 'order and stack unchanged');
check(!(await I(`return I.glTest.overlay`)), 'overlay gone');

// 3) a panel (modal) is open: shop panel with thumbnails
await I(`I.openShop()`); await T.sleep(800); await T.shot(`${out}/gl_3_modal_before.png`);
await I(`I.glTest.lose()`); await T.waitFor('window.__ice.G.lost', 5000); await T.sleep(300); await I(`I.glTest.restore()`);
await T.waitFor('!window.__ice.G.lost', 60000); await T.sleep(600); await T.shot(`${out}/gl_3_modal_after.png`);
check(await I(`return I.ui.modalOpen`), 'panel still open');
await I(`I.ui.closeModal()`); await shot('3_modal_closed_after');

// 4) last resort: the old context never returns -> tap -> a brand-new renderer takes over
await I(`I.glTest.noRestore=true; window.__cv=document.querySelector('#ti-canvas canvas'); I.glTest.lose()`);
await T.waitFor('window.__ice.glTest.overlay', 10000);
await T.tap(207, 448);
await T.waitFor('!window.__ice.G.lost', 60000); await shot('4_restart_after');
console.log('renderer restarted:', await state());
check(await I(`return document.querySelector('#ti-canvas canvas')!==window.__cv && document.querySelectorAll('#ti-canvas canvas').length===1`), 'new canvas in place of the old one');
check((await I(`return JSON.stringify([I.S.order, I.ST.stack.result()])`)) === before, 'order and stack unchanged');
// input on the new canvas: put a cherry on top with a real touch drag
const n0 = await I(`return (I.ST.stack.result().toppings.ichigo||0)`);
// (the tray opens on the category the order asks for, which changes with the order: go to のせる first)
await I(`const c=Array.from(document.querySelectorAll('#ti-tray button')).find(e=>e.textContent.trim()==='のせる'); if(c) c.click();`); await T.sleep(400);
await I(`const b=Array.from(document.querySelectorAll('#ti-tray .ti-item')).find(e=>/いちご/.test(e.textContent)&&!/ソース|コーン/.test(e.textContent)); if(b){ b.scrollIntoView({inline:'center'}); b.click(); }`);
await T.sleep(400);
const [sx, sy] = await T.scr(`I.ST.stack.top.group`);
await T.drag([[sx, sy - 130], [sx, sy - 40]], { holdMs: 250 }); await T.sleep(900);
const n1 = await I(`return (I.ST.stack.result().toppings.ichigo||0)`);
check(n1 > n0, `touch input works on the new canvas (strawberries ${n0} -> ${n1})`);
await shot('4_restart_topping');
// a fresh thumbnail after the restart: the picture-book photo taken when serving
await T.tapText('わたす').catch(() => I(`I.serve()`));
await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 120000).catch(() => console.log('!! no result panel'));
await T.sleep(1500); await T.shot(`${out}/gl_4_result_photo.png`);
check(await I(`const im=document.querySelector('#ti-modal img'); return !!im && im.naturalWidth>0`), 'result photo rendered after the restart');
console.log('final:', await state());
// Expected warnings here: the forced losses themselves, and "object does not belong to this context" when the game
// later disposes a mesh that was made before the loss (three.js deletes the buffer of the old context: a no-op).
for (let i = T.errs.length - 1; i >= 0; i--) if (/^warning: .*(CONTEXT_LOST_WEBGL|context lost|Context Lost|does not belong to this context)/i.test(T.errs[i])) T.errs.splice(i, 1);
console.log(fails ? `${fails} CHECK(S) FAILED` : 'all checks passed');
await T.done();
