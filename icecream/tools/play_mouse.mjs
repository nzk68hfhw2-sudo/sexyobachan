// PC check: the same flow with a mouse (free mode: vessel -> scoop -> drop -> done)
import { open } from './lib.mjs';
const T = await open({ touch: false, w: 1280, h: 720 });
const { page } = T; const out = process.argv[2] || '.';
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
await I(`I.S.save.tut=1;`);
await page.click('text=じゆうに つくる'); await T.waitFor(`window.__ice.S.station==='vessel'&&!window.__ice.rig.moving`); await T.sleep(500);
let [x, y] = await T.scr(`I.shop.shelfSlots.find(s=>s.userData.id==='cone').userData.hit`);
await page.mouse.click(x, y);
await T.waitFor(`window.__ice.S.station==='scoop'&&!window.__ice.rig.moving`); await T.sleep(600); await T.shot(out + '/pm_scoop.png');
[x, y] = await T.scr(`I.shop.tubs.find(t=>t.visible&&t.userData.base==='strawberry').userData.surf`);
await page.mouse.move(x, y); await page.mouse.down();
for (let i = 0; i < 400; i++) { const a = i * 0.5; await page.mouse.move(x + Math.cos(a) * 22, y + Math.sin(a) * 22); if (i % 10 === 0 && (await T.ev(`window.__ice.S.station==='work'`))) break; }
await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(300);
const [sx, sy] = await T.scr(`I.ST.stack.root`);
console.log('after scoop', JSON.stringify(await I(`return {st:I.S.station,carry:!!I.ST.carry,down:I.input.down,id:I.input.id}`)));
await page.mouse.move(sx, sy - 200, { steps: 10 }); await T.sleep(1200); await T.shot(out + '/pm_carry.png'); await page.mouse.up(); await T.sleep(300);
console.log('after up', JSON.stringify(await I(`return {st:I.S.station,carry:!!I.ST.carry,down:I.input.down,id:I.input.id,pieces:I.ST.stack.pieces.length}`)));
await T.sleep(2500); console.log('later', JSON.stringify(await I(`return {st:I.S.station,carry:!!I.ST.carry,pieces:I.ST.stack.pieces.length,dropped:I.ST.stack.stats.dropped,toast:document.querySelector('#ti-toast').textContent, hint:document.querySelector('#ti-hint').textContent}`))); await T.shot(out + '/pm_after.png');
await T.waitFor(`window.__ice.ST.stack.pieces.length>=1`, 8000).catch(() => console.log('!! did not land'));
// free mode: after landing the game stays put (no jump back to the tubs) and offers the choices
await T.sleep(2500);
{ const u = await I(`return {st:I.S.station,on:document.querySelectorAll('.ti-tab.on').length,hint:document.querySelector('#ti-hint').textContent}`);
  T.chk('free mode: stays on the result after landing', u.st === 'work' && u.on === 0 && /できた/.test(u.hint), JSON.stringify(u)); }
await T.waitFor(`!document.querySelector('.ti-tab.bell').disabled`, 60000); await page.click('.ti-tab.bell'); // (the hint line may quote the button's label, so do not look it up by text)
await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 60000); await T.sleep(1500); await T.shot(out + '/pm_result.png');
console.log('mouse flow ok, zukan', await I(`return Object.keys(I.S.save.zukan).length`));
await T.done();
