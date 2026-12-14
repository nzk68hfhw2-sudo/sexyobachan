// The city's grid, as numbers only (the same constants as src/main.js, checked by a unit test), so that
// pure modules — routes, mission data, the shop catalogue — can place things without importing the game.
export const N = 21, BLOCK = 70, ROAD = 18, CELL = BLOCK + ROAD, SIZE = N * CELL + ROAD, HALF = SIZE / 2, C = (N - 1) / 2;
/** centre line of road k (0..N); roads run along both axes at the same coordinates */
export const roadCenter = (k: number): number => -HALF + ROAD / 2 + k * CELL;
/** lower edge of block i (0..N-1) */
export const blockMin = (i: number): number => -HALF + ROAD + i * CELL;
export interface P2 { x: number; z: number }
/** the crossing of road i (running along z, at x = roadCenter(i)) and road j (running along x) */
export const cross = (i: number, j: number): P2 => ({ x: roadCenter(i), z: roadCenter(j) });
/** a point on the pavement of block (i, j): side 0 = low z, 1 = high z, 2 = low x, 3 = high x; u = 0..1 along that side */
export function pavement(i: number, j: number, side: 0 | 1 | 2 | 3, u = 0.5, inset = 2.6): P2 {
  const bx = blockMin(i), bz = blockMin(j);
  return side === 0 ? { x: bx + BLOCK * u, z: bz + inset } : side === 1 ? { x: bx + BLOCK * u, z: bz + BLOCK - inset } : side === 2 ? { x: bx + inset, z: bz + BLOCK * u } : { x: bx + BLOCK - inset, z: bz + BLOCK * u };
}
export type District = 'plaza' | 'down' | 'mid' | 'res' | 'harbor' | 'park' | 'lux' | 'ind';
/** the district of block (i, j) by position alone — parks are scattered by the layout's random numbers and are not known here */
export function districtOf(i: number, j: number): Exclude<District, 'park'> {
  const r = Math.hypot(i - C, j - C);
  const kind = r < 0.5 ? 'plaza' : r <= 3.2 ? 'down' : r <= 6.5 ? 'mid' : r <= 9.3 ? 'res' : 'harbor';
  return kind === 'res' && i - C > Math.abs(j - C) * 1.1 ? 'lux' : kind === 'harbor' && j < C ? 'ind' : kind;
}
/** true where there is land: the city's square (the sea is everything outside it) */
export const onLand = (x: number, z: number, margin = 0): boolean => Math.abs(x) <= HALF + margin && Math.abs(z) <= HALF + margin;
