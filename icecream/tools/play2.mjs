// Scenario 2: free mode, everything unlocked: visuals of pieces + topping / soft / butt / mix stations
import { open } from './lib.mjs';
const out = process.argv[2] || '.', only = process.argv[3] || 'all';
const T = await open({ dpr: 1 });
const innerH = await T.ev('innerHeight');
await T.ev(`(()=>{const I=window.__ice; I.S.save.tut=1; I.unlockAll(); I.S.save.money=5000;})()`);
await T.tapText('じゆうに つくる');
await T.sleep(1200);
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
const settle = async (ms = 1600) => { await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(Math.min(ms, 900)); };
// ---- tabbed trays: cards live in categories (.ti-cat tabs), always-needed actions are pinned in the fixed bar (.ti-pin)
const cardLabels = () => I(`return Array.from(document.querySelectorAll('.ti-tcards .ti-item span')).map(e=>e.textContent)`);
// pick a card (or pinned action) by its exact label, opening the category that holds it
const pickTray = async (label) => {
  const ok = await I(`const find=()=>Array.from(document.querySelectorAll('.ti-tcards .ti-item,.ti-pin')).find(e=>e.querySelector('span').textContent==='${label}');
    let b=find(); for(let i=0;i<6&&!b;i++){ const c=document.querySelectorAll('.ti-cat')[i]; if(!c) break; c.click(); b=find(); }
    if(!b) return false; if(b.classList.contains('ti-item')) b.scrollIntoView({inline:'center'}); b.click(); return true;`);
  if (!ok) console.log('!! tray item not found:', label);
  await T.sleep(250);
};
// sizes / reachability of what is on screen: tabs and pins >= 44 px and inside the screen without scrolling, cards finger-sized, labels not cut, badges not clipped
const trayAudit = async (tag) => {
  const r = await I(`const R=e=>e.getBoundingClientRect(), all=s=>Array.from(document.querySelectorAll(s)), row=document.querySelector('.ti-tcards'), rr=row?R(row):null, bad=[];
    for(const e of all('.ti-cat,.ti-pin,.ti-pager button')){ const r=R(e); if(r.width<43.5||r.height<43.5) bad.push('small '+e.textContent+' '+r.width+'x'+r.height); if(r.left<0||r.right>innerWidth+0.5) bad.push('off screen '+e.textContent); }
    for(const e of all('.ti-tcards .ti-item')){ const r=R(e); if(r.width<56||r.height<44) bad.push('small card '+e.textContent); const sp=e.querySelector('span'); if(sp.scrollHeight>sp.clientHeight+1||sp.scrollWidth>sp.clientWidth+1) bad.push('label cut '+sp.textContent); const b=e.querySelector('b'); if(b&&R(b).top<rr.top-0.5) bad.push('badge clipped '+b.textContent); if(r.top<rr.top-0.5) bad.push('card clipped '+sp.textContent); }
    return {bad, tray:Math.round(R(document.querySelector('#ti-tray')).height), uiBottom:I.G.uiBottom, bottom:document.querySelector('#ti-bottom').offsetHeight, free:innerHeight-I.G.uiTop-I.G.uiBottom};`);
  if (r.bad.length) console.log('!! tray audit', tag, r.bad.join(' | '));
  if (r.uiBottom !== r.bottom) console.log('!! uiBottom not updated', tag, r.uiBottom, r.bottom);
  console.log('tray ok:', tag, JSON.stringify(r));
};
if (only === 'all' || only === 'top') {
  await I(`I.autoBuild({vessel:'waffle',pieces:[{type:'scoop',a:'strawberry'},{type:'scoop',a:'choco',b:'mint',ratio:1,mix:0}],toppings:[]}); I.goStation('top');`);
  await settle(2500); await T.shot(out + '/p2_top0.png');
  // every category tab (real taps): its cards, the pinned まわす, sizes; the last used card of a category is lit again when coming back
  let total = 0;
  for (const cat of ['ふる', 'のせる', 'さす', 'かける']) {
    await T.tapText(cat, '.ti-cat'); await T.sleep(250);
    const names = await cardLabels(); total += names.length; console.log('tray [' + cat + ']', names.join(','));
    if ((await I(`return document.querySelector('.ti-cat.on').textContent`)) !== cat) console.log('!! category not opened:', cat);
    await I(`document.querySelector('.ti-tcards .ti-item:last-child').click()`); await T.sleep(150);
    await I(`document.querySelector('.ti-tcards').scrollLeft=1e5`); await trayAudit('top ' + cat);
    if (cat === 'のせる') await T.shot(out + '/p2_top_cat.png');
  }
  if (total !== (await I(`return I.S.save.own.topping?Object.keys(I.S.save.own.topping).length:0`))) console.log('!! topping cards missing from the tabs:', total);
  await T.tapText('ふる', '.ti-cat'); await T.sleep(200);
  console.log('selection after coming back to ふる:', await I(`return I.ST.topSel+' / lit: '+((document.querySelector('.ti-tcards .ti-item.sel span')||{}).textContent)`));
  const r0 = await I(`return I.ST.stack.sway.rotation.y`); await T.tapText('まわす', '.ti-pin'); await T.sleep(1200);
  if (!((await I(`return I.ST.stack.sway.rotation.y`)) > r0 + 1)) console.log('!! まわす did not turn the ice');
  const [sx, sy] = await T.scr(`I.ST.stack.top.group`);
  console.log('top piece at', sx, sy);
  await pickTray('さくらんぼ'); await T.drag([[sx, sy - 120], [sx, sy - 30]], { holdMs: 200 }); await T.sleep(500);
  await pickTray('カラースプレー'); await T.drag([[sx - 30, sy - 40], [sx + 30, sy - 50], [sx - 30, sy - 40], [sx + 30, sy - 50], [sx - 30, sy - 40], [sx + 30, sy - 50], [sx - 20, sy - 40], [sx + 30, sy - 50]], { ms: 12, step: 10, keep: true });
  await T.shot(out + '/p2_sprinkling.png'); await T.touch('touchEnd', 0, 0); await T.sleep(900);
  await pickTray('チョコソース'); await T.drag([[sx - 30, sy - 30], [sx + 30, sy - 30], [sx - 20, sy - 20], [sx + 20, sy - 40]], { ms: 30, step: 4, keep: true });
  await T.shot(out + '/p2_pouring.png'); await T.touch('touchEnd', 0, 0); await T.sleep(900);
  await pickTray('ウエハース'); await T.drag([[sx + 40, sy - 100], [sx + 22, sy - 12]], { holdMs: 200 }); await T.sleep(700);
  await T.shot(out + '/p2_top1.png');
  console.log('toppings', JSON.stringify(await I(`return I.ST.stack.result().toppings`)));
}
if (only === 'all' || only === 'soft') {
  await I(`I.ST.stack.clear(); I.ST.stack.setVessel('cone'); I.goStation('soft');`);
  await settle(2500); await T.shot(out + '/p2_soft0.png');
  await trayAudit('soft'); // the lit card and its badge (ひだり) must not be clipped
  const [nx, ny] = await T.scr(`I.shop.soft.nozzleWorld(I.ST.softSel,new I.THREE.Vector3())`);
  console.log('nozzle', nx, ny);
  // ideal: 4.3 turns over 3.3 s => ~0.41 rad per 0.05 s frame
  await T.spin(nx, ny + 60, 45, 0.41, `window.__ice.ST.stack.pieces.length&&window.__ice.ST.stack.pieces[0].t>0.5`);
  await I(`I.ST.softSel=1; I.shop.soft.sel=1;`);
  const [mx, my] = await T.scr(`I.shop.soft.nozzleWorld(1,new I.THREE.Vector3())`);
  await I(`I.ST.stack.clear(); I.ST.stack.setVessel('waffle'); I.goStation('soft',{});`); await T.sleep(600);
  const pr = T.spin(mx, my + 60, 45, 0.41, `window.__ice.ST.stack.pieces.length&&window.__ice.ST.stack.pieces[0].t>0.97`);
  await T.sleep(2500); await T.shot(out + '/p2_soft1.png'); await pr;
  await settle(1500); await T.shot(out + '/p2_soft2.png');
  console.log('soft result', JSON.stringify(await I(`return I.ST.stack.result()`)), 'q', await I(`return I.ST.stack.stats.swirlQ`));
  { const u = await I(`return {st:I.S.station,hint:document.querySelector('#ti-hint').textContent}`); T.chk('soft finished: stays at the machine', u.st === 'soft', JSON.stringify(u)); }
  // the winding is read from the finger's path, not from a centre: circle well away from the nozzle, with small and
  // big radii and with sparse pointer events (one move every 4th frame) — each must still wind a proper swirl
  const q = {};
  for (const [name, dx, dy, r, w, every] of [['centre', 0, 60, 45, 0.41, 1], ['off', 120, 180, 45, 0.41, 1], ['offSmall', -110, 200, 16, 0.6, 1], ['offBig', 40, 260, 105, 0.33, 1], ['offSparse', 120, 180, 50, 0.41, 4]]) {
    await I(`I.ST.softSel=0; I.shop.soft.sel=0; I.ST.stack.clear(); I.ST.stack.setVessel('cone'); I.goStation('soft',{});`); await T.sleep(500);
    const [ax, ay] = await T.scr(`I.shop.soft.nozzleWorld(0,new I.THREE.Vector3())`);
    await T.spin(ax + dx, ay + dy, r, w, `window.__ice.ST.stack.pieces.length&&window.__ice.ST.stack.pieces[0].t>0.97`, 900, every);
    await T.sleep(400);
    const res = await I(`const p=I.ST.stack.pieces[0]; return p?{turns:+(p.phiAbs/6.2832).toFixed(2),ideal:+(p.K.turns*p.t).toFixed(2),q:+p.quality().toFixed(2)}:null`);
    q[name] = res; T.chk('swirl ' + name + ' winds (q>=0.75, turns within 25% of ideal)', !!res && res.q >= 0.75 && Math.abs(res.turns / res.ideal - 1) < 0.25, JSON.stringify(res));
    if (name === 'off' || name === 'offSparse') { await settle(1200); await T.shot(out + '/p2_soft_' + name + '.png'); }
  }
  // a straight back-and-forth wiggle is not a circle: it must stay a limp rod
  { await I(`I.ST.stack.clear(); I.ST.stack.setVessel('cone'); I.goStation('soft',{});`); await T.sleep(500);
    const [ax, ay] = await T.scr(`I.shop.soft.nozzleWorld(0,new I.THREE.Vector3())`);
    await T.page.evaluate(([cx, cy]) => new Promise((res) => {
      const cv = document.querySelector('#ti-canvas canvas'); let a = 0, n = 0;
      const ev = (type) => cv.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: cx + Math.sin(a) * 60, clientY: cy + Math.sin(a * 2.3) * 1.5, bubbles: true, cancelable: true, isPrimary: true }));
      ev('pointerdown');
      const tick = () => { a += 0.5; n++; ev('pointermove'); const p = window.__ice.ST.stack.pieces[0]; if (n > 900 || (p && p.t > 0.97)) { ev('pointerup'); res(n); } else requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), [ax, ay + 120]);
    await T.sleep(400);
    const res = await I(`const p=I.ST.stack.pieces[0]; return p?{turns:+(p.phiAbs/6.2832).toFixed(2),q:+p.quality().toFixed(2)}:null`);
    T.chk('straight wiggle does not wind', !!res && res.turns < 0.6 && res.q < 0.3, JSON.stringify(res)); }
}
if (only === 'all' || only === 'butt') {
  await I(`I.ST.stack.clear(); I.ST.stack.setVessel('cup'); I.goStation('butt');`);
  await settle(2800); await T.shot(out + '/p2_butt0.png');
  const [nx, ny] = await T.scr(`I.shop.butt.nozzleWorld(new I.THREE.Vector3())`);
  console.log('butt nozzle', nx, ny);
  // circled well to the side of the nozzle, with a move only every 3rd frame: the coil must still wind
  const pr = T.spin(nx - 110, ny + 150, 45, 0.3, `window.__ice.ST.stack.pieces.length&&window.__ice.ST.stack.pieces[0].t>0.92`, 900, 3);
  await T.sleep(1500); await T.shot(out + '/p2_butt_charge.png');
  await T.waitFor(`window.__ice.ST.stack.pieces.length>0&&window.__ice.ST.stack.pieces[0].t>0.4`, 30000).catch(() => console.log('!! no poop piece'));
  await T.shot(out + '/p2_butt1.png'); await pr;
  await settle(1500); await T.shot(out + '/p2_butt2.png');
  console.log('butt result', JSON.stringify(await I(`return I.ST.stack.result()`)));
  { const res = await I(`const p=I.ST.stack.pieces[0]; return p?{st:I.S.station,turns:+(p.phiAbs/6.2832).toFixed(2),ideal:+(p.K.turns*p.t).toFixed(2),q:+p.quality().toFixed(2)}:null`);
    T.chk('butt coil off-centre + sparse winds, stays at the machine', !!res && res.q >= 0.75 && res.st === 'butt', JSON.stringify(res)); }
  await I(`I.goStation('top')`); await settle(2500); await T.shot(out + '/p2_butt3.png');
}
if (only === 'all' || only === 'mix') {
  await I(`I.ST.stack.clear(); I.ST.stack.setVessel('cup'); I.goStation('scoop');`);
  await settle(2200);
  for (const base of ['strawberry', 'matcha']) {
    await T.waitFor(`window.__ice.S.station==='scoop'&&!window.__ice.rig.moving`, 20000); await T.sleep(600);
    const pg = await I(`const t=I.shop.tubs.find(t=>t.userData.base==='${base}'); return t?t.visible:null`);
    if (!pg) { console.log('tub not on page', base); }
    const [x, y] = await T.scr(`I.shop.tubs.find(t=>t.visible&&t.userData.base==='${base}').userData.surf`);
    await T.drag(T.circle(x, y, 16, 8, 24), { until: `window.__ice.S.station==='work'`, step: 6 });
    await T.sleep(1500);
    const [px, py] = await T.scr(`I.shop.PLATE`);
    if (base === 'strawberry') await T.shot(out + '/p2_mix_carry.png');
    const n0 = await I(`return I.ST.plate.n`);
    await T.drag([[px, py - 200], [px, py - 160]], { holdMs: 900 });
    await T.waitFor(`window.__ice.ST.plate.n>${n0}`, 20000).catch(() => console.log('!! ball did not reach the plate'));
    // free mode: no automatic return to the tubs; the hint talks about the plate and the player picks the next tab
    await T.sleep(2500);
    { const u = await I(`return {st:I.S.station,hint:document.querySelector('#ti-hint').textContent,nudge:Array.from(document.querySelectorAll('.ti-tab')).filter(e=>e.style.animation).map(e=>e.textContent).join(',')}`);
      T.chk('on the plate: stays, points at まぜる', u.st === 'work' && /まぜ/.test(u.hint) && u.nudge === 'まぜる', JSON.stringify(u)); }
    if (base === 'strawberry') await T.tapText('すくう');
  }
  console.log('plate n', await I(`return I.ST.plate.n`), await I(`return I.ST.plate.bases`));
  // first visit: the demonstration comes up once (4 steps), then never again
  await I(`I.goStation('mix')`); await settle(2500);
  if (!(await I(`return !!document.querySelector('#ti-mt')`))) console.log('!! mix demonstration did not open on the first visit');
  for (let i = 1; i <= 4; i++) {
    await T.sleep(700); await T.shot(out + '/p2_mixtut' + i + '.png');
    const bs = await I(`return Array.from(document.querySelectorAll('#ti-mt button')).map(b=>{const r=b.getBoundingClientRect();return [b.textContent,Math.round(r.width),Math.round(r.height),Math.round(innerHeight-r.bottom)]})`);
    if (bs.length !== 2 || bs.some((b) => b[1] < 44 || b[2] < 44 || b[3] > innerH * 0.2)) console.log('!! demonstration buttons', JSON.stringify(bs));
    await T.tapText(i < 4 ? 'つぎへ' : 'やってみる', '#ti-mt button'); await T.sleep(250);
  }
  console.log('mix demonstration: closed', await I(`return !document.querySelector('#ti-mt')`), 'seen flag', await I(`return I.S.save.tutMix`));
  await I(`I.goStation('top'); I.goStation('mix')`); await settle(2500);
  if (await I(`return !!document.querySelector('#ti-mt')`)) console.log('!! mix demonstration shown a second time');
  await T.shot(out + '/p2_mix0.png');
  for (const cat of ['リボン', 'ぐざい']) {
    await T.tapText(cat, '.ti-cat'); await T.sleep(250); console.log('mix tray [' + cat + ']', (await cardLabels()).join(','));
    await I(`document.querySelector('.ti-tcards').scrollLeft=1e5`); await trayAudit('mix ' + cat); // tools + すてる stay put while the cards scroll
  }
  console.log('mix pins', (await I(`return Array.from(document.querySelectorAll('.ti-pin span')).map(e=>e.textContent)`)).join(','));
  const [px, py] = await T.scr(`I.shop.PLATE`);
  await T.drag(T.circle(px, py - 5, 34, 3, 24), { ms: 14, step: 8, keep: true }); await T.shot(out + '/p2_mix1.png'); await T.touch('touchEnd', 0, 0);
  const tray = pickTray;
  await tray('チョコチップ'); await T.sleep(1500);
  console.log('mix-in badge', await I(`return (document.querySelector('.ti-tcards .ti-item b')||{}).textContent`));
  await tray('チョコ'); console.log('tool', await I(`return I.ST.tool+' '+I.ST.ribbonSel+' cat '+I.ST.mixCat`)); await T.drag([[px - 40, py - 20], [px + 40, py - 10], [px - 30, py + 5], [px + 35, py + 15]], { ms: 20, step: 6 });
  await T.sleep(600); await T.shot(out + '/p2_mix2.png');
  await tray('すくう'); await T.drag(T.circle(px, py, 28, 8, 24), { until: `window.__ice.S.station==='work'`, step: 6 });
  await T.sleep(1500);
  const [sx, sy] = await T.scr(`I.ST.stack.root`);
  await T.drag([[sx + 40, sy - 200], [sx, sy - 170]], { holdMs: 900 });
  await T.waitFor(`window.__ice.ST.stack.pieces.length>=1`, 15000).catch(() => console.log('!! mixed scoop did not land'));
  await T.sleep(2500);
  { const u = await I(`return {st:I.S.station,hint:document.querySelector('#ti-hint').textContent}`); T.chk('mixed scoop landed: stays on the result (not back at the plate)', u.st === 'work' && !/プレート/.test(u.hint), JSON.stringify(u)); }
  await I(`I.goStation('top')`); await settle(2500); await T.shot(out + '/p2_mix3.png');
  console.log('mix result', JSON.stringify(await I(`return I.ST.stack.result()`)));
  // すてる is pinned: reachable with one tap whatever the cards are scrolled to
  await I(`I.goStation('mix')`); await settle(2500); await I(`document.querySelector('.ti-tcards').scrollLeft=1e5`);
  const left = await I(`return I.ST.plate.n`); await T.tapText('すてる', '.ti-pin'); await T.sleep(300);
  console.log('すてる: plate', left, '->', await I(`return I.ST.plate.n`)); if ((await I(`return I.ST.plate.n`)) !== 0) console.log('!! すてる did not clear the plate');
  await I(`I.goStation('top')`); await settle(2500);
}
if (only === 'all' || only === 'serve') {
  await T.tapText('できた！'); await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 60000); await T.sleep(2000); await T.shot(out + '/p2_free_result.png');
}
await T.done();
