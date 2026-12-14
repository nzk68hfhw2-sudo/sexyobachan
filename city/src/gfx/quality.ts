// Graphics quality presets, and the guess for "auto".
import type { Quality } from '../settings/settings';

export type Level = Exclude<Quality, 'auto'>;
export interface Preset {
  /** device pixel ratio is capped at this before the player's render scale is applied */
  pixelRatioMax: number;
  shadowSize: number;
  /** half-width in metres of the area around the player that receives shadows */
  shadowRange: number;
  softShadows: boolean;
  /** post-processing (the picture goes through an off-screen buffer): needed by everything below */
  post: boolean;
  msaa: number;
  bloom: number;
  ssao: boolean;
  dof: boolean;
  /** sky-lit reflections on glossy materials */
  reflections: boolean;
  /** light scattering in the air (height fog + sun glow), a full-screen pass */
  airLight: boolean;
}
// "medium" is the look the game had before presets existed (it is also what the benchmark measures).
export const PRESETS: Record<Level, Preset> = {
  low: { pixelRatioMax: 1, shadowSize: 1024, shadowRange: 50, softShadows: false, post: false, msaa: 0, bloom: 0, ssao: false, dof: false, reflections: false, airLight: false },
  medium: { pixelRatioMax: 2, shadowSize: 2048, shadowRange: 70, softShadows: false, post: false, msaa: 0, bloom: 0, ssao: false, dof: false, reflections: false, airLight: false },
  high: { pixelRatioMax: 2, shadowSize: 4096, shadowRange: 110, softShadows: true, post: true, msaa: 4, bloom: 0.22, ssao: false, dof: false, reflections: true, airLight: true },
  ultra: { pixelRatioMax: 2, shadowSize: 4096, shadowRange: 140, softShadows: true, post: true, msaa: 4, bloom: 0.3, ssao: true, dof: true, reflections: true, airLight: true },
};
export const LEVELS: Level[] = ['low', 'medium', 'high', 'ultra'];

/**
 * A first guess from the graphics driver's name (WEBGL_debug_renderer_info). Software renderers get "low",
 * integrated and phone chips "medium", anything else "high". "ultra" is never guessed: the player picks it.
 * The game also steps down by itself when the frame rate stays low (see 50_gfx.js).
 */
export function guessLevel(rendererName: string, touch: boolean): Level {
  const r = rendererName.toLowerCase();
  if (/swiftshader|llvmpipe|software|softpipe|basic render/.test(r)) return 'low';
  if (touch) return /apple (m\d|a1[5-9])/.test(r) ? 'medium' : 'low';
  if (/intel|uhd|iris|hd graphics|mali|adreno|powervr|videocore|radeon(\(tm\))? (graphics|vega|r[2-7] )|apple m\d/.test(r)) return 'medium';
  if (!r) return 'medium';
  return 'high';
}
export function lowerLevel(l: Level): Level | null { const i = LEVELS.indexOf(l); return i > 0 ? LEVELS[i - 1] : null; }
