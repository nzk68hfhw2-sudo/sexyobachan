/**
 * Storage helper: a localStorage wrapper that NEVER throws.
 *
 * In private mode, in sandboxed iframes, or when the in-app WebView forbids
 * storage, `window.localStorage` can throw on access or on write. In that case
 * the game keeps working from an in-memory copy for the rest of the session
 * (`storage.persistent === false`) – the spec says saving must never stop play.
 *
 * Values are stored as JSON under a namespaced key ("clinic.v1.<key>").
 */
import { decodeSaveCode, encodeSaveCode } from './savecode.js';

const DEFAULT_NAMESPACE = 'clinic.v1.';

/**
 * @typedef {Object} ClinicStorage
 * @property {boolean} persistent true while values really reach localStorage
 * @property {string|null} lastError last storage failure (for diagnostics)
 * @property {(key: string, fallback?: any) => any} get
 * @property {(key: string, value: any) => boolean} set returns true when persisted on the device
 * @property {(key: string) => void} remove
 * @property {() => string[]} keys keys in this namespace (without the prefix)
 * @property {() => void} clear removes every key in this namespace
 * @property {() => Object<string, any>} exportAll plain object of every key
 * @property {(obj: Object<string, any>, opts?: {replace?: boolean}) => number} importAll returns number of keys written
 * @property {(opts?: {schema?: number}) => string} exportCode all keys as a save code
 * @property {(code: string, opts?: {replace?: boolean}) => import('./savecode.js').SaveCodeResult} importCode
 */

/**
 * @param {{namespace?: string, backend?: Storage|null}} [opts] `backend` is for
 *   tests; by default window.localStorage is used when it works.
 * @returns {ClinicStorage}
 */
export function createStorage(opts = {}) {
  const ns = opts.namespace || DEFAULT_NAMESPACE;
  /** @type {Map<string, string>} JSON text per key; always holds the latest value */
  const memory = new Map();
  let backend = null;
  let lastError = null;

  const note = (e) => {
    lastError = (e && (e.name || '') + ': ' + (e.message || e)) || 'unknown';
  };

  // Probe once: reading the property, writing and removing can each throw.
  try {
    const candidate = opts.backend !== undefined ? opts.backend : typeof window !== 'undefined' ? window.localStorage : null;
    if (candidate) {
      const probeKey = ns + '__probe__';
      candidate.setItem(probeKey, '1');
      const ok = candidate.getItem(probeKey) === '1';
      candidate.removeItem(probeKey);
      if (ok) backend = candidate;
      else lastError = 'probe: 書き込んだ値を読み戻せません';
    } else {
      lastError = 'localStorage がありません';
    }
  } catch (e) {
    note(e);
    backend = null;
  }

  const readRaw = (key) => {
    if (memory.has(key)) return memory.get(key);
    if (!backend) return null;
    try {
      return backend.getItem(ns + key);
    } catch (e) {
      note(e);
      return null;
    }
  };

  const api = {
    get persistent() {
      return backend !== null;
    },
    get lastError() {
      return lastError;
    },

    get(key, fallback = null) {
      const raw = readRaw(String(key));
      if (raw === null || raw === undefined) return fallback;
      try {
        return JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },

    set(key, value) {
      let raw;
      try {
        raw = JSON.stringify(value);
      } catch (e) {
        note(e);
        return false;
      }
      if (raw === undefined) return false; // e.g. a bare function
      memory.set(String(key), raw);
      if (!backend) return false;
      try {
        backend.setItem(ns + key, raw);
        return true;
      } catch (e) {
        // Quota exceeded or storage revoked: keep playing from memory.
        note(e);
        return false;
      }
    },

    remove(key) {
      memory.delete(String(key));
      if (!backend) return;
      try {
        backend.removeItem(ns + key);
      } catch (e) {
        note(e);
      }
    },

    keys() {
      const found = new Set(memory.keys());
      if (backend) {
        try {
          for (let i = 0; i < backend.length; i++) {
            const k = backend.key(i);
            if (k && k.startsWith(ns)) found.add(k.slice(ns.length));
          }
        } catch (e) {
          note(e);
        }
      }
      return Array.from(found).sort();
    },

    clear() {
      for (const k of api.keys()) api.remove(k);
    },

    exportAll() {
      const out = {};
      for (const k of api.keys()) out[k] = api.get(k);
      return out;
    },

    importAll(obj, o = {}) {
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return 0;
      if (o.replace) api.clear();
      let n = 0;
      for (const k of Object.keys(obj)) {
        api.set(k, obj[k]);
        n++;
      }
      return n;
    },

    exportCode(o = {}) {
      return encodeSaveCode(api.exportAll(), { schema: o.schema });
    },

    importCode(code, o = {}) {
      const res = decodeSaveCode(code);
      if (res.ok) api.importAll(res.data, o);
      return res;
    },
  };
  return api;
}
