// Rooms, interior ownership, groceries. No rendering here.
import { hashStr, makeRng, clamp } from '../core/rng.js';
import { FURNI, FURNI_BY_ID, furniOf, FSLOTS, FSLOT_BY_ID, WALLS, FLOORS, SURF_BY_ID, MOODS, MOOD_BY_ID, fcolorCount, fcolorName, fcolors } from '../data/interior.js';
import { FOODS, FOOD_BY_ID } from '../data/foods.js';

export { FURNI, FURNI_BY_ID, furniOf, FSLOTS, FSLOT_BY_ID, WALLS, FLOORS, SURF_BY_ID, MOODS, MOOD_BY_ID, fcolorCount, fcolorName, fcolors };

// ------------------------------------------------------------------ rooms
// room = { wall: id, floor: id, f: { slot: [furnitureId, colour] } }  - every slot is always filled
export function validFurni(p) { return Array.isArray(p) && !!FURNI_BY_ID[p[0]] && Number.isInteger(p[1]) && p[1] >= 0 && p[1] < fcolorCount(FURNI_BY_ID[p[0]].pal); }
export function arrivalRoom(seed) {
  const g = makeRng(Math.floor(seed) || 1);
  const room = { wall: g.pick(WALLS.filter((w) => w.free)).id, floor: g.pick(FLOORS.filter((w) => w.free)).id, f: {} };
  for (const s of FSLOTS) { const it = g.pick(furniOf(s.id).filter((f) => f.free)); room.f[s.id] = [it.id, g.int(0, fcolorCount(it.pal) - 1)]; }
  return room;
}
export function normalizeRoom(inp, seed = 1) {
  const base = arrivalRoom(seed);
  if (!inp || typeof inp !== 'object') return base;
  const out = { wall: SURF_BY_ID[inp.wall] && SURF_BY_ID[inp.wall].kind === 'wall' ? inp.wall : base.wall, floor: SURF_BY_ID[inp.floor] && SURF_BY_ID[inp.floor].kind === 'floor' ? inp.floor : base.floor, f: {} };
  for (const s of FSLOTS) { const p = inp.f && inp.f[s.id]; out.f[s.id] = validFurni(p) && FURNI_BY_ID[p[0]].slot === s.id ? [p[0], p[1]] : base.f[s.id]; }
  return out;
}
export const furniName = (p) => `${FURNI_BY_ID[p[0]].n}（${fcolorName(FURNI_BY_ID[p[0]].pal, p[1])}）`;

// ------------------------------------------------------------------ ownership: { f: { id: [colours] }, s: [surface ids] }
export function sanitizeInterior(inp) {
  const out = { f: {}, s: [] };
  if (inp && typeof inp === 'object') {
    if (inp.f && typeof inp.f === 'object') for (const id of Object.keys(inp.f)) {
      const it = FURNI_BY_ID[id]; if (!it || !Array.isArray(inp.f[id])) continue;
      const l = [...new Set(inp.f[id].filter((c) => Number.isInteger(c) && c >= 0 && c < fcolorCount(it.pal)))];
      if (l.length) out.f[id] = l;
    }
    if (Array.isArray(inp.s)) out.s = [...new Set(inp.s.filter((id) => SURF_BY_ID[id]))];
  }
  for (const s of [...WALLS, ...FLOORS]) if (s.free && !out.s.includes(s.id)) out.s.push(s.id);
  return out;
}
export const ownsFurni = (own, p) => !!own.f[p[0]] && own.f[p[0]].includes(p[1]);
export const ownsFurniShape = (own, id) => !!own.f[id] && own.f[id].length > 0;
export const ownsSurf = (own, id) => own.s.includes(id);
export function addFurni(own, p) { if (!validFurni(p)) return false; const l = own.f[p[0]] || (own.f[p[0]] = []); if (l.includes(p[1])) return false; l.push(p[1]); return true; }
export function addRoomToOwn(own, room) { for (const k in room.f) addFurni(own, room.f[k]); for (const id of [room.wall, room.floor]) if (!own.s.includes(id)) own.s.push(id); }
export function furniPrice(p, { order = false } = {}) {
  const it = FURNI_BY_ID[p[0]];
  const base = it.price || 400;           // starter shapes cost a little in other colours
  return Math.max(50, Math.round((base * (order ? 1.25 : 1)) / 10) * 10);
}
export function interiorStats(own) {
  let shapes = 0, designs = 0, total = 0;
  for (const it of FURNI) { total += fcolorCount(it.pal); if (ownsFurniShape(own, it.id)) { shapes++; designs += own.f[it.id].length; } }
  return { shapes, shapeTotal: FURNI.length, designs, designTotal: total, surf: own.s.length, surfTotal: WALLS.length + FLOORS.length };
}

// ------------------------------------------------------------------ room taste
const MOOD_AFF = {      // weights on [tempo, social, heat, dream, order]
  natural: [-0.6, 0, 0.1, 0, 0.1], pop: [0.6, 0.6, 0.4, 0.1, -0.3], cute: [-0.1, 0.3, 0.6, 0.5, 0], cool: [0.1, -0.5, -0.8, -0.3, 0.5],
  wa: [-0.5, -0.2, -0.2, -0.3, 0.6], retro: [-0.3, -0.1, 0.2, 0.2, -0.2], rich: [0.2, 0.3, 0.1, 0.4, 0.5], odd: [0.1, -0.1, 0, 0.9, -0.7],
};
export function roomTasteOf(r) {
  const pers = r.pers || [0, 0, 0, 0, 0];
  const g = makeRng(hashStr('room|' + (r.id || '') + '|' + (r.created || 0)));
  const sc = MOODS.map((m) => ({ id: m.id, v: MOOD_AFF[m.id].reduce((a, w, i) => a + w * pers[i], 0) + (g.next() - 0.5) * 1.0 }));
  sc.sort((a, b) => b.v - a.v);
  return { fav: [sc[0].id, sc[1].id], hate: sc[sc.length - 1].id };
}
// how a resident feels about one piece: love / like / ok / meh
export function furniReaction(r, moods, rare = 1) {
  const t = roomTasteOf(r), hits = moods.filter((m) => t.fav.includes(m)).length;
  if (hits >= 2 || (hits === 1 && rare >= 3)) return 'love';
  if (hits === 1) return 'like';
  if (moods.includes(t.hate)) return 'meh';
  return 'ok';
}
export const ROOM_LINES = {
  love: ['へやに入るたびにニヤニヤしちゃう！', 'これ…ここに住んでていいの？ ほんとに？', 'もう一生もようがえしなくていい。うそ、またしたい。', '友だちをよんで、じまんしたい。よぶ友だちは今からつくる。', 'かんぺき。ゆかにほおずりしたい。', 'この家具、名前をつけてもいい？', 'へやがこっちを見てほほえんでる気がする。', '家賃をはらう手にも力が入るよ。'],
  like: ['おっ、いいかんじ。おちつく。', 'うん、こういうの好き。ありがとう！', 'へやの空気がちょっとおいしくなった。', 'ここでゴロゴロする予定がふえたよ。', 'なかなかいいね。写真とっておこう。', 'センスあるね、管理人さん。', 'ちょうどこういうのがほしかった気がしてきた。', 'いいね。くつしたぬいで歩きたい。'],
  ok: ['ふむ、かわったね。', 'うん、家具だね。ちゃんと家具。', 'まあ、すめば都っていうし。', 'わるくないよ。よくもないけど、わるくない。', 'とりあえず角に足をぶつけないようにするね。', 'へえ、そうきたか。', '三日たてばなれると思う。', 'もようがえ、おつかれさま。'],
  meh: ['うーん…{nick}のへやじゃないみたい。', 'これは、だれのしゅみ…？', 'ねるときは目をつぶるから、だいじょうぶ。', 'お客さんが来たら「管理人さんがえらんだ」って言うね。', 'おちつかなくて、すみっこにいる時間がふえそう。', 'いつか好きになれる日が…くるかな。', '家具に罪はないんだけどね。', 'へやの前で三回しんこきゅうしてから入るよ。'],
};

// ------------------------------------------------------------------ interior shop (new stock every day)
export function dailyInterior(key, salt = 0) {
  const g = makeRng(hashStr('interior' + key + ':' + salt));
  const pool = FURNI.filter((f) => !f.free), out = [], used = new Set();
  const w = (it) => [0, 10, 6, 2.2, 0.7][it.rare];
  // one of each of four random slots first, so the shelf is never all lamps
  const slots = FSLOTS.map((s) => s.id).sort(() => g.next() - 0.5);
  const takeFrom = (list) => {
    const l = list.filter((it) => !used.has(it.id)); if (!l.length) return;
    let x = g.next() * l.reduce((a, it) => a + w(it), 0), i = 0;
    while (i < l.length - 1 && (x -= w(l[i])) > 0) i++;
    used.add(l[i].id); out.push([l[i].id, g.int(0, fcolorCount(l[i].pal) - 1)]);
  };
  for (let i = 0; i < 6; i++) takeFrom(pool.filter((it) => it.slot === slots[i]));
  for (let i = 0; i < 3; i++) takeFrom(pool);
  // one starter shape in a random colour, for collectors of colourways
  const st = g.pick(FURNI.filter((f) => f.free)); out.push([st.id, g.int(0, fcolorCount(st.pal) - 1)]);
  const surf = [];
  const sp = [...WALLS, ...FLOORS].filter((s) => !s.free);
  while (surf.length < 4) { const s = g.pick(sp); if (!surf.includes(s.id) && (surf.length % 2 === 0 ? s.kind === 'wall' : s.kind === 'floor')) surf.push(s.id); }
  return { key, furni: out, surf };
}

// ------------------------------------------------------------------ groceries
export const FOOD_CATS = [
  { id: 'meal', n: 'ごはん', fill: 55 }, { id: 'snack', n: 'かるいもの', fill: 30 }, { id: 'sweet', n: 'あまいもの', fill: 24 },
  { id: 'fruit', n: 'くだもの', fill: 20 }, { id: 'veg', n: 'やさい', fill: 18 }, { id: 'drink', n: 'のみもの', fill: 12 }, { id: 'odd', n: 'ちんみ', fill: 16 },
];
export const FOOD_CAT = Object.fromEntries(FOOD_CATS.map((c) => [c.id, c]));
export const STAPLES = ['onigiri', 'toast', 'banana', 'milk'];     // always on the shelf
export function dailyGrocery(key, salt = 0) {
  const g = makeRng(hashStr('grocery' + key + ':' + salt));
  const pool = FOODS.filter((f) => !STAPLES.includes(f.id)).map((f) => f.id).sort(() => g.next() - 0.5);
  const list = pool.slice(0, 12);
  return { key, staples: STAPLES.slice(), list, deal: list[g.int(0, list.length - 1)] };   // one item is 30% off
}
export function foodPrice(id, deal = null) { const f = FOOD_BY_ID[id]; return Math.max(10, Math.round((f.price * (deal === id ? 0.7 : 1)) / 10) * 10); }
export function sanitizePantry(inp) {
  const out = {};
  if (inp && typeof inp === 'object') for (const id of Object.keys(inp)) if (FOOD_BY_ID[id] && Number.isFinite(inp[id]) && inp[id] > 0) out[id] = Math.min(99, Math.floor(inp[id]));
  return out;
}
// a resident's feeling about a food: love (favourite) / like / ok / hate (least favourite)
export function foodReaction(r, id) {
  if (id === r.like) return 'love';
  if (id === r.dislike) return 'hate';
  const f = FOOD_BY_ID[id], fav = FOOD_BY_ID[r.like], bad = FOOD_BY_ID[r.dislike];
  const h = hashStr((r.id || '') + '|food|' + id) % 100;
  if (fav && f.cat === fav.cat) return h < 70 ? 'like' : 'ok';
  if (bad && f.cat === bad.cat && f.cat !== (fav && fav.cat)) return h < 30 ? 'meh' : 'ok';
  return h < 30 ? 'like' : h < 92 ? 'ok' : 'meh';
}
export const FOOD_REACT = {
  love: { ex: 'yum', anim: 'happy', mood: 28, heart: 3, label: 'だいこうぶつ！' },
  like: { ex: 'yum', anim: 'nod', mood: 14, heart: 2, label: 'おいしい' },
  ok: { ex: 'smile', anim: 'nod', mood: 6, heart: 1, label: 'ふつう' },
  meh: { ex: 'think', anim: 'shake', mood: -4, heart: 0, label: 'びみょう…' },
  hate: { ex: 'yuck', anim: 'sad', mood: -18, heart: 0, label: 'にがて…' },
};
export const FOOD_LINES = {
  love: ['{food}だ！！ きょうを記念日にする！', 'これこれ！ {food}があれば何もいらない。うそ、おかわりはいる。', '{food}…！ 夢に出てきたやつと同じだ…！', 'ひとくちごとに拍手したい。', 'ありがとう。{food}のためなら早起きもできる。たぶん。', 'おいしすぎて、今だまってるのは味わってるからだよ。', '{food}を考えた人に手紙を書きたい。', 'からだが{food}でできていく感じがする。'],
  like: ['おいしい！ {food}、いいよね。', 'うん、うまい。ごちそうさま。', '{food}って、たまに食べるとしみるね。', 'おなかもこころも、ちょうどいい。', 'もうひとくち…あ、もうない。', 'ありがとう、元気でたよ。', 'これは「おいしい」の顔になっちゃう。', '{food}、えらい。'],
  ok: ['うん、{food}だね。', 'ふつうにおいしいよ。ふつうに。', 'おなかにはたまった。ありがとう。', 'まあ、こういう味の日もある。', 'いただきました。感想は、あしたまでに考えておく。', '{food}は{food}の味がするね。', 'もぐもぐ。うん。もぐもぐ。', 'たべものをもらえるって、ありがたいね。'],
  meh: ['うーん、{food}かあ…。たべるけど。', 'きらいじゃないけど、すきでもないやつ。', 'ひとくちめで「あ、これか」ってなった。', 'おなかはふくれた。こころは、ふつう。', '{food}とは、ちょっと距離があるんだよね。', 'ありがとう。気持ちがうれしい。気持ちが。', '水でながしこむタイプのやつ。', 'たべおわるのに、いつもの倍かかった。'],
  hate: ['{food}…！？ な、なんのばつゲーム…？', 'うっ…{food}だけは…{food}だけは…。', 'たべたよ。たべたけど、今日のことは忘れない。', '目をつぶって、鼻をつまんで、心を無にした。', '管理人さん、{nick}のこときらいになった…？', '{food}と目が合った。むこうも気まずそうだった。', 'のみこんだあと、とおくを見てしまった。', 'これは修行。そう思うことにする。'],
};
export function lineOf(table, kind, r, vars = {}, salt = 0) {
  const list = table[kind] || table.ok;
  let s = list[(hashStr((r.id || '') + kind) + salt) % list.length];
  s = s.replace(/\{nick\}/g, r.nick || r.name || 'わたし');
  for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
export { clamp };
