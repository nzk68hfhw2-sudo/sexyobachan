/**
 * Error reporting.
 *
 *  - showFatal(info): a readable Japanese panel WITH THE CAUSE. It creates the
 *    element #clinic-fatal, which the external loader polls for.
 *  - installErrorHandlers(): window 'error' / 'unhandledrejection' safety net.
 *
 * Important: when game.js is loaded cross-origin by a plain <script> (no
 * crossorigin attribute), browsers hide details from window.onerror ("Script
 * error.") and do not fire 'unhandledrejection' at all. The global handlers are
 * therefore only a safety net – boot code catches its own errors explicitly
 * (try/catch + promise .catch) and passes the real Error to showFatal().
 *
 * showFatal() uses inline styles only, so it works even before (or without)
 * the injected stylesheet and DOM skeleton.
 */
import { env } from './env.js';

/**
 * @typedef {Object} FatalInfo
 * @property {string} title              短い見出し
 * @property {string} [message]          何が起きたか（やさしい日本語）
 * @property {string[]} [causes]         考えられる原因
 * @property {string[]} [hints]          対処のしかた
 * @property {Array<[string, string]>} [tech] 技術情報（ラベル, 値）
 * @property {string} [code]             機械可読のコード（data-code 属性になる）
 */

/** An error that already knows how to explain itself on screen. */
export class BootError extends Error {
  /**
   * @param {string} code
   * @param {string} message
   * @param {Object} [info] extra fields copied onto the error
   */
  constructor(code, message, info) {
    super(message);
    this.name = 'BootError';
    this.code = code;
    if (info) Object.assign(this, info);
  }
}

const state = {
  /** @type {Array<{t: number, kind: string, message: string, source: string, stack: string}>} */
  log: [],
  fatalShown: false,
  ready: false,
  /** @type {Set<(info: FatalInfo) => void>} */
  fatalListeners: new Set(),
  /** @type {Set<(entry: Object) => void>} */
  errorListeners: new Set(),
  version: '',
  installed: false,
};

const MAX_LOG = 40;

/** Errors seen so far (newest last). Exposed as window.__clinic.errors for tests. */
export function getErrorLog() {
  return state.log;
}

export function isFatalShown() {
  return state.fatalShown;
}

/** Called once the first frame has rendered: later stray errors are logged, not fatal. */
export function markReady() {
  state.ready = true;
}

/** @param {(info: FatalInfo) => void} cb called when a fatal panel is shown (stop loops, hide loading) */
export function onFatal(cb) {
  state.fatalListeners.add(cb);
  return () => state.fatalListeners.delete(cb);
}

/** @param {(entry: Object) => void} cb called for every recorded (non-fatal) error */
export function onError(cb) {
  state.errorListeners.add(cb);
  return () => state.errorListeners.delete(cb);
}

/**
 * Record an error without stopping the game.
 * @param {*} err
 * @param {string} [kind] short label of where it came from
 */
export function reportError(err, kind = 'error') {
  const entry = {
    t: Date.now(),
    kind,
    message: messageOf(err),
    source: (err && err.filename) || '',
    stack: (err && err.stack && String(err.stack)) || '',
  };
  state.log.push(entry);
  if (state.log.length > MAX_LOG) state.log.shift();
  try {
    console.error('[clinic]', kind, err);
  } catch (e) {
    /* console unavailable */
  }
  state.errorListeners.forEach((cb) => {
    try {
      cb(entry);
    } catch (e) {
      /* listener errors must not loop back */
    }
  });
  return entry;
}

function messageOf(err) {
  if (err === null || err === undefined) return '(詳細なし)';
  if (typeof err === 'string') return err;
  if (err.message) return (err.name && err.name !== 'Error' ? err.name + ': ' : '') + err.message;
  try {
    return String(err);
  } catch (e) {
    return '(表示できないエラー)';
  }
}

/** Environment lines appended to every fatal panel. */
function environmentTech() {
  /** @type {Array<[string, string]>} */
  const tech = [];
  tech.push(['読み込み元', (env.assetBase || '(不明)') + '（' + baseSourceLabel() + '）']);
  tech.push(['表示モード', env.standalone ? '単体（index.html）' : '埋め込み（ローダー経由）']);
  tech.push(['オンライン', navigator.onLine === false ? 'いいえ' : 'はい']);
  if (state.version) tech.push(['版', state.version]);
  tech.push(['UA', navigator.userAgent || '']);
  return tech;
}

function baseSourceLabel() {
  if (env.baseSource === 'script') return 'game.js の場所から検出';
  if (env.baseSource === 'BASE_URL') return 'game.js 先頭の BASE_URL';
  return 'ページの場所';
}

function line(parent, text, css) {
  const d = document.createElement('div');
  d.textContent = text;
  d.style.cssText = css;
  parent.appendChild(d);
  return d;
}

/**
 * Show the fatal error panel (creates #clinic-fatal). Safe to call at any time,
 * any number of times: the first call wins, later ones are appended as notes.
 * @param {FatalInfo|string} info
 * @returns {HTMLElement|null}
 */
export function showFatal(info) {
  /** @type {FatalInfo} */
  const data = typeof info === 'string' ? { title: info } : info || { title: '不明なエラー' };
  try {
    const existing = document.getElementById('clinic-fatal');
    if (existing) {
      const more = existing.querySelector('[data-role="more"]');
      if (more && more.childNodes.length < 3) {
        line(more, '（続けて発生）' + data.title + (data.message ? '：' + data.message : ''), 'margin-top:4px');
      }
      return existing;
    }

    state.fatalShown = true;
    window.__clinicState = 'fatal';
    const host = document.getElementById('clinic-root') || document.body || document.documentElement;
    const box = document.createElement('div');
    box.id = 'clinic-fatal';
    box.setAttribute('role', 'alert');
    box.setAttribute('data-code', data.code || 'error');
    box.className = 'clinic-scroll clinic-selectable';
    // --top-safe is undefined when we are appended outside #clinic-root: the
    // 110px fallback keeps the panel below Gravity's buttons in every case.
    box.style.cssText = [
      'position:fixed',
      'left:max(12px, env(safe-area-inset-left, 0px))',
      'right:max(12px, env(safe-area-inset-right, 0px))',
      'top:calc(var(--top-safe, 110px) + 8px)',
      'max-height:calc(100% - var(--top-safe, 110px) - 24px)',
      'margin:0 auto',
      'max-width:560px',
      'overflow:auto',
      '-webkit-overflow-scrolling:touch',
      'touch-action:pan-y',
      'z-index:2147483647',
      'box-sizing:border-box',
      'background:#ffffff',
      'color:#1b2733',
      'border:1px solid #8c2a1c',
      'border-top:5px solid #a03a1b',
      'padding:14px 16px 12px',
      'font:14px/1.6 "BIZ UDPGothic","Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic UI",Meiryo,sans-serif',
      'text-align:left',
      '-webkit-user-select:text',
      'user-select:text',
      'pointer-events:auto',
      'white-space:normal',
      'word-break:break-word',
      'overflow-wrap:anywhere',
    ].join(';');

    line(box, data.title, 'font-size:17px;font-weight:700;line-height:1.4;color:#8c2a1c');
    if (data.message) line(box, data.message, 'margin-top:6px');

    const list = (label, items) => {
      if (!items || !items.length) return;
      line(box, label, 'margin-top:10px;font-weight:700;font-size:13px;color:#52606c');
      items.forEach((t) => line(box, '・' + t, 'padding-left:1em;text-indent:-1em'));
    };
    list('原因', data.causes);
    list('対処', data.hints);

    const techBox = document.createElement('div');
    techBox.style.cssText =
      'margin-top:12px;padding-top:8px;border-top:1px solid #c9d1d8;font:12px/1.5 "IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;color:#52606c';
    (data.tech || []).concat(environmentTech()).forEach(([k, v]) => line(techBox, k + ': ' + v, ''));
    const more = document.createElement('div');
    more.setAttribute('data-role', 'more');
    techBox.appendChild(more);
    box.appendChild(techBox);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '再読み込み';
    btn.style.cssText =
      'margin-top:12px;min-height:44px;min-width:140px;padding:8px 18px;font:inherit;font-weight:700;color:#ffffff;background:#1f5f8b;border:1px solid #17486a;border-radius:3px;cursor:pointer';
    btn.addEventListener('click', () => {
      try {
        window.location.reload();
      } catch (e) {
        /* nothing else we can do */
      }
    });
    box.appendChild(btn);

    host.appendChild(box);
    try {
      console.error('[clinic] FATAL', data.code || '', data.title, data.message || '', data.tech || '');
    } catch (e) {
      /* console unavailable */
    }
    state.fatalListeners.forEach((cb) => {
      try {
        cb(data);
      } catch (e) {
        /* keep going */
      }
    });
    return box;
  } catch (e) {
    // Last resort: never let the error reporter itself throw.
    try {
      console.error('[clinic] showFatal failed', e, data);
    } catch (e2) {
      /* give up silently */
    }
    return null;
  }
}

/**
 * Turn any thrown value into a fatal panel. BootErrors that carry a `fatal`
 * description are shown as they are; anything else becomes a generic
 * "program error" with its message and the top of its stack.
 * @param {*} err
 * @param {string} where Japanese phrase: what the game was doing
 */
export function showFatalFromError(err, where) {
  if (err && err.fatal) return showFatal(err.fatal);
  const stack = err && err.stack ? String(err.stack).split('\n').slice(0, 5).join(' | ') : '';
  return showFatal({
    code: 'exception',
    title: 'プログラムのエラーで止まりました',
    message: where + 'に、ゲームのプログラムでエラーが起きました。',
    causes: [messageOf(err)],
    hints: ['「再読み込み」を押してください。くり返し起きる場合は、下の技術情報を作者に伝えてください。'],
    tech: stack ? [['stack', stack]] : [],
  });
}

function looksLikeOurs(text) {
  if (!text) return false;
  if (env.scriptUrl && text.indexOf(env.scriptUrl.replace(/[?#].*$/, '')) >= 0) return true;
  return /\/game\.js/.test(text) || (env.assetBase !== '' && text.indexOf(env.assetBase) >= 0);
}

/**
 * Install the global safety net. Before the first frame, an uncaught error that
 * belongs to us (our script, or any error on our own standalone page) is fatal;
 * afterwards errors are only recorded so that a stray exception in an event
 * handler does not kill a running game. Errors from the host page are ignored.
 * @param {{version?: string}} [opts]
 */
export function installErrorHandlers(opts = {}) {
  state.version = opts.version || state.version;
  if (state.installed) return;
  state.installed = true;

  window.addEventListener('error', (ev) => {
    // Resource load failures (img/script tags) also arrive here in the capture
    // phase on some browsers; the asset loader reports those itself.
    if (!ev || (ev.target && ev.target !== window && !ev.message)) return;
    const msg = ev.message || 'error';
    if (/ResizeObserver loop/.test(msg)) return;
    const where = (ev.filename || '') + ':' + (ev.lineno || 0) + ':' + (ev.colno || 0);
    const ours = env.standalone || looksLikeOurs(ev.filename || '') || looksLikeOurs(ev.error && ev.error.stack);
    const entry = reportError(ev.error || { message: msg, filename: ev.filename }, 'window.onerror');
    entry.source = where;
    if (!ours || state.ready || state.fatalShown) return;
    if (ev.error) {
      showFatalFromError(ev.error, '起動中');
    } else {
      showFatal({
        code: 'exception',
        title: 'プログラムのエラーで止まりました',
        message: '起動中に、ゲームのプログラムでエラーが起きました。',
        causes: [msg === 'Script error.' ? 'エラーの詳細は、ブラウザの制限（別サイトのスクリプト）で取得できませんでした。' : msg],
        hints: ['「再読み込み」を押してください。'],
        tech: [['場所', where]],
      });
    }
  });

  window.addEventListener('unhandledrejection', (ev) => {
    const reason = ev && ev.reason;
    const ours = env.standalone || looksLikeOurs(reason && reason.stack);
    reportError(reason, 'unhandledrejection');
    if (!ours || state.ready || state.fatalShown) return;
    showFatalFromError(reason, '起動中');
  });
}
