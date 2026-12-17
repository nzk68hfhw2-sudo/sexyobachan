// Typed view of the legacy game's bridge object (src/98_bridge.js).
import type { Progress } from './progress';

export interface Snapshot {
  name: string;
  char: 'A' | 'B';
  player: { x: number; y: number; z: number; facing: number };
  cam: { yaw: number; pitch: number };
  /** number of stars collected */
  stars: number;
  chaos: number;
  heat: number;
  /** story-mode progress (money, missions, clothes …) */
  prog: Progress;
}
export type GameState = 'gate' | 'login' | 'select' | 'play';
export interface Bridge {
  readonly api: number;
  paused: boolean;
  /** simulated seconds since the page loaded; runs slower than real time when frames take longer than 50 ms */
  readonly simSec: number;
  readonly state: GameState;
  /** running totals since load: frames drawn, ms spent in the game update, ms spent submitting the render */
  readonly perf: { frames: number; updMs: number; renMs: number };
  renderInfo(): { calls: number; triangles: number; geometries: number; textures: number; programs: number };
  /** graphics state: preset in use, whether it was chosen automatically, driver name, measured fps */
  gfx(): { level: 'low' | 'medium' | 'high' | 'ultra'; auto: boolean; driver: string; post: boolean; fps: number; pixelRatio: number; shadow: number };
  weather(): { kind: 'clear' | 'rain' | 'fog'; rain: number; wet: number; env: boolean; fog: number };
  setWeather(kind: 'clear' | 'rain' | 'fog', snap?: boolean): void;
  wanted(): { level: number; phase: 'none' | 'chase' | 'search'; heat: number; seen: boolean; searchLeft: number; unseen: number; escapes: number; busts: number };
  /** seconds until the next random city event */
  holdEvents(sec: number): void;
  /** robots and drones about, the boss if one is alive, and the player's health */
  enemies(): { alive: number; drones: number; walkers: number; boss: { kind: string; hp: number; max: number; x: number; z: number } | null; kills: number; bossKills: number; hp: number; hpMax: number; downs: number };
  /** the random event that is running (id null: none), seconds left, seconds until the next one */
  event(): { id: string | null; left: number; next: number };
  inVehicle(): boolean;
  story(): { money: number; mission: string | null; step: number; stepType: string | null; status: string | null; time: number; targets: { x: number; z: number }[]; vehicle: string | null; foot: boolean; line: string | null; prompt: string | null; done: number; total: number; next: string | null; menu: string | null };
  places(): { indoor: string | null; outfit: string; hat: string; tune: { engine: number; grip: number; armor: number; paint: number }; car: string; cars: string[]; myCar: { x: number; z: number; mode: number; driving: boolean }; safehouses: string[]; travel: string[]; dest: { x: number; z: number } | null; path: number };
  vehicle(): 'car' | 'bike' | 'boat' | null;
  rides(): { riding: 'bike' | 'boat' | null; speed: number; bikes: number; boats: number; swim: boolean; panic: number };
  capture(): Snapshot;
  apply(s: Snapshot): void;
  /** gamepad sticks: move x/y and look x/y, each -1..1 */
  setPad(x: number, y: number, lx: number, ly: number): void;
  /** the photo mode: opens it (false when it cannot open now) */
  photo(): boolean;
  /** first-person view on / off (on foot, or inside the car); returns whether it is on now */
  view(): boolean;
  readonly viewOn: boolean;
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
