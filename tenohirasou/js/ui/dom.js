// Small DOM toolkit: element builder, press feedback, toasts, dialogs, sliders, swatches.
import { icon } from './icons.js';
import { sfx } from '../audio/sfx.js';
import { Audio } from '../audio/engine.js';

export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;            // only ever used with our own static markup
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  for (const kid of kids.flat(3)) {
    if (kid == null || kid === false) continue;
    el.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(String(kid)) : kid);
  }
  return el;
}

export const $layer = () => document.getElementById('layer');

// label may be text; ic = icon name. opts: cls, sound, onclick
export function btn(label, opts = {}) {
  const b = h('button', { class: 'btn ' + (opts.cls || ''), type: 'button', 'aria-label': opts.aria || (typeof label === 'string' ? label : null), dataset: { sfx: opts.sound || 'tap' } });
  if (opts.ic) b.insertAdjacentHTML('beforeend', icon(opts.ic, opts.icSize || 22));
  if (label) b.appendChild(typeof label === 'string' ? h('span', null, label) : label);
  if (opts.onclick) b.addEventListener('click', opts.onclick);
  return b;
}

// Global press feedback: every .btn / .tap squashes while held, pops on release, and clicks audibly.
export function installPressFeedback(root = document) {
  let held = null;
  const find = (t) => (t && t.closest ? t.closest('.btn, .tap') : null);
  root.addEventListener('pointerdown', (e) => {
    Audio.unlock();
    const el = find(e.target);
    if (!el) return;
    held = el;
    el.classList.remove('pop');
    el.classList.add('pressed');
  }, true);
  const release = () => {
    if (!held) return;
    const el = held; held = null;
    el.classList.remove('pressed');
    el.classList.add('pop');
    setTimeout(() => el.classList.remove('pop'), 300);
  };
  root.addEventListener('pointerup', release, true);
  root.addEventListener('pointercancel', release, true);
  root.addEventListener('pointerleave', release, true);
  root.addEventListener('click', (e) => {
    const el = find(e.target);
    if (!el) return;
    const s = el.dataset.sfx;
    if (s !== 'none') sfx(s || 'tap');
  }, true);
  // keyboard users get the same feedback
  root.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') Audio.unlock(); }, true);
}

// ---- toasts
let toastBox = null;
export function toast(msg, kind = '') {
  if (!toastBox || !toastBox.isConnected) { toastBox = h('div', { class: 'toasts' }); $layer().appendChild(toastBox); }
  const t = h('div', { class: 'toast ' + kind, role: 'status' }, msg);
  toastBox.appendChild(t);
  while (toastBox.children.length > 3) toastBox.firstChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, kind === 'bad' ? 3200 : 2200);
}

// ---- dialogs
// opts: title, msg, body (element), buttons [{label, cls, value, sound}], bottom (sheet), dismiss (tap outside closes -> null)
export function dialog(opts) {
  return new Promise((resolve) => {
    const scrim = h('div', { class: 'scrim' + (opts.bottom ? ' bottom' : '') });
    const box = h('div', { class: 'dialog', role: 'dialog', 'aria-modal': 'true' });
    if (opts.title) box.appendChild(h('h3', null, opts.title));
    if (opts.msg) box.appendChild(h('p', { class: 'msg' }, opts.msg));
    if (opts.body) box.appendChild(h('div', { class: 'body' }, opts.body));
    let done = false;
    const close = (value) => {
      if (done) return;
      done = true;
      scrim.classList.remove('show');
      setTimeout(() => scrim.remove(), 240);
      resolve(value);
    };
    const btns = h('div', { class: 'btns' });
    for (const b of opts.buttons || [{ label: 'OK', value: true }]) {
      btns.appendChild(btn(b.label, { cls: b.cls || '', sound: b.sound || (b.value ? 'select' : 'back'), ic: b.ic, onclick: () => {
        if (b.onclick) { const r = b.onclick(close); if (r === false) return; }
        if (!b.keep) close(b.value);
      } }));
    }
    if ((opts.buttons || [1]).length) box.appendChild(btns);
    scrim.appendChild(box);
    if (opts.dismiss !== false) scrim.addEventListener('click', (e) => { if (e.target === scrim) { sfx('back'); close(null); } });
    $layer().appendChild(scrim);
    sfx('open');
    requestAnimationFrame(() => requestAnimationFrame(() => scrim.classList.add('show')));
    if (opts.onOpen) opts.onOpen(close, box);
  });
}

export function confirmDialog(title, msg, { ok = 'はい', cancel = 'やめる', danger = false } = {}) {
  return dialog({ title, msg, buttons: [{ label: cancel, cls: 'paper', value: false }, { label: ok, cls: danger ? 'danger' : 'leaf', value: true }] });
}
export function alertDialog(title, msg) { return dialog({ title, msg, buttons: [{ label: 'OK', cls: 'leaf', value: true }] }); }

// ---- slider. opts: label, value, min, max, step, lo, hi, oninput(v), onchange(v)
export function slider(opts) {
  const { min = -1, max = 1, step = 0.01 } = opts;
  const input = h('input', { type: 'range', min, max, step, 'aria-label': opts.label });
  input.value = opts.value;
  input.addEventListener('input', () => { sfx('tick'); opts.oninput && opts.oninput(+input.value); });
  input.addEventListener('change', () => { opts.onchange && opts.onchange(+input.value); });
  // double tap / double click resets to the default
  if (opts.reset != null) input.addEventListener('dblclick', () => { input.value = opts.reset; sfx('toggle'); opts.oninput && opts.oninput(+input.value); opts.onchange && opts.onchange(+input.value); });
  const el = h('div', { class: 'slider' },
    h('div', { class: 'row' }, h('span', null, opts.label)),
    input,
    opts.lo || opts.hi ? h('div', { class: 'ends' }, h('span', null, opts.lo || ''), h('span', null, opts.hi || '')) : null);
  el.set = (v) => { input.value = v; };
  el.input = input;
  return el;
}

// ---- colour swatches. opts: colors[], value, onpick(hex|null), free (custom colour), none (label for "no colour")
export function swatches(opts) {
  const box = h('div', { class: 'swatches' });
  const items = [];
  const mark = (val) => { for (const it of items) it.el.classList.toggle('on', it.val === val || (it.free && val && !opts.colors.includes(val))); };
  if (opts.none) {
    const el = h('button', { class: 'sw none tap', type: 'button', dataset: { sfx: 'select' } }, opts.none);
    el.addEventListener('click', () => { mark(null); opts.onpick(null); });
    items.push({ el, val: null }); box.appendChild(el);
  }
  for (const c of opts.colors) {
    const el = h('button', { class: 'sw tap', type: 'button', style: { background: c }, 'aria-label': c, dataset: { sfx: 'select' } });
    el.addEventListener('click', () => { mark(c); opts.onpick(c); });
    items.push({ el, val: c }); box.appendChild(el);
  }
  if (opts.free) {
    const inp = h('input', { type: 'color', 'aria-label': 'すきな色' });
    inp.value = opts.value && /^#[0-9a-f]{6}$/i.test(opts.value) ? opts.value : '#e07a4d';
    const el = h('label', { class: 'sw free tap', dataset: { sfx: 'select' } }, inp);
    inp.addEventListener('input', () => { mark(inp.value); el.classList.add('on'); opts.onpick(inp.value); });
    items.push({ el, val: '__free', free: true }); box.appendChild(el);
  }
  mark(opts.value ?? null);
  box.mark = mark;
  return box;
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch (e) { /* fall through to the legacy path */ }
  try {
    const ta = h('textarea', { style: { position: 'fixed', opacity: '0', top: '0' } });
    ta.value = text; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) { return false; }
}

export function confetti(parent, n = 36) {
  const colors = ['#e07a4d', '#e9b949', '#7fae7a', '#8fc3d6', '#e58a9a', '#fff8ee'];
  for (let i = 0; i < n; i++) {
    const c = h('i', { class: 'confetti', style: { left: Math.random() * 100 + '%', background: colors[i % colors.length], animationDuration: 1.6 + Math.random() * 1.8 + 's', animationDelay: Math.random() * 0.6 + 's', width: 8 + Math.random() * 8 + 'px', height: 8 + Math.random() * 8 + 'px' } });
    parent.appendChild(c);
    setTimeout(() => c.remove(), 4200);
  }
}
