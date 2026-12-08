import { defineConfig, type Plugin } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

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
  plugins: [classicScript()],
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
