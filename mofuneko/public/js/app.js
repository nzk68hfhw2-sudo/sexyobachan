// もふねこ — main app: boot, HUD, care actions, walks, random events.
import { Store, tick, changeStats, addXP, logEvent, bump, rollDay, checkBadges, levelInfo, today } from './store.js';
import { Scene, seasonOf, phaseOf, isNight } from './scene.js';
import { PERSONALITIES, stageOf, STAGES } from './shared/rules.js';
import { FOODS, WALKS, COLLECTION, MISSION_POOL, RARITY } from './data.js';
import { $, $$, h, openSheet, modal, toast, enqueue, fmtTime } from './ui.js';
import { sfx, meow, startPurr, stopPurr, unlockAudio, setSoundEnabled, vibrate } from './audio.js';
import { line, seasonalLine } from './lines.js';
import { runOnboarding } from './onboard.js';
import * as Sheets from './sheets.js';
import { openGames } from './games.js';
import { Chat } from './chat.js';
import { Push } from './push.js';

const app = {
  get s() { return Store.state; },
  scene: null,
  save: () => Store.save(),
  sync: () => Store.sync(),
};
window.mofuneko = app; // handy for debugging in the console

// ---------- helpers shared with other modules ----------
app.say = (text, expr, ms) => {
  app.scene?.say(text, ms);
  if (expr) app.scene?.setOverride(expr, Math.max(1600, Math.min(4000, text.length * 160)));
};
app.meow = (kind) => meow({ pitch: PERSONALITIES[app.s.cat.personality]?.pitch || 1, kind });
app.log = (text) => logEvent(app.s, text);
app.coins = (n, fx = true) => {
  app.s.coins = Math.max(0, app.s.coins + n);
  if (n > 0 && fx) { app.scene?.coinsFx(Math.ceil(n / 8)); sfx.coin(); }
  refreshHUD();
};
app.gainXP = (n) => {
  const before = app.s.levelCache;
  const lv = addXP(app.s, n);
  if (lv) onLevelUp(before, lv);
  refreshHUD();
};
app.bumpM = (key, n = 1) => {
  const done = bump(app.s, key, n);
  for (const d of done) toast(`🎉 ミッションたっせい！「${d.text}」`);
  if (done.length) refreshMissionDot();
  afterChange();
};
app.change = (delta) => { changeStats(app.s, delta); refreshHUD(); };
app.refresh = () => refreshHUD();
app.isBusy = () => !!app.s.walk;

function afterChange() {
  for (const b of checkBadges(app.s)) {
    enqueue(() => modal({ title: 'バッジをもらった！', body: h('div', {}, h('div', { class: 'big-ico' }, b.icon), h('b', {}, b.name), h('div', { class: 'note' }, b.desc)), buttons: [{ label: 'やったー！' }] }));
    sfx.fanfare();
  }
  Store.save();
}
app.afterChange = afterChange;

function onLevelUp(before, lv) {
  sfx.levelUp();
  const reward = lv * 10;
  app.s.coins += reward;
  app.log(`なかよしLvが${lv}になった`);
  const sb = stageOf(before), sa = stageOf(lv);
  app.scene?.hearts(10);
  app.scene?.setOverride('heart', 3000);
  enqueue(() => modal({
    title: `なかよしLv ${lv}！`,
    body: h('div', {},
      h('div', { class: 'big-ico' }, sa !== sb ? '🌟' : '💞'),
      sa !== sb ? h('p', {}, `「${STAGES[sa].name}」にせいちょうした！`, h('br'), '毛がもっとながく、もふもふになったよ') : h('p', {}, '毛がすこしのびて、もっともふもふになった！'),
      h('p', { class: 'note' }, `ごほうび 🪙${reward}`)),
    buttons: [{ label: 'うれしい！' }],
  }));
}

// ---------- view model for the scene ----------
function baseExpr() {
  const s = app.s, st = s.stats;
  if (s.sleeping) return 'sleeping';
  if (st.energy < 20) return 'sleepy';
  if (st.hunger < 18 || st.mood < 22) return 'sad';
  if (st.mood < 35 && s.cat.personality === 'tsun') return 'sulky';
  if (st.mood > 88 && st.hunger > 50) return 'happy';
  return 'normal';
}
function getView() {
  const s = app.s;
  if (!s) return null;
  const lv = s.levelCache;
  return {
    color: s.cat.color, level: lv, stage: stageOf(lv), deco: s.deco, equip: s.equip,
    fluff: s.stats.fluff, mood: s.stats.mood, sleeping: s.sleeping && !s.walk, away: !!s.walk,
    baseExpr: baseExpr(),
  };
}

// ---------- HUD ----------
const statEls = {};
function refreshHUD() {
  const s = app.s;
  if (!s) return;
  $('#catName').textContent = s.cat.name;
  const li = levelInfo(s.xp);
  $('#lv').textContent = li.level;
  $('#xpFill').style.width = `${(li.cur / li.need) * 100}%`;
  $('#coins').textContent = Math.floor(s.coins);
  for (const k of ['hunger', 'mood', 'energy', 'fluff']) {
    const el = statEls[k] ||= $(`.stat[data-k=${k}]`);
    const v = s.stats[k];
    el.querySelector('i').style.width = `${v}%`;
    el.classList.toggle('low', v < 25);
  }
  $('#sleepLabel').textContent = s.sleeping ? 'おきる' : 'ねんね';
  $$('.act').forEach((b) => {
    const a = b.dataset.act;
    b.disabled = !!s.walk && a !== 'dress';
    b.classList.toggle('on', (a === 'brush' && app.scene?.tool === 'brush') || (a === 'sleep' && s.sleeping));
  });
  const away = $('#awayCard');
  if (s.walk) {
    away.hidden = false;
    $('#awayTime').textContent = fmtTime(s.walk.endAt - Date.now());
    $('#awaySub').textContent = `${WALKS.find((w) => w.id === s.walk.id)?.name || ''}へおでかけ中`;
  } else away.hidden = true;
}
function refreshMissionDot() {
  const d = app.s.daily;
  const claimable = d && (d.missions.some((m) => m.done && !m.claimed) || (d.missions.every((m) => m.claimed) && !d.allClaimed));
  $('#missionDot').classList.toggle('on', !!claimable);
}
app.refreshMissionDot = refreshMissionDot;

// ---------- care ----------
function openFeed() {
  const s = app.s;
  const body = h('div', { class: 'list' }, FOODS.map((f) => {
    const have = f.price === 0 ? '∞' : (s.food[f.id] || 0);
    const canUse = f.price === 0 || (s.food[f.id] || 0) > 0;
    const eff = [`おなか+${f.hunger}`, f.mood ? `ごきげん+${f.mood}` : '', f.energy ? `げんき+${f.energy}` : '', f.fluff ? `もふもふ+${f.fluff}` : ''].filter(Boolean).join(' ');
    return h('div', { class: 'row' },
      h('div', { class: 'ico' }, f.icon),
      h('div', { class: 'main' }, h('div', { class: 'ttl' }, f.name, h('span', { class: 'note' }, `  のこり ${have}`)), h('div', { class: 'desc' }, eff), h('div', { class: 'desc' }, f.desc)),
      canUse
        ? h('button', { class: 'btn small', onclick: () => { sheet.close(); feed(f); } }, 'あげる')
        : h('button', { class: 'btn small yellow', disabled: s.coins < f.price, onclick: () => { if (s.coins < f.price) return; app.coins(-f.price, false); sheet.close(); feed(f); } }, `🪙${f.price}`));
  }));
  const sheet = openSheet('ごはん', body);
}

function feed(f) {
  const s = app.s;
  if (s.sleeping) { app.say('すやすや…（ねてるみたい）'); return; }
  if (s.stats.hunger >= 96 && !f.heart) {
    app.say(line(s.cat.personality, 'full'), 'normal');
    if (f.price > 0) s.food[f.id] = (s.food[f.id] || 0) + 1; // keep it
    refreshHUD();
    return;
  }
  if (f.price > 0 && (s.food[f.id] || 0) > 0) s.food[f.id]--;
  app.scene.showBowl(f, 3000);
  sfx.munch(); setTimeout(sfx.munch, 900); setTimeout(sfx.munch, 1800);
  setTimeout(() => {
    app.change({ hunger: f.hunger, mood: f.mood || 0, energy: f.energy || 0, fluff: f.fluff || 0 });
    app.scene.hearts(f.heart ? 8 : 4);
    app.say(line(s.cat.personality, 'fed'), f.heart ? 'heart' : 'happy');
    app.meow('happy');
  }, 3000);
  s.lastFeedAt = Date.now();
  app.gainXP(f.heart ? 6 : 3);
  app.log(`${f.name}をたべた`);
  app.bumpM('feed');
  if (f.treat) app.bumpM('treat');
  Store.sync(); // let the server know the cat is fed (hunger notifications)
}

function toggleBrush() {
  const on = app.scene.tool !== 'brush';
  app.scene.setTool(on ? 'brush' : 'hand');
  $('#toolHint').hidden = !on;
  $('#toolHint').textContent = 'ブラシで ねこを なでるように こすってね';
  if (on) { sfx.pop(); setTimeout(() => { $('#toolHint').hidden = true; }, 2600); }
  refreshHUD();
}

let brushCount = 0;
function onBrush() {
  const s = app.s;
  if (s.sleeping || s.walk) return;
  sfx.brush();
  brushCount++;
  const before = s.stats.fluff;
  app.change({ fluff: 0.9, mood: 0.15 });
  app.bumpM('brush');
  if (brushCount % 12 === 0) app.gainXP(1);
  if (brushCount % 30 === 0) app.log('ブラシでふわふわになった');
  if (before < 100 && s.stats.fluff >= 100) { app.say(line(s.cat.personality, 'brushed'), 'happy'); app.scene.hearts(6); sfx.sparkle(); }
}

let petAcc = 0, petCont = 0, lastPetAt = 0, sulkedAt = 0;
function onPet(dt, tool) {
  const s = app.s;
  if (tool !== 'hand') return;
  startPurr();
  petAcc += dt; petCont += dt;
  lastPetAt = performance.now();
  app.change({ mood: dt * 3.2 });
  const p = s.cat.personality;
  if (p === 'tsun' && petCont > 5 && performance.now() - sulkedAt > 9000) {
    sulkedAt = performance.now();
    app.say(line('tsun', 'petLong'), 'sulky');
  } else if (!app.scene.override) {
    app.scene.setOverride(p === 'amae' || s.stats.mood > 85 ? 'heart' : 'happy', 600);
  }
  if (petCont > 8 && Math.random() < dt * 0.15) app.say(line(p, 'petLong'), 'happy');
  if (petAcc >= 1) {
    petAcc -= 1;
    app.bumpM('petSec');
    if (s.counters.petSec % 5 === 0) app.gainXP(1);
    if (s.counters.petSec % 20 === 0) app.log('いっぱいなでてもらった');
  }
}
setInterval(() => { if (performance.now() - lastPetAt > 350) { stopPurr(); petCont = 0; } }, 300);

function toggleSleep() {
  const s = app.s;
  if (s.sleeping) {
    s.sleeping = false;
    app.say('ふわぁ…おはよ', 'sleepy');
    app.meow('short');
  } else {
    if (s.stats.energy > 88) { app.say(s.cat.personality === 'yancha' ? 'まだねむくない！あそぼ！' : 'まだねむくないにゃ', 'normal'); return; }
    stopPurr();
    s.sleeping = true;
    app.scene.setTool('hand');
    app.bumpM('sleep');
    app.log('ねんねした');
    app.scene.say('おやすみにゃ…', 2000);
  }
  refreshHUD();
  Store.save();
}

// ---------- walks ----------
function openWalk() {
  const s = app.s;
  if (s.sleeping) { app.say('すやすや…（おきてからにしようね）'); return; }
  const body = h('div', {},
    h('p', { class: 'note' }, 'ほんとうの時間でおでかけするよ。かえってくるとおみやげをひろってくる！ながいおさんぽほど、めずらしいものがみつかるかも。'),
    h('div', { class: 'list' }, WALKS.map((w) => h('div', { class: 'row' },
      h('div', { class: 'ico' }, w.min <= 3 ? '🌼' : w.min <= 20 ? '🌳' : '🌲'),
      h('div', { class: 'main' },
        h('div', { class: 'ttl' }, w.name, h('span', { class: 'note' }, `  ${w.min >= 60 ? w.min / 60 + 'じかん' : w.min + 'ふん'}`)),
        h('div', { class: 'desc' }, `おみやげ ${w.finds[0]}${w.finds[1] > w.finds[0] ? '〜' + w.finds[1] : ''}こ ・ げんき-${w.energy}`)),
      h('button', { class: 'btn small mint', disabled: s.stats.energy < w.energy, onclick: () => { sheet.close(); startWalk(w); } }, 'いってらっしゃい')))),
    s.stats.energy < 30 ? h('p', { class: 'note' }, '※ げんきがたりないときは、ねんねさせてあげてね') : null);
  const sheet = openSheet('おさんぽ', body);
}

function startWalk(w) {
  const s = app.s;
  const now = Date.now();
  s.walk = { id: w.id, startAt: now, endAt: now + w.min * 60000 };
  app.scene.setTool('hand');
  stopPurr();
  sfx.door();
  app.meow('happy');
  toast(`${s.cat.name}は「${w.name}」へでかけたよ`);
  app.log(`${w.name}へおさんぽにいった`);
  refreshHUD();
  Store.saveNow();
  Store.sync();
  setTimeout(() => Push.suggest('walk'), 1400);
}

function rollFinds(w, when) {
  const season = seasonOf(new Date(when)), night = isNight(new Date(when));
  const n = w.finds[0] + Math.floor(Math.random() * (w.finds[1] - w.finds[0] + 1));
  const out = [];
  for (let i = 0; i < n; i++) {
    const r = Math.random() * 100;
    const rarity = r < w.weights[0] ? 1 : r < w.weights[0] + w.weights[1] ? 2 : 3;
    let pool = COLLECTION.filter((c) => c.rarity === rarity && (!c.season || c.season === season) && (!c.night || night));
    // seasonal / night items get a boost so they are findable
    const special = pool.filter((c) => c.season || c.night);
    if (special.length && Math.random() < 0.45) pool = special;
    if (!pool.length) pool = COLLECTION.filter((c) => c.rarity === 1 && !c.season && !c.night);
    out.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return out;
}

function finishWalk() {
  const s = app.s;
  const w = WALKS.find((x) => x.id === s.walk.id) || WALKS[0];
  const finds = rollFinds(w, s.walk.endAt);
  const coins = w.coins[0] + Math.floor(Math.random() * (w.coins[1] - w.coins[0] + 1));
  s.walk = null;
  changeStats(s, { energy: -w.energy, mood: w.mood, hunger: -w.hunger });
  const items = finds.map((f) => {
    const isNew = !s.collection[f.id];
    s.collection[f.id] = { n: (s.collection[f.id]?.n || 0) + 1, first: s.collection[f.id]?.first || Date.now() };
    return { f, isNew };
  });
  s.coins += coins;
  app.gainXP(w.xp);
  app.bumpM('walk');
  app.log(`おさんぽから帰ってきて「${finds.map((f) => f.name).join('」「')}」をみつけた`);
  sfx.door();
  app.meow('happy');
  app.say(line(s.cat.personality, 'welcome').replace('おかえり', 'ただいま'), 'happy');
  refreshHUD();
  enqueue(() => modal({
    title: 'ただいま！',
    body: h('div', {},
      h('p', {}, `${s.cat.name}がおみやげをもってかえってきた！`),
      h('div', { class: 'finds' }, items.map(({ f, isNew }, i) => h('div', { style: { animationDelay: `${i * 0.15}s` } },
        h('div', { class: 'fi' }, f.icon), h('div', { class: 'fn' }, f.name),
        h('div', {}, h('span', { class: `tag r${f.rarity}` }, RARITY[f.rarity].stars), isNew ? h('span', { class: 'new-tag' }, 'NEW') : null)))),
      h('p', { class: 'note' }, `🪙${coins} もひろってきた`)),
    buttons: [{ label: 'ずかんにいれる' }],
  }));
  afterChange();
  Store.sync();
}

// ---------- taps / tricks ----------
let tapTimes = [];
function onTap(part) {
  const s = app.s;
  if (s.walk) return;
  sfx.tap();
  app.bumpM('tap');
  const p = s.cat.personality;
  if (s.sleeping) {
    if (part === 'nose') { app.say('むにゃ…（ねごと）'); return; }
    app.scene.say('すぴー…', 1200);
    return;
  }
  tapTimes = tapTimes.filter((t) => performance.now() - t < 2500);
  tapTimes.push(performance.now());
  if (tapTimes.length >= 6) {
    tapTimes = [];
    app.say(p === 'yancha' ? 'もう！つついたらおいかけるぞ〜！' : 'つつきすぎにゃ！ぷんぷん', 'sulky');
    app.change({ mood: -2 });
    return;
  }
  switch (part) {
    case 'nose':
      if (Math.random() < 0.25) { app.say('へっ…くしゅん！', 'surprised'); app.meow('short'); }
      else { app.say(line(p, 'nose'), 'surprised'); }
      vibrate(20);
      break;
    case 'earL': case 'earR': app.say(line(p, 'ear'), 'happy'); break;
    case 'tail': app.say(line(p, 'tail'), 'surprised'); app.meow('short'); vibrate(15); break;
    case 'head': app.say(line(p, 'tapHead'), p === 'tsun' ? 'sulky' : 'happy'); app.change({ mood: 1 }); if (Math.random() < 0.4) app.meow(); break;
    default: app.say(line(p, 'body'), p === 'tsun' ? 'sulky' : 'happy'); if (Math.random() < 0.3) app.meow('short');
  }
}

// ---------- random events ----------
const EVENT_INFO = {
  butterfly: { name: 'ちょうちょ', say: 'ちょうちょだにゃ！まてまて〜！', coins: 12, delta: { mood: 6 } },
  mouse: { name: 'ねずみのおもちゃ', say: 'つかまえた〜！', coins: 8, delta: { mood: 8, energy: -2 } },
  present: { name: 'ふしぎなプレゼント', say: 'なにがはいってるかにゃ？', coins: 0, delta: { mood: 5 } },
  shootingStar: { name: 'ながれぼし', say: 'おねがいごと、したにゃ♡', coins: 30, delta: { mood: 8 } },
  bird: { name: 'ことり', say: 'カカカッ…ことりさん、かわいいにゃ', coins: 6, delta: { mood: 5 } },
};
function maybeEvent() {
  const s = app.s;
  if (!s || s.walk || s.sleeping || document.hidden || $('#game').hidden === false) return;
  if (Math.random() > 0.16) return;
  const night = isNight(), season = seasonOf();
  const pool = ['mouse', 'mouse', 'present'];
  if (!night && season !== 'winter') pool.push('butterfly', 'butterfly', 'butterfly');
  if (!night) pool.push('bird', 'bird');
  if (night) pool.push('shootingStar', 'shootingStar', 'shootingStar');
  const type = pool[Math.floor(Math.random() * pool.length)];
  if (app.scene.startEvent(type)) {
    if (type === 'butterfly') setTimeout(() => app.say('あっ、ちょうちょ！', 'surprised', 1800), 1200);
    if (type === 'shootingStar') setTimeout(() => app.say('あっ！ながれぼし！', 'surprised', 1500), 200);
    if (type === 'mouse') setTimeout(() => app.scene.setOverride('surprised', 1200), 600);
  }
}
function onEventTap(type) {
  const s = app.s;
  const info = EVENT_INFO[type];
  sfx.sparkle();
  app.change(info.delta);
  app.bumpM('event');
  app.gainXP(3);
  app.log(`${info.name}にであった`);
  if (type === 'present') {
    const r = Math.random();
    if (r < 0.5) { const c = 20 + Math.floor(Math.random() * 40); app.coins(c); app.say(`コインが${c}まいはいってた！`, 'happy'); }
    else { const f = FOODS.filter((x) => x.price > 0)[Math.floor(Math.random() * 6)]; s.food[f.id] = (s.food[f.id] || 0) + 1; app.say(`${f.name}がはいってた！`, 'heart'); toast(`${f.icon} ${f.name}をてにいれた`); }
  } else {
    app.coins(info.coins);
    app.say(info.say, 'happy');
  }
  app.meow('happy');
}

// ---------- idle chatter ----------
let lastIdle = performance.now(), lastInteract = performance.now();
function idleTalk() {
  const s = app.s;
  if (!s || s.walk || s.sleeping || document.hidden) return;
  const now = performance.now();
  if (now - lastIdle < 28000 || now - lastInteract < 6000 || $('#chatPanel').hidden === false) return;
  lastIdle = now;
  const p = s.cat.personality, st = s.stats;
  let text, expr;
  if (st.hunger < 25) { text = line(p, 'hungry'); expr = 'sad'; }
  else if (st.energy < 20) { text = line(p, 'sleepy'); expr = 'sleepy'; }
  else if (st.mood < 25) { text = line(p, 'sad'); expr = 'sad'; }
  else if (st.fluff < 25) { text = 'け、ぼさぼさかも…ブラシしてほしいにゃ'; expr = 'sad'; }
  else if (Math.random() < 0.5) { text = seasonalLine(seasonOf(), phaseOf()); expr = 'normal'; }
  else { text = line(p, 'happy'); expr = 'happy'; }
  app.say(text, expr, 3600);
  if (Math.random() < 0.3) app.meow('short');
}

// ---------- tabs ----------
function setTab(tab) {
  $$('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  const chat = tab === 'chat';
  $('#chatPanel').hidden = !chat;
  $('#actions').hidden = chat;
  requestAnimationFrame(() => app.scene?.resize());
  if (chat) Chat.open(app);
  if (tab === 'play') { openGames(app); resetTab(); }
  if (tab === 'shop') { Sheets.openShop(app); resetTab(); }
  if (tab === 'more') { Sheets.openMore(app); resetTab(); }
}
function resetTab() { setTimeout(() => $$('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === ($('#chatPanel').hidden ? 'home' : 'chat'))), 50); }

// ---------- lifecycle ----------
function catchUp(isOpen) {
  const s = app.s;
  const now = Date.now();
  const awayMs = now - (s.lastSeen || now);
  const { wokeUp } = tick(s, now);
  if (wokeUp) { app.log('めがさめた'); }
  const login = rollDay(s, now);
  if (s.walk && now >= s.walk.endAt) finishWalk();
  const hr = new Date().getHours();
  if (hr < 5) s.flags.nightOwl = true;
  if (hr >= 5 && hr < 7) s.flags.earlyBird = true;
  s.lastSeen = now;
  if (login) {
    sfx.coin();
    enqueue(() => modal({
      title: `ログインボーナス ${login.day}日目`,
      body: h('div', {},
        h('div', { class: 'big-ico' }, '🎁'),
        h('p', {}, `🪙${login.bonus} もらった！`),
        h('p', { class: 'note' }, `れんぞく ${login.streak}日め。きょうのミッションもチェックしてね`),
        loginStrip(login.day)),
      buttons: [{ label: 'うけとる' }],
    }));
    refreshMissionDot();
  }
  if (isOpen && !s.walk) {
    const p = s.cat.personality;
    if (awayMs > 24 * 3600000) setTimeout(() => app.say(line(p, 'welcomeLong'), 'sad', 4200), 900);
    else if (awayMs > 3 * 3600000) setTimeout(() => app.say(line(p, 'welcome'), 'happy'), 900);
  }
  afterChange();
  refreshHUD();
}
function loginStrip(day) {
  return h('div', { style: { display: 'flex', gap: '4px', justifyContent: 'center', marginTop: '8px' } },
    [1, 2, 3, 4, 5, 6, 7].map((d) => h('div', { style: { width: '34px', padding: '4px 0', borderRadius: '10px', fontSize: '11px', background: d <= day ? '#ffd3e1' : '#f6eef2', color: d <= day ? '#d2557e' : '#b9a6b2' } }, `${d}`, h('br'), d === 7 ? '🎀' : '🪙')));
}

function start() {
  const s = app.s;
  setSoundEnabled(s.settings.sound);
  $('#app').classList.remove('loading');
  app.scene = new Scene($('#room'), $('#bubble'), {
    getView,
    onPet,
    onBrush,
    onTap,
    onEventTap,
    onAnyTouch: () => { lastInteract = performance.now(); },
  });
  $$('.act').forEach((b) => b.addEventListener('click', () => {
    lastInteract = performance.now();
    sfx.pop(); vibrate(8);
    const a = b.dataset.act;
    if (a === 'feed') openFeed();
    if (a === 'brush') toggleBrush();
    if (a === 'sleep') toggleSleep();
    if (a === 'walk') openWalk();
    if (a === 'dress') Sheets.openWardrobe(app);
  }));
  $$('.tab').forEach((b) => b.addEventListener('click', () => { sfx.tap(); setTab(b.dataset.tab); }));
  $('#btnMissions').addEventListener('click', () => { sfx.tap(); Sheets.openMissions(app); });
  $('#btnProfile').addEventListener('click', () => { sfx.tap(); Sheets.openProfile(app); });
  Chat.init(app);
  Push.init(app);

  catchUp(true);
  if (!s.counters.feed && !s.introDone) {
    s.introDone = true;
    setTimeout(() => app.say(`はじめまして！${s.cat.name}だにゃ。よろしくね♡`, 'happy', 4200), 800);
    setTimeout(() => app.meow('happy'), 900);
  }
  setInterval(() => {
    if (document.hidden) return;
    const st = app.s;
    const { wokeUp } = tick(st);
    if (wokeUp) { app.say('ふわぁ…よくねた！', 'happy'); app.log('めがさめた'); }
    if (st.walk && Date.now() >= st.walk.endAt) finishWalk();
    if (st.daily?.day !== today()) catchUp(false);
    st.lastSeen = Date.now();
    refreshHUD();
  }, 1000);
  setInterval(() => { if (!document.hidden) { Store.save(); } }, 15000);
  setInterval(maybeEvent, 20000);
  setInterval(idleTalk, 4000);
  setTimeout(maybeEvent, 8000);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopPurr();
      app.s.lastSeen = Date.now();
      Store.saveNow();
      Store.sync({ keepalive: true });
    } else {
      catchUp(true);
      Push.onOpen();
    }
  });
  addEventListener('pagehide', () => { Store.saveNow(); Store.sync({ keepalive: true }); });
  Store.sync();
}

async function boot() {
  const unlock = () => unlockAudio();
  // iOS grants audio on touchend/click (not on touchstart), so listen to all of them
  for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) document.addEventListener(ev, unlock, { capture: true, passive: true });
  // register the service worker after the first screen is shown, so its
  // background download does not compete with the first load
  if ('serviceWorker' in navigator) {
    setTimeout(() => navigator.serviceWorker.register('/sw.js').catch((e) => console.warn('SW', e)), 1500);
  }
  await Store.init();
  if (!Store.state) {
    const res = await runOnboarding();
    Store.create(res);
    app.log('この家にやってきた');
  }
  start();
}

boot();
