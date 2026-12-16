// Faces for the people who talk in the story. They are drawn here with the canvas, once each, so no picture files are needed.

interface Look {
  /** names as they appear at the start of a line, in both languages */ names: readonly string[];
  bg: readonly [string, string]; skin: string; hair: string; eye: string; top: string; trim: string;
  style: 'bob' | 'cap' | 'tails' | 'chief'; // ('tails': short hair tied up at the side, goggles on top)
}
const LOOKS: readonly Look[] = [
  { names: ['コトハ', 'Kotoha'], bg: ['#ffcf8a', '#ff8f5a'], skin: '#ffe0c4', hair: '#7a4a2a', eye: '#a35a1c', top: '#ff7a3c', trim: '#fff3d6', style: 'bob' },
  { names: ['ゲン', 'Gen'], bg: ['#8fd3ff', '#2f6fb0'], skin: '#e0a878', hair: '#b9bcc4', eye: '#3a3a44', top: '#274a72', trim: '#f2c14e', style: 'cap' },
  { names: ['ミオ', 'Mio'], bg: ['#b6fff0', '#2bb5a6'], skin: '#ffe6d2', hair: '#c4533a', eye: '#1c8f9a', top: '#f4f7fb', trim: '#2bb5a6', style: 'tails' },
  { names: ['タキ署長', 'Chief Taki'], bg: ['#c9d2ff', '#3b4aa8'], skin: '#f0c8a0', hair: '#2a2a33', eye: '#2a2a33', top: '#1d2a5c', trim: '#ffd84a', style: 'chief' },
];

function draw(k: Look): string {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); if (!g) return '';
  const el = (x: number, y: number, rx: number, ry: number, col: string): void => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const bgc = g.createLinearGradient(0, 0, 0, 128); bgc.addColorStop(0, k.bg[0]); bgc.addColorStop(1, k.bg[1]);
  g.fillStyle = bgc; g.fillRect(0, 0, 128, 128);
  // hair behind the head
  if (k.style === 'bob') { el(64, 62, 40, 44, k.hair); }
  if (k.style === 'tails') { el(64, 56, 37, 38, k.hair); el(100, 40, 12, 16, k.hair); }
  // shoulders and collar
  g.fillStyle = k.top; g.beginPath(); g.moveTo(8, 128); g.quadraticCurveTo(14, 96, 48, 92); g.lineTo(80, 92); g.quadraticCurveTo(114, 96, 120, 128); g.closePath(); g.fill();
  g.fillStyle = k.trim; g.beginPath(); g.moveTo(50, 92); g.lineTo(64, 112); g.lineTo(78, 92); g.lineTo(72, 90); g.lineTo(64, 102); g.lineTo(56, 90); g.closePath(); g.fill();
  if (k.style === 'chief') { g.fillStyle = k.trim; g.fillRect(22, 104, 16, 5); g.fillRect(90, 104, 16, 5); }
  // neck, ears, face
  g.fillStyle = k.skin; g.fillRect(55, 78, 18, 18);
  el(33, 62, 5, 8, k.skin); el(95, 62, 5, 8, k.skin);
  el(64, 60, 31, 34, k.skin);
  // hair in front, hats
  g.fillStyle = k.hair;
  if (k.style === 'bob') { g.beginPath(); g.moveTo(30, 62); g.quadraticCurveTo(28, 22, 64, 22); g.quadraticCurveTo(100, 22, 98, 62); g.quadraticCurveTo(92, 40, 70, 38); g.quadraticCurveTo(50, 50, 30, 62); g.fill(); }
  if (k.style === 'tails') { g.beginPath(); g.moveTo(31, 58); g.quadraticCurveTo(30, 22, 64, 22); g.quadraticCurveTo(98, 22, 97, 58); g.quadraticCurveTo(84, 44, 64, 42); g.quadraticCurveTo(44, 44, 31, 58); g.fill();
    g.strokeStyle = '#f2c14e'; g.lineWidth = 5; g.beginPath(); g.arc(64, 44, 33, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); // the goggles she keeps pushed up
    el(50, 27, 9, 7, '#f2c14e'); el(78, 27, 9, 7, '#f2c14e'); el(50, 27, 6, 4.5, '#bff4ff'); el(78, 27, 6, 4.5, '#bff4ff'); }
  if (k.style === 'cap') { g.fillRect(33, 46, 6, 14); g.fillRect(89, 46, 6, 14); // grey at the temples
    g.fillStyle = k.top; g.beginPath(); g.moveTo(31, 46); g.quadraticCurveTo(32, 18, 64, 18); g.quadraticCurveTo(96, 18, 97, 46); g.closePath(); g.fill();
    g.fillStyle = '#16304e'; g.beginPath(); g.moveTo(28, 46); g.lineTo(100, 46); g.quadraticCurveTo(108, 50, 100, 53); g.lineTo(28, 53); g.closePath(); g.fill();
    el(64, 33, 7, 6, k.trim); }
  if (k.style === 'chief') { g.fillRect(32, 44, 7, 16); g.fillRect(89, 44, 7, 16);
    g.fillStyle = k.top; g.beginPath(); g.moveTo(26, 42); g.quadraticCurveTo(30, 12, 64, 12); g.quadraticCurveTo(98, 12, 102, 42); g.closePath(); g.fill();
    g.fillStyle = '#0e1638'; g.beginPath(); g.moveTo(28, 42); g.lineTo(100, 42); g.quadraticCurveTo(106, 49, 96, 51); g.lineTo(32, 51); g.quadraticCurveTo(22, 49, 28, 42); g.fill();
    g.fillStyle = k.trim; g.fillRect(30, 38, 68, 4);
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 9; g.lineTo(64 + Math.cos(a) * r, 27 + Math.sin(a) * r); } g.closePath(); g.fill(); }
  // eyes, brows, cheeks, mouth
  const big = k.style === 'bob' || k.style === 'tails';
  for (const x of [51, 77]) {
    el(x, 64, big ? 6.5 : 5, big ? 8 : 4.5, '#fff'); el(x, 65, big ? 5 : 3.6, big ? 6.5 : 3.8, k.eye); el(x, 66, 2.4, big ? 3.4 : 2.2, '#16121f'); el(x - 1.6, 62, 1.7, 1.9, '#fff');
    g.strokeStyle = big ? k.hair : '#3a3038'; g.lineWidth = big ? 2 : 3.4; g.lineCap = 'round';
    g.beginPath(); if (big) { g.moveTo(x - 7, 53); g.quadraticCurveTo(x, 50, x + 7, 53); } else { g.moveTo(x - 7, 56 + (x < 64 ? -1 : 1) * (k.style === 'chief' ? 1.5 : 0)); g.lineTo(x + 7, 56 + (x < 64 ? 1 : -1) * (k.style === 'chief' ? 1.5 : 0)); } g.stroke();
  }
  if (big) { g.globalAlpha = 0.45; el(43, 75, 6, 3.5, '#ff8a8a'); el(85, 75, 6, 3.5, '#ff8a8a'); g.globalAlpha = 1; }
  g.strokeStyle = '#8a3b33'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath();
  if (big) { g.arc(64, 78, 7, 0.15 * Math.PI, 0.85 * Math.PI); } else { g.moveTo(57, 83); g.quadraticCurveTo(64, k.style === 'cap' ? 87 : 84, 71, 83); }
  g.stroke();
  if (k.style === 'cap') { g.fillStyle = k.hair; g.beginPath(); g.moveTo(40, 72); g.quadraticCurveTo(44, 96, 64, 97); g.quadraticCurveTo(84, 96, 88, 72); g.quadraticCurveTo(82, 86, 72, 80); g.quadraticCurveTo(64, 76, 56, 80); g.quadraticCurveTo(46, 86, 40, 72); g.fill(); // a short grey beard
    g.strokeStyle = '#8a3b33'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(58, 85); g.quadraticCurveTo(64, 88, 70, 85); g.stroke(); }
  if (k.style === 'chief') { g.fillStyle = k.hair; g.beginPath(); g.moveTo(52, 79); g.quadraticCurveTo(64, 73, 76, 79); g.quadraticCurveTo(64, 78, 52, 79); g.fill(); g.fillRect(53, 76.5, 22, 3); } // a neat moustache
  return c.toDataURL('image/png');
}

const cache = new Map<Look, string>();
/** Splits "コトハ：こんにちは" / "Kotoha: Hello" into the speaker, the speaker's face (a data URL) and what is said.
 * A line nobody in the list says comes back whole, with no face. */
export function speakerOf(line: string): { name: string; face: string; text: string } {
  const m = /^([^：:]{1,14})[：:]\s*/.exec(line);
  if (m) for (const k of LOOKS) if (k.names.includes(m[1])) {
    let f = cache.get(k); if (f === undefined) { f = draw(k); cache.set(k, f); }
    return { name: m[1], face: f, text: line.slice(m[0].length) };
  }
  return { name: '', face: '', text: line };
}
