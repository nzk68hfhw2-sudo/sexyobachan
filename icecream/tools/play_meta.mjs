// Scenario "meta": the reasons-to-play features of src/meta.js, with explicit ok / FAIL lines.
//   combo (growth, tip, pitch, break) - customer book (records, tab, detail) - regulars' 「いつもの」 (with and without
//   peeking) - daily goals (two injected dates, progress, claim, reload, date rollover) - the receipt after the 5th
//   customer (with a trip to the title mid-day) - every rare event forced once - an old save loading and playing.
// usage: node tools/play_meta.mjs [outDir] [WxH] [dpr] [part,part...]   parts: old combo book usual goals day events
//   extra part (not run by default, about ten minutes): soak = 20 customers of every kind with everything unlocked, an event
//   forced on every other one and 「いつもの」 at its real odds; no errors, card total = money, GPU resources do not pile up
import { open } from './lib.mjs';
const out = process.argv[2] || '.', [W, H] = (process.argv[3] || '414x896').split('x').map(Number), dpr = +(process.argv[4] || 1);
const parts = (process.argv[5] || 'old,combo,book,usual,goals,day,events').split(',');
const T = await open({ w: W, h: H, dpr });
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
const click = (sel, text) => T.ev(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify('#ti-root ' + sel)})].find(e=>${text ? `e.textContent.includes(${JSON.stringify(text)})` : 'true'}); if(!e) throw new Error('not found ${sel} ${text || ''}'); e.click();})()`);
const shot = async (name) => { await T.sleep(500); await T.shot(`${out}/pm_${W}_${name}.png`); };
const near = (a, b) => Math.abs(a - b) < 1e-6;
let fails = 0; const chk = (n, ok, d) => { if (!T.chk(n, !!ok, d === undefined ? '' : typeof d === 'string' ? d : JSON.stringify(d))) fails++; };

// ---- helpers ----
const KEY = 'tanoshii_ice_v1';
// boot with a given save (null = a brand-new one) and a fixed "today"; sounds are logged
async function boot(save, date) {
  await T.page.evaluate(([k, s]) => { window.__ice.S.storageOk = false; /* the running game must not write over it */ if (s) localStorage.setItem(k, s); else localStorage.removeItem(k); }, [KEY, save ? JSON.stringify(save) : null]);
  await T.page.addInitScript((d) => { window.__iceDate = d; }, date || '2026-03-01');
  await T.page.reload(); await T.waitFor('window.__iceReady === true', 60000);
  await I(`window.__snd=[]; const p=I.sfx.play.bind(I.sfx); I.sfx.play=(n,o)=>{ window.__snd.push([n,o&&o.pitch||1]); return p(n,o); }; I.meta.date=''; I.meta.force='none'; I.meta.usual=-1;`); // (no chance events unless a part asks for them)
}
const reload = async () => { await T.sleep(700); /* (the save timer) */ const s = await T.page.evaluate((k) => localStorage.getItem(k), KEY); await boot(JSON.parse(s), await T.ev('window.__iceDate')); };
const veteran = (extra = '') => I(`const s=I.S.save; s.tut=1; s.tutMix=1; s.swirlTip=1; s.served=Math.max(s.served,20); ${extra}`);
const openShop = async () => { await click('button', 'おみせを ひらく'); };
// the next order sheet (a day's receipt that comes first is closed with its one button)
const waitOrder = async () => { for (;;) { await T.waitFor(`!!document.querySelector('#ti-bubble:not(.ti-hide) .go button') || !!document.querySelector('#ti-modal .ti-rc')`, 150000); if (!(await T.ev(`!!document.querySelector('#ti-modal .ti-rc')`))) return; await click('#ti-modal .ti-foot button'); await T.sleep(300); } };
const startMake = async () => { await click('#ti-bubble .go .ti-btn:not(.alt)'); await T.waitFor(`window.__ice.S.station==='vessel'`, 60000); };
// put a finished ice cream on the stand (default: exactly what was ordered) and hand it over; returns what the card shows
async function serve(spec) {
  await I(`I.ST.stack.clear(); I.autoBuild(${spec ? JSON.stringify(spec) : 'I.metaApi.real(I.S.order)'}); window.__m0=I.S.save.money; window.__snd.length=0; I.serve();`);
  await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 150000);
  await T.waitFor(`(()=>{const m=document.querySelector('#ti-modal'); const sum=m.querySelector('.ti-money.sum'); return !sum || /[+−]¥0$/.test(sum.textContent) || window.__ice.S.save.money!==window.__m0;})()`, 60000);
  await T.sleep(900);
  return I(`const m=document.querySelector('#ti-modal'); const lines={}; m.querySelectorAll('.ti-money').forEach(e=>{ lines[e.firstChild.textContent]=+e.lastChild.textContent.replace('−','-').replace(/[^0-9-]/g,''); });
    return {stars:m.querySelectorAll('.ti-star.on').length, lines, badges:[...m.querySelectorAll('.ti-badge')].map(e=>e.textContent), brk:(m.querySelector('.ti-brk')||{}).textContent||'', gain:I.S.save.money-window.__m0, snd:window.__snd.slice(), cb:I.S.save.cb}`);
}
const next = () => click('#ti-modal .ti-foot button', 'つぎの おきゃくさん');
const POOP = { vessel: 'cup', pieces: [{ type: 'poop' }], toppings: [] }; // the kid screams: ★1
const pitchOf = (r, n) => { const e = r.snd.find((x) => x[0] === n); return e ? e[1] : 0; };

// =====================================================================================================================
if (parts.includes('old')) {
  console.log('\n== old save (only the original fields) loads and plays');
  const old = { v: 1, money: 777, own: { base: { vanilla: 1, choco: 1, mint: 1 }, mixin: {}, ribbon: {}, vessel: { cone: 1, cup: 1 }, topping: { cherry: 1 }, machine: {} }, zukan: { 'cone|I:vanilla|': { n: 2, s: 4, t: 1, name: 'シングル「バニラ」', c: 'x', f: 'シングル' } }, order: ['cone|I:vanilla|'], served: 7, earned: 900, specials: {}, seen: { vanilla: 1 }, tut: 1, vol: 0.8, mute: 0, softA: 'vanilla', softB: 'choco', best: 200, poops: 1, quality: -1 };
  await boot(old);
  const s = await I(`const s=I.S.save; return {money:s.money, served:s.served, mint:!!s.own.base.mint, z:Object.keys(s.zukan).length, cb:s.cb, cbB:s.cbB, cu:JSON.stringify(s.cu), dayN:s.dayN, day:s.day, evS:s.evS, dg:!!s.dg, g:s.dg&&s.dg.g.length}`);
  chk('old fields kept', s.money === 777 && s.served === 7 && s.mint && s.z === 1, s);
  chk('new fields got their defaults', s.cb === 0 && s.cbB === 0 && s.cu === '{}' && s.dayN === 1 && s.day === null && s.evS === 0, s);
  chk('daily goals were drawn for the old save', s.dg && s.g === 3);
  await I(`I.forceArch='kid'`);
  await openShop(); await waitOrder(); await startMake();
  const r = await serve();
  chk('old save: a customer is served', r.stars === 5 && r.gain > 0 && r.badges.includes('おきゃくさんずかんに とうろく'), r);
  const b = await I(`return I.S.save.cu.kid`);
  chk('old save: the customer book starts', b && b.n === 1 && b.s === 5 && !!b.u, b);
  chk('old save: saved again with the new fields', await T.page.evaluate((k) => new Promise((res) => setTimeout(() => { const d = JSON.parse(localStorage.getItem(k)); res(d.v === 1 && d.cb === 1 && !!d.cu.kid && d.money > 777); }, 800)), KEY));
}

// =====================================================================================================================
if (parts.includes('combo') || parts.includes('book')) {
  console.log('\n== ★5 combo');
  await boot(null); await veteran(`I.forceArch='kid'`);
  await openShop();
  const rs = [];
  for (let i = 0; i < 4; i++) { await waitOrder(); await startMake(); const r = await serve(i < 3 ? null : POOP); rs.push(r); if (i === 2) await shot('combo3_card'); if (i === 3) await shot('combo_break_card'); await next(); }
  chk('combo grows 1, 2, 3 with ★5', rs[0].cb === 1 && rs[1].cb === 2 && rs[2].cb === 3, rs.map((r) => [r.stars, r.cb]));
  const r10 = (v) => Math.round(v / 10) * 10;
  chk('no combo tip on the first ★5', rs[0].lines['コンボチップ ×1'] === undefined && !rs[0].badges.some((b) => /れんぞく/.test(b)), rs[0].lines);
  chk('x2 tip = 10 % of the price', rs[1].lines['コンボチップ ×2'] === r10(rs[1].lines['おだいきん'] * 0.1), rs[1].lines);
  chk('x3 tip = 20 % of the price', rs[2].lines['コンボチップ ×3'] === r10(rs[2].lines['おだいきん'] * 0.2), rs[2].lines);
  chk('card shows the combo badge', rs[2].badges.includes('れんぞく ★5 ×3！'), rs[2].badges);
  chk('total on the card = money gained', rs[2].lines['ごうけい'] === rs[2].gain, [rs[2].lines['ごうけい'], rs[2].gain]);
  chk('register / coin pitch climbs a scale', near(pitchOf(rs[0], 'register'), 1) && near(pitchOf(rs[1], 'register'), Math.pow(2, 2 / 12)) && near(pitchOf(rs[2], 'register'), Math.pow(2, 4 / 12)) && near(pitchOf(rs[2], 'coin'), Math.pow(2, 4 / 12)), rs.map((r) => pitchOf(r, 'register').toFixed(3)));
  chk('sparkle layer from x3 only', !rs[1].snd.some((x) => x[0] === 'comboUp') && rs[2].snd.some((x) => x[0] === 'comboUp'));
  chk('break: combo back to 0, line on the card, deflating sound', rs[3].stars === 1 && rs[3].cb === 0 && /×3/.test(rs[3].brk) && rs[3].snd.some((x) => x[0] === 'comboBreak'), [rs[3].stars, rs[3].cb, rs[3].brk]);
  const sv = await I(`const s=I.S.save; return {cbB:s.cbB, tag:[...document.querySelectorAll('#ti-side .ti-tag')].map(e=>e.textContent)}`);
  chk('best combo is kept', sv.cbB === 3, sv);
  // tip maths at the cap, straight from the settle function (x8: +50 %, pitch one octave)
  const cap = await I(`I.S.save.cb=7; const o=I.metaApi.settle({j:{stars:5,score:100,ctx:{}},result:{vessel:'cone',pieces:[{type:'scoop',a:'vanilla'}],toppings:{}},stats:{swirlQ:[]},order:null,pay:400,tip:0,bonus:0,key:'k',name:'n',reaction:{text:'x'},who:'w'}); const r={lines:o.lines,pitch:o.pitch,combo:o.combo}; I.S.save.cb=0; I.S.save.day.c--; return r`);
  chk('cap: x8 gives +50 % and one octave', cap.combo === 8 && cap.lines[0][1] === 200 && near(cap.pitch, 2), cap);

  console.log('\n== customer book');
  await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 150000);
  const b = await I(`return I.S.save.cu.kid`);
  chk('visits, best stars, reaction bits, usual recorded', b.n === 5 && b.s === 5 && (b.r[0] | b.r[1] | b.r[2]) !== 0 && b.u && b.u.pieces.length > 0 && b.q === 1 && b.p === 1, b);
  const cnt = await I(`let mx=0; for(const a of I.CUSTOMERS){ let n=0; for(const k of ['r5','r4','r3','r2','r1','poop','poopOrdered','neta','melted','wrong','toppled']) n+=(a.lines[k]||[]).length; mx=Math.max(mx,n);} return mx`);
  chk('every archetype has at most 90 reaction lines (3 x 30 bits)', cnt <= 90, cnt);
  await I(`I.S.save.cu.obaachan={n:3,s:4,r:[5,0,0],u:{vessel:'cup',pieces:[{type:'scoop',a:'matcha'},{type:'soft',a:'vanilla'}],toppings:['cherry']},q:1}; I.S.save.evS=5; I.openZukan('cust')`);
  await T.waitFor(`document.querySelectorAll('#ti-modal .ti-cu').length===28`, 20000);
  await T.waitFor(`[...document.querySelectorAll('#ti-modal .ti-cu img')].every(e=>e.getAttribute('src'))`, 180000).catch(() => {});
  const g = await I(`const c=[...document.querySelectorAll('#ti-modal .ti-cu')]; return {n:c.length, met:c.filter(e=>!e.classList.contains('un')).length, pics:c.filter(e=>e.querySelector('img').getAttribute('src')).length, note:document.querySelector('#ti-modal .ti-note').textContent, small:c.filter(e=>e.tagName==='BUTTON').map(e=>{const r=e.getBoundingClientRect(); return Math.min(r.width,r.height)}), chips:[...document.querySelectorAll('#ti-modal .ti-chip')].map(e=>e.textContent)}`);
  chk('book tab: 28 cards, 2 met, portraits made for all', g.n === 28 && g.met === 2 && g.pics === 28, g);
  chk('book tab: counts in the note, cards big enough to tap', /2 \/ 28/.test(g.note) && g.small.every((v) => v >= 44), g.note);
  await shot('book');
  await click('#ti-modal .ti-cu:not(.un)');
  await T.waitFor(`!!document.querySelector('#ti-modal .ti-cd')`, 10000);
  const d = await I(`const m=document.querySelector('#ti-modal'); return {t:m.querySelector('.ti-cd').textContent, seen:m.querySelectorAll('.ti-rl p:not(.q)').length, all:m.querySelectorAll('.ti-rl p').length, usual:!!m.querySelector('.ti-cu-u canvas')}`);
  chk('detail: name, visits, likes, usual, seen / unseen reaction lines', /しょうがくせい/.test(d.t) && /5/.test(d.t) && d.usual && d.seen >= 2 && d.all > d.seen, d);
  await shot('book_detail');
  await T.ev(`document.querySelector('#ti-modal .ti-pbody').scrollTop=260`); await shot('book_detail2');
  await click('#ti-modal .ti-pbody button', 'もどる'); await T.waitFor(`document.querySelectorAll('#ti-modal .ti-cu').length===28`, 10000);
  await click('#ti-modal .x');
  const leak = await I(`let g=0; return I.G.renderer.info.memory`);
  console.log('   renderer memory after the portraits:', JSON.stringify(leak));
}

// =====================================================================================================================
if (parts.includes('usual')) {
  console.log('\n== regulars: 「いつもの」');
  const U = { vessel: 'cup', pieces: [{ type: 'scoop', a: 'matcha' }, { type: 'soft', a: 'vanilla' }], toppings: ['cherry'] };
  await boot(null); await veteran(`I.forceArch='obaachan'; I.S.save.cu.obaachan={n:2,s:4,r:[0,0,0],u:${JSON.stringify(U)},q:1}; I.meta.usual=1;`);
  await openShop(); await waitOrder(); await T.waitFor('!window.__ice.rig.moving', 60000);
  let u = await I(`const b=document.querySelector('#ti-bubble'); return {tx:b.querySelector('.tx').textContent, btn:[...b.querySelectorAll('.go button')].map(e=>e.textContent), any:!!I.S.order.any, pieces:I.S.order.pieces.length, real:I.metaApi.real(I.S.order).pieces.length, snd:window.__snd.some(x=>x[0]==='usual')}`);
  chk('bubble says いつもの without the recipe, with おもいだす', /いつもの/.test(u.tx) && !/まっちゃ/.test(u.tx) && u.btn.includes('おもいだす') && u.btn.includes('つくる！') && u.any && u.pieces === 0 && u.real === 2 && u.snd, u);
  await shot('usual_bubble');
  await startMake(); await T.waitFor('!window.__ice.rig.moving', 60000);
  u = await I(`const t=document.querySelector('#ti-ticket'); const b=t.querySelector('button').getBoundingClientRect(); return {tx:t.textContent, bw:b.width, bh:b.height, hint:document.querySelector('#ti-hint').textContent}`);
  chk('ticket hides the recipe and offers おもいだす (44 px)', /いつもの/.test(u.tx) && !/まっちゃ/.test(u.tx) && u.bw >= 44 && u.bh >= 44, u);
  await shot('usual_ticket');
  let r = await serve();
  chk('served right from memory: ★5 and a visible きおくボーナス', r.stars === 5 && r.lines['きおくボーナス'] === Math.max(100, Math.round(r.lines['おだいきん'] * 0.05) * 10) && r.badges.includes('きおくボーナス！') && r.snd.some((x) => x[0] === 'memory'), r);
  await shot('usual_card');
  await next();
  // second time: peek in the bubble
  await waitOrder(); await T.waitFor('!window.__ice.rig.moving', 60000);
  await click('#ti-bubble .go button', 'おもいだす'); await T.sleep(300);
  u = await I(`const b=document.querySelector('#ti-bubble'); return {tx:b.querySelector('.tx').textContent, btn:[...b.querySelectorAll('.go button')].map(e=>e.textContent), pieces:I.S.order.pieces.length, snd:window.__snd.some(x=>x[0]==='peek')}`);
  chk('おもいだす in the bubble shows the recipe', /まっちゃ/.test(u.tx) && !u.btn.includes('おもいだす') && u.pieces === 2 && u.snd, u);
  await startMake();
  r = await serve();
  chk('after peeking: no memory bonus', r.stars === 5 && r.lines['きおくボーナス'] === undefined && !r.badges.includes('きおくボーナス！'), r);
  await next();
  // third time: peek on the ticket while making
  await waitOrder(); await startMake(); await T.waitFor('!window.__ice.rig.moving', 60000);
  await click('#ti-ticket button', 'おもいだす'); await T.sleep(300);
  u = await I(`const t=document.querySelector('#ti-ticket'); return {tx:t.textContent, btn:!!t.querySelector('button'), hint:document.querySelector('#ti-hint').textContent, pieces:I.S.order.pieces.length}`);
  chk('おもいだす on the ticket shows the recipe and the guidance follows', /まっちゃ/.test(u.tx) && !u.btn && u.pieces === 2 && u.hint.length > 0, u);
  await shot('usual_ticket_peeked');
  r = await serve();
  chk('peeked on the ticket: no memory bonus', r.lines['きおくボーナス'] === undefined, r.lines);
  await next();
  // an usual that cannot be made any more is never asked for
  await I(`I.S.save.cu.obaachan.u={vessel:'cup',pieces:[{type:'scoop',a:'wataame'},{type:'scoop',a:'vanilla'},{type:'scoop',a:'vanilla'}],toppings:['cherry']};`);
  await waitOrder();
  u = await I(`return {usual:!!I.S.order.usual, own:I.S.order.pieces.every(p=>!p.a||I.S.save.own.base[p.a])}`);
  chk('a usual the player cannot make is not asked for', !u.usual && u.own, u);
  await I(`I.meta.usual=-1; I.toTitle()`);
}

// =====================================================================================================================
if (parts.includes('goals')) {
  console.log('\n== daily goals');
  await boot(null, '2026-03-01'); await veteran(`I.forceArch='kid'`);
  const read = () => I(`const g=I.S.save.dg; return g?{d:g.d, ids:g.g.map(x=>x[0]), g:g.g.map(x=>x.slice()), a:g.a, b:g.b}:null`);
  await T.sleep(300);
  const d1 = await read();
  await shot('title');
  const bar = await I(`const b=document.querySelector('#ti-title .ti-gbar'), r=b.getBoundingClientRect(), m=document.querySelector('#ti-title .ti-tmenu').getBoundingClientRect(), t=document.querySelector('#ti-title .ti-tip').getBoundingClientRect(); return {h:r.height, w:r.width, gapMenu:m.top-r.bottom, gapTip:r.top-t.bottom, tx:b.textContent}`);
  chk('title: goal bar is there, 44 px, clear of its neighbours', bar.h >= 44 && bar.gapMenu >= 8 && bar.gapTip >= 6 && /0 \/ 3/.test(bar.tx), bar);
  chk('three goals drawn for 2026-03-01', d1 && d1.d === '2026-03-01' && d1.ids.length === 3 && new Set(d1.ids).size === 3, d1);
  await I(`I.S.save.dg=null; I.meta.date='2026-03-01';`); await click('#ti-title .ti-gbar'); await T.sleep(200);
  const d1b = await read();
  chk('same date -> the same goals again', JSON.stringify(d1b.ids) === JSON.stringify(d1.ids), d1b.ids);
  await click('#ti-modal .x');
  const days = []; for (let i = 2; i <= 9; i++) { await I(`I.S.save.dg=null; I.meta.date='2026-03-0${i}'; I.metaApi.titleBar()`); days.push((await read()).ids.join()); }
  chk('other dates -> other goals (8 dates, at least 5 different sets)', new Set(days).size >= 5, days);
  // goals only use what the player owns
  const poss = await I(`const bad=[]; for(let i=1;i<=60;i++){ I.S.save.dg=null; I.meta.date='2027-01-'+i; I.metaApi.titleBar(); for(const x of I.S.save.dg.g) if(['tri','mix','neta','usual','sp'].includes(x[0])) bad.push(x[0]); } return bad`);
  chk('a new shop never gets goals it cannot reach (60 dates)', poss.length === 0, poss);
  // a fixed set to play with
  await I(`I.meta.date='2026-03-01'; I.S.save.dg={d:'2026-03-01',g:[['serve',0,0],['top',0,0],['mad',0,0]],b:0,a:0,x:[]}; I.S.save.own.topping.sprinkle_dummy=0; for(const t of ['colorspray','cherry','wafer','s_choco']) I.S.save.own.topping[t]=1;`);
  await openShop(); await waitOrder(); await T.waitFor('!window.__ice.rig.moving', 60000); await shot('order_hud');
  const chip = await I(`const c=document.querySelector('#ti-side .ti-gchip').getBoundingClientRect(); const hb=[...document.querySelectorAll('#ti-hud button')].map(e=>e.getBoundingClientRect()); const tk=document.querySelector('#ti-ticket').getBoundingClientRect(); return {w:c.width,h:c.height,top:c.top,right:innerWidth-c.right,hudBottom:Math.max(...hb.map(r=>r.bottom)), tags:[...document.querySelectorAll('#ti-side .ti-tag')].map(e=>e.textContent)}`);
  chk('HUD chip: 44 px, below the HUD buttons with a gap, inside the screen', chip.w >= 44 && chip.h >= 44 && chip.top - chip.hudBottom >= 8 && chip.right >= 8, chip);
  chk('day tag shows the day and its progress', chip.tags.some((t) => /1にちめ 0\/5/.test(t)), chip.tags);
  await startMake(); await T.waitFor('!window.__ice.rig.moving', 60000);
  const ov = await I(`const c=document.querySelector('#ti-side').getBoundingClientRect(), t=document.querySelector('#ti-ticket').getBoundingClientRect(); return {gap:c.left-t.right}`);
  chk('chip does not touch the order ticket', ov.gap >= 6, ov);
  await shot('making_hud');
  let r = await serve({ vessel: 'cone', pieces: [{ type: 'scoop', a: 'vanilla' }], toppings: ['colorspray', 'cherry', 'wafer', 's_choco'] });
  let g = await read();
  chk('progress: served 1/5, four toppings done', g.g[0][1] === 1 && g.g[0][2] === 0 && g.g[1][2] === 1, g.g);
  chk('completion: badge on the card, stamped a moment later', r.badges.some((b) => /おだい たっせい/.test(b)) && (await T.waitFor(`!!document.querySelector('#ti-modal .ti-badge.gl.on')`, 20000).then(() => true, () => false)), r.badges);
  await T.waitFor(`window.__snd.some(x=>x[0]==='goal')`, 30000).then(() => chk('goal sound played', true)).catch(() => chk('goal sound played', false));
  await shot('goal_done_card');
  await next(); await waitOrder(); await startMake();
  r = await serve(POOP); g = await read();
  chk('progress: ★1 completes おこらせる', r.stars === 1 && g.g[2][2] === 1 && g.g[0][1] === 2, g.g);
  await next(); await waitOrder(); await T.waitFor('!window.__ice.rig.moving', 60000);
  const dots = await I(`return [...document.querySelectorAll('#ti-side .ti-gd i')].map(e=>e.className)`);
  chk('chip dots: two goals wait for their reward', dots.filter((c) => c === 'd').length === 2 && dots.length === 3, dots);
  // claim
  await click('#ti-side .ti-gchip'); await T.waitFor(`document.querySelectorAll('#ti-modal .ti-goal').length===4`, 10000);
  await shot('goals_card');
  const m0 = await I(`return I.S.save.money`);
  const cb = await I(`return [...document.querySelectorAll('#ti-modal .ti-goal button')].map(e=>{const r=e.getBoundingClientRect(); return [e.textContent,r.width,r.height]})`);
  chk('goal card: two rewards to take, buttons 44 px', cb.length === 2 && cb.every((b) => b[0] === 'うけとる' && b[1] >= 44 && b[2] >= 44), cb);
  await click('#ti-modal .ti-goal button', 'うけとる'); await T.sleep(300);
  g = await read(); const m1 = await I(`return I.S.save.money`);
  chk('claim pays the reward once', m1 - m0 === 200 && g.g[1][2] === 2 && (await I(`return document.querySelectorAll('#ti-modal .ti-goal button').length`)) === 1 && (await I(`return window.__snd.some(x=>x[0]==='claim')`)), [m0, m1, g.g]);
  await shot('goals_card_claimed');
  await click('#ti-modal .x');
  // persistence
  await reload(); await T.sleep(300);
  g = await read();
  chk('reload: goals and progress are still there', g && g.d === '2026-03-01' && g.ids.join() === 'serve,top,mad' && g.g[0][1] === 2 && g.g[1][2] === 2 && g.g[2][2] === 1, g);
  // all three done -> bonus + streak; then the date rolls over
  await I(`const g=I.S.save.dg; g.g[0]=['serve',4,0]; I.forceArch='kid'; I.S.save.tut=1;`);
  await openShop(); await waitOrder(); await startMake(); r = await serve(); g = await read();
  const st1 = await I(`return [I.S.save.dgS, I.S.save.dgL]`);
  chk('third goal done: all-clear, streak 1', g.a === 1 && g.g.every((x) => x[2] >= 1) && st1[0] === 1 && st1[1] === '2026-03-01', [g, st1]);
  await next(); await waitOrder();
  await click('#ti-side .ti-gchip'); await T.waitFor(`document.querySelectorAll('#ti-modal .ti-goal').length===4`, 10000);
  const m2 = await I(`return I.S.save.money`);
  await I(`[...document.querySelectorAll('#ti-modal .ti-goal')][3].querySelector('button').click()`); await T.sleep(300);
  chk('bonus for all three: ¥300', (await I(`return I.S.save.money`)) - m2 === 300 && (await read()).b === 1);
  await shot('goals_card_all');
  await click('#ti-modal .x');
  // next day: serve (¥150) was done but not collected -> paid out; new set; streak goes on when all are done again
  const m3 = await I(`return I.S.save.money`);
  await I(`I.meta.date='2026-03-02'; I.metaApi.titleBar()`); g = await read();
  chk('rollover: new date -> new goals, progress 0, uncollected rewards paid', g.d === '2026-03-02' && g.g.every((x) => x[1] === 0 && x[2] === 0) && g.a === 0 && (await I(`return I.S.save.money`)) - m3 === 150 + 100, [g, m3]);
  await I(`const g=I.S.save.dg; g.g=[['serve',4,0],['soft',2,1],['mad',1,1]];`);
  await click('#ti-modal .x').catch(() => {});
  await startMake(); r = await serve();
  const st2 = await I(`return [I.S.save.dgS, I.S.save.dgL]`);
  chk('all done on the following day: streak 2', st2[0] === 2 && st2[1] === '2026-03-02', st2);
  await next(); await waitOrder();
  await click('#ti-side .ti-gchip'); await T.waitFor(`document.querySelectorAll('#ti-modal .ti-goal').length===4`, 10000);
  const bonus = await I(`return [...document.querySelectorAll('#ti-modal .ti-goal')][3].textContent + ' | ' + document.querySelector('#ti-modal .ti-note').textContent`);
  chk('streak shown, bonus grows to ¥350', /350/.test(bonus) && /2にち/.test(bonus), bonus);
  await shot('goals_card_streak'); await click('#ti-modal .x');
  // clock set BACK: new goals, the streak can only break
  await I(`I.meta.date='2026-02-20'; I.metaApi.titleBar()`); g = await read();
  const st3 = await I(`const g=I.S.save.dg; g.g=[['serve',4,0],['soft',2,1],['mad',1,1]]; return [I.S.save.dgS, I.S.save.dgL]`);
  await startMake(); r = await serve();
  const st4 = await I(`return [I.S.save.dgS, I.S.save.dgL]`);
  chk('clock set back: new goals; streak restarts at 1, never negative', g.d === '2026-02-20' && st4[0] === 1 && st4[1] === '2026-02-20', [st3, st4]);
  await I(`I.toTitle()`);
}

// =====================================================================================================================
if (parts.includes('day')) {
  console.log('\n== closing-time receipt');
  await boot(null); await veteran(`I.forceArch='kid'`);
  await openShop();
  for (let i = 0; i < 3; i++) { await waitOrder(); await startMake(); await serve(i === 1 ? POOP : null); await next(); }
  await waitOrder();
  let d = await I(`return I.S.save.day`);
  chk('three customers counted for the day', d && d.c === 3 && d.s > 0 && d.b[1] === 5 && d.w[1] === 1, d);
  await I(`I.toTitle()`); await T.sleep(500);
  chk('to the title mid-customer: no modal, day kept', await I(`return I.S.mode==='title' && document.querySelector('#ti-modal').classList.contains('ti-hide') && I.S.save.day.c===3`));
  await reload(); await veteran(`I.forceArch='kid'`);
  await openShop();
  for (let i = 0; i < 2; i++) { await waitOrder(); await startMake(); await serve(); if (i === 0) await next(); }
  chk('no receipt before the result card of the 5th is closed', await I(`return !document.querySelector('#ti-modal .ti-rc') && I.S.save.day.c===5`));
  await I(`window.__snd.length=0`); await next();
  await T.waitFor(`!!document.querySelector('#ti-modal .ti-rc')`, 120000).then(() => chk('receipt appears after the 5th customer (3 before the title + 2 after)', true)).catch(() => chk('receipt appears after the 5th customer', false));
  await T.sleep(2200);
  const rc = await I(`const m=document.querySelector('#ti-modal'), e=m.querySelector('.ti-rc'), b=m.querySelector('.ti-foot button').getBoundingClientRect(); return {tx:e.textContent, imgs:e.querySelectorAll('img').length, btn:m.querySelector('.ti-foot button').textContent, by:b.top+b.height/2, bh:b.height, snd:window.__snd.some(x=>x[0]==='printer'), dayN:I.S.save.dayN, day:I.S.save.day, fits:m.querySelector('.ti-pbody').scrollHeight<=m.querySelector('.ti-pbody').clientHeight+2}`);
  chk('receipt: day, customers, sales, tips, combo, best, worst, quote, goals', /1にちめ/.test(rc.tx) && /5にん/.test(rc.tx) && /うりあげ¥\d+/.test(rc.tx) && /チップ/.test(rc.tx) && /れんぞく★5×\d/.test(rc.tx) && /いちばん/.test(rc.tx) && /ざんねん/.test(rc.tx) && /「.+」/.test(rc.tx) && /おだい\d \/ 3/.test(rc.tx) && rc.imgs === 2, rc.tx);
  chk('receipt: printer sound, next-day button low on the screen', rc.snd && rc.btn === 'つぎの ひを ひらく' && rc.bh >= 44 && rc.by > H * 0.6, [rc.btn, rc.by]);
  chk('receipt: the day is closed in the save at once', rc.dayN === 2 && rc.day === null);
  console.log('   receipt fits without scrolling:', rc.fits);
  await shot('receipt');
  await click('#ti-modal .ti-foot button', 'つぎの ひを ひらく');
  await waitOrder();
  chk('one tap: the next day opens with a customer', await I(`return !!I.cust && I.S.phase==='enter' && [...document.querySelectorAll('#ti-side .ti-tag')].some(e=>/2にちめ 0\\/5/.test(e.textContent))`));
  // a day that was left finished (title during the walk-out): the receipt comes first next time
  await I(`I.S.save.day={c:5,s:900,t:60,cb:2,ev:['critic'],b:['k',5,99,'テストの アイス'],w:['k2',2,40,'ざんねんな アイス'],q:['だれか','ひとこと',2]}; I.toTitle()`); await T.sleep(400);
  await openShop();
  await T.waitFor(`!!document.querySelector('#ti-modal .ti-rc')`, 20000).then(() => chk('a finished day left open: receipt first on the next start', true)).catch(() => chk('a finished day left open: receipt first on the next start', false));
  await I(`I.toTitle()`); await T.sleep(600);
  chk('title while the receipt is open: nothing starts behind it', await I(`return I.S.mode==='title' && !I.cust && document.querySelector('#ti-modal').classList.contains('ti-hide')`));
}

// =====================================================================================================================
if (parts.includes('events')) {
  console.log('\n== rare events');
  await boot(null); await veteran(`I.forceArch='kid'; I.S.save.money=500;`);
  const L0 = await I(`return [I.G.hemi.intensity, I.G.sun.intensity, I.G.scene.environmentIntensity]`);
  // odds: about 1 in 6, never twice in a row, never for the first three customers
  const odds = await I(`const A=I.CUSTOMERS[0], M=I.metaApi, s=I.S.save; let n=0, twice=0, last='', kinds={}; I.meta.force=''; s.served=20; s.evS=1; for(let i=0;i<3000;i++){ const e=M.arrive(A); if(e){ n++; kinds[e]=1; if(last) twice++; } last=e; } s.served=2; s.evL=0; let early=0; for(let i=0;i<300;i++) if(M.arrive(A)) early++; s.served=20; s.cu={}; s.evS=0; s.evL=0; M.reset(); return {rate:n/3000, twice, early, kinds:Object.keys(kinds).sort()}`);
  chk('odds: about 1 in 7 arrivals (1/6 with no repeats), never twice in a row, none for the first three', odds.rate > 0.11 && odds.rate < 0.18 && odds.twice === 0 && odds.early === 0, odds);
  chk('without odd stock the rich customer does not come', !odds.kinds.includes('rich') && odds.kinds.length === 4, odds.kinds);
  await openShop();
  const ev = async (id) => { await I(`I.meta.force='${id}'; window.__snd.length=0;`); };
  const sheet = () => I(`const b=document.querySelector('#ti-bubble'); return {nm:b.querySelector('.nm').textContent, note:(b.querySelector('.ev')||{}).textContent||'', tags:[...document.querySelectorAll('#ti-side .ti-tag')].map(e=>e.textContent), snd:window.__snd.map(x=>x[0])}`);
  // (the first customer came in before an event was forced)
  await waitOrder(); await ev('critic'); await startMake(); await serve(); await next();
  // critic, ★5
  await T.waitFor(`!!document.querySelector('.ti-ban')`, 120000); await T.sleep(700); await shot('ev_banner');
  await waitOrder(); await T.waitFor('!window.__ice.rig.moving', 60000);
  let s = await sheet();
  chk('critic: banner, own sound, name and rule on the sheet, tag', /ひょうろんかの/.test(s.nm) && /2ばい/.test(s.note) && s.tags.includes('ひょうろんか') && s.snd.includes('ev_critic'), s);
  await shot('ev_critic_sheet');
  await startMake(); let r = await serve();
  chk('critic ★5: the price counts twice', r.lines['ひょうろんか ×2'] === r.lines['おだいきん'] && r.badges.includes('ひょうろんか'), r.lines);
  await shot('ev_critic_card'); await next();
  await waitOrder(); await startMake(); r = await serve(POOP);
  chk('critic ★1: fine of ¥100, total = sum of the lines = money change', r.stars === 1 && r.lines['ばっきん'] === -100 && r.gain === r.lines['ごうけい'] && r.gain === Object.keys(r.lines).reduce((n, k) => n + (k === 'ごうけい' ? 0 : r.lines[k]), 0), r);
  await shot('ev_critic_fine'); await ev('rush'); await next();
  // rush
  await waitOrder(); s = await sheet();
  chk('rush: own sound, rule on the sheet', /おおいそぎの/.test(s.nm) && /スピードチップ/.test(s.note) && s.snd.includes('ev_rush'), s);
  await startMake(); await T.waitFor(`[...document.querySelectorAll('#ti-side .ti-tag')].some(e=>/いそぎ \\d:\\d\\d/.test(e.textContent))`, 30000).then(() => chk('rush: countdown visible while making', true)).catch(() => chk('rush: countdown visible while making', false));
  const t1 = await I(`return [...document.querySelectorAll('#ti-side .ti-tag')].map(e=>e.textContent).join()`); await T.sleep(4000);
  const t2 = await I(`return [...document.querySelectorAll('#ti-side .ti-tag')].map(e=>e.textContent).join()`);
  chk('rush: the countdown runs', t1 !== t2, [t1, t2]);
  chk('while making only the event tag stays in the side column (day and combo tags step aside)', await I(`return [...document.querySelectorAll('#ti-side .ti-tag')].every(e=>(getComputedStyle(e).display!=='none')===e.classList.contains('ev'))`));
  await T.waitFor('!window.__ice.rig.moving', 60000); await shot('ev_rush_making');
  r = await serve();
  chk('rush in time: speed tip (¥10..150)', r.lines['スピードチップ'] >= 10 && r.lines['スピードチップ'] <= 150, r.lines);
  await next();
  await waitOrder(); await startMake(); await I(`window.__snd.length=0`);
  // let the clock run out (game time: the tag reaches じかんぎれ)
  await T.waitFor(`[...document.querySelectorAll('#ti-side .ti-tag')].some(e=>/じかんぎれ/.test(e.textContent))`, 400000).then(() => chk('rush: time runs out -> じかんぎれ', true)).catch(() => chk('rush: time runs out -> じかんぎれ', false));
  chk('rush: ticks in the last seconds', await I(`return window.__snd.filter(x=>x[0]==='tick').length>=5`));
  await shot('ev_rush_late');
  r = await serve();
  chk('rush too late: no speed tip, no penalty', r.stars === 5 && r.lines['スピードチップ'] === undefined && r.gain > 0, r.lines);
  await ev('dark'); await next();
  // power cut
  await waitOrder(); await T.sleep(1500);
  let L = await I(`return [I.G.hemi.intensity, I.G.sun.intensity, I.G.scene.environmentIntensity]`);
  s = await sheet();
  chk('power cut: lights scaled down, dark corners, own sound', L[0] < L0[0] * 0.5 && L[1] < L0[1] * 0.5 && L[2] < L0[2] * 0.5 && s.snd.includes('ev_dark') && /てあて/.test(s.note) && (await T.ev(`!!document.querySelector('#ti-shade.on')`)), [L0, L]);
  await T.waitFor('!window.__ice.rig.moving', 60000); await shot('ev_dark_sheet');
  await startMake(); await T.waitFor('!window.__ice.rig.moving', 60000); await shot('ev_dark_making');
  await I(`I.autoBuild({vessel:'cone',pieces:[{type:'scoop',a:'strawberry'}],toppings:[]}); I.goStation('top')`); await T.waitFor('!window.__ice.rig.moving', 60000); await shot('ev_dark_top');
  r = await serve();
  chk('power cut: allowance ¥100', r.lines['ていでん てあて'] === 100, r.lines);
  await ev('none'); await next(); await waitOrder();
  L = await I(`return [I.G.hemi.intensity, I.G.sun.intensity, I.G.scene.environmentIntensity]`);
  chk('power cut over: every light exactly as before', L.join() === L0.join(), [L0, L]);
  // power cut + leaving to the title in the middle
  await ev('dark'); await startMake(); await serve(); await next(); await waitOrder(); await T.sleep(800);
  await I(`I.toTitle()`); await T.sleep(300);
  L = await I(`return [I.G.hemi.intensity, I.G.sun.intensity, I.G.scene.environmentIntensity]`);
  chk('title during a power cut: lights back at once, tag and banner gone', L.join() === L0.join() && (await I(`return !document.querySelector('.ti-ban') && !document.querySelector('#ti-shade.on') && ![...document.querySelectorAll('#ti-side .ti-tag')].some(e=>/ていでん/.test(e.textContent))`)), [L0, L]);
  // a light somebody else changed while it was dark is left alone
  await ev('dark'); await openShop(); await waitOrder(); await T.sleep(1500);
  await I(`I.G.hemi.intensity=0.5;`); await I(`I.toTitle()`);
  L = await I(`const r=[I.G.hemi.intensity, I.G.sun.intensity]; I.G.hemi.intensity=${L0[0]}; return r`);
  chk('a light set by other code during the dark is not overwritten', L[0] === 0.5 && L[1] === L0[1], L);
  // rich: needs odd stock; pays x3 for something odd in it
  await I(`I.S.save.own.topping.ireba=1; I.S.save.own.base.wasabi=1;`);
  await ev('rich'); await openShop(); await waitOrder(); s = await sheet();
  chk('rich: own sound, rule on the sheet', /おかねもちの/.test(s.nm) && /3ばい/.test(s.note) && s.snd.includes('ev_rich'), s);
  await startMake();
  r = await serve({ vessel: 'cone', pieces: [{ type: 'scoop', a: 'wasabi' }], toppings: [] });
  chk('rich + something odd: price x3 (two more on top)', r.lines['おかねもち ×3'] === Math.min(1500, r.lines['おだいきん'] * 2) && r.lines['おだいきん'] > 0, r);
  await shot('ev_rich_card'); await next();
  await waitOrder(); await startMake(); r = await serve();
  chk('rich, nothing odd: ordinary price', r.lines['おかねもち ×3'] === undefined, r.lines);
  // passer-by
  const sv0 = await I(`return {served:I.S.save.served, money:I.S.save.money, c:(I.S.save.day||{c:0}).c}`);
  await ev('pass'); await next();
  await T.waitFor(`!!document.querySelector('.ti-ban')`, 120000);
  await T.waitFor(`window.__snd.some(x=>x[0]==='coinDrop')`, 120000).then(() => chk('passer-by: says something, drops a coin', true)).catch(() => chk('passer-by: says something, drops a coin', false));
  await shot('ev_pass');
  s = await I(`const b=document.querySelector('#ti-bubble'); return {nm:b.querySelector('.nm').textContent, go:!!b.querySelector('.go'), snd:window.__snd.map(x=>x[0]), gain:I.S.save.money-${sv0.money}, served:I.S.save.served-${sv0.served}, c:(I.S.save.day||{c:0}).c-${sv0.c}}`);
  chk('passer-by: no order sheet, ¥10..500, not counted as served', /とおりすがりの/.test(s.nm) && !s.go && s.snd.includes('ev_pass') && [10, 50, 100, 500].includes(s.gain) && s.served === 0 && s.c === 0, s);
  await ev('none');
  await T.waitFor(`!!document.querySelector('#ti-bubble:not(.ti-hide) .go button') && !/とおりすがり/.test(document.querySelector('#ti-bubble .nm').textContent)`, 150000).then(() => chk('after the passer-by the next customer comes and orders', true)).catch(() => chk('after the passer-by the next customer comes and orders', false));
  const evs = await I(`return {evS:I.S.save.evS, e:I.S.save.cu.kid.e, day:I.S.save.day.ev}`);
  chk('all five events are in the save (seen bits, the customer\'s page, the day\'s list)', (evs.evS & 31) === 31 && evs.e === 31 && evs.day.includes('pass') && evs.day.includes('rich'), evs); // (critic and rush were on the day before)
  // leaving mid-event (rush): nothing lingers
  await ev('rush'); await startMake(); await serve(); await next(); await waitOrder(); await startMake(); await T.sleep(1500);
  await I(`I.toTitle()`); await T.sleep(400);
  chk('title during a rush order: tag gone, no late callbacks', await I(`return ![...document.querySelectorAll('#ti-side .ti-tag')].some(e=>/いそぎ/.test(e.textContent)) && I.S.mode==='title'`));
  await ev('none'); await T.sleep(3000);
  chk('still on the title 3 s later, no customer', await I(`return I.S.mode==='title' && !I.cust`));
}

// =====================================================================================================================
if (parts.includes('soak')) {
  console.log('\n== soak: 20 customers, events on every other one, real odds for いつもの');
  await boot(null); await veteran(`I.unlockAll(); I.ST.stack.maxPieces=3; I.forceArch=''; I.meta.usual=0; I.S.save.money=300;`);
  const EVS = ['critic', 'rush', 'dark', 'rich', 'pass'], mem = [], seen = {}; let served = 0, usual = 0, peeked = 0, bad = 0;
  const memNow = () => I(`const m=I.G.renderer.info; return [m.memory.geometries, m.memory.textures, m.programs.length]`);
  await I(`I.meta.force='none'`); await openShop();
  for (let i = 0; served < 20; i++) {
    await waitOrder();
    const o = await I(`const o=I.S.order, r=I.metaApi.real(o); return {usual:!!o.usual, any:!r.pieces.length, arch:I.cust.arch.id, nm:I.cust.name}`);
    seen[o.arch] = 1;
    if (o.usual) { usual++; if (usual % 2 === 0) { await click('#ti-bubble .go button', 'おもいだす'); peeked++; await T.sleep(200); } }
    if (served === 3) { await I(`I.openZukan('cust')`); await T.waitFor(`[...document.querySelectorAll('#ti-modal .ti-cu img')].every(e=>e.getAttribute('src'))`, 240000).catch(() => console.log('   !! portraits not finished')); await click('#ti-modal .x'); }
    await startMake();
    const k = i % 7, r = await serve(k === 5 ? POOP : k === 6 || o.any ? { vessel: 'cup', pieces: [{ type: 'scoop', a: 'vanilla' }, { type: 'soft', a: 'matcha' }], toppings: ['cherry'] } : null);
    served++;
    const sum = Object.keys(r.lines).reduce((n, key) => n + (key === 'ごうけい' ? 0 : r.lines[key]), 0);
    if (r.lines['ごうけい'] !== sum || (sum >= 0 && r.gain !== sum)) { /* (a fine never takes more than there is) */ bad++; console.log('   !! card total / money mismatch', JSON.stringify(r.lines), r.gain); }
    if (served % 5 === 0) { mem.push(await memNow()); console.log(`   after ${served}: geometries/textures/programs ${mem[mem.length - 1].join(' / ')}  ${o.nm} ★${r.stars} ${Object.keys(r.lines).join(',')}`); }
    const e = i % 2 ? 'none' : EVS[(i >> 1) % 5]; // what happens with the next customer
    await I(`I.meta.force='${e}'; window.__snd=[];`);
    await next();
    if (e === 'pass') { await T.waitFor(`window.__snd.some(x=>x[0]==='coinDrop')`, 150000); await I(`I.meta.force='none'`); } // (the one after the passer-by orders again)
  }
  await waitOrder();
  const end = await I(`const s=I.S.save; return {evS:s.evS&31, met:Object.keys(s.cu).length, dayN:s.dayN, cbB:s.cbB, money:s.money, dg:s.dg.g, bytes:JSON.stringify(Object.assign({},s,{zukan:0})).length, cu:JSON.stringify(s.cu).length}`);
  chk('20 customers served in a row, card total always = money change', served === 20 && bad === 0, { kinds: Object.keys(seen).length, usual, peeked });
  chk('all five events came by, four receipts printed (day 5)', end.evS === 31 && end.dayN === 5, end);
  chk('no console errors during the soak', T.errs.length === 0, T.errs.slice(0, 3));
  const a = mem[1], b = mem[3];
  chk('geometries / textures / programs do not pile up between customer 10 and 20', b[0] - a[0] <= 60 && b[1] - a[1] <= 12 && b[2] - a[2] <= 6, mem);
  console.log(`   save without pictures: ${end.bytes} bytes, of which the customer book ${end.cu} bytes (${end.met} kinds met)`);
}

console.log(`\n${fails ? '!! ' + fails + ' FAIL' : 'all checks ok'}`);
await T.done();
process.exit(fails ? 1 : 0);
