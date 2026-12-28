// The ONE place that touches persistent storage.
// Backends are tried in order: IndexedDB -> localStorage -> memory.
// If a backend fails while the game is running, the next one takes over automatically.

import { encodeCode, decodeCode } from './codec.js';

const DB_NAME = 'tenohirasou';
const STORE = 'kv';
const KEY = 'save';
const LS_KEY = 'tenohirasou.save';
export const SAVE_PREFIX = 'TNS1';

function idbOpen() {
  return new Promise((resolve, reject) => {
    let req;
    try { req = indexedDB.open(DB_NAME, 1); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('idb open'));
    req.onblocked = () => reject(new Error('idb blocked'));
    setTimeout(() => reject(new Error('idb timeout')), 2500);
  });
}

function idbTx(db, mode, fn) {
  return new Promise((resolve, reject) => {
    let tx;
    try { tx = db.transaction(STORE, mode); } catch (e) { reject(e); return; }
    const store = tx.objectStore(STORE);
    let result;
    try { const r = fn(store); if (r) r.onsuccess = () => { result = r.result; }; } catch (e) { reject(e); return; }
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error || new Error('idb tx'));
    tx.onabort = () => reject(tx.error || new Error('idb abort'));
  });
}

const idbBackend = {
  id: 'idb',
  label: 'ブラウザのデータベース',
  db: null,
  async probe() {
    if (typeof indexedDB === 'undefined') return false;
    this.db = await idbOpen();
    await idbTx(this.db, 'readwrite', (s) => s.put('1', '__probe'));
    await idbTx(this.db, 'readwrite', (s) => s.delete('__probe'));
    return true;
  },
  async read() { return (await idbTx(this.db, 'readonly', (s) => s.get(KEY))) || null; },
  async write(rec) { await idbTx(this.db, 'readwrite', (s) => s.put(rec, KEY)); },
  async clear() { await idbTx(this.db, 'readwrite', (s) => s.delete(KEY)); },
};

const lsBackend = {
  id: 'ls',
  label: 'ブラウザの保存領域',
  async probe() {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(LS_KEY + '.probe', '1');
    localStorage.removeItem(LS_KEY + '.probe');
    return true;
  },
  async read() {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  async write(rec) { localStorage.setItem(LS_KEY, JSON.stringify(rec)); },
  writeSync(rec) { localStorage.setItem(LS_KEY, JSON.stringify(rec)); },
  async clear() { localStorage.removeItem(LS_KEY); },
};

const memBackend = {
  id: 'mem',
  label: 'このタブの中だけ（閉じると消えます）',
  rec: null,
  async probe() { return true; },
  async read() { return this.rec; },
  async write(rec) { this.rec = rec; },
  async clear() { this.rec = null; },
};

const ORDER = [idbBackend, lsBackend, memBackend];

export const Save = {
  backends: [],       // usable backends, in priority order
  active: null,
  listeners: new Set(),
  _timer: 0,
  _pending: null,
  _writing: Promise.resolve(),
  lastSavedAt: 0,

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
  _emit(ev) { for (const fn of this.listeners) { try { fn(ev); } catch (e) { /* listener errors must not break saving */ } } },

  // Finds usable backends and returns the newest stored data (or null).
  async init(opts = {}) {
    this.backends = [];
    for (const b of ORDER) {
      if (opts.disable && opts.disable.includes(b.id)) continue;
      try { if (await b.probe()) this.backends.push(b); } catch (e) { /* not usable here */ }
    }
    if (!this.backends.length) this.backends.push(memBackend);
    this.active = this.backends[0];
    let best = null;
    for (const b of this.backends) {
      try {
        const rec = await b.read();
        if (rec && typeof rec.data === 'string' && (!best || (rec.t || 0) > (best.t || 0))) best = rec;
      } catch (e) { /* unreadable copy: ignore */ }
    }
    if (!best) return null;
    try { return JSON.parse(best.data); } catch (e) { return { __corrupt: true }; }
  },

  // Debounced save. `getState` is called at write time so we always store the latest.
  request(getState, delay = 600) {
    this._pending = getState;
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.flush(), delay);
  },

  flush() {
    clearTimeout(this._timer);
    const get = this._pending;
    this._pending = null;
    if (!get) return this._writing;
    const rec = { t: Date.now(), data: JSON.stringify(get()) };
    this._writing = this._writing.then(() => this._write(rec));
    return this._writing;
  },

  async _write(rec) {
    while (this.active) {
      try {
        await this.active.write(rec);
        this.lastSavedAt = rec.t;
        this._emit({ type: 'saved', backend: this.active.id });
        return true;
      } catch (e) {
        const i = this.backends.indexOf(this.active);
        const next = this.backends[i + 1] || (this.active !== memBackend ? memBackend : null);
        if (!next) break;
        if (!this.backends.includes(next)) this.backends.push(next);
        const from = this.active.id;
        this.active = next;
        this._emit({ type: 'fallback', from, backend: next.id });
      }
    }
    this._emit({ type: 'error' });
    return false;
  },

  // Called when the page is being hidden: async IndexedDB writes may not finish,
  // so also drop a synchronous copy into localStorage when it exists.
  flushSync(getState) {
    clearTimeout(this._timer);
    const get = this._pending || getState;
    this._pending = null;
    if (!get) return;
    const rec = { t: Date.now(), data: JSON.stringify(get()) };
    if (this.backends.includes(lsBackend)) {
      try { lsBackend.writeSync(rec); } catch (e) { /* quota: the async path below still runs */ }
    }
    this._writing = this._writing.then(() => this._write(rec));
  },

  async wipe() {
    clearTimeout(this._timer);
    this._pending = null;
    await this._writing.catch(() => {});
    for (const b of this.backends) { try { await b.clear(); } catch (e) { /* keep wiping the rest */ } }
  },

  backendLabel() { return this.active ? this.active.label : ''; },
  backendId() { return this.active ? this.active.id : 'mem'; },

  exportCode(state) { return encodeCode(SAVE_PREFIX, state); },
  importCode(text) { return decodeCode(SAVE_PREFIX, text); },
};
