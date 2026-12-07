// node --test tools/test-pipeline.mjs — cron -> decide -> encrypt -> send, against a fake push service
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import ece from 'http_ece';
import { runNotifications } from '../src/notify.js';
import { bytesToB64u, b64uToBytes } from '../src/webpush.js';

function fakeDB(rows) {
  const updates = [];
  return {
    updates,
    prepare(sql) {
      return {
        bind: (...args) => ({ run: async () => { updates.push({ sql, args }); return {}; } }),
        all: async () => ({ results: rows }),
      };
    },
  };
}

test('cron sends an encrypted, VAPID-signed push and records it', async () => {
  const ua = crypto.createECDH('prime256v1');
  ua.generateKeys();
  const auth = crypto.randomBytes(16);
  const vapid = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ format: 'jwk' });
  const vapidPub = bytesToB64u(Buffer.concat([Buffer.from([4]), Buffer.from(vapid.x, 'base64url'), Buffer.from(vapid.y, 'base64url')]));
  const now = Date.UTC(2026, 11, 7, 3, 0); // 12:00 JST
  const row = {
    id: 'd'.repeat(32), tz: 'Asia/Tokyo', last_seen: now - 5 * 3600000, origin: 'https://mofuneko.example.workers.dev',
    sub: JSON.stringify({ endpoint: 'https://push.example.test/send/abc', keys: { p256dh: bytesToB64u(ua.getPublicKey()), auth: bytesToB64u(auth) } }),
    save: JSON.stringify({ cat: { name: 'もち', personality: 'tsun' }, stats: { hunger: 40, mood: 70, energy: 70, fluff: 70 }, lastTick: now - 5 * 3600000, lastFeedAt: now - 6 * 3600000 }),
    prefs: null, notif_day: null, notif_count: 0, notif_last: 0, notif_state: null, badge: 2,
  };
  const db = fakeDB([row]);
  const sent = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => { sent.push({ url, init }); return new Response('', { status: 201 }); };
  try {
    const r = await runNotifications({ DB: db, VAPID_PUBLIC_KEY: vapidPub, VAPID_PRIVATE_KEY: vapid.d, NOTIF_DAILY_LIMIT: '4' }, now);
    assert.deepEqual(r, { checked: 1, sent: 1 });
  } finally { globalThis.fetch = realFetch; }

  assert.equal(sent.length, 1);
  const { url, init } = sent[0];
  assert.equal(url, 'https://push.example.test/send/abc');
  assert.equal(init.headers['Content-Encoding'], 'aes128gcm');
  assert.match(init.headers.Authorization, new RegExp(`^vapid t=[^,]+, k=${vapidPub}$`));
  const jwt = JSON.parse(Buffer.from(init.headers.Authorization.split('t=')[1].split('.')[1], 'base64url'));
  assert.equal(jwt.aud, 'https://push.example.test');
  assert.equal(jwt.sub, 'https://mofuneko.example.workers.dev');
  const plain = JSON.parse(ece.decrypt(Buffer.from(init.body), { version: 'aes128gcm', privateKey: ua, authSecret: bytesToB64u(auth) }).toString());
  assert.equal(plain.type, 'hungry');
  assert.equal(plain.title, '🐾 もち');
  assert.equal(plain.badge, 3);
  assert.ok(plain.body.length > 3);
  const upd = db.updates.find((u) => u.sql.startsWith('UPDATE devices SET notif_day'));
  assert.deepEqual(upd.args.slice(0, 3), ['2026-12-07', 1, now]);
  assert.ok(b64uToBytes(init.headers.Authorization.split('k=')[1]).length === 65);
});

test('expired subscription (410) is removed', async () => {
  const now = Date.UTC(2026, 11, 7, 3, 0);
  const ua = crypto.createECDH('prime256v1'); ua.generateKeys();
  const vapid = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ format: 'jwk' });
  const vapidPub = bytesToB64u(Buffer.concat([Buffer.from([4]), Buffer.from(vapid.x, 'base64url'), Buffer.from(vapid.y, 'base64url')]));
  const db = fakeDB([{
    id: 'e'.repeat(32), tz: 'Asia/Tokyo', last_seen: now - 30 * 3600000,
    sub: JSON.stringify({ endpoint: 'https://push.example.test/x', keys: { p256dh: bytesToB64u(ua.getPublicKey()), auth: bytesToB64u(crypto.randomBytes(16)) } }),
    save: JSON.stringify({ cat: { name: 'たま', personality: 'amae' }, stats: { hunger: 90, mood: 70, energy: 70, fluff: 70 }, lastTick: now - 1000, lastFeedAt: now - 1000 }),
  }]);
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('gone', { status: 410 });
  try { await runNotifications({ DB: db, VAPID_PUBLIC_KEY: vapidPub, VAPID_PRIVATE_KEY: vapid.d }, now); } finally { globalThis.fetch = realFetch; }
  assert.ok(db.updates.some((u) => u.sql === 'UPDATE devices SET sub = NULL WHERE id = ?'));
});
