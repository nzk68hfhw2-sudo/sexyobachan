// Boot. This single script builds the whole game: DOM, CSS, canvas, audio — no other file is needed.
import { G, initRenderer, initInput, rig, monitorFrame } from './core.js';
import { buildShop, updateShop } from './shop.js';
import { initStations, updateStations } from './stations.js';
import { initGame, updateGame, debug } from './game.js';
import { loadSave } from './state.js';
import { ui } from './ui.js';
import { sfx } from './audio.js';
import { updateFx } from './fx.js';
import { updateTweens } from './util.js';
import { pumpIcons } from './pics.js';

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
  document.addEventListener('visibilitychange', () => { G.paused = document.hidden; if (document.hidden) sfx.suspend(); else { sfx.resume(); last = performance.now(); } });
  const steps = [
    () => { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('この たんまつは 3D(WebGL)に たいおう していません'); },
    () => { initRenderer(host); initInput(); },
    () => buildShop(),
    () => initStations(),
    () => { loadSave(); initGame(); },
    () => { G.renderer.compile(G.scene, G.camera); },
  ];
  let i = 0;
  const next = () => {
    try { steps[i++](); } catch (e) { fatal('じゅんびに しっぱい: ' + (e && e.message ? e.message : e)); return; }
    if (i < steps.length) setTimeout(next, 16);
    else { booted = true; ui.loading(false); window.__iceReady = true; window.__ice = debug; last = performance.now(); requestAnimationFrame(loop); }
  };
  setTimeout(next, 30);
}
let last = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (G.paused) { last = now; return; }
  const raw = (now - last) / 1000; last = now;
  const dt = Math.min(0.05, Math.max(0.001, raw));
  G.dt = dt; G.time += dt; G.frame++;
  updateTweens(dt);
  updateGame(dt);
  updateStations(dt);
  updateShop(dt, G.time);
  updateFx(dt);
  rig.update(dt, G.time);
  if ((G.frame & 3) === 0) pumpIcons(1);
  G.renderer.render(G.scene, G.camera);
  monitorFrame(raw);
}
if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
