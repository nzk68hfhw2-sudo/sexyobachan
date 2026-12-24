// Performance probe (debug build): per screen draw calls / triangles / GPU object counts, and how many
// frames the loop really renders per second while idle, with a modal open and during a gesture.
//   node tools/build.mjs --dev && node tools/perf.mjs [outDir]
// Software GL renders only a few frames per second, so two rates are printed:
//   real   = main-scene renders per second as they happen here (limited by the software renderer)
//   policy = the same with the draw itself stubbed out, i.e. what the loop asks for at a 60 Hz display
import { open } from './lib.mjs';
const out = process.argv[2] || null;
const t0 = Date.now();
const T = await open({ w: 414, h: 896, dpr: +process.env.ICE_DPR || 1 });
const bootMs = T.bootMs || Date.now() - t0;
const { page } = T;
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
// count main-scene renders and remember their statistics (thumbnail renders are counted separately)
// "calls" = main pass only (three.js resets its counters after the shadow pass; this is the number quoted in the brief),
// "all" = shadow pass + main pass, taken on every other frame by resetting the counters by hand
await I(`const r=I.G.renderer, info=r.info, P=window.__perf={n:0,other:0,calls:0,tris:0,all:0,allT:0,stub:false}; const orig=r.render;
  r.render=function(s,c){ if(s!==I.G.scene){ P.other++; return orig.call(r,s,c); } P.n++; if(P.stub) return;
    if(P.n&1){ orig.call(r,s,c); P.calls=info.render.calls; P.tris=info.render.triangles; P.a=1; }
    else { info.autoReset=false; info.reset(); orig.call(r,s,c); info.autoReset=true; if(P.b<3||info.render.calls>P.all){ P.all=info.render.calls; P.allT=info.render.triangles; } P.b++; } };`);
const rows = [];
const settle = async (ms = 800) => { await T.waitFor('!window.__ice.rig.moving', 90000); await T.sleep(ms); };
const kick = () => I(`if(I.G.wake) I.G.wake(3); const P=window.__perf; P.a=0; P.b=0; P.all=0;`);
async function measure(name) {
  await settle(); await kick(); await T.waitFor('window.__perf.a && window.__perf.b>=4', 60000).catch(() => console.log('!! no frames drawn'));
  const r = await I(`const P=window.__perf, m=I.G.renderer.info.memory; return {calls:P.calls,tris:P.tris,all:P.all,allT:P.allT,geo:m.geometries,tex:m.textures,q:I.qualityInfo?JSON.stringify(I.qualityInfo()):I.G.quality,dpr:I.G.dpr}`);
  rows.push(Object.assign({ screen: name }, r));
  console.log(`${name.padEnd(28)} calls ${String(r.calls).padStart(4)}  tris ${String(r.tris).padStart(7)}  with shadow pass ${String(r.all).padStart(4)} / ${String(r.allT).padStart(7)}  geometries ${String(r.geo).padStart(4)}  textures ${String(r.tex).padStart(4)}  (quality ${r.q}, dpr ${r.dpr})`);
  if (out) await T.shot(`${out}/perf_${name.replace(/[^a-z0-9]+/gi, '_')}.png`);
}
// frames per second over ms; gesture=true keeps a finger down and moving for the whole time
const rate = (ms, gesture) => page.evaluate(([ms, gesture]) => new Promise((res) => {
  const P = window.__perf, cv = document.querySelector('#ti-canvas canvas'); let raf = 0, a = 0; const n0 = P.n, o0 = P.other, s = performance.now();
  const ev = (type) => cv.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: 'touch', clientX: 207 + Math.cos(a) * 30, clientY: 520 + Math.sin(a) * 30, bubbles: true, cancelable: true, isPrimary: true }));
  if (gesture) ev('pointerdown');
  const tick = () => { raf++; a += 0.3; const t = performance.now() - s; if (gesture) ev('pointermove'); if (t >= ms) { if (gesture) ev('pointerup'); res({ rendered: +((P.n - n0) / (t / 1000)).toFixed(1), raf: +(raf / (t / 1000)).toFixed(1), thumbs: P.other - o0 }); } else requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), [ms, gesture]);
const fpsRows = [];
// idleFor: seconds since the last input when the measurement starts (the loop slows down further after 20 s)
async function fps(name, gesture, idleFor = 3) {
  await settle(300);
  const poke = () => page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' })));
  await poke(); await T.sleep(idleFor * 1000);
  const real = await rate(5000, gesture);
  await I(`window.__perf.stub=true`); await poke(); await T.sleep(idleFor * 1000);
  const pol = await rate(4000, gesture);
  await I(`window.__perf.stub=false; if(I.G.invalidate) I.G.invalidate();`);
  fpsRows.push({ name, real, pol });
  console.log(`fps ${name.padEnd(26)} real ${String(real.rendered).padStart(5)} drawn/s of ${String(real.raf).padStart(5)} rAF/s (thumbnail renders ${real.thumbs})   policy ${String(pol.rendered).padStart(5)} drawn/s of ${String(pol.raf).padStart(5)} rAF/s`);
}
// software GL is slow: keep the automatic quality from stepping down, so every screen is measured with shadows on
if (!process.env.ICE_AUTOQ) await I(`I.G.lockQuality=true`);
console.log('boot (navigation -> __iceReady): ' + bootMs + ' ms');
console.log('icons pending right after boot:', await I(`return I.iconsPending? I.iconsPending(): 'n/a'`));

// the title camera swings slowly from side to side and what is in view changes: measure both ends and the middle
async function title(tag) {
  for (const [nm, a] of [['left', -0.32], ['middle', 0], ['right', 0.32]]) {
    await I(`const r=I.rig; if(!window.__d0) window.__d0=r.cur.d.clone(); r.orbit=0; r.cur.d.copy(window.__d0).applyAxisAngle(new I.THREE.Vector3(0,1,0), ${a});`);
    await measure(`title ${tag} ${nm}`);
  }
  await I(`I.rig.cur.d.copy(window.__d0); I.rig.orbit=0.32; window.__d0=null;`);
}
await T.sleep(1500);
await title('(new save)');
await fps('title idle', false);
await fps('title idle >20s', false, 21);
await I(`I.openZukan()`); await T.sleep(600);
await fps('title + modal', false);
if (out) await T.shot(out + '/perf_modal.png');
await I(`I.ui.closeModal()`);
await I(`I.S.save.tut=1; I.unlockAll(); I.S.save.money=9999; I.S.save.served=20;`);
// order / counter
await I(`I.startMode('order')`);
await T.waitFor(`!!document.querySelector('#ti-bubble button') || window.__ice.S.phase==='make'`, 90000).catch(() => console.log('!! no order bubble'));
await measure('order (counter)');
await fps('order waiting', false);
// making stations (free mode, everything unlocked)
await I(`I.toTitle()`); await settle();
await title('(all unlocked)');
await I(`I.startMode('free')`); await T.waitFor(`window.__ice.S.phase==='make'`, 30000);
await I(`I.goStation('vessel')`); await measure('vessel');
await I(`I.ST.stack.setVessel('cone'); I.goStation('scoop')`); await measure('scoop');
await fps('scoop idle', false);
await fps('scoop gesture', true);
{ // carry a real scoop: rub the first visible tub
  await I(`I.goStation('scoop')`); await settle();
  const [x, y] = await T.scr(`I.shop.tubs.find(t=>t.visible).userData.surf`);
  await T.drag(T.circle(x, y, 16, 8, 24), { until: `window.__ice.S.station==='work'`, step: 6 });
  if ((await I(`return I.S.station`)) !== 'work') console.log('!! scoop gesture did not reach the carry screen');
  await measure('work (scoop carried)');
  await I(`I.goStation('scoop')`);
}
await I(`I.goStation('mix')`); await measure('mix');
await I(`I.goStation('soft')`); await measure('soft');
await I(`I.goStation('butt')`); await measure('butt');
await I(`I.ST.stack.clear(); I.autoBuild({vessel:'waffle',pieces:[{type:'scoop',a:'strawberry'},{type:'scoop',a:'choco',b:'mint',ratio:1,mix:0},{type:'soft',a:'vanilla',b:'matcha'}],toppings:['cherry','colorspray','s_choco','wafer']}); I.goStation('top');`);
await measure('top (triple + toppings)');
await fps('top idle', false);
await fps('top gesture', true);
console.log('result', JSON.stringify(await I(`const r=I.ST.stack.result(); return {pieces:r.pieces.length,toppings:r.toppings}`)));
console.log('icons pending at the end:', await I(`return I.iconsPending? I.iconsPending(): 'n/a'`));
console.log(JSON.stringify({ bootMs, rows, fps: fpsRows }));
await T.done();
