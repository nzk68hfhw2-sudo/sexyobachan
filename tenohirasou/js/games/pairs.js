// かおあわせ: find the two cards that show the same person. One card is their everyday face, the other a silly one.
import { h } from '../ui/dom.js';

const SILLY = ['laugh', 'wink', 'smug', 'surprised', 'sleepy', 'angry', 'yum', 'shy', 'sad', 'joy'];
export function create(ctx) {
  let cards = [], open = [], lock = false, found = 0, combo = 0, on = false;
  const grid = h('div', { class: 'pgrid' });
  const centre = (el) => { const a = el.getBoundingClientRect(), b = ctx.el.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; };
  const tap = (c) => {
    if (!on || lock || c.open || c.done) return;
    c.open = true; c.el.classList.add('open'); ctx.sfx('flip');
    open.push(c);
    if (open.length < 2) return;
    const [a, b] = open; open = [];
    if (a.pid === b.pid) {
      a.done = b.done = true; found++; combo++;
      ctx.after(260, () => { a.el.classList.add('done'); b.el.classList.add('done'); ctx.sfx('match'); ctx.add(100 + (combo - 1) * 25, centre(b.el), combo > 1 ? `+${100 + (combo - 1) * 25} れんぞく！` : null); });
      if (found === cards.length / 2) ctx.after(700, () => { const bonus = Math.ceil(ctx.left) * 10; ctx.sfx('great'); ctx.add(bonus, { x: ctx.el.clientWidth / 2, y: ctx.el.clientHeight / 2 }, `じかんボーナス +${bonus}`); ctx.after(600, () => ctx.end()); });
    } else {
      lock = true; combo = 0;
      ctx.after(720, () => { for (const k of [a, b]) { k.open = false; k.el.classList.remove('open'); } lock = false; });
    }
    ctx.note(`${found} / ${cards.length / 2} くみ`);
  };
  return {
    async prepare() {
      ctx.el.appendChild(grid);
      const ppl = ctx.people(8).slice(0, 8), deck = [];
      for (let i = 0; i < ppl.length; i++) {
        for (const ex of ['smile', SILLY[Math.floor(ctx.rnd() * SILLY.length)]]) { deck.push({ pid: ppl[i].id, cv: ctx.portrait(ppl[i], 132, ex) }); await ctx.breath(); if (!ctx.alive()) return; }
      }
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(ctx.rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      cards = deck.map((d, i) => {
        d.cv.className = 'pface';
        const el = h('button', { class: 'pcard', type: 'button', 'aria-label': `カード ${i + 1}`, dataset: { sfx: 'none' }, style: { animationDelay: i * 0.025 + 's' } }, h('span', { class: 'pin' }, h('span', { class: 'pback' }), h('span', { class: 'pfront' }, d.cv)));
        const c = { pid: d.pid, el, open: false, done: false };
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(c); });
        grid.appendChild(el);
        return c;
      });
      ctx.note(`0 / ${cards.length / 2} くみ`);
    },
    start() { on = true; },
    stop() { on = false; },
    debug: () => ({ cards: cards.map((c) => c.pid), tap: (i) => tap(cards[i]) }),
  };
}
