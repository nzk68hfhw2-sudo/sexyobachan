// Pause menu (Esc / メニュー button): resume, save, load, back to title. While open the game is frozen.
import { $id, getBridge } from '../game/bridge';
import { desktop, type DesktopInfo } from '../platform/desktop';
import { SLOTS, type Slot } from '../save/save';
import { describe, type Session } from '../save/session';
import { settings, QUALITIES } from '../settings/settings';
import { lang, onLang, t } from '../i18n/i18n';
import { ACTIONS, keyName, padName } from '../input/bindings';
import { bindings, captureNext, padState, saveBindings } from '../input/dom';
import { tutorial } from './tutorial';

const slotName = (s: Slot): string => t(`slot.${s}`);
const pct = (v: number): number => Math.round(v * 100);
/** the next value in a list, wrapping around; a value that is not in the list goes to the first */
function next<T>(list: readonly T[], cur: T): T { return list[(list.indexOf(cur) + 1) % list.length]; }
const SCALES = [1, 0.85, 0.7, 0.5], VOLUMES = [1, 0.8, 0.6, 0.4, 0.2, 0], SENS = [1, 1.3, 1.7, 2.2, 0.5, 0.75];
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

export class PauseMenu {
  private root = el('div', 'hide');
  private main = el('div', 'pcol');
  private slots = el('div', 'pcol hide');
  private note = el('p', 'pnote');
  private title = el('h2', '', t('pause.title'));
  private labels: (() => void)[] = [];
  private mode: 'save' | 'load' = 'save';
  private tutSkip: HTMLButtonElement | null = null;
  private fp: HTMLButtonElement | null = null;
  open = false;

  constructor(private session: Session) {
    this.root.id = 'pause';
    const box = el('div', 'glass pbox');
    // label is a function so the button can be re-labelled when the language changes
    const btn = (id: string, label: () => string, fn: () => void) => { const b = el('button', 'pill', label()); b.id = id; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); this.labels.push(() => { b.textContent = label(); }); return b; };
    this.main.append(
      btn('pResume', () => t('pause.resume'), () => this.close()),
      btn('pPhoto', () => t('pause.photo'), () => { this.close(); getBridge().photo(); }),
      this.fp = btn('pView', () => t('pause.fp', { v: t(getBridge().viewOn ? 'on' : 'off') }), () => { const on = getBridge().view(); this.fp!.textContent = t('pause.fp', { v: t(on ? 'on' : 'off') }); }),
      btn('pSave', () => t('pause.save'), () => this.showSlots('save')),
      btn('pLoad', () => t('pause.load'), () => this.showSlots('load')),
      btn('pSettings', () => t('pause.settings'), () => this.showSettings()),
      btn('pTitle', () => t('pause.totitle'), () => { this.session.save('auto'); location.reload(); }),
      this.tutSkip = btn('pTut', () => t('pause.tutSkip'), () => { tutorial.skip(); this.close(); }), // only while the tutorial is on (a gamepad has no other way to skip it)
    );
    if (document.body.classList.contains('touch')) { // phones: the voice toggle lives here, its HUD button gave its place to メニュー
      const v = document.getElementById('btnVoice');
      if (v) { const b = btn('pVoice', () => v.textContent || t('voice.label'), () => { v.click(); b.textContent = v.textContent || t('voice.label'); }); this.main.append(b); }
    }
    const dk = desktop();
    if (dk) { // desktop build only: display settings and a real quit
      this.main.append(btn('pDisplay', () => t('pause.display'), () => { void this.showDisplay(); }), btn('pQuit', () => t('pause.quit'), () => { this.session.save('auto'); void dk.quit(); }));
    }
    box.append(this.title, this.main, this.slots, this.note);
    this.root.append(box);
    document.body.append(this.root);
    for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'wheel']) this.root.addEventListener(ev, (e) => e.stopPropagation()); // nothing behind the menu reacts

    const open = btn('btnPause', () => (document.body.classList.contains('touch') ? t('pause.menu') : `${t('pause.menu')} (Esc)`), () => this.toggle());
    $id('btnRow').append(open);
    onLang(() => { for (const f of this.labels) f(); });
    addEventListener('keydown', (e) => { if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); this.toggle(); } });
  }

  toggle(): void { if (this.open) this.close(); else this.show(); }
  show(): void {
    const g = getBridge(); if (g.state !== 'play' || this.open) return;
    this.open = true; g.paused = true; this.tutSkip?.classList.toggle('hide', !tutorial.active); for (const f of this.labels) f(); this.showMain(''); this.root.classList.remove('hide');
  }
  close(): void { if (!this.open) return; captureNext(null); this.open = false; getBridge().paused = false; this.root.classList.add('hide'); }

  private backButton(): HTMLButtonElement { const back = el('button', 'pill', t('pause.back')); back.id = 'pBack'; back.addEventListener('click', (e) => { e.stopPropagation(); this.showMain(''); }); return back; }
  private showMain(note: string): void { this.title.textContent = t('pause.title'); this.main.classList.remove('hide'); this.slots.classList.add('hide'); this.note.textContent = note; }
  private showSlots(mode: 'save' | 'load'): void {
    this.mode = mode; this.title.textContent = t(mode === 'save' ? 'pause.saveWhere' : 'pause.loadWhich');
    this.main.classList.add('hide'); this.slots.classList.remove('hide'); this.slots.replaceChildren(); this.note.textContent = '';
    for (const slot of SLOTS) {
      if (mode === 'save' && slot === 'auto') continue;
      const info = this.session.store.info(slot);
      const b = el('button', 'pill pslot'); b.dataset.slot = slot;
      b.append(el('b', '', slotName(slot)), el('span', '', info.save ? describe(info.save) : t(info.unreadable ? 'pause.unreadable' : 'pause.empty')));
      if (mode === 'load' && !info.save) b.disabled = true;
      b.addEventListener('click', (e) => { e.stopPropagation(); this.pick(slot, info.unreadable); });
      this.slots.append(b);
    }
    this.slots.append(this.backButton());
  }
  /** Quality, render resolution, volumes, language. Each button shows the current value and steps to the next one when pressed. */
  private showSettings(): void {
    this.title.textContent = t('set.title'); this.main.classList.add('hide'); this.slots.classList.remove('hide'); this.note.textContent = '';
    const draw = () => {
      const s = settings.get(), g = getBridge().gfx();
      const add = (id: string, label: string, fn: () => void) => { const b = el('button', 'pill', label); b.id = id; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); draw(); }); this.slots.append(b); };
      this.slots.replaceChildren();
      add('sQuality', t('set.quality', { v: s.quality === 'auto' ? t('set.qualityAuto', { v: t(`q.${g.level}`) }) : t(`q.${s.quality}`) }), () => settings.set({ quality: next(QUALITIES, s.quality) }));
      add('sScale', t('set.scale', { v: pct(s.renderScale) }), () => settings.set({ renderScale: next(SCALES, s.renderScale) }));
      add('sBgm', t('set.bgm', { v: pct(s.volBgm) }), () => settings.set({ volBgm: next(VOLUMES, s.volBgm) }));
      add('sSfx', t('set.sfx', { v: pct(s.volSfx) }), () => settings.set({ volSfx: next(VOLUMES, s.volSfx) }));
      add('sVoice', t('set.voice', { v: pct(s.volVoice) }), () => settings.set({ volVoice: next(VOLUMES, s.volVoice) }));
      add('sSens', t('set.sens', { v: pct(s.sens) }), () => settings.set({ sens: next(SENS, s.sens) }));
      add('sInvert', t('set.invert', { v: t(s.invertY ? 'on' : 'off') }), () => settings.set({ invertY: !s.invertY }));
      add('sLang', t('set.lang'), () => { settings.set({ lang: s.lang === 'ja' ? 'en' : 'ja' }); this.title.textContent = t('set.title'); });
      const c = el('button', 'pill', t('set.controls')); c.id = 'sControls'; c.addEventListener('click', (e) => { e.stopPropagation(); this.showControls(); }); this.slots.append(c);
      this.slots.append(this.backButton());
    };
    draw();
  }
  /** Every action with its key and gamepad button. Press one, then press the new key or button. */
  private showControls(): void {
    this.title.textContent = t('ctl.title');
    const en = lang() === 'en';
    const draw = (listening = '') => {
      this.slots.replaceChildren();
      this.note.textContent = padState.connected ? t('ctl.padOn', { id: padState.id.slice(0, 28) }) : t('ctl.padOff');
      for (const a of ACTIONS) {
        const b = el('button', 'pill pkey' + (listening === a.id ? ' listen' : '')); b.dataset.action = a.id;
        b.append(el('b', '', a.label[en ? 1 : 0]), el('span', '', `${keyName(bindings.keyFor(a.id), en)}　${t('ctl.pad')} ${padName(bindings.padFor(a.id))}`));
        b.addEventListener('click', (e) => {
          e.stopPropagation(); draw(a.id); this.note.textContent = t('ctl.listen', { a: a.label[en ? 1 : 0] });
          captureNext((kind, v) => {
            if (kind === 'key' && v !== 'Escape') bindings.rebindKey(a.id, v as string);
            if (kind === 'pad') bindings.rebindPad(a.id, v as number);
            saveBindings(); draw();
          });
        });
        this.slots.append(b);
      }
      const r = el('button', 'pill', t('ctl.reset')); r.id = 'cReset'; r.addEventListener('click', (e) => { e.stopPropagation(); captureNext(null); bindings.reset(); saveBindings(); draw(); }); this.slots.append(r);
      const back = el('button', 'pill', t('pause.back')); back.id = 'pBack'; back.addEventListener('click', (e) => { e.stopPropagation(); captureNext(null); this.showSettings(); }); this.slots.append(back);
    };
    draw();
  }
  /** Desktop: fullscreen, resolution, VSync. Each button shows the current value and changes it when pressed. */
  private async showDisplay(): Promise<void> {
    const dk = desktop(); if (!dk) return;
    let info: DesktopInfo = await dk.get();
    this.title.textContent = t('pause.display'); this.main.classList.add('hide'); this.slots.classList.remove('hide'); this.note.textContent = '';
    const draw = () => {
      const s = info.settings, add = (id: string, label: string, fn: () => Promise<void>, off = false) => { const b = el('button', 'pill', label); b.id = id; b.disabled = off; b.addEventListener('click', (e) => { e.stopPropagation(); void fn().then(draw); }); this.slots.append(b); };
      this.slots.replaceChildren();
      add('dFull', t('disp.full', { v: t(s.fullscreen ? 'on' : 'off') }), async () => { info = { ...info, ...(await dk.set({ fullscreen: !s.fullscreen })) }; });
      add('dRes', t('disp.res', { w: s.width, h: s.height }), async () => {
        const i = info.resolutions.findIndex(([w, h]) => w === s.width && h === s.height), [w, h] = info.resolutions[(i + 1) % info.resolutions.length];
        info = { ...info, ...(await dk.set({ width: w, height: h })) };
      }, s.fullscreen);
      add('dVsync', t('disp.vsync', { v: t(s.vsync ? 'on' : 'off') }), async () => {
        const r = await dk.set({ vsync: !s.vsync }); info = { ...info, ...r };
        this.note.textContent = r.restartNeeded ? t('disp.vsyncNote') : '';
      });
      this.slots.append(this.backButton());
    };
    draw();
  }
  private pick(slot: Slot, unreadable: boolean): void {
    if (this.mode === 'save') {
      if (unreadable && !confirm(t('pause.overwrite'))) return;
      const ok = this.session.save(slot, unreadable);
      this.showMain(ok ? t('pause.saved', { slot: slotName(slot) }) : t('pause.saveFail'));
    } else {
      const ok = this.session.load(slot);
      if (ok) { this.close(); getBridge().toast(t('pause.loaded', { slot: slotName(slot) })); } else this.note.textContent = t('pause.loadFail');
    }
  }
}
