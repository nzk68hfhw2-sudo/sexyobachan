// The desktop shell's API, if the game is running inside it (electron/preload.ts). Undefined in a browser.
export interface DesktopSettings { fullscreen: boolean; width: number; height: number; vsync: boolean }
export interface DesktopInfo { settings: DesktopSettings; resolutions: [number, number][]; version: string; vsyncActive: boolean }
export interface DesktopApi {
  get(): Promise<DesktopInfo>;
  set(patch: Partial<DesktopSettings>): Promise<{ settings: DesktopSettings; restartNeeded: boolean }>;
  quit(): Promise<void>;
  onSettings(fn: (s: DesktopSettings) => void): void;
}
declare global { interface Window { gcDesktop?: DesktopApi } }
export const desktop = (): DesktopApi | undefined => window.gcDesktop;
