// =====================================================================
// CITY LOOK — what makes the town look lived in, all of it drawn by code (no files):
//   - windows with rooms behind the glass, lit one by one as it gets dark (高 and up; a patch on the wall material)
//   - the road surface: kerb lines, manholes, worn patches, and puddles that mirror the street lamps in the rain;
//     paving stones and the yellow guide strip on the pavements (高 and up)
//   - things on roofs and walls: parapets with a rail, air conditioners, water tanks, masts, drain pipes, fire escapes (高 and up, instanced)
//   - residents: different builds and clothes, some sit on benches, some stand talking (every level: it costs nothing to draw)
// 低 and 中 keep the materials and the draw calls they had. Own random numbers: the layout hangs on rand() in main.js.
// =====================================================================
import './62_interiors.js'; // load order: the previous file first
import * as THREE from 'three';
import { Acc, CELL, CURB, HALF, MATS, ROAD, blocks, camera, chunkFar, chunkInstances, col, player, scene, solidAt } from './main.js';
import { growing, ruins } from './10_destroy.js';
import { npcs } from './12_npc.js';
import { tod } from './24_time.js';
import { onFrame, onLevel } from './50_gfx.js';
import { weather } from './51_sky.js';
import { benches } from './52_district.js';

const U = { lit: { value: 0.3 }, night: { value: 0 }, wet: { value: 0 }, sky: { value: scene.fog.color } };
const VERT = (s, wp) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vWn;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvWp=${wp};vWn=normal;`); };
const FRAG = (s, head, map) => { let f = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vWn;' + head); for (const k in map) f = f.replace(`#include <${k}>`, map[k].replace('@', `#include <${k}>`)); s.fragmentShader = f; };

// ---------------------------------------------------------------- windows
// Each bay of the wall texture (8 x 8 to a tile, 3.5 m a bay) is a room: the ray from the eye goes on through the glass
// to the room's back wall, side walls, floor or ceiling. Rooms differ by a hash of bay and wall. Far away (bays smaller
// than a few pixels) the wall texture takes over again, and a building that has come down (its wall no longer as tall as
// its texture says) has no rooms and no light at all.
const WIN = { glass: [3, 4, 61, 60, 1], office: [14, 12, 50, 50, 1], brick: [14, 12, 50, 50, 1], ware: [18, 28, 46, 42, 0] }; // the glass of one bay in 64ths, and whether street level has shop windows
function winShader(s, t) {
  const w = WIN[t];
  Object.assign(s.uniforms, { uWin: { value: new THREE.Vector4(w[0] / 64, w[1] / 64, w[2] / 64, w[3] / 64) }, uShop: { value: w[4] }, uLit: U.lit, uSky: U.sky });
  VERT(s, 'position');
  FRAG(s, 'uniform vec4 uWin;uniform float uShop,uLit;uniform vec3 uSky;float wOk=1.,wM=0.;vec3 wE=vec3(0.);', {
    map_fragment: `@
if(vWn.y<.5){
vec2 c=vMapUv*8.,f=fract(c);float fw=max(fwidth(c.x),fwidth(c.y)),wid=floor(dot(vWp.xz,abs(vWn.xz))*2.);
wOk=step(abs(vMapUv.y*28.-vWp.y),.4);
float shop=step(c.y,1.)*uShop*step(.4,fract(wid*.37));
vec4 w=mix(uWin,vec4(.05,.1,.95,.82),shop);
vec2 a=smoothstep(w.xy-fw,w.xy+fw,f)*(1.-smoothstep(w.zw-fw,w.zw+fw,f));
wM=wOk*a.x*a.y*(1.-smoothstep(.12,.35,fw));
if(wM>0.){
vec3 V=vWp-cameraPosition,d=vec3(dot(V,vec3(vWn.z,0.,-vWn.x)),V.y,-dot(V,vWn)*.7)+1e-5;
vec3 e=(step(0.,d)-vec3(f,0.))/d;float k=min(e.x,min(e.y,e.z));
vec3 q=vec3(f,0.)+d*k;
float h=fract(sin(dot(floor(c)+wid,vec2(12.9898,78.233)))*43758.5453),h2=fract(h*61.7),h3=fract(h*517.3);
vec3 wl=mix(mix(vec3(.82,.74,.62),vec3(.62,.72,.82),h2),.55+.45*cos(6.283*(h+vec3(0.,.33,.67))),shop*.6);
vec3 rc=k==e.z?wl*(q.y<.3+.2*h3?.5:1.)*(abs(q.x-h3)<.13&&q.y<.78?.62:1.)*mix(1.,.7+.3*step(.5,fract(q.y*5.)),shop):k==e.y?(d.y>0.?vec3(.95):vec3(.42,.34,.27)):wl*.72;
rc*=1.-.45*q.z;
float bl=(1.-shop)*step(.7,h2)*step(1.-h3*.8,(f.y-w.y)/(w.w-w.y));
rc=mix(rc,vec3(.86,.83,.76)*(.8+.2*step(.5,fract(f.y*36.))),bl);
float fr=pow(1.-abs(dot(normalize(V),vWn)),3.);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(rc*.38,uSky*.7,.15+.6*fr),wM);
wE=rc*mix(vec3(1.,.82,.58),vec3(.8,.92,1.),step(.78,h3))*step(h,uLit+shop)*(.55+.45*h2+shop*.25)*(1.-bl*.5);
}}`,
    roughnessmap_fragment: '@\nroughnessFactor=mix(roughnessFactor,.1,wM);',
    emissivemap_fragment: 'totalEmissiveRadiance*=mix(texture2D(emissiveMap,vEmissiveMapUv).rgb*wOk,wE,wM);',
  });
}

// ---------------------------------------------------------------- the road surface
// The roads are one slab; everything here is worked out from where the pixel is. Street lamps stand at the same places on
// every block, so their mirror image in a wet road is found without a list: follow the reflected ray up to the height
// of a lamp and see how near one it comes out.
const F1 = (v) => v.toFixed(1);
function roadShader(s) {
  Object.assign(s.uniforms, { uWet: U.wet, uNight: U.night });
  VERT(s, '(modelMatrix*vec4(position,1.)).xyz');
  FRAG(s, 'uniform float uWet,uNight;float rP=0.;', {
    color_fragment: `@
if(vWn.y>.5){
vec2 p=vWp.xz+${F1(HALF)},l=mod(p,${F1(CELL)});bool a=l.x<${F1(ROAD)},b=l.y<${F1(ROAD)};
rP=smoothstep(.15,.6,sin(p.x*.23+sin(p.y*.11)*2.)*sin(p.y*.19+sin(p.x*.13)*2.));
diffuseColor.rgb*=.93+.07*sin(p.x*.9+sin(p.y*.7)*3.)*sin(p.y*1.1)-.1*rP*uWet;
if(a!=b){
vec2 m=a?vec2(l.x,p.y):vec2(l.y,p.x);float fw=fwidth(m.x)+fwidth(m.y),far=1.-smoothstep(.1,.5,fw);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.68,.62),(1.-smoothstep(.07,.07+fw,abs(abs(m.x-9.)-8.3)))*far*.8);
float k=floor(m.y/26.),h=fract(sin(k*12.9898+floor(p.x/88.)*78.233+float(a))*43758.5453);
float r=length(m-vec2(h<.5?4.6:13.4,(k+.25+.5*fract(h*7.))*26.));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.2,.22)*(.75+.25*step(.5,fract(r*7.))),(1.-smoothstep(.5,.5+fw,r))*far);
}}`,
    roughnessmap_fragment: '@\nroughnessFactor=mix(roughnessFactor,.05,rP*uWet);',
    emissivemap_fragment: `@
if(uWet*uNight>.01&&vWn.y>.5){
vec3 V=normalize(vWp-cameraPosition);float t=6.3/max(-V.y,.03);
vec2 q=mod(vWp.xz+V.xz*t+${F1(HALF - ROAD)},${F1(CELL)});
vec2 n=mix(mix(mix(vec2(1.2),vec2(35.),step(18.1,q)),vec2(68.8),step(51.9,q)),vec2(89.2),step(79.,q)),d=q-n,hd=normalize(V.xz);
float al=dot(d,hd),ac=d.x*hd.y-d.y*hd.x,sa=.3+.015*t,sl=1.+.3*t;
totalEmissiveRadiance+=vec3(1.,.8,.5)*exp(-ac*ac/(sa*sa)-al*al/(sl*sl))*step(.1,abs(n.x-35.)+abs(n.y-35.))*uWet*uNight*(.45+.55*rP)*(1.-smoothstep(60.,140.,t));
}`,
  });
}
// the pavements: paving stones, a pale kerb stone along the edge, and the yellow guide strip for the blind
function walkShader(s) {
  VERT(s, 'position');
  FRAG(s, '', {
    color_fragment: `@
if(vWn.y>.5&&vWp.y<.265){
vec2 l=mod(vWp.xz+${F1(HALF - ROAD)},${F1(CELL)}),t=vWp.xz/.75,j=abs(fract(t)-.5);
float e=min(min(l.x,l.y),min(70.-l.x,70.-l.y)),fw=fwidth(vWp.x)+fwidth(vWp.z),far=1.-smoothstep(.04,.25,fw);
diffuseColor.rgb*=1.-far*(.2*smoothstep(.45-fw*1.4,.46,max(j.x,j.y))+.06*fract(sin(dot(floor(t),vec2(12.9898,78.233)))*43758.5453)-.03);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.66,.1),(1.-smoothstep(.15,.15+fw,abs(e-1.9)))*(1.-smoothstep(.3,1.5,fw))*.7);
diffuseColor.rgb*=1.+.16*step(e,.3);
}`,
  });
}
let on = false;
function setMats() {
  const set = (m, fn, key) => { if (on) { m.onBeforeCompile = fn; m.customProgramCacheKey = () => key; } else { delete m.onBeforeCompile; delete m.customProgramCacheKey; } m.needsUpdate = true; };
  for (const t in MATS) set(MATS[t], (s) => winShader(s, t), 'gcWin');
  set(scene.userData.roadMat, roadShader, 'gcRoad'); set(scene.userData.groundMat, walkShader, 'gcWalk');
}

// ---------------------------------------------------------------- roofs and walls
const lots = []; // { r, its, gone }: what stands on one building; it goes when the building does and comes back with it
const mine = []; // chunk meshes of this file: { m, x, z, far }
const O = new THREE.Object3D(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
function boxGeo(list) { const a = new Acc(); for (const [x0, y0, z0, x1, y1, z1, c] of list) { const cc = col(c); a.box(x0, y0, z0, x1, y1, z1, cc, cc); } return a.geometry(); }
function build() {
  const para = [], ac = [], pipe = [], esc = [], tank = [];
  const rects = [...ruins, ...growing].map((q) => q.r); for (const row of blocks) for (const b of row) rects.push(...b.rects);
  for (const r of rects) {
    if (r.tower || !r.acc) continue;
    let s = (r.x0 * 7919 + r.z0 * 104729) | 0; const rnd = () => { s = (s * 1664525 + 1013904223) | 0; return (s >>> 0) / 4294967296; }; // each building has its own numbers: the same things whatever order they are met in
    const its = [], put = (list, x, y, z, ry, sx = 1, sy = 1, sz = 1) => { O.position.set(x, y, z); O.rotation.y = ry; O.scale.set(sx, sy, sz); O.updateMatrix(); const it = { x, z, matrix: O.matrix.clone() }; list.push(it); its.push(it); };
    const x0 = r.x0 + r.ix, x1 = r.x1 - r.ix, z0 = r.z0 + r.iz, z1 = r.z1 - r.iz, w = x1 - x0, d = z1 - z0, H = r.h - r.base, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    // parapet with a rail, all round the top
    put(para, cx, r.h, z1 - 0.1, 0, w); put(para, cx, r.h, z0 + 0.1, 0, w); put(para, x0 + 0.1, r.h, cz, Math.PI / 2, d); put(para, x1 - 0.1, r.h, cz, Math.PI / 2, d);
    // air conditioners in a row along one edge (big machines on the towers), clear of the middle of the roof
    if (w > 7 && d > 7) { const n = 1 + Math.floor(rnd() * 3), k = H > 45 ? 2.2 : 1, e = rnd() < 0.5, u0 = (e ? x0 : z0) + 1.5 + rnd() * Math.max(0, (e ? w : d) - 3 - n * 1.4 * k); for (let i = 0; i < n; i++) put(ac, e ? u0 + i * 1.4 * k : x0 + 1.2 * k, r.h, e ? z0 + 1.2 * k : u0 + i * 1.4 * k, e ? 0 : Math.PI / 2, k, k, k); }
    // a drain pipe down one corner (to the top of the lower part, where the building steps back)
    const ph = r.sb ? H * r.sb : H, f = Math.floor(rnd() * 4), u = rnd();
    put(pipe, f & 1 ? r.x1 - 0.7 : r.x0 + 0.7, r.base, f & 2 ? r.z1 : r.z0, f & 2 ? 0 : Math.PI, 1, ph);
    // midtown and downtown: a panel water tank in the far corner; a mast on the tall ones
    if (w > 10 && d > 10 && r.b.kind !== 'res' && r.b.kind !== 'harbor' && rnd() < 0.4) { const k = 1 + rnd() * 0.5; put(tank, x1 - 2.4 * k, r.h, z1 - 2.2 * k, f * 1.5708, k, k, k); }
    if (H > 60 && rnd() < 0.6) put(pipe, x0 + 1.5, r.h, z1 - 1.5, 0, 1.5, 6 + rnd() * 9, 1.5);
    // a fire escape on brick and stone walls of ordinary height: a landing and a flight of steps for every floor
    const m = r.acc.mesh.material;
    if ((m === MATS.brick || m === MATS.office) && !r.sb && H > 9 && H < 44 && rnd() < 0.55) {
      const along = f & 1 ? d : w; if (along > 8) { const v = (u - 0.5) * (along - 6); for (let y = 3.5; y < H - 1; y += 3.5) put(esc, f & 1 ? (f & 2 ? r.x1 : r.x0) : cx + v, r.base + y, f & 1 ? cz + v : (f & 2 ? r.z1 : r.z0), [Math.PI, -Math.PI / 2, 0, Math.PI / 2][f]); }
    }
    lots.push({ r, its, gone: false });
  }
  const lam = new THREE.MeshLambertMaterial({ vertexColors: true }), n0 = chunkFar.length, steps = [];
  for (let i = 0; i < 6; i++) steps.push([-1 + i * 0.36, i * 0.58, 0.12, -0.6 + i * 0.36, i * 0.58 + 0.07, 0.55, 0x3a3d45]);
  chunkInstances(para, boxGeo([[-0.5, 0, -0.1, 0.5, 0.42, 0.1, 0x8f9298], [-0.5, 0.84, -0.03, 0.5, 0.9, 0.03, 0x3a3d45]]), lam, 340);
  chunkInstances(ac, boxGeo([[-0.5, 0.08, -0.28, 0.5, 0.8, 0.28, 0xd6d9dc], [-0.38, 0.16, 0.28, 0.16, 0.72, 0.3, 0x2a2d33], [-0.46, 0, -0.25, -0.36, 0.08, 0.25, 0x4a4e58], [0.36, 0, -0.25, 0.46, 0.08, 0.25, 0x4a4e58]]), lam, 200);
  chunkInstances(tank, boxGeo([[-1.1, 0.9, -0.9, 1.1, 2.3, 0.9, 0xd8d2c4], [-1.12, 1.56, -0.92, 1.12, 1.62, 0.92, 0x9a968c], [-1, 0, -0.8, -0.86, 0.9, -0.66, 0x4a4e58], [0.86, 0, -0.8, 1, 0.9, -0.66, 0x4a4e58], [-1, 0, 0.66, -0.86, 0.9, 0.8, 0x4a4e58], [0.86, 0, 0.66, 1, 0.9, 0.8, 0x4a4e58], [1.1, 0, -0.12, 1.16, 2.3, 0.12, 0x4a4e58]]), lam, 320);
  chunkInstances(pipe, boxGeo([[-0.07, 0, 0, 0.07, 1, 0.14, 0x6b7078]]), lam, 220);
  chunkInstances(esc, boxGeo([[-1.3, -0.08, 0, 1.3, 0, 0.95, 0x3a3d45], [-1.3, 0.95, 0.9, 1.3, 1, 0.95, 0x3a3d45], [-1.3, 0.5, 0.91, 1.3, 0.54, 0.94, 0x3a3d45], [-1.3, 0, 0.9, -1.24, 1, 0.95, 0x3a3d45], [1.24, 0, 0.9, 1.3, 1, 0.95, 0x3a3d45], ...steps]), lam, 260);
  mine.push(...chunkFar.splice(n0)); // this file shows and hides its own meshes: they are off altogether below 高
}
let built = false, lotT = 0;
onLevel((P) => {
  if (on === P.post) return;
  on = P.post; setMats();
  if (on && !built) { built = true; build(); }
  for (const c of mine) c.m.visible = false;
});
onFrame((dt) => {
  const e = Math.max(0, Math.min(1, (tod.emi - 0.35) / 1.35));
  U.lit.value = 0.1 + 0.3 * e; U.night.value = Math.min(1, e * 1.25); U.wet.value = weather.wet;
  if (!on) return;
  for (const c of mine) c.m.visible = Math.hypot(c.x - camera.position.x, c.z - camera.position.z) < c.far;
  if ((lotT -= dt) > 0) return; lotT = 0.4;
  for (const p of lots) {
    const gone = !!p.r.dead; if (gone === p.gone) continue; p.gone = gone;
    for (const it of p.its) { it.m.setMatrixAt(it.k, gone ? Z : it.matrix); it.m.instanceMatrix.needsUpdate = true; }
  }
});
export function lookInfo() { return { on, lots: lots.length, meshes: mine.length, shown: mine.filter((c) => c.m.visible).length, hidden: lots.filter((p) => p.gone).length, lit: U.lit.value, sit: npcs.filter((n) => n.act === 2).length, talk: npcs.filter((n) => n.act === 1).length }; }

// ---------------------------------------------------------------- residents
/** a new resident: build, clothes, and what they are doing (0 walking, 1 standing — talking if somebody joins, 2 sitting on a bench) */
export function npcLook(n) {
  n.w = 0.84 + Math.random() * 0.4; n.h2 = Math.random(); n.sat = 0.25 + Math.random() * 0.5; n.lum = 0.55 + Math.random() * 0.33;
  if (n.bench) n.bench.o = null;
  n.act = 0; n.mate = n.bench = null;
  if (n.ty) return;
  const q = Math.random(), p = player.pos, m = npcs[n.i ^ 1];
  if (q < 0.1) {
    const near = benches.filter((b) => { const d = Math.hypot(b[0] - p.x, b[1] - p.z); return !b.o && d > 8 && d < 130; }), b = near[Math.floor(Math.random() * near.length)];
    if (b) { b.o = n; n.bench = b; n.act = 2; n.x = b[0]; n.z = b[1]; n.yaw = b[2] + Math.PI; n.at = 25 + Math.random() * 60; }
  } else if (q < 0.3 && (n.x + HALF - ROAD + CELL) % CELL < CELL - ROAD && (n.z + HALF - ROAD + CELL) % CELL < CELL - ROAD) { // on a pavement, never in the road
    n.act = 1; n.at = 15 + Math.random() * 30;
    if (m && m.act === 1 && !m.mate && m.st === 0) { const x = m.x + Math.sin(m.yaw) * 0.95, z = m.z + Math.cos(m.yaw) * 0.95; if (!solidAt(x, 1, z, 0.3)) { n.x = x; n.z = z; n.y = m.y; n.yaw = m.yaw + Math.PI; n.mate = m; m.mate = n; n.at = m.at; } }
  }
  n.ax = n.x; n.az = n.z;
}
/** what a calm resident is doing now: 0 walking on, 1 standing (talking, if n.mate is still there), 2 sitting. 12_npc.js poses them. */
export function npcIdle(n, dt) {
  if (!n.act) return 0;
  n.at -= dt;
  if (n.at <= 0 || n.x !== n.ax || n.z !== n.az) { if (n.bench) n.bench.o = null; n.act = 0; n.bench = null; return 0; } // time to go, or something moved them
  return n.act;
}
