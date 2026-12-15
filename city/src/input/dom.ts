// Connects the bindings to the browser: translates pressed keys, and turns the gamepad into the same
// events and values the keyboard and mouse produce.
import { settings } from '../settings/settings';
import "../game/bridge";
import { ACTIONS, Bindings, deadzone } from './bindings';

export let bindings = new Bindings(settings.get().keys, settings.get().pad);
export function saveBindings(): void { settings.set({ keys: { ...bindings.keys }, pad: { ...bindings.pad } }); }
settings.onChange((s, ch) => { if (ch.includes('keys') || ch.includes('pad')) bindings = new Bindings(s.keys, s.pad); });

/** when set, the next key or gamepad button goes here instead of to the game (the controls screen listening for a new binding) */
let capture: ((kind: 'key' | 'pad', value: string | number) => void) | null = null;
export function captureNext(fn: ((kind: 'key' | 'pad', value: string | number) => void) | null): void { capture = fn; }

const send = (type: 'keydown' | 'keyup', code: string, repeat = false): void => { window.dispatchEvent(new KeyboardEvent(type, { code, key: code === 'Space' ? ' ' : code === 'Escape' ? 'Escape' : '', bubbles: true, cancelable: true, repeat })); };
const typing = (e: Event): boolean => { const t = e.target as HTMLElement | null; return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'); };

function onKey(e: KeyboardEvent): void {
  if (!e.isTrusted) return; // our own translated events pass straight through
  padState.active = false;
  if (typing(e)) return;
  if (capture) { e.stopImmediatePropagation(); e.preventDefault(); if (e.type === 'keydown' && !e.repeat) { const fn = capture; capture = null; fn('key', e.code); } return; }
  const c = bindings.canonical(e.code);
  if (c === e.code) return; // not rebound: the game sees the real event
  e.stopImmediatePropagation(); e.preventDefault();
  if (c !== null) send(e.type as 'keydown' | 'keyup', c, e.repeat);
}
window.addEventListener('keydown', onKey, true);
window.addEventListener('keyup', onKey, true);
window.addEventListener('pointerdown', (e) => { if (e.isTrusted) padState.active = false; }, true);

// ---------------------------------------------------------------- gamepad
// Buttons become key events with the canonical code of their action. The left stick moves, the right stick looks.
// In menus: D-pad / left stick moves the highlight, A presses, B goes back.
const held = new Set<number>();
let navT = 0, lastT = performance.now();
/** active: the gamepad was the last thing the player touched (the on-screen hints then name its buttons) */
export const padState = { connected: false, id: '', active: false };
function overlayRoot(): HTMLElement | null {
  // the topmost thing that takes over the screen, if any
  for (const id of ['pause', 'phone', 'placeUI', 'shopUI', 'gate', 'login', 'select']) {
    const el = document.getElementById(id);
    if (el && !el.classList.contains('hide') && el.getClientRects().length > 0) return el; // (offsetParent is null for a fixed element even when it shows)
  }
  return null;
}
function navButtons(root: HTMLElement): HTMLElement[] { return [...root.querySelectorAll<HTMLElement>('button:not([disabled]), [data-nav]')].filter((b) => b.getClientRects().length > 0); }
function menuNav(root: HTMLElement, dir: number, press: boolean, back: boolean): void {
  const list = navButtons(root);
  if (!list.length) { if (press) root.click(); return; } // the start gate: anywhere is the button
  let i = list.indexOf(document.activeElement as HTMLElement);
  if (dir) { i = i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + dir + list.length) % list.length; list[i].focus(); }
  if (press) (i < 0 ? list[0] : list[i]).click();
  if (back) { const b = root.querySelector<HTMLElement>('#pBack, [data-back]'); if (b) b.click(); else send('keydown', 'Escape'); }
}
function poll(): void {
  requestAnimationFrame(poll);
  const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp: Gamepad | null = null; for (const p of pads) if (p && p.connected) { gp = p; break; }
  const g = window.GC;
  if (!gp) { if (padState.connected) { padState.connected = false; for (const b of held) { const c = bindings.padCanonical(b); if (c) send('keyup', c); } held.clear(); g?.setPad(0, 0, 0, 0); } return; }
  if (!padState.connected) { padState.connected = true; padState.id = gp.id; }
  const lx = deadzone(gp.axes[0] ?? 0), ly = deadzone(gp.axes[1] ?? 0), rx = deadzone(gp.axes[2] ?? 0), ry = deadzone(gp.axes[3] ?? 0);
  const down = (i: number): boolean => { const b = gp!.buttons[i]; return !!b && (b.pressed || b.value > 0.5); };
  if (lx || ly || rx || ry || gp.buttons.some((b) => b.pressed)) padState.active = true;
  const root = overlayRoot(), edges: number[] = [];
  for (let i = 0; i < gp.buttons.length; i++) { const d = down(i); if (d && !held.has(i)) { held.add(i); edges.push(i); } else if (!d && held.has(i)) { held.delete(i); if (!root) { const c = bindings.padCanonical(i); if (c) send('keyup', c); } } }
  if (capture) { if (edges.length) { const fn = capture; capture = null; fn('pad', edges[0]); } return; }
  if (root) { // a menu is open: navigate it
    g?.setPad(0, 0, 0, 0);
    navT -= dt; let dir = 0;
    if (edges.includes(12)) dir = -1; else if (edges.includes(13)) dir = 1;
    else if (Math.abs(ly) > 0.6 && navT <= 0) { dir = ly > 0 ? 1 : -1; navT = 0.22; }
    const pauseBtn = bindings.padFor('pause');
    if (edges.includes(pauseBtn) && root.id === 'pause') send('keydown', 'Escape');
    else menuNav(root, dir, edges.includes(0), edges.includes(1));
    return;
  }
  for (const i of edges) { const c = bindings.padCanonical(i); if (c) send('keydown', c); }
  g?.setPad(lx, ly, rx, ry);
}
if (typeof navigator !== 'undefined' && typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(poll);
export const padActions = ACTIONS.filter((a) => a.pad >= 0).length;

