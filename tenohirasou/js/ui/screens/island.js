// The island (home screen) and the three places residents hang out in.
import { h, btn, toast, dialog, confetti } from '../dom.js';
import { icon } from '../icons.js';
import { guideCard } from '../guide.js';
import { registerScreen, go } from '../router.js';
import { Stage } from '../../gfx/stage.js';
import { IslandView, PlaceView, SITES } from '../../gfx/islandscene.js';
import { seasonIndex, SEASON_NAMES } from '../../gfx/outdoor.js';
import { Game, MAX_RESIDENTS } from '../../core/state.js';
import { speak, stopVoice } from '../../audio/voice.js';
import { sfx } from '../../audio/sfx.js';
import { statusOf, dayPhase, PHASE_NAMES, PLACE_NAMES, TRIP_PLACES, monologue, isAsleep } from '../../model/life.js';
import { rentCheck, pendingRequests, headBubble, faceDot, floaty, rewardDialog, yen } from '../lifeui.js';
import { moneyChip, navBar } from './wardrobe.js';
import { compose, newsText } from '../../model/talk.js';
import { FOOD_BY_ID } from '../../data/foods.js';
import { digestDialog, runChat, toneIcon } from '../social.js';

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
    const asks = pendingRequests(), fest0 = Game.festToday(d);
    const tags = {};
    for (const id in SITES) {
      const n = id === 'apartment' ? all.length : count[id] || 0;
      const t = h('button', { class: 'sitetag tap' + (id === 'apartment' ? ' home' : ''), type: 'button', dataset: { sfx: 'select' } },
        h('span', { class: 'si', html: icon(SITE_IC[id], 14) }), h('b', null, SHOP_NAMES[id]), n ? h('i', null, id === 'apartment' ? `${n}人` : n) : null,
        id === 'apartment' && asks.length ? h('em', { 'aria-label': 'おねがいあり' }, '!') : null,
        fest0 && fest0.active && fest0.e.place === id ? h('u', { class: 'festmark', 'aria-label': 'イベント開催中', html: icon('flag', 13) }) : null);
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
    const fest = Game.festToday(d), unread = Game.unreadNews(), bdays = all.filter((r) => Game.birthdayDue(r, d));
    const quick = h('div', { class: 'quickrow' });
    const qb = (label, ic, fn, extra) => { const b = h('button', { class: 'qchip tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { html: icon(ic, 17) }), label, extra || null); b.addEventListener('click', fn); quick.appendChild(b); return b; };
    qb('しんぶん', 'news', () => go('news'), unread ? h('em', null, unread > 9 ? '9+' : String(unread)) : null);
    qb('なかよし図', 'web', () => go('relations'));
    if (fest) {
      const e = fest.e, b = qb(e.n, e.ic, () => (fest.active ? go('place', { kind: e.place }) : go('news')), fest.active && !fest.joined ? h('em', { class: 'dot' }, '!') : null);
      b.classList.add('fest'); if (fest.active) b.classList.add('on');
    }
    strip.appendChild(quick);
    const gcard = guideCard(); if (gcard) strip.appendChild(gcard);
    if (bdays.length) {
      const r = bdays[0];
      const card = h('button', { class: 'reqcard bday tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { class: 'faces' }, faceDot(r, 40)),
        h('div', { class: 'rt' }, h('b', null, `きょうは ${r.name} の たんじょうび！`), h('small', null, 'へやに 行って、プレゼントを わたそう')), h('span', { class: 'ric', html: icon('cake', 24) }));
      card.addEventListener('click', () => go('room', { id: r.id }));
      strip.appendChild(card);
    } else if (!all.length) {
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
    // back after a while: the stories you missed
    let dg = 0;
    const showDigest = () => {
      if (!alive || !Game.digest) return;
      if (document.querySelector('#layer .scrim')) { dg = setTimeout(showDigest, 600); return; }
      const dgst = Game.digest; Game.digest = null;
      digestDialog(dgst);
    };
    if (Game.digest) dg = setTimeout(showDigest, 900);
    const onReq = () => { if (alive) go('island', {}, { instant: true }); };
    window.addEventListener('life:requests', onReq);
    return { leave() { alive = false; clearTimeout(dg); IslandView.onPlace = IslandView.onActor = null; window.removeEventListener('resize', fit); window.removeEventListener('life:requests', onReq); } };
  },
});

const PLACE_TEXT = {
  park: ['こうえん', 'ブランコと池のある、のんびりした公園。'],
  cafe: ['カフェ ゆげ', 'いつ行っても なにかが やけている においがする。'],
  plaza: ['ひろば', 'ステージとふんすい。だれかが たいてい おどっている。'],
};
const LOUD = ['friend', 'best', 'fight', 'makeup', 'crush', 'rival', 'couple', 'meet'];
registerScreen('place', {
  mount(el, params) {
    const kind = TRIP_PLACES.includes(params.kind) ? params.kind : 'park';
    let alive = true;
    const here = Game.residents.filter((r) => statusOf(r).where === kind);
    const f0 = Game.festToday(), fest = f0 && f0.active && f0.e.place === kind ? f0 : null;
    const dio = PlaceView.open(kind, here, Date.now(), fest ? fest.e.decor : null);
    Stage.setView(dio);
    el.classList.toggle('night', dayPhase() === 0);
    const layer = h('div', { class: 'labels' });
    const bub = headBubble(layer), bubs = { a: headBubble(layer), b: headBubble(layer) };
    dio.tickers.push(() => { bub.place(); bubs.a.place(); bubs.b.place(); });
    const cnt = h('small', null, '');
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'back', aria: 'しまへ', sound: 'back', onclick: () => go('island') }),
      h('div', { class: 'ttl' }, PLACE_TEXT[kind][0], cnt), h('div', { class: 'tbadge', html: icon(SITE_IC[kind], 24) }));
    const gap = h('div', { class: 'gap' });
    const who = h('div', { class: 'whorow' });
    const festBox = h('div', { class: 'festbox' });
    const foot = h('div', { class: 'placefoot' }, festBox, h('p', { class: 'note' }, PLACE_TEXT[kind][1]), who);
    el.append(top, gap, foot, layer);
    const fit = () => { const fr = el.getBoundingClientRect(); dio.setRect((top.getBoundingClientRect().bottom - fr.top) / fr.height, (foot.getBoundingClientRect().top - fr.top) / fr.height); };
    const headPt = (actor) => (dio.actors.includes(actor) ? PlaceView.headPoint(actor) : null);
    let salt = Math.floor(Math.random() * 99), conv = null, pair = [], nextConv = performance.now() + 2600;
    const talk = (actor, voice = true) => {
      if (pair.includes(actor)) { if (voice) sfx('tick'); return; }
      const r = actor.data, line = monologue(r, 'out', salt++);
      if (voice) { sfx('pop'); if (!conv) speak(line, r.voice, { onMouth: (o) => { if (alive) actor.char.setMouth(o); }, onEnd: () => {} }); actor.react('wave', 'smile', 1.4); }
      bub.show(`${r.name}「${line}」`, { ms: 3600, point: () => headPt(actor), cls: voice ? '' : 'mono' });
    };
    PlaceView.onActor = (a) => talk(a);
    // ---- two of them strike up a conversation
    const seated = (x) => x.state === 'stay' && x.spot && !!(x.spot.sit || x.spot.lie);
    const startConv = () => {
      const ok = dio.actors.filter((x) => x.hold <= 0);
      const bs = ok.filter((x) => x.state === 'stay');
      if (ok.length < 2 || !bs.length) return;
      const b = bs[Math.floor(Math.random() * bs.length)];
      const others = ok.filter((x) => x !== b), standing = others.filter((x) => !seated(x));
      const near = others.filter((x) => Math.hypot(x.x - b.x, x.z - b.z) < 1.5);
      const a = near.length && Math.random() < 0.7 ? near[0] : (standing.length ? standing : others)[Math.floor(Math.random() * (standing.length ? standing.length : others.length))];
      const res = Game.liveChat(a.id, b.id, kind);
      if (!res) return;
      const c = compose(a.data, b.data, res.tone, { rels: Game.rels, residents: Game.residents, place: kind, now: Date.now(), seen: Game.state.chat, fest: fest ? fest.e : null });
      Game.save();
      bub.hide();
      pair = [a, b];
      mark(pair);
      conv = runChat(c.lines, { a, b, bubs, headPoint: headPt, alive: () => alive && dio.actors.includes(a) && dio.actors.includes(b),
        gather: !(seated(a) && seated(b) && Math.hypot(a.x - b.x, a.z - b.z) < 2),
        onEnd(done) {
          conv = null; pair = []; mark([]);
          nextConv = performance.now() + 3000 + Math.random() * 3500;
          if (!alive || !done) return;
          const ti = toneIcon[c.tone] || toneIcon.good;
          for (const x of [a, b]) floaty(layer, headPt(x), icon(ti[0], 24), 'tone ' + ti[1]);
          sfx(c.tone === 'fight' ? 'error' : c.tone === 'bad' || c.tone === 'cold' ? 'tick' : 'heart');
          const loud = (res.news || []).filter((it) => LOUD.includes(it.k));
          if (loud.length) { const it = loud[loud.length - 1]; toast(newsText(it)); if (['friend', 'best', 'couple', 'makeup'].includes(it.k)) { sfx('success'); confetti(gap, 24); } }
        } });
    };
    const chips = new Map();
    const mark = (list) => { for (const [a, b] of chips) b.classList.toggle('chatting', list.includes(a)); };
    const draw = () => {
      who.textContent = ''; chips.clear();
      const actors = dio.actors;
      cnt.textContent = actors.length ? `${actors.length}人 います` : 'いまは だれもいません';
      for (const a of actors) { const b = h('button', { class: 'whochip tap', type: 'button', dataset: { sfx: 'none' } }, faceDot(a.data, 34), h('span', null, a.data.name)); b.addEventListener('click', () => talk(a)); who.appendChild(b); chips.set(a, b); }
      if (actors.length < 6) {
        const add = h('button', { class: 'whochip add tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { class: 'plus', html: icon('plus', 18) }), h('span', null, 'さそう'));
        add.addEventListener('click', invite);
        who.appendChild(add);
      }
      mark(pair);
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
      nextConv = Math.max(nextConv, performance.now() + 3200);
      setTimeout(() => { if (alive && !conv) talk(a); }, 2600);
      if (res.reward) setTimeout(() => { if (alive) rewardDialog(r, res.reward, { line: 'さそってくれて ありがとう！' }); }, 3200);
    };
    // ---- today's event, if it is held here
    const drawFest = () => {
      festBox.textContent = '';
      if (!fest) return;
      const e = fest.e, joined = Game.state.fest.joined;
      festBox.appendChild(h('div', { class: 'festcard' + (joined ? ' done' : '') }, h('span', { class: 'fic', html: icon(e.ic, 24) }),
        h('div', { class: 'ft' }, h('b', null, e.n), h('small', null, joined ? 'さんか ずみ。スタンプを もらいました' : e.d)),
        joined ? h('span', { class: 'stamp', html: icon('check', 18) }) : btn('さんか', { cls: 'small', sound: 'select', onclick: join })));
    };
    const join = async () => {
      const res = Game.joinFest();
      if (!res || !alive) return;
      sfx('fanfare'); confetti(gap, 60);
      for (const a of dio.actors) if (!pair.includes(a)) a.react('cheer', 'joy', 2.6);
      drawFest(); fit();
      const g = res.gift, n = Game.state.stamps[res.e.id];
      await dialog({ title: `「${res.e.n}」に さんか！`, body: h('div', { class: 'festgot' }, h('span', { class: 'bigstamp', html: icon(res.e.ic, 44) }),
        h('p', null, `スタンプを もらいました（${n}こめ）`),
        h('p', { class: 'gift' }, h('span', { html: icon('gift', 18) }), g.money ? `さんかしょう：${yen(g.money)}` : g.food && FOOD_BY_ID[g.food] ? `おみやげ：${FOOD_BY_ID[g.food].n} ×${g.n}` : 'みんなの きぶんが あがりました'),
        h('p', { class: 'note' }, '島の みんなの きぶんも すこし あがりました。')), buttons: [{ label: 'やったー', cls: 'leaf', value: true }] });
    };
    draw(); drawFest();
    const chat = setInterval(() => {
      if (!alive || document.querySelector('#layer .scrim')) return;
      if (!conv && dio.actors.length >= 2 && performance.now() > nextConv) { startConv(); if (!conv) nextConv = performance.now() + 1500; return; }
      if (bub.shown || !dio.actors.length) return;
      const idle = dio.actors.filter((a) => !pair.includes(a));
      if (idle.length && Math.random() < (conv ? 0.08 : 0.25)) talk(idle[Math.floor(Math.random() * idle.length)], false);
    }, 1100);
    fit();
    window.addEventListener('resize', fit);
    return { leave() { alive = false; clearInterval(chat); if (conv) conv.cancel(); stopVoice(); bub.dispose(); bubs.a.dispose(); bubs.b.dispose(); PlaceView.onActor = null; window.removeEventListener('resize', fit); } };
  },
});
