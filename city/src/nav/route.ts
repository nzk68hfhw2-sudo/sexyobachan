// Route along the roads from one point to another (for the destination marker and the line on the map).
// The roads form a grid, so the route is found on a small graph: every crossing, plus the start and the goal
// hooked onto the road they are nearest to.
import { CELL, HALF, N, ROAD, roadCenter, type P2 } from '../world/grid';

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
/** the nearest point on a road's centre line, and which road it is */
export function snapToRoad(p: P2): { x: number; z: number; axis: 'x' | 'z'; k: number } {
  const x = clamp(p.x, -HALF + 3, HALF - 3), z = clamp(p.z, -HALF + 3, HALF - 3);
  const kx = clamp(Math.round((x + HALF - ROAD / 2) / CELL), 0, N), kz = clamp(Math.round((z + HALF - ROAD / 2) / CELL), 0, N);
  const rx = roadCenter(kx), rz = roadCenter(kz);
  // axis 'z': on the road that runs along z (x fixed); axis 'x': on the road that runs along x (z fixed)
  return Math.abs(x - rx) < Math.abs(z - rz) ? { x: rx, z, axis: 'z', k: kx } : { x, z: rz, axis: 'x', k: kz };
}
const segIndex = (v: number): number => clamp(Math.floor((v + HALF - ROAD / 2) / CELL), 0, N - 1); // between crossings s and s+1

/** Shortest way along the roads. Returns the corner points from start to goal (both snapped onto a road). */
export function route(from: P2, to: P2): P2[] {
  const a = snapToRoad(from), b = snapToRoad(to);
  // on the same stretch of the same road: straight there
  if (a.axis === b.axis && a.k === b.k) return [{ x: a.x, z: a.z }, { x: b.x, z: b.z }];
  // the two crossings at the ends of the stretch a point is on
  const ends = (s: typeof a): [number, number][] => { const along = s.axis === 'z' ? s.z : s.x, i = segIndex(along); return s.axis === 'z' ? [[s.k, i], [s.k, i + 1]] : [[i, s.k], [i + 1, s.k]]; };
  let best: P2[] | null = null, bestLen = Infinity;
  const dist = (p: P2, q: P2): number => Math.abs(p.x - q.x) + Math.abs(p.z - q.z);
  for (const [ai, aj] of ends(a)) for (const [bi, bj] of ends(b)) {
    const pa = { x: roadCenter(ai), z: roadCenter(aj) }, pb = { x: roadCenter(bi), z: roadCenter(bj) };
    // between two crossings every monotone staircase has the same length; take one corner (x first, or z first)
    for (const corner of [{ x: pb.x, z: pa.z }, { x: pa.x, z: pb.z }]) {
      const pts = [{ x: a.x, z: a.z }, pa, corner, pb, { x: b.x, z: b.z }];
      let len = 0; for (let k = 1; k < pts.length; k++) len += dist(pts[k - 1], pts[k]);
      // leaving a stretch backwards and coming back along it would be counted twice: reject paths that double back on the first or last stretch
      if (len < bestLen - 1e-6) { bestLen = len; best = pts; }
    }
  }
  return simplify(best!);
}
/** drops repeated points and points in the middle of a straight run */
export function simplify(pts: P2[]): P2[] {
  const out: P2[] = [];
  for (const p of pts) {
    const n = out.length;
    if (n && Math.abs(out[n - 1].x - p.x) < 1e-6 && Math.abs(out[n - 1].z - p.z) < 1e-6) continue;
    if (n >= 2) { const q = out[n - 2], r = out[n - 1]; const sameX = Math.abs(q.x - r.x) < 1e-6 && Math.abs(r.x - p.x) < 1e-6, sameZ = Math.abs(q.z - r.z) < 1e-6 && Math.abs(r.z - p.z) < 1e-6; if (sameX || sameZ) { out[n - 1] = p; continue; } }
    out.push(p);
  }
  return out;
}
export function routeLength(pts: P2[]): number { let len = 0; for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z); return len; }
