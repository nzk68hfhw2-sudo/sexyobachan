// Play-session saves: where you are, what you have collected. Pure logic, no DOM, no game imports — unit-tested.
// (Lifetime/profile data such as gc_life, gc_ach, gc_shop, gc_roof is older, lives in its own keys and is left alone.)
import { defaultProgress, sanitizeProgress, type Progress } from '../game/progress';

export const SAVE_VERSION = 2;
export const SLOTS = ['auto', '1', '2', '3'] as const;
export type Slot = (typeof SLOTS)[number];

export interface SaveV1 {
  v: 1;
  /** game version that wrote it, for support */
  app: string;
  /** ms since epoch */
  savedAt: number;
  /** seconds spent playing in this save */
  playSec: number;
  name: string;
  char: 'A' | 'B';
  player: { x: number; y: number; z: number; facing: number };
  cam: { yaw: number; pitch: number };
  /** how many stars have been collected (a collected star reappears elsewhere after a while, so only the count is progress) */
  stars: number;
  chaos: number;
  heat: number;
}
/** v2 (0.39): adds what the story mode owns — money, missions, clothes, the car workshop, safehouses. */
export interface SaveV2 extends Omit<SaveV1, 'v'> { v: 2; prog: Progress }
export type Save = SaveV2;

/** Minimal storage surface, so tests (and later the desktop app) can supply their own. */
export interface KeyValue {
  get(key: string): string | null;
  set(key: string, value: string): boolean;
  remove(key: string): void;
}

const WORLD_LIMIT = 2000; // the city is ±933 m; anything far outside is corrupt data
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, lo: number, hi: number): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : null);

/** Upgrade an older save object to the current shape. Returns null for anything it does not understand. */
export function migrate(raw: unknown): Save | null {
  if (!isObj(raw)) return null;
  const v = raw.v;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 1) return null;
  if (v > SAVE_VERSION) return null; // written by a newer game: refuse rather than guess (and never overwrite it silently)
  let o: Record<string, unknown> = raw;
  if (v === 1) o = v1to2(o); // one step per version, oldest first
  return validate(o);
}
/** v1 knew nothing of money or missions: everything it has is kept, and the story starts from the beginning. */
function v1to2(o: Record<string, unknown>): Record<string, unknown> { return { ...o, v: 2, prog: defaultProgress() }; }

function validate(o: Record<string, unknown>): Save | null {
  if (o.v !== 2 || !isObj(o.player) || !isObj(o.cam)) return null;
  const x = num(o.player.x, -WORLD_LIMIT, WORLD_LIMIT), y = num(o.player.y, -50, 5000), z = num(o.player.z, -WORLD_LIMIT, WORLD_LIMIT);
  const facing = num(o.player.facing, -1e4, 1e4), yaw = num(o.cam.yaw, -1e4, 1e4), pitch = num(o.cam.pitch, -2, 2);
  const savedAt = num(o.savedAt, 0, 1e14), playSec = num(o.playSec, 0, 1e10), chaos = num(o.chaos, 0, 1e15), heat = num(o.heat, 0, 100), stars = num(o.stars, 0, 1e9);
  if (x === null || y === null || z === null || facing === null || yaw === null || pitch === null || savedAt === null || playSec === null || chaos === null || heat === null || stars === null || !Number.isInteger(stars)) return null;
  return {
    v: 2,
    app: typeof o.app === 'string' ? o.app.slice(0, 32) : '',
    savedAt, playSec,
    name: typeof o.name === 'string' ? o.name.slice(0, 40) : '',
    char: o.char === 'B' ? 'B' : 'A',
    player: { x, y, z, facing }, cam: { yaw, pitch },
    stars, chaos, heat,
    prog: sanitizeProgress(o.prog),
  };
}

/** Parse the text of a stored save. Never throws. */
export function parseSave(text: string | null): Save | null {
  if (!text) return null;
  try { return migrate(JSON.parse(text)); } catch { return null; }
}

export interface SlotInfo { slot: Slot; save: Save | null; /** something is stored but cannot be read (corrupt, or from a newer version) */ unreadable: boolean }

export class SaveStore {
  constructor(private kv: KeyValue, private prefix = 'gc_save_') {}
  private key(slot: Slot, bak = false): string { return `${this.prefix}${slot}${bak ? '_bak' : ''}`; }

  /** Reads a slot; if the main copy is damaged, falls back to the previous good copy. */
  read(slot: Slot): Save | null { return parseSave(this.kv.get(this.key(slot))) ?? parseSave(this.kv.get(this.key(slot, true))); }

  info(slot: Slot): SlotInfo {
    const save = this.read(slot);
    return { slot, save, unreadable: !save && (this.kv.get(this.key(slot)) !== null || this.kv.get(this.key(slot, true)) !== null) };
  }
  list(): SlotInfo[] { return SLOTS.map((s) => this.info(s)); }

  /** The most recently written readable save, if any. */
  latest(): { slot: Slot; save: Save } | null {
    let best: { slot: Slot; save: Save } | null = null;
    for (const s of SLOTS) { const save = this.read(s); if (save && (!best || save.savedAt > best.save.savedAt)) best = { slot: s, save }; }
    return best;
  }

  /**
   * Writes a slot. The previous good copy is kept as a backup first, and the new text is read back before
   * the call reports success. A slot holding data this version cannot read is not overwritten unless `force`.
   */
  write(slot: Slot, save: Save, force = false): boolean {
    const clean = migrate(save); if (!clean) return false;
    const cur = this.kv.get(this.key(slot));
    if (cur !== null) { if (parseSave(cur)) this.kv.set(this.key(slot, true), cur); else if (!force && !parseSave(this.kv.get(this.key(slot, true)))) return false; }
    const text = JSON.stringify(clean);
    if (!this.kv.set(this.key(slot), text)) return false;
    return this.kv.get(this.key(slot)) === text;
  }
  remove(slot: Slot): void { this.kv.remove(this.key(slot)); this.kv.remove(this.key(slot, true)); }
}

/** localStorage, with every failure (private mode, quota, sandboxed frames) turned into a plain false/null. */
export function browserStorage(): KeyValue {
  return {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
    remove(k) { try { localStorage.removeItem(k); } catch { /* nothing to do */ } },
  };
}
export function memoryStorage(seed: Record<string, string> = {}): KeyValue & { data: Map<string, string> } {
  const data = new Map(Object.entries(seed));
  return { data, get: (k) => data.get(k) ?? null, set: (k, v) => { data.set(k, v); return true; }, remove: (k) => { data.delete(k); } };
}
