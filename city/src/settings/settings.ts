// Player settings (quality, volumes, language, controls). One JSON value in localStorage, versioned.
// Anything missing or out of range falls back to its default, field by field, so settings written by an older
// build keep working when fields are added.
import { browserStorage, type KeyValue as KV } from '../save/save';

export const SETTINGS_KEY = 'gc_settings';
export const SETTINGS_VERSION = 1;
export const QUALITIES = ['auto', 'low', 'medium', 'high', 'ultra'] as const;
export type Quality = (typeof QUALITIES)[number];
export const LANGS = ['ja', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export interface Settings {
  v: number;
  quality: Quality;
  /** fraction of the display resolution that is rendered (0.5 to 1) */
  renderScale: number;
  volBgm: number;
  volSfx: number;
  volVoice: number;
  lang: Lang;
  invertY: boolean;
  /** camera sensitivity multiplier (0.3 to 3) */
  sens: number;
  /** key bindings that differ from the defaults: action → KeyboardEvent.code */
  keys: Record<string, string>;
  /** gamepad bindings that differ from the defaults: action → button index */
  pad: Record<string, number>;
}
export const DEFAULT_SETTINGS: Settings = { v: SETTINGS_VERSION, quality: 'auto', renderScale: 1, volBgm: 1, volSfx: 1, volVoice: 1, lang: 'ja', invertY: false, sens: 1, keys: {}, pad: {} };

const num = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
export function sanitizeSettings(raw: unknown): Settings {
  const o = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>, D = DEFAULT_SETTINGS;
  const keys: Record<string, string> = {}, pad: Record<string, number> = {};
  if (typeof o.keys === 'object' && o.keys !== null) for (const [k, v] of Object.entries(o.keys as Record<string, unknown>)) if (typeof v === 'string' && v.length < 40 && k.length < 40) keys[k] = v;
  if (typeof o.pad === 'object' && o.pad !== null) for (const [k, v] of Object.entries(o.pad as Record<string, unknown>)) if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 32 && k.length < 40) pad[k] = v;
  return {
    v: SETTINGS_VERSION,
    quality: (QUALITIES as readonly unknown[]).includes(o.quality) ? (o.quality as Quality) : D.quality,
    renderScale: num(o.renderScale, 0.5, 1, D.renderScale),
    volBgm: num(o.volBgm, 0, 1, D.volBgm), volSfx: num(o.volSfx, 0, 1, D.volSfx), volVoice: num(o.volVoice, 0, 1, D.volVoice),
    lang: (LANGS as readonly unknown[]).includes(o.lang) ? (o.lang as Lang) : D.lang,
    invertY: typeof o.invertY === 'boolean' ? o.invertY : D.invertY,
    sens: num(o.sens, 0.3, 3, D.sens),
    keys, pad,
  };
}

export class SettingsStore {
  private cur: Settings;
  private listeners: ((s: Settings, changed: (keyof Settings)[]) => void)[] = [];
  constructor(private kv: KV) {
    let raw: unknown = null;
    try { const t = kv.get(SETTINGS_KEY); if (t) raw = JSON.parse(t); } catch { /* unreadable: defaults */ }
    this.cur = sanitizeSettings(raw);
  }
  get(): Settings { return this.cur; }
  set(patch: Partial<Settings>): Settings {
    const next = sanitizeSettings({ ...this.cur, ...patch });
    const changed = (Object.keys(next) as (keyof Settings)[]).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(this.cur[k]));
    this.cur = next;
    if (changed.length) {
      this.kv.set(SETTINGS_KEY, JSON.stringify(next)); // if storage is full or blocked the setting still applies for this session
      for (const fn of this.listeners) fn(next, changed);
    }
    return next;
  }
  /** called after every change, with the names of the fields that changed */
  onChange(fn: (s: Settings, changed: (keyof Settings)[]) => void): void { this.listeners.push(fn); }
}

/** the game's one settings store (browser storage) */
export const settings = new SettingsStore(browserStorage());
