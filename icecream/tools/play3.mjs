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
await T.done();
