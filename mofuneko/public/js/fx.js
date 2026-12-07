// Little particles: hearts, sparkles, notes, zzz, fur puffs, crumbs, coins.
import { heartPath, starPath } from './catdraw.js';

const TAU = Math.PI * 2;

export class FX {
  constructor() { this.list = []; }
  add(type, x, y, o = {}) {
    if (this.list.length > 180) this.list.shift();
    this.list.push({
      type, x, y,
      vx: o.vx ?? (Math.random() - 0.5) * 40,
      vy: o.vy ?? -40 - Math.random() * 40,
      life: o.life ?? 1.4, age: 0,
      size: o.size ?? 14 + Math.random() * 8,
      color: o.color, rot: Math.random() * TAU, text: o.text,
    });
  }
  burst(type, x, y, n = 6, o = {}) { for (let i = 0; i < n; i++) this.add(type, x + (Math.random() - 0.5) * (o.spread ?? 30), y + (Math.random() - 0.5) * (o.spread ?? 20), o); }

  update(dt) {
    for (const p of this.list) {
      p.age += dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.type === 'crumb' || p.type === 'coin') p.vy += 260 * dt;
      else { p.vx *= 0.98; p.vy *= 0.985; }
      p.rot += dt * 2;
    }
    this.list = this.list.filter((p) => p.age < p.life);
  }

  draw(ctx) {
    for (const p of this.list) {
      const k = p.age / p.life;
      const a = k < 0.15 ? k / 0.15 : 1 - Math.max(0, (k - 0.6) / 0.4);
      ctx.globalAlpha = Math.max(0, a);
      const s = p.size * (0.7 + Math.min(1, k * 4) * 0.3);
      switch (p.type) {
        case 'heart':
          ctx.fillStyle = p.color || '#f47fa4';
          ctx.beginPath(); heartPath(ctx, p.x + Math.sin(p.age * 5) * 4, p.y, s); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.beginPath(); ctx.ellipse(p.x - s * 0.2 + Math.sin(p.age * 5) * 4, p.y - s * 0.15, s * 0.1, s * 0.06, -0.6, 0, TAU); ctx.fill();
          break;
        case 'sparkle':
          ctx.fillStyle = p.color || '#ffe48a';
          ctx.beginPath(); starPath(ctx, p.x, p.y, s * 0.45 * (0.6 + 0.4 * Math.sin(p.age * 12)), p.rot, 4, 0.35); ctx.fill();
          break;
        case 'note':
          ctx.fillStyle = p.color || '#a68be0';
          ctx.font = `bold ${s}px sans-serif`;
          ctx.fillText(p.text || '♪', p.x, p.y);
          break;
        case 'zzz':
          ctx.fillStyle = 'rgba(140, 150, 220, 0.9)';
          ctx.font = `800 ${s}px "Zen Maru Gothic", sans-serif`;
          ctx.fillText('z', p.x + Math.sin(p.age * 2) * 6, p.y);
          break;
        case 'fur':
          ctx.strokeStyle = p.color || '#fff';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let i = 0; i < 5; i++) { const an = p.rot + i * 1.3; ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + Math.cos(an) * s * 0.3, p.y + Math.sin(an) * s * 0.3 - 2, p.x + Math.cos(an + 0.4) * s * 0.5, p.y + Math.sin(an + 0.4) * s * 0.5); }
          ctx.stroke();
          break;
        case 'crumb':
          ctx.fillStyle = p.color || '#d9a066';
          ctx.beginPath(); ctx.arc(p.x, p.y, s * 0.15, 0, TAU); ctx.fill();
          break;
        case 'coin':
          ctx.fillStyle = '#f6cd52';
          ctx.beginPath(); ctx.ellipse(p.x, p.y, s * 0.4 * Math.abs(Math.cos(p.rot * 2)) + 1, s * 0.4, 0, 0, TAU); ctx.fill();
          break;
        case 'text':
          ctx.fillStyle = p.color || '#ef7fa0';
          ctx.font = `800 ${s}px "Zen Maru Gothic", sans-serif`;
          ctx.textAlign = 'center';
          ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.9)';
          ctx.strokeText(p.text, p.x, p.y); ctx.fillText(p.text, p.x, p.y);
          ctx.textAlign = 'start';
          break;
      }
    }
    ctx.globalAlpha = 1;
  }
}
