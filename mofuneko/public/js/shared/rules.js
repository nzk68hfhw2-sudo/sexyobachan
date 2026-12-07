// Rules shared by the app (browser) and the server (Cloudflare Worker).
// No DOM or browser-only APIs in this file.

export const STAT_KEYS = ['hunger', 'mood', 'energy', 'fluff'];
export const STAT_MIN = 5;   // never reaches 0: the cat never dies or leaves
export const STAT_MAX = 100;

// Decrease per hour (awake)
const BASE_RATE = { hunger: 5.5, mood: 4.0, energy: 3.2, fluff: 2.0 };

export const PERSONALITIES = {
  amae:    { id: 'amae',    name: 'あまえんぼ', desc: 'いつもそばにいたい。さみしがりや。', mul: { mood: 1.25 }, pitch: 1.12 },
  tsun:    { id: 'tsun',    name: 'ツンデレ',   desc: 'そっけないけど、ほんとは大すき。', mul: { mood: 0.9 }, pitch: 0.98 },
  nonbiri: { id: 'nonbiri', name: 'のんびり',   desc: 'マイペースでおっとり。よく寝る。', mul: { energy: 0.75, hunger: 0.9 }, pitch: 0.9 },
  yancha:  { id: 'yancha',  name: 'やんちゃ',   desc: 'げんきいっぱい。あそぶのが大すき。', mul: { energy: 1.25, mood: 1.1 }, pitch: 1.18 },
  kuishin: { id: 'kuishin', name: 'くいしんぼ', desc: 'ごはんのことで頭がいっぱい。', mul: { hunger: 1.3 }, pitch: 1.0 },
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function rateOf(key, personality, sleeping) {
  let r = BASE_RATE[key];
  const m = PERSONALITIES[personality]?.mul?.[key];
  if (m) r *= m;
  if (sleeping) {
    if (key === 'hunger') r *= 0.5;
    if (key === 'mood') r = 0;
    if (key === 'fluff') r *= 0.5;
    if (key === 'energy') r = -30; // recovers while sleeping
  }
  return r;
}

/**
 * Advance stats by elapsed time. Returns { stats, sleeping, wokeAt }.
 * A sleeping cat wakes up by itself when energy is full.
 */
export function advanceStats(stats, fromMs, toMs, { personality, sleeping }) {
  const out = { ...stats };
  let hours = Math.max(0, (toMs - fromMs) / 3600000);
  let wokeAt = null;
  if (sleeping && hours > 0) {
    const need = (STAT_MAX - out.energy) / 30;
    const h = Math.min(hours, need);
    for (const k of STAT_KEYS) out[k] = clamp(out[k] - rateOf(k, personality, true) * h, STAT_MIN, STAT_MAX);
    hours -= h;
    if (hours > 0 || out.energy >= STAT_MAX) {
      sleeping = false;
      wokeAt = fromMs + h * 3600000;
    }
  }
  if (!sleeping && hours > 0) {
    for (const k of STAT_KEYS) out[k] = clamp(out[k] - rateOf(k, personality, false) * hours, STAT_MIN, STAT_MAX);
  }
  return { stats: out, sleeping, wokeAt };
}

// ---- なかよし Lv ----
export const xpToNext = (lv) => 30 + (lv - 1) * 12;
export function levelInfo(xp) {
  let lv = 1, rest = Math.floor(xp);
  while (lv < 99 && rest >= xpToNext(lv)) { rest -= xpToNext(lv); lv++; }
  return { level: lv, cur: rest, need: xpToNext(lv) };
}
export const STAGES = [
  { id: 0, name: 'こねこ', from: 1 },
  { id: 1, name: 'わかねこ', from: 5 },
  { id: 2, name: 'おとなねこ', from: 10 },
  { id: 3, name: 'もふもふマスター', from: 20 },
];
export function stageOf(level) {
  let s = 0;
  for (const st of STAGES) if (level >= st.from) s = st.id;
  return s;
}

// ---- Notifications (cat lines) ----
export const NOTIF_TYPES = {
  hungry:  { label: 'おなかがへったとき' },
  walk:    { label: 'おさんぽから帰ってきたとき' },
  lonely:  { label: 'しばらく会えなくてさみしいとき' },
  morning: { label: '朝のあいさつ' },
};

const LINES = {
  hungry: {
    amae: ['おなかすいたにゃ…いっしょにごはんたべたいな♡', 'ぐぅ〜…ごはんまだかにゃ？まってるにゃ'],
    tsun: ['べ、べつにおなかすいてないけど…ごはん、よういしてもいいよ', 'ちょっと！ごはんのじかん、わすれてない？'],
    nonbiri: ['ふわぁ…おなか、すいてきたかも〜…', 'ごはん…ゆっくりでいいから、ちょうだいにゃ〜'],
    yancha: ['おなかペコペコ！はやくはやく〜！', 'ごはん！ごはん！ごはんのじかんだにゃ！'],
    kuishin: ['おなかすいたおなかすいたおなかすいた〜！', 'いまならおさかな3びきたべられるにゃ…じゅるり'],
  },
  walk: {
    amae: ['ただいま〜！おみやげひろってきたよ、はやくきて♡', 'かえってきたにゃ！あいたかったにゃ〜'],
    tsun: ['…かえってきてあげたわよ。おみやげ、あるけど？', 'ただいま。べつにさみしくなかったからね'],
    nonbiri: ['ただいま〜…いいおさんぽだったにゃ〜', 'のんびりかえってきたにゃ。おみやげあるよ〜'],
    yancha: ['ただいまっ！すごいのみつけたにゃ！みてみて！', 'おさんぽたのしかった〜！おみやげあるにゃ！'],
    kuishin: ['ただいま〜！おさんぽしたらおなかすいたにゃ', 'おみやげひろったにゃ！…たべものじゃないけど'],
  },
  lonely: {
    amae: ['さみしいにゃ…はやくあいにきてほしいな', 'ずっとまってるにゃ…なでなでしてほしいにゃ'],
    tsun: ['…ぜんぜんさみしくなんかないけど。ちょっとだけ、かおみせて', 'もう！どこいってたの！…まってたわけじゃないからね'],
    nonbiri: ['まどのそと、ずっとながめてたにゃ〜…あいたいな', 'ねてたけど…そろそろあいたいにゃ〜'],
    yancha: ['ひまだにゃ〜！あそぼうよ〜！', 'おもちゃがころがってるにゃ…いっしょにあそびたいにゃ！'],
    kuishin: ['おやつのじかん、すぎちゃったにゃ…あいにきて〜', 'ごはんと、きみがたりないにゃ'],
  },
  morning: {
    amae: ['おはよう♡ きょうもいっぱいなでてね', 'おはようにゃ！きょうもいちにち、いっしょだにゃ♡'],
    tsun: ['…おはよ。きょうもちゃんとかおみせなさいよね', 'おはよう。べつにまってたわけじゃないけど'],
    nonbiri: ['おはよ〜…まだねむいにゃ〜…', 'ふわぁ…おはようにゃ。きょうもゆっくりいこうにゃ'],
    yancha: ['おはよう！きょうはなにしてあそぶ？', 'あさだにゃ！げんきいっぱいだにゃ！'],
    kuishin: ['おはよう！あさごはんのじかんだにゃ！', 'おはようにゃ…ゆめでおさかなたべてたにゃ'],
  },
};

export function notifMessage(type, cat, seed = Math.random()) {
  const p = PERSONALITIES[cat?.personality] ? cat.personality : 'amae';
  const arr = LINES[type]?.[p] || LINES.morning.amae;
  const body = arr[Math.floor(seed * arr.length) % arr.length];
  const name = (cat?.name || 'ねこ').slice(0, 12);
  return { title: `🐾 ${name}`, body };
}

// Local date helpers that work with an IANA time zone (server) or local time (browser)
export function localParts(ms, tz) {
  const d = new Date(ms);
  if (!tz) return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), min: d.getMinutes() };
  try {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
    const o = {};
    for (const p of f.formatToParts(d)) o[p.type] = p.value;
    return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, min: +o.minute };
  } catch {
    return localParts(ms, null);
  }
}
export function dayKeyOf(ms, tz) {
  const p = localParts(ms, tz);
  return `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
}
