// Text tables for the "reasons to play" features of meta.js: ★5 combo, customer book and regulars, daily goals,
// the closing-time receipt and the rare events. Tables only (no logic), player-facing Japanese.

// ---- regulars: 「いつもの」 -------------------------------------------------------------------------------------
export const USUAL = ['いつもの！', 'いつもの、おねがい', '…いつもの。（わかるよね？）', 'いつものやつ、ひとつ'];
export const USUAL_OK = ['そう、これこれ。いつもの', 'おぼえてて くれたんだ…！', 'いつもの あじ。あんしんする', 'じょうれんで よかった'];
export const USUAL_NG = ['いつものと ちがう…', 'あれ、わすれられてる？', 'じょうれんの つもり だったのに'];

// ---- daily goals: [id, group, target, reward ¥, text ({n} = target)] ------------------------------------------
// one goal is drawn from each group per day: 0 = just keep the shop running, 1 = a certain kind of ice cream, 2 = odd jobs
export const GOALS = [
  ['serve', 0, 5, 150, 'おきゃくさんを {n}にん もてなす'],
  ['yen', 0, 1000, 200, '¥{n} かせぐ'],
  ['s5', 0, 3, 200, '★5を {n}かい とる'],
  ['new', 0, 2, 150, 'ずかんに あたらしい アイスを {n}こ'],
  ['fl', 0, 4, 150, 'ちがう あじを {n}しゅるい つかう'],
  ['tip', 0, 200, 150, 'チップを ¥{n} もらう'],
  ['tri', 1, 1, 200, '3だんがさねを だす'],
  ['top', 1, 4, 200, 'トッピング {n}しゅるいのせを だす'],
  ['swirl', 1, 1, 150, 'ソフトを きれいに まいて だす'],
  ['soft', 1, 2, 150, 'ソフトクリームを {n}かい だす'],
  ['mix', 1, 2, 150, 'まぜた アイスを {n}かい だす'],
  ['neta', 1, 2, 200, 'へんな あじを {n}かい だす'],
  ['butt', 2, 1, 150, 'おくの きかいの アレを だす'],
  ['mad', 2, 1, 100, 'おきゃくさんを おこらせる（★1）'],
  ['c3', 2, 3, 300, '★5を {n}れんぞく'],
  ['usual', 2, 1, 300, '「いつもの」を あてる'],
  ['sp', 2, 1, 250, 'しょうごうつきの アイスを だす'],
];

// ---- rare events: n = name (also goes in front of the customer's name), r = the rule in one line, l = greeting --
export const EV = {
  critic: { n: 'ひょうろんか', r: '★4から おだいきん 2ばい。★2いかは ばっきん', l: ['ほんじつは しごとで きました', 'きじに します。おてやわらかに', 'ほしの かずは わたしが きめます'] },
  rush: { n: 'おおいそぎ', r: 'じかんないに わたすと スピードチップ', l: ['いそいでます！ でんしゃが！', 'あと すこしで かいぎ なんです', 'とけるより はやく おねがいします'] },
  dark: { n: 'ていでん', r: 'くらやみで つくる。★3から てあて ¥100', l: ['あ、きえた', 'くらいですね。アイスは みえます？', 'れいとうこは だいじょうぶ ですか'] },
  rich: { n: 'おかねもち', r: 'へんな ものを いれると おだいきん 3ばい', l: ['おかねなら ある。めずらしい ものを', 'ふつうは もう あきたのだ', 'ねだんは みない しゅぎでね'] },
  pass: { n: 'とおりすがり', r: 'なにも たのまない', l: ['みちを ききたい だけです。…あ、わかりました', 'すずしいので はいりました。では', 'ここ、まえは クリーニングやさん でしたよね', 'あ、まちがえました', 'みるだけです。みました。いい みせですね', 'トイレは…ない。そうですか。これ、きもちです'] },
};

// ---- customer book -------------------------------------------------------------------------------------------
export const LIKE = { simple: 'シンプルな 1だん', normal: 'ふつうの くみあわせ', fancy: 'こった まぜアイス', neta: 'へんな あじ', allneta: 'ぜんぶ へんな あじ', mucha: 'やまもり ぜんぶのせ', poop: 'おくの きかいの アレ', mu: '「無」', omakase: 'おまかせ' };
export const POOP_R = { scream: 'さけぶ', faint: 'きぜつする', angry: 'おこって かえる', rave: 'なぜか ぜっさん', calm: 'どうじない', cry: 'なく', philosophy: 'かんがえこむ' };
// reaction kinds in the order they are numbered for the book (keys of a customer's `lines`) and their headings
export const RKIND = ['r5', 'r4', 'r3', 'r2', 'r1', 'poop', 'poopOrdered', 'neta', 'melted', 'wrong', 'toppled'];
export const RNAME = ['★5', '★4', '★3', '★2', '★1', 'おくの アレを だされた', 'アレを ちゅうもんした', 'へんな あじ', 'とけてた', 'ちゅうもんと ちがう', 'たおれた'];
export const HINT = ['そのうち くる', 'めったに こない', 'へんな しなを しいれると くる', 'おくの きかいが すきらしい'];

// ---- receipt -------------------------------------------------------------------------------------------------
export const RC_FOOT = ['またの ごらいてんを。こなくても あけます', 'レシートは たべられません', 'ほんじつも ぶじに とけました', 'おつりは こころの なかに', 'へんぴんは おなかの なか なので ふかです'];
