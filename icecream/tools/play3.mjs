// Scenario 3: panels (result in free mode, shop, zukan, settings) and customer reactions incl. the unwanted "special"
import { open } from './lib.mjs';
const out = process.argv[2] || '.', only = process.argv[3] || 'all';
const T = await open();
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
await I(`I.S.save.tut=1; I.unlockAll(); I.S.save.money=900; I.S.save.served=6;`);
if (only === 'all' || only === 'free') {
  await T.tapText('じゆうに つくる'); await T.sleep(800);
  await I(`I.autoBuild({vessel:'glass',pieces:[{type:'scoop',a:'natto'},{type:'scoop',a:'wasabi',b:'shoyu',ratio:1,mix:0},{type:'poop'}],toppings:['medamayaki','ojisan','s_mayo']}); I.goStation('top');`);
  await T.waitFor('!window.__ice.rig.moving'); await T.sleep(800); await T.shot(out + '/p3_neta.png');
  await T.tapText('できた！'); await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 60000); await T.sleep(2500); await T.shot(out + '/p3_free_result.png');
  await T.tapText('タイトル'); await T.sleep(1500);
  await T.tapText('ずかん'); await T.sleep(700); await T.shot(out + '/p3_zukan.png');
  await T.tapText('そざい'); await T.sleep(1500); await T.shot(out + '/p3_zukan_mat.png');
  await T.tapText('しょうごう'); await T.sleep(500); await T.shot(out + '/p3_zukan_sp.png');
  await T.tapText('×'); await T.sleep(400);
  await T.tapText('せってい'); await T.sleep(600); await T.shot(out + '/p3_settings.png');
  await T.tapText('×'); await T.sleep(400);
}
if (only === 'all' || only === 'order') {
  await I(`I.S.save.cones=0;`);
  await T.tapText('おみせを ひらく');
  await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 60000); await T.sleep(300); await T.shot(out + '/p3_order.png');
  console.log('cust', await I(`return I.cust.arch.id`), JSON.stringify(await I(`return I.S.order`)));
  await T.tapText('つくる！'); await T.sleep(600);
  // open the shop panel from the HUD
  await I(`document.querySelector('#ti-hud .ti-ic').click()`); await T.sleep(1200); await T.shot(out + '/p3_shop.png');
  await T.tapText('きかい'); await T.sleep(600); await T.shot(out + '/p3_shop_machine.png');
  await T.tapText('×'); await T.sleep(300);
  // give an unwanted special
  await I(`I.autoBuild({vessel:'cone',pieces:[{type:'poop'}],toppings:[]}); I.goStation('top');`);
  await T.waitFor('!window.__ice.rig.moving'); await T.sleep(500); await T.shot(out + '/p3_poopcone.png');
  await T.tapText('わたす');
  await T.sleep(2500); await T.shot(out + '/p3_react1.png');
  await T.waitFor(`!document.querySelector('#ti-bubble').classList.contains('ti-hide')`, 30000).catch(() => {}); await T.sleep(400); await T.shot(out + '/p3_react2.png');
  await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 60000); await T.sleep(2500); await T.shot(out + '/p3_react_result.png');
  await T.tapText('つぎの おきゃくさん');
  await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 60000); await T.sleep(300);
  console.log('cust2', await I(`return I.cust.arch.id`), JSON.stringify(await I(`return I.S.order`)));
  // make exactly what was ordered and serve
  await T.tapText('つくる！'); await T.sleep(500);
  await I(`const o=I.S.order; I.autoBuild({vessel:o.vessel||'cone',pieces:o.pieces.length?o.pieces:[{type:'scoop',a:'vanilla'}],toppings:o.toppings}); I.goStation('top');`);
  await T.waitFor('!window.__ice.rig.moving'); await T.sleep(500); await T.shot(out + '/p3_exact.png');
  await T.tapText('わたす');
  await T.waitFor(`!document.querySelector('#ti-bubble').classList.contains('ti-hide')`, 30000).catch(() => {}); await T.sleep(600); await T.shot(out + '/p3_happy.png');
  await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 60000); await T.sleep(2500); await T.shot(out + '/p3_happy_result.png');
}
if (only === 'all' || only === 'trays') {
  // Order mode with a known order and every flavour owned (36 tubs = 6 pages): page chips, the auto-opened page / category,
  // the cold-plate demonstration (once, not again after a reload, replayable from あそびかた)
  const reload = async () => { await T.page.reload(); await T.page.waitForFunction('window.__iceReady === true', null, { timeout: 60000 }); };
  const settle = async () => { await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(500); };
  const check = (ok, what) => console.log((ok ? 'ok: ' : '!! ') + what);
  const pageOf = (base) => I(`return I.shop.tubs.find(t=>t.userData.base==='${base}').userData.page`);
  const chips = () => I(`return Array.from(document.querySelectorAll('.ti-pg')).map(e=>{const r=e.getBoundingClientRect();return {on:e.classList.contains('on'),mark:!!e.querySelector('.m'),w:r.width,h:r.height,dots:e.querySelectorAll('u i').length}})`);
  const inRow = (id) => I(`const b=I.ui.trayEls['${id}'], row=document.querySelector('.ti-tcards'); if(!b||b.parentNode!==row) return false; const r=b.getBoundingClientRect(), q=row.getBoundingClientRect(); return r.left>=q.left-1&&r.right<=q.right+1`);
  const cat = () => I(`return document.querySelector('.ti-cat.on').textContent+' dots:'+Array.from(document.querySelectorAll('.ti-cat')).filter(e=>e.querySelector('i')).map(e=>e.firstChild.textContent).join()`);
  await I(`I.S.save.tutMix=0; localStorage.setItem('tanoshii_ice_v1', JSON.stringify(I.S.save));`); await reload();
  await T.tapText('おみせを ひらく');
  await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 60000); await T.sleep(300);
  await I(`I.S.order={vessel:'cone',pieces:[{type:'scoop',a:'wataame'},{type:'scoop',a:'mint',b:'azuki',ratio:1,mix:0,mixins:['gummy'],ribbon:'r_honey'}],toppings:['ojisan','s_mayo']};`);
  await T.tapText('つくる！'); await T.sleep(600);
  // --- flavour case: the page with the first flavour of the order opens by itself
  await I(`I.ST.stack.setVessel('cone'); I.goStation('scoop');`); await settle();
  let c = await chips(); const pw = await pageOf('wataame');
  check((await I(`return I.shop.tubPage`)) === pw && c[pw].on && c[pw].mark, 'case opens on the page of the ordered flavour (わたあめ, page ' + (pw + 1) + ' of ' + c.length + ')');
  check(c.length === 6 && c.every((x) => x.w >= 44 && x.h >= 44 && x.dots > 0), 'page chips: ' + c.length + ' chips, min ' + Math.min(...c.map((x) => x.w)).toFixed(1) + ' x ' + Math.min(...c.map((x) => x.h)) + ' px');
  const ar = await I(`return Array.from(document.querySelectorAll('.ti-ar')).map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]})`);
  check(ar.length === 2 && ar.every((r) => r[0] >= 44 && r[1] >= 44), '◀ ▶ ' + JSON.stringify(ar));
  await T.shot(out + '/p3_case_auto.png');
  const [cx, cy] = await I(`const r=document.querySelectorAll('.ti-pg')[1].getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]`);
  await T.tap(cx, cy); await T.sleep(300); check((await I(`return I.shop.tubPage`)) === 1, 'chip 2 -> page 2');
  await T.tapText('▶', '.ti-ar'); await T.sleep(300); check((await I(`return I.shop.tubPage`)) === 2, '▶ -> page 3');
  await T.tapText('◀', '.ti-ar'); await T.tapText('◀', '.ti-ar'); await T.tapText('◀', '.ti-ar'); await T.sleep(300); check((await I(`return I.shop.tubPage`)) === 5, '◀ wraps to the last page');
  await T.waitFor(`Math.abs(window.__ice.shop.tubStrip.position.x-(window.__ice.shop.CASE.x+window.__ice.shop.tubStripX))<0.002`); await T.sleep(300);
  // swipe that starts beside the tubs (not on one) turns the page; rubbing a tub does not
  const free = await I(`const h=I.input.handler; for(let y=Math.round(I.G.h*0.3);y<I.G.h*0.6;y+=10) for(const x of [I.G.w/2, I.G.w-6, 6]) if(!h.tubAt({x,y})) return [x,y]; return null`);
  if (free) {
    const dir = free[0] > 100 ? -1 : 1;
    await T.drag([free, [free[0] + dir * 130, free[1] + 6]], { step: 10 }); await T.sleep(300);
    check((await I(`return I.shop.tubPage`)) === (dir < 0 ? 0 : 4), 'swipe ' + (dir < 0 ? 'left' : 'right') + ' from ' + free.map(Math.round) + ' -> page ' + ((await I(`return I.shop.tubPage`)) + 1));
  } else console.log('(no empty case area to swipe on at this size)');
  await T.waitFor(`Math.abs(window.__ice.shop.tubStrip.position.x-(window.__ice.shop.CASE.x+window.__ice.shop.tubStripX))<0.002`); await T.sleep(300);
  const p0 = await I(`return I.shop.tubPage`), [tx, ty] = await T.scr(`I.shop.tubs.find(t=>t.visible).userData.surf`);
  await T.drag([[tx - 30, ty], [tx + 30, ty], [tx - 30, ty]], { step: 10 }); await T.sleep(300);
  check((await I(`return I.shop.tubPage`)) === p0 && (await I(`return I.S.station`)) === 'scoop', 'rubbing a tub does not turn the page');
  // second piece = ミント + あずき on the cold plate: first missing flavour, then the other one
  await I(`I.autoBuild({vessel:'cone',pieces:[{type:'scoop',a:'wataame'}],toppings:[]}); I.goStation('top'); I.goStation('scoop');`); await settle();
  c = await chips(); check((await I(`return I.shop.tubPage`)) === (await pageOf('mint')) && c[await pageOf('mint')].mark, 'second scoop: page of the first missing flavour (ミント)');
  await I(`I.ST.plate.bases=['mint']; I.ST.plate.n=1; I.goStation('top'); I.goStation('scoop');`); await settle();
  check((await I(`return I.shop.tubPage`)) === (await pageOf('azuki')), 'ミント is on the plate: page of あずき'); await T.shot(out + '/p3_case_second.png');
  // --- まぜる: demonstration on the first visit only; the tray opens the category the order still needs
  await I(`I.ST.plate.bases=['mint','azuki']; I.ST.plate.n=2; I.goStation('mix');`); await settle();
  check(await I(`return !!document.querySelector('#ti-mt')`), 'cold-plate demonstration opens on the first visit'); await T.shot(out + '/p3_mixtut.png');
  await T.tapText('とばす', '#ti-mt button'); await T.sleep(300);
  check(await I(`return !document.querySelector('#ti-mt')&&I.S.save.tutMix===1&&JSON.parse(localStorage.getItem('tanoshii_ice_v1')).tutMix===1`), 'とばす closes it and the save remembers');
  console.log('mix tray:', await cat()); check((await cat()).startsWith('ぐざい') && (await inRow('m:gummy')) && (await I(`return I.ui.trayEls['m:gummy'].querySelector('b').textContent`)) === 'ちゅうもん', 'ぐざい is open with the ordered グミ marked and on screen');
  await T.shot(out + '/p3_mix_order.png');
  await I(`I.ST.plate.mixins=['gummy']; I.goStation('top'); I.goStation('mix');`); await settle();
  check(!(await I(`return !!document.querySelector('#ti-mt')`)), 'demonstration does not come back on the second visit');
  check((await cat()).startsWith('リボン') && (await inRow('r:r_honey')), 'グミ is in: リボン opens with はちみつ on screen (' + (await cat()) + ')');
  // --- トッピング: のせる (小さいおじさん) first; the dot on かける (マヨネーズ) stays until it is on the ice
  await I(`I.goStation('top')`); await settle();
  console.log('top tray:', await cat()); check((await cat()).startsWith('のせる') && (await inRow('ojisan')), 'のせる is open with the ordered 小さいおじさん on screen');
  await T.shot(out + '/p3_top_order.png');
  await I(`I.autoBuild({vessel:'cone',pieces:[{type:'scoop',a:'wataame'},{type:'scoop',a:'mint'}],toppings:['ojisan']});`);
  await T.waitFor(`!window.__ice.ui.trayEls.ojisan.querySelector('b')`, 20000).catch(() => {}); check((await cat()) === 'のせる dots:かける', 'placed: only かける is still marked (' + (await cat()) + ')');
  // --- after a reload the demonstration stays away; it can be replayed from あそびかた
  await reload(); await T.tapText('じゆうに つくる'); await T.sleep(800);
  await I(`I.goStation('mix')`); await settle(); check(!(await I(`return !!document.querySelector('#ti-mt')`)), 'after reload: no demonstration');
  await I(`I.toTitle()`); await T.sleep(1500);
  await T.tapText('せってい'); await T.sleep(600); await T.tapText('あそびかた'); await T.sleep(500); await T.shot(out + '/p3_help.png');
  await T.tapText('「まぜる」の やりかた'); await T.sleep(500);
  check(await I(`return !!document.querySelector('#ti-mt')&&document.querySelector('#ti-modal').classList.contains('ti-hide')`), 'あそびかた -> 「まぜる」の やりかた replays it');
  await T.shot(out + '/p3_help_mixtut.png');
  await T.tapText('とばす', '#ti-mt button'); await T.sleep(500);
  check(await I(`return !document.querySelector('#ti-mt')&&!!document.querySelector('#ti-modal .ti-tut')`), 'and returns to あそびかた');
}
await T.done();
