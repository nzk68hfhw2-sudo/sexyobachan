// Game state + persistence (localStorage with in-memory fallback)
import { BASES, MIXINS, RIBBONS, VESSELS, TOPPINGS, MACHINES } from './data.js';

const KEY = 'tanoshii_ice_v1';
export const ALL = { base: BASES, mixin: MIXINS, ribbon: RIBBONS, vessel: VESSELS, topping: TOPPINGS, machine: MACHINES };
function fresh() {
  const own = {};
  for (const cat in ALL) { own[cat] = {}; for (const o of ALL[cat]) if (!o.cost) own[cat][o.id] = 1; }
  const d = { v: 1, money: 0, own, zukan: {}, order: [], served: 0, earned: 0, specials: {}, seen: {}, tut: 0, vol: 0.8, mute: 0, softA: 'vanilla', softB: 'choco', best: 0, poops: 0, quality: -1, tutMix: 0, swirlTip: 0 };
  // fields added later: defaults here so that old saves load unchanged (one line per team to keep merges clean)
  Object.assign(d, { cb: 0, cbB: 0, cu: {}, dg: null, dgS: 0, dgL: '', day: null, dayN: 1, evL: 0, evS: 0 }); // meta.js: ★5 combo (now / best), customer book, daily goals (+ streak, last all-clear date), the running day (+ its number), events (last customer had one / kinds seen)
  Object.assign(d, { snd: {}, sndR: 0, buttTip: 0, deco: {}, decoOwn: {} }); // toys: sound book (heard names, reward paid), back-machine hint shown, shop decoration (chosen option per kind, bought options)
  return d;
}
export const S = {
  save: fresh(), storageOk: true,
  mode: 'title', phase: 'title', station: '', customer: null, order: null, busy: false,
};
export const hooks = {}; // filled by game.js (avoids import cycles)
// extension points other modules fill at import time: extra tabs for the zukan and shop panels
// zukanTabs / shopTabs: { id, label, render(body, rerender) }
export const ext = { zukanTabs: [], shopTabs: [] };

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) { const d = JSON.parse(raw); if (d && d.v === 1) { const f = fresh(); S.save = Object.assign(f, d); for (const cat in f.own) S.save.own[cat] = Object.assign({}, fresh().own[cat], d.own && d.own[cat]); } }
  } catch (e) { S.storageOk = false; }
  try { window.localStorage.setItem(KEY + '_t', '1'); window.localStorage.removeItem(KEY + '_t'); } catch (e) { S.storageOk = false; }
  return S.save;
}
let saveTimer = 0;
export function saveNow() {
  if (!S.storageOk) return false;
  try { window.localStorage.setItem(KEY, JSON.stringify(S.save)); return true; }
  catch (e) {
    // quota: drop pictures (oldest first) and retry once; otherwise keep playing from memory
    try { const ks = S.save.order.slice(); let n = 0; for (const k of ks) { const z = S.save.zukan[k]; if (z && z.img) { delete z.img; if (++n >= 20) break; } } window.localStorage.setItem(KEY, JSON.stringify(S.save)); return true; }
    catch (e2) { S.storageOk = false; return false; }
  }
}
export function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); }
export function resetSave() { S.save = fresh(); try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }

export const has = (cat, id) => !!(S.save.own[cat] && S.save.own[cat][id]);
export const hasMachine = (id) => has('machine', id);
export function owned(cat) { return ALL[cat].filter((o) => has(cat, o.id)); }
export function buy(cat, id) {
  const o = ALL[cat].find((x) => x.id === id); if (!o || has(cat, id)) return false;
  if (S.save.money < o.cost) return false;
  S.save.money -= o.cost; S.save.own[cat][id] = 1; saveSoon(); return true;
}
export function unlockAll() { for (const cat in ALL) for (const o of ALL[cat]) S.save.own[cat][o.id] = 1; saveSoon(); }
export function netaOwned() { let n = 0; for (const cat of ['base', 'mixin', 'ribbon', 'vessel', 'topping']) for (const o of ALL[cat]) if (o.neta && has(cat, o.id)) n++; return n; }
export function addMoney(v) { S.save.money += v; S.save.earned += Math.max(0, v); saveSoon(); }
