// Wardrobe rules: what an outfit is, what is owned, the daily shop, the catalogue,
// and how residents feel about clothes. Pure functions over plain data.
import { ITEMS, ITEM, PATTERN_COUNT, variantCount, itemsOf } from '../data/wear/index.js';
import { colorsOf, colorName } from '../data/wear/palettes.js';
import { CATS, CAT_BY_ID, STYLES, STYLE_BY_ID, PATTERNS, seasonOf, CLOTHES_CATS, GOODS_CATS } from '../data/wear/styles.js';
import { makeRng, hashStr, clamp } from '../core/rng.js';

export { ITEMS, ITEM, itemsOf, variantCount, colorName, PATTERNS, CATS, CAT_BY_ID, STYLES, STYLE_BY_ID, seasonOf };

export const SLOTS = ['top', 'bottom', 'onepiece', 'outer', 'setup', 'costume', 'shoes', 'socks', 'hat', 'glasses', 'acc', 'bag'];
export const MAX_ACC = 2;
export const SAVED_OUTFITS = 4;
const DRAW_ORDER = ['socks', 'shoes', 'bottom', 'top', 'onepiece', 'setup', 'costume', 'outer', 'hat', 'glasses', 'acc', 'bag'];
const FALLBACK_TOP = ['tee', 0, 0], FALLBACK_BOTTOM = ['half', 9, 0];

// ---- variants: [itemId, colour index, pattern id]; packed as colour * 16 + pattern
export const packV = (c, p) => c * 16 + p;
export const unpackV = (v) => [v >> 4, v & 15];
export function validPick(pick) {
  if (!Array.isArray(pick)) return null;
  const it = ITEM[pick[0]];
  if (!it) return null;
  const c = Number.isInteger(pick[1]) ? clamp(pick[1], 0, it.colors - 1) : 0;
  const p = Number.isInteger(pick[2]) ? clamp(pick[2], 0, PATTERN_COUNT - 1) : 0;
  return [it.id, c, p];
}
export function variantName(pick) {
  const it = ITEM[pick[0]];
  return `${colorName(it.pal, pick[1])}${pick[2] ? '・' + PATTERNS[pick[2]] : ''}`;
}

// what the 3D character needs to know about one worn thing
export function wornOf(pick) {
  const it = ITEM[pick[0]];
  return {
    cat: it.cat, key: it.id, tpl: it.tpl, p: it.p,
    colors: colorsOf(it.pal, pick[1]), pattern: pick[2] || 0,
    rough: it.rough ?? 0.88, ps: it.ps ?? (it.cat === 'hat' ? 18 : it.cat === 'glasses' || it.cat === 'acc' ? 26 : 14),
    flat: it.cat === 'hat',
  };
}

// ---- outfits
export function emptyOutfit() { return { top: null, bottom: null, onepiece: null, outer: null, setup: null, costume: null, shoes: null, socks: null, hat: null, glasses: null, acc: [], bag: null }; }

// Clean an outfit of unknown origin and make it wearable (never leaves a resident undressed).
export function normalizeOutfit(inp) {
  const o = emptyOutfit();
  const src = inp && typeof inp === 'object' ? inp : {};
  for (const s of SLOTS) {
    if (s === 'acc') {
      const seen = new Set();
      for (const a of Array.isArray(src.acc) ? src.acc : []) { const v = validPick(a); if (v && ITEM[v[0]].cat === 'acc' && !seen.has(v[0]) && o.acc.length < MAX_ACC) { seen.add(v[0]); o.acc.push(v); } }
    } else { const v = validPick(src[s]); if (v && ITEM[v[0]].cat === s) o[s] = v; }
  }
  if (o.costume) { o.top = o.bottom = o.onepiece = o.setup = o.outer = null; }
  else if (o.setup) { o.top = o.bottom = o.onepiece = null; }
  else if (o.onepiece) { o.top = o.bottom = null; }
  else { if (!o.top) o.top = FALLBACK_TOP.slice(); if (!o.bottom) o.bottom = FALLBACK_BOTTOM.slice(); }
  return o;
}

// Put one design on (returns a new outfit). Body slots push each other out.
export function wear(outfit, pick) {
  const o = JSON.parse(JSON.stringify(outfit));
  const cat = ITEM[pick[0]].cat;
  if (cat === 'acc') {
    const i = o.acc.findIndex((a) => a[0] === pick[0]);
    if (i >= 0) o.acc[i] = pick; else { if (o.acc.length >= MAX_ACC) o.acc.shift(); o.acc.push(pick); }
    return normalizeOutfit(o);
  }
  if (cat === 'top' || cat === 'bottom') { o.onepiece = o.setup = o.costume = null; }
  if (cat === 'onepiece') { o.top = o.bottom = o.setup = o.costume = null; }
  if (cat === 'setup') { o.top = o.bottom = o.onepiece = o.costume = null; }
  if (cat === 'outer') { o.costume = null; }
  o[cat] = pick;
  return normalizeOutfit(o);
}
export function takeOff(outfit, cat, id = null) {
  const o = JSON.parse(JSON.stringify(outfit));
  if (cat === 'acc') o.acc = id ? o.acc.filter((a) => a[0] !== id) : [];
  else o[cat] = null;
  return normalizeOutfit(o);
}
export function isWearing(outfit, id) {
  const cat = ITEM[id].cat;
  if (cat === 'acc') return outfit.acc.find((a) => a[0] === id) || null;
  return outfit[cat] && outfit[cat][0] === id ? outfit[cat] : null;
}
export function outfitPicks(outfit) {
  const out = [];
  for (const s of DRAW_ORDER) { if (s === 'acc') out.push(...outfit.acc); else if (outfit[s]) out.push(outfit[s]); }
  return out;
}

const _resolved = new Map();
export function resolveOutfit(outfit) {
  if (!outfit) outfit = normalizeOutfit(null);
  const key = JSON.stringify(outfit);
  let r = _resolved.get(key);
  if (r) return r;
  const hood = outfit.costume && ITEM[outfit.costume[0]].head;
  r = outfitPicks(outfit).filter((p) => !(hood && ITEM[p[0]].cat === 'hat')).map(wornOf);
  if (_resolved.size > 400) _resolved.clear();
  _resolved.set(key, r);
  return r;
}

// ---- ownership: own = { itemId: [packed variant, ...] }
export const STARTER = [
  ['tee', 0, 0], ['tee', 3, 0], ['tee', 4, 1], ['longtee', 2, 0], ['hoodie', 5, 0], ['half', 9, 0], ['shorts', 3, 0], ['jeans', 0, 0],
  ['mini', 4, 0], ['sneaker', 0, 0], ['sneaker', 1, 0], ['crew', 0, 0], ['cap', 3, 0],
];
export function sanitizeOwn(inp) {
  const own = {};
  if (inp && typeof inp === 'object') {
    for (const id of Object.keys(inp)) {
      const it = ITEM[id];
      if (!it || !Array.isArray(inp[id])) continue;
      const set = new Set();
      for (const v of inp[id]) { if (Number.isInteger(v) && (v >> 4) < it.colors && (v & 15) < PATTERN_COUNT && v >= 0) set.add(v); }
      if (set.size) own[id] = [...set].sort((a, b) => a - b);
    }
  }
  for (const p of STARTER) addOwn(own, p);
  return own;
}
export function owns(own, pick) { const l = own[pick[0]]; return !!l && l.includes(packV(pick[1], pick[2])); }
export function ownsShape(own, id) { return !!own[id] && own[id].length > 0; }
export function addOwn(own, pick) {
  const v = packV(pick[1], pick[2]);
  const l = own[pick[0]] || (own[pick[0]] = []);
  if (l.includes(v)) return false;
  l.push(v); l.sort((a, b) => a - b);
  return true;
}
export function ownedPicks(own, id) { return (own[id] || []).map((v) => [id, ...unpackV(v)]); }
export function addOutfitToOwn(own, outfit) { for (const p of outfitPicks(outfit)) addOwn(own, p); }

// ---- prices
export function priceOf(pick, { order = false, sale = 0 } = {}) {
  const it = ITEM[pick[0]];
  let v = it.price * (pick[2] ? 1.1 : 1) * (order ? 1.25 : 1) * (1 - sale);
  return Math.max(10, Math.round(v / 10) * 10);
}

// ---- a new resident arrives in their own clothes
const ARRIVAL = {
  top: ['tee', 'longtee', 'vtee', 'pockettee', 'raglan', 'polo', 'shirt', 'hoodie', 'sweat', 'marine', 'halfshirt', 'tank', 'blouse'],
  bottom: ['shorts', 'half', 'chino', 'jeans', 'sweatpants', 'culotte', 'mini', 'pleats', 'flare', 'denimskirt', 'wide'],
  shoes: ['sneaker', 'slipon', 'sandal', 'loafer', 'slide'],
  socks: ['ankle', 'crew', 'highsocks', 'pointsocks'],
};
export function arrivalOutfit(seed) {
  const g = makeRng((seed >>> 0) ^ 0x5bd1e995);
  const pick = (ids, patChance = 0.25) => { const it = ITEM[g.pick(ids)]; return [it.id, g.int(0, it.colors - 1), g.chance(patChance) ? g.pick([1, 2, 3, 5]) : 0]; };
  const o = emptyOutfit();
  o.top = pick(ARRIVAL.top, 0.3);
  o.bottom = pick(ARRIVAL.bottom, 0.12);
  o.shoes = pick(ARRIVAL.shoes, 0);
  if (g.chance(0.7) && !['sandal', 'slide'].includes(o.shoes[0])) o.socks = pick(ARRIVAL.socks, 0.15);
  return normalizeOutfit(o);
}

// ---- taste: two favourite styles and one they are not keen on, from personality
// axes: tempo, social, heat, dream, order (-1..1)
const AFFINITY = {
  casual: [0, 0.3, 0, -0.2, -0.2], kirei: [-0.1, 0.1, -0.3, -0.3, 0.8], street: [0.6, 0.2, 0.3, 0, -0.5], jirai: [0, -0.5, 0.5, 0.6, 0.2],
  ryosan: [0.1, 0.7, 0.3, 0.3, 0.3], furugi: [-0.5, -0.2, 0, 0.4, -0.3], lolita: [-0.3, -0.3, 0.2, 0.9, 0.5], wa: [-0.7, 0, -0.3, 0, 0.5],
  uniform: [0.1, 0.2, -0.2, -0.6, 0.8], sport: [0.9, 0.5, 0.6, -0.4, 0], pajama: [-0.9, -0.3, 0, 0.3, -0.6], work: [0.3, 0, -0.4, -0.8, 0.5],
  season: [0, 0.5, 0.4, 0.3, 0], neta: [0.4, 0.6, 0.5, 0.5, -0.8],
};
export function tasteOf(resident) {
  const pers = resident.pers || [0, 0, 0, 0, 0];
  const h = hashStr('taste|' + (resident.id || '') + '|' + (resident.created || 0));
  const g = makeRng(h);
  const scored = STYLES.map((s) => ({ id: s.id, v: AFFINITY[s.id].reduce((a, w, i) => a + w * pers[i], 0) + (g.next() - 0.5) * 1.1 }));
  scored.sort((a, b) => b.v - a.v);
  return { fav: [scored[0].id, scored[1].id], hate: scored[scored.length - 1].id };
}

// 5 reactions: love / like / funny / ok / meh
export function reactionTo(resident, pick) {
  const it = ITEM[pick[0]], t = resident.taste || tasteOf(resident);
  const favHits = it.tags.filter((s) => t.fav.includes(s)).length;
  if (favHits >= 2 || (favHits === 1 && it.rare >= 3)) return 'love';
  if (favHits === 1) return 'like';
  if (it.tags.includes(t.hate)) return 'meh';
  if (it.tags.includes('neta')) return 'funny';
  return 'ok';
}
export const REACTION = {
  love: { ex: 'joy', anim: 'happy', heart: 3, label: 'だいすき！' },
  like: { ex: 'smile', anim: 'nod', heart: 2, label: 'すき' },
  funny: { ex: 'laugh', anim: 'dance', heart: 2, label: 'おもしろい' },
  ok: { ex: 'neutral', anim: 'nod', heart: 1, label: 'ふつう' },
  meh: { ex: 'think', anim: 'shake', heart: 0, label: 'うーん…' },
};
export const REACTION_LINES = {
  love: ['こ、これ…ずっとほしかったやつ！', 'すごい、{nick}のためにある服だ…！', 'かがみの前から動けなくなりそう。', 'これを着て島を三周してくる！', 'もう脱がない。おふろもこれで入る。', '管理人さん、センスが天才のそれ。', 'からだじゅうがよろこんでる…！', 'この服のこと、日記に2ページ書く。'],
  like: ['おっ、いいね。こういうの好き。', 'うん、しっくりくる。ありがとう！', 'これは{nick}らしいかも。', 'ちょっと歩きかたまで変わりそう。', 'いい感じ。今日はこれで出かけよう。', 'ふむふむ、わるくない。むしろ良い。', '着ごこちよし。きぶんよし。', 'だれかに見せたくなってきた。'],
  funny: ['なにこれ！ わらっちゃうんだけど！', '…これで外に出ろと？ 出るけど！', 'ふふっ、かがみ見るたびにふく。', 'これは勝負服だね。なにの勝負かは知らない。', 'みんなの反応がたのしみすぎる。', '{nick}、いま島でいちばん目立ってる自信ある。', 'まじめな顔ができなくなった。', 'この姿、写真にのこしておいて…！'],
  ok: ['ふつうに着られるね。', 'うん、服だね。ちゃんと服。', 'まあ、こういう日もあるか。', 'わるくはない、かな。', 'とりあえず着てみたよ。', 'ポケットの位置はいいと思う。', '着ていれば、なじむかも。', 'ふむ。あたらしい自分の予感…は、うすい。'],
  meh: ['うーん…これは{nick}の系統じゃないかも。', 'えっ、これ着るの？ …着るけど。', 'かがみの中の人、だれ…？', 'しょうじき、そわそわする。', '管理人さんがよろこぶなら…がまんする。', 'なんか、借りてきたねこみたいな気分。', 'にあってる？ ほんとに？ 目を見て言って。', 'これは…洗たくの日用にしようかな。'],
};
export function reactionLine(resident, kind, salt = 0) {
  const list = REACTION_LINES[kind];
  const s = list[(hashStr(resident.id + kind) + salt) % list.length];
  return s.replace(/\{nick\}/g, resident.nick || resident.name || 'わたし');
}

// ---- the daily shop: same stock all day, new at midnight
export function dayKey(date = new Date()) { return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate(); }
export const SHOP_SECTIONS = [
  { id: 'clothes', n: 'きょうの服', count: 12 },
  { id: 'hats', n: 'ぼうし', count: 6 },
  { id: 'goods', n: 'こもの', count: 6 },
  { id: 'season', n: '季節限定', count: 4 },
  { id: 'rare', n: 'レアわく', count: 2 },
];
function sellable(it, season) { return !it.lim || it.season === season; }
function pickVariant(g, it) {
  const c = g.int(0, it.colors - 1);
  let p = 0;
  if (it.pf && g.chance(0.7)) p = g.pick(it.pf);
  else if (g.chance(0.32)) p = g.int(1, PATTERN_COUNT - 1);
  return [it.id, c, p];
}
export function dailyShop(key, salt = 0, date = new Date()) {
  const season = seasonOf(date);
  const g = makeRng(hashStr('shop' + key + ':' + salt));
  const used = new Set();
  const take = (pool, n) => {
    const out = [], list = pool.filter((it) => !used.has(it.id));
    while (out.length < n && list.length) {
      // common things turn up more often than rare ones
      const w = list.map((it) => [0, 10, 5, 1.6, 0.5][it.rare]);
      let x = g.next() * w.reduce((a, b) => a + b, 0), i = 0;
      while (i < list.length - 1 && (x -= w[i]) > 0) i++;
      const it = list.splice(i, 1)[0];
      used.add(it.id);
      out.push(pickVariant(g, it));
    }
    return out;
  };
  const ok = ITEMS.filter((it) => sellable(it, season));
  const seasonal = ok.filter((it) => it.season === season && (it.lim || it.tags.includes('season') || it.rare <= 2));
  const sections = {};
  sections.season = take(seasonal.filter((it) => it.lim).concat(seasonal), 4);
  sections.rare = take(ok.filter((it) => it.rare >= 3), 2);
  const normal = ok.filter((it) => it.rare <= 3 && (it.season === 0 || it.season === season || g.chance(0.25)));
  sections.clothes = take(normal.filter((it) => CLOTHES_CATS.includes(it.cat) || it.cat === 'shoes' || it.cat === 'socks'), 12);
  sections.hats = take(normal.filter((it) => it.cat === 'hat'), 6);
  sections.goods = take(normal.filter((it) => GOODS_CATS.includes(it.cat)), 6);
  const flat = [...sections.clothes, ...sections.hats, ...sections.goods];
  const sale = flat[g.int(0, flat.length - 1)];
  return { key, season, sections, sale: sale.join('.') };
}

// ---- catalogue numbers
export function catalogStats(own) {
  const by = {};
  let shapes = 0, total = 0, designs = 0;
  for (const c of CATS) by[c.id] = { have: 0, all: 0 };
  for (const it of ITEMS) {
    by[it.cat].all++; total++;
    const n = own[it.id] ? own[it.id].length : 0;
    if (n) { by[it.cat].have++; shapes++; designs += n; }
  }
  return { by, shapes, total, designs, pct: Math.floor((shapes / total) * 100) };
}

// rent: the manager's income, paid once per calendar day
export function rentFor(residents) { return 100 + 150 * residents; }
