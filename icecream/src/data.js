// ---------------------------------------------------------------------------
// Item tables. Everything in the game (unlock shop, orders, names, counting)
// is driven from these arrays, so adding a row adds real content.
// ---------------------------------------------------------------------------

// Base flavors. c = main color, c2 = accent color (specks / streaks),
// look: optional special rendering ('stripe' toothpaste, 'string' natto, 'ghost' = 無, 'speck', 'noodle', 'rainbow')
// cost 0 = owned from the start. price = yen per scoop.
export const BASES = [
  { id: 'vanilla', name: 'バニラ', short: 'バニ', c: 0xfff1cf, c2: 0xf3dca0, cost: 0, price: 120 },
  { id: 'choco', name: 'チョコレート', short: 'チョコ', c: 0x6e4226, c2: 0x4a2a16, cost: 0, price: 130 },
  { id: 'strawberry', name: 'いちご', short: 'いち', c: 0xff9fb8, c2: 0xe8527a, cost: 0, price: 130, look: 'speck' },
  { id: 'matcha', name: 'まっちゃ', short: 'まっ', c: 0xa3c26b, c2: 0x6f9440, cost: 0, price: 140 },
  { id: 'milk', name: 'ミルク', short: 'ミル', c: 0xfbfbf4, c2: 0xe9eef2, cost: 0, price: 120 },
  { id: 'mint', name: 'ミント', short: 'ミン', c: 0xa4ead4, c2: 0x6fd0b4, cost: 150, price: 140 },
  { id: 'caramel', name: 'キャラメル', short: 'キャラ', c: 0xdba25a, c2: 0xb27530, cost: 200, price: 150 },
  { id: 'blueberry', name: 'ブルーベリー', short: 'ブル', c: 0x9480cf, c2: 0x5b3fa0, cost: 250, price: 150, look: 'speck' },
  { id: 'mango', name: 'マンゴー', short: 'マン', c: 0xffc04a, c2: 0xff9a1f, cost: 300, price: 160 },
  { id: 'lemon', name: 'レモン', short: 'レモ', c: 0xfff27a, c2: 0xf0d530, cost: 300, price: 150 },
  { id: 'melon', name: 'メロン', short: 'メロ', c: 0xbdec8c, c2: 0x8fd060, cost: 350, price: 160 },
  { id: 'peach', name: 'もも', short: 'もも', c: 0xffccc2, c2: 0xff9f9a, cost: 350, price: 160 },
  { id: 'grape', name: 'ぶどう', short: 'ぶど', c: 0xa873c4, c2: 0x74409a, cost: 400, price: 160 },
  { id: 'soda', name: 'ソーダ', short: 'ソダ', c: 0x92dcf6, c2: 0xdff6ff, cost: 400, price: 150 },
  { id: 'coffee', name: 'コーヒー', short: 'コヒ', c: 0xa77d5c, c2: 0x6f4a30, cost: 450, price: 160 },
  { id: 'cheese', name: 'チーズケーキ', short: 'チズ', c: 0xffe9a6, c2: 0xf2c96a, cost: 500, price: 170 },
  { id: 'orange', name: 'オレンジ', short: 'オレ', c: 0xffae57, c2: 0xff8a1f, cost: 500, price: 160 },
  { id: 'sesame', name: '黒ごま', short: 'ごま', c: 0x8d8b8e, c2: 0x3c3a3d, cost: 550, price: 170, look: 'speck' },
  { id: 'sakura', name: 'さくら', short: 'さく', c: 0xffd3e4, c2: 0xf59ac0, cost: 600, price: 180, look: 'speck' },
  { id: 'pistachio', name: 'ピスタチオ', short: 'ピス', c: 0xc7da9a, c2: 0x93ad5e, cost: 700, price: 190 },
  { id: 'kinako', name: 'きなこ', short: 'きな', c: 0xe4c98b, c2: 0xc3a058, cost: 700, price: 170 },
  { id: 'suika', name: 'すいか', short: 'すい', c: 0xff7381, c2: 0x2b2b2b, cost: 800, price: 180, look: 'speck' },
  { id: 'azuki', name: 'あずき', short: 'あず', c: 0xa5626e, c2: 0x6e3340, cost: 800, price: 180, look: 'speck' },
  { id: 'wataame', name: 'わたあめ', short: 'わた', c: 0xf8b8e8, c2: 0xa9e0ff, cost: 1000, price: 200, look: 'rainbow' },
  // ---- ネタ ----
  { id: 'wasabi', name: 'わさび', short: 'わさ', c: 0xacca6a, c2: 0x7ea23a, cost: 300, price: 90, neta: 1 },
  { id: 'shoyu', name: 'しょうゆ', short: 'しょゆ', c: 0x5d3a20, c2: 0x2e1a0c, cost: 300, price: 90, neta: 1 },
  { id: 'natto', name: '納豆', short: 'なっ', c: 0xc9a468, c2: 0x8f6a35, cost: 450, price: 100, neta: 1, look: 'string' },
  { id: 'yakisoba', name: '焼きそば', short: 'やき', c: 0xb47c3c, c2: 0xe8482f, cost: 500, price: 110, neta: 1, look: 'noodle' },
  { id: 'hamigaki', name: '歯みがき粉', short: 'はみ', c: 0xf4ffff, c2: 0x35cfc4, cost: 600, price: 80, neta: 1, look: 'stripe' },
  { id: 'curry', name: 'カレー', short: 'カレ', c: 0xd8a322, c2: 0x9c5a12, cost: 600, price: 120, neta: 1, look: 'speck' },
  { id: 'ikasumi', name: 'いかすみ', short: 'いか', c: 0x2c2c36, c2: 0x0c0c12, cost: 700, price: 120, neta: 1 },
  { id: 'gyoza', name: 'ぎょうざ', short: 'ぎょ', c: 0xefe3b8, c2: 0x6fa84a, cost: 700, price: 110, neta: 1, look: 'speck' },
  { id: 'konnyaku', name: 'こんにゃく', short: 'こん', c: 0x9c978e, c2: 0x3d3b38, cost: 800, price: 70, neta: 1, look: 'speck' },
  { id: 'concrete', name: 'コンクリート', short: 'コン', c: 0xb9b9b4, c2: 0x8a8a86, cost: 900, price: 60, neta: 1, look: 'speck' },
  { id: 'jikka', name: '実家', short: 'じっ', c: 0xc9b89c, c2: 0x9d8463, cost: 1200, price: 150, neta: 1 },
  { id: 'mu', name: '無', short: '無', c: 0xeaf6ff, c2: 0xffffff, cost: 1500, price: 0, neta: 1, look: 'ghost' },
];

// Mix-ins folded into a scoop on the cold plate. mat = sound material
export const MIXINS = [
  { id: 'chocochip', name: 'チョコチップ', pre: 'チップ', c: 0x3d2414, cost: 0, mat: 'chip' },
  { id: 'cookie', name: 'クッキー', pre: 'ざくざく', c: 0x3a2a22, c2: 0xf4efe2, cost: 0, mat: 'crumb' },
  { id: 'popcandy', name: 'はじけるキャンディ', pre: 'ぱちぱち', c: 0xff5fa2, c2: 0x5fd4ff, cost: 250, mat: 'pop' },
  { id: 'almond', name: 'アーモンド', pre: 'カリカリ', c: 0xc9965a, cost: 250, mat: 'nut' },
  { id: 'marshmallow', name: 'マシュマロ', pre: 'ふわふわ', c: 0xfffafa, c2: 0xffd6e6, cost: 300, mat: 'soft' },
  { id: 'ichigobits', name: 'いちご果肉', pre: 'ごろごろ', c: 0xe63d5c, cost: 300, mat: 'wet' },
  { id: 'brownie', name: 'ブラウニー', pre: 'ずっしり', c: 0x4a2c1a, cost: 400, mat: 'crumb' },
  { id: 'mochi', name: '白玉もち', pre: 'もちもち', c: 0xfdfdf8, cost: 400, mat: 'soft' },
  { id: 'cornflake', name: 'コーンフレーク', pre: 'サクサク', c: 0xf0b545, cost: 450, mat: 'crisp' },
  { id: 'gummy', name: 'グミ', pre: 'ぷにぷに', c: 0x6fe06a, c2: 0xff6f6f, cost: 500, mat: 'soft' },
  // ---- ネタ ----
  { id: 'negi', name: 'きざみねぎ', pre: 'ねぎだく', c: 0x7fc65a, c2: 0xf4ffe6, cost: 350, mat: 'crisp', neta: 1 },
  { id: 'tenkasu', name: '天かす', pre: 'たぬき', c: 0xf0cf7a, cost: 350, mat: 'crisp', neta: 1 },
  { id: 'wagomu', name: '輪ゴム', pre: 'びよんびよん', c: 0xd9a05a, cost: 600, mat: 'rubber', neta: 1 },
  { id: 'jari', name: 'じゃり', pre: 'じゃりじゃり', c: 0x9a9a98, c2: 0x6d6d6b, cost: 700, mat: 'stone', neta: 1 },
];

// Ribbon sauces twisted through a scoop
export const RIBBONS = [
  { id: 'r_choco', name: 'チョコ', c: 0x4a2814, cost: 0 },
  { id: 'r_caramel', name: 'キャラメル', c: 0xc8802a, cost: 0 },
  { id: 'r_ichigo', name: 'いちご', c: 0xe2365e, cost: 200 },
  { id: 'r_blueberry', name: 'ブルーベリー', c: 0x4b2f9a, cost: 250 },
  { id: 'r_milk', name: 'れんにゅう', c: 0xfffdf0, cost: 250 },
  { id: 'r_matcha', name: 'まっちゃ', c: 0x587d2a, cost: 300 },
  { id: 'r_honey', name: 'はちみつ', c: 0xf2b21c, cost: 300 },
  { id: 'r_kuromitsu', name: '黒みつ', c: 0x2a1a12, cost: 400 },
  // ---- ネタ ----
  { id: 'r_mayo', name: 'マヨネーズ', c: 0xfdf3b8, cost: 400, neta: 1 },
  { id: 'r_ketchup', name: 'ケチャップ', c: 0xd9281c, cost: 400, neta: 1 },
  { id: 'r_sauce', name: 'とんかつソース', c: 0x3a1e10, cost: 500, neta: 1 },
];

// Vessels. kind: 'cone' (pointed, held in a stand) | 'cup' (sits flat). mat = landing sound material
export const VESSELS = [
  { id: 'cone', name: 'コーン', kind: 'cone', mat: 'cone', cost: 0, price: 30 },
  { id: 'cup', name: 'カップ', kind: 'cup', mat: 'paper', cost: 0, price: 20 },
  { id: 'waffle', name: 'ワッフルコーン', kind: 'cone', mat: 'waffle', cost: 300, price: 60 },
  { id: 'chococone', name: 'チョコがけコーン', kind: 'cone', mat: 'waffle', cost: 500, price: 80 },
  { id: 'ichigocone', name: 'いちごコーン', kind: 'cone', mat: 'cone', cost: 500, price: 70 },
  { id: 'glass', name: 'ガラスのうつわ', kind: 'cup', mat: 'glass', cost: 700, price: 100 },
  // ---- ネタ ----
  { id: 'yunomi', name: '湯のみ', kind: 'cup', mat: 'ceramic', cost: 400, price: 50, neta: 1 },
  { id: 'chikuwa', name: 'ちくわ', kind: 'cone', mat: 'squish', cost: 600, price: 40, neta: 1 },
  { id: 'uekibachi', name: '植木ばち', kind: 'cup', mat: 'pot', cost: 800, price: 50, neta: 1 },
];

// Toppings. kind decides the gesture:
//  sprinkle: shake over the ice (many tiny pieces)   place: drag & set on the surface
//  stick: drag & stab in                            pour: hold bottle and drizzle
// w = weight (too much weight topples the stack). mat = sound material
export const TOPPINGS = [
  { id: 'colorspray', name: 'カラースプレー', kind: 'sprinkle', c: 0xff7fb0, cost: 0, price: 20, w: 0.02, mat: 'sugar' },
  { id: 'chocospray', name: 'チョコスプレー', kind: 'sprinkle', c: 0x4a2a18, cost: 150, price: 20, w: 0.02, mat: 'sugar' },
  { id: 'nuts', name: 'くだきナッツ', kind: 'sprinkle', c: 0xd2a56a, cost: 250, price: 30, w: 0.03, mat: 'nut' },
  { id: 'hoshi', name: 'おほしさまシュガー', kind: 'sprinkle', c: 0xffe45c, cost: 350, price: 30, w: 0.02, mat: 'sugar' },
  { id: 'kinakoko', name: 'きなこ', kind: 'sprinkle', c: 0xdcbb72, cost: 400, price: 20, w: 0.01, mat: 'powder' },
  { id: 'aonori', name: '青のり', kind: 'sprinkle', c: 0x3f7a2c, cost: 300, price: 10, w: 0.01, mat: 'powder', neta: 1 },
  { id: 'katsuo', name: 'かつおぶし', kind: 'sprinkle', c: 0xd9a77a, cost: 400, price: 10, w: 0.01, mat: 'flake', neta: 1 },

  { id: 'cherry', name: 'さくらんぼ', kind: 'place', cost: 0, price: 40, w: 0.25, mat: 'soft' },
  { id: 'ichigo', name: 'いちご', kind: 'place', cost: 200, price: 50, w: 0.3, mat: 'soft' },
  { id: 'cookie', name: 'クッキー', kind: 'place', cost: 200, price: 40, w: 0.3, mat: 'hard' },
  { id: 'marshmallow', name: 'マシュマロ', kind: 'place', cost: 250, price: 30, w: 0.15, mat: 'soft' },
  { id: 'whip', name: 'ホイップ', kind: 'place', cost: 300, price: 40, w: 0.2, mat: 'cream' },
  { id: 'macaron', name: 'マカロン', kind: 'place', cost: 500, price: 70, w: 0.3, mat: 'hard' },
  { id: 'mintleaf', name: 'ミントの葉', kind: 'place', cost: 300, price: 20, w: 0.05, mat: 'leaf' },
  { id: 'medamayaki', name: '目玉焼き', kind: 'place', cost: 400, price: 30, w: 0.5, mat: 'wet', neta: 1 },
  { id: 'takuan', name: 'たくあん', kind: 'place', cost: 350, price: 20, w: 0.3, mat: 'crunch', neta: 1 },
  { id: 'ireba', name: '入れ歯', kind: 'place', cost: 600, price: 10, w: 0.5, mat: 'teeth', neta: 1 },
  { id: 'ojisan', name: '小さいおじさん', kind: 'place', cost: 900, price: 0, w: 0.6, mat: 'ojisan', neta: 1 },
  { id: 'umeboshi', name: '梅干し', kind: 'place', cost: 350, price: 20, w: 0.2, mat: 'wet', neta: 1 },
  { id: 'ebifry', name: 'エビフライ', kind: 'place', cost: 500, price: 40, w: 0.5, mat: 'crunch', neta: 1 },

  { id: 'wafer', name: 'ウエハース', kind: 'stick', cost: 0, price: 30, w: 0.2, mat: 'crisp' },
  { id: 'chocobou', name: 'チョコ棒', kind: 'stick', cost: 200, price: 30, w: 0.15, mat: 'crisp' },
  { id: 'hata', name: 'はた', kind: 'stick', cost: 250, price: 20, w: 0.05, mat: 'pick' },
  { id: 'kasa', name: 'かさ', kind: 'stick', cost: 350, price: 30, w: 0.1, mat: 'pick' },
  { id: 'candle', name: 'ろうそく', kind: 'stick', cost: 400, price: 30, w: 0.1, mat: 'pick' },
  { id: 'neji', name: 'ネジ', kind: 'stick', cost: 450, price: 5, w: 0.6, mat: 'metal', neta: 1 },
  { id: 'naganegi', name: '長ねぎ', kind: 'stick', cost: 400, price: 20, w: 0.5, mat: 'crunch', neta: 1 },
  { id: 'waribashi', name: 'わりばし', kind: 'stick', cost: 300, price: 5, w: 0.2, mat: 'wood', neta: 1 },

  { id: 's_choco', name: 'チョコソース', kind: 'pour', c: 0x3f2110, cost: 0, price: 30, w: 0.03, mat: 'sauce' },
  { id: 's_caramel', name: 'キャラメルソース', kind: 'pour', c: 0xc67c22, cost: 200, price: 30, w: 0.03, mat: 'sauce' },
  { id: 's_ichigo', name: 'いちごソース', kind: 'pour', c: 0xe02f5a, cost: 250, price: 30, w: 0.03, mat: 'sauce' },
  { id: 's_renyu', name: 'れんにゅう', kind: 'pour', c: 0xfffbe8, cost: 300, price: 30, w: 0.03, mat: 'sauce' },
  { id: 's_shoyu', name: 'しょうゆ', kind: 'pour', c: 0x2a1408, cost: 300, price: 5, w: 0.03, mat: 'thin', neta: 1 },
  { id: 's_mayo', name: 'マヨネーズ', kind: 'pour', c: 0xfbf0b0, cost: 350, price: 10, w: 0.03, mat: 'mayo', neta: 1 },
];

// Machines / equipment unlocked with money
export const MACHINES = [
  { id: 'plate', name: 'コールドプレート', cost: 250, desc: 'アイスを2種類まぜて、具材とリボンをねりこめる台。' },
  { id: 'triple', name: '三段スタンド', cost: 400, desc: '三段がさねに耐える、じょうぶなスタンド。' },
  { id: 'twist', name: 'ツイストレバー', cost: 500, desc: 'ソフトクリームを2色ミックスで出せるまんなかのレバー。' },
  { id: 'turbo', name: 'ターボ（奥のアレ用）', cost: 1500, desc: '奥のマシンの いきおい が増す。何の？ とは聞かないこと。' },
];

// NOTE: 'cookie' and 'marshmallow' exist both as mix-in and topping, so mix-ins get their own map.
export const byId = {};
export const mixinById = {};
for (const o of MIXINS) mixinById[o.id] = o;
for (const arr of [BASES, RIBBONS, VESSELS, TOPPINGS, MACHINES]) for (const o of arr) byId[o.id] = o;
BASES.forEach((o, i) => (o.idx = i));
MIXINS.forEach((o, i) => (o.idx = i));
TOPPINGS.forEach((o, i) => (o.idx = i));

export const MAX_PIECES = 3;
export const MAX_MIXINS = 2;

// ---------------------------------------------------------------------------
// Result identity (what the picture book records):
//   vessel + ordered pieces (1..3) + set of topping kinds
//   piece = scoop(recipe) | soft(a[,b]) | poop(normal|gold)
//   recipe = base A [, base B, ratio(3), mix(2)] + up to 2 mix-ins + optional ribbon
// ---------------------------------------------------------------------------
export function canonRecipe(r) {
  let a = r.a, b = r.b || null, ratio = r.ratio == null ? 1 : r.ratio, mix = r.mix ? 1 : 0;
  if (b && b === a) b = null;
  if (b && byId[b].idx < byId[a].idx) { const t = a; a = b; b = t; ratio = 2 - ratio; }
  if (!b) { ratio = 1; mix = 0; }
  const mixins = (r.mixins || []).filter((x) => mixinById[x]).slice(0, MAX_MIXINS).sort((x, y) => mixinById[x].idx - mixinById[y].idx);
  return { a, b, ratio, mix, mixins, ribbon: r.ribbon || null };
}
export function pieceKey(p) {
  if (p.type === 'poop') return p.gold ? 'P!' : 'P';
  if (p.type === 'soft') {
    if (p.b && p.b !== p.a) { const s = [p.a, p.b].sort((x, y) => byId[x].idx - byId[y].idx); return 'S:' + s[0] + '+' + s[1]; }
    return 'S:' + p.a;
  }
  const r = canonRecipe(p);
  return 'I:' + r.a + (r.b ? '+' + r.b + '/' + r.ratio + (r.mix ? 'b' : 'm') : '') + (r.mixins.length ? '[' + r.mixins.join(',') + ']' : '') + (r.ribbon ? '~' + r.ribbon : '');
}
export function resultKey(res) {
  const tops = Object.keys(res.toppings || {}).filter((k) => res.toppings[k] > 0).sort((x, y) => byId[x].idx - byId[y].idx);
  return res.vessel + '|' + res.pieces.map(pieceKey).join('>') + '|' + tops.join(',');
}

// Exact number of distinct results, computed from the tables above.
export function countCombos() {
  const B = typeof BigInt === 'function' ? BigInt : null;
  const n = BASES.length, m = MIXINS.length, r = RIBBONS.length, v = VESSELS.length, t = TOPPINGS.length;
  const pairs = (n * (n - 1)) / 2;
  const baseVariants = n + pairs * 3 * 2;                      // single, or pair x ratio(3) x mix degree(2)
  const mixinSets = 1 + m + (m * (m - 1)) / 2;                 // 0, 1 or 2 mix-ins
  const scoopVariants = baseVariants * mixinSets * (r + 1);    // x ribbon (or none)
  const softVariants = n + pairs;                              // single / two-color twist
  const poopVariants = 2;                                      // ふつう / 金
  const piece = scoopVariants + softVariants + poopVariants;
  const parts = { bases: n, mixins: m, ribbons: r, vessels: v, toppings: t, scoopVariants, softVariants, poopVariants, piece };
  if (B) {
    const P = B(piece);
    const stacks = P + P * P + P * P * P;
    const total = stacks * B(v) * (B(1) << B(t));
    return { total, text: total.toString(), parts };
  }
  const total = (piece + piece * piece + piece * piece * piece) * v * Math.pow(2, t);
  return { total, text: Math.round(total).toLocaleString('fullwide', { useGrouping: false }), parts };
}

// 1234567890123 -> "1兆2345億6789万123" style (keeps the top `keep` units)
const UNITS = ['', '万', '億', '兆', '京', '垓', 'じょ', '穣', '溝', '澗', '正', '載', '極'];
export function jpBig(text, keep = 3) {
  const digits = String(text).replace(/\D/g, '');
  const groups = [];
  for (let i = digits.length; i > 0; i -= 4) groups.unshift(digits.slice(Math.max(0, i - 4), i));
  const out = [];
  for (let i = 0; i < groups.length && out.length < keep; i++) {
    const val = parseInt(groups[i], 10), u = UNITS[groups.length - 1 - i];
    if (u === undefined) return digits;
    if (val) out.push(val.toLocaleString('en-US').replace(/,/g, '') + u);
  }
  return out.join('') || '0';
}
export function commaBig(text) { return String(text).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
