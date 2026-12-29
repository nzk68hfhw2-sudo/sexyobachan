// Game state: the single object that gets saved. All changes go through here.
import { Save } from './save.js';
import { sanitizeResident } from '../model/resident.js';
import { clamp, hashStr } from './rng.js';
import { sanitizeOwn, addOwn, owns, ownsShape, addOutfitToOwn, outfitPicks, arrivalOutfit, normalizeOutfit, dailyShop, dayKey, rentFor, ITEM, ITEMS, SAVED_OUTFITS } from '../model/wardrobe.js';
import { sanitizeInterior, sanitizePantry, arrivalRoom, normalizeRoom, addRoomToOwn, addFurni, ownsFurni, ownsSurf, dailyInterior, dailyGrocery, foodReaction, FOOD_REACT, FOOD_CAT, furniReaction, FURNI, FURNI_BY_ID, SURF_BY_ID, fcolorCount } from '../model/home.js';
import { freshLife, sanitizeLife, advance, makeRequest, requestCap, rewardFor, talkBest, isAsleep, TRIP_PLACES, remember, SOCIAL_REQ } from '../model/life.js';
import { sanitizeRels, dropResident, socialIndex, relationsOf, relOf, interact, confess, mediate, socialStep, compat, STEP, NEWS_WEIGHT, FRIEND_AT } from '../model/relations.js';
import { eventOn, eventActive, isBirthday, EVENT_BY_ID } from '../data/events.js';
import { FOOD_BY_ID } from '../data/foods.js';
import { GAME_BY_ID, GAME_COINS, FIRST_BONUS, DAILY_COIN_CAP } from '../data/games.js';

export const SAVE_VERSION = 5;
export const NEWS_MAX = 80;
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
    eaten: {},                              // food log for the catalogue: { id: times }
    pantry: { onigiri: 2, banana: 1 },      // food in stock: { id: count }
    ishop: { day: 0, bought: [] },          // interior shop purchases today
    rentDay: dayKey(),                      // last day the rent was collected
    stats: { bought: 0, spent: 0, photos: 0, fed: 0, solved: 0, furni: 0, chats: 0 },
    rel: {},                                // how residents feel about each other (see model/relations.js)
    news: [],                               // island news, oldest first
    newsSeen: Date.now(),                   // everything newer than this is unread
    soc: Date.now(),                        // the social clock: island life is simulated up to here
    fest: { day: 0, joined: false },        // today's island event
    stamps: {},                             // events joined so far: { id: times }
    chat: { topics: [], lines: [] },        // what was said lately, so talk does not repeat
    games: { best: {}, plays: {}, medal: {}, day: 0, earned: 0, first: {}, partner: '', photos: 0 },   // the play corner
    settings: { master: 0.8, sfx: 0.8, voice: 0.9, bgm: 0.6, mute: false, quality: 'auto', beat: 0 },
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
  s.stats = { bought: Math.floor(n(stt.bought, 0, 0)), spent: Math.floor(n(stt.spent, 0, 0)), photos: Math.floor(n(stt.photos, 0, 0)), fed: Math.floor(n(stt.fed, 0, 0)), solved: Math.floor(n(stt.solved, 0, 0)), furni: Math.floor(n(stt.furni, 0, 0)), chats: Math.floor(n(stt.chats, 0, 0)) };
  s.interior = sanitizeInterior(raw.interior);
  s.pantry = v < 3 ? { onigiri: 2, banana: 1 } : sanitizePantry(raw.pantry);
  if (raw.eaten && typeof raw.eaten === 'object') for (const k of Object.keys(raw.eaten)) if (FOOD_BY_ID[k]) { const c = Math.floor(n(raw.eaten[k], 0, 0, 99999)); if (c > 0) s.eaten[k] = c; }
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
  // ---- relations, news, events (v4)
  // saves from before the food log: rebuild what can be known from what residents remember eating
  if (!raw.eaten && Array.isArray(s.residents)) for (const r of s.residents) for (const m of (r.life && r.life.mem) || []) if (m && m.k === 'ate' && FOOD_BY_ID[m.x]) s.eaten[m.x] = (s.eaten[m.x] || 0) + 1;
  const ids = s.residents.map((r) => r.id), names = Object.fromEntries(s.residents.map((r) => [r.id, r.name]));
  s.rel = sanitizeRels(raw.rel, ids);
  s.soc = v < 4 ? Date.now() : Math.min(Date.now(), n(raw.soc, Date.now(), 0));
  s.newsSeen = n(raw.newsSeen, Date.now(), 0);
  if (Array.isArray(raw.news)) for (const it of raw.news.slice(-NEWS_MAX)) {
    if (!it || typeof it.k !== 'string' || !(it.k in NEWS_WEIGHT)) continue;
    const t = (x) => (typeof x === 'string' ? x.replace(/[\u0000-\u001f]/g, '').slice(0, 24) : '');
    s.news.push({ t: n(it.t, Date.now(), 0, 1e14), k: it.k, a: t(it.a), b: t(it.b), c: t(it.c), ai: t(it.ai), bi: t(it.bi), p: t(it.p), x: Math.floor(n(it.x, 0, 0, 1e6)), auto: it.auto ? 1 : 0 });
  }
  const fe = raw.fest || {};
  s.fest = { day: Math.floor(n(fe.day, 0, 0)), joined: !!fe.joined };
  if (raw.stamps && typeof raw.stamps === 'object') for (const k of Object.keys(raw.stamps)) if (EVENT_BY_ID[k] || k === 'bday') s.stamps[k] = Math.floor(n(raw.stamps[k], 0, 0, 9999));
  const ch = raw.chat || {};
  s.chat = { topics: Array.isArray(ch.topics) ? ch.topics.filter((x) => typeof x === 'string').slice(-40) : [], lines: Array.isArray(ch.lines) ? ch.lines.filter((x) => typeof x === 'number').slice(-260) : [] };
  const gm = raw.games || {}, numMap = (o, max) => { const out = {}; if (o && typeof o === 'object') for (const k of Object.keys(o)) if (GAME_BY_ID[k]) out[k] = Math.floor(n(o[k], 0, 0, max)); return out; };
  s.games = { best: numMap(gm.best, 999999), plays: numMap(gm.plays, 999999), medal: numMap(gm.medal, 3), day: Math.floor(n(gm.day, 0, 0)), earned: Math.floor(n(gm.earned, 0, 0, 99999)), first: numMap(gm.first, 1),
    partner: typeof gm.partner === 'string' ? gm.partner : '', photos: Math.floor(n(gm.photos, 0, 0)) };
  // a request about somebody who is gone (or about feelings that changed) is dropped
  for (const r of s.residents) { const q = r.life.req; if (q && SOCIAL_REQ.includes(q.type) && q.type !== 'friend') { if (!names[q.with]) r.life.req = null; else q.wn = names[q.with]; } }
  const st = raw.settings || {};
  s.settings = { master: n(st.master, 0.8, 0, 1), sfx: n(st.sfx, 0.8, 0, 1), voice: n(st.voice, 0.9, 0, 1), bgm: n(st.bgm, 0.6, 0, 1), mute: !!st.mute,
    quality: ['auto', 'high', 'light'].includes(st.quality) ? st.quality : 'auto', beat: Math.round(n(st.beat, 0, -200, 200)) };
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
    if (!this.state.residents.length && !this.state.stats.solved) r.life.next = Date.now() + 25000;   // the very first wish comes quickly, so a new caretaker has something to do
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
    dropResident(this.state.rel, id);
    for (const r of this.state.residents) { const q = r.life && r.life.req; if (q && q.with === id) { r.life.req = null; r.life.next = Date.now() + 5 * 60000; } }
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
    if (fresh.length && r.life) remember(r, 'wore', fresh[0]);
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
    return { foods, styles: [...styles], canHat, canGoods, soc: this._socCtx(r) };
  },
  // What this resident could ask about other people right now.
  _socCtx(r, now = Date.now()) {
    const all = this.state.residents; if (all.length < 2) return null;
    const idx = this._idx || socialIndex(this.state.rel), rs = relationsOf(this.state.rel, r.id, idx);
    const by = (id) => all.find((x) => x.id === id) || null;
    const f = rs.find((e) => e.fight && now - e.rel.f > 4 * 60000), crush = idx.crush[r.id], cr = crush && relOf(this.state.rel, r.id, crush);
    const lover = idx.lover[r.id], lr = lover && relOf(this.state.rel, r.id, lover);
    const taken = (id, type) => all.some((x) => x !== r && x.life.req && x.life.req.type === type && x.life.req.with === r.id && x.id === id);
    return {
      fight: f && !taken(f.id, 'fight') ? by(f.id) : null,
      love: cr && now >= cr.cd && now - cr.ct > 20 * 60000 && !idx.lover[crush] && !cr.f ? by(crush) : null,
      lover: lr && !lr.f && !taken(lover, 'date') ? by(lover) : null,
      lonely: rs.filter((e) => e.stage >= 1).length === 0,
      canMeet: rs.filter((e) => e.stage >= 1).length < Math.min(3, all.length - 1),
    };
  },
  // Move everybody's clock forward and let new requests come up. Returns ids with a new request.
  tickLife(now = Date.now()) {
    const fresh = [], list = this.state.residents;
    this.tickSocial(now);
    this._idx = socialIndex(this.state.rel);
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
    this._idx = null;
    if (fresh.length) this.save();
    return fresh;
  },
  // After the game was closed for a while: some residents have something to ask as soon as it opens.
  catchUp(now = Date.now()) {
    const away = now - this.state.lastSeen, before = this.state.news.length ? this.state.news[this.state.news.length - 1].t : 0;
    this.tickSocial(now);
    const got = this.state.news.filter((it) => it.t > before);
    this.digest = away > 30 * 60000 && got.length ? { away, items: got } : null;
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
    this.state.eaten[food] = (this.state.eaten[food] || 0) + 1;
    remember(r, 'ate', food);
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
      remember(r, 'room', changed[0]);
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
  photoRequest(id) { const r = this.resident(id), q = r && r.life.req; if (r && r.life) remember(r, 'photo'); return q && q.type === 'photo' ? this._reward(r, 1) : null; },
  answerTalk(id, choice) {
    const r = this.resident(id), q = r && r.life.req; if (!q || q.type !== 'talk') return null;
    const hit = talkBest(r, q.topic) === choice;
    return { hit, reward: this._reward(r, hit ? 2 : 1) };
  },
  searchLost(id, slot) {
    const r = this.resident(id), q = r && r.life.req; if (!q || q.type !== 'lost') return null;
    if (q.slot === slot) { const tries = q.tries.length; remember(r, 'lost', String(q.thing)); return { hit: true, reward: this._reward(r, tries <= 1 ? 2 : tries <= 4 ? 1 : 0) }; }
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
    remember(r, 'out', dest);
    this.save();
    return { place: dest, reward };
  },


  // ---- other people -----------------------------------------------------------
  get rels() { return this.state.rel; },
  _G() { return { rels: this.state.rel, residents: this.state.residents }; },
  relation(a, b) { return relOf(this.state.rel, a, b); },
  relationsOf(id) { return relationsOf(this.state.rel, id); },
  socialIndex() { return socialIndex(this.state.rel); },
  // Run island life up to `now` (ten-minute steps; three days at most are replayed).
  tickSocial(now = Date.now()) {
    const st = this.state;
    if (!(st.soc <= now)) st.soc = now;
    let t = Math.max(st.soc, now - 72 * 3600000), steps = 0;
    const evs = [];
    while (t + STEP <= now && steps < 440) { t += STEP; steps++; for (const e of socialStep(this._G(), t)) evs.push(e); }
    if (steps) st.soc = t;
    if (now - st.soc > STEP * 2) st.soc = now;
    return this._absorb(evs, steps > 6);
  },
  // Turn what happened into memories, requests and news. Returns the news items.
  _absorb(evs, bulk = false) {
    if (!evs.length) return [];
    const st = this.state, by = Object.fromEntries(st.residents.map((r) => [r.id, r])), items = [];
    for (const e of evs) {
      const A = by[e.a], B = by[e.b];
      if (!A || (e.b && !B)) continue;
      if (e.k === 'fight') { remember(A, 'fight', B.id, e.t); remember(B, 'fight', A.id, e.t); for (const r of [A, B]) if (!r.life.req) r.life.next = Math.min(r.life.next, e.t + 4 * 60000); }
      if (e.k === 'makeup') { remember(A, 'madeup', B.id, e.t); remember(B, 'madeup', A.id, e.t); }
      if (e.k === 'friend' || e.k === 'best') { remember(A, 'friend', B.id, e.t); remember(B, 'friend', A.id, e.t); }
      if (e.k === 'couple') { remember(A, 'lover', B.id, e.t); remember(B, 'lover', A.id, e.t); }
      if (e.k === 'rejected') remember(A, 'rejected', B.id, e.t);
      if (e.k === 'heartbreak') remember(A, 'heartbreak', B.id, e.t);
      if (e.k === 'date') { remember(A, 'date', e.p, e.t); remember(B, 'date', e.p, e.t); }
      if (e.k === 'crush' && !A.life.req) A.life.next = Math.min(A.life.next, e.t + 40 * 60000);
      if (e.k === 'meet' && st.residents.length > 8) continue;             // big islands: first hellos are not news
      items.push({ t: e.t, k: e.k, a: A.name, b: B ? B.name : '', c: e.c && by[e.c] ? by[e.c].name : '', ai: A.id, bi: B ? B.id : '', p: e.p || '', x: e.x || 0, auto: e.auto ? 1 : 0 });
    }
    // after a long absence only the best stories stay
    let keep = items;
    if (bulk && items.length > 14) {
      const small = items.filter((it) => NEWS_WEIGHT[it.k] < 4), big = items.filter((it) => NEWS_WEIGHT[it.k] >= 4);
      keep = [...big.slice(-22), ...small.slice(-5)].sort((x, y) => x.t - y.t);
    }
    st.news.push(...keep);
    if (st.news.length > NEWS_MAX) st.news.splice(0, st.news.length - NEWS_MAX);
    this._checkReqs();
    this.save();
    return keep;
  },
  // Requests about other people only make sense while the feelings behind them last.
  _checkReqs() {
    const idx = socialIndex(this.state.rel);
    for (const r of this.state.residents) {
      const q = r.life && r.life.req; if (!q || !q.with) continue;
      const v = relOf(this.state.rel, r.id, q.with);
      const ok = q.type === 'fight' ? v && v.f : q.type === 'love' ? idx.crush[r.id] === q.with && !idx.lover[q.with] : q.type === 'date' ? idx.lover[r.id] === q.with && !v.f : true;
      if (!ok) { r.life.req = null; r.life.next = Date.now() + 8 * 60000; }
    }
  },
  pushNews(k, A, B = null, extra = {}) {
    const it = { t: Date.now(), k, a: A ? A.name : '', b: B ? B.name : '', c: '', ai: A ? A.id : '', bi: B ? B.id : '', p: '', x: 0, auto: 0, ...extra };
    this.state.news.push(it);
    if (this.state.news.length > NEWS_MAX) this.state.news.shift();
    this.save();
    return it;
  },
  get news() { return this.state.news; },
  unreadNews() { const s = this.state.newsSeen; return this.state.news.filter((it) => it.t > s).length; },
  readNews() { this.state.newsSeen = Date.now(); this.digest = null; this.save(); },

  // Two residents talk while the caretaker watches. Too soon after the last chat it is only small talk.
  liveChat(aId, bId, place = 'park') {
    const A = this.resident(aId), B = this.resident(bId); if (!A || !B) return null;
    const v = relOf(this.state.rel, aId, bId), now = Date.now();
    if (v && now - v.t < 100000) return { tone: v.f ? 'cold' : 'good', ev: [], rel: v, light: true };
    const res = interact(this._G(), A, B, now, Math.random, { place });
    this.state.stats.chats++;
    res.news = this._absorb(res.ev);
    this.save();
    return res;
  },
  // "I want a friend": the caretaker introduces somebody. Whether it clicks is up to the two of them.
  introduce(id, otherId) {
    const A = this.resident(id), B = this.resident(otherId); if (!A || !B || A === B) return null;
    const G = this._G(), now = Date.now(), c = compat(A, B), evs = [];
    evs.push(...interact(G, A, B, now, Math.random, { place: 'plaza', boost: 0.3 }).ev);
    const score = c + (Math.random() - 0.5) * 0.6, quality = score > 0.28 ? 2 : score > -0.1 ? 1 : 0;
    const v = relOf(this.state.rel, id, otherId);
    if (!v.f) {
      v.a = clamp(v.a + [-2, 8, 16][quality], 0, 100);
      if (quality === 2 && v.s === 0) { v.a = Math.max(v.a, FRIEND_AT + 2); v.s = 1; evs.push({ k: 'friend', a: A.id, b: B.id, t: now, p: 'plaza' }); }
    }
    const q = A.life.req, reward = q && q.type === 'friend' ? this._reward(A, quality) : null;
    for (const r of [A, B]) { r.life.out = { place: 'plaza', until: now + 20 * 60000 }; r.life.stay = 0; }
    this._absorb(evs);
    return { quality, reward, other: B };
  },
  // "We had a fight": try one way of making up.
  mediateFight(id, approach) {
    const A = this.resident(id), q = A && A.life.req; if (!q || q.type !== 'fight') return null;
    const B = this.resident(q.with); if (!B) { A.life.req = null; return null; }
    const res = mediate(this._G(), A, B, Date.now(), Math.random, approach);
    const reward = this._reward(A, res.ok ? 2 : 0);
    if (!res.ok) A.life.next = Date.now() + 50 * 60000;
    this._absorb(res.ev);
    return { ok: res.ok, reward, other: B };
  },
  // "I want to tell them": the confession happens now, at `place`.
  confessLove(id, approach, place) {
    const A = this.resident(id), q = A && A.life.req; if (!q || q.type !== 'love') return null;
    const B = this.resident(q.with); if (!B) { A.life.req = null; return null; }
    const now = Date.now(), res = confess(this._G(), A, B, now, Math.random, approach, place);
    const reward = this._reward(A, res.ok ? 2 : 0);
    for (const r of [A, B]) { r.life.out = { place, until: now + 20 * 60000 }; r.life.stay = 0; }
    this._absorb(res.ev);
    return { ok: res.ok, reward, other: B, final: !res.ok && res.ev.some((e) => e.x === 1) };
  },
  sendDate(id, place) {
    const A = this.resident(id), q = A && A.life.req; if (!q || q.type !== 'date') return null;
    const B = this.resident(q.with), v = B && relOf(this.state.rel, id, q.with); if (!B || !v) { A.life.req = null; return null; }
    const now = Date.now(), reward = this._reward(A, 1);
    for (const r of [A, B]) { r.life.out = { place, until: now + 40 * 60000 }; r.life.stay = 0; r.life.mood = clamp(r.life.mood + 10, 0, 100); }
    v.a = clamp(v.a + 3, 0, 100); v.t = now;
    this._absorb([{ k: 'date', a: A.id, b: B.id, t: now, p: place, x: Math.floor(Math.random() * 99) }]);
    return { reward, other: B, place };
  },

  // ---- the calendar
  festToday(date = new Date()) {
    const e = eventOn(date), key = dayKey(date);
    if (this.state.fest.day !== key) { this.state.fest = { day: key, joined: false }; this.save(); }
    return e ? { e, active: eventActive(e, date), joined: this.state.fest.joined } : null;
  },
  // Join today's event once: a stamp and a small gift. Returns { e, gift } or null.
  joinFest(date = new Date()) {
    const f = this.festToday(date); if (!f || !f.active || f.joined) return null;
    const st = this.state, g = f.e.gift || {};
    st.fest.joined = true;
    st.stamps[f.e.id] = (st.stamps[f.e.id] || 0) + 1;
    if (g.money) st.money = clamp(st.money + g.money, 0, MAX_MONEY);
    if (g.food && FOOD_BY_ID[g.food]) st.pantry[g.food] = Math.min(99, (st.pantry[g.food] || 0) + g.n);
    for (const r of st.residents) if (!isAsleep(r)) { r.life.mood = clamp(r.life.mood + 8, 0, 100); remember(r, 'event', f.e.id); }
    this.pushNews('event', null, null, { p: f.e.id });
    return { e: f.e, gift: g };
  },
  birthdaysToday(date = new Date()) { return this.state.residents.filter((r) => isBirthday(r, date)); },
  birthdayDue(r, date = new Date()) { return isBirthday(r, date) && r.life.bd !== date.getFullYear(); },
  // Three wrapped presents to choose from (the same three all day).
  birthdayGifts(id, date = new Date()) {
    const r = this.resident(id); if (!r) return [];
    const seed = hashStr(id + '|bd|' + date.getFullYear()), out = [{ kind: 'food', id: r.like }];
    const wear = ITEMS.filter((it) => !ownsShape(this.state.own, it.id) && !it.lim), fu = FURNI.filter((f) => !f.free && !this.state.interior.f[f.id]);
    if (wear.length) { const it = wear[seed % wear.length]; out.push({ kind: 'wear', pick: [it.id, (seed >>> 5) % it.colors, 0] }); }
    if (fu.length) { const it = fu[(seed >>> 3) % fu.length]; out.push({ kind: 'furni', pick: [it.id, (seed >>> 7) % fcolorCount(it.pal)] }); }
    return out;
  },
  celebrate(id, gift, date = new Date()) {
    const r = this.resident(id); if (!r || !this.birthdayDue(r, date)) return null;
    r.life.bd = date.getFullYear();
    r.life.mood = 100; r.life.full = clamp(r.life.full + (gift.kind === 'food' ? 40 : 15), 0, 100);
    if (gift.kind === 'wear') addOwn(this.state.own, gift.pick);
    if (gift.kind === 'furni') addFurni(this.state.interior, gift.pick);
    const heart = 6, money = 500 + Math.min(500, r.heart * 5);
    r.heart = clamp(r.heart + heart, 0, 9999);
    this.state.money = clamp(this.state.money + money, 0, MAX_MONEY);
    this.state.stamps.bday = (this.state.stamps.bday || 0) + 1;
    remember(r, 'bday');
    this.pushNews('bday', r);
    return { money, heart, mood: 40, gift: false, present: null, type: 'bday' };
  },

  // ---- the play corner
  gamesToday() { const g = this.state.games, key = dayKey(); if (g.day !== key) { g.day = key; g.earned = 0; g.first = {}; } return g; },
  gameInfo(id) { const g = this.gamesToday(); return { best: g.best[id] || 0, plays: g.plays[id] || 0, medal: g.medal[id] || 0, firstLeft: !g.first[id] }; },
  medalCount() { return Object.values(this.state.games.medal).reduce((a, b) => a + b, 0); },
  // A game ended with `score`. Coins by the medal reached, a bonus for the day's first play, a daily cap.
  finishGame(id, score, partnerId = '') {
    const def = GAME_BY_ID[id]; if (!def) return null;
    const g = this.gamesToday(), st = this.state;
    score = Math.max(0, Math.floor(score));
    const tier = score >= def.tiers[2] ? 3 : score >= def.tiers[1] ? 2 : score >= def.tiers[0] ? 1 : 0;
    const first = !g.first[id], newBest = score > (g.best[id] || 0), newMedal = tier > (g.medal[id] || 0);
    const want = GAME_COINS[tier] + (first ? FIRST_BONUS : 0), coins = Math.max(0, Math.min(want, DAILY_COIN_CAP - g.earned));
    g.first[id] = 1; g.plays[id] = (g.plays[id] || 0) + 1; g.earned += coins;
    if (newBest) g.best[id] = score;
    if (newMedal) g.medal[id] = tier;
    st.money = clamp(st.money + coins, 0, MAX_MONEY);
    const r = this.resident(partnerId); let heart = 0;
    if (r) { r.life.mood = clamp(r.life.mood + 5 + tier * 2, 0, 100); if (tier >= 2 && first) { heart = 1; r.heart = clamp(r.heart + 1, 0, 9999); } remember(r, 'game', id); }
    this.save();
    return { score, tier, coins, capped: coins < want, first, newBest, newMedal, best: g.best[id] || 0, heart };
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
