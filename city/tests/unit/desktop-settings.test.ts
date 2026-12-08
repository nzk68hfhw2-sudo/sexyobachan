import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULTS, RESOLUTIONS, loadSettings, sanitize, saveSettings } from '../../electron/settings';

const dir = () => mkdtempSync(join(tmpdir(), 'gc-settings-'));

describe('desktop settings', () => {
  it('falls back to defaults for anything unreadable', () => {
    expect(sanitize(null)).toEqual(DEFAULTS);
    expect(sanitize('x')).toEqual(DEFAULTS);
    expect(sanitize({ fullscreen: 'yes', width: '1920', height: NaN, vsync: 1 })).toEqual(DEFAULTS);
  });
  it('keeps valid fields and repairs the others one by one', () => {
    expect(sanitize({ fullscreen: true, width: 1920.4, height: 99999, vsync: false })).toEqual({ fullscreen: true, width: 1920, height: DEFAULTS.height, vsync: false });
    expect(sanitize({ width: 100 }).width).toBe(DEFAULTS.width); // too small to be usable
  });
  it('offers the default size in the resolution list', () => {
    expect(RESOLUTIONS.some(([w, h]) => w === DEFAULTS.width && h === DEFAULTS.height)).toBe(true);
  });
  it('a missing or broken file loads as defaults', () => {
    const d = dir();
    expect(loadSettings(join(d, 'none.json'))).toEqual(DEFAULTS);
    writeFileSync(join(d, 'bad.json'), '{"fullscreen": tr');
    expect(loadSettings(join(d, 'bad.json'))).toEqual(DEFAULTS);
  });
  it('saves and loads back, creating the folder, leaving no temp file', () => {
    const d = dir(), file = join(d, 'sub', 'settings.json');
    const s = { fullscreen: true, width: 1600, height: 900, vsync: false };
    expect(saveSettings(file, s)).toBe(true);
    expect(loadSettings(file)).toEqual(s);
    expect(readdirSync(join(d, 'sub'))).toEqual(['settings.json']);
    expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual(s);
  });
  it('never writes out-of-range values', () => {
    const file = join(dir(), 'settings.json');
    saveSettings(file, { fullscreen: false, width: 5, height: 5, vsync: true });
    expect(loadSettings(file)).toEqual(DEFAULTS);
  });
  it('reports failure instead of throwing when the path cannot be written', () => {
    const d = dir(); writeFileSync(join(d, 'file'), 'x');
    expect(saveSettings(join(d, 'file', 'settings.json'), DEFAULTS)).toBe(false);
  });
});
