// All wardrobe items as objects, built from the row tables.
import { TOPS, BOTTOMS } from './tops.js';
import { ONEPIECE, OUTER, SETUP, COSTUME } from './outfits.js';
import { SHOES, SOCKS } from './feet.js';
import { HATS } from './hats.js';
import { GLASSES, ACC, BAGS } from './goods.js';
import { colorCount } from './palettes.js';
import { PATTERNS } from './styles.js';

const TABLES = { top: TOPS, bottom: BOTTOMS, onepiece: ONEPIECE, outer: OUTER, setup: SETUP, costume: COSTUME, shoes: SHOES, socks: SOCKS, hat: HATS, glasses: GLASSES, acc: ACC, bag: BAGS };

export const ITEMS = [];
export const ITEM = {};
for (const cat in TABLES) {
  for (const row of TABLES[cat]) {
    const [id, n, tpl, p, pal, tags, rare, price, season, x = {}] = row;
    const it = { id, n, cat, tpl, p, pal, tags, rare, price, season, lim: !!x.lim, pf: x.pf || null, fr: x.fr || null, head: !!x.head, rough: x.rough ?? null, ps: x.ps ?? null, colors: colorCount(pal), index: ITEMS.length };
    if (ITEM[id]) throw new Error('duplicate wardrobe id: ' + id);
    ITEM[id] = it;
    ITEMS.push(it);
  }
}
export const PATTERN_COUNT = PATTERNS.length;
export function itemsOf(cat) { return ITEMS.filter((it) => it.cat === cat); }
export function variantCount(it) { return it.colors * PATTERN_COUNT; }
export const TOTAL_VARIANTS = ITEMS.reduce((a, it) => a + variantCount(it), 0);
