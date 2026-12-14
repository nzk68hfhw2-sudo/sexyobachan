// The sea around the city: where the land ends, the piers, and how deep a swimmer floats. Pure numbers (no game imports).
import { HALF } from './grid';
import { PIERS, PIER_HALF_WIDTH, type Pier } from '../game/catalog';

/** nothing goes further out than this */
export const SEA_LIMIT = HALF + 520;
/** the sea's surface (the water plane in src/main.js) */
export const SEA_Y = -1.6;
/** where a swimmer's feet are: head and shoulders stay out of the water */
export const SWIM_Y = -2.75;
/** height of a pier's deck */
export const PIER_TOP = 0.3;

export const offLand = (x: number, z: number): boolean => Math.abs(x) > HALF || Math.abs(z) > HALF;
/** how far (x, z) is along a pier (0 at the land, length at the far end), or -1 when it is not on that pier */
export function alongPier(p: Pier, x: number, z: number): number {
  const rx = x - p.at.x, rz = z - p.at.z, a = rx * p.dx + rz * p.dz, side = Math.abs(rx * p.dz - rz * p.dx);
  return a >= -0.5 && a <= p.length && side <= PIER_HALF_WIDTH ? a : -1;
}
export function pierAt(x: number, z: number): Pier | null { for (const p of PIERS) if (alongPier(p, x, z) >= 0) return p; return null; }
/** what is underfoot beyond the land: a pier's deck, or the depth a swimmer floats at */
export function seaGround(x: number, z: number): number { return pierAt(x, z) ? PIER_TOP : SWIM_Y; }
/** the closest point of any pier's deck, with its distance */
export function nearestPier(x: number, z: number): { x: number; z: number; d: number } {
  let best = { x: 0, z: 0, d: Infinity };
  for (const p of PIERS) {
    const a = Math.max(0, Math.min(p.length, (x - p.at.x) * p.dx + (z - p.at.z) * p.dz)), qx = p.at.x + p.dx * a, qz = p.at.z + p.dz * a, d = Math.hypot(x - qx, z - qz);
    if (d < best.d) best = { x: qx, z: qz, d };
  }
  return best;
}
/** the closest point on the land's edge (1 m inland), with its distance; for points already on land the distance is 0 */
export function nearestShore(x: number, z: number): { x: number; z: number; d: number } {
  const L = HALF - 1, qx = Math.max(-L, Math.min(L, x)), qz = Math.max(-L, Math.min(L, z));
  return { x: qx, z: qz, d: Math.hypot(x - qx, z - qz) };
}
