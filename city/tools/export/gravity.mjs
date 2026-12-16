// Makes dist/gravity.js: the whole game as ONE script, for hosts that accept nothing but <script src="…"> from
// another site (Gravity: an iframe stays black and fetch() is refused there). The host's short loader page has a
// single line, <script src="https://<the Netlify site>/gravity.js"></script>, so THE FILE NAME MUST NOT CHANGE.
//   node tools/export/gravity.mjs        (run `npm run build` first; export:netlify runs this by itself)
// Everything is taken from dist/, so a new build only needs this script run again:
//   1. the page's <style> blocks and <body> markup are put into the host page (pictures point at the Netlify site);
//   2. the page's own inline scripts run (zoom guard, and the loading gauge without its download of game.js);
//   3. every file in dist/assets/ that the game reads with fetch() is carried inside the script, and fetch() is
//      wrapped to answer from it (and to answer blob: addresses, which the model loader uses for textures);
//   4. game.js follows, with each "assets/…" address made absolute.
// Pictures, the <audio> music and the fonts are still loaded from the Netlify site (keep its _headers file).
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DIST = join(root, 'dist');
for (const f of ['index.html', 'game.js', 'assets']) if (!existsSync(join(DIST, f))) throw new Error(`dist/${f} is missing — run "npm run build" first`);
const html = readFileSync(join(DIST, 'index.html'), 'utf8');
const game = readFileSync(join(DIST, 'game.js'), 'utf8');

// ---- the page ----
const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const bodyM = html.match(/<body[^>]*>([\s\S]*)<\/body>/);
if (!bodyM || !css) throw new Error('index.html: no <body> or no <style>');
const viewport = (html.match(/<meta name="viewport" content="([^"]*)"/) || [])[1] || 'width=device-width,initial-scale=1';
const scripts = [];
let markup = bodyM[1].replace(/<script([^>]*)>([\s\S]*?)<\/script>/g, (_, attrs, code) => {
  if (/\ssrc=/.test(attrs)) throw new Error('index.html has a <script src>: gravity.mjs does not know how to carry it');
  if (/id="gcBoot"/.test(attrs)) {
    const c = code.replace(/\)\(\d+\);\s*$/, ')(0);'); // size 0 = only define window.gcLoad, do not download game.js
    if (c === code) throw new Error('index.html: the gcBoot script no longer ends with "})(size);"');
    scripts.push(c);
  } else scripts.push(code);
  return '';
});
if (scripts.length < 2) throw new Error('index.html: expected the zoom guard and the gcBoot script');
if (/url\(\s*['"]?assets\//.test(css)) throw new Error('the CSS points at assets/: make gravity.mjs rewrite it');
let pics = 0;
markup = markup.replace(/(\s(?:src|href|poster)=")(assets\/[^"]+")/g, (_, a, b) => { pics++; return `${a}__GC_BASE__${b}`; });

// ---- the files the game fetches ----
const carried = {}; // name → { t: text } | { b: base64 }
const FETCHED_BINARY = []; // (binary files the game reads with fetch; the music is not carried: the <audio> element plays it from the site)
for (const f of readdirSync(join(DIST, 'assets'))) {
  const p = join(DIST, 'assets', f);
  if (!statSync(p).isFile()) throw new Error(`dist/assets/${f} is a folder: gravity.mjs carries flat files only`);
  if (FETCHED_BINARY.includes(f)) carried[f] = { b: readFileSync(p).toString('base64') };
  else if (!/\.(webp|png|jpe?g|gif|svg|mp3|ogg|m4a|woff2)$/i.test(f)) carried[f] = { t: readFileSync(p, 'utf8') };
}

// ---- game.js: "assets/x" → (__gcBase+"assets/x") ----
let n = 0;
const code = game.replace(/(["'])(assets\/[\w.\-/]+)\1/g, (_, q, path) => { n++; return `(window.__gcBase+${q}${path}${q})`; });
if (!n) throw new Error('game.js names no "assets/…" file: has the build changed?');
const all = game.split('assets/').length - 1;
if (all !== n) throw new Error(`game.js mentions assets/ ${all} times but only ${n} are plain "assets/…" strings: write each address as one plain string`);

const LS = String.fromCharCode(0x2028), PS = String.fromCharCode(0x2029); // (line breaks to a script, legal inside JSON)
const js = (v) => JSON.stringify(v).replace(/<\/script/gi, '<\\/script').split(LS).join('\\u2028').split(PS).join('\\u2029');
const out = `/* GRAND CITY — single-script build for hosts that only allow <script src>. Made by tools/export/gravity.mjs; do not edit. */
(function(){
var me=document.currentScript;
var BASE=window.__gcBase=(me&&me.src)?new URL('.',me.src).href:'';
var FILES=${js(carried)};
var blobs={},mk=URL.createObjectURL,rv=URL.revokeObjectURL;
URL.createObjectURL=function(o){var u=mk.apply(URL,arguments);if(o instanceof Blob)blobs[u]=o;return u;};
URL.revokeObjectURL=function(u){delete blobs[u];return rv.apply(URL,arguments);};
var realFetch=window.fetch;
function bytes(b64){var s=atob(b64),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
window.fetch=function(input,init){
  try{
    var u=typeof input==='string'?input:(input&&input.url)||String(input);
    if(u.indexOf('blob:')===0&&blobs[u])return Promise.resolve(new Response(blobs[u],{status:200,headers:{'Content-Type':blobs[u].type||'application/octet-stream'}}));
    var m=/(?:^|\\/)assets\\/([^\\/?#]+)(?:[?#].*)?$/.exec(u),f=m&&FILES.hasOwnProperty(m[1])?FILES[m[1]]:null;
    if(f)return Promise.resolve(f.b?new Response(bytes(f.b),{status:200,headers:{'Content-Type':'application/octet-stream'}}):new Response(f.t,{status:200,headers:{'Content-Type':'text/plain'}}));
  }catch(e){}
  return realFetch?realFetch.apply(this,arguments):Promise.reject(new Error('fetch is not available'));
};
function start(){
  if(!document.querySelector('meta[name=viewport]')){var v=document.createElement('meta');v.name='viewport';v.content=${js(viewport)};document.head.appendChild(v);}
  var st=document.createElement('style');st.textContent=${js(css)};document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend',${js(markup)}.split('__GC_BASE__').join(BASE));
${scripts.map((s) => `  try{(0,eval)(${js(s)});}catch(e){console.error(e);}`).join('\n')}
  __gcGame();
}
function __gcGame(){
${code}
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
`;
writeFileSync(join(DIST, 'gravity.js'), out);
console.log(`${join(DIST, 'gravity.js')}  ${(Buffer.byteLength(out) / 1048576).toFixed(2)} MB  (${Object.keys(carried).join(', ')} inside; ${pics} picture addresses and ${n} asset addresses made absolute)`);
