// =====================================================================
// PHONE LAYOUT — the weapon button and its wheel, the stacked status column, the descend button for flying vehicles
// =====================================================================
import './24_time.js'; // load order: the previous file first
import { $, GUNS, equip, gunName, isTouch, keys, state, weapon } from './main.js';
import { heli } from './18_heli.js';
import { gunLocked } from './55_story.js';
import { onLang, tr } from './i18n/i18n.ts';
import { WeaponWheel } from './ui/wheel.ts';
let touchHeli = false, wheel = null;
if (isTouch) {
  document.body.classList.add('touch');
  const hud = $('hud');
  // the status panel, the objective line and the status bars share one column so they can never sit on top of each other
  const lc = document.createElement('div'); lc.id = 'lcol';
  const tl = hud.querySelector('.tl'); tl.before(lc); lc.append(tl, $('barCol'));
  // weapons: one button; hold and slide (or tap, then tap) to choose from the wheel (src/ui/wheel.ts)
  wheel = new WeaponWheel(hud, {
    items: () => GUNS.map((g) => ({ name: gunName(g), locked: gunLocked(g), parts: g.parts })),
    current: () => weapon.i, pick: (k) => equip(k), playing: () => state === 'play',
    lockedNote: () => tr('ストーリーを進めるともらえます', 'Earned in the story'),
  });
  // flying: JUMP climbs, this one descends
  const dn = document.createElement('button'); dn.id = 'tDown'; dn.className = 'hide';
  hud.appendChild(dn);
  dn.addEventListener('pointerdown', (e) => { e.stopPropagation(); keys.KeyX = true; dn.classList.add('on'); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) dn.addEventListener(ev, () => { keys.KeyX = false; dn.classList.remove('on'); });
}
const jumpLabel = () => { $('tJump').textContent = touchHeli ? tr('上昇', 'UP') : 'JUMP'; };
if (isTouch) onLang(() => { $('tDown').textContent = tr('下降', 'DOWN'); jumpLabel(); });
export function updateTouchUi() {
  if (!isTouch) return;
  if (state === 'play') wheel.refresh();
  const u = !!heli.ride;
  if (u === touchHeli) return;
  touchHeli = u; $('tDown').classList.toggle('hide', !u); jumpLabel();
  if (!u) keys.KeyX = false;
}
