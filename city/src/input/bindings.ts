// Key and gamepad bindings. The game's code reads fixed "canonical" key codes (KeyW, Space, KeyE, …).
// Rebinding does not touch that code: a pressed key is translated to the canonical code of the action it is
// bound to before the game sees it (src/input/dom.ts), and gamepad buttons are translated the same way.
export interface ActionDef {
  id: string;
  /** canonical code: the key the game's code listens for, and the default binding */
  key: string;
  /** default gamepad button (standard mapping index), or -1 for none */
  pad: number;
  /** [日本語, English] */
  label: readonly [string, string];
}
// Standard gamepad mapping: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 Back, 9 Start, 10 L3, 11 R3, 12–15 D-pad up/down/left/right
export const ACTIONS: readonly ActionDef[] = [
  { id: 'forward', key: 'KeyW', pad: -1, label: ['前へ', 'Forward'] },
  { id: 'back', key: 'KeyS', pad: -1, label: ['後ろへ', 'Back'] },
  { id: 'left', key: 'KeyA', pad: -1, label: ['左へ', 'Left'] },
  { id: 'right', key: 'KeyD', pad: -1, label: ['右へ', 'Right'] },
  { id: 'jump', key: 'Space', pad: 0, label: ['ジャンプ / 上昇', 'Jump / Rise'] },
  { id: 'dash', key: 'ShiftLeft', pad: 10, label: ['ダッシュ', 'Sprint'] },
  { id: 'fire', key: 'KeyF', pad: 7, label: ['撃つ', 'Fire'] },
  { id: 'use', key: 'KeyE', pad: 3, label: ['乗る・降りる・入る・話す', 'Enter / Exit / Use'] },
  { id: 'item', key: 'KeyZ', pad: 13, label: ['回復アイテムを使う', 'Use a healing item'] },
  { id: 'next', key: 'KeyR', pad: 5, label: ['次の武器', 'Next weapon'] },
  { id: 'prev', key: 'KeyT', pad: 4, label: ['前の武器', 'Previous weapon'] },
  { id: 'down', key: 'KeyX', pad: 6, label: ['下降（ヘリ）', 'Descend (helicopter)'] },
  { id: 'brake', key: 'KeyV', pad: 1, label: ['ハンドブレーキ', 'Handbrake'] },
  { id: 'view', key: 'KeyP', pad: 2, label: ['視点切りかえ（主観視点）', 'Change view (first person)'] },
  { id: 'photo', key: 'KeyO', pad: -1, label: ['フォトモード', 'Photo mode'] },
  { id: 'camL', key: 'KeyQ', pad: -1, label: ['視点を左へ', 'Look left'] },
  { id: 'camR', key: 'KeyC', pad: -1, label: ['視点を右へ', 'Look right'] },
  { id: 'map', key: 'KeyM', pad: 8, label: ['マップ', 'Map'] },
  { id: 'phone', key: 'KeyN', pad: 12, label: ['スマホ（ミッション一覧）', 'Phone (missions)'] },
  { id: 'ach', key: 'KeyB', pad: 14, label: ['実績', 'Achievements'] },
  { id: 'shop', key: 'KeyU', pad: 15, label: ['アップグレード', 'Upgrades'] },
  { id: 'pause', key: 'Escape', pad: 9, label: ['メニュー', 'Menu'] },
];
const BY_ID = new Map(ACTIONS.map((a) => [a.id, a]));

export class Bindings {
  /** action id → bound key code (only entries that differ from the default) */
  readonly keys: Record<string, string>;
  /** action id → bound gamepad button (only entries that differ from the default) */
  readonly pad: Record<string, number>;
  constructor(keys: Record<string, string> = {}, pad: Record<string, number> = {}) {
    this.keys = {}; this.pad = {};
    for (const [id, code] of Object.entries(keys)) if (BY_ID.has(id) && code !== BY_ID.get(id)!.key) this.keys[id] = code;
    for (const [id, b] of Object.entries(pad)) if (BY_ID.has(id) && b !== BY_ID.get(id)!.pad) this.pad[id] = b;
  }
  keyFor(id: string): string { return this.keys[id] ?? BY_ID.get(id)?.key ?? ''; }
  padFor(id: string): number { return this.pad[id] ?? BY_ID.get(id)?.pad ?? -1; }
  /**
   * What the game should see when this physical key is pressed: the canonical code of the action bound to it;
   * the code itself when no action uses it (number keys, arrows…); null when the key was the default of an
   * action that has since been moved to another key (it now does nothing).
   */
  canonical(code: string): string | null {
    for (const a of ACTIONS) if (this.keyFor(a.id) === code) return a.key;
    for (const a of ACTIONS) if (a.key === code) return null;
    return code;
  }
  /** the canonical code for a gamepad button, or null when no action is bound to it */
  padCanonical(button: number): string | null {
    for (const a of ACTIONS) if (this.padFor(a.id) === button) return a.key;
    return null;
  }
  /** Bind an action to a key. If another action had that key, the two swap, so no action is left without a key. */
  rebindKey(id: string, code: string): void {
    const def = BY_ID.get(id); if (!def) return;
    const old = this.keyFor(id), other = ACTIONS.find((a) => a.id !== id && this.keyFor(a.id) === code);
    this.setKey(id, code); if (other) this.setKey(other.id, old);
  }
  rebindPad(id: string, button: number): void {
    const def = BY_ID.get(id); if (!def) return;
    const old = this.padFor(id), other = ACTIONS.find((a) => a.id !== id && this.padFor(a.id) === button);
    this.setPad(id, button); if (other) this.setPad(other.id, old);
  }
  reset(): void { for (const k of Object.keys(this.keys)) delete this.keys[k]; for (const k of Object.keys(this.pad)) delete this.pad[k]; }
  private setKey(id: string, code: string): void { if (code === BY_ID.get(id)!.key) delete this.keys[id]; else this.keys[id] = code; }
  private setPad(id: string, b: number): void { if (b === BY_ID.get(id)!.pad) delete this.pad[id]; else this.pad[id] = b; }
}

const KEY_NAMES: Record<string, readonly [string, string]> = {
  Space: ['スペース', 'Space'], ShiftLeft: ['左Shift', 'Left Shift'], ShiftRight: ['右Shift', 'Right Shift'], ControlLeft: ['左Ctrl', 'Left Ctrl'], ControlRight: ['右Ctrl', 'Right Ctrl'],
  AltLeft: ['左Alt', 'Left Alt'], AltRight: ['右Alt', 'Right Alt'], Escape: ['Esc', 'Esc'], Enter: ['Enter', 'Enter'], Tab: ['Tab', 'Tab'], Backspace: ['Backspace', 'Backspace'],
  ArrowUp: ['↑', '↑'], ArrowDown: ['↓', '↓'], ArrowLeft: ['←', '←'], ArrowRight: ['→', '→'],
};
/** a short name for a KeyboardEvent.code, for the controls screen */
export function keyName(code: string, en: boolean): string {
  const n = KEY_NAMES[code]; if (n) return n[en ? 1 : 0];
  const m = /^(?:Key|Digit)(.)$/.exec(code); if (m) return m[1];
  const np = /^Numpad(.+)$/.exec(code); if (np) return (en ? 'Num ' : 'テンキー ') + np[1];
  return code;
}
const PAD_NAMES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'L3', 'R3', '↑', '↓', '←', '→'];
export function padName(button: number): string { return button < 0 ? '—' : PAD_NAMES[button] ?? `#${button}`; }

/** stick value with a dead zone, rescaled so that the edge of the dead zone is 0 */
export function deadzone(v: number, dz = 0.18): number { const a = Math.abs(v); return a < dz ? 0 : Math.sign(v) * Math.min(1, (a - dz) / (1 - dz)); }
