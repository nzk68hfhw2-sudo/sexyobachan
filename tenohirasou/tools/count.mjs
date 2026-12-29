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
need('request types', L.REQ_TYPES.length, 10);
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
for (const [a, b] of rows) console.log(a === '---' ? '' : `${String(a).padEnd(34)} ${b}`);
if (SKIN.length < 20) bad++;
console.log(bad ? `\nNG: ${bad} problem(s)` : '\nOK: every count is inside its target');
process.exit(bad ? 1 : 0);
