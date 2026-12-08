// Entry point. Everything new is TypeScript and lives in real modules; the original game is still one
// concatenated legacy module (see vite.config.ts) and is imported last so new modules can prepare for it.
import 'virtual:legacy-game';
