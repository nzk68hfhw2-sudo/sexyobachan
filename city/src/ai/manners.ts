// Road manners, as plain arithmetic: where a driver must stop for a light, how close they follow, where the pavement ends.
import { BLOCK, CELL, HALF, ROAD } from '../world/grid';

export type Signal = 'g' | 'y' | 'r';
/** distance from a crossing's centre to its stop line, measured to the middle of a car */
export const STOP_LINE = ROAD / 2 + 3.9;
/**
 * Metres from a car to the stop line of the next crossing ahead. s is the car's position along its road,
 * dir is +1 or -1. Negative: the car is past the line (in the crossing, or just out of it).
 */
export function gapToStopLine(s: number, dir: number): number {
  const u = s * dir + HALF - ROAD / 2; // crossings are every CELL metres from here
  return Math.ceil(u / CELL) * CELL - u - STOP_LINE;
}
/** The speed a law-abiding driver aims for, given the light ahead. v is their cruising speed. */
export function lightSpeed(v: number, gap: number, sig: Signal): number {
  if (sig === 'g') return v;
  if (gap >= 18) return v; // too far away to care yet
  if (gap <= (sig === 'y' ? 5 : -1.5)) return v; // on yellow: too close to stop, go through. On red: already in the crossing, clear it
  return gap < 1.2 ? 0 : v * Math.min(1, gap / 13);
}
/** Do not run into the car in front: stop when close, match its speed when near. */
export function followSpeed(target: number, gap: number, leadSpeed: number): number {
  return gap >= 15 ? target : Math.min(target, gap < 7.5 ? 0 : leadSpeed);
}
/** true on a block (pavement, park, buildings); false on a road */
export function inBlock(x: number, z: number): boolean {
  if (Math.abs(x) >= HALF - ROAD || Math.abs(z) >= HALF - ROAD) return false;
  const fx = (((x + HALF - ROAD) % CELL) + CELL) % CELL, fz = (((z + HALF - ROAD) % CELL) + CELL) % CELL;
  return fx < BLOCK && fz < BLOCK;
}
/** A walker heading along x crosses a road whose cars run along z (axis 1), and the other way round. They may go when those cars have red. */
export function mayCross(headingSin: number, signalFor: (axis: 0 | 1) => Signal): boolean { return signalFor(Math.abs(headingSin) > 0.7 ? 1 : 0) === 'r'; }
