// Catalog data: fur colors, foods, items, collection, missions, badges.

// pal: main / sub (stripes, patches) / sub2 / light (chest, muzzle)
export const FUR_COLORS = {
  shiro:    { name: 'しろ',       price: 0,   pattern: 'solid',   pal: ['#fbf8f3', '#efe6dc', '#e6dbcf', '#ffffff'], eye: '#7fb2e0', nose: '#f5a9b8', ear: '#f9c6cf', whisker: '#c9bdb3' },
  cream:    { name: 'クリーム',   price: 0,   pattern: 'solid',   pal: ['#f8e4c4', '#ecc999', '#e2bb87', '#fff5e6'], eye: '#c39a4e', nose: '#f0a0a8', ear: '#f7c1c4', whisker: '#fffaf2' },
  chatora:  { name: 'ちゃとら',   price: 0,   pattern: 'tabby',   pal: ['#f7bd84', '#e89a5d', '#e08a4c', '#fde8cf'], eye: '#b8a03c', nose: '#f19aa0', ear: '#f6bcbc', whisker: '#fff7ee' },
  gray:     { name: 'グレー',     price: 0,   pattern: 'tabby',   pal: ['#bcc3cf', '#9ba4b5', '#8a94a6', '#eef0f4'], eye: '#9cc06a', nose: '#e9a2b1', ear: '#f0bcc6', whisker: '#ffffff' },
  kuro:     { name: 'くろ',       price: 0,   pattern: 'solid',   pal: ['#4d4756', '#3d3846', '#36313f', '#6c6577'], eye: '#e3c955', nose: '#c98793', ear: '#b98490', whisker: '#e8e2ec' },
  mike:     { name: 'みけ',       price: 0,   pattern: 'mike',    pal: ['#fdf9f3', '#f4b47b', '#6f6360', '#ffffff'], eye: '#c9a24a', nose: '#f3a3ae', ear: '#f7c0c8', whisker: '#d5c9bf' },
  hachi:    { name: 'はちわれ',   price: 0,   pattern: 'hachi',   pal: ['#fcf8f3', '#55505c', '#47434e', '#ffffff'], eye: '#a8c46a', nose: '#f2a4b1', ear: '#e6b0bb', whisker: '#e0d8d0' },
  siam:     { name: 'シャム',     price: 0,   pattern: 'siamese', pal: ['#f5e9d8', '#a3887a', '#c4ab9c', '#fffaf2'], eye: '#79b6ea', nose: '#b9857f', ear: '#d6a7a3', whisker: '#fffaf2' },
  sakura:   { name: 'さくら',     price: 300, pattern: 'solid',   pal: ['#f9d1de', '#f2b4c8', '#eca7bd', '#fff0f5'], eye: '#d877a0', nose: '#ef8fae', ear: '#fbb8cc', whisker: '#ffffff' },
  mint:     { name: 'ミント',     price: 300, pattern: 'solid',   pal: ['#cdeee0', '#a9dfc9', '#97d4bb', '#f0fbf6'], eye: '#5fae9a', nose: '#f2a7b6', ear: '#f6c3cc', whisker: '#ffffff' },
  lavender: { name: 'ラベンダー', price: 400, pattern: 'tabby',   pal: ['#dcd2f4', '#c2b2ea', '#b4a2e2', '#f5f1fd'], eye: '#9b7fd6', nose: '#f0a2bf', ear: '#f5c2d6', whisker: '#ffffff' },
  sora:     { name: 'そらいろ',   price: 400, pattern: 'solid',   pal: ['#cfe6f8', '#acd2f1', '#9ac6ec', '#f1f8fe'], eye: '#5f9ad6', nose: '#f2a6b8', ear: '#f6c4cf', whisker: '#ffffff' },
  yume:     { name: 'ゆめかわ',   price: 800, pattern: 'dream',   pal: ['#f9d3e6', '#d9cdf6', '#c8eef0', '#fff4fa'], eye: '#c07ad8', nose: '#f39cc0', ear: '#fcc0da', whisker: '#ffffff' },
  gold:     { name: 'きんいろ',   price: 1200, pattern: 'tabby',  pal: ['#f6dc95', '#ecc463', '#e2b44d', '#fff6d9'], eye: '#d08a3a', nose: '#f2a0a0', ear: '#f6c0b8', whisker: '#fffbe8' },
};
export const STARTER_COLORS = ['shiro', 'cream', 'chatora', 'gray', 'kuro', 'mike', 'hachi', 'siam'];

export const FOODS = [
  { id: 'kari',   name: 'カリカリ',           icon: '🥣', price: 0,  hunger: 22, mood: 2,  desc: 'いつものごはん。何回でもあげられる', bowl: '#d9a066' },
  { id: 'milk',   name: 'ねこミルク',         icon: '🥛', price: 20, hunger: 14, mood: 10, energy: 8, desc: 'あったかくてほっとする', bowl: '#fffaf0' },
  { id: 'fish',   name: 'おさかな',           icon: '🐟', price: 25, hunger: 38, mood: 8,  desc: 'ぴちぴちのおさかな', bowl: '#9fc6e6', treat: true },
  { id: 'sasami', name: 'ささみ',             icon: '🍗', price: 30, hunger: 32, mood: 12, desc: 'やわらかいささみ', bowl: '#f3d7b5', treat: true },
  { id: 'can',    name: 'ねこ缶',             icon: '🥫', price: 45, hunger: 55, mood: 12, desc: 'ごちそうの缶づめ', bowl: '#f0b9a0', treat: true },
  { id: 'stick',  name: 'ぺろぺろスティック', icon: '🍭', price: 40, hunger: 12, mood: 28, desc: 'だいこうぶつ！ハートの目になる', bowl: '#f7a8c4', treat: true, heart: true },
  { id: 'cake',   name: 'おさかなケーキ',     icon: '🎂', price: 90, hunger: 35, mood: 35, fluff: 8, desc: 'とくべつな日のごちそう', bowl: '#fbe3ec', treat: true, heart: true },
];

// slot: head / ribbon / face / neck
export const WEARABLES = [
  { id: 'rb_pink',   slot: 'ribbon', name: 'ピンクのリボン',   price: 80,  color: '#f59ab8' },
  { id: 'rb_blue',   slot: 'ribbon', name: 'みずいろリボン',   price: 80,  color: '#8cc5f0' },
  { id: 'rb_lav',    slot: 'ribbon', name: 'ラベンダーリボン', price: 80,  color: '#b9a3ea' },
  { id: 'rb_dot',    slot: 'ribbon', name: 'みずたまリボン',   price: 140, color: '#f47f8f', dots: true },
  { id: 'nk_red',    slot: 'neck',   name: 'あかい首輪と鈴',   price: 100, color: '#ef6f7f', type: 'bell' },
  { id: 'nk_blue',   slot: 'neck',   name: 'あおい首輪と鈴',   price: 100, color: '#6fa8e8', type: 'bell' },
  { id: 'nk_pearl',  slot: 'neck',   name: 'パールのネックレス', price: 320, color: '#fffaf5', type: 'pearl' },
  { id: 'nk_scarf',  slot: 'neck',   name: 'ふわふわマフラー', price: 180, color: '#f29aa8', type: 'scarf' },
  { id: 'nk_bow',    slot: 'neck',   name: 'ちょうネクタイ',   price: 150, color: '#7a6fd0', type: 'bow' },
  { id: 'hd_beret',  slot: 'head',   name: 'ベレーぼう',       price: 160, color: '#ec8aa0', type: 'beret' },
  { id: 'hd_knit',   slot: 'head',   name: 'ニットぼう',       price: 180, color: '#8fd3bf', type: 'knit' },
  { id: 'hd_straw',  slot: 'head',   name: 'むぎわらぼうし',   price: 200, color: '#f1d28c', type: 'straw' },
  { id: 'hd_flower', slot: 'head',   name: 'はなかんむり',     price: 240, color: '#f7a9c7', type: 'flower' },
  { id: 'hd_witch',  slot: 'head',   name: 'まじょのぼうし',   price: 280, color: '#9b85d8', type: 'witch' },
  { id: 'hd_santa',  slot: 'head',   name: 'サンタぼう',       price: 220, color: '#ee6a78', type: 'santa' },
  { id: 'hd_crown',  slot: 'head',   name: 'おうかん',         price: 600, color: '#f4cf5c', type: 'crown' },
  { id: 'fc_round',  slot: 'face',   name: 'まるメガネ',       price: 150, color: '#8b6f5c', type: 'round' },
  { id: 'fc_heart',  slot: 'face',   name: 'ハートのメガネ',   price: 220, color: '#f27da2', type: 'heart' },
  { id: 'fc_star',   slot: 'face',   name: 'ほしのサングラス', price: 260, color: '#f3c54e', type: 'star' },
];

export const ROOM_ITEMS = [
  { id: 'wall_cream',  kind: 'wall',  name: 'クリームのかべ',     price: 0,   colors: ['#fff6ec', '#fbe9d9'] },
  { id: 'wall_stripe', kind: 'wall',  name: 'ピンクストライプ',   price: 150, colors: ['#fde8ee', '#f9d4df'], pattern: 'stripe' },
  { id: 'wall_dot',    kind: 'wall',  name: 'ミントみずたま',     price: 150, colors: ['#e8f7f0', '#c9ecdc'], pattern: 'dot' },
  { id: 'wall_star',   kind: 'wall',  name: 'ほしぞらラベンダー', price: 220, colors: ['#ece6fb', '#d7ccf4'], pattern: 'star' },
  { id: 'wall_heart',  kind: 'wall',  name: 'ハートのかべ',       price: 220, colors: ['#fff0f4', '#fbd0dc'], pattern: 'heart' },
  { id: 'wall_cloud',  kind: 'wall',  name: 'くものかべ',         price: 260, colors: ['#e5f2fc', '#ffffff'], pattern: 'cloud' },
  { id: 'floor_wood',  kind: 'floor', name: 'あかるいフローリング', price: 0, colors: ['#f1d9bd', '#e6c7a4'], pattern: 'wood' },
  { id: 'floor_dark',  kind: 'floor', name: 'こげちゃフローリング', price: 150, colors: ['#c9a283', '#b88f70'], pattern: 'wood' },
  { id: 'floor_check', kind: 'floor', name: 'チェックのタイル',   price: 180, colors: ['#fbeff3', '#f2d6e0'], pattern: 'check' },
  { id: 'floor_fluffy',kind: 'floor', name: 'もこもこカーペット', price: 220, colors: ['#e9e4f7', '#dcd4f1'], pattern: 'fluffy' },
  { id: 'rug_none',    kind: 'rug',   name: 'ラグなし',           price: 0 },
  { id: 'rug_pink',    kind: 'rug',   name: 'まるいピンクのラグ', price: 120, colors: ['#f8c3d3', '#fbdbe5'] },
  { id: 'rug_mint',    kind: 'rug',   name: 'ミントのラグ',       price: 120, colors: ['#bfe8d7', '#daf3e8'] },
  { id: 'rug_rainbow', kind: 'rug',   name: 'にじいろラグ',       price: 280, colors: ['#f8c3d3', '#fde3b0', '#c8ecd9', '#c7dcf6', '#dccff3'] },
  { id: 'fur_plant',   kind: 'furniture', name: 'かんようしょくぶつ', price: 120 },
  { id: 'fur_lamp',    kind: 'furniture', name: 'ころんとランプ',     price: 180 },
  { id: 'fur_frame',   kind: 'furniture', name: 'おさかなのえ',       price: 100 },
  { id: 'fur_shelf',   kind: 'furniture', name: 'ちいさなほんだな',   price: 200 },
  { id: 'fur_tower',   kind: 'furniture', name: 'キャットタワー',     price: 350 },
  { id: 'fur_cushion', kind: 'furniture', name: 'ふかふかクッション', price: 140 },
];

export const COLLECTION = [
  { id: 'stone',    name: 'きれいな石',       icon: '🪨', rarity: 1, desc: 'つるつるでひんやり。' },
  { id: 'feather',  name: 'とりのはね',       icon: '🪶', rarity: 1, desc: 'ふわっとかるい、しろいはね。' },
  { id: 'foxtail',  name: 'ねこじゃらし',     icon: '🌾', rarity: 1, desc: 'みちばたでゆれていた。' },
  { id: 'yarn',     name: 'けいとだま',       icon: '🧶', rarity: 1, desc: 'ころころころがしたくなる。' },
  { id: 'button',   name: 'おとしたボタン',   icon: '🔘', rarity: 1, desc: 'だれのボタンかな？' },
  { id: 'bone',     name: 'さかなのほね',     icon: '🦴', rarity: 1, desc: 'きれいにたべたあと。' },
  { id: 'candy',    name: 'あめだま',         icon: '🍬', rarity: 1, desc: 'あまいにおいがする。' },
  { id: 'leaf',     name: 'はっぱのふね',     icon: '🍃', rarity: 1, desc: 'みずたまりにうかんでいた。' },
  { id: 'ribbon',   name: 'まいごのリボン',   icon: '🎀', rarity: 1, desc: 'かぜにのってとんできた。' },
  { id: 'clover',   name: 'よつばのクローバー', icon: '🍀', rarity: 2, desc: 'みつけるといいことがあるらしい。' },
  { id: 'marble',   name: 'ビーだま',         icon: '🔮', rarity: 2, desc: 'なかにちいさなうちゅうがある。' },
  { id: 'coin',     name: 'ふるいコイン',     icon: '🪙', rarity: 2, desc: 'ずっとむかしのコイン。' },
  { id: 'letter',   name: 'だれかのおてがみ', icon: '💌', rarity: 2, desc: 'よまないでとっておこう。' },
  { id: 'key',      name: 'ふしぎなかぎ',     icon: '🗝️', rarity: 3, desc: 'どこのとびらのかぎだろう。' },
  { id: 'map',      name: 'たからのちず',     icon: '🗺️', rarity: 3, desc: 'ばつじるしがかいてある！' },
  { id: 'crown',    name: 'ちいさなおうかん', icon: '👑', rarity: 3, desc: 'ねこのおうさまのおとしもの？' },
  { id: 'sakura',   name: 'さくらのはなびら', icon: '🌸', rarity: 1, season: 'spring', desc: 'はるだけのたからもの。' },
  { id: 'ladybug',  name: 'てんとうむしのおともだち', icon: '🐞', rarity: 2, season: 'spring', desc: 'すぐにとんでいった。' },
  { id: 'shell',    name: 'かいがら',         icon: '🐚', rarity: 2, season: 'summer', desc: 'うみのおとがきこえる。' },
  { id: 'sunflower',name: 'ひまわりのたね',   icon: '🌻', rarity: 1, season: 'summer', desc: 'なつのおひさまのにおい。' },
  { id: 'chime',    name: 'ふうりん',         icon: '🎐', rarity: 3, season: 'summer', desc: 'ちりんとすずしいおと。' },
  { id: 'firefly',  name: 'ほたるのひかり',   icon: '✨', rarity: 2, season: 'summer', night: true, desc: 'なつのよるだけ、ふわふわひかる。' },
  { id: 'acorn',    name: 'どんぐり',         icon: '🌰', rarity: 1, season: 'autumn', desc: 'ぼうしつき！' },
  { id: 'maple',    name: 'もみじ',           icon: '🍁', rarity: 1, season: 'autumn', desc: 'まっかにそまったはっぱ。' },
  { id: 'mushroom', name: 'もりのきのこ',     icon: '🍄', rarity: 2, season: 'autumn', desc: 'たべちゃだめ。' },
  { id: 'snow',     name: 'ゆきのけっしょう', icon: '❄️', rarity: 1, season: 'winter', desc: 'てのひらでとけないふしぎなゆき。' },
  { id: 'mitten',   name: 'かたっぽのてぶくろ', icon: '🧤', rarity: 2, season: 'winter', desc: 'ぬくぬく。' },
  { id: 'bell',     name: 'ちいさなベル',     icon: '🔔', rarity: 2, season: 'winter', desc: 'しゃんしゃん、ふゆのおと。' },
  { id: 'star',     name: 'ほしのかけら',     icon: '⭐', rarity: 2, night: true, desc: 'よるのみちにおちていた。' },
  { id: 'moon',     name: 'つきのしずく',     icon: '🌙', rarity: 3, night: true, desc: 'まんげつのよるにひかるしずく。' },
];
export const RARITY = { 1: { name: 'ふつう', stars: '★' }, 2: { name: 'レア', stars: '★★' }, 3: { name: 'げきレア', stars: '★★★' } };
export const SEASON_NAME = { spring: 'はる', summer: 'なつ', autumn: 'あき', winter: 'ふゆ' };

export const WALKS = [
  { id: 'short', name: 'ちょっとそこまで', min: 3,   finds: [1, 1], weights: [85, 14, 1],  coins: [5, 15],   energy: 8,  mood: 10, hunger: 6,  xp: 4 },
  { id: 'mid',   name: 'こうえんまで',     min: 20,  finds: [2, 2], weights: [62, 32, 6],  coins: [20, 40],  energy: 18, mood: 22, hunger: 12, xp: 10 },
  { id: 'long',  name: 'とおくのもりまで', min: 120, finds: [3, 4], weights: [42, 42, 16], coins: [60, 100], energy: 30, mood: 35, hunger: 22, xp: 24 },
];

export const MISSION_POOL = [
  { id: 'feed2',   text: 'ごはんを2回あげる',            key: 'feed',      goal: 2,  reward: 30 },
  { id: 'pet30',   text: '30びょう なでなでする',        key: 'petSec',    goal: 30, reward: 30 },
  { id: 'brush40', text: 'ブラシを40かいかける',          key: 'brush',     goal: 40, reward: 30 },
  { id: 'game1',   text: 'ミニゲームで1回あそぶ',        key: 'game',      goal: 1,  reward: 30 },
  { id: 'walk1',   text: 'おさんぽにいく',               key: 'walk',      goal: 1,  reward: 30 },
  { id: 'chat3',   text: '3回おしゃべりする',             key: 'chat',      goal: 3,  reward: 30 },
  { id: 'tap5',    text: 'ねこを5回タップする',           key: 'tap',       goal: 5,  reward: 20 },
  { id: 'sleep1',  text: 'ねんねさせる',                 key: 'sleep',     goal: 1,  reward: 20 },
  { id: 'event1',  text: 'ふしぎなできごとを1回みつける', key: 'event',     goal: 1,  reward: 40 },
  { id: 'treat1',  text: 'おやつやごちそうをあげる',      key: 'treat',     goal: 1,  reward: 30 },
  { id: 'score50', text: 'ミニゲームで合計50てんとる',    key: 'gameScore', goal: 50, reward: 40 },
];
export const MISSION_ALL_BONUS = 60;
export const LOGIN_BONUS = [30, 40, 50, 60, 80, 100, 150];

// cond(s): s = state; returns true when earned
export const BADGES = [
  { id: 'first_feed', icon: '🍚', name: 'はじめてのごはん',   desc: 'はじめてごはんをあげた',    cond: (s) => s.counters.feed >= 1 },
  { id: 'feed_100',   icon: '🍱', name: 'ごはんマスター',     desc: 'ごはんを100回あげた',      cond: (s) => s.counters.feed >= 100 },
  { id: 'pet_600',    icon: '🫶', name: 'なでなで名人',       desc: 'あわせて10分なでた',        cond: (s) => s.counters.petSec >= 600 },
  { id: 'brush_1k',   icon: '🪮', name: 'ブラッシング職人',   desc: 'ブラシを1000回かけた',      cond: (s) => s.counters.brush >= 1000 },
  { id: 'walk_1',     icon: '👣', name: 'はじめてのおさんぽ', desc: 'おさんぽにいった',          cond: (s) => s.counters.walk >= 1 },
  { id: 'walk_30',    icon: '🗺️', name: 'おさんぽたつじん',   desc: 'おさんぽに30回いった',      cond: (s) => s.counters.walk >= 30 },
  { id: 'streak_3',   icon: '📅', name: '3にちれんぞく',      desc: '3日つづけてあいにきた',      cond: (s) => s.streak.best >= 3 },
  { id: 'streak_7',   icon: '🗓️', name: '1しゅうかんれんぞく', desc: '7日つづけてあいにきた',     cond: (s) => s.streak.best >= 7 },
  { id: 'streak_30',  icon: '🏆', name: '1かげつれんぞく',    desc: '30日つづけてあいにきた',     cond: (s) => s.streak.best >= 30 },
  { id: 'lv5',        icon: '💗', name: 'なかよしLv5',        desc: 'なかよしLvが5になった',      cond: (s) => s.levelCache >= 5 },
  { id: 'lv10',       icon: '💞', name: 'なかよしLv10',       desc: 'なかよしLvが10になった',     cond: (s) => s.levelCache >= 10 },
  { id: 'lv20',       icon: '👑', name: 'もふもふマスター',   desc: 'なかよしLvが20になった',     cond: (s) => s.levelCache >= 20 },
  { id: 'dex_10',     icon: '📖', name: 'コレクター',         desc: 'ずかんを10しゅるいうめた',   cond: (s) => Object.keys(s.collection).length >= 10 },
  { id: 'dex_all',    icon: '🌈', name: 'ずかんコンプリート', desc: 'ずかんをぜんぶうめた',       cond: (s) => Object.keys(s.collection).length >= COLLECTION.length },
  { id: 'game_10',    icon: '🎮', name: 'あそびじょうず',     desc: 'ミニゲームを10回あそんだ',   cond: (s) => s.counters.game >= 10 },
  { id: 'chat_10',    icon: '💬', name: 'おしゃべりなかま',   desc: '10回おしゃべりした',        cond: (s) => s.counters.chat >= 10 },
  { id: 'chat_100',   icon: '🗨️', name: 'しんゆう',           desc: '100回おしゃべりした',       cond: (s) => s.counters.chat >= 100 },
  { id: 'night_owl',  icon: '🦉', name: 'よふかし',           desc: 'よなか（0〜4時）にあいにきた', cond: (s) => s.flags.nightOwl },
  { id: 'early_bird', icon: '🐓', name: 'はやおき',           desc: 'あさ5〜7時にあいにきた',     cond: (s) => s.flags.earlyBird },
  { id: 'fashion',    icon: '👗', name: 'おしゃれさん',       desc: 'きせかえを3つ同時につけた',  cond: (s) => Object.values(s.equip).filter(Boolean).length >= 3 },
  { id: 'rich',       icon: '💰', name: 'おかねもち',         desc: 'コインを1000まいためた',     cond: (s) => s.coins >= 1000 },
  { id: 'event_10',   icon: '🦋', name: 'ふしぎはっけん',     desc: 'ふしぎなできごとに10回であった', cond: (s) => s.counters.event >= 10 },
];
