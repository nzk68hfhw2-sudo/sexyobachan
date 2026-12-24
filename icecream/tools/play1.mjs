// Scenario 1: first-run flow with touch only: title -> tutorial -> customer -> vessel -> scoop -> drop -> serve -> result
import { open } from './lib.mjs';
const out = process.argv[2] || '.';
const T = await open();
const { page } = T;
await T.sleep(800); await T.shot(out + '/p1_title.png');
await T.tapText('おみせを ひらく');
await T.sleep(500); await T.shot(out + '/p1_tut.png');
for (let i = 0; i < 4; i++) { await T.tapText('つぎへ'); await T.sleep(150); }
await T.tapText('はじめる！');
await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`);
await T.sleep(300); await T.shot(out + '/p1_order.png');
console.log('order', JSON.stringify(await T.ev('window.__ice.S.order')));
await T.tapText('つくる！');
await T.waitFor(`window.__ice.S.station==='vessel' && !window.__ice.rig.moving`, 20000).catch(() => {});
await T.sleep(1500); await T.shot(out + '/p1_vessel.png');
const order = await T.ev('window.__ice.S.order');
let [x, y] = await T.scr(`I.shop.shelfSlots.find(s=>s.userData.id==='${order.vessel}').userData.hit`);
console.log('vessel at', x, y);
await T.tap(x, y);
await T.waitFor(`window.__ice.S.station==='scoop'&&!window.__ice.rig.moving`, 60000);
await T.sleep(700); await T.shot(out + '/p1_scoop.png');
const base = order.pieces[0].a || 'vanilla';
[x, y] = await T.scr(`I.shop.tubs.find(t=>t.visible&&t.userData.base==='${base}').userData.surf`);
console.log('tub at', x, y, base);
await T.drag(T.circle(x, y, 16, 6, 24), { until: `window.__ice.S.station==='work'`, keep: true, step: 6 });
await T.shot(out + '/p1_scooping.png');
await T.touch('touchEnd', 0, 0);
console.log('station', await T.ev('window.__ice.S.station'), 'carry', await T.ev('!!window.__ice.ST.carry'));
await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(700); await T.shot(out + '/p1_work.png');
// carry: drag to above the cone
const [sx, sy] = await T.scr(`I.ST.stack.root`);
console.log('stack at', sx, sy);
await T.drag([[sx + 80, sy - 150], [sx + 30, sy - 170], [sx, sy - 170]], { holdMs: 900, keep: true, step: 8 });
await T.shot(out + '/p1_carry.png');
// while carrying: no tab pretends to be the current place, and the hint is about letting go
const ui1 = () => T.ev(`({st:window.__ice.S.station,on:Array.from(document.querySelectorAll('.ti-tab.on span')).map(e=>e.textContent).join(','),hint:document.querySelector('#ti-hint').textContent,ring:document.querySelector('.ti-tab.bell').classList.contains('ring'),nudge:Array.from(document.querySelectorAll('.ti-tab')).filter(e=>e.style.animation).map(e=>e.textContent).join(',')})`);
let u = await ui1();
T.chk('carrying: no tab lit, hint says let go', u.st === 'work' && u.on === '' && /はなす/.test(u.hint), JSON.stringify(u));
await T.touch('touchEnd', 0, 0);
await T.waitFor(`window.__ice.ST.stack.pieces.length>=1`, 15000).catch(() => console.log('!! piece did not land on stack'));
// after landing the game stays on the result; this first order is one scoop without toppings, so only the bell is offered
await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(700); await T.shot(out + '/p1_landed.png');
u = await ui1();
T.chk('landed: stays on the result (not back at the tubs)', u.st === 'work' && u.on === '', JSON.stringify(u));
const done1 = await T.ev(`(()=>{const I=window.__ice,o=I.S.order,st=I.ST.stack,have=st.toppings();return st.pieces.length>=o.pieces.length&&o.toppings.every(id=>have[id])})()`);
if (done1) T.chk('landed: order complete -> hint and bell point to わたす', /わたす/.test(u.hint) && u.ring && u.nudge === '', JSON.stringify(u));
else T.chk('landed: something is missing -> a tab is offered', u.nudge !== '' && !/こすって/.test(u.hint), JSON.stringify(u));
await T.sleep(2500); u = await ui1();
if (done1) T.chk('landed: still there 2.5 s later (no yank)', u.st === 'work', u.st);
else { await T.ev(`window.__ice.goStation('top')`); await T.sleep(300); }
await T.tapText('わたす');
await T.sleep(1200); await T.shot(out + '/p1_handing.png');
await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 60000);
await T.sleep(2500); await T.shot(out + '/p1_result.png');
console.log('money', await T.ev('window.__ice.S.save.money'), 'zukan', await T.ev('Object.keys(window.__ice.S.save.zukan).length'));
await T.tapText('つぎの おきゃくさん');
await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 60000);
await T.shot(out + '/p1_next.png');
await T.done();
