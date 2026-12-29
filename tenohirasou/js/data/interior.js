// Interior catalogue: furniture (10 slots per room), wallpapers and floors.
// Furniture row: [id, name, template, params, palette, [moods], rarity 1-4, price, extra]
//   extra.act = what a resident does with it (animation name), extra.free = starter piece
// Colours: [name, main, sub, accent, light, wood/dark, metal]

export const MOODS = [
  { id: 'natural', n: 'ナチュラル', c: '#8fae6f' },
  { id: 'pop', n: 'ポップ', c: '#f0a03b' },
  { id: 'cute', n: 'かわいい', c: '#f0a3bd' },
  { id: 'cool', n: 'クール', c: '#5f7f9f' },
  { id: 'wa', n: '和ふう', c: '#9b3d3d' },
  { id: 'retro', n: 'レトロ', c: '#a8794f' },
  { id: 'rich', n: 'ゴージャス', c: '#b48ad0' },
  { id: 'odd', n: 'へんてこ', c: '#d6b21f' },
];
export const MOOD_BY_ID = Object.fromEntries(MOODS.map((m) => [m.id, m]));

export const FSLOTS = [
  { id: 'bed', n: 'ベッド' }, { id: 'table', n: 'テーブル' }, { id: 'seat', n: 'いす・ソファ' }, { id: 'storage', n: 'しゅうのう' },
  { id: 'plant', n: 'グリーン' }, { id: 'lamp', n: 'あかり' }, { id: 'rug', n: 'ラグ' }, { id: 'wall', n: 'かべかざり' },
  { id: 'window', n: 'まど' }, { id: 'hobby', n: 'しゅみ' },
];
export const FSLOT_BY_ID = Object.fromEntries(FSLOTS.map((s) => [s.id, s]));

const W1 = '#c79a66', W2 = '#8a5f3f', W3 = '#5a4032', WL = '#e6cfa6', MG = '#d9b45a', MS = '#b9bcc0', MK = '#4a4a50', L = '#fbf4e6';
export const FPAL = {
  wood: [
    ['きなり', '#efe4cf', '#c98f5f', '#7fa06a', L, W1, MS], ['くるみ', '#b98558', '#efe4cf', '#d9604a', L, W2, MG], ['こげちゃ', '#6f4c38', '#e6cfa6', '#e0a13b', L, W3, MG],
    ['わかば', '#9fbf7a', '#efe4cf', '#f0c243', L, W1, MS], ['そら', '#9cc6de', '#efe4cf', '#f08a5c', L, WL, MS], ['もも', '#f0b4bc', '#fbf4e6', '#c7527a', L, WL, MG],
    ['からし', '#dba93a', '#efe4cf', '#4f7f6a', L, W2, MS], ['すみ', '#4a4648', '#d9d2c4', '#d9604a', L, W3, MS],
  ],
  pop: [
    ['トマト', '#e0503c', '#fbf4e6', '#f0c243', L, WL, MS], ['レモン', '#f2cd45', '#fbf4e6', '#3f8fbf', L, WL, MS], ['ソーダ', '#4fb3d9', '#fbf4e6', '#f0706a', L, WL, MS],
    ['メロン', '#6cc07a', '#fbf4e6', '#f08a3c', L, WL, MS], ['グレープ', '#9a6fd0', '#fbf4e6', '#f2cd45', L, WL, MG], ['ピーチ', '#f58fa0', '#fbf4e6', '#4fb3d9', L, WL, MG],
    ['オレンジ', '#f08a3c', '#fbf4e6', '#3f8f7f', L, WL, MS], ['ミント', '#8fd9c4', '#fbf4e6', '#f0706a', L, WL, MS],
  ],
  pastel: [
    ['さくら', '#f6c9d2', '#fffaf0', '#e08aa0', L, '#f0e2cc', MG], ['ラムネ', '#bfe3ee', '#fffaf0', '#6fa8c9', L, '#f0e2cc', MS], ['ミルク', '#f6eedd', '#f0c9a8', '#d99a7a', L, '#e2cfae', MG],
    ['ひよこ', '#f8e7a0', '#fffaf0', '#e0a84a', L, '#f0e2cc', MG], ['ふじ', '#d6c6ee', '#fffaf0', '#9a7fc9', L, '#f0e2cc', MS], ['わかくさ', '#cfe6b8', '#fffaf0', '#7fae6a', L, '#f0e2cc', MS],
    ['あんず', '#f8cfa8', '#fffaf0', '#e0805a', L, '#f0e2cc', MG], ['くも', '#e4e8ec', '#fffaf0', '#8fa4b8', L, '#dfe2e6', MS],
  ],
  mono: [
    ['しろ', '#f2efe8', '#3f3d40', '#d9604a', L, '#d9d2c4', MS], ['くろ', '#34323a', '#f2efe8', '#e0a13b', L, MK, MS], ['グレー', '#9a9ca0', '#f2efe8', '#3f6f9f', L, '#5a5c60', MS],
    ['こん', '#2f4468', '#f2efe8', '#e0a13b', L, '#26344c', MG], ['ふかみどり', '#2f5f4c', '#efe4cf', '#d9a441', L, '#26443a', MG], ['ワイン', '#7f2f3f', '#efe4cf', '#d9a441', L, '#4a2630', MG],
    ['コンクリ', '#b8b4ac', '#4a4648', '#6fae8f', L, '#6f6c68', MS], ['すな', '#d9c9a8', '#4a4038', '#b8604a', L, '#8a7458', MS],
  ],
  wa: [
    ['しゅいろ', '#c9463a', '#f4ead4', '#d9a441', L, W3, MG], ['あいいろ', '#2f4f7f', '#f4ead4', '#c9463a', L, W2, MG], ['まっちゃ', '#7f9a4f', '#f4ead4', '#c9463a', L, W2, MG],
    ['こはく', '#d99a3a', '#f4ead4', '#2f4f7f', L, W3, MG], ['すみ', '#3a3638', '#f4ead4', '#c9463a', L, W3, MG], ['ふじいろ', '#9f8fc9', '#f4ead4', '#d9a441', L, W2, MG],
    ['さくら', '#f0b4bc', '#f4ead4', '#7f9a4f', L, W1, MG], ['きなり', '#efe2c4', '#7f5f44', '#c9463a', L, W1, MG],
  ],
  rich: [
    ['ルビー', '#a82a44', '#f4e6c4', '#e0b84a', L, '#4a2a2a', MG], ['サファイア', '#2a4f9f', '#f4e6c4', '#e0b84a', L, '#26304a', MG], ['エメラルド', '#1f7f6a', '#f4e6c4', '#e0b84a', L, '#1f3f3a', MG],
    ['アメジスト', '#6f3f9f', '#f4e6c4', '#e0b84a', L, '#3a2a4a', MG], ['パール', '#f4efe6', '#e0b84a', '#a82a44', L, '#e6dcc4', MG], ['オニキス', '#2a282e', '#e0b84a', '#a82a44', L, '#1f1e22', MG],
    ['ローズ', '#e08a9f', '#f4e6c4', '#e0b84a', L, '#7f4a5a', MG], ['シャンパン', '#e6cf9a', '#fffaf0', '#a82a44', L, '#a8895a', MG],
  ],
};
export const fcolors = (pal, i) => { const p = FPAL[pal] || FPAL.wood, c = p[((i % p.length) + p.length) % p.length]; return c.slice(1); };
export const fcolorName = (pal, i) => { const p = FPAL[pal] || FPAL.wood; return p[((i % p.length) + p.length) % p.length][0]; };
export const fcolorCount = (pal) => (FPAL[pal] || FPAL.wood).length;

const F = { free: 1 };
const ROWS = {
  bed: [
    ['bed_basic', 'ふつうのベッド', 'bed', { frame: 'wood', head: 'flat', blanket: 'band' }, 'wood', ['natural'], 1, 0, F],
    ['bed_pipe', 'パイプベッド', 'bed', { frame: 'pipe', head: 'bars', blanket: 'stripe' }, 'pop', ['pop', 'cool'], 1, 0, F],
    ['bed_futon', 'せんべいぶとん', 'bed', { frame: 'futon', head: 'none', blanket: 'plain', frameSlot: 3 }, 'wa', ['wa', 'retro'], 1, 0, F],
    ['bed_round', 'まるあたまベッド', 'bed', { frame: 'wood', head: 'round', blanket: 'dots', foot: 1 }, 'pastel', ['cute', 'natural'], 1, 1200],
    ['bed_heart', 'ハートのベッド', 'bed', { frame: 'wood', head: 'heart', blanket: 'heart', pillow: 2, frameSlot: 3 }, 'pastel', ['cute'], 2, 2400],
    ['bed_star', 'ながれぼしベッド', 'bed', { frame: 'box', head: 'star', blanket: 'star', headSlot: 2 }, 'mono', ['cool', 'pop'], 2, 2200],
    ['bed_patch', 'パッチワークベッド', 'bed', { frame: 'wood', head: 'shelf', blanket: 'patch' }, 'wood', ['retro', 'natural'], 2, 1900],
    ['bed_cat', 'ねこみみベッド', 'bed', { frame: 'box', head: 'cat', blanket: 'dots', frameSlot: 0, plush: 1 }, 'pastel', ['cute', 'odd'], 2, 2600],
    ['bed_tatami', 'たたみベッド', 'bed', { frame: 'tatami', head: 'flat', blanket: 'band' }, 'wa', ['wa'], 2, 2000],
    ['bed_crate', 'みかん箱ベッド', 'bed', { frame: 'crate', head: 'none', blanket: 'plain', frameSlot: '#d9b07a' }, 'pop', ['odd', 'retro'], 1, 600],
    ['bed_cloud', 'くものベッド', 'bed', { frame: 'cloud', head: 'cloud', blanket: 'plain', headSlot: 3, pillow: 2 }, 'pastel', ['cute', 'odd'], 3, 4200],
    ['bed_canopy', 'てんがいベッド', 'bed', { frame: 'wood', head: 'round', blanket: 'band', canopy: 0, pillow: 2, foot: 1, frameSlot: 5 }, 'rich', ['rich'], 4, 6800],
  ],
  table: [
    ['tbl_basic', 'ふつうのテーブル', 'table', { top: 'square', chair: 'back' }, 'wood', ['natural'], 1, 0, F],
    ['tbl_low', 'ちゃぶ台', 'table', { top: 'round', h: 0.3, legs: 3, chair: 'zabuton', seat: 0.07 }, 'wa', ['wa', 'retro'], 1, 0, F],
    ['tbl_box', 'ダンボールテーブル', 'table', { top: 'box', h: 0.46, chair: 'box', seat: 0.32, topSlot: '#d9b07a', chairSlot: '#cfa46c' }, 'pop', ['odd'], 1, 0, F],
    ['tbl_cafe', 'カフェテーブル', 'table', { top: 'round', legs: 1, w: 0.74, chair: 'round', vase: 0, topSlot: 3, legSlot: 5, chairSlot: 5 }, 'pastel', ['cute', 'natural'], 2, 1600],
    ['tbl_check', 'ピクニックテーブル', 'table', { top: 'square', legs: 'x', cloth: 3, check: 0, chair: 'slat' }, 'pop', ['pop', 'natural'], 2, 1500],
    ['tbl_desk', 'べんきょうづくえ', 'table', { top: 'desk', w: 0.98, chair: 'back' }, 'wood', ['natural', 'cool'], 1, 1300],
    ['tbl_kotatsu', 'こたつ', 'table', { top: 'kotatsu', chair: 'zabuton', cushionSlot: 2 }, 'wa', ['wa', 'retro'], 3, 3200],
    ['tbl_stump', 'きりかぶテーブル', 'table', { top: 'stump', h: 0.5, chair: 'stump', seat: 0.3, topSlot: '#a87f54', chairSlot: '#a87f54' }, 'wood', ['natural', 'odd'], 2, 1400],
    ['tbl_glass', 'ガラスのテーブル', 'table', { top: 'square', glass: 1, chair: 'stool', topSlot: 5, legSlot: 5, chairSlot: 5 }, 'mono', ['cool'], 2, 2200],
    ['tbl_counter', 'バーカウンター', 'table', { top: 'counter', w: 1.0, chair: 'stool', seat: 0.56, legSlot: 0 }, 'mono', ['cool', 'retro'], 3, 3400],
    ['tbl_heart', 'おひめさまテーブル', 'table', { top: 'round', legs: 1, w: 0.8, cloth: 0, chair: 'heart', vase: 2, legSlot: 5, chairSlot: 5 }, 'rich', ['rich', 'cute'], 3, 3800],
    ['tbl_ball', 'バランスボールづくえ', 'table', { top: 'square', sq: 1, chair: 'ball', seat: 0.4, topSlot: 3 }, 'pop', ['pop', 'odd'], 2, 1700],
  ],
  seat: [
    ['st_cushion', 'ざぶとんタワー', 'sofa', { kind: 'cushions' }, 'pop', ['pop'], 1, 0, F],
    ['st_bench', 'きのベンチ', 'sofa', { kind: 'bench', back: 1 }, 'wood', ['natural'], 1, 0, F],
    ['st_bean', 'ずぶずぶしずむざぶとん', 'sofa', { kind: 'beanbag' }, 'pastel', ['cute', 'odd'], 1, 0, F],
    ['st_sofa', 'ふたりがけソファ', 'sofa', { kind: 'sofa', pillow: 1 }, 'wood', ['natural'], 1, 1500],
    ['st_arm', 'ひとりがけソファ', 'sofa', { kind: 'armchair', backShape: 'round', pillow: 2 }, 'pastel', ['cute', 'natural'], 1, 1200],
    ['st_shell', 'かいがらソファ', 'sofa', { kind: 'sofa', backShape: 'shell', stripe: 3, legs: 0 }, 'pastel', ['cute', 'rich'], 3, 3600],
    ['st_rock', 'ゆりいす', 'sofa', { kind: 'rocking' }, 'wood', ['retro', 'natural'], 2, 1800],
    ['st_zaisu', 'ざいす', 'sofa', { kind: 'zaisu' }, 'wa', ['wa'], 1, 900],
    ['st_egg', 'たまごチェア', 'sofa', { kind: 'egg' }, 'mono', ['cool', 'pop'], 3, 3900],
    ['st_log', 'まるたのいす', 'sofa', { kind: 'log', frameSlot: '#a87f54' }, 'wood', ['natural', 'odd'], 1, 700],
    ['st_swing', 'おへやブランコ', 'sofa', { kind: 'swing' }, 'pop', ['pop', 'odd'], 3, 4200, { act: 'swing' }],
    ['st_tire', 'タイヤのいす', 'sofa', { kind: 'tire' }, 'pop', ['odd', 'retro'], 1, 800],
    ['st_velvet', 'ビロードのソファ', 'sofa', { kind: 'sofa', throw: 2, pillow: 2, frameSlot: 5, arm: 0.2, cushions: 3, w: 1.25 }, 'rich', ['rich', 'retro'], 3, 4400],
    ['st_throne', 'おうさまのいす', 'sofa', { kind: 'throne' }, 'rich', ['rich', 'odd'], 4, 7200],
  ],
  storage: [
    ['sg_shelf', 'オープンラック', 'shelf', { kind: 'open', stuff: ['books', 'box', 'plant'] }, 'wood', ['natural'], 1, 0, F],
    ['sg_cube', 'カラーボックス', 'shelf', { kind: 'cube', w: 0.84, h: 0.84, stuff: ['books', 'door', 'toy', 'box'], frameSlot: 3, topper: 'plant' }, 'pop', ['pop'], 1, 0, F],
    ['sg_crate', 'つみあげ木ばこ', 'shelf', { kind: 'crate', stuff: ['fold', 'plant', 'books'], frameSlot: '#d9b07a' }, 'pop', ['odd', 'retro'], 1, 0, F],
    ['sg_chest', 'ひきだしチェスト', 'shelf', { kind: 'chest', h: 0.84, topper: 'vase', topper2: 'clock' }, 'wood', ['natural', 'retro'], 1, 1400],
    ['sg_book', 'ほんだな', 'shelf', { kind: 'bookcase', h: 1.55, tiers: 4, stuff: ['books', 'books', 'trophy', 'books'] }, 'wood', ['natural', 'cool'], 2, 2100],
    ['sg_wardrobe', 'ようふくだんす', 'shelf', { kind: 'wardrobe', h: 1.6, w: 0.9, mirror: 1, d: 0.42 }, 'wood', ['retro', 'natural'], 2, 2600],
    ['sg_locker', 'スチールロッカー', 'shelf', { kind: 'locker', h: 1.55, w: 0.8, doors: 2, topper: 'box' }, 'mono', ['cool', 'retro'], 2, 1900],
    ['sg_fridge', 'ちいさなれいぞうこ', 'shelf', { kind: 'fridge', w: 0.6, h: 1.1 }, 'pastel', ['pop', 'cute'], 2, 2300],
    ['sg_display', 'ガラスのかざりだな', 'shelf', { kind: 'display', h: 1.3, stuff: ['trophy', 'vase', 'cup'], frameSlot: 4 }, 'rich', ['rich'], 3, 4000],
    ['sg_ladder', 'はしごラック', 'shelf', { kind: 'ladder', h: 1.5, d: 0.4, stuff: ['plant', 'jar', 'books'] }, 'wood', ['natural', 'cool'], 2, 1700],
    ['sg_rack', 'ハンガーラック', 'shelf', { kind: 'rack', h: 1.35, w: 0.9, d: 0.4, long: 1 }, 'pop', ['pop', 'cool'], 1, 1100],
    ['sg_tansu', 'かいだんだんす', 'shelf', { kind: 'cube', cols: 3, rows: 3, w: 0.96, h: 1.05, skip: [7, 8, 5], stuff: ['door', 'door', 'door', 'door', 'door', 'door', 'door'], inSlot: 4 }, 'wa', ['wa', 'retro'], 3, 3600],
    ['sg_jar', 'びんづめコレクションだな', 'shelf', { kind: 'bookcase', h: 1.2, tiers: 3, stuff: ['jar', 'jar', 'jar'], backSlot: 0 }, 'pastel', ['odd', 'cute'], 2, 2000],
  ],
  plant: [
    ['pl_bush', 'もさもさの木', 'plant', { kind: 'bush' }, 'wood', ['natural'], 1, 0, F],
    ['pl_cactus', 'サボテン', 'plant', { kind: 'cactus' }, 'pop', ['pop', 'cool'], 1, 0, F],
    ['pl_tulip', 'チューリップ', 'plant', { kind: 'flower', head: 'tulip', n: 3, h: 0.5 }, 'pastel', ['cute'], 1, 0, F],
    ['pl_monstera', 'あなあきはっぱ', 'plant', { kind: 'monstera' }, 'mono', ['cool', 'natural'], 1, 900],
    ['pl_bonsai', 'ぼんさい', 'plant', { kind: 'bonsai', r: 0.2, ph: 0.12 }, 'wa', ['wa', 'retro'], 2, 1800],
    ['pl_sun', 'ひまわり', 'plant', { kind: 'flower', head: 'sun', h: 0.95, flower: '#f2c230' }, 'pop', ['pop', 'natural'], 1, 800],
    ['pl_palm', 'ミニやしの木', 'plant', { kind: 'palm', r: 0.2 }, 'pop', ['pop', 'retro'], 2, 1600],
    ['pl_bamboo', 'しあわせの竹', 'plant', { kind: 'bamboo', r: 0.15, ph: 0.2 }, 'wa', ['wa', 'cool'], 1, 1000],
    ['pl_succ', 'たにくちゃん', 'plant', { kind: 'succulent', r: 0.2, ph: 0.16 }, 'pastel', ['cute', 'cool'], 1, 700],
    ['pl_tree', 'みかんの木', 'plant', { kind: 'tree', fruit: '#f08a2c' }, 'wood', ['natural', 'retro'], 2, 1700],
    ['pl_rose', 'ばらのうえき', 'plant', { kind: 'bush', flower: 2 }, 'rich', ['rich', 'cute'], 2, 2000],
    ['pl_topiary', 'だんごの木', 'plant', { kind: 'topiary' }, 'rich', ['rich', 'odd'], 2, 2200],
    ['pl_hang', 'つりさげアイビー', 'plant', { kind: 'hang' }, 'wood', ['natural', 'cool'], 2, 1500],
    ['pl_log', 'きのこの原木', 'plant', { kind: 'log' }, 'pop', ['odd', 'natural'], 2, 1300],
    ['pl_trap', 'はらぺこ草', 'plant', { kind: 'flytrap' }, 'pop', ['odd'], 3, 2800],
  ],
  lamp: [
    ['lp_floor', 'フロアランプ', 'lamp', { kind: 'floor' }, 'wood', ['natural'], 1, 0, F],
    ['lp_ball', 'まるいあかり', 'lamp', { kind: 'ball' }, 'pastel', ['cute', 'pop'], 1, 0, F],
    ['lp_andon', 'あんどん', 'lamp', { kind: 'andon' }, 'wa', ['wa'], 1, 0, F],
    ['lp_arc', 'アーチランプ', 'lamp', { kind: 'arc' }, 'mono', ['cool'], 2, 1900],
    ['lp_square', 'しかくいランプ', 'lamp', { kind: 'floor', sq: 1, trim: 2 }, 'mono', ['cool', 'retro'], 1, 1000],
    ['lp_moon', 'みかづきランプ', 'lamp', { kind: 'moon' }, 'pastel', ['cute', 'odd'], 2, 2000],
    ['lp_lava', 'とろとろランプ', 'lamp', { kind: 'lava' }, 'pop', ['retro', 'odd'], 2, 1700],
    ['lp_candle', 'しょくだい', 'lamp', { kind: 'candle' }, 'rich', ['rich', 'retro'], 3, 3000],
    ['lp_mush', 'きのこランプ', 'lamp', { kind: 'mushroom' }, 'pop', ['pop', 'odd'], 1, 1100],
    ['lp_string', 'まめでんきゅう', 'lamp', { kind: 'string' }, 'pop', ['pop', 'cute'], 2, 1500],
    ['lp_signal', 'しんごうき', 'lamp', { kind: 'signal' }, 'mono', ['odd'], 3, 3300],
    ['lp_desk', 'たるのせスタンド', 'lamp', { kind: 'desk' }, 'wood', ['retro', 'natural'], 1, 900],
    ['lp_jelly', 'くらげランプ', 'lamp', { kind: 'jelly' }, 'pastel', ['odd', 'cute'], 3, 3100],
    ['lp_planet', 'わくせいランプ', 'lamp', { kind: 'ball', ring: 2, r: 0.2 }, 'rich', ['cool', 'odd'], 3, 3500],
  ],
  rug: [
    ['rg_round', 'まるいラグ', 'rug', { kind: 'round' }, 'wood', ['natural'], 1, 0, F],
    ['rg_rect', 'しましまマット', 'rug', { kind: 'rect', stripes: 5 }, 'pop', ['pop'], 1, 0, F],
    ['rg_tatami', 'おきだたみ', 'rug', { kind: 'tatami' }, 'wa', ['wa'], 1, 0, F],
    ['rg_border', 'ふちどりカーペット', 'rug', { kind: 'rect', border: 1, motif: 'diamond', fringe: 1 }, 'rich', ['rich', 'retro'], 2, 2000],
    ['rg_star', 'ほしがたラグ', 'rug', { kind: 'shape', shape: 'star' }, 'pop', ['pop', 'cool'], 1, 900],
    ['rg_heart', 'ハートのラグ', 'rug', { kind: 'shape', shape: 'heart' }, 'pastel', ['cute'], 1, 900],
    ['rg_flower', 'おはなのラグ', 'rug', { kind: 'shape', shape: 'flower', rings: [0, 1, 2] }, 'pastel', ['cute', 'natural'], 2, 1300],
    ['rg_check', 'いちまつマット', 'rug', { kind: 'rect', check: 1, w: 1.6, d: 1.1 }, 'mono', ['cool', 'retro'], 1, 1000],
    ['rg_target', 'まとあてラグ', 'rug', { kind: 'round', rings: [0, 1, 0, 1, 2] }, 'pop', ['pop', 'odd'], 2, 1400],
    ['rg_egg', 'めだまやきラグ', 'rug', { kind: 'egg' }, 'pop', ['odd', 'pop'], 2, 1800],
    ['rg_grass', 'しばふマット', 'rug', { kind: 'grass' }, 'wood', ['natural', 'odd'], 2, 1600],
    ['rg_puddle', 'みずたまりラグ', 'rug', { kind: 'puddle' }, 'pastel', ['odd'], 3, 2600],
    ['rg_road', 'サーキットマット', 'rug', { kind: 'road' }, 'pop', ['pop', 'odd'], 2, 1900],
    ['rg_oval', 'だえんのラグ', 'rug', { kind: 'round', sc: [1.35, 0.8, 1], rings: [0, 3, 1] }, 'wa', ['wa', 'natural'], 1, 800],
  ],
  wall: [
    ['wl_hill', 'おかの絵', 'wall', { kind: 'frame', art: 'hill', bg: '#cfe6f2' }, 'wood', ['natural'], 1, 0, F],
    ['wl_clock', 'かべどけい', 'wall', { kind: 'clock' }, 'pop', ['pop'], 1, 0, F],
    ['wl_flags', 'さんかくフラッグ', 'wall', { kind: 'flags', w: 0.9 }, 'pop', ['pop', 'cute'], 1, 0, F],
    ['wl_abstract', 'なぞのげんだいアート', 'wall', { kind: 'frame', art: 'abstract', w: 0.56, h: 0.66 }, 'mono', ['cool', 'odd'], 2, 1500],
    ['wl_fish', 'ぎょたく', 'wall', { kind: 'frame', art: 'fish', w: 0.8, h: 0.44, bg: '#f4ead4' }, 'wa', ['wa', 'odd'], 2, 1600],
    ['wl_face', 'だれかのしょうぞうが', 'wall', { kind: 'frame', art: 'face', w: 0.5, h: 0.6, frameSlot: 5, bg: 1 }, 'rich', ['rich', 'retro'], 3, 3000],
    ['wl_cert', 'なんかのしょうじょう', 'wall', { kind: 'frame', art: 'cert', w: 0.62, h: 0.46 }, 'wood', ['retro', 'odd'], 1, 700],
    ['wl_poster', 'スターのポスター', 'wall', { kind: 'poster', art: 'star', w: 0.5, h: 0.7 }, 'pop', ['pop', 'cool'], 1, 600],
    ['wl_wanted', 'たずねびとポスター', 'wall', { kind: 'poster', art: 'wanted', w: 0.5, h: 0.66 }, 'wa', ['retro', 'odd'], 2, 1200],
    ['wl_target', 'ぐるぐるポスター', 'wall', { kind: 'poster', art: 'target', w: 0.56, h: 0.56 }, 'pop', ['pop', 'retro'], 1, 650],
    ['wl_mirror', 'だえんのかがみ', 'wall', { kind: 'mirror', w: 0.5, h: 0.7 }, 'rich', ['rich', 'cute'], 2, 1800],
    ['wl_shelf', 'かべのかざりだな', 'wall', { kind: 'shelf', w: 0.7, items: ['plant', 'books', 'doll'] }, 'wood', ['natural', 'cute'], 1, 1100],
    ['wl_trophy', 'じまんのたな', 'wall', { kind: 'shelf', w: 0.7, items: ['trophy', 'trophy', 'box'] }, 'mono', ['cool', 'rich'], 2, 1900],
    ['wl_mask', 'おめん', 'wall', { kind: 'mask', horns: 1 }, 'wa', ['wa', 'odd'], 2, 1700],
    ['wl_dart', 'ダーツのまと', 'wall', { kind: 'dart' }, 'mono', ['cool', 'retro'], 2, 1500],
    ['wl_calendar', 'ひめくりカレンダー', 'wall', { kind: 'calendar', w: 0.46, h: 0.6 }, 'pop', ['retro', 'natural'], 1, 500],
    ['wl_antler', 'つののかざり', 'wall', { kind: 'antler' }, 'wood', ['retro', 'rich'], 3, 2800],
    ['wl_uke', 'かべかけウクレレ', 'wall', { kind: 'instrument' }, 'wood', ['natural', 'pop'], 2, 1600],
    ['wl_kite', 'たこ', 'wall', { kind: 'kite' }, 'wa', ['wa', 'pop'], 2, 1300],
    ['wl_catclock', 'ねこどけい', 'wall', { kind: 'clock', ears: 1, pendulum: 1, ticks: 4 }, 'pastel', ['cute', 'odd'], 2, 1700],
  ],
  window: [
    ['wn_plain', 'ふつうのまど', 'window', { kind: 'square', curtain: 'side' }, 'wood', ['natural'], 1, 0, F],
    ['wn_cafe', 'カフェカーテンのまど', 'window', { kind: 'square', curtain: 'cafe', stripe: 3 }, 'pop', ['pop', 'cute'], 1, 0, F],
    ['wn_blind', 'ブラインドのまど', 'window', { kind: 'square', curtain: 'blind', cross: 0, panes: 1 }, 'mono', ['cool'], 1, 0, F],
    ['wn_tied', 'リボンカーテンのまど', 'window', { kind: 'square', curtain: 'tied', stripe: 2 }, 'pastel', ['cute'], 1, 1100],
    ['wn_round', 'まるまど', 'window', { kind: 'round', h: 0.9 }, 'wa', ['wa', 'natural'], 2, 1600],
    ['wn_port', 'ふねのまど', 'window', { kind: 'port', h: 0.8 }, 'mono', ['odd', 'cool'], 2, 1900],
    ['wn_arch', 'アーチまど', 'window', { kind: 'arch', w: 0.9, h: 0.7, curtain: 'drape', stripe: 2 }, 'rich', ['rich'], 3, 3400],
    ['wn_shoji', 'しょうじ', 'window', { kind: 'shoji', frameSlot: 4 }, 'wa', ['wa'], 2, 1800],
    ['wn_stained', 'ステンドグラス', 'window', { kind: 'stained', w: 0.9, h: 1.0, frameSlot: 4 }, 'rich', ['rich', 'retro'], 3, 3600],
    ['wn_noren', 'のれんのまど', 'window', { kind: 'square', curtain: 'noren', cross: 0 }, 'wa', ['wa', 'retro'], 2, 1400],
    ['wn_box', 'はなばこのまど', 'window', { kind: 'square', curtain: 'cafe', box: 2 }, 'pastel', ['natural', 'cute'], 2, 1700],
    ['wn_wide', 'おおきなまど', 'window', { kind: 'square', w: 1.3, h: 1.05, panes: 3, curtain: 'side', stripe: 1 }, 'wood', ['natural', 'cool'], 2, 2000],
  ],
  hobby: [
    ['hb_books', 'つんどく', 'hobby', { kind: 'books' }, 'pop', ['natural', 'cool'], 1, 0, { free: 1, act: 'sitRead' }],
    ['hb_gym', 'うんどうセット', 'hobby', { kind: 'gym' }, 'pop', ['pop', 'cool'], 1, 0, { free: 1, act: 'jump' }],
    ['hb_easel', 'おえかきセット', 'hobby', { kind: 'easel' }, 'wood', ['natural', 'cute'], 1, 0, { free: 1, act: 'fiddle' }],
    ['hb_tv', 'うすがたテレビ', 'hobby', { kind: 'tv' }, 'mono', ['cool'], 2, 2400, { act: 'clap' }],
    ['hb_crt', 'ブラウン管テレビ', 'hobby', { kind: 'tv', crt: 1 }, 'wood', ['retro'], 2, 2000, { act: 'zone' }],
    ['hb_guitar', 'ギター', 'hobby', { kind: 'guitar' }, 'wood', ['cool', 'retro'], 2, 2200, { act: 'strum' }],
    ['hb_piano', 'アップライトピアノ', 'hobby', { kind: 'piano' }, 'mono', ['rich', 'cool'], 3, 4800, { act: 'fiddle' }],
    ['hb_scope', 'ぼうえんきょう', 'hobby', { kind: 'scope' }, 'mono', ['cool', 'odd'], 2, 2600, { act: 'peer' }],
    ['hb_tank', 'きんぎょのすいそう', 'hobby', { kind: 'tank' }, 'wood', ['natural', 'wa'], 2, 2500, { act: 'peer' }],
    ['hb_globe', 'ちきゅうぎ', 'hobby', { kind: 'globe' }, 'wood', ['retro', 'cool'], 2, 1800, { act: 'think' }],
    ['hb_record', 'レコードプレーヤー', 'hobby', { kind: 'record' }, 'wood', ['retro'], 3, 3200, { act: 'dance' }],
    ['hb_arcade', 'ゲームきょうたい', 'hobby', { kind: 'arcade' }, 'pop', ['pop', 'retro'], 3, 4600, { act: 'fiddle' }],
    ['hb_dummy', 'さいほうトルソー', 'hobby', { kind: 'dummy' }, 'pastel', ['cute', 'rich'], 2, 2000, { act: 'fiddle' }],
    ['hb_wheel', 'ろくろ', 'hobby', { kind: 'wheel' }, 'wa', ['wa', 'natural'], 2, 2100, { act: 'fiddle' }],
    ['hb_drum', 'たいこ', 'hobby', { kind: 'drum' }, 'wa', ['wa', 'pop'], 2, 2300, { act: 'fiddle' }],
    ['hb_horse', 'もくば', 'hobby', { kind: 'horse' }, 'pastel', ['cute', 'retro'], 2, 2400, { act: 'cheer' }],
    ['hb_phone', 'くろでんわ', 'hobby', { kind: 'phone' }, 'mono', ['retro'], 2, 1700, { act: 'talk' }],
    ['hb_rocket', 'もけいロケット', 'hobby', { kind: 'rocket' }, 'pop', ['odd', 'cool'], 3, 3400, { act: 'peer' }],
    ['hb_crystal', 'うらないのすいしょう', 'hobby', { kind: 'crystal' }, 'rich', ['odd', 'rich'], 4, 6400, { act: 'think' }],
    ['hb_train', 'てつどうもけい', 'hobby', { kind: 'train' }, 'pop', ['pop', 'retro'], 3, 3000, { act: 'search' }],
  ],
};

export const FURNI = [];
export const FURNI_BY_ID = {};
for (const slot in ROWS) for (const r of ROWS[slot]) {
  const it = { id: r[0], n: r[1], slot, tpl: r[2], p: r[3], pal: r[4], moods: r[5], rare: r[6], price: r[7], free: !!(r[8] && r[8].free), act: (r[8] && r[8].act) || null };
  if (FURNI_BY_ID[it.id]) throw new Error('duplicate furniture id ' + it.id);
  FURNI.push(it); FURNI_BY_ID[it.id] = it;
}
export const furniOf = (slot) => FURNI.filter((f) => f.slot === slot);

// ---- wallpapers and floors: [id, name, pattern, [colours], [moods], rarity, price]
const SURF = (rows, kind) => rows.map((r) => ({ id: r[0], n: r[1], kind, pat: r[2], c: r[3], moods: r[4], rare: r[5], price: r[6], free: r[6] === 0 }));
export const WALLS = SURF([
  ['wp_cream', 'クリームのかべ', 'plain', ['#f3e6cc', '#e9d9b8'], ['natural'], 1, 0],
  ['wp_sky', 'そらいろのかべ', 'plain', ['#cfe3ee', '#bcd6e6'], ['cool', 'natural'], 1, 0],
  ['wp_peach', 'もものかべ', 'plain', ['#f6d6d2', '#eec4c0'], ['cute'], 1, 0],
  ['wp_stripe', 'たてじまのかべ', 'stripe', ['#f4ead6', '#e3b9a0'], ['retro', 'pop'], 1, 500],
  ['wp_stripe2', 'ミントのしましま', 'stripe', ['#eef6ea', '#a9d6c0'], ['pop', 'cute'], 1, 500],
  ['wp_dots', 'みずたまのかべ', 'dots', ['#fbf0d8', '#f0a878'], ['pop', 'cute'], 1, 600],
  ['wp_dots2', 'よるのみずたま', 'dots', ['#3f4a6a', '#f2d27a'], ['cool', 'odd'], 2, 900],
  ['wp_check', 'ギンガムのかべ', 'check', ['#fbf4e6', '#e89aa6'], ['cute', 'pop'], 1, 700],
  ['wp_check2', 'みどりのチェック', 'check', ['#f2f0dc', '#8fb87a'], ['natural', 'retro'], 1, 700],
  ['wp_panel', 'こしいたのかべ', 'panel', ['#f1e4c8', '#b98558'], ['natural', 'retro'], 2, 1100],
  ['wp_panel2', 'あおいこしいた', 'panel', ['#eef0e6', '#5f86a8'], ['cool', 'natural'], 2, 1100],
  ['wp_brick', 'れんがのかべ', 'brick', ['#c97a5c', '#e6d2ba'], ['retro', 'cool'], 2, 1300],
  ['wp_brick2', 'しろいれんが', 'brick', ['#efe9df', '#cfc6b8'], ['cool', 'natural'], 2, 1300],
  ['wp_cloud', 'くものかべ', 'cloud', ['#bfe0f0', '#ffffff'], ['cute', 'odd'], 2, 1400],
  ['wp_star', 'ほしぞらのかべ', 'star', ['#2f3a66', '#f6e08a'], ['cool', 'odd'], 3, 2200],
  ['wp_wave', 'なみもようのかべ', 'wave', ['#f4ead4', '#4f77a8'], ['wa'], 2, 1500],
  ['wp_wave2', 'あかねのなみ', 'wave', ['#f4ead4', '#c9574a'], ['wa', 'retro'], 2, 1500],
  ['wp_diamond', 'ダイヤがらのかべ', 'diamond', ['#f3e3ee', '#c9a0d6'], ['rich', 'cute'], 2, 1600],
  ['wp_damask', 'おやしきのかべ', 'diamond', ['#7f2f3f', '#a84a58'], ['rich', 'retro'], 3, 2600],
  ['wp_flower', 'こばなのかべ', 'flower', ['#fbf2dc', '#e88aa0', '#8fb87a'], ['cute', 'natural'], 2, 1500],
  ['wp_tile', 'タイルのかべ', 'tile', ['#dff0ee', '#ffffff'], ['cool', 'pop'], 2, 1200],
  ['wp_bamboo', 'たけやぶのかべ', 'bamboo', ['#eef0d6', '#8fae5f'], ['wa', 'natural'], 2, 1700],
  ['wp_tsuchi', 'つちかべ', 'plain', ['#d9c49a', '#cdb688'], ['wa', 'retro'], 1, 600],
  ['wp_drip', 'たれたペンキのかべ', 'drip', ['#fbf4e6', '#f0706a'], ['odd', 'pop'], 3, 2400],
  ['wp_concrete', 'うちっぱなしのかべ', 'concrete', ['#bdbab4', '#a8a59e'], ['cool'], 2, 1300],
  ['wp_gold', 'きんぴかのかべ', 'diamond', ['#e6c66a', '#f4de9a'], ['rich', 'odd'], 4, 5200],
], 'wall');
export const FLOORS = SURF([
  ['fl_wood', 'フローリング', 'plank', ['#d2a878', '#b98c5c'], ['natural'], 1, 0],
  ['fl_pale', 'しろっぽいゆか', 'plank', ['#ead9bc', '#d9c4a0'], ['natural', 'cute'], 1, 0],
  ['fl_dark', 'こげちゃのゆか', 'plank', ['#8a6244', '#6f4c34'], ['retro', 'cool'], 1, 0],
  ['fl_herring', 'ヘリンボーンのゆか', 'herring', ['#c79a66', '#a87c4c'], ['rich', 'natural'], 2, 1500],
  ['fl_tatami', 'たたみ', 'tatami', ['#c6c487', '#5f6f44'], ['wa'], 2, 1400],
  ['fl_check', 'いちまつタイル', 'checker', ['#f2efe8', '#3f3d44'], ['cool', 'retro'], 2, 1300],
  ['fl_check2', 'ダイナーのゆか', 'checker', ['#fbf4e6', '#e0605a'], ['pop', 'retro'], 2, 1300],
  ['fl_carpet', 'ふかふかカーペット', 'carpet', ['#e8b9b4', '#dfa8a4'], ['cute'], 1, 800],
  ['fl_carpet2', 'みどりのカーペット', 'carpet', ['#8fb890', '#80aa82'], ['natural', 'retro'], 1, 800],
  ['fl_carpet3', 'あおいカーペット', 'carpet', ['#6f8fb8', '#6080a8'], ['cool'], 1, 800],
  ['fl_stone', 'いしだたみ', 'stone', ['#b8b4aa', '#8f8a80'], ['cool', 'wa'], 2, 1600],
  ['fl_tile', 'テラコッタタイル', 'tile', ['#d98f6a', '#f0dcc4'], ['retro', 'natural'], 2, 1400],
  ['fl_marble', 'だいりせきのゆか', 'marble', ['#f2efec', '#c9c4cc'], ['rich'], 3, 3200],
  ['fl_grass', 'しばふのゆか', 'grass', ['#8fc470', '#7ab360'], ['natural', 'odd'], 3, 2400],
  ['fl_sand', 'すなはまのゆか', 'sand', ['#ecd9a8', '#e0c890'], ['odd', 'pop'], 3, 2400],
  ['fl_cloud', 'くものうえのゆか', 'cloudfloor', ['#cfe6f4', '#ffffff'], ['odd', 'cute'], 4, 5000],
  ['fl_puzzle', 'パズルマットのゆか', 'puzzle', ['#f0c243', '#4fb3d9', '#f0706a', '#6cc07a'], ['pop', 'cute'], 2, 1700],
  ['fl_board', 'ごばんのゆか', 'grid', ['#e0b870', '#4a4038'], ['wa', 'odd'], 2, 1500],
], 'floor');
export const SURF_BY_ID = Object.fromEntries([...WALLS, ...FLOORS].map((s) => [s.id, s]));

export const FRARE = ['', 'ふつう', 'ちょっといい', 'レア', 'げきレア'];
