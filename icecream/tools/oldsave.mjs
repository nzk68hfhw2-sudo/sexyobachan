// A save made by the previous release (tools/fixtures/save_release1.json: 3 customers served, zukan photos,
// purchases) must load unchanged in this build — debug build first, then the public build — and stay playable.
import fs from 'fs';
import path from 'path';
import { open } from './lib.mjs';
const out = process.argv[2] || '.';
const raw = fs.readFileSync(new URL('./fixtures/save_release1.json', import.meta.url), 'utf8'), old = JSON.parse(raw);
// plant the old save the way it would really be there: already in storage when the page loads
const plant = async (T) => { await T.page.evaluate((s) => window.localStorage.setItem('tanoshii_ice_v1', s), raw); await T.page.reload(); await T.page.waitForFunction('window.__iceReady === true', null, { timeout: 60000 }); };
const KEYS = Object.keys(old);
{
  const T = await open({ w: 414, h: 896 }); await plant(T);
  const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
  const now = await I(`return JSON.parse(JSON.stringify(I.S.save))`);
  const same = (k) => JSON.stringify(now[k]) === JSON.stringify(old[k]);
  T.chk('every old field is unchanged after loading', KEYS.every(same), KEYS.filter((k) => !same(k)).join(','));
  T.chk('money, zukan and purchases are there', now.money === 1234 && Object.keys(now.zukan).length === 3 && now.own.base.mint === 1 && now.own.machine.plate === 1);
  T.chk('new fields got defaults', Object.keys(now).length > KEYS.length, Object.keys(now).filter((k) => !KEYS.includes(k)).join(','));
  await I(`I.openZukan();`); await T.sleep(900); await T.shot(out + '/old_zukan.png');
  T.chk('zukan shows the 3 old works with their photos', await T.ev(`document.querySelectorAll('#ti-modal .ti-card img').length`) === 3);
  await T.ev(`document.querySelector('#ti-modal .x').click()`); await T.sleep(400);
  // play one customer on top of the old save
  await T.tapText('おみせを ひらく');
  await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 120000); await T.sleep(300);
  await T.tapText('つくる！'); await T.sleep(800);
  await I(`I.autoBuild(I.S.order); I.goStation('top');`); await T.sleep(1200);
  await T.ev(`document.querySelector('.ti-tab.bell').click()`);
  await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 120000);
  await T.waitFor('window.__ice.S.save.money !== 1234', 60000).catch(() => {}); await T.sleep(600); // (the payment follows the stars in game time: a busy machine needs longer than a fixed wait)
  const after = await I(`return {money:I.S.save.money,served:I.S.save.served,z:Object.keys(I.S.save.zukan).length}`);
  T.chk('a customer can be served on top of it (served 3 -> 4, money grows)', after.served === 4 && after.money > 1234, JSON.stringify(after));
  await I(`I.S.save && 0`); await T.sleep(900);
  const stored = JSON.parse(await T.ev(`window.localStorage.getItem('tanoshii_ice_v1')`));
  T.chk('saved again under the same key, same version, old works kept, new customer counted', stored.v === 1 && stored.served === 4 && old.order.every((k) => stored.zukan[k] && stored.zukan[k].name === old.zukan[k].name), 'served ' + stored.served + ' storageOk ' + await I(`return I.S.storageOk`));
  await T.page.reload(); await T.page.waitForFunction('window.__iceReady === true', null, { timeout: 60000 });
  const re = await I(`return {served:I.S.save.served,z:Object.keys(I.S.save.zukan).length,money:I.S.save.money}`);
  T.chk('survives a reload', re.served === 4 && re.z >= 3 && re.money === after.money, JSON.stringify(re));
  await T.done();
}
{
  const T = await open({ w: 414, h: 896, url: 'file://' + path.resolve('dist/index.html') }); await plant(T);
  await T.sleep(1200); await T.shot(out + '/old_public_title.png');
  T.chk('public build starts with the old save (no #ti-fatal)', await T.ev(`window.__iceReady===true && !document.querySelector('#ti-fatal')`));
  await T.tapText('ずかん'); await T.sleep(900);
  T.chk('public build: zukan shows the old works', await T.ev(`document.querySelectorAll('#ti-modal .ti-card img').length`) === 3);
  T.chk('public build: the save was not rewritten into something else', JSON.parse(await T.ev(`window.localStorage.getItem('tanoshii_ice_v1')`)).money === 1234);
  await T.done();
}
