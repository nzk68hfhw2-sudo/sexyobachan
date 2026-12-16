// Makes one self-contained HTML file from dist/: the page, the game's code and every asset inside it.
// It opens by double-click (file://) and needs no server and no network.
//   node tools/export/single.mjs [outFile]      (default: release/GRAND_CITY.html; run `npm run build` first)
// How: the program and the models (text files the game fetches) are carried in the page as plain text and started
// by a small script after the start screen has been drawn; fetch() of a model is answered from that table; music
// becomes data: URLs in place of the two file names.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DIST = join(root, 'dist');
const out = resolve(process.argv[2] || join(root, 'release', 'GRAND_CITY.html'));
const MIME = { mp3: 'audio/mpeg', ogg: 'audio/ogg', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', woff2: 'font/woff2' };

export function buildSingle(distDir = DIST) {
  let html = readFileSync(join(distDir, 'index.html'), 'utf8');
  let js = readFileSync(join(distDir, 'game.js'), 'utf8');
  // the page's loader (vite.config.ts): here it is called with 0, which only sets up the gauge helpers
  const tag = /<script id="gcBoot">([\s\S]*?)\(\d+\);<\/script>/, found = html.match(tag);
  if (!found) throw new Error('dist/index.html: the loader script was not found (did the build change?)');
  const text = {}, used = [];
  for (const name of readdirSync(join(distDir, 'assets')).sort()) {
    const path = `assets/${name}`, ext = name.split('.').pop(), file = join(distDir, 'assets', name);
    if (!statSync(file).isFile()) continue;
    if (ext === 'txt') { text[path] = readFileSync(file, 'utf8').trim(); used.push(path); continue; }
    if (!MIME[ext]) throw new Error(`${path}: no rule for this kind of file — add one here, or the single file would miss it`);
    // a file named in the program (music) or in the page itself (the logo images)
    const data = `"data:${MIME[ext]};base64,${readFileSync(file).toString('base64')}"`, lit = [`"${path}"`, `'${path}'`];
    if (!lit.some((q) => js.includes(q) || html.includes(q))) throw new Error(`${path}: its name appears neither in game.js nor in the page, so it cannot be inlined`);
    for (const q of lit) { js = js.split(q).join(data); html = html.split(q).join(data); }
    used.push(path);
  }
  for (const path of Object.keys(text)) if (!js.includes(path)) throw new Error(`${path}: its name does not appear in game.js`);
  // Nothing heavy runs while the page is being read: the models and the program sit in the page as plain text, so the
  // start screen (with its "this takes a while" note and gauge) is drawn first. Then the small script at the end
  // unpacks the models, lets the browser draw the gauge again, and starts the program.
  const safe = (t) => t.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
  const start = `(function(){var L=window.gcLoad,$=function(i){return document.getElementById(i);};
L.show(10,L.t('データを展開中…','Unpacking…'));
L.paint(function(){
var F=JSON.parse($('gcFiles').textContent);$('gcFiles').remove();
var f=window.fetch;window.fetch=function(u){var k=String(u).split('?')[0].replace(/^\\.\\//,'');return Object.prototype.hasOwnProperty.call(F,k)?Promise.resolve(new Response(F[k])):f.apply(this,arguments);};
L.show(40,L.t('街を建設中…','Building the city…'));
L.paint(function(){var c=$('gcCode'),s=document.createElement('script');s.textContent=c.textContent;c.remove();document.body.appendChild(s);});
});})();`;
  html = html.replace(tag, () => [
    `<script id="gcBoot">${found[1]}(0);</script>`,
    `<script type="application/json" id="gcFiles">${JSON.stringify(text).replace(/</g, '\\u003c')}</script>`,
    `<script type="text/plain" id="gcCode">${safe(js)}\n</script>`,
    `<script>${start}</script>`,
  ].join('\n'));
  if (/<(script|link|img|audio|video)[^>]+(src|href)=["'](?!data:|#)[^"']+["']/i.test(html)) throw new Error('the page still refers to another file');
  return { html, files: used };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { html, files } = buildSingle();
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log(`${out}  ${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB  (inlined: game.js, ${files.join(', ')})`);
}
