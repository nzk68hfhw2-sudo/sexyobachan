// Makes the three small font files the game uses (asked for by the owner on 2026-12-16), each cut down to the
// characters the game actually shows:
//   public/assets/font-display.woff2   Dela Gothic One  — big titles, banners, main buttons
//   public/assets/font-body.woff2      M PLUS 1p Bold   — conversations, hints, menus
//   public/assets/font-num.woff2       Chakra Petch Bold — numbers and short Latin labels on the HUD
// All three are under the SIL Open Font License 1.1 (public/FONTS-LICENSE.txt); the copyright and licence fields
// stay inside each file.
//   node tools/assets/make-fonts.mjs <DelaGothicOne-Regular.ttf> <MPLUS1p-Bold.ttf> <ChakraPetch-Bold.ttf>
// The originals are at github.com/google/fonts (ofl/delagothicone, ofl/mplus1p, ofl/chakrapetch).
// Needs `pyftsubset` (pip install fonttools brotli). Run it again whenever a text gains a character that
// tools/assets/font-chars.txt does not have (tests/unit/fonts.test.ts says so).
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/** Every character the game can show: all non-ASCII characters in the sources, plus ASCII and the whole kana. */
export function gameChars() {
  const set = new Set();
  const add = (p) => { for (const c of readFileSync(p, 'utf8')) if (c.codePointAt(0) > 0x7f) set.add(c); };
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(js|ts)$/.test(f)) add(p); } };
  walk(join(root, 'src'));
  for (const f of ['index.html', 'vite.config.ts', 'tools/export/single.mjs']) add(join(root, f));
  for (let c = 0x20; c < 0x7f; c++) set.add(String.fromCodePoint(c));
  for (let c = 0x3041; c <= 0x3096; c++) set.add(String.fromCodePoint(c));
  for (let c = 0x30a1; c <= 0x30fc; c++) set.add(String.fromCodePoint(c));
  return [...set].sort().join('');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [display, body, num] = process.argv.slice(2);
  if (!num) throw new Error('usage: node tools/assets/make-fonts.mjs <DelaGothicOne-Regular.ttf> <MPLUS1p-Bold.ttf> <ChakraPetch-Bold.ttf>');
  const chars = gameChars(), list = join(root, 'tools/assets/font-chars.txt');
  writeFileSync(list, chars);
  const ascii = join(root, 'tools/assets/.font-ascii.tmp');
  writeFileSync(ascii, [...chars].filter((c) => c.codePointAt(0) < 0x2000).join('') + '−×');
  const cut = (src, name, textFile) => {
    const out = join(root, 'public/assets', name);
    execFileSync('pyftsubset', [src, `--text-file=${textFile}`, '--flavor=woff2', '--layout-features=palt,kern,liga', '--name-IDs=0,1,2,3,4,5,6,13,14', `--output-file=${out}`], { stdio: 'inherit' });
    console.log(`${name}  ${statSync(out).size} B`);
  };
  cut(display, 'font-display.woff2', list);
  cut(body, 'font-body.woff2', list);
  cut(num, 'font-num.woff2', ascii);
  execFileSync('rm', ['-f', ascii]);
  console.log(`${[...chars].length} characters → tools/assets/font-chars.txt`);
}
