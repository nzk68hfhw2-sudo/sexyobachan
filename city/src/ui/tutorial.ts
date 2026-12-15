// The tutorial of a first game: seven short steps, each done by actually doing it (walk, look, jump, shoot, get into
// a car, open the map, go to the first chapter). It can be skipped, and once finished or skipped it never comes back:
// that is remembered under its own key in the browser, not in the save data.
// This file knows nothing about the game's internals: src/99_start.js tells it every frame what the player is doing.
import { onLang, t, type TextKey } from '../i18n/i18n';
import { inputMode, key, moveKeys, type InputMode } from './keys';
import { TUT_STEPS, TutorialFlow, type TutStep, type TutView } from './tutorial-flow';

export const TUTORIAL_KEY = 'gc_tutorial';
const has = (): boolean => { try { return localStorage.getItem(TUTORIAL_KEY) === '1'; } catch { return true; } }; // no storage: it would come back at every start, so leave it out
class Tutorial {
  private flow: TutorialFlow | null = null;
  private el = document.createElement('div'); private head = document.createElement('small'); private main = document.createElement('b'); private sub = document.createElement('span'); private skipBtn = document.createElement('button');
  private sig = ''; private blocked = false; private hidden = false;
  /** called when the tutorial ends: 'done' (every step), 'skip' (the player's choice) or 'mission' (the player went straight to work) */
  onEnd: ((how: 'done' | 'skip' | 'mission') => void) | null = null;
  constructor() {
    this.el.id = 'tut'; this.skipBtn.id = 'tutSkip'; this.skipBtn.className = 'pill'; this.skipBtn.type = 'button';
    this.el.append(this.head, this.main, this.sub, this.skipBtn);
    this.skipBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.skipBtn.addEventListener('click', (e) => { e.stopPropagation(); this.skip(); });
    addEventListener('keydown', (e) => { if (e.code === 'Tab' && this.active && !this.hidden) { e.preventDefault(); this.skip(); } });
    onLang(() => { this.sig = ''; });
  }
  get active(): boolean { return !!this.flow; }
  get step(): TutStep | null { return this.flow ? this.flow.step : null; }
  /** puts the card on the page, after the element given (the objective line) */
  mount(after: HTMLElement): void { after.after(this.el); }
  /** Begins the tutorial unless it has been done or skipped before, or was switched off. Returns whether it began. */
  start(): boolean {
    if (this.blocked || this.flow || has()) return false;
    this.flow = new TutorialFlow(); this.sig = ''; return true;
  }
  /** One frame. `hide`: something else has the player's attention (a menu, a conversation). Returns the step that is on. */
  update(v: TutView, hide: boolean): TutStep | null {
    const f = this.flow; if (!f) return null;
    if (v.mission) { this.end('mission'); return null; }
    f.update(v);
    if (!f.step) { this.end('done'); return null; }
    this.hidden = hide; this.el.style.display = hide ? 'none' : 'block'; this.draw(f.step, v);
    return f.step;
  }
  skipStep(): void { this.flow?.skipStep(); }
  /** the player does not want it: it is over for good */
  skip(): void { if (this.flow) this.end('skip'); }
  /** Out of the way for this session without a word and without remembering it (automated tests, the benchmark). */
  off(): void { this.blocked = true; this.flow = null; this.el.style.display = 'none'; }
  private end(how: 'done' | 'skip' | 'mission'): void {
    this.flow = null; this.el.style.display = 'none';
    try { localStorage.setItem(TUTORIAL_KEY, '1'); } catch { /* it will be offered again next time */ }
    this.onEnd?.(how);
  }
  private draw(s: TutStep, v: TutView): void {
    const m: InputMode = inputMode(), d = s === 'go' ? Math.round(v.markDist) : 0, sig = `${s}|${m}|${d}`;
    if (sig === this.sig) return; this.sig = sig;
    const vars = { move: moveKeys(), dash: m === 'touch' ? 'DASH' : key('dash'), jump: key('jump'), fire: key('fire'), use: key('use'), map: key('map'), d };
    const tx = (k: string): string => t(k as TextKey, vars);
    this.head.textContent = t('tut.head', { n: TUT_STEPS.indexOf(s) + 1, all: TUT_STEPS.length });
    this.main.textContent = tx(`tut.${s}.${s === 'go' ? 'all' : m}`);
    this.sub.textContent = tx(`tut.${s}.note`);
    this.skipBtn.textContent = t(m === 'kb' ? 'tut.skipKey' : 'tut.skip');
  }
}
/** the one tutorial of this page */
export const tutorial = new Tutorial();
