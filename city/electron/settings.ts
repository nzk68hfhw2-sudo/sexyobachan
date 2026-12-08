// Desktop display settings, kept as a small JSON file in the user-data folder. Pure functions + fs: unit-testable.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export interface DesktopSettings { fullscreen: boolean; width: number; height: number; vsync: boolean }
export const DEFAULTS: DesktopSettings = { fullscreen: false, width: 1280, height: 720, vsync: true };
export const RESOLUTIONS: ReadonlyArray<readonly [number, number]> = [[1280, 720], [1280, 800], [1366, 768], [1600, 900], [1920, 1080], [2560, 1440], [3840, 2160]];

/** Anything unreadable or out of range falls back to the default for that field. */
export function sanitize(raw: unknown): DesktopSettings {
  const o = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const int = (v: unknown, lo: number, hi: number, d: number) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? Math.round(v) : d);
  return {
    fullscreen: typeof o.fullscreen === 'boolean' ? o.fullscreen : DEFAULTS.fullscreen,
    width: int(o.width, 640, 7680, DEFAULTS.width), height: int(o.height, 360, 4320, DEFAULTS.height),
    vsync: typeof o.vsync === 'boolean' ? o.vsync : DEFAULTS.vsync,
  };
}
export function loadSettings(file: string): DesktopSettings {
  try { return sanitize(JSON.parse(readFileSync(file, 'utf8'))); } catch { return { ...DEFAULTS }; }
}
/** Written to a temp file first and renamed, so a crash mid-write cannot leave a half file. */
export function saveSettings(file: string, s: DesktopSettings): boolean {
  try {
    if (!existsSync(dirname(file))) mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file + '.tmp', JSON.stringify(sanitize(s), null, 2)); renameSync(file + '.tmp', file); return true;
  } catch { return false; }
}
