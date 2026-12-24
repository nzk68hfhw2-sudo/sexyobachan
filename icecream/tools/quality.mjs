// Adaptive quality (debug build): the draw is replaced by a stand-in that takes as long as we say, so the ladder can
// be watched reacting to a "slow" and a "fast" device in a headless browser.   node tools/quality.mjs
//   1. slow device (30 ms per frame): steps down to level 6, and to level 7 (shadows off) once a panel is open
//   2. fast again: climbs back to the top, one step per good stretch
//   3. a device that cannot hold anything above level 4: tries, falls back, waits longer each time (no oscillation)
//   4. the manual setting still wins
import { open } from './lib.mjs';
const T = await open({ w: 414, h: 896, dpr: 2 });
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
await I(`const r=I.G.renderer, o=r.render; window.__q={cost:()=>0,log:[]};
  r.render=function(s,c){ if(s!==I.G.scene) return o.call(r,s,c); const ms=window.__q.cost(I.G.level), t=performance.now(); while(performance.now()-t<ms){} };
  let last=-1; setInterval(()=>{ I.G.wake(1); const q=I.qualityInfo(); if(q.level!==last){ window.__q.log.push([+(performance.now()/1000).toFixed(1), last, q.level, q.dpr, q.rate, q.need]); last=q.level; } }, 50);`);
const show = async (title) => { console.log(title); for (const l of await I(`const l=window.__q.log.slice(); window.__q.log.length=0; return l`)) console.log(`   t=${String(l[0]).padStart(6)}s  level ${l[1]} -> ${l[2]}   dpr ${l[3]}  shadow rate ${l[4]}  (wait before next climb ${l[5]} s)`); return I(`return I.qualityInfo()`); };
await T.sleep(1000); let q = await show('start (phone-like: touch screen, dpr 2)');
const top = q.level;
await I(`window.__q.cost=()=>30`); await T.sleep(36000); q = await show('1. every frame takes 30 ms');
console.log(q.level === 6 && q.pending === 1 && q.shadow > 0 ? '  ok   reached level 6 without touching a shader; the last step waits for a panel' : '  FAIL ' + JSON.stringify(q));
await I(`I.ui.hudCb('settings')`); await T.sleep(1500); await I(`I.ui.closeModal()`); q = await show('   a panel was open for a moment');
console.log(q.level === 7 && q.shadow === 0 ? '  ok   shadows switched off behind the panel (level 7)' : '  FAIL ' + JSON.stringify(q));
await I(`window.__q.cost=()=>0`); await T.sleep(12000); q = await show('2. frames are fast again');
console.log(q.level === 7 && q.pending === -1 ? '  ok   wants to climb, waits for a panel (shaders again)' : '  FAIL ' + JSON.stringify(q));
await I(`I.ui.hudCb('settings')`); await T.sleep(1500); await I(`I.ui.closeModal()`); await T.sleep(75000); q = await show('   a panel was open for a moment, then 75 s of fast frames');
console.log(q.level === top && q.shadow > 0 ? '  ok   back at the top level ' + top : '  FAIL ' + JSON.stringify(q));
await I(`I.forceLevel(4); window.__q.cost=(l)=>l<4?30:0`); await T.sleep(75000); q = await show('3. anything above level 4 is too slow');
console.log(q.level === 4 && q.need > 8 ? '  ok   settled on level 4, next try only after ' + q.need + ' s' : '  FAIL ' + JSON.stringify(q));
// 4. manual setting (the real settings panel): きれい / ふつう / かるい are fixed, じどう goes back to automatic
await I(`window.__q.cost=()=>0; I.ui.hudCb('settings')`); await T.sleep(600);
const press = async () => { await I(`const b=Array.from(document.querySelectorAll('#ti-modal button')).find(e=>/^(じどう|きれい|ふつう|かるい)$/.test(e.textContent.trim())); b.click();`); await T.sleep(400); return I(`const b=Array.from(document.querySelectorAll('#ti-modal button')).find(e=>/^(じどう|きれい|ふつう|かるい)$/.test(e.textContent.trim())); return [b.textContent.trim(), I.qualityInfo(), I.S.save.quality]`); };
console.log('4. settings panel');
const want = { 'きれい': [2, 2048], 'ふつう': [1.5, 1024], 'かるい': [1, 0] };
for (let i = 0; i < 4; i++) {
  const [name, qi, saved] = await press();
  if (name !== 'じどう') {
    await I(`window.__q.cost=()=>30; I.ui.closeModal()`); await T.sleep(7000); // slow frames must not move a manual setting
    const after = await I(`return I.qualityInfo()`); await I(`window.__q.cost=()=>0; I.ui.hudCb('settings')`); await T.sleep(500);
    const ok = qi.manual && qi.dpr === want[name][0] && qi.shadow === want[name][1] && after.dpr === qi.dpr && after.shadow === qi.shadow;
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}: dpr ${qi.dpr}, shadow map ${qi.shadow || 'off'}, save.quality ${saved}; unchanged after 7 s of slow frames: ${after.dpr === qi.dpr && after.shadow === qi.shadow}`);
  } else console.log(`  ${!qi.manual && qi.level === top ? 'ok  ' : 'FAIL'} ${name}: automatic again, level ${qi.level}, dpr ${qi.dpr}, shadow map ${qi.shadow}, save.quality ${saved}`);
}
await T.done();
