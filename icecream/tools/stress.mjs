// Every customer type x many random orders / results / reactions, plus every animation: nothing may throw.
import { open } from './lib.mjs';
const T = await open();
const r = await T.ev(`(()=>{const I=window.__ice; I.S.save.tut=1; I.unlockAll(); I.S.save.served=20;
  const out={archs:0,orders:0,texts:0,reactions:0,anims:0,bad:[]};
  const anims=['idle','hello','think','happy','wow','meh','sad','cry','angry','scream','faint','rave','eat','shock','bow'];
  for(const arch of I.CUSTOMERS){ out.archs++;
    try{ const c=I.createCustomer(Object.assign({},arch.look),123); I.G.scene.add(c.group); for(const a of anims){ c.play(a); for(let k=0;k<6;k++) c.update(0.05); out.anims++; } c.hold(true); c.update(0.05); c.setTalking(true); c.setWalking(true); c.update(0.05); I.G.scene.remove(c.group); c.dispose(); }catch(e){ out.bad.push('anim '+arch.id+': '+e.message); }
    for(let i=0;i<6;i++){
      try{ const o=I.makeOrder(arch); out.orders++; const t=I.orderText(o,arch), b=I.orderBody(o); if(!t||typeof t!=='string') out.bad.push('empty order text '+arch.id); out.texts++;
        // results: exact, wrong, poop, empty-ish
        const variants=[{vessel:o.vessel||'cone',pieces:o.pieces.length?o.pieces:[{type:'scoop',a:'vanilla'}],toppings:o.toppings},{vessel:'yunomi',pieces:[{type:'poop',gold:i%7===0}],toppings:['ireba']},{vessel:'cone',pieces:[{type:'scoop',a:'mu'},{type:'soft',a:'natto',b:'wasabi'}],toppings:['neji','s_shoyu']}];
        for(const v of variants){ I.ST.stack.clear(); I.autoBuild(v); const res=I.ST.stack.result(); const j=I.judge(o,res,I.ST.stack.stats,arch); const re=I.pickReaction(arch,j.ctx,Math.random); if(!re||!re.text||!re.anim||!re.voice) out.bad.push('bad reaction '+arch.id+' '+JSON.stringify(re)); if(anims.indexOf(re.anim)<0&&re.anim!=='leave') out.bad.push('unknown anim '+re.anim+' ('+arch.id+')'); const nm=I.resultName(res), cm=I.resultComment(res), pr=I.priceOf(res); if(!nm||!cm||!(pr>=0)) out.bad.push('bad name/comment/price '+arch.id); out.reactions++; }
      }catch(e){ out.bad.push(arch.id+': '+e.message+' @ '+(e.stack||'').split('\\n')[1]); }
    }
  }
  I.ST.stack.clear(); out.bad=out.bad.slice(0,12); return out; })()`);
console.log(JSON.stringify(r, null, 1));
console.log('audio debug:', JSON.stringify(await T.ev(`(()=>{const d=window.__ice.sfx._debug; return d? Object.keys(d):null})()`)));
await T.done();
