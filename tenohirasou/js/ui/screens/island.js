// The island (home screen) and the three places residents hang out in.
import { h, btn, toast, dialog } from '../dom.js';
import { icon } from '../icons.js';
import { registerScreen, go } from '../router.js';
import { Stage } from '../../gfx/stage.js';
import { IslandView, PlaceView, SITES } from '../../gfx/islandscene.js';
import { seasonIndex, SEASON_NAMES } from '../../gfx/outdoor.js';
import { Game, MAX_RESIDENTS } from '../../core/state.js';
import { speak, stopVoice } from '../../audio/voice.js';
import { sfx } from '../../audio/sfx.js';
import { statusOf, dayPhase, PHASE_NAMES, PLACE_NAMES, TRIP_PLACES, monologue, isAsleep } from '../../model/life.js';
import { rentCheck, pendingRequests, headBubble, faceDot } from '../lifeui.js';
import { moneyChip, navBar } from './wardrobe.js';

const SHOP_NAMES = { boutique: '服屋', hatter: '帽子屋', grocer: '食料品店', interior: 'インテリア屋', cafe: 'カフェ', park: 'こうえん', plaza: 'ひろば', apartment: 'てのひら荘' };
const SITE_IC = { boutique: 'hanger', hatter: 'star', grocer: 'food', interior: 'sofa', cafe: 'food', park: 'island', plaza: 'people', apartment: 'door' };
export function openSite(id, from = 'island') {
  if (id === 'apartment') go('roster');
  else if (id === 'boutique' || id === 'hatter') go('shop', { kind: id, from });
  else if (id === 'grocer') go('grocer', { from });
  else if (id === 'interior') go('ishop', { from });
  else go('place', { kind: id });
}

registerScreen('island', {
  mount(el) {
    let alive = true;
    const now = Date.now(), d = new Date(now), phase = dayPhase(now);
    const all = Game.residents;
    const list = all.map((r) => { const st = statusOf(r, now); return { r, where: st.where, key: st.key, lit: st.where !== 'home' ? 2 : st.key === 'sleep' ? 3 : 1 }; });
    const dio = IslandView.open(list, now);
    Stage.setView(dio);
    el.classList.toggle('night', phase === 0);
    const money = moneyChip();
    const top = h('div', { class: 'topbar' },
      h('div', { class: 'tbadge' + (phase === 0 ? ' night' : ''), html: icon(phase === 0 ? 'moon' : 'sun', 24) }),
      h('div', { class: 'ttl' }, 'てのひら島', h('small', null, `${d.getMonth() + 1}月${d.getDate()}日・${SEASON_NAMES[seasonIndex(d)]}の${PHASE_NAMES[phase]}`)),
      money, btn('', { cls: 'round paper', ic: 'gear', aria: 'せってい', onclick: () => go('settings', { from: 'island' }) }));
    const gap = h('div', { class: 'gap' });
    const layer = h('div', { class: 'labels' });
    const nav = navBar('island');
    // name tags over the buildings
    const count = {};
    for (const e of list) count[e.where === 'home' ? 'apartment' : e.where] = (count[e.where === 'home' ? 'apartment' : e.where] || 0) + 1;
    const asks = pendingRequests();
    const tags = {};
    for (const id in SITES) {
      const n = id === 'apartment' ? all.length : count[id] || 0;
      const t = h('button', { class: 'sitetag tap' + (id === 'apartment' ? ' home' : ''), type: 'button', dataset: { sfx: 'select' } },
        h('span', { class: 'si', html: icon(SITE_IC[id], 14) }), h('b', null, SHOP_NAMES[id]), n ? h('i', null, id === 'apartment' ? `${n}人` : n) : null,
        id === 'apartment' && asks.length ? h('em', { 'aria-label': 'おねがいあり' }, '!') : null);
      t.addEventListener('click', () => openSite(id));
      layer.appendChild(t); tags[id] = t;
    }
    dio.tickers.push(() => {
      for (const id in tags) { const p = IslandView.labelPoint(id); const t = tags[id]; t.style.left = p.x + 'px'; t.style.top = p.y + 'px'; }
    });
    IslandView.onPlace = (id) => { sfx('select'); openSite(id); };
    IslandView.onActor = (r) => { const st = statusOf(r); sfx('pop'); toast(`${r.name}：${st.text}`); };
    // what is going on right now
    const strip = h('div', { class: 'newsstrip' });
    if (!all.length) {
      strip.appendChild(h('div', { class: 'reqcard' }, h('span', { class: 'ric', html: icon('door', 26) }), h('div', { class: 'rt' }, h('b', null, 'まだ だれも住んでいません'), h('small', null, 'さいしょの住人を作って、部屋に入れてあげましょう。')),
        btn('作る', { cls: 'small', sound: 'select', onclick: () => go('creator') })));
    } else if (asks.length) {
      const first = asks[0];
      const card = h('button', { class: 'reqcard tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { class: 'faces' }, ...asks.slice(0, 3).map((r) => faceDot(r, 36))),
        h('div', { class: 'rt' }, h('b', null, asks.length > 1 ? `${first.name} たちが よんでいます` : `${first.name} が よんでいます`), h('small', null, `おねがい ${asks.length}件。へやを のぞいてみよう`)),
        h('span', { class: 'go', html: icon('back', 20) }));
      card.addEventListener('click', () => (asks.length === 1 ? go('room', { id: first.id }) : go('roster')));
      strip.appendChild(card);
    } else {
      const out = list.filter((e) => e.where !== 'home').length, sleep = list.filter((e) => e.key === 'sleep').length;
      strip.appendChild(h('div', { class: 'reqcard calm' }, h('span', { class: 'ric', html: icon(phase === 0 ? 'moon' : 'smile', 24) }),
        h('div', { class: 'rt' }, h('b', null, phase === 0 && sleep >= all.length - out ? 'しずかな よるです' : 'きょうも へいわです'),
          h('small', null, `おでかけ ${out}人・へや ${all.length - out}人${sleep ? `（ねている ${sleep}人）` : ''}`))));
    }
    el.append(top, gap, strip, nav, layer);
    const fit = () => { const fr = el.getBoundingClientRect(); dio.setRect((top.getBoundingClientRect().bottom - fr.top) / fr.height, (strip.getBoundingClientRect().top - fr.top) / fr.height); };
    fit();
    window.addEventListener('resize', fit);
    rentCheck(el, money);
    const onReq = () => { if (alive) go('island', {}, { instant: true }); };
    window.addEventListener('life:requests', onReq);
    return { leave() { alive = false; IslandView.onPlace = IslandView.onActor = null; window.removeEventListener('resize', fit); window.removeEventListener('life:requests', onReq); } };
  },
});

const PLACE_TEXT = {
  park: ['こうえん', 'ブランコと池のある、のんびりした公園。'],
  cafe: ['カフェ ゆげ', 'いつ行っても なにかが やけている においがする。'],
  plaza: ['ひろば', 'ステージとふんすい。だれかが たいてい おどっている。'],
};
registerScreen('place', {
  mount(el, params) {
    const kind = TRIP_PLACES.includes(params.kind) ? params.kind : 'park';
    let alive = true;
    const here = Game.residents.filter((r) => statusOf(r).where === kind);
    const dio = PlaceView.open(kind, here);
    Stage.setView(dio);
    el.classList.toggle('night', dayPhase() === 0);
    const layer = h('div', { class: 'labels' });
    const bub = headBubble(layer);
    dio.tickers.push(() => bub.place());
    const cnt = h('small', null, '');
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'back', aria: 'しまへ', sound: 'back', onclick: () => go('island') }),
      h('div', { class: 'ttl' }, PLACE_TEXT[kind][0], cnt), h('div', { class: 'tbadge', html: icon(SITE_IC[kind], 24) }));
    const gap = h('div', { class: 'gap' });
    const who = h('div', { class: 'whorow' });
    const foot = h('div', { class: 'placefoot' }, h('p', { class: 'note' }, PLACE_TEXT[kind][1]), who);
    el.append(top, gap, foot, layer);
    let salt = Math.floor(Math.random() * 99);
    const talk = (actor, voice = true) => {
      const r = actor.data, line = monologue(r, 'out', salt++);
      if (voice) { sfx('pop'); speak(line, r.voice, { onMouth: (o) => { if (alive) actor.char.setMouth(o); }, onEnd: () => {} }); actor.react('wave', 'smile', 1.4); }
      bub.show(`${r.name}「${line}」`, { ms: 3600, point: () => (dio.actors.includes(actor) ? PlaceView.headPoint(actor) : null), cls: voice ? '' : 'mono' });
    };
    PlaceView.onActor = (a) => talk(a);
    const draw = () => {
      who.textContent = '';
      const actors = dio.actors;
      cnt.textContent = actors.length ? `${actors.length}人 います` : 'いまは だれもいません';
      for (const a of actors) { const b = h('button', { class: 'whochip tap', type: 'button', dataset: { sfx: 'none' } }, faceDot(a.data, 34), h('span', null, a.data.name)); b.addEventListener('click', () => talk(a)); who.appendChild(b); }
      if (actors.length < 6) {
        const add = h('button', { class: 'whochip add tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { class: 'plus', html: icon('plus', 18) }), h('span', null, 'さそう'));
        add.addEventListener('click', invite);
        who.appendChild(add);
      }
    };
    const invite = async () => {
      const free = Game.residents.filter((r) => { const st = statusOf(r); return st.where === 'home' && st.key !== 'sleep' && (!r.life.req || r.life.req.type === 'outing'); });
      const body = h('div', { class: 'pickres' });
      const id = await dialog({
        title: `だれを ${PLACE_NAMES[kind]}に さそう？`, bottom: true, body, buttons: [{ label: 'やめる', cls: 'paper', value: null }],
        onOpen(close) {
          if (!free.length) { body.appendChild(h('div', { class: 'empty small' }, h('b', null, 'さそえる住人が いません'), h('p', null, 'ねている人、おねがいのある人、\nもう出かけている人は さそえません。'))); return; }
          for (const r of free) { const b = h('button', { class: 'whochip big tap', type: 'button', dataset: { sfx: 'select' } }, faceDot(r, 44), h('span', null, r.name)); b.addEventListener('click', () => close(r.id)); body.appendChild(b); }
        },
      });
      if (!alive || !id) return;
      const r = Game.resident(id);
      const res = Game.sendOut(id, kind);
      sfx('success');
      const a = PlaceView.add(r);
      toast(`${r.name} が やってきました`);
      draw();
      setTimeout(() => { if (alive) talk(a); }, 2600);
      if (res.reward) { const { rewardDialog } = await import('../lifeui.js'); setTimeout(() => { if (alive) rewardDialog(r, res.reward, { line: 'さそってくれて ありがとう！' }); }, 3200); }
    };
    draw();
    const chat = setInterval(() => { if (!alive || bub.shown || !dio.actors.length || document.querySelector('#layer .scrim')) return; if (Math.random() < 0.3) talk(dio.actors[Math.floor(Math.random() * dio.actors.length)], false); }, 2200);
    const fit = () => { const fr = el.getBoundingClientRect(); dio.setRect((top.getBoundingClientRect().bottom - fr.top) / fr.height, (foot.getBoundingClientRect().top - fr.top) / fr.height); };
    fit();
    window.addEventListener('resize', fit);
    return { leave() { alive = false; clearInterval(chat); stopVoice(); bub.dispose(); PlaceView.onActor = null; window.removeEventListener('resize', fit); } };
  },
});
