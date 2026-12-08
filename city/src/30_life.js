// =====================================================================
// LIFETIME — totals that survive a reload, and the denpa level they add up to
// =====================================================================
import './29_tank.js'; // load order: the previous file first
import { camYaw, chime, player, spark, toast } from './main.js';
import { rr2, world } from './10_destroy.js';
import { _cp } from './11_cars.js';
import { flungCount } from './12_npc.js';
import { banner } from './13_chaos.js';
import { ACH } from './21_ach.js';
import { LAWS, law } from './38_law.js';
const LV_NAMES = ['圏外', 'アンテナ1本', 'アンテナ3本', '混線気味', 'ラジオが勝手に鳴る', '毒電波', '怪電波', '歩く基地局', '電波塔（本人）', '周波数そのもの', '概念', '運営側'];
export const life = { chaos: 0, destroyed: 0, flung: 0, sec: 0, runs: 0, kin: 0, lv: 0, mul: 1 };
try { const s = JSON.parse(localStorage.getItem('gc_life') || 'null'); if (s) for (const k of ['chaos', 'destroyed', 'flung', 'sec', 'runs', 'kin']) if (Number.isFinite(s[k])) life[k] = s[k]; } catch (e) { /* ignore */ }
const lvOf = (c) => Math.floor(Math.sqrt(Math.max(0, c) / 1500));
const lvName = (n) => (n < LV_NAMES.length ? LV_NAMES[n] : `運営側（${n - LV_NAMES.length + 2}周目）`);
function setLv(n) { life.lv = n; life.mul = 1 + Math.min(50, n) * 0.03; }
setLv(lvOf(life.chaos));
export let lifeC = 0, lifeD = 0, lifeF = 0, lifeSave = 5, lifeRun = false, fwT = 0, fwN = 0;
export function setFwN(v) { return (fwN = v); } // fwN is assigned from other files
export function saveLife() { try { localStorage.setItem('gc_life', JSON.stringify({ chaos: Math.floor(life.chaos), destroyed: life.destroyed, flung: life.flung, sec: Math.floor(life.sec), runs: life.runs, kin: life.kin })); } catch (e) { /* ignore */ } }
addEventListener('pagehide', saveLife);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveLife(); });
export function lifeText() {
  return `電波Lv.${life.lv}「${lvName(life.lv)}」カオス倍率 ×${life.mul.toFixed(2)} ／ 累計：カオス ${Math.floor(life.chaos).toLocaleString()} ・ 崩壊 ${life.destroyed.toLocaleString()} 棟 ・ ふっとばし ${life.flung.toLocaleString()} 人 ・ 金 ${life.kin} 個 ・ ${Math.floor(life.sec / 60)} 分 ・ 来訪 ${life.runs} 回 ／ 本日の法則：${LAWS[law.k][0]}`;
}
const FW_COL = [0xff4ad0, 0x4affc0, 0xffe14a, 0x7ab8ff, 0xff7a3a];
export function firework() { // a burst in front of the camera, low enough to actually be on screen
  const a = camYaw + Math.PI + rr2(-0.6, 0.6), d = 16 + Math.random() * 22;
  _cp.set(player.pos.x + Math.sin(a) * d, player.pos.y + 5 + Math.random() * 12, player.pos.z + Math.cos(a) * d);
  spark(_cp, 3 + Math.random() * 3, FW_COL[Math.floor(Math.random() * FW_COL.length)], 0.7); spark(_cp, 1.5, 0xffffff, 0.35);
}
export function updateLife(dt) {
  if (!lifeRun) {
    lifeRun = true; life.runs++; lifeC = world.chaos; lifeD = world.destroyed; lifeF = flungCount;
    if (life.runs > 1) setTimeout(() => toast(`おかえりなさい（${life.runs}回目）電波Lv.${life.lv}`), 2600);
  }
  life.sec += dt;
  life.chaos += Math.max(0, world.chaos - lifeC); lifeC = world.chaos;
  life.destroyed += Math.max(0, world.destroyed - lifeD); lifeD = world.destroyed;
  life.flung += Math.max(0, flungCount - lifeF); lifeF = flungCount;
  const n = lvOf(life.chaos);
  if (n > life.lv) { setLv(n); banner(`電波レベル ${n}：${lvName(n)}`, `カオス倍率 ×${life.mul.toFixed(2)}（リロードしても残ります）`); chime(); fwN = 9; fwT = 0; saveLife(); }
  if (fwN > 0) { fwT -= dt; if (fwT <= 0) { fwT = 0.22; fwN--; firework(); } }
  lifeSave -= dt; if (lifeSave <= 0) { lifeSave = 6; saveLife(); }
}
ACH.push(['lv3', '受信感度良好', '電波レベル3になる（累計カオスで上がる）', () => life.lv >= 3]);
ACH.push(['lv8', '電波塔（本人）', '電波レベル8になる', () => life.lv >= 8]);
