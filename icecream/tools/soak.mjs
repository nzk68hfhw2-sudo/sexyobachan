// Soak: serve N customers in a row (default 20) at 414x896, device pixel ratio 2, and watch that nothing
// leaks: console stays clean, and the numbers of GPU geometries / textures / programs do not keep growing.
// Each order is built with the debug helper (autoBuild) but handed over through the real UI (bell, result card,
// next customer), so customers, reactions, photos, zukan, saving and every panel in between really run.
import { open } from './lib.mjs';
const out = process.argv[2] || '.', N = +(process.argv[3] || 20);
const T = await open({ w: 414, h: 896, dpr: 2 });
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
const mem = () => I(`const r=I.G.renderer.info; return {geo:r.memory.geometries,tex:r.memory.textures,prog:r.programs?r.programs.length:0,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):0}`);
// whatever sits between two customers (result card, day summary, goal cards …): press its primary button
const pressOn = async () => T.ev(`(()=>{const m=document.querySelector('#ti-modal'); if(!m||getComputedStyle(m).display==='none') return ''; const b=[...m.querySelectorAll('.ti-foot button, button.main, button.big')].filter(e=>e.offsetParent&&!e.disabled).pop(); if(!b) return ''; const t=b.textContent; b.click(); return t; })()`);
await I(`I.S.save.tut=1; I.S.save.tutMix=1; I.S.save.swirlTip=1; I.unlockAll(); I.S.save.served=10;`);
await T.tapText('おみせを ひらく');
const rows = [];
for (let n = 1; n <= N; n++) {
  // reach the order sheet (closing anything that is in the way)
  for (let k = 0; k < 40 && !(await T.ev(`!!document.querySelector('#ti-bubble .go button') && !!window.__ice.S.order`)); k++) { await pressOn(); await T.sleep(700); }
  await T.waitFor(`!!document.querySelector('#ti-bubble .go button') && !!window.__ice.S.order`, 120000); await T.sleep(300);
  const who = await I(`return (I.cust&&I.cust.arch?I.cust.arch.id:'?')+' '+JSON.stringify(I.S.order).slice(0,110)`);
  await T.ev(`document.querySelector('#ti-bubble .go button').click()`); await T.sleep(700);
  // every third customer gets something else than ordered, so unhappy reactions run too
  await I(`const o=I.S.order; I.autoBuild(${n % 3 === 0} ? {vessel:'cup',pieces:[{type:'poop'}],toppings:['ojisan']} : o); I.goStation('top');`);
  await T.waitFor(`!document.querySelector('.ti-tab.bell').disabled`, 60000); await T.sleep(500);
  if (n === 1 || n === N) await T.shot(`${out}/soak_${n}.png`);
  await T.ev(`document.querySelector('.ti-tab.bell').click()`);
  await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 180000); await T.sleep(1500);
  const m = await mem(); rows.push(m);
  console.log(String(n).padStart(2), JSON.stringify(m), who);
  await pressOn(); await T.sleep(500);
}
const max = (k, a, b) => Math.max(...rows.slice(a, b).map((r) => r[k]));
// measured at the same moment of each customer (result card up): the second half must not sit above the first half's peak
for (const k of ['geo', 'tex', 'prog']) {
  const first = max(k, 2, Math.ceil(N / 2)), second = max(k, Math.ceil(N / 2), N);
  T.chk(`${k}: no growth (peak customers 3-${Math.ceil(N / 2)}: ${first}, peak ${Math.ceil(N / 2) + 1}-${N}: ${second})`, second <= first + (k === 'prog' ? 2 : 6));
}
T.chk(`served ${N} customers`, (await I(`return I.S.save.served`)) >= 10 + N);
await T.done();
