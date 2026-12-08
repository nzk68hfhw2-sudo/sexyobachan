import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// The game files (src/main.js and src/NN_*.js) import each other in circles, so their load order is fixed by a
// chain: each file's FIRST import is the file before it. The city layout and many set-up steps depend on that
// order (one shared random sequence), so a file added or renamed without fixing the chain must fail here.
const SRC = fileURLToPath(new URL('../../src', import.meta.url));
const files = ['main.js', ...readdirSync(SRC).filter((f) => /^\d\d_.*\.js$/.test(f)).sort()];
const firstImport = (file: string) => /^import\s+(?:[^'"]*\sfrom\s+)?['"]([^'"]+)['"]/m.exec(readFileSync(join(SRC, file), 'utf8'))?.[1];

describe('game module load order', () => {
  it('every numbered file loads the previous file first', () => {
    for (let i = 1; i < files.length; i++) expect(firstImport(files[i]), files[i]).toBe(`./${files[i - 1]}`);
  });
  it('the entry point imports the last file before anything else (entering the circle anywhere else changes the order)', () => {
    expect(firstImport('boot.ts')).toBe(`./${files[files.length - 1]}`);
  });
  it('no file assigns to a name it imported (imports are read-only: use the setX function of the owning file)', () => {
    for (const f of files) {
      const text = readFileSync(join(SRC, f), 'utf8'), names = new Set<string>();
      for (const m of text.matchAll(/^import\s*\{([^}]*)\}\s*from\s*['"]\.\/[^'"]+['"]/gm)) for (const n of m[1].split(',')) names.add(n.trim());
      for (const n of names) if (n) expect(new RegExp(`(^|[^.\\w$])${n.replace('$', '\\$')}\\s*([-+*/%]|\\|\\||&&)?=(?!=)`, 'm').test(text.replace(/\b(const|let|var)\s[^;]*;/g, '')), `${f}: ${n} is imported and assigned`).toBe(false);
    }
  });
});
