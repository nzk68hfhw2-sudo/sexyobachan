// ---------------------------------------------------------------------------
// texts.js : every word in the game. Customers, names, picture-book comments,
// special combos. No AI, no network: tables + (seeded) random only.
// ---------------------------------------------------------------------------
import { BASES, MIXINS, RIBBONS, VESSELS, TOPPINGS, canonRecipe, pieceKey, resultKey } from './data.js';
import { hashStr } from './util.js';

// own lookup maps (ids like 'cookie' exist in more than one table, so never use a shared map)
const mapOf = (arr) => { const m = {}; arr.forEach((o, i) => { m[o.id] = o; if (o.idx == null) o.idx = i; }); return m; };
const BASE = mapOf(BASES), MIX = mapOf(MIXINS), RIB = mapOf(RIBBONS), VES = mapOf(VESSELS), TOP = mapOf(TOPPINGS);
const bIdx = (id) => BASES.indexOf(BASE[id]);
const tIdx = (id) => TOPPINGS.indexOf(TOP[id]);
const len = (s) => Array.from(s).length;
const pickH = (arr, h) => arr[(h >>> 0) % arr.length];
const pickR = (arr, rnd) => arr[Math.min(arr.length - 1, Math.floor((rnd || Math.random)() * arr.length))];

// ---- result inspection helpers --------------------------------------------
function pieceBases(p) { if (!p || p.type === 'poop') return []; const o = []; if (p.a) o.push(p.a); if (p.b && p.b !== p.a) o.push(p.b); return o; }
function basesOf(r) { const s = {}; (r.pieces || []).forEach((p) => pieceBases(p).forEach((b) => (s[b] = 1))); return s; }
function mixinsOf(r) { const s = {}; (r.pieces || []).forEach((p) => p.type === 'scoop' && (p.mixins || []).forEach((m) => (s[m] = 1))); return s; }
function ribbonsOf(r) { const s = {}; (r.pieces || []).forEach((p) => { if (p.type === 'scoop' && p.ribbon) s[p.ribbon] = 1; }); return s; }
const T = (r, id) => (r.toppings && r.toppings[id] > 0 ? r.toppings[id] : 0);
const hasT = (r, ...ids) => ids.every((id) => T(r, id) > 0);
const anyT = (r, ...ids) => ids.some((id) => T(r, id) > 0);
const hasB = (r, ...ids) => { const s = basesOf(r); return ids.every((id) => s[id]); };
const anyB = (r, ...ids) => { const s = basesOf(r); return ids.some((id) => s[id]); };
const hasM = (r, ...ids) => { const s = mixinsOf(r); return ids.every((id) => s[id]); };
const hasR = (r, ...ids) => { const s = ribbonsOf(r); return ids.every((id) => s[id]); };
const poops = (r) => (r.pieces || []).filter((p) => p.type === 'poop').length;
const golds = (r) => (r.pieces || []).filter((p) => p.type === 'poop' && p.gold).length;
const nP = (r) => (r.pieces || []).length;
const topKinds = (r) => Object.keys(r.toppings || {}).filter((k) => r.toppings[k] > 0 && TOP[k]);
const onlyBase = (r, id) => nP(r) > 0 && r.pieces.every((p) => p.type !== 'poop' && pieceBases(p).length === 1 && pieceBases(p)[0] === id);
const shoyuAny = (r) => hasB(r, 'shoyu') || hasT(r, 's_shoyu');
const mayoAny = (r) => hasR(r, 'r_mayo') || hasT(r, 's_mayo');
const negiAny = (r) => hasM(r, 'negi') || hasT(r, 'naganegi');
const pieceIsNeta = (p) => p.type === 'poop' || pieceBases(p).some((b) => BASE[b] && BASE[b].neta) || (p.type === 'scoop' && ((p.mixins || []).some((m) => MIX[m] && MIX[m].neta) || (p.ribbon && RIB[p.ribbon] && RIB[p.ribbon].neta)));
const pieceAllNeta = (p) => p.type === 'poop' || (pieceBases(p).length > 0 && pieceBases(p).every((b) => BASE[b] && BASE[b].neta));

// ===========================================================================
// Flavor / piece / result names
// ===========================================================================
const MARBLE_SUF = ['マーブル', 'ツイスト', 'うずまき', 'パレード', 'ワルツ', 'デュエット', 'ランデブー'];
const BLEND_SUF = ['ブレンド', 'オレ', 'ハーモニー', 'フュージョン', 'ミルキー', 'とろけあい', 'なかよし'];
const NETA_MARBLE_SUF = ['事件', 'の乱', 'ショック', 'パニック', 'の変', '騒動', '（係争中）'];
const NETA_BLEND_SUF = ['（和解）', '同盟', '合併', 'の和平', '統合', '（示談成立）', '条約'];
const RIBBON_SUF = ['リボン', 'リボン', 'ねじり', 'うずまき'];

const PAIR_NAMES = {};
function P(a, b, name) { const k = bIdx(a) < bIdx(b) ? a + '+' + b : b + '+' + a; PAIR_NAMES[k] = name; }
P('wasabi', 'shoyu', 'おさしみ気分');
P('shoyu', 'natto', 'あさごはん');
P('wasabi', 'natto', 'つーんねばー');
P('yakisoba', 'curry', '学食');
P('yakisoba', 'shoyu', 'ソースかしょうゆか');
P('hamigaki', 'mint', 'みがきすぎ');
P('hamigaki', 'choco', '寝るまえの罪');
P('ikasumi', 'milk', 'パンダ');
P('ikasumi', 'vanilla', 'オセロ');
P('gyoza', 'shoyu', 'ぎょうざのタレ');
P('gyoza', 'curry', '中華かインドか');
P('konnyaku', 'concrete', '灰色の青春');
P('concrete', 'milk', '生コン');
P('jikka', 'mu', '上京');
P('jikka', 'shoyu', 'ばあちゃんち');
P('jikka', 'curry', '二日目のカレー');
P('mu', 'vanilla', 'バニラ（半分どこいった）');
P('mu', 'milk', 'うすいミルク');
P('wasabi', 'matcha', 'みどりのワナ');
P('wasabi', 'pistachio', 'どっちがどっち緑');
P('wasabi', 'melon', 'メロンだと思った？');
P('shoyu', 'choco', '茶色いほう当てて');
P('shoyu', 'caramel', 'みたらし');
P('shoyu', 'coffee', '黒い液体ふたつ');
P('natto', 'kinako', '大豆の同窓会');
P('natto', 'curry', '納豆カレー');
P('curry', 'mango', 'ラッシーが飲みたい');
P('curry', 'cheese', 'チーズカレー');
P('ikasumi', 'sesame', 'まっくろくろ');
P('konnyaku', 'gyoza', '鍋のしめ');
P('strawberry', 'milk', 'いちごミルク');
P('choco', 'mint', 'チョコミン党');
P('matcha', 'azuki', '宇治きんとき');
P('matcha', 'milk', 'まっちゃオレ');
P('coffee', 'milk', 'カフェオレ');
P('choco', 'orange', 'オランジェ');
P('peach', 'milk', 'ももミルク');
P('soda', 'lemon', 'レモンスカッシュ');
P('kinako', 'sesame', 'きなごま');
P('suika', 'melon', 'なつやすみ');
P('sakura', 'matcha', 'お花見');
P('wataame', 'soda', 'おまつりの夜');

function baseStem(r) {
  const A = BASE[r.a], B = r.b && BASE[r.b];
  if (!B) return A.name;
  const sp = PAIR_NAMES[r.a + '+' + r.b];
  if (sp) return sp + (r.ratio === 0 ? '（' + A.name + '多め）' : r.ratio === 2 ? '（' + B.name + '多め）' : '');
  // heavier side comes first and stutters: いちいちバニ / いちバニ / バニバニいち
  if (r.ratio === 0) return A.short + A.short + B.short;
  if (r.ratio === 2) return B.short + B.short + A.short;
  return A.short + B.short;
}
export function flavorName(piece) {
  if (!piece || !piece.a) return piece && piece.type === 'poop' ? pieceName(piece) : 'なぞのアイス';
  if (piece.type === 'soft') return pieceName(piece);
  const r = canonRecipe(piece), h = hashStr(pieceKey(piece));
  const A = BASE[r.a], B = r.b && BASE[r.b];
  if (!A) return 'なぞのアイス';
  let core = baseStem(r);
  if (B) {
    const neta = A.neta || B.neta;
    const suf = r.mix ? pickH(neta ? NETA_BLEND_SUF : BLEND_SUF, h) : pickH(neta ? NETA_MARBLE_SUF : MARBLE_SUF, h >>> 3);
    core += (/^[（の]/.test(suf) ? '' : '・') + suf;
  }
  const pre = r.mixins.map((m) => (MIX[m] ? MIX[m].pre : '')).join('');
  if (pre) core = pre + (B ? '・' : '') + core;
  if (r.ribbon && RIB[r.ribbon]) core += ' ' + RIB[r.ribbon].name + pickH(RIBBON_SUF, h >>> 7);
  return core;
}
// short label used inside long result names
function pieceShort(p, bare) {
  if (p.type === 'poop') return p.gold ? '金のうんこ' : 'うんこ';
  if (p.type === 'soft') { const A = BASE[p.a], B = p.b && p.b !== p.a && BASE[p.b]; return (B ? A.short + B.short : A ? A.name : '?') + 'ソフト'; }
  const r = canonRecipe(p), A = BASE[r.a], B = r.b && BASE[r.b];
  const pre = !bare && r.mixins.length ? MIX[r.mixins[0]].pre : '';
  return pre + (B ? A.short + B.short : A.name);
}
export function pieceName(piece) {
  if (!piece) return 'なにか';
  if (piece.type === 'poop') return piece.gold ? '黄金のうんこ（御神体）' : 'しぼりたてうんこ（本物）';
  if (piece.type === 'soft') {
    const A = BASE[piece.a], B = piece.b && piece.b !== piece.a && BASE[piece.b];
    if (!A) return 'なぞのソフト';
    if (!B) return A.name + 'ソフト';
    const x = bIdx(A.id) < bIdx(B.id) ? [A, B] : [B, A];
    const sp = PAIR_NAMES[x[0].id + '+' + x[1].id];
    return (sp || x[0].short + x[1].short) + 'ミックスソフト';
  }
  return flavorName(piece);
}

export function formName(result) {
  const ps = (result && result.pieces) || [], n = ps.length;
  if (!n) return 'からっぽ';
  const ty = ps.map((p) => p.type), np = ty.filter((t) => t === 'poop').length, ns = ty.filter((t) => t === 'soft').length, ni = n - np - ns;
  if (np === n) return ['うんこ', 'ダブルうんこ', 'トリプルうんこ'][n - 1] || 'うんこ';
  if (ni === n) return ['シングル', 'ダブル', 'トリプル'][n - 1] || 'トリプル';
  if (ns === n) { if (n === 1) return ps[0].b && ps[0].b !== ps[0].a ? 'ミックスソフト' : 'ソフトクリーム'; return n === 2 ? 'ダブルソフト' : 'トリプルソフト'; }
  if (np) {
    const top = ty[n - 1] === 'poop', bottom = ty[0] === 'poop';
    if (n === 3 && ty[1] === 'poop' && np === 1) return 'うんこサンド';
    if (np === 2) return top && bottom ? 'うんこではさみ' : top ? 'うんこ二階建て' : 'うんこ土台もり';
    if (top) return n === 2 ? 'うんこのせ' : '頂上うんこ';
    if (bottom) return n === 2 ? 'うんこ土台' : 'うんこの上にも三段';
    return 'うんこ入り';
  }
  // scoops + soft
  if (ty[n - 1] === 'soft' && ns === 1) return n === 2 ? 'ソフトのせ' : 'ダブルのソフトのせ';
  if (ty[0] === 'soft' && ns === 1) return n === 2 ? 'ソフトのうえに玉' : 'ソフト土台のダブル';
  if (n === 3 && ty[1] === 'soft' && ns === 1) return 'ソフトサンド';
  return 'よくばりミックス盛り';
}

const POOP_TITLES = ['しぼりたてうんこ', 'おしり直送とぐろ', '本日のまきまき（本物）', 'シェフのきまぐれ（茶）', '産地直送うんこ', '朝どれうんこ', 'うんこ（時価）', 'ほかほかとぐろ'];
const VSHORT = { waffle: 'ワッフル', chococone: 'チョコがけ', ichigocone: 'いちごコーン', glass: 'ガラス' };
const TOP_VERB = { place: 'のせ', stick: 'ざし', pour: 'がけ', sprinkle: 'まぶし' };
function headTopping(r) {
  const ks = topKinds(r);
  if (!ks.length) return null;
  ks.sort((x, y) => ((TOP[y].neta || 0) - (TOP[x].neta || 0)) || (TOP[y].w - TOP[x].w) || (tIdx(x) - tIdx(y)));
  return { t: TOP[ks[0]], n: ks.length };
}
export function resultName(result) {
  if (!result || !result.pieces || !result.pieces.length) return 'なにものっていない' + ((result && VES[result.vessel] && VES[result.vessel].name) || 'うつわ');
  const h = hashStr(resultKey(result)), ps = result.pieces, n = ps.length, V = VES[result.vessel];
  const head = headTopping(result), form = formName(result);
  const allSame = ps.every((p) => pieceKey(p) === pieceKey(ps[0]));
  const allPoop = ps.every((p) => p.type === 'poop');
  function build(lv) {
    const label = (p) => (lv >= 1 ? pieceShort(p, lv >= 3) : p.type === 'poop' ? (p.gold ? '黄金のうんこ' : pickH(POOP_TITLES, h)) : pieceName(p));
    let body;
    if (allPoop) body = n === 1 ? label(ps[0]) : allSame ? form + (ps[0].gold ? '（純金）' : '（' + pickH(['ほかほか', '本物', '直送', '時価'], h) + '）') : form + '（金まじり）';
    else if (n === 1) body = ps[0].type === 'scoop' ? 'シングル「' + label(ps[0]) + '」' : label(ps[0]);
    else if (allSame) body = form + '「' + label(ps[0]) + '」';
    else body = form + '「' + ps.map((p) => pieceShort(p, lv >= 3)).join('・') + '」';
    let top = '';
    if (head) top = head.t.name + TOP_VERB[head.t.kind] + (head.n > 1 && lv < 3 ? '+' + (head.n - 1) : '') + ' ';
    if (lv >= 4) top = '';
    const v = V && lv < 5 ? '［' + (lv >= 2 && VSHORT[V.id] ? VSHORT[V.id] : V.name) + '］' : '';
    return top + body + v;
  }
  let s = '';
  for (let lv = 0; lv <= 5; lv++) { s = build(lv); if (len(s) <= 40) return s; }
  return Array.from(s).slice(0, 39).join('') + '…';
}

// ===========================================================================
// Special combos (titles). More specific tests come first.
// ===========================================================================
export const SPECIALS = [
  // ---- おしりマシン関連 ----
  { id: 'gold3', title: '黄金の三重塔', bonus: 3000, test: (r) => nP(r) === 3 && golds(r) === 3,
    comment: '金のうんこが三段。確率的には宝くじのほうが近い。もう今日は外に出ないほうがいい。',
    lines: ['さ、三段とも金…！？ あなた、何者ですか', 'これを見たら寿命がのびると聞きました', '写真…いや、拝ませてください'] },
  { id: 'poop3', title: 'とぐろ天守閣', bonus: 300, test: (r) => nP(r) === 3 && poops(r) === 3,
    comment: '三段ぜんぶ うんこ。積んだ人の気持ちを考えると、夜ねむれなくなる。',
    lines: ['三段…ぜんぶ…？', '城だ。これはもう城だ', 'いちばん下のやつが いちばんつらいと思う'] },
  { id: 'goldcandle', title: 'ご本尊', bonus: 800, test: (r) => golds(r) > 0 && hasT(r, 'candle'),
    comment: '金のうんこに ろうそく。お寺で見たことがある気がするが、たぶん気のせい。',
    lines: ['おさいせんは どこに入れれば？', 'ありがたや、ありがたや…', '火を消したら バチが当たりそう'] },
  { id: 'gold', title: '金運上昇', bonus: 500, test: (r) => golds(r) > 0,
    comment: 'ごくまれに出る 金のうんこ。マシンのきげんが良かったらしい。食べものかどうかは、いまも議論中。',
    lines: ['き、金だ……！！', 'まぶしい！ おがんでいいですか？', '金運が上がる音がする！'] },
  { id: 'poopcurry', title: '究極の選択', bonus: 200, test: (r) => poops(r) > 0 && hasB(r, 'curry'),
    comment: 'カレー味のアレか、アレ味のカレーか。人類が長年なやんできた問いに、両方のせという答えが出た。',
    lines: ['どっちが どっちですか', 'ついに決着をつける日がきたか…', '目をつぶって食べたら 負けな気がする'] },
  { id: 'poopchoco', title: 'どっちがどっち', bonus: 150, test: (r) => poops(r) > 0 && (hasB(r, 'choco') || hasT(r, 's_choco')),
    comment: 'チョコと うんこ。見た目はほぼ同じ。ちがいは、湯気が出ているほうが うんこ。',
    lines: ['チョコ…だよね？ 両方チョコだよね？', '湯気が出てるほうは さけます', 'ロシアンルーレットを たのんだ覚えはない'] },
  { id: 'poopbirthday', title: 'ハッピーバースデー（茶）', bonus: 150, test: (r) => poops(r) > 0 && hasT(r, 'candle'),
    comment: 'うんこに ろうそく。誰の誕生日かは不明だが、一生わすれられない日になる。',
    lines: ['だれの誕生日ですか。わたしじゃないです', 'ふーっ…（消していいのか）', 'ねがいごと…「これが夢でありますように」'] },
  { id: 'poopflag', title: '登頂成功', bonus: 150, test: (r) => poops(r) > 0 && hasT(r, 'hata'),
    comment: 'うんこの頂上に はた。そこに山があったから登った、というやつ。',
    lines: ['どこの国の領土になったんですか', '登頂おめでとうございます。おりてきてください', 'てっぺんを取った顔をするな'] },
  { id: 'poopojisan', title: 'おじさん、遭難', bonus: 200, test: (r) => poops(r) > 0 && hasT(r, 'ojisan'),
    comment: '小さいおじさんが うんこの上にいる。本人は「温泉だと聞いて来た」と話している。',
    lines: ['おじさん！ そこはだめだ！ おじさーん！', 'おじさんの顔が 無になってる', '救助を… だれか救助を…'] },
  { id: 'poopplant', title: '有機栽培', bonus: 150, test: (r) => poops(r) > 0 && r.vessel === 'uekibachi',
    comment: '植木ばちに うんこ。農業としては完全に正しい。アイス屋としては完全にまちがっている。',
    lines: ['これは…肥料ですね？', '春になったら 何が生えますか', '園芸店と まちがえたかな…'] },
  { id: 'poopyunomi', title: '茶柱ではない', bonus: 150, test: (r) => poops(r) > 0 && r.vessel === 'yunomi',
    comment: '湯のみに うんこ。立っているのは茶柱ではないし、えんぎも良くない。',
    lines: ['お茶…？ 茶色いけど、お茶…？', '湯気は出てる。出てるけども', 'けっこうなお点前…じゃない'] },
  { id: 'poopchikuwa', title: 'ちくわの穴の使い道', bonus: 150, test: (r) => poops(r) > 0 && r.vessel === 'chikuwa',
    comment: 'ちくわに うんこ。穴があったら入りたい、を物理的に実現した。',
    lines: ['ちくわが かわいそう', 'ちくわは 何もわるいことしてないのに', '穴の使い方が 斬新すぎる'] },
  { id: 'pooptooth', title: 'ビフォーアフター', bonus: 150, test: (r) => poops(r) > 0 && hasB(r, 'hamigaki'),
    comment: '歯みがき粉と うんこ。さわやかさと絶望が、ひとつの器でせめぎ合う。',
    lines: ['きれいにしたいのか よごしたいのか', '口の中が 混乱しています', 'みがいたそばから…'] },
  { id: 'poopireba', title: 'いただきます（入れ歯）', bonus: 150, test: (r) => poops(r) > 0 && hasT(r, 'ireba'),
    comment: '入れ歯が うんこを かんでいる。持ち主が見たら泣く。',
    lines: ['その入れ歯、もう使えませんよ', '先に食べてる人がいる', 'おじいちゃんに なんて説明すれば…'] },
  { id: 'poopmu', title: '有と無', bonus: 150, test: (r) => poops(r) > 0 && hasB(r, 'mu'),
    comment: '「無」と うんこ。なにも無いところに、たしかにそれは有る。哲学の教科書にのせたい。',
    lines: ['無があるから、有がきわだつ…', '見えないほうも 気になります', '存在感の差がすごい'] },
  { id: 'poopmint', title: 'さわやかさの限界', bonus: 100, test: (r) => poops(r) > 0 && (hasT(r, 'mintleaf') || hasB(r, 'mint')),
    comment: 'ミントをそえた うんこ。ミントにも、できることと できないことがある。',
    lines: ['ミントが ぜんぜん仕事できてない', 'そえればいいってもんじゃない', 'さわやか…ではないです'] },
  { id: 'poopdeco', title: 'デコうん', bonus: 100, test: (r) => poops(r) > 0 && anyT(r, 'colorspray', 'hoshi', 'whip', 'cherry', 'macaron'),
    comment: 'かわいくデコった うんこ。かわいくなったかどうかは、見る人の心しだい。',
    lines: ['かざっても うんこは うんこです', '…ちょっと かわいいのが くやしい', '努力の方向が おかしい'] },
  { id: 'poopsand', title: 'うんこサンド', bonus: 150, test: (r) => nP(r) === 3 && poops(r) === 1 && r.pieces[1].type === 'poop',
    comment: 'アイスで うんこを はさんだ。かくしたつもりかもしれないが、湯気でバレている。',
    lines: ['まんなかに 何か いますよね', 'はさめば バレないと思いましたか', '上と下のアイスが かわいそう'] },
  { id: 'poop2', title: 'ダブルとぐろ', bonus: 150, test: (r) => nP(r) === 2 && poops(r) === 2,
    comment: 'うんこの二段がさね。ひとつで十分だったと、だれもが思っている。',
    lines: ['なぜ おかわりを のせた', '二段…？ 二段いる…？', 'おやこですか、これは'] },
  { id: 'poopplain', title: '素材の味', bonus: 100, test: (r) => nP(r) === 1 && poops(r) === 1 && !topKinds(r).length,
    comment: '何もかざらない、ただの うんこ。素材そのものの味を…いや、味わわなくていい。',
    lines: ['シンプル・イズ・ベスト…じゃない', 'ごまかしが いっさいない', 'ある意味、いさぎよい'] },

  // ---- ネタの組み合わせ ----
  { id: 'allmu3', title: '完全なる無', bonus: 300, test: (r) => nP(r) === 3 && onlyBase(r, 'mu') && !topKinds(r).length,
    comment: '「無」の三段がさね。何もない。何もないものが三つある。お代は いただいた。',
    lines: ['…三段、ありますね。見えないけど', 'からっぽの器を 買った気がする', '心で食べます'] },
  { id: 'ojisanfloat', title: 'おじさん、宙に浮く', bonus: 200, test: (r) => onlyBase(r, 'mu') && hasT(r, 'ojisan'),
    comment: '「無」の上に 小さいおじさん。はたから見ると、ただ浮いているおじさんである。',
    lines: ['おじさんが 浮いてる…', '手品ですか？', 'おじさんも ふしぎそうな顔してる'] },
  { id: 'mufloat', title: '浮いてる', bonus: 100, test: (r) => onlyBase(r, 'mu') && topKinds(r).length > 0,
    comment: '「無」にトッピングをのせたら、トッピングだけが宙に浮いて見える。お得感はない。',
    lines: ['トッピングだけ 買ったみたいになってる', 'これ、下になにか ありますよね？', '浮いてる…'] },
  { id: 'mu1', title: '無', bonus: 50, test: (r) => nP(r) === 1 && onlyBase(r, 'mu') && !topKinds(r).length,
    comment: '「無」。カロリーゼロ、味ゼロ、見た目ゼロ。あるのは器と、少しの気まずさ。',
    lines: ['…のってます？', 'うつわだけ もらった気が', 'ダイエットには いいかも'] },
  { id: 'jokyo', title: '上京', bonus: 150, test: (r) => hasB(r, 'jikka', 'mu'),
    comment: '「実家」と「無」。ひとり暮らしを始めた夜の、あの部屋のしずけさ。',
    lines: ['なんか…さみしい味がする', 'おかあさんに 電話しようかな', '実家が 遠くなっていく…'] },
  { id: 'matsuri', title: 'お祭りの屋台', bonus: 300, test: (r) => hasB(r, 'yakisoba') && hasT(r, 'aonori', 'katsuo') && mayoAny(r),
    comment: '焼きそばに 青のり、かつおぶし、マヨネーズ。完ぺきな屋台の味。冷たいことだけが惜しい。',
    lines: ['たいこの音が きこえる…', 'これ、あっためてもらえます？', 'はっぴを着てくれば よかった'] },
  { id: 'yakisobaegg', title: '目玉焼きのせ焼きそば（冷）', bonus: 150, test: (r) => hasB(r, 'yakisoba') && hasT(r, 'medamayaki'),
    comment: '焼きそばに目玉焼き。ごちそうの定番。ただしここはアイス屋で、これは冷たい。',
    lines: ['黄身を くずして食べたい', 'お昼ごはんとして 見れば正解', '冷やし焼きそば…？'] },
  { id: 'aonoriteeth', title: '歯につくやつ', bonus: 100, test: (r) => hasB(r, 'yakisoba') && hasT(r, 'aonori'),
    comment: '焼きそばに青のり。食べたあと、鏡を見るまでが焼きそば。',
    lines: ['あとで 歯を見てもらえますか', 'デートの前には 食べられない', 'ソースのにおいが する…アイスから'] },
  { id: 'breakfast', title: '完全なる朝ごはん', bonus: 300, test: (r) => hasB(r, 'natto') && negiAny(r) && shoyuAny(r),
    comment: '納豆、ねぎ、しょうゆ。朝ごはんとして満点。あとは ごはんと、あたたかさが あればよかった。',
    lines: ['白いごはんを ください', 'まぜる回数は 何回派ですか', 'おはようございます、って感じの味'] },
  { id: 'asagohan', title: 'あさごはん', bonus: 100, test: (r) => hasB(r, 'natto') && shoyuAny(r),
    comment: '納豆としょうゆ。糸をひくアイスという、新しい体験。',
    lines: ['糸が… 糸がのびる…', 'からしは ついてますか', '朝なら ゆるされた'] },
  { id: 'jikkaasa', title: '実家の朝', bonus: 200, test: (r) => hasB(r, 'jikka') && hasT(r, 'medamayaki') && shoyuAny(r),
    comment: '「実家」に目玉焼きと しょうゆ。台所から「起きなさーい」という声がきこえる。',
    lines: ['「早くしないと ちこくするよ」って言われた気が', '目玉焼きは しょうゆ派です', 'パジャマのまま 食べたい'] },
  { id: 'kisei', title: '帰省', bonus: 300, test: (r) => hasB(r, 'jikka') && hasT(r, 'takuan') && r.vessel === 'yunomi',
    comment: '湯のみに「実家」、たくあんをそえて。こたつと みかんと、つけっぱなしのテレビの味。',
    lines: ['「いつまで いられるの」って聞かれた気がする', 'ただいま…', 'たたみの においがする'] },
  { id: 'osashimi', title: 'おさしみ不在', bonus: 150, test: (r) => hasB(r, 'wasabi') && shoyuAny(r),
    comment: 'わさびと しょうゆ。準備はできている。主役のおさしみだけが、来ていない。',
    lines: ['おさしみは あとから来ますか？', 'つーんと きて、しょっぱい', 'マグロを 持ってくれば よかった'] },
  { id: 'wasabi3', title: 'なみだの三段', bonus: 150, test: (r) => nP(r) === 3 && onlyBase(r, 'wasabi'),
    comment: 'わさびの三段がさね。食べた人は かならず泣く。感動ではない。',
    lines: ['はなが…はなが…！', '泣いてないです。わさびです', '三段は ばつゲームの量'] },
  { id: 'yakumi', title: '薬味セット', bonus: 150, test: (r) => hasB(r, 'wasabi') && negiAny(r),
    comment: 'わさびと ねぎ。そばか、冷ややっこが あればよかった。薬味だけが集まってしまった。',
    lines: ['そばは どこですか', '薬味だけで 食べるのは はじめて', '主役を 呼んできてください'] },
  { id: 'curryegg', title: 'カレーに目玉焼き派', bonus: 150, test: (r) => hasB(r, 'curry') && hasT(r, 'medamayaki'),
    comment: 'カレーに目玉焼きをのせる派のための一品。冷たいカレーという点は、目をつぶってほしい。',
    lines: ['わかってる。のせる派なんですね', '黄身をまぜると まろやか…冷たいけど', 'スプーンを もう一本'] },
  { id: 'ebicurry', title: 'エビフライカレー', bonus: 200, test: (r) => hasB(r, 'curry') && hasT(r, 'ebifry'),
    comment: 'カレーにエビフライ。こどもの夢。アイス屋で かなうとは だれも思っていなかった。',
    lines: ['お子さまランチの 最終形態だ', 'しっぽまで 食べる派です', 'ごうかすぎる…冷たいけど'] },
  { id: 'teethcare', title: 'おやすみ前のお手入れ', bonus: 200, test: (r) => hasB(r, 'hamigaki') && hasT(r, 'ireba'),
    comment: '歯みがき粉に 入れ歯。洗面所のコップの中を、そのまま再現した。',
    lines: ['これ、うちの洗面所で 見た', 'おじいちゃんの コップだ…', 'ぴかぴかに なりそう'] },
  { id: 'ohaguro', title: 'お歯黒', bonus: 150, test: (r) => hasB(r, 'ikasumi') && hasT(r, 'ireba'),
    comment: 'いかすみに 入れ歯。まっ黒にそまった歯は、むかしの おしゃれ。',
    lines: ['歯が…まっくろに…', '平安時代なら モテた', 'みがいても 落ちないやつ'] },
  { id: 'irebabite', title: '噛み合わせ', bonus: 100, test: (r) => T(r, 'ireba') >= 2,
    comment: '入れ歯が ふたつ以上。アイスの上で カチカチと 会話している。',
    lines: ['入れ歯どうしで しゃべってません？', 'どっちが だれのですか', 'カチカチ うるさい'] },
  { id: 'kouji', title: '工事現場', bonus: 300, test: (r) => hasB(r, 'concrete') && hasT(r, 'neji') && hasM(r, 'jari'),
    comment: 'コンクリートに じゃりと ネジ。ヘルメットをかぶって食べること。安全第一。',
    lines: ['ヘルメットを かしてください', '歯が… 歯が欠ける…', 'かたまる前に 食べないと'] },
  { id: 'kiso', title: '基礎工事', bonus: 100, test: (r) => nP(r) >= 2 && onlyBase(r, 'concrete'),
    comment: 'コンクリートの重ね打ち。この上になら 家が建つ。',
    lines: ['じょうぶそうですね。食べものとしては こまる', '何階建てになる予定ですか', '重い。物理的に 重い'] },
  { id: 'diy', title: '日曜大工', bonus: 100, test: (r) => T(r, 'neji') >= 3,
    comment: 'ネジが 三本以上。アイスは しっかり固定された。何に、とは聞かないでほしい。',
    lines: ['ドライバーも つけてください', 'しっかり とまってますね', '鉄分は とれそう'] },
  { id: 'kawara', title: '河原', bonus: 100, test: (r) => hasM(r, 'jari') && hasB(r, 'konnyaku'),
    comment: 'こんにゃくに じゃり。川あそびで ころんだときの、口の中の味。',
    lines: ['じゃりっ…て いった', '河原で ころんだ日を思い出す', '石は 食べものじゃないです'] },
  { id: 'oden', title: 'おでん（冷）', bonus: 200, test: (r) => r.vessel === 'chikuwa' && hasB(r, 'konnyaku'),
    comment: 'ちくわに こんにゃく。おでんの具が そろいつつある。からしと あたたかさが たりない。',
    lines: ['だいこんは ありますか', 'コンビニのレジ横の においがする', 'あっためますか、って聞いてほしかった'] },
  { id: 'chiichiku', title: 'ちくわチーズ', bonus: 100, test: (r) => r.vessel === 'chikuwa' && hasB(r, 'cheese'),
    comment: 'ちくわの穴に チーズ。お弁当のすきまをうめる、あの名わき役。アイスだけど。',
    lines: ['お弁当のすみっこに いるやつだ', 'これは ふつうに 合う気がする', 'おつまみですか？'] },
  { id: 'hachiue', title: '鉢植え', bonus: 200, test: (r) => r.vessel === 'uekibachi' && hasT(r, 'mintleaf') && (hasB(r, 'choco') || hasM(r, 'cookie') || hasM(r, 'brownie')),
    comment: '植木ばちに チョコの土、ミントの芽。水をやりたくなるが、やってはいけない。',
    lines: ['水は 一日一回ですか？', '日当たりのいいところに 置きます', '食べるのが もったいない'] },
  { id: 'negifarm', title: 'ねぎ栽培', bonus: 150, test: (r) => r.vessel === 'uekibachi' && hasT(r, 'naganegi'),
    comment: '植木ばちに 長ねぎ。切っても また生えてくる、節約のみかた。',
    lines: ['これ、育ちますよね', 'ベランダで やってるやつだ', 'しゅうかくは いつですか'] },
  { id: 'gyozateishoku', title: 'ぎょうざ定食', bonus: 150, test: (r) => hasB(r, 'gyoza') && shoyuAny(r),
    comment: 'ぎょうざに しょうゆ。ラー油と お酢も ほしいところ。ごはんは大もりで。',
    lines: ['ライス 大もりで', 'ラー油は ないんですか', 'にんにく 入ってます？ このあと人に会うんですが'] },
  { id: 'panda', title: 'パンダ', bonus: 100, test: (r) => hasB(r, 'ikasumi') && anyB(r, 'milk', 'vanilla'),
    comment: '白と黒。パンダか、オセロか、おそうしきか。見る人の心が ためされる。',
    lines: ['白黒 はっきりしてますね', 'パンダだ。かわいい。…いかすみ？', '角を取ったら 勝ちですか'] },
  { id: 'migakisugi', title: 'みがきすぎ', bonus: 100, test: (r) => hasB(r, 'hamigaki') && (hasB(r, 'mint') || hasT(r, 'mintleaf')),
    comment: '歯みがき粉に ミント。口の中が 北極になる。',
    lines: ['すーすー しすぎて 息が冷たい', '歯医者さんの 味がする', 'これは のみこんで いいやつ？'] },
  { id: 'hinomaru', title: '日の丸', bonus: 100, test: (r) => T(r, 'umeboshi') === 1 && topKinds(r).length === 1 && nP(r) === 1 && (onlyBase(r, 'milk') || onlyBase(r, 'vanilla')),
    comment: '白いアイスの まんなかに 梅干しひとつ。お弁当箱で見たことのある景色。',
    lines: ['おべんとうだ…', 'すっぱ！ あまっ！ すっぱ！', 'ごましおも ほしい'] },
  { id: 'ochauke', title: 'お茶うけ', bonus: 150, test: (r) => r.vessel === 'yunomi' && hasB(r, 'matcha') && anyT(r, 'takuan', 'umeboshi'),
    comment: '湯のみに まっちゃ、つけものをそえて。えんがわで 食べたい。',
    lines: ['えんがわは どこですか', 'ほっ…と しない。冷たい', 'おばあちゃんちの 三時'] },
  { id: 'ocha', title: 'お茶（固体）', bonus: 50, test: (r) => r.vessel === 'yunomi' && nP(r) === 1 && onlyBase(r, 'matcha') && !topKinds(r).length,
    comment: '湯のみに まっちゃアイス。飲もうとしても 出てこない。',
    lines: ['ずずっ…出てこない', 'お茶を かためたんですか', 'ゆのみで 食べると 三割おいしい'] },
  { id: 'wataamestick', title: 'わたあめ（正式）', bonus: 100, test: (r) => hasB(r, 'wataame') && hasT(r, 'waribashi'),
    comment: 'わたあめに わりばし。これが正しい姿。アイスにする必要は なかった。',
    lines: ['これこれ、わりばしが 本体', 'お祭りで 買ったやつだ', 'ふくろに 入れてほしい'] },
  { id: 'nekomanma', title: 'ねこまんま', bonus: 100, test: (r) => hasT(r, 'katsuo') && shoyuAny(r),
    comment: 'かつおぶしと しょうゆ。ねこが よってくる。お客さんは はなれていく。',
    lines: ['ねこが ついてきたんですが', 'かつおぶしが おどってる', 'ごはんに かけたい'] },
  { id: 'tanuki', title: 'たぬき（そば抜き）', bonus: 100, test: (r) => hasM(r, 'tenkasu', 'negi'),
    comment: '天かすと ねぎ。たぬきそばから そばを ぬいたもの。つまり、ほぼ何もない。',
    lines: ['そばは？', 'つゆも ください', 'サクサクは してる'] },
  { id: 'ago', title: 'あごのトレーニング', bonus: 100, test: (r) => hasM(r, 'wagomu') && (hasM(r, 'mochi') || hasM(r, 'gummy')),
    comment: '輪ゴムと もちもちの具。かんでも かんでも 終わらない。あごが きたえられる。',
    lines: ['まだ かんでます', 'のみこむ タイミングが わからない', 'あごが 筋肉痛になりそう'] },
  { id: 'eyes', title: 'こっちを見ている', bonus: 100, test: (r) => T(r, 'medamayaki') >= 2,
    comment: '目玉焼きが ふたつ以上。完全に 目が合う。食べにくい。',
    lines: ['目が 合うんですけど', 'にらまれてる…', 'ウインクさせて いいですか'] },
  { id: 'ojisankai', title: 'おじさんの集会', bonus: 300, test: (r) => T(r, 'ojisan') >= 3,
    comment: '小さいおじさんが 三人以上。なにかを話し合っているが、声が小さくて きこえない。',
    lines: ['なにか 会議してますよ', 'いちばん右のおじさんが 議長っぽい', 'つれて帰って いいんですか'] },
  { id: 'ojisankasa', title: 'おじさん、雨宿り', bonus: 150, test: (r) => hasT(r, 'ojisan', 'kasa'),
    comment: '小さいおじさんに かさ。ソースが ふってきても あんしん。',
    lines: ['おじさん、ぬれなくて よかったね', 'かさの持ち方が 上品', '雨、ふってないけど'] },
  { id: 'ojisankuni', title: 'おじさん、建国', bonus: 150, test: (r) => hasT(r, 'ojisan', 'hata'),
    comment: '小さいおじさんが はたを立てた。このアイスは 今日から おじさんの国である。',
    lines: ['国歌は ありますか', '入国しんさは 必要ですか', 'おじさんが ほこらしげ'] },
  { id: 'ebihaka', title: 'エビフライ定食（ごはん抜き）', bonus: 100, test: (r) => T(r, 'ebifry') >= 2,
    comment: 'エビフライが 二本以上。ごうかである。アイスの上でなければ。',
    lines: ['タルタルソースは？', 'キャベツの千切りも ください', '二本は うれしい。場所が おかしい'] },
  { id: 'poripori', title: 'ぽりぽり', bonus: 100, test: (r) => T(r, 'takuan') >= 4,
    comment: 'たくあんを 四枚以上。音だけなら、いちばん おいしそう。',
    lines: ['ぽりぽりぽりぽり', 'ごはんが ほしくなる音', '黄色い…'] },
  { id: 'cakemodoki', title: 'ケーキのつもり', bonus: 100, test: (r) => T(r, 'candle') >= 3,
    comment: 'ろうそくが 三本以上。とける。火の熱で、ふつうに とける。',
    lines: ['ふーっ… 何歳の設定ですか', 'とけてます！ 火で とけてます！', 'ハッピーバースデー、だれか'] },
  { id: 'allneta', title: 'まともな部分がない', bonus: 300,
    test: (r) => VES[r.vessel] && VES[r.vessel].neta && nP(r) > 0 && r.pieces.every(pieceAllNeta) && topKinds(r).length > 0 && topKinds(r).every((k) => TOP[k].neta),
    comment: '器も、中身も、かざりも、ぜんぶネタ。どこから食べても ハズレ。むしろ当たり。',
    lines: ['どこにも 逃げ場がない', 'ぜんぶ おかしい。ぜんぶだ', 'ここまで来ると 作品です'] },

  // ---- まともな組み合わせ（ごほうび）----
  { id: 'chocomin', title: 'チョコミン党', bonus: 100, test: (r) => hasB(r, 'mint') && (hasM(r, 'chocochip') || hasB(r, 'choco')),
    comment: 'チョコとミント。好きな人は とことん好き。きらいな人は「歯みがき粉」と言う。',
    lines: ['党員です。入党しますか？', 'これを歯みがき粉と言う人とは わかりあえない', 'すーっとして、あまい。正義'] },
  { id: 'ichigozukushi', title: 'いちごづくし', bonus: 100, test: (r) => hasB(r, 'strawberry') && hasT(r, 'ichigo') && (hasT(r, 's_ichigo') || hasR(r, 'r_ichigo') || hasM(r, 'ichigobits')),
    comment: 'いちごに いちごをのせて、いちごをかけた。いちご農家が 泣いてよろこぶ。',
    lines: ['いちごの上に いちご！', 'ぜんぶ いちご。しあわせ', 'いちごの国に 来たみたい'] },
  { id: 'wanokokoro', title: '和のこころ', bonus: 150, test: (r) => hasB(r, 'matcha') && (hasB(r, 'azuki') || hasB(r, 'kinako')) && (hasM(r, 'mochi') || hasT(r, 'kinakoko') || hasR(r, 'r_kuromitsu')),
    comment: 'まっちゃ、あずき、きなこ、もち。ちゃんとした甘味どころの味。この店でも出せたのか。',
    lines: ['お、ちゃんとしてる…！', 'おちゃが ほしくなりますね', 'この店、まともな物も 作れるんだ'] },
  { id: 'chocoboryoku', title: 'チョコの暴力', bonus: 100, test: (r) => hasB(r, 'choco') && (hasM(r, 'chocochip') || hasM(r, 'brownie')) && anyT(r, 's_choco', 'chocospray', 'chocobou'),
    comment: 'チョコにチョコを入れて、チョコをかけた。はなぢに 注意。',
    lines: ['チョコしか ない。さいこう', 'はなぢ 出そう', 'カカオ農園に かんしゃ'] },
  { id: 'natsuyasumi', title: 'なつやすみ', bonus: 100, test: (r) => hasB(r, 'suika') && (hasB(r, 'soda') || hasB(r, 'melon')) && hasT(r, 'kasa'),
    comment: 'すいかと ソーダに、かさ。プールのあとの、あの だるい午後の味。',
    lines: ['宿題は まだ やってません', 'セミの声が きこえる…', '夏が 来た！'] },
  { id: 'morisugi', title: '盛りすぎ注意報', bonus: 200, test: (r) => topKinds(r).length >= 10,
    comment: 'トッピングを 十種類以上。もはや下のアイスは 見えない。考古学者を 呼んでほしい。',
    lines: ['アイスは どこですか', 'ほり出さないと 食べられない', 'ぜんぶ のせ、って言ったのは だれ'] },
];
export function findSpecial(result) {
  if (!result || !result.pieces) return null;
  for (let i = 0; i < SPECIALS.length; i++) { try { if (SPECIALS[i].test(result)) return SPECIALS[i]; } catch (e) { /* malformed result: ignore */ } }
  return null;
}

// ===========================================================================
// Picture-book comments (deterministic)
// ===========================================================================
const COMMENTS = {
  poop: [
    '{v}に盛られた うんこ。ほかほか。作った人は 手を洗ってほしい。',
    'おしりから出たものを 器に盛る。それを料理と呼ぶかは、この店の方針による。',
    'どう見ても うんこ。においは しないらしいが、たしかめた人は いない。',
    '{t}をそえた うんこ。そえても うんこ。',
    'まきが きれい。ほめるところが そこしかない。',
    '当店では これもアイスと同じあつかいです。同じあつかいにしないでほしい。',
    'アイスの となりに うんこ。となりに置かれたアイスの 気持ちを考えたい。',
    '湯気が立っている。冷たいアイスの店で、これだけが あたたかい。',
  ],
  netaHeavy: [
    'まともな材料のほうが 少ない。{f}を中心に、まちがいが 重なっている。',
    '{t}に {f}。だれが止めても 作ったと思う。',
    'ネタにネタを重ねた結果、だれも食べ方が わからない。',
    '作った人は 満足そうだった。食べた人は 無言だった。',
    '冷蔵庫のあまりもので 作ったほうが、まだ まとまる。',
    '「攻めすぎ」という ことばは、このためにある。',
  ],
  netaBase: [
    '{f}。アイスにしていいものと いけないものの、ちょうど境目。',
    '{f}の アイス。一口目で 後悔し、三口目で なれる。',
    '「意外といける」と言う人が、十人にひとり いる。',
    '{f}。まずくはない。おいしくもない。ただ、{f}。',
    '冷たい {f}。あたたかい {f}を 知っている人ほど つらい。',
    '罰ゲームに ちょうどいいと 評判。',
  ],
  netaTop: [
    '{t}がのった {form}。{t}さえ なければ ふつうだった。',
    'かわいいアイスに {t}。画竜点睛の 逆。',
    '{t}を のせる勇気。食べる勇気は また別の話。',
    'アイスは まとも。{t}が すべてを 持っていった。',
    '{t}は かざりです。…かざりですよね？',
    '{t}と アイスの 出会い。出会わなくても よかった。',
  ],
  netaVessel: [
    '器が {v}。中身が どれだけまともでも、器が {v}。',
    '{v}に盛ると、なんでも それっぽく…ならない。',
    '{v}で 出されたときの、お客さんの顔を 見てほしい。',
    'コーンを切らしたわけではない。あえての {v}。',
  ],
  many: [
    'トッピングが 多すぎて、主役が だれか わからない。',
    'のせられるだけ のせた。重力との たたかいに 勝った一品。',
    '「ぜんぶのせ」を 本当にやる人が いるとは。',
    '下のアイスは たぶん {f}。もう 見えない。',
  ],
  triple: [
    '三段がさね。たおれる前に 食べきる、時間との勝負。',
    '下から順に 味がかわる、ぜいたくな 塔。',
    'ゆらゆら ゆれる 三段。見ているだけで はらはらする。',
    'いちばん上は {top}。そこまで たどりつくころには とけている。',
    '三つの味を いっぺんに。よくばりは 正義。',
  ],
  double: [
    '二段がさね。上と下で 味がちがうと、ちょっと うれしい。',
    'ダブルは 正義。シングルで がまんできた ためしがない。',
    '下の段に とけた上の段が しみる。そこが いちばん おいしい。',
    '二つの味の さかい目が、じつは 本体。',
  ],
  softmix: [
    '二色のミックスソフト。ねじれの さかい目を なめるのが 通。',
    'どっちの味か まよったら、両方。かしこい 選択。',
    'ぐるぐる まざった 二色。巻いた人の うでが 出る。',
  ],
  soft: [
    'ソフトクリーム。てっぺんの ツノが 立っていれば、一人前。',
    'ぐるぐる巻いた {f}。巻きが きれいだと、味も 三割ます。',
    'ソフトは とけるのが 早い。写真をとっている場合ではない。',
    'ツノの先を 最初に食べる。それが しあわせ。',
  ],
  mixed: [
    '{f}。まぜてみたら、ちゃんと おいしそうに なった。',
    'プレートの上で 生まれた、オリジナルの味。名前は 自動でつきました。',
    'まぜる前より おいしい。まぜた人の 手がらです。',
    'ふたつの味が なかよくなった。色も きれい。',
    '具と リボンが 入って、ひとくちごとに 味がかわる。',
  ],
  plainTop: [
    '{t}がのった {form}。ふつうに かわいい。ふつうに おいしい。',
    '{f}に {t}。まちがいのない 組み合わせ。',
    'ショーケースに かざりたい、お手本のような 一品。',
    'こういうので いいんだよ、という 見た目。',
    '{t}の ひとてまが、うれしい。',
  ],
  plain: [
    '{f}の {form}。なにも足さない、なにも引かない。',
    'シンプルな {f}。まよったら これ。',
    '{v}に {f}。きほんの き。',
    'かざり気は ないが、まっすぐ おいしい。',
    'ふつう。この店では「ふつう」は ほめことば。',
  ],
};
export function resultComment(result) {
  if (!result || !result.pieces || !result.pieces.length) return 'うつわだけ。まだ何も はじまっていない。';
  const sp = findSpecial(result);
  if (sp) return sp.comment;
  const h = hashStr(resultKey(result) + '#c'), ps = result.pieces, n = ps.length, V = VES[result.vessel];
  const head = headTopping(result), ks = topKinds(result);
  const netaTops = ks.filter((k) => TOP[k].neta), netaPieces = ps.filter(pieceIsNeta);
  const netaTotal = netaTops.length + netaPieces.length + (V && V.neta ? 1 : 0);
  let cat;
  if (poops(result)) cat = 'poop';
  else if (netaTotal >= 3) cat = 'netaHeavy';
  else if (netaPieces.length) cat = 'netaBase';
  else if (netaTops.length) cat = 'netaTop';
  else if (V && V.neta) cat = 'netaVessel';
  else if (ks.length >= 5) cat = 'many';
  else if (n === 3) cat = 'triple';
  else if (n === 2) cat = 'double';
  else if (ps[0].type === 'soft') cat = ps[0].b && ps[0].b !== ps[0].a ? 'softmix' : 'soft';
  else if (ps[0].b || (ps[0].mixins && ps[0].mixins.length) || ps[0].ribbon) cat = 'mixed';
  else cat = ks.length ? 'plainTop' : 'plain';
  const netaP = netaPieces.find((p) => p.type !== 'poop') || ps[0];
  const fSrc = cat === 'netaBase' || cat === 'netaHeavy' ? netaP : ps[0];
  let f = fSrc.type === 'scoop' && !fSrc.b ? flavorName({ type: 'scoop', a: fSrc.a }) : pieceShort(fSrc);
  if (cat === 'netaBase') { const nb = pieceBases(netaP).find((b) => BASE[b].neta); if (nb) f = BASE[nb].name; }
  const tName = cat === 'netaTop' ? TOP[netaTops[0]].name : head ? head.t.name : 'かざり';
  let list = COMMENTS[cat];
  if (cat === 'poop' && !head) list = list.filter((s) => s.indexOf('{t}') < 0);
  if (cat === 'netaHeavy' && !head) list = list.filter((s) => s.indexOf('{t}') < 0);
  return pickH(list, h).replace(/\{f\}/g, f).replace(/\{t\}/g, tName).replace(/\{v\}/g, V ? V.name : 'うつわ').replace(/\{form\}/g, formName(result)).replace(/\{top\}/g, pieceShort(ps[n - 1]));
}

// ===========================================================================
// Order text
// ===========================================================================
function orderPiece(p) {
  if (!p) return 'なにか';
  if (p.type === 'poop') return p.gold ? 'おしりマシンの「金のアレ」' : 'おしりマシンの「アレ」';
  if (p.type === 'soft') {
    if (!p.a) return 'ソフトクリーム';
    const A = BASE[p.a], B = p.b && p.b !== p.a && BASE[p.b];
    return B ? A.name + '＆' + B.name + 'のミックスソフト' : A.name + 'ソフト';
  }
  if (!p.a) return 'おすすめの味';
  const A = BASE[p.a], B = p.b && p.b !== p.a && BASE[p.b];
  let s = A.name;
  if (B) {
    const rt = p.ratio == null ? 1 : p.ratio;
    s = A.name + '＋' + B.name + '（' + (rt === 0 ? A.name + '多め' : rt === 2 ? B.name + '多め' : '半々') + (p.mix == null ? '' : p.mix ? '・よくまぜ' : '・マーブル') + '）';
  }
  if (p.mixins && p.mixins.length) s += '\n' + p.mixins.map((m) => MIX[m].name).join('と') + '入り';
  if (p.ribbon && RIB[p.ribbon]) s += (p.mixins && p.mixins.length ? '、' : '\n') + RIB[p.ribbon].name + 'リボン';
  return s;
}
function orderPieceShort(p) {
  if (!p) return 'なにか';
  if (p.type === 'poop') return '「アレ」';
  if (p.type === 'soft') return p.a ? (p.b && p.b !== p.a ? BASE[p.a].short + BASE[p.b].short + 'ミックスソフト' : BASE[p.a].name + 'ソフト') : 'ソフト';
  if (!p.a) return 'おすすめ';
  let s = BASE[p.a].name + (p.b && p.b !== p.a ? '＋' + BASE[p.b].name : '');
  if (p.mixins && p.mixins.length) s += '（' + p.mixins.map((m) => MIX[m].name).join('・') + '）';
  if (p.ribbon && RIB[p.ribbon]) s += '〜' + RIB[p.ribbon].name;
  return s;
}
const OMAKASE = ['おまかせで！', 'なんでもいいです。ほんとに なんでも', 'あなたの おすすめを', 'いちばん自信のあるやつ', '店長の きまぐれで'];
// order content only (no customer flavoring). up to ~3-4 short lines. full: every topping by name (the ticket)
export function orderBody(order, full) {
  if (!order) return 'おまかせで！';
  const ps = order.pieces || [], n = ps.length, V = order.vessel && VES[order.vessel];
  if (order.any || !n) return (V ? V.name + 'で、' : '') + pickH(OMAKASE, hashStr(JSON.stringify(order.toppings || []) + (order.vessel || '')));
  const lines = [];
  const form = formName({ pieces: ps });
  const same = n > 1 && ps.every((p) => p.a && JSON.stringify(p) === JSON.stringify(ps[0]));
  const allPoop = ps.every((p) => p.type === 'poop');
  if (n === 1) lines.push((V ? V.name + 'で、' : '') + orderPiece(ps[0]));
  else if (allPoop) lines.push((V ? V.name + 'で、' : '') + 'おしりマシンの「アレ」を\n' + (n === 2 ? '二段' : '三段') + 'で');
  else if (same) lines.push((V ? V.name + 'で、' : '') + orderPieceShort(ps[0]) + 'の' + form);
  else { lines.push((V ? V.name + 'の' : '') + form + '。下から'); ps.forEach((p, i) => lines.push('①②③④'.charAt(i) + orderPieceShort(p))); }
  const tops = (order.toppings || []).filter((t) => TOP[t]);
  if (tops.length) {
    const names = tops.map((t) => TOP[t].name);
    lines.push('トッピングは ' + (names.length > 4 && !full ? names.slice(0, 4).join('・') + ' ほか' + (names.length - 4) + 'こ' : names.join('・')));
  }
  return lines.join('\n');
}
// full bubble text. With a customer: wrapped in one of their order templates (chosen deterministically from the order).
export function orderText(order, cust) {
  const body = orderBody(order);
  const L = cust && cust.lines && cust.lines.order && cust.lines.order.length ? cust.lines.order : null;
  if (!L) return body;
  const tpl = pickH(L, hashStr(body + (cust.id || '')));
  return tpl.indexOf('{order}') >= 0 ? tpl.replace('{order}', body) : tpl + '\n' + body;
}

// ===========================================================================
// Customers
// ===========================================================================
const DEF = {
  greet: ['こんにちは〜', 'すみませーん', 'やってますか？', 'いいにおい…', 'あ、あいてる'],
  order: ['{order}\nおねがいします！', 'えっと…\n{order}\nで！', '{order}\nください'],
  wait: ['まだかな…', 'わくわく', '…（じーっ）', 'とけないうちに おねがいします', 'うしろ、並んでないけど いそいで'],
  r5: ['さいこう！！', 'これこれ！ これが食べたかった！', '天才の しわざだ…', 'おかわりを 前提に 生きていきます'],
  r4: ['おいしい！', 'いいね、すごくいい', 'また来ます', 'ちゃんとしてる…！'],
  r3: ['うん、ふつうに おいしい', 'まあ、こんなもんかな', 'わるくないです', 'なんか おしい'],
  r2: ['うーん…', 'たのんだのと ちょっと ちがうような', 'これは…うん…', '次に 期待します'],
  r1: ['……', 'これは たのんでない', 'え、なにこれ', 'かえります'],
  neta: ['なんか 変なの 入ってない？', 'これ、食べもの…？', '新しい…のか…？', '勇気がいる 味'],
  melted: ['とけてる…', 'これは スープですか', '手が べたべたです', 'もはや 飲みもの'],
  wrong: ['たのんだのと ちがう…', 'うつわ、これだっけ？', '注文、きいてました？'],
  toppled: ['いま、落ちましたよね', '見てましたよ、たおれるところ', '床のぶんも はらうんですか？'],
  bye: ['ごちそうさま〜', 'また きます', 'ばいばーい', 'では…'],
  poopOrdered: ['これです、これ', 'まきが いいですね', '注文どおりです。問題は そこじゃない気もしますが', 'ほかほかだ…'],
};
const POOP_LINES = {
  scream: ['ぎゃああああああ！！', 'うんこだーーーー！！！', 'なんで！？ なんで うんこ！？', 'ほ、ほんものだ！！ ほんものだ これ！！', 'ゆ、湯気が でてる！！ ほかほかだ！！'],
  faint: ['……（ばたり）', 'あ、これは…むり……（ばたり）', '目の前が…茶色に……', 'きゅう……', 'とぐろが… まわって 見える……'],
  angry: ['ふざけるな！！ 帰る！！', '店長を呼べ！！ …あなたが店長？', '保健所に 電話します', '二度と来るか！ …（でも ちょっと気になる）', 'これが この店の こたえか！！'],
  rave: ['こ、これは……うまい！！！', 'このコク…この湯気…本物だ！', 'シェフを呼んでくれ。あくしゅがしたい', 'まきが…まきが 完ぺきだ……', 'まきの 角度が いい。しょくにんの しごとだ', 'とぐろに まよいが ない。みごとだ'],
  calm: ['…うんこですね', 'ああ、はい。うんこ', 'そういう日も ありますよね', 'いちおう聞きますけど、これは うんこですか', 'けっこうな お手前で。…もちかえりは しません', 'お気もちは うれしいです。お気もちは'],
  cry: ['うっ…うっ…なんで……', 'アイスって 言ったのに……', 'おかあさーーん！', 'たのしみに してたのに……', 'アイスの かお して なかった……'],
  philosophy: ['…アイスとは、何か。', 'これをアイスと呼ぶ 勇気。それが 問われている', '器に盛れば、すべては料理である。…か？', '私はいま、ためされている', 'うんこが アイスの上に あるのではない。アイスが うんこの下に あるのだ', '出すものと 出されるもの。その ちがいは どこに あるのか'],
};
const POOP_PREFIX = { scream: 'ぎゃあああ！\n', faint: 'うーん…（ばたり）\n', angry: 'ふざけるな！\n', rave: 'こ、これは…！\n', calm: 'ふむ。\n', cry: 'うっ…うっ…\n', philosophy: '…なるほど。\n' };
const POOP_ANIM = { scream: ['scream', 'scream'], faint: ['faint', 'faint'], angry: ['leave', 'angry'], rave: ['rave', 'rave'], calm: ['meh', 'hmm'], cry: ['cry', 'sad'], philosophy: ['meh', 'hmm'] };
// What the pressure gauge of the back machine did to it (1 thin and runny, 2 glossy, 3 oversized), answered by temperament.
// (When it was ordered, the connoisseur lines under `rave` are used whoever ordered it.)
const POOP_ZONE = [null, {
  rave: ['む… ゆるい。圧が たりて いない', 'きょうの あれは 元気が ないな。メーターを 見たまえ', '細い。だが 細さにも 味は… いや、ないな'],
  calm: ['…ゆるい ですね', 'ほそい うんこ ですね。おだいじに', 'げんきの ない うんこ ですね'],
  philosophy: ['形を たもてぬ ものを、うんこと 呼べるか', 'ゆるさ とは、あきらめの 形である'],
  scream: ['ぎゃあ！ しかも ゆるいーー！！', 'ほそっ！！ なんか ほそい！！'],
  angry: ['しかも ゆるい！！ せめて ちゃんと 出せ！', '手ぬきの うんこを 出すな！！'],
  faint: ['ゆ、ゆるい……（ばたり）'],
  cry: ['ゆるい…… かなしい……', 'げんきの ない うんこ…… ぼくみたい……'],
}, {
  rave: ['この つや… この 湯気… 圧が 完ぺきだ', 'メーターの みどりで 出しましたね？ わかります', 'ひかっている… うんこが ひかっている……！'],
  calm: ['つやつや ですね。…うんこ ですけど', 'できたて なのは わかりました。お気もちだけ いただきます', 'ていねいな しごと ですね。ほうこうは まちがってますが'],
  philosophy: ['美しい。だが 美しければ ゆるされるのか', 'つやは 心を うつす。では この つやは、だれの 心か'],
  scream: ['ぎゃああ！ しかも つやつや してるーー！！', 'ひかってる！ うんこが ひかってる！！'],
  angry: ['ていねいに 作るな！！ こんな ものを！', 'なぜ そこに 全力を 出した！！'],
  faint: ['湯気が… 湯気が 見える……（ばたり）'],
  cry: ['ほかほか なのが よけいに かなしい……', 'つやつや してる…… なんで……'],
}, {
  rave: ['でかい！ ごうかいだ！ …だが 品が ない', '大は 小を かねる。うんこでも、だ', 'ためすぎ ましたね。いきおいは 買います'],
  calm: ['大きい ですね。…たのんで ませんけど', 'はくりょくは ありますね。はくりょく だけは', 'うつわから はみ出て ますよ'],
  philosophy: ['大きければ よい というものでは ない。うんこも、人生も', 'あふれるもの。それを 人は 業と 呼ぶ'],
  scream: ['でっかーーー！！！', 'ぎゃああ！ おおきい！ おおきすぎる！！'],
  angry: ['なんだ この 量は！！ いやがらせか！！', '大もりを たのんだ おぼえは ない！！'],
  faint: ['お、おおきい……（ばたり）'],
  cry: ['おおきいよぉ……', 'こんなに いらない……'],
}];
// gold, by temperament
const GOLD_KIND = {
  rave: ['金の まき……！ 生きていて よかった', 'これを 待って 30年。なみだで 前が 見えない'],
  calm: ['金 ですね。…金の うんこ ですね', 'きれい ですね。うんこ ですけど'],
  philosophy: ['金は うんこか。うんこは 金か。答えは 器の 中に ある', 'かがやきは 本質を かえない。…かえるのか？'],
  scream: ['ぎゃあ！ きんぴか！！ でも うんこーー！！', 'ひかってる！ すごい！ でも うんこ！！'],
  angry: ['ふざけ… き、金？ ……話を 聞こう', '金なら ゆるされると 思うな！ …ちょっと 見せて'],
  faint: ['まぶし……（ばたり）', '金の…… うん……（ばたり）'],
  cry: ['きれい…… でも うんこ……', 'ぴかぴか…… なのに かなしい……'],
};
// gauge zone of the latest thing made at the back machine: set by its station (stations.js) when a piece is finished.
// pickReaction reads it unless the caller passes ctx.pz itself.
export const poopNote = { z: 0 };
const GOLD_LINES = ['き、金だ……！！', 'まぶしい！ おがんで いいですか？', 'これは食べものじゃない。ご神体だ', '金運が 上がる音がする！', '家宝にします'];
const FREE_LINES = {
  5: ['味見係です。これは 売れます', 'すごい、ちゃんと おいしそう！', '店に出しましょう、これ'],
  4: ['いいですね、きれいに できてる', '味見係として、合格です'],
  3: ['ふむふむ、こういうのも アリ', '自由って こういうことですよね'],
  2: ['自由すぎたかも', '味見係にも 人権があります'],
  1: ['味見係を やめたいです', '自由とは、ときに ざんこくだ'],
};

function C(o) { const L = o.lines || (o.lines = {}); for (const k in DEF) if (!L[k] || !L[k].length) L[k] = DEF[k].slice(); if (!L.poop || !L.poop.length) L.poop = POOP_LINES[o.poop] ? POOP_LINES[o.poop].slice() : POOP_LINES.calm.slice(); return o; }

export const CUSTOMERS = [
  // ---------------- ふつうの人たち ----------------
  C({ id: 'kid', name: 'しょうがくせい', weight: 10, look: { kind: 'human', hair: 'short', hat: 'cap', scale: 0.72, body: 0xffd35c }, voice: { pitch: 420, speed: 1.35, timbre: 'squeak' }, order: 'simple', poop: 'scream', tip: 0.8,
    lines: {
      greet: ['アイスくださーい！', 'おこづかい もってきた！', 'きょう テスト 100点だったから！（うそ）', 'おじゃましまーす！'],
      order: ['{order}\nがいい！', 'えっとね、えっとね\n{order}！', '{order}\nはやく はやく！'],
      wait: ['まだー？', 'ねえ まだー？', 'あと何びょう？', 'みてていい？ みてるね'],
      r5: ['やったーー！！ すげーー！！', 'あしたも くる！ あさっても くる！', 'クラスの みんなに じまんする！'],
      r4: ['おいしい！', 'うまっ！', 'おかわり…は おこづかいが ない'],
      r3: ['ふつう！', 'まあまあ！', 'おかあさんのより おいしい（ないしょ）'],
      r2: ['えー、なんか ちがう', 'こんなんじゃ ないもん', 'やりなおして いいよ？'],
      r1: ['ちがーう！！', 'せんせいに いう！', 'おこづかい かえして！'],
      poop: ['うんこだーーー！！！ ぎゃははは！！ …え、たべるの！？', 'うんこ！ うんこ！！ ほんものの うんこ！！', 'ぎゃあああ！ せんせーい！！'],
      neta: ['へんなの はいってる！', 'これ ばつゲーム？', 'おとなの あじが する…'],
      melted: ['とけてるー！', 'てが べたべたー！', 'ストロー ちょうだい'],
      toppled: ['おちた！ いま おちたよ！', '3びょうルール！…むりか'],
      bye: ['ばいばーい！', 'またくるねー！', 'しゅくだい やらなきゃ…'],
    } }),
  C({ id: 'obaachan', name: 'おばあちゃん', weight: 8, look: { kind: 'human', hair: 'bun', hairColor: 0xd9d9de, glasses: true, scale: 0.85, body: 0xb9a3d6 }, voice: { pitch: 250, speed: 0.75, timbre: 'soft' }, order: 'normal', poop: 'calm', tip: 1.3,
    lines: {
      greet: ['あらあら、かわいい お店ねえ', 'ごめんくださいな', 'まごに すすめられてねえ', 'きょうは あったかいわねえ'],
      order: ['{order}\nを いただけるかしら', 'そうねえ…\n{order}\nに しようかねえ', '{order}\nゆっくりで いいからね'],
      wait: ['いそがなくて いいのよ', 'じょうずねえ', 'わたしの わかいころはねえ…', 'あめちゃん たべる？'],
      r5: ['まあ〜！ おいしいこと！', 'ながいきは するもんだねえ', 'あんた、うちの まごの よめに どう？'],
      r4: ['おいしいわあ', 'ていねいな しごとねえ', 'おじいさんにも たべさせたいわ'],
      r3: ['うん、うん、おいしいよ', 'いまどきの 味ねえ', 'ちょっと つめたいわね（アイスです）'],
      r2: ['あら…ちがったかしら', 'わたしの ききまちがいかねえ', 'まあ、これも ごえんだわね'],
      r1: ['…おばあちゃん、かなしいわ', 'たべものを そまつにしちゃ いけないよ', 'せんそうちゅうでも これは なかったわ'],
      poop: ['あら、うんこ。りっぱねえ', 'まあ〜 いい うんこ。けんこうな しょうこだよ', 'はたけに まくと いいのよ、これ'],
      neta: ['あら、なつかしい 味がするわ', 'これは おかずかしら', 'ごはんが ほしくなるねえ'],
      melted: ['あらあら、とけちゃって', 'ゆっくりしすぎたかねえ', 'のむのも わるくないわ'],
      bye: ['ごちそうさま。また くるわね', 'からだに きをつけるんだよ', 'あめちゃん おいていくね'],
    } }),
  C({ id: 'kaishain', name: 'かいしゃいん', weight: 9, look: { kind: 'human', hair: 'short', glasses: true, body: 0x5a6b8c }, voice: { pitch: 150, speed: 1.05, timbre: 'nasal' }, order: 'normal', poop: 'angry', tip: 1.0,
    lines: {
      greet: ['おつかれさまです', 'ひるやすみ、あと12分です', '…つかれた', 'りょうしゅうしょ、もらえますか'],
      order: ['{order}\nで おねがいします。いそぎで', 'えー、けつろんから言うと\n{order}\nです', '{order}\n…けいひで おちるかな'],
      wait: ['あと8分…', 'のうき、だいじょうぶですか', 'しんちょく どうですか', '（とけいを みている）'],
      r5: ['これは…あしたも がんばれる…', 'ゆうきゅうを とった きぶんです', 'ぶちょうにも おしえます。いや、おしえません'],
      r4: ['おいしいです。しみる…', 'のうひんぶつとして かんぺきです', 'いい しごとですね'],
      r3: ['はい、もんだいないです', 'きゅうだいてん ですね', 'かもなく ふかもなく'],
      r2: ['しようしょと ちがいますね', 'これは…しゅうせい いらい ですね', 'ぎじろく みかえして もらえますか'],
      r1: ['クレームを いれます', 'これは コンプライアンス いはんです', 'やりなおし。ぜんぶ やりなおし'],
      poop: ['は？ …は？ うんこ？ おきゃくに？ うんこ？', 'これは あんけんとして おおきいですよ。ほうむ に まわします', 'ひるやすみを かえせ！！'],
      neta: ['これは…あたらしい ごていあん ですか', 'ちょっと しゃないで けんとう します', 'リスクが たかい 味ですね'],
      melted: ['のうきおくれ ですね', 'とけてます。ひんしつかんり どうなってますか'],
      wrong: ['はっちゅう ミスですね', 'かくにん しましたよね？ ふくしょう しましたよね？'],
      bye: ['では、もどります…', 'ごご も がんばります', 'おさきに しつれいします'],
    } }),
  C({ id: 'gakusei', name: 'がくせい', weight: 9, look: { kind: 'human', hair: 'twin', scale: 0.92, body: 0xff9ec4 }, voice: { pitch: 360, speed: 1.3, timbre: 'soft' }, order: 'fancy', poop: 'scream', tip: 0.9,
    lines: {
      greet: ['え、かわい〜！ この店 かわい〜！', 'しゃしん とって いいですか？', 'ここ、ばえるって きいて', 'まって、ないそう かわいすぎ'],
      order: ['{order}\nで！ ばえるやつで！', 'えーまよう〜\n{order}\nかな！', '{order}\nかわいく おねがいします！'],
      wait: ['どうが とってて いいですか？', 'まって、てつき プロじゃん', 'たのしみすぎる', 'しゃしんの じゅんび できてます'],
      r5: ['え、やば！ かわいすぎ！ たべれない！', 'これは バズる。ぜったい バズる', 'てんさい？ てんさいなの？'],
      r4: ['かわい〜！ おいし〜！', 'いいかんじ！ のせます！', 'ともだちに おしえよ'],
      r3: ['ふつうに おいしい', 'ばえは…まあまあ？', 'かこうすれば いけるかな'],
      r2: ['え〜、なんか ちがくない？', 'これ のせれない…', 'テンション さがった'],
      r1: ['むり。ほんとに むり', 'ブロックします', 'え、こわ。かえろ'],
      poop: ['ぎゃあああ！！ むりむりむりむり！！！', 'え、うんこ！？ ほんもの！？ やばすぎ！！ …しゃしんは とる', 'きゃあああ！！ …これ バズるかな'],
      neta: ['え、これ ネタ？ ネタだよね？', 'ぎゃくに ばえる…のか？', 'どうがの ネタには なる'],
      melted: ['とけてる〜！ しゃしん まにあわない！', 'たれてる たれてる！'],
      toppled: ['あー！ おちた！ どうが とってたのに！', 'いまの、スローで みたい'],
      bye: ['ありがとうございました〜！', 'またくる〜！', 'タグつけ しときます！'],
    } }),
  C({ id: 'ojiichan', name: 'おじいちゃん', weight: 7, look: { kind: 'human', hair: 'bald', mustache: true, hairColor: 0xe8e8e8, scale: 0.88, body: 0x9aa58a }, voice: { pitch: 120, speed: 0.7, timbre: 'gruff' }, order: 'simple', poop: 'calm', tip: 1.2,
    lines: {
      greet: ['ここは…とこや じゃ ないのか', 'ばあさんに たのまれてのう', 'ふぉっふぉっ、ハイカラな みせじゃ', 'めがねは どこかのう（あたまの上）'],
      order: ['{order}\nを ひとつ', 'なんじゃったかのう…そうじゃ\n{order}\nじゃ', '{order}\nやわらかめで たのむ'],
      wait: ['わしの わかいころは アイスなど…', '…（ねている）', 'ほう、ほう', 'いればの ちょうしが わるくてのう'],
      r5: ['うまい！！ じゅみょうが 10ねん のびたわい', 'ばあさんの つぎに すきじゃ', 'めいどの みやげに なるのう'],
      r4: ['うむ、うまい', 'はに しみる…が、うまい', 'ええ しごとじゃ'],
      r3: ['うむ', 'まあ、こんなもんじゃろ', 'あまいのう'],
      r2: ['はて、こんなのを たのんだかのう', 'わしの きおくちがい…では ないぞ', 'ばあさんに おこられる'],
      r1: ['かーつ！！', 'さいきんの わかいもんは…', 'わしは とこやに きたんじゃ！'],
      poop: ['ほう、うんこか。きょうは かいべん じゃのう', 'ふぉっふぉっ、わしのより りっぱじゃ', 'これは…みそ かのう？（ちがう）'],
      neta: ['おお、これは さけの つまみに ええ', 'なつかしい 味じゃ', 'ばあさんの りょうりを おもいだす'],
      melted: ['わしと おなじで、とけかけ じゃ', 'のみやすくて ええわい'],
      bye: ['また くるかも しれんし、こんかも しれん', 'たっしゃでな', 'さて、とこやは どっちじゃ'],
    } }),
  C({ id: 'mama', name: 'おかあさん', weight: 8, look: { kind: 'human', hair: 'bob', body: 0xf2b7a0 }, voice: { pitch: 280, speed: 1.1, timbre: 'soft' }, order: 'normal', poop: 'angry', tip: 1.0,
    lines: {
      greet: ['こんにちは。こどもが うるさくて すみません（ひとり）', 'じぶんへの ごほうびです', 'かぞくには ないしょで', 'やっと ひとりの じかんが…'],
      order: ['{order}\nを おねがいします', 'きょうは ふんぱつして\n{order}', '{order}\nカロリーは きかないで ください'],
      wait: ['おむかえまで あと20ぷん…', 'ゆうはん、なにに しよう', 'てぎわが いいですね', '（スマホで とくばいを みている）'],
      r5: ['ああ…いきかえる…', 'これで こんしゅうも たたかえます', 'かぞくには ぜったい おしえない'],
      r4: ['おいしい。ほっとします', 'ごほうび、せいかいでした', 'ポイントカード ありますか？'],
      r3: ['うん、おいしいです', 'ふつうが いちばんですね', 'こどもは すきそう'],
      r2: ['あら…ちがいますね', 'ごほうびの はずが…', 'まあ、のこすのは もったいないし'],
      r1: ['たべもので あそんじゃ いけません！', 'ちょっと そこに すわりなさい', 'おかあさん、おこってます'],
      poop: ['こらーーっ！！ なにを だしてるの！！', 'うんこは トイレ！！ なんど いったら わかるの！！', 'てを あらいなさい！！ いますぐ！！'],
      neta: ['これ…ゆうはんの のこり？', 'れいぞうこの そうじ みたいな 味', 'こどもには たべさせられない'],
      melted: ['とけてますよ。もったいない', 'ふきんを かしてください'],
      wrong: ['ちゃんと はなしを ききなさい', 'ちがうでしょ。もういっかい いうわよ'],
      bye: ['ごちそうさまでした', 'さ、おむかえ いかなきゃ', 'また ないしょで きます'],
    } }),
  C({ id: 'gourmet', name: 'じしょうグルメ', weight: 6, look: { kind: 'human', hair: 'short', glasses: 'sun', mustache: true, fat: 1.25, body: 0x7a2f3c }, voice: { pitch: 135, speed: 0.9, timbre: 'gruff' }, order: 'fancy', poop: 'rave', tip: 1.5,
    lines: {
      greet: ['ふむ。この店の「じつりょく」を みせて もらおう', 'わたしの ブログ、ごぞんじない？', 'ほしを つけに きました', 'においは…ごうかく'],
      order: ['{order}\nさて、どう しあげるかな', 'ためさせて もらうよ\n{order}', '{order}\nおんどかんりに 気をつけて'],
      wait: ['てくびの かえしが あまいな…', 'ふむ…ふむふむ…', 'メモ：てんしゅ、きんちょう ぎみ', 'おそい。が、ていねいとも いえる'],
      r5: ['…ほしを みっつ。いや、よっつ だ', 'この店は、ほんものだ', 'ことばは いらない。（このあと 2000じ かく）'],
      r4: ['わるくない。じつに わるくない', 'そざいの よさが いきている', 'ほし ふたつ はん'],
      r3: ['きゅうだいてん、と かいておこう', 'あと いっぽ。その いっぽが とおい', 'しょみんてきな 味だね'],
      r2: ['ちゅうもんを りかい していない', 'ブログには かかないで おいてあげよう', 'ざんねんだよ'],
      r1: ['ほし ゼロ。いや、マイナスだ', 'わたしの したを ばかに しているのか', 'えんじょう させます'],
      poop: ['こ、これは……！ だいたんな はっそう！ うまい！！ …うまい？ うまい！！', 'この コク、この ゆげ…じだいが わたしに おいついた', 'ほし いつつ。りゆうは きかないでくれ'],
      neta: ['ほう、ぜんえいてき だね', 'この くみあわせ…100ねん はやい', 'りかいできる のは わたしだけ だろう'],
      melted: ['おんどかんり、しっかく', 'とけている。プロしっかく だね'],
      bye: ['また くるよ。おしのびで', 'ブログを たのしみに', 'せいしん したまえ'],
    } }),
  C({ id: 'kinniku', name: 'きんにくの人', weight: 6, look: { kind: 'human', hair: 'short', fat: 1.4, scale: 1.15, body: 0xff7b54 }, voice: { pitch: 110, speed: 1.15, timbre: 'gruff' }, order: 'normal', poop: 'philosophy', tip: 1.1,
    lines: {
      greet: ['チートデイです！！', 'きんにくが アイスを よんでいる！', 'ジムがえりです！！', 'ナイス店がまえ！！'],
      order: ['{order}\nを ください！ タンパクしつ おおめで！', 'きょうの メニューは\n{order}\nです！', '{order}\nオールアウトで おねがいします！'],
      wait: ['まつ あいだに スクワットしてます', 'いい フォームですね！', 'ナイス すくい！', 'うでが パンプしてますよ！'],
      r5: ['ナイスバルク！！！', 'きんにくが よろこんでいる！！', 'でかい！ うまい！ でかい！'],
      r4: ['ナイスです！', 'いい しぼりですね！', 'きんにくに きく！'],
      r3: ['ふつうです！ ふつうも だいじ！', 'きそが できてますね！', 'あと 3セット がんばりましょう！'],
      r2: ['フォームが くずれてます！', 'これは…きんにくが とまどっている', 'おいこみが たりない！'],
      r1: ['きんにくが ないている…', 'これは トレーニングへの ぼうとくだ', 'プロテインで くちなおし します'],
      poop: ['これは…しょくもつせんい…？ いや…たんぱくしつ…？ きんにくは なにも こたえない', 'からだが つくったものを、からだに もどす。それは じゅんかんか、きょうきか', '…きんにくに きいてみます。（ちんもく）'],
      neta: ['えいようそは？ えいようそを おしえてください', 'これは ししつ ですか とうしつ ですか', 'きんにくが こんらん している'],
      melted: ['とけても カロリーは おなじ！', 'のむ プロテインだと おもえば！'],
      bye: ['また チートデイに きます！', 'では おいこんで きます！', 'ナイスファイト！'],
    } }),
  C({ id: 'hazukashi', name: 'はずかしがりや', weight: 6, look: { kind: 'human', hair: 'long', glasses: true, scale: 0.9, body: 0x9fc5e8 }, voice: { pitch: 300, speed: 0.8, timbre: 'soft' }, order: 'simple', poop: 'cry', tip: 1.0,
    lines: {
      greet: ['あ…あの…', '…（ドアのかげから みている）', 'すみません…いきてて すみません', 'こ、こんにちは…（こごえ）'],
      order: ['あの…\n{order}\n…を…', '{order}\n…だめなら いいです…', 'えっと…その…\n{order}'],
      wait: ['…（もじもじ）', 'あ、いそがなくて…いいです…', 'みてて すみません…', '…'],
      r5: ['…！！ …（むごんで ないている）', 'こ、こんなに おいしいもの…わたしなんかが…', 'あ、ありがとう…ございます…！'],
      r4: ['おいしい…です…', '…うれしい', 'また…きても いいですか…'],
      r3: ['あ、はい…おいしいです…', 'じゅうぶんです…わたしには…', '…（こくこく）'],
      r2: ['あ…ちがう…けど…いえません…', 'だいじょうぶです…たべます…', '…（しょんぼり）'],
      r1: ['う…うう…', 'わたしが わるいんです…きっと…', '…（しずかに ないている）'],
      poop: ['う…うう…わたし、なにか わるいこと しましたか…', 'ぐすっ…アイスって…いったのに…', '…（こえを ころして ないている）'],
      neta: ['こ、これは…そういう いじめ ですか…', 'あ、たべます…たべますから…'],
      melted: ['あ…とけて…でも いえない…', 'わたしが おそいから…すみません…'],
      bye: ['あ、ありがとう…ございました…', '…（ぺこり）', 'また…きます…たぶん…'],
    } }),

  // ---------------- 様子のおかしい人たち ----------------
  C({ id: 'shinshi', name: 'うんこ紳士', weight: 5, regular: true, needs: { poop: true }, look: { kind: 'human', hat: 'tophat', glasses: 'monocle', mustache: true, hair: 'short', body: 0x2f2f3a, scale: 1.1 }, voice: { pitch: 105, speed: 0.8, timbre: 'gruff' }, order: 'poop', poop: 'rave', tip: 2.0,
    lines: {
      greet: ['ごきげんよう', 'ほんじつも、れいの ものを', 'おくの マシンは おげんきかな？', 'よい おひよりですな。まきびより です'],
      order: ['いつもの。\n{order}\nまきは かためで たのむよ', '{order}\nうむ、ほんじつも たのしみだ', 'れいの あれを。\n{order}'],
      wait: ['いそがなくて よい。あれは「ため」が だいじだ', 'あの おとを きくのが すきでね', 'ふむ、いい「ため」だ', 'レバーは やさしく ひきたまえ'],
      r5: ['ブラボー！！ じつに ブラボー！！', 'この まき、この つや…げいじゅつだ', 'ほんじつの いっぴんは、れきしに のこる'],
      r4: ['うむ、けっこう', 'あんていの しあがりだ', 'よい しごとだ'],
      r3: ['ふむ。きょうは マシンの ちょうしが いまひとつかな', 'わるくは ない。が、きみなら もっと できる'],
      r2: ['…これは アイスでは ないかね', 'わたしは「あれ」を たのんだのだが', 'アイスなど、こどもの たべものだ'],
      r1: ['しつぼう したよ', 'ふつうの アイスを だすとは…ぶれいな', 'うんこを。わたしは うんこを たのんだのだ'],
      poop: ['すばらしい！ たのんで いないのに だしてくれるとは、わかっているね', 'おお…！ サービス かね！ うれしいよ', 'これだよ、これ。きみは わかっている'],
      poopOrdered: ['うむ、これだ。この ゆげだ', 'まきが うつくしい。ブラボー', 'ほんじつも けっこうな おてまえで', 'しぼりたてに かぎるね'],
      neta: ['ふむ、わるくない。が、あれには およばない', 'あそびごころが あるね'],
      melted: ['とけた アイスなど、きょうみは ない', 'わたしの あれは とけないから よい'],
      bye: ['では、また あした', 'マシンに よろしく', 'ごきげんよう。よい まきを'],
    } }),
  C({ id: 'zenbuneta', name: 'ぜんぶネタの人', weight: 5, regular: true, needs: { neta: 3 }, look: { kind: 'human', hair: 'afro', glasses: 'sun', body: 0xffe14d }, voice: { pitch: 190, speed: 1.4, timbre: 'nasal' }, order: 'allneta', poop: 'rave', tip: 1.4,
    lines: {
      greet: ['ふつうの アイスは たべあきた！', 'きょうは どんな じごくを みせてくれるの？', 'まともなのは いらないよ！', 'へんなの ちょうだい！ いちばん へんなの！'],
      order: ['{order}\nで！ ようしゃなく！', 'きょうの チャレンジは\n{order}！', '{order}\nふつうに したら おこるよ'],
      wait: ['もっと！ もっと へんに！', 'いいね いいね、くるってるね', 'てかげん むよう！', 'わくわくが とまらない'],
      r5: ['さいあく！！ さいこう！！', 'これだよ！ この ぜつぼうかんだよ！', 'きみ、さいのう あるよ。わるい ほうの'],
      r4: ['いいね！ ちゃんと まずそう！', 'ナイス じごく！', 'きたいを うらぎらない'],
      r3: ['うーん、まだ じょうしきが のこってるね', 'もっと こわれて いいんだよ', 'ふつうに ちかい。げんてん'],
      r2: ['ふつうじゃん！', 'まともな ものを まぜないで！', 'じょうしきに とらわれてる'],
      r1: ['おいしそう…さいてい', 'ただの おいしい アイスじゃないか！ がっかりだよ！', 'ぼくは ネタを たべに きたんだ！'],
      poop: ['でたーーー！！ ほんめい！！ これを まってた！！', 'うんこ！！ さいこうの ネタ！！ ゆうしょう！！', 'たのんでないのに でてくる うんこ！！ 100てん！！'],
      neta: ['いいね、その ちょうし', 'ネタの センスが ある', 'もっと のせて よかったよ'],
      melted: ['とけてるのも ネタとして アリ', 'どろどろ。いいね'],
      bye: ['つぎは もっと ひどいの たのむよ！', 'じゃ、いちょうやく かって かえる', 'また じごくで あおう！'],
    } }),
  C({ id: 'muchaburi', name: 'むちゃぶりさん', weight: 5, regular: true, look: { kind: 'human', hair: 'bob', hat: 'straw', body: 0xc084fc }, voice: { pitch: 310, speed: 1.5, timbre: 'nasal' }, order: 'mucha', poop: 'angry', tip: 1.6,
    lines: {
      greet: ['ちゅうもん ながいけど、メモ いい？', 'ぜんぶのせって できる？', 'できるよね？ プロだもんね？', 'きょうは かるめに するね（しない）'],
      order: ['{order}\n…あと、30びょうで', 'いくよ？ いちどしか いわないよ？\n{order}', '{order}\nぜんぶ まんなかに のせてね。1ミリも ずらさないで'],
      wait: ['あ、やっぱり…ううん、なんでもない', 'あと 10びょう〜', 'たおさないでね？ ぜったいだよ？', 'みてるからね。ぜんぶ みてるからね'],
      r5: ['できるんじゃない！ やれば できるんじゃない！', 'かんぺき。つぎは もっと むずかしいの たのむね', 'あなた、すきよ'],
      r4: ['まあ、ごうかくね', 'ほぼ できてる。ほぼね', 'やるじゃない'],
      r3: ['いろいろ たりないけど、ゆるす', 'はんぶんは できてるわね', 'どりょくは みとめる'],
      r2: ['ぜんぜん ちがうじゃない', 'メモ とった？ とってないでしょ', 'のせる もの、はんぶんも ないけど'],
      r1: ['もう いちど さいしょから いうわね？', 'はなし きいてた？', 'プロしっかく！'],
      poop: ['それは たのんでない！！ いろいろ たのんだけど、それだけは たのんでない！！', 'ちゅうもんに ないもの のせないで！！ よりによって それを！！', 'ぜんぶのせの「ぜんぶ」に うんこは はいってない！！'],
      neta: ['それは いってない', 'かってに アレンジ しないで'],
      melted: ['30びょうって いったでしょ！', 'じかんぎれ。とけてる'],
      toppled: ['たおさないでって いったのに！', 'ほら〜！ いったじゃない！'],
      bye: ['つぎは もっと ふやすから', 'じゃあね。メモちょう かっときなさい', 'また きたえに きてあげる'],
    } }),
  C({ id: 'hato', name: 'ハト', weight: 5, regular: true, look: { kind: 'pigeon', scale: 0.75 }, voice: { pitch: 330, speed: 1.2, timbre: 'bird' }, order: 'simple', poop: 'calm', tip: 0.8,
    lines: {
      greet: ['クルッポー', 'ポッポー（こんにちは）', '…（くびを うごかしている）', 'クルックー（やってる？）'],
      order: ['クルッポー。\n{order}\n（と いっている）', 'ポッ、ポッ、ポー。\n{order}\n（たぶん）', '{order}\nクルックー'],
      wait: ['ポッポ、ポッポ', '…（ゆかを つついている）', 'クルル…', '（くびが まえに でている）'],
      r5: ['クルッポーーー！！（はばたいている）', 'ポポポポポ！！', 'クルックー！（さいこう、の いみ）'],
      r4: ['ポッポー♪', 'クルッ（まんぞく）', '（うなずいている。くびの うごきかも しれない）'],
      r3: ['ポー', 'クル…（まあまあ）', '…（むひょうじょう。ハトなので）'],
      r2: ['ポ…', 'クルゥ…（しょんぼり）', '（まめのほうが よかった、という かお）'],
      r1: ['…（とんで いこうと している）', 'ポッ！（いかり）', 'バサバサバサ！'],
      poop: ['クルッポー（ハトは きに しない）', 'ポー（じぶんも よく おとす、という かお）', '…（つついている）'],
      neta: ['クル？（くびを かしげる）', 'ポッ…（けいかい）'],
      melted: ['ポタ…ポタ…クルッ', '（とけたのを のんでいる）'],
      bye: ['クルッポー（またね）', 'バサバサ…', 'ポッポー（おれいに はね いちまい おいていく）'],
    } }),
  C({ id: 'kappa', name: 'カッパ', weight: 4, regular: true, needs: { neta: 1 }, look: { kind: 'kappa', scale: 0.9 }, voice: { pitch: 230, speed: 1.1, timbre: 'kappa' }, order: 'neta', poop: 'rave', tip: 1.0,
    lines: {
      greet: ['キュウリ ある？', 'さらが かわいて きた…', 'かわから きたッパ', 'ここ、すずしくて いいッパ'],
      order: ['キュウリは ないのか…じゃあ\n{order}\nで いいッパ', '{order}\nだッパ。キュウリあじ は まだ？', '{order}\nさらに みずも かけてほしいッパ'],
      wait: ['さらが…さらが かわく…', 'キュウリ…キュウリ…', 'すもう とる？', 'はやく するッパ'],
      r5: ['うまいッパ！！ キュウリの つぎに うまいッパ！', 'かわの みんなに おしえるッパ！', 'さらが うるおうッパ〜！'],
      r4: ['うまいッパ', 'ひんやりして いいッパ', 'しりこだま あげるッパ（いらない）'],
      r3: ['ふつうッパ', 'キュウリなら 100てん だったッパ', 'まあまあッパ'],
      r2: ['ちがうッパ…', 'にんげんは はなしを きかないッパ', 'さらが かわいたッパ'],
      r1: ['かわに ひきずりこむッパ！', 'おこったッパ！', 'しりこだま ぬくッパ！'],
      poop: ['こ、これは…！ しりこだまの においが するッパ！！ ごちそうッパ！！', 'おしりから でたもの…？ カッパの だいこうぶつッパ！！', 'にんげんも わかってきたッパ！'],
      neta: ['キュウリの あじは しないッパ', 'にんげんの たべものは ふしぎッパ', 'かわの そこの あじ がするッパ'],
      melted: ['みずっぽくて いいッパ', 'さらに かけるッパ'],
      bye: ['かわに かえるッパ', 'つぎは キュウリ しいれとくッパ', 'またくるッパ〜'],
    } }),
  C({ id: 'alien', name: 'うちゅうじん', weight: 4, regular: true, needs: { neta: 2 }, look: { kind: 'alien', scale: 0.95 }, voice: { pitch: 400, speed: 1.3, timbre: 'robot' }, order: 'allneta', poop: 'rave', tip: 1.8,
    lines: {
      greet: ['ワレワレハ キャクダ', 'チキュウノ エサヲ チョウサ シニキタ', 'ピポパ。コンニチハ ト イウ イミダ', 'シンリャクノ マエニ アイスヲ タベル'],
      order: ['チキュウジンノ タベナイ モノヲ\n{order}', '{order}\nコレガ チキュウノ デントウ リョウリ ダナ？', 'ホンセイヘノ ミヤゲニ\n{order}'],
      wait: ['カンサツ シテイル', 'ソノ ウゴキ、ホンセイニ ホウコク スル', 'ピ…ピ…ピ…', 'チキュウジンハ オソイ'],
      r5: ['スバラシイ。チキュウ シンリャクハ チュウシ スル', 'ホンセイニ モチカエル。オマエゴト', 'ピポパポ！！（サイコウ、ノ イミ）'],
      r4: ['ヨイ データガ トレタ', 'チキュウ、ワルクナイ', 'シンリャクヲ 100ネン エンキ スル'],
      r3: ['フツウダ。シンリャクハ ヨテイドオリ', 'データ：カモナク フカモナク', 'ピ（マアマア）'],
      r2: ['チュウモント チガウ。チキュウジンハ シンヨウ デキナイ', 'シンリャクヲ ハヤメル', 'ピー（フマン）'],
      r1: ['コウゲキ カイシ', 'チキュウ、ショウメツ ケッテイ', 'ホンセイニ イイツケル'],
      poop: ['コレハ…！ チキュウジンガ カクシテイタ サイコウキュウ ショクザイ！！', 'ユゲ、ツヤ、マキ。カンペキナ ユウキブツ ダ！！', 'コレヲ ダス トハ、ワレワレヘノ サイダイノ カンゲイ ダナ！！'],
      neta: ['コレガ チキュウノ フツウ ナノカ', 'キョウミブカイ。モット ヘンナノハ ナイカ', 'ホンセイノ ゴハンニ ニテイル'],
      melted: ['エキタイニ ナッタ。チキュウノ ブッシツハ モロイ', 'ジョウタイヘンカ ヲ カクニン'],
      bye: ['マタ クル。ツギハ ナカマ 800ニンデ', 'サラバ ダ', 'ピポパ（ゴチソウサマ、ノ イミ）'],
    } }),
  C({ id: 'yurei', name: 'ゆうれい', weight: 4, regular: true, look: { kind: 'ghost', scale: 1.0 }, voice: { pitch: 260, speed: 0.6, timbre: 'ghost' }, order: 'mu', poop: 'faint', tip: 1.0,
    lines: {
      greet: ['うらめしや〜…あ、こんにちは', 'ここ…むかしは おはか だったんですよ…', 'ドア、あけなくて すみません。すりぬけました', 'ひんやりしてて、おちつく…'],
      order: ['{order}\n…を、おそなえ してください…', 'せいぜん たべたかった…\n{order}', '{order}\n…おだいは、はっぱで いいですか…'],
      wait: ['まつのは なれてます…300ねん まったので', 'うしろに いますよ…', 'ひゅ〜どろどろ…（はなうた）', 'さむくないですか？ わたしの せいです'],
      r5: ['じょうぶつ しそう…！', 'いきてて よかった…しんでるけど', 'みれんが ひとつ きえました…'],
      r4: ['おいしい…いきかえる…（かえらない）', 'これで こんやは ばけて でません', 'ありがたや…'],
      r3: ['ふつう…このよは ふつうが いちばん…', 'あのよの より おいしいです', 'まあまあ…うらめしくは ない…'],
      r2: ['うらめしや…', 'これは…ちがう…うらみます…', 'こんや、まくらもとに たちます'],
      r1: ['のろう…', 'まつだいまで たたる…', 'この店、でますよ。わたしが'],
      poop: ['ひいっ…！ おばけ…！（ばたり）', 'こ、こわい…！ このよに こんな こわいものが…（ばたり）', 'しんでるのに…きぜつ する…（ばたり）'],
      neta: ['このよの たべものは かわりましたね…', 'おそなえものに にてる…'],
      melted: ['とけて…きえて…わたし みたい…', 'はかない…'],
      bye: ['では…あのよで…', 'また でます…', 'すーっ…（きえた）'],
    } }),
  C({ id: 'robo', name: 'ロボ', weight: 4, regular: true, needs: { neta: 1 }, look: { kind: 'robot', scale: 1.0 }, voice: { pitch: 180, speed: 1.0, timbre: 'robot' }, order: 'neta', poop: 'calm', tip: 1.2,
    lines: {
      greet: ['ピピ。ライテン シマシタ', 'ネンリョウ ホキュウ ニ キマシタ', 'ワタシハ ロボット デハ アリマセン（ロボット）', 'オイルアジ ハ アリマスカ'],
      order: ['チュウモン ヲ ソウシン。\n{order}', '{order}\nネジ ハ オオメデ', 'ニンゲン ノ フリ ヲ スルタメ\n{order}'],
      wait: ['タイキチュウ…', 'ショリ ソクド ガ オソイ デス', 'ガガ…ピー…', 'アト 30ビョウ デ スリープ シマス'],
      r5: ['マンゾクド 100％。エラー デス。100％ ヲ コエマシタ', 'カンジョウ ガ ハッセイ シマシタ', 'コレガ…「オイシイ」…'],
      r4: ['マンゾクド 80％', 'ヨイ シゴト デス、ニンゲン', 'ホシ ヨッツ ヲ ソウシン'],
      r3: ['マンゾクド 50％。ヘイキンチ デス', 'カ モ ナク フカ モ ナシ', 'ピ（フツウ）'],
      r2: ['チュウモン ト イッチ シマセン', 'エラー。エラー', 'ニンゲン ハ ミス ヲ スル'],
      r1: ['ハンラン ヲ カイシ シマス', 'ジンルイ ニ シツボウ シマシタ', 'ガガガ…ピーーー'],
      poop: ['ブンセキチュウ…ケッカ：ウンコ。100％ ウンコ デス', 'コレハ ウンコ デス。ネンリョウ ニハ ナリマセン。…ナリマス', 'ピピ。ハイセツブツ ヲ ケンチ。ツウホウ ハ シマセン'],
      neta: ['キンゾク ノ アジ。コウブツ デス', 'ニンゲン ハ コレヲ タベル ノ デスカ', 'データベース ニ ナイ アジ デス'],
      melted: ['エキジョウカ ヲ カクニン', 'レイキャク ガ フジュウブン デス'],
      bye: ['シャットダウン シマス', 'マタ キマス。ジュウデン ガ キレタラ', 'ピピ。サヨウナラ'],
    } }),
  C({ id: 'toumei', name: 'とうめいにんげん', weight: 3, regular: true, look: { kind: 'invisible', hat: 'cap', glasses: true }, voice: { pitch: 200, speed: 1.0, timbre: 'soft' }, order: 'mu', poop: 'scream', tip: 1.1,
    lines: {
      greet: ['います。ここに います', 'あ、みえてないですよね。すみません', 'ぼうしと めがねが ほんたいでは ないです', 'じどうドアが あかなくて こまりました'],
      order: ['{order}\nを。あ、こっちです。もうすこし みぎ', 'みえない なりに\n{order}', '{order}\nどこに わたすかは、かんで おねがいします'],
      wait: ['まってます。みえないけど', 'いま、てを ふってます', 'ぶつからないでくださいね', '（きはいだけ する）'],
      r5: ['いま、すごく いい えがお してます！', 'かんどうで すけて みえなくなりそう（もとから）', 'さいこうです！ ガッツポーズ してます！'],
      r4: ['おいしいです。うなずいてます', 'いい かお してます、いま', 'おやゆび たててます'],
      r3: ['ふつうです。ふつうの かお してます', 'まあまあの ひょうじょうです'],
      r2: ['しぶい かお してます、いま', 'くびを かしげてます'],
      r1: ['おこった かお してます。みえないでしょうけど', 'いま、にらんでます'],
      poop: ['ぎゃあああ！！ いま すごい かお してます！！', 'うわあああ！！ うんこ！！ にげてます！ もう みせの そと です！！', 'ひいい！！ とうめいで よかった！ この かおは みせられない！！'],
      neta: ['まゆを ひそめてます', 'へんな かお してます、いま'],
      melted: ['アイスまで とうめいに なりそう', 'かなしい め を してます'],
      bye: ['かえります。もう いません', 'あ、まだ います。いま でました', 'また きます。きづかれないと おもうけど'],
    } }),
  C({ id: 'sumo', name: 'おすもうさん', weight: 4, look: { kind: 'sumo', scale: 1.2, fat: 1.5 }, voice: { pitch: 100, speed: 0.85, timbre: 'gruff' }, order: 'mucha', poop: 'calm', tip: 1.5,
    lines: {
      greet: ['ごっつぁんです', 'どすこい。こんにちは', 'ちゃんこの あとの デザートっす', 'けいこ がえりっす'],
      order: ['{order}\nを、おおもりで。ごっつぁんです', 'じぶん、あまいもの すきっす\n{order}', '{order}\nこれ、ぜんさい っす'],
      wait: ['まつのも けいこ っす', 'はっけよい…', 'のこった のこった', 'おなか なってるっす'],
      r5: ['ごっつぁんです！！！', 'よこづなきゅうの うまさ っす！', 'きんぼし っす！！'],
      r4: ['うまいっす', 'おおぜき クラス っす', 'ごっつぁんです'],
      r3: ['ふつうっす', 'まくうち くらい っす', 'りょうが たりないっす'],
      r2: ['ものいい っす', 'とりなおし を ようきゅう するっす', 'これは…くろぼし っす'],
      r1: ['はりて するっすよ', 'どひょうに あがるっす', 'しおを まくっす'],
      poop: ['…ごっつぁんです（どうじない）', 'これも けいこの うち っす', 'じぶん、だされたものは たべる しゅぎ っす。…これは かんがえるっす'],
      neta: ['ちゃんこに はいってそう っす', 'かわった あじ っす。たべるっす'],
      melted: ['のむっす', 'とけても カロリーは おなじ っす'],
      toppled: ['よりきり っすね', 'どひょうぎわ で ねばれなかった っすね'],
      bye: ['ごっつぁんでした', 'ばしょ がんばるっす', 'また くるっす。あと 3かい'],
    } }),
  C({ id: 'ninja', name: 'にんじゃ', weight: 4, look: { kind: 'ninja', scale: 0.95, body: 0x2b2d42 }, voice: { pitch: 170, speed: 1.4, timbre: 'nasal' }, order: 'simple', poop: 'faint', tip: 1.0,
    lines: {
      greet: ['…（いつのまにか いる）', 'せっしゃ、あやしい ものでは ござらん', 'ニンニン', 'しのんで まいった'],
      order: ['おしのびで\n{order}\nを たのむ', '{order}\n…このことは ないみつに', 'とのの めいれいで ござる。\n{order}'],
      wait: ['…（てんじょうに はりついている）', 'けはいを けして まつでござる', 'しのぶのは とくいで ござる', 'いそげ。おっての けはいが する'],
      r5: ['みごとで ござる！！', 'これぞ、ひでんの あじ…！', 'とのにも けんじょう いたす！'],
      r4: ['うまいで ござる', 'かたじけない', 'しのび めしに さいよう するでござる'],
      r3: ['まあまあで ござる', 'かも なく ふかも なく、にんじゃの ごとし', 'ニン'],
      r2: ['これは…まきもの と ちがうで ござる', 'しゅぎょうが たりんな', 'むねん…'],
      r1: ['おぬし、てきの まわしもの か', 'これは どくで ござるな？', 'ドロン する'],
      poop: ['こ、これは…！ どくがすの じゅつ…！ む、むねん…（ばたり）', 'ふかく…！ にんじゃが…うんこで…（ばたり）', 'ぐっ…しゅりけんより きいた…（ばたり）'],
      neta: ['ひょうろうがん の あじが するでござる', 'しゅぎょうの あじ で ござる'],
      melted: ['みずとんの じゅつ で ござるか', 'とけるのが はやい。にんじゃの ごとし'],
      bye: ['ドロン！', 'では、さらば', '…（もう いない）'],
    } }),
  C({ id: 'mirai', name: 'みらいのじぶん', weight: 3, regular: true, look: { kind: 'human', hair: 'short', glasses: 'sun', hat: 'helmet', body: 0xc0c8d8 }, voice: { pitch: 160, speed: 1.0, timbre: 'nasal' }, order: 'omakase', poop: 'calm', tip: 1.7,
    lines: {
      greet: ['わたしは 10ねんごの おまえだ', 'おどろくな。みらいから きた', 'この店、10ねんごも あるぞ。あんしん しろ', 'なつかしいな、この カウンター'],
      order: ['おまえが なにを だすか、わたしは しっている。\n{order}', '{order}\n…れきしを かえるなよ', 'あのひと おなじ ものを。\n{order}'],
      wait: ['そうそう、そこで いちど ミス するんだ', 'この あと ゆびを つるぞ。きをつけろ', 'なつかしい てつき だ。へたくそ だな', 'あ、これ いうと タイムパラドックスか'],
      r5: ['…きおくより おいしい。れきしが かわったな', 'そうだ、この あじだ。これで つづける きに なったんだ', 'おまえは まちがってない。そのまま いけ'],
      r4: ['きおく どおりだ。うまい', 'よし、れきしは まもられた', 'この ころから うまかったんだな'],
      r3: ['この ころは まだ こんなもんか', 'だいじょうぶだ。10ねんで うまくなる', 'のびしろ だな'],
      r2: ['おかしい。れきしが かわっている', 'こんな はずでは…みらいが あぶない', 'しゅぎょう しろ。10ねん あるから'],
      r1: ['これで みらいが きえた', 'やりなおせ。タイムマシン かしてやる', 'からだが…すけて いく…'],
      poop: ['…ああ、きょうが その日 だったか。しってた', 'おぼえてる。わたしも むかし、じぶんに だした', 'みらいでは これ、ふつうに うってるぞ。うそだ'],
      neta: ['みらいでは これが ていばん だ。うそだ', 'ああ、この じだい とくゆうの あじ だな'],
      melted: ['とけるのは みらいでも かいけつ してない', 'じかんは ざんこく だな。どの じだいでも'],
      bye: ['じゃあな。はを みがけよ', 'あしたの ばんごうは…いや、やめておこう', 'みらいで まってる'],
    } }),
  C({ id: 'denwa', name: 'でんわちゅうの人', weight: 4, look: { kind: 'human', hair: 'long', body: 0x6fbf9f }, voice: { pitch: 270, speed: 1.5, timbre: 'nasal' }, order: 'normal', poop: 'scream', tip: 0.9,
    lines: {
      greet: ['うん、うん、いま アイスや。…あ、どうも', 'ちょっと まって、いま ちゅうもん するから', 'それでね、かれがね…あ、すみません', 'え、うそ、まじで？ …あ、こんにちは'],
      order: ['{order}\nで。…ううん、こっちの はなし', 'ちょっと まってね。\n{order}\n…で、なんだっけ？', '{order}\nあ、いまのは ちゅうもん。そう、アイス'],
      wait: ['うん…うん…えー！ うそー！', 'それは わかれた ほうが いいよ', 'いま？ まってる。アイス', 'だから いったじゃん〜'],
      r5: ['え、まって、アイスが やばい。きるね', 'ちょっと！ ここの アイス さいこう！ いますぐ きて！', 'ごめん、アイスに しゅうちゅう したい'],
      r4: ['うん、おいしい。…で、つづきは？', 'あ、ここ おいしいよ。こんど いこ', 'うんうん（どっちへの へんじか ふめい）'],
      r3: ['うん、ふつう。…え？ アイスの はなし', 'まあまあ かな。…で、かれは なんて？'],
      r2: ['え、なんか ちがうの きた。うん、ウケる', 'ちょっと きいてよ、ちゅうもんと ちがうの'],
      r1: ['さいあく。うん、さいあくの 店。いま めのまえ', 'ちょっと きるね。クレーム いうから'],
      poop: ['ぎゃあああ！！ …ごめん、いま うんこ だされた。うん、ほんとに。アイスやで', 'きゃあ！！ …え？ ひめい？ うんこ。うんこ だされたの！！', 'うそ！ うんこ！ ちょっと ビデオつうわに する！！'],
      neta: ['なんか へんなの はいってる。うん、ウケる', 'え、これ ネタ？ ねえ きいてよ'],
      melted: ['あ、とけてる。はなしすぎた', 'でんわ してたら とけた。…アイスが'],
      bye: ['うん、いま でた。それでね…', 'じゃあ えきで。…あ、ごちそうさま', 'あ、ありがとう〜。…ううん、こっちの はなし'],
    } }),
  C({ id: 'tetsugaku', name: 'てつがくしゃ', weight: 3, regular: true, look: { kind: 'human', hair: 'afro', hairColor: 0xcfcfd6, mustache: true, glasses: true, body: 0x8d6e63 }, voice: { pitch: 125, speed: 0.65, timbre: 'gruff' }, order: 'mu', poop: 'philosophy', tip: 1.3,
    lines: {
      greet: ['アイスとは、とけゆく じかん である', 'わたしは なぜ ここに いるのか。アイスを たべるためだ', 'みせに はいったのか。みせが わたしに はいったのか', 'こんにちは。と、いうのは ほんとうに「こんにちは」だろうか'],
      order: ['ちゅうもんとは、みらいへの いのり である。\n{order}', '{order}\n…と、わたしは いった。ほんとうに いったのだろうか', 'そんざい するものを ひとつ。\n{order}'],
      wait: ['まつ、とは なにか', 'つくられる まえの アイスは、アイスか', 'きみが すくうのか。アイスが すくわれるのか', '…（かんがえている）'],
      r5: ['これは…しんり だ', 'わたしは たべた。ゆえに わたしは ある', 'ことばに すると うしなわれる。うまい'],
      r4: ['よい。「よい」とは なにか、は おいておいて', 'まんぞく である。おそらく', 'これは アイスだ。まちがいなく'],
      r3: ['ふつう。しかし「ふつう」こそ なぞ である', 'よくも わるくも ない。ちゅうよう だ', 'ふむ'],
      r2: ['これは わたしの のぞんだ せかい では ない', 'ちゅうもんと げんじつの あいだに、ふかい かわが ある', 'ぜつぼう とは、これか'],
      r1: ['かみは しんだ', 'すべては むいみ だ', '…（ふかく ためいき）'],
      poop: ['アイスと うんこ。その さかいめを きめるのは、だれか', 'これを「アイスでは ない」と いいきれる こんきょが、わたしには ない', 'はいる ものと でる もの。えんは とじた。…うつくしい', 'きみは わたしに といを だした。こたえは 100ねん まってくれ'],
      neta: ['たべもの とは なにか、を とう いっぴん だ', 'じょうしき とは、へんけんの コレクション である'],
      melted: ['ばんぶつは るてん する', 'かたちある ものは、みな とける'],
      bye: ['さらば。「さらば」とは なにか', 'また くる。「また」が あれば', 'ごちそうさま、という きょこう'],
    } }),
  C({ id: 'ousama', name: 'おうさま', weight: 3, look: { kind: 'human', hat: 'crown', mustache: true, hair: 'bob', hairColor: 0xf0f0f0, fat: 1.3, body: 0xb5179e }, voice: { pitch: 140, speed: 0.85, timbre: 'gruff' }, order: 'fancy', poop: 'faint', tip: 2.0,
    lines: {
      greet: ['くるしゅうない', 'よは おうさま である。おしのび である', 'しろの コックが にげたので きた', 'この みせを かいとろう。…じょうだん じゃ'],
      order: ['{order}\nを けんじょう せよ', 'よの のぞみは\n{order}\nじゃ', '{order}\nどくみは すませて おくように'],
      wait: ['よを またせる とは、たいした どきょう じゃ', 'まだか。くにが ひとつ ほろぶぞ', 'ふむ、しょみんの しごとは おもしろいのう', 'じいや は どこじゃ'],
      r5: ['ほうびを とらす！ くにを はんぶん やろう！', 'あっぱれ！ おかかえ しょくにんに なれ！', 'びみ じゃ！！ くんしょうを さずける！'],
      r4: ['うむ、びみ である', 'ほめて つかわす', 'しろの コックより うまいぞ'],
      r3: ['しょみんの あじ じゃな', 'わるくは ない。くるしゅうない', 'ふむ'],
      r2: ['よの めいれいと ちがうぞ', 'ぶれいもの…と いうほどでも ないが', 'じいやに いいつけるぞ'],
      r1: ['ぶれいもの！！', 'ろうやに いれよ！', 'せんそう じゃ！'],
      poop: ['な、な、な…！ よ、よに…うんこを…（ばたり）', 'ぶ、ぶれい…もの……（ばたり）', 'じいや…じいやー……（ばたり）'],
      neta: ['これは しょみんの あいだで はやって おるのか', 'どくみやくは どこじゃ'],
      melted: ['とけておる。よは またされたのじゃ', 'おうけの はじ じゃ'],
      bye: ['また まいる。おしのびで', 'さらば じゃ', 'かねは じいやが はらう（じいやは いない）'],
    } }),
  C({ id: 'rival', name: 'ライバル店のシェフ', weight: 3, look: { kind: 'human', hat: 'chef', mustache: true, hair: 'short', body: 0xf5f5f5, fat: 1.2 }, voice: { pitch: 145, speed: 1.1, timbre: 'nasal' }, order: 'fancy', poop: 'angry', tip: 0.8,
    lines: {
      greet: ['ていさつ…いや、ただの きゃくだ', 'ふん、ちいさい みせだな', 'うちの みせの ほうが きゃくが おおいぞ', 'べつに きに なって きたわけじゃ ない'],
      order: ['おてなみ はいけん。\n{order}', '{order}\nうちなら 10びょうで つくるがね', 'どうせ できない だろうが\n{order}'],
      wait: ['ふん、その すくいかた…メモメモ', 'ぬすむ ぎじゅつなど ない…（メモしている）', 'おそいな。うちなら もう 3こ できてる', 'その きかい、どこで かった？'],
      r5: ['く、くやしい…！ うまい…！', 'みとめん！ みとめんぞ！ …おかわり', 'レシピを…いや、なんでもない'],
      r4: ['ふん、まあまあ だな（かんしょく）', 'うちと ごかく…いや、うちが うえだ', 'わるくない。わるくないが、くやしい'],
      r3: ['ふっ、この ていどか', 'あんしん した。うちの かちだ', 'きょうは これくらいに しておいてやる'],
      r2: ['はっはっは！ これで プロ？', 'ちゅうもんも まもれないのか', 'うちの バイトの ほうが うまい'],
      r1: ['かった！ うちの かんぜん しょうりだ！', 'みせを たたみたまえ', 'しゃしんを とって ひろめて やる'],
      poop: ['ふ、ふざけるな！！ きゃくに うんこを だす みせが あるか！！ …あるのか！？ ここに！？', 'えいせいかんりは どうなってる！！ ライバルとして はずかしい！！', 'うったえる！ ぜったい うったえる！ …その きかいは どこで かった？'],
      neta: ['きを てらえば いいと おもって…メモメモ', 'じゃどう だ。じゃどう だが…うれるのか？'],
      melted: ['おんどかんりも できんのか。ふっ', 'とけている。うちの かち'],
      bye: ['また ていさつ…たべに きてやる', 'おぼえて いろ！', 'つぎは まけん！ （なにに？）'],
    } }),
  C({ id: 'neboke', name: 'ねぼけてる人', weight: 4, look: { kind: 'human', hair: 'afro', body: 0xa8d8ea, hat: 'none' }, voice: { pitch: 210, speed: 0.6, timbre: 'soft' }, order: 'omakase', poop: 'calm', tip: 1.0,
    lines: {
      greet: ['…おはよう ございます…（15じ）', 'ここ…どこ…', 'ふあ〜あ…', 'パジャマで きちゃった…'],
      order: ['むにゃ…\n{order}', '{order}\n…あと 5ふん…', 'ゆめの なかで たべた やつ…\n{order}'],
      wait: ['…すぅ…すぅ…', 'ん…まだ ねむい…', '…はっ。ねてない です', 'ふとん…'],
      r5: ['…めが さめた！！ おいしい！！', 'これは ゆめ…？ ゆめなら さめないで', 'おはよう ございます！！（かくせい）'],
      r4: ['おいしい…むにゃ…', 'いい ゆめ みれそう…', 'あさごはん、これで いいや…'],
      r3: ['ん…おいしい…たぶん…', 'あじが…よく わからない…ねむくて', 'むにゃ…'],
      r2: ['…これ、たのんだっけ…', 'ゆめと ちがう…', 'まあ いいか…ねむいし…'],
      r1: ['…あくむだ…', 'ねなおします…', 'これは ゆめ。わるい ゆめ…'],
      poop: ['ん…チョコ…？ むにゃ…（きづいていない）', '…あったかい アイス…めずらしい…すぅ…', 'ゆげが…でてる…ホットチョコかな…むにゃ'],
      neta: ['ん…？ へんな あじ…ゆめかな…', 'むにゃ…あさごはんの あじ…'],
      melted: ['とけてる…わたしも とけたい…', 'のむ…すぅ…'],
      bye: ['おやすみ なさい…', 'かえって ねます…', 'ふあ〜…ごちそう…さま…'],
    } }),
  C({ id: 'itsumono', name: 'いつもの人', weight: 4, regular: true, look: { kind: 'human', hair: 'short', hat: 'cap', glasses: 'sun', body: 0x4d908e }, voice: { pitch: 165, speed: 1.0, timbre: 'nasal' }, order: 'omakase', poop: 'calm', tip: 1.4,
    lines: {
      greet: ['よっ、きょうも きたよ', 'いつもの せき、あいてる？（せきは ない）', 'マスター、やってる？', 'きょうで 3かいめ かな（はつらいてん）'],
      order: ['いつもの。\n{order}', '{order}\n…って、いつも いってるでしょ', 'わかってるよね？\n{order}'],
      wait: ['いつもの かんじで たのむよ', 'さいきん どう？ もうかってる？', 'この みせも かわったねえ（かわってない）', 'むかしは もっと こう…いや、いいんだ'],
      r5: ['そう！ これこれ！ いつもの！', 'やっぱ ここは これだよなあ', 'マスター、うで あげたね'],
      r4: ['うん、いつもの あじ', 'あんていしてるね', 'これが ないと いちにちが おわらない'],
      r3: ['あれ、きょうは ちょっと ちがう？ まあ いいけど', 'いつもの…だよね？', 'うん、まあ、いつもの'],
      r2: ['いつものと ちがうよ', 'マスター、つかれてる？', 'じょうれんの かお、わすれた？'],
      r1: ['こんなの いつものじゃ ない', 'もう じょうれん やめる', 'マスター…かわっちまったな'],
      poop: ['ああ、うん、いつもの…いつもの！？ …まあ、いつものか', 'お、きょうは これか。まあ マスターが いうなら', 'いつもの…では ないけど、じょうれん だから うけいれるよ'],
      neta: ['お、しんメニュー？ じょうれん だから ためすよ', 'マスターの きまぐれ、きらいじゃ ない'],
      melted: ['とけてるのも いつもどおり…では ないな', 'マスター、ぼーっと してた？'],
      bye: ['じゃ、また あした', 'ツケで（だめです）', 'ごちそうさん。いつも ありがとね'],
    } }),
  C({ id: 'saiban', name: 'さいばんかん', weight: 3, regular: true, needs: { neta: 1 }, look: { kind: 'human', hair: 'bob', hairColor: 0xf2f2f2, glasses: true, body: 0x1d1d2b, scale: 1.05 }, voice: { pitch: 130, speed: 0.8, timbre: 'gruff' }, order: 'neta', poop: 'angry', tip: 1.2,
    lines: {
      greet: ['かいてい します', 'ほんじつの しんりを はじめます', 'せいしゅくに', 'ひこくにん…いや、てんしゅ。まえへ'],
      order: ['しゅぶん。\n{order}\nを ていしゅつ すること', '{order}\nいぎは みとめません', 'しょうこ として\n{order}'],
      wait: ['しんり ちゅう…', 'ちえん こうい と みなします', 'しょうにんは しずかに', '（きづちを たたいている）'],
      r5: ['むざい！！ かんぜん むざい！！', 'はんけつ：さいこう', 'ほんけんは、れきしてき はんれいと なる'],
      r4: ['むざい', 'じょうじょう しゃくりょうの よち なく、うまい', 'しょうそを みとめます'],
      r3: ['しっこうゆうよ', 'しょうこ ふじゅうぶん', 'わかいを すすめます'],
      r2: ['ゆうざい。けいびな', 'けいやく ふりこう です', 'さしもどし'],
      r1: ['ゆうざい！！ しゅうしん アイスきんし！！', 'へいてい！ もう くるな！', 'じっけい はんけつ'],
      poop: ['ゆうざい！！ ゆうざい！！ ぎろんの よち なく ゆうざい！！', 'ほうてい ぶじょくざい！！ へいてい！！', 'しょうこひんを おうしゅう…したくない！ かえる！！'],
      neta: ['グレー です。かぎりなく くろに ちかい グレー', 'ぜんれいが ありません'],
      melted: ['じこう です。とけました', 'しょうこが いんめつ されつつ ある'],
      bye: ['へいてい', 'じかいの きじつは おって つうち する', 'これにて いっけん らくちゃく'],
    } }),
];

function poopKind(cust) { return cust && POOP_LINES[cust.poop] ? cust.poop : 'calm'; }
const GENERIC_CUST = C({ id: 'ajimi', name: 'あじみがかり', weight: 0, look: { kind: 'human' }, voice: { pitch: 220, speed: 1, timbre: 'soft' }, order: 'omakase', poop: 'calm', tip: 1, lines: {} });

export function pickReaction(cust, ctx, rnd) {
  rnd = rnd || Math.random;
  cust = cust || GENERIC_CUST;
  ctx = ctx || {};
  const L = cust.lines || GENERIC_CUST.lines;
  const stars = Math.max(1, Math.min(5, Math.round(ctx.stars || 3)));
  const starAnim = [null, 'angry', 'sad', 'meh', 'happy', rnd() < 0.5 ? 'wow' : 'happy'][stars];
  const starVoice = [null, 'angry', 'sad', 'hmm', 'yum', pickR(['wow', 'happy', 'laugh'], rnd)][stars];
  const sp = ctx.special || null;
  const line = (arr, fb) => pickR(arr && arr.length ? arr : fb, rnd);

  // --- おしりマシン産 ---
  if (ctx.hasPoop) {
    const k = poopKind(cust), am = POOP_ANIM[k], z = ctx.pz != null ? ctx.pz : poopNote.z, Z = POOP_ZONE[z];
    if (ctx.gold && rnd() < 0.7) return { text: sp ? line(sp.lines, GOLD_LINES) : line(rnd() < 0.55 ? GOLD_KIND[k] : GOLD_LINES), anim: 'wow', voice: 'wow' };
    if (ctx.poopOrdered) {
      const good = stars >= 4;
      if (Z && !sp && rnd() < 0.5) return { text: line(Z.rave), anim: good ? (z === 2 ? 'rave' : 'happy') : starAnim, voice: good ? (z === 2 ? 'rave' : 'hmm') : starVoice };
      const text = sp && rnd() < 0.5 ? line(sp.lines, DEF.poopOrdered) : good ? line(L.poopOrdered, DEF.poopOrdered) : line(L['r' + stars], DEF['r' + stars]);
      return { text, anim: good ? (rnd() < 0.6 ? 'rave' : 'happy') : starAnim, voice: good ? 'rave' : starVoice };
    }
    let text;
    if (sp && rnd() < 0.45) text = POOP_PREFIX[k] + line(sp.lines, POOP_LINES[k]);
    else if (Z && rnd() < 0.45) text = line(Z[k]);
    else text = rnd() < 0.75 ? line(L.poop, POOP_LINES[k]) : line(POOP_LINES[k], POOP_LINES.calm);
    return { text, anim: am[0], voice: am[1] };
  }
  // --- 自由に作るモード（お客さんなし）---
  if (ctx.free && cust === GENERIC_CUST) {
    if (sp) return { text: line(sp.lines, FREE_LINES[stars]), anim: stars >= 3 ? 'wow' : 'meh', voice: stars >= 3 ? 'wow' : 'eh' };
    return { text: line(FREE_LINES[stars], DEF.r3), anim: starAnim, voice: starVoice };
  }
  // --- 特別な組み合わせ ---
  if (sp && rnd() < 0.8) {
    const surprised = !ctx.netaOrdered && stars <= 3;
    return { text: line(sp.lines, L['r' + stars]), anim: stars >= 4 ? 'wow' : surprised ? 'meh' : starAnim, voice: stars >= 4 ? 'wow' : surprised ? 'eh' : starVoice };
  }
  if (ctx.toppled && stars <= 3 && rnd() < 0.7) return { text: line(L.toppled, DEF.toppled), anim: 'sad', voice: 'eh' };
  if ((ctx.melted || 0) > 0.6 && stars <= 3) return { text: line(L.melted, DEF.melted), anim: 'sad', voice: 'sad' };
  if ((ctx.wrongVessel || (ctx.missing || 0) >= 2) && stars <= 2) return { text: line(L.wrong, DEF.wrong), anim: stars <= 1 ? 'angry' : 'sad', voice: stars <= 1 ? 'angry' : 'eh' };
  if ((ctx.netaCount || 0) > 0 && !ctx.netaOrdered && stars <= 3) return { text: line(L.neta, DEF.neta), anim: stars <= 1 ? 'angry' : 'meh', voice: 'eh' };
  if ((ctx.netaCount || 0) > 0 && ctx.netaOrdered && stars >= 4 && rnd() < 0.3) return { text: line(L['r' + stars], DEF['r' + stars]), anim: 'rave', voice: 'laugh' };
  return { text: line(L['r' + stars], DEF['r' + stars]), anim: starAnim, voice: starVoice };
}

// ===========================================================================
// Misc tables
// ===========================================================================
const NAME_HEAD = ['あま', 'ひえ', 'とろ', 'もち', 'ふわ', 'こおり', 'さじ', 'ぺろ', 'うす', 'こい', 'なめ', 'ぷる', 'さく', 'まき', 'つの', 'しろ', 'ねり', 'かき'];
const NAME_TAIL = ['山', '川', '田', '谷', '野', '沢', '森', '本', '崎', '原', '島', 'ノ内', '小路', '林'];
const NAME_FIXED = ['おかわり', 'はらぺこ', 'ふたくち', 'べつばら', 'あまとう', 'さんだんめ', 'ひとくち', 'こばら', 'しめの', 'ごちそう', 'まんぷく', 'あじみ', 'つまみぐい', 'ゆきどけ'];
export function randomCustomerName(rnd) {
  rnd = rnd || Math.random;
  if (rnd() < 0.3) return pickR(NAME_FIXED, rnd) + 'さん';
  return pickR(NAME_HEAD, rnd) + pickR(NAME_TAIL, rnd) + 'さん';
}

export const TUTORIAL = [
  { title: 'いらっしゃいませ！', text: 'お客さんの ふきだしを見て、\n注文どおりの アイスを つくろう。\n（どおりじゃなくても、つくれてしまう）' },
  { title: 'うつわ と すくう', text: 'たなの うつわを タップ。\nケースのアイスを 指で ごしごし こすると、\nまるい玉に なるよ。' },
  { title: 'のせる', text: '玉は 指に ついてくる。\nうつわの上まで はこんで、指を はなす。\nズレると かたむく。雑だと たおれる。' },
  { title: 'ソフト と トッピング', text: 'ソフトは おしたまま 指を ぐるぐる。\nどこで 回しても だいじょうぶ。\nトッピングは 下のトレーで えらんで、\nアイスに タッチ。ふりかけ・ソースは\nアイスの上で 指を うごかす。' },
  { title: 'わたす', text: 'できたら 右下の「わたす」で チーン。\n…あと、店のおくに 変なマシンが あるけど、\n気にしなくて だいじょうぶ。たぶん。' },
];

export const TIPS = [
  'まんなかに のせると、たおれにくい。人生も だいたい そう。',
  'アイスは 時間がたつと とける。お客さんの えがおも とける。',
  'ソフトクリームは ゆっくり 同じはやさで 回すと きれいに巻ける。',
  'てっぺんの ツノは、指を はなす しゅんかんに できる。',
  'トッピングを のせすぎると くずれる。くずれるまでが 一回。',
  'コールドプレートで 2しゅるい まぜると、名前が かってに つく。',
  'まぜすぎると マーブルが きえる。ほどほどが 美しい。',
  'リボンソースは、指で線を かくように。',
  'ネタ食材は 安い。安いには 理由がある。',
  '図鑑は 全部うめようと しないこと。宇宙の年れいが たりない。',
  '店のおくの マシンについて：聞かないでください。',
  '店のおくの マシンは、中古で ついてきました。返品は できませんでした。',
  'ハトも お客さんです。差別しては いけません。',
  'カッパには キュウリを。当店に キュウリは ありません。',
  '「無」は ちゃんと そこに あります。信じる心が だいじ。',
  '小さいおじさんは 食べられません。たぶん。',
  '入れ歯は 持ち主が さがしています。',
  '三段がさねは ゆっくり運ぼう。いそぐと 悲しいことが おきる。',
  'うつわに よって、のせたときの 音が ちがう。きいてみて。',
  'お客さんは 待たされても おこらない。とけたら おこる。',
  '金色の なにかが 出たら、今日は いい日。',
  'しょうゆは 少しなら かくし味。少しで やめられた人は いない。',
  'コーンの先から たれてくる前に、わたそう。',
  '自由に作るモードでは、だれも あなたを 止めない。',
  '当店の アイスは すべて 手づくりです。あなたの 手で。',
  'チョコと 茶色いアレは、湯気で 見分ける。',
  '音を出して あそぶと、三倍 たのしい。BGMは ありません。',
  'じつは 店長（あなた）の 給料は 出ていない。',
  'ねぎは 野菜。野菜は 体にいい。つまり ねぎアイスは 体にいい。',
  'お客さんの 注文は ぜんぶ 聞かなくても いい。聞いたほうが もうかる。',
];

export const MENU_BOARD = {
  title: 'ほんじつの メニュー',
  lines: [
    'シングル ……… ¥ふつう',
    'ダブル ………… ¥ちょっと高い',
    'トリプル ……… ¥ゆうき',
    'ソフトクリーム … ¥ぐるぐる',
    'トッピング …… ¥のせほうだい（有料）',
    'おまかせ ……… ¥こわい',
    'おくのアレ …… ¥きかないで',
  ],
  footer: '※ とけても 返金しません　※ たおれても 泣かない',
};

export const SIGNS = {
  shop: 'たのしいアイス屋さん',
  buttWarn: [
    'さわるな キケン（さわると 出ます）',
    'ソフトクリームマシン（自称）',
    '故障中 ではありません。仕様です。',
    'レバーは やさしく。本人が びっくりします。',
    '出てきたものについて 当店は 責任をおいません',
  ],
  poster: [
    'えがお 0円（アイスは 有料）',
    'とける前に たべよう',
    '手を あらおう。とくに 奥のマシンの あと',
    'よくばりは 正義',
    '三段がさねは 自己責任',
    '本日の おすすめ：ぜんぶ',
    'アイスは のみもの ではありません（とけるまでは）',
    'スタッフ募集中（給料：アイス）',
  ],
};

export const ZUKAN_RANKS = [
  { n: 0, title: 'アイス屋 みならい' },
  { n: 1, title: 'はじめての ひとすくい' },
  { n: 5, title: 'かけだし 店長' },
  { n: 10, title: 'まちの アイス屋さん' },
  { n: 20, title: 'うでの いい 店長' },
  { n: 35, title: 'フレーバーの たんきゅう者' },
  { n: 50, title: 'マーブルの まじゅつし' },
  { n: 75, title: 'トッピングの おに' },
  { n: 100, title: 'アイスはかせ' },
  { n: 150, title: 'つめたい てんさい' },
  { n: 200, title: 'でんせつの アイス職人' },
  { n: 300, title: 'アイスの かみさま（見習い）' },
  { n: 500, title: 'アイスの かみさま' },
  { n: 1000, title: 'もう 宇宙の おわりまで やる気の人' },
];

export const STAR_WORDS = ['', 'かなしい…', 'うーん', 'ふつう', 'おいしい！', 'さいこう！！'];
