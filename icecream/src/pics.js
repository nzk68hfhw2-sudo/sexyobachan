// Icons (rendered from the real 3D models) and 2D order pictures
import * as THREE from 'three';
import { snapshot, disposeObj } from './core.js';
import { byId, mixinById } from './data.js';
import { buildTopping, buildTool, buildMixinJar, buildRibbonBottle, iconColor } from './toppings3d.js';
import { buildVessel } from './vessels.js';
import { Scoop, Swirl } from './ice.js';
import { flavorCanvas } from './tex.js';
import { rgbCss, mixHex, TAU } from './util.js';

const icons = {}, imgs = {};
const queue = [];
function build(cat, id) {
  if (cat === 'base') { const p = new Scoop({ a: id }); p.body.rotation.y = 0.6; return { obj: p.group, piece: p, opts: { yaw: 0.4, pitch: 0.35, margin: 1.08 } }; }
  if (cat === 'vessel') return { obj: buildVessel(id).group, opts: { yaw: 0.5, pitch: 0.28, margin: 1.1 } };
  if (cat === 'mixin') return { obj: buildMixinJar(id), opts: { yaw: 0.5, pitch: 0.3, margin: 1.1 } };
  if (cat === 'ribbon') return { obj: buildRibbonBottle(id), opts: { yaw: 0.5, pitch: 0.25, margin: 1.1 } };
  if (cat === 'topping') {
    const t = byId[id];
    if (t.kind === 'sprinkle' || t.kind === 'pour') { const o = buildTool(id); o.rotation.z = 0.35; const h = new THREE.Group(); h.add(o); return { obj: h, opts: { yaw: 0.3, pitch: 0.2, margin: 1.1 } }; }
    const o = buildTopping(id), h = new THREE.Group(); h.add(o); if (t.kind === 'stick') o.position.y = 0.03;
    return { obj: h, opts: { yaw: 0.6, pitch: 0.4, margin: 1.15 } };
  }
  if (cat === 'poop') { const p = new Swirl('poop', { gold: id === 'gold' }, 1).auto(1); return { obj: p.group, piece: p, opts: { yaw: 0.5, pitch: 0.35, margin: 1.1 } }; }
  return null;
}
// data URL of an item icon (rendered once, cached). Returns null for things without a model.
export function getIcon(cat, id) {
  const k = cat + ':' + id;
  if (icons[k] !== undefined) return icons[k];
  let url = null;
  try {
    const b = build(cat, id);
    if (b) { url = snapshot(b.obj, Object.assign({ size: 96 }, b.opts)); if (b.piece) b.piece.dispose(); else disposeObj(b.obj); }
  } catch (e) { url = null; }
  return (icons[k] = url);
}
export function iconImg(cat, id) { // HTMLImageElement for canvas drawing (may not be decoded yet)
  const k = cat + ':' + id; if (imgs[k]) return imgs[k];
  const url = getIcon(cat, id); if (!url) return null;
  const im = new Image(); im.src = url; return (imgs[k] = im);
}
export function colorOf(cat, id) { const o = cat === 'mixin' ? mixinById[id] : byId[id]; return o && o.c != null ? o.c : iconColor(id); }
// warm the cache a little every frame so trays open instantly
export function queueIcons(list) { for (const it of list) if (icons[it[0] + ':' + it[1]] === undefined) queue.push(it); }
export function pumpIcons(n = 1) { while (n-- > 0 && queue.length) { const it = queue.shift(); getIcon(it[0], it[1]); } return queue.length; }

// ---- order / result picture -------------------------------------------------
function drawSwirl(ctx, x, y, w, h, c1, c2, poop) {
  const n = poop ? 3 : 4;
  for (let i = 0; i < n; i++) {
    const t = i / n, ww = w * (1 - t * 0.72), yy = y - (h * 0.82 * i) / n, hh = (h / n) * 1.25;
    ctx.fillStyle = rgbCss(i % 2 && c2 != null ? c2 : c1); ctx.strokeStyle = rgbCss(mixHex(i % 2 && c2 != null ? c2 : c1, 0x000000, 0.22)); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, yy - hh / 2, ww / 2, hh / 2, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = rgbCss(c1); ctx.beginPath(); ctx.moveTo(x - w * 0.1, y - h * 0.86); ctx.quadraticCurveTo(x + w * 0.02, y - h * 1.12, x + w * 0.14, y - h * 1.08); ctx.quadraticCurveTo(x + w * 0.06, y - h * 0.98, x + w * 0.1, y - h * 0.86); ctx.fill(); ctx.stroke();
}
// spec: {vessel, pieces:[...], toppings: [ids] | {id:n}, any}
export function drawOrder(cv, spec) {
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const tops = Array.isArray(spec.toppings) ? spec.toppings : Object.keys(spec.toppings || {});
    const tr = tops.length ? Math.min(W / 4.2, W / (tops.length + 0.4)) : 0, topH = tops.length ? tr + 6 : 0;
    const n = Math.max(1, (spec.pieces || []).length), vh = H * 0.3, avail = H - topH - vh - 8, pr = Math.min(W * 0.3, avail / (n * 1.5 + 0.3));
    const cx = W / 2, vy = H - topH - 4;
    if (spec.any || !(spec.pieces || []).length) { ctx.fillStyle = '#ff9fc0'; ctx.font = `800 ${W * 0.6}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('？', cx, H * 0.45); }
    // vessel
    const vim = spec.vessel ? iconImg('vessel', spec.vessel) : null;
    if (vim && vim.complete && vim.naturalWidth) ctx.drawImage(vim, cx - vh * 0.6, vy - vh * 1.05, vh * 1.2, vh * 1.2);
    else if (!spec.any) { ctx.fillStyle = '#e8b877'; ctx.beginPath(); ctx.moveTo(cx - pr * 0.8, vy - vh); ctx.lineTo(cx + pr * 0.8, vy - vh); ctx.lineTo(cx, vy); ctx.fill(); }
    // pieces bottom -> top
    let y = vy - vh * 0.92;
    (spec.pieces || []).forEach((p) => {
      if (p.type === 'scoop') {
        if (p.a) { const fc = flavorCanvas(p, 7, 64); ctx.save(); ctx.beginPath(); ctx.arc(cx, y - pr * 0.75, pr, 0, TAU); ctx.clip(); ctx.drawImage(fc, cx - pr, y - pr * 1.75, pr * 2, pr * 2); ctx.restore(); }
        else { ctx.fillStyle = '#ffe6ee'; ctx.beginPath(); ctx.arc(cx, y - pr * 0.75, pr, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff9fc0'; ctx.font = `800 ${pr}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('？', cx, y - pr * 0.7); }
        ctx.strokeStyle = 'rgba(120,70,80,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, y - pr * 0.75, pr, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(cx - pr * 0.35, y - pr * 1.15, pr * 0.28, pr * 0.16, -0.6, 0, TAU); ctx.fill();
        y -= pr * 1.45;
      } else if (p.type === 'soft') { drawSwirl(ctx, cx, y, pr * 2.0, pr * 1.7, byId[p.a] ? byId[p.a].c : 0xffffff, p.b ? byId[p.b].c : null, false); y -= pr * 1.6; }
      else { drawSwirl(ctx, cx, y, pr * 2.1, pr * 1.5, p.gold ? 0xf2c230 : 0x8a5a2c, null, true); y -= pr * 1.4; }
    });
    // toppings row
    tops.forEach((id, i) => {
      const x = (W - tops.length * tr) / 2 + i * tr, im = iconImg('topping', id);
      if (im && im.complete && im.naturalWidth) ctx.drawImage(im, x, H - tr - 2, tr, tr);
      else { ctx.fillStyle = rgbCss(colorOf('topping', id)); ctx.beginPath(); ctx.arc(x + tr / 2, H - tr / 2 - 2, tr * 0.32, 0, TAU); ctx.fill(); }
    });
  };
  draw(); setTimeout(draw, 120); setTimeout(draw, 500); // icon images decode asynchronously
}
