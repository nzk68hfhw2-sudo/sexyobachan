/**
 * CRC-32 (IEEE 802.3, the same one zip/png use). Pure; shared by the runtime
 * asset loader, the save-code helpers and the Node build tools so both sides
 * always agree on the value.
 */

const TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

/**
 * @param {Uint8Array} bytes
 * @param {number} [seed] previous CRC, to checksum data in several pieces
 * @returns {number} unsigned 32-bit CRC
 */
export function crc32(bytes, seed = 0) {
  let c = ~seed >>> 0;
  for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return ~c >>> 0;
}

/** @param {number} n unsigned 32-bit value @returns {string} 8 lowercase hex digits */
export function hex8(n) {
  return (n >>> 0).toString(16).padStart(8, '0');
}

/** @param {Uint8Array} bytes @returns {string} CRC-32 as 8 hex digits */
export function crc32Hex(bytes) {
  return hex8(crc32(bytes));
}
