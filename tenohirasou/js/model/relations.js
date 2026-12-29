// How residents feel about each other. Pure logic on plain data:
//   rels = { 'r1|r2': { a, s, f, c, ct, n, t, cd, x } }
//   a  affinity 0..100        s  stage 0 acquaintance, 1 friend, 2 best friend, 3 lovers
//   f  time a fight started (0 = at peace)        c  crush bits: 1 = lower id likes higher id, 2 = the other way
//   ct time the newest crush began   n chats so far   t last chat   cd no confession before this time   x confessions that failed
// The player can nudge things (introductions, advice) but compatibility has a hidden part nobody can see.
import { hashStr, makeRng, clamp } from '../core/rng.js';
import { isAsleep, whereNow, TRIP_PLACES } from './life.js';

export const STAGE_NAMES = ['しりあい', '友だち', 'しんゆう', 'こいびと'];
export const FRIEND_AT = 30, BEST_AT = 66;
export const STEP = 10 * 60000;
const HOUR = 3600000;
const num = (id) => +String(id).replace(/\D/g, '') || 0;
export const isLo = (a, b) => num(a) < num(b) || (num(a) === num(b) && a <= b);
export const pairKey = (a, b) => (isLo(a, b) ? a + '|' + b : b + '|' + a);
const bit = (a, b) => (isLo(a, b) ? 1 : 2);                // "a likes b"
const mood = (r, d) => { if (r.life) r.life.mood = clamp(r.life.mood + d, 0, 100); };

// ---- chemistry
// -1..1. Similar pace, tidiness and warmth help; the rest is luck that belongs to the pair.
export function compat(a, b) {
  const p = a.pers, q = b.pers;
  const sim = (i) => 1 - Math.abs(p[i] - q[i]);
  const soc = p[1] > 0.2 && q[1] > 0.2 ? 0.5 : p[1] < -0.2 && q[1] < -0.2 ? 0.25 : p[1] * q[1] < -0.3 ? -0.1 : 0.1;
  let s = 0.26 * sim(0) + 0.2 * sim(4) + 0.22 * sim(2) + 0.2 * soc + 0.12 * (0.7 - Math.abs(p[3] - q[3]) * 0.8);
  if (a.like === b.like) s += 0.15;
  if (a.like === b.dislike || b.like === a.dislike) s -= 0.12;
  const lo = isLo(a.id, b.id) ? a : b, hi = lo === a ? b : a;
  const luck = makeRng(hashStr('luck|' + lo.id + '|' + hi.id + '|' + (lo.created || 0) + '|' + (hi.created || 0))).bell();
  return clamp(s + luck * 0.6 - 0.1, -1, 1);
}
// 0..1: how easily a could fall for b (one-directional, also luck)
export function spark(a, b) { return makeRng(hashStr('spark|' + a.id + '>' + b.id + '|' + (a.created || 0) + '|' + (b.created || 0))).next(); }
// a vague word the caretaker may see once two people know each other a little
export function compatWord(c) { return c > 0.55 ? 'ぴったり' : c > 0.3 ? 'いいかんじ' : c > 0.08 ? 'わるくない' : c > -0.15 ? 'びみょう' : 'みずとあぶら'; }

// ---- records
export const relOf = (rels, a, b) => rels[pairKey(a, b)] || null;
function ensure(rels, a, b, now) { const k = pairKey(a, b); return rels[k] || (rels[k] = { a: 0, s: 0, f: 0, c: 0, ct: 0, n: 0, t: now, cd: 0, x: 0 }); }
export function sanitizeRels(inp, ids) {
  const out = {}, ok = new Set(ids);
  if (!inp || typeof inp !== 'object') return out;
  const n = (v, d, a, b) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d);
  for (const k of Object.keys(inp).slice(0, 600)) {
    const [a, b] = k.split('|'), v = inp[k];
    if (!ok.has(a) || !ok.has(b) || a === b || pairKey(a, b) !== k || !v || typeof v !== 'object') continue;
    out[k] = { a: n(v.a, 0, 0, 100), s: Math.round(n(v.s, 0, 0, 3)), f: n(v.f, 0, 0, 1e14), c: Math.round(n(v.c, 0, 0, 3)), ct: n(v.ct, 0, 0, 1e14), n: Math.round(n(v.n, 0, 0, 1e6)), t: n(v.t, 0, 0, 1e14), cd: n(v.cd, 0, 0, 1e14), x: Math.round(n(v.x, 0, 0, 9)) };
    if (out[k].s === 3) out[k].c = 0;
  }
  // nobody has two lovers or two crushes, whatever the stored data says
  const lover = new Set(), crush = new Set();
  for (const k of Object.keys(out)) {
    const [a, b] = k.split('|'), v = out[k];
    if (v.s === 3) { if (lover.has(a) || lover.has(b)) v.s = 2; else { lover.add(a); lover.add(b); } }
    if (v.c & 1) { if (crush.has(a)) v.c &= ~1; else crush.add(a); }
    if (v.c & 2) { if (crush.has(b)) v.c &= ~2; else crush.add(b); }
  }
  return out;
}
export function dropResident(rels, id) { for (const k of Object.keys(rels)) { const [a, b] = k.split('|'); if (a === id || b === id) delete rels[k]; } }

// Who is whose lover / crush right now: { lover: { id: id }, crush: { id: targetId }, fans: { targetId: [ids] } }
export function socialIndex(rels) {
  const lover = {}, crush = {}, fans = {};
  for (const k in rels) {
    const v = rels[k], [a, b] = k.split('|');
    if (v.s === 3) { lover[a] = b; lover[b] = a; }
    if (v.c & 1) { crush[a] = b; (fans[b] || (fans[b] = [])).push(a); }
    if (v.c & 2) { crush[b] = a; (fans[a] || (fans[a] = [])).push(b); }
  }
  return { lover, crush, fans };
}
// One resident's view of everybody they know, closest first.
// -> [{ id, rel, stage, a, fight, iLike, likesMe, rival }]
export function relationsOf(rels, id, idx = socialIndex(rels)) {
  const out = [];
  for (const k in rels) {
    const [a, b] = k.split('|'); if (a !== id && b !== id) continue;
    const o = a === id ? b : a, v = rels[k];
    out.push({ id: o, rel: v, stage: v.s, a: v.a, fight: !!v.f, iLike: !!(v.c & bit(id, o)), likesMe: !!(v.c & bit(o, id)) });
  }
  const mine = idx.crush[id];
  if (mine) for (const o of idx.fans[mine] || []) if (o !== id) { const e = out.find((x) => x.id === o); if (e) e.rival = true; else out.push({ id: o, rel: null, stage: -1, a: 0, fight: false, iLike: false, likesMe: false, rival: true }); }
  return out.sort((x, y) => y.stage - x.stage || y.a - x.a);
}
// the word shown between two people (from `me` towards `other`)
export function bondWord(e) {
  if (!e || !e.rel) return e && e.rival ? 'こいのライバル' : 'まだ知らない';
  if (e.fight) return 'ケンカ中';
  if (e.stage === 3) return 'こいびと';
  if (e.iLike) return 'かたおもい';
  if (e.rival) return 'こいのライバル';
  return STAGE_NAMES[e.stage];
}
export const friendCount = (rels, id) => { let n = 0; for (const k in rels) { const [a, b] = k.split('|'); if ((a === id || b === id) && rels[k].s >= 1) n++; } return n; };

// ---- one meeting between two residents
// G = { rels, residents }. Returns { tone, ev } with tone: meet | good | bad | fight | cold | makeup
export const FIGHT_CAUSES = 24;
export function interact(G, A, B, now, rnd = Math.random, { boost = 0, place = 'home' } = {}) {
  const ev = [], push = (k, a, b, x) => ev.push({ k, a: a.id, b: b.id, t: now, p: place, ...(x || {}) });
  const first = !relOf(G.rels, A.id, B.id), rel = ensure(G.rels, A.id, B.id, now), c = compat(A, B);
  if (first) {
    rel.a = clamp(9 + c * 7 + rnd() * 4 + boost * 20, 2, 26); rel.n = 1; rel.t = now;
    push('meet', A, B);
    return { tone: 'meet', ev, rel };
  }
  rel.n++; rel.t = now;
  if (rel.f) {
    const hours = (now - rel.f) / HOUR;
    if (rnd() < (hours < 1 ? 0.03 : 0.2 + c * 0.14) + boost) { endFight(rel, 7); mood(A, 12); mood(B, 12); push('makeup', A, B); return { tone: 'makeup', ev, rel }; }
    return { tone: 'cold', ev, rel };
  }
  const m = ((A.life ? A.life.mood : 60) + (B.life ? B.life.mood : 60)) / 200;
  if (rnd() < clamp(0.62 + c * 0.3 + (m - 0.5) * 0.25 + boost, 0.12, 0.97)) {
    const gain = (3 + rnd() * 4) * (0.75 + Math.max(0, c) * 0.6) * (rel.s === 0 ? 1.35 : rel.a > 62 ? 0.7 : 1);
    rel.a = clamp(rel.a + gain, 0, 100);
    mood(A, 3); mood(B, 3);
    if (rel.s === 0 && rel.a >= FRIEND_AT) { rel.s = 1; push('friend', A, B); }
    else if (rel.s === 1 && rel.a >= BEST_AT && rel.n >= 9 && c > -0.05) { rel.s = 2; push('best', A, B); }
    // hearts wander on their own
    if (rel.s >= 1 && rel.s < 3 && rel.a >= 40 && now >= rel.cd) {
      const idx = socialIndex(G.rels);
      for (const [X, Y] of rnd() < 0.5 ? [[A, B], [B, A]] : [[B, A], [A, B]]) {
        if (idx.crush[X.id] || idx.lover[X.id]) continue;
        const sp = spark(X, Y), back = !!(rel.c & bit(Y.id, X.id));
        if (sp < 0.3 && !back) continue;
        let p = 0.025 + sp * 0.1 + (X.pers[3] + X.pers[2]) * 0.015 + (back ? 0.08 : 0);
        if (idx.lover[Y.id]) p *= 0.2;
        if (rnd() < p) {
          rel.c |= bit(X.id, Y.id); rel.ct = now; rel.x = 0;
          push('crush', X, Y);
          const others = (idx.fans[Y.id] || []).filter((o) => o !== X.id);
          if (others.length) ev.push({ k: 'rival', a: X.id, b: others[0], c: Y.id, t: now, p: place });
          break;
        }
      }
    }
    return { tone: 'good', ev, rel };
  }
  rel.a = clamp(rel.a - (1.5 + rnd() * 2.5), 0, 100);
  if (rel.s === 1 && rel.a < FRIEND_AT - 12) rel.s = 0;
  if (rel.s === 2 && rel.a < BEST_AT - 16) rel.s = 1;
  const heat = (A.pers[2] + B.pers[2]) / 2;
  if (rel.a > 14 && rnd() < clamp(0.26 - c * 0.16 + heat * 0.08 + (0.5 - m) * 0.24, 0.06, 0.55) * (G.residents.length <= 3 ? 0.5 : 1)) {
    rel.f = now; rel.a = clamp(rel.a - 6, 0, 100); mood(A, -14); mood(B, -14);
    push('fight', A, B, { x: Math.floor(rnd() * FIGHT_CAUSES) });
    return { tone: 'fight', ev, rel };
  }
  return { tone: 'bad', ev, rel };
}
function endFight(rel, gain) { rel.f = 0; rel.a = clamp(rel.a + gain, 0, 100); }

// ---- a confession. approach: 0 say it straight, 1 hand over a letter, 2 make it funny
export function confessChance(G, X, Y, approach = 0) {
  const rel = relOf(G.rels, X.id, Y.id); if (!rel) return 0;
  const idx = socialIndex(G.rels);
  if (idx.lover[Y.id]) return 0;
  if (rel.c & bit(Y.id, X.id)) return 0.95;
  const q = Y.pers, fit = [q[2] * 0.1, (q[4] - q[0]) * 0.07, (q[3] + q[1]) * 0.06][approach] || 0;
  return clamp(0.1 + (rel.a - 40) / 105 + spark(Y, X) * 0.42 + compat(X, Y) * 0.14 + fit - rel.x * 0.05, 0.04, 0.9);
}
export function confess(G, X, Y, now, rnd = Math.random, approach = 0, place = 'park') {
  const ev = [], rel = ensure(G.rels, X.id, Y.id, now);
  const ok = rnd() < confessChance(G, X, Y, approach);
  rel.t = now;
  if (ok) {
    const idx = socialIndex(G.rels);
    rel.s = 3; rel.c = 0; rel.f = 0; rel.x = 0; rel.a = Math.max(rel.a, 72);
    mood(X, 40); mood(Y, 30);
    ev.push({ k: 'couple', a: X.id, b: Y.id, t: now, p: place });
    // everybody else who had their eye on one of the two
    for (const T of [X, Y]) for (const o of idx.fans[T.id] || []) {
      if (o === X.id || o === Y.id) continue;
      const r2 = relOf(G.rels, o, T.id), Z = G.residents.find((r) => r.id === o);
      if (r2) { r2.c &= ~bit(o, T.id); r2.cd = now + 72 * HOUR; }
      if (Z) { mood(Z, -30); ev.push({ k: 'heartbreak', a: Z.id, b: T.id, t: now, p: place }); }
    }
    // and anyone one of the two was looking at
    for (const T of [X, Y]) { const o = idx.crush[T.id]; if (o && o !== X.id && o !== Y.id) { const r2 = relOf(G.rels, T.id, o); if (r2) r2.c &= ~bit(T.id, o); } }
  } else {
    rel.x++; rel.cd = now + 40 * HOUR; rel.a = clamp(rel.a - 4, 0, 100); mood(X, -28); mood(Y, -6);
    const final = rel.x >= 2;
    if (final) { rel.c &= ~bit(X.id, Y.id); rel.cd = now + 96 * HOUR; }
    ev.push({ k: 'rejected', a: X.id, b: Y.id, t: now, p: place, x: final ? 1 : 0 });
  }
  return { ok, ev, rel };
}

// ---- helping two people who fell out. approach: 0 apologise first, 1 bring a snack, 2 make them laugh
export function mediateChance(G, A, B, approach = 0) {
  const rel = relOf(G.rels, A.id, B.id); if (!rel) return 0;
  const q = B.pers, fit = [q[4] * 0.12 + q[2] * 0.05, -q[4] * 0.06 + 0.06, (q[3] + q[1]) * 0.08 - q[4] * 0.05][approach] || 0;
  return clamp(0.56 + compat(A, B) * 0.2 + (rel.a - 30) / 200 + fit, 0.15, 0.95);
}
export function mediate(G, A, B, now, rnd = Math.random, approach = 0) {
  const ev = [], rel = relOf(G.rels, A.id, B.id);
  if (!rel || !rel.f) return { ok: true, ev, rel };
  const ok = rnd() < mediateChance(G, A, B, approach);
  if (ok) { endFight(rel, 9); mood(A, 16); mood(B, 14); ev.push({ k: 'makeup', a: A.id, b: B.id, t: now, p: 'park', x: 1 }); }
  else { mood(A, -6); rel.f = Math.max(rel.f, now - 20 * HOUR); }
  rel.t = now;
  return { ok, ev, rel };
}

// ---- the island goes on by itself: one step of ten minutes
export const SOLO_KINDS = 64;
export function socialStep(G, now, rnd = Math.random) {
  const ev = [], R = G.residents;
  if (R.length < 1) return ev;
  const byId = Object.fromEntries(R.map((r) => [r.id, r]));
  // time works on old quarrels and old longings
  for (const k in G.rels) {
    const v = G.rels[k], [ia, ib] = k.split('|'), A = byId[ia], B = byId[ib];
    if (!A || !B) continue;
    if (v.f) {
      const hours = (now - v.f) / HOUR;
      if (hours > (v.s === 3 ? 72 : 48)) {
        v.f = 0; v.a = clamp(v.a - 14, 0, 100);
        if (v.s === 3) { v.s = 1; v.a = Math.min(v.a, 48); v.cd = now + 96 * HOUR; mood(A, -25); mood(B, -25); ev.push({ k: 'breakup', a: ia, b: ib, t: now }); }
        else { if (v.s === 2 && v.a < BEST_AT - 16) v.s = 1; if (v.s === 1 && v.a < FRIEND_AT - 12) v.s = 0; ev.push({ k: 'cold', a: ia, b: ib, t: now }); }
      } else if (hours > 3 && rnd() < 0.012 + compat(A, B) * 0.006) { endFight(v, 6); mood(A, 10); mood(B, 10); ev.push({ k: 'makeup', a: ia, b: ib, t: now }); }
    }
    if (v.c && v.s < 3) for (const [X, Y] of [[A, B], [B, A]]) {
      if (!(v.c & bit(X.id, Y.id))) continue;
      const days = (now - v.ct) / (24 * HOUR);
      if (days > 5 && rnd() < 0.002) { v.c &= ~bit(X.id, Y.id); v.cd = now + 72 * HOUR; ev.push({ k: 'getover', a: X.id, b: Y.id, t: now }); continue; }
      // nobody is watching: some people gather their courage alone
      const q = X.life && X.life.req;
      if (days > 0.8 && now >= v.cd && !(q && q.type === 'love') && !isAsleep(X, now) && !isAsleep(Y, now) && !v.f && rnd() < 0.005) {
        const idx = socialIndex(G.rels);
        if (!idx.lover[Y.id]) ev.push(...confess(G, X, Y, now, rnd, Math.floor(rnd() * 3), TRIP_PLACES[Math.floor(rnd() * 3)]).ev.map((e) => ({ ...e, auto: 1 })));
      }
    }
    if (v.s === 3 && !v.f && rnd() < 0.014 && !isAsleep(A, now) && !isAsleep(B, now) && !(A.life.req || B.life.req) && !(A.life.out && now < A.life.out.until) && !(B.life.out && now < B.life.out.until)) {
      const place = TRIP_PLACES[Math.floor(rnd() * 3)];
      A.life.out = { place, until: now + 40 * 60000 }; B.life.out = { place, until: now + 40 * 60000 };
      v.a = clamp(v.a + 2.5, 0, 100); mood(A, 8); mood(B, 8);
      ev.push({ k: 'date', a: ia, b: ib, t: now, p: place, x: Math.floor(rnd() * 99) });
    }
  }
  // who runs into whom
  const awake = R.filter((r) => !isAsleep(r, now));
  const groups = {};
  for (const r of awake) { const w = whereNow(r, now); (groups[w] || (groups[w] = [])).push(r); }
  const meet = (A, B, place, boost = 0) => { const res = interact(G, A, B, now, rnd, { place, boost }); for (const e of res.ev) ev.push(e); return res; };
  for (const place in groups) {
    if (place === 'home') continue;
    const l = shuffle(groups[place], rnd);
    for (let i = 0; i + 1 < l.length; i += 2) if (rnd() < 0.6) meet(l[i], l[i + 1], place);
  }
  const home = (groups.home || []).filter((r) => !(r.life && r.life.req && r.life.req.type === 'fight'));
  if (home.length >= 2 && rnd() < (R.length <= 4 ? 0.3 : R.length <= 10 ? 0.24 : 0.2)) {
    const A = home[Math.floor(rnd() * home.length)];
    // old friends drop by more often than strangers
    const cand = home.filter((r) => r !== A), w = cand.map((r) => { const v = relOf(G.rels, A.id, r.id); return v ? (v.f ? 0.3 : 4 + v.a / 6) : 3; });
    let x = rnd() * w.reduce((s, y) => s + y, 0), B = cand[0];
    for (let i = 0; i < cand.length; i++) if ((x -= w[i]) <= 0) { B = cand[i]; break; }
    const res = meet(A, B, 'home');
    if (res.tone === 'good' && res.rel.s >= 1 && rnd() < 0.2) ev.push({ k: 'visit', a: A.id, b: B.id, t: now, p: 'home', x: Math.floor(rnd() * 99) });
  }
  // and small things that happen to one person
  if (awake.length && rnd() < 0.02 + Math.min(0.02, R.length * 0.0015)) {
    const A = awake[Math.floor(rnd() * awake.length)];
    ev.push({ k: 'solo', a: A.id, t: now, p: whereNow(A, now), x: Math.floor(rnd() * SOLO_KINDS) });
  }
  return ev;
}
function shuffle(l, rnd) { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// how much a piece of news matters (for the "while you were away" digest)
export const NEWS_WEIGHT = { couple: 10, breakup: 9, rejected: 8, heartbreak: 7, rival: 7, fight: 6, makeup: 5, best: 6, crush: 6, friend: 4, cold: 4, getover: 4, date: 3, bday: 8, event: 5, visit: 2, meet: 2, solo: 1 };
