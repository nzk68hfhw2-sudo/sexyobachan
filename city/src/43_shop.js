// =====================================================================
// UPGRADE SHOP — the lifetime score is also skill points. Spend them on permanent upgrades (kept across reloads).
// =====================================================================
import './42_taxi.js'; // load order: the previous file first
import { $, GUNS, chime, isTouch, state, toast } from './main.js';
import { hp } from './17_enemies.js';
import { ACH, achLabel, toggleAch } from './21_ach.js';
import { trL } from './i18n/i18n.ts';
import { fwN, life, saveLife, setFwN } from './30_life.js';
import { onLang, pick, tr } from './i18n/i18n.ts';
export const perk = { spd: 1, bla: 1, kia: 1, tax: 1, cmb: 0, dmg: 1 };
const PERK_COST = [2000, 5000, 12000, 30000, 70000];
// [id, name, what it improves, effect at level n] — texts are [日本語, English]
export const PERKS = [
  ['spd', ['スピード', 'Speed'], ['足と乗り物の最高速', 'Top speed on foot and in vehicles'], (n) => `+${n * 6}%`],
  ['dmg', ['パワー', 'Power'], ['武器の威力', 'Weapon damage'], (n) => `+${n * 15}%`],
  ['bla', ['爆発範囲', 'Blast radius'], ['爆発の広さ', 'Size of explosions'], (n) => `+${n * 8}%`],
  ['kia', ['ホバー', 'Hover'], ['ホバーできる時間', 'Hover time'], (n) => `+${n * 30}%`],
  ['tax', ['タクシー運賃', 'Taxi fares'], ['タクシーでもらえる運賃', 'Fares earned from taxi jobs'], (n) => `+${n * 20}%`],
  ['cmb', ['コンボ時間', 'Combo time'], ['コンボが切れるまでの時間', 'Time before a combo ends'], (n) => tr(`+${(n * 0.5).toFixed(1)}秒`, `+${(n * 0.5).toFixed(1)} s`)],
  ['hp', ['タフネス', 'Toughness'], ['体力の最大値', 'Maximum health'], (n) => `+${n * 10}%`],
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
function shopLabel() { const dot = shopAfford() ? ' ●' : ''; $('btnShop').textContent = isTouch ? tr(`アップグレードショップ${dot}`, `Upgrade shop${dot}`) : tr(`強化${dot} (U)`, `Upgrades${dot} (U)`); if (isTouch) achLabel(); }
export function buyPerk(id) {
  const n = perkLv(id), p = PERKS.find((x) => x[0] === id);
  if (!p || n >= PERK_COST.length || PERK_COST[n] > shopPts()) return false;
  shop.spent += PERK_COST[n]; shop.lv[id] = n + 1; perkApply();
  try { localStorage.setItem('gc_shop', JSON.stringify({ spent: shop.spent, lv: shop.lv })); } catch (e) { /* ignore */ }
  chime(); toast(`${pick(p[1])} Lv.${n + 1}：${pick(p[2])} ${p[3](n + 1)}`); setFwN(Math.max(fwN, 2));
  drawShop(); shopLabel(); return true;
}
function drawShop() {
  const el = $('shopList'), pts = shopPts(); el.textContent = '';
  $('shopHead').textContent = tr(`アップグレードショップ　所持：${pts.toLocaleString()} スキルポイント`, `Upgrade shop　You have ${pts.toLocaleString()} skill points`);
  $('shopNote').textContent = tr('スキルポイントは、これまでにかせいだスコアの合計です。アップグレードはこのブラウザに保存されます', 'Skill points are the total score you have earned. Upgrades are kept in this browser');
  $('shopClose').textContent = tr('閉じる', 'Close');
  for (const [id, nm, wh, fx] of PERKS) {
    const name = pick(nm), what = pick(wh);
    const n = perkLv(id), max = n >= PERK_COST.length, c = document.createElement('div'); c.className = 'perk' + (max ? ' max' : '');
    const b = document.createElement('b'); b.textContent = `${trL(name)}　Lv.${n}`;
    const pp = document.createElement('div'); pp.className = 'pips'; pp.textContent = '◆'.repeat(n) + '◇'.repeat(PERK_COST.length - n);
    const s = document.createElement('span'); s.textContent = max ? `${what} ${fx(n)}` : `${what}：${n ? fx(n) : tr('なし', 'none')} → ${fx(n + 1)}`;
    const bt = document.createElement('button'); bt.className = 'pill';
    if (max) { bt.textContent = tr('最大', 'MAX'); bt.disabled = true; } else { bt.textContent = tr(`強化する（${PERK_COST[n].toLocaleString()}）`, `Upgrade (${PERK_COST[n].toLocaleString()})`); bt.disabled = PERK_COST[n] > pts; bt.addEventListener('click', () => buyPerk(id)); }
    c.append(b, pp, s, bt); el.appendChild(c);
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
  else if (!shop.told && shop.n === 0 && shopAfford()) { shop.told = true; toast(isTouch ? tr('スキルポイントがたまりました。「実績・強化」からアップグレードできます', 'You have skill points to spend: open Awards and Upgrades') : tr('スキルポイントがたまりました。「強化」(U) でアップグレードできます', 'You have skill points to spend: press U for upgrades')); }
}
{
  const b = document.createElement('button'); b.className = 'pill'; b.id = 'btnShop';
  if (isTouch) $('lifeStat').after(b); else $('btnRow').appendChild(b); // phones have no room for a fifth button: the shop opens from the achievements panel
  b.addEventListener('click', () => { toggleAch(false); toggleShop(); });
  const pn = document.createElement('div'); pn.id = 'shopPanel'; pn.className = 'hide';
  pn.innerHTML = '<div class="t" id="shopHead"></div><div class="small" id="shopNote"></div><div id="shopList"></div><button class="pill" id="shopClose"></button>';
  $('achPanel').after(pn);
  $('shopClose').addEventListener('click', () => toggleShop(false));
  addEventListener('keydown', (e) => { if (e.code === 'KeyU' && state === 'play' && !e.repeat) toggleShop(); });
  perkApply(); shopLabel(); drawShop();
  onLang(() => { shopLabel(); drawShop(); });
}
ACH.push(['sh1', ['はじめての強化', 'First upgrade'], ['アップグレードショップで何かを強化する', 'Buy something at the upgrade shop'], () => shop.n >= 1], ['sh3', ['フルアップグレード', 'Fully upgraded'], ['すべての強化を最大にする', 'Max out every upgrade'], () => shop.n >= PERKS.length * PERK_COST.length]);
