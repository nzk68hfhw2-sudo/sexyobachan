#!/usr/bin/env node
/**
 * pack-assets: turns any binary / JSON / text / image file into "script chunks"
 * that the game can load with a plain <script> tag (fetch/XHR do not work
 * inside the Gravity app).
 *
 * A chunk is a tiny JS file:
 *     window.__clinicAsset&&window.__clinicAsset("<key>","<payload>");
 * where <payload> is base64 (binary) or the text itself (JSON / text that fits
 * in one part). Files larger than `partBytes` (default 1.5 MB) are split into
 * numbered parts (<name>.p0.js, <name>.p1.js, ...) that the loader reassembles.
 *
 * Images are ALSO copied as plain files (loaded by <img crossorigin>); their
 * chunk is only a fallback for hosts without CORS headers and for file://.
 *
 * Library:  packBuffer(), packDirectory(), writePacked(), PROBE_PNG
 * CLI:      node tools/pack-assets.mjs <file|dir>... [--out=dist] [--group=main]
 *                [--part-bytes=1500000] [--prefix=some/dir/] [--no-image-chunks]
 *           Writes <out>/assets/** and prints the manifest entries as JSON.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32Hex } from '../src/boot/checksum.js';

export const DEFAULT_PART_BYTES = 1500000;
export const ASSET_DIR = 'assets';

const IMAGE_MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' };
const TEXT_EXT = new Set(['.txt', '.csv', '.tsv', '.glsl', '.vert', '.frag', '.md', '.svg', '.xml']);

/** 1x1 transparent PNG: the loader probes it to tell "host down" from "one file missing". */
export const PROBE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);
export const PROBE_FILE = ASSET_DIR + '/_probe.png';

/** @param {string} name logical asset name, e.g. "demo/blob.bin" */
export function assertValidName(name) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(name) || name.includes('..') || name.includes('//')) {
    throw new Error(`asset name "${name}" is not URL-safe (allowed: A-Z a-z 0-9 . _ - /)`);
  }
}

/** JS string literal that is safe in every engine (U+2028/2029 escaped, ASCII only). */
function jsString(text) {
  return JSON.stringify(text).replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}

function chunkSource(key, payloadLiteral, comment) {
  return `/* clinic asset chunk: ${comment} */\nwindow.__clinicAsset&&window.__clinicAsset(${JSON.stringify(key)},${payloadLiteral});\n`;
}

/**
 * @typedef {Object} PackedAsset
 * @property {string} name
 * @property {Object} entry   manifest entry (see docs-dev/stage0_boot.md)
 * @property {Array<{file: string, content: Buffer|string}>} files files to write below the output dir
 */

/**
 * Pack one file held in memory.
 * @param {string} name logical name (also decides the type by its extension)
 * @param {Buffer|Uint8Array} bytes
 * @param {{partBytes?: number, group?: string, imageChunks?: boolean}} [opts]
 * @returns {PackedAsset}
 */
export function packBuffer(name, bytes, opts = {}) {
  assertValidName(name);
  const partBytes = Math.max(1024, opts.partBytes || DEFAULT_PART_BYTES);
  const group = opts.group || 'main';
  const ext = path.extname(name).toLowerCase();
  let buf = Buffer.from(bytes);
  /** @type {Array<{file: string, content: Buffer|string}>} */
  const files = [];

  let type = 'binary';
  if (IMAGE_MIME[ext]) type = 'image';
  else if (ext === '.json') type = 'json';
  else if (TEXT_EXT.has(ext)) type = 'text';

  if (type === 'json') {
    // Minify, and fail the build early when the JSON is broken.
    let parsed;
    try {
      parsed = JSON.parse(buf.toString('utf8'));
    } catch (e) {
      throw new Error(`${name}: invalid JSON (${e.message})`);
    }
    buf = Buffer.from(JSON.stringify(parsed), 'utf8');
  }

  /** @type {any} */
  const entry = { type, bytes: buf.length, crc: crc32Hex(buf), group };
  const base = `${ASSET_DIR}/${name}`;

  if (type === 'image') {
    entry.file = base;
    entry.mime = IMAGE_MIME[ext];
    files.push({ file: base, content: buf });
    if (opts.imageChunks === false) return { name, entry, files };
  }

  if ((type === 'json' || type === 'text') && buf.length <= partBytes) {
    entry.enc = 'text';
    entry.parts = [{ key: name, file: base + '.js', bytes: buf.length }];
    files.push({ file: base + '.js', content: chunkSource(name, jsString(buf.toString('utf8')), `${name} (text)`) });
    return { name, entry, files };
  }

  entry.enc = 'b64';
  entry.parts = [];
  const count = Math.max(1, Math.ceil(buf.length / partBytes));
  for (let i = 0; i < count; i++) {
    const slice = buf.subarray(i * partBytes, Math.min(buf.length, (i + 1) * partBytes));
    const key = count === 1 ? name : `${name}#${i}`;
    const file = count === 1 ? base + '.js' : `${base}.p${i}.js`;
    entry.parts.push({ key, file, bytes: slice.length });
    files.push({ file, content: chunkSource(key, '"' + slice.toString('base64') + '"', `${name} part ${i + 1}/${count}`) });
  }
  return { name, entry, files };
}

function walk(dir, rel = '') {
  /** @type {string[]} */
  let out = [];
  for (const d of fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (d.name.startsWith('.') || d.name.startsWith('_')) continue; // hidden / work-in-progress files are not shipped
    const r = rel ? rel + '/' + d.name : d.name;
    if (d.isDirectory()) out = out.concat(walk(dir, r));
    else if (d.isFile()) out.push(r);
  }
  return out;
}

/**
 * Pack every file below `dir` (names are paths relative to `dir`).
 * @param {string} dir
 * @param {{partBytes?: number, group?: string, imageChunks?: boolean, prefix?: string}} [opts]
 * @returns {PackedAsset[]}
 */
export function packDirectory(dir, opts = {}) {
  return walk(dir).map((rel) => packBuffer((opts.prefix || '') + rel, fs.readFileSync(path.join(dir, rel)), opts));
}

/**
 * Write packed assets below `outDir` and return the manifest object.
 * @param {PackedAsset[]} packed
 * @param {string} outDir e.g. ".../dist"
 * @returns {{format: number, probe: string, totalBytes: number, chunkCount: number, assets: Object<string, any>}}
 */
export function writePacked(packed, outDir) {
  /** @type {Object<string, any>} */
  const assets = {};
  let totalBytes = 0;
  let chunkCount = 0;
  const seenFiles = new Set();
  for (const p of packed) {
    if (assets[p.name]) throw new Error(`asset "${p.name}" is defined twice`);
    assets[p.name] = p.entry;
    totalBytes += p.entry.bytes;
    chunkCount += p.entry.type === 'image' ? 1 : p.entry.parts.length;
    for (const f of p.files) {
      if (seenFiles.has(f.file)) throw new Error(`two assets produce the same file ${f.file}`);
      seenFiles.add(f.file);
      const abs = path.join(outDir, f.file);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, f.content);
    }
  }
  const probeAbs = path.join(outDir, PROBE_FILE);
  fs.mkdirSync(path.dirname(probeAbs), { recursive: true });
  fs.writeFileSync(probeAbs, PROBE_PNG);
  return { format: 1, probe: PROBE_FILE, totalBytes, chunkCount, assets };
}

// ------------------------------------------------------------------- CLI
function main(argv) {
  const inputs = [];
  const opt = { out: 'dist', group: 'main', partBytes: DEFAULT_PART_BYTES, prefix: '', imageChunks: true };
  for (const a of argv) {
    let m;
    if ((m = /^--out=(.+)$/.exec(a))) opt.out = m[1];
    else if ((m = /^--group=(.+)$/.exec(a))) opt.group = m[1];
    else if ((m = /^--part-bytes=(\d+)$/.exec(a))) opt.partBytes = +m[1];
    else if ((m = /^--prefix=(.*)$/.exec(a))) opt.prefix = m[1];
    else if (a === '--no-image-chunks') opt.imageChunks = false;
    else if (a === '-h' || a === '--help' || a.startsWith('--')) {
      console.log('usage: node tools/pack-assets.mjs <file|dir>... [--out=dist] [--group=main] [--part-bytes=1500000] [--prefix=dir/] [--no-image-chunks]');
      process.exit(a.startsWith('--h') || a === '-h' ? 0 : 1);
    } else inputs.push(a);
  }
  if (!inputs.length) {
    console.error('pack-assets: no input files');
    process.exit(1);
  }
  /** @type {PackedAsset[]} */
  let packed = [];
  for (const input of inputs) {
    const st = fs.statSync(input);
    if (st.isDirectory()) packed = packed.concat(packDirectory(input, opt));
    else packed.push(packBuffer(opt.prefix + path.basename(input), fs.readFileSync(input), opt));
  }
  const manifest = writePacked(packed, opt.out);
  console.log(JSON.stringify(manifest, null, 2));
  console.error(`pack-assets: ${packed.length} asset(s), ${manifest.chunkCount} chunk(s), ${manifest.totalBytes} bytes -> ${path.join(opt.out, ASSET_DIR)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
