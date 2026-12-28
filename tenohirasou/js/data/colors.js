// Colour presets. Everything is stored on a resident as '#rrggbb'.

export const SKIN = [
  '#fde7d6', '#fbd9c0', '#f7cdb0', '#f3c19d', '#eab48a', '#e0a47a',
  '#d39669', '#c4855a', '#b0734b', '#9a623f', '#845235', '#6e432b',
  '#583523', '#45291b', '#f9dccf', '#f2c7b8', '#e8b3a2', '#d99c8c',
  '#f6e2b8', '#e9cf9a', '#c9d8a8', '#a9cfe0', '#d6b8e6', '#f2b6c6',
];

export const HAIR = [
  '#231a17', '#3a2a22', '#4f3626', '#6b4630', '#8a5a36', '#a9743f',
  '#c7954f', '#e0b872', '#efd9a0', '#f4ead0', '#8c8c8c', '#d9d9d9',
  '#7a2e22', '#b5452a', '#e2703a', '#f0a4b8', '#e2577d', '#a05ac0',
  '#5a6fd0', '#4aa7c9', '#52b38a', '#9bc75a', '#f2d34a', '#2e3a55',
];

export const EYE = [
  '#2b1d17', '#4a2f20', '#6b4426', '#8f6331', '#a98a3c', '#5d7a3a',
  '#3f8f6a', '#3d8fa8', '#3f66b8', '#5b4bb0', '#8a4aa8', '#b84a78',
  '#c0453a', '#d9772e', '#6d6d6d', '#1f2a44',
];

export const LIP = [
  '#d98a7a', '#e2707a', '#cf5560', '#b83a4a', '#9c2f45', '#e59aa8',
  '#f0b0a0', '#c97a5a', '#a85a48', '#d8527a', '#7a3550', '#e8a060',
];

export const GLASSES = [
  '#2a2320', '#5a3a28', '#8a8a8a', '#d9b24a', '#b23a3a', '#2f4f8a',
  '#3f7a5a', '#e8dfd0', '#e07aa0', '#7a4aa8',
];

// mix helpers used by the face painter and materials
export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
export const darken = (c, t) => mix(c, '#2a1810', t);
export const lighten = (c, t) => mix(c, '#fff8ee', t);
export function rgba(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export function isHex(s) { return typeof s === 'string' && /^#[0-9a-fA-F]{6}$/.test(s); }
export function luma(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
