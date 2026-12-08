// The only desktop API the game page can see (window.gcDesktop). No Node access leaks into the page.
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('gcDesktop', {
  get: () => ipcRenderer.invoke('gc:get'),
  set: (patch: Record<string, unknown>) => ipcRenderer.invoke('gc:set', patch),
  quit: () => ipcRenderer.invoke('gc:quit'),
  onSettings: (fn: (s: unknown) => void) => { ipcRenderer.on('gc:settings', (_e, s) => fn(s)); },
});
