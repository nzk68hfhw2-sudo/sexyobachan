// Game state: the single object that gets saved. All changes go through here.
import { Save } from './save.js';
import { sanitizeResident } from '../model/resident.js';
import { clamp, hashStr } from './rng.js';
import { sanitizeOwn, addOwn, owns, addOutfitToOwn, outfitPicks, arrivalOutfit, normalizeOutfit, dailyShop, dayKey, rentFor, ITEM, SAVED_OUTFITS } from '../model/wardrobe.js';

export const SAVE_VERSION = 2;
export const START_MONEY = 3000;
export const MAX_MONEY = 9999999;
export const MAX_RESIDENTS = 30;

function freshState() {
  return {
    v: SAVE_VERSION,
    created: Date.now(),
    lastSeen: Date.now(),
    money: START_MONEY,
    nextId: 1,
    residents: [],
    own: sanitizeOwn(null),                 // wardrobe: { itemId: [variant codes] }
    shop: { day: 0, bought: [], seen: false },           // what was bought from today's shelves
    rentDay: dayKey(),                      // last day the rent was collected
    stats: { bought: 0, spent: 0, photos: 0 },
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
  const v = n(raw.v, 1);
  s.money = Math.floor(n(raw.money, 0, 0, MAX_MONEY));
  if (v < 2) s.money = Math.min(MAX_MONEY, s.money + START_MONEY);   // the wardrobe update came with a welcome purse
  s.own = sanitizeOwn(raw.own);
  const sh = raw.shop || {};
  s.shop = { day: Math.floor(n(sh.day, 0, 0)), bought: Array.isArray(sh.bought) ? sh.bought.filter((k) => typeof k === 'string').slice(0, 60) : [], seen: !!sh.seen };
  s.rentDay = v < 2 ? dayKey() : Math.floor(n(raw.rentDay, dayKey(), 0));
  const stt = raw.stats || {};
  s.stats = { bought: Math.floor(n(stt.bought, 0, 0)), spent: Math.floor(n(stt.spent, 0, 0)), photos: Math.floor(n(stt.photos, 0, 0)) };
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
    if (!c.outfit) c.outfit = arrivalOutfit(hashStr(c.id + c.name + c.created));
    addOutfitToOwn(s.own, c.outfit);       // clothes on someone's back always count as owned
    if (!c.tried.length) c.tried = [...new Set(outfitPicks(c.outfit).map((p) => p[0]))];
    for (const o of c.saved) if (o) addOutfitToOwn(s.own, o);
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
    if (!r.outfit) r.outfit = arrivalOutfit(Math.random() * 1e9);
    r.saved = r.saved.map(() => null); r.heart = 0;
    r.tried = [...new Set(outfitPicks(r.outfit).map((p) => p[0]))];   // no fuss about the clothes they came in
    addOutfitToOwn(this.state.own, r.outfit);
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
    if (!r.outfit) r.outfit = this.state.residents[i].outfit;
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

  // ---- money
  get money() { return this.state.money; },
  addMoney(n) { this.state.money = clamp(Math.floor(this.state.money + n), 0, MAX_MONEY); this.save(); return this.state.money; },

  // Rent comes in once per calendar day (up to 3 days pile up while away). Returns { days, amount } or null.
  collectRent() {
    const today = dayKey();
    if (this.state.rentDay === today) return null;
    const toDate = (k) => new Date(Math.floor(k / 10000), (Math.floor(k / 100) % 100) - 1, k % 100);
    let days = Math.round((toDate(today) - toDate(this.state.rentDay)) / 86400000);
    this.state.rentDay = today;
    if (!(days > 0)) { this.save(); return null; }   // the clock went backwards: just re-anchor
    days = Math.min(3, days);
    const amount = rentFor(this.state.residents.length) * days;
    this.addMoney(amount);
    return { days, amount };
  },

  // ---- wardrobe
  get own() { return this.state.own; },
  owns(pick) { return owns(this.state.own, pick); },
  shopToday(date = new Date()) {
    const key = dayKey(date);
    if (this.state.shop.day !== key) { this.state.shop = { day: key, bought: [], seen: false }; this.save(); }
    const shop = dailyShop(key, this.state.created % 100000, date);
    return { ...shop, bought: this.state.shop.bought };
  },
  // Buy one design. Returns 'ok' | 'poor' | 'owned'.
  buy(pick, price, fromShelf = false) {
    if (!ITEM[pick[0]]) return 'owned';
    if (this.owns(pick)) return 'owned';
    if (this.state.money < price) return 'poor';
    this.state.money -= price;
    addOwn(this.state.own, pick);
    if (fromShelf) this.state.shop.bought.push(pick.join('.'));
    this.state.stats.bought++; this.state.stats.spent += price;
    this.save();
    return 'ok';
  },
  // Dress a resident. Returns the item ids they are wearing for the first time.
  setOutfit(id, outfit) {
    const r = this.resident(id);
    if (!r) return [];
    r.outfit = normalizeOutfit(outfit);
    addOutfitToOwn(this.state.own, r.outfit);
    const fresh = [];
    for (const s of Object.keys(r.outfit)) {
      const list = s === 'acc' ? r.outfit.acc : r.outfit[s] ? [r.outfit[s]] : [];
      for (const p of list) if (!r.tried.includes(p[0])) { r.tried.push(p[0]); fresh.push(p[0]); }
    }
    this.save();
    return fresh;
  },
  addHeart(id, n) { const r = this.resident(id); if (!r) return 0; r.heart = clamp(r.heart + n, 0, 9999); this.save(); return r.heart; },
  saveOutfitSlot(id, i, outfit) {
    const r = this.resident(id);
    if (!r || i < 0 || i >= SAVED_OUTFITS) return;
    r.saved[i] = outfit ? normalizeOutfit(outfit) : null;
    this.save();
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
