import { describe, expect, it } from 'vitest';
import { Animator, BONES, POSE_SIZE, STATES, footLift, stride, type AnimInput } from '../../src/anim/anim';

const base: AnimInput = { speed: 0, airborne: false, vy: 0, climb: -1, enter: -1, hit: 0, swimming: false };
const run = (a: Animator, inp: Partial<AnimInput>, sec: number) => { for (let t = 0; t < sec; t += 1 / 60) a.update(1 / 60, { ...base, ...inp }); };

describe('animator', () => {
  it('picks the state that matches what the character is doing', () => {
    const cases: [Partial<AnimInput>, string][] = [
      [{}, 'idle'], [{ speed: 2.2 }, 'walk'], [{ speed: 6.5 }, 'run'], [{ speed: 14 }, 'sprint'],
      [{ airborne: true, vy: 8 }, 'jump'], [{ airborne: true, vy: -9 }, 'fall'], [{ climb: 0.5 }, 'climb'], [{ enter: 0.5 }, 'enter'], [{ hit: 0.4 }, 'hit'], [{ swimming: true, speed: 3 }, 'swim'],
    ];
    for (const [inp, want] of cases) { const a = new Animator(); run(a, inp, 1); expect(a.state, JSON.stringify(inp)).toBe(want); }
  });
  it('target weights always sum to 1', () => {
    const a = new Animator();
    for (const speed of [0, 1, 2.5, 4, 7, 10, 13, 20]) for (const airborne of [false, true]) for (const vy of [-12, 0, 12]) {
      const w = a.targets({ ...base, speed, airborne, vy }); let s = 0; for (const k of STATES) s += w[k];
      expect(s).toBeCloseTo(1, 6);
    }
  });
  it('blends from one state to the next instead of snapping', () => {
    const a = new Animator(); run(a, {}, 1);
    a.update(1 / 60, { ...base, speed: 7 });
    expect(a.weights.idle).toBeGreaterThan(0.5); // one frame later most of the old pose is still there
    run(a, { speed: 7 }, 0.15);
    expect(a.weights.run).toBeGreaterThan(0.3); expect(a.weights.idle).toBeGreaterThan(0.05); // mid-fade: both contribute
    run(a, { speed: 7 }, 1);
    expect(a.weights.run).toBeGreaterThan(0.98);
  });
  it('the pose never jumps between frames while moving through every state', () => {
    const a = new Animator(); let prev = Float32Array.from(a.update(1 / 60, base)), worst = 0;
    const script: [Partial<AnimInput>, number][] = [[{ speed: 3 }, 0.5], [{ speed: 7 }, 0.5], [{ speed: 14 }, 0.5], [{ airborne: true, vy: 9, speed: 7 }, 0.3], [{ airborne: true, vy: -10, speed: 7 }, 0.4], [{ speed: 0 }, 0.6], [{ hit: 0.5 }, 0.4], [{ speed: 0 }, 0.5], [{ swimming: true, speed: 3 }, 0.6], [{}, 0.5]];
    for (const [inp, sec] of script) for (let t = 0; t < sec; t += 1 / 60) {
      const p = a.update(1 / 60, { ...base, ...inp });
      for (let i = 0; i < POSE_SIZE; i++) { expect(Number.isFinite(p[i])).toBe(true); worst = Math.max(worst, Math.abs(p[i] - prev[i])); }
      prev = Float32Array.from(p);
    }
    expect(worst).toBeLessThan(0.5); // radians per frame at 60 fps; a snap between unrelated poses would be 1 to 2.7
  });
  it('lands after a fall, then goes back to standing', () => {
    const a = new Animator(); run(a, { airborne: true, vy: -14 }, 0.5);
    a.update(1 / 60, base); a.update(1 / 60, base); a.update(1 / 60, base);
    expect(a.targets(base).land).toBeGreaterThan(0.5);
    run(a, {}, 1); expect(a.state).toBe('idle');
  });
  it('steps follow the distance covered: one cycle per stride, at any frame rate', () => {
    for (const speed of [2, 7, 14]) for (const fps of [20, 60, 144]) {
      const a = new Animator(), sec = (stride(speed) / speed) * 3; // time for exactly three cycles
      const n = Math.round(sec * fps); for (let i = 0; i < n; i++) a.update(sec / n, { ...base, speed });
      expect(a.phase / (Math.PI * 2)).toBeCloseTo(3, 1);
    }
    const still = new Animator(); run(still, {}, 2); expect(still.phase).toBe(0); // no walking on the spot
  });
  it('covers every bone', () => { expect(POSE_SIZE).toBe(BONES.length * 3 + 1); expect(BONES.length).toBe(14); });
});

describe('foot grounding', () => {
  it('does nothing on flat ground and lifts the leg onto a kerb', () => {
    expect(footLift(0)).toEqual({ thigh: -0, shin: 0 });
    const k = footLift(0.25);
    expect(k.thigh).toBeLessThan(0); expect(k.shin).toBeCloseTo(-2 * k.thigh, 6);
    expect(0.84 * (1 - Math.cos(-k.thigh))).toBeCloseTo(0.25, 3); // the foot comes up by the height of the kerb
  });
  it('is limited: a foot hanging over a wall does not fold the leg', () => {
    expect(footLift(30)).toEqual(footLift(0.32)); expect(footLift(-5)).toEqual(footLift(0));
  });
});
