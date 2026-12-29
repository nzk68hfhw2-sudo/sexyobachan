// Shared pieces for everyday life: the life clock, reward pop-ups, status chips, face dots.
import { h, btn, dialog, toast, confetti } from './dom.js';
import { icon } from './icons.js';
import { go, currentScreen } from './router.js';
import { Stage } from '../gfx/stage.js';
import { renderPortrait } from '../gfx/studio.js';
import { Game } from '../core/state.js';
import { statusOf, REQ_INFO, PLACE_NAMES } from '../model/life.js';
import { ITEM, variantName } from '../model/wardrobe.js';
import { furniName } from '../model/home.js';
import { itemThumb, furniThumb } from './thumbs.js';
import { sfx } from '../audio/sfx.js';

export const yen = (n) => n.toLocaleString('ja-JP');
export const UNIT = 'コロ';

// small round face picture, cached per resident look
const faces = new Map();
export function faceDot(r, size = 44, cls = '') {
  const c = h('canvas', { class: 'facedot ' + cls, width: size * 2, height: size * 2, style: { width: size + 'px', height: size + 'px' }, title: r.name });
  const key = r.id + '|' + (r.updated || 0) + '|' + JSON.stringify(r.outfit && r.outfit.hat || 0);
  const hit = faces.get(key);
  const paint = (src) => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height); };
  if (hit) paint(hit);
  else Stage.queue(() => {
    if (!c.isConnected) return;
    const again = faces.get(key);
    if (again) { paint(again); return; }
    const keep = document.createElement('canvas'); keep.width = keep.height = 128;
    renderPortrait(r, 128, { view: 'card', target: keep, expression: 'smile' });
    faces.set(key, keep); if (faces.size > 60) faces.delete(faces.keys().next().value);
    paint(keep);
  });
  return c;
}

const ST_IC = { out: 'walk', sleep: 'zzz', req: 'bubble', hungry: 'food', sad: 'heart', happy: 'star', idle: 'smile' };
export function statusChip(r, now = Date.now(), short = false) {
  const st = statusOf(r, now);
  if (short && st.key === 'out') st.text = PLACE_NAMES[st.where] + 'へ';
  const ic = st.key === 'req' ? REQ_INFO[r.life.req.type].ic : ST_IC[st.key];
  return h('span', { class: 'stchip ' + st.key }, h('span', { html: icon(ic, 13) }), st.text);
}

// "thank you" pop-up after a request was solved. rw = Game._reward result
export function rewardDialog(r, rw, { line = '', title = null } = {}) {
  if (!rw) return Promise.resolve();
  sfx('fanfare');
  const body = h('div', { class: 'reward' },
    h('div', { class: 'whosay' }, faceDot(r, 64), h('div', { class: 'bubble' }, line || 'ありがとう！')),
    h('div', { class: 'gets' },
      h('div', { class: 'get' }, h('span', { class: 'coin', html: icon('coin', 22) }), h('b', null, '+' + yen(rw.money)), h('small', null, UNIT)),
      h('div', { class: 'get rose' }, h('span', { html: icon('heart', 20) }), h('b', null, '+' + rw.heart), h('small', null, 'なかよし'))));
  if (rw.present) {
    const p = rw.present, isF = p.kind === 'furni';
    body.appendChild(h('div', { class: 'present' }, isF ? furniThumb(p.pick) : itemThumb(p.pick),
      h('div', null, h('small', null, 'おれいのプレゼント'), h('b', null, isF ? furniName(p.pick) : ITEM[p.pick[0]].n), h('span', null, isF ? 'もようがえで つかえます' : variantName(p.pick)))));
  }
  return dialog({
    title: title || 'おねがい かいけつ！', body, dismiss: false,
    buttons: [{ label: 'やったね', cls: 'leaf', value: true }],
    onOpen(close, box) { setTimeout(() => { confetti(box, rw.present ? 44 : 26); sfx('coins'); }, 250); },
  });
}

// Everybody's clock keeps running while the game is open.
let clock = 0;
export function startLifeClock() {
  if (clock) return;
  const tick = () => {
    const fresh = Game.tickLife();
    if (fresh.length) {
      window.dispatchEvent(new CustomEvent('life:requests', { detail: fresh }));
      const r = Game.resident(fresh[0]);
      const here = currentScreen();
      if (r && here !== 'creator' && here !== 'title' && here !== 'dressup' && here !== 'decor') {
        sfx('pop');
        toast(fresh.length > 1 ? `${r.name} たちが なにか言いたそう` : `${r.name} が なにか言いたそう`);
      }
    }
    window.dispatchEvent(new CustomEvent('life:tick'));
  };
  clock = setInterval(tick, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
}

// the day's rent, shown once on the first hub screen of the day
export function rentCheck(el, money) {
  const rent = Game.collectRent();
  if (!rent) return;
  setTimeout(() => {
    if (!el.isConnected) return;
    money.refresh();
    sfx('coins');
    const n = Game.residents.length;
    dialog({
      title: 'やちんが とどきました',
      body: h('div', { class: 'rent' }, h('div', { class: 'big' }, h('span', { class: 'coin', html: icon('coin', 26) }), `+${yen(rent.amount)}`, h('small', null, UNIT)),
        h('p', { class: 'note center' }, `かんりにん手当 100 ＋ 住人 ${n}人 × 150${rent.days > 1 ? `\n${rent.days}日ぶん まとめて` : ''}`)),
      buttons: [{ label: 'うけとる', cls: 'leaf', value: true }],
    });
  }, 600);
}
export function pendingRequests() { return Game.residents.filter((r) => r.life && r.life.req); }
export { go };

// A speech bubble that follows a point on the 3D stage (a head, a piece of furniture).
export function headBubble(layer) {
  const el = h('button', { class: 'hbub tap', type: 'button', dataset: { sfx: 'none' } });
  layer.appendChild(el);
  let t = 0, getPt = null, onTap = null;
  el.addEventListener('click', () => { if (onTap) onTap(); });
  const api = {
    el,
    show(text, { ms = 3200, point = null, tap = null, cls = '' } = {}) {
      el.textContent = text; el.className = 'hbub tap show ' + cls; if (point) getPt = point; onTap = tap;
      el.style.pointerEvents = tap ? '' : 'none';
      clearTimeout(t); if (ms) t = setTimeout(() => api.hide(), ms);
      api.place();
    },
    hide() { el.classList.remove('show'); clearTimeout(t); },
    get shown() { return el.classList.contains('show'); },
    place() {
      if (!getPt || !api.shown) return;
      const p = getPt();
      if (!p) { el.style.visibility = 'hidden'; return; }
      el.style.visibility = '';
      const w = layer.clientWidth, half = Math.min(130, el.offsetWidth / 2) + 8;
      const x = Math.max(half, Math.min(w - half, p.x));
      el.style.left = x + 'px'; el.style.top = Math.max(96, p.y - 10) + 'px';
      el.style.setProperty('--tail', Math.max(-half + 22, Math.min(half - 22, p.x - x)) + 'px');
    },
    dispose() { clearTimeout(t); el.remove(); },
  };
  return api;
}
// a little thing that floats up and fades (hearts, notes)
export function floaty(layer, pt, html, cls = '') {
  if (!pt) return;
  const e = h('div', { class: 'floaty ' + cls, html, style: { left: pt.x + (Math.random() - 0.5) * 30 + 'px', top: pt.y + 'px' } });
  layer.appendChild(e);
  setTimeout(() => e.remove(), 1200);
}
