// How residents live: fullness, mood, where they are right now, and what they ask for.
// Pure logic on plain data (resident.life); state.js owns saving.
import { hashStr, makeRng, clamp } from '../core/rng.js';
import { FOOD_BY_ID } from '../data/foods.js';
import { FSLOTS, FSLOT_BY_ID } from '../data/interior.js';
import { STYLES, STYLE_BY_ID } from '../data/wear/styles.js';
import { REQ_INFO, REQ_LINES, TALKS, TALK_VIBES, LOST_THINGS, MONO, PLACE_NAMES } from '../data/requests.js';
import { eventOn, eventActive } from '../data/events.js';

export { REQ_INFO, PLACE_NAMES };
const MIN = 60000, HOUR = 3600000;
export const REQ_TYPES = Object.keys(REQ_INFO);
export const OUT_PLACES = ['park', 'cafe', 'plaza', 'boutique', 'hatter', 'grocer', 'interior'];
export const TRIP_PLACES = ['park', 'cafe', 'plaza'];
export const REQ_TTL = 26 * HOUR;

export function freshLife(now = Date.now()) {
  return { full: 45, mood: 60, t: now, req: null, next: now + 1.5 * MIN, out: null, done: 0, first: true, stay: now + 12 * MIN, mem: [], bd: 0 };     // new arrivals stay in to unpack
}
export function sanitizeLife(inp, now = Date.now()) {
  const l = freshLife(now);
  if (!inp || typeof inp !== 'object') { l.full = 60; l.first = false; l.next = now + 3 * MIN; l.stay = 0; return l; }
  const n = (v, d, a, b) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d);
  l.full = n(inp.full, 60, 0, 100); l.mood = n(inp.mood, 60, 0, 100);
  l.t = Math.min(now, n(inp.t, now, 0, 1e14)); l.next = n(inp.next, now, 0, 1e14); l.done = Math.floor(n(inp.done, 0, 0, 1e6)); l.first = !!inp.first;
  const q = inp.req;
  if (q && typeof q === 'object' && REQ_INFO[q.type]) {
    const r = { type: q.type, t: n(q.t, now, 0, 1e14), line: Math.floor(n(q.line, 0, 0, 99)) };
    if (q.type === 'crave' && FOOD_BY_ID[q.food]) r.food = q.food;
    if (q.type === 'clothes' && STYLE_BY_ID[q.style]) r.style = q.style;
    if (q.type === 'room' && FSLOT_BY_ID[q.slot]) r.slot = q.slot;
    if (q.type === 'lost') { r.slot = FSLOT_BY_ID[q.slot] ? q.slot : 'bed'; r.thing = Math.floor(n(q.thing, 0, 0, LOST_THINGS.length - 1)); r.tries = Array.isArray(q.tries) ? q.tries.filter((s) => FSLOT_BY_ID[s]).slice(0, 10) : []; }
    if (q.type === 'outing' && TRIP_PLACES.includes(q.place)) r.place = q.place;
    if (q.type === 'talk') r.topic = Math.floor(n(q.topic, 0, 0, TALKS.length - 1));
    if (q.type === 'pet') r.n = Math.floor(n(q.n, 0, 0, 9));
    if (SOCIAL_REQ.includes(q.type) && q.type !== 'friend') { r.with = typeof q.with === 'string' ? q.with.slice(0, 24) : ''; r.wn = typeof q.wn === 'string' ? q.wn.slice(0, 12) : ''; }
    const ok = { crave: r.food, clothes: r.style, room: r.slot, outing: r.place }[q.type];
    if (ok !== undefined || !['crave', 'clothes', 'room', 'outing'].includes(q.type)) l.req = r;
  }
  if (inp.out && OUT_PLACES.includes(inp.out.place)) l.out = { place: inp.out.place, until: n(inp.out.until, 0, 0, 1e14) };
  l.stay = n(inp.stay, 0, 0, 1e14);
  l.bd = Math.floor(n(inp.bd, 0, 0, 9999));
  if (Array.isArray(inp.mem)) for (const m of inp.mem.slice(-MEM_MAX)) if (m && typeof m.k === 'string' && MEM_KINDS.includes(m.k)) l.mem.push({ k: m.k, x: typeof m.x === 'string' ? m.x.slice(0, 24) : '', t: n(m.t, now, 0, 1e14) });
  return l;
}

// ---- what happened to them lately (conversations pick these up)
export const SOCIAL_REQ = ['friend', 'fight', 'love', 'date'];
export const MEM_KINDS = ['ate', 'wore', 'room', 'out', 'photo', 'lost', 'pet', 'fight', 'madeup', 'friend', 'lover', 'rejected', 'heartbreak', 'date', 'bday', 'event', 'game'];
const MEM_MAX = 8;
export function remember(r, k, x = '', t = Date.now()) {
  const l = r.life; if (!l) return;
  if (!l.mem) l.mem = [];
  l.mem = l.mem.filter((m) => m.k !== k);
  l.mem.push({ k, x: String(x), t });
  if (l.mem.length > MEM_MAX) l.mem.shift();
}
export const recall = (r, k, now = Date.now(), hours = 30) => (r.life && r.life.mem || []).find((m) => m.k === k && now - m.t < hours * HOUR) || null;

// ---- the clock in their heads
const hourOf = (now) => { const d = new Date(now); return d.getHours() + d.getMinutes() / 60; };
export function sleepHours(r) {
  const p = r.pers || [0, 0, 0, 0, 0];
  return { bed: 22.4 + p[3] * 1.1 - p[4] * 0.5, wake: 6.6 - p[0] * 1.1 };      // dreamers stay up, busy people rise early
}
export function isAsleep(r, now = Date.now()) {
  const h = hourOf(now), s = sleepHours(r);
  return h >= s.bed || h < s.wake;
}
// time of day for scenery: 0 night, 1 morning, 2 day, 3 evening
export function dayPhase(now = Date.now()) { const h = hourOf(now); return h < 5 ? 0 : h < 9.5 ? 1 : h < 16.5 ? 2 : h < 19 ? 3 : 0; }
export const PHASE_NAMES = ['よる', 'あさ', 'ひる', 'ゆうがた'];

// ---- needs drift with real time (also covers the time the game was closed)
export function advance(r, now = Date.now()) {
  const l = r.life; if (!l) return;
  let dt = now - l.t; if (!(dt > 0)) { l.t = now; return; }
  dt = Math.min(dt, 72 * HOUR);
  const hours = dt / HOUR, asleepNow = isAsleep(r, now);
  const rate = 100 / 9.5;                                    // awake: empty in about nine and a half hours
  l.full = clamp(l.full - rate * hours * (hours > 8 ? 0.62 : asleepNow ? 0.35 : 1), 6, 100);
  const p = r.pers || [0, 0, 0, 0, 0];
  const base = 56 + p[2] * 7 + p[1] * 4 - (l.full < 25 ? 18 : 0) + (l.req && now - l.req.t > 3 * HOUR ? -6 : 0);
  const k = 1 - Math.pow(0.5, hours / 3);                    // mood settles half-way every three hours
  l.mood = clamp(l.mood + (base - l.mood) * k, 0, 100);
  if (l.out && now >= l.out.until) l.out = null;
  if (l.req && now - l.req.t > REQ_TTL) { l.req = null; l.next = now + 10 * MIN; }
  l.t = now;
}

// ---- where is everybody? (30-minute slots, stable within a slot)
export function whereNow(r, now = Date.now()) {
  const l = r.life;
  if (l && l.out && now < l.out.until) return l.out.place;
  if (isAsleep(r, now) || (l && (l.req || now < l.stay))) return 'home';     // they stay in while the caretaker is visiting
  const slot = Math.floor(now / (30 * MIN)), g = makeRng(hashStr(r.id + '|w|' + slot));
  const p = r.pers || [0, 0, 0, 0, 0], h = hourOf(now);
  let pOut = 0.3 + p[1] * 0.16 + p[0] * 0.05;
  if (h < 8 || h > 21) pOut *= 0.4;
  if (l && l.full < 25) pOut *= 0.3;
  const fest = eventOn(new Date(now)), on = fest && eventActive(fest, new Date(now));
  if (on) pOut = Math.min(0.95, pOut + 0.55);              // something is on: people come out
  if (g.next() > pOut) return 'home';
  const w = { park: 3 - p[1], plaza: 2.4 + p[1] * 1.5, cafe: 2 + ((h > 11 && h < 14) || (h > 15 && h < 17) ? 2 : 0), boutique: 0.8, hatter: 0.5, grocer: 0.9, interior: 0.6 };
  if (on) w[fest.place] += 14;
  let x = g.next() * OUT_PLACES.reduce((a, k) => a + Math.max(0.1, w[k]), 0);
  for (const k of OUT_PLACES) if ((x -= Math.max(0.1, w[k])) <= 0) return k;
  return 'park';
}
export function statusOf(r, now = Date.now()) {
  const l = r.life, where = whereNow(r, now);
  if (where !== 'home') return { where, key: 'out', text: PLACE_NAMES[where] + 'におでかけ中' };
  if (isAsleep(r, now) && !(l && l.req)) return { where, key: 'sleep', text: 'ねている' };
  if (l && l.req) return { where, key: 'req', text: REQ_INFO[l.req.type].n };
  if (l && l.full < 25) return { where, key: 'hungry', text: 'はらぺこ' };
  if (l && l.mood < 28) return { where, key: 'sad', text: 'しょんぼり' };
  if (l && l.mood > 78) return { where, key: 'happy', text: 'ごきげん' };
  return { where, key: 'idle', text: 'のんびり' };
}
export const moodWord = (v) => (v >= 80 ? 'ごきげん' : v >= 60 ? 'いいかんじ' : v >= 40 ? 'ふつう' : v >= 22 ? 'いまいち' : 'しょんぼり');
export const fullWord = (v) => (v >= 80 ? 'まんぷく' : v >= 55 ? 'ちょうどいい' : v >= 30 ? 'こばら' : v >= 15 ? 'はらぺこ' : 'ぺこぺこ');

// ---- requests
// ctx: { active, count, foods: [ids on sale or in the pantry], styles: [style ids that can be worn new], canHat, canGoods }
export function makeRequest(r, now, ctx, force = null) {
  const l = r.life, g = makeRng(hashStr(r.id + '|q|' + now) ^ (l.done * 7919));
  const p = r.pers || [0, 0, 0, 0, 0];
  let type = force;
  if (!type) {
    const w = {
      hungry: l.full < 30 ? 14 : l.full < 55 ? 2 : 0, crave: ctx.foods.length ? (l.full < 60 ? 3 : 1.2) : 0,
      clothes: ctx.styles.length ? 2.4 : 0, hat: ctx.canHat ? 1.1 : 0, goods: ctx.canGoods ? 1.1 : 0, room: 2,
      photo: 1.2 + p[1] * 0.5, talk: 2 + p[3] * 0.6, lost: 1.6 - p[4] * 0.8, outing: 1.5 + p[1] * 0.7 + p[0] * 0.4, pet: 1.3 + p[2] * 0.8,
      friend: 0, fight: 0, love: 0, date: 0,
    };
    const so = ctx.soc;
    if (so) {
      if (so.fight) w.fight = 30;                            // a quarrel pushes everything else aside
      if (so.love) w.love = 9;
      if (so.lonely) w.friend = 5; else if (so.canMeet) w.friend = 0.5;
      if (so.lover) w.date = 1.8;
      if (so.fight) w.hungry = Math.min(w.hungry, 4);
    }
    let x = g.next() * REQ_TYPES.reduce((a, k) => a + Math.max(0, w[k]), 0);
    for (const k of REQ_TYPES) { if ((x -= Math.max(0, w[k])) <= 0) { type = k; break; } }
    type = type || 'talk';
  }
  const q = { type, t: now, line: g.int(0, REQ_LINES[type].length - 1) };
  if (type === 'crave') { const ok = ctx.foods.filter((f) => f !== r.dislike); q.food = g.chance(0.3) && ctx.foods.includes(r.like) ? r.like : g.pick(ok.length ? ok : ctx.foods); }
  if (type === 'clothes') q.style = g.pick(ctx.styles);
  if (type === 'room') q.slot = g.pick(FSLOTS).id;
  if (type === 'lost') { q.slot = g.pick(['bed', 'table', 'seat', 'storage', 'plant', 'lamp', 'rug', 'hobby']); q.thing = g.int(0, LOST_THINGS.length - 1); q.tries = []; }
  if (type === 'outing') q.place = g.pick(TRIP_PLACES);
  if (type === 'talk') q.topic = g.int(0, TALKS.length - 1);
  if (type === 'pet') q.n = 0;
  if (type === 'fight' || type === 'love' || type === 'date') {
    const o = ctx.soc && ctx.soc[type === 'date' ? 'lover' : type];
    if (!o) return makeRequest(r, now, { ...ctx, soc: null }, 'talk');
    q.with = o.id; q.wn = o.name;
  }
  return q;
}
export function requestCap(count) { return Math.max(1, Math.ceil(count * 0.4)); }
export function reqLine(r, q) {
  const s = REQ_LINES[q.type][q.line % REQ_LINES[q.type].length];
  return fill(s, r, q);
}
export function reqHint(r, q) { return fill(REQ_INFO[q.type].hint, r, q); }
function fill(s, r, q) {
  return s.replace(/\{nick\}/g, r.nick || r.name || 'わたし')
    .replace(/\{food\}/g, q.food ? FOOD_BY_ID[q.food].n : '')
    .replace(/\{style\}/g, q.style ? STYLE_BY_ID[q.style].n : '')
    .replace(/\{slot\}/g, q.slot ? FSLOT_BY_ID[q.slot].n : '')
    .replace(/\{thing\}/g, q.thing != null ? LOST_THINGS[q.thing] : '')
    .replace(/\{place\}/g, q.place ? PLACE_NAMES[q.place] : '')
    .replace(/\{B\}/g, q.wn || 'あの人');
}
export const fillLine = fill;

// which answer suits this resident for this worry? (leans on personality, but never fully predictable)
export function talkBest(r, topic) {
  const p = r.pers || [0, 0, 0, 0, 0], g = makeRng(hashStr(r.id + '|t|' + topic));
  const sc = [p[4] * 0.9 - p[2] * 0.6 + (g.next() - 0.5) * 1.3, p[2] * 0.9 + p[1] * 0.3 + (g.next() - 0.5) * 1.3, p[3] * 0.9 - p[4] * 0.4 + (g.next() - 0.5) * 1.3];
  return sc.indexOf(Math.max(...sc));
}
export { TALKS, TALK_VIBES };

// reward for a solved request. quality: 0 poor, 1 fine, 2 great
export function rewardFor(r, q, quality = 1, rnd = Math.random) {
  const info = REQ_INFO[q.type];
  const money = Math.round((info.money * (0.85 + rnd() * 0.3) * [0.7, 1, 1.35][quality] + Math.min(200, r.heart * 2)) / 10) * 10;
  const heart = Math.max(1, info.heart + quality - 1);
  const mood = [6, 14, 24][quality];
  const gift = rnd() < 0.1 + quality * 0.05;          // sometimes a present comes with the thanks
  return { money, heart, mood, gift };
}

export function monologue(r, key, salt = 0, other = '') {
  const list = MONO[key] || MONO.idle;
  return list[(hashStr(r.id + key) + salt) % list.length].replace(/\{nick\}/g, r.nick || r.name || 'わたし').replace(/\{B\}/g, other || 'あの人');
}
export const pickFrom = (list, r, salt = 0) => list[(hashStr((r.id || '') + list.length) + salt) % list.length];
