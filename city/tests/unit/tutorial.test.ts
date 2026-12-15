import { describe, expect, it } from 'vitest';
import { TUT_STEPS, TutorialFlow, type TutView } from '../../src/ui/tutorial-flow';

const base: TutView = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0.3, onGround: true, target: false, inVehicle: false, mapOpen: false, mission: false, markDist: 100 };
const v = (o: Partial<TutView>): TutView => ({ ...base, ...o });

describe('tutorial steps', () => {
  it('goes through the seven steps in order, each one by doing the thing', () => {
    const f = new TutorialFlow();
    expect(TUT_STEPS).toEqual(['move', 'look', 'jump', 'shoot', 'car', 'map', 'go']);
    f.update(v({})); expect(f.step).toBe('move');
    f.update(v({ x: 2 })); expect(f.step, 'two metres is not enough').toBe('move');
    f.update(v({ x: 6 })); expect(f.step).toBe('look');
    f.update(v({ x: 6, yaw: 0.2 })); expect(f.step).toBe('look');
    f.update(v({ x: 6, yaw: 0.7 })); expect(f.step).toBe('jump');
    f.update(v({ x: 6, yaw: 0.7, onGround: false, y: 0.2 })); expect(f.step, 'a small hop off a kerb is not a jump').toBe('jump');
    f.update(v({ x: 6, yaw: 0.7, onGround: false, y: 0.8 })); expect(f.step).toBe('shoot');
    f.update(v({ x: 6, yaw: 0.7 })); expect(f.step, 'no robot yet: nothing was shot').toBe('shoot');
    f.update(v({ x: 6, yaw: 0.7, target: true })); expect(f.step).toBe('shoot');
    f.update(v({ x: 6, yaw: 0.7, target: false })); expect(f.step).toBe('car');
    f.update(v({ x: 6, yaw: 0.7, inVehicle: true })); expect(f.step).toBe('map');
    f.update(v({ x: 6, yaw: 0.7, inVehicle: true, mapOpen: true })); expect(f.step, 'the next line waits until the map is closed').toBe('map');
    f.update(v({ x: 6, yaw: 0.7, inVehicle: true })); expect(f.step).toBe('go');
    f.update(v({ x: 6, yaw: 0.7, markDist: 30 })); expect(f.step).toBe('go');
    expect(f.update(v({ x: 6, yaw: 0.7, markDist: 5 }))).toBe(true); expect(f.step).toBeNull();
    expect(f.update(v({}))).toBe(false);
  });
  it('a teleport is not a walk', () => {
    const f = new TutorialFlow(); f.update(v({})); f.update(v({ x: 400 })); expect(f.step).toBe('move');
  });
  it('ends at once when the player takes a mission', () => {
    const f = new TutorialFlow(); f.update(v({})); expect(f.update(v({ mission: true }))).toBe(true); expect(f.step).toBeNull();
  });
  it('a step can be let go', () => {
    const f = new TutorialFlow(); f.skipStep(); f.skipStep(); f.skipStep(); expect(f.step).toBe('shoot'); f.skipStep(); expect(f.step).toBe('car');
  });
});
