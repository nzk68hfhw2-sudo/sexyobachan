// Missions: a list of steps the player works through. Pure logic — the game supplies a view of the world
// each frame (where the player is, what they drive, what has been destroyed so far) and draws what this
// reports (objective text, targets, events).
import type { L } from '../game/catalog';
import type { Progress } from '../game/progress';
import type { WantedPhase } from '../game/wanted';
import type { P2 } from '../world/grid';

export type VehicleKind = 'car' | 'bike' | 'boat' | 'tank' | 'heli';
export type MissionKind = 'story' | 'race' | 'delivery' | 'collect' | 'time';
export type CounterKey = 'buildings' | 'cars' | 'signs' | 'enemies' | 'bosses';
export type BossKind = 'mech' | 'gunship' | 'spider';
/** a group of rogue machines the game should put into the city */
export interface SpawnGroup { at: P2; drones?: number; walkers?: number; boss?: BossKind }

export type Step =
  /** lines of dialogue, shown one after another */
  | { type: 'say'; lines: L[] }
  /** reach a place (optionally in a kind of vehicle, optionally at a height) */
  | { type: 'goto'; at: P2; r?: number; text: L; vehicle?: VehicleKind; /** only counts on foot */ foot?: boolean; /** label of what is being carried */ carry?: L }
  /** touch every point, in any order */
  | { type: 'collect'; points: P2[]; r?: number; text: L; vehicle?: VehicleKind; foot?: boolean }
  /** pass every point in order */
  | { type: 'checkpoints'; points: P2[]; r?: number; text: L; vehicle?: VehicleKind; foot?: boolean }
  /** get into a kind of vehicle */
  | { type: 'ride'; vehicle: VehicleKind; text: L }
  /** destroy a number of things (counted from when the step starts) */
  | { type: 'destroy'; what: CounterKey; count: number; text: L }
  /** defeat a number of rogue robots or drones (counted from when the step starts); `spawn` puts a group there first */
  | { type: 'defeat'; count: number; text: L; spawn?: SpawnGroup }
  /** defeat a boss robot, which appears at `at` when the step starts */
  | { type: 'boss'; boss: BossKind; at: P2; text: L }
  /** reach a wanted level */
  | { type: 'wanted'; level: number; text: L }
  /** lose the police (wanted level back to zero) */
  | { type: 'escape'; text: L }
  /** reach a height above the street, in metres */
  | { type: 'height'; y: number; text: L }
  /** reach a speed */
  | { type: 'speed'; kmh: number; text: L };

export interface MissionDef {
  id: string;
  kind: MissionKind;
  title: L;
  brief: L;
  /** where the mission is started */
  giver: P2;
  /** id of the mission that must be done first */
  requires?: string;
  reward: number;
  /** seconds allowed from the first step that is not dialogue; none = no limit */
  timeLimit?: number;
  steps: Step[];
}
export interface WorldView {
  x: number; y: number; z: number;
  vehicle: VehicleKind | null;
  /** running totals of things destroyed since the game started */
  counters: Record<CounterKey, number>;
  wantedLevel: number;
  wantedPhase: WantedPhase;
  kmh: number;
  /** the player pressed "next" this frame (skips a line of dialogue) */
  skip: boolean;
}
export type MissionEvent =
  | { type: 'line'; text: L }
  | { type: 'step'; index: number }
  | { type: 'point'; index: number; left: number }
  /** the step that just started wants these enemies in the city */
  | { type: 'spawn'; group: SpawnGroup }
  | { type: 'done'; time: number; reward: number; first: boolean; best: boolean }
  | { type: 'failed'; reason: 'time' | 'abort' };
export interface Objective { text: L; progress?: [number, number]; targets: P2[]; timeLeft?: number; vehicle?: VehicleKind; foot?: boolean; carry?: L }

export const LINE_SEC = 3.4;
const near = (w: WorldView, p: P2, r: number): boolean => Math.hypot(w.x - p.x, w.z - p.z) <= r;
const radius = (s: { r?: number; vehicle?: VehicleKind }): number => s.r ?? (s.vehicle === 'boat' ? 16 : s.vehicle ? 10 : 6);
/** does the player travel the way the step asks (a kind of vehicle, or on foot)? */
const means = (s: { vehicle?: VehicleKind; foot?: boolean }, w: WorldView): boolean => (s.vehicle ? w.vehicle === s.vehicle : s.foot ? w.vehicle === null : true);

export class MissionRun {
  status: 'active' | 'done' | 'failed' = 'active';
  step = 0;
  /** seconds on the clock (starts with the first step that is not dialogue) */
  time = 0;
  private timing = false;
  private got: boolean[] = [];
  private next = 0;
  private base = 0;
  private lineIx = -1;
  private lineT = 0;
  private entered = false;
  constructor(readonly def: MissionDef) {}

  private enter(w: WorldView, ev: MissionEvent[]): void {
    const s = this.def.steps[this.step]; this.entered = true;
    if (s.type !== 'say') this.timing = true;
    if (s.type === 'collect') this.got = s.points.map(() => false);
    if (s.type === 'checkpoints') this.next = 0;
    if (s.type === 'destroy') this.base = w.counters[s.what];
    if (s.type === 'defeat') { this.base = w.counters.enemies; if (s.spawn) ev.push({ type: 'spawn', group: s.spawn }); }
    if (s.type === 'boss') { this.base = w.counters.bosses; ev.push({ type: 'spawn', group: { at: s.at, boss: s.boss } }); }
    if (s.type === 'say') { this.lineIx = 0; this.lineT = LINE_SEC; ev.push({ type: 'line', text: s.lines[0] }); }
  }
  /** true when the current step's condition is met */
  private stepDone(dt: number, w: WorldView, ev: MissionEvent[]): boolean {
    const s = this.def.steps[this.step];
    switch (s.type) {
      case 'say':
        this.lineT -= dt;
        if (this.lineT <= 0 || w.skip) { this.lineIx++; this.lineT = LINE_SEC; if (this.lineIx >= s.lines.length) return true; ev.push({ type: 'line', text: s.lines[this.lineIx] }); }
        return false;
      case 'goto': return means(s, w) && near(w, s.at, radius(s));
      case 'collect':
        if (!means(s, w)) return false;
        s.points.forEach((p, i) => { if (!this.got[i] && near(w, p, radius(s))) { this.got[i] = true; ev.push({ type: 'point', index: i, left: this.got.filter((g) => !g).length }); } });
        return this.got.every(Boolean);
      case 'checkpoints':
        if (!means(s, w)) return false;
        if (near(w, s.points[this.next], radius(s))) { ev.push({ type: 'point', index: this.next, left: s.points.length - this.next - 1 }); this.next++; }
        return this.next >= s.points.length;
      case 'ride': return w.vehicle === s.vehicle;
      case 'destroy': return w.counters[s.what] - this.base >= s.count;
      case 'defeat': return w.counters.enemies - this.base >= s.count;
      case 'boss': return w.counters.bosses - this.base >= 1;
      case 'wanted': return w.wantedLevel >= s.level;
      case 'escape': return w.wantedLevel === 0 && w.wantedPhase === 'none';
      case 'height': return w.y >= s.y;
      case 'speed': return w.kmh >= s.kmh;
    }
  }
  update(dt: number, w: WorldView): MissionEvent[] {
    const ev: MissionEvent[] = [];
    if (this.status !== 'active') return ev;
    if (!this.entered) this.enter(w, ev);
    if (this.timing) {
      this.time += dt;
      if (this.def.timeLimit !== undefined && this.time > this.def.timeLimit) { this.status = 'failed'; ev.push({ type: 'failed', reason: 'time' }); return ev; }
    }
    // several steps can complete in one frame (riding already, standing on the spot…), but never more than the mission has
    for (let guard = 0; guard <= this.def.steps.length && this.stepDone(guard ? 0 : dt, guard ? { ...w, skip: false } : w, ev); guard++) { // one press skips one line
      this.step++; this.entered = false;
      if (this.step >= this.def.steps.length) { this.status = 'done'; return ev; } // the book adds the 'done' event with the reward
      ev.push({ type: 'step', index: this.step }); this.enter(w, ev);
    }
    return ev;
  }
  objective(): Objective | null {
    if (this.status !== 'active') return null;
    const s = this.def.steps[this.step], timeLeft = this.def.timeLimit !== undefined && this.timing ? Math.max(0, this.def.timeLimit - this.time) : undefined;
    switch (s.type) {
      case 'say': return { text: s.lines[Math.max(0, Math.min(this.lineIx, s.lines.length - 1))], targets: [], timeLeft };
      case 'goto': return { text: s.text, targets: [s.at], timeLeft, vehicle: s.vehicle, foot: s.foot, carry: s.carry };
      case 'collect': return { text: s.text, targets: s.points.filter((_, i) => !this.got[i]), progress: [this.got.filter(Boolean).length, s.points.length], timeLeft, vehicle: s.vehicle, foot: s.foot };
      case 'checkpoints': return { text: s.text, targets: s.points.slice(this.next, this.next + 2), progress: [this.next, s.points.length], timeLeft, vehicle: s.vehicle, foot: s.foot };
      case 'ride': return { text: s.text, targets: [], timeLeft, vehicle: s.vehicle };
      case 'defeat': return { text: s.text, targets: s.spawn ? [s.spawn.at] : [], timeLeft };
      case 'boss': return { text: s.text, targets: [s.at], timeLeft };
      default: return { text: s.text, targets: [], timeLeft };
    }
  }
  /** how far the current counting step has got, given the world now (for the HUD) */
  count(w: WorldView): [number, number] | null {
    const s = this.def.steps[this.step]; if (this.status !== 'active') return null;
    if (s.type === 'destroy') return [Math.min(s.count, w.counters[s.what] - this.base), s.count];
    if (s.type === 'defeat') return [Math.min(s.count, w.counters.enemies - this.base), s.count];
    return null;
  }
}

export const REPLAY_SHARE = 0.3; // a mission done before pays this share of its reward

export class MissionBook {
  run: MissionRun | null = null;
  constructor(readonly defs: readonly MissionDef[], public progress: Progress) {}
  def(id: string): MissionDef | undefined { return this.defs.find((d) => d.id === id); }
  isDone(id: string): boolean { return (this.progress.missions[id]?.done ?? 0) > 0; }
  /** missions that can be started now: their prerequisite is done */
  available(): MissionDef[] { return this.defs.filter((d) => !d.requires || this.isDone(d.requires)); }
  /** the next story mission that has not been done, if any */
  nextStory(): MissionDef | null { return this.available().find((d) => d.kind === 'story' && !this.isDone(d.id)) ?? null; }
  count(kind?: MissionKind): [done: number, total: number] { const list = this.defs.filter((d) => !kind || d.kind === kind); return [list.filter((d) => this.isDone(d.id)).length, list.length]; }
  start(id: string): boolean {
    const d = this.def(id); if (!d || this.run || !this.available().includes(d)) return false;
    this.run = new MissionRun(d); return true;
  }
  abort(): MissionEvent[] { if (!this.run) return []; this.run = null; return [{ type: 'failed', reason: 'abort' }]; }
  update(dt: number, w: WorldView): MissionEvent[] {
    const r = this.run; if (!r) return [];
    const ev = r.update(dt, w);
    if (r.status === 'done') {
      const rec = this.progress.missions[r.def.id] ?? { done: 0 }, first = rec.done === 0;
      const timed = r.def.kind === 'race' || r.def.kind === 'time' || r.def.kind === 'delivery', best = timed && (rec.best === undefined || r.time < rec.best);
      const reward = Math.round(r.def.reward * (first ? 1 : REPLAY_SHARE));
      this.progress.missions[r.def.id] = { done: rec.done + 1, ...(timed ? { best: best ? r.time : rec.best } : {}) };
      this.progress.money += reward;
      ev.push({ type: 'done', time: r.time, reward, first, best });
      this.run = null;
    } else if (r.status === 'failed') this.run = null;
    return ev;
  }
}
