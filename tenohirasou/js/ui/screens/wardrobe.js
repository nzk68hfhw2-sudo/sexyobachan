// Shop, catalogue and dress-up.
import { h, btn, toast, dialog, confirmDialog, confetti } from '../dom.js';
import { icon } from '../icons.js';
import { registerScreen, go } from '../router.js';
import { BOOKS, BOOK_PAGES } from '../book.js';
import { rewardDialog } from '../lifeui.js';
import { pickFrom } from '../../model/life.js';
import { THANKS } from '../../data/requests.js';
import { itemThumb, setThumb, drawItem } from '../thumbs.js';
import { Stage } from '../../gfx/stage.js';
import { Studio, renderPortrait } from '../../gfx/studio.js';
import { Game } from '../../core/state.js';
import { speak, stopVoice } from '../../audio/voice.js';
import { sfx } from '../../audio/sfx.js';
import { colorsOf } from '../../data/wear/palettes.js';
import { SEASONS, RARITY } from '../../data/wear/styles.js';
import {
  ITEM, ITEMS, CATS, CAT_BY_ID, STYLE_BY_ID, PATTERNS, SHOP_SECTIONS, REACTION, SAVED_OUTFITS,
  itemsOf, variantCount, variantName, priceOf, owns, ownsShape, ownedPicks, catalogStats, dayKey,
  tasteOf, reactionTo, reactionLine, wear, takeOff, isWearing, normalizeOutfit, colorName,
} from '../../model/wardrobe.js';

export const UNIT = 'コロ';
export const yen = (n) => n.toLocaleString('ja-JP');
const clone = (o) => JSON.parse(JSON.stringify(o));

// ------------------------------------------------------------------ shared bits
export function moneyChip() {
  const num = h('b', null, yen(Game.money));
  const el = h('div', { class: 'money', 'aria-label': `所持金 ${yen(Game.money)} ${UNIT}` }, h('span', { class: 'coin', html: icon('coin', 18) }), num, h('small', null, UNIT));
  let shown = Game.money, raf = 0;
  const onGuide = () => { if (el.isConnected) el.refresh(); else window.removeEventListener('guide:step', onGuide); };
  window.addEventListener('guide:step', onGuide);
  el.refresh = () => {
    const to = Game.money, from = shown, t0 = performance.now();
    cancelAnimationFrame(raf);
    if (from !== to) { el.classList.remove('bump'); el.getBoundingClientRect(); el.classList.add('bump'); }
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 450);
      shown = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      num.textContent = yen(shown);
      if (k < 1 && el.isConnected) raf = requestAnimationFrame(step); else { shown = to; num.textContent = yen(to); }
    };
    raf = requestAnimationFrame(step);
  };
  return el;
}

export function navBar(active) {
  const fresh = Game.state.shop.day !== dayKey() || !Game.state.shop.seen;
  const asks = Game.residents.some((r) => r.life && r.life.req);
  const item = (id, label, ic, dot, what) => {
    const b = h('button', { class: 'navi tap' + (active === id ? ' on' : ''), type: 'button', dataset: { sfx: 'tab' }, 'aria-current': active === id ? 'page' : null },
      h('span', { class: 'bub', html: icon(ic, 24) }), h('span', null, label), dot ? h('i', { class: 'dot', 'aria-label': what }) : null);
    b.addEventListener('click', () => { if (active !== id) go(id); });
    return b;
  };
  return h('nav', { class: 'navbar' }, item('island', 'しま', 'island'), item('roster', 'アパート', 'door', asks && active !== 'roster', 'おねがいあり'),
    item('shops', 'おみせ', 'shop', fresh && active !== 'shops', 'あたらしい品'), item('games', 'あそび', 'dice'), item('catalog', 'ずかん', 'book'));
}

function price(n, { was = 0 } = {}) {
  return h('span', { class: 'pr' }, h('span', { class: 'coin', html: icon('coin', 14) }), was ? h('s', null, yen(was)) : null, yen(n));
}

function tagRow(it) {
  const row = h('div', { class: 'tags' });
  row.appendChild(h('span', { class: 'tg cat' }, CAT_BY_ID[it.cat].n));
  for (const s of it.tags) row.appendChild(h('span', { class: 'tg' }, h('i', { style: { background: STYLE_BY_ID[s].c } }), STYLE_BY_ID[s].n));
  if (it.season) row.appendChild(h('span', { class: 'tg sea' }, `${SEASONS[it.season]}${it.lim ? '限定' : 'むき'}`));
  if (it.rare > 1) row.appendChild(h('span', { class: 'tg rare r' + it.rare }, `${RARITY[it.rare].mark} ${RARITY[it.rare].n}`));
  return row;
}

// residents whose favourite styles match this item
function fansOf(it) {
  return Game.residents.filter((r) => it.tags.some((s) => tasteOf(r).fav.includes(s)));
}
function faceDot(r, size = 44) {
  const c = h('canvas', { width: size * 2, height: size * 2, class: 'facedot', title: r.name });
  Stage.queue(() => { if (c.isConnected) renderPortrait(r, size * 2, { view: 'card', target: c, expression: 'smile' }); });
  return c;
}

// Who should wear it? Resolves to a resident id or null.
function pickResident(title, it) {
  const list = Game.residents;
  return new Promise((resolve) => {
    const grid = h('div', { class: 'whogrid' });
    dialog({
      title, bottom: true, buttons: [{ label: 'やめる', cls: 'paper', value: null }],
      body: grid,
      onOpen(close) {
        for (const r of list) {
          const likes = it && it.tags.some((s) => tasteOf(r).fav.includes(s));
          const b = h('button', { class: 'who tap', type: 'button', dataset: { sfx: 'select' } }, faceDot(r, 60), h('span', null, r.name), likes ? h('i', { class: 'like', html: icon('heart', 14) }) : null);
          b.addEventListener('click', () => close(r.id));
          grid.appendChild(b);
        }
      },
    }).then(resolve);
  });
}

async function dressWith(pick) {
  const it = ITEM[pick[0]];
  if (!Game.residents.length) { toast('まだ住人がいません。アパートから住人を作りましょう'); return; }
  const id = Game.residents.length === 1 ? Game.residents[0].id : await pickResident('だれに着せる？', it);
  if (id) go('dressup', { id, wear: pick, from: 'shop' });
}

// ------------------------------------------------------------------ shop
function untilMidnight() {
  const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const m = Math.max(1, Math.ceil((next - now) / 60000));
  return m >= 60 ? `あと ${Math.floor(m / 60)}時間${m % 60 ? ` ${m % 60}分` : ''}` : `あと ${m}分`;
}

// The sheet for one design on sale. opts: cost, was (price before the sale), shelf (bought from today's shelves), onChange
function buySheet(pick, opts) {
  const it = ITEM[pick[0]];
  const canvas = h('canvas', { class: 'bigthumb wait', width: 300, height: 300 });
  const fans = fansOf(it);
  const foot = h('div', { class: 'btns' });
  const state = h('div', { class: 'buyline' });
  const body = h('div', { class: 'sheet' }, canvas,
    h('div', { class: 'vname' }, variantName(pick)), tagRow(it),
    fans.length ? h('div', { class: 'fans' }, h('span', null, 'すきそう'), ...fans.slice(0, 6).map((r) => faceDot(r, 34))) : null,
    state, foot);
  return dialog({
    title: it.n, bottom: true, buttons: [], body,
    onOpen(close) {
      drawItem(canvas, pick);
      const render = () => {
        foot.textContent = ''; state.textContent = '';
        if (Game.owns(pick)) {
          state.append(h('span', { class: 'have', html: icon('check', 18) + '<b>もっています</b>' }));
          foot.append(btn('とじる', { cls: 'paper', sound: 'back', onclick: () => close(null) }),
            btn('着せにいく', { cls: 'leaf', ic: 'hanger', sound: 'select', onclick: () => { close(null); dressWith(pick); } }));
          return;
        }
        const poor = Game.money < opts.cost;
        state.append(h('span', null, 'おねだん'), price(opts.cost, { was: opts.was }));
        if (poor) state.append(h('em', null, `あと ${yen(opts.cost - Game.money)} ${UNIT} たりません`));
        foot.append(btn('とじる', { cls: 'paper', sound: 'back', onclick: () => close(null) }),
          btn(opts.order ? 'とりよせる' : '買う', { cls: poor ? 'off' : '', ic: opts.order ? 'truck' : 'bag', sound: 'none', onclick: () => {
            const res = Game.buy(pick, opts.cost, !!opts.shelf);
            if (res === 'poor') { sfx('error'); state.classList.remove('nope'); state.getBoundingClientRect(); state.classList.add('nope'); return; }
            sfx('coins');
            confetti(body, 26);
            canvas.classList.remove('got'); canvas.getBoundingClientRect(); canvas.classList.add('got');
            toast(`${it.n} を${opts.order ? 'とりよせました' : '買いました'}`);
            if (opts.onChange) opts.onChange();
            render();
          } }));
      };
      render();
    },
  });
}

registerScreen('shop', {
  cls: 'solid',
  mount(el, params) {
    Stage.setView(null);
    const kind = params.kind === 'hatter' ? 'hatter' : 'boutique';
    const mine = kind === 'hatter' ? ['hats', 'goods'] : ['clothes', 'season', 'rare'];
    const shop = Game.shopToday();
    Game.state.shop.seen = true; Game.save();
    const money = moneyChip();
    const now = new Date();
    const left = h('b', null, untilMidnight());
    const top = h('div', { class: 'topbar' },
      btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: () => go(params.from === 'island' ? 'island' : 'shops') }),
      h('div', { class: 'ttl' }, kind === 'hatter' ? '帽子屋 つばひろ' : '服屋 いとへん', h('small', null, `${now.getMonth() + 1}月${now.getDate()}日のしなぞろえ`)), money);
    const body = h('div', { class: 'hub-body' });
    body.appendChild(h('div', { class: 'shopnote' }, h('span', { html: icon('clock', 16) }), 'いれかえまで ', left, h('i', null, `きせつ：${SEASONS[shop.season]}`)));
    const cards = [];
    const refresh = () => { money.refresh(); for (const c of cards) c.sync(); };
    SHOP_SECTIONS.forEach((sec) => {
      const list = mine.includes(sec.id) ? shop.sections[sec.id] || [] : [];
      if (!list.length) return;
      const name = sec.id === 'season' ? `${SEASONS[shop.season]}の限定` : sec.n;
      body.appendChild(h('div', { class: 'sec' + (sec.id === 'rare' ? ' gold' : '') }, name, sec.id === 'rare' ? h('span', { class: 'mini' }, 'めったに出ない') : sec.id === 'season' ? h('span', { class: 'mini' }, 'いまだけ') : null));
      const grid = h('div', { class: 'igrid' });
      list.forEach((pick, i) => {
        const it = ITEM[pick[0]];
        const base = priceOf(pick), sale = shop.sale === pick.join('.');
        const cost = sale ? priceOf(pick, { sale: 0.3 }) : base;
        const stamp = h('span', { class: 'stamp' });
        const card = h('button', { class: 'icard tap' + (it.rare >= 3 ? ' rare' : ''), type: 'button', dataset: { sfx: 'select' }, style: { animationDelay: Math.min(i * 0.03, 0.3) + 's' } },
          itemThumb(pick), sale ? h('span', { class: 'sale' }, '30%オフ') : null, it.rare > 1 ? h('span', { class: 'stars' }, RARITY[it.rare].mark) : null, stamp,
          h('span', { class: 'nm' }, it.n), h('span', { class: 'vn' }, variantName(pick)), price(cost, { was: sale ? base : 0 }));
        card.sync = () => {
          const have = Game.owns(pick);
          card.classList.toggle('have', have);
          stamp.textContent = have ? (shop.bought.includes(pick.join('.')) || Game.state.shop.bought.includes(pick.join('.')) ? 'かった！' : 'もってる') : '';
        };
        card.sync();
        card.addEventListener('click', () => buySheet(pick, { cost, was: sale ? base : 0, shelf: true, onChange: refresh }));
        cards.push(card);
        grid.appendChild(card);
      });
      body.appendChild(grid);
    });
    body.appendChild(h('p', { class: 'note center' }, 'しなぞろえは 毎日 0時に入れかわります。\nもっている形の色ちがい・柄ちがいは「ずかん」から取りよせできます。'));
    el.append(top, body, navBar('shops'));
    const day = dayKey();
    const t = setInterval(() => {
      if (dayKey() !== day) { clearInterval(t); toast('日付がかわって、しなぞろえが新しくなりました'); go('shop', { kind, from: params.from }, { instant: true }); return; }
      left.textContent = untilMidnight();
    }, 20000);
    return { leave() { clearInterval(t); } };
  },
});

// ------------------------------------------------------------------ catalogue
// Sheet for a shape that is already owned: pick any colour and pattern, order the ones you lack.
function variantSheet(it, onChange) {
  const have = ownedPicks(Game.own, it.id);
  let cur = have[0].slice();
  const canvas = h('canvas', { class: 'bigthumb wait', width: 300, height: 300 });
  const vname = h('div', { class: 'vname' });
  const count = h('div', { class: 'vcount' });
  const colors = h('div', { class: 'swrow' });
  const pats = h('div', { class: 'patrow' });
  const state = h('div', { class: 'buyline' });
  const foot = h('div', { class: 'btns' });
  const body = h('div', { class: 'sheet compact' }, canvas, vname, tagRow(it), count,
    h('div', { class: 'lbl' }, 'いろ'), colors, h('div', { class: 'lbl' }, 'がら'), pats, state, foot);
  return dialog({
    title: it.n, bottom: true, buttons: [], body,
    onOpen(close) {
      const render = (redraw) => {
        const list = Game.own[it.id] || [];
        if (redraw) { canvas.classList.add('wait'); drawItem(canvas, cur); }
        vname.textContent = variantName(cur);
        count.textContent = `もっているデザイン ${list.length} / ${variantCount(it)}`;
        colors.textContent = '';
        for (let c = 0; c < it.colors; c++) {
          const cols = colorsOf(it.pal, c);
          const any = list.some((v) => (v >> 4) === c);
          const b = h('button', { class: 'sw tap' + (c === cur[1] ? ' on' : '') + (any ? ' has' : ''), type: 'button', 'aria-label': colorName(it.pal, c), dataset: { sfx: 'tick' },
            style: { background: `linear-gradient(135deg, ${cols[0]} 0 58%, ${cols[1]} 58% 100%)` } });
          b.addEventListener('click', () => { cur[1] = c; render(true); });
          colors.appendChild(b);
        }
        pats.textContent = '';
        PATTERNS.forEach((n, p) => {
          const b = h('button', { class: 'chip tap' + (p === cur[2] ? ' on' : '') + (owns(Game.own, [it.id, cur[1], p]) ? ' has' : ''), type: 'button', dataset: { sfx: 'tick' } }, n);
          b.addEventListener('click', () => { cur[2] = p; render(true); });
          pats.appendChild(b);
        });
        state.textContent = ''; foot.textContent = '';
        const close2 = btn('とじる', { cls: 'paper', sound: 'back', onclick: () => close(null) });
        if (Game.owns(cur)) {
          state.append(h('span', { class: 'have', html: icon('check', 18) + '<b>もっています</b>' }));
          foot.append(close2, btn('着せにいく', { cls: 'leaf', ic: 'hanger', sound: 'select', onclick: () => { close(null); dressWith(cur.slice()); } }));
        } else {
          const cost = priceOf(cur, { order: true }), poor = Game.money < cost;
          state.append(h('span', null, 'とりよせ'), price(cost));
          if (poor) state.append(h('em', null, `あと ${yen(cost - Game.money)} ${UNIT} たりません`));
          foot.append(close2, btn('とりよせる', { cls: poor ? 'off' : '', ic: 'truck', sound: 'none', onclick: () => {
            const res = Game.buy(cur.slice(), cost, false);
            if (res === 'poor') { sfx('error'); state.classList.remove('nope'); state.getBoundingClientRect(); state.classList.add('nope'); return; }
            sfx('coins'); confetti(body, 22);
            canvas.classList.remove('got'); canvas.getBoundingClientRect(); canvas.classList.add('got');
            toast(`${it.n}（${variantName(cur)}）がとどきました`);
            if (onChange) onChange();
            render(false);
          } }));
        }
      };
      render(true);
    },
  });
}

function mysterySheet(it) {
  const img = itemThumb([it.id, 0, 0], 'sil big');
  const where = it.rare >= 4 ? 'ショップの「レアわく」に、ごくまれにならびます。'
    : it.lim ? `${SEASONS[it.season]}のあいだだけ、ショップの「限定」にならびます。`
      : it.rare === 3 ? 'ショップの「レアわく」にならぶことがあります。'
        : it.season ? `${SEASONS[it.season]}のショップで見つかりやすいようです。` : 'ショップに ならぶ日を まちましょう。';
  return dialog({
    title: '？？？', bottom: true,
    body: h('div', { class: 'sheet' }, img, h('div', { class: 'tags' }, h('span', { class: 'tg cat' }, CAT_BY_ID[it.cat].n), it.rare > 1 ? h('span', { class: 'tg rare r' + it.rare }, `${RARITY[it.rare].mark} ${RARITY[it.rare].n}`) : null),
      h('p', { class: 'note center' }, `まだ手に入れていない形です。\n${where}`)),
    buttons: [{ label: 'とじる', cls: 'paper', value: null }, { label: 'ショップへ', cls: 'leaf', ic: 'bag', value: 'shop' }],
  }).then((v) => { if (v === 'shop') go('shops'); });
}

let lastCat = 'top';
let lastBook = 'wear';
registerScreen('catalog', {
  cls: 'solid',
  mount(el, params) {
    Stage.setView(null);
    let cat = params.cat || lastCat;
    if (params.book) lastBook = params.book;
    const money = moneyChip();
    const top = h('div', { class: 'topbar' }, h('div', { class: 'tbadge', html: icon('book', 24) }), h('div', { class: 'ttl' }, 'ずかん', h('small', null, 'あつめたものと これまでのきろく')), money);
    const books = h('div', { class: 'booktabs' });
    const pct = h('b'), bar = h('i'), line1 = h('span'), line2 = h('span');
    const prog = h('div', { class: 'prog' }, h('div', { class: 'ring' }, pct, h('small', null, 'コンプ')), h('div', { class: 'pinfo' }, line1, h('div', { class: 'pbar' }, bar), line2));
    const chips = h('div', { class: 'chips' });
    const grid = h('div', { class: 'cgrid' });
    const body = h('div', { class: 'hub-body' }, prog, grid);
    const total = ITEMS.reduce((a, it) => a + variantCount(it), 0);
    const stats = () => {
      const s = catalogStats(Game.own);
      pct.textContent = s.pct + '%';
      bar.style.width = Math.max(2, (s.shapes / s.total) * 100) + '%';
      line1.textContent = `かたち ${s.shapes} / ${s.total} 種`;
      line2.textContent = `デザイン ${yen(s.designs)} / ${yen(total)} 通り`;
      return s;
    };
    const head = (p, frac, a, b2) => { pct.textContent = p + '%'; bar.style.width = Math.max(2, frac * 100) + '%'; line1.textContent = a; line2.textContent = b2; };
    const draw = (top0) => {
      books.textContent = '';
      for (const [id, label, ic] of BOOKS) { const b = h('button', { class: 'booktab tap' + (id === lastBook ? ' on' : ''), type: 'button', dataset: { sfx: 'tab' }, 'aria-pressed': id === lastBook ? 'true' : 'false' }, h('span', { html: icon(ic, 18) }), label); b.addEventListener('click', () => { if (lastBook === id) return; lastBook = id; draw(true); }); books.appendChild(b); }
      if (top0) body.scrollTop = 0;
      body.querySelectorAll('.emptybox').forEach((n) => n.remove());
      grid.className = 'cgrid';
      chips.style.display = lastBook === 'log' ? 'none' : '';
      if (lastBook !== 'wear') { chips.textContent = ''; grid.textContent = ''; BOOK_PAGES[lastBook]({ chips, grid, head, redraw: draw }); return; }
      const s = stats();
      chips.textContent = '';
      for (const c of CATS) {
        const b = h('button', { class: 'chip tap' + (c.id === cat ? ' on' : ''), type: 'button', dataset: { sfx: 'tab' } }, c.n, h('small', null, `${s.by[c.id].have}/${s.by[c.id].all}`));
        b.addEventListener('click', () => { cat = lastCat = c.id; draw(); body.scrollTop = 0; });
        chips.appendChild(b);
        if (c.id === cat) requestAnimationFrame(() => b.scrollIntoView({ inline: 'center', block: 'nearest' }));
      }
      grid.textContent = '';
      itemsOf(cat).forEach((it, i) => {
        const have = ownsShape(Game.own, it.id);
        const n = have ? Game.own[it.id].length : 0;
        const first = have ? ownedPicks(Game.own, it.id)[0] : [it.id, 0, 0];
        const card = h('button', { class: 'ccard tap' + (have ? '' : ' no'), type: 'button', dataset: { sfx: have ? 'select' : 'tap' }, style: { animationDelay: Math.min(i * 0.012, 0.25) + 's' } },
          itemThumb(first, have ? '' : 'sil'), h('span', { class: 'nm' }, have ? it.n : '？？？'),
          have ? h('span', { class: 'cnt' }, `${n}デザイン`) : h('span', { class: 'cnt' }, it.rare > 1 ? RARITY[it.rare].mark : '・'));
        card.addEventListener('click', () => { if (have) variantSheet(it, () => { money.refresh(); draw(); }); else mysterySheet(it); });
        grid.appendChild(card);
      });
    };
    draw();
    el.append(top, books, chips, body, navBar('catalog'));
    return {};
  },
});

// ------------------------------------------------------------------ dress-up
const AIM = { top: 'upper', outer: 'upper', bottom: 'lower', shoes: 'feet', socks: 'feet', hat: 'head', glasses: 'head' };
const REMOVABLE = ['onepiece', 'outer', 'setup', 'costume', 'shoes', 'socks', 'hat', 'glasses', 'acc', 'bag'];
const PLAIN_LINES = ['うん、いいかんじ。', 'きょうはこれでいこう。', 'きがえ、かんりょう！', 'くるっと回ってみようかな。', 'いつもの感じで おちつくね。', 'どう？ にあってる？', 'よし、でかけるじゅんびOK。', 'かがみ、かがみ…うん。'];
const BACKDROPS = ['#efe3cf', '#f6d9cf', '#d8e6c8', '#cfe3ee', '#e6d8ee', '#f3e2a8', '#4a3f3a'];
const POSES = ['wave', 'happy', 'bow', 'dance', 'think', 'surprise', 'nod'];
const FACES = ['smile', 'joy', 'laugh', 'wink', 'smug', 'shy', 'surprised', 'think', 'sleepy', 'sad', 'angry', 'neutral'];

function framePhoto(shot, r) {
  const W = 1000, H = 1180, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#fbf4e6'; x.fillRect(0, 0, W, H);
  // a little paper grain
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(120, 90, 60, ${0.015 + Math.random() * 0.03})`; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 3, 1 + Math.random() * 2); }
  x.save();
  x.beginPath(); x.roundRect(50, 50, 900, 900, 34); x.clip();
  x.drawImage(shot, 50, 50, 900, 900);
  x.restore();
  x.lineWidth = 6; x.strokeStyle = '#dccaae'; x.beginPath(); x.roundRect(50, 50, 900, 900, 34); x.stroke();
  x.fillStyle = '#4a3628'; x.textBaseline = 'middle';
  x.font = '900 64px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Meiryo", sans-serif';
  x.fillText(r.name, 64, 1040, 600);
  const d = new Date();
  x.font = '700 30px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Meiryo", sans-serif';
  x.fillStyle = '#8a7260';
  x.fillText(`${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`, 66, 1112);
  x.textAlign = 'right';
  x.fillStyle = '#b9562f';
  x.font = '900 38px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Meiryo", sans-serif';
  x.fillText('てのひら荘', 936, 1104);
  return c;
}

export async function showPhoto(canvas, r) {
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) { toast('写真を作れませんでした', 'bad'); return; }
  const url = URL.createObjectURL(blob);
  const d = new Date(), pad = (n) => String(n).padStart(2, '0');
  const name = `tenohirasou_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`;
  await dialog({
    title: 'とれました！',
    body: h('div', { class: 'photo-view' }, h('img', { src: url, alt: `${r.name} の写真` })),
    buttons: [{ label: 'とじる', cls: 'paper', value: null }, { label: 'ほぞん', cls: 'leaf', ic: 'download', keep: true, sound: 'none', onclick: () => {
      const file = typeof File !== 'undefined' ? new File([blob], name, { type: 'image/png' }) : null;
      const touch = matchMedia('(pointer: coarse)').matches;
      if (touch && file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(() => {});
      } else {
        const a = h('a', { href: url, download: name });
        document.body.appendChild(a); a.click(); a.remove();
        toast('写真をほぞんしました');
      }
      sfx('success');
      return false;
    } }],
  });
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

registerScreen('dressup', {
  mount(el, params) {
    const r = Game.resident(params.id);
    if (!r) { setTimeout(() => go('roster', {}, { instant: true }), 0); return {}; }
    let alive = true;
    let base = JSON.stringify(normalizeOutfit(r.outfit));
    let work = JSON.parse(base);
    let cat = work.costume ? 'costume' : work.setup ? 'setup' : work.onepiece ? 'onepiece' : 'top';
    let focus = null;           // item id whose variants are shown
    let keepTB = { top: work.top, bottom: work.bottom };
    if (params.wear && Game.owns(params.wear)) { work = wear(work, params.wear); cat = ITEM[params.wear[0]].cat; focus = params.wear[0]; }
    const ch = Studio.setCharacter({ ...r, outfit: work });
    Stage.setView(Studio);
    Studio.setBackdrop();
    Studio.focus(0, true); Studio.yaw = -0.3; Studio.pitch = 0.08;
    ch.setExpression('smile');

    const changed = () => JSON.stringify(work) !== base;
    const say = h('div', { class: 'say' });
    const heartPop = h('div', { class: 'heartpop' });
    const gap = h('div', { class: 'gap' }, say, heartPop);
    let sayT = 0;
    const showSay = (text, ms) => { say.textContent = text; say.classList.add('show'); clearTimeout(sayT); sayT = setTimeout(() => say.classList.remove('show'), ms); };

    // a small squash when clothes change
    let sq = 0;
    const squash = () => {
      const t0 = performance.now(); const id = ++sq;
      const step = (now) => {
        if (!alive || id !== sq) return;
        const k = Math.min(1, (now - t0) / 320);
        const s = 1 - 0.07 * Math.sin(k * Math.PI) * (1 - k);
        ch.group.scale.set(1 + (1 - s) * 0.6, s, 1 + (1 - s) * 0.6);
        if (k < 1) requestAnimationFrame(step); else ch.group.scale.set(1, 1, 1);
      };
      requestAnimationFrame(step);
    };
    const apply = (quiet) => {
      ch.apply({ ...r, outfit: work });
      if (!quiet) { sfx('cloth'); squash(); }
      if (work.top && work.bottom) keepTB = { top: work.top, bottom: work.bottom };
      okBtn.classList.toggle('off', !changed());
      okLabel.textContent = changed() ? 'これにきめる' : 'いまのふく';
    };

    const chips = h('div', { class: 'chips' });
    const vrow = h('div', { class: 'vrow' });
    const grid = h('div', { class: 'dgrid' });
    const pbody = h('div', { class: 'panel-body' }, grid);
    const okLabel = h('span', null, 'いまのふく');
    const okBtn = h('button', { class: 'btn leaf wide off', type: 'button', dataset: { sfx: 'none' } }, okLabel);
    okBtn.insertAdjacentHTML('afterbegin', icon('check', 22));

    const wornIn = (c) => (c === 'acc' ? work.acc : work[c] ? [work[c]] : []);
    const drawChips = () => {
      chips.textContent = '';
      for (const c of CATS) {
        const b = h('button', { class: 'chip tap' + (c.id === cat ? ' on' : '') + (wornIn(c.id).length ? ' worn' : ''), type: 'button', dataset: { sfx: 'tab' } }, c.n);
        b.addEventListener('click', () => { cat = c.id; focus = wornIn(cat).length ? wornIn(cat)[wornIn(cat).length - 1][0] : null; draw(); pbody.scrollTop = 0; Studio.aimAt(AIM[cat] || 'full'); });
        chips.appendChild(b);
        if (c.id === cat) requestAnimationFrame(() => b.scrollIntoView({ inline: 'center', block: 'nearest' }));
      }
    };
    const drawVariants = () => {
      vrow.textContent = '';
      const cur = focus && isWearing(work, focus);
      if (!cur) { vrow.classList.add('none'); return; }
      vrow.classList.remove('none');
      const it = ITEM[focus];
      vrow.appendChild(h('span', { class: 'vl' }, 'いろ・がら'));
      for (const p of ownedPicks(Game.own, focus)) {
        const cols = colorsOf(it.pal, p[1]);
        const on = p[1] === cur[1] && p[2] === cur[2];
        const b = h('button', { class: 'vchip tap' + (on ? ' on' : ''), type: 'button', dataset: { sfx: 'tick' } },
          h('i', { style: { background: `linear-gradient(135deg, ${cols[0]} 0 58%, ${cols[1]} 58% 100%)` } }), variantName(p));
        b.addEventListener('click', () => { work = wear(work, p); apply(); drawVariants(); });
        vrow.appendChild(b);
        if (on) requestAnimationFrame(() => b.scrollIntoView({ inline: 'center', block: 'nearest' }));
      }
      const more = h('button', { class: 'vchip more tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { html: icon('plus', 14) }), 'ほかの色');
      more.addEventListener('click', async () => { await variantSheet(it, () => {}); if (alive) drawVariants(); });
      vrow.appendChild(more);
    };
    const draw = () => {
      drawChips();
      drawVariants();
      grid.textContent = '';
      const list = itemsOf(cat).filter((it) => ownsShape(Game.own, it.id));
      if (REMOVABLE.includes(cat) && wornIn(cat).length) {
        const off = h('button', { class: 'tile off tap', type: 'button', dataset: { sfx: 'none' } }, h('span', { class: 'x', html: icon('close', 26) }), h('span', { class: 'nm' }, 'はずす'));
        off.addEventListener('click', () => {
          work = takeOff(work, cat);
          if (['onepiece', 'setup', 'costume'].includes(cat) && keepTB.top && keepTB.bottom) { work.top = keepTB.top; work.bottom = keepTB.bottom; work = normalizeOutfit(work); }
          focus = null; apply(); draw();
        });
        grid.appendChild(off);
      }
      if (!list.length) {
        grid.appendChild(h('div', { class: 'empty small' }, h('b', null, `${CAT_BY_ID[cat].n}は まだありません`), h('p', null, 'ショップで見つけたら、ここにならびます。'),
          btn('ショップを見る', { cls: 'small', ic: 'bag', onclick: () => leaveTo('shop') })));
        return;
      }
      for (const it of list) {
        const cur = isWearing(work, it.id);
        const show = cur || ownedPicks(Game.own, it.id)[0];
        const tile = h('button', { class: 'tile tap' + (cur ? ' on' : ''), type: 'button', dataset: { sfx: 'none' } }, itemThumb(show), h('span', { class: 'nm' }, it.n));
        tile.addEventListener('click', () => {
          if (cur) {
            if (cat === 'acc') { work = takeOff(work, 'acc', it.id); focus = null; apply(); draw(); }
            else { focus = it.id; sfx('tick'); drawVariants(); }
            return;
          }
          work = wear(work, show); focus = it.id; apply(); draw();
        });
        grid.appendChild(tile);
      }
    };

    const react = () => {
      if (!changed()) { sfx('tick'); showSay(PLAIN_LINES[Math.floor(Math.random() * PLAIN_LINES.length)], 1500); return; }
      const fresh = Game.setOutfit(r.id, work);
      base = JSON.stringify(normalizeOutfit(work));
      const wish = r.life && r.life.req && ['clothes', 'hat', 'goods'].includes(r.life.req.type);
      let kind = null, hearts = 0;
      // the strongest feeling wins; a grumble only shows when nothing new pleased them
      const order = ['love', 'funny', 'like', 'meh', 'ok'];
      for (const id of fresh) {
        const k = reactionTo(r, [id, 0, 0]);
        hearts += REACTION[k].heart;
        if (!kind || order.indexOf(k) < order.indexOf(kind)) kind = k;
      }
      hearts = Math.min(6, hearts);
      Studio.aimAt('full'); Studio.face(-0.15);
      let line;
      if (kind) {
        const R = REACTION[kind];
        ch.setExpression(R.ex); ch.play(R.anim);
        line = reactionLine(r, kind, r.tried.length);
        if (hearts) {
          Game.addHeart(r.id, hearts);
          heartPop.innerHTML = icon('heart', 20) + `<b>なかよし +${hearts}</b>`;
          heartPop.classList.remove('go'); heartPop.getBoundingClientRect(); heartPop.classList.add('go');
          setTimeout(() => sfx('heart'), 350);
        }
        if (kind === 'love') confetti(gap, 30);
        sfx(kind === 'meh' ? 'back' : 'success');
      } else {
        ch.setExpression('smile'); ch.play('nod');
        line = PLAIN_LINES[Math.floor(Math.random() * PLAIN_LINES.length)];
        sfx('select');
      }
      const res = speak(line, r.voice, { onMouth: (o) => ch.setMouth(o), onEnd: () => {} });
      showSay(line, Math.max(2200, (res.duration || 1) * 1000 + 1200));
      apply(true);
      if (wish) {
        const rw = Game.wearRequest(r.id, fresh, kind === 'love' ? 2 : kind === 'meh' ? 0 : 1);
        if (rw) setTimeout(() => { if (alive) rewardDialog(r, rw, { line: pickFrom(THANKS, r, r.life.done) }); }, 1500);
        else if (fresh.length) setTimeout(() => { if (alive) toast('おねがいとは ちがったみたい…'); }, 1600);
      }
    };
    okBtn.addEventListener('click', react);

    const leaveTo = async (dest) => {
      if (changed() && !(await confirmDialog('きがえをやめる？', 'まだきめていない きがえは、もとにもどります。', { ok: 'やめる', cancel: 'つづける' }))) return;
      if (dest === 'shop') go('shops'); else go(params.from === 'profile' ? 'profile' : 'room', { id: r.id });
    };

    // saved outfits
    const outfitSheet = () => dialog({
      title: 'コーデちょう', bottom: true, buttons: [{ label: 'とじる', cls: 'paper', value: null }],
      body: h('div', { class: 'slots' }),
      onOpen(close, box) {
        const wrap = box.querySelector('.slots');
        const render = () => {
          wrap.textContent = '';
          for (let i = 0; i < SAVED_OUTFITS; i++) {
            const o = Game.resident(r.id).saved[i];
            const c = h('canvas', { width: 220, height: 220, class: o ? '' : 'none' });
            if (o) Stage.queue(() => { if (c.isConnected) renderPortrait({ ...r, outfit: o }, 220, { view: 'full', headOnly: false, target: c, expression: 'smile' }); });
            const slot = h('div', { class: 'slot' }, h('div', { class: 'pic' }, c, o ? null : h('span', null, 'あき')), h('b', null, `コーデ ${i + 1}`),
              btn(o ? 'うわがき' : 'ほぞん', { cls: 'small paper', ic: 'save', sound: 'none', onclick: async () => {
                if (o && !(await confirmDialog(`コーデ ${i + 1} にうわがきする？`, 'まえのコーデは消えます。', { ok: 'うわがき', cancel: 'やめる' }))) return;
                Game.saveOutfitSlot(r.id, i, work); sfx('success'); toast(`コーデ ${i + 1} にほぞんしました`); render();
              } }),
              btn('着る', { cls: 'small leaf' + (o ? '' : ' off'), ic: 'hanger', sound: 'none', onclick: () => {
                if (!o) { sfx('error'); return; }
                work = normalizeOutfit(clone(o)); focus = null; apply(); draw(); close(null);
              } }));
            wrap.appendChild(slot);
          }
        };
        render();
      },
    });

    // photo mode
    let photo = null;
    const enterPhoto = () => {
      if (photo) return;
      sfx('open');
      el.classList.add('photo-on');
      Studio.aimAt('full');
      let pi = 0, fi = 0, bi = 0;
      const sw = h('div', { class: 'bgrow' }, ...BACKDROPS.map((c, i) => {
        const b = h('button', { class: 'sw tap' + (i === 0 ? ' on' : ''), type: 'button', style: { background: c }, 'aria-label': 'はいけい', dataset: { sfx: 'tick' } });
        b.addEventListener('click', () => { bi = i; Studio.setBackdrop(c); [...sw.children].forEach((k, j) => k.classList.toggle('on', j === i)); });
        return b;
      }));
      const flash = h('div', { class: 'flash' });
      const shutter = h('button', { class: 'shutter tap', type: 'button', 'aria-label': 'シャッター', dataset: { sfx: 'none' } }, h('i'));
      shutter.addEventListener('click', () => {
        sfx('shutter');
        flash.classList.remove('go'); flash.getBoundingClientRect(); flash.classList.add('go');
        const shot = Studio.photo(900);
        Game.state.stats.photos++; Game.save();
        const rw = Game.photoRequest(r.id);
        setTimeout(() => { const p = showPhoto(framePhoto(shot, r), r); if (rw) Promise.resolve(p).then(() => { if (alive) rewardDialog(r, rw, { line: pickFrom(THANKS, r, r.life.done) }); }); }, 260);
      });
      photo = h('div', { class: 'photo-ui' },
        h('div', { class: 'ptop' }, btn('', { cls: 'round paper', ic: 'close', aria: 'さつえいをおわる', sound: 'back', onclick: () => exitPhoto() }), h('div', { class: 'phint' }, 'ドラッグで まわす'),
          btn('スタジオ', { cls: 'small paper', ic: 'camera', aria: 'しゃしんスタジオへ', onclick: () => go('photo', { id: r.id, from: 'dressup' }) })),
        h('div', { class: 'gap' }), flash,
        h('div', { class: 'pbottom' }, sw, h('div', { class: 'prow' },
          btn('ポーズ', { cls: 'paper small', ic: 'star', sound: 'pop', onclick: () => ch.play(POSES[pi++ % POSES.length], { hold: true }) }),
          shutter,
          btn('かお', { cls: 'paper small', ic: 'smile', sound: 'toggle', onclick: () => ch.setExpression(FACES[++fi % FACES.length]) }))));
      el.appendChild(photo);
      Studio.setRect(0.1, 0.74);
    };
    const exitPhoto = () => {
      if (!photo) return;
      photo.remove(); photo = null;
      el.classList.remove('photo-on');
      Studio.setBackdrop();
      ch.play('idle'); ch.setExpression('smile');
      fit(false);
    };

    const top = h('div', { class: 'topbar' },
      btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: () => leaveTo('profile') }),
      h('div', { class: 'ttl' }, 'きせかえ', h('small', null, r.name)),
      btn('', { cls: 'round paper', ic: 'save', aria: 'コーデちょう', onclick: outfitSheet }),
      btn('', { cls: 'round mustard', ic: 'camera', aria: 'さつえい', sound: 'none', onclick: enterPhoto }));
    const panel = h('div', { class: 'panel dress', style: { height: '47%' } }, chips, vrow, pbody, h('div', { class: 'okbar' }, okBtn));
    el.append(top, gap, panel);
    const fit = (instant) => {
      const fr = el.getBoundingClientRect();
      Studio.setRect((top.getBoundingClientRect().bottom - fr.top) / fr.height, (panel.getBoundingClientRect().top - fr.top) / fr.height, instant);
    };
    draw();
    apply(true);
    fit(true);
    Studio.aimAt(AIM[cat] || 'full');
    if (params.photo) setTimeout(() => { if (alive) enterPhoto(); }, 350);
    const onResize = () => { if (!photo) fit(false); };
    window.addEventListener('resize', onResize);
    return { leave() { alive = false; clearTimeout(sayT); stopVoice(); Studio.setBackdrop(); Studio.aimAt('full'); window.removeEventListener('resize', onResize); } };
  },
});
