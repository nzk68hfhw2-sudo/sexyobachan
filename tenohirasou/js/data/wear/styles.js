// Vocabulary shared by all wardrobe data: categories, styles, seasons, rarity, patterns.

// slot = where the item goes on a resident; acc can hold two
export const CATS = [
  { id: 'top', n: 'トップス', slot: 'top' },
  { id: 'bottom', n: 'ボトムス', slot: 'bottom' },
  { id: 'onepiece', n: 'ワンピース', slot: 'onepiece' },
  { id: 'outer', n: 'アウター', slot: 'outer' },
  { id: 'setup', n: 'セットアップ', slot: 'setup' },
  { id: 'costume', n: 'きぐるみ・ネタ', slot: 'costume' },
  { id: 'shoes', n: 'くつ', slot: 'shoes' },
  { id: 'socks', n: 'くつした', slot: 'socks' },
  { id: 'hat', n: 'ぼうし', slot: 'hat' },
  { id: 'glasses', n: 'メガネ', slot: 'glasses' },
  { id: 'acc', n: 'アクセ', slot: 'acc' },
  { id: 'bag', n: 'バッグ', slot: 'bag' },
];
export const CAT_BY_ID = Object.fromEntries(CATS.map((c) => [c.id, c]));
export const CLOTHES_CATS = ['top', 'bottom', 'onepiece', 'outer', 'setup', 'costume'];
export const HAT_CATS = ['hat'];
export const GOODS_CATS = ['glasses', 'acc', 'bag'];

export const STYLES = [
  { id: 'casual', n: 'カジュアル', c: '#e9a13b' },
  { id: 'kirei', n: 'きれいめ', c: '#7f9fc9' },
  { id: 'street', n: 'ストリート', c: '#5b5f6b' },
  { id: 'jirai', n: '地雷系', c: '#c9577f' },
  { id: 'ryosan', n: '量産型', c: '#f0a3bd' },
  { id: 'furugi', n: '古着', c: '#a8794f' },
  { id: 'lolita', n: 'ロリィタ', c: '#b48ad0' },
  { id: 'wa', n: '和装', c: '#9b3d3d' },
  { id: 'uniform', n: '制服', c: '#3f5a8a' },
  { id: 'sport', n: 'スポーツ', c: '#3fa776' },
  { id: 'pajama', n: 'パジャマ', c: '#8fb8d8' },
  { id: 'work', n: '仕事着', c: '#7c8a5a' },
  { id: 'season', n: '季節もの', c: '#d9604a' },
  { id: 'neta', n: 'ネタ枠', c: '#d6b21f' },
];
export const STYLE_BY_ID = Object.fromEntries(STYLES.map((s) => [s.id, s]));

export const SEASONS = ['いつでも', '春', '夏', '秋', '冬'];
export function seasonOf(date = new Date()) {
  const m = date.getMonth() + 1;
  return m >= 3 && m <= 5 ? 1 : m >= 6 && m <= 8 ? 2 : m >= 9 && m <= 11 ? 3 : 4;
}

export const RARITY = [null, { n: 'ふつう', mark: '' }, { n: 'ちょっといい', mark: '★' }, { n: 'レア', mark: '★★' }, { n: 'げきレア', mark: '★★★' }];

// index = pattern id used by the fabric shader
export const PATTERNS = ['むじ', 'ボーダー', 'ストライプ', 'ギンガム', 'タータン', 'ドット', 'はながら', 'ほし', 'ハート', 'めいさい', 'アーガイル', 'いちまつ', 'ヒョウ'];
