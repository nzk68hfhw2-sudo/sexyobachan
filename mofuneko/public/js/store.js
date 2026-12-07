// Save data: IndexedDB on the device + background sync to the server.
import { advanceStats, levelInfo, STAT_KEYS, STAT_MIN, STAT_MAX, dayKeyOf } from './shared/rules.js';
import { MISSION_POOL, LOGIN_BONUS, BADGES } from './data.js';
import { rng } from './catdraw.js';

const DB_NAME = 'mofuneko', STORE = 'kv';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function idbGet(key) {
  const db = await idb();
  return new Promise((res, rej) => {
    const q = db.transaction(STORE).objectStore(STORE).get(key);
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
}
async function idbSet(key, val) {
  const db = await idb();
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(val, key);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
  });
}

export function newDeviceId() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}
export const today = (ms = Date.now()) => dayKeyOf(ms, null);

export function newState(id, { name, color, personality }) {
  const now = Date.now();
  return {
    v: 1, id, createdAt: now, lastTick: now, lastSeen: now,
    cat: { name, color, personality, bornAt: now },
    stats: { hunger: 70, mood: 80, energy: 85, fluff: 75 },
    xp: 0, levelCache: 1, coins: 150,
    sleeping: false, walk: null,
    food: { fish: 2, milk: 1 },
    owned: { [color]: true, wall_cream: true, floor_wood: true, rug_none: true, rug_pink: true },
    equip: { head: null, ribbon: null, face: null, neck: null },
    deco: { wall: 'wall_cream', floor: 'floor_wood', rug: 'rug_pink', furniture: [] },
    collection: {}, pendingFinds: [],
    counters: { feed: 0, petSec: 0, brush: 0, walk: 0, game: 0, chat: 0, tap: 0, event: 0, sleep: 0, treat: 0, gameScore: 0 },
    daily: null,
    streak: { count: 0, best: 0, lastDay: null },
    badges: {}, flags: {},
    memories: [], chat: [], todayLog: [], logDay: today(now), yesterdayLog: [],
    diary: [],
    settings: { sound: true, notif: { hungry: true, walk: true, lonely: true, morning: true }, pushOn: false },
    lastFeedAt: now,
    best: { catch: 0, mouse: 0, memory: 0 },
  };
}

export const Store = {
  state: null,
  _saveT: null,
  _syncT: null,
  _dirtySince: 0,

  async init() {
    let id = null;
    try { id = await idbGet('deviceId'); } catch {}
    id ||= localStorage.getItem('mofuneko.id');
    const isNew = !id;
    id ||= newDeviceId();
    try { await idbSet('deviceId', id); } catch {}
    localStorage.setItem('mofuneko.id', id);
    this.id = id;
    let s = null;
    try { s = await idbGet('save'); } catch {}
    if (!s) {
      try { const raw = localStorage.getItem('mofuneko.save'); if (raw) s = JSON.parse(raw); } catch {}
    }
    // only a device that already had an id can have a copy on the server
    if (!s && !isNew) s = await this.restoreFromServer(id, 2500);
    if (s) this.state = migrate(s);
    return this.state;
  },

  async restoreFromServer(id, timeoutMs = 10000) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const r = await fetch(`/api/state?id=${encodeURIComponent(id)}`, { signal: ctl.signal });
      if (!r.ok) return null;
      const j = await r.json();
      return j.save || null;
    } catch { return null; } finally { clearTimeout(t); }
  },

  create(opts) {
    this.state = newState(this.id, opts);
    this.saveNow();
  },

  replace(save) {
    this.state = migrate(save);
    this.id = this.state.id;
    localStorage.setItem('mofuneko.id', this.id);
    idbSet('deviceId', this.id).catch(() => {});
    this.saveNow();
  },

  save() {
    clearTimeout(this._saveT);
    this._saveT = setTimeout(() => this.saveNow(), 800);
    this._dirtySince ||= Date.now();
    clearTimeout(this._syncT);
    this._syncT = setTimeout(() => this.sync(), 15000);
  },

  saveNow() {
    if (!this.state) return;
    const s = this.state;
    idbSet('save', s).catch(() => {
      try { localStorage.setItem('mofuneko.save', JSON.stringify(s)); } catch {}
    });
  },

  // Upload save + data the server needs for notifications.
  async sync({ keepalive = false } = {}) {
    if (!this.state || !navigator.onLine) return;
    const s = this.state;
    const body = JSON.stringify({ id: s.id, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, save: s });
    if (body.length > 400000) return;
    try {
      await fetch('/api/state', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: keepalive && body.length < 60000 });
      this._dirtySince = 0;
    } catch {}
  },
};

function migrate(s) {
  const base = newState(s.id || Store.id, s.cat || { name: 'ねこ', color: 'shiro', personality: 'amae' });
  const out = { ...base, ...s };
  for (const k of ['stats', 'counters', 'settings', 'best', 'equip', 'deco', 'streak']) out[k] = { ...base[k], ...(s[k] || {}) };
  out.settings.notif = { ...base.settings.notif, ...(s.settings?.notif || {}) };
  return out;
}

// ---------- game rules on the state ----------
export function tick(s, now = Date.now()) {
  if (!s.lastTick) s.lastTick = now;
  if (now <= s.lastTick) return { wokeUp: false };
  const r = advanceStats(s.stats, s.lastTick, now, { personality: s.cat.personality, sleeping: s.sleeping && !s.walk });
  const wokeUp = s.sleeping && !r.sleeping;
  s.stats = r.stats;
  if (!s.walk) s.sleeping = r.sleeping;
  s.lastTick = now;
  return { wokeUp };
}

export function changeStats(s, delta) {
  for (const k of STAT_KEYS) if (delta[k]) s.stats[k] = clamp(s.stats[k] + delta[k], STAT_MIN, STAT_MAX);
}

export function addXP(s, n) {
  const d = s.daily;
  if (d) {
    if (d.xp > 180) n *= 0.5;
    d.xp = (d.xp || 0) + n;
  }
  const before = levelInfo(s.xp).level;
  s.xp += n;
  const after = levelInfo(s.xp).level;
  s.levelCache = after;
  return after > before ? after : 0;
}

export function logEvent(s, text) {
  const d = today();
  if (s.logDay !== d) { s.yesterdayLog = s.todayLog; s.yesterdayLogDay = s.logDay; s.todayLog = []; s.logDay = d; }
  const last = s.todayLog.at(-1);
  if (last && last.text === text && Date.now() - last.at < 10 * 60000) return;
  s.todayLog.push({ at: Date.now(), text });
  if (s.todayLog.length > 40) s.todayLog.shift();
}

// count an action for lifetime counters and today's missions
export function bump(s, key, n = 1) {
  s.counters[key] = (s.counters[key] || 0) + n;
  const d = s.daily;
  if (!d) return [];
  const done = [];
  for (const m of d.missions) {
    const def = MISSION_POOL.find((x) => x.id === m.id);
    if (!def || def.key !== key || m.done) continue;
    m.prog = Math.min(def.goal, m.prog + n);
    if (m.prog >= def.goal) { m.done = true; done.push(def); }
  }
  return done;
}

// called on open and periodically: new day -> missions + login bonus
export function rollDay(s, now = Date.now()) {
  const d = today(now);
  if (s.daily && s.daily.day === d) return null;
  const R = rng(parseInt(d.replace(/-/g, ''), 10) + s.id.charCodeAt(0));
  const pool = [...MISSION_POOL];
  const missions = [];
  while (missions.length < 3 && pool.length) missions.push({ id: pool.splice(Math.floor(R() * pool.length), 1)[0].id, prog: 0, done: false, claimed: false });
  s.daily = { day: d, missions, allClaimed: false, xp: 0, chats: 0 };
  // streak
  const yest = today(now - 86400000);
  if (s.streak.lastDay === yest) s.streak.count += 1;
  else if (s.streak.lastDay !== d) s.streak.count = 1;
  s.streak.lastDay = d;
  s.streak.best = Math.max(s.streak.best, s.streak.count);
  const bonus = LOGIN_BONUS[(s.streak.count - 1) % LOGIN_BONUS.length];
  s.coins += bonus;
  logEvent(s, '新しい一日がはじまった');
  return { bonus, streak: s.streak.count, day: ((s.streak.count - 1) % LOGIN_BONUS.length) + 1 };
}

export function checkBadges(s) {
  const got = [];
  for (const b of BADGES) {
    if (s.badges[b.id]) continue;
    try { if (b.cond(s)) { s.badges[b.id] = Date.now(); got.push(b); } } catch {}
  }
  return got;
}

export { levelInfo };
