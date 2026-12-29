// Personality: five sliders (-1..1) -> one of 16 types (nearest centre).
// Later phases use `tone` and the raw axes for speech, behaviour and compatibility.

export const AXES = [
  { id: 'tempo', n: 'テンポ', lo: 'のんびり', hi: 'せかせか' },
  { id: 'social', n: 'つきあい', lo: 'ひとりが好き', hi: 'みんなが好き' },
  { id: 'heat', n: 'きもち', lo: 'クール', hi: 'あつい' },
  { id: 'dream', n: 'はっそう', lo: 'げんじつ派', hi: 'ゆめみがち' },
  { id: 'order', n: 'こだわり', lo: 'おおらか', hi: 'きっちり' },
];

export const TYPES = [
  { id: 'hidamari', n: 'ひだまり番長', c: [-0.6, 0.7, 0.5, -0.2, -0.5], tone: 'gentle', d: 'だれとでも縁側気分。いるだけで場があたたまる。', anim: 'wave', ex: 'smile' },
  { id: 'dangan', n: '弾丸トーカー', c: [0.8, 0.8, 0.6, 0.1, -0.3], tone: 'energetic', d: '息つぎを忘れてしゃべる。話題が3つ同時に走る。', anim: 'talk', ex: 'joy' },
  { id: 'kansoku', n: 'しずかな観測者', c: [-0.4, -0.8, -0.6, -0.3, 0.3], tone: 'dry', d: 'すみっこから全部見ている。メモはとらないが覚えている。', anim: 'think', ex: 'neutral' },
  { id: 'hatsumei', n: '夢みる発明家', c: [0.3, -0.4, 0.2, 0.9, -0.4], tone: 'dreamy', d: '役に立たない発明が得意。本人は大まじめ。', anim: 'think', ex: 'smug' },
  { id: 'iincho', n: 'きっちり委員長', c: [0.4, 0.4, -0.1, -0.6, 0.9], tone: 'polite', d: '予定表が友だち。5分前には到着して待っている。', anim: 'nod', ex: 'smile' },
  { id: 'sennin', n: 'のんびり仙人', c: [-0.9, -0.5, -0.3, 0.3, -0.7], tone: 'slow', d: '雲を見ていたら夕方になっていた。それでいい。', anim: 'idle', ex: 'sleepy' },
  { id: 'jikkyo', n: '熱血実況者', c: [0.7, 0.5, 0.9, -0.3, 0.1], tone: 'energetic', d: '目玉焼きが焼けるだけで実況が始まる。', anim: 'happy', ex: 'laugh' },
  { id: 'tabibito', n: '気まぐれ旅人', c: [0.2, 0.1, 0.1, 0.6, -0.9], tone: 'casual', d: '散歩のつもりがとなり町。帰り道はだいたい忘れる。', anim: 'wave', ex: 'wink' },
  { id: 'shokunin', n: 'クールな職人', c: [-0.1, -0.6, -0.7, -0.6, 0.8], tone: 'dry', d: '口数は少ないが、仕上がりで語る。ネジの向きにうるさい。', anim: 'nod', ex: 'neutral' },
  { id: 'osekkai', n: 'おせっかい名人', c: [0.3, 0.9, 0.5, -0.5, 0.4], tone: 'gentle', d: 'たのまれる前に動いている。飴をつねに持っている。', anim: 'wave', ex: 'smile' },
  { id: 'hitori', n: 'ひとり遊びの達人', c: [-0.3, -0.9, 0.2, 0.5, 0.1], tone: 'casual', d: 'ひとりしりとりで朝まで戦える。負けたことはない。', anim: 'think', ex: 'smug' },
  { id: 'roman', n: '妄想ロマンチスト', c: [-0.5, 0.1, 0.8, 0.9, -0.2], tone: 'dreamy', d: '目が合っただけで結婚式の席順まで考える。', anim: 'idle', ex: 'shy' },
  { id: 'kaikei', n: '現実派の会計係', c: [0.5, -0.2, -0.8, -0.9, 0.5], tone: 'polite', d: '夢の話にも見積もりを出す。レシートは捨てない。', anim: 'nod', ex: 'neutral' },
  { id: 'denpa', n: 'ふしぎ電波塔', c: [-0.7, 0.5, -0.5, 0.9, 0.2], tone: 'odd', d: 'どこかと交信している。たまに天気を当てる。', anim: 'idle', ex: 'surprised' },
  { id: 'tereya', n: 'まじめな照れ屋', c: [-0.5, -0.4, 0.5, -0.4, 0.7], tone: 'polite', d: 'ほめられると壁のほうを向く。お礼状は三度書きなおす。', anim: 'bow', ex: 'shy' },
  { id: 'omatsuri', n: 'お祭り隊長', c: [0.9, 0.9, 0.3, 0.5, -0.8], tone: 'energetic', d: '理由がなくても祝う。きのうは「火曜日おめでとう会」だった。', anim: 'dance', ex: 'laugh' },
];

export function classify(p) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < TYPES.length; i++) {
    const c = TYPES[i].c;
    let d = 0;
    for (let k = 0; k < 5; k++) d += (p[k] - c[k]) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return TYPES[best];
}
