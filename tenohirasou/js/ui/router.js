// Screen switching with a clay-blob wipe between screens.
import { Stage } from '../gfx/stage.js';
import { sfx } from '../audio/sfx.js';
import { stopVoice } from '../audio/voice.js';
import { applySound } from './soundscape.js';

const screens = {};
let current = null;   // { id, el, api }
let busy = false;
let lastPoint = { x: 0.5, y: 0.5 };

export function registerScreen(id, def) { screens[id] = def; }

document.addEventListener('pointerdown', (e) => {
  const f = document.getElementById('frame');
  if (!f) return;
  const r = f.getBoundingClientRect();
  lastPoint = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
}, true);

function setClip(el, r, p) {
  const v = `circle(${r}% at ${p.x * 100}% ${p.y * 100}%)`;
  el.style.clipPath = v; el.style.webkitClipPath = v;
}

function wipe(mid) {
  const el = document.getElementById('wipe');
  const p = { ...lastPoint };
  const colors = ['#e07a4d', '#e9b949', '#7fae7a', '#8fc3d6'];
  el.style.background = colors[Math.floor(Math.random() * colors.length)];
  return new Promise((resolve) => {
    el.classList.add('on');
    el.style.transition = 'none';
    setClip(el, 0, p);
    el.getBoundingClientRect();
    el.style.transition = 'clip-path .3s cubic-bezier(.6,0,.4,1), -webkit-clip-path .3s cubic-bezier(.6,0,.4,1)';
    setClip(el, 150, p);
    setTimeout(async () => {
      try { await mid(); } catch (e) { console.error(e); }
      const q = { x: 0.5, y: 0.5 };
      el.style.transition = 'none';
      setClip(el, 150, q);
      el.getBoundingClientRect();
      el.style.transition = 'clip-path .34s cubic-bezier(.6,0,.4,1), -webkit-clip-path .34s cubic-bezier(.6,0,.4,1)';
      setClip(el, 0, q);
      setTimeout(() => { el.classList.remove('on'); resolve(); }, 350);
    }, 310);
  });
}

function mount(id, params) {
  const def = screens[id];
  const app = document.getElementById('app');
  stopVoice();
  Stage.clearJobs();
  if (current) {
    if (current.api && current.api.leave) current.api.leave();
    current.el.remove();
  }
  const el = document.createElement('div');
  el.className = 'screen ' + (def.cls || '');
  app.appendChild(el);
  try { applySound(id, params || {}); } catch (e) { /* sound never blocks a screen */ }
  const api = def.mount(el, params || {}) || {};
  current = { id, el, api, params };
}

export async function go(id, params, { instant = false } = {}) {
  if (busy || !screens[id]) return;
  busy = true;
  try {
    if (instant || !current) mount(id, params);
    else { sfx('whoosh'); await wipe(() => mount(id, params)); }
  } finally { busy = false; }
}

export const currentScreen = () => (current ? current.id : null);
export const isBusy = () => busy;
