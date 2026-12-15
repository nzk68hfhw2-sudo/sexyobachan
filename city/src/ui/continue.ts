// "つづきから" on the character-select screen: starts the game, then restores the most recent save.
import { $id, getBridge } from '../game/bridge';
import { describe, type Session } from '../save/session';
import { onLang, t } from '../i18n/i18n';

export function addContinueButton(session: Session): void {
  const latest = session.store.latest(); if (!latest) return;
  const start = $id<HTMLButtonElement>('startBtn');
  const b = document.createElement('button'); b.id = 'continueBtn';
  onLang(() => { b.textContent = t('continue.btn', { v: describe(latest.save) }); });
  b.addEventListener('click', () => {
    start.click(); // the normal start sequence first (music, HUD, weapon bar)…
    if (session.load(latest.slot)) getBridge().toast(t('continue.done')); // …then put the saved game back
  });
  start.after(b);
}
