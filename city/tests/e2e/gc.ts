// Type of the game's debug hook (window.__gc, src/99_start.js) as the tests use it.
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface GC {
  [name: string]: any; // the debug hook exposes most of the game's internals; only the common ones are typed
  state: string; player: { [name: string]: any; pos: { x: number; y: number; z: number; set(x: number, y: number, z: number): void }; vel: { set(x: number, y: number, z: number): void } }; stars: { p: { x: number; z: number }; got: boolean }[]; world: { [name: string]: any; chaos: number }; setCam(yaw: number, pitch: number): void; snapToRoad(x: number, z: number): [number, number]; npcs: { [name: string]: any; x: number }[]; daruma: { next: number }; bowl: { next: number } }
declare global { interface Window { __gc: GC } }
