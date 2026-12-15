// =====================================================================
// COMBO — things wrecked in quick succession chain up and multiply the score
// =====================================================================
import './32_voice.js'; // load order: the previous file first
import { $, chime, toast } from './main.js';
import { world } from './10_destroy.js';
import { ACH } from './21_ach.js';
import { denpaSay } from './32_voice.js';
import { perk } from './43_shop.js';
import { tr } from './i18n/i18n.ts';
world.comboMax = 0;
const COMBO_TIERS = [5, 10, 20, 35, 50, 75, 100, 150, 250]; // a combo this long is called out
const COMBO_SEC = 2.6; // how long the chain waits for the next hit
export const combo = { n: 0, t: 0, tier: -1, pulse: 0, ann: null };
const comboMul = () => 1 + Math.min(combo.n, 100) * 0.02;
export function comboHit() { // called from addChaos for every real hit; returns the multiplier
  combo.n++; combo.t = COMBO_SEC + perk.cmb; combo.pulse = 1;
  if (combo.n > world.comboMax) world.comboMax = combo.n;
  let k = -1; for (let i = 0; i < COMBO_TIERS.length; i++) if (combo.n >= COMBO_TIERS[i]) k = i;
  if (k > combo.tier) { combo.tier = k; combo.ann = COMBO_TIERS[k]; }
  return comboMul();
}
export function updateCombo(dt) {
  if (combo.ann) { const m = tr(`コンボ ×${combo.ann}`, `Combo ×${combo.ann}`); toast(m); denpaSay(m); chime(); combo.ann = null; }
  if (combo.n > 0) {
    combo.t -= dt;
    if (combo.t <= 0) {
      if (combo.n >= 10) { const b = combo.n * 20; world.chaos += b; toast(tr(`コンボ ×${combo.n}　ボーナス +${b.toLocaleString()}`, `Combo ×${combo.n}　bonus +${b.toLocaleString()}`)); }
      combo.n = 0; combo.tier = -1;
    }
  }
  combo.pulse = Math.max(0, combo.pulse - dt * 4);
  const el = $('hudCombo'), txt = combo.n >= 2 ? tr(`コンボ ×${combo.n}`, `Combo ×${combo.n}`) : '';
  if (el.textContent !== txt) el.textContent = txt;
  el.style.transform = combo.pulse > 0 ? `scale(${(1 + combo.pulse * 0.3).toFixed(2)})` : '';
}
ACH.push(['cb1', ['コンボ ×20', 'Combo ×20'], ['コンボを20までつなげる', 'Chain a combo of 20'], () => world.comboMax >= 20]);
ACH.push(['cb2', ['コンボ ×80', 'Combo ×80'], ['コンボを80までつなげる', 'Chain a combo of 80'], () => world.comboMax >= 80]);
