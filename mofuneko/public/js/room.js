// Room background + a window that follows the real clock and season.
import { ROOM_ITEMS } from './data.js';
import { rng, shade, heartPath, starPath } from './catdraw.js';

const TAU = Math.PI * 2;

export function seasonOf(date = new Date()) {
  const m = date.getMonth() + 1;
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}
export function phaseOf(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h >= 5 && h < 7) return 'dawn';
  if (h >= 7 && h < 16) return 'day';
  if (h >= 16 && h < 18.5) return 'evening';
  return 'night';
}
export function isNight(date = new Date()) { const h = date.getHours(); return h >= 19 || h < 5; }
export function moonPhase(date = new Date()) {
  const synodic = 29.530588853;
  const ref = Date.UTC(2000, 0, 6, 18, 14);
  const days = (date.getTime() - ref) / 86400000;
  return ((days % synodic) + synodic) % synodic / synodic; // 0 new, 0.5 full
}

const SKY = {
  dawn: ['#f7b9cf', '#fde2c4'],
  day: ['#9fd3f4', '#e3f4ff'],
  evening: ['#b79ad8', '#f8b58b'],
  night: ['#262a5c', '#4a4f8e'],
};

export class Room {
  constructor() {
    this.layer = document.createElement('canvas');
    this.key = '';
    this.parts = [];
    this.R = rng(99);
  }

  layout(W, H) {
    const win = { x: W * 0.53, y: H * 0.075, w: W * 0.4, h: Math.min(H * 0.3, W * 0.44) };
    return { W, H, floorY: H * 0.64, win };
  }

  // static layer: wall, floor, rug, furniture, window frame (sky is drawn live)
  build(W, H, dpr, deco) {
    const key = [W, H, dpr, deco.wall, deco.floor, deco.rug, (deco.furniture || []).join(','), seasonOf()].join('|');
    if (key === this.key) return;
    this.key = key;
    this.L = this.layout(W, H);
    const c = this.layer;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const { floorY, win } = this.L;
    const wall = ROOM_ITEMS.find((i) => i.id === deco.wall) || ROOM_ITEMS[0];
    const floor = ROOM_ITEMS.find((i) => i.id === deco.floor) || ROOM_ITEMS.find((i) => i.kind === 'floor');
    const R = rng(7);

    // wall
    const wg = g.createLinearGradient(0, 0, 0, floorY);
    wg.addColorStop(0, wall.colors[0]); wg.addColorStop(1, shade(wall.colors[0], -0.03));
    g.fillStyle = wg; g.fillRect(0, 0, W, floorY);
    g.fillStyle = wall.colors[1];
    const u = Math.max(18, W / 18);
    switch (wall.pattern) {
      case 'stripe': for (let x = 0; x < W; x += u * 1.6) g.fillRect(x, 0, u * 0.6, floorY); break;
      case 'dot': for (let y = u * 0.6, r = 0; y < floorY; y += u, r++) for (let x = (r % 2) * u / 2 + u * 0.3; x < W; x += u) { g.beginPath(); g.arc(x, y, u * 0.16, 0, TAU); g.fill(); } break;
      case 'star': for (let y = u * 0.7, r = 0; y < floorY; y += u * 1.3, r++) for (let x = (r % 2) * u * 0.7 + u * 0.4; x < W; x += u * 1.4) { g.beginPath(); starPath(g, x, y, u * 0.22); g.fill(); } break;
      case 'heart': for (let y = u * 0.7, r = 0; y < floorY; y += u * 1.3, r++) for (let x = (r % 2) * u * 0.7 + u * 0.4; x < W; x += u * 1.4) { g.beginPath(); heartPath(g, x, y, u * 0.5); g.fill(); } break;
      case 'cloud': for (let i = 0; i < 9; i++) { const x = R() * W, y = R() * floorY * 0.9; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + k * u * 0.45, y + (k % 2) * u * 0.1, u * (0.35 + (k % 2) * 0.1), 0, TAU); g.fill(); } } break;
    }
    // wainscot
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.fillRect(0, floorY - H * 0.09, W, H * 0.09);
    g.fillStyle = 'rgba(0,0,0,0.04)';
    g.fillRect(0, floorY - H * 0.09, W, 3);
    for (let x = W * 0.05; x < W; x += W * 0.16) { g.strokeStyle = 'rgba(0,0,0,0.035)'; g.lineWidth = 2; g.strokeRect(x, floorY - H * 0.075, W * 0.12, H * 0.06); }

    // floor
    const fg = g.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, shade(floor.colors[0], -0.04)); fg.addColorStop(1, floor.colors[0]);
    g.fillStyle = fg; g.fillRect(0, floorY, W, H - floorY);
    g.strokeStyle = floor.colors[1]; g.fillStyle = floor.colors[1];
    if (floor.pattern === 'wood') {
      g.lineWidth = 1.5;
      for (let y = floorY, i = 0; y < H; i++) { const hgt = 10 + i * 5; y += hgt; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (i * 53) % 90; x < W; x += 120 + (i * 17) % 60) { g.beginPath(); g.moveTo(x, y - hgt); g.lineTo(x, y); g.stroke(); } }
    } else if (floor.pattern === 'check') {
      for (let y = floorY, i = 0; y < H; i++) { const hgt = 14 + i * 6; for (let x = 0, j = 0; x < W; x += 40, j++) if ((i + j) % 2) g.fillRect(x, y, 40, hgt); y += hgt; }
    } else if (floor.pattern === 'fluffy') {
      for (let i = 0; i < 260; i++) { g.globalAlpha = 0.5; g.beginPath(); g.arc(R() * W, floorY + R() * (H - floorY), 1.5 + R() * 2.5, 0, TAU); g.fill(); }
      g.globalAlpha = 1;
    }
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(0, floorY - 4, W, 5);
    g.fillStyle = 'rgba(120,90,100,0.08)'; g.fillRect(0, floorY + 1, W, 6);

    // rug
    const rug = ROOM_ITEMS.find((i) => i.id === deco.rug);
    if (rug && rug.colors) {
      const cx = W * 0.5, cy = H * 0.89, rx = W * 0.4, ry = H * 0.075;
      rug.colors.forEach((col, i) => {
        const k = 1 - i / (rug.colors.length + 0.5);
        g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx * k, ry * k, 0, 0, TAU); g.fill();
      });
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.setLineDash([4, 6]); g.lineWidth = 2;
      g.beginPath(); g.ellipse(cx, cy, rx * 0.9, ry * 0.86, 0, 0, TAU); g.stroke(); g.setLineDash([]);
    }

    const furn = new Set(deco.furniture || []);
    if (furn.has('fur_frame')) this._frame(g, W * 0.08, H * 0.1, Math.min(W * 0.24, H * 0.16));
    if (furn.has('fur_tower')) this._tower(g, W * 0.03, floorY + H * 0.08, W * 0.2, H * 0.42);
    if (furn.has('fur_shelf')) this._shelf(g, W * 0.68, H * 0.47, W * 0.28, furn.has('fur_lamp'));
    else if (furn.has('fur_lamp')) this._lamp(g, W * 0.86, floorY + H * 0.06, H * 0.2);
    if (furn.has('fur_plant')) this._plant(g, furn.has('fur_shelf') ? W * 0.9 : W * 0.88, floorY + H * 0.12, H * 0.22);
    if (furn.has('fur_cushion')) this._cushion(g, W * 0.5, H * 0.905, W * 0.34);
    this.lampOn = furn.has('fur_lamp');
  }

  _frame(g, x, y, s) {
    g.fillStyle = '#f2d3b0'; g.beginPath(); g.roundRect(x, y, s, s * 0.8, 8); g.fill();
    g.fillStyle = '#e9f6fb'; g.beginPath(); g.roundRect(x + 6, y + 6, s - 12, s * 0.8 - 12, 4); g.fill();
    // fish
    g.fillStyle = '#8fc4ec';
    const cx = x + s / 2, cy = y + s * 0.4;
    g.beginPath(); g.ellipse(cx, cy, s * 0.22, s * 0.12, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(cx + s * 0.18, cy); g.lineTo(cx + s * 0.34, cy - s * 0.1); g.lineTo(cx + s * 0.34, cy + s * 0.1); g.fill();
    g.fillStyle = '#334'; g.beginPath(); g.arc(cx - s * 0.12, cy - s * 0.02, 2, 0, TAU); g.fill();
  }
  _tower(g, x, bottom, w, h) {
    g.fillStyle = '#e8d3b7';
    g.fillRect(x + w * 0.42, bottom - h, w * 0.16, h);
    g.strokeStyle = '#d6bb98'; g.lineWidth = 2;
    for (let y = bottom - h; y < bottom; y += 7) { g.beginPath(); g.moveTo(x + w * 0.42, y); g.lineTo(x + w * 0.58, y + 4); g.stroke(); }
    for (const [k, ww] of [[0, 1], [0.45, 0.8], [0.95, 0.9]]) {
      g.fillStyle = '#f6b7c8'; g.beginPath(); g.roundRect(x + w * (1 - ww) / 2, bottom - h * (1 - k) - 10 + (k === 0.95 ? 0 : 0), w * ww, 14, 7); g.fill();
    }
    g.fillStyle = '#f9cdd9'; g.beginPath(); g.ellipse(x + w / 2, bottom - h - 4, w * 0.48, 12, 0, Math.PI, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + w * 0.8, bottom - h * 0.55 + 18, 6, 0, TAU); g.fill();
    g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x + w * 0.8, bottom - h * 0.55 + 4); g.lineTo(x + w * 0.8, bottom - h * 0.55 + 12); g.stroke();
  }
  _shelf(g, x, y, w, lamp) {
    g.fillStyle = '#e8c9a6'; g.beginPath(); g.roundRect(x, y, w, 10, 5); g.fill();
    const cols = ['#f4a6b8', '#a6d4f4', '#f8dc8c', '#b8e3c6', '#cdb8ef'];
    let bx = x + 8;
    for (let i = 0; i < 5; i++) { const bw = 9 + (i % 2) * 4, bh = 26 + (i * 7) % 14; g.fillStyle = cols[i]; g.beginPath(); g.roundRect(bx, y - bh, bw, bh, 3); g.fill(); bx += bw + 2; }
    if (lamp) this._lamp(g, x + w * 0.78, y, w * 0.42);
  }
  _lamp(g, x, bottom, h) {
    g.fillStyle = '#f5e2c8'; g.beginPath(); g.ellipse(x, bottom - h * 0.12, h * 0.17, h * 0.13, 0, 0, TAU); g.fill();
    g.fillStyle = '#c9a98a'; g.fillRect(x - 2, bottom - h * 0.55, 4, h * 0.45);
    g.fillStyle = '#fde9b6'; g.beginPath(); g.moveTo(x - h * 0.22, bottom - h * 0.5); g.lineTo(x + h * 0.22, bottom - h * 0.5); g.lineTo(x + h * 0.14, bottom - h * 0.85); g.lineTo(x - h * 0.14, bottom - h * 0.85); g.closePath(); g.fill();
    this.lampPos = [x, bottom - h * 0.6, h];
  }
  _plant(g, x, bottom, h) {
    g.fillStyle = '#7cc49a';
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.32;
      g.save(); g.translate(x, bottom - h * 0.32); g.rotate(a + Math.PI / 2);
      g.beginPath(); g.ellipse(0, -h * 0.28, h * 0.08, h * 0.3, 0, 0, TAU); g.fill(); g.restore();
    }
    g.fillStyle = '#f4b8a0'; g.beginPath(); g.moveTo(x - h * 0.2, bottom - h * 0.35); g.lineTo(x + h * 0.2, bottom - h * 0.35); g.lineTo(x + h * 0.15, bottom); g.lineTo(x - h * 0.15, bottom); g.closePath(); g.fill();
    g.fillStyle = '#f8cdbb'; g.fillRect(x - h * 0.21, bottom - h * 0.37, h * 0.42, h * 0.07);
  }
  _cushion(g, cx, cy, w) {
    g.fillStyle = '#c9b8ee'; g.beginPath(); g.ellipse(cx, cy, w * 0.55, w * 0.13, 0, 0, TAU); g.fill();
    g.fillStyle = '#ddd1f6'; g.beginPath(); g.ellipse(cx, cy - w * 0.03, w * 0.48, w * 0.09, 0, 0, TAU); g.fill();
  }

  // live parts: sky inside the window + falling particles + frame on top
  drawWindow(ctx, t, date = new Date(), events = {}) {
    const { win } = this.L;
    const season = seasonOf(date), phase = phaseOf(date);
    const { x, y, w, h } = win;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
    const [top, bot] = SKY[phase];
    const sg = ctx.createLinearGradient(0, y, 0, y + h);
    sg.addColorStop(0, top); sg.addColorStop(1, bot);
    ctx.fillStyle = sg; ctx.fillRect(x, y, w, h);
    const hour = date.getHours() + date.getMinutes() / 60;

    if (phase === 'night') {
      const R = rng(5);
      for (let i = 0; i < 26; i++) {
        const sx = x + R() * w, sy = y + R() * h * 0.7;
        const a = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.8 + R()) + i));
        ctx.fillStyle = `rgba(255,250,220,${a})`;
        ctx.beginPath(); starPath(ctx, sx, sy, 1.5 + R() * 2); ctx.fill();
      }
      this._moon(ctx, x + w * 0.74, y + h * 0.27, Math.min(w, h) * 0.13, moonPhase(date));
    } else {
      // sun position along an arc through the day
      const k = Math.min(1, Math.max(0, (hour - 5) / 14));
      const sx = x + w * (0.12 + k * 0.76), sy = y + h * (0.75 - Math.sin(k * Math.PI) * 0.55);
      const sunC = phase === 'evening' ? '#ffb46b' : phase === 'dawn' ? '#ffc7a0' : '#fff1a6';
      const gl = ctx.createRadialGradient(sx, sy, 2, sx, sy, h * 0.3);
      gl.addColorStop(0, sunC); gl.addColorStop(0.3, sunC + 'aa'); gl.addColorStop(1, sunC + '00');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sx, sy, h * 0.3, 0, TAU); ctx.fill();
      ctx.fillStyle = sunC; ctx.beginPath(); ctx.arc(sx, sy, h * 0.08, 0, TAU); ctx.fill();
      // clouds drifting
      ctx.fillStyle = phase === 'evening' ? 'rgba(255,220,230,0.85)' : 'rgba(255,255,255,0.92)';
      for (let i = 0; i < 3; i++) {
        const cx = x + ((t * (6 + i * 3) + i * w * 0.45) % (w + 120)) - 60, cy = y + h * (0.18 + i * 0.13);
        for (let k2 = 0; k2 < 4; k2++) { ctx.beginPath(); ctx.arc(cx + k2 * 13, cy + (k2 % 2) * 3, 9 + (k2 % 2) * 4, 0, TAU); ctx.fill(); }
      }
    }
    if (events.shootingStar && phase === 'night') {
      const p = events.shootingStar.p;
      const sx = x + w * (0.9 - p * 0.8), sy = y + h * (0.1 + p * 0.4);
      const tg = ctx.createLinearGradient(sx, sy, sx + 50, sy - 25);
      tg.addColorStop(0, 'rgba(255,255,230,1)'); tg.addColorStop(1, 'rgba(255,255,230,0)');
      ctx.strokeStyle = tg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 50, sy - 25); ctx.stroke();
    }

    // outside scenery: hills + tree by season
    const night = phase === 'night';
    const hill = { spring: '#bfe3b4', summer: '#8fd19b', autumn: '#e8c08e', winter: '#f4f7fb' }[season];
    ctx.fillStyle = night ? shade(hill, -0.45) : hill;
    ctx.beginPath(); ctx.moveTo(x, y + h);
    for (let i = 0; i <= 10; i++) ctx.lineTo(x + (w * i) / 10, y + h * (0.8 - Math.sin(i * 0.9) * 0.05 - (i % 3) * 0.015));
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    // little houses
    for (let i = 0; i < 3; i++) {
      const hx = x + w * (0.12 + i * 0.3), hy = y + h * 0.78;
      ctx.fillStyle = night ? '#5a5a86' : ['#fbd7df', '#fff1cf', '#d7ecfb'][i];
      ctx.fillRect(hx, hy - 12, 18, 12);
      ctx.fillStyle = night ? '#46466e' : ['#e88a9e', '#e9a96c', '#86b3e0'][i];
      ctx.beginPath(); ctx.moveTo(hx - 3, hy - 12); ctx.lineTo(hx + 9, hy - 21); ctx.lineTo(hx + 21, hy - 12); ctx.fill();
      ctx.fillStyle = night ? '#ffe9a0' : 'rgba(255,255,255,0.8)';
      ctx.fillRect(hx + 6, hy - 9, 5, 5);
      if (season === 'winter') { ctx.fillStyle = '#ffffff'; ctx.fillRect(hx - 3, hy - 14, 24, 3); }
    }
    // tree branch at the window corner
    this._branch(ctx, x, y, w, h, season, night);

    // falling things
    const fall = { spring: 'petal', autumn: 'leaf', winter: 'snow' }[season];
    if (fall) {
      const R = rng(11);
      const n = season === 'winter' ? 38 : 12;
      for (let i = 0; i < n; i++) {
        const speed = 10 + R() * 18, ph = R() * 100;
        const px = x + ((R() * w + Math.sin(t * 0.8 + i) * 12) % w);
        const py = y + ((t * speed + ph * 7) % (h + 20)) - 10;
        if (fall === 'snow') { ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(px, py, 1.5 + R() * 2.2, 0, TAU); ctx.fill(); }
        else {
          ctx.save(); ctx.translate(px, py); ctx.rotate(t * 2 + i);
          ctx.fillStyle = fall === 'petal' ? '#f9bcd0' : ['#f0a35e', '#e8774f', '#f3c55a'][i % 3];
          ctx.beginPath(); ctx.ellipse(0, 0, 4, 2.4, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
      }
      if (season === 'winter') { // snow piled on the sill
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(x, y + h);
        for (let i = 0; i <= 12; i++) ctx.lineTo(x + (w * i) / 12, y + h - 6 - Math.sin(i * 1.7) * 2);
        ctx.lineTo(x + w, y + h); ctx.fill();
      }
    }
    if (season === 'summer' && night) { // fireflies
      for (let i = 0; i < 6; i++) {
        const fx = x + w * (0.2 + 0.6 * ((Math.sin(t * 0.3 + i * 2) + 1) / 2)), fy = y + h * (0.55 + 0.15 * Math.sin(t * 0.5 + i));
        ctx.fillStyle = `rgba(230,255,150,${0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))})`;
        ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, TAU); ctx.fill();
      }
    }
    if (events.bird && !night) this._bird(ctx, x + w * events.bird.x, y + h * 0.88, t);
    ctx.restore();

    // frame
    ctx.strokeStyle = '#fffdf9'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h * 0.48); ctx.lineTo(x + w, y + h * 0.48); ctx.stroke();
    ctx.strokeStyle = 'rgba(180,140,150,0.2)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x - 5, y - 5, w + 10, h + 10, 17); ctx.stroke();
    // sill
    ctx.fillStyle = '#fffaf3'; ctx.beginPath(); ctx.roundRect(x - 14, y + h + 2, w + 28, 11, 5); ctx.fill();
    ctx.fillStyle = 'rgba(160,120,130,0.12)'; ctx.fillRect(x - 10, y + h + 13, w + 20, 4);
    // curtains
    for (const side of [-1, 1]) {
      const cx = side < 0 ? x - 16 : x + w + 16;
      const cg = ctx.createLinearGradient(cx - 22, 0, cx + 22, 0);
      cg.addColorStop(0, '#f8c6d4'); cg.addColorStop(0.5, '#fbdbe4'); cg.addColorStop(1, '#f5b9cb');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(cx - 20, y - 18);
      ctx.lineTo(cx + 20, y - 18);
      ctx.quadraticCurveTo(cx + 8 * -side + Math.sin(t * 0.8) * 2, y + h * 0.5, cx + 18, y + h + 26);
      ctx.lineTo(cx - 18, y + h + 26);
      ctx.quadraticCurveTo(cx - 8 * side, y + h * 0.5, cx - 20, y - 18);
      ctx.fill();
      ctx.fillStyle = '#f39ab3'; ctx.beginPath(); ctx.roundRect(cx - 21, y + h * 0.55, 42, 7, 3); ctx.fill();
    }
    ctx.fillStyle = '#e7c8a8'; ctx.beginPath(); ctx.roundRect(x - 50, y - 24, w + 100, 8, 4); ctx.fill();
  }

  _moon(ctx, cx, cy, r, ph) {
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 2.4);
    glow.addColorStop(0, 'rgba(255,250,210,0.35)'); glow.addColorStop(1, 'rgba(255,250,210,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, r * 2.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    // shadow: an ellipse that sweeps across the disc
    const illum = ph <= 0.5 ? ph * 2 : (1 - ph) * 2; // 0 new .. 1 full
    if (illum < 0.97) {
      ctx.beginPath(); ctx.arc(cx, cy, r + 0.5, 0, TAU); ctx.clip();
      ctx.fillStyle = 'rgba(38,42,92,0.9)';
      const dir = ph < 0.5 ? -1 : 1; // waxing: lit on the right, shadow slides left
      ctx.beginPath();
      ctx.arc(cx + dir * r * 2.1 * illum, cy, r * 1.03, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  _branch(ctx, x, y, w, h, season, night) {
    ctx.strokeStyle = night ? '#4a3a48' : '#a98472'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 4, y + h * 0.12); ctx.quadraticCurveTo(x + w * 0.2, y + h * 0.1, x + w * 0.36, y + h * 0.22); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w * 0.18, y + h * 0.12); ctx.lineTo(x + w * 0.24, y + h * 0.02); ctx.stroke();
    const col = { spring: '#f9bcd0', summer: '#7fcf8f', autumn: '#ee9a55', winter: '#ffffff' }[season];
    ctx.fillStyle = night ? shade(col, -0.35) : col;
    const R = rng(3);
    for (let i = 0; i < 14; i++) {
      const k = R();
      const bx = x + w * (0.02 + k * 0.34), by = y + h * (0.1 + Math.sin(k * 3) * 0.06) + (R() - 0.5) * 16;
      ctx.beginPath(); ctx.arc(bx, by, season === 'winter' ? 3 + R() * 2 : 5 + R() * 4, 0, TAU); ctx.fill();
    }
  }

  _bird(ctx, bx, by, t) {
    ctx.fillStyle = '#9fc9ef'; ctx.beginPath(); ctx.ellipse(bx, by, 11, 9, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(bx + 8, by - 7, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f7c66a'; ctx.beginPath(); ctx.moveTo(bx + 13, by - 8); ctx.lineTo(bx + 19, by - 6); ctx.lineTo(bx + 13, by - 4); ctx.fill();
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(bx + 10, by - 8, 1.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7fb3e3'; ctx.beginPath(); ctx.ellipse(bx - 3, by - 1 + Math.sin(t * 20) * 2, 7, 4, -0.4, 0, TAU); ctx.fill();
  }

  // darkening for night / lights-off
  drawLighting(ctx, W, H, { night, lightsOff }) {
    if (lightsOff) {
      ctx.fillStyle = 'rgba(28, 26, 70, 0.48)'; ctx.fillRect(0, 0, W, H);
    } else if (night) {
      ctx.fillStyle = 'rgba(40, 36, 90, 0.18)'; ctx.fillRect(0, 0, W, H);
    }
    if ((night || lightsOff) && this.lampOn && this.lampPos) {
      const [lx, ly, lh] = this.lampPos;
      const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, lh * 2.2);
      g.addColorStop(0, 'rgba(255,225,150,0.45)'); g.addColorStop(1, 'rgba(255,225,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, lh * 2.2, 0, TAU); ctx.fill();
    }
  }
}
