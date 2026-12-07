// =============================================================================
// Game data: polish colors, stickers, parts, tools, shop
// =============================================================================
// type: cream | sheer | glitter | neon | shift | magnet
function P_(id, name, hex, type, extra) { var o = { id: id, name: name, hex: hex, type: type || 'cream' }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
var POLISH = [
  // pastel
  P_('p01', 'さくらミルク', '#F6C6D0'), P_('p02', 'いちごみるく', '#F4A9BC'), P_('p03', 'ももいろ', '#F7B5A8'), P_('p04', 'ラベンダー', '#CDB8E6'), P_('p05', 'ふじいろ', '#B9A5D9'),
  P_('p06', 'ミントソーダ', '#A8E0CF'), P_('p07', 'ペパーミント', '#8ED3BA'), P_('p08', 'ソーダ水', '#A9D6EE'), P_('p09', 'そらいろ', '#B8D8F2'), P_('p10', 'レモンシャーベット', '#F8EBA0'),
  P_('p11', 'バニラ', '#F7EEDC'), P_('p12', 'ピーチ', '#F8C9A6'), P_('p13', 'アプリコット', '#F5B98B'), P_('p14', 'ライラック', '#D6B4DE'), P_('p15', 'ピスタチオ', '#CFE3B0'),
  // vivid
  P_('v01', 'ルビーレッド', '#C8102E'), P_('v02', 'いちごジャム', '#E0284F'), P_('v03', 'フューシャ', '#E23D8B'), P_('v04', 'オレンジ', '#F2752B'), P_('v05', 'ひまわり', '#F5C518'), P_('v06', 'グリーン', '#2DA66A'),
  P_('v07', 'エメラルド', '#0F8C6E'), P_('v08', 'コバルト', '#1F5FC4'), P_('v09', 'ロイヤルパープル', '#6B2FA3'), P_('v10', 'ターコイズ', '#1BB3B0'), P_('v11', 'ローズピンク', '#E8578A'), P_('v12', 'コーラル', '#F2706A'),
  // muted
  P_('m01', 'モーヴ', '#B88A97'), P_('m02', 'ダスティローズ', '#C99A9E'), P_('m03', 'グレージュ', '#B5A99E'), P_('m04', 'ミルクティー', '#C9AE95'), P_('m05', 'モカ', '#8C6A57'), P_('m06', 'オリーブ', '#8A8C5E'),
  P_('m07', 'セージ', '#9DAF98'), P_('m08', 'スモーキーブルー', '#8EA1B4'), P_('m09', 'くすみラベンダー', '#A99BB5'), P_('m10', 'テラコッタ', '#B8644A'), P_('m11', 'ボルドー', '#6E1E2E'), P_('m12', 'チョコレート', '#4E3027'),
  // basics
  P_('b01', 'ホワイト', '#FAFAF7'), P_('b02', 'ミルキーホワイト', '#F1ECE6'), P_('b03', 'ヌードベージュ', '#E6C7B2'), P_('b04', 'ピンクベージュ', '#E8BFB4'), P_('b05', 'グレー', '#9A9A9E'), P_('b06', 'チャコール', '#3A3A40'), P_('b07', 'ブラック', '#141416'), P_('b08', 'ネイビー', '#1E2A4A'),
  // sheer
  P_('s01', 'シアーピンク', '#F5C2CC', 'sheer'), P_('s02', 'シアーベージュ', '#EBCDBB', 'sheer'), P_('s03', 'シアーラベンダー', '#DCC8EC', 'sheer'), P_('s04', 'シアーミント', '#CBEBDF', 'sheer'), P_('s05', 'シアーオレンジ', '#F8CDB0', 'sheer'), P_('s06', 'クリアピンク', '#FBE3E8', 'sheer'),
  // glitter
  P_('g01', 'シルバーラメ', '#D9D9DE', 'glitter', { glit: '#F2F4FA', gt: 0 }), P_('g02', 'ゴールドラメ', '#E6C27A', 'glitter', { glit: '#FFD98A', gt: 0 }), P_('g03', 'ピンクラメ', '#F3B6CB', 'glitter', { glit: '#FFC4DC', gt: 0 }),
  P_('g04', 'ホロラメ', '#E8E8F0', 'glitter', { glit: '#FFFFFF', gt: 1 }), P_('g05', 'ブルーラメ', '#9EC2EE', 'glitter', { glit: '#BFE0FF', gt: 0 }), P_('g06', 'パープルラメ', '#C6A8E6', 'glitter', { glit: '#E2C8FF', gt: 0 }), P_('g07', 'ローズゴールド', '#E9B8A6', 'glitter', { glit: '#FFD0B8', gt: 0 }),
  // ---- shop packs ----
  P_('n01', 'ネオンピンク', '#FF2E93', 'neon', { pack: 'neon' }), P_('n02', 'ネオンイエロー', '#E8FF2E', 'neon', { pack: 'neon' }), P_('n03', 'ネオングリーン', '#39FF7A', 'neon', { pack: 'neon' }),
  P_('n04', 'ネオンオレンジ', '#FF7A1A', 'neon', { pack: 'neon' }), P_('n05', 'ネオンブルー', '#2EC8FF', 'neon', { pack: 'neon' }), P_('n06', 'ネオンパープル', '#B44DFF', 'neon', { pack: 'neon' }),
  P_('h01', 'オーロラピンク', '#F6D0E0', 'shift', { shift: '#9FD8FF', pack: 'shift' }), P_('h02', 'マーメイド', '#7FD1C8', 'shift', { shift: '#B48CFF', pack: 'shift' }), P_('h03', 'ユニコーン', '#EEE6FF', 'shift', { shift: '#FFB3D9', pack: 'shift' }),
  P_('h04', 'ギャラクシー', '#3A2E6E', 'shift', { shift: '#3FE0D0', pack: 'shift' }), P_('h05', 'オパール', '#F5F2EE', 'shift', { shift: '#F7B7D0', pack: 'shift' }), P_('h06', 'ビートル', '#1E3A2E', 'shift', { shift: '#7A4AE0', pack: 'shift' }),
  P_('c01', 'キャッツアイ・ゴールド', '#3A2A20', 'magnet', { mag: '#FFD69A', pack: 'magnet' }), P_('c02', 'キャッツアイ・シルバー', '#2A2A36', 'magnet', { mag: '#E8EEFF', pack: 'magnet' }), P_('c03', 'ピンクキャット', '#7A2A48', 'magnet', { mag: '#FFB0D0', pack: 'magnet' }),
  P_('c04', 'ブルームーン', '#14223E', 'magnet', { mag: '#8FD3FF', pack: 'magnet' }), P_('c05', 'グリーンガーネット', '#16352A', 'magnet', { mag: '#9AF0C0', pack: 'magnet' }), P_('c06', 'ミルキーマグ', '#E8DCE6', 'magnet', { mag: '#FFFFFF', pack: 'magnet' }),
  P_('j01', 'ジェリーレッド', '#E0475A', 'sheer', { pack: 'jelly' }), P_('j02', 'ジェリーブルー', '#6AA8E8', 'sheer', { pack: 'jelly' }), P_('j03', 'ジェリーグリーン', '#7BD3A0', 'sheer', { pack: 'jelly' }),
  P_('j04', 'ジェリーパープル', '#A98AE0', 'sheer', { pack: 'jelly' }), P_('j05', 'ジェリーイエロー', '#F3D66B', 'sheer', { pack: 'jelly' }), P_('j06', 'アンバー', '#C9782A', 'sheer', { pack: 'jelly' }),
  P_('k01', 'ローズブラウン', '#9C5F5A', 'cream', { pack: 'smoky' }), P_('k02', 'ダークモーヴ', '#7E5468', 'cream', { pack: 'smoky' }), P_('k03', 'カーキ', '#6E6A4A', 'cream', { pack: 'smoky' }),
  P_('k04', 'スレート', '#5C6A78', 'cream', { pack: 'smoky' }), P_('k05', 'ピーチベージュ', '#E3B9A0', 'cream', { pack: 'smoky' }), P_('k06', 'ミルクココア', '#A98A7A', 'cream', { pack: 'smoky' }),
  P_('l01', 'グリッターレッド', '#C8283F', 'glitter', { glit: '#FF5A70', gt: 0, pack: 'glit2' }), P_('l02', 'グリッターグリーン', '#2E9A68', 'glitter', { glit: '#6CF0A8', gt: 0, pack: 'glit2' }), P_('l03', 'スターダスト', '#1E2A4A', 'glitter', { glit: '#FFFFFF', gt: 1, pack: 'glit2' }),
  P_('l04', 'シャンパン', '#EAD9B8', 'glitter', { glit: '#FFE7B0', gt: 0, pack: 'glit2' }), P_('l05', 'オーロラフレーク', '#F4F0F8', 'glitter', { glit: '#FFFFFF', gt: 2, pack: 'glit2' }), P_('l06', 'ムーンストーン', '#E6ECF2', 'glitter', { glit: '#F0F8FF', gt: 1, pack: 'glit2' }),
  P_('q01', 'チェリーブロッサム', '#F9D3DD', 'cream', { pack: 'milk' }), P_('q02', 'ミルクラベンダー', '#E3D6F2', 'cream', { pack: 'milk' }), P_('q03', 'あわミント', '#D3F0E6', 'cream', { pack: 'milk' }), P_('q04', 'クリームイエロー', '#FBF1C4', 'cream', { pack: 'milk' }),
  P_('q05', 'ベビーブルー', '#CFE6F7', 'cream', { pack: 'milk' }), P_('q06', 'ミルクピーチ', '#FBD9C6', 'cream', { pack: 'milk' }), P_('q07', 'ストロベリーミルク', '#F7BFD0', 'cream', { pack: 'milk' }), P_('q08', 'ホイップホワイト', '#FFF9F2', 'cream', { pack: 'milk' })
];
var POLISH_BY_ID = {}; POLISH.forEach(function (p) { POLISH_BY_ID[p.id] = p; });
var COAT_K = { cream: 0.62, sheer: 0.26, glitter: 0.30, neon: 0.6, shift: 0.58, magnet: 0.66 };

var STICKERS = [
  { id: 'heart', name: 'ハート' }, { id: 'star', name: 'ほし' }, { id: 'ribbon', name: 'リボン' }, { id: 'cherry', name: 'さくらんぼ' }, { id: 'flower', name: 'おはな' }, { id: 'sparkle', name: 'キラキラ' },
  { id: 'bear', name: 'くま', pack: 'stk2' }, { id: 'cake', name: 'ケーキ', pack: 'stk2' }, { id: 'strawberry', name: 'いちご', pack: 'stk2' }, { id: 'crown', name: 'ティアラ', pack: 'stk2' },
  { id: 'moon', name: 'つき', pack: 'stk3' }, { id: 'butterfly', name: 'ちょうちょ', pack: 'stk3' }, { id: 'cloud', name: 'くも', pack: 'stk3' }, { id: 'note', name: 'おんぷ', pack: 'stk3' }, { id: 'clover', name: 'クローバー', pack: 'stk3' }, { id: 'paw', name: 'にくきゅう', pack: 'stk3' }
];
var PARTS = [
  { id: 'st_clear', name: 'ストーン（クリア）', kind: 'stone', cut: 'round', color: '#ffffff', size: 1.9 },
  { id: 'st_pink', name: 'ストーン（ピンク）', kind: 'stone', cut: 'round', color: '#ff8fb8', size: 1.9 },
  { id: 'pearl_w', name: 'パール（白）', kind: 'pearl', color: '#fbf6ef', size: 2.0 },
  { id: 'stud_g', name: 'スタッズ（ゴールド）', kind: 'stud', shape: 'round', color: '#e8c06a', size: 1.6 },
  { id: 'st_ab', name: 'ストーン（オーロラ）', kind: 'stone', cut: 'round', color: '#e8f0ff', ab: true, size: 2.2, pack: 'stone2' },
  { id: 'st_blue', name: 'ストーン（ブルー）', kind: 'stone', cut: 'round', color: '#6fb6ff', size: 1.9, pack: 'stone2' },
  { id: 'st_mq', name: 'マーキス', kind: 'stone', cut: 'marquise', color: '#ffffff', size: 3.2, pack: 'stone2' },
  { id: 'st_tear', name: 'しずく', kind: 'stone', cut: 'tear', color: '#ffd1e4', size: 2.8, pack: 'stone2' },
  { id: 'st_sq', name: 'スクエア', kind: 'stone', cut: 'square', color: '#d9f5ff', size: 2.4, pack: 'stone2' },
  { id: 'pearl_s', name: 'パール（小）', kind: 'pearl', color: '#fbf6ef', size: 1.2, pack: 'pearl2' },
  { id: 'pearl_p', name: 'パール（ピンク）', kind: 'pearl', color: '#f8d8de', size: 2.0, pack: 'pearl2' },
  { id: 'pearl_g', name: 'パール（ゴールド）', kind: 'pearl', color: '#f0dcae', size: 2.0, pack: 'pearl2' },
  { id: 'stud_s', name: 'スタッズ（シルバー）', kind: 'stud', shape: 'round', color: '#d8dde4', size: 1.6, pack: 'stud2' },
  { id: 'stud_star', name: 'スタッズ（ほし）', kind: 'stud', shape: 'star', color: '#e8c06a', size: 2.4, pack: 'stud2' },
  { id: 'stud_heart', name: 'スタッズ（ハート）', kind: 'stud', shape: 'heart', color: '#e8c06a', size: 2.4, pack: 'stud2' },
  { id: 'ribbon', name: '3Dリボン', kind: 'ribbon', color: '#ffb6cf', size: 4.2, pack: 'p3d' },
  { id: 'bear', name: '3Dくま', kind: 'bear', color: '#d9a679', size: 4.2, pack: 'p3d' },
  { id: 'flower', name: '3Dおはな', kind: 'flower', color: '#fff4f8', size: 4.0, pack: 'p3d' }
];
var PARTS_BY_ID = {}; PARTS.forEach(function (p) { PARTS_BY_ID[p.id] = p; });

// art tools (id -> {name, unlock pack or null})
var ART_TOOLS = [
  { id: 'sponge', name: 'グラデ' }, { id: 'french', name: 'フレンチ' }, { id: 'glitter', name: 'ラメ' }, { id: 'fine', name: '細筆' }, { id: 'dot', name: 'ドット' }, { id: 'draw', name: '手描き' }, { id: 'sticker', name: 'シール' },
  { id: 'magnet', name: 'マグネット', pack: 'magnet' }, { id: 'mirror', name: 'ミラー', pack: 'powder' }, { id: 'aurora', name: 'オーロラ', pack: 'powder' },
  { id: 'ink', name: 'ニュアンス', pack: 'nuance' }, { id: 'marble', name: 'マーブル', pack: 'nuance' }, { id: 'tortoise', name: 'べっ甲', pack: 'tortoise' }, { id: 'stone', name: '天然石', pack: 'tortoise' }
];

var SHOP = [
  { id: 'neon', name: 'ネオンカラー 6色', price: 6000, cat: 'color', desc: '目立つ！光る！夏の主役' },
  { id: 'milk', name: 'ぷっくりパステル 8色', price: 6000, cat: 'color', desc: 'ミルキーでやさしい色' },
  { id: 'smoky', name: 'くすみカラー 6色', price: 6000, cat: 'color', desc: '大人っぽいニュアンス色' },
  { id: 'jelly', name: 'ジェリーカラー 6色', price: 5000, cat: 'color', desc: 'ぷるんと透ける色' },
  { id: 'magnet', name: 'マグネットネイル 6色＋磁石', price: 9000, cat: 'color', desc: '光の帯が動く！' },
  { id: 'shift', name: '偏光カラー 6色', price: 9000, cat: 'color', desc: '見る角度で色が変わる' },
  { id: 'glit2', name: 'ラメポリッシュ 6色', price: 7000, cat: 'color', desc: 'オーロラフレーク入り' },
  { id: 'powder', name: 'ミラー＆オーロラパウダー', price: 9000, cat: 'tool', desc: 'こすって鏡みたいに' },
  { id: 'nuance', name: 'ニュアンス＆マーブル', price: 7000, cat: 'tool', desc: 'インクでにじみアート' },
  { id: 'tortoise', name: 'べっ甲＆天然石', price: 7000, cat: 'tool', desc: '大人のアート' },
  { id: 'stk2', name: 'シール：スイーツ', price: 3000, cat: 'sticker', desc: 'くま・ケーキ・いちご・ティアラ' },
  { id: 'stk3', name: 'シール：ゆめかわ', price: 3000, cat: 'sticker', desc: 'つき・ちょうちょ・くも ほか' },
  { id: 'stone2', name: 'ストーンセット', price: 6000, cat: 'parts', desc: 'オーロラ・マーキス・しずく' },
  { id: 'pearl2', name: 'パールセット', price: 4000, cat: 'parts', desc: '小粒・ピンク・ゴールド' },
  { id: 'stud2', name: 'スタッズセット', price: 4000, cat: 'parts', desc: 'シルバー・ほし・ハート' },
  { id: 'p3d', name: '3Dパーツ', price: 8000, cat: 'parts', desc: 'リボン・くま・おはな' },
  { id: 'i_plant', name: '内装：おおきな観葉植物', price: 5000, cat: 'interior', desc: 'お店がいきいき' },
  { id: 'i_rug', name: '内装：ふわふわラグ', price: 4000, cat: 'interior', desc: 'ハートのラグ' },
  { id: 'i_lamp', name: '内装：シャンデリア', price: 12000, cat: 'interior', desc: 'きらきらの照明' },
  { id: 'i_neon', name: '内装：ハートのネオン', price: 8000, cat: 'interior', desc: 'もうひとつのネオン' },
  { id: 'i_flower', name: '内装：おはなのブーケ', price: 3000, cat: 'interior', desc: 'テーブルに花を' },
  { id: 'i_doll', name: '内装：ミルルのぬいぐるみ', price: 6000, cat: 'interior', desc: 'ずっといっしょ♡' }
];
var SHOP_BY_ID = {}; SHOP.forEach(function (s) { SHOP_BY_ID[s.id] = s; });
