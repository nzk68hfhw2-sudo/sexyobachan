// Makes the zip to drop onto Netlify (app.netlify.com/drop, or "Deploy manually" on a site): the contents of dist/
// with index.html at the top level. The `_headers` file inside it sets caching for assets/ (public/_headers).
//   node tools/export/netlify.mjs [outFile]     (default: release/GRAND_CITY_netlify.zip; run `npm run build` first)
// Also makes dist/gravity.js first (tools/export/gravity.mjs), the one-script build that another site's page loads.
// Uses the system's `zip` command.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DIST = join(root, 'dist');
const out = resolve(process.argv[2] || join(root, 'release', 'GRAND_CITY_netlify.zip'));
for (const f of ['index.html', 'game.js', 'assets', '_headers']) if (!existsSync(join(DIST, f))) throw new Error(`dist/${f} is missing — run "npm run build" first`);
execFileSync(process.execPath, [join(root, 'tools/export/gravity.mjs')], { stdio: 'inherit' }); // dist/gravity.js goes into the zip too
mkdirSync(dirname(out), { recursive: true });
rmSync(out, { force: true });
try { execFileSync('zip', ['-r', '-X', '-9', '-q', out, '.'], { cwd: DIST, stdio: 'inherit' }); }
catch (e) { throw new Error(`could not run "zip" (${e.message}). Install it, or zip the contents of dist/ by hand: index.html must be at the top level of the zip.`); }
console.log(`${out}  ${(statSync(out).size / 1048576).toFixed(2)} MB`);
