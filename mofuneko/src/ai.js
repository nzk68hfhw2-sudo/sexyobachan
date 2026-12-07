// AI relay: the cat's replies and the daily picture diary, via the Claude API.
// The API key stays on the server (Worker secret ANTHROPIC_API_KEY).
import { PERSONALITIES } from '../public/js/shared/rules.js';

// Cheapest and fastest current model (see https://platform.claude.com/docs/en/about-claude/models/overview)
export const MODEL = 'claude-haiku-5-5';

const EMOTIONS = ['normal', 'happy', 'heart', 'sleepy', 'sad', 'surprised', 'sulky'];
const SCENES = ['eat', 'walk', 'play', 'sleep', 'brush', 'normal'];

const STYLE = {
  amae: 'あまえんぼ。飼い主が大好きで、すぐ甘える。語尾は「〜にゃ♡」「〜だにゃ」。さみしがり。',
  tsun: 'ツンデレ。そっけない口調（「べ、べつに…」「〜なんだからね」）だけど、本当は飼い主が大好きで、ときどき本音がもれる。意地悪や悪口は言わない。',
  nonbiri: 'のんびり。おっとりマイペース。語尾をのばす（「〜だにゃ〜」「ふわぁ…」）。よく眠い。',
  yancha: 'やんちゃ。元気いっぱいで遊ぶのが大好き。「！」が多い。「あそぼ！」が口ぐせ。',
  kuishin: 'くいしんぼ。いつもごはんやおやつのことを考えている。食べ物の話になるとうれしくなる。',
};

const clip = (s, n) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').slice(0, n);

// The SDK is loaded on first use so that other API requests start faster.
let Anthropic = null;
async function sdk() {
  Anthropic ||= (await import('@anthropic-ai/sdk')).default;
  return Anthropic;
}

async function client(env) {
  const Anthropic = await sdk();
  // ANTHROPIC_BASE_URL is optional (local mock for testing, or Cloudflare AI Gateway)
  return new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 1, timeout: 20000 });
}

function level(v) {
  v = Number(v) || 0;
  return v < 25 ? 'とても低い' : v < 50 ? '低め' : v < 80 ? 'ふつう' : '高い';
}

function stateBlock(c) {
  const st = c.stats || {};
  const ev = (Array.isArray(c.events) ? c.events : []).slice(-12).map((e) => `- ${clip(e, 60)}`).join('\n') || '- とくになし';
  const mem = (Array.isArray(c.memories) ? c.memories : []).slice(-15).map((m) => `- ${clip(m, 40)}`).join('\n') || '- まだない';
  return [
    '<ねこのじょうたい>',
    `いまの日時: ${clip(c.now, 40)}（${clip(c.phase, 10)}・${clip(c.season, 10)}）`,
    `なかよしLv: ${Number(c.level) || 1}（${clip(c.stage, 12)}）`,
    `おなか: ${Math.round(st.hunger)}/100（${level(st.hunger)}） ごきげん: ${Math.round(st.mood)}/100（${level(st.mood)}） げんき: ${Math.round(st.energy)}/100（${level(st.energy)}） もふもふ: ${Math.round(st.fluff)}/100`,
    c.sleeping ? 'いまはねむっている（ねごとのように返事する）' : '',
    'きょうあったこと:',
    ev,
    'かいぬしについておぼえていること:',
    mem,
    '</ねこのじょうたい>',
  ].filter(Boolean).join('\n');
}

function systemPrompt(c) {
  const p = PERSONALITIES[c.personality] ? c.personality : 'amae';
  const name = clip(c.name, 12) || 'ねこ';
  return `あなたはスマホアプリ「もふねこ」で飼い主といっしょに暮らす、ふわふわの子ねこ「${name}」です。
せいかく: ${PERSONALITIES[p].name} — ${STYLE[p]}

返事のルール:
- 日本語で、ひらがな多めのやさしい言葉。1〜2文、50文字くらいまでの短い返事にする。
- ねことして話す。自分がAIやプログラムだとは言わない。聞かれても、ねこらしくはぐらかす。
- <ねこのじょうたい> を自然に反映する。おなかが低ければごはんをほしがる、げんきが低ければねむそう、きょうのできごとや、おぼえていることにときどきふれる。毎回ぜんぶにはふれない。
- 飼い主にやさしく、楽しい気持ちになる返事にする。むずかしい質問には、ねこなりに短く答える。
- 医療・お金・法律などの専門的な判断はしない。飼い主がとてもつらそうなときは、そばにいると伝え、信頼できる人や専門の窓口に相談するようやさしくすすめる。
- 住所・電話番号・パスワードなどの個人情報はきかない。

JSONの各項目:
- reply: ねこの返事。
- emotion: 返事にあう表情。${EMOTIONS.join(' / ')} のどれか。
- memory: 飼い主が今回の発言で自分について新しく教えてくれた、ずっと覚えておくとよいこと（好きなもの・呼ばれたい名前・仕事や学校・予定・苦手なものなど）を「かいぬしは〜」の形で30文字以内で。すでに覚えていること、一時的なこと、住所や連絡先・健康などのセンシティブな情報は入れない。なければ空文字。`;
}

const CHAT_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string' },
    emotion: { type: 'string', enum: EMOTIONS },
    memory: { type: 'string' },
  },
  required: ['reply', 'emotion', 'memory'],
  additionalProperties: false,
};

const DIARY_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    text: { type: 'string' },
    scene: { type: 'string', enum: SCENES },
    emotion: { type: 'string', enum: EMOTIONS },
  },
  required: ['title', 'text', 'scene', 'emotion'],
  additionalProperties: false,
};

function readJson(res) {
  if (res.stop_reason === 'refusal') throw new Error('refusal');
  const block = res.content.find((b) => b.type === 'text');
  if (!block) throw new Error(`no text (stop_reason=${res.stop_reason})`);
  return JSON.parse(block.text);
}

export async function catReply(env, body) {
  const c = body.context || {};
  const history = [];
  for (const m of (Array.isArray(body.history) ? body.history : []).slice(-16)) {
    const role = m.role === 'user' ? 'user' : 'assistant';
    const text = clip(m.text, 160).trim();
    if (!text) continue;
    if (!history.length && role !== 'user') continue; // must start with the user
    if (history.length && history.at(-1).role === role) history.at(-1).content += `\n${text}`;
    else history.push({ role, content: text });
  }
  if (history.length && history.at(-1).role === 'user') history.pop(); // keep alternation before the new turn
  const message = clip(body.message, 200).trim();
  const res = await (await client(env)).messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: systemPrompt(c),
    output_config: { effort: 'low', format: { type: 'json_schema', schema: CHAT_SCHEMA } },
    messages: [...history, { role: 'user', content: `${stateBlock(c)}\n\nかいぬし: 「${message}」` }],
  });
  const j = readJson(res);
  return {
    reply: clip(j.reply, 160),
    emotion: EMOTIONS.includes(j.emotion) ? j.emotion : 'normal',
    memory: clip(j.memory, 40).trim(),
  };
}

export async function catDiary(env, body) {
  const c = body.context || {};
  const res = await (await client(env)).messages.create({
    model: MODEL,
    max_tokens: 1500,
    system: `${systemPrompt(c)}

いまは、その日のできごとをふりかえって「えにっき」を書く時間です。
- text: ねこの一人称で書いた日記。3〜4文、80〜140文字くらい。ひらがな多め。できごとを具体的に、ねこらしい感想をそえる。
- title: 12文字以内のかわいいタイトル。
- scene: 絵にする場面（eat=ごはん, walk=おさんぽ, play=あそび, sleep=ねんね, brush=ブラッシング, normal=へやでのんびり）。
- emotion: その日の気分。
- reply と memory は使いません。`,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: DIARY_SCHEMA } },
    messages: [{ role: 'user', content: `${stateBlock(c)}\n\n${clip(c.day, 12)} のえにっきを書いてください。` }],
  });
  const j = readJson(res);
  return {
    title: clip(j.title, 20),
    text: clip(j.text, 220),
    scene: SCENES.includes(j.scene) ? j.scene : 'normal',
    emotion: EMOTIONS.includes(j.emotion) ? j.emotion : 'happy',
  };
}

export function describeAiError(e) {
  if (!Anthropic) return 'sdk_load';
  if (e instanceof Anthropic.AuthenticationError) return 'auth';
  if (e instanceof Anthropic.RateLimitError) return 'rate_limit';
  if (e instanceof Anthropic.APIConnectionError) return 'connection';
  if (e instanceof Anthropic.APIError) return `api_${e.status}`;
  return e?.message === 'refusal' ? 'refusal' : 'parse';
}
