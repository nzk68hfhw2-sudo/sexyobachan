// Bundle src/main.js (+ the parts of three.js the game uses) into ONE classic script.
//   node tools/build.mjs            public build -> dist/game.js      minified, no debug handle (__ICE_DEBUG__ = false)
//   node tools/build.mjs --dev      debug build  -> devbuild/game.js  unminified, window.__ice for tools/*.mjs
//   add --report to print where the bytes of the bundle come from
//   add --no-trim to leave three.js as it is apart from tree shaking (to compare against when in doubt)
// three.js is bundled from its source modules (three/src) so that only what is imported ends up in the file.
// On top of tree shaking, trimThree() below removes shader text and code that cannot run in this game; every
// removal is decided from the game's own sources at build time and is listed in the build output.
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const dev = process.argv.includes('--dev'), report = process.argv.includes('--report'), noTrim = process.argv.includes('--no-trim');
const outdir = dev ? 'devbuild' : 'dist', outfile = outdir + '/game.js';
const threeDir = path.resolve('node_modules/three');
const rel = (p) => path.relative(threeDir, p).split(path.sep).join('/');
const gameSrc = fs.readdirSync('src').filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync('src/' + f, 'utf8')).join('\n');

// ---- shader features the game never switches on ---------------------------------------------------------
// [name, pattern looked for in src/*.js (the chunks are kept if it is found), preprocessor guard, chunk names]
// A chunk is only replaced when ALL of its text sits inside #if blocks on that guard (checked below), so the
// GLSL that reaches the compiler is unchanged for every material the game can create.
const FEATURES = [
  ['transmission', /\btransmission\b/, /USE_TRANSMISSION\b/, ['transmission_pars_fragment', 'transmission_fragment']],
  ['iridescence', /\biridescence/, /USE_IRIDESCENCE\b/, ['iridescence_fragment', 'iridescence_pars_fragment']],
  ['alphaHash', /\balphaHash\b/, /USE_ALPHAHASH\b/, ['alphahash_pars_fragment', 'alphahash_fragment']],
  ['skinning', /SkinnedMesh|Skeleton/, /USE_SKINNING\b/, ['skinbase_vertex', 'skinning_pars_vertex', 'skinning_vertex', 'skinnormal_vertex']],
  ['batching', /BatchedMesh/, /USE_BATCHING(_COLOR)?\b/, ['batching_pars_vertex', 'batching_vertex']],
  ['morph targets', /morphAttributes|morphTarget/, /USE_MORPH(TARGETS|NORMALS|COLORS)\b|USE_INSTANCING_MORPH\b/, ['morphcolor_vertex', 'morphinstance_vertex', 'morphnormal_vertex', 'morphtarget_pars_vertex', 'morphtarget_vertex']],
  ['clipping planes', /clippingPlanes|clipShadows|localClippingEnabled/, /NUM_CLIPPING_PLANES > 0/, ['clipping_planes_fragment', 'clipping_planes_pars_fragment', 'clipping_planes_pars_vertex', 'clipping_planes_vertex']],
  ['logarithmic depth', /logarithmicDepthBuffer/, /USE_LOGDEPTHBUF\b/, ['logdepthbuf_fragment', 'logdepthbuf_pars_fragment', 'logdepthbuf_pars_vertex', 'logdepthbuf_vertex']],
  ['fog', /\bfog\b|\bFog(Exp2)?\b/i, /USE_FOG\b/, ['fog_vertex', 'fog_pars_vertex', 'fog_fragment', 'fog_pars_fragment']],
  ['displacementMap', /displacementMap/, /USE_DISPLACEMENTMAP\b/, ['displacementmap_vertex', 'displacementmap_pars_vertex']],
  ['lightMap', /lightMap/, /USE_LIGHTMAP\b/, ['lightmap_pars_fragment']],
  ['aoMap', /aoMap/, /USE_AOMAP\b/, ['aomap_fragment', 'aomap_pars_fragment']],
  ['specularMap', /specularMap/, /USE_SPECULARMAP\b/, ['specularmap_fragment', 'specularmap_pars_fragment']],
  ['dithering', /dithering/, /DITHERING\b/, ['dithering_fragment', 'dithering_pars_fragment']],
];
// built-in shaders that belong to one material class: unused when that class is not in the bundle
const LIB_OWNER = { meshlambert: 'MeshLambertMaterial', meshphong: 'MeshPhongMaterial', meshtoon: 'MeshToonMaterial', meshmatcap: 'MeshMatcapMaterial', meshnormal: 'MeshNormalMaterial', points: 'PointsMaterial', linedashed: 'LineDashedMaterial', shadow: 'ShadowMaterial', sprite: 'SpriteMaterial' };
const LIB_TRIGGER = { vsm: /VSMShadowMap/, distanceRGBA: /PointLight/ }; // kept when the game mentions these

// same clean-up three.js applies to its own builds (comments, blank lines) plus indentation
const glslMin = (s) => s.trim().replace(/\r/g, '').replace(/[ \t]*\/\/.*\n/g, '').replace(/[ \t]*\/\*[\s\S]*?\*\//g, '').replace(/\n[ \t]+/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n');
// true when every line of the chunk is inside a top level #if/#ifdef whose condition matches guard (no #else there)
function fullyGuarded(src, guard) {
  let depth = 0, blocks = 0;
  for (const line of src.split('\n')) {
    const l = line.trim(); if (!l) continue;
    if (/^#\s*if/.test(l)) { if (depth === 0) { if (!guard.test(l) || /^#\s*ifndef/.test(l) || /!\s*defined/.test(l)) return false; blocks++; } depth++; }
    else if (/^#\s*endif/.test(l)) depth--;
    else if (depth === 0) return false;
    else if (depth === 1 && /^#\s*(else|elif)/.test(l)) return false;
  }
  return depth === 0 && blocks > 0;
}
const trimmed = [];
const includesOf = (s) => { const out = []; s.replace(/#include +<([\w\d./]+)>/g, (m, n) => out.push(n)); return out; };
const chunkDir = path.join(threeDir, 'src/renderers/shaders/ShaderChunk'), libDir = path.join(threeDir, 'src/renderers/shaders/ShaderLib');
const chunkSrc = (n) => { const m = /\/\* glsl \*\/`([\s\S]*?)`/.exec(fs.readFileSync(path.join(chunkDir, n + '.glsl.js'), 'utf8')); return m ? glslMin(m[1]) : null; };

// plan: which chunks / library shaders are replaced. used = three source files present in a plain (untrimmed) public bundle
function planTrim(used) {
  const plan = { chunk: {}, lib: {} };
  const has = (cls) => used.some((f) => f.endsWith('/' + cls + '.js'));
  for (const [name, trigger, guard, chunks] of FEATURES) {
    if (trigger.test(gameSrc)) continue;
    for (const c of chunks) { const s = chunkSrc(c); if (s == null) continue; if (fullyGuarded(s, guard)) plan.chunk[c] = name; else console.log('  [trim] kept ' + c + ' (not entirely inside its #if guard)'); }
  }
  for (const f of fs.readdirSync(libDir)) {
    const n = f.replace('.glsl.js', '');
    if ((LIB_OWNER[n] && !has(LIB_OWNER[n])) || (LIB_TRIGGER[n] && !LIB_TRIGGER[n].test(gameSrc))) plan.lib[n] = LIB_OWNER[n] || n;
  }
  // chunks that no remaining shader includes (directly, through another chunk, or from JS in the bundle / the game)
  const need = new Set(), todo = [];
  const add = (txt) => { for (const n of includesOf(txt)) if (!need.has(n)) { need.add(n); todo.push(n); } };
  for (const f of fs.readdirSync(libDir)) if (!plan.lib[f.replace('.glsl.js', '')]) add(fs.readFileSync(path.join(libDir, f), 'utf8'));
  const names = fs.readdirSync(chunkDir).map((f) => f.replace('.glsl.js', ''));
  for (const f of used) {
    if (f.endsWith('.glsl.js')) continue;
    const txt = fs.readFileSync(path.join(threeDir, f), 'utf8'); add(txt);
    // JS that names a chunk in any other way (ShaderChunk[ 'x' ] in WebGLProgram, direct imports in ShaderMaterial)
    if (!f.endsWith('/ShaderChunk.js')) for (const n of names) if (!need.has(n) && new RegExp('\\b' + n + '\\b').test(txt)) { need.add(n); todo.push(n); }
  }
  add(gameSrc);
  while (todo.length) { const n = todo.pop(); if (fs.existsSync(path.join(chunkDir, n + '.glsl.js'))) add(fs.readFileSync(path.join(chunkDir, n + '.glsl.js'), 'utf8')); }
  for (const f of fs.readdirSync(chunkDir)) { const n = f.replace('.glsl.js', ''); if (!need.has(n) && !plan.chunk[n]) plan.chunk[n] = 'not included by any shader left'; }
  return plan;
}
const why = (what, name) => JSON.stringify('#error ' + what + ' was removed from this build because the game does not use ' + name.replace(/[^\w ]/g, ' ') + ', see tools/build.mjs');

function threePlugin(plan) {
  return {
    name: 'three-src',
    setup(b) {
      b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(threeDir, 'src/Three.js') }));
      // The game never loads anything over the network. three.js ships file loaders; should one ever be bundled,
      // its network call is cut out here so that the finished file contains no fetch() at all.
      b.onLoad({ filter: /three[\\/](src[\\/]loaders|examples)[\\/].*\.js$/ }, async (args) => {
        const code = await fs.promises.readFile(args.path, 'utf8');
        if (!/\bfetch\b/.test(code)) return null;
        return { contents: 'const __noNet = () => Promise.reject(new Error("network disabled"));\n' + code.replace(/\bfetch\b/g, '__noNet'), loader: 'js' };
      });
      b.onLoad({ filter: /\.glsl\.js$/ }, async (args) => {
        const file = rel(args.path), name = path.basename(args.path, '.glsl.js'), isLib = file.includes('/ShaderLib/');
        let code = await fs.promises.readFile(args.path, 'utf8');
        const tag = plan && (isLib ? plan.lib[name] : plan.chunk[name]);
        code = code.replace(/\/\* glsl \*\/`([\s\S]*?)`/g, (m, body) => {
          const min = glslMin(body);
          if (!tag) return JSON.stringify(min);
          trimmed.push([name, min.length]);
          // unused text is replaced by nothing; where a preprocessor guard exists, an #error behind the same guard explains a later surprise
          if (isLib) return why(name, tag);
          const f = FEATURES.find((x) => x[0] === tag); if (!f) return '""';
          const guards = min.split('\n').filter((l) => /^#\s*if/.test(l) && f[2].test(l));
          return JSON.stringify(guards[0] + '\n') + '+' + why(name, tag) + '+"\\n#endif"';
        });
        return { contents: code, loader: 'js' };
      });
      // WebXR: the renderer always creates its XR manager, but a session can only start when the application asks for
      // one, which this game never does. The stand-in answers exactly like the real manager does without a session.
      if (plan) b.onLoad({ filter: /three[\\/]src[\\/]renderers[\\/]webxr[\\/]WebXRManager\.js$/ }, () => {
        trimmed.push(['WebXRManager', 0]);
        return { loader: 'js', contents: `import { EventDispatcher } from '../../core/EventDispatcher.js';
class WebXRManager extends EventDispatcher {
  constructor() { super(); this.cameraAutoUpdate = true; this.enabled = false; this.isPresenting = false; }
  getSession() { return null; }
  getEnvironmentBlendMode() {}
  hasDepthSensing() { return false; }
  getDepthSensingMesh() { return null; }
  updateCamera() {}
  getCamera() { return null; }
  setAnimationLoop() {}
  dispose() {}
}
export { WebXRManager };` };
      });
    },
  };
}
const options = (plan, o) => Object.assign({
  plugins: [threePlugin(plan)],
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  target: ['es2018', 'safari13'],
  sourcemap: false,
  charset: 'ascii',
  legalComments: 'none',
  banner: { js: '/*! Tanoshii Ice-ya san - single file build (three.js bundled, MIT) */' },
  metafile: true,
  logLevel: 'warning',
}, o);
const threeFiles = (meta) => { const inp = Object.values(meta.outputs)[0].inputs; return Object.keys(inp).filter((k) => inp[k].bytesInOutput > 0 && k.includes('node_modules/three/')).map((k) => k.slice(k.indexOf('node_modules/three/') + 19)); };

// pass 1: the public bundle without any trimming, in memory, only to learn which three.js modules the game pulls in
const probe = await build(options(null, { minify: true, write: false, define: { __ICE_DEBUG__: 'false' } }));
const plan = noTrim ? null : planTrim(threeFiles(probe.metafile));
// pass 2: the real build. The debug build is trimmed exactly like the public one, so the test scenarios exercise what ships.
fs.mkdirSync(outdir, { recursive: true });
const r = await build(options(plan, { minify: !dev, outfile, define: { __ICE_DEBUG__: dev ? 'true' : 'false' } }));
if (dev) fs.copyFileSync('dist/index.html', 'devbuild/index.html');

const buf = fs.readFileSync(outfile);
const src = dev ? buf.toString('utf8').replace(/^\s*(\/\*|\*|\/\/).*$/gm, '') : buf.toString('utf8'); // (the unminified build keeps some comments)
console.log(`built ${outfile}  ${buf.length} bytes (${(buf.length / 1024).toFixed(0)} KB), gzip ${zlib.gzipSync(buf, { level: 9 }).length} bytes` + (dev ? '  [debug build: window.__ice, not for publishing]' : ''));
if (plan) {
  if (process.env.TRIM_LIST) console.log('  [trim] ' + trimmed.map((t) => t[0] + ':' + t[1]).join(' '));
  console.log(`  [trim] ${trimmed.length - 1} unused shader texts (${trimmed.reduce((a, t) => a + t[1], 0)} chars) and the WebXR manager left out: ` + [...new Set(Object.values(plan.lib).concat(Object.values(plan.chunk)))].join(', '));
} else console.log('  [trim] off (--no-trim)');
const bad = [/\bfetch\b/, /XMLHttpRequest/, /\bimport\s*\(/, /new\s+Worker/, /importScripts/, /WebSocket/, /sendBeacon/, /EventSource/];
let hits = 0;
for (const b of bad) { const m = src.match(new RegExp(b.source, 'g')); if (m) { hits += m.length; console.log('  [scan] ' + b.source + ' x' + m.length); } }
if (!hits) console.log('  [scan] clean: no fetch / XHR / import() / Worker / WebSocket / sendBeacon / EventSource');
if (!dev) {
  // the public file must not carry the debug handle
  const leak = src.match(/__ice(?!Ready|Loaded)\w*/g);
  if (leak) { console.error('  [check] FAILED: debug handle left in the public build: ' + [...new Set(leak)].join(', ')); process.exitCode = 1; } else console.log('  [check] no debug handle (window.__ice) in the public build');
}
if (report) {
  const inp = Object.values(r.metafile.outputs)[0].inputs, g = {};
  for (const k in inp) {
    const i = k.indexOf('node_modules/three/'); let key = k;
    if (i >= 0) { const p = k.slice(i + 19).split('/'); key = 'three: ' + (p[0] === 'examples' ? 'examples' : p[1] === 'renderers' ? (p[2] === 'shaders' ? 'shader text' : p[2] === 'webxr' ? 'webxr' : 'renderer') : p[1].replace('.js', '')); }
    g[key] = (g[key] || 0) + inp[k].bytesInOutput;
  }
  let three = 0; for (const k in g) if (k.startsWith('three')) three += g[k];
  console.log('  [report] three.js total ' + three + ' bytes, game code ' + (buf.length - three) + ' bytes');
  for (const [k, v] of Object.entries(g).sort((a, b) => b[1] - a[1])) if (v > 0) console.log('    ' + String(v).padStart(8) + '  ' + k);
}
