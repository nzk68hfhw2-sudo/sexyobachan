import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, SETTINGS_KEY, SettingsStore, sanitizeSettings } from '../../src/settings/settings';
import { LEVELS, PRESETS, guessLevel, lowerLevel } from '../../src/gfx/quality';
import { TEXT } from '../../src/i18n/text';

function memory(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return { m, get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => { m.set(k, v); return true; }, remove: (k: string) => { m.delete(k); } };
}

describe('settings', () => {
  it('starts from defaults when nothing is stored', () => {
    expect(new SettingsStore(memory()).get()).toEqual(DEFAULT_SETTINGS);
  });
  it('keeps valid fields and replaces invalid ones with defaults, field by field', () => {
    const s = sanitizeSettings({ quality: 'ultra', renderScale: 9, volBgm: -1, volSfx: 'loud', lang: 'xx', sens: 2, keys: { jump: 'KeyJ', bad: 5 }, pad: { fire: 7, x: 99, y: 1.5 } });
    expect(s.quality).toBe('ultra');
    expect(s.renderScale).toBe(1); // clamped
    expect(s.volBgm).toBe(0); // clamped
    expect(s.volSfx).toBe(1); // not a number → default
    expect(s.lang).toBe('ja');
    expect(s.sens).toBe(2);
    expect(s.keys).toEqual({ jump: 'KeyJ' });
    expect(s.pad).toEqual({ fire: 7 });
  });
  it('survives unreadable stored text', () => {
    expect(new SettingsStore(memory({ [SETTINGS_KEY]: '{not json' })).get()).toEqual(DEFAULT_SETTINGS);
    expect(new SettingsStore(memory({ [SETTINGS_KEY]: '"a string"' })).get()).toEqual(DEFAULT_SETTINGS);
  });
  it('reads settings written by an older build that lacked newer fields', () => {
    const st = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ v: 1, quality: 'low', volBgm: 0.4 }) }));
    expect(st.get()).toEqual({ ...DEFAULT_SETTINGS, quality: 'low', volBgm: 0.4 });
  });
  it('stores a change, tells listeners which fields changed, and a new store reads it back', () => {
    const kv = memory(), st = new SettingsStore(kv); const seen: string[][] = [];
    st.onChange((_s, ch) => seen.push(ch));
    st.set({ volSfx: 0.6, lang: 'en' });
    st.set({ volSfx: 0.6 }); // no change: no call
    expect(seen).toEqual([['volSfx', 'lang']]);
    expect(new SettingsStore(kv).get().volSfx).toBe(0.6);
    expect(new SettingsStore(kv).get().lang).toBe('en');
  });
});

describe('quality presets', () => {
  it('guesses low for software renderers, medium for integrated chips, high otherwise, never ultra', () => {
    expect(guessLevel('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)', false)).toBe('low');
    expect(guessLevel('llvmpipe (LLVM 15.0.7, 256 bits)', false)).toBe('low');
    expect(guessLevel('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0)', false)).toBe('medium');
    expect(guessLevel('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0)', false)).toBe('high');
    expect(guessLevel('ANGLE (AMD, AMD Radeon RX 6700 XT Direct3D11 vs_5_0 ps_5_0)', false)).toBe('high');
    expect(guessLevel('', false)).toBe('medium');
    expect(guessLevel('Adreno (TM) 610', true)).toBe('low');
    for (const name of ['', 'x', 'NVIDIA GeForce RTX 4090']) expect(guessLevel(name, false)).not.toBe('ultra');
  });
  it('steps down one level at a time and stops at low', () => {
    expect(lowerLevel('ultra')).toBe('high'); expect(lowerLevel('high')).toBe('medium'); expect(lowerLevel('medium')).toBe('low'); expect(lowerLevel('low')).toBeNull();
  });
  it('each level costs at least as much as the one below', () => {
    for (let i = 1; i < LEVELS.length; i++) {
      const a = PRESETS[LEVELS[i - 1]], b = PRESETS[LEVELS[i]];
      expect(b.shadowSize).toBeGreaterThanOrEqual(a.shadowSize); expect(b.shadowRange).toBeGreaterThanOrEqual(a.shadowRange); expect(b.bloom).toBeGreaterThanOrEqual(a.bloom);
    }
  });
});

describe('text', () => {
  it('every entry has both languages, and the same {placeholders} in each', () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) || []).sort().join();
    for (const [k, v] of Object.entries(TEXT)) {
      expect(v[0].length, k).toBeGreaterThan(0); expect(v[1].length, k).toBeGreaterThan(0);
      expect(holes(v[1]), k).toBe(holes(v[0]));
    }
  });
});
