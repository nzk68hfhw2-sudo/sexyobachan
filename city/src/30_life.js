// =====================================================================
// LIFETIME — totals that survive a reload, and the player level they add up to
// =====================================================================
import './29_tank.js'; // load order: the previous file first
import { camYaw, chime, player, spark, toast } from './main.js';
import { rr2, world } from './10_destroy.js';
import { _cp } from './11_cars.js';
import { banner } from './13_chaos.js';
import { ACH } from './21_ach.js';
import { lang, tr } from './i18n/i18n.ts';
export const life = { chaos: 0, destroyed: 0, sec: 0, runs: 0, lv: 0, mul: 1 };
try { const s = JSON.parse(localStorage.getItem('gc_life') || 'null'); if (s) for (const k of ['chaos', 'destroyed', 'sec', 'runs']) if (Number.isFinite(s[k])) life[k] = s[k]; } catch (e) { /* ignore */ }
const lvOf = (c) => Math.floor(Math.sqrt(Math.max(0, c) / 1500));
function setLv(n) { life.lv = n; life.mul = 1 + Math.min(50, n) * 0.03; }
setLv(lvOf(life.chaos));
let lifeC = 0, lifeD = 0, lifeSave = 5, lifeRun = false, fwT = 0;
export let fwN = 0;
export function setFwN(v) { return (fwN = v); } // fwN is assigned from other files
export function saveLife() { try { localStorage.setItem('gc_life', JSON.stringify({ chaos: Math.floor(life.chaos), destroyed: life.destroyed, sec: Math.floor(life.sec), runs: life.runs })); } catch (e) { /* ignore */ } }
addEventListener('pagehide', saveLife);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveLife(); });
export function lifeText() {
  const n = (v) => Math.floor(v).toLocaleString(lang() === 'en' ? 'en-US' : 'ja-JP');
  return tr(`プレイヤーLv.${life.lv}　スコア倍率 ×${life.mul.toFixed(2)} ／ 累計：スコア ${n(life.chaos)} ・ こわしたビル ${n(life.destroyed)} 棟 ・ プレイ ${n(life.sec / 60)} 分`,
    `Player Lv.${life.lv}　Score multiplier ×${life.mul.toFixed(2)} / Lifetime: score ${n(life.chaos)} · buildings destroyed ${n(life.destroyed)} · played ${n(life.sec / 60)} min`);
}
const FW_COL = [0xff4ad0, 0x4affc0, 0xffe14a, 0x7ab8ff, 0xff7a3a];
function firework() { // a burst in front of the camera, low enough to actually be on screen
  const a = camYaw + Math.PI + rr2(-0.6, 0.6), d = 16 + Math.random() * 22;
  _cp.set(player.pos.x + Math.sin(a) * d, player.pos.y + 5 + Math.random() * 12, player.pos.z + Math.cos(a) * d);
  spark(_cp, 3 + Math.random() * 3, FW_COL[Math.floor(Math.random() * FW_COL.length)], 0.7); spark(_cp, 1.5, 0xffffff, 0.35);
}
export function updateLife(dt) {
  if (!lifeRun) {
    lifeRun = true; life.runs++; lifeC = world.chaos; lifeD = world.destroyed;
    if (life.runs > 1) setTimeout(() => toast(tr(`おかえりなさい！ プレイヤーLv.${life.lv}`, `Welcome back! Player Lv.${life.lv}`)), 2600);
  }
  life.sec += dt;
  life.chaos += Math.max(0, world.chaos - lifeC); lifeC = world.chaos;
  life.destroyed += Math.max(0, world.destroyed - lifeD); lifeD = world.destroyed;
  const n = lvOf(life.chaos);
  if (n > life.lv) { setLv(n); banner(tr(`レベルアップ！ プレイヤーレベル ${n}`, `LEVEL UP! Player level ${n}`), tr(`スコア倍率 ×${life.mul.toFixed(2)}`, `Score multiplier ×${life.mul.toFixed(2)}`)); chime(); fwN = 9; fwT = 0; saveLife(); }
  if (fwN > 0) { fwT -= dt; if (fwT <= 0) { fwT = 0.22; fwN--; firework(); } }
  lifeSave -= dt; if (lifeSave <= 0) { lifeSave = 6; saveLife(); }
}
ACH.push(['lv3', ['レベル3', 'Level 3'], ['プレイヤーレベル3になる（スコアをかせぐと上がる）', 'Reach player level 3 (it rises with the score you earn)'], () => life.lv >= 3]);
ACH.push(['lv8', ['レベル8', 'Level 8'], ['プレイヤーレベル8になる', 'Reach player level 8'], () => life.lv >= 8]);
