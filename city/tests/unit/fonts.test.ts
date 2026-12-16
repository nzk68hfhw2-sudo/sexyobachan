// The three font files (public/assets/font-*.woff2) hold only the characters the game shows. A text that gains a
// new character would be drawn in the device's own font for that one character, so this test asks for the fonts
// to be made again (tools/assets/make-fonts.mjs) whenever that happens.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error — a plain .mjs tool without types
import { gameChars } from '../../tools/assets/make-fonts.mjs';

const root = join(__dirname, '../..');

describe('fonts', () => {
  it('every character in the game texts is in the list the fonts were cut to', () => {
    const have = new Set(readFileSync(join(root, 'tools/assets/font-chars.txt'), 'utf8'));
    const missing = [...(gameChars() as string)].filter((c) => !have.has(c));
    expect(missing.join(''), 'run tools/assets/make-fonts.mjs again: these characters are new').toBe('');
  });

  it('the three files and their licence are there, and small', () => {
    let total = 0;
    for (const f of ['font-display.woff2', 'font-body.woff2', 'font-num.woff2']) {
      const p = join(root, 'public/assets', f);
      expect(existsSync(p), f).toBe(true);
      total += statSync(p).size;
    }
    expect(total).toBeLessThan(200_000);
    expect(readFileSync(join(root, 'public/FONTS-LICENSE.txt'), 'utf8')).toContain('SIL Open Font License');
  });

  it('the page loads them by script with plain "assets/…" names (the export tools rewrite those)', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    for (const f of ['font-display.woff2', 'font-body.woff2', 'font-num.woff2']) expect(html).toContain(`'assets/${f}'`);
    expect(/url\(\s*['"]?assets\//.test(html)).toBe(false);
  });
});
