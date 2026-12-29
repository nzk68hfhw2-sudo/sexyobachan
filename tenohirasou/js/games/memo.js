// おつかいメモ: the shopping list is read out once; pick the same things in the same order.
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { FOODS, FOOD_BY_ID } from '../data/foods.js';
import { foodThumb } from '../ui/thumbs.js';

const ASK = ['{n}こ たのむね。じゅんばんも だいじ。', 'つぎは {n}こ。ちゃんと おぼえてね。', 'こんどは {n}こ。メモは ないよ。', '{n}こ、いける？ いけるよね。'];
export function create(ctx) {
  let on = false, round = 0, len = 3, seq = [], at = 0, lives = 3, phase = 'idle', shelf = [];
  const lifeEl = h('div', { class: 'mlives' }), say = h('div', { class: 'bubble' }, 'おつかいを おねがい！');
  const paper = h('div', { class: 'mpaper' }), grid = h('div', { class: 'mgrid' });
  const root = h('div', { class: 'memo' }, h('div', { class: 'mtop' }, h('div', { class: 'whosay' }, h('canvas', { class: 'facedot', width: 104, height: 104, style: { width: '52px', height: '52px' } }), say), lifeEl), paper, grid);
  const drawLives = () => { lifeEl.textContent = ''; for (let i = 0; i < 3; i++) lifeEl.appendChild(h('span', { class: i < lives ? 'on' : '', html: icon('heart', 18) })); };
  const centre = (el) => { const a = el.getBoundingClientRect(), b = ctx.el.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height * 0.3 }; };
  const pick = (n, from) => { const p = from.slice(); for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(ctx.rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p.slice(0, n); };
  const newRound = () => {
    if (!on) return;
    phase = 'show'; at = 0; round++;
    shelf = pick(9, FOODS.map((f) => f.id)); seq = pick(Math.min(len, 9), shelf);
    grid.textContent = ''; grid.classList.add('hide'); paper.textContent = ''; paper.classList.remove('done');
    say.textContent = ASK[(round - 1) % ASK.length].replace('{n}', seq.length);
    ctx.note(`${round}かいめ・${seq.length}こ`);
    const gap = Math.max(620, 980 - round * 45);
    seq.forEach((id, i) => ctx.after(700 + i * gap, () => {
      paper.textContent = '';
      paper.appendChild(h('div', { class: 'mitem' }, h('em', null, String(i + 1)), foodThumb(id), h('b', null, FOOD_BY_ID[id].n)));
      ctx.sfx('pop');
    }));
    ctx.after(700 + seq.length * gap + 250, () => {
      paper.textContent = ''; paper.appendChild(h('div', { class: 'mask' }, 'さて、なんだっけ？'));
      for (const id of shelf) {
        const b = h('button', { class: 'mfood', type: 'button', dataset: { sfx: 'none' } }, foodThumb(id), h('span', null, FOOD_BY_ID[id].n), h('em'));
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); choose(id, b); });
        grid.appendChild(b);
      }
      grid.classList.remove('hide'); phase = 'pick';
      say.textContent = 'じゅんばんに えらんでね。';
    });
  };
  const choose = (id, b) => {
    if (!on || phase !== 'pick' || b.classList.contains('ok')) return;
    if (id === seq[at]) {
      at++; b.classList.add('ok'); b.querySelector('em').textContent = String(at); ctx.sfx('hit');
      if (at < seq.length) return;
      phase = 'wait';
      const pts = seq.length * 20; ctx.sfx('great'); ctx.add(pts, centre(b), `ぜんぶ せいかい +${pts}`);
      say.textContent = 'ばっちり！ たすかるー。'; len++;
      ctx.after(1000, newRound);
    } else {
      phase = 'wait'; lives--; drawLives(); ctx.sfx('miss'); b.classList.add('ng');
      say.textContent = lives > 0 ? 'あれ、ちがったかも…。もういちど いくよ。' : 'きょうの おつかいは ここまで。おつかれさま。';
      // show what it should have been
      paper.textContent = ''; paper.classList.add('done');
      seq.forEach((s, i) => paper.appendChild(h('div', { class: 'mmini' }, h('em', null, String(i + 1)), foodThumb(s))));
      ctx.after(1700, () => (lives > 0 ? newRound() : ctx.end()));
    }
  };
  return {
    async prepare() {
      ctx.el.appendChild(root);
      const face = ctx.portrait(ctx.partner, 104, 'smile'), cv = root.querySelector('canvas.facedot');
      cv.getContext('2d').drawImage(face, 0, 0, 104, 104);
      drawLives(); ctx.note('');
    },
    start() { on = true; newRound(); },
    stop() { on = false; },
    debug: () => ({ seq, phase, lives, tap: (id) => { const i = shelf.indexOf(id); if (i >= 0) choose(id, grid.children[i]); } }),
  };
}
