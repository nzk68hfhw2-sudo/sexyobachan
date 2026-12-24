// Scenario "toys": the sound book, the gags of the machine in the back (stroke / rapid taps / gauge zones and what
// they do to the piece, the score and the customers' lines), the shop decoration, and an old save without these fields.
//   node tools/build.mjs --dev && node tools/play_toys.mjs <outDir> [snd|butt|deco|save|all|pics] [--shots]
// Every check prints "ok" or "!! FAIL"; the exit code is the number of failed checks (0 = all fine).
// --shots also takes the dpr-2 pictures (machine gauge in every zone; every decoration set on the title / order /
// making screens): slow under software GL. `pics --shots` takes only those.
import { open } from './lib.mjs';
const out = process.argv[2] || '.', only = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : 'all', shots = process.argv.includes('--shots');
const want = (k) => only === 'all' || only === k;
let fails = 0, T = null, I = null;
const chk = (name, ok, detail = '') => { if (!ok) fails++; return T.chk(name, !!ok, typeof detail === 'string' ? detail : JSON.stringify(detail)); };
async function boot(o = {}) {
  T = await open(Object.assign({ w: 414, h: 896, dpr: 1 }, o));
  I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
  return T;
}
const settle = async (ms = 600) => { await T.waitFor('!window.__ice.rig.moving', 90000); await T.sleep(ms); };
const reload = async () => { await T.sleep(700); await T.page.reload(); await T.page.waitForFunction('window.__iceReady === true', null, { timeout: 60000 }); await T.waitFor('window.__ice.G.frame >= 2', 30000); };
const click = (sel, text) => T.ev(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify('#ti-root ' + sel)})].find(e=>${text ? `e.textContent.includes(${JSON.stringify(text)})` : 'true'}); if(!e) throw new Error('not found ${sel} ${text || ''}'); e.click();})()`);
const toast = () => T.ev(`document.querySelector('#ti-toast').textContent`);
const hint = () => T.ev(`document.querySelector('#ti-hint').textContent`);
const freeMode = async () => { await I(`I.S.save.tut=1; I.S.save.swirlTip=1; I.S.save.tutMix=1; I.G.lockQuality=true;`); await T.tapText('じゆうに つくる'); await T.waitFor(`window.__ice.S.station==='vessel'`, 30000); };

// =====================================================================================================================
if (want('snd')) {
  console.log('\n---- sound book ----');
  await boot();
  await I(`I.S.save.tut=1; const s=I.sfx, log=window.__log=[]; const p=s.play, l=s.loop, v=s.voice; s.play=function(n,o){log.push('p:'+n); return p.call(s,n,o)}; s.loop=function(n,o){log.push('l:'+n); return l.call(s,n,o)}; s.voice=function(pr,k,o){log.push('v:'+k); return v.call(s,pr,k,o)};`);
  const names = await I(`return I.sfx.names()`);
  chk('sound tables are listed (one-shots / loops)', names.play.length >= 55 && names.loop.length >= 8, names.play.length + ' / ' + names.loop.length);
  chk('nothing heard on a new save', (await I(`return Object.keys(I.S.save.snd).length`)) === 0);
  await T.tapText('ずかん'); await T.sleep(500);
  chk('heard from inside the play path: tap + open', await I(`return !!(I.S.save.snd.tap && I.S.save.snd.open)`), await I(`return JSON.stringify(I.S.save.snd)`));
  await click('#ti-modal .ti-chip', 'おと'); await T.sleep(300);
  const info = () => I(`const rows=[...document.querySelectorAll('#ti-modal .ti-sr')]; const note=document.querySelector('#ti-modal .ti-note').textContent; const m=note.match(/(\\d+)\\s*\\/\\s*(\\d+)/);
    return {n:rows.length, un:rows.filter(r=>r.classList.contains('un')).length, got:+m[1], all:+m[2], minH:Math.min(...rows.map(r=>r.getBoundingClientRect().height)), minW:Math.min(...rows.map(r=>r.getBoundingClientRect().width)), fallback:rows.filter(r=>r.textContent.includes('あたらしい おと')).length + [...document.querySelectorAll('#ti-modal .ti-sg')].filter(e=>e.textContent.includes('そのた')).length, note}`);
  let a = await info();
  chk('one row per sound of the tables + 28 customer voices', a.n === names.play.length + names.loop.length + 28 && a.all === a.n, a);
  chk('every sound of the tables has a label (no fallback needed today)', a.fallback === 0, a.fallback);
  chk('counter shows heard / all, the rest is ？？？', a.got === a.n - a.un && a.got >= 3 && a.un > 60, a.note);
  chk('rows are at least 44 px', a.minH >= 44 && a.minW >= 44, a.minH + ' x ' + a.minW);
  chk('unheard row: ？？？ with a group hint', await I(`const r=document.querySelector('#ti-modal .ti-sr[data-s=scoopDone]'); return r.classList.contains('un') && r.textContent.includes('？？？') && r.querySelector('small').textContent.length>4`));
  await T.shot(out + '/toys_snd_new.png');
  // an unheard one cannot be played from the list
  await I(`window.__log.length=0; document.querySelector('#ti-modal .ti-sr[data-s=scoopDone]').click()`);
  chk('unheard row does not play its sound', await I(`return !window.__log.includes('p:scoopDone') && !I.S.save.snd.scoopDone`), await I(`return window.__log.join()`));
  // heard in play -> appears
  await I(`I.sfx.play('scoopDone'); I.sfx.loop('softHum',{v:0.3}).stop(0.01); I.sfx.voice(I.CUSTOMERS[0].voice,'talk',{});`);
  await click('#ti-modal .ti-chip', 'おと'); await T.sleep(200);
  chk('heard -> listed with its name (one-shot, loop, voice)', await I(`const t=(s)=>document.querySelector('#ti-modal .ti-sr[data-s="'+s+'"]'); return !t('scoopDone').classList.contains('un') && t('scoopDone').textContent.includes('すくえた') && !t('softHum').classList.contains('un') && !t('v:kid').classList.contains('un') && t('v:kid').textContent.includes(I.CUSTOMERS[0].name)`));
  await I(`window.__log.length=0; document.querySelector('#ti-modal .ti-sr[data-s=scoopDone]').click()`);
  chk('tap a heard row: plays it, the row pulses', await I(`const r=document.querySelector('#ti-modal .ti-sr[data-s=scoopDone]'); return window.__log.includes('p:scoopDone') && r.classList.contains('on') && getComputedStyle(r).animationName==='ti-snd'`), await I(`return window.__log.join()`));
  await I(`window.__log.length=0; document.querySelector('#ti-modal .ti-sr[data-s="v:kid"]').click()`);
  chk('tap a voice row: the customer speaks', await I(`return window.__log.some(x=>x[0]==='v')`), await I(`return window.__log.join()`));
  await T.sleep(1200);
  const loops0 = await I(`return I.sfx._debug.state().loops`);
  await I(`window.__log.length=0; document.querySelector('#ti-modal .ti-sr[data-s=softHum]').click()`); await T.sleep(250);
  const loops1 = await I(`return I.sfx._debug.state().loops`);
  await T.sleep(2100);
  const loops2 = await I(`return I.sfx._debug.state().loops`);
  chk('loop preview starts and stops by itself', loops0 === 0 && loops1 === 1 && loops2 === 0, [loops0, loops1, loops2, await I(`return window.__log.join()`)]);
  // a shower sound (tiny hits) is played several times
  await I(`I.sfx.play('sprinkleHit'); `); await click('#ti-modal .ti-chip', 'おと'); await T.sleep(200);
  await I(`window.__log.length=0; document.querySelector('#ti-modal .ti-sr[data-s=sprinkleHit]').click()`); await T.sleep(1200);
  chk('tiny sounds come as a shower', (await I(`return window.__log.filter(x=>x==='p:sprinkleHit').length`)) >= 8);
  // a sound nobody wrote a label for (added later by someone else)
  await I(`const s=I.sfx, n=window.__names=s.names; s.names=()=>{const r=n(); r.play=r.play.concat(['zzNewSound']); return r;}; I.S.save.snd.zzNewSound=1;`);
  await click('#ti-modal .ti-chip', 'おと'); await T.sleep(200);
  const b = await info();
  chk('unknown sound name: listed with a fallback label, counted, playable without error', b.n === a.n + 1 && b.all === a.all + 1 && await I(`const r=document.querySelector('#ti-modal .ti-sr[data-s=zzNewSound]'); r.click(); return r.textContent.includes('あたらしい おと') && r.classList.contains('on')`), b.n);
  await I(`I.sfx.names=window.__names; delete I.S.save.snd.zzNewSound;`); await click('#ti-modal .ti-chip', 'おと'); await T.sleep(200);
  // the list scrolls to its end
  chk('the list scrolls', await I(`const pb=document.querySelector('#ti-modal .ti-pbody'); pb.scrollTop=1e6; const rows=pb.querySelectorAll('.ti-sr'), last=rows[rows.length-1].getBoundingClientRect(), c=pb.getBoundingClientRect(); return pb.scrollHeight>pb.clientHeight*1.5 && last.bottom<=c.bottom+1 && last.top>=c.top`));
  await T.shot(out + '/toys_snd_end.png');
  await reload();
  chk('heard set survives a reload (written by the usual debounced save)', await I(`return I.S.save.snd.scoopDone===1 && I.S.save.snd['v:kid']===1 && I.S.save.snd.softHum===1 && !I.S.save.snd.zzNewSound`), await I(`return Object.keys(I.S.save.snd).join()`));
  await T.done();

  // everything heard: title + reward, once
  await boot();
  await I(`I.S.save.tut=1;`);
  const L = await I(`return I.sfx.names()`);
  await I(`for(const n of ${JSON.stringify(L.play.concat(L.loop))}) I.S.save.snd[n]=1; for(const c of I.CUSTOMERS) I.S.save.snd['v:'+c.id]=1; delete I.S.save.snd.gold;`);
  await T.tapText('ずかん'); await T.sleep(400); await click('#ti-modal .ti-chip', 'おと'); await T.sleep(300);
  let c = await info();
  chk('one missing: no reward yet', c.got === c.all - 1 && (await I(`return I.S.save.money`)) === 0 && !(await I(`return I.S.save.sndR`)), c.note);
  await I(`I.sfx.play('gold')`); await click('#ti-modal .ti-chip', 'おと'); await T.sleep(300);
  c = await info();
  chk('100 %: counter full, title line, reward paid', c.got === c.all && c.note.includes('おとの はかせ') && (await I(`return I.S.save.money`)) === 500 && (await I(`return I.S.save.sndR`)) === 1, c.note);
  await T.shot(out + '/toys_snd_full.png');
  await click('#ti-modal .ti-chip', 'さくひん'); await click('#ti-modal .ti-chip', 'おと'); await T.sleep(300);
  chk('reward is paid once', (await I(`return I.S.save.money`)) === 500);
  const writes = await I(`let n=0; const o=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){ if(k==='tanoshii_ice_v1') n++; return o.call(this,k,v); }; delete I.S.save.snd.tap; delete I.S.save.snd.tab; for(let i=0;i<40;i++){ I.sfx.play('tap'); I.sfx.play('tab'); } return new Promise(r=>setTimeout(()=>{ Storage.prototype.setItem=o; r(n); },900));`);
  chk('80 sounds in a row cost one (debounced) save, not 80', writes === 1 && await I(`return !!(I.S.save.snd.tap&&I.S.save.snd.tab)`), writes);
  await reload();
  chk('reward flag + money survive a reload', await I(`return I.S.save.snd.gold===1 && I.S.save.sndR===1 && I.S.save.money===500`));
  await T.done();
  // the panel at the small size
  await boot({ w: 375, h: 667, dpr: 2 });
  await I(`I.S.save.tut=1; for(const n of ['tap','open','scoopDone','softFlow','buttPuff','buttGiggle','doorbell','register','place','pour','ribbon','lever','popcandy']) I.S.save.snd[n]=1; for(const c of I.CUSTOMERS.slice(0,9)) I.S.save.snd['v:'+c.id]=1;`);
  await T.tapText('ずかん'); await T.sleep(400); await click('#ti-modal .ti-chip', 'おと'); await T.sleep(400);
  const s = await I(`const rows=[...document.querySelectorAll('#ti-modal .ti-sr')], p=document.querySelector('#ti-modal .ti-pbody').getBoundingClientRect(); return {minH:Math.min(...rows.map(r=>r.getBoundingClientRect().height)), over:rows.filter(r=>{const b=r.getBoundingClientRect(); return b.left<p.left-0.5||b.right>p.right+0.5 || r.scrollWidth>r.clientWidth+1}).length}`);
  chk('375x667: rows >= 44 px, nothing wider than the panel', s.minH >= 44 && s.over === 0, s);
  await T.shot(out + '/toys_snd_375.png');
  await I(`document.querySelector('#ti-modal .ti-pbody').scrollTop=900`); await T.sleep(200); await T.shot(out + '/toys_snd_375b.png');
  await T.done();
  await boot({ dpr: 2 });
  await I(`I.S.save.tut=1; for(const n of I.sfx.names().play.slice(0,50)) I.S.save.snd[n]=1; for(const n of ['softFlow','buttFlow','pour']) I.S.save.snd[n]=1; for(const c of I.CUSTOMERS.slice(0,12)) I.S.save.snd['v:'+c.id]=1;`);
  await T.tapText('ずかん'); await T.sleep(400); await click('#ti-modal .ti-chip', 'おと'); await T.sleep(400);
  await I(`document.querySelector('#ti-modal .ti-sr[data-s=land]').click()`); await T.sleep(120);
  await T.shot(out + '/toys_snd_414.png');
  await I(`document.querySelector('#ti-modal .ti-pbody').scrollTop=1250`); await T.sleep(200); await T.shot(out + '/toys_snd_414b.png');
  await T.done();
}

// =====================================================================================================================
// press at (x,y) and keep still until the gauge shows `charge` (or it comes out by itself), then circle until `untilJs`
const holdSpin = (x, y, r, w, charge, untilJs, maxFrames = 1500) => T.page.evaluate(([x, y, r, w, charge, untilJs, maxFrames]) => new Promise((res) => {
  const cv = document.querySelector('#ti-canvas canvas'), h = window.__ice.input.handler; let a = 0, n = 0, go = false, c0 = -1, seen = [];
  const ev = (type, px, py) => cv.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: px, clientY: py, bubbles: true, cancelable: true, isPrimary: true }));
  ev('pointerdown', x + r, y);
  const tick = () => {
    n++; const f = h.f;
    if (f && f.phase === 'charge' && !seen.includes(f.zone)) seen.push(f.zone);
    if (!go && (!f || f.phase !== 'charge' || f.charge >= charge)) { go = true; c0 = f ? f.charge : -1; }
    if (go) { a += w; ev('pointermove', x + Math.cos(a) * r, y + Math.sin(a) * r); }
    if (n >= maxFrames || (go && (0, eval)(untilJs))) { ev('pointerup', x + Math.cos(a) * r, y + Math.sin(a) * r); res({ frames: n, c0, seen }); } else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}), [x, y, r, w, charge, untilJs, maxFrames]);

// a finger going to and fro between (x-w,y) and (x+w,y), `px` per frame, until `untilJs` or `maxFrames`
// (frame-synchronous like T.spin: CDP touches take seconds each under software GL, far slower than a hand)
const rub = (x, y, w, px, untilJs, maxFrames = 600) => T.page.evaluate(([x, y, w, px, untilJs, maxFrames]) => new Promise((res) => {
  const cv = document.querySelector('#ti-canvas canvas'); let u = 0, n = 0;
  const at = () => { const t = u % (4 * w), d = t < 2 * w ? t - w : 3 * w - t; return [x + d, y + Math.sin(u / 37) * 12]; };
  const ev = (type) => { const [cx, cy] = at(); cv.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: cx, clientY: cy, bubbles: true, cancelable: true, isPrimary: true })); };
  ev('pointerdown');
  const tick = () => { u += px; n++; ev('pointermove'); if (n >= maxFrames || (untilJs && (0, eval)(untilJs))) { ev('pointerup'); res(n); } else requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), [x, y, w, px, untilJs, maxFrames]);
// n quick taps at (x,y): down, 2 frames, up, `gap` frames
const taps = (x, y, n, gap = 5) => T.page.evaluate(([x, y, n, gap]) => new Promise((res) => {
  const cv = document.querySelector('#ti-canvas canvas'); let f = 0, k = 0;
  const ev = (type) => cv.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: true }));
  const tick = () => { const p = f % (gap + 2); if (p === 0) ev('pointerdown'); if (p === 2) { ev('pointerup'); if (++k >= n) return res(k); } f++; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), [x, y, n, gap]);

if (want('butt')) {
  console.log('\n---- the machine in the back ----');
  await boot();
  await freeMode();
  await I(`I.ST.stack.clear(); I.ST.stack.setVessel('cup'); I.goStation('butt');`);
  await settle(300);
  await T.waitFor(`document.querySelector('#ti-toast').textContent.includes('なでたり')`, 30000).catch(() => {});
  chk('first visit: one short hint, remembered', (await toast()).includes('なでたり') && (await I(`return I.S.save.buttTip`)) === 1 && (await hint()).includes('メーター'), [await toast(), await hint()]);
  const base = await I(`const b=I.shop.butt; return {needle:b.needle.rotation.z, tick:b.state.tick}`);
  // ---- left alone: it twitches by itself, and the renderer goes back to its idle rate
  await T.waitFor(`window.__ice.S.save.snd.buttIdle===1`, 120000).catch(() => {});
  chk('idle twitch (motion + its own sound)', await I(`return I.S.save.snd.buttIdle===1`));
  await T.sleep(2500);
  chk('the twitch does not keep the renderer awake', await I(`return I.G.wakeT<=0`), await I(`return I.G.wakeT`));
  const [bx, by] = await T.scr(`I.shop.butt.butt`);
  console.log('butt on screen', Math.round(bx), Math.round(by));
  // ---- a real (CDP) touch on it: it wobbles
  await I(`delete I.S.save.snd.buttJiggle`); await T.tap(bx + 40, by); 
  chk('touch (real touch event): it wobbles with its sound', await I(`return I.S.save.snd.buttJiggle===1 && !I.input.handler.f`));
  await T.sleep(1200);
  // ---- stroke: giggle, sway, the gauge creeps up
  await rub(bx, by + 10, 80, 9, '', 40);
  const s1 = await I(`const b=I.shop.butt, s=b.state; return {tick:s.tick, mad:s.mad, needle:b.needle.rotation.z, gig:!!I.S.save.snd.buttGiggle}`);
  chk('stroke: giggles, gauge creeps up, not taken for a tap', s1.tick > 0.1 && s1.gig && s1.mad === 0 && s1.needle < base.needle - 0.05, s1);
  // ---- overdo it: pastel puff
  const sprites0 = await I(`let n=0; I.G.scene.traverse(o=>{ if(o.isSprite&&o.visible) n++; }); return n`);
  const rubbed = await rub(bx, by + 10, 85, 11, `document.querySelector('#ti-toast').textContent.includes('ぷぅ')`, 500);
  const s2 = await I(`const s=I.shop.butt.state; let n=0; I.G.scene.traverse(o=>{ if(o.isSprite&&o.visible) n++; }); return {tick:s.tick, puff:!!I.S.save.snd.buttPuff, sprites:n}`);
  console.log('  rubbed for', rubbed, 'frames (11 px each)');
  chk('overdone: puff (pooled sprites, sound, deadpan toast), gauge falls back', (await toast()).includes('ぷぅ') && s2.puff && s2.tick < 0.3 && s2.sprites > sprites0, [await toast(), s2, sprites0]);
  await T.shot(out + '/toys_butt_puff.png');
  await T.sleep(2500);
  // ---- rapid taps: annoyed, then it sulks with the lever locked
  await taps(bx, by + 10, 3);
  const t3 = await I(`const s=I.shop.butt.state; return {mad:s.mad, sulk:s.sulkT, hmph:!!I.S.save.snd.buttHmph}`);
  chk('3 quick taps: annoyed (blush / puffed up / its own sound)', t3.mad > 0.2 && t3.hmph && t3.sulk <= 0, t3);
  await taps(bx, by + 10, 3);
  const t6 = await I(`const s=I.shop.butt.state; return {sulk:s.sulkT, snd:!!I.S.save.snd.buttSulk}`);
  chk('6 quick taps: it sulks', t6.sulk > 0 && t6.snd && (await toast()).includes('すねた'), [t6, await toast()]);
  await T.shot(out + '/toys_butt_sulk.png');
  const [nx, ny] = await T.scr(`I.shop.butt.nozzleWorld(new I.THREE.Vector3())`);
  const px = nx - 100, py = ny + 190; // where the finger works: beside the vessel, off the cheeks
  await I(`delete I.S.save.snd.locked`); await T.tap(px, py);
  chk('while sulking the lever is locked', await I(`return !I.input.handler.f && I.S.save.snd.locked===1 && I.ST.stack.pieces.length===0`) && (await toast()).includes('すねてて'), await toast());
  await T.waitFor(`window.__ice.shop.butt.state.sulkT<=0 && window.__ice.S.save.snd.buttOk===1`, 120000).catch(() => {});
  chk('…and it gets over it (sound, hint back)', await I(`return I.S.save.snd.buttOk===1`) && (await hint()).includes('メーター'), await hint());
  // ---- release while charging: it retracts
  await T.touch('touchStart', px, py); await T.waitFor(`(()=>{const f=window.__ice.input.handler.f; return f&&f.charge>0.25})()`, 30000);
  const lamp = await I(`return I.shop.butt.lamp.material.emissive.getHex()`);
  await T.touch('touchEnd', px, py); await T.sleep(200);
  chk('released while charging: retracts, nothing made', await I(`return !I.input.handler.f && I.ST.stack.pieces.length===0 && I.shop.butt.state.charge===0`) && (await hint()).includes('ひっこんだ') && lamp === 0xffb300, [await hint(), lamp.toString(16)]);
  // ---- the gauge decides what comes out
  const arch = `I.CUSTOMERS.find(c=>c.id==='shinshi')`, order = `{vessel:'cup',pieces:[{type:'poop'}],toppings:[]}`;
  const make = async (charge, tag) => {
    await I(`I.ST.stack.clear(); I.ST.stack.setVessel('cup'); I.goStation('vessel'); I.goStation('butt'); window.__r=Math.random; Math.random=()=>0.5;`);
    await settle(200);
    const g = await holdSpin(px, py, 42, 0.32, charge, `(()=>{const p=window.__ice.ST.stack.pieces[0]; return !window.__ice.input.handler.f || (p&&p.t>0.93)})()`);
    await I(`Math.random=window.__r;`); await settle(500);
    const r = await I(`const p=I.ST.stack.pieces[0]; if(!p) return null; const m=p.body.material, st=I.ST.stack, j=I.judge(${order}, st.result(), st.stats, ${arch});
      return {z:p.sp.z, specZ:st.result().pieces[0].z, gold:!!p.sp.gold, t:+p.t.toFixed(2), tr:+p.K.tr.toFixed(4), scale:+p.scale.toFixed(3), radius:+p.radius.toFixed(3), rough:+m.roughness.toFixed(2), coat:m.clearcoat, q:+p.quality().toFixed(3), zq:+p.zq.toFixed(3), swirlQ:st.stats.swirlQ.map(x=>+x.toFixed(3)), steamT:+p.steamT.toFixed(1), score:+j.score.toFixed(1), stars:j.stars, prog:(I.G.renderer.properties.get(m).currentProgram||{}).cacheKey}`);
    console.log('  ' + tag, JSON.stringify(g), JSON.stringify(Object.assign({}, r, { prog: (r.prog || '').length })));
    await T.shot(out + '/toys_butt_' + tag + '.png');
    return Object.assign(r || {}, { g });
  };
  await I(`delete I.S.save.snd.buttThin; delete I.S.save.snd.buttGloss; delete I.S.save.snd.buttBurst; delete I.S.save.snd.gauge;`);
  // main-scene renders only (thumbnails are drawn with the same renderer)
  await I(`const r=I.G.renderer, o=r.render; r.render=function(s,c){ o.call(r,s,c); if(s===I.G.scene) window.__m={calls:r.info.render.calls,tris:r.info.render.triangles}; };`);
  const main = async () => { await I(`window.__m=null; I.G.wake(1);`); await T.waitFor('!!window.__m', 30000); return I(`return window.__m`); };
  await I(`I.ST.stack.clear(); I.ST.stack.setVessel('cup'); I.goStation('butt');`); await settle(2500);
  const dc = await main();
  await I(`I.autoBuild({vessel:'cup',pieces:[{type:'poop'}],toppings:[]}); I.goStation('butt');`); await settle(600); await main();
  const prog0 = await I(`return (I.G.renderer.properties.get(I.ST.stack.pieces[0].body.material).currentProgram||{}).cacheKey`);
  const thin = await make(0.3, 'thin');
  chk('yellow zone: thin and runny, worth less', thin.z === 1 && thin.specZ === 1 && thin.tr < 0.03 && thin.zq < thin.q * 0.6 && thin.steamT <= 5 && await I(`return I.S.save.snd.buttThin===1`), thin);
  const green = await make(0.6, 'green');
  chk('charging passed through the zones in order', JSON.stringify(green.g.seen) === '[0,1,2]', green.g.seen);
  const red = await make(2, 'red');
  chk('green zone: glossy, steaming, quality bonus', green.z === 2 && green.rough < red.rough && green.coat !== red.coat && green.zq > green.q && green.zq > 0.6 && green.steamT > 20 && await I(`return I.S.save.snd.buttGloss===1 && I.S.save.snd.gauge===1`), green);
  chk('held to the end: comes out by itself, oversized and loud', red.z === 3 && red.scale > green.scale * 1.2 && red.radius > green.radius * 1.2 && red.zq < red.q && await I(`return I.S.save.snd.buttBurst===1`) && JSON.stringify(red.g.seen) === '[0,1,2,3]', red);
  chk('the zone reaches the score: green > too much > runny', green.score > red.score && red.score > thin.score && green.stars === 5 && thin.stars < 5, [thin.score, red.score, green.score, thin.stars, red.stars, green.stars]);
  chk('same shader program for every zone as for a plain one (numbers only, nothing recompiled)', !!prog0 && thin.prog === prog0 && green.prog === prog0 && red.prog === prog0, [prog0, thin.prog, green.prog, red.prog].map((x) => (x || '').length));
  // ---- draw calls at the station (free mode, empty cup, machine idle; before this change: 79 calls / 19,496 triangles)
  chk('draw calls / triangles at the station not above before (79 / 19496)', dc.calls <= 79 && dc.tris <= 19496, dc);
  // ---- customers: lines for the zones and for gold, by temperament
  const lines = await I(`const out={}, ids=['kid','obaachan','kaishain','gourmet','kinniku','hazukashi','yurei','shinshi'];
    let seed=7; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
    for(const id of ids){ const a=I.CUSTOMERS.find(c=>c.id===id); out[id]={kind:a.poop};
      for(const z of [1,2,3]){ const s=new Set(); for(let i=0;i<400;i++) s.add(I.pickReaction(a,{stars:a.poop==='rave'?5:1,hasPoop:true,poopOrdered:id==='shinshi',pz:z},rnd).text); out[id]['z'+z]=[...s]; }
      const g=new Set(); for(let i=0;i<400;i++) g.add(I.pickReaction(a,{stars:3,hasPoop:true,gold:true,pz:2},rnd).text); out[id].gold=[...g];
      const n=new Set(); for(let i=0;i<400;i++) n.add(I.pickReaction(a,{stars:1,hasPoop:true,pz:0},rnd).text); out[id].none=[...n]; }
    return out;`);
  const KW = { z1: /ゆる|ほそ|細|げんきの|元気が|手ぬき/, z2: /つや|湯気が|ひかって|みどり|ていねい|美しい|全力|ほかほか なのが/, z3: /でか|でっか|大きい|大は|大きければ|おおき|ためすぎ|はくりょく|はみ出|あふれる|量は|大もり|いらない/ };
  let allNew = new Set(), okZones = true; const miss = [];
  for (const id in lines) for (const z of ['z1', 'z2', 'z3']) {
    const own = lines[id][z].filter((t) => KW[z].test(t) && !lines[id].none.includes(t)); own.forEach((t) => allNew.add(t));
    if (!own.length) { okZones = false; miss.push(id + z); }
    for (const o of ['z1', 'z2', 'z3']) if (o !== z && lines[id][o].some((t) => own.includes(t))) { okZones = false; miss.push(id + z + ' leaks into ' + o); }
  }
  chk('every tested customer type has its own lines for each gauge zone', okZones, miss);
  const perKind = {}; for (const id in lines) (perKind[lines[id].kind] = perKind[lines[id].kind] || new Set(lines[id].z2.filter((t) => KW.z2.test(t))));
  const kinds = Object.keys(perKind), distinct = kinds.every((k) => kinds.every((o) => o === k || [...perKind[k]].some((t) => !perKind[o].has(t))));
  chk('different temperaments answer differently (' + kinds.join(', ') + ')', kinds.length >= 6 && distinct);
  const goldNew = new Set(); for (const id in lines) lines[id].gold.filter((t) => /金|きんぴか|ぴかぴか|まぶし|かがやき|きれい|ひかってる！ すごい/.test(t)).forEach((t) => goldNew.add(t));
  chk('gold lines by temperament', goldNew.size >= 14, goldNew.size);
  chk('at least 12 new zone lines reachable (found ' + allNew.size + ')', allNew.size >= 12);
  console.log('  e.g. ' + [...allNew].slice(0, 6).join(' | '));
  // the zone of a piece made for real reaches the reaction without the caller passing it
  await I(`I.ST.stack.clear(); I.ST.stack.setVessel('cup'); I.goStation('vessel'); I.goStation('butt');`); await settle(200);
  await holdSpin(px, py, 42, 0.32, 0.3, `(()=>{const p=window.__ice.ST.stack.pieces[0]; return !window.__ice.input.handler.f || (p&&p.t>0.5)})()`); await settle(300);
  const viaNote = await I(`const a=I.CUSTOMERS.find(c=>c.id==='obaachan'); const s=new Set(); for(let i=0;i<300;i++) s.add(I.pickReaction(a,{stars:2,hasPoop:true},Math.random).text); return [...s]`);
  chk('a runny one made at the machine brings runny lines at the counter', viaNote.some((t) => KW.z1.test(t)) && !viaNote.some((t) => KW.z3.test(t)), viaNote.length);
  await T.done();
}
if (shots && (want('butt') || only === 'pics')) {
  // pictures to judge by eye (dpr 2; slow under software GL)
  await boot({ dpr: 2 });
  await freeMode();
  await I(`I.S.save.buttTip=1; I.ST.stack.clear(); I.ST.stack.setVessel('cup'); I.goStation('butt');`); await settle(1200);
  await T.shot(out + '/toys_butt_idle_2x.png');
  const [nx2, ny2] = await T.scr(`I.shop.butt.nozzleWorld(new I.THREE.Vector3())`);
  await T.touch('touchStart', nx2 - 100, ny2 + 190); await T.waitFor(`(()=>{const f=window.__ice.input.handler.f; return f&&f.charge>=0.5})()`, 30000);
  await T.shot(out + '/toys_butt_charge_green_2x.png'); await T.touch('touchEnd', nx2 - 100, ny2 + 190); await T.sleep(300);
  for (const [c, tag] of [[0.3, 'thin'], [0.6, 'green'], [2, 'red']]) {
    await I(`I.ST.stack.clear(); I.ST.stack.setVessel('cup'); I.goStation('vessel'); I.goStation('butt'); window.__r=Math.random; Math.random=()=>0.5;`); await settle(200);
    await holdSpin(nx2 - 100, ny2 + 190, 42, 0.32, c, `(()=>{const p=window.__ice.ST.stack.pieces[0]; return !window.__ice.input.handler.f || (p&&p.t>0.93)})()`);
    await I(`Math.random=window.__r;`); await T.sleep(250); await T.shot(out + `/toys_butt_${tag}_2x.png`);
  }
  await T.done();
}

// =====================================================================================================================
if (want('deco')) {
  console.log('\n---- shop decoration ----');
  await boot();
  await freeMode();
  // canvases are read through a copy (reading the real one would switch it to software rendering); `sum` = every pixel
  const state = () => I(`const D=I.shop.deco, t=window.__t||(window.__t=document.createElement('canvas')), x=t.getContext('2d',{willReadFrequently:true});
    const sum=(c)=>{ t.width=c.width; t.height=c.height; x.clearRect(0,0,t.width,t.height); x.drawImage(c,0,0); const d=x.getImageData(0,0,t.width,t.height).data; let h=0; for(let i=0;i<d.length;i+=4) h=(h*31+d[i]*65536+d[i+1]*256+d[i+2]+d[i+3])|0; return h; };
    let objs=0; I.G.scene.traverse(o=>{ if(o.isMesh) objs++; });
    return {wall:sum(D.wall[0].image), wains:D.wains.color.getHex(), floor:sum(D.floor.image), sign:sum(D.sign.image), trim:D.trim[0].color.getHex(), bulb:D.bulbs[0].color.getHex(), glow:D.glows[0].color.getHex(), glowO:D.glows[0].opacity, sun:I.G.sun.color.getHex(), hemi:I.G.hemi.color.getHex(), hemiG:I.G.hemi.groundColor.getHex(), bell:D.brass[0].color.getHex(), bell2:D.brass[1].color.getHex(), save:JSON.stringify(I.S.save.deco), own:Object.keys(I.S.save.decoOwn).sort().join(), money:I.S.save.money,
      ids:[D.wall[0].uuid,D.floor.uuid,D.sign.uuid,D.wall[0].image.width,D.wall[0].image.height,D.floor.image.width,D.floor.image.height,D.sign.image.width,D.sign.image.height,D.wall.length,objs].join()}`);
  const LOOK = ['wall', 'wains', 'floor', 'sign', 'trim', 'bulb', 'glow', 'glowO', 'sun', 'hemi', 'hemiG', 'bell', 'bell2'];
  const s0 = await state();
  await I(`const s=I.sfx; window.__bell=[]; const b=s.setBell; s.setBell=function(i){ window.__bell.push(i); return b.call(s,i); };`);
  await click('#ti-hud button[aria-label="しいれ"]'); await T.sleep(400);
  await click('#ti-modal .ti-chip', 'かざり'); await T.sleep(300);
  const tiles = await I(`const t=[...document.querySelectorAll('#ti-modal .ti-do')]; return {n:t.length, minH:Math.min(...t.map(e=>e.getBoundingClientRect().height)), minW:Math.min(...t.map(e=>e.getBoundingClientRect().width)), sel:t.filter(e=>e.classList.contains('sel')).length, prices:t.map(e=>e.querySelector('em').textContent).join(' ')}`);
  chk('the tab is there from the start: 5 kinds x 4 options, the first of each in use', tiles.n === 20 && tiles.sel === 5 && tiles.minH >= 44 && tiles.minW >= 44, tiles);
  console.log('  prices: ' + tiles.prices);
  await T.shot(out + '/toys_deco_tab.png');
  // try on without money
  const tile = (k, i) => `document.querySelectorAll('#ti-modal .ti-drow')[${k}].children[${i}]`;
  await I(`${tile(0, 1)}.click()`); await T.sleep(250);
  const p1 = await state();
  chk('try-on: the room and the little picture change, nothing is saved or charged', p1.wains !== s0.wains && p1.wall !== s0.wall && p1.save === s0.save && p1.money === s0.money && await I(`return ${tile(0, 1)}.classList.contains('pv') && !!document.querySelector('#ti-modal .ti-dbuy button')`), p1);
  const bb = await I(`const b=document.querySelector('#ti-modal .ti-dbuy button').getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]`);
  chk('buy button >= 44 px', bb[1] >= 44 && bb[0] >= 44, bb);
  await T.shot(out + '/toys_deco_try.png');
  await I(`document.querySelector('#ti-modal .ti-dbuy button').click()`); await T.sleep(250);
  chk('not enough money: refused', (await toast()).includes('たりない') && (await state()).own === '', await toast());
  await click('#ti-modal .x'); await T.sleep(400);
  const p2 = await state();
  chk('panel closed: the try-on is taken off again, exactly (every pixel of the repainted canvas)', LOOK.every((f) => p2[f] === s0[f]), LOOK.filter((f) => p2[f] !== s0[f]));
  // buy and select everything
  await I(`I.S.save.money=30000; delete I.S.save.snd.money; delete I.S.save.snd.paint;`);
  await click('#ti-hud button[aria-label="しいれ"]'); await T.sleep(400); await click('#ti-modal .ti-chip', 'かざり'); await T.sleep(300);
  const P = [0, 800, 1500, 2500], kinds = ['wall', 'floor', 'sign', 'lamp', 'bell'], what = { wall: ['wall', 'wains'], floor: ['floor'], sign: ['sign', 'trim'], lamp: ['bulb', 'glow', 'sun'], bell: ['bell', 'bell2'] };
  let okBuy = true, spent = 0; const seen = {}; const bad = [];
  for (let k = 0; k < 5; k++) for (let i = 1; i < 4; i++) {
    const before = await state();
    await I(`${tile(k, i)}.click()`); await T.sleep(120);
    await I(`document.querySelector('#ti-modal .ti-dbuy button').click()`); await T.sleep(150);
    const s = await state(); spent += P[i];
    const applied = what[kinds[k]].every((f) => s[f] !== before[f] && s[f] !== s0[f]), key = what[kinds[k]].map((f) => s[f]).join();
    if (!(applied && JSON.parse(s.save)[kinds[k]] === i && s.own.includes(kinds[k] + i) && s.money === 30000 - spent && !seen[key])) { okBuy = false; bad.push(kinds[k] + i + ' ' + JSON.stringify(s)); }
    seen[key] = 1;
  }
  chk('every option: bought for its price, selected, applied (each one looks different)', okBuy, bad);
  const sEnd = await state();
  chk('prices 800 / 1500 / 2500 per kind: 24,000 for everything', spent === 24000 && sEnd.money === 6000, spent);
  chk('bell: the timbre follows the choice', await I(`return window.__bell.join()`) === '1,2,3', await I(`return window.__bell.join()`));
  chk('buying sounds: coins counted + brush (heard)', await I(`return new Promise(r=>setTimeout(()=>r(I.S.save.snd.money===1 && I.S.save.snd.paint===1),500))`));
  chk('same textures (same canvases, same sizes) and the same number of meshes as before', sEnd.ids === s0.ids, [s0.ids, sEnd.ids]);
  // back to an owned one: free, at once
  await I(`${tile(0, 0)}.click()`); await T.sleep(200);
  const sb = await state();
  chk('owned option: selected with one tap, free', sb.wains === s0.wains && sb.wall === s0.wall && sb.money === sEnd.money && JSON.parse(sb.save).wall === 0 && await I(`return !document.querySelector('#ti-modal .ti-dbuy button')`), sb);
  await I(`${tile(0, 2)}.click()`); await T.sleep(200);
  await T.shot(out + '/toys_deco_all.png');
  await I(`document.querySelector('#ti-modal .ti-pbody').scrollTop=1e5`); await T.sleep(200); await T.shot(out + '/toys_deco_all_b.png');
  const want2 = await state();
  await reload();
  const s3 = await state();
  chk('after a reload: saved and on the room before the first frames', LOOK.concat(['save', 'own', 'money']).every((f) => s3[f] === want2[f]), s3);
  await I(`I.S.save.deco={}; I.S.save.decoOwn={}; I.G.invalidate(); return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))`);
  const s4 = await state();
  chk('data reset (a fresh save object): the room goes back to how it started', LOOK.every((f) => s4[f] === s0[f]), LOOK.filter((f) => s4[f] !== s0[f]).map((f) => f + ' ' + s0[f] + ' -> ' + s4[f]));
  await T.done();
  await boot({ w: 375, h: 667, dpr: 2 });
  await freeMode(); await I(`I.S.save.money=5000; I.S.save.decoOwn={wall1:1,sign2:1}; I.S.save.deco={wall:1};`);
  await click('#ti-hud button[aria-label="しいれ"]'); await T.sleep(400); await click('#ti-modal .ti-chip', 'かざり'); await T.sleep(300);
  await I(`${tile(4, 3)}.click()`); await T.sleep(300);
  const sm = await I(`const t=[...document.querySelectorAll('#ti-modal .ti-do')], p=document.querySelector('#ti-modal .ti-pbody').getBoundingClientRect(); return {minH:Math.min(...t.map(e=>e.getBoundingClientRect().height)), minW:Math.min(...t.map(e=>e.getBoundingClientRect().width)), over:t.filter(e=>{const b=e.getBoundingClientRect(); return b.right>p.right+0.5||e.scrollWidth>e.clientWidth+1}).length}`);
  chk('375x667: tiles >= 44 px and inside the panel', sm.minH >= 44 && sm.minW >= 44 && sm.over === 0, sm);
  await T.shot(out + '/toys_deco_375.png');
  await I(`document.querySelector('#ti-modal .ti-pbody').scrollTop=1e5`); await T.sleep(200); await T.shot(out + '/toys_deco_375b.png');
  await T.done();
}
if (shots && (want('deco') || only === 'pics')) {
  {
    // every set on the title, the order screen and a making screen (dpr 2), to be looked at
    for (let i = 0; i < 4; i++) {
      await boot({ dpr: 2 });
      await I(`I.S.save.tut=1; I.S.save.swirlTip=1; I.S.save.served=8; I.G.lockQuality=true; I.S.save.deco={wall:${i},floor:${i},sign:${i},lamp:${i},bell:${i}};`);
      await T.sleep(1500); await T.shot(out + `/toys_deco${i}_title.png`);
      await I(`I.forceArch='${['kid', 'gourmet', 'yurei', 'kaishain'][i]}'`);
      await T.tapText('おみせを ひらく');
      await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 120000); await settle(700); await T.shot(out + `/toys_deco${i}_order.png`);
      await click('#ti-bubble .go button'); await T.waitFor(`window.__ice.S.station==='vessel'`, 30000); await settle(700); await T.shot(out + `/toys_deco${i}_vessel.png`);
      await I(`I.autoBuild({vessel:'cone',pieces:[{type:'scoop',a:'vanilla'}],toppings:[]}); I.goStation('top')`); await settle(900); await T.shot(out + `/toys_deco${i}_top.png`);
      await I(`I.goStation('scoop')`); await settle(900); await T.shot(out + `/toys_deco${i}_scoop.png`);
      await T.done();
    }
  }
}

// =====================================================================================================================
if (want('save')) {
  console.log('\n---- an old save (none of the new fields) ----');
  await boot();
  const old = { v: 1, money: 1234, own: { base: { vanilla: 1, choco: 1 }, mixin: {}, ribbon: {}, vessel: { cone: 1 }, topping: {}, machine: {} }, zukan: { k1: { n: 2, s: 4, t: 1, name: 'むかしの アイス', c: 'コメント', f: 'シングル' } }, order: ['k1'], served: 7, earned: 2000, specials: {}, seen: { vanilla: 1 }, tut: 1, vol: 0.5, mute: 0, softA: 'vanilla', softB: 'choco', best: 300, poops: 2, quality: -1 };
  await T.ev(`localStorage.setItem('tanoshii_ice_v1', ${JSON.stringify(JSON.stringify(old))})`);
  await T.page.reload(); await T.page.waitForFunction('window.__iceReady === true', null, { timeout: 60000 }); await T.waitFor('window.__ice.G.frame >= 2', 30000);
  const s = await I(`const s=I.S.save; return {money:s.money, served:s.served, zukan:Object.keys(s.zukan).length, snd:JSON.stringify(s.snd), sndR:s.sndR, buttTip:s.buttTip, deco:JSON.stringify(s.deco), own:JSON.stringify(s.decoOwn), v:s.v}`);
  chk('old save loads: money / zukan kept, new fields get their defaults', s.money === 1234 && s.served === 7 && s.zukan === 1 && s.snd === '{}' && s.sndR === 0 && s.buttTip === 0 && s.deco === '{}' && s.own === '{}' && s.v === 1, s);
  await T.tapText('ずかん'); await T.sleep(400); await click('#ti-modal .ti-chip', 'おと'); await T.sleep(300);
  chk('sound book opens on it', await I(`return document.querySelectorAll('#ti-modal .ti-sr').length>80`));
  await click('#ti-modal .x');
  await I(`I.S.save.swirlTip=1; I.G.lockQuality=true;`);
  await T.tapText('じゆうに つくる'); await T.waitFor(`window.__ice.S.station==='vessel'`, 30000);
  await click('#ti-hud button[aria-label="しいれ"]'); await T.sleep(400); await click('#ti-modal .ti-chip', 'かざり'); await T.sleep(300);
  chk('decoration tab opens on it', await I(`return document.querySelectorAll('#ti-modal .ti-do').length===20`));
  await click('#ti-modal .x');
  await I(`I.ST.stack.setVessel('cone'); I.goStation('butt')`); await settle(600);
  chk('the back machine opens on it', await I(`return I.S.station==='butt' && I.S.save.buttTip===1`));
  // a save whose decoration fields are broken (hand-edited / from a future version) must not stop the game
  await I(`I.S.save.deco={wall:9,floor:-2,sign:'x',lamp:null}; I.S.save.decoOwn=null; I.S.save.snd=null; localStorage.setItem('tanoshii_ice_v1', JSON.stringify(I.S.save));`);
  await T.page.reload(); await T.page.waitForFunction('window.__iceReady === true', null, { timeout: 60000 }); await T.waitFor('window.__ice.G.frame >= 2', 30000);
  chk('broken decoration / sound fields: boots, falls back to the defaults', await I(`return I.shop.deco.wains.color.getHex()===0xbfeadb`) && !(await T.ev(`!!document.getElementById('ti-fatal')`)));
  await I(`I.sfx.play('tap')`); await T.tapText('ずかん'); await T.sleep(400); await click('#ti-modal .ti-chip', 'おと'); await T.sleep(300);
  chk('…and the sound book repairs its own field', await I(`return I.S.save.snd && I.S.save.snd.tap===1`));
  await T.done();
}
console.log(fails ? `\n!! ${fails} check(s) FAILED` : '\nall toys checks passed');
process.exit(fails ? 1 : 0);
