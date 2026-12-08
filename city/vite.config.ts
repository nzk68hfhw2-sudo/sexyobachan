import { defineConfig, type Plugin } from 'vite';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SRC = resolve(__dirname, 'src');
const LEGACY_ID = 'virtual:legacy-game';

/**
 * The original game is 41 plain-JS files (main.js + 40 numbered files) that share ONE module scope (they were concatenated by build.js).
 * Until each file is converted to a real TypeScript module, this plugin serves them, in the same order,
 * as a single virtual module — so behaviour is identical to the pre-Vite build.
 * Converted files leave this list (see STATE.md for progress).
 */
function legacyGame(): Plugin {
  const files = () => ['main.js', ...readdirSync(SRC).filter((f) => /^\d\d_.*\.js$/.test(f)).sort()];
  return {
    name: 'grand-city-legacy',
    resolveId(id) { return id === LEGACY_ID ? '\0' + LEGACY_ID : null; },
    load(id) {
      if (id !== '\0' + LEGACY_ID) return null;
      return files().map((f) => { const p = resolve(SRC, f); this.addWatchFile(p); return `// ===== ${f} =====\n${readFileSync(p, 'utf8')}`; }).join('\n');
    },
    handleHotUpdate({ file, server }) { // any legacy edit reloads the page: the files are not independent modules yet
      if (file.startsWith(SRC) && /[\\/](main|\d\d_[^\\/]*)\.js$/.test(file)) {
        const m = server.moduleGraph.getModuleById('\0' + LEGACY_ID); if (m) server.moduleGraph.invalidateModule(m);
        server.ws.send({ type: 'full-reload' }); return [];
      }
    },
  };
}

/** One classic script (`game.js`), so the build also runs from file://, inside a single HTML, and in sandboxed hosts. */
function classicScript(): Plugin {
  return {
    name: 'grand-city-classic-script', apply: 'build', enforce: 'post',
    transformIndexHtml(html) {
      return html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '').replace('</body>', '<script src="./game.js"></script>\n</body>');
    },
  };
}

const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf8')) as { version: string };

export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [legacyGame(), classicScript()],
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
