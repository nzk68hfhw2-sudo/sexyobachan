// だれのかげ？: a black shape, four names. Residents, clothes, food and furniture all turn up.
import { h } from '../ui/dom.js';
import { Game } from '../core/state.js';
import { renderPortrait, renderItemThumb } from '../gfx/studio.js';
import { drawFood, drawFurni } from '../ui/thumbs.js';
import { ITEMS, ITEM, wornOf } from '../model/wardrobe.js';
import { FOODS } from '../data/foods.js';
import { FURNI } from '../data/interior.js';

const TOTAL = 10, SECS = 7;
// clothes whose outline says something (a pair of shorts and a pair of slacks look the same in the dark)
const SHAPELY = ITEMS.filter((x) => ['hat', 'costume', 'onepiece', 'outer', 'bag', 'acc'].includes(x.cat));
const KIND_NAME = { who: 'だれの かげ？', wear: 'なんの ふく？', food: 'どの たべもの？', furni: 'なんの かぐ？' };
export function create(ctx) {
  let on = false, qi = -1, q = null, tleft = 0, answered = true, right = 0;
  const cv = h('canvas', { class: 'sshape', width: 440, height: 440 });
  const kind = h('div', { class: 'skind' }), bar = h('i'), answers = h('div', { class: 'sans' });
  const frame = h('div', { class: 'sframe' }, cv), boxEl = h('div', { class: 'sbox' }, frame);
  const root = h('div', { class: 'shadow' }, kind, boxEl, h('div', { class: 'mbar stime' }, bar), answers);
  const fit = () => { const s = Math.max(120, Math.min(boxEl.clientWidth, boxEl.clientHeight)); frame.style.width = frame.style.height = s + 'px'; };
  const rnd = (l) => l[Math.floor(ctx.rnd() * l.length)];
  const others = (pool, name, n) => { const out = [], seen = new Set([name]); let guard = 0; while (out.length < n && guard++ < 200) { const c = rnd(pool); if (!seen.has(c)) { seen.add(c); out.push(c); } } return out; };
  const make = () => {
    const res = Game.residents, kinds = ['wear', 'wear', 'food', 'food', 'furni', ...(res.length >= 4 ? ['who', 'who'] : [])];
    const k = kinds[Math.floor(ctx.rnd() * kinds.length)];
    if (k === 'who') { const r = rnd(res); return { k, name: r.name, wrong: others(res.map((x) => x.name), r.name, 3), draw: () => renderPortrait(r, 220, { view: 'full', headOnly: false, target: cv }) }; }
    if (k === 'food') { const f = rnd(FOODS); return { k, name: f.n, wrong: others(FOODS.map((x) => x.n), f.n, 3), draw: () => drawFood(f.id, 220, cv) }; }
    if (k === 'furni') { const f = rnd(FURNI); const same = FURNI.filter((x) => x.slot === f.slot).map((x) => x.n); return { k, name: f.n, wrong: others(new Set(same).size >= 4 ? same : FURNI.map((x) => x.n), f.n, 3), draw: () => drawFurni([f.id, 0], 220, cv) }; }
    const it = rnd(SHAPELY), same = ITEMS.filter((x) => x.cat === it.cat).map((x) => x.n);
    return { k, name: it.n, wrong: others(new Set(same).size >= 4 ? same : ITEMS.map((x) => x.n), it.n, 3), draw: () => renderItemThumb(wornOf([it.id, 0, 0]), 220, { frame: ITEM[it.id].fr, target: cv }) };
  };
  const ask = () => {
    if (!on) return;
    qi++;
    if (qi >= TOTAL) { ctx.end(); return; }
    q = make(); answered = false; tleft = SECS;
    cv.classList.add('dark'); cv.classList.remove('pop');
    q.draw();
    kind.textContent = KIND_NAME[q.k]; ctx.note(`${qi + 1} / ${TOTAL} もん`);
    answers.textContent = '';
    const opts = [q.name, ...q.wrong]; for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(ctx.rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    for (const name of opts) {
      const b = h('button', { class: 'sbtn', type: 'button', dataset: { sfx: 'none' } }, name);
      b.addEventListener('click', () => answer(name, b));
      answers.appendChild(b);
    }
    ctx.sfx('pop');
  };
  const answer = (name, b) => {
    if (!on || answered) return;
    answered = true;
    cv.classList.remove('dark'); cv.classList.add('pop');
    for (const k of answers.children) { k.disabled = true; if (k.textContent === q.name) k.classList.add('ok'); }
    const a = cv.getBoundingClientRect(), s = ctx.el.getBoundingClientRect(), pt = { x: a.left - s.left + a.width / 2, y: a.top - s.top + a.height * 0.25 };
    if (name === q.name) { right++; const pts = 100 + Math.ceil(tleft) * 10; ctx.sfx(tleft > 4.5 ? 'great' : 'hit'); ctx.add(pts, pt, tleft > 4.5 ? `はやい！ +${pts}` : null); }
    else { if (b) b.classList.add('ng'); ctx.sfx('miss'); ctx.pop(name ? 'ざんねん…' : 'じかんぎれ…', pt, 'bad'); }
    ctx.after(1250, ask);
  };
  return {
    async prepare() { ctx.el.appendChild(root); fit(); window.addEventListener('resize', fit); kind.textContent = KIND_NAME.wear; ctx.note(`ぜんぶで ${TOTAL}もん`); },
    start() {
      on = true; ask();
      ctx.frame((dt) => { if (answered) return; tleft -= dt; bar.style.width = Math.max(0, tleft / SECS) * 100 + '%'; if (tleft <= 0) answer('', null); });
    },
    stop() { on = false; },
    dispose() { window.removeEventListener('resize', fit); },
    debug: () => ({ q: q && q.name, answered, right, tap: (ok) => { const b = [...answers.children].find((k) => (k.textContent === q.name) === ok); if (b) answer(b.textContent, b); } }),
  };
}
