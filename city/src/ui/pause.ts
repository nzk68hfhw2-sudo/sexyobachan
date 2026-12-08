// Pause menu (Esc / メニュー button): resume, save, load, back to title. While open the game is frozen.
import { $id, getBridge } from '../game/bridge';
import { SLOTS, type Slot } from '../save/save';
import { describe, type Session } from '../save/session';

const SLOT_NAME: Record<Slot, string> = { auto: 'オートセーブ', '1': 'スロット1', '2': 'スロット2', '3': 'スロット3' };
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

export class PauseMenu {
  private root = el('div', 'hide');
  private main = el('div', 'pcol');
  private slots = el('div', 'pcol hide');
  private note = el('p', 'pnote');
  private title = el('h2', '', 'ポーズ');
  private mode: 'save' | 'load' = 'save';
  open = false;

  constructor(private session: Session) {
    this.root.id = 'pause';
    const box = el('div', 'glass pbox');
    const btn = (id: string, label: string, fn: () => void) => { const b = el('button', 'pill', label); b.id = id; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); return b; };
    this.main.append(
      btn('pResume', 'つづける', () => this.close()),
      btn('pSave', 'セーブ', () => this.showSlots('save')),
      btn('pLoad', 'ロード', () => this.showSlots('load')),
      btn('pTitle', 'タイトルへもどる', () => { this.session.save('auto'); location.reload(); }),
    );
    if (document.body.classList.contains('touch')) { // phones: the voice toggle lives here, its HUD button gave its place to メニュー
      const v = document.getElementById('btnVoice');
      if (v) { const b = btn('pVoice', v.textContent || 'ボイス', () => { v.click(); b.textContent = v.textContent || 'ボイス'; }); this.main.append(b); }
    }
    box.append(this.title, this.main, this.slots, this.note);
    this.root.append(box);
    document.body.append(this.root);
    for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'wheel']) this.root.addEventListener(ev, (e) => e.stopPropagation()); // nothing behind the menu reacts

    const open = btn('btnPause', document.body.classList.contains('touch') ? 'メニュー' : 'メニュー (Esc)', () => this.toggle());
    $id('btnRow').append(open);
    addEventListener('keydown', (e) => { if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); this.toggle(); } });
  }

  toggle(): void { if (this.open) this.close(); else this.show(); }
  show(): void {
    const g = getBridge(); if (g.state !== 'play' || this.open) return;
    this.open = true; g.paused = true; this.showMain(''); this.root.classList.remove('hide');
  }
  close(): void { if (!this.open) return; this.open = false; getBridge().paused = false; this.root.classList.add('hide'); }

  private showMain(note: string): void { this.title.textContent = 'ポーズ'; this.main.classList.remove('hide'); this.slots.classList.add('hide'); this.note.textContent = note; }
  private showSlots(mode: 'save' | 'load'): void {
    this.mode = mode; this.title.textContent = mode === 'save' ? 'セーブする場所' : 'ロードするデータ';
    this.main.classList.add('hide'); this.slots.classList.remove('hide'); this.slots.replaceChildren(); this.note.textContent = '';
    for (const slot of SLOTS) {
      if (mode === 'save' && slot === 'auto') continue;
      const info = this.session.store.info(slot);
      const b = el('button', 'pill pslot'); b.dataset.slot = slot;
      b.append(el('b', '', SLOT_NAME[slot]), el('span', '', info.save ? describe(info.save) : info.unreadable ? '読めないデータ（新しい版のもの、または破損）' : '空き'));
      if (mode === 'load' && !info.save) b.disabled = true;
      b.addEventListener('click', (e) => { e.stopPropagation(); this.pick(slot, info.unreadable); });
      this.slots.append(b);
    }
    const back = el('button', 'pill', 'もどる'); back.id = 'pBack'; back.addEventListener('click', (e) => { e.stopPropagation(); this.showMain(''); }); this.slots.append(back);
  }
  private pick(slot: Slot, unreadable: boolean): void {
    if (this.mode === 'save') {
      if (unreadable && !confirm('このスロットには読めないデータが入っています。上書きしますか？')) return;
      const ok = this.session.save(slot, unreadable);
      this.showMain(ok ? `${SLOT_NAME[slot]}にセーブしました` : 'セーブできませんでした（この環境では保存が使えないようです）');
    } else {
      const ok = this.session.load(slot);
      if (ok) { this.close(); getBridge().toast(`${SLOT_NAME[slot]}をロードしました`); } else this.note.textContent = 'ロードできませんでした';
    }
  }
}
