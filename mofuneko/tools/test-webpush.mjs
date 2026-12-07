// node --test tools/test-webpush.mjs
// Checks our WebCrypto Web Push encryption against the independent http_ece library,
// and that the VAPID JWT verifies with the public key.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import ece from 'http_ece';
import { encryptPayload, vapidJWT, bytesToB64u, b64uToBytes } from '../src/webpush.js';

test('aes128gcm payload decrypts with http_ece (RFC 8291)', async () => {
  const ua = crypto.createECDH('prime256v1');
  ua.generateKeys();
  const auth = crypto.randomBytes(16);
  const keys = { p256dh: bytesToB64u(ua.getPublicKey()), auth: bytesToB64u(auth) };
  const msg = JSON.stringify({ title: '🐾 もち', body: 'おなかすいたにゃ…', n: 1 });
  const body = await encryptPayload(new TextEncoder().encode(msg), keys);
  const out = ece.decrypt(Buffer.from(body), { version: 'aes128gcm', privateKey: ua, authSecret: bytesToB64u(auth) });
  assert.equal(out.toString('utf8'), msg);
});

test('VAPID JWT is a valid ES256 signature', async () => {
  const kp = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const jwk = kp.privateKey.export({ format: 'jwk' });
  const pub = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')]);
  const jwt = await vapidJWT('https://web.push.apple.com/abc', 'https://example.workers.dev', bytesToB64u(pub), jwk.d);
  const [h, p, s] = jwt.split('.');
  const payload = JSON.parse(Buffer.from(p, 'base64url'));
  assert.equal(payload.aud, 'https://web.push.apple.com');
  assert.equal(payload.sub, 'https://example.workers.dev');
  assert.ok(payload.exp > Date.now() / 1000);
  const key = await crypto.webcrypto.subtle.importKey('raw', pub, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const ok = await crypto.webcrypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, b64uToBytes(s), new TextEncoder().encode(`${h}.${p}`));
  assert.ok(ok);
});
