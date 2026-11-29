/**
 * Base64 helpers (pure, no DOM, no atob/btoa so they behave identically in
 * Safari, in-app WebViews and Node tests).
 *
 * The decoder accepts both the standard alphabet (+ /) and the URL-safe one
 * (- _), with or without "=" padding. It is strict: any other character throws.
 */

const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const URL_SAFE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** char code -> 6-bit value, or -1 when the character is not base64. */
const DECODE = (() => {
  const t = new Int8Array(128).fill(-1);
  for (let i = 0; i < 64; i++) {
    t[STD.charCodeAt(i)] = i;
    t[URL_SAFE.charCodeAt(i)] = i;
  }
  return t;
})();

/** Length of the text without trailing "=" padding. */
function unpaddedLength(b64) {
  let n = b64.length;
  while (n > 0 && b64.charCodeAt(n - 1) === 61) n--;
  return n;
}

/**
 * Number of bytes a base64 string decodes to.
 * @param {string} b64
 * @returns {number}
 */
export function base64ByteLength(b64) {
  const n = unpaddedLength(b64);
  const rem = n & 3;
  if (rem === 1) throw new Error('base64: 長さが不正です (length ' + n + ')');
  return (n >> 2) * 3 + (rem === 0 ? 0 : rem - 1);
}

/**
 * Decode base64 text straight into an existing byte array (no intermediate
 * string, so multi-megabyte asset chunks do not double their memory use).
 * @param {string} b64
 * @param {Uint8Array} out
 * @param {number} [offset]
 * @returns {number} number of bytes written
 */
export function decodeBase64Into(b64, out, offset = 0) {
  const n = unpaddedLength(b64);
  const byteLen = base64ByteLength(b64);
  if (offset + byteLen > out.length) throw new Error('base64: 出力先が小さすぎます');
  const full = n & ~3;
  let o = offset;
  let bad = 0; // goes negative when any character is outside the alphabet
  let hi = 0; // OR of all code units; > 127 means a non-ASCII character slipped in
  let i = 0;
  for (; i < full; i += 4) {
    const ca = b64.charCodeAt(i);
    const cb = b64.charCodeAt(i + 1);
    const cc = b64.charCodeAt(i + 2);
    const cd = b64.charCodeAt(i + 3);
    const a = DECODE[ca & 127];
    const b = DECODE[cb & 127];
    const c = DECODE[cc & 127];
    const d = DECODE[cd & 127];
    hi |= ca | cb | cc | cd;
    bad |= a | b | c | d;
    out[o++] = (a << 2) | (b >> 4);
    out[o++] = ((b & 15) << 4) | (c >> 2);
    out[o++] = ((c & 3) << 6) | d;
  }
  if (n - full >= 2) {
    const ca = b64.charCodeAt(i);
    const cb = b64.charCodeAt(i + 1);
    const a = DECODE[ca & 127];
    const b = DECODE[cb & 127];
    hi |= ca | cb;
    bad |= a | b;
    out[o++] = (a << 2) | (b >> 4);
    if (n - full === 3) {
      const cc = b64.charCodeAt(i + 2);
      const c = DECODE[cc & 127];
      hi |= cc;
      bad |= c;
      out[o++] = ((b & 15) << 4) | (c >> 2);
    }
  }
  if (bad < 0 || hi > 127) throw new Error('base64: 使えない文字が含まれています');
  return o - offset;
}

/**
 * @param {string} b64 standard or URL-safe base64
 * @returns {Uint8Array}
 */
export function decodeBase64(b64) {
  const out = new Uint8Array(base64ByteLength(b64));
  decodeBase64Into(b64, out, 0);
  return out;
}

/**
 * @param {Uint8Array} bytes
 * @param {{url?: boolean, pad?: boolean}} [opts] url: use "-_" alphabet (default
 *   false); pad: append "=" (default: true for standard, false for URL-safe)
 * @returns {string}
 */
export function encodeBase64(bytes, opts = {}) {
  const abc = opts.url ? URL_SAFE : STD;
  const pad = opts.pad === undefined ? !opts.url : opts.pad;
  const parts = [];
  const STEP = 3 * 4096; // build in slices to keep string concatenation cheap
  for (let start = 0; start < bytes.length; start += STEP) {
    const end = Math.min(bytes.length, start + STEP);
    let s = '';
    let i = start;
    for (; i + 2 < end; i += 3) {
      const v = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
      s += abc[v >> 18] + abc[(v >> 12) & 63] + abc[(v >> 6) & 63] + abc[v & 63];
    }
    if (i < end) {
      const two = i + 1 < end;
      const v = (bytes[i] << 16) | (two ? bytes[i + 1] << 8 : 0);
      s += abc[v >> 18] + abc[(v >> 12) & 63] + (two ? abc[(v >> 6) & 63] : pad ? '=' : '') + (pad ? '=' : '');
    }
    parts.push(s);
  }
  return parts.join('');
}
