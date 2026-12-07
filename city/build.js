// Bundle src/main.js -> dist/game.js and copy public/ into dist/
const path = require('path'), fs = require('fs');
const root = __dirname;
const nm = process.env.NODE_PATH_BUILD || path.join(root, 'node_modules');
const esbuild = require(path.join(nm, 'esbuild'));
fs.rmSync(path.join(root, 'dist'), { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), path.join(root, 'dist'), { recursive: true });
const parts = ['main.js', ...fs.readdirSync(path.join(root, 'src')).filter((f) => /^\d\d_.*\.js$/.test(f)).sort()];
fs.mkdirSync(path.join(root, '.build'), { recursive: true });
fs.writeFileSync(path.join(root, '.build/entry.js'), parts.map((f) => `// ===== ${f} =====\n` + fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n'));
esbuild.buildSync({ entryPoints: [path.join(root, '.build/entry.js')], bundle: true, minify: true, format: 'iife', target: ['es2019'], outfile: path.join(root, 'dist/game.js'), nodePaths: [nm], legalComments: 'none' });
console.log('built', fs.statSync(path.join(root, 'dist/game.js')).size, 'bytes');
