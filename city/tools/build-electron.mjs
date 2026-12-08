// Bundles the Electron main process (ESM) and the preload script (CommonJS, required for sandboxed preloads).
import { build } from 'esbuild';
import { rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
rmSync(join(root, 'dist-electron'), { recursive: true, force: true });
const common = { bundle: true, platform: 'node', target: 'node22', external: ['electron'], logLevel: 'info' };
await build({ ...common, entryPoints: [join(root, 'electron/main.ts')], format: 'esm', outfile: join(root, 'dist-electron/main.js') });
await build({ ...common, entryPoints: [join(root, 'electron/preload.ts')], format: 'cjs', outfile: join(root, 'dist-electron/preload.cjs') });
