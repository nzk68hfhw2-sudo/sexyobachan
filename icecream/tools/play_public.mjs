// Plays the PUBLIC build (no window.__ice test handle) from the title to handing over an ice cream,
// using only what a player has: the screen, touch events and the DOM text.
//  1. calibration: the debug build is opened at the same viewport to learn where things are on screen
//     (shelf slots, tubs, the stand) — positions only, nothing else is carried over.
//  2. the public build (ICE_URL, or dist/index.html) is then driven by touch at those positions; every
//     wait looks at DOM text / classes or at the picture standing still.
import path from 'path';
import { open } from './lib.mjs';
const out = process.argv[2] || '.';
const UA = process.env.ICE_UA;
const settle = async (T, max = 25000) => { // the picture stops changing (camera arrived)
  const t0 = Date.now(); let prev = null, same = 0;
  while (Date.now() - t0 < max) { const b = (await T.page.screenshot()).toString('base64'); same = b === prev ? same + 1 : 0; if (same >= 2) return true; prev = b; await T.sleep(350); }
  return false;
};
const tabOn = `Array.from(document.querySelectorAll('.ti-tab.on span')).map(e=>e.textContent).join(',')`;
const hint = `document.querySelector('#ti-hint').textContent`;
async function intoOrder(T) {
  await T.sleep(800); await T.tapText('おみせを ひらく'); await T.sleep(500);
  for (let i = 0; i < 4; i++) { await T.tapText('つぎへ'); await T.sleep(150); }
  await T.tapText('はじめる！');
  await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 90000); await T.sleep(400);
}

// ---- 1. calibration on the debug build -------------------------------------------------------------
const cal = {};
{
  const T = await open({ url: 'file://' + path.resolve('devbuild/index.html'), ua: UA });
  await intoOrder(T);
  await T.ev(`(()=>{const I=window.__ice; I.S.order={vessel:'cone',pieces:[{type:'scoop',a:'vanilla'}],toppings:[]};})()`);
  await T.tapText('つくる！');
  await T.waitFor(`window.__ice.S.station==='vessel' && !window.__ice.rig.moving`, 60000); await T.sleep(500);
  cal.vessels = await T.ev(`(()=>{const I=window.__ice,o={};for(const s of I.shop.shelfSlots){const p=I.toScreen(s.userData.hit.getWorldPosition(new I.THREE.Vector3()));o[I.byId[s.userData.id].name]=[p.x,p.y];}return o})()`);
  const [vx, vy] = cal.vessels[await T.ev(`window.__ice.byId.cone.name`)];
  await T.tap(vx, vy);
  await T.waitFor(`window.__ice.S.station==='scoop' && !window.__ice.rig.moving`, 60000); await T.sleep(500);
  cal.tubs = await T.ev(`(()=>{const I=window.__ice,o={};for(const t of I.shop.tubs){if(!t.visible)continue;const p=I.toScreen(t.userData.surf.getWorldPosition(new I.THREE.Vector3()));o[I.byId[t.userData.base].name]=[p.x,p.y];}return o})()`);
  const [tx, ty] = cal.tubs[await T.ev(`window.__ice.byId.vanilla.name`)];
  await T.drag(T.circle(tx, ty, 16, 6, 24), { until: `window.__ice.S.station==='work'`, keep: true, step: 6 });
  await T.touch('touchEnd', 0, 0);
  await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(500);
  cal.stack = await T.scr(`I.ST.stack.root`);
  console.log('calibration', JSON.stringify(cal).replace(/(\.\d)\d+/g, '$1'));
  await T.browser.close();
  if (T.errs.length) { console.log('calibration errors', T.errs.join('\n')); process.exit(1); }
}

// ---- 2. the public build, played blind ---------------------------------------------------------------
const T = await open({ url: process.env.ICE_URL || 'file://' + path.resolve('dist/index.html'), ua: UA });
T.chk('public build: started (window.__iceReady) and no #ti-fatal', await T.ev(`window.__iceReady===true && !document.querySelector('#ti-fatal')`));
T.chk('public build: no test handle (window.__ice is undefined)', await T.ev(`typeof window.__ice==='undefined'`));
await T.shot(out + '/pub_title.png');
T.chk('title shows the number of combinations', /通り/.test(await T.ev(`document.querySelector('#ti-title').textContent`)));
await intoOrder(T);
const ticket = await T.ev(`document.querySelector('#ti-bubble').textContent`);
console.log('order sheet:', ticket.replace(/\s+/g, ' ').slice(0, 80));
await T.shot(out + '/pub_order.png');
const pick = (map, text) => Object.keys(map).sort((a, b) => b.length - a.length).find((n) => text.includes(n));
const vName = pick(cal.vessels, ticket) || Object.keys(cal.vessels)[0], fName = pick(cal.tubs, ticket) || Object.keys(cal.tubs)[0];
console.log('reads as: vessel', vName, '/ flavour', fName);
await T.tapText('つくる！');
await T.waitFor(`${tabOn}==='うつわ'`, 60000); await settle(T); await T.shot(out + '/pub_vessel.png');
await T.tap(...cal.vessels[vName]);
await T.waitFor(`${tabOn}==='すくう'`, 60000); await settle(T); await T.shot(out + '/pub_scoop.png');
const [tx, ty] = cal.tubs[fName];
await T.drag(T.circle(tx, ty, 16, 6, 24), { until: `/はなす/.test(${hint})`, keep: true, step: 6 });
await T.touch('touchEnd', 0, 0);
T.chk('scooped: the ball is carried (hint says to let go above the vessel, no tab lit)', await T.ev(`/はなす/.test(${hint}) && ${tabOn}===''`), await T.ev(hint));
await settle(T); await T.shot(out + '/pub_carry.png');
const [sx, sy] = cal.stack;
await T.drag([[sx + 80, sy - 150], [sx + 30, sy - 170], [sx, sy - 170]], { holdMs: 900, keep: true, step: 8 });
await T.touch('touchEnd', 0, 0);
await T.waitFor(`!/はなす/.test(${hint})`, 60000);
await T.sleep(1500); await settle(T, 8000); await T.shot(out + '/pub_landed.png');
const h2 = await T.ev(hint);
T.chk('landed on the vessel (bell is enabled; not sent back to scoop again)', await T.ev(`!document.querySelector('.ti-tab.bell').disabled`) && !/もういちど/.test(h2), h2);
await T.ev(`document.querySelector('.ti-tab.bell').scrollIntoView()`);
const bell = await T.ev(`(()=>{const r=document.querySelector('.ti-tab.bell').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
await T.tap(...bell);
await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 120000);
await T.sleep(2500); await T.shot(out + '/pub_result.png');
const card = await T.ev(`document.querySelector('#ti-modal').textContent`);
T.chk('handed over: result card with stars and payment', /ごうけい/.test(card) && await T.ev(`document.querySelector('#ti-modal .ti-stars').children.length>0`));
console.log('result card:', (await T.ev(`document.querySelector('#ti-modal').textContent`)).replace(/\s+/g, ' ').slice(0, 120));
await T.tapText('つぎの おきゃくさん');
await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 120000);
T.chk('next customer arrives with a new order', true);
await T.shot(out + '/pub_next.png');
await T.done();
