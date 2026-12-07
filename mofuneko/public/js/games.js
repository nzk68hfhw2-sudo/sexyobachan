// Mini games: おさかなキャッチ / ねずみタッチ / にくきゅうメモリー
import { $, h, openSheet, modal } from './ui.js';
import { CatRenderer, heartPath, starPath } from './catdraw.js';
import { sfx, vibrate } from './audio.js';

const TAU = Math.PI * 2;
const GAMES = [
  { id: 'catch', name: 'おさかなキャッチ', icon: '🐟', desc: 'ゆびでねこをうごかして、おちてくるおさかなをキャッチ！きゅうりにはきをつけて。', time: 30, coinK: 1 },
  { id: 'mouse', name: 'ねずみタッチ', icon: '🐭', desc: 'あなからでてくるねずみのおもちゃをタッチ！きんいろはボーナス。', time: 30, coinK: 1.2 },
  { id: 'memory', name: 'にくきゅうメモリー', icon: '🐾', desc: 'おなじえがらのカードを2まいめくってそろえよう。はやいほどたかとくてん！', time: 60, coinK: 1 },
];

export function openGames(app) {
  const s = app.s;
  const sheet = openSheet('あそぶ', h('div', {},
    s.stats.energy < 15 ? h('p', { class: 'note' }, '※ げんきがたりないよ。すこしねんねさせてあげてね') : null,
    h('div', { class: 'list' }, GAMES.map((g) => h('div', { class: 'row' },
      h('div', { class: 'ico' }, g.icon),
      h('div', { class: 'main' }, h('div', { class: 'ttl' }, g.name), h('div', { class: 'desc' }, g.desc), h('div', { class: 'desc' }, `ハイスコア ${s.best[g.id] || 0}`)),
      h('button', { class: 'btn small mint', disabled: s.stats.energy < 15 || !!s.walk || s.sleeping, onclick: () => { sheet.close(); play(app, g); } }, 'あそぶ')))),
    s.walk ? h('p', { class: 'note' }, 'おさんぽからかえってきたらあそぼうね') : null,
    s.sleeping ? h('p', { class: 'note' }, 'いまはねているよ') : null));
}

function play(app, def) {
  const root = $('#game');
  root.hidden = false;
  const scoreEl = h('span', { class: 'gs' }, '0');
  const timeEl = h('span', { class: 'gtime' }, String(def.time));
  const cv = h('canvas');
  let alive = true;
  const close = () => { alive = false; root.hidden = true; root.replaceChildren(); };
  root.replaceChildren(
    h('div', { class: 'game-top' },
      h('button', { class: 'btn small white', onclick: () => { sfx.tap(); close(); } }, 'やめる'),
      h('span', { class: 'gt' }, `${def.icon} ${def.name}`), scoreEl, timeEl),
    cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
  };
  requestAnimationFrame(resize);
  const G = { score: 0, t: def.time, started: false, over: false };
  const game = { catch: catchGame, mouse: mouseGame, memory: memoryGame }[def.id](app, G);

  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.addEventListener('pointerdown', (e) => { if (G.started && !G.over) game.down?.(pos(e), W, H); });
  cv.addEventListener('pointermove', (e) => { if (G.started && !G.over) game.move?.(pos(e), W, H); });

  // countdown
  let count = 3, countT = 0;
  let last = performance.now();
  const loop = (now) => {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!W) resize();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#fdeef4'); bg.addColorStop(1, '#fff7ec');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (!G.started) {
      countT += dt;
      if (countT >= 0.8) { countT = 0; count--; count > 0 ? sfx.tap() : sfx.pop(); }
      if (count <= 0) G.started = true;
      game.draw(ctx, W, H, 0);
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#e5809f'; ctx.font = '900 72px "Zen Maru Gothic", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(count > 0 ? String(count) : 'スタート！', W / 2, H / 2);
      ctx.textAlign = 'start';
    } else if (!G.over) {
      G.t -= dt;
      game.update(dt, W, H);
      game.draw(ctx, W, H, dt);
      if (G.t <= 0 || G.done) { G.over = true; finish(); }
    } else game.draw(ctx, W, H, 0);
    scoreEl.textContent = `${G.score}てん`;
    timeEl.textContent = `⏱${Math.max(0, Math.ceil(G.t))}`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  async function finish() {
    const s = app.s;
    const score = Math.max(0, Math.round(G.score + (game.bonus?.() || 0)));
    const best = score > (s.best[def.id] || 0);
    if (best) s.best[def.id] = score;
    const coins = Math.min(90, Math.round(score * def.coinK));
    s.coins += coins;
    app.change({ energy: -6, mood: 10, hunger: -3 });
    app.gainXP(5);
    app.bumpM('game');
    app.bumpM('gameScore', score);
    app.log(`ミニゲーム「${def.name}」で${score}てんとった`);
    sfx.fanfare();
    const again = await modal({
      title: best ? 'ハイスコア！' : 'おつかれさま！',
      body: h('div', {}, h('div', { class: 'big-ico' }, best ? '🏆' : def.icon), h('p', { style: { fontSize: '22px', margin: '4px 0' } }, `${score}てん`), h('p', { class: 'note' }, `🪙${coins} もらった！`)),
      buttons: [{ label: 'もういちど', value: 'again', cls: 'mint' }, { label: 'へやにもどる', value: 'back', cls: 'white' }],
    });
    close();
    app.refresh();
    app.afterChange();
    if (again === 'again' && app.s.stats.energy >= 15) play(app, def);
    else app.say(score >= 30 ? 'たのしかった〜！またあそぼ！' : 'あそんでくれてありがと♪', 'happy');
  }
}

// ---------- 1: catch ----------
function catchGame(app, G) {
  const cat = new CatRenderer({ quality: 0.6 });
  cat.setup(app.s.cat.color, app.s.levelCache);
  let x = 0.5, stun = 0, spawn = 0, t = 0, expr = 'happy', exprT = 0;
  const items = [];
  const pops = [];
  const kinds = [
    { k: 'fish', w: 60, pts: 1 }, { k: 'yarn', w: 18, pts: 2 }, { k: 'gold', w: 6, pts: 5 }, { k: 'cucumber', w: 16, pts: -3 },
  ];
  const pick = () => { let r = Math.random() * 100; for (const k of kinds) { if ((r -= k.w) < 0) return k; } return kinds[0]; };
  const drawItem = (ctx, it) => {
    ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot);
    if (it.k === 'fish' || it.k === 'gold') {
      ctx.fillStyle = it.k === 'gold' ? '#f6cd52' : '#8fc4ec';
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 10, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(28, -10); ctx.lineTo(28, 10); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-9, -2, 3.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#334'; ctx.beginPath(); ctx.arc(-9, -2, 1.8, 0, TAU); ctx.fill();
      if (it.k === 'gold') { ctx.fillStyle = '#fff8c8'; ctx.beginPath(); starPath(ctx, 6, -14, 6); ctx.fill(); }
    } else if (it.k === 'yarn') {
      ctx.fillStyle = '#f7a9c7'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#f48aaf'; ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 15, Math.abs(i) * 4 + 2, i * 0.6, 0, TAU); ctx.stroke(); }
    } else {
      ctx.fillStyle = '#7fc48a'; ctx.beginPath(); ctx.roundRect(-8, -24, 16, 48, 8); ctx.fill();
      ctx.fillStyle = '#a7dcae'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(0, i * 9, 1.6, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
  };
  return {
    move(p, W) { if (stun <= 0) x = Math.max(0.08, Math.min(0.92, p.x / W)); },
    down(p, W) { this.move(p, W); },
    update(dt, W, H) {
      t += dt; spawn -= dt; stun -= dt; exprT -= dt;
      if (exprT <= 0) expr = 'happy';
      if (spawn <= 0) {
        spawn = Math.max(0.32, 0.85 - t * 0.017);
        const k = pick();
        items.push({ ...k, x: 30 + Math.random() * (W - 60), y: -30, vy: 150 + Math.random() * 80 + t * 6, rot: Math.random(), vr: (Math.random() - 0.5) * 3 });
      }
      const cx = x * W, cy = H - 70;
      for (const it of items) {
        it.y += it.vy * dt; it.rot += it.vr * dt;
        if (!it.hit && Math.abs(it.x - cx) < 52 && Math.abs(it.y - cy) < 46) {
          it.hit = true;
          G.score = Math.max(0, G.score + it.pts);
          pops.push({ x: it.x, y: it.y, text: (it.pts > 0 ? '+' : '') + it.pts, t: 0, c: it.pts > 0 ? '#f2648f' : '#6aa86f' });
          if (it.pts > 0) { sfx.coin(); expr = 'heart'; exprT = 0.5; }
          else { sfx.bad(); vibrate(60); stun = 0.9; expr = 'surprised'; exprT = 0.9; }
        }
      }
      for (let i = items.length - 1; i >= 0; i--) if (items[i].hit || items[i].y > H + 40) items.splice(i, 1);
      pops.forEach((p) => { p.t += dt; p.y -= 40 * dt; });
      while (pops.length && pops[0].t > 0.9) pops.shift();
    },
    draw(ctx, W, H) {
      ctx.fillStyle = '#f9dfe8'; ctx.fillRect(0, H - 24, W, 24);
      for (const it of items) drawItem(ctx, it);
      const cx = x * W;
      cat.draw(ctx, cx, H - 18, Math.min(150, W * 0.36), performance.now() / 1000, { expr, tailWag: 0.5, tailSpeed: 3, fluff: 0.9, equip: app.s.equip, look: { x: 0, y: -0.8 }, tilt: stun > 0 ? Math.sin(t * 30) * 0.1 : 0 });
      for (const p of pops) { ctx.globalAlpha = 1 - p.t; ctx.fillStyle = p.c; ctx.font = '900 24px "Zen Maru Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.text, p.x, p.y); }
      ctx.globalAlpha = 1; ctx.textAlign = 'start';
    },
  };
}

// ---------- 2: whack the toy mice ----------
function mouseGame(app, G) {
  const holes = [];
  let spawn = 0.5, t = 0;
  const pops = [];
  const layout = (W, H) => {
    holes.length || [0, 1, 2].forEach((r) => [0, 1, 2].forEach((c) => holes.push({ r, c, m: null })));
    const cw = W / 3, top = H * 0.12, rh = (H * 0.8) / 3;
    for (const hl of holes) { hl.x = cw * (hl.c + 0.5); hl.y = top + rh * (hl.r + 0.72); hl.rx = Math.min(cw * 0.36, 60); }
  };
  const drawMouse = (ctx, x, y, s, kind, up) => {
    ctx.save(); ctx.translate(x, y - up * s * 0.62);
    if (kind === 'cucumber') {
      ctx.fillStyle = '#7fc48a'; ctx.beginPath(); ctx.roundRect(-s * 0.18, -s * 0.9, s * 0.36, s * 1.0, s * 0.18); ctx.fill();
      ctx.restore(); return;
    }
    ctx.fillStyle = kind === 'gold' ? '#f6cd52' : '#cfc8dd';
    ctx.beginPath(); ctx.ellipse(0, -s * 0.35, s * 0.42, s * 0.45, 0, 0, TAU); ctx.fill();
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.arc(sx * s * 0.32, -s * 0.78, s * 0.2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f7bccb'; ctx.beginPath(); ctx.arc(sx * s * 0.32, -s * 0.78, s * 0.12, 0, TAU); ctx.fill();
      ctx.fillStyle = kind === 'gold' ? '#f6cd52' : '#cfc8dd';
    }
    ctx.fillStyle = '#3a3040';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * s * 0.14, -s * 0.45, s * 0.05, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#f39ab0'; ctx.beginPath(); ctx.arc(0, -s * 0.32, s * 0.06, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(247,140,170,.4)';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * s * 0.25, -s * 0.3, s * 0.08, s * 0.05, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  };
  return {
    down(p) {
      for (const hl of holes) {
        if (!hl.m || hl.m.hit) continue;
        if (Math.hypot(p.x - hl.x, p.y - (hl.y - hl.rx * 0.7)) < hl.rx * 1.1) {
          hl.m.hit = true;
          const pts = hl.m.kind === 'gold' ? 3 : hl.m.kind === 'cucumber' ? -2 : 1;
          G.score = Math.max(0, G.score + pts);
          pops.push({ x: hl.x, y: hl.y - hl.rx * 1.4, text: (pts > 0 ? '+' : '') + pts, t: 0, c: pts > 0 ? '#f2648f' : '#6aa86f' });
          pts > 0 ? sfx.pop() : (sfx.bad(), vibrate(50));
          return;
        }
      }
    },
    update(dt, W, H) {
      layout(W, H);
      t += dt; spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.35, 0.9 - t * 0.018);
        const free = holes.filter((x) => !x.m);
        if (free.length) {
          const hl = free[Math.floor(Math.random() * free.length)];
          const r = Math.random();
          hl.m = { kind: r < 0.12 ? 'gold' : r < 0.27 ? 'cucumber' : 'mouse', age: 0, life: Math.max(0.75, 1.35 - t * 0.015) };
        }
      }
      for (const hl of holes) {
        if (!hl.m) continue;
        hl.m.age += dt;
        if (hl.m.hit) hl.m.age = Math.max(hl.m.age, hl.m.life - 0.15);
        if (hl.m.age > hl.m.life) hl.m = null;
      }
      pops.forEach((p) => { p.t += dt; p.y -= 40 * dt; });
      while (pops.length && pops[0].t > 0.9) pops.shift();
    },
    draw(ctx, W, H) {
      layout(W, H);
      for (const hl of holes) {
        ctx.fillStyle = '#e9c9d6'; ctx.beginPath(); ctx.ellipse(hl.x, hl.y, hl.rx, hl.rx * 0.32, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#7a5a6b'; ctx.beginPath(); ctx.ellipse(hl.x, hl.y, hl.rx * 0.8, hl.rx * 0.24, 0, 0, TAU); ctx.fill();
        if (hl.m) {
          const k = hl.m.age / hl.m.life;
          const up = Math.min(1, Math.min(k, 1 - k) * 6);
          ctx.save();
          ctx.beginPath(); ctx.rect(hl.x - hl.rx, hl.y - hl.rx * 3, hl.rx * 2, hl.rx * 3); ctx.clip();
          drawMouse(ctx, hl.x, hl.y + hl.rx * 0.15, hl.rx * 1.15, hl.m.kind, up);
          ctx.restore();
          if (hl.m.hit) { ctx.fillStyle = '#ffe48a'; ctx.beginPath(); starPath(ctx, hl.x, hl.y - hl.rx, hl.rx * 0.4); ctx.fill(); }
        }
        ctx.fillStyle = '#f2dbe4'; ctx.beginPath(); ctx.ellipse(hl.x, hl.y + hl.rx * 0.12, hl.rx, hl.rx * 0.22, 0, 0, Math.PI); ctx.fill();
      }
      for (const p of pops) { ctx.globalAlpha = 1 - p.t; ctx.fillStyle = p.c; ctx.font = '900 24px "Zen Maru Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.text, p.x, p.y); }
      ctx.globalAlpha = 1; ctx.textAlign = 'start';
    },
  };
}

// ---------- 3: memory ----------
const SYMBOLS = ['paw', 'fish', 'yarn', 'bell', 'heart', 'star', 'moon', 'flower'];
function drawSymbol(ctx, sym, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  switch (sym) {
    case 'paw':
      ctx.fillStyle = '#f39ab3';
      ctx.beginPath(); ctx.ellipse(0, s * 0.15, s * 0.28, s * 0.22, 0, 0, TAU); ctx.fill();
      for (const [dx, dy] of [[-0.3, -0.15], [-0.11, -0.32], [0.11, -0.32], [0.3, -0.15]]) { ctx.beginPath(); ctx.ellipse(dx * s, dy * s, s * 0.1, s * 0.12, 0, 0, TAU); ctx.fill(); }
      break;
    case 'fish':
      ctx.fillStyle = '#8fc4ec'; ctx.beginPath(); ctx.ellipse(-s * 0.05, 0, s * 0.3, s * 0.17, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(s * 0.2, 0); ctx.lineTo(s * 0.42, -s * 0.16); ctx.lineTo(s * 0.42, s * 0.16); ctx.fill();
      ctx.fillStyle = '#334'; ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.03, s * 0.035, 0, TAU); ctx.fill();
      break;
    case 'yarn':
      ctx.fillStyle = '#c4b2f0'; ctx.beginPath(); ctx.arc(0, 0, s * 0.3, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#a38fde'; ctx.lineWidth = s * 0.04;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * (0.1 + Math.abs(i) * 0.08), i * 0.7, 0, TAU); ctx.stroke(); }
      break;
    case 'bell':
      ctx.fillStyle = '#f6cd52'; ctx.beginPath(); ctx.arc(0, 0, s * 0.28, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#c99a2c'; ctx.lineWidth = s * 0.04; ctx.beginPath(); ctx.moveTo(-s * 0.2, 0); ctx.lineTo(s * 0.2, 0); ctx.stroke();
      ctx.fillStyle = '#c99a2c'; ctx.beginPath(); ctx.arc(0, s * 0.12, s * 0.05, 0, TAU); ctx.fill();
      break;
    case 'heart': ctx.fillStyle = '#f2648f'; ctx.beginPath(); heartPath(ctx, 0, 0, s * 0.75); ctx.fill(); break;
    case 'star': ctx.fillStyle = '#f7c948'; ctx.beginPath(); starPath(ctx, 0, 0, s * 0.33); ctx.fill(); break;
    case 'moon':
      ctx.fillStyle = '#f9e08a'; ctx.beginPath(); ctx.arc(0, 0, s * 0.3, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 0.13, -s * 0.08, s * 0.26, 0, TAU); ctx.fill();
      break;
    case 'flower':
      ctx.fillStyle = '#9fdcc6';
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5; ctx.beginPath(); ctx.arc(Math.cos(a) * s * 0.17, Math.sin(a) * s * 0.17, s * 0.13, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#fde3a0'; ctx.beginPath(); ctx.arc(0, 0, s * 0.1, 0, TAU); ctx.fill();
      break;
  }
  ctx.restore();
}
function memoryGame(app, G) {
  const deck = [...SYMBOLS, ...SYMBOLS].map((s) => ({ s, open: false, done: false, flip: 0 })).sort(() => Math.random() - 0.5);
  let first = null, lock = 0, pairs = 0, combo = 0;
  let geo = null;
  const layout = (W, H) => {
    const cols = 4, rows = 4, gap = 10;
    const cw = Math.min((W - gap * 5) / cols, (H - gap * 5) / rows * 0.8);
    const ch = cw * 1.2;
    const ox = (W - (cw * cols + gap * (cols - 1))) / 2, oy = (H - (ch * rows + gap * (rows - 1))) / 2;
    geo = { cw, ch, ox, oy, gap, cols };
  };
  return {
    bonus: () => (pairs === 8 ? Math.round(G.t * 0.8) : 0),
    down(p, W, H) {
      if (lock > 0 || !geo) return;
      deck.forEach((c, i) => {
        const x = geo.ox + (i % 4) * (geo.cw + geo.gap), y = geo.oy + Math.floor(i / 4) * (geo.ch + geo.gap);
        if (p.x < x || p.x > x + geo.cw || p.y < y || p.y > y + geo.ch || c.open || c.done) return;
        c.open = true; sfx.tap();
        if (!first) { first = c; return; }
        if (first.s === c.s) {
          first.done = c.done = true; pairs++; combo++;
          G.score += 4 + combo * 2; sfx.coin();
          first = null;
          if (pairs === 8) G.done = true;
        } else {
          combo = 0; lock = 0.7;
          const a = first, b = c; first = null;
          setTimeout(() => { a.open = false; b.open = false; }, 650);
        }
      });
    },
    update(dt) { lock -= dt; deck.forEach((c) => { c.flip += ((c.open || c.done ? 1 : 0) - c.flip) * Math.min(1, dt * 12); }); },
    draw(ctx, W, H) {
      layout(W, H);
      deck.forEach((c, i) => {
        const x = geo.ox + (i % 4) * (geo.cw + geo.gap), y = geo.oy + Math.floor(i / 4) * (geo.ch + geo.gap);
        const sx = Math.abs(Math.cos(c.flip * Math.PI));
        const front = c.flip > 0.5;
        ctx.save(); ctx.translate(x + geo.cw / 2, y + geo.ch / 2); ctx.scale(Math.max(0.02, sx), 1);
        ctx.fillStyle = front ? (c.done ? '#f2fbf7' : '#fff') : '#f7a2bf';
        ctx.shadowColor = 'rgba(214,140,170,.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
        ctx.beginPath(); ctx.roundRect(-geo.cw / 2, -geo.ch / 2, geo.cw, geo.ch, 14); ctx.fill();
        ctx.shadowColor = 'transparent';
        if (front) drawSymbol(ctx, c.s, 0, 0, geo.cw * 0.9);
        else { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(0, 0, geo.cw * 0.3, 0, TAU); ctx.fill(); drawSymbol(ctx, 'paw', 0, 0, geo.cw * 0.5); }
        ctx.restore();
      });
    },
  };
}
