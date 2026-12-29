// ずかんの「かぐ」「たべもの」「きろく」ページ（ふく は wardrobe.js）。
import { h, dialog } from './dom.js';
import { icon } from './icons.js';
import { furniThumb, foodThumb, surfThumb } from './thumbs.js';
import { Game } from '../core/state.js';
import { FURNI, FSLOTS, WALLS, FLOORS, MOOD_BY_ID, FOOD_CATS, fcolorCount, fcolorName, ownsFurniShape, ownsSurf, interiorStats } from '../model/home.js';
import { FRARE } from '../data/interior.js';
import { FOODS } from '../data/foods.js';
import { GAMES, MEDAL_NAMES } from '../data/games.js';
import { EVENTS } from '../data/events.js';
import { yen, UNIT } from './lifeui.js';

export const BOOKS = [['wear', 'ふく', 'hanger'], ['furni', 'かぐ', 'sofa'], ['food', 'たべもの', 'food'], ['log', 'きろく', 'star']];
const last = { furni: 'bed', food: 'meal' };
const chip = (label, count, on, fn) => { const b = h('button', { class: 'chip tap' + (on ? ' on' : ''), type: 'button', dataset: { sfx: 'tab' } }, label, count ? h('small', null, count) : null); b.addEventListener('click', fn); if (on) requestAnimationFrame(() => b.scrollIntoView({ inline: 'center', block: 'nearest' })); return b; };
const card = (thumb, name, sub, have, i, fn) => { const c = h('button', { class: 'ccard tap' + (have ? '' : ' no'), type: 'button', dataset: { sfx: have ? 'select' : 'tap' }, style: { animationDelay: Math.min(i * 0.012, 0.25) + 's' } }, thumb, h('span', { class: 'nm' }, name), h('span', { class: 'cnt' }, sub)); c.addEventListener('click', fn); return c; };
const empty = (ic, title, text) => h('div', { class: 'empty small emptybox' }, h('span', { class: 'eic', html: icon(ic, 34) }), h('b', null, title), h('p', null, text));
const mystery = (title, text) => dialog({ title: '？？？', msg: `${title}\n${text}`, buttons: [{ label: 'とじる', cls: 'paper', value: null }] });

// ---- furniture
function furniPage(ui) {
  const own = Game.interior, s = interiorStats(own);
  ui.head(Math.round(((s.shapes + s.surf) / (s.shapeTotal + s.surfTotal)) * 100), (s.shapes + s.surf) / (s.shapeTotal + s.surfTotal), `かぐ ${s.shapes} / ${s.shapeTotal} 種・かべとゆか ${s.surf} / ${s.surfTotal}`, `いろちがい ${yen(s.designs)} / ${yen(s.designTotal)} 通り`);
  const tabs = [...FSLOTS.map((f) => ({ id: f.id, n: f.n, list: FURNI.filter((x) => x.slot === f.id) })), { id: 'surf', n: 'かべ・ゆか', list: null }];
  if (!tabs.some((t) => t.id === last.furni)) last.furni = 'bed';
  for (const t of tabs) {
    const have = t.list ? t.list.filter((x) => ownsFurniShape(own, x.id)).length : s.surf, all = t.list ? t.list.length : s.surfTotal;
    ui.chips.appendChild(chip(t.n, `${have}/${all}`, t.id === last.furni, () => { last.furni = t.id; ui.redraw(true); }));
  }
  const cur = tabs.find((t) => t.id === last.furni);
  if (cur.list) cur.list.forEach((it, i) => {
    const have = ownsFurniShape(own, it.id), cols = have ? own.f[it.id] : [0];
    ui.grid.appendChild(card(furniThumb([it.id, cols[0]], have ? '' : 'sil'), have ? it.n : '？？？', have ? `${cols.length}/${fcolorCount(it.pal)}いろ` : it.rare > 1 ? '★'.repeat(it.rare - 1) : '・', have, i, () => {
      if (!have) return mystery('まだ 手に入れていない かぐです。', 'インテリア屋に ならぶ日を まつか、おねがいの おれいで もらえるかも。');
      dialog({ title: it.n, body: h('div', { class: 'bookinfo' }, furniThumb([it.id, cols[0]], 'big'),
        h('div', { class: 'tags' }, h('span', null, FRARE[it.rare] || 'ふつう'), ...(it.moods || []).map((m) => h('span', null, MOOD_BY_ID[m] ? MOOD_BY_ID[m].n : m))),
        h('p', { class: 'note center' }, `もっている いろ：${cols.map((c) => fcolorName(it.pal, c)).join('・')}`),
        cols.length < fcolorCount(it.pal) ? h('p', { class: 'note center' }, 'ほかの いろは インテリア屋で ちゅうもん できます。') : h('p', { class: 'note center' }, 'ぜんぶの いろが そろいました！')),
        buttons: [{ label: 'とじる', cls: 'paper', value: null }] });
    }));
  });
  else [...WALLS, ...FLOORS].forEach((sf, i) => {
    const have = ownsSurf(own, sf.id);
    ui.grid.appendChild(card(surfThumb(sf.id, have ? '' : 'sil'), have ? sf.n : '？？？', WALLS.includes(sf) ? 'かべ紙' : 'ゆか', have, i, () => { if (!have) mystery('まだ もっていない もようです。', 'インテリア屋の しなぞろえは まいにち かわります。'); }));
  });
}

// ---- food
function foodPage(ui) {
  const eaten = Game.state.eaten, got = FOODS.filter((f) => eaten[f.id]).length, meals = Object.values(eaten).reduce((a, b) => a + b, 0);
  ui.head(Math.round((got / FOODS.length) * 100), got / FOODS.length, `たべさせた たべもの ${got} / ${FOODS.length} 種`, `ごはんの かいすう ${yen(meals)} かい`);
  for (const c of FOOD_CATS) { const l = FOODS.filter((f) => f.cat === c.id); ui.chips.appendChild(chip(c.n, `${l.filter((f) => eaten[f.id]).length}/${l.length}`, c.id === last.food, () => { last.food = c.id; ui.redraw(true); })); }
  if (!got) ui.grid.before(empty('food', 'まだ まっしろ です', '住人に ごはんを あげると、ここに きろく されます。'));
  FOODS.filter((f) => f.cat === last.food).forEach((f, i) => {
    const n = eaten[f.id] || 0;
    ui.grid.appendChild(card(foodThumb(f.id, n ? '' : 'sil'), n ? f.n : '？？？', n ? `${n}かい` : '・', !!n, i, () => {
      if (!n) return mystery('まだ だれも たべていません。', '食料品店で 見つけたら、だれかに あげてみよう。');
      const fans = Game.residents.filter((r) => r.like === f.id), anti = Game.residents.filter((r) => r.dislike === f.id);
      dialog({ title: f.n, body: h('div', { class: 'bookinfo' }, foodThumb(f.id, 'big'),
        h('p', { class: 'note center' }, `これまでに ${n}かい たべました。`),
        fans.length ? h('p', { class: 'note center' }, `だいすき：${fans.map((r) => r.name).join('・')}`) : null,
        anti.length ? h('p', { class: 'note center' }, `にがて：${anti.map((r) => r.name).join('・')}`) : null),
        buttons: [{ label: 'とじる', cls: 'paper', value: null }] });
    }));
  });
}

// ---- records: medals, the stamp book, numbers
function logPage(ui) {
  const st = Game.state, g = st.games, medals = Game.medalCount(), kinds = EVENTS.filter((e) => st.stamps[e.id]).length;
  const all = GAMES.length * 3 + EVENTS.length;
  ui.head(Math.round(((medals + kinds) / all) * 100), (medals + kinds) / all, `メダル ${medals} / ${GAMES.length * 3}`, `イベントスタンプ ${kinds} / ${EVENTS.length} しゅるい`);
  ui.grid.classList.add('logpage');
  const sec = (t) => h('div', { class: 'sec' }, t);
  const days = Math.max(1, Math.floor((Date.now() - (st.created || Date.now())) / 864e5) + 1);
  const rows = [['管理人に なって', `${yen(days)}日め`], ['住人', `${st.residents.length}人`], ['かなえた おねがい', `${yen(st.stats.solved)}かい`], ['あげた ごはん', `${yen(st.stats.fed)}かい`],
    ['かった ふく', `${yen(st.stats.bought)}てん`], ['かった かぐ', `${yen(st.stats.furni)}てん`], ['つかった おかね', `${yen(st.stats.spent)}${UNIT}`], ['とった しゃしん', `${yen(st.stats.photos)}まい`],
    ['見まもった おしゃべり', `${yen(st.stats.chats)}かい`], ['あそびばで あそんだ', `${yen(Object.values(g.plays).reduce((a, b) => a + b, 0))}かい`]];
  ui.grid.append(sec('あそびばの メダル'),
    h('div', { class: 'medalbook' }, ...GAMES.map((d) => { const m = g.medal[d.id] || 0; return h('div', { class: 'mrow' }, h('span', { class: 'mic', style: { background: d.col }, html: icon(d.ic, 18) }), h('b', null, d.n),
      h('span', { class: 'mm' }, ...[1, 2, 3].map((t) => h('span', { class: 'medal ' + (m >= t ? ['', 'bronze', 'silver', 'gold'][t] : 'none'), 'aria-label': m >= t ? MEDAL_NAMES[t] + 'メダル' : 'まだ', html: icon('star', 13), style: { width: '22px', height: '22px' } }))),
      h('small', null, g.best[d.id] ? `ベスト ${yen(g.best[d.id])}` : 'まだ')); })),
    sec('イベントの スタンプちょう'),
    h('div', { class: 'stampbook' }, ...EVENTS.map((e) => { const n = st.stamps[e.id] || 0; return h('div', { class: 'stamp' + (n ? ' on' : ''), title: n ? e.n : '？？？' }, h('span', { html: icon(n ? e.ic : 'flag', 20) }), h('b', null, n ? e.n : '？？？'), n > 1 ? h('em', null, '×' + n) : null); }),
      h('div', { class: 'stamp' + (st.stamps.bday ? ' on' : '') }, h('span', { html: icon('cake', 20) }), h('b', null, 'たんじょうび会'), st.stamps.bday > 1 ? h('em', null, '×' + st.stamps.bday) : null)),
    sec('これまでの あしあと'),
    h('div', { class: 'card stack' }, ...rows.map(([k, v]) => h('div', { class: 'kv' }, h('span', null, k), h('span', null, v)))));
}
export const BOOK_PAGES = { furni: furniPage, food: foodPage, log: logPage };
