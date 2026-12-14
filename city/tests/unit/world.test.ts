import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as grid from '../../src/world/grid';
import { route, routeLength, simplify, snapToRoad } from '../../src/nav/route';
import { LOSE_SIGHT_SEC, Wanted, searchSeconds } from '../../src/game/wanted';

describe('grid', () => {
  it('has the same numbers as the game (src/main.js)', () => {
    const src = readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8');
    const m = /export const N = (\d+), BLOCK = (\d+), ROAD = (\d+),/.exec(src);
    expect(m, 'layout constants in main.js').not.toBeNull();
    expect([+m![1], +m![2], +m![3]]).toEqual([grid.N, grid.BLOCK, grid.ROAD]);
    expect(src).toContain("b.kind === 'res' && b.i - C > Math.abs(b.j - C) * 1.1 ? 'lux' : b.kind === 'harbor' && b.j < C ? 'ind' : b.kind"); // districtOf() mirrors this line
  });
  it('places roads and blocks symmetrically around the centre', () => {
    expect(grid.roadCenter(0)).toBeCloseTo(-grid.roadCenter(grid.N)); expect(grid.blockMin(grid.C)).toBe(-35);
    expect(grid.districtOf(10, 10)).toBe('plaza'); expect(grid.districtOf(11, 9)).toBe('down'); expect(grid.districtOf(18, 10)).toBe('lux');
    expect(grid.districtOf(3, 3)).toBe('ind'); expect(grid.districtOf(3, 17)).toBe('harbor'); expect(grid.districtOf(10, 18)).toBe('res');
  });
  it('pavement points lie inside their block', () => {
    for (const side of [0, 1, 2, 3] as const) { const p = grid.pavement(4, 7, side); expect(p.x).toBeGreaterThan(grid.blockMin(4)); expect(p.x).toBeLessThan(grid.blockMin(4) + grid.BLOCK); expect(p.z).toBeGreaterThan(grid.blockMin(7)); expect(p.z).toBeLessThan(grid.blockMin(7) + grid.BLOCK); }
  });
});

describe('route', () => {
  const onRoad = (p: grid.P2) => { const s = snapToRoad(p); return Math.abs(s.x - p.x) < 1e-6 && Math.abs(s.z - p.z) < 1e-6; };
  it('snaps to the nearest road centre line', () => {
    const s = snapToRoad({ x: grid.roadCenter(4) + 3, z: 100 });
    expect(s).toMatchObject({ x: grid.roadCenter(4), z: 100, axis: 'z', k: 4 });
  });
  it('goes straight along one road', () => {
    const r = route({ x: grid.roadCenter(4), z: -200 }, { x: grid.roadCenter(4), z: 300 });
    expect(r).toEqual([{ x: grid.roadCenter(4), z: -200 }, { x: grid.roadCenter(4), z: 300 }]);
  });
  it('is never longer than the walk along the grid, and every corner is on a road', () => {
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let k = 0; k < 300; k++) {
      const a = { x: (rnd() - 0.5) * 1800, z: (rnd() - 0.5) * 1800 }, b = { x: (rnd() - 0.5) * 1800, z: (rnd() - 0.5) * 1800 };
      const r = route(a, b), sa = snapToRoad(a), sb = snapToRoad(b);
      expect(r[0]).toEqual({ x: sa.x, z: sa.z }); expect(r[r.length - 1]).toEqual({ x: sb.x, z: sb.z });
      for (const p of r) expect(onRoad(p)).toBe(true);
      for (let i = 1; i < r.length; i++) expect(Math.min(Math.abs(r[i].x - r[i - 1].x), Math.abs(r[i].z - r[i - 1].z))).toBeLessThan(1e-6); // every leg runs along one axis
      const manhattan = Math.abs(sa.x - sb.x) + Math.abs(sa.z - sb.z);
      expect(routeLength(r)).toBeGreaterThanOrEqual(manhattan - 1e-6);
      expect(routeLength(r)).toBeLessThanOrEqual(manhattan + 2 * grid.CELL + 1e-6); // at worst out to a crossing and back on each end
    }
  });
  it('simplify removes duplicate and collinear points', () => {
    expect(simplify([{ x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0, z: 5 }, { x: 0, z: 9 }, { x: 4, z: 9 }])).toEqual([{ x: 0, z: 0 }, { x: 0, z: 9 }, { x: 4, z: 9 }]);
  });
});

describe('wanted level', () => {
  const run = (w: Wanted, sec: number, seen: boolean) => { const ev: string[] = []; for (let t = 0; t < sec; t += 0.1) ev.push(...w.update(0.1, seen)); return ev; };
  it('violation → chase → out of sight → search → cleared', () => {
    const w = new Wanted();
    expect(w.crime(0.5)).toEqual([]); expect(w.phase).toBe('none'); // below one star nobody comes
    expect(w.crime(1.7)).toEqual(['wanted']); expect(w.level).toBe(2); expect(w.phase).toBe('chase');
    expect(run(w, 30, true)).toEqual([]); expect(w.level).toBe(2); // while they can see you it does not go away
    expect(run(w, LOSE_SIGHT_SEC + 0.3, false)).toEqual(['lost']); expect(w.phase).toBe('search');
    expect(run(w, searchSeconds(2) + 0.3, false)).toEqual(['cleared']);
    expect(w.level).toBe(0); expect(w.phase).toBe('none'); expect(w.escapes).toBe(1);
  });
  it('being seen during the search restarts the chase', () => {
    const w = new Wanted(); w.crime(3); run(w, LOSE_SIGHT_SEC + 0.3, false);
    expect(w.update(0.1, true)).toEqual(['spotted']); expect(w.phase).toBe('chase'); expect(w.level).toBe(3);
  });
  it('a new crime during the search gives the position away only if it raises the level', () => {
    const w = new Wanted(); w.crime(2.1); run(w, LOSE_SIGHT_SEC + 0.3, false);
    expect(w.crime(0.2)).toEqual([]); expect(w.phase).toBe('search');
    expect(w.crime(1)).toEqual(['spotted', 'levelUp']); expect(w.phase).toBe('chase');
  });
  it('more stars mean a longer search, and the level is capped at 5', () => {
    expect(searchSeconds(5)).toBeGreaterThan(searchSeconds(1));
    const w = new Wanted(); w.crime(100); expect(w.level).toBe(5); expect(w.heat).toBe(6);
  });
  it('getting caught clears everything and costs a fine that grows with the level', () => {
    const a = new Wanted(); a.crime(1); const b = new Wanted(); b.crime(4);
    const fa = a.bust(), fb = b.bust();
    expect(fb).toBeGreaterThan(fa); expect(fa).toBeGreaterThan(0);
    expect(b.level).toBe(0); expect(b.phase).toBe('none'); expect(b.busts).toBe(1);
    expect(new Wanted().bust()).toBe(0); // not wanted: no fine
  });
  it('fades slowly when below one star', () => { const w = new Wanted(); w.crime(0.9); run(w, 30, false); expect(w.heat).toBe(0); });
});
