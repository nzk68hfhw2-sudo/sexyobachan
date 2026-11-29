/* global BASE_URL */
/**
 * Environment detection: where game.js was loaded from (the asset base URL),
 * whether we run embedded in another page (Gravity) or standalone (index.html),
 * and a few device facts.
 *
 * `BASE_URL` is NOT defined in this file: the build puts
 *     var BASE_URL = "https://....netlify.app/";
 * on the second line of dist/game.js (see tools/build.mjs), so the hosting URL
 * can be changed in exactly one place.
 */

/**
 * The <script> URL must be captured while game.js is still executing:
 * document.currentScript is null in every later callback.
 */
const SCRIPT_URL = (() => {
  try {
    if (typeof document === 'undefined') return '';
    const cs = document.currentScript;
    if (cs && cs.src) return String(cs.src);
    // Fallback: the last <script src=".../game.js"> in the page.
    const all = document.getElementsByTagName('script');
    for (let i = all.length - 1; i >= 0; i--) {
      const src = all[i].src || '';
      if (/\/game\.js(\?|#|$)/.test(src)) return src;
    }
  } catch (e) {
    /* fall through to BASE_URL */
  }
  return '';
})();

/** @param {string} url @returns {string} directory of the URL, ending with "/" */
export function directoryOf(url) {
  const clean = String(url).replace(/[?#].*$/, '');
  const i = clean.lastIndexOf('/');
  return i >= 0 ? clean.slice(0, i + 1) : '';
}

function withSlash(url) {
  return url && url.charAt(url.length - 1) !== '/' ? url + '/' : url;
}

function readQuery() {
  const q = {};
  try {
    const s = (window.location && window.location.search) || '';
    s.replace(/^\?/, '')
      .split('&')
      .forEach((pair) => {
        if (!pair) return;
        const i = pair.indexOf('=');
        const k = decodeURIComponent(i < 0 ? pair : pair.slice(0, i));
        q[k] = i < 0 ? '1' : decodeURIComponent(pair.slice(i + 1));
      });
  } catch (e) {
    /* no query available (odd host page): ignore */
  }
  return q;
}

/**
 * @typedef {Object} ClinicEnv
 * @property {string} scriptUrl URL of the <script> that loaded game.js ('' when unknown)
 * @property {string} assetBase absolute base URL for assets, ends with "/"
 * @property {'script'|'BASE_URL'|'page'} baseSource how assetBase was decided
 * @property {string} configuredBaseUrl value of the BASE_URL constant in game.js
 * @property {boolean} standalone true when index.html set window.__CLINIC_STANDALONE
 * @property {boolean} embedded !standalone (Gravity etc.: keep the top 110px free)
 * @property {boolean} isFile page opened from file://
 * @property {boolean} isIOS
 * @property {boolean} isTouch
 * @property {boolean} debug ?debug=1
 * @property {Object<string,string>} query page query parameters
 */

/** @type {ClinicEnv} */
export const env = {
  scriptUrl: SCRIPT_URL,
  assetBase: '',
  baseSource: 'page',
  configuredBaseUrl: typeof BASE_URL === 'string' ? BASE_URL : '',
  standalone: false,
  embedded: true,
  isFile: false,
  isIOS: false,
  isTouch: false,
  debug: false,
  query: {},
};

/**
 * Fill in `env`. Called once by boot(); safe to call again.
 * Query overrides (mainly for tests): ?embed=1 forces embedded layout,
 * ?standalone=1 forces standalone, ?debug=1 turns on verbose diagnostics.
 * @returns {ClinicEnv}
 */
export function initEnv() {
  const q = readQuery();
  env.query = q;

  if (env.scriptUrl && /^(https?|file):/i.test(env.scriptUrl)) {
    env.assetBase = directoryOf(env.scriptUrl);
    env.baseSource = 'script';
  } else if (env.configuredBaseUrl) {
    env.assetBase = withSlash(env.configuredBaseUrl);
    env.baseSource = 'BASE_URL';
  } else {
    env.assetBase = directoryOf(String(window.location.href));
    env.baseSource = 'page';
  }

  let standalone = window.__CLINIC_STANDALONE === true;
  if (q.embed === '1') standalone = false;
  if (q.standalone === '1') standalone = true;
  env.standalone = standalone;
  env.embedded = !standalone;

  env.isFile = /^file:/i.test(env.assetBase);
  const ua = navigator.userAgent || '';
  // iPadOS 13+ reports itself as a Mac; the touch-point check catches it.
  env.isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  env.isTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
  env.debug = q.debug === '1' || window.__CLINIC_DEBUG === true;
  return env;
}

/**
 * Absolute URL of a file below the asset base, e.g. assetUrl('assets/x.png').
 * @param {string} path relative path (no leading slash needed)
 * @returns {string}
 */
export function assetUrl(path) {
  return env.assetBase + String(path).replace(/^\/+/, '');
}
