import { defineConfig, type Plugin } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The loader that goes into the page in place of a plain script tag. The start screen is already showing when it
 * runs; it fetches game.js itself so that the gauge can show how much has arrived (0 → 40%), lets the browser draw
 * that, and only then runs the program (building the city keeps the page busy for a while: the page says so).
 * If anything about that fails it falls back to an ordinary script tag. It is a function: call it with the size of
 * game.js in bytes. Called with 0 it only sets up `window.gcLoad` (the single-file export does that, and then runs
 * the program it carries inside the page: tools/export/single.mjs).
 */
export const LOADER = `(function(SIZE){
var bar=document.getElementById('loadBar'),txt=document.getElementById('loadTxt');
function show(p,m){if(bar)bar.style.width=p+'%';if(txt)txt.textContent=m+' '+p+'%';}
function paint(fn){var d=false;function go(){if(!d){d=true;fn();}}requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(go,0);});});setTimeout(go,1500);}
window.gcLoad={show:show,paint:paint};
if(!SIZE)return;
var done=false;
function plain(){if(done)return;done=true;var s=document.createElement('script');s.src='./game.js';document.body.appendChild(s);}
function run(blob){if(done)return;done=true;show(40,'街を建設中…');paint(function(){var s=document.createElement('script');s.src=URL.createObjectURL(blob);s.onerror=function(){done=false;plain();};document.body.appendChild(s);});}
try{
show(0,'プログラムを読み込み中…');
fetch('./game.js').then(function(r){
if(!r.ok)throw new Error('game.js '+r.status);
if(!r.body||!r.body.getReader)return r.blob().then(run);
var rd=r.body.getReader(),parts=[],got=0;
return (function next(){return rd.read().then(function(x){
if(x.done)return run(new Blob(parts,{type:'text/javascript'}));
parts.push(x.value);got+=x.value.length;show(Math.min(39,Math.floor(got/SIZE*40)),'プログラムを読み込み中…');return next();});})();
}).catch(plain);
}catch(e){plain();}
})`;

/** One classic script (`game.js`), so the build also runs inside a single HTML and in sandboxed hosts; the page loads it with LOADER. */
function classicScript(): Plugin {
  return {
    name: 'grand-city-classic-script', apply: 'build', enforce: 'post',
    transformIndexHtml(html, ctx) {
      const chunk = Object.values(ctx.bundle ?? {}).find((c) => c.type === 'chunk' && c.fileName === 'game.js');
      const size = chunk && chunk.type === 'chunk' ? Buffer.byteLength(chunk.code) : 0;
      if (!size) throw new Error('game.js was not found in the bundle: the loader needs its size');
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
