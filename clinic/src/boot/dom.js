/**
 * Creates every DOM node the game needs. game.js must work when it is injected
 * into a blank page it does not own (the Gravity loader), so nothing here
 * assumes any markup, <meta> or stylesheet from index.html.
 */
import { BASE_CSS, GOOGLE_FONTS_URL } from './styles.js';

const VIEWPORT_CONTENT = 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';

/**
 * @typedef {Object} ClinicDom
 * @property {HTMLDivElement} root       #clinic-root, fixed to the viewport
 * @property {HTMLDivElement} canvasHost full-bleed wrapper of the canvas
 * @property {HTMLCanvasElement} canvas  the WebGL canvas
 * @property {HTMLDivElement} backdrop   full-bleed decoration layer (no text / controls!)
 * @property {HTMLDivElement} ui         safe rectangle for all game UI (starts at --top-safe)
 * @property {HTMLDivElement} overlay    safe rectangle above the UI (loading, notices)
 * @property {HTMLDivElement} safeProbe  hidden element used to read the safe insets in px
 */

function el(tag, id) {
  const e = document.createElement(tag);
  if (id) e.id = id;
  return e;
}

function patchViewportMeta(head) {
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'viewport');
    head.appendChild(meta);
  }
  if (meta.getAttribute('content') !== VIEWPORT_CONTENT) meta.setAttribute('content', VIEWPORT_CONTENT);
}

function addFonts(head) {
  if (document.getElementById('clinic-fonts')) return;
  // Fonts are a nicety: if Google Fonts is unreachable the fallback stack
  // (Hiragino etc.) is used and nothing waits for the download.
  const pre1 = document.createElement('link');
  pre1.rel = 'preconnect';
  pre1.href = 'https://fonts.googleapis.com';
  const pre2 = document.createElement('link');
  pre2.rel = 'preconnect';
  pre2.href = 'https://fonts.gstatic.com';
  pre2.crossOrigin = 'anonymous';
  const link = document.createElement('link');
  link.id = 'clinic-fonts';
  link.rel = 'stylesheet';
  link.href = GOOGLE_FONTS_URL;
  head.appendChild(pre1);
  head.appendChild(pre2);
  head.appendChild(link);
}

function injectStyle(head) {
  let style = document.getElementById('clinic-style');
  if (!style) {
    style = document.createElement('style');
    style.id = 'clinic-style';
    head.appendChild(style);
  }
  style.textContent = BASE_CSS;
}

/** True when the event target may keep its native behaviour (typing, scrolling a list). */
function isInteractiveTarget(target, selector) {
  return !!(target && target.closest && target.closest(selector));
}

/**
 * Stop the page itself from scrolling, zooming, selecting text or showing the
 * long-press callout. Scrollable game panels opt back in with .clinic-scroll,
 * selectable text with .clinic-selectable.
 */
function installInputGuards(root) {
  const stop = (e) => e.preventDefault();
  const opts = { passive: false };

  // Safari pinch-zoom gesture events (not covered by touch-action on old iOS).
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((name) => document.addEventListener(name, stop, opts));

  root.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches.length > 1) return e.preventDefault();
      if (!isInteractiveTarget(e.target, '.clinic-scroll,textarea,input[type="range"]')) e.preventDefault();
    },
    opts,
  );
  root.addEventListener('dblclick', stop, opts);
  root.addEventListener(
    'contextmenu',
    (e) => {
      if (!isInteractiveTarget(e.target, 'input,textarea,.clinic-selectable')) e.preventDefault();
    },
    opts,
  );
  root.addEventListener(
    'selectstart',
    (e) => {
      if (!isInteractiveTarget(e.target, 'input,textarea,.clinic-selectable')) e.preventDefault();
    },
    opts,
  );
  root.addEventListener('dragstart', stop, opts);
  // Desktop trackpad pinch arrives as ctrl+wheel and would zoom the page.
  root.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || !isInteractiveTarget(e.target, '.clinic-scroll,textarea')) e.preventDefault();
    },
    opts,
  );
}

/**
 * Build the page skeleton. Idempotent: an existing #clinic-root is replaced.
 * @param {import('./env.js').ClinicEnv} env
 * @returns {ClinicDom}
 */
export function createDom(env) {
  const head = document.head || document.getElementsByTagName('head')[0] || document.documentElement;
  const body = document.body || document.documentElement;

  patchViewportMeta(head);
  addFonts(head);
  injectStyle(head);

  const old = document.getElementById('clinic-root');
  if (old && old.parentNode) old.parentNode.removeChild(old);

  const root = /** @type {HTMLDivElement} */ (el('div', 'clinic-root'));
  root.className = (env.standalone ? 'clinic-standalone' : 'clinic-embedded') + (env.isTouch ? ' clinic-touch' : '');
  root.setAttribute('lang', 'ja');

  const canvasHost = /** @type {HTMLDivElement} */ (el('div', 'clinic-canvas-host'));
  const canvas = /** @type {HTMLCanvasElement} */ (el('canvas', 'clinic-canvas'));
  canvas.setAttribute('aria-label', '3D 表示');
  canvasHost.appendChild(canvas);

  const backdrop = /** @type {HTMLDivElement} */ (el('div', 'clinic-backdrop'));
  backdrop.setAttribute('aria-hidden', 'true');
  const ui = /** @type {HTMLDivElement} */ (el('div', 'clinic-ui'));
  const overlay = /** @type {HTMLDivElement} */ (el('div', 'clinic-overlay'));
  const safeProbe = /** @type {HTMLDivElement} */ (el('div', 'clinic-safe-probe'));

  root.appendChild(canvasHost);
  root.appendChild(backdrop);
  root.appendChild(ui);
  root.appendChild(overlay);
  root.appendChild(safeProbe);
  body.appendChild(root);

  document.documentElement.classList.add('clinic-lock');
  if (document.body) document.body.classList.add('clinic-lock');

  installInputGuards(root);
  return { root, canvasHost, canvas, backdrop, ui, overlay, safeProbe };
}
