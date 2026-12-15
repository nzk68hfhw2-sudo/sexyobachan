// What the player has earned and bought in one save: money, missions done, outfits, tuning, safehouses,
// fast-travel points. Plain data with a sanitiser (anything missing or wrong falls back to its default).
import { OUTFITS, PAINTS, SAFEHOUSES, STATIONS, TUNE_MAX, TUNE_PRICE, type TuneKey } from './catalog';

export interface Progress {
  money: number;
  /** mission id → times completed and best time in seconds (where time matters) */
  missions: Record<string, { done: number; best?: number }>;
  outfit: string;
  outfits: string[];
  tune: { engine: number; grip: number; armor: number; paint: number };
  paints: number[];
  safehouses: string[];
  /** fast-travel points visited */
  travel: string[];
  /** time of day (0 evening, 1 night, 2 morning, 3 noon) and weather when saved */
  tod: number;
  weather: 'clear' | 'rain' | 'fog';
  /** destination set on the map, if any */
  dest: { x: number; z: number } | null;
  /** the ending has been shown (it is shown once, after the last chapter) */
  ending: boolean;
}
export const START_MONEY = 500;
export function defaultProgress(): Progress {
  return { money: START_MONEY, missions: {}, outfit: 'default', outfits: ['default'], tune: { engine: 0, grip: 0, armor: 0, paint: 0 }, paints: [0], safehouses: ['home'], travel: ['st_plaza'], tod: 0, weather: 'clear', dest: null, ending: false };
}
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const int = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : d);
const ids = (v: unknown, known: readonly string[], always: string): string[] => { const out = new Set<string>([always]); if (Array.isArray(v)) for (const x of v) if (typeof x === 'string' && known.includes(x)) out.add(x); return [...out]; };

export function sanitizeProgress(raw: unknown): Progress {
  const d = defaultProgress(); if (!isObj(raw)) return d;
  const missions: Progress['missions'] = {};
  if (isObj(raw.missions)) for (const [id, m] of Object.entries(raw.missions)) {
    if (id.length > 40 || !isObj(m)) continue;
    const done = int(m.done, 0, 1e6, 0); if (done <= 0) continue;
    missions[id] = typeof m.best === 'number' && Number.isFinite(m.best) && m.best > 0 ? { done, best: Math.min(m.best, 1e6) } : { done };
  }
  const outfits = ids(raw.outfits, OUTFITS.map((o) => o.id), 'default');
  const tune = isObj(raw.tune) ? raw.tune : {};
  const paints = [...new Set([0, ...(Array.isArray(raw.paints) ? raw.paints.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < PAINTS.length) : [])])];
  const paint = int(tune.paint, 0, PAINTS.length - 1, 0);
  const dest = isObj(raw.dest) && typeof raw.dest.x === 'number' && typeof raw.dest.z === 'number' && Math.abs(raw.dest.x) < 3000 && Math.abs(raw.dest.z) < 3000 ? { x: raw.dest.x, z: raw.dest.z } : null;
  return {
    money: int(raw.money, 0, 1e12, d.money), missions,
    outfit: typeof raw.outfit === 'string' && outfits.includes(raw.outfit) ? raw.outfit : 'default', outfits,
    tune: { engine: int(tune.engine, 0, TUNE_MAX, 0), grip: int(tune.grip, 0, TUNE_MAX, 0), armor: int(tune.armor, 0, TUNE_MAX, 0), paint: paints.includes(paint) ? paint : 0 }, paints,
    safehouses: ids(raw.safehouses, SAFEHOUSES.map((s) => s.id), 'home'),
    travel: ids(raw.travel, STATIONS.map((s) => s.id), 'st_plaza'),
    tod: int(raw.tod, 0, 3, 0), weather: raw.weather === 'rain' || raw.weather === 'fog' ? raw.weather : 'clear', dest,
    ending: raw.ending === true, // saves written before the ending existed have no such field: not shown yet
  };
}

export type BuyResult = 'ok' | 'owned' | 'poor' | 'max' | 'unknown';
/** Shop logic. Each call changes `p` only when it returns 'ok'. */
export const Shop = {
  outfit(p: Progress, id: string): BuyResult {
    const o = OUTFITS.find((x) => x.id === id); if (!o) return 'unknown';
    if (!p.outfits.includes(id)) { if (p.money < o.price) return 'poor'; p.money -= o.price; p.outfits.push(id); }
    p.outfit = id; return 'ok'; // buying something you own just puts it on
  },
  tune(p: Progress, key: TuneKey): BuyResult {
    const lv = p.tune[key]; if (lv >= TUNE_MAX) return 'max';
    const price = TUNE_PRICE[lv]; if (p.money < price) return 'poor';
    p.money -= price; p.tune[key] = lv + 1; return 'ok';
  },
  paint(p: Progress, index: number): BuyResult {
    const c = PAINTS[index]; if (!c) return 'unknown';
    if (!p.paints.includes(index)) { if (p.money < c.price) return 'poor'; p.money -= c.price; p.paints.push(index); }
    p.tune.paint = index; return 'ok';
  },
  safehouse(p: Progress, id: string): BuyResult {
    const s = SAFEHOUSES.find((x) => x.id === id); if (!s) return 'unknown';
    if (p.safehouses.includes(id)) return 'owned';
    if (p.money < s.price) return 'poor';
    p.money -= s.price; p.safehouses.push(id); return 'ok';
  },
};
export function earn(p: Progress, amount: number): void { p.money = Math.min(1e12, p.money + Math.max(0, Math.floor(amount))); }
/** takes up to `amount`; returns what was actually taken (fines never push money below zero) */
export function fine(p: Progress, amount: number): number { const t = Math.min(p.money, Math.max(0, Math.floor(amount))); p.money -= t; return t; }
/** pays `amount` if there is enough money; returns whether it was paid */
export function spend(p: Progress, amount: number): boolean { const a = Math.max(0, Math.floor(amount)); if (p.money < a) return false; p.money -= a; return true; }
