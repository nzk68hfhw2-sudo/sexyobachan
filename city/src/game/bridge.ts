// Typed view of the legacy game's bridge object (src/98_bridge.js).

export interface Snapshot {
  name: string;
  char: 'A' | 'B';
  player: { x: number; y: number; z: number; facing: number };
  cam: { yaw: number; pitch: number };
  /** number of stars collected */
  stars: number;
  chaos: number;
  heat: number;
}
export type GameState = 'gate' | 'login' | 'select' | 'play';
export interface Bridge {
  readonly api: number;
  paused: boolean;
  /** simulated seconds since the page loaded; runs slower than real time when frames take longer than 50 ms */
  readonly simSec: number;
  readonly state: GameState;
  inVehicle(): boolean;
  capture(): Snapshot;
  apply(s: Snapshot): void;
  toast(message: string): void;
  banner(title: string, sub?: string): void;
}
declare global { interface Window { GC?: Bridge } }

export function getBridge(): Bridge {
  const b = window.GC;
  if (!b) throw new Error('game bridge missing: the legacy module must be imported first');
  return b;
}
export const $id = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`missing element #${id}`);
  return el as T;
};
