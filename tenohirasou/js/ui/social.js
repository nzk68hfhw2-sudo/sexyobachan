// Shared pieces for everything about residents and each other:
// bond chips, relation rows, chooser sheets, news rows, and the player that acts out a conversation on the stage.
import { h, btn, dialog } from './dom.js';
import { icon } from './icons.js';
import { go } from './router.js';
import { Game } from '../core/state.js';
import { faceDot } from './lifeui.js';
import { bondWord, compat, compatWord, NEWS_WEIGHT } from '../model/relations.js';
import { newsText } from '../model/talk.js';
import { NEWS_LOOK } from '../data/news.js';
import { speak } from '../audio/voice.js';
import { sfx } from '../audio/sfx.js';

// ---- bonds
export function bondClass(e) { return !e || !e.rel ? (e && e.rival ? 'rival' : 'none') : e.fight ? 'fight' : e.stage === 3 ? 'lover' : e.iLike ? 'crush' : e.rival ? 'rival' : ['acq', 'friend', 'best'][e.stage]; }
const BOND_IC = { fight: 'bolt', lover: 'heart', crush: 'letter', rival: 'bolt', best: 'star', friend: 'people', acq: 'smile', none: 'smile' };
export function bondChip(e) {
  const c = bondClass(e);
  return h('span', { class: 'bond ' + c }, h('span', { html: icon(BOND_IC[c], 12) }), bondWord(e));
}
// rows of "who they know", closest first
export function relRows(r, { limit = 99, onPick = null } = {}) {
  const list = Game.relationsOf(r.id).filter((e) => Game.resident(e.id)).slice(0, limit);
  return list.map((e) => {
    const o = Game.resident(e.id);
    const row = h(onPick ? 'button' : 'div', { class: 'relrow' + (onPick ? ' tap' : ''), type: onPick ? 'button' : null, dataset: onPick ? { sfx: 'select' } : null },
      faceDot(o, 38), h('div', { class: 'rn' }, h('b', null, o.name), e.rel && e.rel.n >= 4 ? h('small', null, 'あいしょう：' + compatWord(compat(r, o))) : h('small', null, e.rel ? 'まだ よく知らない' : '')),
      h('div', { class: 'rm' }, bondChip(e), e.rel ? h('div', { class: 'relbar ' + bondClass(e) }, h('i', { style: { width: Math.max(6, e.a) + '%' } })) : null));
    if (onPick) row.addEventListener('click', () => onPick(o));
    return row;
  });
}

// ---- sheets
// choose one resident. list = residents; hint(r) -> small text under the name
export function pickResident(title, list, { note = '', hint = null, empty = 'えらべる住人が いません' } = {}) {
  const body = h('div', { class: 'pickres' });
  return dialog({
    title, bottom: true, body, buttons: [{ label: 'やめる', cls: 'paper', value: null }],
    onOpen(close) {
      if (note) body.appendChild(h('p', { class: 'note center wide' }, note));
      if (!list.length) { body.appendChild(h('div', { class: 'empty small' }, h('b', null, empty))); return; }
      for (const r of list) {
        const b = h('button', { class: 'whochip big tap', type: 'button', dataset: { sfx: 'select' } }, faceDot(r, 44), h('span', null, r.name, hint ? h('small', null, hint(r)) : null));
        b.addEventListener('click', () => close(r.id));
        body.appendChild(b);
      }
    },
  });
}
// choose one of a few ways to go about something. ways = [{ n, d, ic }] -> index or null
export function waySheet({ title, who = null, line = '', ways, note = '', cancel = 'やめる' }) {
  const body = h('div', { class: 'ways' });
  return dialog({
    title, bottom: true, body, buttons: [{ label: cancel, cls: 'paper', value: null }],
    onOpen(close) {
      if (who) body.appendChild(h('div', { class: 'whosay' }, faceDot(who, 52), h('div', { class: 'bubble' }, line)));
      ways.forEach((w, i) => {
        const b = h('button', { class: 'waybtn tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { class: 'wic', html: icon(w.ic, 24) }), h('span', { class: 'wt' }, h('b', null, w.n), h('small', null, w.d)));
        b.addEventListener('click', () => close(i));
        body.appendChild(b);
      });
      if (note) body.appendChild(h('p', { class: 'note center' }, note));
    },
  });
}

// ---- news
const pad = (n) => String(n).padStart(2, '0');
export function newsRow(it, fresh = false) {
  const look = NEWS_LOOK[it.k] || NEWS_LOOK.solo, d = new Date(it.t);
  const a = it.ai && Game.resident(it.ai), b = it.bi && Game.resident(it.bi);
  return h('div', { class: 'newsrow ' + look[1] + (fresh ? ' fresh' : '') },
    h('span', { class: 'nic', html: icon(look[0], 18) }),
    h('div', { class: 'nt' }, h('p', null, newsText(it)), h('small', null, `${pad(d.getHours())}:${pad(d.getMinutes())}`)),
    h('span', { class: 'nfaces' }, a ? faceDot(a, 28) : null, b ? faceDot(b, 28) : null));
}
// "while you were away": the best stories first
export function digestDialog(d) {
  const items = d.items.slice().sort((x, y) => (NEWS_WEIGHT[y.k] || 0) - (NEWS_WEIGHT[x.k] || 0) || y.t - x.t);
  const top = items.slice(0, 5).sort((x, y) => x.t - y.t);
  const hours = d.away / 3600000;
  const span = hours >= 24 ? `${Math.floor(hours / 24)}日` : hours >= 1 ? `${Math.floor(hours)}時間` : `${Math.max(1, Math.round(hours * 60))}分`;
  const body = h('div', { class: 'digest' }, h('p', { class: 'note center' }, `${span}ぶりですね。るすの あいだに、こんなことが ありました。`), ...top.map((it) => newsRow(it)),
    items.length > top.length ? h('p', { class: 'note center' }, `ほかにも ${items.length - top.length}件`) : null);
  sfx('open');
  return dialog({ title: 'しまの ニュース', body, buttons: [{ label: 'とじる', cls: 'paper', value: false }, { label: 'しんぶんを よむ', cls: 'leaf', ic: 'news', value: true }] })
    .then((read) => { if (read) go('news'); else Game.readNews(); });
}

// ---- a conversation acted out by two actors on a diorama
// lines = [{ who: 'a' | 'b', text, ex, anim }]. Returns { cancel() }.
// opts: { a, b (actors), bubs: { a, b }, headPoint(actor), alive(), onLine(i, line), onEnd(done), gather = true, pace = 1 }
export function runChat(lines, opts) {
  const { a: A, b: B, bubs, headPoint, alive, onEnd, onLine, gather = true, pace = 1 } = opts;
  let dead = false, timer = 0, poll = 0;
  const by = { a: A, b: B }, seated = (x) => !!(x.spot && (x.spot.sit || x.spot.lie)) && x.state === 'stay';
  const face = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
  const finish = (done) => {
    if (dead) return; dead = true; clearTimeout(timer); clearInterval(poll);
    bubs.a.hide(); bubs.b.hide();
    for (const x of [A, B]) { if (x.state === 'stay') x.wait = x.t + 1 + Math.random() * 2; x.char.setMouth(0); }
    if (onEnd) onEnd(done);
  };
  const say = (i) => {
    if (dead) return;
    if (!alive()) return finish(false);
    if (i >= lines.length) return finish(true);
    const L = lines[i], sp = by[L.who], ot = by[L.who === 'a' ? 'b' : 'a'];
    const quiet = /^[（…]/.test(L.text) || /^[…。！？・\s]+$/.test(L.text);
    let dur = 1.1 + L.text.length * 0.085;
    if (!quiet) { const res = speak(L.text, sp.data.voice, { onMouth: (o) => { if (!dead) sp.char.setMouth(o); }, onEnd: () => {} }); dur = Math.max(dur, ((res && res.duration) || 1) + 0.8); }
    dur = Math.min(6.5, dur) * pace;
    sp.react(L.anim, L.ex, dur);
    if (!seated(ot) && ot.hold <= 0 && Math.random() < 0.5) ot.react('nod', null, 0.9);
    bubs[L.who === 'a' ? 'b' : 'a'].hide();
    bubs[L.who].show(L.text, { ms: dur * 1000 + 400, point: () => headPoint(sp), cls: 'talk ' + (quiet ? 'hush ' : '') + L.who });
    if (onLine) onLine(i, L);
    timer = setTimeout(() => say(i + 1), dur * 1000 + 250);
  };
  const start = () => { if (!seated(B)) B.yawTarget = face(B, A); if (!seated(A)) A.yawTarget = face(A, B); timer = setTimeout(() => say(0), 350); };
  // B waits where they are; A walks over unless they are already close
  B.wait = B.t + 999;
  const dx = A.x - B.x, dz = A.z - B.z, d = Math.hypot(dx, dz) || 1;
  if (gather && d > 1.3) {
    let tx = B.x + (dx / d) * 0.95, tz = B.z + (dz / d) * 0.95;
    if (seated(B)) {            // stand beside the place you get up from, not inside the furniture
      const sp = B.spot, yw = sp.sit ? sp.sit.yaw ?? 0 : 0, px = Math.cos(yw), pz = -Math.sin(yw), side = (A.x - sp.x) * px + (A.z - sp.z) * pz >= 0 ? 1 : -1;
      tx = sp.x + px * side * 0.8 + Math.sin(yw) * 0.25; tz = sp.z + pz * side * 0.8 + Math.cos(yw) * 0.25;
    }
    A.call({ id: 'chat', x: tx, z: tz, yaw: Math.atan2(B.x - tx, B.z - tz), anim: 'idle', dur: [99, 99] });
    const t0 = performance.now();
    poll = setInterval(() => {
      if (dead) return;
      if (!alive()) return finish(false);
      if (A.state === 'stay' || performance.now() - t0 > 9000) { clearInterval(poll); start(); }
    }, 120);
  } else { A.wait = A.t + 999; start(); }
  return { cancel: () => finish(false) };
}
export const toneIcon = { good: ['note', 'leaf'], meet: ['people', 'leaf'], fight: ['bolt', 'red'], makeup: ['heart', 'rose'], bad: ['zzz', 'calm'], cold: ['zzz', 'calm'] };
