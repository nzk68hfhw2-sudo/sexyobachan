// Makes public/assets/player.glb.txt (the player model, base64 text) from the original model file:
// colour texture as WebP at 1024 px, normal map as WebP at 512 px, vertices quantised and meshopt-compressed.
//   node tools/assets/make-player.mjs <original.glb>
// Uses the glTF-Transform command line through npx (downloaded on first use; not a dependency of the game).
// The game unpacks the result with three.js's meshopt decoder (src/main.js: plainGeometry).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src) throw new Error('usage: node tools/assets/make-player.mjs <original.glb>');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = mkdtempSync(join(tmpdir(), 'gc-player-'));
const run = (...a) => execFileSync('npx', ['--yes', '@gltf-transform/cli@4', ...a], { stdio: ['ignore', 'ignore', 'inherit'] });
const a = join(tmp, 'a.glb'), b = join(tmp, 'b.glb'), c = join(tmp, 'c.glb');
run('resize', resolve(src), a, '--pattern', 'normal', '--width', '512', '--height', '512');
run('webp', a, b, '--quality', '75');
run('meshopt', b, c, '--level', 'high');
const text = readFileSync(c).toString('base64');
writeFileSync(join(root, 'public/assets/player.glb.txt'), text);
rmSync(tmp, { recursive: true, force: true });
console.log(`public/assets/player.glb.txt  ${text.length} bytes — put this number in PLAYER_FILE_BYTES (src/main.js)`);
