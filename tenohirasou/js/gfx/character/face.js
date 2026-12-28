// Face painter: draws every flat face feature onto a canvas that is wrapped around the head.
// Features are drawn as "pressed-on clay pieces" (drop shadow + rim light) for a handmade look.
// Design space is 640x512 with the face centre at (320, 256); y grows downward.
import { BROWS, EYES, MOUTHS, NOSES } from '../../data/faceparts.js';
import { darken, lighten, mix, rgba } from '../../data/colors.js';
import { clamp, lerp, makeRng } from '../../core/rng.js';
import { FACE_W, FACE_H } from './head.js';

export const EYE_Y0 = 12, EYE_X0 = 60, BROW_Y0 = -36, MOUTH_Y0 = 84, NOSE_Y0 = 44;
const sizeK = (v) => Math.pow(1.6, v || 0);

// Resolved layout of the features for a face (used by the painter and by 3D parts).
export function faceLayout(face) {
  const e = face.eyeT || [0, 0, 0, 0, 0], b = face.browT || [0, 0, 0, 0, 0];
  const n = face.noseT || [0, 0, 0, 0, 0], m = face.mouthT || [0, 0, 0, 0, 0];
  return {
    eye: { x: EYE_X0 + e[1] * 28, y: EYE_Y0 + e[0] * 38, s: 1.1 * sizeK(e[2]), rot: e[3] * 0.44, ax: 1 + e[4] * 0.35, ay: 1 - e[4] * 0.35 },
    brow: { x: EYE_X0 + b[1] * 26, y: BROW_Y0 + b[0] * 30, s: sizeK(b[2]), rot: b[3] * 0.5, ax: 1 + b[4] * 0.35, ay: 1 - b[4] * 0.35 },
    nose: { y: NOSE_Y0 + n[0] * 30, s: sizeK(n[2]), rot: n[3] * 0.5, ax: 1 + n[4] * 0.35, ay: 1 - n[4] * 0.35 },
    mouth: { y: MOUTH_Y0 + m[0] * 34, s: 1.3 * sizeK(m[2]), rot: m[3] * 0.28, ax: 1 + m[4] * 0.35, ay: 1 - m[4] * 0.35 },
  };
}

export const NEUTRAL = { blinkL: 0, blinkR: 0, eyeMode: 'open', lookX: 0, lookY: 0, browDy: 0, browRot: 0, mouthCurve: 0, mouthOpen: 0, mouthMode: null, blush: 0 };

let K = 1; // canvas px per design px (shadow offsets ignore transforms, so they need it)

function piece(ctx, path, fill, o = {}) {
  ctx.save();
  ctx.shadowColor = o.shadow || 'rgba(70,32,18,0.38)';
  ctx.shadowBlur = (o.blur ?? 3) * K;
  ctx.shadowOffsetY = (o.depth ?? 2.5) * K;
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.restore();
  if (o.flat) return;
  ctx.save();
  ctx.clip(path);
  ctx.lineWidth = o.rim ?? 3;
  ctx.strokeStyle = `rgba(255,255,255,${o.hi ?? 0.3})`;
  ctx.translate(0, 1.5);
  ctx.stroke(path);
  ctx.strokeStyle = `rgba(40,15,5,${o.lo ?? 0.2})`;
  ctx.translate(0, -3);
  ctx.stroke(path);
  ctx.restore();
}

// a hole pressed into the clay (mouth interior): dark fill with a shadow under the top edge
function hole(ctx, path, fill) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.clip(path);
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(20,5,0,0.4)';
  ctx.translate(0, 2);
  ctx.stroke(path);
  ctx.restore();
  ctx.save();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.translate(0, 1.5);
  ctx.stroke(path);
  ctx.restore();
}

// a line carved into the clay
function groove(ctx, path, color, lw) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw;
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.translate(0, 1.6);
  ctx.stroke(path);
  ctx.translate(0, -1.6);
  ctx.strokeStyle = color;
  ctx.stroke(path);
  ctx.restore();
}

function ell(x, y, rx, ry, rot = 0) {
  const p = new Path2D();
  p.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2);
  return p;
}

function softSpot(ctx, x, y, rx, ry, color, a) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, rgba(color, a)); g.addColorStop(0.55, rgba(color, a * 0.55)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function star(x, y, r, pts = 4, inner = 0.4, rot = 0) {
  const p = new Path2D();
  for (let i = 0; i < pts * 2; i++) {
    const a = rot + (i / (pts * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * inner : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i) p.lineTo(px, py); else p.moveTo(px, py);
  }
  p.closePath();
  return p;
}

function heart(x, y, s) {
  const p = new Path2D();
  p.moveTo(x, y + s * 0.9);
  p.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.1, x, y - s * 0.35);
  p.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
  p.closePath();
  return p;
}

// ---------------------------------------------------------------- eyes
function eyeTop(e, o, p, move) {
  const w = e.w, lo = e.lo ?? e.up, ci = e.ci || 0, co = e.co || 0;
  const upE = lerp(-lo * 0.55, e.up, o);
  if (move) p.moveTo(-w, ci);
  if (e.flatTop) p.bezierCurveTo(-w * 0.75, ci - upE * 1.02, w * 0.75, co - upE * 1.02, w, co);
  else { const kx = e.kx ?? 0.56; p.bezierCurveTo(-w * kx, ci - upE * 1.34, w * kx, co - upE * 1.34, w, co); }
}
function eyeOutline(e, o) {
  const w = e.w, lo = e.lo ?? e.up, ci = e.ci || 0, co = e.co || 0, kx = e.kx ?? 0.56;
  const p = new Path2D();
  eyeTop(e, o, p, true);
  p.bezierCurveTo(w * kx, co + lo * 1.34, -w * kx, ci + lo * 1.34, -w, ci);
  p.closePath();
  return p;
}

function drawHighlights(ctx, e, cx, cy, ir, side) {
  const hl = e.hl || 0;
  if (!hl) return;
  ctx.fillStyle = '#ffffff';
  const sx = -side; // keep the light on the same screen side for both eyes
  const dot = (dx, dy, r) => { ctx.beginPath(); ctx.arc(cx + sx * dx * ir, cy + dy * ir, r * ir, 0, Math.PI * 2); ctx.fill(); };
  if (hl === 1) dot(0.38, -0.4, 0.27);
  else if (hl === 2) { dot(0.38, -0.42, 0.3); dot(-0.4, 0.38, 0.15); }
  else if (hl === 3) { dot(0.3, -0.36, 0.4); dot(-0.38, 0.4, 0.17); }
  else if (hl === 4) {
    ctx.fill(star(cx + sx * 0.34 * ir, cy - 0.36 * ir, ir * 0.46, 4, 0.36));
    dot(-0.4, 0.36, 0.16); dot(-0.1, 0.56, 0.09);
  } else if (hl === 5) {
    dot(0.36, -0.42, 0.33); dot(-0.42, -0.1, 0.13);
    ctx.save(); ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.ellipse(cx, cy + ir * 0.62, ir * 0.6, ir * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawLashes(ctx, e, o, ink, mode) {
  const lash = e.lash || 0;
  const w = e.w, lo = e.lo ?? e.up, co = e.co || 0;
  const upE = lerp(-lo * 0.55, e.up, o);
  ctx.save();
  ctx.strokeStyle = ink; ctx.lineCap = 'round';
  if (lash === 3 && mode !== 'closed') {
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(w - 2, co - 1); ctx.quadraticCurveTo(w + 7, co - 3, w + 11, co - 10); ctx.stroke();
  }
  if (lash === 4) {
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const t = 0.5 + i * 0.22;
      const x = lerp(-w, w, t), y = co * t - upE * (1 - (2 * t - 1) ** 2) * 1.0;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4 + i * 2.5, y - 8 + i * 1.5); ctx.stroke();
    }
  }
  if (lash === 5 && mode !== 'closed') {
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 3; i++) {
      const t = 0.42 + i * 0.2;
      const x = lerp(-w, w, t), y = co * t + lo * (1 - (2 * t - 1) ** 2);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1 + i * 1.5, y + 6); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawEye(ctx, e, col, side, closed, mode, lookX, lookY, ink) {
  const w = e.w, up = e.up, lo = e.lo ?? e.up, ci = e.ci || 0, co = e.co || 0;
  let o = clamp((e.cut ?? 1) * (1 - closed), 0, 1);
  if (mode === 'wide') o = Math.max(o, 1 - closed);
  const st = e.st;
  const line = (fn, lw = 5) => { const p = new Path2D(); fn(p); groove(ctx, p, ink, lw); };

  if (mode === 'happy' && st !== 'line') {
    const h = Math.max(8, up * 0.55), ww = Math.max(w, 14);
    line((p) => { p.moveTo(-ww, h * 0.4); p.quadraticCurveTo(0, -h * 1.3, ww, h * 0.4); });
    return;
  }
  if (mode === 'squeeze') {
    const h = Math.max(9, up * 0.6), ww = Math.max(w, 14);
    line((p) => { p.moveTo(ww * 0.75, -h); p.lineTo(-ww * 0.6, 0); p.lineTo(ww * 0.75, h); });
    return;
  }

  if (st === 'arc') { line((p) => { p.moveTo(-w, up * 0.4); p.quadraticCurveTo(0, -up * 1.3, w, up * 0.4); }); return; }
  if (st === 'line') { line((p) => { p.moveTo(-w, 0); p.lineTo(w, 0); }); return; }

  if (st === 'dot' || st === 'bead' || st === 'ring' || st === 'spiral') {
    if (o < 0.18) { line((p) => { p.moveTo(-Math.max(w, 9), 0); p.lineTo(Math.max(w, 9), 0); }, 4.5); return; }
    const k = mode === 'wide' ? 1.15 : 1;
    const rx = w * k, ry = up * k * Math.max(o, 0.2);
    if (st === 'dot') {
      piece(ctx, ell(0, 0, rx, ry), darken(col.eye, 0.55), { depth: 1.5, blur: 2, rim: 2 });
      if (e.hl) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-side * rx * 0.3, -ry * 0.4, Math.min(rx, ry) * 0.28, 0, 7); ctx.fill(); }
    } else if (st === 'bead') {
      const path = ell(0, 0, rx, ry);
      ctx.save();
      const g = ctx.createRadialGradient(0, ry * 0.35, 1, 0, 0, Math.max(rx, ry));
      g.addColorStop(0, lighten(col.eye, 0.2)); g.addColorStop(0.6, col.eye); g.addColorStop(1, darken(col.eye, 0.6));
      piece(ctx, path, g, { depth: 2, blur: 2.5, rim: 2, hi: 0.15 });
      ctx.clip(path);
      ctx.fillStyle = darken(col.eye, 0.82);
      ctx.beginPath(); ctx.ellipse(side * lookX * rx * 0.2, lookY * 2, rx * 0.5, ry * 0.5, 0, 0, 7); ctx.fill();
      drawHighlights(ctx, e, 0, 0, Math.min(rx, ry), side);
      ctx.restore();
    } else if (st === 'ring') {
      const p = ell(0, 0, rx * 0.8, ry * 0.8);
      groove(ctx, p, darken(col.eye, 0.35), 5.5);
    } else {
      const p = new Path2D();
      for (let i = 0; i <= 40; i++) {
        const t = i / 40, a = t * Math.PI * 5, r = t * rx;
        const x = Math.cos(a) * r, y = Math.sin(a) * r * (ry / rx);
        if (i) p.lineTo(x, y); else p.moveTo(x, y);
      }
      groove(ctx, p, darken(col.eye, 0.4), 3.6);
    }
    return;
  }

  // ---- standard eye: white, iris, pupil, lid
  if (o < 0.12) {
    line((p) => { p.moveTo(-w, ci + 1); p.bezierCurveTo(-w * 0.5, ci + lo * 0.75, w * 0.5, co + lo * 0.75, w, co + 1); }, (e.lash || 0) >= 2 ? 5.5 : 4.5);
    drawLashes(ctx, e, 0, ink, 'closed');
    return;
  }
  const outline = eyeOutline(e, o);
  piece(ctx, outline, '#fffaf1', { depth: 2, blur: 2.5, rim: 2.5, hi: 0.5, lo: 0.12 });
  ctx.save();
  ctx.clip(outline);
  const ir = e.ir * (mode === 'wide' ? 0.82 : 1);
  const cx = side * lookX * Math.max(2, w - ir) * 0.75;
  const cy = (e.iy || 0) + 1 + lookY * Math.max(2, up - ir + 3) * 0.6;
  const g = ctx.createRadialGradient(cx, cy + ir * 0.4, ir * 0.1, cx, cy, ir);
  g.addColorStop(0, lighten(col.eye, 0.3)); g.addColorStop(0.62, col.eye); g.addColorStop(1, darken(col.eye, 0.5));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, ir, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = darken(col.eye, 0.85);
  ctx.beginPath();
  if (e.slit) ctx.ellipse(cx, cy, ir * 0.2, ir * 0.8, 0, 0, Math.PI * 2);
  else ctx.arc(cx, cy, ir * e.pu, 0, Math.PI * 2);
  ctx.fill();
  // shadow cast by the upper lid
  const sh = ctx.createLinearGradient(0, -up, 0, -up + up * 0.9);
  sh.addColorStop(0, 'rgba(40,15,10,0.38)'); sh.addColorStop(1, 'rgba(40,15,10,0)');
  ctx.fillStyle = sh; ctx.fillRect(-w - 4, -up - 6, w * 2 + 8, up * 1.2 + 6);
  drawHighlights(ctx, e, cx, cy, ir, side);
  ctx.restore();
  // lash line
  const lash = e.lash || 0;
  const top = new Path2D(); eyeTop(e, o, top, true);
  ctx.save();
  ctx.lineCap = 'round'; ctx.strokeStyle = ink;
  ctx.lineWidth = [2.2, 3.6, 5.6, 4.6, 4.6, 3.6][lash] || 3.6;
  ctx.stroke(top);
  ctx.restore();
  drawLashes(ctx, e, o, ink, mode);
  if (e.lid && o > 0.3) {
    const l = new Path2D();
    const off = e.lid === 2 ? up * 0.42 : up * 0.36;
    l.moveTo(-w * 0.85, ci - off * 0.6);
    l.bezierCurveTo(-w * 0.5, ci - up * 1.3 * o - off, w * 0.5, co - up * 1.3 * o - off, w * 0.95, co - off * 0.5);
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineWidth = e.lid === 2 ? 3 : 2;
    ctx.strokeStyle = rgba(darken(col.skin, 0.45), 0.75);
    ctx.stroke(l);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- brows
function browPath(b) {
  const p = new Path2D();
  if (b.st === 'oval') { p.ellipse(0, 0, b.L, b.t1 / 2, 0, 0, Math.PI * 2); return p; }
  const N = 18, top = [], bot = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = lerp(-b.L, b.L, t);
    let hump;
    if (b.st === 'angle') hump = t < b.peak ? t / b.peak : 1 - (t - b.peak) / (1 - b.peak);
    else hump = t < b.peak ? Math.sin((t / b.peak) * Math.PI * 0.5) : Math.cos(((t - b.peak) / (1 - b.peak)) * Math.PI * 0.5);
    let y = -b.arch * hump + b.drop * Math.pow(t, 1.6) + b.arch * 0.5;
    if (b.st === 'wave') y += Math.sin(t * Math.PI * 2) * 3.5;
    const round = Math.min(1, Math.sqrt(t * 9 + 0.02), Math.sqrt((1 - t) * 9 + 0.02));
    const th = lerp(b.t1, b.t2, t) * round * 0.5;
    const zig = b.st === 'bushy' ? (i % 2 ? 2.6 : -0.6) : 0;
    top.push([x, y - th - zig]); bot.push([x, y + th + (b.st === 'bushy' ? (i % 2 ? 0 : 1.8) : 0)]);
  }
  p.moveTo(top[0][0], top[0][1]);
  for (let i = 1; i <= N; i++) p.lineTo(top[i][0], top[i][1]);
  for (let i = N; i >= 0; i--) p.lineTo(bot[i][0], bot[i][1]);
  p.closePath();
  return p;
}

function drawBrow(ctx, b, color, skin) {
  if (b.st === 'none') return;
  const path = browPath(b);
  if (b.st === 'faint') ctx.globalAlpha = 0.45;
  piece(ctx, path, color, { depth: 2, blur: 2.2, rim: 2.2 });
  ctx.globalAlpha = 1;
  if (b.st === 'slit') {
    ctx.save();
    ctx.strokeStyle = skin; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(b.L * 0.5, -b.t1); ctx.lineTo(b.L * 0.34, b.t1); ctx.stroke();
    ctx.restore();
  }
}

// ---------------------------------------------------------------- mouth
function mouthLine(w, c) {
  const p = new Path2D();
  p.moveTo(-w, -c * 0.4); p.quadraticCurveTo(0, c * 1.2, w, -c * 0.4);
  return p;
}

function openMouth(ctx, w, depth, c, o = {}) {
  const ye = -c * 0.35, p = new Path2D();
  p.moveTo(-w, ye);
  p.quadraticCurveTo(0, ye + c * 0.5 - (o.topLift || 0), w, ye);
  p.bezierCurveTo(w * 0.95, ye + depth * 1.25, -w * 0.95, ye + depth * 1.25, -w, ye);
  p.closePath();
  hole(ctx, p, o.fill || '#5c241f');
  ctx.save(); ctx.clip(p);
  if (o.teeth) {
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(-w, ye - 6, w * 2, 6 + Math.min(depth * 0.34, 8) + Math.max(c * 0.2, 0));
  }
  if (o.tongue !== 0) {
    ctx.fillStyle = '#e5827e';
    ctx.beginPath(); ctx.ellipse(0, ye + depth * 1.05, w * 0.62, depth * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  return p;
}

function lipShapes(w, c, f) {
  const ye = -c * 0.4, yc = c * 0.4;
  const h1 = 6.5 * f, h2 = 8.5 * f;
  const upper = new Path2D();
  upper.moveTo(-w, ye);
  upper.bezierCurveTo(-w * 0.6, ye - h1 * 0.6, -w * 0.35, yc - h1 * 1.35, -w * 0.16, yc - h1 * 1.1);
  upper.quadraticCurveTo(0, yc - h1 * 0.72, w * 0.16, yc - h1 * 1.1);
  upper.bezierCurveTo(w * 0.35, yc - h1 * 1.35, w * 0.6, ye - h1 * 0.6, w, ye);
  upper.quadraticCurveTo(0, c * 1.2, -w, ye);
  upper.closePath();
  const lower = new Path2D();
  lower.moveTo(-w, ye);
  lower.quadraticCurveTo(0, c * 1.2, w, ye);
  lower.bezierCurveTo(w * 0.6, yc + h2 * 1.3, -w * 0.6, yc + h2 * 1.3, -w, ye);
  lower.closePath();
  return { upper, lower };
}

function drawMouth(ctx, m, col, ex) {
  const ink = col.lip ? darken(col.lip, 0.4) : mix(darken(col.skin, 0.62), '#8a2f2f', 0.35);
  const lipCol = col.lip || mix(darken(col.skin, 0.12), '#c8443f', 0.62);
  const c = m.c + (ex.mouthCurve || 0) * 11;
  const open = ex.mouthOpen || 0;
  const w = m.w;
  const lineSt = ['line', 'cat', 'wave', 'zig', 'dot', 'smirk', 'fang', 'buck', 'tongue'];
  const line = (fn, lw) => { const p = new Path2D(); fn(p); groove(ctx, p, ink, lw || m.lw || 4.5); };

  if (ex.mouthMode === 'o') {
    const r = clamp(w * 0.42, 6, 11) * (1 + open * 0.3);
    hole(ctx, ell(0, 2, r, r * 1.25), '#5c241f');
    return;
  }
  if (open > 0.08 && (lineSt.includes(m.st) || m.st === 'lips' || m.st === 'pout')) {
    const ww = clamp(w * 0.82, 10, 26), d = open * (9 + ww * 0.55);
    if (m.st === 'lips' || m.st === 'pout') {
      const p = new Path2D();
      p.ellipse(0, d * 0.45, ww * 0.95 + 3, d * 0.62 + 6 * (m.f || 1), 0, 0, Math.PI * 2);
      piece(ctx, p, lipCol, { depth: 2, blur: 2 });
      hole(ctx, ell(0, d * 0.45, ww * 0.72, Math.max(2, d * 0.5)), '#5c241f');
    } else {
      openMouth(ctx, ww, d, clamp(c, -4, 10), { teeth: m.st === 'buck' || m.st === 'fang' });
    }
    return;
  }

  switch (m.st) {
    case 'line': {
      groove(ctx, mouthLine(w, c), ink, m.lw);
      if (m.dimple) {
        for (const s of [-1, 1]) line((p) => { p.moveTo(s * (w + 6), -c * 0.4 - 6); p.quadraticCurveTo(s * (w + 10), -c * 0.4, s * (w + 6), -c * 0.4 + 5); }, 3);
      }
      break;
    }
    case 'lips': {
      const { upper, lower } = lipShapes(w, c, m.f);
      piece(ctx, lower, lighten(lipCol, 0.1), { depth: 2, blur: 2, rim: 2.2, hi: 0.4 });
      piece(ctx, upper, darken(lipCol, 0.08), { depth: 1, blur: 1.5, rim: 2 });
      break;
    }
    case 'open':
      openMouth(ctx, w, m.depth * (1 + open * 0.4), c, { teeth: m.teeth, tongue: m.tongue });
      break;
    case 'grin': {
      const p = openMouth(ctx, w, m.depth, c, { fill: '#fffaf0', tongue: 0 });
      ctx.save(); ctx.clip(p);
      ctx.strokeStyle = 'rgba(90,60,50,0.5)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-w, m.depth * 0.42); ctx.quadraticCurveTo(0, m.depth * 0.42 + c * 0.6, w, m.depth * 0.42); ctx.stroke();
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * w * 0.3, -c); ctx.lineTo(i * w * 0.3, m.depth * 2); ctx.stroke(); }
      ctx.restore();
      ctx.save(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore();
      break;
    }
    case 'cat':
      line((p) => { p.moveTo(-w, -c * 0.4); p.quadraticCurveTo(-w * 0.5, c * 1.3, 0, -1); p.quadraticCurveTo(w * 0.5, c * 1.3, w, -c * 0.4); });
      break;
    case 'wave':
      line((p) => { for (let i = 0; i <= 24; i++) { const t = i / 24; const x = lerp(-w, w, t), y = Math.sin(t * Math.PI * 3) * 4 - c * 0.3 * Math.cos(t * Math.PI * 2); if (i) p.lineTo(x, y); else p.moveTo(x, y); } });
      break;
    case 'o':
      hole(ctx, ell(0, 0, w * (1 + open * 0.3), w * 1.25 * (1 + open * 0.3)), '#5c241f');
      break;
    case 'tri': {
      const p = new Path2D(), d = m.depth * (1 + open * 0.4);
      p.moveTo(-w, -d * 0.4); p.quadraticCurveTo(0, -d * 0.55, w, -d * 0.4);
      p.quadraticCurveTo(w * 0.5, d * 0.5, 0, d * 0.85); p.quadraticCurveTo(-w * 0.5, d * 0.5, -w, -d * 0.4);
      p.closePath();
      hole(ctx, p, '#5c241f');
      ctx.save(); ctx.clip(p); ctx.fillStyle = '#e5827e';
      ctx.beginPath(); ctx.ellipse(0, d * 0.75, w * 0.5, d * 0.4, 0, 0, 7); ctx.fill(); ctx.restore();
      break;
    }
    case 'box': {
      const p = new Path2D(), d = m.depth * (1 + open * 0.3), r = 5;
      p.moveTo(-w + r, -d * 0.5); p.lineTo(w - r, -d * 0.5); p.quadraticCurveTo(w, -d * 0.5, w, -d * 0.5 + r);
      p.lineTo(w, d * 0.5 - r); p.quadraticCurveTo(w, d * 0.5, w - r, d * 0.5); p.lineTo(-w + r, d * 0.5);
      p.quadraticCurveTo(-w, d * 0.5, -w, d * 0.5 - r); p.lineTo(-w, -d * 0.5 + r); p.quadraticCurveTo(-w, -d * 0.5, -w + r, -d * 0.5);
      p.closePath();
      hole(ctx, p, '#5c241f');
      ctx.save(); ctx.clip(p);
      ctx.fillStyle = '#fffaf0'; ctx.fillRect(-w, -d * 0.5, w * 2, d * 0.36);
      ctx.fillStyle = '#e5827e'; ctx.beginPath(); ctx.ellipse(0, d * 0.55, w * 0.6, d * 0.3, 0, 0, 7); ctx.fill();
      ctx.restore();
      break;
    }
    case 'zig':
      line((p) => { for (let i = 0; i <= 6; i++) { const x = lerp(-w, w, i / 6), y = (i % 2 ? -4 : 4) - c * 0.2; if (i) p.lineTo(x, y); else p.moveTo(x, y); } }, m.lw);
      break;
    case 'dot':
      piece(ctx, ell(0, 0, w, w * 0.9), ink, { depth: 1, blur: 1.5, rim: 1.5 });
      break;
    case 'smirk':
      line((p) => { p.moveTo(-w, 3); p.quadraticCurveTo(w * 0.2, 7, w, -c); });
      line((p) => { p.moveTo(w + 3, -c - 6); p.quadraticCurveTo(w + 7, -c, w + 2, -c + 4); }, 3);
      break;
    case 'buck': {
      groove(ctx, mouthLine(w, c), ink, m.lw);
      const p = new Path2D(), y0 = c * 0.38;
      p.moveTo(-8, y0 - 1); p.lineTo(8, y0 - 1); p.lineTo(8, y0 + 9); p.quadraticCurveTo(8, y0 + 12, 5, y0 + 12);
      p.lineTo(-5, y0 + 12); p.quadraticCurveTo(-8, y0 + 12, -8, y0 + 9); p.closePath();
      piece(ctx, p, '#fffaf0', { depth: 1.5, blur: 2, rim: 2, hi: 0.5, lo: 0.12 });
      ctx.save(); ctx.strokeStyle = 'rgba(90,60,50,0.45)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(0, y0 + 11); ctx.stroke(); ctx.restore();
      break;
    }
    case 'tongue': {
      const p = new Path2D(), x0 = w * 0.35, y0 = c * 0.28;
      p.moveTo(x0 - 7, y0); p.lineTo(x0 + 7, y0 - 1.5);
      p.bezierCurveTo(x0 + 8, y0 + 14, x0 - 8, y0 + 15, x0 - 7, y0); p.closePath();
      piece(ctx, p, '#e5827e', { depth: 1.5, blur: 2, rim: 2 });
      groove(ctx, mouthLine(w, c), ink, m.lw);
      break;
    }
    case 'fang': {
      groove(ctx, mouthLine(w, c), ink, m.lw);
      const p = new Path2D(), x0 = w * 0.5, y0 = c * 0.12;
      p.moveTo(x0 - 4.5, y0); p.lineTo(x0 + 4.5, y0 - 1.5); p.lineTo(x0 + 0.5, y0 + 9); p.closePath();
      piece(ctx, p, '#fffaf0', { depth: 1, blur: 1.5, rim: 1.5, hi: 0.5, lo: 0.1 });
      break;
    }
    case 'pout': {
      const f = m.f || 1;
      piece(ctx, ell(0, 5 * f, w * 0.95, 5.5 * f), lighten(lipCol, 0.1), { depth: 2, blur: 2, rim: 2 });
      piece(ctx, ell(0, -4 * f, w, 5 * f), darken(lipCol, 0.06), { depth: 1, blur: 1.5, rim: 2 });
      break;
    }
    default: groove(ctx, mouthLine(w, c), ink, 4.5);
  }
}

// ---------------------------------------------------------------- marks, makeup, beard
function drawMarks(ctx, type, L, col) {
  if (!type) return;
  const ex = L.eye.x, ey = L.eye.y, my = L.mouth.y;
  const ink = darken(col.skin, 0.72);
  const mole = (x, y, r = 3.4) => piece(ctx, ell(x, y, r, r), ink, { depth: 1, blur: 1.2, rim: 1.2 });
  const freckles = (n, spread, a, seed) => {
    const rng = makeRng(seed);
    ctx.fillStyle = rgba(mix(darken(col.skin, 0.5), '#a0522d', 0.5), a);
    for (const s of [-1, 1]) {
      for (let i = 0; i < n; i++) {
        const x = s * (ex * 0.95 + rng.bell() * spread), y = ey + 40 + rng.bell() * spread * 0.42;
        ctx.beginPath(); ctx.arc(x, y, 1.6 + rng.next() * 1.3, 0, 7); ctx.fill();
      }
    }
    for (let i = 0; i < n * 0.6; i++) {
      ctx.beginPath(); ctx.arc(rng.bell() * ex * 0.6, ey + 34 + rng.bell() * 10, 1.4 + rng.next() * 1.2, 0, 7); ctx.fill();
    }
  };
  switch (type) {
    case 1: mole(-(ex + 10), ey + 30); break;
    case 2: mole(ex + 10, ey + 30); break;
    case 3: mole(-30, my + 12); break;
    case 4: mole(30, my + 12); break;
    case 5: mole(ex + 24, ey + 62, 4); break;
    case 6: mole(10, my + 44); break;
    case 7: mole(-22, L.brow.y - 44, 3.8); break;
    case 8: mole(-(ex + 12), ey + 30); mole(-(ex - 4), ey + 44, 2.8); break;
    case 9: freckles(9, 26, 0.45, 11); break;
    case 10: freckles(16, 30, 0.7, 12); break;
    case 11: freckles(34, 52, 0.6, 13); break;
    case 12: piece(ctx, heart(ex + 22, ey + 50, 8), '#e2577d', { depth: 1.5, blur: 2, rim: 2 }); break;
    case 13: piece(ctx, star(-(ex + 22), ey + 50, 10, 5, 0.48), '#f2c94a', { depth: 1.5, blur: 2, rim: 2 }); break;
    case 14: {
      ctx.save(); ctx.translate(ex + 26, ey + 58); ctx.rotate(-0.5);
      const p = new Path2D(); p.roundRect(-18, -7, 36, 14, 6);
      piece(ctx, p, '#f0d2a8', { depth: 1.5, blur: 2, rim: 2 });
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-6, -6, 12, 12);
      ctx.restore();
      break;
    }
    case 15: {
      ctx.save(); ctx.translate(-(ex + 18), ey + 54); ctx.rotate(0.35);
      ctx.strokeStyle = rgba(darken(col.skin, 0.45), 0.9); ctx.lineCap = 'round'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.stroke();
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 8, -5); ctx.lineTo(i * 8, 5); ctx.stroke(); }
      ctx.restore();
      break;
    }
    default: break;
  }
}

function drawMakeupUnder(ctx, type, L, col) {
  const ex = L.eye.x, ey = L.eye.y;
  const cheekY = ey + 50, cheekX = ex + 22;
  const shadow = (color, a = 0.55) => { for (const s of [-1, 1]) softSpot(ctx, s * ex, ey - 8 * L.eye.s, 40 * L.eye.s, 30 * L.eye.s, color, a); };
  switch (type) {
    case 1: for (const s of [-1, 1]) piece(ctx, ell(s * cheekX, cheekY, 17, 13), mix(col.skin, '#f0738c', 0.6), { depth: 1.2, blur: 2, rim: 2, hi: 0.35, lo: 0.1 }); break;
    case 2: for (const s of [-1, 1]) softSpot(ctx, s * cheekX, cheekY, 40, 26, '#f0647e', 0.5); break;
    case 3: for (const s of [-1, 1]) softSpot(ctx, s * ex, ey + 24 * L.eye.s, 38, 17, '#e0465a', 0.62); break;
    case 4:
      for (const s of [-1, 1]) {
        const p = new Path2D();
        for (let i = 0; i <= 36; i++) { const t = i / 36, a = t * Math.PI * 4.5, r = 3 + t * 13; const x = s * cheekX + Math.cos(a) * r, y = cheekY + Math.sin(a) * r * 0.85; if (i) p.lineTo(x, y); else p.moveTo(x, y); }
        ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = rgba('#e85c7c', 0.85); ctx.stroke(p); ctx.restore();
      }
      break;
    case 5:
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = rgba('#e85c7c', 0.85);
      for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(s * cheekX + i * 9 + 4, cheekY - 7); ctx.lineTo(s * cheekX + i * 9 - 4, cheekY + 7); ctx.stroke(); }
      ctx.restore();
      break;
    case 6: shadow('#8a5a3a'); break;
    case 7: shadow('#e8799a'); break;
    case 8: shadow('#5a8ad0'); break;
    case 9: shadow('#4a3050', 0.7); for (const s of [-1, 1]) softSpot(ctx, s * ex, ey + 16 * L.eye.s, 34, 14, '#4a3050', 0.35); break;
    case 13: softSpot(ctx, 0, ey + 36, 96, 24, '#f0647e', 0.5); break;
    case 14: for (const s of [-1, 1]) softSpot(ctx, s * ex, ey + 25 * L.eye.s, 34, 15, '#5a5a86', 0.5); break;
    case 15: for (const s of [-1, 1]) piece(ctx, ell(s * (cheekX + 4), cheekY + 14, 15, 15), '#e23c3c', { depth: 1.5, blur: 2, rim: 2 }); break;
    case 16: softSpot(ctx, 0, ey + 34, 170, 44, darken(col.skin, 0.35), 0.5); break;
    default: break;
  }
}

function drawMakeupOver(ctx, type, L, col, ink) {
  const ex = L.eye.x, ey = L.eye.y, s0 = L.eye.s;
  if (type === 10) {
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = 4.5;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * (ex + 22 * s0), ey + 1); ctx.quadraticCurveTo(s * (ex + 32 * s0), ey - 2, s * (ex + 38 * s0), ey - 13 * s0); ctx.stroke(); }
    ctx.restore();
  } else if (type === 11) {
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = rgba(lighten(col.skin, 0.75), 0.85); ctx.lineWidth = 6;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * ex - 18 * s0, ey + 23 * s0); ctx.quadraticCurveTo(s * ex, ey + 31 * s0, s * ex + 18 * s0, ey + 23 * s0); ctx.stroke(); }
    ctx.restore();
  } else if (type === 12) {
    const rng = makeRng(77);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#fff6c8' : '#ffffff';
      ctx.fill(star(s * (ex + rng.bell() * 24), ey + 34 + rng.next() * 22, 3 + rng.next() * 4.5, 4, 0.3));
    }
  }
}

function drawBeard(ctx, type, L, color, col) {
  if (!type) return;
  const my = L.mouth.y;
  const P = (fn, o) => { const p = new Path2D(); fn(p); piece(ctx, p, color, o || { depth: 2, blur: 2.5, rim: 2.5 }); };
  const stache = (w, h, lift = 0) => P((p) => {
    p.moveTo(0, my - 22); p.bezierCurveTo(w * 0.4, my - 24 - h * 0.3, w * 0.8, my - 20, w, my - 12 - lift);
    p.bezierCurveTo(w * 0.7, my - 12 + h * 0.2, w * 0.3, my - 16 + h * 0.45, 0, my - 15);
    p.bezierCurveTo(-w * 0.3, my - 16 + h * 0.45, -w * 0.7, my - 12 + h * 0.2, -w, my - 12 - lift);
    p.bezierCurveTo(-w * 0.8, my - 20, -w * 0.4, my - 24 - h * 0.3, 0, my - 22);
    p.closePath();
  });
  const full = (bottom, wide, scallop) => P((p) => {
    // jaw band with a mouth window
    p.moveTo(-wide, my - 50);
    p.bezierCurveTo(-wide * 0.98, my + 20, -wide * 0.6, bottom, 0, bottom + 6);
    p.bezierCurveTo(wide * 0.6, bottom, wide * 0.98, my + 20, wide, my - 50);
    p.bezierCurveTo(wide * 0.8, my - 20, 60, my - 26, 34, my - 26);
    p.bezierCurveTo(20, my - 30, -20, my - 30, -34, my - 26);
    p.bezierCurveTo(-60, my - 26, -wide * 0.8, my - 20, -wide, my - 50);
    p.closePath();
    if (scallop) { /* mouth window */ }
    p.ellipse(0, my + 2, 30, 15, 0, 0, Math.PI * 2);
  }, { depth: 2.5, blur: 3, rim: 3 });
  switch (type) {
    case 1: {
      const rng = makeRng(5);
      ctx.fillStyle = rgba(color, 0.55);
      for (let i = 0; i < 150; i++) {
        const a = rng.float(0.05, Math.PI - 0.05), r = rng.float(38, 118);
        const x = Math.cos(a) * r * 1.25, y = my - 18 + Math.sin(a) * r * 0.82;
        if (Math.abs(x) < 30 && Math.abs(y - my) < 12) continue;
        ctx.beginPath(); ctx.arc(x, y, 1.5, 0, 7); ctx.fill();
      }
      for (let i = 0; i < 36; i++) { ctx.beginPath(); ctx.arc(rng.float(-40, 40), my - rng.float(15, 27), 1.5, 0, 7); ctx.fill(); }
      break;
    }
    case 2: P((p) => p.roundRect(-13, my - 27, 26, 11, 4)); break;
    case 3: {
      stache(30, 8);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = color;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 28, my - 13); ctx.bezierCurveTo(s * 44, my - 8, s * 50, my - 22, s * 40, my - 27); ctx.stroke(); }
      ctx.restore();
      break;
    }
    case 4: stache(36, 14, -8); break;
    case 5: P((p) => { p.moveTo(-20, my + 18); p.quadraticCurveTo(0, my + 12, 20, my + 18); p.bezierCurveTo(22, my + 50, 8, my + 66, 0, my + 68); p.bezierCurveTo(-8, my + 66, -22, my + 50, -20, my + 18); p.closePath(); }); break;
    case 6: P((p) => p.ellipse(0, my + 24, 8, 10, 0, 0, Math.PI * 2)); break;
    case 7:
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 13; ctx.strokeStyle = color;
      ctx.shadowColor = 'rgba(70,32,18,0.38)'; ctx.shadowBlur = 3 * K; ctx.shadowOffsetY = 2 * K;
      ctx.beginPath(); ctx.moveTo(-178, my - 70); ctx.bezierCurveTo(-170, my + 40, -70, my + 76, 0, my + 78);
      ctx.bezierCurveTo(70, my + 76, 170, my + 40, 178, my - 70); ctx.stroke();
      ctx.restore();
      break;
    case 8: full(my + 72, 170); break;
    case 9: full(my + 150, 186); break;
    case 10:
      stache(32, 11);
      for (const s of [-1, 1]) P((p) => { p.moveTo(s * 196, my - 150); p.lineTo(s * 214, my - 150); p.bezierCurveTo(s * 216, my - 80, s * 200, my - 50, s * 176, my - 36); p.bezierCurveTo(s * 186, my - 70, s * 194, my - 100, s * 196, my - 150); p.closePath(); });
      break;
    case 11:
      ctx.save(); ctx.lineWidth = 12; ctx.strokeStyle = color;
      ctx.shadowColor = 'rgba(70,32,18,0.38)'; ctx.shadowBlur = 3 * K; ctx.shadowOffsetY = 2 * K;
      ctx.beginPath(); ctx.ellipse(0, my + 4, 36, 28, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      break;
    case 12:
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = color;
      ctx.beginPath(); ctx.moveTo(-30, my - 14); ctx.quadraticCurveTo(0, my - 26, 30, my - 14); ctx.stroke();
      ctx.restore();
      break;
    case 13: softSpot(ctx, 0, my + 4, 92, 62, mix(color, '#5a6a80', 0.5), 0.55); break;
    default: break;
  }
}

function drawNose(ctx, n, L, col) {
  if (!n.drawn || n.drawn === 'none') return;
  const ink = rgba(darken(col.skin, 0.55), 0.9);
  ctx.save();
  ctx.translate(0, L.nose.y); ctx.rotate(L.nose.rot * 0.4); ctx.scale(L.nose.s * L.nose.ax, L.nose.s * L.nose.ay);
  const line = (fn, lw = 3.6) => { const p = new Path2D(); fn(p); groove(ctx, p, ink, lw); };
  if (n.drawn === 'dots') { for (const s of [-1, 1]) piece(ctx, ell(s * 6, 0, 2.6, 3.4), ink, { depth: 0.8, blur: 1, rim: 1 }); }
  else if (n.drawn === 'ku') line((p) => { p.moveTo(-2, -12); p.lineTo(-8, 4); p.lineTo(3, 5); });
  else if (n.drawn === 'el') line((p) => { p.moveTo(4, -16); p.lineTo(4, 4); p.lineTo(-7, 4); });
  else if (n.drawn === 'shade') softSpot(ctx, 0, 4, 16, 9, darken(col.skin, 0.5), 0.55);
  ctx.restore();
}

// ---------------------------------------------------------------- main
export function paintFace(ctx, W, H, face, col, ex = NEUTRAL) {
  K = W / FACE_W;
  ctx.setTransform(K, 0, 0, H / FACE_H, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = col.skin;
  ctx.fillRect(0, 0, FACE_W, FACE_H);
  ctx.translate(FACE_W / 2, FACE_H / 2);
  const L = faceLayout(face);
  const browCol = col.brow || col.hair;
  const ink = mix('#2b1c16', browCol, 0.22);

  // a little natural warmth on the cheeks
  for (const s of [-1, 1]) softSpot(ctx, s * (L.eye.x + 24), L.eye.y + 52, 46, 30, mix(col.skin, '#e86a6a', 0.6), 0.16 + (ex.blush || 0) * 0.5);

  drawMakeupUnder(ctx, face.makeup | 0, L, col);
  drawMarks(ctx, face.mark | 0, L, col);
  drawBeard(ctx, face.beard | 0, L, browCol === col.hair ? col.hair : mix(col.hair, browCol, 0.3), col);
  drawNose(ctx, NOSES[face.nose] || NOSES[0], L, col);

  const m = MOUTHS[face.mouth] || MOUTHS[0];
  ctx.save();
  ctx.translate(0, L.mouth.y); ctx.rotate(L.mouth.rot); ctx.scale(L.mouth.s * L.mouth.ax, L.mouth.s * L.mouth.ay);
  drawMouth(ctx, m, col, ex);
  ctx.restore();

  const e = EYES[face.eye] || EYES[0];
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * L.eye.x, L.eye.y);
    ctx.scale(side, 1);
    ctx.rotate(-L.eye.rot);
    ctx.scale(L.eye.s * L.eye.ax, L.eye.s * L.eye.ay);
    drawEye(ctx, e, col, side, side < 0 ? ex.blinkR || 0 : ex.blinkL || 0, ex.eyeMode || 'open', ex.lookX || 0, ex.lookY || 0, ink);
    ctx.restore();
  }
  drawMakeupOver(ctx, face.makeup | 0, L, col, ink);

  const b = BROWS[face.brow] || BROWS[0];
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * L.brow.x, L.brow.y - (ex.browDy || 0) * 9);
    ctx.scale(side, 1);
    ctx.rotate(-L.brow.rot + (ex.browRot || 0) * 0.35);
    ctx.scale(L.brow.s * L.brow.ax, L.brow.s * L.brow.ay);
    drawBrow(ctx, b, browCol, col.skin);
    ctx.restore();
  }
  if (b.st === 'uni') {
    const p = new Path2D();
    const y = L.brow.y - (ex.browDy || 0) * 9 + 2;
    p.roundRect(-L.brow.x + b.L * L.brow.s * 0.7, y - b.t1 * 0.3 * L.brow.s, (L.brow.x - b.L * L.brow.s * 0.7) * 2, b.t1 * 0.6 * L.brow.s, 3);
    piece(ctx, p, browCol, { depth: 2, blur: 2.2, rim: 2 });
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// Small preview tile of one drawn part (used by the creator's type pickers).
export function paintPartThumb(canvas, part, index, face, col) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const f = { ...face, [part]: index };
  // render the whole face to a scratch canvas, then crop the interesting region
  const scratch = paintPartThumb._c || (paintPartThumb._c = document.createElement('canvas'));
  scratch.width = FACE_W; scratch.height = FACE_H;
  const sctx = scratch.getContext('2d');
  const base = { ...f, eyeT: [0, 0, 0, 0, 0], browT: [0, 0, 0, 0, 0], mouthT: [0, 0, 0, 0, 0], noseT: [0, 0, 0, 0, 0] };
  if (part !== 'mark') base.mark = 0;
  if (part !== 'makeup') base.makeup = 0;
  if (part !== 'beard') base.beard = 0;
  if (part === 'eye') { base.brow = BROWS.length - 1; }
  if (part !== 'nose') base.nose = NOSES.length - 1;
  paintFace(sctx, FACE_W, FACE_H, base, col, NEUTRAL);
  const crop = {
    eye: [320 + EYE_X0 - 44, 256 + EYE_Y0 - 44, 88, 88],
    brow: [320 + EYE_X0 - 56, 256 - 84, 112, 112],
    mouth: [320 - 52, 256 + MOUTH_Y0 - 52, 104, 104],
    nose: [320 - 40, 256 + NOSE_Y0 - 40, 80, 80],
    mark: [320 - 150, 256 - 110, 300, 300],
    makeup: [320 - 150, 256 - 110, 300, 300],
    beard: [320 - 200, 256 - 110, 400, 400],
  }[part] || [320 - 150, 256 - 130, 300, 300];
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(scratch, crop[0], crop[1], crop[2], crop[3], 0, 0, W, H);
}
