// Cloudflare Worker entry: static PWA + JSON API + notification cron.
import { catReply, catDiary, describeAiError, MODEL } from './ai.js';
import { runNotifications, notifyDevice, DEFAULT_PREFS } from './notify.js';
import { dayKeyOf } from '../public/js/shared/rules.js';

const ID_RE = /^[a-f0-9]{32}$/;
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});
const bad = (msg, status = 400) => json({ error: msg }, status);

async function body(req, max = 300000) {
  const text = await req.text();
  if (text.length > max) throw Object.assign(new Error('too large'), { status: 413 });
  return JSON.parse(text || '{}');
}
const validTz = (tz) => { try { if (!tz) return null; new Intl.DateTimeFormat('en', { timeZone: tz }); return String(tz).slice(0, 64); } catch { return null; } };

async function ensureDevice(env, id, tz) {
  await env.DB.prepare('INSERT INTO devices (id, tz, created, last_seen) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING')
    .bind(id, tz || 'Asia/Tokyo', Date.now(), Date.now()).run();
}

// Count usage; returns { ok, used, limit }
async function useQuota(env, id, kind, limit, tz) {
  const day = dayKeyOf(Date.now(), tz || 'Asia/Tokyo');
  const row = await env.DB.prepare('SELECT count FROM usage WHERE day = ? AND id = ? AND kind = ?').bind(day, id, kind).first();
  const used = row?.count || 0;
  if (used >= limit) return { ok: false, used, limit };
  await env.DB.prepare('INSERT INTO usage (day, id, kind, count) VALUES (?, ?, ?, 1) ON CONFLICT(day, id, kind) DO UPDATE SET count = count + 1')
    .bind(day, id, kind).run();
  return { ok: true, used: used + 1, limit };
}
async function quotaLeft(env, id, kind, limit, tz) {
  const day = dayKeyOf(Date.now(), tz || 'Asia/Tokyo');
  const row = await env.DB.prepare('SELECT count FROM usage WHERE day = ? AND id = ? AND kind = ?').bind(day, id, kind).first();
  return Math.max(0, limit - (row?.count || 0));
}

async function aiRoute(req, env, kind) {
  const b = await body(req, 20000);
  if (!ID_RE.test(b.id || '')) return bad('id');
  const tz = validTz(b.tz) || 'Asia/Tokyo';
  if (!env.ANTHROPIC_API_KEY) return json({ fallback: true, reason: 'not_configured' });
  const perDevice = Number(kind === 'chat' ? env.CHAT_DAILY_LIMIT || 30 : env.DIARY_DAILY_LIMIT || 3);
  const q = await useQuota(env, b.id, kind, perDevice, tz);
  if (!q.ok) return json({ fallback: true, reason: 'limit', remaining: 0 });
  const g = await useQuota(env, '*', 'ai', Number(env.AI_GLOBAL_DAILY_LIMIT || 1500), 'UTC');
  if (!g.ok) return json({ fallback: true, reason: 'global_limit', remaining: q.limit - q.used });
  try {
    const out = kind === 'chat' ? await catReply(env, b) : await catDiary(env, b);
    return json({ ...out, source: 'ai', model: MODEL, remaining: q.limit - q.used });
  } catch (e) {
    const reason = describeAiError(e);
    console.error('AI error', reason, e?.message);
    return json({ fallback: true, reason, remaining: q.limit - q.used });
  }
}

async function api(req, env, url) {
  const p = url.pathname;
  const m = req.method;

  if (p === '/api/config' && m === 'GET') {
    const id = url.searchParams.get('id');
    const tz = validTz(url.searchParams.get('tz'));
    const chatLimit = Number(env.CHAT_DAILY_LIMIT || 30);
    return json({
      vapidPublicKey: env.VAPID_PUBLIC_KEY || null,
      ai: !!env.ANTHROPIC_API_KEY,
      chatLimit,
      chatLeft: ID_RE.test(id || '') ? await quotaLeft(env, id, 'chat', chatLimit, tz) : chatLimit,
    });
  }

  if (p === '/api/state' && m === 'GET') {
    const id = url.searchParams.get('id') || '';
    if (!ID_RE.test(id)) return bad('id');
    const row = await env.DB.prepare('SELECT save FROM devices WHERE id = ?').bind(id).first();
    if (!row?.save) return json({ save: null });
    return json({ save: JSON.parse(row.save) });
  }

  if (p === '/api/state' && m === 'POST') {
    const b = await body(req);
    if (!ID_RE.test(b.id || '') || !b.save || b.save.id !== b.id) return bad('id');
    const now = Date.now();
    const lastSeen = Math.min(now, Number(b.save.lastSeen) || now);
    const updated = Number(b.save.lastTick) || now;
    await env.DB.prepare(
      `INSERT INTO devices (id, save, save_updated, tz, last_seen, created) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         save = CASE WHEN excluded.save_updated >= devices.save_updated THEN excluded.save ELSE devices.save END,
         save_updated = MAX(devices.save_updated, excluded.save_updated),
         tz = excluded.tz,
         last_seen = MAX(devices.last_seen, excluded.last_seen)`,
    ).bind(b.id, JSON.stringify(b.save), updated, validTz(b.tz) || 'Asia/Tokyo', lastSeen, now).run();
    return json({ ok: true });
  }

  if (p === '/api/subscribe' && m === 'POST') {
    const b = await body(req, 20000);
    if (!ID_RE.test(b.id || '')) return bad('id');
    const sub = b.subscription;
    if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint) || !sub.keys?.p256dh || !sub.keys?.auth) return bad('subscription');
    const origin = /^https:\/\/[^/]+$/.test(b.origin || '') ? b.origin : null;
    const prefs = { ...DEFAULT_PREFS, ...(b.prefs || {}) };
    await ensureDevice(env, b.id, validTz(b.tz));
    await env.DB.prepare('UPDATE devices SET sub = ?, origin = COALESCE(?, origin), prefs = ?, tz = COALESCE(?, tz) WHERE id = ?')
      .bind(JSON.stringify({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }), origin, JSON.stringify(prefs), validTz(b.tz), b.id).run();
    return json({ ok: true });
  }

  if (p === '/api/unsubscribe' && m === 'POST') {
    const b = await body(req, 2000);
    if (!ID_RE.test(b.id || '')) return bad('id');
    await env.DB.prepare('UPDATE devices SET sub = NULL WHERE id = ?').bind(b.id).run();
    return json({ ok: true });
  }

  if (p === '/api/prefs' && m === 'POST') {
    const b = await body(req, 4000);
    if (!ID_RE.test(b.id || '')) return bad('id');
    const prefs = {};
    for (const k of Object.keys(DEFAULT_PREFS)) prefs[k] = b.prefs?.[k] !== false;
    await ensureDevice(env, b.id, validTz(b.tz));
    await env.DB.prepare('UPDATE devices SET prefs = ? WHERE id = ?').bind(JSON.stringify(prefs), b.id).run();
    return json({ ok: true });
  }

  if (p === '/api/opened' && m === 'POST') {
    const b = await body(req, 2000);
    if (!ID_RE.test(b.id || '')) return bad('id');
    await env.DB.prepare('UPDATE devices SET badge = 0, last_seen = MAX(last_seen, ?) WHERE id = ?').bind(Date.now(), b.id).run();
    return json({ ok: true });
  }

  if (p === '/api/test-push' && m === 'POST') {
    const b = await body(req, 2000);
    if (!ID_RE.test(b.id || '')) return bad('id');
    if (!env.VAPID_PRIVATE_KEY || !env.VAPID_PUBLIC_KEY) return bad('VAPID keys are not set on the server', 503);
    const q = await useQuota(env, b.id, 'testpush', 10, validTz(b.tz));
    if (!q.ok) return bad('limit', 429);
    const row = await env.DB.prepare('SELECT * FROM devices WHERE id = ?').bind(b.id).first();
    if (!row?.sub) return bad('not subscribed', 404);
    const r = await notifyDevice(env, row, b.type && ['hungry', 'walk', 'lonely', 'morning'].includes(b.type) ? b.type : 'morning', Date.now());
    return json({ ok: r.ok, status: r.status, detail: r.detail || undefined }, r.ok ? 200 : 502);
  }

  if (p === '/api/chat' && m === 'POST') return aiRoute(req, env, 'chat');
  if (p === '/api/diary' && m === 'POST') return aiRoute(req, env, 'diary');

  return bad('not found', 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      return await api(req, env, url);
    } catch (e) {
      if (e.status === 413) return bad('too large', 413);
      if (e instanceof SyntaxError) return bad('json');
      console.error(e);
      return bad('server error', 500);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runNotifications(env).then((r) => console.log('notifications', JSON.stringify(r))));
  },
};
