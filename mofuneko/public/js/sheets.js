// Sheets: shop, wardrobe, missions, collection, badges, profile, menu, settings.
import { h, openSheet, modal, toast } from './ui.js';
import { FOODS, WEARABLES, FUR_COLORS, ROOM_ITEMS, COLLECTION, RARITY, SEASON_NAME, MISSION_POOL, MISSION_ALL_BONUS, BADGES, LOGIN_BONUS, STARTER_COLORS } from './data.js';
import { PERSONALITIES, levelInfo, stageOf, STAGES } from './shared/rules.js';
import { renderCatTo } from './catdraw.js';
import { sfx, setSoundEnabled, unlockAudio } from './audio.js';
import { Store } from './store.js';
import { Chat } from './chat.js';
import { Push } from './push.js';

const coinTag = (n) => h('span', { class: 'price' }, h('span', { class: 'coin-ico' }), n);

function catPreview(app, equip, size = 120, colorId) {
  const c = h('canvas', { width: size * 2, height: size * 2 });
  // show mostly the head
  renderCatTo(c, { colorId: colorId || app.s.cat.color, level: app.s.levelCache, expr: 'happy', equip, zoom: 1.55, yOff: 0.28 });
  return c;
}

function buy(app, price, onOk) {
  const s = app.s;
  if (s.coins < price) { sfx.bad(); toast('コインがたりないみたい…ミニゲームやおさんぽでためよう'); return false; }
  app.coins(-price, false);
  sfx.coin();
  onOk();
  app.afterChange();
  app.refresh();
  return true;
}

// ---------------- shop ----------------
export function openShop(app, tab = 'food') {
  const sheet = openSheet('おみせ', h('div'));
  const render = () => {
    const s = app.s;
    const tabs = [['food', 'ごはん'], ['wear', 'きせかえ'], ['color', 'けいろ'], ['room', 'おへや']];
    const seg = h('div', { class: 'seg' }, tabs.map(([k, n]) => h('button', { class: tab === k ? 'on' : '', onclick: () => { tab = k; sfx.tap(); render(); } }, n)));
    let grid;
    if (tab === 'food') {
      grid = h('div', { class: 'grid' }, FOODS.filter((f) => f.price > 0).map((f) => h('div', { class: 'card' },
        h('div', { class: 'ico' }, f.icon), h('div', { class: 'nm' }, f.name), h('div', { class: 'sub' }, `もってる ${s.food[f.id] || 0}`),
        h('button', { class: 'btn small yellow', onclick: () => buy(app, f.price, () => { s.food[f.id] = (s.food[f.id] || 0) + 1; toast(`${f.icon} ${f.name}をかった`); render(); }) }, coinTag(f.price)))));
    } else if (tab === 'wear') {
      grid = h('div', { class: 'grid' }, WEARABLES.map((w) => {
        const owned = s.owned[w.id];
        const eq = s.equip[w.slot] === w.id;
        return h('div', { class: `card ${owned ? 'owned' : ''} ${eq ? 'equipped' : ''}` },
          catPreview(app, { [w.slot]: w.id }, 41), h('div', { class: 'nm' }, w.name),
          owned
            ? h('button', { class: 'btn small white', onclick: () => { s.equip[w.slot] = eq ? null : w.id; sfx.pop(); app.afterChange(); render(); } }, eq ? 'はずす' : 'つける')
            : h('button', { class: 'btn small yellow', onclick: () => buy(app, w.price, () => { s.owned[w.id] = true; s.equip[w.slot] = w.id; app.log(`${w.name}をかってもらった`); app.say('にあう？', 'happy'); render(); }) }, coinTag(w.price)));
      }));
    } else if (tab === 'color') {
      grid = h('div', { class: 'grid' }, Object.entries(FUR_COLORS).map(([id, c]) => {
        const owned = s.owned[id];
        const cur = s.cat.color === id;
        const price = c.price || 150;
        return h('div', { class: `card ${owned ? 'owned' : ''} ${cur ? 'equipped' : ''}` },
          catPreview(app, {}, 41, id), h('div', { class: 'nm' }, c.name),
          owned
            ? h('button', { class: 'btn small white', disabled: cur, onclick: () => { s.cat.color = id; sfx.sparkle(); app.say('イメチェンだにゃ！', 'happy'); app.afterChange(); render(); } }, cur ? 'いまのいろ' : 'かえる')
            : h('button', { class: 'btn small yellow', onclick: () => buy(app, price, () => { s.owned[id] = true; s.cat.color = id; app.log(`けいろを${c.name}にした`); app.say('ふわっ…あたらしいいろ！', 'heart'); render(); }) }, coinTag(price)));
      }));
    } else {
      const kinds = [['wall', 'かべがみ'], ['floor', 'ゆか'], ['rug', 'ラグ'], ['furniture', 'かぐ']];
      grid = h('div', {}, kinds.map(([k, label]) => [
        h('div', { class: 'section-title' }, label),
        h('div', { class: 'grid' }, ROOM_ITEMS.filter((r) => r.kind === k).map((r) => {
          const owned = s.owned[r.id] || r.price === 0;
          const active = k === 'furniture' ? s.deco.furniture.includes(r.id) : s.deco[k] === r.id;
          const apply = () => {
            if (k === 'furniture') s.deco.furniture = active ? s.deco.furniture.filter((x) => x !== r.id) : [...s.deco.furniture, r.id];
            else s.deco[k] = r.id;
            s.deco = { ...s.deco };
          };
          return h('div', { class: `card ${owned ? 'owned' : ''} ${active ? 'equipped' : ''}` },
            roomSwatch(r), h('div', { class: 'nm' }, r.name),
            owned
              ? h('button', { class: 'btn small white', disabled: active && k !== 'furniture', onclick: () => { apply(); sfx.pop(); app.afterChange(); render(); } }, k === 'furniture' ? (active ? 'しまう' : 'おく') : active ? 'つかってる' : 'つかう')
              : h('button', { class: 'btn small yellow', onclick: () => buy(app, r.price, () => { s.owned[r.id] = true; apply(); app.log(`へやに${r.name}がふえた`); render(); }) }, coinTag(r.price)));
        })),
      ]));
    }
    sheet.set(h('div', {}, seg, grid));
  };
  render();
}

function roomSwatch(r) {
  const icons = { fur_plant: '🪴', fur_lamp: '💡', fur_frame: '🖼️', fur_shelf: '📚', fur_tower: '🗼', fur_cushion: '🛋️', rug_none: '⬜' };
  if (icons[r.id]) return h('div', { class: 'ico' }, icons[r.id]);
  const cols = r.colors || ['#eee', '#ddd'];
  const bg = r.kind === 'rug'
    ? `radial-gradient(ellipse at center, ${cols.map((c, i) => `${c} ${(i / cols.length) * 70}%`).join(', ')}, transparent 72%)`
    : r.pattern === 'stripe' ? `repeating-linear-gradient(90deg, ${cols[0]} 0 8px, ${cols[1]} 8px 14px)`
      : r.pattern === 'check' ? `repeating-conic-gradient(${cols[0]} 0 25%, ${cols[1]} 0 50%) 0 0 / 18px 18px`
        : r.pattern === 'wood' ? `repeating-linear-gradient(180deg, ${cols[0]} 0 10px, ${cols[1]} 10px 12px)`
          : `radial-gradient(${cols[1]} 22%, ${cols[0]} 24%) 0 0 / 14px 14px`;
  return h('div', { style: { width: '64px', height: '44px', borderRadius: '12px', background: bg, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.7)' } });
}

// ---------------- wardrobe ----------------
export function openWardrobe(app) {
  const sheet = openSheet('きせかえ', h('div'));
  const slots = [['head', 'ぼうし'], ['ribbon', 'リボン'], ['face', 'メガネ'], ['neck', 'くびもと']];
  const render = () => {
    const s = app.s;
    const ownedAny = WEARABLES.some((w) => s.owned[w.id]);
    sheet.set(h('div', {},
      !ownedAny ? h('p', { class: 'note' }, 'まだきせかえアイテムがないよ。「おみせ」でかってみよう！') : null,
      slots.map(([slot, label]) => {
        const items = WEARABLES.filter((w) => w.slot === slot && s.owned[w.id]);
        if (!items.length) return null;
        return [h('div', { class: 'section-title' }, label), h('div', { class: 'grid' },
          h('div', { class: `card ${!s.equip[slot] ? 'equipped' : ''}`, onclick: () => { s.equip[slot] = null; sfx.pop(); app.afterChange(); render(); } }, h('div', { class: 'ico' }, '🚫'), h('div', { class: 'nm' }, 'なし')),
          items.map((w) => h('div', { class: `card ${s.equip[slot] === w.id ? 'equipped' : ''}`, onclick: () => { s.equip[slot] = w.id; sfx.pop(); app.say(['にあう？', 'かわいい？', 'えへへ'][Math.floor(Math.random() * 3)], 'happy'); app.afterChange(); render(); } },
            catPreview(app, { [slot]: w.id }, 41), h('div', { class: 'nm' }, w.name))))];
      }),
      h('div', { style: { marginTop: '16px' } }, h('button', { class: 'btn block yellow', onclick: () => { sheet.close(); openShop(app, 'wear'); } }, 'おみせでさがす'))));
  };
  render();
}

// ---------------- missions ----------------
export function openMissions(app) {
  const sheet = openSheet('きょうのミッション', h('div'));
  const render = () => {
    const s = app.s, d = s.daily;
    if (!d) return;
    const allDone = d.missions.every((m) => m.claimed);
    sheet.set(h('div', {},
      h('div', { class: 'list' }, d.missions.map((m) => {
        const def = MISSION_POOL.find((x) => x.id === m.id);
        return h('div', { class: `row ${m.claimed ? 'done' : ''}` },
          h('div', { class: 'ico' }, m.claimed ? '✅' : m.done ? '🎁' : '📝'),
          h('div', { class: 'main' }, h('div', { class: 'ttl' }, def.text), h('div', { class: 'desc' }, `${m.prog} / ${def.goal}`), h('div', { class: 'prog' }, h('i', { style: { width: `${(m.prog / def.goal) * 100}%` } }))),
          m.claimed ? h('span', { class: 'note' }, 'うけとりずみ')
            : h('button', { class: 'btn small', disabled: !m.done, onclick: () => { m.claimed = true; app.coins(def.reward); app.gainXP(4); app.refreshMissionDot(); app.afterChange(); render(); } }, coinTag(def.reward)));
      })),
      h('div', { class: 'row', style: { marginTop: '12px' } },
        h('div', { class: 'ico' }, '🌈'),
        h('div', { class: 'main' }, h('div', { class: 'ttl' }, 'ぜんぶクリアボーナス'), h('div', { class: 'desc' }, '3つのミッションをぜんぶうけとろう')),
        d.allClaimed ? h('span', { class: 'note' }, 'うけとりずみ')
          : h('button', { class: 'btn small lav', disabled: !allDone, onclick: () => { d.allClaimed = true; app.coins(MISSION_ALL_BONUS); app.gainXP(10); sfx.fanfare(); app.refreshMissionDot(); app.afterChange(); render(); } }, coinTag(MISSION_ALL_BONUS))),
      h('div', { class: 'section-title' }, `ログインれんぞく ${s.streak.count}日（さいこう ${s.streak.best}日）`),
      h('p', { class: 'note' }, `まいにちあいにくると、ボーナスがふえるよ：${LOGIN_BONUS.join(' → ')}`),
      h('p', { class: 'note' }, 'ミッションはまいにち0時にかわります。')));
  };
  render();
}

// ---------------- collection ----------------
export function openCollection(app) {
  let filter = 'all';
  const sheet = openSheet('おみやげずかん', h('div'));
  const render = () => {
    const s = app.s;
    const n = Object.keys(s.collection).length;
    const f = [['all', 'ぜんぶ'], ['spring', 'はる'], ['summer', 'なつ'], ['autumn', 'あき'], ['winter', 'ふゆ'], ['night', 'よる'], ['rare', 'レア']];
    const list = COLLECTION.filter((c) => filter === 'all' || c.season === filter || (filter === 'night' && c.night) || (filter === 'rare' && c.rarity >= 2));
    sheet.set(h('div', {},
      h('p', { class: 'note' }, `あつめた数 ${n} / ${COLLECTION.length}　おさんぽでみつかるよ。きせつやよるだけのものも！`),
      h('div', { class: 'seg' }, f.map(([k, l]) => h('button', { class: filter === k ? 'on' : '', onclick: () => { filter = k; render(); } }, l))),
      h('div', { class: 'grid' }, list.map((c) => {
        const got = s.collection[c.id];
        return h('div', { class: `card ${got ? '' : 'unknown'}`, onclick: () => got && modal({ title: c.name, body: h('div', {}, h('div', { class: 'big-ico' }, c.icon), h('p', {}, c.desc), h('div', {}, h('span', { class: `tag r${c.rarity}` }, `${RARITY[c.rarity].stars} ${RARITY[c.rarity].name}`), c.season ? h('span', { class: 'tag' }, `${SEASON_NAME[c.season]}げんてい`) : null, c.night ? h('span', { class: 'tag night' }, 'よるげんてい') : null), h('p', { class: 'note' }, `${got.n}こ もってる・はじめて ${new Date(got.first).toLocaleDateString('ja-JP')}`)) }) },
          got ? h('span', { class: 'badge-n' }, `×${got.n}`) : null,
          h('div', { class: 'ico' }, c.icon),
          h('div', { class: 'nm' }, got ? c.name : '？？？'),
          h('div', {}, h('span', { class: `tag r${c.rarity}` }, RARITY[c.rarity].stars), c.season ? h('span', { class: 'tag' }, SEASON_NAME[c.season]) : null, c.night ? h('span', { class: 'tag night' }, 'よる') : null));
      }))));
  };
  render();
}

// ---------------- badges ----------------
export function openBadges(app) {
  const s = app.s;
  openSheet('バッジ', h('div', {},
    h('p', { class: 'note' }, `${Object.keys(s.badges).length} / ${BADGES.length} こ ゲット`),
    h('div', { class: 'grid' }, BADGES.map((b) => h('div', { class: `card ${s.badges[b.id] ? '' : 'unknown'}` },
      h('div', { class: 'ico' }, b.icon), h('div', { class: 'nm' }, b.name), h('div', { class: 'sub' }, b.desc))))));
}

// ---------------- profile ----------------
export function openProfile(app) {
  const s = app.s;
  const li = levelInfo(s.xp);
  const days = Math.floor((Date.now() - s.cat.bornAt) / 86400000) + 1;
  const big = h('canvas', { width: 360, height: 360, style: { width: '180px', height: '180px', display: 'block', margin: '0 auto' } });
  renderCatTo(big, { colorId: s.cat.color, level: s.levelCache, expr: 'happy', equip: s.equip, fluff: s.stats.fluff / 100 });
  const sheet = openSheet(s.cat.name, h('div', {},
    big,
    h('div', { class: 'list' },
      row('💗', 'なかよしLv', `${li.level}（つぎまで ${li.need - li.cur}）`),
      row('🌱', 'せいちょう', STAGES[stageOf(li.level)].name),
      row('🎀', 'せいかく', PERSONALITIES[s.cat.personality].name),
      row('🎨', 'けいろ', FUR_COLORS[s.cat.color].name),
      row('📅', 'いっしょにいる日', `${days}日`),
      row('🍚', 'ごはん', `${s.counters.feed}回`),
      row('🫶', 'なでなで', `${Math.floor(s.counters.petSec / 60)}分`),
      row('👣', 'おさんぽ', `${s.counters.walk}回`)),
    h('div', { style: { marginTop: '14px' } }, h('button', { class: 'btn block white', onclick: async () => {
      const input = h('input', { class: 'name', maxlength: 10, value: s.cat.name, style: { width: '100%', textAlign: 'center', fontSize: '18px', border: 0, borderRadius: '16px', padding: '12px', boxShadow: 'var(--shadow)' } });
      const r = await modal({ title: 'なまえをかえる', body: input, buttons: [{ label: 'けってい', value: 'ok' }, { label: 'やめる', cls: 'white', value: 'no' }] });
      if (r === 'ok' && input.value.trim()) { s.cat.name = input.value.trim().slice(0, 10); app.afterChange(); app.refresh(); sheet.close(); }
    } }, 'なまえをかえる'))));
}
const row = (ico, ttl, val) => h('div', { class: 'row' }, h('div', { class: 'ico' }, ico), h('div', { class: 'main' }, h('div', { class: 'ttl' }, ttl)), h('div', { class: 'note' }, val));

// ---------------- more menu ----------------
export function openMore(app) {
  const items = [
    ['📖', 'ずかん', () => openCollection(app)],
    ['🖍️', 'えにっき', () => Chat.openDiary(app)],
    ['🏅', 'バッジ', () => openBadges(app)],
    ['📋', 'ミッション', () => openMissions(app)],
    ['💭', 'おぼえたこと', () => Chat.openMemories(app)],
    ['🔔', 'つうち', () => Push.openSettings(app)],
    ['⚙️', 'せってい', () => openSettings(app)],
    ['❓', 'あそびかた', () => openHelp()],
  ];
  const sheet = openSheet('もっと', h('div', { class: 'grid' }, items.map(([ico, name, fn]) => h('button', { class: 'card', onclick: () => { sfx.tap(); sheet.close(); setTimeout(fn, 120); } }, h('div', { class: 'ico' }, ico), h('div', { class: 'nm' }, name)))));
}

export function openSettings(app) {
  const s = app.s;
  const sw = (checked, onchange) => h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked, onchange: (e) => onchange(e.target.checked) }), h('i'));
  openSheet('せってい', h('div', {},
    h('div', { class: 'list' },
      h('div', { class: 'row' }, h('div', { class: 'ico' }, '🔊'), h('div', { class: 'main' }, h('div', { class: 'ttl' }, 'おと')), sw(s.settings.sound, (v) => { s.settings.sound = v; setSoundEnabled(v); if (v) { unlockAudio(); sfx.pop(); } app.afterChange(); })),
      h('button', { class: 'row', onclick: () => Push.openSettings(app) }, h('div', { class: 'ico' }, '🔔'), h('div', { class: 'main' }, h('div', { class: 'ttl' }, 'つうちのせってい'), h('div', { class: 'desc' }, 'しゅるいごとにオン・オフできます'))),
      h('button', { class: 'row', onclick: () => Chat.openMemories(app) }, h('div', { class: 'ico' }, '💭'), h('div', { class: 'main' }, h('div', { class: 'ttl' }, 'ねこがおぼえたこと'), h('div', { class: 'desc' }, 'みる・けす')))),
    h('div', { class: 'section-title' }, 'ひきつぎ'),
    h('p', { class: 'note' }, 'このコードがあれば、べつの端末でもおなじねこにあえます。だれにもおしえないでね。'),
    h('div', { class: 'row' }, h('div', { class: 'main' }, h('div', { class: 'ttl', style: { fontFamily: 'monospace', fontSize: '13px', wordBreak: 'break-all', userSelect: 'text', WebkitUserSelect: 'text' } }, s.id)),
      h('button', { class: 'btn small white', onclick: () => { navigator.clipboard?.writeText(s.id).then(() => toast('コピーしたよ')); } }, 'コピー')),
    h('div', { style: { marginTop: '10px' } }, h('button', { class: 'btn block white', onclick: () => transfer(app) }, 'ひきつぎコードでよびだす')),
    h('div', { class: 'section-title' }, 'このアプリについて'),
    h('p', { class: 'note' }, 'セーブデータはこの端末と、ひきつぎ用にサーバーにほぞんされます。おしゃべりの内容はAI（Anthropic社のClaude）におくられて返事がつくられます。個人情報は書かないでね。'),
    h('div', { style: { marginTop: '10px' } }, h('button', { class: 'btn block white', onclick: async () => {
      const r = await modal({ title: 'ほんとうにリセットする？', body: 'ねこ・コイン・ずかんがぜんぶきえて、さいしょからになります。', buttons: [{ label: 'リセットする', value: 'yes', cls: 'pink' }, { label: 'やめる', cls: 'white', value: 'no' }] });
      if (r !== 'yes') return;
      await Push.unsubscribe?.();
      indexedDB.deleteDatabase('mofuneko');
      localStorage.clear();
      location.reload();
    } }, 'さいしょからやりなおす'))));
}

async function transfer(app) {
  const input = h('input', { maxlength: 64, placeholder: 'ひきつぎコード', style: { width: '100%', fontSize: '15px', border: 0, borderRadius: '16px', padding: '12px', boxShadow: 'var(--shadow)', fontFamily: 'monospace' } });
  const r = await modal({ title: 'ひきつぎ', body: h('div', {}, h('p', { class: 'note' }, 'いまのねこは、このコードのねこにいれかわります。'), input), buttons: [{ label: 'よびだす', value: 'ok' }, { label: 'やめる', cls: 'white', value: 'no' }] });
  if (r !== 'ok') return;
  const id = input.value.trim();
  if (!/^[a-f0-9]{32}$/.test(id)) { toast('コードがちがうみたい'); return; }
  const save = await Store.restoreFromServer(id);
  if (!save) { toast('みつからなかった…'); return; }
  Store.replace(save);
  location.reload();
}

function openHelp() {
  openSheet('あそびかた', h('div', { class: 'note', style: { fontSize: '14px' } },
    h('p', {}, '🫶 ねこを指でなでると、ハートがでてごろごろいうよ。'),
    h('p', {}, '🪮 ブラシをえらんでこすると「もふもふ」があがって、毛がふわっと立つよ。'),
    h('p', {}, '🍚 おなかがへったらごはん。おやつはおみせでかえるよ。'),
    h('p', {}, '🌙 げんきがへったら、ねんね。ねている間にげんきがもどるよ。'),
    h('p', {}, '👣 おさんぽは本当の時間で3分・20分・2時間。おみやげはずかんにあつまるよ。'),
    h('p', {}, '💗 おせわするとなかよしLvがあがって、毛がのびてもふもふになっていくよ。'),
    h('p', {}, '🦋 ときどき、ちょうちょやながれぼしがくるかも。タップしてみてね。はなやしっぽをタップすると…？'),
    h('p', {}, '💬 「おはなし」でねこと会話できるよ。1日1回、えにっきもかいてくれるよ。'),
    h('p', {}, 'ステータスは時間でへるけど、0にはならないし、ねこがいなくなることはないよ。')));
}
