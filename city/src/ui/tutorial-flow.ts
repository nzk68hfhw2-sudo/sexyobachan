// The rules of the first-game tutorial, apart from the screen (src/ui/tutorial.ts shows it): which step is on and
// when it counts as done. Each step is done by actually doing the thing.
export const TUT_STEPS = ['move', 'look', 'jump', 'shoot', 'car', 'map', 'go'] as const;
export type TutStep = (typeof TUT_STEPS)[number];
/** what the player is doing right now */
export interface TutView {
  x: number; y: number; z: number; yaw: number; pitch: number; onGround: boolean;
  /** the practice robot is standing */
  target: boolean;
  inVehicle: boolean; mapOpen: boolean;
  /** a mission is running, or the first chapter is already done: the player has found their way */
  mission: boolean;
  /** metres to the first chapter's marker */
  markDist: number;
}
/** The rules alone (no screen): which step is on, and when it counts as done. */
export class TutorialFlow {
  i = 0;
  private acc = 0; private last: TutView | null = null; private ground = 0; private seen = false;
  get step(): TutStep | null { return TUT_STEPS[this.i] ?? null; }
  /** moves on to the next step whatever the player did (the practice robot could not be placed, say) */
  skipStep(): void { this.i++; this.acc = 0; this.seen = false; }
  /** Looks at what the player is doing; true when the step changed (or the tutorial ended). */
  update(v: TutView): boolean {
    const s = this.step, p = this.last ?? v; this.last = v;
    if (!s) return false;
    if (v.mission) { this.i = TUT_STEPS.length; return true; }
    let done = false;
    if (s === 'move') { const d = Math.hypot(v.x - p.x, v.z - p.z); if (d < 5) this.acc += d; done = this.acc >= 5; } // (a jump of 5 m in one frame is a teleport, not a walk)
    else if (s === 'look') { this.acc += Math.abs(v.yaw - p.yaw) + Math.abs(v.pitch - p.pitch); done = this.acc >= 0.5; }
    else if (s === 'jump') { if (v.onGround) this.ground = v.y; else done = v.y > this.ground + 0.35 && !v.inVehicle; }
    else if (s === 'shoot') { if (v.target) this.seen = true; else done = this.seen; }
    else if (s === 'car') done = v.inVehicle;
    else if (s === 'map') { if (v.mapOpen) this.seen = true; else done = this.seen; }
    else done = v.markDist < 9;
    if (done) this.skipStep();
    return done;
  }
}
