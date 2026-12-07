// Main room canvas: cat behaviour, touch interaction, random visitors.
import { CatRenderer, heartPath } from './catdraw.js';
import { Room, isNight, seasonOf, phaseOf } from './room.js';
import { FX } from './fx.js';
import { FUR_COLORS } from './data.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Scene {
  constructor(canvas, bubbleEl, hooks) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.bubble = bubbleEl;
    this.hooks = hooks; // { getView(), onPet(dt), onBrush(n), onTap(part), onEventTap(type), onEventMiss(type) }
    this.cat = new CatRenderer({ quality: 1 });
    this.room = new Room();
    this.fx = new FX();
    this.tool = 'hand';
    this.t = 0;
    this.blink = 0; this.nextBlink = 2;
    this.override = null;
    this.ears = { L: 0, R: 0 };
    this.comb = [];
    this.pointer = null;
    this.look = { x: 0, y: 0 };
    this.lookTarget = null;
    this.evt = null;
    this.bowl = null;
    this.tilt = 0; this.tiltTarget = 0;
    this.puff = 0;
    this.mouth = 0; this.talkUntil = 0;
    this.pawLift = 0;
    this.perf = { frames: 0, acc: 0 };
    this.resize();
    addEventListener('resize', () => this.resize());
    this._bindPointer();
    this.last = performance.now();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  resize() {
    const r = this.cv.getBoundingClientRect();
    this.dpr = Math.min(2, devicePixelRatio || 1);
    this.W = Math.max(200, r.width); this.H = Math.max(200, r.height);
    this.cv.width = Math.round(this.W * this.dpr);
    this.cv.height = Math.round(this.H * this.dpr);
    this.room.key = '';
  }

  get catPos() {
    const v = this.view || {};
    const k = [0.86, 0.93, 1, 1.05][v.stage ?? 2];
    const size = Math.min(this.W * 0.8, this.H * 0.6) * k;
    return { x: this.W * 0.5, y: this.H * 0.915, size };
  }

  toLocal(px, py) {
    const c = this.catPos;
    return { x: (px - c.x) / c.size, y: (py - c.y) / c.size };
  }

  hitPart(px, py) {
    const G = this.cat.lastGeom;
    if (!G || this.view?.away) return null;
    const p = this.toLocal(px, py);
    const inE = (e, pad = 1.12) => {
      const c = Math.cos(-(e.rot || 0)), s = Math.sin(-(e.rot || 0));
      const dx = p.x - e.cx, dy = p.y - e.cy;
      const x = dx * c - dy * s, y = dx * s + dy * c;
      return (x / (e.rx * pad)) ** 2 + (y / (e.ry * pad)) ** 2 <= 1;
    };
    const [nx, ny] = this.cat.partPoint('head', 0, 0.36);
    if (Math.hypot(p.x - nx, p.y - ny) < 0.06) return 'nose';
    if (inE(G.head)) {
      const [hx, hy] = [G.head.cx, G.head.cy];
      if (p.y < hy - G.head.ry * 0.55 && Math.abs(p.x - hx) > G.head.rx * 0.35) return p.x < hx ? 'earL' : 'earR';
      return 'head';
    }
    if (p.y < G.head.cy - G.head.ry * 0.6 && p.y > G.head.cy - G.head.ry * 1.6 && Math.abs(p.x - G.head.cx) < G.head.rx * 1.1) return p.x < G.head.cx ? 'earL' : 'earR';
    for (const q of G.tail.pts) if (Math.hypot(p.x - q[0], p.y - q[1]) < G.tail.thick * 2) return 'tail';
    if (inE(G.body)) return 'body';
    return null;
  }

  _bindPointer() {
    const cv = this.cv;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', (e) => {
      const p = pos(e);
      this.hooks.onAnyTouch?.();
      if (this._tapEvent(p)) return;
      cv.setPointerCapture?.(e.pointerId);
      this.pointer = { ...p, sx: p.x, sy: p.y, t0: performance.now(), moved: 0, part: this.hitPart(p.x, p.y), lastX: p.x, lastY: p.y, onCat: false };
    });
    cv.addEventListener('pointermove', (e) => {
      if (!this.pointer) return;
      const p = pos(e);
      const P = this.pointer;
      const dx = p.x - P.lastX, dy = p.y - P.lastY;
      P.moved += Math.hypot(dx, dy);
      P.x = p.x; P.y = p.y;
      const part = this.hitPart(p.x, p.y);
      P.onCat = !!part && part !== 'tail';
      if (P.onCat && P.moved > 6) {
        const l = this.toLocal(p.x, p.y);
        const c = this.catPos;
        const len = Math.hypot(dx, dy) || 1;
        this.comb.push({ x: l.x, y: l.y, vx: dx / len, vy: dy / len, s: this.tool === 'brush' ? 1 : 0.45 });
        if (this.comb.length > 8) this.comb.shift();
        if (this.tool === 'brush') {
          this._brushDist = (this._brushDist || 0) + Math.hypot(dx, dy);
          while (this._brushDist > 26) {
            this._brushDist -= 26;
            this.hooks.onBrush?.(1);
            if (Math.random() < 0.35) this.fx.add('fur', p.x, p.y, { color: FUR_COLORS[this.view?.color]?.pal[0] || '#fff', vy: -20, life: 0.9, size: 18 });
            if (Math.random() < 0.25) this.fx.add('sparkle', p.x + (Math.random() - 0.5) * 30, p.y - 10, { vy: -30, life: 0.8, size: 16 });
          }
        }
        this._petting = true;
      }
      P.lastX = p.x; P.lastY = p.y;
    });
    const up = () => {
      const P = this.pointer;
      this.pointer = null;
      this._petting = false;
      if (!P) return;
      const dt = performance.now() - P.t0;
      if (P.moved < 12 && dt < 450 && P.part) this._tap(P.part, P);
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
  }

  _tap(part, P) {
    this.hooks.onTap?.(part, P);
    const c = this.catPos;
    if (part === 'earL' || part === 'earR') { this.ears[part === 'earL' ? 'L' : 'R'] = 0.5; }
    if (part === 'tail') { this.puff = 1; }
    if (part === 'head') this.tiltTarget = (Math.random() < 0.5 ? -1 : 1) * 0.14;
  }

  _tapEvent(p) {
    const e = this.evt;
    if (!e || e.done) return false;
    const hit = e.hit && Math.hypot(p.x - e.hit.x, p.y - e.hit.y) < e.hit.r;
    if (hit) {
      e.done = true;
      this.fx.burst('sparkle', p.x, p.y, 8, { spread: 40, size: 20 });
      this.hooks.onEventTap?.(e.type, p);
      setTimeout(() => { if (this.evt === e) this.evt = null; }, 400);
      return true;
    }
    return false;
  }

  // ---------- public API ----------
  setOverride(expr, ms) { this.override = { expr, until: performance.now() + ms }; }
  say(text, ms = 3200) {
    if (!this.bubble) return;
    this.bubble.textContent = text;
    this.bubble.classList.add('show');
    this.talkUntil = performance.now() + Math.min(1800, 120 * text.length);
    clearTimeout(this._bubbleT);
    this._bubbleT = setTimeout(() => this.bubble.classList.remove('show'), ms);
  }
  hideBubble() { this.bubble?.classList.remove('show'); }
  showBowl(food, ms = 3200) { this.bowl = { food, until: performance.now() + ms, start: performance.now(), dur: ms }; }
  hearts(n = 5) {
    const c = this.catPos;
    const [hx, hy] = this.cat.partPoint('head', 0, -0.2);
    this.fx.burst('heart', c.x + hx * c.size, c.y + hy * c.size, n, { spread: c.size * 0.4, vy: -60 });
  }
  floatText(text, color) {
    const c = this.catPos;
    this.fx.add('text', c.x, c.y - c.size * 1.05, { text, color, vx: 0, vy: -30, life: 1.6, size: 22 });
  }
  coinsFx(n) {
    const c = this.catPos;
    for (let i = 0; i < Math.min(12, n); i++) this.fx.add('coin', c.x + (Math.random() - 0.5) * 60, c.y - c.size * 0.6, { vx: (Math.random() - 0.5) * 140, vy: -200 - Math.random() * 120, life: 1.1, size: 22 });
  }
  startEvent(type) {
    if (this.evt) return false;
    const W = this.W, H = this.H;
    const night = isNight();
    const e = { type, t: 0, hit: null };
    if (type === 'butterfly') e.color = ['#f7a9c7', '#a9c9f7', '#f7d27a', '#c3a9f0'][Math.floor(Math.random() * 4)];
    if (type === 'mouse') { e.dir = Math.random() < 0.5 ? 1 : -1; }
    if (type === 'present') { e.x = W * (0.2 + Math.random() * 0.15) * (Math.random() < 0.5 ? 1 : 3.2); e.y = -40; }
    if (type === 'shootingStar' && !night) return false;
    if (type === 'bird' && night) return false;
    this.evt = e;
    return true;
  }
  setTool(t) { this.tool = t; }

  // ---------- frame ----------
  _loop(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.t += dt;
    try { this._frame(dt, now); } catch (err) { console.error(err); }
    requestAnimationFrame(this._loop);
  }

  _frame(dt, now) {
    const v = this.view = this.hooks.getView();
    if (!v) return;
    if (document.hidden) return;
    const { ctx, W, H, dpr } = this;
    this.cat.setup(v.color, v.level);
    this.room.build(W, H, dpr, v.deco);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.room.layer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const date = new Date();
    this._updateEvent(dt);
    this.room.drawWindow(ctx, this.t, date, { shootingStar: this.evt?.type === 'shootingStar' ? this.evt : null, bird: this.evt?.type === 'bird' ? this.evt : null });

    const c = this.catPos;
    // ----- behaviour -----
    this.blink = Math.max(0, this.blink - dt * 7);
    this.nextBlink -= dt;
    if (this.nextBlink <= 0) { this.blink = 1.6; this.nextBlink = 2 + Math.random() * 4.5; }
    for (const k of ['L', 'R']) this.ears[k] *= Math.pow(0.02, dt);
    if (Math.random() < dt * 0.08) this.ears[Math.random() < 0.5 ? 'L' : 'R'] = 0.3;
    this.puff *= Math.pow(0.15, dt);
    this.tilt += (this.tiltTarget - this.tilt) * Math.min(1, dt * 5);
    if (Math.random() < dt * 0.05) this.tiltTarget = (Math.random() - 0.5) * 0.18;
    this.comb.forEach((cb) => (cb.s *= Math.pow(0.08, dt)));
    this.comb = this.comb.filter((cb) => cb.s > 0.03);

    // petting time
    if (this._petting && this.pointer?.onCat && !v.away && !v.sleeping) {
      this._petAcc = (this._petAcc || 0) + dt;
      this.hooks.onPet?.(dt, this.tool);
      if (this.tool === 'hand' && Math.random() < dt * 4) {
        this.fx.add('heart', this.pointer.x + (Math.random() - 0.5) * 20, this.pointer.y - 20, { vy: -70, size: 16 + Math.random() * 10 });
      }
    } else this._petAcc = 0;

    // look target
    let tx = 0, ty = 0;
    const headPx = { x: c.x + (this.cat.lastGeom?.head.cx || 0) * c.size, y: c.y + (this.cat.lastGeom?.head.cy || -0.6) * c.size };
    const tgt = this.pointer || (this.evt && this.evt.pos && !this.evt.done ? this.evt.pos : null) || this.lookTarget;
    if (tgt) { tx = clamp((tgt.x - headPx.x) / (W * 0.35), -1, 1); ty = clamp((tgt.y - headPx.y) / (H * 0.35), -1, 1); }
    else if (Math.random() < dt * 0.3) this.lookTarget = Math.random() < 0.5 ? null : { x: Math.random() * W, y: Math.random() * H * 0.8 };
    this.look.x += (tx - this.look.x) * Math.min(1, dt * 6);
    this.look.y += (ty - this.look.y) * Math.min(1, dt * 6);

    // expression
    let expr = v.baseExpr || 'normal';
    if (this.override && now < this.override.until) expr = this.override.expr;
    else this.override = null;
    if (v.sleeping) expr = 'sleeping';
    const eating = this.bowl && now < this.bowl.until;
    if (this.bowl && now >= this.bowl.until) this.bowl = null;
    if (now < this.talkUntil) this.mouth = 0.4 + 0.4 * Math.abs(Math.sin(this.t * 14)); else this.mouth *= 0.8;
    if (expr === 'sleepy' && Math.random() < dt * 0.06) this.talkUntil = now + 900; // yawn

    const happy = v.mood > 70;
    const st = {
      expr,
      blink: v.sleeping ? 0 : clamp(this.blink > 1 ? 2 - this.blink : this.blink, 0, 1),
      look: v.sleeping ? { x: 0, y: 0 } : eating ? { x: 0, y: 0.9 } : this.look,
      lie: this._lie = (this._lie ?? 0) + ((v.sleeping ? 1 : 0) - (this._lie ?? 0)) * Math.min(1, dt * 2.5),
      eat: eating ? 1 : 0,
      chew: eating,
      tilt: this.tilt,
      earL: this.ears.L * Math.sin(this.t * 40), earR: -this.ears.R * Math.sin(this.t * 40),
      tailWag: v.sleeping ? 0.08 : this._petAcc > 0 ? 0.5 : happy ? 0.35 : v.mood < 30 ? 0.08 : 0.22,
      tailSpeed: this._petAcc > 0 ? 2.8 : happy ? 2 : 1.2,
      tailUp: this.puff,
      puff: this.puff,
      mouth: this.mouth,
      fluff: v.fluff / 100,
      comb: this.comb,
      equip: v.equip,
      tear: expr === 'sad',
    };

    // cushion / bowl / cat
    if (!v.away) {
      if (eating) this._drawBowl(ctx, c, this.bowl, false);
      this.cat.draw(ctx, c.x, c.y, c.size, this.t, st);
      if (eating) this._drawBowl(ctx, c, this.bowl, true);
      if (v.sleeping && Math.random() < dt * 0.9) {
        const [hx, hy] = this.cat.partPoint('head', 0.7, -0.8);
        this.fx.add('zzz', c.x + hx * c.size, c.y + hy * c.size, { vx: 15, vy: -22, life: 2.4, size: 16 + Math.random() * 10 });
      }
      if (v.stage >= 3 && Math.random() < dt * 1.2) {
        this.fx.add('sparkle', c.x + (Math.random() - 0.5) * c.size * 0.7, c.y - Math.random() * c.size, { vx: 0, vy: -8, life: 1, size: 14, color: '#fff7c2' });
      }
    } else {
      this._drawAway(ctx, c);
    }

    this._drawEvent(ctx, dt);
    this.room.drawLighting(ctx, W, H, { night: isNight(date), lightsOff: v.sleeping && !v.away });
    this.fx.update(dt);
    this.fx.draw(ctx);

    // speech bubble follows the head
    if (this.bubble && this.cat.lastGeom) {
      const [hx, hy] = v.away ? [0, -0.6] : this.cat.partPoint('head', 0, -1.05);
      const bx = c.x + hx * c.size, by = c.y + hy * c.size - 24;
      this.bubble.style.transform = `translate(${Math.round(clamp(bx, 90, W - 90))}px, ${Math.round(Math.max(60, by))}px) translate(-50%, -100%)`;
    }

    // adaptive quality
    this.perf.frames++; this.perf.acc += dt;
    if (this.perf.acc > 3) {
      const fps = this.perf.frames / this.perf.acc;
      if (fps < 40 && this.cat.quality > 0.55) { this.cat.quality -= 0.2; this.cat._key = ''; }
      this.perf.frames = 0; this.perf.acc = 0;
    }
  }

  _drawBowl(ctx, c, bowl, front) {
    const x = c.x, y = c.y + c.size * 0.02, w = c.size * 0.36;
    const left = 1 - (performance.now() - bowl.start) / bowl.dur;
    if (!front) {
      ctx.fillStyle = bowl.food.bowl;
      ctx.beginPath(); ctx.ellipse(x, y - w * 0.16, w * 0.4, w * 0.1, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = bowl.food.bowl;
      for (let i = 0; i < 9 * Math.max(0.1, left); i++) { ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.4) * w * 0.25, y - w * 0.2 - (i % 3) * 2, w * 0.05, 0, TAU); ctx.fill(); }
      return;
    }
    const g = ctx.createLinearGradient(0, y - w * 0.2, 0, y);
    g.addColorStop(0, '#fbd3df'); g.addColorStop(1, '#f2a9bf');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.5, y - w * 0.16);
    ctx.quadraticCurveTo(x - w * 0.45, y + w * 0.02, x - w * 0.3, y);
    ctx.lineTo(x + w * 0.3, y);
    ctx.quadraticCurveTo(x + w * 0.45, y + w * 0.02, x + w * 0.5, y - w * 0.16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); heartPath(ctx, x, y - w * 0.08, w * 0.12); ctx.fill();
    if (Math.random() < 0.12) this.fx.add('crumb', x + (Math.random() - 0.5) * w * 0.5, y - w * 0.25, { color: bowl.food.bowl, vy: -80, life: 0.6, size: 18 });
  }

  _drawAway(ctx, c) {
    // footprints leading out of the room
    ctx.fillStyle = 'rgba(180, 140, 160, 0.35)';
    for (let i = 0; i < 6; i++) {
      const x = c.x + i * c.size * 0.22, y = c.y - c.size * 0.05 - (i % 2) * 10;
      ctx.beginPath(); ctx.ellipse(x, y, 7, 5.5, 0, 0, TAU); ctx.fill();
      for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(x + k * 5, y - 8 - Math.abs(k) * -2, 2.4, 0, TAU); ctx.fill(); }
    }
  }

  _updateEvent(dt) {
    const e = this.evt;
    if (!e) return;
    e.t += dt;
    const W = this.W, H = this.H, c = this.catPos;
    switch (e.type) {
      case 'butterfly': {
        const p = e.t / 9;
        e.pos = { x: W * (1.1 - p * 1.25) + Math.sin(e.t * 1.3) * 30, y: H * 0.35 + Math.sin(e.t * 2.1) * H * 0.12 };
        e.hit = { ...e.pos, r: 40 };
        if (p > 1) this._endEvent(e);
        break;
      }
      case 'mouse': {
        const p = e.t / 6;
        const x = e.dir > 0 ? -40 + p * (W + 80) : W + 40 - p * (W + 80);
        e.pos = { x, y: H * 0.97 };
        e.hit = { ...e.pos, r: 44 };
        if (p > 1) this._endEvent(e);
        break;
      }
      case 'present': {
        const groundY = H * 0.86;
        if (e.y < groundY) e.y = Math.min(groundY, e.y + dt * 260);
        e.pos = { x: e.x, y: e.y };
        e.hit = { ...e.pos, r: 46 };
        if (e.t > 14) this._endEvent(e);
        break;
      }
      case 'shootingStar': {
        e.p = e.t / 2.2;
        const win = this.room.L?.win;
        if (win) { e.pos = { x: win.x + win.w * (0.9 - e.p * 0.8), y: win.y + win.h * (0.1 + e.p * 0.4) }; e.hit = { ...e.pos, r: 60 }; }
        if (e.p > 1) this._endEvent(e);
        break;
      }
      case 'bird': {
        e.x = 0.75;
        const win = this.room.L?.win;
        if (win) { e.pos = { x: win.x + win.w * e.x, y: win.y + win.h * 0.85 }; e.hit = { ...e.pos, r: 40 }; }
        if (e.t > 8) this._endEvent(e);
        break;
      }
    }
  }
  _endEvent(e) {
    if (!e.done) this.hooks.onEventMiss?.(e.type);
    if (this.evt === e) this.evt = null;
  }

  _drawEvent(ctx, dt) {
    const e = this.evt;
    if (!e || e.done || !e.pos) return;
    const { x, y } = e.pos;
    if (e.type === 'butterfly') {
      const f = Math.abs(Math.sin(this.t * 14));
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = e.color;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.ellipse(s * 9 * f, -5, 10 * f + 1, 12, s * 0.5, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(s * 7 * f, 8, 7 * f + 1, 8, -s * 0.4, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#6b5566'; ctx.beginPath(); ctx.ellipse(0, 0, 2.5, 11, 0, 0, TAU); ctx.fill();
      ctx.restore();
    } else if (e.type === 'mouse') {
      ctx.save(); ctx.translate(x, y); ctx.scale(e.dir, 1);
      ctx.fillStyle = '#c9c3d6'; ctx.beginPath(); ctx.ellipse(0, -12, 22, 13, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(16, -16, 10, 9, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f6b9c9'; ctx.beginPath(); ctx.arc(12, -26, 6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#3a3040'; ctx.beginPath(); ctx.arc(21, -17, 1.8, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#c9c3d6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, -10); ctx.quadraticCurveTo(-36, -24 + Math.sin(this.t * 10) * 6, -44, -8); ctx.stroke();
      ctx.fillStyle = '#e6e0ee'; ctx.beginPath(); ctx.arc(-6, 0, 5, 0, TAU); ctx.arc(8, 0, 5, 0, TAU); ctx.fill();
      ctx.restore();
    } else if (e.type === 'present') {
      const s = 34 + Math.sin(this.t * 4) * 1.5;
      ctx.save(); ctx.translate(x, y);
      ctx.rotate(Math.sin(this.t * 3) * 0.05);
      ctx.fillStyle = '#b9a3ea'; ctx.beginPath(); ctx.roundRect(-s / 2, -s, s, s, 6); ctx.fill();
      ctx.fillStyle = '#f59ab8'; ctx.fillRect(-4, -s, 8, s); ctx.fillRect(-s / 2, -s * 0.6, s, 8);
      ctx.beginPath(); ctx.ellipse(-8, -s - 6, 9, 6, -0.5, 0, TAU); ctx.ellipse(8, -s - 6, 9, 6, 0.5, 0, TAU); ctx.fill();
      ctx.restore();
      if (Math.random() < dt * 3) this.fx.add('sparkle', x + (Math.random() - 0.5) * 50, y - 20 - Math.random() * 30, { vy: -10, life: 0.8, size: 14 });
    } else if (e.type === 'shootingStar' || e.type === 'bird') {
      if (Math.random() < dt * 4) this.fx.add('sparkle', x, y, { vy: -10, life: 0.6, size: 12 });
    }
  }
}

export { seasonOf, phaseOf, isNight };
