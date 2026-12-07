// Generates a VAPID key pair for Web Push.
//   npm run vapid
// Put the public key in wrangler.toml ([vars] VAPID_PUBLIC_KEY) and the private key as a secret:
//   npx wrangler secret put VAPID_PRIVATE_KEY
import crypto from 'node:crypto';

const { privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const jwk = privateKey.export({ format: 'jwk' });
const pub = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')]).toString('base64url');

console.log(`
VAPID_PUBLIC_KEY  (wrangler.toml の [vars] にはる・公開してOK)
${pub}

VAPID_PRIVATE_KEY (ひみつ！ npx wrangler secret put VAPID_PRIVATE_KEY で入力・だれにも見せない)
${jwk.d}
`);
