// =====================================================================
// LAW OF THE DAY — every launch picks one rule that bends the whole session
// =====================================================================
import './37_big.js'; // load order: the previous file first
import { world } from './10_destroy.js';
import { NEWS, banner } from './13_chaos.js';
import { setChairScale } from './15_chairs.js';
import { setSgScale } from './19_sausage.js';
import { ACH } from './21_ach.js';
import { setTod } from './24_time.js';
export const base = { grav: 26, npcScale: 1, speedMul: 1, chair: 1, sg: 1 };
export const law = { k: 0, mul: 1, combo: 2.6, kiai: false, night: false, told: false, t: 4, seen: new Set() };
export const LAWS = [
  ['重力は半額です', 'よく跳び、よく飛びます', () => { base.grav = 13; }],
  ['住人は、ふだんより大きい', '理由は聞かないでください', () => { base.npcScale = 1.7; }],
  ['足が速い日です', '全員ではなく、あなただけ', () => { base.speedMul = 1.5; }],
  ['爆発は大盛り無料です', '半径1.5倍でお出ししています', () => { world.blastMul = 1.5; }],
  ['カオス度の相場が上がっています', '本日にかぎり1.5倍', () => { law.mul = 1.5; }],
  ['今日は夜から始まります', '夜勤手当（1.5倍）つき', () => { law.night = true; }],
  ['ソーセージが豊作です', '大きく育ちました', () => { base.sg = 1.8; }],
  ['イスのひとが育ち気味です', '座高が気になります', () => { base.chair = 2; }],
  ['連鎖が切れにくい日です', '5秒まで待ってくれます', () => { law.combo = 5; }],
  ['気合いが無限です', '浮いたまま暮らせます', () => { law.kiai = true; }],
];
export function setLaw(k) { // also used by tests; resets everything a law can touch first
  Object.assign(base, { grav: 26, npcScale: 1, speedMul: 1, chair: 1, sg: 1 }); world.blastMul = 1; law.mul = 1; law.combo = 2.6; law.kiai = false; law.night = false;
  law.k = k; LAWS[k][2]();
  world.grav = base.grav; world.npcScale = base.npcScale; world.speedMul = base.speedMul; setChairScale(base.chair); setSgScale(base.sg);
}
{
  let last = -1;
  try { last = +(localStorage.getItem('gc_law') ?? -1); for (const x of JSON.parse(localStorage.getItem('gc_laws') || '[]')) if (x >= 0 && x < LAWS.length) law.seen.add(x); } catch (e) { /* ignore */ }
  let k = Math.floor(Math.random() * LAWS.length); if (k === last) k = (k + 1 + Math.floor(Math.random() * (LAWS.length - 1))) % LAWS.length;
  setLaw(k); law.seen.add(k);
  try { localStorage.setItem('gc_law', String(k)); localStorage.setItem('gc_laws', JSON.stringify([...law.seen])); } catch (e) { /* ignore */ }
  NEWS.push(`【法則】本日の法則は「${LAWS[k][0]}」です。開き直すと変わります`);
}
export function updateLaw(dt) {
  if (law.told) return;
  if (law.night && law.t === 4) setTod(1, true);
  law.t -= dt;
  if (law.t <= 0) { law.told = true; banner(`本日の法則：${LAWS[law.k][0]}`, `${LAWS[law.k][1]}（開き直すと変わります）`); }
}
ACH.push(['lw1', '法の下の不平等', '「本日の法則」を5種類体験する（開き直すたびに変わる）', () => law.seen.size >= 5]);
