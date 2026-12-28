// Game state: the single object that gets saved. All changes go through here.
import { Save } from './save.js';
import { sanitizeResident } from '../model/resident.js';
import { clamp } from './rng.js';

export const SAVE_VERSION = 1;
export const MAX_RESIDENTS = 30;

function freshState() {
  return {
    v: SAVE_VERSION,
    created: Date.now(),
    lastSeen: Date.now(),
    money: 0,
    nextId: 1,
    residents: [],
    settings: { master: 0.8, sfx: 0.8, voice: 0.9, mute: false },
    flags: {},
  };
}

// Bring any stored object up to the current shape (also guards against damaged data).
function migrate(raw) {
  const s = freshState();
  if (!raw || typeof raw !== 'object' || raw.__corrupt) return { state: s, recovered: !!(raw && raw.__corrupt) };
  const n = (v, d, a = -Infinity, b = Infinity) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d);
  s.created = n(raw.created, s.created);
  s.lastSeen = n(raw.lastSeen, s.lastSeen);
  s.money = Math.floor(n(raw.money, 0, 0, 99999999));
  const list = Array.isArray(raw.residents) ? raw.residents.slice(0, MAX_RESIDENTS) : [];
  const seen = new Set();
  let maxId = 0;
  for (const r of list) {
    const c = sanitizeResident(r);
    if (!c.name) continue;
    if (!c.id || seen.has(c.id)) c.id = 'r' + (++maxId + 1000);
    seen.add(c.id);
    const m = /^r(\d+)$/.exec(c.id);
    if (m) maxId = Math.max(maxId, +m[1]);
    s.residents.push(c);
  }
  s.nextId = Math.max(n(raw.nextId, 1, 1), maxId + 1);
  const st = raw.settings || {};
  s.settings = { master: n(st.master, 0.8, 0, 1), sfx: n(st.sfx, 0.8, 0, 1), voice: n(st.voice, 0.9, 0, 1), mute: !!st.mute };
  if (raw.flags && typeof raw.flags === 'object') {
    for (const k of Object.keys(raw.flags).slice(0, 200)) if (typeof raw.flags[k] === 'boolean' || typeof raw.flags[k] === 'number') s.flags[k] = raw.flags[k];
  }
  return { state: s, recovered: false };
}

export const Game = {
  state: freshState(),
  recovered: false,   // true when stored data was unreadable and a fresh game was started
  hadSave: false,

  async boot(opts) {
    const raw = await Save.init(opts);
    this.hadSave = !!raw && !raw.__corrupt;
    const { state, recovered } = migrate(raw);
    this.state = state;
    this.recovered = recovered;
    const flush = () => { this.state.lastSeen = Date.now(); Save.flushSync(() => this.state); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
    window.addEventListener('pagehide', flush);
  },

  save() { this.state.lastSeen = Date.now(); Save.request(() => this.state); },
  saveNow() { this.state.lastSeen = Date.now(); Save.request(() => this.state, 0); return Save.flush(); },

  get residents() { return this.state.residents; },
  resident(id) { return this.state.residents.find((r) => r.id === id) || null; },
  isFull() { return this.state.residents.length >= MAX_RESIDENTS; },

  addResident(data) {
    if (this.isFull()) return null;
    const r = sanitizeResident(data);
    r.id = 'r' + this.state.nextId++;
    r.created = Date.now();
    this.state.residents.push(r);
    this.save();
    return r;
  },
  updateResident(id, data) {
    const i = this.state.residents.findIndex((r) => r.id === id);
    if (i < 0) return null;
    const r = sanitizeResident(data);
    r.id = id;
    r.created = this.state.residents[i].created || Date.now();
    this.state.residents[i] = r;
    this.save();
    return r;
  },
  removeResident(id) {
    const i = this.state.residents.findIndex((r) => r.id === id);
    if (i < 0) return false;
    this.state.residents.splice(i, 1);
    this.save();
    return true;
  },

  exportCode() { return Save.exportCode(this.state); },
  // Replace everything with the contents of a save code. Throws CodeError when unreadable.
  async importCode(text) {
    const raw = Save.importCode(text);
    const { state } = migrate(raw);
    this.state = state;
    await this.saveNow();
  },
  async wipe() {
    await Save.wipe();
    this.state = freshState();
    this.hadSave = false;
  },
};
