// A resident's room: watch them live, answer their requests, feed them, and redecorate.
import { h, btn, toast, dialog, confirmDialog, confetti } from '../dom.js';
import { icon } from '../icons.js';
import { registerScreen, go } from '../router.js';
import { guidePill, guideNext } from '../guide.js';
import { Stage } from '../../gfx/stage.js';
import { RoomView } from '../../gfx/roomview.js';
import { Game } from '../../core/state.js';
import { speak, stopVoice } from '../../audio/voice.js';
import { sfx } from '../../audio/sfx.js';
import { classify } from '../../data/personality.js';
import { FOOD_BY_ID } from '../../data/foods.js';
import { statusOf, advance, reqLine, reqHint, monologue, moodWord, fullWord, pickFrom, recall, isAsleep, REQ_INFO, PLACE_NAMES, TRIP_PLACES, TALKS, dayPhase } from '../../model/life.js';
import { confessScript, apologyScript, introScript } from '../../model/talk.js';
import { CONFESS_WAYS, APOLOGY_WAYS } from '../../data/scenes.js';
import { bondWord, compat, compatWord } from '../../model/relations.js';
import { ITEM, variantName } from '../../model/wardrobe.js';
import { pickResident, waySheet } from '../social.js';
import { THANKS, DECLINE, WRONG_FOOD, PET_LINES, PET_DONE, OUTING_LINES, LOST_THINGS, SEARCH_MISS, SEARCH_HIT, TALK_HIT, TALK_MISS } from '../../data/requests.js';
import { FOOD_REACT, FOOD_LINES, FOOD_CAT, ROOM_LINES, lineOf, roomTasteOf, furniPrice, furniName, ownsFurni, ownsFurniShape, ownsSurf, interiorStats,
  FURNI_BY_ID, furniOf, FSLOTS, FSLOT_BY_ID, WALLS, FLOORS, SURF_BY_ID, MOOD_BY_ID, fcolorCount, fcolorName, fcolors } from '../../model/home.js';
import { FRARE } from '../../data/interior.js';
import { foodThumb, furniThumb, surfThumb, setFurniThumb, drawBig, itemThumb } from '../thumbs.js';
import { rewardDialog, statusChip, headBubble, floaty, faceDot, yen, UNIT } from '../lifeui.js';
import { moneyChip } from './wardrobe.js';

const clone = (o) => JSON.parse(JSON.stringify(o));
const rnd = (l) => l[Math.floor(Math.random() * l.length)];
const fillNick = (s, r, vars = {}) => { let t = s.replace(/\{nick\}/g, r.nick || r.name); for (const k in vars) t = t.split('{' + k + '}').join(vars[k]); return t; };
const ACT_LABEL = { hungry: 'ごはん', crave: 'ごはん', clothes: 'きせかえ', hat: 'きせかえ', goods: 'きせかえ', room: 'もようがえ', photo: 'カメラ', talk: 'きいてみる', lost: 'さがす', outing: 'おくりだす', pet: 'なでる', friend: 'しょうかい', fight: 'さくせん', love: 'おうえん', date: 'おくりだす' };
const PLACE_IC = { park: 'island', cafe: 'food', plaza: 'star' };

function fitDio(el, dio, topEl, bottomEl) {
  const fr = el.getBoundingClientRect();
  dio.setRect((topEl.getBoundingClientRect().bottom - fr.top) / fr.height, (bottomEl.getBoundingClientRect().top - fr.top) / fr.height);
}

// ------------------------------------------------------------------ sheets
function pantrySheet(r, want) {
  const foods = Object.keys(Game.pantry).filter((id) => FOOD_BY_ID[id]);
  foods.sort((a, b) => (a === want ? -1 : b === want ? 1 : 0));
  const body = h('div', { class: 'pantry' });
  if (want) body.appendChild(h('p', { class: 'note center' }, `「${FOOD_BY_ID[want].n}」が食べたいみたい。${Game.pantry[want] ? '' : '\n（れいぞうこには ないようです）'}`));
  return dialog({
    title: 'なにをあげる？', bottom: true, body,
    buttons: foods.length ? [{ label: 'やめる', cls: 'paper', value: null }] : [{ label: 'やめる', cls: 'paper', value: null }, { label: '食料品店へ', cls: 'leaf', ic: 'shop', value: 'shop' }],
    onOpen(close) {
      if (!foods.length) { body.appendChild(h('div', { class: 'empty small' }, h('span', { class: 'bigic', html: icon('fridge', 44) }), h('b', null, 'れいぞうこが からっぽ'), h('p', null, '食料品店で たべものを買ってきましょう。'))); return; }
      const grid = h('div', { class: 'fgrid' });
      for (const id of foods) {
        const f = FOOD_BY_ID[id];
        const card = h('button', { class: 'fcard tap' + (id === want ? ' want' : ''), type: 'button', dataset: { sfx: 'select' } }, foodThumb(id), h('span', { class: 'nm' }, f.n), h('span', { class: 'cnt' }, '×' + Game.pantry[id]), id === want ? h('span', { class: 'wantmark' }, 'これ！') : null);
        card.addEventListener('click', () => close(id));
        grid.appendChild(card);
      }
      body.appendChild(grid);
    },
  });
}

function talkSheet(r, q) {
  const [worry, answers] = TALKS[q.topic % TALKS.length];
  const order = [0, 1, 2].sort((a, b) => ((q.t + a * 7) % 3) - ((q.t + b * 7) % 3));
  const body = h('div', { class: 'talk' }, h('div', { class: 'whosay' }, faceDot(r, 56), h('div', { class: 'bubble' }, fillNick(worry, r))), h('p', { class: 'note center' }, 'なんて こたえる？'));
  return dialog({
    title: `${r.name} のなやみ`, body, buttons: [], dismiss: true,
    onOpen(close) {
      for (const i of order) body.appendChild(btn(answers[i], { cls: 'wide paper ans', sound: 'select', onclick: () => close(i) }));
      body.appendChild(btn('あとで', { cls: 'small paper later', sound: 'back', onclick: () => close(null) }));
    },
  });
}

function placeSheet(r, title = 'どこへ おくりだす？', note = '30分ほどで 帰ってきます。') {
  const body = h('div', { class: 'places' });
  return dialog({
    title, bottom: true, body, buttons: [{ label: 'やめる', cls: 'paper', value: null }],
    onOpen(close) {
      for (const p of TRIP_PLACES) {
        const b = h('button', { class: 'placebtn tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { class: 'pic', html: icon(PLACE_IC[p], 28) }), h('b', null, PLACE_NAMES[p]), h('small', null, { park: 'のんびり さんぽ', cafe: 'ひとやすみ', plaza: 'にぎやかに' }[p]));
        b.addEventListener('click', () => close(p));
        body.appendChild(b);
      }
      body.appendChild(h('p', { class: 'note center' }, note));
    },
  });
}

// three presents; the caretaker picks one
const BDAY_LINES = ['わあ…！ おぼえてて くれたの！？ ありがとう！', 'たんじょうび、じぶんでも わすれてた…。うれしい！', 'こ、これ もらって いいの！？ いっしょう だいじに する！', 'ことしで いちばん いい日に なりました。ありがとう！', 'プレゼント！ あける まえから もう うれしい！', 'としを とるのも わるくないね。ありがとう、管理人さん。'];
function birthdaySheet(r, gifts) {
  const body = h('div', { class: 'bday' }, h('div', { class: 'whosay' }, faceDot(r, 56), h('div', { class: 'bubble' }, 'きょうは たんじょうび なんだ。えへへ。')), h('p', { class: 'note center' }, 'プレゼントを ひとつ えらんで わたそう。'));
  return dialog({
    title: `${r.name} の たんじょうび`, body, buttons: [{ label: 'あとで', cls: 'paper', value: null }],
    onOpen(close) {
      const row = h('div', { class: 'gifts' });
      gifts.forEach((g, i) => {
        const name = g.kind === 'food' ? FOOD_BY_ID[g.id].n : g.kind === 'wear' ? ITEM[g.pick[0]].n : furniName(g.pick);
        const sub = g.kind === 'food' ? 'だいこうぶつ' : g.kind === 'wear' ? 'あたらしい ふく' : 'あたらしい かぐ';
        const b = h('button', { class: 'giftcard tap', type: 'button', dataset: { sfx: 'select' }, style: { animationDelay: i * 0.08 + 's' } },
          h('span', { class: 'ribbon', html: icon('gift', 16) }), g.kind === 'food' ? foodThumb(g.id) : g.kind === 'wear' ? itemThumb(g.pick) : furniThumb(g.pick), h('b', null, name), h('small', null, sub));
        b.addEventListener('click', () => close(g));
        row.appendChild(b);
      });
      body.appendChild(row);
    },
  });
}

// ------------------------------------------------------------------ room
registerScreen('room', {
  mount(el, params) {
    const r = Game.resident(params.id);
    if (!r) { setTimeout(() => go('roster', {}, { instant: true }), 0); return {}; }
    let alive = true, busy = false;
    advance(r);
    const dio = RoomView.open(r);
    Stage.setView(dio);
    el.classList.toggle('night', dayPhase() === 0);
    const away = RoomView.away;
    if (!away) Game.keepHome(r.id);
    if (params.fresh && RoomView.actor) RoomView.actor.place({ ...RoomView.S.front, anim: 'wave', ex: 'joy', dur: [4.5, 5.5] });

    const money = moneyChip();
    const stat = h('small');
    const top = h('div', { class: 'topbar' },
      btn('', { cls: 'round paper', ic: 'back', aria: 'アパートへ', sound: 'back', onclick: () => go('roster') }),
      h('div', { class: 'ttl' }, `${r.name} のへや`, stat), money);
    const fullBar = h('i'), moodBar = h('i'), fullTxt = h('small'), moodTxt = h('small'), heartTxt = h('b');
    const meters = h('div', { class: 'meters' },
      h('div', { class: 'meter full' }, h('span', { html: icon('food', 15) }), h('div', { class: 'mbar' }, fullBar), fullTxt),
      h('div', { class: 'meter mood' }, h('span', { html: icon('smile', 15) }), h('div', { class: 'mbar' }, moodBar), moodTxt),
      h('div', { class: 'meter heart' }, h('span', { html: icon('heart', 14) }), heartTxt));
    const layer = h('div', { class: 'labels' });
    const bub = headBubble(layer), fbub = headBubble(layer);
    const gap = h('div', { class: 'gap' });
    const reqBox = h('div', { class: 'reqbox' });
    const abtn = (label, ic, fn, cls = '') => { const b = h('button', { class: 'abtn tap ' + cls, type: 'button', dataset: { sfx: 'select' } }, h('span', { class: 'bub', html: icon(ic, 24) }), h('span', null, label)); b.addEventListener('click', fn); return b; };
    const bar = h('div', { class: 'actbar' });
    el.append(top, meters, gap, reqBox, bar, layer);
    // the caretaker's very first wish: say what to look out for
    let pill = null;
    const drawPill = () => {
      if (pill) { pill.remove(); pill = null; }
      const next = guideNext(); if (!next || next.id !== 'wish' || away || Game.state.stats.solved > 0) return;
      pill = guidePill(r.life.req ? 'おねがいが きました。下の カードを タップ！' : 'もうすぐ おねがいを 言いだします…');
      if (pill) gap.appendChild(pill);
    };
    drawPill(); window.addEventListener('life:requests', drawPill); window.addEventListener('guide:step', drawPill);

    const headPt = () => RoomView.headPoint();
    const say = (line, { ms = 0, voice = true, cls = '', tap = null } = {}) => {
      if (!alive || !RoomView.actor) return;
      let dur = 1.6;
      if (voice) { const res = speak(line, r.voice, { onMouth: (o) => { if (alive && RoomView.actor) RoomView.actor.char.setMouth(o); }, onEnd: () => {} }); dur = res.duration || 1.6; }
      bub.show(line, { ms: ms || Math.max(2600, dur * 1000 + 1500), point: headPt, tap, cls });
      nextChat = performance.now() + 9000 + Math.random() * 7000;
    };
    let nextChat = performance.now() + 2500;
    dio.tickers.push(() => { bub.place(); fbub.place(); });

    // ---- what is shown
    const refresh = () => {
      if (!alive) return;
      const l = r.life, st = statusOf(r);
      stat.textContent = ''; stat.appendChild(statusChip(r));
      fullBar.style.width = Math.max(4, l.full) + '%'; moodBar.style.width = Math.max(4, l.mood) + '%';
      fullBar.parentNode.classList.toggle('low', l.full < 25); moodBar.parentNode.classList.toggle('low', l.mood < 28);
      fullTxt.textContent = fullWord(l.full); moodTxt.textContent = moodWord(l.mood); heartTxt.textContent = r.heart;
      reqBox.textContent = '';
      const q = l.req;
      if (away) {
        reqBox.appendChild(h('div', { class: 'reqcard away' }, h('span', { class: 'ric', html: icon('walk', 26) }),
          h('div', { class: 'rt' }, h('b', null, `${PLACE_NAMES[st.where]}に おでかけ中`), h('small', null, 'そのうち 帰ってきます。るすのあいだに もようがえも できます。')),
          btn('見にいく', { cls: 'small leaf', sound: 'select', onclick: () => go(TRIP_PLACES.includes(st.where) ? 'place' : 'island', { kind: st.where }) })));
      } else if (Game.birthdayDue(r)) {
        reqBox.appendChild(h('div', { class: 'reqcard bday' }, h('span', { class: 'ric', html: icon('cake', 26) }),
          h('div', { class: 'rt' }, h('b', null, 'きょうは たんじょうび！'), h('small', null, 'プレゼントを わたして おいわい しよう')),
          btn('おいわい', { cls: 'small', sound: 'select', onclick: () => birthday() })));
      } else if (q) {
        const info = REQ_INFO[q.type];
        const extra = q.type === 'lost' ? `（${q.tries.length}かしょ さがした）` : q.type === 'pet' ? `（${q.n} / 5）` : '';
        reqBox.appendChild(h('div', { class: 'reqcard' }, h('span', { class: 'ric', html: icon(info.ic, 26) }),
          h('div', { class: 'rt' }, h('b', null, info.n), h('small', null, reqHint(r, q) + extra)),
          h('div', { class: 'rb' }, btn(ACT_LABEL[q.type], { cls: 'small', sound: 'select', onclick: () => solve() }),
            h('button', { class: 'no tap', type: 'button', dataset: { sfx: 'back' }, onclick: () => decline() }, 'ことわる'))));
      }
      bar.querySelectorAll('.abtn').forEach((b) => b.classList.remove('hot'));
      if (q && !away) { const key = { hungry: 0, crave: 0, clothes: 1, hat: 1, goods: 1, photo: 1, room: 2, outing: 3 }[q.type]; if (key != null && bar.children[key]) bar.children[key].classList.add('hot'); }
      fitDio(el, dio, meters, reqBox.firstChild ? reqBox : bar);
    };
    const showRequest = (voice = true) => { const q = r.life.req; if (q && !away) say(reqLine(r, q), { voice, cls: 'req', tap: q.type === 'lost' || q.type === 'pet' ? null : () => solve() }); };

    // ---- actions
    const guard = (needAwake = true) => {
      if (busy) return false;
      if (away) { sfx('error'); toast(`${r.name} は おでかけ中です`); return false; }
      if (needAwake && statusOf(r).key === 'sleep') { sfx('tick'); toast('ぐっすり ねています。そっとしておこう'); return false; }
      return true;
    };
    const thank = async (rw, line) => { if (!rw || !alive) return; await rewardDialog(r, rw, { line }); if (!alive) return; money.refresh(); refresh(); RoomView.refresh(); };

    const feed = async () => {
      if (!guard()) return;
      const q = r.life.req, want = q && q.type === 'crave' ? q.food : null;
      const food = await pantrySheet(r, want);
      if (!alive || !food) return;
      if (food === 'shop') { go('grocer', { from: 'room', id: r.id }); return; }
      if (r.life.full >= 96 && !(q && (q.type === 'hungry' || q.type === 'crave'))) { sfx('tick'); say('いまは おなかいっぱい…。きもちだけ いただくね。'); return; }
      const res = Game.feed(r.id, food);
      if (!res) return;
      busy = true; bub.hide(); refresh();
      sfx('pop');
      RoomView.eat(food, () => {
        busy = false;
        if (!alive) return;
        const R = res.info, name = FOOD_BY_ID[food].n;
        RoomView.react(R.anim, R.ex, 2.4);
        sfx(res.reaction === 'hate' || res.reaction === 'meh' ? 'back' : 'success');
        if (res.reaction === 'love') confetti(gap, 26);
        let line = lineOf(FOOD_LINES, res.reaction, r, { food: name }, Game.state.stats.fed);
        if (res.wrong) line = fillNick(rnd(WRONG_FOOD), r, { food: FOOD_BY_ID[q.food].n });
        say(line);
        floaty(layer, headPt(), `<b>${R.label}</b>`, 'tag ' + res.reaction);
        refresh();
        if (res.reward) setTimeout(() => thank(res.reward, pickFrom(THANKS, r, r.life.done)), 1900);
      });
    };
    const dress = (photo = false) => { if (busy) return; go('dressup', { id: r.id, from: 'room', photo }); };
    const decor = (slot = null) => { if (busy) return; go('decor', { id: r.id, slot }); };
    const outing = async (fixed = null) => {
      if (!guard()) return;
      const q = r.life.req;
      if (q && q.type !== 'outing') { sfx('tick'); toast('さきに おねがいを きいてあげよう'); return; }
      const place = fixed || await placeSheet(r);
      if (!alive || !place) return;
      busy = true;
      const res = Game.sendOut(r.id, place);
      sfx('success');
      say(rnd(OUTING_LINES));
      if (RoomView.actor) RoomView.actor.call({ ...RoomView.S.front, anim: 'wave', ex: 'joy', dur: [9, 9], gait: 'skip' });
      setTimeout(async () => {
        if (!alive) return;
        if (res.reward) await rewardDialog(r, res.reward, { line: pickFrom(THANKS, r, r.life.done) });
        if (alive) go('room', { id: r.id });
      }, 2300);
    };
    const talk = async () => {
      if (!guard()) return;
      const q = r.life.req;
      const i = await talkSheet(r, q);
      if (!alive || i == null) return;
      const res = Game.answerTalk(r.id, i);
      if (!res) return;
      RoomView.react(res.hit ? 'happy' : 'nod', res.hit ? 'joy' : 'smile', 2.2);
      sfx(res.hit ? 'success' : 'select');
      const line = fillNick(rnd(res.hit ? TALK_HIT : TALK_MISS), r);
      say(line);
      refresh();
      setTimeout(() => thank(res.reward, line), 1900);
    };
    const pet = () => {
      if (busy || !RoomView.actor) return;
      const st = statusOf(r);
      if (st.key === 'sleep') { sfx('tick'); say(monologue(r, 'sleep', Math.floor(Math.random() * 99)), { voice: false, cls: 'zz' }); return; }
      const q = r.life.req;
      if (q && q.type === 'pet') {
        const res = Game.pet(r.id);
        sfx('heart');
        floaty(layer, headPt(), icon('heart', 26), 'heart');
        RoomView.react('nod', 'joy', 1.2);
        if (res.reward) { const line = rnd(PET_DONE); say(line); confetti(gap, 20); refresh(); setTimeout(() => thank(res.reward, line), 1700); }
        else { say(fillNick(PET_LINES[(res.n - 1) % PET_LINES.length], r), { voice: res.n === 1 }); refresh(); }
        return;
      }
      sfx('pop');
      RoomView.react(rnd(['wave', 'nod', 'happy']), 'smile', 1.5);
      if (q && Math.random() < 0.6) { showRequest(); return; }
      const ht = Math.random() < 0.35 ? heartTalk() : null;
      say(ht || monologue(r, st.key === 'req' ? 'idle' : st.key, Math.floor(Math.random() * 999)));
    };
    const search = (slot) => {
      const q = r.life.req;
      const name = FSLOT_BY_ID[slot] ? FSLOT_BY_ID[slot].n : '';
      if (busy || away || !q || q.type !== 'lost') {
        sfx('pop');
        const s = RoomView.room.slots[slot];
        if (s) fbub.show(FURNI_BY_ID[s.pick[0]].n, { ms: 1400, point: () => RoomView.slotPoint(slot), cls: 'mini' });
        return;
      }
      const thing = LOST_THINGS[q.thing % LOST_THINGS.length];
      bub.hide();
      const res = Game.searchLost(r.id, slot);
      if (!res) return;
      if (res.hit) {
        sfx('success');
        fbub.show(`${thing} はっけん！`, { ms: 2200, point: () => RoomView.slotPoint(slot), cls: 'mini hit' });
        RoomView.react('jump', 'joy', 2.2);
        const line = fillNick(rnd(SEARCH_HIT), r, { thing });
        say(line);
        confetti(gap, 22);
        refresh();
        setTimeout(() => thank(res.reward, line), 1900);
      } else {
        sfx('tick');
        fbub.show(fillNick(SEARCH_MISS[(res.n + slot.length) % SEARCH_MISS.length], r, { slot: name, thing }), { ms: 2000, point: () => RoomView.slotPoint(slot), cls: 'mini' });
        RoomView.react('shake', 'think', 1.2);
        refresh();
      }
    };
    const decline = async () => {
      if (busy) return;
      if (!(await confirmDialog('おねがいを ことわる？', 'ちょっとだけ しょんぼりします。', { ok: 'ことわる', cancel: 'やめる' }))) return;
      if (!alive) return;
      Game.declineRequest(r.id);
      RoomView.react('sad', 'sad', 2.2);
      say(fillNick(rnd(DECLINE), r));
      refresh(); RoomView.refresh();
    };
    // ---- other people
    const partner = (q) => {
      const o = Game.resident(q.with);
      if (!o) { Game.declineRequest(r.id); refresh(); return null; }
      if (isAsleep(o)) { sfx('tick'); toast(`${o.name} は いま ねています。おきてからに しよう`); return null; }
      return o;
    };
    const introduce = async () => {
      if (!guard()) return;
      const mine = Object.fromEntries(Game.relationsOf(r.id).map((e) => [e.id, e]));
      const list = Game.residents.filter((o) => o !== r && !isAsleep(o) && !(mine[o.id] && (mine[o.id].fight || mine[o.id].stage >= 1)));
      list.sort((a, b) => (mine[a.id] ? 1 : 0) - (mine[b.id] ? 1 : 0));
      const id = await pickResident('だれを しょうかい する？', list, { note: 'うまく いくかは、ふたりの あいしょう しだい。', hint: (o) => (mine[o.id] ? bondWord(mine[o.id]) : 'まだ 話したことが ない'),
        empty: Game.residents.length < 2 ? 'ほかの住人が まだ いません' : 'いま しょうかい できる人が いません' });
      if (!alive || !id) return;
      const res = Game.introduce(r.id, id); if (!res) return;
      go('scene', { kind: 'intro', id: r.id, other: id, place: 'plaza', script: introScript(r, res.other, { quality: res.quality }), result: res.quality, reward: res.reward });
    };
    const makeUp = async () => {
      if (!guard()) return;
      const q = r.life.req, o = partner(q); if (!o) return;
      const i = await waySheet({ title: 'なかなおり さくせん', who: r, line: `${o.name}と なかなおり したい…。どうしたら いいかな。`, ways: APOLOGY_WAYS, note: `どれが きくかは ${o.name} の せいかく しだい。` });
      if (!alive || i == null) return;
      const res = Game.mediateFight(r.id, i); if (!res) return;
      go('scene', { kind: 'apology', id: r.id, other: o.id, place: 'park', script: apologyScript(r, o, { approach: i, ok: res.ok }), result: res.ok, reward: res.reward });
    };
    const confess = async () => {
      if (!guard()) return;
      const q = r.life.req, o = partner(q); if (!o) return;
      const i = await waySheet({ title: '告白 だいさくせん', who: r, line: `${o.name}に きもちを つたえたい。…どうやって 言おう？`, ways: CONFESS_WAYS, note: 'けっかは だれにも わかりません。', cancel: 'まだ 早いかも' });
      if (!alive || i == null) return;
      const place = await placeSheet(r, 'どこで つたえる？', 'ばしょで けっかは かわりません。すきな ところを どうぞ。');
      if (!alive || !place) return;
      const taken = !!Game.socialIndex().lover[o.id];
      const res = Game.confessLove(r.id, i, place); if (!res) return;
      go('scene', { kind: 'confess', id: r.id, other: o.id, place, script: confessScript(r, o, { approach: i, ok: res.ok, taken }), result: res.ok, reward: res.reward, final: res.final });
    };
    const dateOut = async () => {
      if (!guard()) return;
      const q = r.life.req, o = partner(q); if (!o) return;
      const place = await placeSheet(r, `${o.name}と どこへ 行く？`, '40分ほど ふたりで すごします。');
      if (!alive || !place) return;
      busy = true;
      const res = Game.sendDate(r.id, place); if (!res) { busy = false; return; }
      sfx('success');
      const line = `${o.name}と ${PLACE_NAMES[place]}！ いってきます！`;
      say(line);
      if (RoomView.actor) RoomView.actor.call({ ...RoomView.S.front, anim: 'wave', ex: 'joy', dur: [9, 9], gait: 'skip' });
      setTimeout(async () => { if (!alive) return; await rewardDialog(r, res.reward, { line: 'デートの だんどり、ありがとう！' }); if (alive) go('room', { id: r.id }); }, 2300);
    };
    const birthday = async () => {
      if (busy || away || !Game.birthdayDue(r)) return;
      if (statusOf(r).key === 'sleep') { sfx('tick'); toast('ねています。おきたら おいわい しよう'); return; }
      const gift = await birthdaySheet(r, Game.birthdayGifts(r.id));
      if (!alive || !gift) return;
      const rw = Game.celebrate(r.id, gift); if (!rw) return;
      sfx('fanfare'); confetti(gap, 70);
      RoomView.react('jump', 'joy', 3);
      const line = fillNick(rnd(BDAY_LINES), r);
      say(line);
      refresh();
      setTimeout(async () => { if (!alive) return; await rewardDialog(r, rw, { line, title: 'おたんじょうび おめでとう！' }); if (alive) { money.refresh(); refresh(); RoomView.refresh(); } }, 2200);
    };
    // someone is on their mind
    const heartTalk = () => {
      const rs = Game.relationsOf(r.id).filter((e) => Game.resident(e.id));
      const nm = (e) => Game.resident(e.id).name, salt = Math.floor(Math.random() * 999);
      const f = rs.find((e) => e.fight); if (f) return monologue(r, 'fight', salt, nm(f));
      const hb = recall(r, 'heartbreak', Date.now(), 24) || recall(r, 'rejected', Date.now(), 24);
      if (hb && Game.resident(hb.x)) return monologue(r, 'heartbreak', salt, Game.resident(hb.x).name);
      const opts = [];
      for (const e of rs) { if (e.stage === 3) opts.push(['lover', e], ['lover', e]); else if (e.iLike) opts.push(['crush', e], ['crush', e]); else if (e.rival) opts.push(['rival', e]); else if (e.stage >= 1) opts.push(['friend', e]); }
      if (!opts.length) return null;
      const [k, e] = opts[Math.floor(Math.random() * opts.length)];
      return monologue(r, k, salt, nm(e));
    };
    const solve = () => {
      const q = r.life.req; if (!q) return;
      const t = q.type;
      if (t === 'hungry' || t === 'crave') feed();
      else if (t === 'clothes' || t === 'hat' || t === 'goods') dress();
      else if (t === 'photo') { if (!busy) go('photo', { id: r.id, from: 'room' }); }
      else if (t === 'room') decor(q.slot);
      else if (t === 'talk') talk();
      else if (t === 'outing') outing(q.place);
      else if (t === 'lost') { sfx('tick'); toast('あやしい家具を タップして さがそう'); }
      else if (t === 'pet') { sfx('tick'); toast(`${r.name} を タップして なでよう`); }
      else if (t === 'friend') introduce();
      else if (t === 'fight') makeUp();
      else if (t === 'love') confess();
      else if (t === 'date') dateOut();
    };

    bar.append(abtn('ごはん', 'food', feed), abtn('きせかえ', 'hanger', () => dress()), abtn('もようがえ', 'brush', () => decor()), abtn('おでかけ', 'walk', () => outing()), abtn('カード', 'card', () => go('profile', { id: r.id, from: 'room' })));
    RoomView.onActor = pet;
    RoomView.onFurni = search;
    refresh();

    // greeting / request bubble shortly after entering
    const t0 = setTimeout(() => {
      if (!alive || away) return;
      if (params.fresh) { RoomView.react('happy', 'joy', 2.4); confetti(gap, 30); say(r.phrase ? `${r.phrase}。きょうから よろしくね！` : 'きょうから よろしくおねがいします！'); return; }
      if (Game.birthdayDue(r) && statusOf(r).key !== 'sleep') { RoomView.react('happy', 'joy', 2); say('きょうは たんじょうび なんだ。えへへ。'); return; }
      if (r.life.req) showRequest();
      else if (statusOf(r).key === 'sleep') say('すー…すー…', { voice: false, cls: 'zz', ms: 4000 });
    }, 900);
    // small talk to themselves; the request bubble comes back now and then
    const chat = setInterval(() => {
      if (!alive || away || busy || bub.shown || performance.now() < nextChat || document.querySelector('#layer .scrim')) return;
      const st = statusOf(r);
      if (st.key === 'req') showRequest(false);
      else if (st.key === 'sleep') say(Math.random() < 0.5 ? 'すー…すー…' : monologue(r, 'sleep', Math.floor(Math.random() * 99)), { voice: false, cls: 'zz' });
      else { const ht = st.key !== 'hungry' && Math.random() < 0.38 ? heartTalk() : null; say(ht || monologue(r, st.key, Math.floor(Math.random() * 999)), { voice: false, cls: 'mono' }); }
    }, 1000);
    const onReq = (e) => { if (e.detail.includes(r.id) && alive && !busy) { refresh(); RoomView.refresh(); setTimeout(() => showRequest(), 600); } };
    const onTick = () => { if (!alive) return; if (!away) Game.keepHome(r.id); if (!busy) { advance(r); refresh(); } };
    const onResize = () => refresh();
    window.addEventListener('life:requests', onReq); window.addEventListener('life:tick', onTick); window.addEventListener('resize', onResize);
    return { leave() { alive = false; clearTimeout(t0); clearInterval(chat); stopVoice(); bub.dispose(); fbub.dispose(); RoomView.onActor = RoomView.onFurni = null;
      window.removeEventListener('life:requests', onReq); window.removeEventListener('life:tick', onTick); window.removeEventListener('resize', onResize);
      window.removeEventListener('life:requests', drawPill); window.removeEventListener('guide:step', drawPill); } };
  },
});

// ------------------------------------------------------------------ redecorating
const SURF_TABS = [{ id: 'wallpaper', n: 'かべ紙', key: 'wall', list: WALLS }, { id: 'floor', n: 'ゆか', key: 'floor', list: FLOORS }];
const RE = { love: ['happy', 'joy'], like: ['nod', 'smile'], ok: ['think', 'neutral'], meh: ['shake', 'sad'] };

function orderSheet(pick, cost) {
  const it = FURNI_BY_ID[pick[0]];
  const canvas = h('canvas', { class: 'bigthumb wait', width: 300, height: 300 });
  const poor = Game.money < cost;
  return dialog({
    title: it.n, bottom: true,
    body: h('div', { class: 'sheet compact' }, canvas, h('div', { class: 'vname' }, `${fcolorName(it.pal, pick[1])} の色ちがい`),
      h('div', { class: 'buyline' }, h('span', null, 'とりよせ'), h('span', { class: 'pr' }, h('span', { class: 'coin', html: icon('coin', 14) }), yen(cost)), poor ? h('em', null, `あと ${yen(cost - Game.money)} ${UNIT} たりません`) : null)),
    buttons: [{ label: 'やめる', cls: 'paper', value: null }, { label: 'とりよせる', cls: poor ? 'off' : '', ic: 'truck', sound: 'none', keep: true, onclick: (close) => {
      if (Game.buyFurni(pick, cost) !== 'ok') { sfx('error'); return false; }
      sfx('coins'); close(true); return false;
    } }],
    onOpen() { drawBig(canvas, 'furni', pick); },
  });
}

registerScreen('decor', {
  mount(el, params) {
    const r = Game.resident(params.id);
    if (!r) { setTimeout(() => go('roster', {}, { instant: true }), 0); return {}; }
    let alive = true;
    let base = JSON.stringify(r.room), work = clone(r.room);
    const dio = RoomView.open(r);
    Stage.setView(dio);
    el.classList.toggle('night', dayPhase() === 0);
    if (!RoomView.away) Game.keepHome(r.id, 10);
    const own = Game.interior;
    const q = r.life.req && r.life.req.type === 'room' ? r.life.req : null;
    let tab = params.slot || (q ? q.slot : 'bed');
    if (params.pick && ownsFurni(own, params.pick)) { const it = FURNI_BY_ID[params.pick[0]]; tab = it.slot; work.f[it.slot] = params.pick.slice(); }
    if (params.surf && ownsSurf(own, params.surf)) { const sdef = SURF_BY_ID[params.surf]; tab = sdef.kind === 'wall' ? 'wallpaper' : 'floor'; work[sdef.kind] = params.surf; }
    const changed = () => JSON.stringify(work) !== base;
    const money = moneyChip();
    const layer = h('div', { class: 'labels' });
    const bub = headBubble(layer);
    dio.tickers.push(() => bub.place());
    const okLabel = h('span', null, 'いまのへや');
    const okBtn = h('button', { class: 'btn leaf wide off', type: 'button', dataset: { sfx: 'none' } }, h('span', { html: icon('check', 20) }), okLabel);
    const chips = h('div', { class: 'chips' }), vrow = h('div', { class: 'vrow' }), grid = h('div', { class: 'dgrid furn' });
    const count = h('div', { class: 'fcount' });
    const leave = async () => {
      if (changed() && !(await confirmDialog('もようがえを やめる？', 'まだきめていない もようがえは、もとにもどります。', { ok: 'やめる', cancel: 'つづける' }))) return;
      go('room', { id: r.id });
    };
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: leave }), h('div', { class: 'ttl' }, 'もようがえ', h('small', null, `${r.name} のへや`)), money);
    const gap = h('div', { class: 'gap' });
    const panel = h('div', { class: 'panel dress', style: { height: '46%' } }, chips, vrow, h('div', { class: 'panel-body' }, count, grid), h('div', { class: 'okbar' }, okBtn));
    el.append(top, gap, panel, layer);

    const sync = () => { okBtn.classList.toggle('off', !changed()); okLabel.textContent = changed() ? 'これにきめる' : 'いまのへや'; };
    const preview = (slot) => {
      if (slot === 'wallpaper' || slot === 'floor') RoomView.room.setSurface(slot === 'wallpaper' ? 'wall' : 'floor', work[slot === 'wallpaper' ? 'wall' : 'floor']);
      else { RoomView.room.setFurni(slot, work.f[slot]); RoomView.room.bounce(slot); }
      RoomView.inspect(slot);
      sfx('cloth'); sync();
    };
    const drawChips = () => {
      chips.textContent = '';
      const mk = (id, n) => {
        const c = h('button', { class: 'chip tap' + (tab === id ? ' on' : '') + (q && q.slot === id ? ' worn' : ''), type: 'button', dataset: { sfx: 'tab' } }, n);
        c.addEventListener('click', () => { if (tab === id) return; tab = id; drawChips(); draw(); });
        chips.appendChild(c);
        if (tab === id) requestAnimationFrame(() => c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }));
      };
      for (const s of FSLOTS) mk(s.id, s.n);
      for (const s of SURF_TABS) mk(s.id, s.n);
    };
    const drawColours = () => {
      vrow.textContent = '';
      const st = SURF_TABS.find((s) => s.id === tab);
      if (st) { vrow.classList.add('none'); return; }
      vrow.classList.remove('none');
      const cur = work.f[tab], it = FURNI_BY_ID[cur[0]];
      vrow.appendChild(h('span', { class: 'vl' }, 'いろ'));
      for (let c = 0; c < fcolorCount(it.pal); c++) {
        const have = ownsFurni(own, [it.id, c]);
        const chip = h('button', { class: 'vchip tap' + (cur[1] === c ? ' on' : '') + (have ? '' : ' lock'), type: 'button', dataset: { sfx: 'tick' } }, h('i', { style: { background: fcolors(it.pal, c)[0] } }), fcolorName(it.pal, c), have ? null : h('span', { html: icon('lock', 12) }));
        chip.addEventListener('click', async () => {
          if (!have) {
            const cost = furniPrice([it.id, c], { order: true });
            if (!(await orderSheet([it.id, c], cost)) || !alive) return;
            money.refresh(); toast(`${fcolorName(it.pal, c)} を とりよせました`);
          }
          work.f[tab] = [it.id, c]; preview(tab); draw();
        });
        vrow.appendChild(chip);
      }
    };
    const draw = () => {
      grid.textContent = '';
      const st = interiorStats(own);
      const sdef = SURF_TABS.find((s) => s.id === tab);
      count.textContent = sdef ? `もっている かべ紙・ゆか ${st.surf} / ${st.surfTotal}` : `もっている家具 ${st.shapes} / ${st.shapeTotal} しゅるい`;
      if (q) count.appendChild(h('span', { class: 'wish' }, `おねがい：${FSLOT_BY_ID[q.slot].n}をかえたい`));
      drawColours();
      if (sdef) {
        const list = [...sdef.list].sort((a, b) => ownsSurf(own, b.id) - ownsSurf(own, a.id));
        for (const s of list) {
          const have = ownsSurf(own, s.id);
          const tile = h('button', { class: 'tile tap' + (work[sdef.key] === s.id ? ' on' : '') + (have ? '' : ' locked'), type: 'button', dataset: { sfx: have ? 'none' : 'tick' } }, surfThumb(s.id), h('span', { class: 'tn' }, have ? s.n : '？？？'), have ? null : h('span', { class: 'lk', html: icon('lock', 14) }));
          tile.addEventListener('click', () => {
            if (!have) { toast('インテリア屋に ならぶのを まとう'); return; }
            if (work[sdef.key] === s.id) return;
            work[sdef.key] = s.id; preview(tab); draw();
          });
          grid.appendChild(tile);
        }
        return;
      }
      const cur = work.f[tab];
      const list = furniOf(tab).sort((a, b) => ownsFurniShape(own, b.id) - ownsFurniShape(own, a.id));
      for (const it of list) {
        const have = ownsFurniShape(own, it.id);
        const col = cur[0] === it.id ? cur[1] : have ? own.f[it.id][0] : 0;
        const tile = h('button', { class: 'tile tap' + (cur[0] === it.id ? ' on' : '') + (have ? '' : ' locked'), type: 'button', dataset: { sfx: have ? 'none' : 'tick' } },
          furniThumb([it.id, col], have ? '' : 'sil'), h('span', { class: 'tn' }, have ? it.n : '？？？'), have ? (it.rare > 2 ? h('span', { class: 'stars' }, '★'.repeat(it.rare - 1)) : null) : h('span', { class: 'lk', html: icon('lock', 14) }));
        tile.addEventListener('click', () => {
          if (!have) { toast('インテリア屋や プレゼントで 手に入ります'); return; }
          if (cur[0] === it.id) return;
          work.f[tab] = [it.id, col]; preview(tab); draw();
        });
        grid.appendChild(tile);
      }
    };
    okBtn.addEventListener('click', () => {
      if (!changed()) { sfx('tick'); return; }
      const res = Game.setRoom(r.id, work);
      base = JSON.stringify(r.room); work = clone(r.room);
      sync();
      const [anim, ex] = RE[res.reaction] || RE.ok;
      sfx(res.reaction === 'meh' ? 'back' : 'success');
      if (res.reaction === 'love') confetti(gap, 30);
      if (RoomView.actor) {
        RoomView.react(anim, ex, 2.6);
        const line = lineOf(ROOM_LINES, res.reaction, r, {}, Game.state.stats.furni + r.life.done);
        const sp = statusOf(r).key === 'sleep';
        if (!sp) { speak(line, r.voice, { onMouth: (o) => { if (alive && RoomView.actor) RoomView.actor.char.setMouth(o); }, onEnd: () => {} }); bub.show(line, { ms: 3600, point: () => RoomView.headPoint() }); }
        else toast('ねているあいだに もようがえ しました');
      } else toast('もようがえ しました。帰ってきたら おどろくかも');
      if (res.reward) setTimeout(async () => { if (!alive) return; await rewardDialog(r, res.reward, { line: pickFrom(THANKS, r, r.life.done) }); if (alive) { money.refresh(); draw(); } }, 1900);
      draw();
    });

    drawChips(); draw(); sync();
    if (changed()) { for (const k of FSLOTS) if (JSON.stringify(work.f[k.id]) !== JSON.stringify(r.room.f[k.id])) RoomView.room.setFurni(k.id, work.f[k.id]); RoomView.room.setSurface('wall', work.wall); RoomView.room.setSurface('floor', work.floor); RoomView.inspect(tab); }
    const fit = () => fitDio(el, dio, top, panel);
    fit();
    window.addEventListener('resize', fit);
    return { leave() { alive = false; stopVoice(); bub.dispose(); window.removeEventListener('resize', fit); } };
  },
});
