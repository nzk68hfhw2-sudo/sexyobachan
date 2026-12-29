// おはようタッチ: residents peek out of the apartment windows. Touch the ones who are awake, leave the sleepers alone.
import { h } from '../ui/dom.js';

export function create(ctx) {
  const wins = [], faces = [];
  let on = false, next = 0.4, combo = 0, gold = null;
  const house = h('div', { class: 'whouse' }, h('div', { class: 'wroof' }, h('span', null, 'てのひら荘')));
  const grid = h('div', { class: 'wgrid' }); house.appendChild(grid);
  const centre = (el) => { const a = el.getBoundingClientRect(), b = ctx.el.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height * 0.3 }; };
  const close = (w, cls = '') => { w.kind = null; w.el.className = 'wwin ' + cls; };
  const show = (w, kind) => {
    const pool = kind === 'gold' ? [gold] : faces.map((f) => (kind === 'sleep' ? f.sleep : f.awake));
    const src = pool[Math.floor(ctx.rnd() * pool.length)], x = w.cv.getContext('2d');
    x.clearRect(0, 0, w.cv.width, w.cv.height); x.drawImage(src, 0, 0, w.cv.width, w.cv.height);
    const p = Math.min(1, ctx.elapsed / 26);
    w.kind = kind; w.until = ctx.elapsed + (kind === 'gold' ? 0.75 : 1.25 - p * 0.5) + ctx.rnd() * 0.25;
    w.el.className = 'wwin up ' + kind;
  };
  const tap = (w) => {
    if (!on || !w.kind) return;
    const pt = centre(w.el), k = w.kind;
    if (k === 'sleep') { combo = 0; ctx.sfx('bonk'); ctx.add(-15, pt, 'おこしちゃった… -15'); close(w, 'oops'); ctx.note(''); return; }
    combo++;
    const pts = (k === 'gold' ? 30 : 10) + Math.min(10, combo - 1);
    ctx.sfx(k === 'gold' ? 'great' : 'hit'); ctx.add(pts, pt); close(w, 'hit');
    ctx.note(combo >= 3 ? `${combo} れんぞく！` : '');
  };
  return {
    async prepare() {
      ctx.el.appendChild(house);
      const ppl = ctx.people(6).slice(0, 6);
      for (const p of ppl) { faces.push({ awake: ctx.portrait(p, 120, 'smile'), sleep: ctx.portrait(p, 120, 'asleep') }); await ctx.breath(); if (!ctx.alive()) return; }
      gold = ctx.portrait(ctx.partner, 120, 'joy');
      for (let i = 0; i < 9; i++) {
        const cv = h('canvas', { width: 160, height: 160 });
        const el = h('button', { class: 'wwin', type: 'button', 'aria-label': `まど ${i + 1}`, dataset: { sfx: 'none' } }, h('span', { class: 'wface' }, cv, h('i', { class: 'zz' }, 'z z')), h('span', { class: 'wcurt l' }), h('span', { class: 'wcurt r' }), h('span', { class: 'wsill' }));
        const w = { el, cv, kind: null, until: 0 };
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(w); });
        grid.appendChild(el); wins.push(w);
      }
    },
    start() {
      on = true;
      ctx.frame((dt, t) => {
        for (const w of wins) if (w.kind && t > w.until) { if (w.kind !== 'sleep') { combo = 0; ctx.note(''); } close(w); }
        if (t < next) return;
        const p = Math.min(1, t / 26);
        next = t + 0.62 - p * 0.3 + ctx.rnd() * 0.22;
        const free = wins.filter((w) => !w.kind); if (free.length < 4) return;
        const x = ctx.rnd();
        show(free[Math.floor(ctx.rnd() * free.length)], x < 0.08 ? 'gold' : x < 0.34 ? 'sleep' : 'awake');
        if (p > 0.45 && ctx.rnd() < 0.4) { const f2 = wins.filter((w) => !w.kind); if (f2.length > 4) show(f2[Math.floor(ctx.rnd() * f2.length)], ctx.rnd() < 0.3 ? 'sleep' : 'awake'); }
      });
    },
    stop() { on = false; for (const w of wins) w.el.classList.remove('up'); },
    debug: () => ({ wins: wins.map((w) => w.kind), tap: (i) => tap(wins[i]) }),
  };
}
