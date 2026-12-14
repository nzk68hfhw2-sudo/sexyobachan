// The story mode's live state: one Progress object for the running game. Saved and loaded through the bridge (src/98_bridge.js).
import { defaultProgress, sanitizeProgress, type Progress } from './progress';

export const game: { prog: Progress } = { prog: defaultProgress() };
const subs: Array<() => void> = [];
/** Called after a load or a new game replaced the whole progress object. */
export function onProgress(fn: () => void): void { subs.push(fn); }
/** Replace the progress (loading a save, starting over). Anything unreadable falls back to a fresh start. */
export function setProgress(p: unknown): void { game.prog = sanitizeProgress(p); for (const f of subs) f(); }
/** A copy for the save file. */
export function snapshotProgress(): Progress { return sanitizeProgress(JSON.parse(JSON.stringify(game.prog))); }
