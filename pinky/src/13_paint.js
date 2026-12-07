// =============================================================================
// Paint engine: strokes on nail canvases, all nail tools, undo / redo
// =============================================================================
var PAINT = {
  tool: 'view', polish: 'p02', color: '#F4A9BC',
  opt: { shape: 'round', len: 3, glit: 0, glitCol: '#F2F4FA', powder: 0, magDir: 0, dot: 1, draw: 'heart', sticker: 'heart', part: 'st_clear', top: 'gloss', stone: 0, size: 1 },
  stroke: null, drops: [], undo: [], redo: [], assist: 'mid', onTouch: null, onChange: null, lockedNails: null
};
var UNDO_MAX = 22;

// ---- snapshots / undo ----------------------------------------------------------
function snapNail(n) {
  return { n: n, col: n.gCol.getImageData(0, 0, n.W, n.H), fx: n.fxD.slice(), cov: n.covD.slice(), p: JSON.parse(JSON.stringify(n.p)), shape: { type: n.shape.type, len: n.shape.len }, prevShape: n.prevShape ? { type: n.prevShape.type, len: n.prevShape.len } : null, morph: n.morph, parts: (n.parts || []).map(partData), bubbles: n.bubbles || 0 };
}
function restoreNail(s) {
  var n = s.n;
  n.gCol.putImageData(s.col, 0, 0); n.fxD.set(s.fx); n.covD.set(s.cov);
  n.p = JSON.parse(JSON.stringify(s.p)); n.bubbles = s.bubbles;
  var shapeChanged = n.shape.type !== s.shape.type || n.shape.len !== s.shape.len || n.morph !== s.morph;
  n.shape = { type: s.shape.type, len: s.shape.len }; n.prevShape = s.prevShape; n.morph = s.morph;
  if (shapeChanged) rebuildNailMesh(n);
  if (typeof setNailParts === 'function') setNailParts(n, s.parts);
  n.dirty.col = n.dirty.fx = n.dirty.cov = true; nailSync(n);
}
function pushUndo(nails) {
  PAINT.undo.push(nails.map(snapNail));
  if (PAINT.undo.length > UNDO_MAX) PAINT.undo.shift();
  PAINT.redo.length = 0;
}
function doUndo() { if (!PAINT.undo.length) return false; var e = PAINT.undo.pop(); PAINT.redo.push(e.map(function (s) { return snapNail(s.n); })); e.forEach(restoreNail); paintChanged(); return true; }
function doRedo() { if (!PAINT.redo.length) return false; var e = PAINT.redo.pop(); PAINT.undo.push(e.map(function (s) { return snapNail(s.n); })); e.forEach(restoreNail); paintChanged(); return true; }
function clearUndo() { PAINT.undo.length = 0; PAINT.redo.length = 0; }
function paintChanged() { if (PAINT.onChange) try { PAINT.onChange(); } catch (e) { } }

// ---- helpers -------------------------------------------------------------------
function curPolish() { return POLISH_BY_ID[PAINT.polish] || { hex: PAINT.color, type: 'cream' }; }
function assistLevel() { return (SAVE && SAVE.settings && SAVE.settings.assist) || 'mid'; }
function frenchLine(n, x) { // canvas y of the smile line at canvas x
  var u = (x / n.W - 0.5) * 2 * (n.hm.Wc / n.hm.hw);
  var yb = (n.vZb - 0.012) * n.H;
  return yb - (1 - Math.min(1, u * u)) * 2.2 * n.ppm;
}

// ---- stroke lifecycle -------------------------------------------------------------
var COAT_TOOLS = { polish: 1, base: 1, top: 1, french: 1, fine: 1, sponge: 1, dot: 1 };
function strokeBegin(n, x, y, t) {
  var tool = PAINT.tool;
  if (PAINT.lockedNails && PAINT.lockedNails.indexOf(n) >= 0) return null;
  if (PAINT.onTouch) { try { if (PAINT.onTouch(n, tool, x, y) === false) return null; } catch (e) { console.error(e); } }
  if (tool === 'part') { partTap(n, x, y); return null; }
  if (tool === 'view' || tool === 'cure') return null;
  pushUndo([n]);
  var snap = PAINT.undo[PAINT.undo.length - 1][0];
  var S = PAINT.stroke = {
    n: n, tool: tool, x: x, y: y, t: t, sx: x, sy: y, dist: 0, speed: 0, moved: 0, seed: Math.random() * 100,
    base: snap.col, out: new ImageData(new Uint8ClampedArray(snap.col.data), n.W, n.H), fxBase: snap.fx, covBase: snap.cov,
    mask: COAT_TOOLS[tool] ? new Uint8Array(n.W * n.H) : null,
    rect: [1e9, 1e9, -1e9, -1e9], polish: curPolish(), dir: [0, 1]
  };
  n.lastTool = tool;
  toolBegin(S);
  stampAt(S, x, y, 0, true);
  flushStroke(S);
  return S;
}
function strokeMove(x, y, t) {
  var S = PAINT.stroke; if (!S) return;
  var dx = x - S.x, dy = y - S.y, d = Math.sqrt(dx * dx + dy * dy), dt = Math.max(0.001, t - S.t);
  if (d < 0.3) return;
  var mm = d / S.n.ppm;
  S.speed = lerp(S.speed, mm / dt, 0.35);
  S.dir = [dx / d, dy / d];
  var spacing = stampSpacing(S);
  var steps = Math.max(1, Math.ceil(d / spacing));
  for (var i = 1; i <= steps; i++) stampAt(S, S.x + dx * i / steps, S.y + dy * i / steps, mm / steps, false);
  S.x = x; S.y = y; S.t = t; S.dist += mm; S.moved += d;
  flushStroke(S);
  toolSound(S, mm / dt);
}
function strokeEnd() {
  var S = PAINT.stroke; if (!S) return;
  PAINT.stroke = null;
  toolEnd(S);
  flushStroke(S, true);
  if (typeof SFX !== 'undefined') SFX.stopLoop('brush'), SFX.stopLoop('file'), SFX.stopLoop('rub');
  paintChanged();
}
function strokeCancel() { if (PAINT.stroke) { var S = PAINT.stroke; PAINT.stroke = null; restoreNail(PAINT.undo.pop()[0]); } }

function stampSpacing(S) {
  var p = S.n.ppm;
  switch (S.tool) { case 'fine': return 0.08 * p; case 'polish': case 'base': case 'top': case 'french': return Math.max(0.4, (S.speed > 110 && assistLevel() !== 'high' ? 0.55 : 0.25) * p); case 'marble': return 0.25 * p; default: return 0.35 * p; }
}
function grow(S, x0, y0, x1, y1) { var r = S.rect; r[0] = Math.min(r[0], Math.floor(x0)); r[1] = Math.min(r[1], Math.floor(y0)); r[2] = Math.max(r[2], Math.ceil(x1)); r[3] = Math.max(r[3], Math.ceil(y1)); }

// ---- footprints into the stroke mask -----------------------------------------------
function maskEllipse(S, cx, cy, rx, ry, ang, val, streak, mode) {
  var n = S.n, W = n.W, H = n.H, M = S.mask, ca = Math.cos(ang), sa = Math.sin(ang);
  var R = Math.max(rx, ry) + 1, x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(W - 1, Math.ceil(cx + R)), y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(H - 1, Math.ceil(cy + R));
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    var dx = x - cx, dy = y - cy, lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
    var q = (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry); if (q >= 1) continue;
    var edge = 1 - smooth(0.62, 1, q);
    var st = 1; if (streak) { st = 1 - streak * (0.5 + 0.5 * Math.sin(lx * 1.7 + S.seed + Math.sin(lx * 0.43 + S.seed * 2) * 2)); }
    var v = val * edge * st * 255, i = x + y * W;
    if (mode === 'add') M[i] = Math.min(255, M[i] + v); else if (v > M[i]) M[i] = v;
  }
  grow(S, x0, y0, x1 + 1, y1 + 1);
}
function maskDisc(S, cx, cy, r, val, mode, noise) {
  var n = S.n, W = n.W, H = n.H, M = S.mask;
  var x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(W - 1, Math.ceil(cx + r + 1)), y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(H - 1, Math.ceil(cy + r + 1));
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy); if (d > r + 0.7) continue;
    var a = clamp(r + 0.5 - d, 0, 1);
    if (noise) a *= clamp(0.35 + 0.9 * fbm(x * 0.35 + S.seed, y * 0.35, 3) - d / r * 0.55, 0, 1);
    var v = val * a * 255, i = x + y * W;
    if (mode === 'add') M[i] = Math.min(255, M[i] + v); else if (v > M[i]) M[i] = v;
  }
  grow(S, x0, y0, x1 + 1, y1 + 1);
}

// ---- tools: begin / stamp / end ------------------------------------------------------
function toolBegin(S) {
  var n = S.n, P = S.polish;
  switch (S.tool) {
    case 'polish': S.k = COAT_K[P.type] || 0.6; S.color = hexToRgb(P.hex); if (typeof SFX !== 'undefined') SFX.play('brushDip');
      if (P.type === 'glitter') { n.p.glitType = P.gt || 0; n.p.glitCol = P.glit || '#ffffff'; }
      if (P.type === 'magnet') { n.p.magCol = P.mag; n.p.magSet = 0; }
      if (P.type === 'shift') { n.p.shiftCol = P.shift; }
      n.p.wet = 1; n.p.cured = 0; n.coats = (n.coats || 0) + 1; break;
    case 'base': S.k = 0; n.p.wet = 1; n.p.cured = 0; if (typeof SFX !== 'undefined') SFX.play('brushDip'); break;
    case 'top': S.k = 0; n.p.wet = 1; n.p.cured = 0; n.p.topType = PAINT.opt.top; if (typeof SFX !== 'undefined') SFX.play('brushDip'); break;
    case 'french': S.k = Math.max(0.85, COAT_K[P.type] || 0.8); S.color = hexToRgb(P.hex); n.p.wet = 1; n.p.cured = 0; break;
    case 'fine': S.k = 0.97; S.color = hexToRgb(PAINT.color); break;
    case 'dot': S.k = 0.98; S.color = hexToRgb(PAINT.color); break;
    case 'sponge': S.k = 0.85; S.color = hexToRgb(PAINT.color); break;
    case 'glitter': n.p.glitType = PAINT.opt.glit; n.p.glitCol = PAINT.opt.glitCol; break;
    case 'mirror': n.p.chromeType = PAINT.opt.powder || 0; break;
    case 'aurora': n.p.chromeType = 2; break;
    case 'magnet': n.p.magDir = [0, 0.785, 1.571, -0.785][PAINT.opt.magDir || 0]; break;
    case 'file': n.fileCount = (n.fileCount || 0) + 1; var tgt = PAINT.opt.shape, tl = PAINT.opt.len * 0.001;
      if (n.shape.type !== tgt) { n.prevShape = { type: n.shape.type, len: n.shape.len }; n.shape.type = tgt; n.morph = 0; }
      n.fileTarget = tl; break;
  }
}
function stampAt(S, x, y, mm, first) {
  var n = S.n, p = n.ppm, as = assistLevel();
  switch (S.tool) {
    case 'polish': case 'base': case 'top': case 'french': {
      var sp = S.speed, thin = as === 'high' ? 1 : clamp(1.15 - Math.max(0, sp - 70) / 160, 0.55, 1);
      var streak = as === 'high' ? 0.04 : (as === 'mid' ? 0.10 : 0.16) + clamp((sp - 60) / 300, 0, 0.18);
      var ang = Math.atan2(S.dir[1], S.dir[0]) + PI / 2;
      var bw = (S.tool === 'french' ? 1.7 : 2.0) * (PAINT.opt.size || 1);
      maskEllipse(S, x, y, bw * p, 0.75 * p, ang, thin, streak, 'max');
      // bubbles when too fast
      if (S.tool === 'polish' && as !== 'high' && sp > 140 && Math.random() < (as === 'low' ? 0.12 : 0.06) && nailMaskAt(n, x, y) > 0.5) addBubble(S, x + RR(-1, 1) * p, y + RR(-1, 1) * p);
      break;
    }
    case 'fine': maskDisc(S, x, y, 0.22 * p * (PAINT.opt.size || 1), 1, 'max'); break;
    case 'dot': if (first) { var dr = [0.45, 0.8, 1.25][PAINT.opt.dot | 0] * p; maskDisc(S, x, y, dr, 1, 'max'); S.dotR = dr; } break;
    case 'sponge': maskDisc(S, x, y, 1.9 * p, first ? 0.5 : 0.18, 'add', true); break;
    case 'wipe': wipeAt(S, x, y, 1.25 * p); break;
    case 'glitter': dataStamp(n, n.fxD, 1, x, y, 1.7 * p, first ? 90 : 26, 'add', true); dataStamp(n, n.fxD, 0, x, y, 1.7 * p, 6, 'add'); grow(S, x - 2 * p, y - 2 * p, x + 2 * p, y + 2 * p); break;
    case 'mirror': case 'aurora': dataStamp(n, n.fxD, 2, x, y, 1.8 * p, first ? 30 : 22, 'add', false, nailMaskAt(n, x, y) < 0.2 ? 0 : 1); grow(S, x - 2 * p, y - 2 * p, x + 2 * p, y + 2 * p); break;
    case 'magnet': n.p.magPos = [x / n.W, y / n.H]; n.p.magSet = Math.min(1, n.p.magSet + 0.12); break;
    case 'file': fileAt(S, x, y, mm); break;
    case 'pusher': { var cy = n.vZc * n.H; if (Math.abs(y - cy) < 3.5 * p) { n.p.cuticle = Math.max(0, n.p.cuticle - mm * 0.09 - (first ? 0.04 : 0)); } break; }
    case 'oil': if (first) { n.p.oil = 1; if (typeof SFX !== 'undefined') SFX.play('oil'); } break;
    case 'ink': if (first) { PAINT.drops.push({ n: n, x: x, y: y, c: hexToRgb(PAINT.color), t: 0, rmax: RR(2.6, 3.6) * p, seed: Math.random() * 99, out: S.out }); if (typeof SFX !== 'undefined') SFX.play('drip'); } break;
    case 'marble': smudgeAt(S, x, y); break;
    case 'tortoise': if (first || S.moved > 2.5 * p * (S.blobs || 0)) { tortoiseBlob(S, x, y); S.blobs = (S.blobs || 0) + 1; } break;
    case 'stone': if (first) stoneFill(S); break;
    case 'draw': if (first) drawShapeAt(S, x, y); break;
    case 'sticker': if (first) stickerAt(S, x, y); break;
  }
}
function toolEnd(S) {
  var n = S.n;
  if (S.mask && (S.tool === 'polish' || S.tool === 'base' || S.tool === 'top' || S.tool === 'french')) {
    // self-leveling: blur the stroke mask a little (more with assist)
    var as = assistLevel(); blurMask(S, as === 'high' ? 2 : as === 'mid' ? 1 : 0);
  }
  if (S.tool === 'magnet') { n.p.magSet = Math.max(n.p.magSet, 0.85); }
  if (S.tool === 'file') { n.morph = Math.min(1, n.morph); rebuildNailMesh(n); }
  if (S.tool === 'dot') { if (S.dotR) dataStamp(n, n.fxD, 0, S.x, S.y, S.dotR, 80, 'max'); }
  if (S.tool === 'fine') { /* raised lines */ }
}
function blurMask(S, r) {
  if (!r) return; var n = S.n, W = n.W, H = n.H, M = S.mask, R = S.rect;
  var x0 = Math.max(0, R[0] - r), y0 = Math.max(0, R[1] - r), x1 = Math.min(W - 1, R[2] + r), y1 = Math.min(H - 1, R[3] + r);
  var tmp = new Float32Array((x1 - x0 + 1) * (y1 - y0 + 1)), w = x1 - x0 + 1;
  for (var pass = 0; pass < 2; pass++) {
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var s = 0, c = 0; for (var k = -r; k <= r; k++) { var xx = pass ? x : x + k, yy = pass ? y + k : y; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += M[xx + yy * W]; c++; } tmp[(x - x0) + (y - y0) * w] = s / c; }
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) M[x + y * W] = tmp[(x - x0) + (y - y0) * w];
  }
  grow(S, x0, y0, x1, y1);
}

// ---- compositing the stroke ----------------------------------------------------------
function flushStroke(S, final) {
  var n = S.n, R = S.rect;
  if (R[0] > R[2]) { nailSync(n); return; }
  var W = n.W, H = n.H;
  var x0 = clamp(R[0], 0, W - 1), y0 = clamp(R[1], 0, H - 1), x1 = clamp(R[2], 0, W - 1), y1 = clamp(R[3], 0, H - 1);
  if (S.mask) compositeCoat(S, x0, y0, x1, y1);
  if (S.dirtyCol || S.mask) { n.gCol.putImageData(S.out, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); n.dirty.col = true; }
  n.dirty.fx = true; n.dirty.cov = true;
  nailSync(n);
}
function compositeCoat(S, x0, y0, x1, y1) {
  var n = S.n, W = n.W, M = S.mask, B = S.base.data, O = S.out.data, FB = S.fxBase, CB = S.covBase, F = n.fxD, C = n.covD;
  var as = assistLevel(), md = n.maskData, P = S.polish, tool = S.tool;
  var col = S.color || [0, 0, 0], k = S.k || 0;
  for (var y = y0; y <= y1; y++) {
    var fl = tool === 'french' ? frenchLine(n, 0) : 0;
    for (var x = x0; x <= x1; x++) {
      var i = x + y * W, pi = i * 4, m = M[i] / 255;
      var di = ((n.H - 1 - y) * W + x) * 4;
      if (m <= 0) { O[pi] = B[pi]; O[pi + 1] = B[pi + 1]; O[pi + 2] = B[pi + 2]; O[pi + 3] = B[pi + 3]; for (var c = 0; c < 4; c++) { F[di + c] = FB[di + c]; C[di + c] = CB[di + c]; } continue; }
      var inNail = md[pi + 3] / 255;
      if (tool === 'french') { var fy = frenchLine(n, x); m *= smooth(fy - 0.6, fy + 0.6, y); }
      if (as === 'high' || tool === 'base' || tool === 'top') m *= inNail;
      else if (as === 'mid') m *= Math.max(inNail, 0.55);
      if (m <= 0.002) { O[pi] = B[pi]; O[pi + 1] = B[pi + 1]; O[pi + 2] = B[pi + 2]; O[pi + 3] = B[pi + 3]; for (var c = 0; c < 4; c++) { F[di + c] = FB[di + c]; C[di + c] = CB[di + c]; } continue; }
      var sa = m * k, ba = B[pi + 3] / 255;
      if (k > 0) {
        var oa = sa + ba * (1 - sa);
        O[pi] = (col[0] * sa + B[pi] * ba * (1 - sa)) / oa; O[pi + 1] = (col[1] * sa + B[pi + 1] * ba * (1 - sa)) / oa; O[pi + 2] = (col[2] * sa + B[pi + 2] * ba * (1 - sa)) / oa; O[pi + 3] = oa * 255;
      } else { O[pi] = B[pi]; O[pi + 1] = B[pi + 1]; O[pi + 2] = B[pi + 2]; O[pi + 3] = B[pi + 3]; }
      // fx: R height, G glitter, B chrome, A magnet ; cov: R base, G gloss, B matte, A shift
      var fr = FB[di], fg = FB[di + 1], fb = FB[di + 2], fa = FB[di + 3];
      var cr = CB[di], cg = CB[di + 1], cb = CB[di + 2], ca = CB[di + 3];
      if (tool === 'polish' || tool === 'french') {
        var cover = sa;
        fr = fr * (1 - m * 0.45) + m * (70 + 50 * (1 - m));
        fg = fg * (1 - cover * 0.85); fb = fb * (1 - cover * 0.9);
        if (P.type === 'glitter') fg = fg + (255 - fg) * m * 0.42;
        if (P.type === 'magnet') fa = fa + (255 - fa) * m * 0.85; else fa = fa * (1 - cover * 0.9);
        if (P.type === 'shift') ca = ca + (255 - ca) * m * 0.8; else ca = ca * (1 - cover * 0.9);
        cg = cg * (1 - m); cb = cb * (1 - m);
      } else if (tool === 'fine' || tool === 'dot') {
        fr = Math.max(fr, m * (tool === 'dot' ? 120 : 90)); fg = fg * (1 - m); fb = fb * (1 - m * 0.95);
      } else if (tool === 'sponge') {
        fr = fr * (1 - m * 0.2) + m * 30; fg = fg * (1 - sa * 0.6); fb = fb * (1 - sa * 0.7); ca = ca * (1 - sa * 0.7);
      } else if (tool === 'base') {
        cr = Math.max(cr, m * 255); fr = Math.max(fr, m * 40);
      } else if (tool === 'top') {
        fr = fr * (1 - m * 0.55) + m * 55;
        if (PAINT.opt.top === 'matte') { cb = Math.max(cb, m * 255); cg = cg * (1 - m); } else { cg = Math.max(cg, m * 255); cb = cb * (1 - m); }
      }
      F[di] = fr; F[di + 1] = fg; F[di + 2] = fb; F[di + 3] = fa; C[di] = cr; C[di + 1] = cg; C[di + 2] = cb; C[di + 3] = ca;
    }
  }
}
function addBubble(S, x, y) {
  var n = S.n; n.bubbles = (n.bubbles || 0) + 1;
  var r = RR(0.25, 0.45) * n.ppm;
  for (var yy = Math.floor(y - r - 1); yy <= y + r + 1; yy++) for (var xx = Math.floor(x - r - 1); xx <= x + r + 1; xx++) {
    if (xx < 0 || yy < 0 || xx >= n.W || yy >= n.H) continue;
    var d = Math.sqrt((xx - x) * (xx - x) + (yy - y) * (yy - y)) / r; if (d > 1.2) continue;
    var di = ndi(n, xx, yy), ring = Math.exp(-Math.pow((d - 0.85) * 5, 2)) * 120 - (d < 0.8 ? 35 : 0);
    n.fxD[di] = clamp(n.fxD[di] + ring, 0, 255);
    S.fxBase[di] = n.fxD[di];
  }
}
// generic data stamp on fx/cov arrays (channel c)
function dataStamp(n, D, c, cx, cy, r, amt, mode, noisy, clipNail) {
  var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n.W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n.H - 1, Math.ceil(cy + r));
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) / r; if (d >= 1) continue;
    var a = 1 - smooth(0.4, 1, d);
    if (noisy) a *= 0.4 + 0.9 * hash2(x * 1.3 + cx, y * 0.7 + cy);
    if (clipNail !== undefined && clipNail) a *= n.maskData[(x + y * n.W) * 4 + 3] / 255;
    var di = ndi(n, x, y) + c;
    if (mode === 'add') D[di] = Math.min(255, D[di] + amt * a); else D[di] = Math.max(D[di], amt * a);
  }
}

// ---- wipe (wood stick) ----------------------------------------------------------------
function wipeAt(S, cx, cy, r) {
  var n = S.n, O = S.out.data, md = n.maskData;
  var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n.W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n.H - 1, Math.ceil(cy + r));
  var edge = 0.28 * n.ppm, wiped = 0;
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)); if (d > r) continue;
    var pi = (x + y * n.W) * 4, inside = md[pi + 3] / 255;
    // allow cleaning a thin rim at the nail edge
    var cleanable = inside < 0.5 ? 1 : 0;
    if (!cleanable) { var nearOut = nailMaskAt(n, x + edge, y) < 0.5 || nailMaskAt(n, x - edge, y) < 0.5 || nailMaskAt(n, x, y - edge) < 0.5 || nailMaskAt(n, x, y + edge) < 0.5; if (nearOut && y < (n.vZb * n.H)) cleanable = 0.6; }
    if (!cleanable) continue;
    var f = (1 - d / r) * 0.75 * cleanable;
    if (O[pi + 3] > 3) wiped++;
    O[pi + 3] = O[pi + 3] * (1 - f);
    var di = ndi(n, x, y); n.fxD[di + 1] *= (1 - f); n.fxD[di + 2] *= (1 - f); n.fxD[di + 3] *= (1 - f); n.fxD[di] *= (1 - f * 0.5);
  }
  if (wiped) S.wiped = true;
  S.dirtyCol = true; grow(S, x0, y0, x1 + 1, y1 + 1);
}

// ---- file (shape) ----------------------------------------------------------------------
function fileAt(S, x, y, mm) {
  var n = S.n; if (!mm) return;
  var speed = S.speed;
  n.morph = Math.min(1, (n.morph == null ? 1 : n.morph) + mm * 0.035);
  var tl = n.fileTarget == null ? n.shape.len : n.fileTarget;
  if (n.growing) tl = n.shape.len + 0.0004; // anomaly: nail grows back
  var dl = tl - n.shape.len;
  n.shape.len += clamp(dl, -mm * 0.00022, mm * 0.00022);
  n.shape.len = clamp(n.shape.len, 0, NAIL_MAXFREE);
  n.fileDust = (n.fileDust || 0) + mm;
  var now = performance.now();
  if (!S.lastRebuild || now - S.lastRebuild > 90) { rebuildNailMesh(n); S.lastRebuild = now; }
  if (typeof spawnDust === 'function' && Math.random() < 0.6) spawnDust(n, speed);
}

// ---- smudge (marble) ---------------------------------------------------------------------
function smudgeAt(S, x, y) {
  var n = S.n, O = S.out.data, r = 1.1 * n.ppm, px = S.px == null ? x : S.px, py = S.py == null ? y : S.py;
  var dx = x - px, dy = y - py;
  var x0 = Math.max(0, Math.floor(x - r)), x1 = Math.min(n.W - 1, Math.ceil(x + r)), y0 = Math.max(0, Math.floor(y - r)), y1 = Math.min(n.H - 1, Math.ceil(y + r));
  var copy = new Uint8ClampedArray(O);
  for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) {
    var d = Math.sqrt((xx - x) * (xx - x) + (yy - y) * (yy - y)) / r; if (d >= 1) continue;
    var f = (1 - d * d) * 0.6, sx = Math.round(xx - dx), sy = Math.round(yy - dy);
    if (sx < 0 || sy < 0 || sx >= n.W || sy >= n.H) continue;
    var pi = (xx + yy * n.W) * 4, si = (sx + sy * n.W) * 4;
    for (var c = 0; c < 4; c++) O[pi + c] = lerp(copy[pi + c], copy[si + c], f);
  }
  S.px = x; S.py = y; S.dirtyCol = true; grow(S, x0, y0, x1 + 1, y1 + 1);
}

// ---- nuance ink drops (animated) ----------------------------------------------------------------
function updateDrops(dt) {
  for (var i = PAINT.drops.length - 1; i >= 0; i--) {
    var D = PAINT.drops[i], n = D.n; D.t += dt;
    var r = D.rmax * (1 - Math.exp(-D.t * 2.6)), O = D.out.data;
    var x0 = Math.max(0, Math.floor(D.x - r - 2)), x1 = Math.min(n.W - 1, Math.ceil(D.x + r + 2)), y0 = Math.max(0, Math.floor(D.y - r - 2)), y1 = Math.min(n.H - 1, Math.ceil(D.y + r + 2));
    var cur = n.gCol.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1), C = cur.data, w = x1 - x0 + 1;
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var dx = x - D.x, dy = y - D.y, ang = Math.atan2(dy, dx), d = Math.sqrt(dx * dx + dy * dy);
      var rr = r * (0.82 + 0.35 * vnoise(Math.cos(ang) * 2 + D.seed, Math.sin(ang) * 2 + D.seed));
      if (d > rr) continue;
      var a = 0.05 * (0.4 + 0.6 * (1 - d / rr)) + (d > rr * 0.85 ? 0.04 : 0); // darker rim
      var ci = ((x - x0) + (y - y0) * w) * 4, ba = C[ci + 3] / 255, oa = a + ba * (1 - a);
      C[ci] = (D.c[0] * a + C[ci] * ba * (1 - a)) / oa; C[ci + 1] = (D.c[1] * a + C[ci + 1] * ba * (1 - a)) / oa; C[ci + 2] = (D.c[2] * a + C[ci + 2] * ba * (1 - a)) / oa; C[ci + 3] = oa * 255;
    }
    n.gCol.putImageData(cur, x0, y0); n.dirty.col = true; nailSync(n);
    if (D.t > 1.6) PAINT.drops.splice(i, 1);
  }
}

// ---- canvas-drawn art (tortoise, stone, hand-drawn shapes, stickers) --------------------------------
var _tmpC = null;
function tmpCanvas(n) { if (!_tmpC || _tmpC.width !== n.W || _tmpC.height !== n.H) _tmpC = mkCanvas(n.W, n.H); var g = _tmpC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, n.W, n.H); return g; }
function commitTmp(S, clip) {
  var n = S.n, g = _tmpC.getContext('2d');
  if (clip) { g.globalCompositeOperation = 'destination-in'; g.drawImage(n.mask, 0, 0); g.globalCompositeOperation = 'source-over'; }
  n.gCol.drawImage(_tmpC, 0, 0);
  // refresh the working buffer so later buffer ops in the same stroke see this
  S.out = n.gCol.getImageData(0, 0, n.W, n.H);
  n.dirty.col = true;
}
function tortoiseBlob(S, x, y) {
  var n = S.n, g = tmpCanvas(n), p = n.ppm;
  var cols = ['rgba(120,52,12,0.55)', 'rgba(70,28,8,0.5)', 'rgba(170,92,30,0.45)', 'rgba(40,16,6,0.55)'];
  for (var i = 0; i < 4; i++) {
    var bx = x + RR(-1.6, 1.6) * p, by = y + RR(-1.6, 1.6) * p, br = RR(0.6, 1.7) * p;
    var gr = g.createRadialGradient(bx, by, 0, bx, by, br);
    gr.addColorStop(0, cols[i % 4]); gr.addColorStop(0.6, cols[(i + 1) % 4].replace(/0\.\d+\)/, '0.25)')); gr.addColorStop(1, 'rgba(120,60,20,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(bx, by, br * RR(0.8, 1.3), br * RR(0.7, 1.1), R() * PI, 0, TAU); g.fill();
  }
  commitTmp(S, assistLevel() !== 'low');
  dataStamp(n, n.fxD, 0, x, y, 2 * p, 40, 'max');
}
var STONE_STYLES = [
  { name: 'ターコイズ', base: '#3fb7ad', vein: 'rgba(40,40,40,0.75)', fleck: 'rgba(255,255,255,0.25)' },
  { name: '大理石', base: '#f4f1ee', vein: 'rgba(120,120,130,0.55)', fleck: 'rgba(212,170,90,0.8)' },
  { name: 'ローズクォーツ', base: '#f2c6cf', vein: 'rgba(255,255,255,0.7)', fleck: 'rgba(200,120,140,0.35)' }
];
function stoneFill(S) {
  var n = S.n, g = tmpCanvas(n), st = STONE_STYLES[PAINT.opt.stone || 0], p = n.ppm;
  g.fillStyle = st.base; g.fillRect(0, 0, n.W, n.H);
  for (var i = 0; i < 260; i++) { g.fillStyle = 'rgba(255,255,255,' + (R() * 0.08) + ')'; g.beginPath(); g.arc(R() * n.W, R() * n.H, R() * 3 * p, 0, TAU); g.fill(); }
  g.strokeStyle = st.vein; g.lineCap = 'round';
  for (var v = 0; v < 6; v++) {
    var x = R() * n.W, y = R() * n.H, ang = R() * TAU; g.lineWidth = RR(0.12, 0.45) * p; g.beginPath(); g.moveTo(x, y);
    for (var s = 0; s < 40; s++) { ang += RR(-0.5, 0.5); x += Math.cos(ang) * p * 0.7; y += Math.sin(ang) * p * 0.7; g.lineTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = st.fleck; for (var f = 0; f < 3; f++) { g.lineWidth = 0.15 * p; g.beginPath(); var x2 = R() * n.W, y2 = R() * n.H; g.moveTo(x2, y2); for (var s2 = 0; s2 < 20; s2++) { x2 += RR(-1, 1) * p; y2 += RR(0, 1) * p; g.lineTo(x2, y2); } g.stroke(); }
  commitTmp(S, true);
  if (typeof SFX !== 'undefined') SFX.play('brushStroke');
}
// vector shapes for hand-drawn art and stickers
function drawArtShape(g, id, cx, cy, s, color, outline) {
  g.save(); g.translate(cx, cy);
  g.fillStyle = color; g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
  switch (id) {
    case 'heart': heartPath(g, 0, 0.1 * s, s * 0.95); g.fill(); break;
    case 'star': starPath(g, 0, 0, s * 0.95, s * 0.42, 5); g.fill(); break;
    case 'flower': for (var i = 0; i < 5; i++) { var a = i * TAU / 5 - PI / 2; g.beginPath(); g.ellipse(Math.cos(a) * s * 0.45, Math.sin(a) * s * 0.45, s * 0.38, s * 0.28, a, 0, TAU); g.fill(); } g.fillStyle = '#ffe38a'; g.beginPath(); g.arc(0, 0, s * 0.24, 0, TAU); g.fill(); break;
    case 'ribbon': g.beginPath(); g.ellipse(-s * 0.42, 0, s * 0.42, s * 0.3, -0.3, 0, TAU); g.ellipse(s * 0.42, 0, s * 0.42, s * 0.3, 0.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-0.1 * s, 0.1 * s); g.lineTo(-0.45 * s, 0.85 * s); g.lineTo(-0.2 * s, 0.75 * s); g.lineTo(0, 0.2 * s); g.lineTo(0.2 * s, 0.75 * s); g.lineTo(0.45 * s, 0.85 * s); g.lineTo(0.1 * s, 0.1 * s); g.fill(); g.beginPath(); g.arc(0, 0, s * 0.17, 0, TAU); g.fill(); break;
    case 'moon': g.beginPath(); g.arc(0, 0, s * 0.8, 0, TAU); g.arc(s * 0.38, -s * 0.2, s * 0.68, 0, TAU, true); g.fill(); break;
    case 'love': g.font = '700 ' + Math.round(s * 0.9) + 'px "Pacifico", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('love', 0, 0); break;
    case 'xo': g.font = '700 ' + Math.round(s * 0.95) + 'px "Quicksand", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('xo', 0, 0); break;
    case 'line': g.lineWidth = s * 0.16; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.5, s, 0); g.stroke(); break;
  }
  g.restore();
}
var DRAW_SHAPES = [{ id: 'heart', name: 'ハート' }, { id: 'star', name: 'ほし' }, { id: 'flower', name: 'おはな' }, { id: 'ribbon', name: 'リボン' }, { id: 'moon', name: 'つき' }, { id: 'love', name: 'love' }, { id: 'xo', name: 'xo' }];
function drawShapeAt(S, x, y) {
  var n = S.n, g = tmpCanvas(n), s = [1.1, 1.7, 2.4][PAINT.opt.dot | 0] * n.ppm;
  drawArtShape(g, PAINT.opt.draw, x, y, s, PAINT.color);
  commitTmp(S, assistLevel() === 'high');
  dataStamp(n, n.fxD, 0, x, y, s, 70, 'max');
  if (typeof SFX !== 'undefined') SFX.play('brushStroke');
}
// stickers: colourful original drawings rendered once per id
var STICKER_CACHE = {};
function stickerCanvas(id) {
  if (STICKER_CACHE[id]) return STICKER_CACHE[id];
  var c = mkCanvas(96, 96), g = c.getContext('2d'); g.translate(48, 48);
  function outline(fn) { g.save(); g.shadowColor = 'rgba(255,255,255,1)'; g.lineWidth = 9; g.strokeStyle = '#fff'; fn(true); g.restore(); fn(false); }
  var shapes = {
    heart: function (o) { heartPath(g, 0, 4, 34); if (o) g.stroke(); else { var gr = g.createLinearGradient(0, -30, 0, 30); gr.addColorStop(0, '#ff9cc2'); gr.addColorStop(1, '#ff4f8f'); g.fillStyle = gr; g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-12, -10, 6, 4, -0.6, 0, TAU); g.fill(); } },
    star: function (o) { starPath(g, 0, 0, 36, 16, 5); if (o) g.stroke(); else { var gr = g.createLinearGradient(0, -36, 0, 30); gr.addColorStop(0, '#fff1a6'); gr.addColorStop(1, '#ffc83d'); g.fillStyle = gr; g.fill(); } },
    ribbon: function (o) { if (o) { g.beginPath(); g.ellipse(-16, 0, 17, 12, -0.3, 0, TAU); g.ellipse(16, 0, 17, 12, 0.3, 0, TAU); g.stroke(); return; } g.fillStyle = '#ff8fb6'; g.beginPath(); g.ellipse(-16, 0, 17, 12, -0.3, 0, TAU); g.ellipse(16, 0, 17, 12, 0.3, 0, TAU); g.fill(); g.fillStyle = '#ff6aa0'; g.beginPath(); g.moveTo(-4, 4); g.lineTo(-16, 30); g.lineTo(-8, 27); g.lineTo(0, 8); g.lineTo(8, 27); g.lineTo(16, 30); g.lineTo(4, 4); g.fill(); g.fillStyle = '#ffd1e3'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); },
    cherry: function (o) { if (o) { g.beginPath(); g.arc(-12, 14, 14, 0, TAU); g.arc(14, 10, 14, 0, TAU); g.stroke(); return; } g.strokeStyle = '#4c9a55'; g.lineWidth = 3; g.beginPath(); g.moveTo(-12, 2); g.quadraticCurveTo(-2, -22, 10, -28); g.moveTo(14, -2); g.quadraticCurveTo(10, -16, 10, -28); g.stroke(); g.fillStyle = '#7cc46d'; g.beginPath(); g.ellipse(18, -28, 10, 5, 0.3, 0, TAU); g.fill(); ['#e8304a', '#ff4d63'].forEach(function (c, i) { g.fillStyle = c; g.beginPath(); g.arc(i ? 14 : -12, i ? 10 : 14, 14, 0, TAU); g.fill(); }); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(-17, 9, 4, 0, TAU); g.arc(9, 5, 4, 0, TAU); g.fill(); },
    flower: function (o) { for (var i = 0; i < 5; i++) { var a = i * TAU / 5 - PI / 2; g.beginPath(); g.ellipse(Math.cos(a) * 18, Math.sin(a) * 18, 15, 11, a, 0, TAU); if (o) g.stroke(); else { g.fillStyle = i % 2 ? '#ffd3e6' : '#ffc0db'; g.fill(); } } if (!o) { g.fillStyle = '#ffd95a'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); } },
    sparkle: function (o) { g.beginPath(); for (var i = 0; i < 8; i++) { var r = i % 2 ? 9 : 38, a = i * PI / 4 - PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); if (o) g.stroke(); else { var gr = g.createRadialGradient(0, 0, 0, 0, 0, 38); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#bfe8ff'); g.fillStyle = gr; g.fill(); } },
    bear: function (o) { if (o) { g.beginPath(); g.arc(0, 4, 28, 0, TAU); g.arc(-22, -20, 11, 0, TAU); g.arc(22, -20, 11, 0, TAU); g.stroke(); return; } g.fillStyle = '#c98f5f'; g.beginPath(); g.arc(-22, -20, 11, 0, TAU); g.arc(22, -20, 11, 0, TAU); g.fill(); g.beginPath(); g.arc(0, 4, 28, 0, TAU); g.fill(); g.fillStyle = '#f0d2b4'; g.beginPath(); g.ellipse(0, 14, 13, 10, 0, 0, TAU); g.fill(); g.fillStyle = '#3d2618'; g.beginPath(); g.arc(-10, -2, 3.5, 0, TAU); g.arc(10, -2, 3.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, 10, 4, 3, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,120,140,0.5)'; g.beginPath(); g.arc(-17, 8, 5, 0, TAU); g.arc(17, 8, 5, 0, TAU); g.fill(); },
    cake: function (o) { if (o) { roundRect(g, -28, -10, 56, 36, 8); g.stroke(); return; } g.fillStyle = '#fff7f0'; roundRect(g, -28, -10, 56, 36, 8); g.fill(); g.fillStyle = '#ffb3c9'; roundRect(g, -28, 4, 56, 7, 3); g.fill(); g.fillStyle = '#ffffff'; for (var i = 0; i < 5; i++) { g.beginPath(); g.arc(-22 + i * 11, -10, 7, 0, TAU); g.fill(); } g.fillStyle = '#e8304a'; g.beginPath(); g.arc(0, -20, 8, 0, TAU); g.fill(); },
    strawberry: function (o) { g.beginPath(); g.moveTo(0, 32); g.bezierCurveTo(-30, 10, -26, -22, 0, -18); g.bezierCurveTo(26, -22, 30, 10, 0, 32); if (o) { g.stroke(); return; } g.fillStyle = '#ff4d63'; g.fill(); g.fillStyle = '#ffe38a'; for (var i = 0; i < 9; i++) { g.beginPath(); g.ellipse(-12 + (i % 3) * 12, -6 + Math.floor(i / 3) * 11, 1.6, 2.4, 0, 0, TAU); g.fill(); } g.fillStyle = '#5fbf6a'; starPath(g, 0, -20, 13, 5, 5); g.fill(); },
    crown: function (o) { g.beginPath(); g.moveTo(-30, 20); g.lineTo(-30, -14); g.lineTo(-15, 2); g.lineTo(0, -24); g.lineTo(15, 2); g.lineTo(30, -14); g.lineTo(30, 20); g.closePath(); if (o) { g.stroke(); return; } var gr = g.createLinearGradient(0, -24, 0, 20); gr.addColorStop(0, '#fff0b3'); gr.addColorStop(1, '#e8b84a'); g.fillStyle = gr; g.fill(); g.fillStyle = '#ff7fb0'; g.beginPath(); g.arc(0, 6, 5, 0, TAU); g.fill(); g.fillStyle = '#8fd3ff'; g.beginPath(); g.arc(-16, 10, 3.5, 0, TAU); g.arc(16, 10, 3.5, 0, TAU); g.fill(); },
    moon: function (o) { g.beginPath(); g.arc(0, 0, 32, 0, TAU); g.arc(14, -8, 27, 0, TAU, true); if (o) { g.stroke(); return; } g.fillStyle = '#ffe9a0'; g.fill(); },
    butterfly: function (o) { g.beginPath(); g.ellipse(-16, -10, 17, 14, -0.5, 0, TAU); g.ellipse(16, -10, 17, 14, 0.5, 0, TAU); g.ellipse(-12, 14, 11, 10, 0.4, 0, TAU); g.ellipse(12, 14, 11, 10, -0.4, 0, TAU); if (o) { g.stroke(); return; } var gr = g.createLinearGradient(-30, 0, 30, 0); gr.addColorStop(0, '#b9a2ff'); gr.addColorStop(0.5, '#ffc1e3'); gr.addColorStop(1, '#9fd8ff'); g.fillStyle = gr; g.fill(); g.fillStyle = '#5b3a44'; g.beginPath(); g.ellipse(0, 2, 3, 18, 0, 0, TAU); g.fill(); },
    cloud: function (o) { g.beginPath(); g.arc(-14, 6, 15, 0, TAU); g.arc(6, -4, 19, 0, TAU); g.arc(22, 8, 13, 0, TAU); g.rect(-14, 6, 36, 15); if (o) { g.stroke(); return; } g.fillStyle = '#ffffff'; g.fill(); g.fillStyle = 'rgba(180,210,255,0.5)'; g.fillRect(-14, 15, 36, 6); },
    note: function (o) { if (o) { g.beginPath(); g.arc(-10, 20, 11, 0, TAU); g.rect(-2, -26, 22, 46); g.stroke(); return; } g.fillStyle = '#7b6cff'; g.beginPath(); g.ellipse(-10, 20, 11, 8, -0.4, 0, TAU); g.fill(); g.fillRect(-2, -26, 5, 46); g.beginPath(); g.moveTo(3, -26); g.quadraticCurveTo(22, -16, 18, 2); g.quadraticCurveTo(14, -10, 3, -12); g.fill(); },
    clover: function (o) { for (var i = 0; i < 4; i++) { g.save(); g.rotate(i * PI / 2); heartPath(g, 0, -15, 15); g.restore(); if (o) g.stroke(); else { g.fillStyle = '#5fcf8a'; g.fill(); } } },
    paw: function (o) { g.beginPath(); g.ellipse(0, 10, 16, 13, 0, 0, TAU); [[-18, -10], [-7, -22], [7, -22], [18, -10]].forEach(function (p) { g.moveTo(p[0] + 7, p[1]); g.arc(p[0], p[1], 7, 0, TAU); }); if (o) { g.stroke(); return; } g.fillStyle = '#ff9fc0'; g.fill(); }
  };
  var f = shapes[id] || shapes.heart;
  g.save(); g.lineWidth = 8; g.strokeStyle = '#fff'; f(true); g.restore();
  f(false);
  STICKER_CACHE[id] = c;
  return c;
}
function stickerAt(S, x, y) {
  var n = S.n, g = tmpCanvas(n), s = [3.6, 4.8, 6.0][PAINT.opt.dot | 0] * n.ppm, c = stickerCanvas(PAINT.opt.sticker);
  g.save(); g.translate(x, y); g.rotate(RR(-0.15, 0.15)); g.drawImage(c, -s / 2, -s / 2, s, s); g.restore();
  commitTmp(S, assistLevel() !== 'low');
  dataStamp(n, n.fxD, 0, x, y, s * 0.48, 95, 'max');
  if (typeof SFX !== 'undefined') SFX.play('stickerPeel'), after(0.25, function () { SFX.play('stickerStick'); });
}

// ---- copying designs ------------------------------------------------------------------
function copyNailDesign(src, dst) {
  var sb = src.nailBox, db = dst.nailBox;
  // expand boxes by 30% to include overflow areas
  function ex(b, n) { var w = b[2] - b[0], h = b[3] - b[1]; return [b[0] - w * 0.3, b[1] - h * 0.15, b[2] + w * 0.3, b[3] + h * 0.15]; }
  var s = ex(sb, src), d = ex(db, dst);
  dst.shape = { type: src.shape.type, len: src.shape.len }; dst.prevShape = null; dst.morph = 1; rebuildNailMesh(dst);
  db = dst.nailBox; d = ex(db, dst);
  dst.gCol.clearRect(0, 0, dst.W, dst.H);
  dst.gCol.drawImage(src.col, s[0], s[1], s[2] - s[0], s[3] - s[1], d[0], d[1], d[2] - d[0], d[3] - d[1]);
  [['fxD'], ['covD']].forEach(function (k) {
    var S = src[k[0]], D = dst[k[0]]; D.fill(0);
    for (var y = 0; y < dst.H; y++) for (var x = 0; x < dst.W; x++) {
      var u = (x - d[0]) / (d[2] - d[0]), v = (y - d[1]) / (d[3] - d[1]); if (u < 0 || v < 0 || u > 1 || v > 1) continue;
      var sx = Math.round(s[0] + u * (s[2] - s[0])), sy = Math.round(s[1] + v * (s[3] - s[1])); if (sx < 0 || sy < 0 || sx >= src.W || sy >= src.H) continue;
      var si = ndi(src, sx, sy), di = ndi(dst, x, y); D[di] = S[si]; D[di + 1] = S[si + 1]; D[di + 2] = S[si + 2]; D[di + 3] = S[si + 3];
    }
  });
  dst.p = JSON.parse(JSON.stringify(src.p));
  dst.bubbles = src.bubbles || 0; dst.coats = src.coats;
  if (typeof setNailParts === 'function') setNailParts(dst, (src.parts || []).map(function (pd) { var q = partData(pd); var px = s[0] + q.u * src.W - 0, py = s[1]; var uu = ((q.u * src.W - s[0]) / (s[2] - s[0])) * (d[2] - d[0]) + d[0], vv = ((q.v * src.H - s[1]) / (s[3] - s[1])) * (d[3] - d[1]) + d[1]; q.u = uu / dst.W; q.v = vv / dst.H; return q; }));
  dst.dirty.col = dst.dirty.fx = dst.dirty.cov = true; nailSync(dst);
}
function nailHasDesign(n) { var d = n.gCol.getImageData(n.nailBox[0] | 0, n.nailBox[1] | 0, Math.max(1, (n.nailBox[2] - n.nailBox[0]) | 0), Math.max(1, (n.nailBox[3] - n.nailBox[1]) | 0)).data; var c = 0; for (var i = 3; i < d.length; i += 16) if (d[i] > 40) c++; return c > 20 || (n.parts && n.parts.length); }
