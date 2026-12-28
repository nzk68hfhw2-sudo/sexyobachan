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
for (const [a, b] of rows) console.log(a === '---' ? '' : `${String(a).padEnd(28)} ${b}`);
if (SKIN.length < 20) bad++;
console.log(bad ? `\nNG: ${bad} problem(s)` : '\nOK: every count is inside its target');
process.exit(bad ? 1 : 0);
