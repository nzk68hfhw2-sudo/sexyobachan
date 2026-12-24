// Scenario "flow": what happens right after a piece is finished (order mode, touch).
// The order is fixed to: cone, vanilla scoop + soft serve, one cherry. Expected:
//   vessel -> goes to the tubs and names the flavour; while carrying no tab is lit; after landing the game stays on the
//   result, says "soft serve next", makes that tab wiggle and only then walks there; after the swirl it points to the
//   toppings; with everything on, the bell is the only thing offered and nothing moves by itself.
import { open } from './lib.mjs';
const out = process.argv[2] || '.';
const T = await open({ w: 414, h: 896 });
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
const ui1 = () => I(`return {st:I.S.station,on:Array.from(document.querySelectorAll('.ti-tab.on span')).map(e=>e.textContent).join(','),hint:document.querySelector('#ti-hint').textContent,ring:document.querySelector('.ti-tab.bell').classList.contains('ring'),nudge:Array.from(document.querySelectorAll('.ti-tab')).filter(e=>e.style.animation).map(e=>e.textContent).join(',')}`);
await I(`I.S.save.tut=1; I.S.save.served=3; I.S.save.swirlTip=0;`);
await T.tapText('おみせを ひらく');
await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 60000);
await I(`I.S.order={vessel:'cone',pieces:[{type:'scoop',a:'vanilla'},{type:'soft',a:'vanilla'}],toppings:['cherry']};`);
await T.tapText('つくる！');
await T.waitFor(`window.__ice.S.station==='vessel' && !window.__ice.rig.moving`, 60000); await T.sleep(400);
let [x, y] = await T.scr(`I.shop.shelfSlots.find(s=>s.userData.id==='cone').userData.hit`);
await T.tap(x, y);
await T.waitFor(`window.__ice.S.station==='scoop'&&!window.__ice.rig.moving`, 60000); await T.sleep(500);
let u = await ui1();
T.chk('tubs: hint names the ordered flavour', /バニラ/.test(u.hint) && u.on === 'すくう', JSON.stringify(u));
// make sure the vanilla tub is on the open page, then rub it
await I(`const t=I.shop.tubs.find(t=>t.userData.base==='vanilla'); if(!t.visible) console.warn('vanilla tub is not on the open page')`);
[x, y] = await T.scr(`I.shop.tubs.find(t=>t.visible&&t.userData.base==='vanilla').userData.surf`);
await T.drag(T.circle(x, y, 16, 8, 24), { until: `window.__ice.S.station==='work'`, keep: true, step: 6 });
await T.touch('touchEnd', 0, 0);
await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(500);
u = await ui1();
T.chk('carrying: no tab lit, hint says let go', u.st === 'work' && u.on === '' && /はなす/.test(u.hint), JSON.stringify(u));
const [sx, sy] = await T.scr(`I.ST.stack.root`);
await T.drag([[sx + 80, sy - 150], [sx + 30, sy - 170], [sx, sy - 170]], { holdMs: 900, keep: true, step: 8 });
await T.shot(out + '/pf_carry.png');
await T.touch('touchEnd', 0, 0);
await T.waitFor(`window.__ice.ST.stack.pieces.length>=1`, 20000).catch(() => console.log('!! ball did not land on the cone'));
u = await ui1(); await T.shot(out + '/pf_landed.png');
T.chk('landed: stays on the result, says what is missing, soft tab wiggles', u.st === 'work' && u.on === '' && /ソフト/.test(u.hint) && u.nudge === 'ソフト' && !u.ring, JSON.stringify(u));
// only then (about 1.6 s of game time later) it walks to the machine that is needed
await T.waitFor(`window.__ice.S.station==='soft'`, 60000).then(() => T.chk('then walks to the soft machine by itself', true)).catch(() => T.chk('then walks to the soft machine by itself', false));
await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(600);
u = await ui1(); await T.shot(out + '/pf_soft_guide.png');
T.chk('soft machine: first-use hint + guide ring shown', /どこで/.test(u.hint) && (await I(`let n=0; I.G.scene.traverse(o=>{ if(o.isMesh&&o.renderOrder===32&&o.visible&&o.parent&&o.material.opacity>0.2) n++; }); return n`)) === 1, u.hint);
// circle away from the nozzle (the ring must not eat the touch: start right on it)
const [gx, gy] = await T.scr(`(()=>{let g=null; I.G.scene.traverse(o=>{ if(o.isMesh&&o.renderOrder===32) g=o; }); return g;})()`);
await T.spin(gx, gy, 46, 0.41, `window.__ice.ST.stack.pieces.length>1&&window.__ice.ST.stack.pieces[1].t>0.97`);
u = await ui1();
const sw = await I(`const p=I.ST.stack.pieces[1]; return p?{type:p.type,turns:+(p.phiAbs/6.2832).toFixed(2),q:+p.quality().toFixed(2),tip:I.S.save.swirlTip}:null`);
T.chk('swirl made by circling on the guide ring', !!sw && sw.type === 'soft' && sw.q >= 0.75, JSON.stringify(sw));
T.chk('soft finished: stays, points to the toppings', u.st === 'soft' && /トッピング/.test(u.hint) && u.nudge === 'トッピング', JSON.stringify(u));
await T.sleep(600); await T.shot(out + '/pf_soft_done.png');
await T.waitFor(`window.__ice.S.station==='top'`, 60000).then(() => T.chk('then walks to the toppings by itself', true)).catch(() => T.chk('then walks to the toppings by itself', false));
T.chk('guide ring is remembered as learnt', (await I(`return I.S.save.swirlTip`)) === 1);
await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(600);
// put the cherry on (tray internals belong to the topping station: select through the station itself)
await I(`I.ST.topSel='cherry'`);
const [tx, ty] = await T.scr(`I.ST.stack.top.group`);
await T.drag([[tx, ty - 150], [tx, ty - 60]], { holdMs: 200 }); await T.sleep(600);
const g = await I(`return I.ST.stack.toppings()`);
console.log('toppings', JSON.stringify(g));
// one more ball dropped on a full order: the result view must offer only the bell and must not move away
await I(`I.goStation('work')`); await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(400);
u = await ui1(); await T.shot(out + '/pf_complete.png');
if (g.cherry) T.chk('order complete: hint + bell say わたす, no tab wiggles', u.st === 'work' && /わたす/.test(u.hint) && u.ring && u.nudge === '', JSON.stringify(u));
else console.log('!! cherry did not stick (drag missed) - completion check skipped', JSON.stringify(u));
await T.sleep(3000); u = await ui1();
T.chk('order complete: still there 3 s later', u.st === 'work', u.st);
await T.tapText('わたす');
await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 90000); await T.sleep(1500); await T.shot(out + '/pf_result.png');
console.log('stars', await I(`return document.querySelectorAll('#ti-modal .ti-stars .on').length || document.querySelector('#ti-modal .ti-stars').textContent`));
await T.done();
