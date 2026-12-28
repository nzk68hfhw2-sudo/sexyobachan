// Hair builder. A cap that hugs the head (its lower edge is the hairline, shaped by the
// front/back style), plus hanging hair, tails, buns and small add-ons. One merged geometry.
import { Geo, sweep, taper, blob, merge, jitter } from '../geo.js';
import { HAIR_FRONT, HAIR_BACK } from '../../data/faceparts.js';
import { shapeOf, headAt, headTop, dirFromLonLat, DEG, HEAD_R } from './head.js';
import { clamp, lerp, smooth } from '../../core/rng.js';

const FRONT_A = 70, FRONT_B = 98; // degrees: where the front style hands over to the back style

function frontEdge(f, deg) {
  if (f.kind === 'none') return 66;
  const x = clamp(deg / 86, -1.2, 1.2);
  let lat;
  switch (f.kind) {
    case 'fringe': lat = f.e + (f.curve || 0) * x * x; break;
    case 'swept': lat = f.e + f.slope * x + 3 * x * x; break;
    case 'part': lat = f.e + f.rise * Math.exp(-(((x - f.part) / f.pw) ** 2)) + (f.slope || 0) * x; break;
    case 'm': lat = f.e - f.dip * Math.exp(-((x / 0.2) ** 2)) + 6 * Math.exp(-(((Math.abs(x) - 0.5) / 0.25) ** 2)); break;
    default: lat = f.e - (f.round || 4) * x * x; break; // 'up'
  }
  if (f.scal) {
    const u = (deg / 86) * f.scalN * 0.5 + 0.5;
    const fr = u - Math.floor(u);
    lat += f.sharp ? f.scal * Math.abs(2 * fr - 1) : f.scal * Math.pow(Math.abs(Math.cos(Math.PI * u)), 5);
  }
  const tw = smooth(0.6, 1.02, Math.abs(x));
  return lerp(lat, f.temple ?? -8, tw);
}

function backEdge(b, deg) {
  if (b.kind === 'none') return 52;
  const ad = Math.abs(deg);
  const earW = 1 - smooth(104, 140, ad);
  let lat = lerp(b.nape, b.ear, earW);
  if (b.scal) {
    const u = (deg / 90) * b.scalN * 0.5;
    const fr = u - Math.floor(u);
    lat += b.scal * Math.abs(2 * fr - 1) * (1 - earW * 0.6);
  }
  return lat;
}

// hat = { f, b: front / back latitude (deg) of the hat line, maxTh, hideTop, hideBack }
function hatLine(hat, deg) { return lerp(hat.f, hat.b, (1 - Math.cos(deg * DEG)) / 2); }

function capInto(g, sh, f, b, N, M, hat) {
  const allVol = b.all ? b.vol : null;
  const p = [0, 0, 0];
  const edgeOf = (deg) => {
    const w = smooth(FRONT_A, FRONT_B, Math.abs(deg));
    return { w, lat: lerp(frontEdge(f, deg), backEdge(b, deg), w) };
  };
  const rows = M + 2; // + one underside row to give the edge some thickness
  g.grid(rows, N, (r, c) => {
    const deg = -180 + (c / N) * 360;
    const lon = deg * DEG;
    const { w, lat: eLat } = edgeOf(deg);
    const under = r === M + 1;
    const t = under ? 1 : r / M;
    const tt = 1 - Math.pow(1 - t, 1.35); // rows get denser toward the edge
    const latDeg = lerp(90, eLat, tt);
    const fv = f.kind === 'none' ? 0.03 : f.vol;
    const bv = b.kind === 'none' ? 0.03 : b.vol;
    let th = allVol != null ? lerp(Math.max(fv, allVol * 0.85), allVol, w) : lerp(fv, bv, w);
    const lip = lerp(f.lip || 0, b.lip || 0, w);
    th *= 1 - smooth(0.7, 1, t) * (lip ? -0.12 : 0.62);
    if (f.pomp) th += f.pomp * Math.exp(-((deg / 46) ** 2)) * Math.exp(-(((latDeg - 52) / 26) ** 2));
    const ridge = lerp(f.ridge || 0, 0.06, w), rn = w < 0.5 ? (f.ridgeN || 10) : 14;
    th *= 1 + ridge * Math.cos(lon * rn * 2) * Math.pow(t, 1.4);
    if (b.lump) {
      const k = allVol != null ? 1 : w;
      th += b.lump * k * (0.5 + 0.5 * Math.sin(lon * b.lumpN + latDeg * 0.11) * Math.cos(latDeg * DEG * b.lumpN * 1.25 + lon * 1.7));
    }
    if (hat) { const m = Math.min(th, hat.maxTh ?? 0.03); th = lerp(th, m, smooth(hatLine(hat, deg) - 9, hatLine(hat, deg) - 1, latDeg)); }
    if (under) th = 0.006;
    headAt(sh, lon, latDeg * DEG, Math.max(th, 0.004), p);
    return [p[0], p[1], p[2]];
  }, { wrap: true });
}

// hair hanging down from the back of the head
function dropInto(g, sh, b, vol) {
  const d = b.drop;
  const C = 44, R = 12;
  const from = d.from;
  const ryT = sh.top * sh.h * HEAD_R, ryB = sh.chin * sh.h * HEAD_R;
  const yTop = 0.2 * ryT;
  const e = [0, 0, 0];
  g.grid(R + 2, C + 1, (r, c) => {
    const u = c / C;
    let deg = from + u * (360 - 2 * from);
    if (deg > 180) deg -= 360;
    const lon = deg * DEG, ad = Math.abs(deg);
    const back = smooth(96, 138, ad);
    let len = lerp(d.side, d.len, back);
    if (d.vcut) len *= 1 + d.vcut * smooth(150, 180, ad);
    if (d.ends) { const q = u * d.endsN; len -= d.ends * Math.abs(2 * (q - Math.floor(q)) - 1); }
    const inner = r === R + 1;
    const v = inner ? 1 : r / R;
    const y = lerp(yTop, -len, v);
    headAt(sh, lon, 0, 0, e);
    const rEq = Math.hypot(e[0], e[2]);
    const ry = y > 0 ? ryT : ryB;
    const ell = Math.sqrt(Math.max(0, 1 - (y / ry) ** 2));
    const s = clamp(-y / len, 0, 1);
    let shape = lerp(0.98, d.narrow ?? 0.93, s);
    shape *= 1 + (d.curl || 0) * 0.34 * smooth(0.55, 1, s) ** 2;
    if (d.puff) shape += d.puff * Math.sin(Math.PI * s);
    if (d.wave) shape += (d.wave / rEq) * Math.sin(s * d.waveN * Math.PI * 2 + lon * 3) * smooth(0.1, 0.4, s);
    const edge = Math.min(1, Math.min(u, 1 - u) * 9 + 0.25);
    let th = vol * 0.95 * edge;
    if (inner) th -= vol * 0.9;
    else th *= 1 - smooth(0.85, 1, v) * 0.35;
    const rad = rEq * Math.max(ell, shape) + th;
    return [Math.sin(lon) * rad, y, Math.cos(lon) * rad];
  });
}

function tailGeos(sh, spec, vol, out) {
  const sides = spec.sym ? [1, -1] : [1];
  for (const sgn of sides) {
    const lon = spec.at[0] * DEG * sgn, lat = spec.at[1] * DEG;
    const A = headAt(sh, lon, lat, vol * 0.4, [0, 0, 0]);
    const n = dirFromLonLat(lon, lat, [0, 0, 0]);
    const pts = [[A[0] - n[0] * 0.05, A[1] - n[1] * 0.05, A[2] - n[2] * 0.05]];
    let p = [A[0], A[1], A[2]];
    const steps = 5, seg = spec.len / steps;
    for (let k = 1; k <= steps; k++) {
      const gk = Math.min(1, (spec.droop * k) / 3.2);
      let dx = n[0] * (1 - gk), dy = n[1] * (1 - gk) - gk + (spec.lift || 0) * (1 - gk) * 3, dz = n[2] * (1 - gk);
      const l = Math.hypot(dx, dy, dz) || 1;
      p = [p[0] + (dx / l) * seg, p[1] + (dy / l) * seg, p[2] + (dz / l) * seg];
      pts.push(p);
    }
    if (spec.drill) {
      // corkscrew curl wound around the tail path
      const turns = spec.drill, S = 40, path = [];
      for (let i = 0; i <= S; i++) {
        const t = i / S;
        const f = t * (pts.length - 1), i0 = Math.min(Math.floor(f), pts.length - 2), u = f - i0;
        const c = [0, 1, 2].map((k) => lerp(pts[i0][k], pts[i0 + 1][k], u));
        const hr = spec.r * 0.8 * (1 - t * 0.5) * smooth(0, 0.12, t);
        const a = t * turns * Math.PI * 2;
        path.push([c[0] + Math.cos(a) * hr, c[1], c[2] + Math.sin(a) * hr]);
      }
      out.push(sweep(path, taper((t) => spec.r * 0.82 * (1 - t * 0.45), { start: 0.08, end: 0.1 }), 60, 8));
    } else {
      const rf = spec.braid
        ? (t) => spec.r * (0.72 + 0.34 * Math.abs(Math.sin(t * Math.PI * spec.braid))) * (1 - t * 0.25)
        : (t) => spec.r * (0.8 + 0.5 * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.62));
      out.push(sweep(pts, taper(rf, { start: 0.14, end: spec.braid ? 0.12 : 0.3 }), spec.braid ? 44 : 18, 10));
    }
    // knot where the tail is tied
    out.push(blob(spec.r * 0.78, spec.r * 0.78, spec.r * 0.78, [A[0] + n[0] * 0.02, A[1] + n[1] * 0.02, A[2] + n[2] * 0.02], null, 10, 8));
  }
}

function patch(sh, lon0, lon1, lat0, lat1, lift, cols = 8, rows = 10) {
  const g = new Geo();
  const p = [0, 0, 0];
  g.grid(rows + 1, cols + 1, (r, c) => {
    const u = c / cols, v = r / rows;
    const e = Math.min(1, Math.min(u, 1 - u) * 5 + 0.12) * Math.min(1, (1 - v) * 7 + 0.5);
    headAt(sh, lerp(lon0, lon1, u) * DEG, lerp(lat0, lat1, v) * DEG, lift * e, p);
    return [p[0], p[1], p[2]];
  }, { flip: lon1 < lon0 });
  return g.build();
}

function extrasInto(list, sh, f, out) {
  for (const ex of list) {
    const kind = ex[0];
    if (kind === 'hime') {
      for (const s of [1, -1]) out.push(patch(sh, 50 * s, 84 * s, 12, -36, f.vol * 1.15));
    } else if (kind === 'locks') {
      for (const s of [1, -1]) {
        const pts = [];
        for (let i = 0; i <= 5; i++) { const lat = lerp(20, -38, i / 5); pts.push(headAt(sh, (58 + i * 1.2) * s * DEG, lat * DEG, 0.026 + i * 0.004, [0, 0, 0])); }
        out.push(sweep(pts, taper(0.026, { start: 0.1, end: 0.4, tip: 0.006 }), 16, 7));
      }
    } else if (kind === 'ahoge') {
      const y = headTop(sh) + f.vol;
      const pts = [[0, y - 0.03, 0.02], [0.01, y + 0.1, 0.03], [0.08, y + 0.19, 0.05], [0.17, y + 0.17, 0.07], [0.21, y + 0.1, 0.08]];
      out.push(sweep(pts, taper((t) => 0.026 * (1 - t * 0.6), { start: 0.1, end: 0.25, tip: 0.004 }), 18, 7));
    } else if (kind === 'tuft') {
      const A = headAt(sh, 0, 62 * DEG, f.vol, [0, 0, 0]);
      out.push(blob(0.05, 0.035, 0.05, A, null, 10, 8));
      for (let i = -1; i <= 1; i++) {
        const pts = [[A[0], A[1], A[2]], [A[0] + i * 0.04, A[1] + 0.12, A[2] + 0.03], [A[0] + i * 0.12, A[1] + 0.2, A[2] + 0.07], [A[0] + i * 0.19, A[1] + 0.17, A[2] + 0.11]];
        out.push(sweep(pts, taper((t) => 0.036 * (1 - t * 0.5), { start: 0.1, end: 0.3, tip: 0.006 }), 14, 7));
      }
    } else if (kind === 'mohawk') {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const a = lerp(34, 200, i / 10); // degrees along the midline, front -> over the top -> back
        const lon = a <= 90 ? 0 : Math.PI, lat = a <= 90 ? a : 180 - a;
        pts.push(headAt(sh, lon, lat * DEG, 0.07, [0, 0, 0]));
      }
      out.push(sweep(pts, taper((t) => [0.08 + 0.06 * Math.abs(Math.sin(t * Math.PI * 7)), 0.065], { start: 0.12, end: 0.16 }), 56, 10));
    }
  }
}

// Returns a merged BufferGeometry or null (bald). `hat` flattens the hair under a hat.
export function buildHair(shapeIndex, frontIndex, backIndex, detail = 1, hat = null) {
  const f = HAIR_FRONT[frontIndex] || HAIR_FRONT[0];
  const b = HAIR_BACK[backIndex] || HAIR_BACK[0];
  if (f.kind === 'none' && b.kind === 'none') return null;
  const sh = shapeOf(shapeIndex);
  const g = new Geo();
  capInto(g, sh, f, b, detail ? 96 : 48, detail ? 12 : 7, hat);
  const vol = b.kind === 'none' ? 0.04 : b.vol;
  const hideBack = hat && hat.hideBack, hideTop = hat && (hat.hideTop || hideBack);
  const covered = (at) => hat && at[1] > hatLine(hat, at[0]) + 4;
  if (b.drop && !hideBack) dropInto(g, sh, b, vol);
  const parts = [g.build()];
  if (b.tails && !hideBack) for (const t of b.tails) if (!(hideTop && covered(t.at))) tailGeos(sh, t, vol, parts);
  if (b.buns && !hideBack) {
    for (const bun of b.buns) {
      if (hideTop && covered(bun.at)) continue;
      for (const s of bun.sym ? [1, -1] : [1]) {
        const lon = bun.at[0] * DEG * s, lat = bun.at[1] * DEG;
        const A = headAt(sh, lon, lat, bun.r * 0.55, [0, 0, 0]);
        parts.push(jitter(blob(bun.r, bun.r * (bun.flat || 0.92), bun.r, A, null, 14, 10), 0.008, 9, s * 3));
      }
    }
  }
  if (f.extras) extrasInto(hideTop ? f.extras.filter((e) => e[0] === 'hime' || e[0] === 'locks') : f.extras, sh, f, parts);
  return merge(parts);
}

// rough thickness of the hair at a longitude (deg), so that things can sit on top of it
export function hairLift(frontIndex, backIndex, deg = 0, lat = 60) {
  const f = HAIR_FRONT[frontIndex] || HAIR_FRONT[0], b = HAIR_BACK[backIndex] || HAIR_BACK[0];
  const fv = f.kind === 'none' ? 0 : f.vol, bv = b.kind === 'none' ? 0 : b.vol;
  const w = smooth(FRONT_A, FRONT_B, Math.abs(deg));
  let th = b.all ? lerp(Math.max(fv, b.vol * 0.85), b.vol, w) : lerp(fv, bv, w);
  if (f.pomp) th += f.pomp * Math.exp(-((deg / 46) ** 2)) * Math.exp(-(((lat - 52) / 26) ** 2));
  if (b.lump && b.kind !== 'none') th += b.lump * (b.all ? 1 : w) * 0.8;
  return th;
}
