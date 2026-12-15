// =====================================================================
// DENPA SHOP — lifetime chaos is also money. Spend it on permanent upgrades (kept across reloads).
// =====================================================================
import './42_taxi.js'; // load order: the previous file first
import { $, GUNS, chime, isTouch, state, toast } from './main.js';
import { hp } from './17_enemies.js';
import { ACH, achLabel, toggleAch } from './21_ach.js';
import { trL } from './i18n/i18n.ts';
import { fwN, life, saveLife, setFwN } from './30_life.js';
export const perk = { spd: 1, bla: 1, kia: 1, tax: 1, cmb: 0, dmg: 1 };
const PERK_COST = [2000, 5000, 12000, 30000, 70000];
export const PERKS = [
  ['spd', '足腰', '足・車・戦車・ヘリの最高速', (n) => `+${n * 6}%`, '足が、あなたより先に着きます'],
  ['dmg', '握力', '銃の威力', (n) => `+${n * 15}%`, '握ると、だいたい壊れます'],
  ['bla', '火薬（多め）', '爆発の広さ', (n) => `+${n * 8}%`, '近所迷惑の半径が広がります'],
  ['kia', '気合い', '空に浮いていられる時間', (n) => `+${n * 30}%`, '落ちるのを、少し先送りにします'],
  ['tax', '接客', '電波タクシーの運賃', (n) => `+${n * 20}%`, '笑顔（屋根の上から）'],
  ['cmb', '集中力', '連鎖が切れるまでの時間', (n) => `+${(n * 0.5).toFixed(1)}秒`, '気が散るまでが長くなります'],
  ['hp', ['タフネス', 'Toughness'], ['体力の最大値', 'Maximum health'], (n) => `+${n * 10}%`, ['ロボの攻撃に長く耐えられる', 'You last longer against the robots']],
];
export const shop = { spent: 0, lv: {}, n: 0, t: 1, told: false };
try { const s = JSON.parse(localStorage.getItem('gc_shop') || 'null'); if (s && Number.isFinite(s.spent) && s.lv) { shop.spent = Math.max(0, s.spent); if (s.lv.hp === undefined) s.lv.hp = s.lv.luk; /* the perk it replaced: the points already spent still count */ for (const p of PERKS) { const v = s.lv[p[0]]; if (Number.isInteger(v) && v > 0) shop.lv[p[0]] = Math.min(PERK_COST.length, v); } } } catch (e) { /* ignore */ }
const perkLv = (id) => shop.lv[id] || 0;
export const shopPts = () => Math.max(0, Math.floor(life.chaos) - shop.spent);
function perkApply() {
  perk.spd = 1 + perkLv('spd') * 0.06; perk.dmg = 1 + perkLv('dmg') * 0.15; perk.bla = 1 + perkLv('bla') * 0.08; perk.kia = 1 + perkLv('kia') * 0.3;
  perk.tax = 1 + perkLv('tax') * 0.2; perk.cmb = perkLv('cmb') * 0.5; hp.max = 100 + perkLv('hp') * 10; hp.v = Math.min(hp.max, hp.v);
  for (const g of GUNS) { if (g.dmg0 === undefined) g.dmg0 = g.dmg; g.dmg = g.dmg0 * perk.dmg; }
  shop.n = 0; for (const p of PERKS) shop.n += perkLv(p[0]);
}
export function shopAfford() { const pts = shopPts(); for (const p of PERKS) { const n = perkLv(p[0]); if (n < PERK_COST.length && PERK_COST[n] <= pts) return true; } return false; }
function shopLabel() { const dot = shopAfford() ? ' ●' : ''; $('btnShop').textContent = isTouch ? `電波ショップ（強化）${dot}` : `強化${dot} (U)`; if (isTouch) achLabel(); }
export function buyPerk(id) {
  const n = perkLv(id), p = PERKS.find((x) => x[0] === id);
  if (!p || n >= PERK_COST.length || PERK_COST[n] > shopPts()) return false;
  shop.spent += PERK_COST[n]; shop.lv[id] = n + 1; perkApply();
  try { localStorage.setItem('gc_shop', JSON.stringify({ spent: shop.spent, lv: shop.lv })); } catch (e) { /* ignore */ }
  chime(); toast(`${trL(p[1])} Lv.${n + 1}：${trL(p[2])} ${p[3](n + 1)}（${trL(p[4])}）`); setFwN(Math.max(fwN, 2));
  drawShop(); shopLabel(); return true;
}
function drawShop() {
  const el = $('shopList'), pts = shopPts(); el.textContent = '';
  $('shopHead').textContent = `電波ショップ　所持：${pts.toLocaleString()} 電波ポイント`;
  for (const [id, name, what, fx, joke] of PERKS) {
    const n = perkLv(id), max = n >= PERK_COST.length, c = document.createElement('div'); c.className = 'perk' + (max ? ' max' : '');
    const b = document.createElement('b'); b.textContent = `${trL(name)}　Lv.${n}`;
    const pp = document.createElement('div'); pp.className = 'pips'; pp.textContent = '◆'.repeat(n) + '◇'.repeat(PERK_COST.length - n);
    const s = document.createElement('span'); s.textContent = max ? `${trL(what)} ${fx(n)}（これ以上は人間をやめます）` : `${trL(what)}：${n ? fx(n) : 'なし'} → ${fx(n + 1)}`;
    const j = document.createElement('span'); j.textContent = max ? '' : `「${trL(joke)}」`; j.style.opacity = '.6';
    const bt = document.createElement('button'); bt.className = 'pill';
    if (max) { bt.textContent = '最大'; bt.disabled = true; } else { bt.textContent = `強化する（${PERK_COST[n].toLocaleString()}）`; bt.disabled = PERK_COST[n] > pts; bt.addEventListener('click', () => buyPerk(id)); }
    c.append(b, pp, s, j, bt); el.appendChild(c);
  }
}
export function toggleShop(force) {
  const el = $('shopPanel'), show = force !== undefined ? force : el.classList.contains('hide');
  el.classList.toggle('hide', !show); if (show) { saveLife(); drawShop(); }
}
export function updateShop(dt) {
  shop.t -= dt; if (shop.t > 0) return; shop.t = 1;
  shopLabel();
  if (!$('shopPanel').classList.contains('hide')) drawShop();
  else if (!shop.told && shop.n === 0 && shopAfford()) { shop.told = true; toast(isTouch ? '電波ポイントが貯まりました。「実績・強化」の中の電波ショップで強化できます' : '電波ポイントが貯まりました。「強化」で何か買えます'); }
}
{
  const b = document.createElement('button'); b.className = 'pill'; b.id = 'btnShop';
  if (isTouch) $('lifeStat').after(b); else $('btnRow').appendChild(b); // phones have no room for a fifth button: the shop opens from the achievements panel
  b.addEventListener('click', () => { toggleAch(false); toggleShop(); });
  const pn = document.createElement('div'); pn.id = 'shopPanel'; pn.className = 'hide';
  pn.innerHTML = '<div class="t" id="shopHead">電波ショップ</div><div class="small" id="shopNote">通貨は、あなたの人生（累計カオス度）です。買ったものは、このブラウザに残ります</div><div id="shopList"></div><button class="pill" id="shopClose">閉じる</button>';
  $('achPanel').after(pn);
  $('shopClose').addEventListener('click', () => toggleShop(false));
  addEventListener('keydown', (e) => { if (e.code === 'KeyU' && state === 'play' && !e.repeat) toggleShop(); });
  perkApply(); shopLabel();
}
ACH.push(['sh1', 'お買い上げ', '電波ショップで何かを強化する', () => shop.n >= 1], ['sh2', '課金（概念）', '強化を合計15回おこなう', () => shop.n >= 15], ['sh3', '完全体', 'すべての強化を最大にする', () => shop.n >= PERKS.length * PERK_COST.length]);
