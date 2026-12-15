// =====================================================================
// PHONE LAYOUT — weapon switcher + grid, stacked status column, the descend button for flying vehicles
// =====================================================================
import './24_time.js'; // load order: the previous file first
import { $, equip, isTouch, keys, state, weapon } from './main.js';
import { heli } from './18_heli.js';
import { onLang, tr } from './i18n/i18n.ts';
let touchHeli = false;
if (isTouch) {
  document.body.classList.add('touch');
  const hud = $('hud');
  // the status panel and the status bars share one column so they can never sit on top of each other
  const lc = document.createElement('div'); lc.id = 'lcol';
  const tl = hud.querySelector('.tl'); tl.before(lc); lc.append(tl, $('barCol'));
  // weapons: ◀ current ▶, tap the name for the full grid
  const sw = document.createElement('div'); sw.id = 'wsw';
  sw.innerHTML = '<button id="wPrev">◀</button><button id="wCur"></button><button id="wNext">▶</button>';
  hud.appendChild(sw);
  const tap = (id, f) => $(id).addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); if (state === 'play') f(); });
  tap('wPrev', () => equip(weapon.i - 1));
  tap('wNext', () => equip(weapon.i + 1));
  tap('wCur', () => { $('weapons').classList.toggle('open'); });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest || !e.target.closest('#weapons,#wsw')) $('weapons').classList.remove('open'); }, true);
  // flying: JUMP climbs, this one descends
  const dn = document.createElement('button'); dn.id = 'tDown'; dn.className = 'hide';
  hud.appendChild(dn);
  dn.addEventListener('pointerdown', (e) => { e.stopPropagation(); keys.KeyX = true; dn.classList.add('on'); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) dn.addEventListener(ev, () => { keys.KeyX = false; dn.classList.remove('on'); });
}
const jumpLabel = () => { $('tJump').textContent = touchHeli ? tr('上昇', 'UP') : 'JUMP'; };
if (isTouch) onLang(() => { $('tDown').textContent = tr('下降', 'DOWN'); if (!$('wCur').textContent) $('wCur').textContent = tr('武器', 'Weapon'); jumpLabel(); });
export function updateTouchUi() {
  if (!isTouch) return;
  const u = !!heli.ride;
  if (u === touchHeli) return;
  touchHeli = u; $('tDown').classList.toggle('hide', !u); jumpLabel();
  if (!u) keys.KeyX = false;
}
