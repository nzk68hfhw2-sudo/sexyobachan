// Cron: decide which cat should send a push notification right now.
import { advanceStats, notifMessage, localParts, dayKeyOf } from '../public/js/shared/rules.js';
import { sendPush } from './webpush.js';

export const DEFAULT_PREFS = { hungry: true, walk: true, lonely: true, morning: true };
const QUIET_START = 23, QUIET_END = 7; // no notifications 23:00–7:00 (device local time)
const MIN_GAP = 45 * 60000;            // at least 45 minutes between notifications
const ACTIVE_WINDOW = 5 * 60000;       // the app was open in the last 5 minutes -> stay quiet

const parse = (s, d) => { try { return s ? JSON.parse(s) : d; } catch { return d; } };

/** Pure decision function (unit-tested). Returns { type, state } or null. */
export function decide(row, now, limit = 4) {
  const tz = row.tz || 'Asia/Tokyo';
  const lp = localParts(now, tz);
  const day = dayKeyOf(now, tz);
  if (lp.h >= QUIET_START || lp.h < QUIET_END) return null;
  const count = row.notif_day === day ? row.notif_count || 0 : 0;
  if (count >= limit) return null;
  if (now - (row.notif_last || 0) < MIN_GAP) return null;
  const save = parse(row.save, null);
  if (!save?.stats || !save.cat) return null;
  const prefs = { ...DEFAULT_PREFS, ...parse(row.prefs, {}) };
  const st = parse(row.notif_state, {});
  const lastSeen = Math.max(row.last_seen || 0, save.lastSeen || 0);
  if (now - lastSeen < ACTIVE_WINDOW) return null;

  // 1) back from a walk
  if (prefs.walk && save.walk && save.walk.endAt <= now && st.walk !== save.walk.endAt) {
    return { type: 'walk', state: { ...st, walk: save.walk.endAt } };
  }
  // 2) hungry (once per meal)
  const { stats } = advanceStats(save.stats, save.lastTick || now, now, { personality: save.cat.personality, sleeping: !!save.sleeping && !save.walk });
  const fedAt = save.lastFeedAt || 0;
  if (prefs.hungry && stats.hunger < 25 && st.hungry !== fedAt) {
    return { type: 'hungry', state: { ...st, hungry: fedAt } };
  }
  // 3) lonely: not opened for 24h (once per absence)
  if (prefs.lonely && now - lastSeen > 24 * 3600000 && st.lonely !== lastSeen) {
    return { type: 'lonely', state: { ...st, lonely: lastSeen } };
  }
  // 4) good morning, 8:00–9:59, once a day, unless already opened this morning
  const seenToday = dayKeyOf(lastSeen, tz) === day && localParts(lastSeen, tz).h >= 5;
  if (prefs.morning && lp.h >= 8 && lp.h < 10 && st.morning !== day && !seenToday) {
    return { type: 'morning', state: { ...st, morning: day } };
  }
  return null;
}

export function vapidConfig(env, origin) {
  return {
    publicKey: env.VAPID_PUBLIC_KEY,
    privateKey: env.VAPID_PRIVATE_KEY,
    subject: env.VAPID_SUBJECT || origin || 'mailto:mofuneko@example.com',
  };
}

export async function notifyDevice(env, row, type, now, extraState) {
  const sub = parse(row.sub, null);
  if (!sub?.endpoint) return { ok: false };
  const save = parse(row.save, {});
  const msg = notifMessage(type, save.cat, Math.random());
  const badge = (row.badge || 0) + 1;
  const res = await sendPush(sub, { ...msg, tag: type, url: '/', badge, type }, { ...vapidConfig(env, row.origin), topic: type });
  if (res.gone) {
    await env.DB.prepare('UPDATE devices SET sub = NULL WHERE id = ?').bind(row.id).run();
  } else if (res.ok && extraState !== undefined) {
    const tz = row.tz || 'Asia/Tokyo';
    const day = dayKeyOf(now, tz);
    const count = (row.notif_day === day ? row.notif_count || 0 : 0) + 1;
    await env.DB.prepare('UPDATE devices SET notif_day = ?, notif_count = ?, notif_last = ?, notif_state = ?, badge = ? WHERE id = ?')
      .bind(day, count, now, JSON.stringify(extraState), badge, row.id).run();
  } else if (res.ok) {
    await env.DB.prepare('UPDATE devices SET badge = ? WHERE id = ?').bind(badge, row.id).run();
  }
  if (!res.ok) console.warn('push failed', row.id.slice(0, 6), res.status, res.detail);
  return res;
}

export async function runNotifications(env, now = Date.now()) {
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return { skipped: 'VAPID keys are not set' };
  const limit = Number(env.NOTIF_DAILY_LIMIT || 4);
  const { results } = await env.DB.prepare(
    'SELECT id, save, tz, last_seen, sub, origin, prefs, notif_day, notif_count, notif_last, notif_state, badge FROM devices WHERE sub IS NOT NULL LIMIT 500',
  ).all();
  let sent = 0;
  for (const row of results || []) {
    try {
      const d = decide(row, now, limit);
      if (!d) continue;
      const r = await notifyDevice(env, row, d.type, now, d.state);
      if (r.ok) sent++;
    } catch (e) {
      console.error('notify error', e);
    }
  }
  return { checked: results?.length || 0, sent };
}
