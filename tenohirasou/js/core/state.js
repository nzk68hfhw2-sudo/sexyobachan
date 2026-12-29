// Game state: the single object that gets saved. All changes go through here.
import { Save } from './save.js';
import { sanitizeResident } from '../model/resident.js';
import { clamp, hashStr } from './rng.js';
import { sanitizeOwn, addOwn, owns, ownsShape, addOutfitToOwn, outfitPicks, arrivalOutfit, normalizeOutfit, dailyShop, dayKey, rentFor, ITEM, ITEMS, SAVED_OUTFITS } from '../model/wardrobe.js';
import { sanitizeInterior, sanitizePantry, arrivalRoom, normalizeRoom, addRoomToOwn, addFurni, ownsFurni, ownsSurf, dailyInterior, dailyGrocery, foodReaction, FOOD_REACT, FOOD_CAT, furniReaction, FURNI, FURNI_BY_ID, SURF_BY_ID, fcolorCount } from '../model/home.js';
import { freshLife, sanitizeLife, advance, makeRequest, requestCap, rewardFor, talkBest, isAsleep, TRIP_PLACES } from '../model/life.js';
import { FOOD_BY_ID } from '../data/foods.js';

export const SAVE_VERSION = 3;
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
    interior: sanitizeInterior(null),       // furniture and surfaces: { f: { id: [colours] }, s: [ids] }
    pantry: { onigiri: 2, banana: 1 },      // food in stock: { id: count }
    ishop: { day: 0, bought: [] },          // interior shop purchases today
    rentDay: dayKey(),                      // last day the rent was collected
    stats: { bought: 0, spent: 0, photos: 0, fed: 0, solved: 0, furni: 0 },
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
  s.stats = { bought: Math.floor(n(stt.bought, 0, 0)), spent: Math.floor(n(stt.spent, 0, 0)), photos: Math.floor(n(stt.photos, 0, 0)), fed: Math.floor(n(stt.fed, 0, 0)), solved: Math.floor(n(stt.solved, 0, 0)), furni: Math.floor(n(stt.furni, 0, 0)) };
  s.interior = sanitizeInterior(raw.interior);
  s.pantry = v < 3 ? { onigiri: 2, banana: 1 } : sanitizePantry(raw.pantry);
  const ish = raw.ishop || {};
  s.ishop = { day: Math.floor(n(ish.day, 0, 0)), bought: Array.isArray(ish.bought) ? ish.bought.filter((k) => typeof k === 'string').slice(0, 40) : [] };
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
    if (!c.room) c.room = arrivalRoom(hashStr('room' + c.id + c.name + c.created));   // everyone gets a furnished room
    addRoomToOwn(s.interior, c.room);
    if (!c.life) c.life = sanitizeLife(null);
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
    r.room = arrivalRoom(Math.random() * 1e9);
    addRoomToOwn(this.state.interior, r.room);
    r.life = freshLife();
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
    const old = this.state.residents[i];
    if (!r.outfit) r.outfit = old.outfit;
    r.room = old.room; r.life = old.life;       // a new face does not move them out
    if (!r.tried.length) r.tried = old.tried;
    if (!r.heart) r.heart = old.heart;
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

  // ---- daily life -------------------------------------------------------------
  // What can be asked for right now (so nobody asks for something that cannot be had today).
  _reqCtx(r) {
    const shop = this.shopToday(), gro = this.groceryToday();
    const foods = [...new Set([...gro.staples, ...gro.list, ...Object.keys(this.state.pantry)])];
    const ids = new Set(Object.keys(this.state.own).filter((id) => ownsShape(this.state.own, id)));
    for (const k in shop.sections) for (const p of shop.sections[k]) ids.add(p[0]);
    const styles = new Set(); let canHat = false, canGoods = false;
    for (const id of ids) {
      const it = ITEM[id]; if (!it || r.tried.includes(id)) continue;
      if (it.cat === 'hat') canHat = true;
      else if (['glasses', 'acc', 'bag'].includes(it.cat)) canGoods = true;
      else for (const t of it.tags) styles.add(t);
    }
    return { foods, styles: [...styles], canHat, canGoods };
  },
  // Move everybody's clock forward and let new requests come up. Returns ids with a new request.
  tickLife(now = Date.now()) {
    const fresh = [], list = this.state.residents;
    let active = 0;
    for (const r of list) { if (!r.life) r.life = sanitizeLife(null, now); advance(r, now); if (r.life.req) active++; }
    const cap = requestCap(list.length);
    for (const r of list) {
      const l = r.life;
      if (l.req || now < l.next || active >= cap) continue;
      if (isAsleep(r, now) || (l.out && now < l.out.until)) continue;
      l.req = makeRequest(r, now, this._reqCtx(r), l.first ? 'hungry' : null);
      l.first = false; active++; fresh.push(r.id);
    }
    if (fresh.length) this.save();
    return fresh;
  },
  // After the game was closed for a while: some residents have something to ask as soon as it opens.
  catchUp(now = Date.now()) {
    const away = now - this.state.lastSeen;
    for (const r of this.state.residents) { if (!r.life) r.life = sanitizeLife(null, now); if (away > 20 * 60000 && !r.life.req) r.life.next = Math.min(r.life.next, now - 1 + (hashStr(r.id + now) % 3) * 240000); }
    return this.tickLife(now);
  },
  _reward(r, quality) {
    const q = r.life.req; if (!q) return null;
    const rw = rewardFor(r, q, quality);
    r.life.req = null; r.life.done++;
    r.life.next = Date.now() + (10 + Math.random() * 25) * 60000;
    r.life.mood = clamp(r.life.mood + rw.mood, 0, 100);
    r.heart = clamp(r.heart + rw.heart, 0, 9999);
    this.state.money = clamp(this.state.money + rw.money, 0, MAX_MONEY);
    this.state.stats.solved++;
    rw.type = q.type;
    rw.present = rw.gift ? this._present() : null;
    this.save();
    return rw;
  },
  // A thank-you present: a design nobody owns yet (rare things turn up here more than in the shops).
  _present() {
    const w = [0, 34, 36, 22, 8], roll = Math.random();
    if (roll < 0.3) {
      const pool = FURNI.filter((f) => !f.free && !this.state.interior.f[f.id]);
      if (pool.length) { const it = weighted(pool, (f) => w[f.rare]); const p = [it.id, Math.floor(Math.random() * fcolorCount(it.pal))]; addFurni(this.state.interior, p); return { kind: 'furni', pick: p }; }
    }
    const pool = ITEMS.filter((it) => !ownsShape(this.state.own, it.id) && !it.lim);
    if (!pool.length) return null;
    const it = weighted(pool, (f) => w[f.rare]);
    const p = [it.id, Math.floor(Math.random() * it.colors), 0];
    addOwn(this.state.own, p);
    return { kind: 'wear', pick: p };
  },
  // The caretaker is in the room: the resident stays home for a while instead of wandering off mid-visit.
  keepHome(id, minutes = 6) { const r = this.resident(id); if (r && r.life) r.life.stay = Date.now() + minutes * 60000; },
  declineRequest(id) {
    const r = this.resident(id); if (!r || !r.life.req) return;
    r.life.req = null; r.life.mood = clamp(r.life.mood - 6, 0, 100); r.life.next = Date.now() + 25 * 60000;
    this.save();
  },

  // ---- food
  get pantry() { return this.state.pantry; },
  groceryToday(date = new Date()) { return dailyGrocery(dayKey(date), this.state.created % 100000); },
  buyFood(id, price, n = 1) {
    if (!FOOD_BY_ID[id]) return 'poor';
    if ((this.state.pantry[id] || 0) + n > 99) return 'full';
    if (this.state.money < price * n) return 'poor';
    this.state.money -= price * n; this.state.stats.spent += price * n;
    this.state.pantry[id] = (this.state.pantry[id] || 0) + n;
    this.save();
    return 'ok';
  },
  // Give one food from the pantry. Returns { reaction, info, reward, wrong } or null.
  feed(id, food) {
    const r = this.resident(id);
    if (!r || !(this.state.pantry[food] > 0)) return null;
    advance(r);
    if (--this.state.pantry[food] <= 0) delete this.state.pantry[food];
    const reaction = foodReaction(r, food), info = FOOD_REACT[reaction], l = r.life;
    l.full = clamp(l.full + FOOD_CAT[FOOD_BY_ID[food].cat].fill, 0, 100);
    l.mood = clamp(l.mood + info.mood, 0, 100);
    r.heart = clamp(r.heart + (l.req ? 0 : Math.min(1, info.heart)), 0, 9999);
    this.state.stats.fed++;
    let reward = null, wrong = false;
    const q = l.req;
    if (q && q.type === 'hungry') reward = this._reward(r, reaction === 'love' ? 2 : reaction === 'hate' || reaction === 'meh' ? 0 : 1);
    else if (q && q.type === 'crave') { if (q.food === food) reward = this._reward(r, 2); else wrong = true; }
    this.save();
    return { reaction, info, reward, wrong };
  },

  // ---- interior
  get interior() { return this.state.interior; },
  interiorToday(date = new Date()) {
    const key = dayKey(date);
    if (this.state.ishop.day !== key) { this.state.ishop = { day: key, bought: [] }; this.save(); }
    return { ...dailyInterior(key, this.state.created % 100000), bought: this.state.ishop.bought };
  },
  buyFurni(p, price) {
    if (!FURNI_BY_ID[p[0]] || ownsFurni(this.state.interior, p)) return 'owned';
    if (this.state.money < price) return 'poor';
    this.state.money -= price; this.state.stats.spent += price; this.state.stats.furni++;
    addFurni(this.state.interior, p);
    this.save();
    return 'ok';
  },
  buySurf(id, price) {
    if (!SURF_BY_ID[id] || ownsSurf(this.state.interior, id)) return 'owned';
    if (this.state.money < price) return 'poor';
    this.state.money -= price; this.state.stats.spent += price; this.state.stats.furni++;
    this.state.interior.s.push(id);
    this.save();
    return 'ok';
  },
  // Redecorate. Returns { changed: [slots], reaction, reward }.
  setRoom(id, room) {
    const r = this.resident(id); if (!r) return null;
    const old = r.room, next = normalizeRoom(room, 1);
    const changed = [];
    for (const k in next.f) if (old.f[k][0] !== next.f[k][0] || old.f[k][1] !== next.f[k][1]) changed.push(k);
    if (old.wall !== next.wall) changed.push('wallpaper');
    if (old.floor !== next.floor) changed.push('floor');
    r.room = next;
    addRoomToOwn(this.state.interior, next);
    let reaction = null, reward = null;
    if (changed.length) {
      // their feeling about the newest pieces (the best-liked one decides)
      const order = ['meh', 'ok', 'like', 'love'];
      for (const k of changed) {
        const it = k === 'wallpaper' ? SURF_BY_ID[next.wall] : k === 'floor' ? SURF_BY_ID[next.floor] : FURNI_BY_ID[next.f[k][0]];
        const re = furniReaction(r, it.moods, it.rare);
        if (!reaction || order.indexOf(re) > order.indexOf(reaction)) reaction = re;
      }
      r.life.mood = clamp(r.life.mood + { love: 16, like: 9, ok: 3, meh: -5 }[reaction], 0, 100);
      const q = r.life.req;
      if (q && q.type === 'room' && changed.includes(q.slot) && old.f[q.slot][0] !== next.f[q.slot][0]) reward = this._reward(r, { love: 2, like: 2, ok: 1, meh: 0 }[reaction]);
    }
    this.save();
    return { changed, reaction, reward };
  },

  // ---- the other requests
  // After dressing: did the new clothes answer a wish? `fresh` = item ids worn for the first time.
  wearRequest(id, fresh, quality = 1) {
    const r = this.resident(id), q = r && r.life.req; if (!q) return null;
    const cats = fresh.map((f) => ITEM[f]).filter(Boolean);
    let ok = false;
    if (q.type === 'clothes') ok = cats.some((it) => !['hat', 'glasses', 'acc', 'bag'].includes(it.cat) && it.tags.includes(q.style));
    if (q.type === 'hat') ok = cats.some((it) => it.cat === 'hat');
    if (q.type === 'goods') ok = cats.some((it) => ['glasses', 'acc', 'bag'].includes(it.cat));
    return ok ? this._reward(r, quality) : null;
  },
  photoRequest(id) { const r = this.resident(id), q = r && r.life.req; return q && q.type === 'photo' ? this._reward(r, 1) : null; },
  answerTalk(id, choice) {
    const r = this.resident(id), q = r && r.life.req; if (!q || q.type !== 'talk') return null;
    const hit = talkBest(r, q.topic) === choice;
    return { hit, reward: this._reward(r, hit ? 2 : 1) };
  },
  searchLost(id, slot) {
    const r = this.resident(id), q = r && r.life.req; if (!q || q.type !== 'lost') return null;
    if (q.slot === slot) { const tries = q.tries.length; return { hit: true, reward: this._reward(r, tries <= 1 ? 2 : tries <= 4 ? 1 : 0) }; }
    if (!q.tries.includes(slot)) q.tries.push(slot);
    this.save();
    return { hit: false, n: q.tries.length };
  },
  pet(id) {
    const r = this.resident(id); if (!r) return null;
    const q = r.life.req;
    if (q && q.type === 'pet') { q.n++; if (q.n >= 5) return { n: q.n, reward: this._reward(r, 1) }; this.save(); return { n: q.n, reward: null }; }
    return { n: 0, reward: null };
  },
  sendOut(id, place = null) {
    const r = this.resident(id); if (!r) return null;
    const q = r.life.req;
    const dest = place || (q && q.place) || TRIP_PLACES[0];
    let reward = null;
    if (q && q.type === 'outing') reward = this._reward(r, 1);
    r.life.out = { place: dest, until: Date.now() + 30 * 60000 }; r.life.stay = 0;
    this.save();
    return { place: dest, reward };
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

function weighted(list, w) {
  let x = Math.random() * list.reduce((a, it) => a + w(it), 0);
  for (const it of list) if ((x -= w(it)) <= 0) return it;
  return list[list.length - 1];
}
