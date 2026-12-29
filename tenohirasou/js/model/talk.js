// The conversation engine: template x personality x relationship x recent events.
// compose() turns "A meets B and it went <tone>" into two or three spoken lines.
import { hashStr, makeRng } from '../core/rng.js';
import { classify } from '../data/personality.js';
import { GENERAL } from '../data/talk/general.js';
import { BONDS } from '../data/talk/bonds.js';
import { WORLD } from '../data/talk/world.js';
import { MEMORY, SPECIAL, LEAD_IN, THINGS } from '../data/talk/memory.js';
import { CONFESS, APOLOGY, INTRO } from '../data/scenes.js';
import { NEWS_TEXT, FIGHT_CAUSE, NEWS_AUTO, NEWS_FINAL } from '../data/news.js';
import { EVENT_BY_ID, eventOn, eventActive, isBirthday } from '../data/events.js';
import { FOOD_BY_ID } from '../data/foods.js';
import { FSLOT_BY_ID } from '../data/interior.js';
import { ITEM } from './wardrobe.js';
import { recall, PLACE_NAMES } from './life.js';
import { relOf, socialIndex, isLo } from './relations.js';

export const TOPICS = [...GENERAL, ...BONDS, ...WORLD, ...MEMORY].map(([id, cond, a, b, c]) => ({ id, cond: cond ? cond.split(' ') : [], a, b, c }));
export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

// how a resident answers: 0 gentle, 1 lively, 2 dry, 3 odd, 4 polite
const FLAVOR = { gentle: 0, slow: 0, energetic: 1, casual: 1, dry: 2, dreamy: 3, odd: 3, polite: 4 };
export const toneOf = (r) => classify(r.pers).tone;
export function flavorOf(r) {
  const tone = toneOf(r), h = hashStr(r.id + 'fl') % 3;
  if (tone === 'casual') return h === 0 ? 2 : 1;        // easy-going people are sometimes simply blunt
  if (tone === 'slow') return h === 0 ? 3 : 0;
  return FLAVOR[tone] ?? 0;
}
// what one resident calls another
export function callName(speaker, other, stage = 0) {
  if (toneOf(speaker) === 'polite' || stage <= 0) return other.name + 'さん';
  if (stage >= 2 && other.nick) return other.nick;
  return other.name;
}
const seasonOf = (d) => { const m = d.getMonth() + 1; return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; };
const lineKey = (s) => hashStr(s) | 0;

// Everything a topic may ask about this pair at this moment.
function scene(A, B, ctx) {
  const now = ctx.now || Date.now(), d = new Date(now), h = d.getHours();
  const rel = relOf(ctx.rels, A.id, B.id), stage = rel ? rel.s : 0;
  const idx = socialIndex(ctx.rels), bitAB = isLo(A.id, B.id) ? 1 : 2;
  const byId = (id) => (ctx.residents || []).find((r) => r.id === id) || null;
  const rivalT = idx.crush[A.id] && idx.crush[A.id] === idx.crush[B.id] ? byId(idx.crush[A.id]) : null;
  const fest = ctx.fest !== undefined ? ctx.fest : (() => { const e = eventOn(d); return e && eventActive(e, d) ? e : null; })();
  const flags = new Set();
  flags.add(stage === 0 ? 'acq' : 'friend');
  if (stage >= 2) flags.add('best');
  if (stage === 3) flags.add('lover');
  if (rel && stage < 3 && rel.c & bitAB) flags.add('crush');
  if (rivalT) flags.add('rival');
  flags.add(ctx.place || 'park');
  if (h >= 5 && h < 10) flags.add('morning');
  if (h >= 19 || h < 5) flags.add('night');
  flags.add(seasonOf(d));
  if (fest) flags.add('fest');
  if (isBirthday(B, d)) flags.add('bdayYou');
  if (isBirthday(A, d)) flags.add('bdayMe');
  const l = A.life || { full: 60, mood: 60 };
  if (l.full < 28) flags.add('hungry');
  if (l.mood < 30) flags.add('sad');
  if (l.mood > 80) flags.add('happy');
  const mem = {};
  for (const k of ['ate', 'wore', 'room', 'out', 'photo', 'lost', 'madeup', 'friend', 'lover', 'rejected', 'heartbreak', 'date', 'pet']) {
    const m = recall(A, k, now, 30); if (!m) continue;
    // a memory is only talk material if its subject still makes sense
    if (k === 'ate' && !FOOD_BY_ID[m.x]) continue;
    if (k === 'wore' && !ITEM[m.x]) continue;
    if (['madeup', 'friend', 'lover', 'rejected', 'heartbreak'].includes(k)) { const w = byId(m.x); if (!w || w.id === B.id) continue; }
    if ((k === 'out' || k === 'date') && (!PLACE_NAMES[m.x] || m.x === ctx.place)) continue;
    mem[k] = m; flags.add('ev:' + k);
  }
  return { now, rel, stage, flags, mem, fest, rivalT, byId };
}
const WEIGHT = { acq: 2.6, friend: 1.5, best: 2.4, lover: 3, crush: 5, rival: 6, fest: 3, bdayYou: 9, bdayMe: 7, hungry: 2.6, sad: 2.6, happy: 2.2, morning: 1.5, night: 1.5, park: 1.7, cafe: 1.7, plaza: 1.7, home: 1.7 };
function topicWeight(t, S) {
  if (!t.cond.length) return S.stage === 0 ? 0.7 : 1;
  let w = 1;
  for (const c of t.cond) {
    if (!S.flags.has(c)) return 0;
    w *= c.startsWith('ev:') ? 3.6 : WEIGHT[c] || 1.4;
  }
  if (t.cond.includes('friend') && S.stage === 3) w *= 0.6;
  return w;
}
const NO_LEAD = ['ねえ', 'あの', 'きい', 'ふあ', 'しり', 'いき', 'へく', 'ほう', 'いま', 'え、', 'きめ', '……', '…', 'あ、', 'おは', 'おめ', 'じつ', 'さ、', 'ぐ、', 'これ', 'はあ', 'ふふ', 'おじ', 'あが', 'そろ', 'もう', '「', 'さっ', 'みて', '見て', 'ちょ'];

// ctx: { rels, residents, place, now, seen: { topics, lines }, rnd, fest }
// tone: meet | good | bad | fight | cold | makeup  (from relations.interact)
// -> { tone, topic, lines: [{ who: 'a' | 'b', text, ex, anim }] }
export function compose(A, B, tone, ctx) {
  const rnd = ctx.rnd || Math.random, seen = ctx.seen || { topics: [], lines: [] };
  const S = scene(A, B, ctx), fa = flavorOf(A), fb = flavorOf(B);
  const pick = (list) => {
    const fresh = list.filter((s) => !seen.lines.includes(lineKey(s)));
    // nothing unheard left: take the one heard longest ago
    const s = fresh.length ? fresh[Math.floor(rnd() * fresh.length)] : list.slice().sort((x, y) => seen.lines.lastIndexOf(lineKey(x)) - seen.lines.lastIndexOf(lineKey(y)))[0];
    const k = lineKey(s), at = seen.lines.indexOf(k);
    if (at >= 0) seen.lines.splice(at, 1);
    seen.lines.push(k); if (seen.lines.length > 260) seen.lines.splice(0, seen.lines.length - 260);
    return s;
  };
  const vars = { thing: THINGS[Math.floor(rnd() * THINGS.length)], num: String(2 + Math.floor(rnd() * 97)), event: S.fest ? S.fest.n : 'おまつり' };
  if (S.mem.ate) vars.food = FOOD_BY_ID[S.mem.ate.x].n;
  if (S.mem.wore) vars.item = ITEM[S.mem.wore.x].n;
  if (S.mem.room) vars.slot = FSLOT_BY_ID[S.mem.room.x] ? FSLOT_BY_ID[S.mem.room.x].n : S.mem.room.x === 'floor' ? 'ゆか' : 'かべ紙';
  const fill = (s, speaker, other, t) => {
    let who = S.rivalT;
    if (t) for (const c of t.cond) if (c.startsWith('ev:')) { const m = S.mem[c.slice(3)]; if (m) { const w = S.byId(m.x); if (w) who = w; if (PLACE_NAMES[m.x]) vars.place2 = PLACE_NAMES[m.x]; } }
    return s.replace(/\{you\}/g, callName(speaker, other, S.stage)).replace(/\{who\}/g, who ? callName(speaker, who, 1) : 'あの人')
      .replace(/\{(thing|num|event|food|item|slot|place2)\}/g, (_, k) => vars[k] ?? '');
  };
  const L = (who, text, ex, anim) => ({ who, text, ex, anim });
  const X = [['smile', 'talk'], ['joy', 'happy'], ['neutral', 'nod'], ['smug', 'think'], ['smile', 'nod']];     // reply look by flavour
  const SP = SPECIAL;
  if (tone === 'meet') return { tone, topic: 'meet', lines: [L('a', fill(pick(SP.meet.a), A, B), 'smile', 'bow'), L('b', fill(pick(SP.meet.b[fb]), B, A), X[fb][0], 'wave'), L('a', fill(pick(SP.meet.c), A, B), 'smile', 'nod')] };
  if (tone === 'fight') return { tone, topic: 'fight', lines: [L('a', fill(pick(SP.fight.a), A, B), 'angry', 'talk'), L('b', fill(pick(SP.fight.b[fb]), B, A), fb === 0 ? 'sad' : 'angry', 'shake'), L('a', fill(pick(SP.fight.c), A, B), 'angry', 'shake')] };
  if (tone === 'cold') return { tone, topic: 'cold', lines: [L('a', pick(SP.cold.a), 'angry', 'idle'), L('b', pick(SP.cold.b), 'angry', 'idle')] };
  if (tone === 'makeup') return { tone, topic: 'makeup', lines: [L('a', fill(pick(SP.makeup.a), A, B), 'sad', 'bow'), L('b', fill(pick(SP.makeup.b[fb]), B, A), 'smile', 'nod'), L('a', fill(pick(SP.makeup.c), A, B), 'joy', 'happy')] };

  // an ordinary chat: choose what it is about
  let pool = TOPICS.map((t) => [t, topicWeight(t, S)]).filter((p) => p[1] > 0);
  const fresh = pool.filter((p) => !seen.topics.includes(p[0].id));
  if (fresh.length >= 3) pool = fresh;
  else pool.sort((x, y) => seen.topics.indexOf(x[0].id) - seen.topics.indexOf(y[0].id)), pool = pool.slice(0, Math.max(3, fresh.length));
  let x = rnd() * pool.reduce((s, p) => s + p[1], 0), t = pool[0][0];
  for (const p of pool) if ((x -= p[1]) <= 0) { t = p[0]; break; }
  seen.topics.push(t.id); if (seen.topics.length > 40) seen.topics.shift();
  let open = fill(pick(t.a), A, B, t);
  const plain = !t.cond.some((c) => ['crush', 'best', 'bdayYou', 'acq'].includes(c));
  if (plain && rnd() < 0.55 && !NO_LEAD.some((p) => open.startsWith(p))) open = (LEAD_IN[toneOf(A)] || [''])[Math.floor(rnd() * 3)] + open;
  const mood = t.cond.includes('crush') ? 'shy' : t.cond.includes('sad') || t.cond.includes('ev:rejected') || t.cond.includes('ev:heartbreak') ? 'sad' : t.cond.includes('hungry') ? 'hungry' : t.cond.includes('rival') ? 'smug' : 'smile';
  if (tone === 'bad') return { tone, topic: t.id, lines: [L('a', open, mood, 'talk'), L('b', pick(SP.flat.b[fb]), fb === 1 ? 'smug' : 'neutral', fb === 2 ? 'idle' : 'think'), L('a', pick(SP.flat.c), 'sad', 'idle')] };
  const end = fill(pick(t.c), A, B, t);
  return { tone: 'good', topic: t.id, lines: [L('a', open, mood, 'talk'), L('b', fill(t.b[fb], B, A, t), mood === 'sad' && fb !== 1 ? 'smile' : X[fb][0], X[fb][1]), L('a', end, mood === 'sad' ? 'smile' : mood === 'shy' ? 'shy' : fa === 1 ? 'laugh' : 'smile', 'nod')] };
}

// ---- the little plays
const rp = (l, rnd) => l[Math.floor(rnd() * l.length)];
// A tells B. approach 0..2, ok = the answer, taken = B already has somebody
export function confessScript(A, B, { approach = 0, ok = false, taken = false, stage = 1, rnd = Math.random } = {}) {
  const fb = flavorOf(B), you = (s, sp, o) => s.replace(/\{you\}/g, callName(sp, o, stage));
  const out = [
    { who: 'a', text: rp(CONFESS.lead, rnd), ex: 'shy', anim: 'fiddle' },
    { who: 'b', text: rp(CONFESS.ask, rnd), ex: 'smile', anim: 'idle' },
    { who: 'a', text: you(rp(CONFESS.say[approach] || CONFESS.say[0], rnd), A, B), ex: 'shy', anim: approach === 1 ? 'bow' : approach === 2 ? 'cheer' : 'talk', beat: 'say' },
    { who: 'b', text: '……！', ex: 'surprised', anim: 'surprise', beat: 'wait' },
  ];
  if (ok) out.push({ who: 'b', text: rp(CONFESS.yes[fb], rnd), ex: 'shy', anim: 'nod', beat: 'yes' }, { who: 'a', text: rp(CONFESS.afterYes, rnd), ex: 'joy', anim: 'jump' });
  else out.push({ who: 'b', text: taken ? rp(CONFESS.taken, rnd) : rp(CONFESS.no[fb], rnd), ex: 'sad', anim: 'bow', beat: 'no' }, { who: 'a', text: rp(CONFESS.afterNo, rnd), ex: 'sad', anim: 'mope' });
  return out;
}
export function apologyScript(A, B, { approach = 0, ok = false, stage = 1, rnd = Math.random } = {}) {
  const fb = flavorOf(B), you = (s, sp, o) => s.replace(/\{you\}/g, callName(sp, o, stage));
  const out = [
    { who: 'b', text: rp(SPECIAL.cold.b, rnd), ex: 'angry', anim: 'idle' },
    { who: 'a', text: rp(APOLOGY.say[approach] || APOLOGY.say[0], rnd), ex: approach === 2 ? 'wink' : 'sad', anim: approach === 2 ? 'dance' : 'bow', beat: 'say' },
    { who: 'b', text: '……。', ex: 'think', anim: 'think', beat: 'wait' },
  ];
  if (ok) out.push({ who: 'b', text: you(rp(SPECIAL.makeup.b[fb], rnd), B, A), ex: 'smile', anim: 'nod', beat: 'yes' }, { who: 'a', text: rp(SPECIAL.makeup.c, rnd), ex: 'joy', anim: 'happy' });
  else out.push({ who: 'b', text: rp(APOLOGY.no[fb], rnd), ex: 'angry', anim: 'shake', beat: 'no' }, { who: 'a', text: rp(APOLOGY.afterNo, rnd), ex: 'sad', anim: 'mope' });
  return out;
}
export function introScript(A, B, { quality = 1, rnd = Math.random } = {}) {
  const fb = flavorOf(B);
  return [
    { who: 'a', text: rp(INTRO.a, rnd), ex: 'shy', anim: 'bow', beat: 'say' },
    { who: 'b', text: quality === 0 ? rp(INTRO.b[2], rnd) : rp(INTRO.b[fb], rnd), ex: quality === 0 ? 'neutral' : 'smile', anim: quality === 0 ? 'idle' : 'wave', beat: quality === 0 ? 'no' : 'yes' },
    { who: 'a', text: rp(INTRO.end[quality], rnd), ex: quality === 2 ? 'joy' : quality === 1 ? 'smile' : 'sad', anim: quality === 2 ? 'happy' : quality === 1 ? 'nod' : 'think' },
  ];
}

// ---- news
export function newsText(it) {
  const list = it.k === 'makeup' && it.x === 1 ? NEWS_TEXT.makeupHelped : NEWS_TEXT[it.k] || NEWS_TEXT.solo;
  const v = it.k === 'solo' ? it.x % list.length : (hashStr(it.k + it.ai + it.bi + Math.floor(it.t / 60000)) >>> 0) % list.length;
  let s = list[v].replace(/\{a\}/g, it.a).replace(/\{b\}/g, it.b).replace(/\{c\}/g, it.c || 'あの人').replace(/\{p\}/g, PLACE_NAMES[it.p] || 'しま')
    .replace(/\{cause\}/g, FIGHT_CAUSE[it.x % FIGHT_CAUSE.length]).replace(/\{e\}/g, EVENT_BY_ID[it.p] ? EVENT_BY_ID[it.p].n : 'イベント');
  if (it.k === 'rejected' && it.x === 1) s += NEWS_FINAL.replace(/\{a\}/g, it.a);
  if (it.auto && (it.k === 'couple' || it.k === 'rejected')) s += NEWS_AUTO;
  return s;
}

// ---- how much has been written (for tools/count.mjs)
export function talkStats() {
  const flat = (o) => (Array.isArray(o) ? o.flatMap(flat) : typeof o === 'string' ? [o] : Object.values(o).flatMap(flat));
  const topicLines = TOPICS.flatMap((t) => [...t.a, ...t.b, ...t.c]);
  const special = flat(SPECIAL), plays = [...flat(CONFESS), ...flat(APOLOGY), ...flat(INTRO)], news = flat(NEWS_TEXT);
  return { topics: TOPICS.length, topicLines, special, plays, news, leadIns: flat(LEAD_IN).filter(Boolean), things: THINGS, causes: FIGHT_CAUSE };
}
