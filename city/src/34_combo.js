// =====================================================================
// COMBO — things flung or flattened in quick succession chain up and multiply the score
// =====================================================================
import './33_tilt.js'; // load order: the previous file first
import { $, GUNS, V3, chime, spark, toast, whoosh } from './main.js';
import { blast, pickNow, rectAt, rr2, world } from './10_destroy.js';
import { _cp } from './11_cars.js';
import { say } from './12_npc.js';
import { aimTarget } from './14_missions.js';
import { chairs } from './15_chairs.js';
import { buildGunMesh } from './16_weapons2.js';
import { ACH } from './21_ach.js';
import { denpaSay } from './32_voice.js';
import { law } from './38_law.js';
import { perk } from './43_shop.js';
world.comboMax = 0;
const COMBO_TIERS = [[5, 'やや連鎖'], [10, '連鎖（故意）'], [20, 'やりすぎ'], [35, '災害の自覚あり'], [50, 'もはや天気'], [75, '運営が見ています'], [100, '概念が割れました'], [150, '街「もういいです」'], [250, '数えるのをやめました']];
export const combo = { n: 0, t: 0, tier: -1, pulse: 0, ann: null };
const comboMul = () => 1 + Math.min(combo.n, 100) * 0.02;
export function comboHit() { // called from addChaos for every real hit; returns the multiplier
  combo.n++; combo.t = law.combo + perk.cmb; combo.pulse = 1;
  if (combo.n > world.comboMax) world.comboMax = combo.n;
  let k = -1; for (let i = 0; i < COMBO_TIERS.length; i++) if (combo.n >= COMBO_TIERS[i][0]) k = i;
  if (k > combo.tier) { combo.tier = k; combo.ann = COMBO_TIERS[k]; }
  return comboMul();
}
export function updateCombo(dt) {
  if (combo.ann) { toast(`${combo.ann[0]}連鎖：${combo.ann[1]}`); denpaSay(combo.ann[1]); chime(); combo.ann = null; }
  if (combo.n > 0) {
    combo.t -= dt;
    if (combo.t <= 0) {
      if (combo.n >= 10) { const b = combo.n * 20; world.chaos += b; toast(`${combo.n}連鎖おわり（ボーナス +${b.toLocaleString()}）`); }
      combo.n = 0; combo.tier = -1;
    }
  }
  combo.pulse = Math.max(0, combo.pulse - dt * 4);
  const el = $('hudCombo'), txt = combo.n >= 2 ? `連鎖 ${combo.n} ×${comboMul().toFixed(2)}` : '';
  if (el.textContent !== txt) el.textContent = txt;
  el.style.transform = combo.pulse > 0 ? `scale(${(1 + combo.pulse * 0.3).toFixed(2)})` : '';
}
ACH.push(['cb1', 'やりすぎ', '20連鎖する（2.6秒以内に次をふっとばす）', () => world.comboMax >= 20]);
ACH.push(['cb2', '運営が見ています', '80連鎖する', () => world.comboMax >= 80]);
ACH.push(['cb3', '街「もういいです」', '200連鎖する', () => world.comboMax >= 200]);

// =====================================================================
// CHAIR WHISTLE — every chair person within earshot arrives at the target. From above. Seated
// =====================================================================
world.chairBomb = 0;
const WHISTLE_LINES = ['呼ばれたので飛びます', '着席のまま参ります', '集合場所、空なんですね', '笛の音がした気がして', 'すーーーーっ（上方向）'];
const _wt = new V3();
export function callChairs(q) {
  if (!chairs.length) { toast('イスがまだ出勤していません'); return; }
  let n = 0;
  for (const c of chairs) {
    if (c.st === 1) continue;
    const dx = q.x - c.x, dz = q.z - c.z; if (Math.hypot(dx, dz) > 280) continue;
    const T = 1.15 + n * 0.14; // they arrive one after another
    c.st = 1; c.bomb = true; c.y = Math.max(c.y, 0.3);
    c.vx = dx / T; c.vz = dz / T; c.vy = (q.y - c.y) / T + 0.5 * world.grav * T; c.wx = rr2(-6, 6); c.wz = rr2(-6, 6);
    if (n < 2) say(c, pickNow(WHISTLE_LINES), 2.2);
    n++;
  }
  if (n) { toast(`イス、集合（${n}脚・空から）`); whoosh(); } else toast('イスは全員、空にいます');
}
export function chairBomb(c, dt) { // a summoned chair is about to land
  const hr = c.y > 0.5 && c.vy < 0 ? rectAt(c.x, c.y + 0.5, c.z, 0.4) : null;
  if (!hr && !(c.y <= 0.3 && c.vy < 0)) return;
  c.bomb = false; world.chairBomb++;
  const y = Math.max(1, c.y);
  _cp.set(c.x, y, c.z); spark(_cp, 7, 0x7ab8ff, 0.45); spark(_cp, 3, 0xffffff, 0.3);
  blast(c.x, y, c.z, 10, 110);
  if (hr) { c.vx *= -0.4; c.vz *= -0.4; c.x += c.vx * dt * 2; c.z += c.vz * dt * 2; c.vy = 6; }
}
{
  const g = { n: 'イス召喚笛', rate: 2.4, auto: false, speed: 1, spread: 0, pel: 1, snd: [990, 0.45, 0.0], c: 0x7ab8ff, dmg: 0,
    parts: [[.07, .07, .34, 0, .1, .12, 0x7ab8ff], [.11, .11, .1, 0, .1, .3, 0xffffff], [.05, .1, .06, 0, .0, .05, 1]], muz: .36,
    shoot() { aimTarget(_wt); callChairs(_wt); } };
  buildGunMesh(g); GUNS.push(g);
}
ACH.push(['cw1', '着席爆撃', 'イス召喚笛で呼んだイスを20脚着弾させる', () => world.chairBomb >= 20]);
