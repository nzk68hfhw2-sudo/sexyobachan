// Text codes for save data and shared characters.
// object -> JSON -> UTF-8 -> LZW (own implementation, works on every browser) -> base64url
// Code layout:  <PREFIX>.<payload>.<checksum>

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const B64_REV = (() => {
  const m = new Int16Array(128).fill(-1);
  for (let i = 0; i < 64; i++) m[B64.charCodeAt(i)] = i;
  return m;
})();

function toB64(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
    out += B64[a >> 2];
    out += B64[((a & 3) << 4) | ((b ?? 0) >> 4)];
    if (i + 1 < bytes.length) out += B64[((b & 15) << 2) | ((c ?? 0) >> 6)];
    if (i + 2 < bytes.length) out += B64[c & 63];
  }
  return out;
}

function fromB64(str) {
  const n = Math.floor((str.length * 3) / 4);
  const out = new Uint8Array(n);
  let o = 0;
  for (let i = 0; i < str.length; i += 4) {
    const v = [0, 0, 0, 0];
    let k = 0;
    for (; k < 4 && i + k < str.length; k++) {
      const code = str.charCodeAt(i + k);
      const d = code < 128 ? B64_REV[code] : -1;
      if (d < 0) throw new Error('bad char');
      v[k] = d;
    }
    if (k > 1) out[o++] = (v[0] << 2) | (v[1] >> 4);
    if (k > 2) out[o++] = ((v[1] & 15) << 4) | (v[2] >> 2);
    if (k > 3) out[o++] = ((v[2] & 3) << 6) | v[3];
  }
  return out.subarray(0, o);
}

const MAX_BITS = 16;

function lzwCompress(bytes) {
  const out = [];
  let acc = 0, accBits = 0;
  const write = (code, bits) => {
    acc |= code << accBits;
    accBits += bits;
    while (accBits >= 8) { out.push(acc & 255); acc >>>= 8; accBits -= 8; }
  };
  let dict = new Map();
  let next = 256, bits = 9;
  let w = -1;
  for (let i = 0; i < bytes.length; i++) {
    const c = bytes[i];
    if (w < 0) { w = c; continue; }
    const key = w * 256 + c;
    const hit = dict.get(key);
    if (hit !== undefined) { w = hit; continue; }
    write(w, bits);
    dict.set(key, next++);
    if (next > (1 << bits) && bits < MAX_BITS) bits++;
    if (next >= (1 << MAX_BITS) - 1) { dict = new Map(); next = 256; bits = 9; }
    w = c;
  }
  if (w >= 0) write(w, bits);
  if (accBits > 0) out.push(acc & 255);
  return Uint8Array.from(out);
}

function lzwDecompress(data, expectedLen) {
  const out = new Uint8Array(expectedLen);
  let o = 0;
  let acc = 0, accBits = 0, pos = 0;
  const read = (bits) => {
    while (accBits < bits) {
      if (pos >= data.length) return -1;
      acc |= data[pos++] << accBits;
      accBits += 8;
    }
    const v = acc & ((1 << bits) - 1);
    acc >>>= bits;
    accBits -= bits;
    return v;
  };
  let prefix = new Int32Array(1 << MAX_BITS);
  let suffix = new Uint8Array(1 << MAX_BITS);
  const stack = new Uint8Array(1 << MAX_BITS);
  let next = 256, bits = 9;
  let prev = -1, first = 0;
  while (o < expectedLen) {
    const code = read(bits);
    if (code < 0) break;
    let cur = code, sp = 0;
    if (prev < 0) {
      if (code > 255) throw new Error('bad stream');
      out[o++] = code; first = code; prev = code;
      continue;
    }
    if (code >= next) {
      if (code !== next) throw new Error('bad stream');
      stack[sp++] = first;
      cur = prev;
    }
    while (cur > 255) { stack[sp++] = suffix[cur]; cur = prefix[cur]; }
    first = cur;
    stack[sp++] = cur;
    while (sp > 0 && o < expectedLen) out[o++] = stack[--sp];
    prefix[next] = prev; suffix[next] = first; next++;
    // mirror the encoder: it grows the width / resets right after adding an entry,
    // and the decoder is always one entry behind
    if (next + 1 > (1 << bits) && bits < MAX_BITS) bits++;
    if (next + 1 >= (1 << MAX_BITS) - 1) { next = 256; bits = 9; prev = -1; continue; }
    prev = code;
  }
  if (o !== expectedLen) throw new Error('short stream');
  return out;
}

function checksum(bytes) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36).padStart(7, '0');
}

export function encodeCode(prefix, obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  const packed = lzwCompress(raw);
  // if compression does not help (tiny inputs), store raw
  const useRaw = packed.length >= raw.length;
  const body = useRaw ? raw : packed;
  const head = (useRaw ? 'r' : 'z') + raw.length.toString(36);
  return `${prefix}.${head}.${toB64(body)}.${checksum(raw)}`;
}

export class CodeError extends Error {
  constructor(kind) { super(kind); this.kind = kind; }
}

// kinds: 'empty' | 'prefix' | 'format' | 'broken'
export function decodeCode(prefix, text) {
  const s = String(text || '').replace(/\s+/g, '');
  if (!s) throw new CodeError('empty');
  const parts = s.split('.');
  if (parts.length !== 4) throw new CodeError(s.includes('.') ? 'format' : 'prefix');
  if (parts[0] !== prefix) throw new CodeError('prefix');
  try {
    const mode = parts[1][0];
    const len = parseInt(parts[1].slice(1), 36);
    if (!(len > 0) || len > 8_000_000) throw new Error('len');
    const body = fromB64(parts[2]);
    const raw = mode === 'r' ? body : lzwDecompress(body, len);
    if (raw.length !== len) throw new Error('len');
    if (checksum(raw) !== parts[3]) throw new Error('sum');
    return JSON.parse(new TextDecoder().decode(raw));
  } catch (e) {
    throw new CodeError('broken');
  }
}

export const _test = { lzwCompress, lzwDecompress, toB64, fromB64 };
