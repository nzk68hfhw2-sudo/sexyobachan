// =====================================================================
// PHONE LAYOUT — weapon switcher + grid, stacked status column, UFO descend button
// =====================================================================
import './27_sgun.js'; // load order: the previous file first
import { $, equip, isTouch, keys, state, weapon } from './main.js';
import { ufo } from './18_ufo.js';
let touchUfo = false;
if (isTouch) {
  document.body.classList.add('touch');
  const hud = $('hud');
  // status panel and boss bars share one column so they can never sit on top of each other
  const lc = document.createElement('div'); lc.id = 'lcol';
  const tl = hud.querySelector('.tl'); tl.before(lc); lc.append(tl, $('bossBar')); if ($('dayBar')) lc.append($('dayBar'));
  $('btnMap').textContent = 'マップ';
  // weapons: ◀ current ▶, tap the name for the full grid
  const sw = document.createElement('div'); sw.id = 'wsw';
  sw.innerHTML = '<button id="wPrev">◀</button><button id="wCur">武器</button><button id="wNext">▶</button>';
  hud.appendChild(sw);
  const tap = (id, f) => $(id).addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); if (state === 'play') f(); });
  tap('wPrev', () => equip(weapon.i - 1));
  tap('wNext', () => equip(weapon.i + 1));
  tap('wCur', () => { $('weapons').classList.toggle('open'); });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest || !e.target.closest('#weapons,#wsw')) $('weapons').classList.remove('open'); }, true);
  // UFO: JUMP climbs, this one descends
  const dn = document.createElement('button'); dn.id = 'tDown'; dn.textContent = '下降'; dn.className = 'hide';
  hud.appendChild(dn);
  dn.addEventListener('pointerdown', (e) => { e.stopPropagation(); keys.KeyX = true; dn.classList.add('on'); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) dn.addEventListener(ev, () => { keys.KeyX = false; dn.classList.remove('on'); });
}
export function updateTouchUi() {
  if (!isTouch) return;
  const u = !!ufo.ride;
  if (u === touchUfo) return;
  touchUfo = u; $('tDown').classList.toggle('hide', !u); $('tJump').textContent = u ? '上昇' : 'JUMP';
  if (!u) keys.KeyX = false;
}
