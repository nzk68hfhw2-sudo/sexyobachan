// Touch-target audit. Walks every screen and panel state, lists every tappable control with its rect and FAILS on
//   - anything smaller than 44x44 CSS px,
//   - neighbours closer than 8 px (or overlapping),
//   - primary actions (class .main / .big, title menu) that are not in the lower third or sit inside the bottom inset.
// usage: node tools/audit_ui.mjs [--size 414x896] [--insets 48,34] [--shots dir] [--dpr 2] [--quiet]
//   --insets simulates the iPhone safe area (env(safe-area-inset-*)), --shots saves a screenshot of every state.
// Controls inside the item tray / station tabs are listed under their own heading (area "tray" / "tabs").
import { open } from './lib.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const [W, H] = arg('size', '414x896').split('x').map(Number), insets = arg('insets', '0,0').split(',').map(Number), shots = arg('shots', ''), quiet = process.argv.includes('--quiet');
const MIN = 44, GAP = 8;
const T = await open({ w: W, h: H, dpr: +arg('dpr', 1), touch: W < 1000 });
if (insets[0] || insets[1]) { await T.cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: insets[0], bottom: insets[1] } }); await T.sleep(300); await T.ev(`window.dispatchEvent(new Event('resize'))`); await T.sleep(300); }
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
const click = (sel, text) => T.ev(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify('#ti-root ' + sel)})].find(e=>${text ? `e.textContent.includes(${JSON.stringify(text)})` : 'true'}); if(!e) throw new Error('audit: not found ${sel} ${text || ''}'); e.click();})()`);
const still = async () => { await T.waitFor('!window.__ice.rig.moving', 60000); await T.sleep(350); };

const rows = []; let fails = 0; const failBy = {};
async function collect(state) {
  await T.sleep(250);
  // rects are only meaningful once the pop-in animations are over (a slow machine can still be in the middle of one)
  await T.waitFor(`document.getAnimations().every((a) => a.playState !== 'running' || !a.effect || a.effect.getComputedTiming().iterations === Infinity)`, 20000);
  if (shots) await T.shot(`${shots}/${W}x${H}_${String(rows.length).padStart(2, '0')}_${state.replace(/[^\w]+/g, '_')}.png`);
  const list = await T.ev(`(()=>{
    const root=document.querySelector('#ti-root'), R=root.getBoundingClientRect();
    const shown=(e)=>{ for(let p=e;p&&p!==root;p=p.parentElement){ const cs=getComputedStyle(p); if(cs.display==='none'||cs.visibility==='hidden') return false; } const r=e.getBoundingClientRect(); return r.width>0&&r.height>0; };
    const modal=root.querySelector('#ti-modal'), title=root.querySelector('#ti-title');
    const mt=root.querySelector('#ti-mt'); const layer=mt&&shown(mt)?mt:shown(modal)?modal:shown(title)?title:root; // what is on top takes the taps
    const out=[];
    for(const e of layer.querySelectorAll('button,input,select,a,[role=button],#ti-ticket')){
      if(!shown(e)) continue; const r=e.getBoundingClientRect();
      const area=e.closest('#ti-tray')?'tray':e.closest('#ti-tabs')?'tabs':'screens';
      const label=(e.getAttribute('aria-label')||e.textContent||'').replace(/\\s+/g,' ').trim().slice(0,16)||('<'+e.tagName.toLowerCase()+(e.className?'.'+String(e.className).split(' ').filter(c=>c&&c!=='ti-b').join('.'):'')+'>');
      const sc=e.closest('.ti-pbody,#ti-tray'); const clip=sc?sc.getBoundingClientRect():null;
      out.push({label,area,x:r.left-R.left,y:r.top-R.top,w:r.width,h:r.height,primary:e.matches('.ti-btn.main,.ti-btn.big,.ti-tmenu>.ti-btn'),scroll:!!clip,off:!!clip&&(r.bottom<clip.top+2||r.top>clip.bottom-2||r.right<clip.left+2||r.left>clip.right-2),dis:!!e.disabled});
    }
    return out; })()`);
  const res = [];
  list.forEach((a, i) => {
    const why = [];
    if (a.w < MIN - 0.5 || a.h < MIN - 0.5) why.push(`smaller than ${MIN}`);
    for (let j = 0; j < list.length; j++) {
      if (j === i) continue; const b = list[j];
      if (a.off !== b.off) continue;
      const dx = Math.max(0, a.x - (b.x + b.w), b.x - (a.x + a.w)), dy = Math.max(0, a.y - (b.y + b.h), b.y - (a.y + a.h)), gap = Math.hypot(dx, dy);
      const inside = (p, q) => p.x >= q.x - 1 && p.y >= q.y - 1 && p.x + p.w <= q.x + q.w + 1 && p.y + p.h <= q.y + q.h + 1;
      if (gap < GAP - 0.5 && !inside(a, b) && !inside(b, a)) { why.push(`${gap < 0.5 ? 'touches' : 'only ' + gap.toFixed(0) + 'px from'} "${b.label}"`); break; }
    }
    if (a.primary && W < 700) {
      if (a.y + a.h / 2 < (H * 2) / 3 - 1) why.push(`primary action above the lower third (centre y ${Math.round(a.y + a.h / 2)} < ${Math.round((H * 2) / 3)})`);
      if (a.y + a.h > H - insets[1] + 0.5) why.push('inside the bottom safe-area inset');
    }
    if (!a.scroll && (a.x < -0.5 || a.x + a.w > W + 0.5 || a.y < insets[0] - 0.5 || a.y + a.h > H + 0.5)) why.push('partly off screen / under the top inset');
    res.push({ ...a, why });
    if (why.length) { fails++; failBy[a.area] = (failBy[a.area] || 0) + 1; }
  });
  rows.push({ state, res });
  if (!quiet || res.some((r) => r.why.length)) {
    console.log(`\n== ${state}  (${res.length} controls)`);
    for (const r of res) if (!quiet || r.why.length) console.log(`  ${r.why.length ? 'FAIL' : ' ok '} ${String(Math.round(r.w)).padStart(4)}x${String(Math.round(r.h)).padEnd(4)} @${String(Math.round(r.x)).padStart(4)},${String(Math.round(r.y)).padEnd(4)} ${r.area === 'screens' ? '' : '[' + r.area + '] '}${r.label}${r.primary ? ' (primary)' : ''}${r.why.length ? '  <- ' + r.why.join('; ') : ''}`);
  }
}

// ---- walk ----
await I(`I.S.save.tut=0; I.S.save.served=8;`);
await T.sleep(500); await collect('title');
await I(`I.S.save.dg.g[0][2]=1`); await click('#ti-title .ti-gbar'); await T.sleep(300); await collect('daily goals (from the title, one reward waiting)'); await click('#ti-modal .x');
await T.ev(`(()=>{const e=document.querySelector('#ti-root .ti-logo'); for(let i=0;i<10;i++) e.click();})()`); // (one go: a slow software renderer would stretch ten separate taps past the time window)
await T.waitFor(`!document.querySelector('#ti-modal').classList.contains('ti-hide')`, 5000); await collect('secret command confirm (logo x10)');
await click('#ti-modal .ti-foot button', 'やめる');
await click('button', 'おみせを ひらく'); await T.sleep(300);
await collect('tutorial 1/5');
await click('button', 'つぎへ'); await collect('tutorial 2/5');
for (let i = 0; i < 3; i++) await click('button', 'つぎへ');
await collect('tutorial 5/5');
await click('button', 'はじめる！');
await T.waitFor(`!!document.querySelector('#ti-bubble .go button')`, 90000); await still(); await collect('order (speech sheet)');
await click('#ti-bubble .go button');
await T.waitFor(`window.__ice.S.station==='vessel'`, 30000); await still(); await collect('making: vessel (HUD, ticket, tabs)');
await click('#ti-hud button[aria-label="タイトル"]'); await collect('confirm: back to title');
await click('#ti-modal .ti-foot button', 'つづける');
await click('#ti-hud button[aria-label="しいれ"]'); await T.sleep(400);
for (const c of ['フレーバー', 'トッピング', 'うつわ', 'ぐざい', 'リボン', 'きかい', 'かざり']) { await click('#ti-modal .ti-chip', c); await collect('shop: ' + c); }
await click('#ti-modal .ti-drow .ti-do:nth-child(2)'); await collect('shop: かざり (trying one on: buy button)'); // toys
await click('#ti-modal .x');
await I(`for(let i=0;i<7;i++){ I.S.save.zukan['audit'+i]={n:1,s:3,t:0,name:'テストの アイス '+i,c:'コメント',f:'シングル'}; I.S.save.order.push('audit'+i); }`);
await click('#ti-hud button[aria-label="ずかん"]'); await T.sleep(400); await collect('zukan: works');
await click('#ti-modal .ti-card'); await collect('zukan: detail'); await click('#ti-modal .ti-foot button', 'もどる');
await click('#ti-modal .ti-chip', 'しょうごう'); await collect('zukan: titles');
await click('#ti-modal .ti-chip', 'そざい'); await collect('zukan: materials');
await I(`for(const n of ['tap','open','scoopDone','softFlow','doorbell']) I.S.save.snd[n]=1;`); await click('#ti-modal .ti-chip', 'おと'); await collect('zukan: sounds'); // toys
await I(`I.S.save.cu.kid={n:3,s:4,r:[3,0,0],u:{vessel:'cone',pieces:[{type:'scoop',a:'vanilla'}],toppings:[]},q:1};`);
await click('#ti-modal .ti-chip', 'おきゃくさん'); await collect('zukan: customers');
await click('#ti-modal .ti-cu:not(.un)'); await collect('zukan: customer detail'); await click('#ti-modal .ti-pbody button', 'もどる');
await click('#ti-modal .x');
await I(`for(let i=0;i<7;i++){ delete I.S.save.zukan['audit'+i]; } I.S.save.order=I.S.save.order.filter(k=>k.indexOf('audit')!==0);`);
await click('#ti-hud button[aria-label="せってい"]'); await T.sleep(300); await collect('settings');
await click('#ti-modal button', 'データを けす'); await collect('confirm: erase data'); await click('#ti-modal .ti-foot button', 'やめる');
await I(`I.unlockAll(); I.ST.stack.maxPieces=3; I.autoBuild({vessel:'cone',pieces:[{type:'scoop',a:'vanilla'}],toppings:[]});`);
for (const s of ['scoop', 'mix', 'soft', 'butt', 'top']) { await I(`I.goStation('${s}')`); await still(); if (s === 'mix' && await T.ev(`!!document.querySelector('#ti-mt')`)) { await collect('mix: first-time demo'); await click('#ti-mt button', 'とばす'); await T.sleep(400); } await collect('making: ' + s); if (s === 'soft') { await click('#ti-tray button', 'ひだりの あじ').then(async () => { await collect('soft flavour picker'); await click('#ti-modal .x'); }).catch((e) => console.log('  (soft flavour picker not reachable: ' + e.message.split('\n')[0] + ')')); } }
await click('#ti-tabs .bell');
await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 90000); await T.sleep(2200); await collect('result card (order)');
// the day's receipt, then a regular who says 「いつもの」 (two buttons on the sheet, one on the ticket), the goal chip of the HUD
await T.ev(`(()=>{const b=[...document.querySelectorAll('#ti-root button')].find(e=>e.textContent==='とばす'); if(b) b.click();})()`); // (the mixing lesson, if it is still open)
await I(`I.S.save.day.c=5; I.forceArch='kid'; I.meta.usual=1; I.S.save.cu.kid={n:3,s:4,r:[3,0,0],u:{vessel:'cone',pieces:[{type:'scoop',a:'vanilla'}],toppings:[]},q:1};`);
await click('#ti-modal .ti-foot button', 'つぎの おきゃくさん');
await T.waitFor(`!!document.querySelector('#ti-modal .ti-rc')`, 90000); await T.sleep(1600); await collect('closing-time receipt');
await click('#ti-modal .ti-foot button', 'つぎの ひを ひらく');
await T.waitFor(`!!document.querySelector('#ti-bubble .go .alt')`, 90000); await still(); await collect('order: いつもの (speech sheet)');
await click('#ti-bubble .go .ti-btn:not(.alt)');
await T.waitFor(`window.__ice.S.station==='vessel'`, 30000); await still(); await collect('making: いつもの (ticket button, goal chip)');
await click('#ti-side .ti-gchip'); await T.sleep(300); await collect('daily goals (from the HUD chip)'); await click('#ti-modal .x');
await I(`I.meta.usual=-1; I.forceArch='';`);
await I(`I.toTitle()`); await T.sleep(600); await click('button', 'じゆうに つくる');
await T.waitFor(`window.__ice.S.station==='vessel'`, 30000);
await I(`I.autoBuild({vessel:'cup',pieces:[{type:'scoop',a:'vanilla'}],toppings:[]}); I.goStation('top');`); await still();
await click('#ti-tabs .bell');
await T.waitFor(`!!document.querySelector('#ti-modal .ti-stars')`, 90000); await T.sleep(2200); await collect('result card (free)');

console.log(`\n${W}x${H}${insets[0] || insets[1] ? ` insets ${insets.join('/')}` : ''}: ${rows.length} states, ${rows.reduce((n, r) => n + r.res.length, 0)} controls, ${fails} FAIL` + (fails ? ' (' + Object.keys(failBy).map((k) => `${k}: ${failBy[k]}`).join(', ') + ')' : ''));
await T.done();
process.exit(fails ? 1 : 0);
