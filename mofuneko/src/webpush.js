// Web Push with only WebCrypto (works in Cloudflare Workers and Node 20+).
//   - Message encryption: RFC 8291 (aes128gcm, RFC 8188)
//   - VAPID authentication: RFC 8292 (ES256 JWT)

const enc = new TextEncoder();

export function b64uToBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function bytesToB64u(bytes) {
  let bin = '';
  const b = new Uint8Array(bytes);
  for (let i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function concat(...parts) {
  const len = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(len);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

async function hkdf(salt, ikm, info, length) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8);
  return new Uint8Array(bits);
}

/**
 * Encrypt a payload for one subscription.
 * @param {Uint8Array} payload
 * @param {{p256dh: string, auth: string}} keys  subscription keys (base64url)
 */
export async function encryptPayload(payload, keys, { salt = crypto.getRandomValues(new Uint8Array(16)), asKeyPair } = {}) {
  const uaPublic = b64uToBytes(keys.p256dh);
  const authSecret = b64uToBytes(keys.auth);
  const asKeys = asKeyPair || await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', asKeys.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdhSecret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, asKeys.privateKey, 256));

  const keyInfo = concat(enc.encode('WebPush: info\0'), uaPublic, asPublic);
  const ikm = await hkdf(authSecret, ecdhSecret, keyInfo, 32);
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);

  const plain = concat(payload, new Uint8Array([2])); // single record, delimiter 0x02
  const aesKey = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aesKey, plain));

  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096);
  return concat(salt, rs, new Uint8Array([asPublic.length]), asPublic, cipher);
}

const vapidKeyCache = new Map();
async function vapidSigningKey(publicKeyB64u, privateKeyB64u) {
  const k = publicKeyB64u + privateKeyB64u;
  if (vapidKeyCache.has(k)) return vapidKeyCache.get(k);
  const pub = b64uToBytes(publicKeyB64u);
  if (pub.length !== 65 || pub[0] !== 4) throw new Error('VAPID public key must be an uncompressed P-256 point');
  const jwk = {
    kty: 'EC', crv: 'P-256',
    x: bytesToB64u(pub.slice(1, 33)), y: bytesToB64u(pub.slice(33, 65)),
    d: privateKeyB64u, ext: true,
  };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  vapidKeyCache.set(k, key);
  return key;
}

export async function vapidJWT(endpoint, subject, publicKey, privateKey, ttlSec = 12 * 3600) {
  const aud = new URL(endpoint).origin;
  const header = bytesToB64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = bytesToB64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + ttlSec, sub: subject })));
  const data = `${header}.${body}`;
  const key = await vapidSigningKey(publicKey, privateKey);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(data)); // raw r||s (JOSE)
  return `${data}.${bytesToB64u(sig)}`;
}

/**
 * Send one push. Returns { ok, status, gone } — gone=true means the subscription
 * is no longer valid and should be deleted.
 */
export async function sendPush(sub, data, { publicKey, privateKey, subject, ttl = 6 * 3600, urgency = 'normal', topic } = {}) {
  const payload = enc.encode(JSON.stringify(data));
  const body = await encryptPayload(payload, sub.keys);
  const jwt = await vapidJWT(sub.endpoint, subject, publicKey, privateKey);
  const headers = {
    Authorization: `vapid t=${jwt}, k=${publicKey}`,
    'Content-Encoding': 'aes128gcm',
    'Content-Type': 'application/octet-stream',
    TTL: String(ttl),
    Urgency: urgency,
  };
  if (topic) headers.Topic = topic;
  let res;
  try {
    res = await fetch(sub.endpoint, { method: 'POST', headers, body });
  } catch (e) {
    return { ok: false, status: 0, gone: false, detail: `network: ${e?.message || e}` };
  }
  const gone = res.status === 404 || res.status === 410;
  let detail = '';
  if (!res.ok) { try { detail = (await res.text()).slice(0, 200); } catch {} }
  return { ok: res.ok, status: res.status, gone, detail };
}
