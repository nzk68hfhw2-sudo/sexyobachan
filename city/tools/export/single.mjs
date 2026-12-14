// Makes one self-contained HTML file from dist/: the page, the game's code and every asset inside it.
// It opens by double-click (file://) and needs no server and no network.
//   node tools/export/single.mjs [outFile]      (default: release/GRAND_CITY.html; run `npm run build` first)
// How: the script tag becomes inline code; models (text files the game fetches) are answered by a small
// fetch() shim from a table in the page; music becomes data: URLs in place of the two file names.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DIST = join(root, 'dist');
const out = resolve(process.argv[2] || join(root, 'release', 'GRAND_CITY.html'));
const MIME = { mp3: 'audio/mpeg', ogg: 'audio/ogg', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

export function buildSingle(distDir = DIST) {
  let html = readFileSync(join(distDir, 'index.html'), 'utf8');
  let js = readFileSync(join(distDir, 'game.js'), 'utf8');
  const tag = '<script src="./game.js"></script>';
  if (!html.includes(tag)) throw new Error('dist/index.html: the game script tag was not found (did the build change?)');
  const text = {}, used = [];
  for (const name of readdirSync(join(distDir, 'assets')).sort()) {
    const path = `assets/${name}`, ext = name.split('.').pop(), file = join(distDir, 'assets', name);
    if (!statSync(file).isFile()) continue;
    if (ext === 'txt') { text[path] = readFileSync(file, 'utf8').trim(); used.push(path); continue; }
    if (!MIME[ext]) throw new Error(`${path}: no rule for this kind of file — add one here, or the single file would miss it`);
    const lit = [`"${path}"`, `'${path}'`].find((q) => js.includes(q));
    if (!lit) throw new Error(`${path}: its name does not appear in game.js, so it cannot be inlined`);
    js = js.split(lit).join(`"data:${MIME[ext]};base64,${readFileSync(file).toString('base64')}"`); used.push(path);
  }
  for (const path of Object.keys(text)) if (!js.includes(path)) throw new Error(`${path}: its name does not appear in game.js`);
  const shim = `<script>(function(){var F=${JSON.stringify(text).replace(/</g, '\\u003c')};var f=window.fetch;window.fetch=function(u){var k=String(u).split('?')[0].replace(/^\\.\\//,'');return Object.prototype.hasOwnProperty.call(F,k)?Promise.resolve(new Response(F[k])):f.apply(this,arguments);};})();</script>`;
  html = html.replace(tag, () => `${shim}\n<script>${js.replace(/<\/script/gi, '<\\/script')}\n</script>`);
  if (/<(script|link|img|audio|video)[^>]+(src|href)=["'](?!data:|#)[^"']+["']/i.test(html)) throw new Error('the page still refers to another file');
  return { html, files: used };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { html, files } = buildSingle();
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log(`${out}  ${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB  (inlined: game.js, ${files.join(', ')})`);
}
