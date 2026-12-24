// What exactly is drawn on each screen (debug build): one line per draw call of the main pass, as JSON, to compare two
// builds when a row of tools/perf.mjs moved.   node tools/drawlist.mjs out.json   (ICE_URL=file://.../index.html for another build)
//   node tools/drawlist.mjs --diff a.json b.json   prints, per screen, the calls that are only in one of the two
import fs from 'fs';
if (process.argv[2] === '--diff') {
  const A = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), B = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
  for (const k of Object.keys(B)) {
    const a = A[k] || [], b = B[k], cnt = {}; for (const x of a) cnt[x] = (cnt[x] || 0) + 1;
    const add = []; for (const x of b) { if (cnt[x]) cnt[x]--; else add.push(x); }
    const gone = []; for (const x in cnt) for (let i = 0; i < cnt[x]; i++) gone.push(x);
    const tri = (l) => l.reduce((n, x) => n + +x.split(' ')[0], 0);
    console.log(`\n== ${k}: ${a.length} calls / ${tri(a)} tris -> ${b.length} / ${tri(b)}`);
    for (const x of gone) console.log('  - ' + x); for (const x of add) console.log('  + ' + x);
  }
  process.exit(0);
}
const { open } = await import('./lib.mjs');
const T = await open({ w: 414, h: 896 });
const I = (js) => T.ev(`(()=>{const I=window.__ice;${js}})()`);
// every draw of the main scene that is not a shadow-map draw: "tris geometryType/vertices material#colour @x,y,z"
await I(`const r=I.G.renderer, L=window.__dl={on:false,list:[]}, orig=r.renderBufferDirect, V=new I.THREE.Vector3();
  r.renderBufferDirect=function(cam,scene,geo,mat,obj,group){ if(L.on && !mat.isMeshDepthMaterial && !mat.isMeshDistanceMaterial){ const idx=geo.index, n=idx?idx.count:geo.attributes.position.count, dr=geo.drawRange;
      let cnt=Math.min(n-dr.start, dr.count===Infinity?n:dr.count); if(group) cnt=Math.min(cnt, group.count); const tris=Math.round(cnt/3)*(obj.isInstancedMesh?obj.count:1);
      obj.getWorldPosition(V); L.list.push(tris+' '+geo.type.replace('Geometry','')+'/'+geo.attributes.position.count+' '+mat.type.replace('Mesh','').replace('Material','')+'#'+(mat.color?mat.color.getHexString():'')+(mat.map?'+map':'')+(mat.transparent?'+tr':'')+' @'+V.x.toFixed(2)+','+V.y.toFixed(2)+','+V.z.toFixed(2)); }
    return orig.apply(r, arguments); };`);
const out = {};
async function grab(name) {
  await T.waitFor('!window.__ice.rig.moving', 90000); await T.sleep(800);
  await I(`const L=window.__dl; L.list=[]; L.on=true; const G=I.G; G.renderer.render(G.scene,G.camera); L.on=false;`);
  out[name] = (await T.ev('window.__dl.list')).sort();
  console.log(name.padEnd(24), out[name].length, 'calls', out[name].reduce((n, x) => n + +x.split(' ')[0], 0), 'tris');
}
await I(`I.G.lockQuality=true`);
await T.sleep(1500);
for (const [nm, a] of [['left', -0.32], ['middle', 0], ['right', 0.32]]) {
  await I(`const r=I.rig; if(!window.__d0) window.__d0=r.cur.d.clone(); r.orbit=0; r.cur.d.copy(window.__d0).applyAxisAngle(new I.THREE.Vector3(0,1,0), ${a});`);
  await grab('title ' + nm);
}
await I(`I.rig.cur.d.copy(window.__d0); I.S.save.tut=1; I.unlockAll(); I.S.save.money=9999; I.S.save.served=20; I.startMode('free')`); await T.waitFor(`window.__ice.S.phase==='make'`, 30000);
await I(`I.goStation('vessel')`); await grab('vessel');
await I(`I.ST.stack.setVessel('cone'); I.goStation('scoop')`); await grab('scoop');
{ const [x, y] = await T.scr(`I.shop.tubs.find(t=>t.visible).userData.surf`);
  await T.drag(T.circle(x, y, 16, 8, 24), { until: `window.__ice.S.station==='work'`, step: 6 }); await grab('work'); await I(`I.goStation('scoop')`); }
await I(`I.goStation('mix')`); await grab('mix');
await I(`I.goStation('soft')`); await grab('soft');
await I(`I.goStation('butt')`); await grab('butt');
await I(`I.ST.stack.clear(); I.autoBuild({vessel:'waffle',pieces:[{type:'scoop',a:'strawberry'},{type:'scoop',a:'choco',b:'mint',ratio:1,mix:0},{type:'soft',a:'vanilla',b:'matcha'}],toppings:['cherry','colorspray','s_choco','wafer']}); I.goStation('top');`);
await grab('top');
fs.writeFileSync(process.argv[2] || 'drawlist.json', JSON.stringify(out, null, 1));
await T.done();
