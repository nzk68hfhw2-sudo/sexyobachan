// Glue between the save store and the running game: manual saves, autosave, play time.
import { getBridge } from '../game/bridge';
import { lang, t } from '../i18n/i18n';
import { SAVE_VERSION, SaveStore, browserStorage, type Save, type Slot } from './save';

declare const __APP_VERSION__: string;
const AUTOSAVE_SEC = 30;

export class Session {
  readonly store = new SaveStore(browserStorage());
  playSec = 0;
  private last = performance.now();
  private sinceAuto = 0;

  constructor() {
    setInterval(() => this.tick(), 1000);
    addEventListener('pagehide', () => { if (this.playing()) this.save('auto'); });
    addEventListener('gc-autosave', () => { if (this.playing()) this.save('auto'); }); // the game asks: a mission was finished, the player slept
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.playing()) this.save('auto'); });
  }
  private playing(): boolean { const g = getBridge(); return g.state === 'play'; }
  private tick(): void {
    const now = performance.now(), dt = Math.min(2, (now - this.last) / 1000); this.last = now;
    const g = getBridge();
    if (g.state !== 'play' || g.paused) return;
    this.playSec += dt; this.sinceAuto += dt;
    if (this.sinceAuto >= AUTOSAVE_SEC) { this.sinceAuto = 0; this.save('auto'); }
  }
  /** Writes the current game into a slot. False if storage refused (private mode, sandbox, full). */
  save(slot: Slot, force = false): boolean {
    const s = getBridge().capture();
    const data: Save = { v: SAVE_VERSION, app: __APP_VERSION__, savedAt: Date.now(), playSec: Math.floor(this.playSec), ...s };
    return this.store.write(slot, data, force);
  }
  /** Puts a stored game back. False if the slot is empty or unreadable. */
  load(slot: Slot): boolean {
    const d = this.store.read(slot); if (!d) return false;
    getBridge().apply({ name: d.name, char: d.char, player: d.player, cam: d.cam, stars: d.stars, chaos: d.chaos, heat: d.heat, prog: d.prog });
    this.playSec = d.playSec; this.sinceAuto = 0;
    return true;
  }
}

export function describe(d: Save): string {
  const t0 = new Date(d.savedAt), p = (n: number) => String(n).padStart(2, '0');
  return t('save.describe', { stars: d.stars, score: Math.floor(d.chaos).toLocaleString(lang() === 'en' ? 'en-US' : 'ja-JP'), min: Math.floor(d.playSec / 60), when: `${t0.getMonth() + 1}/${t0.getDate()} ${p(t0.getHours())}:${p(t0.getMinutes())}` });
}
