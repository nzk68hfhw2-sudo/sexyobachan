// The names of the controls as the player has them right now: keyboard keys, gamepad buttons, or the touch buttons.
// On-screen hints and the tutorial use this, so they always name the thing the player would actually press.
import { keyName, padName } from '../input/bindings';
import { bindings, padState } from '../input/dom';
import { lang } from '../i18n/i18n';

export type InputMode = 'kb' | 'touch' | 'pad';
/** what the player is playing with: a gamepad if that was used last, else the touch screen on a phone, else keyboard and mouse */
export function inputMode(): InputMode { return padState.active ? 'pad' : document.body.classList.contains('touch') ? 'touch' : 'kb'; }
/** the key (or gamepad button) bound to an action — 'use', 'jump', 'map' … (src/input/bindings.ts) */
export function key(action: string): string { return padState.active ? padName(bindings.padFor(action)) : keyName(bindings.keyFor(action), lang() === 'en'); }
/** the four movement keys in one word: "WASD" unless they were rebound */
export function moveKeys(): string { const k = ['forward', 'left', 'back', 'right'].map(key); return k.every((n) => n.length === 1) ? k.join('') : k.join(' '); }
