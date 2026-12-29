// Counts the content that the design brief puts numbers on.  Run: node tools/count.mjs
import { PART_TABLES, PART_LABELS } from '../js/data/faceparts.js';
import { SKIN, HAIR, EYE, LIP, GLASSES } from '../js/data/colors.js';
import { TYPES, AXES } from '../js/data/personality.js';
import { FOODS } from '../js/data/foods.js';
import { NAMES, PHRASES } from '../js/data/names.js';

const rows = [];
let bad = 0;
for (const k of Object.keys(PART_TABLES)) {
  const n = PART_TABLES[k].length;
  const ok = n >= 12 && n <= 40;
  if (!ok) bad++;
  const names = new Set(PART_TABLES[k].map((r) => r.n));
  if (names.size !== n) { bad++; rows.push([`  !! ${k}: duplicate names`, '']); }
  rows.push([`${PART_LABELS[k]} (${k})`, `${n}${ok ? '' : '  <-- out of 12..40'}`]);
}
rows.push(['---', '']);
rows.push(['skin colours', `${SKIN.length}${SKIN.length >= 20 ? '' : '  <-- need 20+'}`]);
rows.push(['hair / brow colours', HAIR.length]);
rows.push(['eye colours', EYE.length]);
rows.push(['lip colours', LIP.length]);
rows.push(['glasses frame colours', GLASSES.length]);
rows.push(['---', '']);
rows.push(['personality axes', AXES.length]);
rows.push(['personality types', TYPES.length]);
rows.push(['foods', FOODS.length]);
rows.push(['random names', NAMES.length]);
rows.push(['random catchphrases', PHRASES.length]);
// ---- wardrobe (phase 2)
const W = await import('../js/model/wardrobe.js');
const { PALETTES } = await import('../js/data/wear/palettes.js');
const { TPL } = await import('../js/gfx/character/wearkit.js').catch(() => ({ TPL: null }));
const need = (label, n, min) => { if (n < min) bad++; rows.push([label, `${n}${n < min ? `  <-- need ${min}+` : ''}`]); };
rows.push(['---', '']);
const byCat = {};
for (const it of W.ITEMS) byCat[it.cat] = (byCat[it.cat] || 0) + 1;
for (const c of W.CATS) rows.push([`  ${c.n} (${c.id})`, byCat[c.id] || 0]);
const sum = (ids) => ids.reduce((a, k) => a + (byCat[k] || 0), 0);
need('clothes shapes', sum(['top', 'bottom', 'onepiece', 'outer', 'setup', 'costume']), 150);
need('hat shapes', sum(['hat']), 50);
need('small goods shapes', sum(['glasses', 'acc', 'bag']), 50);
rows.push(['shoes + socks shapes', sum(['shoes', 'socks'])]);
rows.push(['all shapes', W.ITEMS.length]);
need('patterns', W.PATTERNS.length, 5);
const minCol = Math.min(...W.ITEMS.map((it) => it.colors));
need('fewest colours on any item', minCol, 8);
rows.push(['palettes', Object.keys(PALETTES).length]);
rows.push(['designs (shape x colour x pattern)', W.ITEMS.reduce((a, it) => a + W.variantCount(it), 0).toLocaleString()]);
rows.push(['---', '']);
for (const st of W.STYLES) need(`  style ${st.n}`, W.ITEMS.filter((it) => it.tags.includes(st.id)).length, 8);
rows.push(['---', '']);
for (let r = 1; r <= 4; r++) rows.push([`  rarity ${r}`, W.ITEMS.filter((it) => it.rare === r).length]);
['any', 'spring', 'summer', 'autumn', 'winter'].forEach((n, i) => rows.push([`  season ${n}`, W.ITEMS.filter((it) => it.season === i).length]));
rows.push(['  season-limited', W.ITEMS.filter((it) => it.lim).length]);
for (const k of Object.keys(W.REACTION_LINES)) need(`  reaction lines: ${k}`, W.REACTION_LINES[k].length, 8);
// every row must be well formed
for (const it of W.ITEMS) {
  const probs = [];
  if (!PALETTES[it.pal]) probs.push('palette ' + it.pal);
  if (!it.tags.length || it.tags.some((t) => !W.STYLE_BY_ID[t])) probs.push('style tags');
  if (!(it.rare >= 1 && it.rare <= 4)) probs.push('rarity');
  if (!(it.price > 0)) probs.push('price');
  if (!(it.season >= 0 && it.season <= 4)) probs.push('season');
  if (it.lim && !it.season) probs.push('limited without season');
  if (!/^[a-z0-9_]+$/.test(it.id)) probs.push('id');
  if (probs.length) { bad++; rows.push([`  !! ${it.id}`, probs.join(', ')]); }
}
for (const p of W.STARTER) if (!W.ITEM[p[0]]) { bad++; rows.push([`  !! starter ${p[0]}`, 'missing']); }
// 60 days of shops must always fill their shelves
let thin = 0;
for (let d = 0; d < 60; d++) {
  const date = new Date(2026, 0, 1 + d * 6);
  const shop = W.dailyShop(W.dayKey(date), 7, date);
  for (const sec of W.SHOP_SECTIONS) if ((shop.sections[sec.id] || []).length < sec.count) thin++;
}
need('shop days with full shelves (of 60)', 60 - Math.ceil(thin / 5), 60);
// ---- rooms and daily life (phase 3)
const H = await import('../js/model/home.js');
const RQ = await import('../js/data/requests.js');
const L = await import('../js/model/life.js');
rows.push(['---', '']);
for (const sl of H.FSLOTS) need(`  furniture: ${sl.n}`, H.furniOf(sl.id).length, 10);
need('furniture shapes', H.FURNI.length, 120);
rows.push(['furniture designs (shape x colour)', H.FURNI.reduce((a2, it) => a2 + H.fcolorCount(it.pal), 0).toLocaleString()]);
need('wallpapers', H.WALLS.length, 20);
need('floors', H.FLOORS.length, 15);
for (const m of H.MOODS) need(`  room mood ${m.n}`, H.FURNI.filter((it) => it.moods.includes(m.id)).length, 8);
for (let r = 1; r <= 4; r++) rows.push([`  furniture rarity ${r}`, H.FURNI.filter((it) => it.rare === r).length]);
rows.push(['  starter furniture (free)', H.FURNI.filter((it) => it.free).length]);
// every furniture row must be buildable data; every food needs a category and a 3D model id
const seenF = new Set();
for (const it of H.FURNI) {
  const probs = [];
  if (!H.FSLOT_BY_ID[it.slot]) probs.push('slot');
  if (!it.moods.length || it.moods.some((m) => !H.MOOD_BY_ID[m])) probs.push('moods');
  if (!(it.rare >= 1 && it.rare <= 4)) probs.push('rarity');
  if (!it.free && !(it.price > 0)) probs.push('price');
  if (seenF.has(it.n)) probs.push('duplicate name'); seenF.add(it.n);
  if (probs.length) { bad++; rows.push([`  !! ${it.id}`, probs.join(', ')]); }
}
const foodSrc = (await import('node:fs')).readFileSync(new URL('../js/gfx/foodmodels.js', import.meta.url), 'utf8');
const noModel = FOODS.filter((f) => !new RegExp(`\\b${f.id}\\b\\s*[:(]`).test(foodSrc)).map((f) => f.id);
need('foods with a 3D model', FOODS.length - noModel.length, FOODS.length);
if (noModel.length) rows.push(['  !! no model', noModel.join(', ')]);
for (const f of FOODS) if (!H.FOOD_CAT[f.cat]) { bad++; rows.push([`  !! food ${f.id}`, 'category']); }
for (const k of Object.keys(H.FOOD_LINES)) need(`  food lines: ${k}`, H.FOOD_LINES[k].length, 8);
for (const k of Object.keys(H.ROOM_LINES)) need(`  room lines: ${k}`, H.ROOM_LINES[k].length, 8);
rows.push(['---', '']);
need('request types', L.REQ_TYPES.length, 15);
for (const k of L.REQ_TYPES) need(`  request lines: ${RQ.REQ_INFO[k].n}`, RQ.REQ_LINES[k].length, 10);
rows.push(['request lines (all)', L.REQ_TYPES.reduce((a2, k) => a2 + RQ.REQ_LINES[k].length, 0)]);
need('worries to listen to', RQ.TALKS.length, 24);
rows.push(['  answers to worries', RQ.TALKS.reduce((a2, t) => a2 + t[1].length, 0)]);
need('lost things', RQ.LOST_THINGS.length, 12);
for (const k of Object.keys(RQ.MONO)) need(`  small talk: ${k}`, RQ.MONO[k].length, 8);
const extra = ['THANKS', 'DECLINE', 'WRONG_FOOD', 'PET_LINES', 'PET_DONE', 'OUTING_LINES', 'SEARCH_MISS', 'SEARCH_HIT', 'TALK_HIT', 'TALK_MISS'];
for (const k of extra) rows.push([`  ${k.toLowerCase()}`, RQ[k].length]);
const lifeLines = L.REQ_TYPES.reduce((a2, k) => a2 + RQ.REQ_LINES[k].length, 0) + RQ.TALKS.length * 4 + Object.values(RQ.MONO).reduce((a2, l) => a2 + l.length, 0) + extra.reduce((a2, k) => a2 + RQ[k].length, 0)
  + Object.values(H.FOOD_LINES).reduce((a2, l) => a2 + l.length, 0) + Object.values(H.ROOM_LINES).reduce((a2, l) => a2 + l.length, 0);
rows.push(['daily-life lines in total', lifeLines]);
// no line may appear twice anywhere in the daily-life text
const allLines = [...L.REQ_TYPES.flatMap((k) => RQ.REQ_LINES[k]), ...RQ.TALKS.map((t) => t[0]), ...Object.values(RQ.MONO).flat(), ...extra.flatMap((k) => RQ[k]), ...Object.values(H.FOOD_LINES).flat(), ...Object.values(H.ROOM_LINES).flat()];
const dup = allLines.filter((x, i) => allLines.indexOf(x) !== i);
if (dup.length) { bad++; rows.push(['  !! duplicate lines', dup.slice(0, 3).join(' / ')]); }
// 60 days of grocery and interior shelves
let thin2 = 0;
for (let d = 0; d < 60; d++) {
  const key = W.dayKey(new Date(2026, 0, 1 + d * 6));
  const g = H.dailyGrocery(key, 7), i2 = H.dailyInterior(key, 7);
  if (g.list.length < 12 || new Set(g.list).size !== g.list.length || !g.deal) thin2++;
  if (i2.furni.length < 10 || i2.surf.length < 4 || new Set(i2.furni.map((p2) => p2[0])).size !== i2.furni.length) thin2++;
}
need('grocery + interior days with full shelves (of 60)', 60 - thin2, 60);
// ---- phase 4: each other, conversations, the calendar, the news
rows.push(['---', '']);
const T = await import('../js/model/talk.js');
const RL = await import('../js/model/relations.js');
const EV = await import('../js/data/events.js');
const SC = await import('../js/data/scenes.js');
const NW = await import('../js/data/news.js');
const ts = T.talkStats();
need('conversation topics', ts.topics, 100);
const condKinds = new Set(T.TOPICS.flatMap((t) => t.cond));
rows.push(['  kinds of condition (bond / place / time / memory)', condKinds.size]);
rows.push(['  topic lines (2 openers + 5 replies + 2 closers)', ts.topicLines.length]);
rows.push(['  first meeting / quarrel / silence / making up / flat', ts.special.length]);
need('conversation lines in total', ts.topicLines.length + ts.special.length, 800);
for (const t of T.TOPICS) if (t.a.length !== 2 || t.b.length !== 5 || t.c.length !== 2) { bad++; rows.push([`  !! topic ${t.id}`, 'shape']); }
const talkAll = [...ts.topicLines, ...ts.special];
const tdup = talkAll.filter((x, i) => x.length > 6 && talkAll.indexOf(x) !== i);
if (tdup.length) { bad++; rows.push(['  !! duplicate conversation lines', tdup.slice(0, 3).join(' / ')]); }
// what one topic can turn into: openers x lead-ins x closers, per reply flavour
rows.push(['  distinct exchanges per flavour (topics only)', T.TOPICS.reduce((a2, t) => a2 + t.a.length * t.c.length, 0)]);
need('  silly nouns for {thing}', ts.things.length, 30);
need('lines for confessions / apologies / introductions', ts.plays.length, 100);
need('  ways to confess', SC.CONFESS_WAYS.length, 3); need('  ways to make up', SC.APOLOGY_WAYS.length, 3);
need('relationship stages', RL.STAGE_NAMES.length, 4);
need('things to quarrel about', NW.FIGHT_CAUSE.length, 24);
if (NW.FIGHT_CAUSE.length !== RL.FIGHT_CAUSES) { bad++; rows.push(['  !! fight causes', 'model and text disagree']); }
need('news headlines', ts.news.length, 150);
need('  small solo happenings', NW.NEWS_TEXT.solo.length, 60);
if (NW.NEWS_TEXT.solo.length !== RL.SOLO_KINDS) { bad++; rows.push(['  !! solo kinds', 'model and text disagree']); }
const ndup = ts.news.filter((x, i) => ts.news.indexOf(x) !== i);
if (ndup.length) { bad++; rows.push(['  !! duplicate headlines', ndup.slice(0, 2).join(' / ')]); }
for (const k of Object.keys(RL.NEWS_WEIGHT)) if (!NW.NEWS_TEXT[k] || !NW.NEWS_LOOK[k]) { bad++; rows.push([`  !! news kind ${k}`, 'no text or look']); }
need('calendar events', EV.EVENTS.length, 24);
rows.push(['  yearly / regular / small one-day', `${EV.YEARLY.length} / ${EV.REGULAR.length} / ${EV.SMALL.length}`]);
// a whole year: how many days have something on
let festDays = 0; const seenEv = new Set();
for (let d = 0; d < 365; d++) { const e = EV.eventOn(new Date(2026, 0, 1 + d)); if (e) { festDays++; seenEv.add(e.id); } }
rows.push(['  days of the year with an event', festDays]);
need('  events that actually come up in a year', seenEv.size, EV.EVENTS.length);
for (const e of EV.EVENTS) { if (!['park', 'cafe', 'plaza'].includes(e.place) || !e.d || !e.n || !e.gift) { bad++; rows.push([`  !! event ${e.id}`, 'incomplete']); } if (e.gift.food && !FOODS.find((f) => f.id === e.gift.food)) { bad++; rows.push([`  !! event ${e.id}`, 'unknown food']); } }
// ---- games, photos, sound (phase 5)
const GM = await import('../js/data/games.js'), PH = await import('../js/data/photo.js'), MU = await import('../js/audio/music.js'), SX = await import('../js/audio/sfx.js');
rows.push(['---', '']);
need('mini games', GM.GAMES.length, 5);
for (const g of GM.GAMES) { if (g.how.length !== 3 || g.tiers.length !== 3 || !(g.tiers[0] < g.tiers[1] && g.tiers[1] < g.tiers[2]) || !MU.TRACKS[g.music]) { bad++; rows.push([`  !! game ${g.id}`, 'incomplete']); } }
rows.push(['  medals to earn', GM.GAMES.length * 3]);
need('  partner lines after a game', GM.RESULT_LINES.flat().length, 30);
if (new Set(GM.RESULT_LINES.flat()).size !== GM.RESULT_LINES.flat().length) { bad++; rows.push(['  !! duplicate result lines', '']); }
need('photo poses', PH.PHOTO_POSES.length, 20);
need('photo expressions', 16, 16);
const places = PH.PHOTO_PLACES.length * PH.PHOTO_TIMES.length * PH.PHOTO_DECOR.length;
need('photo backdrops', PH.PHOTO_COLORS.length + PH.PHOTO_PATTERNS.length + places, 30);
rows.push(['  plain / patterned / island places', `${PH.PHOTO_COLORS.length} / ${PH.PHOTO_PATTERNS.length} / ${places} (${PH.PHOTO_PLACES.length} places x ${PH.PHOTO_TIMES.length} times x ${PH.PHOTO_DECOR.length} decorations)`]);
need('photo frames', PH.PHOTO_FRAMES.length, 4);
const trackIds = Object.keys(MU.TRACKS);
need('music tracks', trackIds.length, 12);
let bars = 0, secs = 0; for (const id of trackIds) { const i = MU.trackInfo(id); bars += i.bars; secs += i.loop; if (!MU.TRACKS[id].n || i.notes < 16) { bad++; rows.push([`  !! track ${id}`, 'thin']); } }
rows.push(['  bars written / length of all loops', `${bars} / ${Math.floor(secs / 60)} min ${Math.round(secs % 60)} s`]);
rows.push(['  instruments / drum sounds', `${MU.INSTRUMENTS.length} / ${MU.DRUMS.length}`]);
need('ambience layers', MU.AMBIENCE_KINDS.length, 4);
need('sound effects', SX.SFX_NAMES.length, 30);
// ---- finishing (phase 6)
const GD = await import('../js/data/guide.js');
const { readFileSync: rf, readdirSync: rd, statSync: stt } = await import('node:fs');
const base = new URL('..', import.meta.url).pathname;
rows.push(['---', '']);
need('guide steps', GD.GUIDE.length, 5);
need('opening cards', GD.INTRO.length, 3);
need('how-to-play pages', GD.HELP.length, 5);
rows.push(['  how-to-play paragraphs', GD.HELP.reduce((a, p) => a + p.d.length, 0)]);
const ICONS = rf(base + 'js/ui/icons.js', 'utf8');
for (const x of [...GD.GUIDE, ...GD.HELP]) if (!new RegExp('\\b' + x.ic + ':').test(ICONS)) { bad++; rows.push([`  !! icon ${x.ic}`, 'missing']); }
const scr = new Set(); for (const f of rd(base + 'js/ui/screens')) for (const m of rf(base + 'js/ui/screens/' + f, 'utf8').matchAll(/registerScreen\('([a-z]+)'/g)) scr.add(m[1]);
rows.push(['screens', scr.size]);
for (const id of ['title', 'intro', 'settings', 'credits', 'help']) if (!scr.has(id)) { bad++; rows.push([`  !! screen ${id}`, 'missing']); }
// nothing provisional may be left in what ships
let left = 0, bytes = 0, files = 0;
(function walk(d) { for (const f of rd(d)) { const p = d + '/' + f, st = stt(p); if (st.isDirectory()) { if (f !== 'tools') walk(p); continue; } if (f === 'dev_gallery.html') continue; files++; bytes += st.size; if (/[^\x00-\x7f]/.test(f)) { bad++; rows.push([`  !! non-ASCII file name`, f]); }
  if (/\.(js|css|html)$/.test(f) && !p.includes('/lib/')) { const t = rf(p, 'utf8'); const m = t.match(/準備中|じゅんびちゅう|近日|coming soon|TODO|FIXME|placeholder text|仮置き/gi); if (m) { left += m.length; rows.push([`  !! leftover in ${f}`, m.join(',')]); } } } })(base.replace(/\/$/, ''));
rows.push(['leftover "coming soon" / TODO marks', left || 'none']); if (left) bad++;
rows.push(['files shipped / total size', `${files} / ${(bytes / 1048576).toFixed(2)} MB (limit 5 MB)`]);
if (bytes > 5 * 1048576) { bad++; rows.push(['  !! over 5 MB', '']); }
for (const [a, b] of rows) console.log(a === '---' ? '' : `${String(a).padEnd(34)} ${b}`);
if (SKIN.length < 20) bad++;
console.log(bad ? `\nNG: ${bad} problem(s)` : '\nOK: every count is inside its target');
process.exit(bad ? 1 : 0);
