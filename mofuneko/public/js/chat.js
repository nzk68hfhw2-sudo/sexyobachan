// おはなし (AI chat), おぼえたこと (memories) and えにっき (picture diary).
import { $, h, openSheet, modal, toast } from './ui.js';
import { sfx } from './audio.js';
import { localReply, localDiary } from './lines.js';
import { STAGES, stageOf, levelInfo, dayKeyOf } from './shared/rules.js';
import { FUR_COLORS, SEASON_NAME } from './data.js';
import { seasonOf, phaseOf } from './room.js';
import { rng, shade, heartPath, starPath } from './catdraw.js';

const PHASE_NAME = { dawn: 'あさ', day: 'ひる', evening: 'ゆうがた', night: 'よる' };
const MAX_CHAT = 60, MAX_MEM = 30, MAX_DIARY = 90;
const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return 'Asia/Tokyo'; } };

let app = null;
let config = null;          // { ai, chatLimit, chatLeft, vapidPublicKey }
let sending = false;
let limitNoticeShown = false;

export async function loadConfig(force = false) {
  if (config && !force) return config;
  try {
    const r = await fetch(`/api/config?id=${app.s.id}&tz=${encodeURIComponent(tz())}`, { cache: 'no-store' });
    if (r.ok) config = await r.json();
  } catch {}
  return config;
}

function context(extra = {}) {
  const s = app.s;
  const d = new Date();
  const lv = levelInfo(s.xp).level;
  return {
    name: s.cat.name,
    personality: s.cat.personality,
    now: d.toLocaleString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' }),
    phase: PHASE_NAME[phaseOf(d)],
    season: SEASON_NAME[seasonOf(d)],
    level: lv,
    stage: STAGES[stageOf(lv)].name,
    stats: s.stats,
    sleeping: !!s.sleeping,
    events: (s.todayLog || []).map((e) => e.text),
    memories: (s.memories || []).map((m) => m.text),
    ...extra,
  };
}

async function post(path, payload, ms = 18000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: app.s.id, tz: tz(), ...payload }),
      signal: ctl.signal,
    });
    if (!r.ok) return { fallback: true, reason: `http_${r.status}` };
    return await r.json();
  } catch {
    return { fallback: true, reason: 'offline' };
  } finally {
    clearTimeout(t);
  }
}

// ---------------- chat panel ----------------
function msgEl(m) {
  return h('div', { class: `msg ${m.role}` }, m.text);
}
function renderLog() {
  const log = $('#chatLog');
  const s = app.s;
  const items = (s.chat || []).slice(-40);
  if (!items.length) {
    log.replaceChildren(h('div', { class: 'msg sys' }, `${s.cat.name}に、なんでもはなしかけてみてね`));
  } else {
    log.replaceChildren(...items.map(msgEl));
  }
  scrollDown();
}
function scrollDown() {
  const log = $('#chatLog');
  requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
}
function append(m) {
  const log = $('#chatLog');
  log.querySelector('.msg.sys:only-child')?.remove();
  const el = msgEl(m);
  log.append(el);
  scrollDown();
  return el;
}
function pushChat(role, text) {
  const s = app.s;
  s.chat ||= [];
  s.chat.push({ role, text, at: Date.now() });
  if (s.chat.length > MAX_CHAT) s.chat.splice(0, s.chat.length - MAX_CHAT);
}
function refreshMeta() {
  const el = $('#chatMeta');
  if (!config) { el.textContent = navigator.onLine ? '' : 'オフライン：かんたんなおへんじモード'; return; }
  if (!config.ai) el.textContent = 'かんたんなおへんじモード';
  else if (config.chatLeft <= 0) el.textContent = 'きょうのAIおしゃべりはおしまい（あしたまた！）';
  else el.textContent = `きょうのAIおしゃべり のこり${config.chatLeft}回`;
}

function rememberFact(text) {
  const s = app.s;
  const t = String(text || '').trim();
  if (!t || t.length < 3) return;
  s.memories ||= [];
  const norm = (x) => x.replace(/[\s。、！!？?「」]/g, '');
  const n = norm(t);
  if (s.memories.some((m) => { const o = norm(m.text); return o === n || o.includes(n) || n.includes(o); })) return;
  s.memories.push({ text: t, at: Date.now() });
  if (s.memories.length > MAX_MEM) s.memories.splice(0, s.memories.length - MAX_MEM);
  setTimeout(() => toast(`💭 おぼえた：「${t}」`, 2800), 1200);
}

async function send(text) {
  const s = app.s;
  if (sending) return;
  sending = true;
  $('#chatSend').disabled = true;
  sfx.pop();
  const history = (s.chat || []).slice(-12).map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', text: m.text }));
  pushChat('user', text);
  append({ role: 'user', text });
  const typing = append({ role: 'cat typing', text: s.sleeping ? 'むにゃ…' : '…' });
  app.scene?.setOverride(s.sleeping ? 'sleeping' : 'normal', 1500);

  let res = null;
  if (navigator.onLine && (!config || (config.ai && config.chatLeft > 0))) {
    res = await post('/api/chat', { message: text, history, context: context() });
  }
  let reply, emotion, sourceAI = false;
  if (res && !res.fallback && res.reply) {
    reply = res.reply; emotion = res.emotion; sourceAI = true;
    if (res.memory) rememberFact(res.memory);
  } else {
    const local = localReply(text, { personality: s.cat.personality, name: s.cat.name, stats: s.stats });
    reply = s.sleeping ? `むにゃ…${local.reply.replace(/[♡！!]/g, '')}…すぅ` : local.reply;
    emotion = local.emotion;
    await new Promise((r) => setTimeout(r, 500 + Math.random() * 500));
    if (res?.reason === 'limit' && !limitNoticeShown) {
      limitNoticeShown = true;
      append({ role: 'sys', text: 'きょうはたくさんおはなししたから、ここからはかんたんなおへんじになるよ' });
    }
  }
  if (config && typeof res?.remaining === 'number') config.chatLeft = res.remaining;
  else if (config && sourceAI) config.chatLeft = Math.max(0, config.chatLeft - 1);
  if (res?.reason === 'not_configured' && config) config.ai = false;

  typing.remove();
  pushChat('cat', reply);
  append({ role: 'cat', text: reply });
  if (s.sleeping) app.say(reply, null, 3200);
  else app.say(reply, emotion === 'normal' ? null : emotion, Math.max(2600, reply.length * 140));
  if (!s.sleeping) app.meow(emotion === 'sad' ? 'sad' : 'short');

  // rewards: chatting makes the cat a little happier; xp only for the first few per day
  s.daily ||= {};
  s.daily.chats = (s.daily.chats || 0) + 1;
  app.change({ mood: 2 });
  if (s.daily.chats <= 10) app.gainXP(2);
  app.log('いっしょにおしゃべりした');
  app.bumpM('chat');
  refreshMeta();
  sending = false;
  $('#chatSend').disabled = false;
}

export const Chat = {
  init(a) {
    app = a;
    $('#chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#chatInput');
      const text = input.value.trim().slice(0, 120);
      if (!text) return;
      input.value = '';
      send(text);
    });
    $('#chatInput').addEventListener('focus', () => setTimeout(scrollDown, 300));
    loadConfig().then(refreshMeta);
    // write yesterday's diary quietly in the background
    setTimeout(() => autoDiary().catch(() => {}), 6000);
  },
  open(a) {
    app = a;
    renderLog();
    refreshMeta();
    loadConfig(true).then(refreshMeta);
  },
  openMemories: (a) => openMemories(a),
  openDiary: (a) => openDiary(a),
  loadConfig,
};

// ---------------- memories ----------------
function openMemories(a) {
  app = a;
  const s = app.s;
  let sheet;
  const render = () => {
    const mem = s.memories || [];
    return h('div', {},
      h('p', { class: 'note' }, `${s.cat.name}がおはなしのなかでおぼえた、あなたのことです。けすと、もうはなしにでてこなくなります。`),
      mem.length
        ? h('div', { class: 'list' }, [...mem].reverse().map((m) => h('div', { class: 'row' },
          h('div', { class: 'ico' }, '💭'),
          h('div', { class: 'main' }, h('div', { class: 'ttl', style: { fontSize: '14px' } }, m.text), h('div', { class: 'desc' }, new Date(m.at).toLocaleDateString('ja-JP'))),
          h('button', { class: 'btn small white', 'aria-label': 'けす', onclick: () => {
            sfx.tap();
            s.memories = s.memories.filter((x) => x !== m);
            app.afterChange();
            sheet.set(render());
          } }, 'けす'))))
        : h('div', { class: 'empty', style: { textAlign: 'center', padding: '30px 0' } }, h('div', { style: { fontSize: '40px' } }, '🫧'), h('p', { class: 'note' }, 'まだなにもおぼえていないよ。おはなしで、すきなものなどをおしえてあげてね')),
      mem.length ? h('div', { style: { marginTop: '14px' } }, h('button', { class: 'btn block white', onclick: async () => {
        const r = await modal({ title: 'ぜんぶけす？', body: 'おぼえたことをすべてわすれます。', buttons: [{ label: 'けす', value: 'yes' }, { label: 'やめる', cls: 'white', value: 'no' }] });
        if (r !== 'yes') return;
        s.memories = [];
        app.afterChange();
        sheet.set(render());
      } }, 'ぜんぶけす')) : null);
  };
  sheet = openSheet('おぼえたこと', render());
}

// ---------------- diary ----------------
function entryFor(day) { return (app.s.diary || []).find((d) => d.day === day); }

async function writeDiary(day, events) {
  const s = app.s;
  const ctx = context({ day, events: events.map((e) => e.text) });
  let out = null;
  if (navigator.onLine) {
    const r = await post('/api/diary', { context: ctx }, 25000);
    if (r && !r.fallback && r.text) out = { ...r, source: 'ai' };
  }
  if (!out) out = { ...localDiary({ events, personality: s.cat.personality }), source: 'local' };
  const entry = {
    day, title: out.title, text: out.text, scene: out.scene, emotion: out.emotion, source: out.source,
    color: s.cat.color, equip: { ...s.equip }, at: Date.now(),
  };
  s.diary ||= [];
  s.diary = s.diary.filter((d) => d.day !== day);
  s.diary.push(entry);
  s.diary.sort((a, b) => (a.day < b.day ? -1 : 1));
  if (s.diary.length > MAX_DIARY) s.diary.splice(0, s.diary.length - MAX_DIARY);
  app.afterChange();
  return entry;
}

// Yesterday's diary is written automatically the next time the app is opened.
async function autoDiary() {
  const s = app.s;
  const day = s.yesterdayLogDay;
  if (!day || !s.yesterdayLog?.length || entryFor(day)) return;
  if (s.yesterdayLog.length < 2) return; // nothing much happened
  await writeDiary(day, s.yesterdayLog);
  s.flags.newDiary = true;
  toast('🖍️ きのうのえにっきができたよ（もっと → えにっき）', 3200);
}

function openDiary(a) {
  app = a;
  const s = app.s;
  const day = dayKeyOf(Date.now(), null);
  s.flags.newDiary = false;
  let sheet;
  const render = (busy = false) => {
    const entries = [...(s.diary || [])].reverse();
    const written = !!entryFor(day);
    return h('div', {},
      h('div', { style: { marginBottom: '12px' } },
        written
          ? h('p', { class: 'note', style: { textAlign: 'center' } }, 'きょうのえにっきは、もうかいたよ。またあしたね')
          : h('button', { class: 'btn block pink', disabled: busy || null, onclick: async () => {
            sfx.pop();
            sheet.set(render(true));
            await writeDiary(day, s.todayLog || []);
            app.gainXP(3);
            app.say('えにっき、かいたにゃ！みてみて', 'happy');
            sfx.sparkle();
            sheet.set(render());
          } }, busy ? `${s.cat.name}がかいてるよ…🖍️` : `🖍️ ${s.cat.name}にきょうのえにっきをかいてもらう`),
        h('p', { class: 'note', style: { textAlign: 'center', marginTop: '6px' } }, 'えにっきは1日1回。きのうのぶんは、つぎにひらいたときに自動でかくよ')),
      entries.length
        ? h('div', { class: 'list' }, entries.map(diaryCard))
        : h('div', { style: { textAlign: 'center', padding: '24px 0' } }, h('div', { style: { fontSize: '40px' } }, '📔'), h('p', { class: 'note' }, 'まだえにっきがないよ')));
  };
  sheet = openSheet('えにっき', render());
}

function diaryCard(e) {
  const cv = h('canvas', { width: 480, height: 360 });
  requestAnimationFrame(() => drawDiaryPicture(cv, e));
  const [y, m, d] = e.day.split('-').map(Number);
  const wd = '日月火水木金土'[new Date(y, m - 1, d).getDay()];
  return h('div', { class: 'diary' },
    h('div', { class: 'dday' }, `${m}がつ${d}にち（${wd}）`),
    h('div', { class: 'dttl' }, e.title || 'えにっき'),
    cv,
    h('p', {}, e.text));
}

// ---------- crayon drawing ----------
function crayonStroke(ctx, R, pts, color, w) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let pass = 0; pass < 3; pass++) {
    ctx.globalAlpha = pass === 0 ? 0.85 : 0.35;
    ctx.lineWidth = w * (pass === 0 ? 1 : 0.6);
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const jx = x + (R() - 0.5) * w * 0.7, jy = y + (R() - 0.5) * w * 0.7;
      i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy);
    });
    ctx.stroke();
  }
  ctx.restore();
}
function ellipsePts(cx, cy, rx, ry, n = 28, a0 = 0, a1 = Math.PI * 2) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return out;
}
// fill a closed polygon with crayon hatching, then outline it
function crayonShape(ctx, R, pts, fill, line, w = 4) {
  ctx.save();
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.clip();
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = fill;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.strokeStyle = fill;
  ctx.lineCap = 'round';
  for (let k = -(y1 - y0); k < x1 - x0; k += 5) {
    ctx.globalAlpha = 0.45 + R() * 0.35;
    ctx.lineWidth = 3 + R() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x0 + k + R() * 3, y1 + 2);
    ctx.lineTo(x0 + k + (y1 - y0) * 0.9 + R() * 3, y0 - 2);
    ctx.stroke();
  }
  ctx.restore();
  if (line) crayonStroke(ctx, R, [...pts, pts[0]], line, w);
}

function drawCat(ctx, R, x, y, k, e) {
  const fur = FUR_COLORS[e.color] || FUR_COLORS.shiro;
  const body = fur.pal[0];
  const line = shade(fur.pal[1], -0.35);
  const lying = e.scene === 'sleep';
  // tail
  crayonStroke(ctx, R, lying
    ? [[x + 70 * k, y + 10 * k], [x + 100 * k, y], [x + 112 * k, y - 22 * k], [x + 100 * k, y - 34 * k]]
    : [[x + 40 * k, y + 30 * k], [x + 78 * k, y + 20 * k], [x + 88 * k, y - 10 * k], [x + 76 * k, y - 36 * k]], line, 11 * k);
  crayonStroke(ctx, R, lying
    ? [[x + 70 * k, y + 10 * k], [x + 100 * k, y], [x + 112 * k, y - 22 * k], [x + 100 * k, y - 34 * k]]
    : [[x + 40 * k, y + 30 * k], [x + 78 * k, y + 20 * k], [x + 88 * k, y - 10 * k], [x + 76 * k, y - 36 * k]], body, 7 * k);
  // body
  if (lying) crayonShape(ctx, R, ellipsePts(x + 20 * k, y + 12 * k, 78 * k, 34 * k), body, line, 4 * k);
  else crayonShape(ctx, R, ellipsePts(x, y + 14 * k, 52 * k, 44 * k), body, line, 4 * k);
  // head
  const hx = lying ? x - 40 * k : x, hy = lying ? y - 2 * k : y - 44 * k;
  const hr = 46 * k;
  crayonShape(ctx, R, [[hx - hr * 0.9, hy - hr * 0.35], [hx - hr * 0.72, hy - hr * 1.15], [hx - hr * 0.28, hy - hr * 0.78]], body, line, 4 * k);
  crayonShape(ctx, R, [[hx + hr * 0.9, hy - hr * 0.35], [hx + hr * 0.72, hy - hr * 1.15], [hx + hr * 0.28, hy - hr * 0.78]], body, line, 4 * k);
  crayonShape(ctx, R, ellipsePts(hx, hy, hr, hr * 0.86), body, line, 4 * k);
  // pattern hint
  if (fur.pattern && fur.pattern !== 'solid') {
    crayonStroke(ctx, R, [[hx - 10 * k, hy - hr * 0.8], [hx - 8 * k, hy - hr * 0.55]], fur.pal[1], 5 * k);
    crayonStroke(ctx, R, [[hx + 10 * k, hy - hr * 0.8], [hx + 8 * k, hy - hr * 0.55]], fur.pal[1], 5 * k);
  }
  // cheeks
  ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#ff9fb8';
  ctx.beginPath(); ctx.ellipse(hx - hr * 0.55, hy + hr * 0.22, 9 * k, 6 * k, 0, 0, Math.PI * 2); ctx.ellipse(hx + hr * 0.55, hy + hr * 0.22, 9 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  // face
  const ink = '#4a3540';
  const ex = hr * 0.38, ey = hy - hr * 0.02;
  const emo = lying ? 'sleeping' : e.emotion;
  for (const s of [-1, 1]) {
    const cx = hx + s * ex;
    if (emo === 'sleeping' || emo === 'sleepy') crayonStroke(ctx, R, ellipsePts(cx, ey - 2 * k, 9 * k, 6 * k, 8, 0.15, Math.PI - 0.15), ink, 3.5 * k);
    else if (emo === 'happy') crayonStroke(ctx, R, ellipsePts(cx, ey + 4 * k, 9 * k, 8 * k, 8, Math.PI + 0.2, Math.PI * 2 - 0.2), ink, 3.5 * k);
    else if (emo === 'heart') { ctx.save(); ctx.fillStyle = '#ff5f8f'; ctx.beginPath(); heartPath(ctx, cx, ey, 20 * k); ctx.fill(); ctx.restore(); }
    else {
      ctx.save(); ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(cx, ey, 6 * k, 8 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + 2 * k, ey - 3 * k, 2.2 * k, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (emo === 'sad' && s === 1) { ctx.save(); ctx.fillStyle = '#8ccdf5'; ctx.beginPath(); ctx.ellipse(cx + 6 * k, ey + 14 * k, 4 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    }
  }
  // nose + mouth (ω)
  ctx.save(); ctx.fillStyle = fur.nose; ctx.beginPath(); ctx.ellipse(hx, hy + hr * 0.18, 5 * k, 3.5 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  crayonStroke(ctx, R, [[hx - 10 * k, hy + hr * 0.3], [hx - 5 * k, hy + hr * 0.38], [hx, hy + hr * 0.28], [hx + 5 * k, hy + hr * 0.38], [hx + 10 * k, hy + hr * 0.3]], ink, 2.6 * k);
  // whiskers
  for (const s of [-1, 1]) for (const dy of [-4, 4]) crayonStroke(ctx, R, [[hx + s * hr * 0.62, hy + hr * 0.24 + dy * k], [hx + s * hr * 1.1, hy + hr * 0.18 + dy * 2 * k]], '#6b5560', 2 * k);
  // simple ribbon if wearing one
  if (e.equip?.ribbon || e.equip?.neck) {
    const rx = hx + (e.equip.ribbon ? hr * 0.55 : 0), ry = e.equip.ribbon ? hy - hr * 0.75 : hy + hr * 0.85;
    crayonShape(ctx, R, [[rx, ry], [rx - 14 * k, ry - 9 * k], [rx - 14 * k, ry + 9 * k]], '#ff7aa2', '#d2557e', 2.5 * k);
    crayonShape(ctx, R, [[rx, ry], [rx + 14 * k, ry - 9 * k], [rx + 14 * k, ry + 9 * k]], '#ff7aa2', '#d2557e', 2.5 * k);
  }
  return { hx, hy, hr };
}

function drawDiaryPicture(cv, e) {
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  const seed = parseInt(e.day.replace(/-/g, ''), 10) + (e.text?.length || 0);
  const R = rng(seed);
  ctx.fillStyle = '#fffef8';
  ctx.fillRect(0, 0, W, H);
  // paper grain
  for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(160,130,110,${R() * 0.06})`; ctx.fillRect(R() * W, R() * H, 1.5, 1.5); }
  const sc = e.scene || 'normal';
  const outdoor = sc === 'walk' || sc === 'play';
  // background
  if (outdoor) {
    crayonShape(ctx, R, [[0, 0], [W, 0], [W, H * 0.62], [0, H * 0.62]], '#bfe6ff', null);
    crayonShape(ctx, R, [[0, H * 0.6], [W * 0.5, H * 0.56], [W, H * 0.6], [W, H], [0, H]], '#9fdc8f', '#6cbf64', 3);
    sun(ctx, R, W * 0.84, H * 0.16);
    cloud(ctx, R, W * 0.25, H * 0.15);
    for (let i = 0; i < 5; i++) flower(ctx, R, 30 + R() * (W - 60), H * 0.72 + R() * H * 0.22, ['#ff8fb1', '#ffd34f', '#b99bff', '#fff'][i % 4]);
  } else if (sc === 'sleep') {
    crayonShape(ctx, R, [[0, 0], [W, 0], [W, H], [0, H]], '#4b4f8f', null);
    ctx.save(); ctx.fillStyle = '#fff3a6';
    for (let i = 0; i < 14; i++) { ctx.beginPath(); starPath(ctx, R() * W, R() * H * 0.55, 4 + R() * 5); ctx.fill(); }
    ctx.restore();
    crayonShape(ctx, R, ellipsePts(W * 0.82, H * 0.18, 30, 30), '#fff3a6', '#e8c85a', 3);
    crayonShape(ctx, R, ellipsePts(W * 0.5, H * 0.8, W * 0.36, H * 0.11), '#ffb3c8', '#e98aa7', 4);
  } else {
    crayonShape(ctx, R, [[0, 0], [W, 0], [W, H * 0.68], [0, H * 0.68]], '#ffe8ef', null);
    crayonShape(ctx, R, [[0, H * 0.68], [W, H * 0.68], [W, H], [0, H]], '#f2cfa5', '#d9a877', 3);
    // window
    crayonShape(ctx, R, [[W * 0.06, H * 0.1], [W * 0.32, H * 0.1], [W * 0.32, H * 0.42], [W * 0.06, H * 0.42]], '#bfe6ff', '#c9a27e', 4);
    crayonStroke(ctx, R, [[W * 0.19, H * 0.1], [W * 0.19, H * 0.42]], '#c9a27e', 4);
    crayonStroke(ctx, R, [[W * 0.06, H * 0.26], [W * 0.32, H * 0.26]], '#c9a27e', 4);
  }
  // cat
  const cx = sc === 'sleep' ? W * 0.52 : W * 0.46, cy = sc === 'sleep' ? H * 0.72 : H * 0.66;
  const head = drawCat(ctx, R, cx, cy, 1, e);
  // props
  if (sc === 'eat') {
    crayonShape(ctx, R, [[W * 0.66, H * 0.8], [W * 0.9, H * 0.8], [W * 0.86, H * 0.9], [W * 0.7, H * 0.9]], '#8fd3ff', '#4ea6d8', 4);
    fish(ctx, R, W * 0.78, H * 0.76, 1);
  } else if (sc === 'walk') {
    for (let i = 0; i < 4; i++) paw(ctx, R, W * 0.12 + i * 34, H * 0.9 - (i % 2) * 14);
    leafy(ctx, R, W * 0.88, H * 0.62);
  } else if (sc === 'play') {
    butterfly(ctx, R, W * 0.76, H * 0.3);
    crayonShape(ctx, R, ellipsePts(W * 0.8, H * 0.84, 22, 22), '#ff9fc0', '#e06b95', 3);
    crayonStroke(ctx, R, [[W * 0.78, H * 0.84], [W * 0.84, H * 0.8], [W * 0.88, H * 0.88], [W * 0.95, H * 0.86]], '#e06b95', 3);
  } else if (sc === 'sleep') {
    ctx.save(); ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px "Zen Maru Gothic", sans-serif';
    ctx.fillText('Z', head.hx + 40, head.hy - 40); ctx.font = 'bold 22px "Zen Maru Gothic", sans-serif'; ctx.fillText('z', head.hx + 66, head.hy - 62); ctx.restore();
  } else if (sc === 'brush') {
    crayonShape(ctx, R, [[W * 0.7, H * 0.3], [W * 0.86, H * 0.22], [W * 0.88, H * 0.28], [W * 0.72, H * 0.36]], '#c99a6b', '#8e6440', 3);
    crayonShape(ctx, R, [[W * 0.84, H * 0.18], [W * 0.95, H * 0.14], [W * 0.98, H * 0.27], [W * 0.88, H * 0.3]], '#ffb3c8', '#e98aa7', 3);
    sparkles(ctx, R, W * 0.64, H * 0.45, 5);
  } else {
    crayonShape(ctx, R, [[W * 0.74, H * 0.5], [W * 0.92, H * 0.5], [W * 0.9, H * 0.68], [W * 0.76, H * 0.68]], '#c6e9c0', '#7bbf75', 3);
    crayonStroke(ctx, R, [[W * 0.83, H * 0.5], [W * 0.8, H * 0.36]], '#7bbf75', 4);
    crayonStroke(ctx, R, [[W * 0.83, H * 0.5], [W * 0.88, H * 0.38]], '#7bbf75', 4);
  }
  if (e.emotion === 'heart' || e.emotion === 'happy') {
    ctx.save(); ctx.fillStyle = '#ff7aa2'; ctx.globalAlpha = 0.8;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); heartPath(ctx, head.hx - 70 + i * 22 + R() * 8, head.hy - 70 - i * 10, 16 + R() * 6); ctx.fill(); }
    ctx.restore();
  }
}
function sun(ctx, R, x, y) {
  crayonShape(ctx, R, ellipsePts(x, y, 26, 26), '#ffd34f', '#f2a93b', 3);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; crayonStroke(ctx, R, [[x + Math.cos(a) * 34, y + Math.sin(a) * 34], [x + Math.cos(a) * 46, y + Math.sin(a) * 46]], '#f2a93b', 4); }
}
function cloud(ctx, R, x, y) {
  const pts = [...ellipsePts(x - 26, y + 4, 24, 18, 14, Math.PI * 0.5, Math.PI * 1.5), ...ellipsePts(x, y - 8, 26, 22, 14, Math.PI, Math.PI * 2), ...ellipsePts(x + 28, y + 4, 22, 18, 14, Math.PI * 1.5, Math.PI * 2.5)];
  crayonShape(ctx, R, pts, '#ffffff', '#b9d5ea', 3);
}
function flower(ctx, R, x, y, c) {
  crayonStroke(ctx, R, [[x, y], [x, y + 18]], '#5fae5a', 3);
  ctx.save(); ctx.fillStyle = c; ctx.globalAlpha = 0.9;
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ffcf3f'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function fish(ctx, R, x, y, k) {
  crayonShape(ctx, R, [...ellipsePts(x, y, 26 * k, 11 * k, 16), [x + 26 * k, y]], '#b7c7d8', '#6f8aa5', 3);
  crayonShape(ctx, R, [[x + 24 * k, y], [x + 40 * k, y - 11 * k], [x + 40 * k, y + 11 * k]], '#b7c7d8', '#6f8aa5', 3);
}
function paw(ctx, R, x, y) {
  ctx.save(); ctx.fillStyle = '#c89a7a'; ctx.globalAlpha = 0.6;
  ctx.beginPath(); ctx.ellipse(x, y, 7, 6, 0, 0, Math.PI * 2); ctx.fill();
  for (const [dx, dy] of [[-7, -8], [0, -11], [7, -8]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.8, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function leafy(ctx, R, x, y) {
  crayonShape(ctx, R, [[x - 6, y], [x + 6, y], [x + 6, y - 50], [x - 6, y - 50]], '#c08a5c', '#8e6440', 3);
  crayonShape(ctx, R, ellipsePts(x, y - 70, 40, 36), '#8fd17f', '#5fae5a', 3);
}
function butterfly(ctx, R, x, y) {
  crayonShape(ctx, R, ellipsePts(x - 12, y - 6, 13, 10), '#ffcf6a', '#e7a43a', 3);
  crayonShape(ctx, R, ellipsePts(x + 12, y - 6, 13, 10), '#ffcf6a', '#e7a43a', 3);
  crayonShape(ctx, R, ellipsePts(x - 9, y + 9, 9, 7), '#ffb3c8', '#e98aa7', 3);
  crayonShape(ctx, R, ellipsePts(x + 9, y + 9, 9, 7), '#ffb3c8', '#e98aa7', 3);
  crayonStroke(ctx, R, [[x, y - 12], [x, y + 14]], '#5b4350', 3);
}
function sparkles(ctx, R, x, y, n) {
  ctx.save(); ctx.fillStyle = '#ffd34f';
  for (let i = 0; i < n; i++) { ctx.beginPath(); starPath(ctx, x + (R() - 0.5) * 120, y + (R() - 0.5) * 80, 6 + R() * 6); ctx.fill(); }
  ctx.restore();
}
