import { defineConfig, type Plugin } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The loader that goes into the page in place of a plain script tag. The start screen is already showing when it
 * runs; it fetches game.js itself so that the gauge can show how much has arrived (0 → 40%), lets the browser draw
 * that, and only then runs the program (which builds the city in slices and moves the gauge on from 40%: SLICER below).
 * If anything about that fails it falls back to an ordinary script tag. It is a function: call it with the size of
 * game.js in bytes. Called with 0 it only sets up `window.gcLoad` (the single-file export does that, and then runs
 * the program it carries inside the page: tools/export/single.mjs).
 * The texts follow the language setting (the same `gc_settings` value the game reads). The page itself carries the
 * Japanese text, so in English the loader also rewrites the few fixed lines of the start screen.
 */
export const LOADER = `(function(SIZE){
var bar=document.getElementById('loadBar'),txt=document.getElementById('loadTxt'),en=false;
try{en=JSON.parse(localStorage.getItem('gc_settings')||'{}').lang==='en';}catch(e){}
function T(j,e){return en?e:j;}
function show(p,m){if(bar)bar.style.width=p+'%';if(txt)txt.textContent=m+' '+p+'%';}
function paint(fn){var d=false;function go(){if(!d){d=true;fn();}}requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(go,0);});});setTimeout(go,1500);}
window.gcLoad={show:show,paint:paint,t:T};
if(en){var q=function(i,m){var e=document.getElementById(i);if(e)e.firstChild.nodeValue=m;};
q('tapTxt','Getting ready…');q('loadTxt','Loading… 0%');q('loginBtn','Loading…');q('loadNote','Loading takes a moment. Please wait');
var sm=document.querySelector('#loadNote small');if(sm)sm.textContent='(The first load can take about a minute. It keeps working even when the bar seems to stop)';}
if(!SIZE)return;
var done=false,L1=T('プログラムを読み込み中…','Loading the game…');
function plain(){if(done)return;done=true;var s=document.createElement('script');s.src='./game.js';document.body.appendChild(s);}
function run(blob){if(done)return;done=true;show(40,T('街を建設中…','Building the city…'));paint(function(){var s=document.createElement('script');s.src=URL.createObjectURL(blob);s.onerror=function(){done=false;plain();};document.body.appendChild(s);});}
try{
show(0,L1);
fetch('./game.js').then(function(r){
if(!r.ok)throw new Error('game.js '+r.status);
if(!r.body||!r.body.getReader)return r.blob().then(run);
var rd=r.body.getReader(),parts=[],got=0;
return (function next(){return rd.read().then(function(x){
if(x.done)return run(new Blob(parts,{type:'text/javascript'}));
parts.push(x.value);got+=x.value.length;show(Math.min(39,Math.floor(got/SIZE*40)),L1);return next();});})();
}).catch(plain);
}catch(e){plain();}
})`;

// ---- building the city in slices ----
// The game's files build the whole city while they are being read in, and that used to be one long block during which
// the page could not draw or answer a tap. The files must still run in the same order, statement by statement (the
// layout hangs on one sequence of random numbers), so nothing is reordered: the finished game.js is turned into a
// generator and a small driver runs it a slice at a time, handing the page back to the browser in between.
//   - a slice ends at SLICE_MARK: one is put at the end of every numbered file, and wherever a source file says /*@slice*/
//   - the last two files (98_bridge, 99_start) and what follows them run in one piece: `window.GC` and the first frame
//     appear together
//   - the driver tells the page how far it is through `window.__gcStep(done, total)` (main.js moves the gauge)
// `npm run dev` does not slice (there the files are separate modules); the game is the same either way.
const SLICE_MARK = '__GC_SLICE__()';
const SLICED_FILE = /\/src\/(main|\d\d_\w+)\.js$/, UNSLICED_TAIL = /\/src\/9\d_\w+\.js$/;
const HEAD = '(function(){"use strict";', TAIL = '})();';
/** `n` = how many slices; the generator is the whole program */
const DRIVER = (n: number): [string, string] => [
  '(function(g,n){"use strict";var i=0,C=typeof MessageChannel!=="undefined"?new MessageChannel:null;'
  + 'function pump(){var t=Date.now(),r;do{r=g.next();i++;}while(!r.done&&Date.now()-t<28);'
  + 'if(r.done){if(C)C.port1.onmessage=null;return;}var f=window.__gcStep;if(f)f(i,n);if(C)C.port2.postMessage(0);else setTimeout(pump,0);}'
  + 'if(C)C.port1.onmessage=pump;pump();})((function*(){"use strict";',
  `})(),${n});`,
];
function sliceProgram(code: string): string {
  const body = code.trimEnd();
  if (!body.startsWith(HEAD) || !body.endsWith(TAIL)) throw new Error('game.js is not the one IIFE the slicer expects (did the build change?)');
  const parts = body.slice(HEAD.length, -TAIL.length).split(SLICE_MARK);
  if (parts.length < 20) throw new Error(`only ${parts.length - 1} slice marks survived the build: the slicer expects one per numbered file`);
  const [head, tail] = DRIVER(parts.length);
  const out = head + parts.join('(yield)') + tail + '\n';
  try { new Function(out); } catch (e) { throw new Error('the sliced game.js does not parse — a /*@slice*/ mark must be at the top level of a file, not inside a function: ' + (e as Error).message); }
  return out;
}

/** One classic script (`game.js`), so the build also runs inside a single HTML and in sandboxed hosts; the page loads it with LOADER. */
function classicScript(): Plugin {
  type Chunk = { type: string; fileName: string; code: string; gcSliced?: boolean };
  const game = (bundle: object | undefined): Chunk => {
    const chunk = Object.values(bundle ?? {}).find((c) => (c as Chunk).type === 'chunk' && (c as Chunk).fileName === 'game.js') as Chunk | undefined;
    if (!chunk || !chunk.code) throw new Error('game.js was not found in the bundle');
    if (!chunk.gcSliced) { chunk.code = sliceProgram(chunk.code); chunk.gcSliced = true; }
    return chunk;
  };
  return {
    name: 'grand-city-classic-script', apply: 'build', enforce: 'post',
    transform(code, id) {
      const file = id.split('?')[0].replace(/\\/g, '/');
      if (!SLICED_FILE.test(file)) return null;
      const out = code.split('/*@slice*/').join(`${SLICE_MARK};`) + (UNSLICED_TAIL.test(file) ? '' : `\n;${SLICE_MARK};\n`);
      return { code: out, map: null };
    },
    generateBundle(_o, bundle) { game(bundle); },
    transformIndexHtml(html, ctx) {
      const size = Buffer.byteLength(game(ctx.bundle).code);
      return html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '').replace('</body>', `<script id="gcBoot">${LOADER}(${size});</script>\n</body>`);
    },
  };
}

const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf8')) as { version: string };

export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [classicScript()],
  build: {
    target: 'es2019',
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
    modulePreload: false,
    rollupOptions: { output: { format: 'iife', entryFileNames: 'game.js', inlineDynamicImports: true } },
  },
  server: { port: 5173, strictPort: true },
});
