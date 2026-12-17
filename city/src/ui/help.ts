// The controls panel. It is not on screen all the time any more: the ? button (or H) opens it, and it lists the
// controls of whatever the player is using — keyboard and mouse, the touch buttons, or the gamepad.
import { onLang, t } from '../i18n/i18n';
import { inputMode, key, moveKeys } from './keys';

/** row: where the ? button goes. panel: the element that shows the list. playing: is the game in play? */
export function initHelp(row: HTMLElement, panel: HTMLElement, playing: () => boolean): void {
  const btn = document.createElement('button'); btn.id = 'btnHelp'; btn.className = 'pill'; btn.type = 'button'; row.append(btn);
  const draw = (): void => {
    const m = inputMode(), vars: Record<string, string> = { move: moveKeys() };
    for (const a of ['dash', 'jump', 'fire', 'next', 'prev', 'use', 'brake', 'item', 'view', 'photo', 'map', 'phone', 'ach', 'shop', 'pause']) vars[a] = key(a);
    panel.textContent = '';
    const h = document.createElement('b'); h.textContent = t('help.title'); panel.append(h);
    for (const line of t(`help.${m}`, vars).split('\n')) panel.append(line, document.createElement('br'));
    const n = document.createElement('small'); n.textContent = t('help.note'); panel.append(n);
  };
  const toggle = (show = !panel.classList.contains('open')): void => { if (show) draw(); panel.classList.remove('hide'); panel.classList.toggle('open', show); };
  btn.addEventListener('click', () => toggle());
  panel.addEventListener('pointerdown', (e) => { e.stopPropagation(); toggle(false); }); // a tap on the panel puts it away
  addEventListener('keydown', (e) => { const el = e.target as HTMLElement | null; if (e.code === 'KeyH' && !e.repeat && playing() && !(el && el.tagName === 'INPUT')) toggle(); });
  onLang(() => { btn.textContent = t(document.body.classList.contains('touch') ? 'help.btnTouch' : 'help.btn'); if (panel.classList.contains('open')) draw(); });
}
