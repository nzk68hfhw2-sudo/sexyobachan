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
const after = [];
// run fn(id, params) just before each screen is built (so the screen already shows what the hook changed)
export function beforeMount(fn) { after.push(fn); }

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

// what is shown instead of a screen that failed to open
function oops(el, id) {
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const box = mk('div', 'oops');
  box.innerHTML = '<svg viewBox="0 0 120 96" class="art" fill="none" stroke="#4a3628" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="60" cy="86" rx="46" ry="7" fill="#e0cfb4" stroke="none"/><path d="M22 70c0-26 16-46 38-46s38 20 38 46c0 8-76 8-76 0Z" fill="#f3a27f"/><path d="M44 50l8 8m0-8-8 8M68 50l8 8m0-8-8 8"/><path d="M50 70c6-5 14-5 20 0"/></svg>';
  box.append(mk('b', '', 'この画面を ひらけませんでした'), mk('p', '', 'ごめんなさい、なにかが うまく いきませんでした。\nセーブデータは そのまま のこっています。'));
  const row = mk('div', 'row');
  const again = mk('button', 'btn paper', 'もういちど'), home = mk('button', 'btn leaf', id === 'title' ? 'ひらきなおす' : 'タイトルへ');
  again.type = home.type = 'button';
  again.addEventListener('click', () => go(id, current && current.params));
  home.addEventListener('click', () => (id === 'title' ? location.reload() : go('title')));
  row.append(again, home); box.appendChild(row); el.appendChild(box);
  return {};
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
  for (const f of after) { try { f(id, params || {}); } catch (e) { console.error(e); } }
  let api;
  try { api = def.mount(el, params || {}) || {}; }
  catch (e) {
    // a screen that cannot open must never leave the player staring at nothing
    console.error(e);
    try { Stage.setView(null); } catch (e2) { /* nothing to clear */ }
    el.className = 'screen solid'; el.textContent = '';
    api = oops(el, id);
  }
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
