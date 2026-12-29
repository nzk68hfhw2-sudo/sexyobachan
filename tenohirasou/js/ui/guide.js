// はじめてガイド: watches what the caretaker has done, hands out the small rewards, and shows what comes next.
import { h, btn, toast, dialog, confetti } from './dom.js';
import { icon } from './icons.js';
import { go } from './router.js';
import { Game } from '../core/state.js';
import { sfx } from '../audio/sfx.js';
import { GUIDE, GUIDE_COINS, GUIDE_FINAL } from '../data/guide.js';
import { yen, UNIT, pendingRequests } from './lifeui.js';

const reached = {
  make: (s) => s.residents.length >= 1,
  room: (s) => !!s.flags.g_seenroom,
  wish: (s) => s.stats.solved >= 1,
  shop: (s) => !!s.flags.g_seenshop,
  second: (s) => s.residents.length >= 2,
  play: (s) => Object.keys(s.games.plays).length > 0,
  photo: (s) => s.stats.photos >= 1,
};
export const guideOn = () => { const f = Game.state.flags; return !f.g_done && !f.g_off; };
export const guideNext = () => GUIDE.find((g) => !Game.state.flags['g_' + g.id]) || null;
export const guideCount = () => GUIDE.filter((g) => Game.state.flags['g_' + g.id]).length;
export function guideMark(what) { const f = Game.state.flags; if (!f[what]) { f[what] = 1; Game.save(); } }

// Called after every screen change. Pays for the steps that have just been finished.
export function guideCheck() {
  const s = Game.state, f = s.flags;
  if (f.g_done) return;
  // somebody who has clearly played for a while does not need to be walked through
  if (!GUIDE.some((g) => f['g_' + g.id]) && s.residents.length >= 3 && s.stats.solved >= 5) { for (const g of GUIDE) f['g_' + g.id] = 1; f.g_done = 1; Game.save(); return; }
  const fresh = GUIDE.filter((g) => !f['g_' + g.id] && reached[g.id](s));
  if (!fresh.length) return;
  for (const g of fresh) { f['g_' + g.id] = 1; s.money = Math.min(s.money + GUIDE_COINS, 9999999); }
  const all = GUIDE.every((g) => f['g_' + g.id]);
  if (all) { f.g_done = 1; s.money = Math.min(s.money + GUIDE_FINAL, 9999999); }
  Game.save();
  window.dispatchEvent(new CustomEvent('guide:step'));
  if (f.g_off) return;
  if (!all) { setTimeout(() => { sfx('success'); toast(`ガイド「${fresh[fresh.length - 1].n}」できた！ +${yen(GUIDE_COINS * fresh.length)}${UNIT}`); }, 700); return; }
  setTimeout(function show() {
    if (document.querySelector('#layer .scrim')) { setTimeout(show, 900); return; }
    dialog({ title: 'ガイド しゅうりょう！', dismiss: false,
      body: h('div', { class: 'gresult' }, h('p', { class: 'note center' }, 'ひととおり できました。\nもう りっぱな 管理人さんです。\nあとは すきなように、のんびり どうぞ。'),
        h('div', { class: 'gets' }, h('div', { class: 'get' }, h('span', { class: 'coin', html: icon('coin', 22) }), h('b', null, '+' + yen(GUIDE_FINAL + GUIDE_COINS * fresh.length)), h('small', null, UNIT)))),
      buttons: [{ label: 'やったね', cls: 'leaf', value: true }],
      onOpen(close, box) { setTimeout(() => { sfx('fanfare'); confetti(box, 46); }, 200); } });
  }, 900);
}

function target(id) {
  const res = Game.residents, asks = pendingRequests();
  if (id === 'make' || id === 'second') return ['creator', {}];
  if (id === 'room') return res.length ? ['room', { id: res[0].id }] : ['creator', {}];
  if (id === 'wish') return res.length ? ['room', { id: (asks[0] || res[0]).id }] : ['creator', {}];
  if (id === 'shop') return ['shops', {}];
  if (id === 'play') return ['games', {}];
  return res.length ? ['photo', { id: res[0].id, from: 'games' }] : ['creator', {}];
}
export function guideSheet() {
  const f = Game.state.flags, next = guideNext();
  const list = h('ol', { class: 'guidelist' }, ...GUIDE.map((g) => h('li', { class: f['g_' + g.id] ? 'done' : g === next ? 'next' : '' },
    h('span', { class: 'gi', html: icon(f['g_' + g.id] ? 'check' : g.ic, 18) }), h('div', null, h('b', null, g.n), g === next ? h('small', null, g.tip) : null))));
  return dialog({ title: 'はじめてガイド', bottom: true,
    body: h('div', null, list, h('p', { class: 'note center' }, `1つ できるたびに ${GUIDE_COINS}${UNIT}。ぜんぶ おわると ボーナスが もらえます。`)),
    buttons: [{ label: 'しまう', cls: 'paper', value: 'off' }, ...(next ? [{ label: 'やってみる', cls: 'leaf', value: 'go' }] : [{ label: 'とじる', cls: 'leaf', value: null }])],
  }).then((v) => {
    if (v === 'off') { f.g_off = 1; Game.save(); toast('ガイドを しまいました（せっていで 出せます）'); window.dispatchEvent(new CustomEvent('guide:step')); }
    else if (v === 'go' && next) { const [id, p] = target(next.id); go(id, p); }
  });
}
// the card on the island screen
export function guideCard() {
  if (!guideOn()) return null;
  const next = guideNext(); if (!next) return null;
  const n = guideCount();
  const card = h('button', { class: 'reqcard guide tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { class: 'ric', html: icon(next.ic, 24) }),
    h('div', { class: 'rt' }, h('small', { class: 'gstep' }, `はじめてガイド ${n} / ${GUIDE.length}`, h('span', { class: 'gdots' }, ...GUIDE.map((g, i) => h('i', { class: i < n ? 'on' : '' })))), h('b', null, next.n)),
    h('span', { class: 'go', html: icon('back', 20) }));
  card.addEventListener('click', () => guideSheet());
  return card;
}
// a small reminder on other screens while a step that belongs there is still open
export function guidePill(text) {
  if (!guideOn()) return null;
  const p = h('button', { class: 'guidepill tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { html: icon('flag', 14) }), text);
  p.addEventListener('click', () => guideSheet());
  return p;
}
export function guideButton() { return btn('ガイド', { cls: 'small paper', ic: 'flag', onclick: () => guideSheet() }); }
