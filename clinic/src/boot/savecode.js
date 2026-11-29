/**
 * Save codes ("セーブコード"): JSON -> UTF-8 -> small LZ compression -> header
 * with CRC-32 -> base64url text that survives copy & paste on a phone.
 *
 * Everything here is a pure function (no DOM, no storage, no clock), so the
 * same input always gives the same code and it can be unit-tested in Node.
 *
 * Layout of the decoded bytes:
 *   [0]      format version (1)
 *   [1]      flags (bit0: body is LZ-compressed)
 *   [2..]    raw length as a varint (7 bits per byte, low bits first)
 *   [..+4]   CRC-32 of the raw UTF-8 JSON, big-endian
 *   [rest]   body
 * The JSON itself is an envelope {a: appId, s: schemaVersion, d: data}.
 */
import { crc32 } from './checksum.js';
import { decodeBase64, encodeBase64 } from './base64.js';

export const SAVE_CODE_PREFIX = 'CL1-';
const FORMAT_VERSION = 1;
const FLAG_LZ = 1;
const DEFAULT_APP = 'clinic';
const DEFAULT_MAX_BYTES = 4 * 1024 * 1024;

// ---------------------------------------------------------------- LZ (LZSS-like)
// Token stream: control byte c
//   c < 0x80 : (c + 1) literal bytes follow            (1..128)
//   c >= 0x80: copy ((c & 0x7f) + 3) bytes from `offset` back; a 2-byte
//              little-endian offset (1..65535) follows  (3..130)
const MIN_MATCH = 3;
const MAX_MATCH = 130;
const MAX_OFFSET = 65535;
const HASH_BITS = 14;

/**
 * @param {Uint8Array} src
 * @returns {Uint8Array} compressed bytes (may be longer than src for tiny or
 *   incompressible input; callers should keep the smaller of the two)
 */
export function lzCompress(src) {
  const n = src.length;
  // Worst case is 1 literal (2 bytes out) + one 3-byte match (3 bytes out)
  // repeated: 5 bytes out for every 4 in.
  const out = new Uint8Array(n + (n >> 2) + 16);
  const table = new Int32Array(1 << HASH_BITS).fill(-1);
  let o = 0;
  let litStart = 0;
  let i = 0;

  const flushLiterals = (end) => {
    let p = litStart;
    while (p < end) {
      const run = Math.min(128, end - p);
      out[o++] = run - 1;
      out.set(src.subarray(p, p + run), o);
      o += run;
      p += run;
    }
  };
  const hashAt = (p) => Math.imul((src[p] << 16) | (src[p + 1] << 8) | src[p + 2], 0x9e3779b1) >>> (32 - HASH_BITS);

  while (i + MIN_MATCH <= n) {
    const h = hashAt(i);
    const cand = table[h];
    table[h] = i;
    if (cand >= 0 && i - cand <= MAX_OFFSET && src[cand] === src[i] && src[cand + 1] === src[i + 1] && src[cand + 2] === src[i + 2]) {
      let len = MIN_MATCH;
      while (i + len < n && len < MAX_MATCH && src[cand + len] === src[i + len]) len++;
      flushLiterals(i);
      const off = i - cand;
      out[o++] = 0x80 | (len - MIN_MATCH);
      out[o++] = off & 0xff;
      out[o++] = off >> 8;
      const end = i + len;
      for (let p = i + 1; p < end && p + MIN_MATCH <= n; p++) table[hashAt(p)] = p;
      i = end;
      litStart = i;
    } else {
      i++;
    }
  }
  flushLiterals(n);
  return out.slice(0, o);
}

/**
 * @param {Uint8Array} src compressed bytes
 * @param {number} rawLength expected size of the result
 * @returns {Uint8Array}
 * @throws {Error} when the data is malformed (never reads/writes out of bounds)
 */
export function lzDecompress(src, rawLength) {
  const out = new Uint8Array(rawLength);
  const n = src.length;
  let o = 0;
  let i = 0;
  while (i < n) {
    const c = src[i++];
    if (c < 0x80) {
      const run = c + 1;
      if (i + run > n || o + run > rawLength) throw new Error('lz: literal run out of range');
      out.set(src.subarray(i, i + run), o);
      i += run;
      o += run;
    } else {
      const len = (c & 0x7f) + MIN_MATCH;
      if (i + 2 > n) throw new Error('lz: truncated match');
      const off = src[i] | (src[i + 1] << 8);
      i += 2;
      if (off === 0 || off > o || o + len > rawLength) throw new Error('lz: match out of range');
      for (let k = 0; k < len; k++, o++) out[o] = out[o - off];
    }
  }
  if (o !== rawLength) throw new Error('lz: length mismatch');
  return out;
}

// ---------------------------------------------------------------- envelope

/**
 * Turn any JSON-serialisable value into a save code.
 * @param {*} data
 * @param {{app?: string, schema?: number}} [opts]
 * @returns {string} e.g. "CL1-AQEx..."
 */
export function encodeSaveCode(data, opts = {}) {
  const json = JSON.stringify({ a: opts.app || DEFAULT_APP, s: opts.schema === undefined ? 1 : opts.schema, d: data });
  const raw = new TextEncoder().encode(json);
  const packed = lzCompress(raw);
  const useLz = packed.length < raw.length;
  const body = useLz ? packed : raw;

  const header = [FORMAT_VERSION, useLz ? FLAG_LZ : 0];
  let len = raw.length;
  do {
    const b = len & 0x7f;
    len = Math.floor(len / 128);
    header.push(len > 0 ? b | 0x80 : b);
  } while (len > 0);
  const crc = crc32(raw);
  header.push(crc >>> 24, (crc >>> 16) & 0xff, (crc >>> 8) & 0xff, crc & 0xff);

  const bytes = new Uint8Array(header.length + body.length);
  bytes.set(header, 0);
  bytes.set(body, header.length);
  return SAVE_CODE_PREFIX + encodeBase64(bytes, { url: true });
}

/**
 * @typedef {Object} SaveCodeResult
 * @property {boolean} ok
 * @property {*} [data] the decoded value (when ok)
 * @property {number} [schema] schema version stored in the code (when ok)
 * @property {'empty'|'prefix'|'base64'|'truncated'|'version'|'too-large'|'decompress'|'checksum'|'json'|'app'} [error]
 * @property {string} [message] Japanese explanation of the error
 */

/**
 * Decode a save code. Never throws; tolerant of whitespace, line breaks and
 * text around the code (people paste whole chat messages).
 * @param {string} text
 * @param {{app?: string, maxBytes?: number}} [opts]
 * @returns {SaveCodeResult}
 */
export function decodeSaveCode(text, opts = {}) {
  const fail = (error) => ({ ok: false, error, message: saveCodeErrorMessage(error) });
  if (typeof text !== 'string') return fail('empty');
  const compact = text.replace(/[\s​‌‍﻿]+/g, '');
  if (!compact) return fail('empty');
  const m = /CL1-([A-Za-z0-9_-]+)/.exec(compact);
  if (!m) return fail('prefix');

  let bytes;
  try {
    bytes = decodeBase64(m[1]);
  } catch (e) {
    return fail('base64');
  }
  if (bytes.length < 7) return fail('truncated');
  if (bytes[0] !== FORMAT_VERSION) return fail('version');
  const flags = bytes[1];

  let p = 2;
  let rawLength = 0;
  let mul = 1;
  for (;;) {
    if (p >= bytes.length || mul > 0x10000000) return fail('truncated');
    const b = bytes[p++];
    rawLength += (b & 0x7f) * mul;
    mul *= 128;
    if (!(b & 0x80)) break;
  }
  if (rawLength > (opts.maxBytes || DEFAULT_MAX_BYTES)) return fail('too-large');
  if (p + 4 > bytes.length) return fail('truncated');
  const crc = ((bytes[p] << 24) | (bytes[p + 1] << 16) | (bytes[p + 2] << 8) | bytes[p + 3]) >>> 0;
  p += 4;
  const body = bytes.subarray(p);

  let raw;
  if (flags & FLAG_LZ) {
    try {
      raw = lzDecompress(body, rawLength);
    } catch (e) {
      return fail('decompress');
    }
  } else {
    if (body.length !== rawLength) return fail('truncated');
    raw = body;
  }
  if (crc32(raw) !== crc) return fail('checksum');

  let envelope;
  try {
    envelope = JSON.parse(new TextDecoder().decode(raw));
  } catch (e) {
    return fail('json');
  }
  if (!envelope || typeof envelope !== 'object' || envelope.a !== (opts.app || DEFAULT_APP)) return fail('app');
  return { ok: true, data: envelope.d, schema: envelope.s };
}

/**
 * Japanese text for a decodeSaveCode() error code.
 * @param {string} error
 * @returns {string}
 */
export function saveCodeErrorMessage(error) {
  switch (error) {
    case 'empty':
      return 'セーブコードが入力されていません。';
    case 'prefix':
      return 'セーブコードが見つかりません（「CL1-」で始まる文字列を貼りつけてください）。';
    case 'base64':
      return 'セーブコードに使えない文字が混ざっています。コピーし直してください。';
    case 'truncated':
      return 'セーブコードが途中で切れています。最後までコピーできているか確認してください。';
    case 'version':
      return 'このセーブコードは、別の版のゲームで作られたものです。';
    case 'too-large':
      return 'セーブコードが大きすぎます。';
    case 'decompress':
    case 'checksum':
      return 'セーブコードが壊れています（途中で切れているか、余計な文字が混ざっています）。コピーし直してください。';
    case 'json':
      return 'セーブコードの中身を読み取れませんでした。';
    case 'app':
      return 'このセーブコードは、このゲームのものではありません。';
    default:
      return 'セーブコードを読み込めませんでした。';
  }
}
