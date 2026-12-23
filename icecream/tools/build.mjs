// Bundle src/main.js (+ three.js) into ONE classic script: dist/game.js
import { build } from 'esbuild';
import fs from 'fs';
const dev = process.argv.includes('--dev');
// The game never loads anything over the network. three.js still ships its file loaders, so their
// network calls are cut out at build time: the finished file contains no fetch() at all.
const noNetwork = {
  name: 'no-network',
  setup(b) {
    b.onLoad({ filter: /three[\\/]build[\\/].*\.js$/ }, async (args) => {
      let code = await fs.promises.readFile(args.path, 'utf8');
      code = code.replace(/\bfetch\b/g, '__noNet');
      return { contents: 'const __noNet = () => Promise.reject(new Error("network disabled"));\n' + code, loader: 'js' };
    });
  },
};
const r = await build({
  plugins: [noNetwork],
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  target: ['es2018', 'safari13'],
  minify: !dev,
  sourcemap: false,
  charset: 'ascii',
  legalComments: 'none',
  outfile: 'dist/game.js',
  banner: { js: '/*! Tanoshii Ice-ya san - single file build (three.js bundled, MIT) */' },
  metafile: true,
  logLevel: 'warning',
});
const sz = fs.statSync('dist/game.js').size;
console.log('built dist/game.js', (sz / 1024).toFixed(0) + ' KB');
const src = fs.readFileSync('dist/game.js', 'utf8');
const bad = [/\bfetch\b/, /XMLHttpRequest/, /\bimport\s*\(/, /new\s+Worker/, /importScripts/, /WebSocket/, /sendBeacon/, /EventSource/];
for (const b of bad) { const m = src.match(new RegExp(b.source, 'g')); if (m) console.log('  [scan] ' + b.source + ' x' + m.length); }
