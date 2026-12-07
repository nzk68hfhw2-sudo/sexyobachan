// Small DOM helpers: element builder, bottom sheet, modal, toast.
import { sfx } from './audio.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

let sheetStack = [];
export function openSheet(title, body, { onClose, cls = '' } = {}) {
  const root = $('#sheets');
  const close = () => {
    wrap.classList.remove('open');
    setTimeout(() => wrap.remove(), 250);
    sheetStack = sheetStack.filter((s) => s !== api);
    onClose?.();
  };
  const content = h('div', { class: 'sheet-body' }, body);
  const wrap = h('div', { class: `sheet-wrap ${cls}` },
    h('div', { class: 'sheet-backdrop', onclick: close }),
    h('section', { class: 'sheet', role: 'dialog', 'aria-label': title },
      h('header', { class: 'sheet-head' },
        h('span', { class: 'grip' }),
        h('h2', {}, title),
        h('button', { class: 'close', 'aria-label': 'とじる', onclick: () => { sfx.tap(); close(); } }, '×')),
      content));
  root.append(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));
  const api = { close, el: wrap, content, set: (node) => { content.replaceChildren(node); } };
  sheetStack.push(api);
  return api;
}
export function closeAllSheets() { [...sheetStack].forEach((s) => s.close()); }

export function modal({ title, body, buttons = [{ label: 'OK' }], cls = '' }) {
  return new Promise((resolve) => {
    const close = (v) => { wrap.classList.remove('open'); setTimeout(() => wrap.remove(), 200); resolve(v); };
    const wrap = h('div', { class: `modal-wrap ${cls}` },
      h('div', { class: 'modal' },
        title ? h('h2', {}, title) : null,
        h('div', { class: 'modal-body' }, body),
        h('div', { class: 'modal-btns' }, buttons.map((b) => h('button', { class: `btn ${b.cls || 'pink'}`, onclick: () => { sfx.tap(); close(b.value ?? b.label); } }, b.label)))));
    $('#modals').append(wrap);
    requestAnimationFrame(() => wrap.classList.add('open'));
  });
}

let toastT;
export function toast(text, ms = 2200) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), ms);
}

// Queue of celebratory popups so they don't overlap
const queue = [];
let busy = false;
export function enqueue(fn) {
  queue.push(fn);
  if (!busy) run();
}
async function run() {
  busy = true;
  while (queue.length) { try { await queue.shift()(); } catch (e) { console.error(e); } }
  busy = false;
}

export function fmtTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  return hh ? `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${mm}:${String(ss).padStart(2, '0')}`;
}
