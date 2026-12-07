// =============================================================================
// Procedural hand: smooth signed-distance model -> Surface Nets mesh -> skin weights
// Hand space (left hand, palm down): +Z toward fingertips (toward the nail artist),
// +Y = back of the hand, thumb on -X.  Units: meters.
// =============================================================================
var HANDGEN = (function () {
  // --- small vec helpers (arrays) ---
  function v3(x, y, z) { return [x, y, z]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function scl(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function nrm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  // rotate vector v around axis k (unit) by angle
  function rotAx(v, k, ang) { var c = Math.cos(ang), s = Math.sin(ang), d = dot(k, v), cr = cross(k, v); return [v[0] * c + cr[0] * s + k[0] * d * (1 - c), v[1] * c + cr[1] * s + k[1] * d * (1 - c), v[2] * c + cr[2] * s + k[2] * d * (1 - c)]; }
  // frame: {o, x, y, z}
  function frameFrom(o, zdir, yref) { var z = nrm(zdir); var y = nrm(sub(yref, scl(z, dot(yref, z)))); var x = cross(y, z); return { o: o, x: x, y: y, z: z }; }
  function toLocal(f, p) { var d = sub(p, f.o); return [dot(d, f.x), dot(d, f.y), dot(d, f.z)]; }
  function toWorld(f, l) { return [f.o[0] + f.x[0] * l[0] + f.y[0] * l[1] + f.z[0] * l[2], f.o[1] + f.x[1] * l[0] + f.y[1] * l[1] + f.z[1] * l[2], f.o[2] + f.x[2] * l[0] + f.y[2] * l[1] + f.z[2] * l[2]]; }

  // ---------------------------------------------------------------------------
  // Skeleton definition
  // ---------------------------------------------------------------------------
  var BASE_FINGERS = [
    // name, mcp, yaw(deg, + toward thumb), lengths, radii(4: mcp,pip,dip,tip), flex(deg mcp,pip,dip)
    { n: 'thumb' },
    { n: 'index', mcp: [-0.0245, 0.0000, 0.0905], yaw: 7, L: [0.0400, 0.0235, 0.0185], r: [0.0093, 0.0083, 0.0075, 0.0067], flex: [8, 13, 7] },
    { n: 'middle', mcp: [-0.0045, 0.0015, 0.0955], yaw: 1, L: [0.0445, 0.0275, 0.0195], r: [0.0096, 0.0086, 0.0077, 0.0069], flex: [9, 13, 7] },
    { n: 'ring', mcp: [0.0150, 0.0005, 0.0905], yaw: -5, L: [0.0415, 0.0265, 0.0190], r: [0.0090, 0.0081, 0.0073, 0.0065], flex: [10, 14, 8] },
    { n: 'pinky', mcp: [0.0322, -0.0030, 0.0790], yaw: -13, L: [0.0325, 0.0192, 0.0172], r: [0.0081, 0.0072, 0.0065, 0.0059], flex: [12, 15, 8] }
  ];
  var EX = 1.09, EY = 0.90; // finger cross-section ellipse

  function makeSkeleton(P) {
    // P: params {len, thick, palm, sixth, extraJoint, longF, spread}
    var bones = []; // {name, parent, frame, len, r0, r1, finger, seg}
    var Y = [0, 1, 0];
    bones.push({ name: 'hand', parent: -1, frame: { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, len: 0.09, finger: -1, seg: -1 });
    var fingers = [];
    var L = P.len || 1, T = P.thick || 1, PW = P.palm || 1;
    // thumb
    (function () {
      var cmc = [-0.0215 * PW, -0.0085, 0.0175];
      var roll = 52 * PI / 180;
      var d0 = nrm([-0.56, 0.06, 0.83]);
      var up0 = rotAx(Y, d0, -roll);
      var f0 = frameFrom(cmc, d0, up0);
      var l0 = 0.0430 * L, l1 = 0.0300 * L, l2 = 0.0250 * L;
      var mcp = add(cmc, scl(f0.z, l0));
      var d1 = nrm(rotAx(rotAx(f0.z, f0.y, 20 * PI / 180), f0.x, 6 * PI / 180)); // bend toward index & down a little
      var f1 = frameFrom(mcp, d1, f0.y);
      var ip = add(mcp, scl(f1.z, l1));
      var d2 = nrm(rotAx(f1.z, f1.x, 10 * PI / 180));
      var f2 = frameFrom(ip, d2, f1.y);
      var b0 = bones.length; bones.push({ name: 'thumb0', parent: 0, frame: f0, len: l0, r0: 0.0118 * T, r1: 0.0103 * T, finger: 0, seg: 0 });
      bones.push({ name: 'thumb1', parent: b0, frame: f1, len: l1, r0: 0.0103 * T, r1: 0.0094 * T, finger: 0, seg: 1 });
      bones.push({ name: 'thumb2', parent: b0 + 1, frame: f2, len: l2, r0: 0.0094 * T, r1: 0.0083 * T, finger: 0, seg: 2 });
      fingers.push({ name: 'thumb', bones: [b0, b0 + 1, b0 + 2], distal: b0 + 2, tipR: 0.0083 * T, thumb: true });
    })();
    var defs = BASE_FINGERS.slice(1);
    if (P.sixth) defs = defs.concat([{ n: 'sixth', mcp: [0.0425, -0.0055, 0.0690], yaw: -22, L: [0.0270, 0.0170, 0.0150], r: [0.0074, 0.0066, 0.0060, 0.0055], flex: [16, 18, 10] }]);
    defs.forEach(function (fd, fi) {
      var lm = L * (P.longF ? 1.5 : 1);
      var mcp = [fd.mcp[0] * PW, fd.mcp[1], fd.mcp[2] * (0.97 + 0.03 * L)];
      var yaw = (fd.yaw * (P.spread || 1)) * PI / 180;
      var dir = [-Math.sin(yaw), 0, Math.cos(yaw)];
      var up = Y.slice();
      var segs = fd.L.length, Ls = fd.L.map(function (x) { return x * lm; }), rs = fd.r.map(function (x) { return x * T; }), fl = fd.flex.slice();
      if (P.extraJoint === fi + 1) { // insert an extra phalanx (middle split)
        Ls = [Ls[0], Ls[1] * 0.75, Ls[1] * 0.75, Ls[2]]; rs = [rs[0], rs[1], (rs[1] + rs[2]) / 2, rs[2], rs[3]]; fl = [fl[0], fl[1], 6, fl[2]];
      }
      var nseg = Ls.length, o = mcp, parent = 0, ids = [];
      var x0 = nrm(cross(up, dir));
      for (var s = 0; s < nseg; s++) {
        dir = rotAx(dir, x0, fl[s] * PI / 180);
        up = rotAx(up, x0, fl[s] * PI / 180);
        var fr = frameFrom(o, dir, up);
        var id = bones.length;
        bones.push({ name: fd.n + s, parent: parent, frame: fr, len: Ls[s], r0: rs[s], r1: rs[s + 1], finger: fi + 1, seg: s });
        ids.push(id); parent = id; o = add(o, scl(dir, Ls[s]));
      }
      fingers.push({ name: fd.n, bones: ids, distal: ids[ids.length - 1], tipR: rs[nseg], mcp: mcp });
    });
    return { bones: bones, fingers: fingers };
  }

  // ---------------------------------------------------------------------------
  // Primitives: type 0 = round cone in frame (ellipse cross-section), 1 = ellipsoid (frame), 2 = sphere
  // ---------------------------------------------------------------------------
  function buildPrims(SK, P) {
    var prims = [], groups = []; // group 0 = palm
    var T = P.thick || 1, PW = P.palm || 1;
    function cone(g, a, b, ra, rb, k, bone, ex, ey, yref) {
      var f = frameFrom(a, sub(b, a), yref || [0, 1, 0]);
      prims.push({ t: 0, g: g, f: f, L: len(sub(b, a)), ra: ra, rb: rb, k: k, bone: bone, ex: ex || EX, ey: ey || EY });
    }
    function ell(g, c, r, k, bone, f) { prims.push({ t: 1, g: g, f: f || { o: c, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, r: r, k: k, bone: bone }); }
    function sph(g, c, r, k, bone) { prims.push({ t: 2, g: g, c: c, r: r, k: k, bone: bone }); }
    var B = SK.bones, F = SK.fingers;
    // ---- palm (group 0, bone 0)
    var baseX = [-0.0150, -0.0045, 0.0060, 0.0160, 0.0240];
    for (var i = 1; i < F.length; i++) {
      var fb = B[F[i].bones[0]], m = fb.frame.o;
      var bx = baseX[Math.min(i - 1, 4)] * PW;
      cone(0, [bx, 0.0010, 0.012], [m[0], m[1] - 0.0008, m[2] - 0.004], 0.0098 * T, fb.r0 * 1.02, i === 1 ? 0.0 : 0.012, 0, 1.15, 0.80);
      // knuckle head
      sph(0, [m[0], m[1] + 0.0042 * T, m[2] - 0.0025], 0.0077 * T, 0.005, 0);
      // tendon
      cone(0, [bx * 0.9, 0.0088 * T, 0.018], [m[0], m[1] + fb.r0 * 0.78, m[2] - 0.007], 0.0021, 0.0019, 0.0035, 0, 1.0, 1.0);
    }
    ell(0, [0.0045 * PW, -0.0030, 0.0520], [0.0330 * PW, 0.0112 * T, 0.0400], 0.010, 0);
    ell(0, [0.0305 * PW, -0.0060, 0.0440], [0.0115 * T, 0.0108 * T, 0.0320], 0.010, 0);
    ell(0, [-0.0265 * PW, -0.0095, 0.0330], [0.0155 * T, 0.0130 * T, 0.0255], 0.012, 1, frameFrom([-0.0265 * PW, -0.0095, 0.0330], [-0.42, 0, 0.9], [0, 1, 0]));
    // wrist / forearm
    cone(0, [0.0010, -0.0015, 0.016], [0.0005, -0.0030, -0.095], 0.0232 * T, 0.0250 * T, 0.016, 0, 1.33, 0.80);
    // ---- fingers (group = finger index + 1)
    F.forEach(function (fg, fi) {
      var g = fi + 1;
      fg.bones.forEach(function (bi, s) {
        var b = B[bi], a = b.frame.o, e = add(a, scl(b.frame.z, b.len));
        var isThumb = fg.thumb;
        cone(g, a, e, b.r0, b.r1, s === 0 ? 0.0 : 0.0028, bi, isThumb ? 1.12 : EX, isThumb ? 0.86 : EY, b.frame.y);
        // dorsal knuckle at the joint start (not for first)
        if (s > 0) sph(g, add(a, scl(b.frame.y, b.r0 * 0.34)), b.r0 * 0.80, 0.003, bi);
      });
      var d = B[fg.distal], L3 = d.len, r3 = d.r1;
      // fingertip pad (palm side)
      var padC = toWorld(d.frame, [0, -r3 * 0.30, L3 * 0.62]);
      ell(g, padC, [r3 * 1.02 * EX, r3 * 0.78, L3 * 0.46], 0.004, fg.distal, d.frame);
      // nail folds (cuticle ridge + side walls)
      var wN = fg.thumb ? r3 * 1.48 : r3 * 1.40; // half width of nail ~ 0.70 * finger width
      var zc = L3 * 0.24, yTop = r3 * (fg.thumb ? 0.86 : EY) * 0.97;
      var yS = yTop * 0.55;
      fg.nail = { hw: wN * 0.5 * 1.0, zc: zc, yTop: yTop };
      var hw = fg.nail.hw;
      cone(g, toWorld(d.frame, [-hw * 0.98, yS + 0.0004, zc + 0.0016]), toWorld(d.frame, [0, yTop + 0.0007, zc - 0.0006]), 0.00125, 0.00135, 0.0022, fg.distal, 1, 1, d.frame.y);
      cone(g, toWorld(d.frame, [0, yTop + 0.0007, zc - 0.0006]), toWorld(d.frame, [hw * 0.98, yS + 0.0004, zc + 0.0016]), 0.00135, 0.00125, 0.0022, fg.distal, 1, 1, d.frame.y);
      [-1, 1].forEach(function (sd) {
        cone(g, toWorld(d.frame, [sd * (hw + 0.0003), yS + 0.0002, zc + 0.0018]), toWorld(d.frame, [sd * (hw + 0.0001), yS - 0.0011, L3 * 0.98]), 0.0011, 0.0010, 0.0022, fg.distal, 1, 1, d.frame.y);
      });
    });
    var ng = F.length + 1;
    // per-group k for joining to palm
    var gk = [0]; for (var gi = 1; gi < ng; gi++) gk.push(F[gi - 1].thumb ? 0.0135 : 0.0078);
    // precompute bounds
    prims.forEach(function (p) {
      var lo, hi, pad = (p.k || 0) + 0.002;
      if (p.t === 0) { var a = p.f.o, b = toWorld(p.f, [0, 0, p.L]), r = Math.max(p.ra, p.rb) * Math.max(p.ex, p.ey); lo = [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r]; hi = [Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r]; }
      else if (p.t === 1) { var rr = Math.max(p.r[0], p.r[1], p.r[2]); lo = sub(p.f.o, [rr, rr, rr]); hi = add(p.f.o, [rr, rr, rr]); }
      else { lo = sub(p.c, [p.r, p.r, p.r]); hi = add(p.c, [p.r, p.r, p.r]); }
      p.lo = sub(lo, [pad, pad, pad]); p.hi = add(hi, [pad, pad, pad]);
      // flatten frames for speed
      if (p.t !== 2) { p.m = [p.f.x[0], p.f.x[1], p.f.x[2], p.f.y[0], p.f.y[1], p.f.y[2], p.f.z[0], p.f.z[1], p.f.z[2]]; p.o = p.f.o; }
      if (p.t === 0) { var dr = p.ra - p.rb; p.cb = dr / p.L; p.ca = Math.sqrt(Math.max(0, 1 - p.cb * p.cb)); }
    });
    return { prims: prims, ngroups: ng, gk: gk };
  }

  // evaluate single primitive; returns distance, and writes "normalized depth" to ND[0]
  var ND = [0];
  function primD(p, x, y, z) {
    if (p.t === 2) { var dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2]; var l = Math.sqrt(dx * dx + dy * dy + dz * dz); ND[0] = l / p.r; return l - p.r; }
    var ox = x - p.o[0], oy = y - p.o[1], oz = z - p.o[2], m = p.m;
    var lx = ox * m[0] + oy * m[1] + oz * m[2], ly = ox * m[3] + oy * m[4] + oz * m[5], lz = ox * m[6] + oy * m[7] + oz * m[8];
    if (p.t === 1) {
      var ax = lx / p.r[0], ay = ly / p.r[1], az = lz / p.r[2];
      var k0 = Math.sqrt(ax * ax + ay * ay + az * az);
      var bx = ax / p.r[0], by = ay / p.r[1], bz = az / p.r[2];
      var k1 = Math.sqrt(bx * bx + by * by + bz * bz) || 1e-9;
      ND[0] = k0; return k0 * (k0 - 1) / k1;
    }
    // round cone (iq) in ellipse-scaled space
    var sx = lx / p.ex, sy = ly / p.ey;
    var q = Math.sqrt(sx * sx + sy * sy), L = p.L;
    var kk = -q * p.cb + lz * p.ca; // dot((q,lz), (-cb?...)) approximate
    var d;
    // project onto segment with radius interpolation
    var t = lz / L;
    if (kk < 0) { d = Math.sqrt(q * q + lz * lz) - p.ra; ND[0] = Math.sqrt(q * q + lz * lz) / p.ra; }
    else if (kk > p.ca * L) { var dz2 = lz - L; d = Math.sqrt(q * q + dz2 * dz2) - p.rb; ND[0] = Math.sqrt(q * q + dz2 * dz2) / p.rb; }
    else { d = q * p.ca + lz * p.cb - p.ra; var rr = p.ra + (p.rb - p.ra) * clamp(t, 0, 1); ND[0] = q / rr; }
    return d * Math.min(p.ex, p.ey);
  }
  function smin(a, b, k) { if (k <= 0) return a < b ? a : b; var h = k - Math.abs(a - b); if (h <= 0) return a < b ? a : b; h /= k; return (a < b ? a : b) - h * h * k * 0.25; }

  // evaluate model with an active prim list
  var GV = new Float64Array(64);
  function evalModel(M, list, n, x, y, z) {
    var ng = M.ngroups, i;
    for (i = 0; i < ng; i++) GV[i] = 1e9;
    for (i = 0; i < n; i++) {
      var p = M.prims[list[i]], d = primD(p, x, y, z), g = p.g;
      GV[g] = GV[g] > 1e8 ? d : smin(GV[g], d, p.k);
    }
    var palm = GV[0], best = palm;
    for (i = 1; i < ng; i++) { if (GV[i] > 1e8) continue; var v = palm > 1e8 ? GV[i] : smin(palm, GV[i], M.gk[i]); if (v < best) best = v; }
    return best;
  }

  // ---------------------------------------------------------------------------
  // Surface Nets
  // ---------------------------------------------------------------------------
  function polygonize(M, h) {
    var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    M.prims.forEach(function (p) { for (var a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p.lo[a]); hi[a] = Math.max(hi[a], p.hi[a]); } });
    lo[2] = Math.max(lo[2], -0.075); // cut the forearm (hidden in the sleeve)
    var nx = Math.ceil((hi[0] - lo[0]) / h) + 2, ny = Math.ceil((hi[1] - lo[1]) / h) + 2, nz = Math.ceil((hi[2] - lo[2]) / h) + 2;
    var V = new Float32Array(nx * ny * nz); V.fill(1);
    var BS = 6, allIdx = new Int32Array(M.prims.length);
    var blocks = { bs: BS, nbx: Math.ceil(nx / BS), nby: Math.ceil(ny / BS), nbz: Math.ceil(nz / BS), lists: [] };
    var evals = 0;
    for (var bz = 0; bz < blocks.nbz; bz++) for (var by = 0; by < blocks.nby; by++) for (var bx = 0; bx < blocks.nbx; bx++) {
      var i0 = bx * BS, j0 = by * BS, k0 = bz * BS, i1 = Math.min(nx, i0 + BS), j1 = Math.min(ny, j0 + BS), k1 = Math.min(nz, k0 + BS);
      var x0 = lo[0] + i0 * h, y0 = lo[1] + j0 * h, z0 = lo[2] + k0 * h, x1 = lo[0] + (i1 - 1) * h, y1 = lo[1] + (j1 - 1) * h, z1 = lo[2] + (k1 - 1) * h;
      var mg = 2.5 * h, n = 0;
      for (var pi = 0; pi < M.prims.length; pi++) { var p = M.prims[pi]; if (p.lo[0] > x1 + mg || p.hi[0] < x0 - mg || p.lo[1] > y1 + mg || p.hi[1] < y0 - mg || p.lo[2] > z1 + mg || p.hi[2] < z0 - mg) continue; allIdx[n++] = pi; }
      var list = new Int32Array(allIdx.subarray(0, n));
      blocks.lists.push(list);
      if (!n) continue;
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
      var dc = evalModel(M, list, n, cx, cy, cz); evals++;
      var hd = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0) + (z1 - z0) * (z1 - z0)) * 0.5;
      if (dc > hd * 1.4 + 2 * h) continue; // fully outside
      if (dc < -(hd * 1.4 + 2 * h)) { for (var k = k0; k < k1; k++) for (var j = j0; j < j1; j++) for (var i = i0; i < i1; i++) V[i + nx * (j + ny * k)] = -1; continue; }
      for (var k = k0; k < k1; k++) { var z = lo[2] + k * h; for (var j = j0; j < j1; j++) { var y = lo[1] + j * h; for (var i = i0; i < i1; i++) { V[i + nx * (j + ny * k)] = evalModel(M, list, n, lo[0] + i * h, y, z); evals++; } } }
    }
    // vertices
    var cells = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)); cells.fill(-1);
    var pos = [], faces = [];
    var E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    var cv = new Float32Array(8), co = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    var cnx = nx - 1, cny = ny - 1;
    for (var k = 0; k < nz - 1; k++) for (var j = 0; j < ny - 1; j++) for (var i = 0; i < nx - 1; i++) {
      var mask = 0;
      for (var c = 0; c < 8; c++) { var o = co[c]; var v = V[(i + o[0]) + nx * ((j + o[1]) + ny * (k + o[2]))]; cv[c] = v; if (v < 0) mask |= 1 << c; }
      if (mask === 0 || mask === 255) continue;
      var sx = 0, sy = 0, sz = 0, cnt = 0;
      for (var e = 0; e < 12; e++) {
        var a = E[e][0], b = E[e][1];
        if ((cv[a] < 0) === (cv[b] < 0)) continue;
        var t = cv[a] / (cv[a] - cv[b]);
        sx += co[a][0] + (co[b][0] - co[a][0]) * t; sy += co[a][1] + (co[b][1] - co[a][1]) * t; sz += co[a][2] + (co[b][2] - co[a][2]) * t; cnt++;
      }
      cells[i + cnx * (j + cny * k)] = pos.length / 3;
      pos.push(lo[0] + (i + sx / cnt) * h, lo[1] + (j + sy / cnt) * h, lo[2] + (k + sz / cnt) * h);
    }
    // faces: for each grid edge with sign change, connect 4 adjacent cells
    function C(i, j, k) { if (i < 0 || j < 0 || k < 0 || i >= nx - 1 || j >= ny - 1 || k >= nz - 1) return -1; return cells[i + cnx * (j + cny * k)]; }
    function quad(a, b, c, d, flip) {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (flip) { var t = b; b = d; d = t; }
      faces.push(a, b, c, a, c, d);
    }
    for (var k = 0; k < nz; k++) for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
      var v0 = V[i + nx * (j + ny * k)], in0 = v0 < 0;
      if (i < nx - 1) { var v1 = V[i + 1 + nx * (j + ny * k)]; if ((v1 < 0) !== in0) quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), !in0); }
      if (j < ny - 1) { var v2 = V[i + nx * (j + 1 + ny * k)]; if ((v2 < 0) !== in0) quad(C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1), !in0); }
      if (k < nz - 1) { var v3 = V[i + nx * (j + ny * (k + 1))]; if ((v3 < 0) !== in0) quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), !in0); }
    }
    return { pos: new Float32Array(pos), idx: faces, lo: lo, h: h, nx: nx, ny: ny, nz: nz, blocks: blocks, evals: evals };
  }
  function blockList(G, x, y, z) {
    var B = G.blocks, i = Math.floor((x - G.lo[0]) / G.h / B.bs), j = Math.floor((y - G.lo[1]) / G.h / B.bs), k = Math.floor((z - G.lo[2]) / G.h / B.bs);
    i = clamp(i, 0, B.nbx - 1); j = clamp(j, 0, B.nby - 1); k = clamp(k, 0, B.nbz - 1);
    return B.lists[i + B.nbx * (j + B.nby * k)];
  }

  // ---------------------------------------------------------------------------
  // Build everything
  // ---------------------------------------------------------------------------
  function build(P) {
    P = P || {};
    var t0 = performance.now();
    var SK = makeSkeleton(P);
    var M = buildPrims(SK, P);
    var h = P.res || 0.00105;
    var G = polygonize(M, h);
    var t1 = performance.now();
    var nv = G.pos.length / 3, pos = G.pos, nor = new Float32Array(nv * 3);
    // refine & normals
    var e = h * 0.25;
    for (var vi = 0; vi < nv; vi++) {
      var x = pos[vi * 3], y = pos[vi * 3 + 1], z = pos[vi * 3 + 2];
      var list = blockList(G, x, y, z), n = list.length;
      var gx = 0, gy = 0, gz = 0;
      for (var it = 0; it < 2; it++) {
        var d = evalModel(M, list, n, x, y, z);
        gx = evalModel(M, list, n, x + e, y, z) - evalModel(M, list, n, x - e, y, z);
        gy = evalModel(M, list, n, x, y + e, z) - evalModel(M, list, n, x, y - e, z);
        gz = evalModel(M, list, n, x, y, z + e) - evalModel(M, list, n, x, y, z - e);
        var gl = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1e-9;
        gx /= gl; gy /= gl; gz /= gl;
        if (it === 0) { var st = clamp(d, -h, h); x -= gx * st; y -= gy * st; z -= gz * st; }
      }
      pos[vi * 3] = x; pos[vi * 3 + 1] = y; pos[vi * 3 + 2] = z;
      nor[vi * 3] = gx; nor[vi * 3 + 1] = gy; nor[vi * 3 + 2] = gz;
    }
    // skin weights & info
    var nb = SK.bones.length, skI = new Uint16Array(nv * 4), skW = new Float32Array(nv * 4), info = new Float32Array(nv * 4);
    var wb = new Float32Array(nb), Kw = 7.0;
    // joints for crease coordinate
    var joints = [];
    SK.bones.forEach(function (b, bi) {
      if (b.parent < 0) return;
      var pb = SK.bones[b.parent];
      var ax = pb.finger === b.finger && pb.finger >= 0 ? nrm(add(pb.frame.z, b.frame.z)) : b.frame.z;
      joints.push({ o: b.frame.o, ax: ax, y: b.frame.y, r: b.r0, mcp: b.seg === 0 && b.finger > 0 });
    });
    // veins on the back of the hand (polylines in xz)
    var veins = [[[-0.010, 0.000], [-0.013, 0.030], [-0.016, 0.060], [-0.020, 0.080]], [[0.004, 0.000], [0.006, 0.028], [0.003, 0.055], [-0.001, 0.075]], [[0.018, 0.004], [0.016, 0.035], [0.022, 0.060]], [[-0.013, 0.030], [0.006, 0.040]]];
    function segD(px, pz, a, b) { var vx = b[0] - a[0], vz = b[1] - a[1], wx = px - a[0], wz = pz - a[1]; var t = clamp((wx * vx + wz * vz) / (vx * vx + vz * vz), 0, 1); var dx = wx - vx * t, dz = wz - vz * t; return Math.sqrt(dx * dx + dz * dz); }
    for (var vi = 0; vi < nv; vi++) {
      var x = pos[vi * 3], y = pos[vi * 3 + 1], z = pos[vi * 3 + 2];
      var list = blockList(G, x, y, z);
      wb.fill(0);
      for (var li = 0; li < list.length; li++) {
        var p = M.prims[list[li]]; primD(p, x, y, z); var nd = ND[0];
        var w = Math.exp(-Kw * nd * nd);
        if (p.t === 2 || (p.t === 0 && p.ra < 0.003)) w *= 0.25; // knuckle heads, tendons, folds: weak influence
        if (w > wb[p.bone]) wb[p.bone] = w;
      }
      // pick top 4
      var top = [-1, -1, -1, -1], tw = [0, 0, 0, 0];
      for (var b = 0; b < nb; b++) { var w = wb[b]; if (w <= tw[3]) continue; var s = 3; while (s > 0 && w > tw[s - 1]) { tw[s] = tw[s - 1]; top[s] = top[s - 1]; s--; } tw[s] = w; top[s] = b; }
      var sum = tw[0] + tw[1] + tw[2] + tw[3];
      if (sum < 1e-12) { top = [0, 0, 0, 0]; tw = [1, 0, 0, 0]; sum = 1; }
      for (var s = 0; s < 4; s++) { skI[vi * 4 + s] = top[s] < 0 ? 0 : top[s]; skW[vi * 4 + s] = tw[s] / sum; }
      // crease coordinate
      var best = 99, bestDorsal = 0, nx_ = nor[vi * 3], ny_ = nor[vi * 3 + 1], nz_ = nor[vi * 3 + 2];
      for (var ji = 0; ji < joints.length; ji++) {
        var J = joints[ji], dx = x - J.o[0], dy = y - J.o[1], dz = z - J.o[2];
        var t = dx * J.ax[0] + dy * J.ax[1] + dz * J.ax[2];
        if (Math.abs(t) > 0.007) continue;
        var rx = dx - J.ax[0] * t, ry = dy - J.ax[1] * t, rz = dz - J.ax[2] * t;
        if (Math.sqrt(rx * rx + ry * ry + rz * rz) > J.r * 1.5) continue;
        if (Math.abs(t * 1000) < Math.abs(best)) { best = t * 1000; bestDorsal = nx_ * J.y[0] + ny_ * J.y[1] + nz_ * J.y[2]; }
      }
      // dominant bone dorsal factor if no joint
      var db = SK.bones[top[0] < 0 ? 0 : top[0]];
      var dors = best < 98 ? bestDorsal : (nx_ * db.frame.y[0] + ny_ * db.frame.y[1] + nz_ * db.frame.y[2]);
      // redness: fingertips & palm side of fingers
      var red = 0;
      if (db.finger >= 0 && db.seg >= 0) {
        var fgr = SK.fingers[db.finger];
        var lz = dot(sub([x, y, z], db.frame.o), db.frame.z) / db.len;
        if (db === SK.bones[fgr.distal]) red = 0.35 + 0.65 * smooth(0.2, 1.1, lz);
        else red = 0.12;
        if (dors < 0) red += 0.15;
      }
      if (best < 98 && dors > 0) red += 0.35 * Math.exp(-best * best / 6);
      // veins
      var vm = 0;
      if (ny_ > 0.45 && db.finger < 1 && z > -0.01 && z < 0.085) {
        var md = 1;
        veins.forEach(function (pl) { for (var q = 0; q < pl.length - 1; q++) md = Math.min(md, segD(x, z, pl[q], pl[q + 1])); });
        vm = smooth(0.0026, 0.0004, md) * smooth(0.45, 0.8, ny_);
      }
      info[vi * 4] = best; info[vi * 4 + 1] = dors; info[vi * 4 + 2] = clamp(red, 0, 1); info[vi * 4 + 3] = vm;
    }
    // remove degenerate triangles & make index array
    var idx = G.idx;
    var t2 = performance.now();
    return { skeleton: SK, model: M, grid: G, pos: pos, nor: nor, idx: idx, skI: skI, skW: skW, info: info, nv: nv, ms: [t1 - t0, t2 - t1], evals: G.evals };
  }

  // finger-only SDF in bone-local frame (for nail projection)
  function fingerSDF(H, fi) {
    var M = H.model, g = fi + 1, list = [];
    M.prims.forEach(function (p, i) { if (p.g === g) list.push(i); });
    var arr = new Int32Array(list), sub_ = { prims: M.prims, ngroups: M.ngroups, gk: M.gk };
    return function (x, y, z) { return evalModel(sub_, arr, arr.length, x, y, z); };
  }
  function fullSDF(H) { var M = H.model, arr = new Int32Array(M.prims.map(function (p, i) { return i; })); return function (x, y, z) { return evalModel(M, arr, arr.length, x, y, z); }; }
  return { build: build, fingerSDF: fingerSDF, fullSDF: fullSDF, toWorld: toWorld, toLocal: toLocal, frameFrom: frameFrom };
})();
