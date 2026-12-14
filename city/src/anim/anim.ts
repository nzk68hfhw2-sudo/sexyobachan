// Character animation: a small state machine whose states are procedural poses, blended by weight.
// Pure maths (no three.js): main.js copies the resulting angles onto the bones.
//
// States: idle, walk, run, sprint (chosen by speed — the three share one step phase, so blending
// between them never makes the feet skate), jump, fall, land, climb, enter (getting into a vehicle), hit, swim.
// The step phase advances with distance travelled, not with time: one cycle covers stride(speed) metres,
// so a planted foot stays where it is while the body passes over it.

export const BONES = ['hips', 'spine', 'chest', 'head', 'uaL', 'uaR', 'faL', 'faR', 'thL', 'thR', 'shL', 'shR', 'ftL', 'ftR'] as const;
export type BoneName = (typeof BONES)[number];
export const STATES = ['idle', 'walk', 'run', 'sprint', 'jump', 'fall', 'land', 'climb', 'enter', 'hit', 'swim'] as const;
export type AnimState = (typeof STATES)[number];

/** rotation (x, y, z) in radians for every bone, in BONES order, then the hips' height offset in metres */
export type Pose = Float32Array;
export const POSE_SIZE = BONES.length * 3 + 1;
const IX = Object.fromEntries(BONES.map((b, i) => [b, i * 3])) as Record<BoneName, number>;
const HIP_Y = BONES.length * 3;

export interface AnimInput {
  /** horizontal speed, m/s */
  speed: number;
  airborne: boolean;
  /** vertical speed, m/s (up is positive) */
  vy: number;
  /** progress of a ledge climb 0..1, or -1 when not climbing */
  climb: number;
  /** progress of getting into a vehicle 0..1, or -1 */
  enter: number;
  /** seconds left of a hit reaction (0 = none) */
  hit: number;
  swimming: boolean;
}

/** metres covered by one full step cycle (left + right) at a speed */
export function stride(speed: number): number { return 1.25 + Math.min(speed, 16) * 0.31; }

type Clip = (out: Pose, phase: number, t: number, k: number) => void;
const set = (o: Pose, b: BoneName, x: number, y = 0, z = 0): void => { const i = IX[b]; o[i] = x; o[i + 1] = y; o[i + 2] = z; };

// a walk/run cycle with an amplitude: amp 0.45 = walk, 1 = run, 1.25 = sprint
function gait(o: Pose, p: number, amp: number, lean: number, elbow: number): void {
  const s = Math.sin(p), c = Math.cos(p), sw = 0.85 * amp;
  set(o, 'thL', -s * sw); set(o, 'thR', s * sw);
  set(o, 'shL', amp * (0.15 + 1.25 * Math.max(0, c))); set(o, 'shR', amp * (0.15 + 1.25 * Math.max(0, -c)));
  set(o, 'ftL', -0.3 * amp * Math.max(0, -s)); set(o, 'ftR', -0.3 * amp * Math.max(0, s));
  set(o, 'uaL', s * 0.9 * amp, 0, 0.07 * amp); set(o, 'uaR', -s * 0.9 * amp, 0, -0.07 * amp);
  set(o, 'faL', -(0.15 + elbow * amp) + Math.min(0, s) * 0.3 * amp); set(o, 'faR', -(0.15 + elbow * amp) + Math.min(0, -s) * 0.3 * amp);
  set(o, 'spine', lean * amp); set(o, 'chest', 0, s * 0.22 * amp); set(o, 'hips', 0, -s * 0.14 * amp);
  set(o, 'head', -0.1 * amp, -s * 0.12 * amp);
  o[HIP_Y] = Math.abs(c) * 0.07 * amp - 0.03 * amp;
}
const CLIPS: Record<AnimState, Clip> = {
  idle(o, _p, t) { // breathing, weight shifting from foot to foot
    const b = Math.sin(t * 1.8), w = Math.sin(t * 0.6);
    set(o, 'spine', 0.02 + b * 0.012); set(o, 'chest', b * 0.015, w * 0.03); set(o, 'head', -0.02 - b * 0.01, w * 0.06);
    set(o, 'uaL', 0.03, 0, 0.05 + b * 0.012); set(o, 'uaR', 0.03, 0, -0.05 - b * 0.012); set(o, 'faL', -0.16); set(o, 'faR', -0.16);
    set(o, 'hips', 0, 0, w * 0.02); set(o, 'thL', 0, 0, -w * 0.02); set(o, 'thR', 0, 0, -w * 0.02);
    set(o, 'shL', 0.04); set(o, 'shR', 0.04); set(o, 'ftL', 0); set(o, 'ftR', 0);
    o[HIP_Y] = b * 0.004;
  },
  walk(o, p) { gait(o, p, 0.45, 0.06, 0.45); },
  run(o, p) { gait(o, p, 1.0, 0.16, 1.2); },
  sprint(o, p) { gait(o, p, 1.22, 0.3, 1.45); },
  jump(o) { // pushing off: one knee up, arms thrown up
    set(o, 'thL', -0.9); set(o, 'thR', 0.3); set(o, 'shL', 1.2); set(o, 'shR', 0.35); set(o, 'ftL', 0.3); set(o, 'ftR', 0.5);
    set(o, 'uaL', -1.1, 0, 0.25); set(o, 'uaR', -0.7, 0, -0.25); set(o, 'faL', -0.5); set(o, 'faR', -0.7);
    set(o, 'spine', 0.05); set(o, 'chest', -0.08); set(o, 'head', -0.15); set(o, 'hips', 0);
    o[HIP_Y] = 0.02;
  },
  fall(o, _p, t) { // coming down: legs reaching for the ground, arms out and flailing a little
    const f = Math.sin(t * 9) * 0.12;
    set(o, 'thL', -0.35 + f); set(o, 'thR', -0.15 - f); set(o, 'shL', 0.55); set(o, 'shR', 0.4); set(o, 'ftL', 0.25); set(o, 'ftR', 0.25);
    set(o, 'uaL', -0.2 + f, 0, 0.95); set(o, 'uaR', -0.2 - f, 0, -0.95); set(o, 'faL', -0.35); set(o, 'faR', -0.35);
    set(o, 'spine', 0.12); set(o, 'chest', 0); set(o, 'head', 0.12); set(o, 'hips', 0);
    o[HIP_Y] = 0;
  },
  land(o) { // knees take the landing
    set(o, 'thL', -0.75); set(o, 'thR', -0.75); set(o, 'shL', 1.35); set(o, 'shR', 1.35); set(o, 'ftL', -0.45); set(o, 'ftR', -0.45);
    set(o, 'uaL', 0.35, 0, 0.3); set(o, 'uaR', 0.35, 0, -0.3); set(o, 'faL', -0.6); set(o, 'faR', -0.6);
    set(o, 'spine', 0.38); set(o, 'chest', 0.1); set(o, 'head', -0.25); set(o, 'hips', 0);
    o[HIP_Y] = -0.22;
  },
  climb(o, _p, _t, k) { // k 0..1: hang from the edge with both hands, pull up, swing a knee over
    const pull = Math.min(1, k / 0.6), over = Math.max(0, (k - 0.5) / 0.5);
    set(o, 'uaL', -2.7 + pull * 1.9, 0, 0.2); set(o, 'uaR', -2.7 + pull * 1.9, 0, -0.2); set(o, 'faL', -0.2 - pull * 1.3 + over * 1.0); set(o, 'faR', -0.2 - pull * 1.3 + over * 1.0);
    set(o, 'thL', -0.1 - over * 1.3); set(o, 'thR', 0.1 + pull * 0.2); set(o, 'shL', 0.3 + over * 1.2); set(o, 'shR', 0.3); set(o, 'ftL', 0.3); set(o, 'ftR', 0.5);
    set(o, 'spine', 0.05 + over * 0.45); set(o, 'chest', -0.1 + over * 0.2); set(o, 'head', -0.35 + over * 0.3); set(o, 'hips', 0);
    o[HIP_Y] = 0;
  },
  enter(o, _p, _t, k) { // k 0..1: turn and duck into the seat
    const d = Math.sin(Math.min(1, k) * Math.PI * 0.5);
    set(o, 'thL', -1.2 * d); set(o, 'thR', -0.5 * d); set(o, 'shL', 1.3 * d); set(o, 'shR', 0.9 * d); set(o, 'ftL', 0); set(o, 'ftR', 0);
    set(o, 'uaL', -0.9 * d, 0, 0.3 * d); set(o, 'uaR', -0.3 * d, 0, -0.1); set(o, 'faL', -0.8 * d); set(o, 'faR', -0.4 * d);
    set(o, 'spine', 0.5 * d); set(o, 'chest', 0.15 * d, 0.3 * d); set(o, 'head', -0.3 * d, 0.2 * d); set(o, 'hips', 0, 0.25 * d);
    o[HIP_Y] = -0.3 * d;
  },
  hit(o, _p, t) { // knocked: bent backwards, arms thrown wide, legs loose
    const f = Math.sin(t * 22) * 0.1;
    set(o, 'spine', -0.4 + f); set(o, 'chest', -0.25, f); set(o, 'head', -0.45, f * 2);
    set(o, 'uaL', -0.5, 0, 1.35 + f); set(o, 'uaR', -0.5, 0, -1.35 + f); set(o, 'faL', -0.4); set(o, 'faR', -0.4);
    set(o, 'thL', -0.5 + f); set(o, 'thR', 0.35 - f); set(o, 'shL', 0.9); set(o, 'shR', 0.6); set(o, 'ftL', 0.4); set(o, 'ftR', 0.4); set(o, 'hips', 0, f);
    o[HIP_Y] = 0;
  },
  swim(o, p) { // crawl: arms windmill, legs flutter
    const s = Math.sin(p), c = Math.cos(p);
    set(o, 'uaL', -1.6 + s * 1.5, 0, 0.25); set(o, 'uaR', -1.6 - s * 1.5, 0, -0.25); set(o, 'faL', -0.25 - Math.max(0, c) * 0.6); set(o, 'faR', -0.25 - Math.max(0, -c) * 0.6);
    set(o, 'thL', Math.sin(p * 2) * 0.3); set(o, 'thR', -Math.sin(p * 2) * 0.3); set(o, 'shL', 0.2 + Math.max(0, Math.cos(p * 2)) * 0.3); set(o, 'shR', 0.2 + Math.max(0, -Math.cos(p * 2)) * 0.3); set(o, 'ftL', 0.6); set(o, 'ftR', 0.6);
    set(o, 'spine', 0.1); set(o, 'chest', 0, s * 0.25); set(o, 'head', -0.55, -s * 0.2); set(o, 'hips', 0, -s * 0.1);
    o[HIP_Y] = 0;
  },
};

const FADE = 7.5; // weights move at this rate: a full crossfade takes about a quarter of a second
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export class Animator {
  readonly weights = Object.fromEntries(STATES.map((s) => [s, s === 'idle' ? 1 : 0])) as Record<AnimState, number>;
  readonly pose: Pose = new Float32Array(POSE_SIZE);
  private tmp: Pose = new Float32Array(POSE_SIZE);
  /** step phase in radians (2π = left and right step) */
  phase = 0;
  private t = 0;
  private landT = 0;
  private wasAir = false;
  private lastVy = 0;

  /** the weights each state should have for this input (they sum to 1) */
  targets(inp: AnimInput): Record<AnimState, number> {
    const w = Object.fromEntries(STATES.map((s) => [s, 0])) as Record<AnimState, number>;
    if (inp.climb >= 0) w.climb = 1;
    else if (inp.enter >= 0) w.enter = 1;
    else if (inp.hit > 0) w.hit = 1;
    else if (inp.swimming) w.swim = 1;
    else if (inp.airborne) { const up = clamp01(0.5 + inp.vy / 6); w.jump = up; w.fall = 1 - up; }
    else if (this.landT > 0) { const k = clamp01(this.landT / 0.22); w.land = k; w.idle = 1 - k; }
    else {
      // blend tree over speed: idle 0 … walk 2.5 … run 7 … sprint 13
      const v = inp.speed;
      if (v < 2.5) { w.walk = clamp01(v / 2.5); w.idle = 1 - w.walk; }
      else if (v < 7) { w.run = (v - 2.5) / 4.5; w.walk = 1 - w.run; }
      else { w.sprint = clamp01((v - 7) / 6); w.run = 1 - w.sprint; }
    }
    return w;
  }
  /** the dominant state (for tests and debugging) */
  get state(): AnimState { let best: AnimState = 'idle'; for (const s of STATES) if (this.weights[s] > this.weights[best]) best = s; return best; }

  update(dt: number, inp: AnimInput): Pose {
    this.t += dt;
    // landing: starts when the feet touch after a real fall, harder landings last longer
    if (this.wasAir && !inp.airborne && this.lastVy < -6) this.landT = Math.min(0.34, 0.12 + -this.lastVy * 0.012);
    if (inp.airborne) this.lastVy = inp.vy;
    this.wasAir = inp.airborne; this.landT = Math.max(0, this.landT - dt);
    // the step phase follows the ground covered (in water: the strokes)
    if (!inp.airborne || inp.swimming) this.phase += (inp.swimming ? Math.max(1.2, inp.speed) / 2.2 : inp.speed > 0.2 ? inp.speed / stride(inp.speed) : 0) * Math.PI * 2 * dt;
    const tg = this.targets(inp), a = 1 - Math.exp(-dt * FADE * (inp.climb >= 0 || inp.hit > 0 ? 2.2 : 1));
    let sum = 0;
    for (const s of STATES) { this.weights[s] += (tg[s] - this.weights[s]) * a; if (this.weights[s] < 1e-4) this.weights[s] = 0; sum += this.weights[s]; }
    this.pose.fill(0);
    for (const s of STATES) {
      const w = this.weights[s] / (sum || 1); if (w <= 0) continue;
      CLIPS[s](this.tmp, this.phase, this.t, s === 'climb' ? Math.max(0, inp.climb) : s === 'enter' ? Math.max(0, inp.enter) : 0);
      for (let i = 0; i < POSE_SIZE; i++) this.pose[i] += this.tmp[i] * w;
    }
    return this.pose;
  }
}

/**
 * Foot grounding: how much to lift each leg so that a foot standing on something higher than the body's
 * ground (a kerb, the edge of a roof) rests on it instead of sinking in. Returns extra rotations for thigh and shin.
 * `rise` is the height of the ground under that foot above the ground under the hips, in metres.
 */
export function footLift(rise: number): { thigh: number; shin: number } {
  const r = Math.max(0, Math.min(0.32, rise));
  // a leg of two 0.42 m segments: bending the hip by a and the knee by 2a raises the foot by about 0.84(1 - cos a)
  const a = Math.acos(1 - r / 0.84);
  return { thigh: -a, shin: 2 * a };
}
