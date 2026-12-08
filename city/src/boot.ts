// Entry point. Everything new is TypeScript and lives in real modules; the original game is still one
// concatenated legacy module (see vite.config.ts). It is imported first: it builds the world and exposes
// the bridge (window.GC) that the modules below use.
import 'virtual:legacy-game';
import { Session } from './save/session';
import { addContinueButton } from './ui/continue';
import { PauseMenu } from './ui/pause';

const session = new Session();
addContinueButton(session);
const pause = new PauseMenu(session);
// test/debug handle, alongside the legacy window.__gc
(window as unknown as { __app: unknown }).__app = { session, pause };
