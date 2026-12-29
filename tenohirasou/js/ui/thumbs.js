// Wardrobe thumbnails: each design is rendered once on the display dummy, cached as an image,
// and only when its picture actually scrolls into view.
import { Stage } from '../gfx/stage.js';
import { renderItemThumb, renderPropThumb } from '../gfx/studio.js';
import { buildFurniture } from '../gfx/props2.js';
import { buildFood } from '../gfx/foodmodels.js';
import { surfaceUrl } from '../gfx/surfaces.js';
import { FURNI_BY_ID, SURF_BY_ID, fcolors } from '../data/interior.js';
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

// ---- furniture, food and surfaces: the same lazy pictures, keyed by a string -----------------
const pcache = new Map(), pwanted = new WeakMap();
let pio = null;
function furniAngles(it) { return it.slot === 'wall' || it.slot === 'window' ? { yaw: -0.3, pitch: 0.12 } : it.slot === 'rug' ? { yaw: -0.3, pitch: 0.9 } : { yaw: -0.55, pitch: 0.42 }; }
export function drawFurni(pick, size, target = null) {
  const it = FURNI_BY_ID[pick[0]];
  const { geo } = buildFurniture(it.tpl, it.p, fcolors(it.pal, pick[1]), {});
  const out = renderPropThumb(geo, size, { ...furniAngles(it), target });
  geo.dispose();
  return out;
}
export function drawFood(id, size, target = null) {
  const geo = buildFood(id);
  const out = renderPropThumb(geo, size, { yaw: -0.4, pitch: 0.55, target });
  geo.dispose();
  return out;
}
function purl(key) {
  let url = pcache.get(key);
  if (url) { pcache.delete(key); pcache.set(key, url); return url; }
  const [kind, a, b] = key.split(':');
  if (kind === 's') url = surfaceUrl(SURF_BY_ID[a]);
  else {
    scratch = scratch || document.createElement('canvas');
    if (kind === 'f') drawFurni([a, +b], SIZE, scratch); else drawFood(a, 128, scratch);
    url = scratch.toDataURL('image/png');
  }
  pcache.set(key, url);
  if (pcache.size > 420) pcache.delete(pcache.keys().next().value);
  return url;
}
function pload(img) {
  const key = pwanted.get(img);
  if (!key) return;
  const hit = pcache.get(key);
  if (hit) { img.src = hit; img.classList.remove('wait'); return; }
  if (img._queued) return;
  img._queued = true;
  Stage.queue(() => {
    img._queued = false;
    const k = pwanted.get(img);
    if (!k || !img.isConnected) return;
    try { img.src = purl(k); } catch (e) { console.error(e); }
    img.classList.remove('wait');
  });
}
export function setKeyThumb(img, key) {
  pwanted.set(img, key);
  const hit = pcache.get(key);
  if (hit) { img.src = hit; img.classList.remove('wait'); return; }
  img.classList.add('wait');
  if (!pio && typeof IntersectionObserver !== 'undefined') pio = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { pio.unobserve(e.target); pload(e.target); } }, { rootMargin: '160px' });
  if (pio) { pio.unobserve(img); pio.observe(img); } else pload(img);
}
function keyThumb(key, cls) {
  const img = document.createElement('img');
  img.className = 'ithumb wait ' + cls; img.alt = ''; img.draggable = false;
  img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  setKeyThumb(img, key);
  return img;
}
export const furniThumb = (pick, cls = '') => keyThumb(`f:${pick[0]}:${pick[1]}`, cls);
export const foodThumb = (id, cls = '') => keyThumb(`o:${id}`, 'food ' + cls);
export const surfThumb = (id, cls = '') => keyThumb(`s:${id}`, 'surf ' + cls);
export const setFurniThumb = (img, pick) => setKeyThumb(img, `f:${pick[0]}:${pick[1]}`);
// large, sharp pictures for detail sheets
export function drawBig(canvas, kind, ref, size = 300) {
  const tag = kind + ':' + (Array.isArray(ref) ? ref.join('.') : ref);
  canvas._pick = tag;
  Stage.queue(() => {
    if (!canvas.isConnected || canvas._pick !== tag) return;
    if (kind === 'furni') drawFurni(ref, size, canvas); else if (kind === 'food') drawFood(ref, size, canvas);
    canvas.classList.remove('wait');
  });
}
