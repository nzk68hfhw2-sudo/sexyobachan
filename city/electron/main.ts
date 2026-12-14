// Desktop shell (Electron main process). Serves the web build from dist/ over a private app:// scheme
// (fetch() and module loading do not work from file://), and owns the window: fullscreen, resolution, VSync, quit.
import { app, BrowserWindow, ipcMain, Menu, net, protocol, screen, shell } from 'electron';
import { dirname, join, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DEFAULTS, RESOLUTIONS, loadSettings, saveSettings, sanitize, type DesktopSettings } from './settings';

const here = dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = join(here, '..', 'dist');
const settingsFile = () => join(app.getPath('userData'), 'settings.json');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

// VSync is a process-wide switch, so it is read before the app is ready and a change needs a restart.
let settings: DesktopSettings = { ...DEFAULTS };
try { settings = loadSettings(settingsFile()); } catch { /* userData not resolvable yet on some setups: defaults */ }
// VSync off = present frames without waiting for the display. The frame rate limit stays on: with it removed too,
// the GPU-less Windows and macOS test machines stopped answering clicks (frames were produced back to back).
if (!settings.vsync) app.commandLine.appendSwitch('disable-gpu-vsync');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let win: BrowserWindow | null = null;
const persist = () => saveSettings(settingsFile(), settings);

function applyWindow(): void {
  if (!win) return;
  if (settings.fullscreen) { win.setFullScreen(true); return; }
  if (win.isFullScreen()) win.setFullScreen(false);
  const area = screen.getDisplayMatching(win.getBounds()).workAreaSize;
  win.setContentSize(Math.min(settings.width, area.width), Math.min(settings.height, area.height));
  win.center();
}

function createWindow(): void {
  win = new BrowserWindow({
    width: settings.width, height: settings.height, useContentSize: true,
    // macOS: passing `fullscreen: false` turns fullscreen off for good, so the option is only given when it is true
    fullscreenable: true, ...(settings.fullscreen ? { fullscreen: true } : {}),
    minWidth: 640, minHeight: 360, backgroundColor: '#0d0a16', title: 'GRAND CITY', autoHideMenuBar: true, show: false,
    webPreferences: { preload: join(here, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.once('ready-to-show', () => win?.show());
  win.on('closed', () => { win = null; });
  win.on('enter-full-screen', () => { settings.fullscreen = true; persist(); win?.webContents.send('gc:settings', settings); });
  win.on('leave-full-screen', () => { settings.fullscreen = false; persist(); win?.webContents.send('gc:settings', settings); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) void shell.openExternal(url); return { action: 'deny' }; }); // the game never opens windows
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://game/')) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, input) => { // F11 and Alt+Enter toggle fullscreen
    if (input.type === 'keyDown' && (input.key === 'F11' || (input.key === 'Enter' && input.alt))) { e.preventDefault(); settings.fullscreen = !win!.isFullScreen(); persist(); applyWindow(); }
  });
  void win.loadURL('app://game/index.html');
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  void app.whenReady().then(() => {
    settings = loadSettings(settingsFile());
    Menu.setApplicationMenu(null);
    protocol.handle('app', (req) => {
      const url = new URL(req.url);
      const file = normalize(join(WEB_ROOT, decodeURIComponent(url.pathname)));
      if (url.host !== 'game' || (file !== WEB_ROOT && !file.startsWith(WEB_ROOT + sep))) return new Response('not found', { status: 404 }); // nothing outside dist/
      return net.fetch(pathToFileURL(file).toString());
    });
    ipcMain.handle('gc:get', () => ({ settings, resolutions: RESOLUTIONS, version: app.getVersion(), vsyncActive: !app.commandLine.hasSwitch('disable-gpu-vsync') }));
    ipcMain.handle('gc:set', (_e, patch: unknown) => {
      const before = settings; settings = sanitize({ ...settings, ...(typeof patch === 'object' && patch !== null ? patch : {}) });
      persist(); if (before.fullscreen !== settings.fullscreen || before.width !== settings.width || before.height !== settings.height) applyWindow();
      return { settings, restartNeeded: settings.vsync === app.commandLine.hasSwitch('disable-gpu-vsync') };
    });
    ipcMain.handle('gc:quit', () => { app.quit(); });
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
}
