import { describe, expect, it } from 'vitest';
import { STOP_LINE, followSpeed, gapToStopLine, inBlock, lightSpeed, mayCross, type Signal } from '../../src/ai/manners';
import { BLOCK, CELL, ROAD, blockMin, roadCenter } from '../../src/world/grid';

describe('traffic lights', () => {
  it('measures the distance to the next stop line in both directions', () => {
    const c = roadCenter(5);
    expect(gapToStopLine(c - 30, 1)).toBeCloseTo(30 - STOP_LINE);
    expect(gapToStopLine(c + 30, -1)).toBeCloseTo(30 - STOP_LINE);
    expect(gapToStopLine(c - 5, 1)).toBeLessThan(0); // in the crossing
    expect(gapToStopLine(c + 1, 1)).toBeCloseTo(CELL - 1 - STOP_LINE); // through it: the next one counts
  });
  it('green: carry on. Red: slow down, then stop at the line', () => {
    expect(lightSpeed(12, 10, 'g')).toBe(12);
    expect(lightSpeed(12, 40, 'r')).toBe(12);
    const far = lightSpeed(12, 12, 'r'), near = lightSpeed(12, 4, 'r');
    expect(far).toBeLessThan(12); expect(near).toBeLessThan(far); expect(near).toBeGreaterThan(0);
    expect(lightSpeed(12, 0.5, 'r')).toBe(0);
  });
  it('a car already in the crossing clears it; on yellow a car too close to stop goes through', () => {
    expect(lightSpeed(12, -3, 'r')).toBe(12);
    expect(lightSpeed(12, 3, 'y')).toBe(12);
    expect(lightSpeed(12, 9, 'y')).toBeLessThan(12);
  });
  it('a simulated driver stops before the line on red and does not creep into the crossing', () => {
    let s = roadCenter(8) - 60, v = 12; const dt = 0.05;
    for (let k = 0; k < 600; k++) { const target = lightSpeed(12, gapToStopLine(s, 1), 'r'); v += (target - v) * Math.min(1, dt * (target < v ? 6 : 1.5)); s += v * dt; }
    expect(v).toBeLessThan(0.05);
    expect(roadCenter(8) - s).toBeGreaterThan(ROAD / 2 + 2.2); // the whole car (half length 2.2) is short of the crossing
    expect(roadCenter(8) - s).toBeLessThan(ROAD / 2 + 9);
    for (let k = 0; k < 400; k++) { const target = lightSpeed(12, gapToStopLine(s, 1), 'g'); v += (target - v) * Math.min(1, dt * 1.5); s += v * dt; }
    expect(s).toBeGreaterThan(roadCenter(8) + 50); // green: off it goes
  });
  it('keeps a gap to the car in front', () => {
    expect(followSpeed(12, 30, 0)).toBe(12); expect(followSpeed(12, 10, 4)).toBe(4); expect(followSpeed(12, 5, 9)).toBe(0); expect(followSpeed(3, 10, 9)).toBe(3);
  });
});
describe('pavements', () => {
  it('knows a block from a road', () => {
    expect(inBlock(blockMin(4) + 1, blockMin(7) + 1)).toBe(true); expect(inBlock(blockMin(4) + BLOCK - 1, blockMin(7) + BLOCK / 2)).toBe(true);
    expect(inBlock(roadCenter(4), blockMin(7) + 10)).toBe(false); expect(inBlock(blockMin(4) + 10, roadCenter(7))).toBe(false); expect(inBlock(blockMin(4) - 1, blockMin(7) + 10)).toBe(false);
    expect(inBlock(5000, 0)).toBe(false);
  });
  it('walkers cross only while the cars they would meet have red', () => {
    const sig = (x: Signal, z: Signal) => (axis: 0 | 1) => (axis === 0 ? x : z);
    expect(mayCross(1, sig('g', 'r'))).toBe(true); expect(mayCross(1, sig('r', 'g'))).toBe(false); // walking along x: cars along z matter
    expect(mayCross(0, sig('r', 'g'))).toBe(true); expect(mayCross(0, sig('r', 'y'))).toBe(true); expect(mayCross(0, sig('y', 'r'))).toBe(false);
  });
});
