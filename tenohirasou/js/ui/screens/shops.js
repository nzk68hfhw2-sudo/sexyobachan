// The shopping street: a hub, the grocer and the interior shop. (Clothes and hats live in wardrobe.js.)
import { h, btn, toast, dialog, confetti } from '../dom.js';
import { icon } from '../icons.js';
import { registerScreen, go } from '../router.js';
import { Stage } from '../../gfx/stage.js';
import { Game } from '../../core/state.js';
import { sfx } from '../../audio/sfx.js';
import { FOODS, FOOD_BY_ID } from '../../data/foods.js';
import { dayKey, ITEM } from '../../model/wardrobe.js';
import { FOOD_CAT, foodPrice, furniPrice, furniName, furniReaction, interiorStats, ownsFurni, ownsSurf, FURNI_BY_ID, FSLOT_BY_ID, SURF_BY_ID, MOOD_BY_ID, fcolorName } from '../../model/home.js';
import { FRARE } from '../../data/interior.js';
import { itemThumb, foodThumb, furniThumb, surfThumb, drawBig } from '../thumbs.js';
import { faceDot, yen, UNIT } from '../lifeui.js';
import { moneyChip, navBar } from './wardrobe.js';

function untilMidnight() {
  const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const m = Math.max(1, Math.ceil((next - now) / 60000));
  return m >= 60 ? `あと ${Math.floor(m / 60)}時間${m % 60 ? ` ${m % 60}分` : ''}` : `あと ${m}分`;
}
const price = (n, was = 0) => h('span', { class: 'pr' }, h('span', { class: 'coin', html: icon('coin', 14) }), was ? h('s', null, yen(was)) : null, yen(n));
const backTo = (params) => () => go(params.from === 'island' ? 'island' : params.from === 'room' && params.id ? 'room' : 'shops', params.from === 'room' ? { id: params.id } : {});
function dayWatch(id, params, left) {
  const day = dayKey();
  const t = setInterval(() => { if (dayKey() !== day) { clearInterval(t); toast('日付がかわって、しなぞろえが新しくなりました'); go(id, params, { instant: true }); return; } left.textContent = untilMidnight(); }, 20000);
  return t;
}
async function pickResident(title, note) {
  const list = Game.residents;
  if (!list.length) { toast('まだ住人がいません'); return null; }
  if (list.length === 1) return list[0].id;
  const body = h('div', { class: 'pickres' });
  return dialog({ title, bottom: true, body, buttons: [{ label: 'やめる', cls: 'paper', value: null }], onOpen(close) {
    for (const r of list) { const k = note ? note(r) : null; const b = h('button', { class: 'whochip big tap' + (k ? ' fav' : ''), type: 'button', dataset: { sfx: 'select' } }, faceDot(r, 44), h('span', null, r.name), k ? h('em', null, k) : null); b.addEventListener('click', () => close(r.id)); body.appendChild(b); }
  } });
}

// ------------------------------------------------------------------ hub
registerScreen('shops', {
  cls: 'solid',
  mount(el) {
    Stage.setView(null);
    const shop = Game.shopToday(), gro = Game.groceryToday(), inter = Game.interiorToday();
    Game.state.shop.seen = true; Game.save();
    const money = moneyChip();
    const now = new Date();
    const top = h('div', { class: 'topbar' }, h('div', { class: 'tbadge', html: icon('shop', 24) }), h('div', { class: 'ttl' }, 'おみせ', h('small', null, `${now.getMonth() + 1}月${now.getDate()}日のしなぞろえ`)), money);
    const body = h('div', { class: 'hub-body' });
    body.appendChild(h('div', { class: 'shopnote' }, h('span', { html: icon('clock', 16) }), 'いれかえまで ', h('b', null, untilMidnight())));
    const card = (ic, name, tag, thumbs, fn, i) => {
      const c = h('button', { class: 'shopcard tap', type: 'button', dataset: { sfx: 'select' }, style: { animationDelay: i * 0.06 + 's' } },
        h('span', { class: 'sbadge', html: icon(ic, 26) }), h('span', { class: 'st' }, h('b', null, name), h('small', null, tag)), h('span', { class: 'peek' }, ...thumbs));
      c.addEventListener('click', fn);
      body.appendChild(c);
    };
    card('hanger', '服屋 いとへん', `服 ${shop.sections.clothes.length}・季節限定 ${shop.sections.season.length}・レア ${shop.sections.rare.length}`, shop.sections.clothes.slice(0, 3).map((p) => itemThumb(p)), () => go('shop', { kind: 'boutique' }), 0);
    card('star', '帽子屋 つばひろ', `ぼうし ${shop.sections.hats.length}・こもの ${shop.sections.goods.length}`, [...shop.sections.hats.slice(0, 2), ...shop.sections.goods.slice(0, 1)].map((p) => itemThumb(p)), () => go('shop', { kind: 'hatter' }), 1);
    card('food', '食料品店 まんぷく堂', `たべもの ${gro.list.length + gro.staples.length}・とくばい 1`, [gro.deal, ...gro.list.filter((f) => f !== gro.deal).slice(0, 2)].map((f) => foodThumb(f)), () => go('grocer'), 2);
    card('sofa', 'インテリア屋 ねどこ', `家具 ${inter.furni.length}・かべ紙とゆか ${inter.surf.length}`, inter.furni.slice(0, 3).map((p) => furniThumb(p)), () => go('ishop'), 3);
    body.appendChild(h('p', { class: 'note center' }, 'しなぞろえは 毎日 0時に入れかわります。\nしまの たてものを タップしても 入れます。'));
    el.append(top, body, navBar('shops'));
    return {};
  },
});

// ------------------------------------------------------------------ grocer
function foodSheet(id, cost, was, onChange) {
  const f = FOOD_BY_ID[id];
  const canvas = h('canvas', { class: 'bigthumb wait', width: 300, height: 300 });
  const fans = Game.residents.filter((r) => r.like === id), wants = Game.residents.filter((r) => r.life && r.life.req && r.life.req.type === 'crave' && r.life.req.food === id);
  const state = h('div', { class: 'buyline' }), have = h('div', { class: 'haveline' });
  const body = h('div', { class: 'sheet compact' }, canvas,
    h('div', { class: 'tags' }, h('span', { class: 'tg cat' }, FOOD_CAT[f.cat].n), h('span', { class: 'tg' }, `おなか +${FOOD_CAT[f.cat].fill}`)),
    wants.length ? h('div', { class: 'fans want' }, h('span', null, '食べたがっている'), ...wants.slice(0, 6).map((r) => faceDot(r, 34))) : null,
    fans.length ? h('div', { class: 'fans' }, h('span', null, 'だいこうぶつ'), ...fans.slice(0, 6).map((r) => faceDot(r, 34))) : null, state, have);
  return dialog({
    title: f.n, bottom: true, body, buttons: [],
    onOpen(close) {
      drawBig(canvas, 'food', id);
      const foot = h('div', { class: 'btns' });
      body.appendChild(foot);
      const buy = (n) => {
        const res = Game.buyFood(id, cost, n);
        if (res !== 'ok') { sfx('error'); state.classList.remove('nope'); state.getBoundingClientRect(); state.classList.add('nope'); if (res === 'full') toast('これ以上は れいぞうこに入りません'); return; }
        sfx('coins'); canvas.classList.remove('got'); canvas.getBoundingClientRect(); canvas.classList.add('got');
        toast(`${f.n} を ${n}こ 買いました`);
        onChange(); render();
      };
      const render = () => {
        state.textContent = ''; foot.textContent = '';
        state.append(h('span', null, '1こ'), price(cost, was));
        if (Game.money < cost) state.append(h('em', null, `あと ${yen(cost - Game.money)} ${UNIT} たりません`));
        have.textContent = `れいぞうこに ${Game.pantry[id] || 0}こ`;
        foot.append(btn('とじる', { cls: 'paper', sound: 'back', onclick: () => close(null) }),
          btn('1こ', { cls: Game.money < cost ? 'off' : '', ic: 'bag', sound: 'none', onclick: () => buy(1) }),
          btn('3こ', { cls: Game.money < cost * 3 ? 'off' : 'mustard', ic: 'bag', sound: 'none', onclick: () => buy(3) }));
      };
      render();
    },
  });
}

registerScreen('grocer', {
  cls: 'solid',
  mount(el, params) {
    Stage.setView(null);
    const gro = Game.groceryToday();
    const money = moneyChip();
    const left = h('b', null, untilMidnight());
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: backTo(params) }), h('div', { class: 'ttl' }, '食料品店 まんぷく堂', h('small', null, 'たべものは れいぞうこに しまわれます')), money);
    const body = h('div', { class: 'hub-body' });
    body.appendChild(h('div', { class: 'shopnote' }, h('span', { html: icon('clock', 16) }), 'いれかえまで ', left));
    const pantry = h('div', { class: 'pantrybar' });
    const drawPantry = () => {
      pantry.textContent = '';
      const ids = Object.keys(Game.pantry).filter((k) => FOOD_BY_ID[k]);
      pantry.appendChild(h('span', { class: 'pl', html: icon('fridge', 20) }));
      if (!ids.length) { pantry.appendChild(h('small', null, 'れいぞうこは からっぽ')); return; }
      for (const k of ids) pantry.appendChild(h('span', { class: 'pitem' }, foodThumb(k), h('i', null, Game.pantry[k])));
    };
    const wanted = new Set(Game.residents.filter((r) => r.life && r.life.req && r.life.req.type === 'crave').map((r) => r.life.req.food));
    const cards = [];
    const refresh = () => { money.refresh(); drawPantry(); for (const c of cards) c.sync(); };
    const section = (name, ids, mini) => {
      body.appendChild(h('div', { class: 'sec' }, name, mini ? h('span', { class: 'mini' }, mini) : null));
      const grid = h('div', { class: 'igrid' });
      ids.forEach((id, i) => {
        const f = FOOD_BY_ID[id], deal = gro.deal === id, cost = foodPrice(id, gro.deal), base = foodPrice(id);
        const cnt = h('span', { class: 'cnt' });
        const card = h('button', { class: 'icard food tap', type: 'button', dataset: { sfx: 'select' }, style: { animationDelay: Math.min(i * 0.03, 0.3) + 's' } },
          foodThumb(id), deal ? h('span', { class: 'sale' }, '30%オフ') : null, wanted.has(id) ? h('span', { class: 'wantmark' }, 'ほしい！') : null, cnt,
          h('span', { class: 'nm' }, f.n), h('span', { class: 'vn' }, FOOD_CAT[f.cat].n), price(cost, deal ? base : 0));
        card.sync = () => { const n = Game.pantry[id] || 0; cnt.textContent = n ? '×' + n : ''; };
        card.sync();
        card.addEventListener('click', () => foodSheet(id, cost, deal ? base : 0, refresh));
        cards.push(card); grid.appendChild(card);
      });
      body.appendChild(grid);
    };
    body.appendChild(pantry);
    section('きょうのたべもの', gro.list, `${gro.list.length}しゅるい`);
    section('いつもある', gro.staples);
    body.appendChild(h('p', { class: 'note center' }, `たべものは ぜんぶで ${FOODS.length}しゅるい。\nなにが ならぶかは 日がわりです。`));
    drawPantry();
    el.append(top, body, navBar('shops'));
    const t = dayWatch('grocer', params, left);
    return { leave() { clearInterval(t); } };
  },
});

// ------------------------------------------------------------------ interior shop
function moodTags(it) { return h('div', { class: 'tags' }, ...(it.slot ? [h('span', { class: 'tg cat' }, FSLOT_BY_ID[it.slot].n)] : [h('span', { class: 'tg cat' }, it.kind === 'wall' ? 'かべ紙' : 'ゆか')]), ...it.moods.map((m) => h('span', { class: 'tg' }, h('i', { style: { background: MOOD_BY_ID[m].c } }), MOOD_BY_ID[m].n)), it.rare > 1 ? h('span', { class: 'tg rare' + (it.rare === 4 ? ' r4' : '') }, FRARE[it.rare]) : null); }
const roomFans = (it) => Game.residents.filter((r) => { const k = furniReaction(r, it.moods, it.rare); return k === 'love' || k === 'like'; });
function decorWith(params) {
  const it = params.pick ? FURNI_BY_ID[params.pick[0]] : SURF_BY_ID[params.surf];
  pickResident('だれのへやに おく？', (r) => (['love', 'like'].includes(furniReaction(r, it.moods, it.rare)) ? 'すきそう' : null)).then((id) => { if (id) go('decor', { id, ...params }); });
}
function furniSheet(kind, ref, cost, onChange) {
  const isF = kind === 'furni', it = isF ? FURNI_BY_ID[ref[0]] : SURF_BY_ID[ref];
  const pic = isF ? h('canvas', { class: 'bigthumb wait', width: 300, height: 300 }) : surfThumb(ref, 'big');
  const fans = roomFans(it), state = h('div', { class: 'buyline' }), foot = h('div', { class: 'btns' });
  const body = h('div', { class: 'sheet' }, pic, isF ? h('div', { class: 'vname' }, fcolorName(it.pal, ref[1])) : null, moodTags(it),
    fans.length ? h('div', { class: 'fans' }, h('span', null, 'すきそう'), ...fans.slice(0, 6).map((r) => faceDot(r, 34))) : null, state, foot);
  const owned = () => (isF ? ownsFurni(Game.interior, ref) : ownsSurf(Game.interior, ref));
  return dialog({
    title: it.n, bottom: true, body, buttons: [],
    onOpen(close) {
      if (isF) drawBig(pic, 'furni', ref);
      const render = () => {
        state.textContent = ''; foot.textContent = '';
        if (owned()) {
          state.append(h('span', { class: 'have', html: icon('check', 18) + '<b>もっています</b>' }));
          foot.append(btn('とじる', { cls: 'paper', sound: 'back', onclick: () => close(null) }), btn('へやにおく', { cls: 'leaf', ic: 'brush', sound: 'select', onclick: () => { close(null); decorWith(isF ? { pick: ref } : { surf: ref }); } }));
          return;
        }
        const poor = Game.money < cost;
        state.append(h('span', null, 'おねだん'), price(cost));
        if (poor) state.append(h('em', null, `あと ${yen(cost - Game.money)} ${UNIT} たりません`));
        foot.append(btn('とじる', { cls: 'paper', sound: 'back', onclick: () => close(null) }), btn('買う', { cls: poor ? 'off' : '', ic: 'bag', sound: 'none', onclick: () => {
          const res = isF ? Game.buyFurni(ref, cost) : Game.buySurf(ref, cost);
          if (res !== 'ok') { sfx('error'); state.classList.remove('nope'); state.getBoundingClientRect(); state.classList.add('nope'); return; }
          if (isF) Game.state.ishop.bought.push(ref.join('.')); else Game.state.ishop.bought.push(ref);
          Game.save();
          sfx('coins'); confetti(body, 26); pic.classList.remove('got'); pic.getBoundingClientRect(); pic.classList.add('got');
          toast(`${it.n} を買いました`);
          onChange(); render();
        } }));
      };
      render();
    },
  });
}

registerScreen('ishop', {
  cls: 'solid',
  mount(el, params) {
    Stage.setView(null);
    const shop = Game.interiorToday();
    const money = moneyChip();
    const left = h('b', null, untilMidnight());
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: backTo(params) }), h('div', { class: 'ttl' }, 'インテリア屋 ねどこ', h('small', null, '家具・かべ紙・ゆか')), money);
    const body = h('div', { class: 'hub-body' });
    const prog = h('b');
    body.appendChild(h('div', { class: 'shopnote' }, h('span', { html: icon('clock', 16) }), 'いれかえまで ', left));
    body.appendChild(h('div', { class: 'shopnote sub' }, h('span', { html: icon('book', 16) }), 'あつめた ', prog));
    const cards = [];
    const refresh = () => { money.refresh(); const s = interiorStats(Game.interior); prog.textContent = `家具 ${s.shapes} / ${s.shapeTotal}・かべ紙とゆか ${s.surf} / ${s.surfTotal}`; for (const c of cards) c.sync(); };
    const grid = (name, mini) => { body.appendChild(h('div', { class: 'sec' }, name, mini ? h('span', { class: 'mini' }, mini) : null)); const g = h('div', { class: 'igrid' }); body.appendChild(g); return g; };
    const g1 = grid('きょうの家具', `${shop.furni.length}てん`);
    shop.furni.forEach((p, i) => {
      const it = FURNI_BY_ID[p[0]], cost = furniPrice(p), stamp = h('span', { class: 'stamp' });
      const card = h('button', { class: 'icard tap' + (it.rare >= 3 ? ' rare' : ''), type: 'button', dataset: { sfx: 'select' }, style: { animationDelay: Math.min(i * 0.03, 0.3) + 's' } },
        furniThumb(p), it.rare > 1 ? h('span', { class: 'stars' }, '★'.repeat(it.rare - 1)) : null, stamp, h('span', { class: 'nm' }, it.n), h('span', { class: 'vn' }, `${FSLOT_BY_ID[it.slot].n}・${fcolorName(it.pal, p[1])}`), price(cost));
      card.sync = () => { const have = ownsFurni(Game.interior, p); card.classList.toggle('have', have); stamp.textContent = have ? (Game.state.ishop.bought.includes(p.join('.')) ? 'かった！' : 'もってる') : ''; };
      card.addEventListener('click', () => furniSheet('furni', p, cost, refresh));
      cards.push(card); g1.appendChild(card);
    });
    const g2 = grid('かべ紙・ゆか', `${shop.surf.length}てん`);
    shop.surf.forEach((id, i) => {
      const s = SURF_BY_ID[id], stamp = h('span', { class: 'stamp' });
      const card = h('button', { class: 'icard tap' + (s.rare >= 3 ? ' rare' : ''), type: 'button', dataset: { sfx: 'select' }, style: { animationDelay: Math.min(i * 0.03, 0.3) + 's' } },
        surfThumb(id), s.rare > 1 ? h('span', { class: 'stars' }, '★'.repeat(s.rare - 1)) : null, stamp, h('span', { class: 'nm' }, s.n), h('span', { class: 'vn' }, s.kind === 'wall' ? 'かべ紙' : 'ゆか'), price(s.price));
      card.sync = () => { const have = ownsSurf(Game.interior, id); card.classList.toggle('have', have); stamp.textContent = have ? (Game.state.ishop.bought.includes(id) ? 'かった！' : 'もってる') : ''; };
      card.addEventListener('click', () => furniSheet('surf', id, s.price, refresh));
      cards.push(card); g2.appendChild(card);
    });
    body.appendChild(h('p', { class: 'note center' }, 'もっている家具の色ちがいは、もようがえ画面から とりよせできます。'));
    refresh();
    el.append(top, body, navBar('shops'));
    const t = dayWatch('ishop', params, left);
    return { leave() { clearInterval(t); } };
  },
});
