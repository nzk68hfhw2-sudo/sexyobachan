// Built-in cat lines (used offline, and as the fallback when AI is unavailable).
const pick = (a) => a[Math.floor(Math.random() * a.length)];

const L = {
  amae: {
    tapHead: ['えへへ〜♡', 'もっとなでて〜', 'すき〜♡'],
    nose: ['にゃっ！？はなはびっくりするにゃ', 'ふにゃ…はな、ぷにってした♡'],
    ear: ['みみ、くすぐったいにゃ〜', 'ぴくぴく♡'],
    tail: ['しっぽはだめぇ〜！', 'ひゃっ！しっぽ〜！'],
    body: ['だっこして〜', 'ごろごろ〜♡'],
    petLong: ['しあわせ〜♡', 'ずっとこうしてたいにゃ…'],
    fed: ['おいしい〜♡ ありがとにゃ', 'もぐもぐ…しあわせ♡'],
    full: ['もうおなかいっぱいにゃ〜'],
    brushed: ['ふわふわになったにゃ♡'],
    hungry: ['おなかすいたにゃ…', 'ごはん、まだかにゃ？'],
    sleepy: ['ねむねむ…いっしょにねよ？', 'ふわぁ…'],
    sad: ['さみしかったにゃ…', 'もっとかまってほしいにゃ'],
    happy: ['だいすき〜♡', 'きょうもいっしょでうれしいにゃ'],
    welcome: ['おかえり〜！まってたにゃ♡', 'あいたかったにゃ〜！'],
    welcomeLong: ['どこいってたの…？さみしかったにゃ…', 'もう、おいていかないでにゃ…'],
  },
  tsun: {
    tapHead: ['…べつに、いやじゃないけど', 'ふん。…もうちょっとだけなら', 'さわっていいなんていってない'],
    nose: ['ちょっ！？なにするのよ！', 'はなをつつくなんて、しつれいね'],
    ear: ['みみはやめてってば', '…くすぐったいじゃない'],
    tail: ['しっぽさわったら、おこるからね！', 'フシャー！…なんてね'],
    body: ['なに？ようじ？', 'べ、べつにうれしくなんか…'],
    petLong: ['…もうおしまい？べつにいいけど', 'しょ、しょうがないから、なでさせてあげる'],
    fed: ['ま、まあまあね。…おいしいけど', 'わるくないわ。ありがと…'],
    full: ['もういらない。ふとっちゃうでしょ'],
    brushed: ['…ふん、きれいになったじゃない'],
    hungry: ['ごはん、わすれてないでしょうね', 'おなかなんてすいてない…ぐぅ'],
    sleepy: ['ねむくなんか…ふわぁ', 'べつにねむくないし'],
    sad: ['…べつに、さみしくなんかなかったし', 'おそい。…まってないけど'],
    happy: ['きょうは、きぶんがいいの', 'ふふん。わるくない一日ね'],
    welcome: ['…おかえり。べつにまってないけど', 'おそいじゃない'],
    welcomeLong: ['もう！どこいってたのよ！…しんぱいなんてしてないんだから', 'ずっと…まってなんかなかったからね'],
  },
  nonbiri: {
    tapHead: ['ふにゃ〜…きもちいい〜', 'のんびり〜'],
    nose: ['…ん？…あ、はな？…にゃっ', 'ちょっとびっくりした〜…かも〜'],
    ear: ['みみ〜…ぴくっ', 'くすぐったいにゃ〜…'],
    tail: ['しっぽ〜…ゆらゆら〜', 'あ、しっぽ…'],
    body: ['ごろ〜ん', 'ぽかぽかだにゃ〜'],
    petLong: ['とろけちゃう〜…', 'このままねちゃいそう〜'],
    fed: ['ゆっくりたべるにゃ〜…おいし〜', 'もぐ…もぐ…しあわせ〜'],
    full: ['もうはいらないにゃ〜'],
    brushed: ['ふわふわ〜…ねむくなってきた〜'],
    hungry: ['おなか…すいたかも〜', 'ごはん…ゆっくりでいいよ〜'],
    sleepy: ['すや…', 'ねむい〜…'],
    sad: ['ちょっと…さみしかった〜', 'まってたにゃ〜…'],
    happy: ['いい日だにゃ〜', 'まったり〜'],
    welcome: ['おかえり〜…ゆっくりしてってね〜', 'あ、おかえり〜'],
    welcomeLong: ['ひさしぶりだにゃ〜…ずっとまどのそとみてた〜', 'おかえり…ちょっとさみしかったにゃ〜'],
  },
  yancha: {
    tapHead: ['もっともっと！', 'えへへ！あそぼ！'],
    nose: ['にゃにゃっ！？やったな〜！', 'はなタッチ！おかえし〜！'],
    ear: ['みみぴこぴこ！', 'くすぐった〜い！'],
    tail: ['しっぽおいかけっこする！？', 'しっぽはつかまらないにゃ！'],
    body: ['とびかかっちゃうぞ〜！', 'あそぼあそぼ！'],
    petLong: ['ごろごろ…ってあそびたい！', 'もうじゅうぶん！あそぼ！'],
    fed: ['うまい！おかわり！', 'げんきでた〜！'],
    full: ['もうたべられない〜！あそぼ！'],
    brushed: ['ピカピカ！かっこいい？'],
    hungry: ['おなかペコペコ〜！', 'ごはん！ごはん！'],
    sleepy: ['まだあそびたい…ふわぁ', 'ねむく…ない…'],
    sad: ['ひまだったにゃ〜…', 'あそんでくれないとさみしいにゃ'],
    happy: ['たのしい〜！', 'きょうはなにしてあそぶ？'],
    welcome: ['おかえり！あそぼ！', 'まってた〜！'],
    welcomeLong: ['ずーっとひまだったにゃ！いっぱいあそんで！', 'おそいよ〜！ずっとまってた！'],
  },
  kuishin: {
    tapHead: ['えへへ…おやつくれる？', 'なでなでもいいけど、ごはんも〜'],
    nose: ['にゃっ！？…おいしいにおいする？', 'くんくん…ごはん？'],
    ear: ['みみ…ごはんのおとがきこえた？', 'くすぐったい〜'],
    tail: ['しっぽはたべられないにゃ！', 'ひゃっ！'],
    body: ['おなかはさわらないで〜…いっぱいたべたから', 'ぽよん'],
    petLong: ['しあわせ…でもおやつもほしい', 'ごろごろ…おなかすいた'],
    fed: ['おいし〜い！もういっこ！', 'これだいすき！しあわせ〜'],
    full: ['…さすがにもうはいらないにゃ…たぶん'],
    brushed: ['ふわふわ！ごほうびのおやつは？'],
    hungry: ['おなかすいたおなかすいた〜！', 'ごはんのことしかかんがえられない…'],
    sleepy: ['ねむい…ゆめでおさかなたべる…', 'ふわぁ…'],
    sad: ['ごはんもきみもいなくてさみしかった…', 'しょんぼり…'],
    happy: ['きょうのごはんなにかな〜', 'しあわせ〜♪'],
    welcome: ['おかえり！ごはんは？', 'おかえり〜！おみやげは？'],
    welcomeLong: ['おなかぺこぺこで、さみしかったにゃ…', 'やっときた〜！'],
  },
};

export function line(personality, key) {
  const p = L[personality] || L.amae;
  return pick(p[key] || L.amae[key] || ['にゃ〜']);
}

export function seasonalLine(season, phase) {
  const s = {
    spring: ['さくら、きれいだにゃ', 'はるのにおいがする〜'],
    summer: ['あついにゃ〜…', 'なつはアイスがたべたいにゃ'],
    autumn: ['はっぱがおちてるにゃ', 'あきはおいしいものいっぱい'],
    winter: ['ゆきだにゃ！', 'さむいから、くっついていい？'],
  }[season];
  const p = {
    dawn: ['あさやけ、きれい〜'],
    day: ['おひさま、ぽかぽか'],
    evening: ['ゆうやけこやけだにゃ'],
    night: ['おほしさま、みえる？', 'よるはしずかだにゃ'],
  }[phase];
  return pick([...s, ...p]);
}

// ---------- offline chat fallback ----------
const has = (t, words) => words.some((w) => t.includes(w));
export function localReply(text, ctx) {
  const p = ctx.personality;
  const t = text.toLowerCase();
  const name = ctx.name;
  const st = ctx.stats;
  if (has(t, ['おはよ'])) return { reply: line(p, 'welcome').replace('おかえり', 'おはよう'), emotion: 'happy' };
  if (has(t, ['おやすみ'])) return { reply: p === 'tsun' ? '…おやすみ。いいゆめみなさいよね' : 'おやすみにゃ〜。またあしたね', emotion: 'sleepy' };
  if (has(t, ['ただいま'])) return { reply: line(p, 'welcome'), emotion: 'happy' };
  if (has(t, ['すき', '好き', 'かわいい', '可愛い', 'だいすき', '大好き', 'love'])) {
    return p === 'tsun' ? { reply: 'な、なにいってるの！…でも、うれしい', emotion: 'sulky' } : { reply: 'わたしも、だいすきだにゃ♡', emotion: 'heart' };
  }
  if (has(t, ['ごはん', 'おなか', 'たべ', '食べ', 'おやつ', 'さかな'])) {
    if (st.hunger < 40) return { reply: line(p, 'hungry'), emotion: 'sad' };
    return { reply: p === 'kuishin' ? 'ごはんのはなし？だいすき！' : 'さっきたべたから、だいじょうぶにゃ', emotion: 'happy' };
  }
  if (has(t, ['つかれ', '疲れ', 'かなしい', '悲しい', 'つらい', '辛い', 'しんどい', 'さみしい', '寂しい', 'ねむい', '眠い'])) {
    return { reply: p === 'tsun' ? '…しょうがないから、となりにいてあげる' : 'よしよし。きょうもがんばったにゃ。そばにいるよ', emotion: 'normal' };
  }
  if (has(t, ['あそ', '遊', 'げーむ', 'ゲーム'])) return { reply: p === 'nonbiri' ? 'あそぶ〜？ゆっくりならいいよ〜' : 'あそぼあそぼ！', emotion: 'happy' };
  if (has(t, ['なまえ', '名前'])) return { reply: `${name}だにゃ。わすれないでね`, emotion: 'normal' };
  if (has(t, ['?', '？', 'なに', '何', 'どう'])) {
    return { reply: pick(['うーん、むずかしいにゃ…', 'ねこにはわからないにゃ〜', 'それより、なでて？']), emotion: 'normal' };
  }
  if (st.hunger < 25) return { reply: line(p, 'hungry'), emotion: 'sad' };
  if (st.energy < 20) return { reply: line(p, 'sleepy'), emotion: 'sleepy' };
  if (st.mood < 30) return { reply: line(p, 'sad'), emotion: 'sad' };
  return { reply: pick([line(p, 'happy'), 'うんうん、それで？', 'にゃるほど〜', 'もっときかせて〜']), emotion: 'happy' };
}

export function localDiary(ctx) {
  const ev = ctx.events.map((e) => e.text);
  const pickScene = () => {
    const j = ev.join(' ');
    if (/おさんぽ/.test(j)) return 'walk';
    if (/ちょうちょ|ねずみ|ながれぼし|プレゼント|ことり/.test(j)) return 'play';
    if (/たべ|ごはん/.test(j)) return 'eat';
    if (/ブラシ/.test(j)) return 'brush';
    if (/ねんね/.test(j)) return 'sleep';
    return 'normal';
  };
  const parts = [];
  if (ev.some((e) => e.includes('たべ'))) parts.push('きょうはおいしいごはんをたべたにゃ。');
  if (ev.some((e) => e.includes('おさんぽ'))) parts.push('おさんぽで、いいものをみつけたよ。');
  if (ev.some((e) => e.includes('なで'))) parts.push('いっぱいなでてもらって、しあわせだった。');
  if (ev.some((e) => e.includes('ブラシ'))) parts.push('ブラシでふわふわになった！');
  if (ev.some((e) => e.includes('ゲーム'))) parts.push('いっしょにゲームであそんだにゃ。');
  if (!parts.length) parts.push('きょうはまどのそとをながめて、のんびりすごしたにゃ。');
  parts.push(ctx.personality === 'tsun' ? 'まあ、わるくない一日だったわね。' : 'あしたもいっしょにいようね。');
  return { title: 'きょうのにっき', text: parts.slice(0, 4).join(''), scene: pickScene(), emotion: 'happy' };
}
