// The island calendar: yearly gatherings, weekly habits and small one-day happenings.
// Everything is decided by the date alone, so the same day always looks the same.
import { hashStr, makeRng } from '../core/rng.js';

// from/to are [month, day] (inclusive). place = where people gather. hours = [from, to) when it is "on".
// gift: what the caretaker gets for joining ({ money } or { food, n }).
export const YEARLY = [
  { id: 'hatsuasa', n: 'はつあさ会', from: [1, 1], to: [1, 3], place: 'plaza', ic: 'sun', hours: [6, 20], gift: { food: 'mikan', n: 3 }, decor: 'flags',
    d: 'あたらしい年のさいしょの朝を、ひろばでぼんやりむかえる会。とくに何もしないのが、でんとう。' },
  { id: 'amaimono', n: 'あまいもの交換会', from: [2, 13], to: [2, 14], place: 'cafe', ic: 'gift', hours: [9, 21], gift: { food: 'choco', n: 2 }, decor: 'flags',
    d: 'あまいものを だれかにわたし、だれかからもらう日。けっきょく 自分で食べるぶんが いちばん多い。' },
  { id: 'hanami', n: 'はなみ びより', from: [3, 26], to: [4, 6], place: 'park', ic: 'island', hours: [9, 20], gift: { food: 'dango', n: 3 }, decor: 'lanterns',
    d: 'こうえんの木が ももいろになる十日間。花を見る人、だんごを見る人、人を見る人。' },
  { id: 'hirune', n: 'ひるね大会', from: [5, 3], to: [5, 5], place: 'park', ic: 'zzz', hours: [10, 17], gift: { money: 300 }, decor: 'flags',
    d: 'いちばん きもちよさそうに ねた人が ゆうしょう。しんさいんも ねてしまうので、毎年けっかは不明。' },
  { id: 'amefuri', n: 'あめふり合唱会', from: [6, 12], to: [6, 16], place: 'plaza', ic: 'bubble', hours: [10, 19], gift: { food: 'greentea', n: 2 }, decor: 'flags',
    d: 'つゆのあいだ、ひろばで あまおとに あわせて歌う会。カエルのほうが うまい、という声もある。' },
  { id: 'hoshi', n: 'ほしまつり', from: [7, 6], to: [7, 7], place: 'plaza', ic: 'star', hours: [15, 24], gift: { money: 400 }, decor: 'wishes',
    d: 'ねがいごとを 紙に書いて つるす夜。「やせたい」と「おかわりしたい」が ならんで ゆれている。' },
  { id: 'natsu', n: 'てのひら夏まつり', from: [8, 11], to: [8, 15], place: 'plaza', ic: 'star', hours: [15, 24], gift: { food: 'kakigori', n: 2 }, decor: 'lanterns',
    d: 'ちょうちんの下で みんなが おどる五日間。ふりつけは だれも知らないので、全員ちがう。' },
  { id: 'tsukimi', n: 'おつきみ会', from: [9, 20], to: [9, 23], place: 'park', ic: 'moon', hours: [16, 24], gift: { food: 'dango', n: 3 }, decor: 'lanterns',
    d: '月を見ながら だんごを食べる会。くもりの日は だんごだけを見る。' },
  { id: 'obake', n: 'おばけの夜', from: [10, 30], to: [10, 31], place: 'plaza', ic: 'moon', hours: [15, 24], gift: { food: 'donut', n: 2 }, decor: 'lanterns',
    d: 'みんなで おばけのふりをする夜。ほんものが まざっていても、たぶん だれも気づかない。' },
  { id: 'yakiimo', n: 'やきいも集会', from: [11, 20], to: [11, 23], place: 'park', ic: 'food', hours: [10, 19], gift: { food: 'yakiimo', n: 3 }, decor: 'flags',
    d: 'おちばを あつめて いもをやく。やけるまでの 四十分、全員が たき火を じっと見ている。' },
  { id: 'akari', n: 'ふゆのあかり祭', from: [12, 23], to: [12, 25], place: 'plaza', ic: 'star', hours: [15, 24], gift: { food: 'shortcake', n: 2 }, decor: 'lanterns',
    d: 'ひろばに あかりを ともす三日間。さむいので、みんな いつもより ちかくに立つ。' },
  { id: 'toshikoshi', n: 'としこし そば会', from: [12, 31], to: [12, 31], place: 'cafe', ic: 'food', hours: [15, 24], gift: { food: 'soba', n: 2 }, decor: 'lanterns',
    d: '一年のおわりに そばをすする会。「ことしも とくに何もなかったね」が きまり文句。' },
];

// every week / month
export const REGULAR = [
  { id: 'ichi', n: 'どようの ひろば市', dow: 6, place: 'plaza', ic: 'shop', hours: [9, 18], gift: { money: 200 }, decor: 'flags',
    d: 'まいしゅう土曜の ちいさな市。売っているのは「いらないけど すてられないもの」。' },
  { id: 'kaigi', n: 'てのひら荘 ぜんいん会議', dom: 15, place: 'plaza', ic: 'people', hours: [10, 18], gift: { money: 250 }, decor: 'flags',
    d: '月にいちどの 住人会議。きょうの ぎだいは「ろうかは 走っていいか」。けつろんは 来月に もちこし。' },
];

// small things that just happen on some days (about one day in three)
export const SMALL = [
  { id: 'ryusei', n: 'ながれ星の夜', place: 'park', ic: 'star', hours: [18, 24], gift: { money: 150 }, d: 'こんやは 星が よくおちるらしい。ねがいごとは 三回、かまずに 言うこと。' },
  { id: 'neko', n: 'まよいネコ そうどう', place: 'plaza', ic: 'search', hours: [9, 19], gift: { money: 150 }, d: 'ひろばに 見たことのないネコが すわっている。だれが名前をつけるかで もめている。' },
  { id: 'pan', n: 'いどうパン屋が 来た', place: 'plaza', ic: 'food', hours: [9, 17], gift: { food: 'toast', n: 3 }, d: 'ふねで パン屋がやってきた。やきたての においだけで、ひろばに 行列ができている。' },
  { id: 'niji', n: 'にじが 出た', place: 'park', ic: 'sun', hours: [8, 18], gift: { money: 120 }, d: '島のうえに 大きなにじ。「あれの ねもとは うちの部屋」と 言いはる住人が 三人いる。' },
  { id: 'kiri', n: 'きりの朝', place: 'park', ic: 'bubble', hours: [5, 11], gift: { money: 120 }, d: 'けさは 島ぜんたいが まっ白。自分の手も見えないので、あいさつは 声だけで。' },
  { id: 'awa', n: 'しゃぼん玉の日', place: 'park', ic: 'bubble', hours: [10, 18], gift: { money: 120 }, d: 'だれかが ふきはじめて、気づけば全員が ふいている。島が あわだらけ。' },
  { id: 'teiden', n: 'ろうそくの夜', place: 'cafe', ic: 'moon', hours: [17, 24], gift: { food: 'coffee', n: 2 }, d: 'こんやは わざと 電気を消す日。カフェは ろうそくだけ。みんな 声が ちいさくなる。' },
  { id: 'oto', n: 'なぞの音 ちょうさ', place: 'plaza', ic: 'search', hours: [9, 20], gift: { money: 180 }, d: 'けさから 島のどこかで「ぽん」と 音がする。ちょうさ隊が けっせいされた（全員 すぐ あきた）。' },
  { id: 'kumo', n: 'へんな雲 かんさつ会', place: 'park', ic: 'island', hours: [9, 17], gift: { money: 120 }, d: 'きょうの雲は かたちが へん。「くつした」派と「たいやき」派に 島が われている。' },
  { id: 'taiso', n: 'あさの たいそう会', place: 'plaza', ic: 'walk', hours: [5, 10], gift: { food: 'milk', n: 2 }, d: 'ひろばで あさの たいそう。じゅんばんを おぼえている人が いないので、まいかい そうさく。' },
  { id: 'uta', n: 'のどじまん', place: 'plaza', ic: 'bubble', hours: [12, 20], gift: { money: 180 }, d: 'ステージで うたいたい人が うたう日。きいている人より うたう人のほうが 多い。' },
  { id: 'ochiba', n: 'ひろいもの大会', place: 'park', ic: 'search', hours: [9, 17], gift: { money: 150 }, d: 'こうえんで いちばん いいものを ひろった人が かち。きょねんの ゆうしょうは「いい感じの えだ」。' },
];
export const EVENTS = [...YEARLY, ...REGULAR, ...SMALL];
export const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

const md = (d) => (d.getMonth() + 1) * 100 + d.getDate();
// What is on today? (null on quiet days)
export function eventOn(date = new Date()) {
  const k = md(date);
  for (const e of YEARLY) if (k >= e.from[0] * 100 + e.from[1] && k <= e.to[0] * 100 + e.to[1]) return e;
  for (const e of REGULAR) if ((e.dom && date.getDate() === e.dom) || (e.dow != null && date.getDay() === e.dow)) return e;
  const g = makeRng(hashStr('small|' + date.getFullYear() + '|' + k));
  if (g.next() < 0.36) return SMALL[g.int(0, SMALL.length - 1)];
  return null;
}
export function eventActive(e, date = new Date()) { if (!e) return false; const h = date.getHours(); return h >= e.hours[0] && h < e.hours[1]; }
// next few events after today (for the notice board)
export function upcomingEvents(date = new Date(), n = 3, days = 60) {
  const out = [], seen = new Set();
  const today = eventOn(date); if (today) seen.add(today.id);
  for (let i = 1; i <= days && out.length < n; i++) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + i);
    const e = eventOn(d);
    if (e && !seen.has(e.id) && !SMALL.includes(e)) { seen.add(e.id); out.push({ e, date: d, in: i }); }
  }
  return out;
}
export const isBirthday = (r, date = new Date()) => !!r && r.bday[0] === date.getMonth() + 1 && r.bday[1] === date.getDate();
