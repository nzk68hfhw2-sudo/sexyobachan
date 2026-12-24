// Boot. This single script builds the whole game: DOM, CSS, canvas, audio — no other file is needed.
import { G, initRenderer, initInput, rig, monitorFrame, input, gl, reviveRenderer, precompile, parallelCompile, frameReady, prepareFrame, qualityInfo, forceLevel, qualityCovered } from './core.js';
import { buildShop, updateShop } from './shop.js';
import { initStations, updateStations, ST } from './stations.js';
import { initGame, updateGame, debug } from './game.js';
import { loadSave } from './state.js';
import { ui } from './ui.js';
import { sfx } from './audio.js';
import { updateFx, fxRunning } from './fx.js';
import { updateTweens, tweensRunning } from './util.js';
import { pumpIcons, queueAllIcons, iconsPending } from './pics.js';

function fatal(msg) {
  try {
    let d = document.getElementById('ti-fatal');
    if (!d) { d = document.createElement('div'); d.id = 'ti-fatal'; d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483647;background:#fff;color:#c0392b;border:3px solid #ff9fc0;border-radius:14px;padding:10px;font:12px/1.5 sans-serif;white-space:pre-wrap;max-height:40vh;overflow:auto'; (document.body || document.documentElement).appendChild(d); }
    d.textContent = '[たのしいアイス屋さん] ' + msg;
  } catch (e) { /* nothing more we can do */ }
}
let booted = false;
function setupPage() {
  const head = document.head || document.documentElement;
  let vp = document.querySelector('meta[name=viewport]');
  if (!vp) { vp = document.createElement('meta'); vp.name = 'viewport'; head.appendChild(vp); }
  vp.content = 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
  const root = document.createElement('div'); root.id = 'ti-root';
  root.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;background:#ffe6ee;z-index:2147483000';
  document.body.appendChild(root);
  try { document.documentElement.style.overscrollBehavior = 'none'; document.body.style.overscrollBehavior = 'none'; } catch (e) { /* ignore */ }
  return root;
}
function boot() {
  if (window.__iceLoaded) return; window.__iceLoaded = true;
  window.addEventListener('error', (e) => { if (!booted) fatal('きどうエラー: ' + ((e && e.message) || '?')); });
  const root = setupPage();
  const host = ui.init(root);
  const unlock = () => sfx.unlock();
  for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(ev, unlock, { passive: true, capture: true });
  G.onAnyDown = unlock;
  document.addEventListener('visibilitychange', () => { syncPause(); if (!document.hidden && G.lost) armResume(700); });
  gl.onLost = () => { G.lost = true; syncPause(); armResume(1500); };
  gl.onRestored = () => revive(false);
  // Icons of what the player owns are made under the loading screen: their shader programs start compiling in the
  // background as soon as the save is loaded and the last step waits for them, but only for a moment (ICON_BOOT_MS) -
  // start-up must stay short (the loader on the publishing side gives up after 40 s). A browser that cannot compile
  // in the background would block for an unknown time, so there nothing is waited for. Whatever is left is made
  // later, on frames where no finger is down and nothing moves (see loop).
  const ICON_BOOT_MS = 400; let iconT0 = 0, bootIcons = false;
  const steps = [
    () => { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('この たんまつは 3D(WebGL)に たいおう していません'); },
    () => { initRenderer(host); initInput(); },
    () => buildShop(),
    () => initStations(),
    () => { loadSave(); initGame(); },
    () => { bootIcons = parallelCompile(); iconT0 = performance.now(); pumpIcons(8, 60); },
    () => { G.renderer.compile(G.scene, G.camera); },
    () => bootIcons && pumpIcons(8, 60) > 0 && performance.now() - iconT0 < ICON_BOOT_MS, // true = call me again
  ];
  let i = 0; const bootLog = [];
  const next = () => {
    let again = false;
    const t0 = performance.now();
    try { again = steps[i]() === true; if (__ICE_DEBUG__) (bootLog[i] = (bootLog[i] || 0) + performance.now() - t0); if (!again) i++; } catch (e) { fatal('じゅんびに しっぱい: ' + (e && e.message ? e.message : e)); return; }
    if (i < steps.length) setTimeout(next, 16);
    else {
      booted = true; ui.loading(false); queueAllIcons(); window.__iceReady = true;
      if (__ICE_DEBUG__) {
        // debug / automated-test handle (debug build only, see tools/build.mjs)
        window.__ice = Object.assign(debug, { iconsPending, qualityInfo, forceLevel, bootLog,
          glTest: { lose: () => G.renderer.forceContextLoss(), restore: () => G.renderer.forceContextRestore(), noRestore: false, get overlay() { return !!(resumeEl && resumeEl.parentNode); } } });
      }
      last = performance.now(); requestAnimationFrame(loop);
    }
  };
  setTimeout(next, 30);
}

// ---- pause: tab hidden or WebGL context lost ---------------------------------------------------------------------
function syncPause() {
  const p = document.hidden || G.lost;
  if (p === G.paused) return;
  G.paused = p;
  if (p) sfx.suspend(); else { sfx.resume(); last = performance.now(); G.dirty = true; }
}
// The context usually comes back by itself (iOS: when the app returns to the front). If it does not within a moment,
// or bringing it back fails, a full-screen 「タップで さいかい」 asks for a tap: first the browser is asked for the old
// context again, and when that brings nothing a brand-new renderer takes over (no page reload, the game state is kept).
let lostTimer = 0, tries = 0, resumeEl = null, reviving = false;
function armResume(ms) { clearTimeout(lostTimer); if (!document.hidden) lostTimer = setTimeout(() => { if (G.lost && !reviving) showResume(); }, ms); }
function showResume(msg) {
  if (!resumeEl) {
    resumeEl = document.createElement('div'); resumeEl.id = 'ti-resume';
    resumeEl.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;z-index:999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;background:rgba(255,230,238,.96);color:#8a5a6a;font-weight:800;font-size:15px;line-height:1.6;text-align:center;cursor:pointer;-webkit-user-select:none;user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
    resumeEl.innerHTML = '<div style="font-size:15px"></div><div style="background:#ff8fb5;color:#fff;font-size:24px;letter-spacing:.06em;padding:18px 30px;border-radius:999px;box-shadow:0 6px 0 #e86c98">タップで さいかい</div>';
    resumeEl.addEventListener('click', retry);
  }
  resumeEl.firstChild.textContent = msg || 'がめんが とまって しまいました';
  if (!resumeEl.parentNode) (document.getElementById('ti-root') || document.body).appendChild(resumeEl);
}
function hideResume() { if (resumeEl && resumeEl.parentNode) resumeEl.parentNode.removeChild(resumeEl); }
function retry() {
  if (!G.lost || reviving) return;
  tries++;
  resumeEl.firstChild.textContent = 'さいかい しています…';
  clearTimeout(lostTimer);
  if (tries === 1 && !(__ICE_DEBUG__ && window.__ice.glTest.noRestore)) {
    try { G.renderer.forceContextRestore(); } catch (e) { /* not available: the timer below takes over */ }
    lostTimer = setTimeout(() => { if (G.lost && !reviving) revive(true); }, 900);
  } else revive(true);
}
function revive(fresh) {
  clearTimeout(lostTimer);
  try { reviveRenderer(fresh); } catch (e) { showResume('うまく いきませんでした… もういちど タップ してね'); return; }
  reviving = true; hideResume(); ui.loading(true);
  // shader programs are compiled again behind the loading screen (in the background where the browser can)
  setTimeout(() => precompile().then(() => {
    reviving = false; ui.loading(false);
    let dead = false; try { dead = G.renderer.getContext().isContextLost(); } catch (e) { dead = true; }
    if (dead) { armResume(300); return; }
    G.lost = false; tries = 0; syncPause(); G.wake(0.3);
  }), 30);
}

// ---- main loop ---------------------------------------------------------------------------------------------------
// Game logic runs every animation frame, drawing only as often as needed:
//   every frame   finger down or any input in the last 2 s, camera move / shake, tween, particles, customer greeting or
//                 reaction, stack wobbling / dripping, or G.wake() / G.animating set by a module
//   30 per second nothing but the ambient sway or slow melting (title, waiting for the order, a stack standing by); 15 after 20 s without input
//   4 per second  a panel (modal) covers the scene (15 while something is still moving behind it)
//   none          tab hidden or context lost
// A touch sets input.last / input.down before the next animation frame, so the frame right after it is always drawn.
const HOLD_MS = 2000, TAIL_MS = 350;
let last = 0, lastDraw = 0, lastActive = 0, nextPump = 0, steady = false;
function stackBusy() {
  const st = ST.stack; if (!st || !st.vessel) return false;
  if (st.leanV && Math.abs(st.leanV.x) + Math.abs(st.leanV.y) > 0.01) return true;
  if (st.drips) for (const d of st.drips) if (d.state < 2) return true;
  if (st.pieces) for (const p of st.pieces) if (Math.abs(p.squashV) > 0.01) return true;
  // (slow melting alone is not "busy": it takes minutes, the ambient 30 / 15 drawn frames a second show it just as well)
  return false;
}
function drawInterval(now) { // wanted milliseconds between drawn frames (0 = every animation frame)
  if (G.wakeT > 0) return 0;
  const moving = rig.moving || rig.shake > 0.0005, busy = G.animating || tweensRunning() || fxRunning() || stackBusy();
  if (ui.modalOpen) return moving ? 0 : busy ? 66 : 250; // (touches on the panel itself do not concern the scene behind it)
  if (input.down || moving || busy || now - input.last < HOLD_MS) { lastActive = now; return 0; }
  if (now - lastActive < TAIL_MS) return 0;
  return now - input.last > 20000 ? 66 : 33;
}
function loop(now) {
  requestAnimationFrame(loop);
  if (G.paused) { last = now; steady = false; return; }
  const raw = (now - last) / 1000; last = now;
  const dt = Math.min(0.05, Math.max(0.001, raw));
  G.dt = dt; G.time += dt; G.frame++;
  G.animating = false;
  updateTweens(dt);
  updateGame(dt);
  updateStations(dt);
  updateShop(dt, G.time);
  updateFx(dt);
  rig.update(dt, G.time);
  if (G.wakeT > 0) G.wakeT -= raw;
  const every = drawInterval(now), draw = frameReady() && (G.dirty || now - lastDraw >= every - 4);
  if (draw) {
    prepareFrame(Math.min(0.1, (now - lastDraw) / 1000));
    G.renderer.render(G.scene, G.camera);
    G.dirty = false; lastDraw = now;
  } else G.scene.updateMatrixWorld(); // what a drawn frame would have done: picking and world positions stay exact
  // icons still to be made: only while idle (or under a panel), never with a finger down, one batch (one read-back) at a time
  // (a slow device gets longer breaks: at most about a fifth of the time goes into icons)
  if (every > 0 && !input.down && now >= nextPump && iconsPending()) { const t = performance.now(); pumpIcons(8); nextPump = now + Math.max(100, (performance.now() - t) * 5); }
  if (ui.modalOpen && !input.down) qualityCovered();
  // frame-time monitor: only two drawn animation frames in a row say something about the device (at the reduced
  // rates that happens only when it cannot even keep up with those)
  monitorFrame(raw, draw && steady);
  steady = draw;
}
if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
