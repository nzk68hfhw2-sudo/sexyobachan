// Entry point. The original game (src/main.js and the numbered files) is imported first: each of those files
// imports the one before it, so importing the last one loads them all in order. That builds the world and
// exposes the bridge (window.GC) that the TypeScript modules below use.
import './99_start.js';
import './input/dom';
import { Session } from './save/session';
import { addContinueButton } from './ui/continue';
import { PauseMenu } from './ui/pause';

const session = new Session();
addContinueButton(session);
const pause = new PauseMenu(session);
// test/debug handle, alongside the legacy window.__gc
(window as unknown as { __app: unknown }).__app = { session, pause };
// every file has run: the start screen may take taps now (main.js listens; with the sliced build this is some frames after the page opened)
window.dispatchEvent(new Event('gc-ready'));
