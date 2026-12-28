// Wardrobe thumbnails: each design is rendered once on the display dummy, cached as an image,
// and only when its picture actually scrolls into view.
import { Stage } from '../gfx/stage.js';
import { renderItemThumb } from '../gfx/studio.js';
import { wornOf, ITEM } from '../model/wardrobe.js';

const SIZE = 160, MAX = 360;
const cache = new Map();          // "id.c.p" -> data URL (most recently used last)
const wanted = new WeakMap();     // img -> pick
let scratch = null, io = null;

function urlFor(pick) {
  const key = pick.join('.');
  let url = cache.get(key);
  if (url) { cache.delete(key); cache.set(key, url); return url; }
  scratch = scratch || document.createElement('canvas');
  renderItemThumb(wornOf(pick), SIZE, { frame: ITEM[pick[0]].fr, target: scratch });
  url = scratch.toDataURL('image/png');
  cache.set(key, url);
  if (cache.size > MAX) cache.delete(cache.keys().next().value);
  return url;
}

function load(img) {
  const pick = wanted.get(img);
  if (!pick) return;
  const hit = cache.get(pick.join('.'));
  if (hit) { img.src = hit; img.classList.remove('wait'); return; }
  if (img._queued) return;
  img._queued = true;
  Stage.queue(() => {
    img._queued = false;
    const p = wanted.get(img);
    if (!p || !img.isConnected) return;
    try { img.src = urlFor(p); } catch (e) { console.error(e); }
    img.classList.remove('wait');
  });
}

function observer() {
  if (io || typeof IntersectionObserver === 'undefined') return io;
  io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); load(e.target); }
  }, { rootMargin: '160px' });
  return io;
}

// An <img> that fills itself in when it becomes visible.
export function itemThumb(pick, cls = '') {
  const img = document.createElement('img');
  img.className = 'ithumb wait ' + cls;
  img.alt = '';
  img.draggable = false;
  img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  setThumb(img, pick);
  return img;
}

export function setThumb(img, pick) {
  wanted.set(img, pick);
  const hit = cache.get(pick.join('.'));
  if (hit) { img.src = hit; img.classList.remove('wait'); return; }
  img.classList.add('wait');
  const o = observer();
  if (o) { o.unobserve(img); o.observe(img); } else load(img);
}

// A large, sharp picture for detail sheets (drawn straight into the given canvas).
export function drawItem(canvas, pick, size = 300) {
  canvas._pick = pick.join('.');
  Stage.queue(() => {
    if (!canvas.isConnected || canvas._pick !== pick.join('.')) return;
    renderItemThumb(wornOf(pick), size, { frame: ITEM[pick[0]].fr, target: canvas });
    canvas.classList.remove('wait');
  });
}
