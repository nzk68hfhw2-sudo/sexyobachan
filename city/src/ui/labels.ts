// Fixed labels of the start, login and character-select screens and a few HUD buttons. index.html carries the
// Japanese text (it is on screen before any code has loaded); this swaps in the current language and adds the
// language button to the login panel, so the game can be read from its first screen in either language.
import { onLang, t, type TextKey } from '../i18n/i18n';
import { settings } from '../settings/settings';

const q = <T extends HTMLElement>(sel: string): T | null => document.querySelector<T>(sel);
/** selector → text key, for elements whose whole text is one label */
const PLAIN: ReadonlyArray<readonly [string, TextKey]> = [
  ['#login p.lead', 'login.lead'], ['#login label[for="pname"]', 'login.name'], ['#login label[for="ppass"]', 'login.pass'], ['#login .hint', 'login.hint'],
  ['#select h3', 'select.title'], ['#select .card[data-c="A"] b', 'select.a'], ['#select .card[data-c="A"] span', 'select.aNote'],
  ['#select .card[data-c="B"] b', 'select.b'], ['#select .card[data-c="B"] span', 'select.bNote'], ['#startBtn', 'select.start'],
  ['#mapClose', 'hud.close'], ['#achClose', 'hud.close'], ['#sound', 'hud.sound'],
];
function apply(): void {
  for (const [sel, key] of PLAIN) { const e = q(sel); if (e) e.textContent = t(key); }
  const name = q<HTMLInputElement>('#pname'); if (name) name.placeholder = t('login.namePh');
  const note = q('#loadNote'); if (note) { note.textContent = t('gate.note'); const s = document.createElement('small'); s.textContent = t('gate.noteSmall'); note.append(document.createElement('br'), s); }
  const login = q<HTMLButtonElement>('#loginBtn'); if (login) login.textContent = t(login.disabled ? 'login.loading' : 'login.go'); // disabled = the models are still loading
  const lang = q('#langBtn'); if (lang) lang.textContent = t('login.lang');
}
{
  const hint = q('#login .hint');
  if (hint) { // the language can be chosen before the game starts (it is also in the pause menu's settings)
    const b = document.createElement('button'); b.id = 'langBtn'; b.type = 'button'; b.className = 'pill'; b.style.marginTop = '12px';
    b.addEventListener('click', () => settings.set({ lang: settings.get().lang === 'ja' ? 'en' : 'ja' }));
    hint.after(b);
  }
}
onLang(apply);
