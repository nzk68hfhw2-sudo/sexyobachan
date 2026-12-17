// =====================================================================
// GRAPHICS — quality presets, post-processing, the frame itself
// =====================================================================
import './47_roof.js'; // load order: the previous file first
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { AirPass, AoPass, DofPass, ScenePass } from './gfx/passes.js';
import { camera, isTouch, renderer, scene, state, sun, toast, updateChunks } from './main.js';
import { settings } from './settings/settings.ts';
import { PRESETS, guessLevel, lowerLevel } from './gfx/quality.ts';
import { t } from './i18n/i18n.ts';

export const gfx = {
  level: 'medium', // the preset in use
  auto: false, // true when the player's setting is 自動: the level may step down by itself
  driver: '',
  composer: null, bloom: null, air: null,
  fps: 0, // measured over the last few seconds of play
};
function driverName() {
  try { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; } catch (e) { return ''; }
}
function buildComposer(P) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const c = new EffectComposer(renderer, new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType }));
  const sp = new ScenePass(scene, camera, P.msaa); c.addPass(sp); // the scene is drawn once; later passes share its depth
  if (P.ssao) c.addPass(new AoPass(camera, sp.depthTexture)); // ambient occlusion: corners and the feet of things get darker
  if (P.airLight) { gfx.air = new AirPass(camera, sp.depthTexture); c.addPass(gfx.air); }
  gfx.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), P.bloom, 0.4, 1.0); // only what is brighter than white glows: lit windows, neon, the sun
  c.addPass(gfx.bloom);
  if (P.dof) c.addPass(new DofPass(camera, sp.depthTexture));
  c.addPass(new OutputPass()); // tone mapping and the screen's colour space, once, at the end
  return c;
}
export function applyLevel(level) {
  const P = PRESETS[level], st = settings.get(); gfx.level = level;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? Math.min(1.5, P.pixelRatioMax) : P.pixelRatioMax) * st.renderScale);
  renderer.setSize(window.innerWidth, window.innerHeight);
  // shadows
  const size = isTouch ? Math.min(P.shadowSize, 2048) : P.shadowSize, type = P.softShadows ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  if (sun.shadow.mapSize.x !== size) { sun.shadow.mapSize.set(size, size); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  const sc = sun.shadow.camera; sc.left = sc.bottom = -P.shadowRange; sc.right = sc.top = P.shadowRange; sc.updateProjectionMatrix();
  if (renderer.shadowMap.type !== type) { renderer.shadowMap.type = type; scene.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); }
  // post-processing
  if (gfx.composer) { for (const p of gfx.composer.passes) if (p.dispose) p.dispose(); gfx.composer.dispose(); gfx.composer = null; gfx.bloom = null; gfx.air = null; }
  if (P.post) gfx.composer = buildComposer(P);
  for (const fn of levelHooks) fn(P, level);
}
// other graphics modules (sky, weather, …) register here to follow the preset
const levelHooks = [];
export function onLevel(fn) { levelHooks.push(fn); fn(PRESETS[gfx.level], gfx.level); }
export function resizeGfx() {
  if (gfx.composer) { gfx.composer.setPixelRatio(renderer.getPixelRatio()); gfx.composer.setSize(window.innerWidth, window.innerHeight); }
}
function fromSettings() {
  const q = settings.get().quality; gfx.auto = q === 'auto';
  applyLevel(gfx.auto ? guessLevel(gfx.driver, isTouch) : q);
}
// 自動: if the frame rate stays under 24 for two windows of 4 seconds in a row, go one level down (never back up by itself)
let wT = 0, wN = 0, slow = 0;
function watchdog(dt) {
  if (state !== 'play' || dt <= 0) return;
  wT += dt; wN++;
  if (wT < 4) return;
  gfx.fps = wN / wT; wT = 0; wN = 0;
  if (!gfx.auto) return;
  slow = gfx.fps < 24 ? slow + 1 : 0;
  const down = slow >= 2 && lowerLevel(gfx.level);
  if (down) { slow = 0; applyLevel(down); toast(t('gfx.lowered', { v: t(`q.${down}`) })); }
}
// later modules (sky, weather, …) run once per frame from here: fn(dt) with the game's dt, not called while paused
const frameHooks = [];
export function onFrame(fn) { frameHooks.push(fn); }
// …and these run instead while the game is paused, with the real frame time (the photo mode moves its camera here)
const idleHooks = [];
export function onIdle(fn) { idleHooks.push(fn); }
/** draws one frame; dt is the game's frame time in seconds (0 while paused) */
let lastT = performance.now();
export function renderFrame(dt) {
  const now = performance.now(), real = (now - lastT) / 1000; lastT = now;
  if (dt > 0) { watchdog(real); for (const fn of frameHooks) fn(dt); } else for (const fn of idleHooks) fn(Math.min(0.1, real));
  updateChunks();
  renderer.info.reset();
  if (gfx.composer) gfx.composer.render(); else renderer.render(scene, camera);
}
export function gfxInfo() { return { level: gfx.level, auto: gfx.auto, driver: gfx.driver, post: !!gfx.composer, fps: Math.round(gfx.fps * 10) / 10, pixelRatio: renderer.getPixelRatio(), shadow: sun.shadow.mapSize.x }; }

renderer.info.autoReset = false; // with post-processing a frame is several render calls: count them all
gfx.driver = driverName();
fromSettings();
settings.onChange((st, changed) => { if (changed.includes('quality') || changed.includes('renderScale')) fromSettings(); });
