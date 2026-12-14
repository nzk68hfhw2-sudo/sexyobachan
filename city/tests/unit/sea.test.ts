import { describe, expect, it } from 'vitest';
import { PIERS, pierEnd } from '../../src/game/catalog';
import { HALF } from '../../src/world/grid';
import { PIER_TOP, SEA_LIMIT, SWIM_Y, alongPier, nearestPier, nearestShore, offLand, pierAt, seaGround } from '../../src/world/sea';

describe('sea and piers', () => {
  it('every pier starts at the land and ends in open water, inside the sea limit', () => {
    for (const p of PIERS) {
      expect(Math.max(Math.abs(p.at.x), Math.abs(p.at.z)), p.id).toBe(HALF);
      const e = pierEnd(p); expect(offLand(e.x, e.z), p.id).toBe(true); expect(Math.max(Math.abs(e.x), Math.abs(e.z))).toBeLessThan(SEA_LIMIT);
      expect(pierAt(e.x, e.z)).toBe(p); expect(alongPier(p, e.x, e.z)).toBeCloseTo(p.length);
      expect(pierAt(e.x + p.dx * 3, e.z + p.dz * 3), 'past the end').toBeNull();
    }
  });
  it('a pier is a deck to stand on; beside it is water', () => {
    const p = PIERS[0], mid = { x: p.at.x + p.dx * 20, z: p.at.z + p.dz * 20 };
    expect(seaGround(mid.x, mid.z)).toBe(PIER_TOP);
    expect(seaGround(mid.x + p.dz * 9, mid.z + p.dx * 9)).toBe(SWIM_Y);
    expect(SWIM_Y).toBeLessThan(PIER_TOP);
  });
  it('finds the way out of the water', () => {
    const p = PIERS[2], e = pierEnd(p), n = nearestPier(e.x + 6, e.z + 2);
    expect(n.d).toBeLessThan(7); expect(pierAt(n.x, n.z)).toBe(p);
    const s = nearestShore(0, HALF + 30); expect(s).toMatchObject({ x: 0, z: HALF - 1 }); expect(s.d).toBeCloseTo(31);
    expect(nearestShore(10, 20).d).toBe(0);
  });
});
