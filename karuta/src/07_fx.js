/* ============================================================
   動きの土台：1本の描画ループ（動き・時計・粒）と、粒（墨しぶき・金の粉・紙吹雪）
   札や文字はふつうの画面要素。canvas に描くのは粒だけ。
   ============================================================ */
var TW = [];          // 進行中の動き
var LOOP = { on: false, last: 0 };
var FX = { cv: null, g: null, w: 0, h: 0, dpr: 1, parts: [] };
var raf = W.requestAnimationFrame ? function (f) { return W.requestAnimationFrame(f); } : function (f) { return setTimeout(f, 16); };

function tween(dur, fn, done, delay) {
  TW.push({ t0: now() + (delay || 0), dur: dur, fn: fn, done: done, started: false });
  kick();
}
function kick() {
  if (LOOP.on) return;
  LOOP.on = true; LOOP.last = now(); raf(frame);
}
function frame() {
  var n = now(), dt = Math.min(0.05, (n - LOOP.last) / 1000), i, t, p;
  LOOP.last = n;
  for (i = 0; i < TW.length; i++) {
    t = TW[i]; p = (n - t.t0) / t.dur;
    if (p < 0) continue;
    if (p > 1) p = 1;
    try { t.fn(p); } catch (e) { p = 1; }
    if (p >= 1) { TW.splice(i, 1); i--; if (t.done) { try { t.done(); } catch (e2) { } } }
  }
  gameTick();
  fxTick(dt);
  if (TW.length || FX.parts.length || FX.dirty || gameNeedsLoop()) raf(frame); else LOOP.on = false;
}

function fxResize(w, hh) {
  if (!FX.cv) return;
  FX.dpr = Math.min(2, W.devicePixelRatio || 1); // 画素密度は2倍まで
  FX.w = w; FX.h = hh;
  FX.cv.width = Math.round(w * FX.dpr); FX.cv.height = Math.round(hh * FX.dpr);
}
// 墨のしぶき
function fxInk(x, y, u) {
  var i, a, sp;
  for (i = 0; i < 15; i++) {
    a = Math.random() * Math.PI * 2; sp = (110 + Math.random() * 330) * u;
    FX.parts.push({ k: 0, x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90 * u, g: 980 * u, r: (1.6 + Math.random() * 3.6) * u, life: 0, max: .32 + Math.random() * .3 });
  }
  kick();
}
// 金の粉
function fxGold(x, y, u, n) {
  var i, a, sp;
  for (i = 0; i < n; i++) {
    a = Math.random() * Math.PI * 2; sp = (50 + Math.random() * 250) * u;
    FX.parts.push({ k: 1, x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 150 * u, g: 300 * u, r: (1.3 + Math.random() * 2.4) * u, life: 0, max: .5 + Math.random() * .55, ph: Math.random() * 6.28 });
  }
  kick();
}
// 紙吹雪（gold=true なら金色だけ）
var CONF_GOLD = ['#f6dc8e', '#e2b24a', '#fff3c4', '#caa24c'];
var CONF_MIX = ['#f6dc8e', '#e2b24a', '#d6402a', '#fdf8ec', '#f08a5a', '#fff3c4'];
function fxConfetti(n, gold, u) {
  var i, pal = gold ? CONF_GOLD : CONF_MIX;
  for (i = 0; i < n; i++) {
    FX.parts.push({
      k: 2, x: Math.random() * FX.w, y: -20 - Math.random() * FX.h * .5, vx: (Math.random() - .5) * 60 * u, vy: (130 + Math.random() * 190) * u,
      g: 60 * u, w: (5 + Math.random() * 5) * u, hh: (8 + Math.random() * 7) * u, rot: Math.random() * 6.28, vr: (Math.random() - .5) * 7,
      ph: Math.random() * 6.28, vp: 4 + Math.random() * 7, sw: (14 + Math.random() * 26) * u, c: pal[Math.floor(Math.random() * pal.length)], life: 0, max: 6
    });
  }
  kick();
}
function fxClear() { FX.parts.length = 0; FX.dirty = true; kick(); }
function fxTick(dt) {
  var g = FX.g, ps = FX.parts, i, p, a;
  if (!g) { ps.length = 0; return; }
  if (!ps.length && !FX.dirty) return;
  g.setTransform(FX.dpr, 0, 0, FX.dpr, 0, 0);
  g.clearRect(0, 0, FX.w, FX.h);
  FX.dirty = ps.length > 0;
  for (i = 0; i < ps.length; i++) {
    p = ps[i]; p.life += dt;
    if (p.life >= p.max || p.y > FX.h + 40) { ps.splice(i, 1); i--; continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.k === 0) {
      a = 1 - p.life / p.max;
      g.globalAlpha = Math.min(1, a * 1.6); g.fillStyle = '#12173a';
      g.beginPath(); g.arc(p.x, p.y, p.r * (.5 + a * .6), 0, 6.283); g.fill();
    } else if (p.k === 1) {
      a = 1 - p.life / p.max;
      g.globalAlpha = a * (.55 + .45 * Math.sin(p.life * 26 + p.ph));
      g.fillStyle = (i % 3) ? '#f6dc8e' : '#fffbe6';
      g.save(); g.translate(p.x, p.y); g.rotate(p.ph + p.life * 5); g.fillRect(-p.r, -p.r, p.r * 2, p.r * 2); g.restore();
    } else {
      p.rot += p.vr * dt; p.ph += p.vp * dt;
      if (p.vy > 330) p.vy = 330;
      g.globalAlpha = p.life > p.max - .5 ? (p.max - p.life) * 2 : 1;
      g.fillStyle = p.c;
      g.save(); g.translate(p.x + Math.sin(p.ph * .5) * p.sw, p.y); g.rotate(p.rot); g.scale(1, Math.cos(p.ph));
      g.fillRect(-p.w / 2, -p.hh / 2, p.w, p.hh); g.restore();
    }
  }
  g.globalAlpha = 1;
}
