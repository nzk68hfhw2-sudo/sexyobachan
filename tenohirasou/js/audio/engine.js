// Web Audio core: one context, a master bus and per-kind buses (sfx / voice / bgm / ambience).
export const Audio = {
  ctx: null,
  master: null,
  bus: {},
  vol: { master: 0.8, sfx: 0.8, voice: 0.9, bgm: 0.6 },
  _run: [],
  muted: false,
  unlocked: false,
  _noise: null,

  // Create lazily: browsers only allow audio after a user gesture.
  ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { this.ctx = new AC(); } catch (e) { return null; }
    const c = this.ctx;
    this.master = c.createGain();
    // gentle limiter so stacked sounds never clip
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -10; comp.knee.value = 12; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.15;
    this.master.connect(comp); comp.connect(c.destination);
    for (const k of ['sfx', 'voice', 'bgm', 'amb']) { this.bus[k] = c.createGain(); this.bus[k].connect(this.master); }
    c.addEventListener('statechange', () => { if (c.state === 'running') for (const f of this._run) { try { f(); } catch (e) { /* never break */ } } });
    // a tab nobody is looking at stays quiet (and the tune picks up where it stopped)
    document.addEventListener('visibilitychange', () => { if (document.hidden) c.suspend().catch(() => {}); else if (this.unlocked) c.resume().catch(() => {}); });
    this.apply();
    return c;
  },

  unlock() {
    const c = this.ensure();
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    else if (c.state === 'running' && !this.unlocked) setTimeout(() => { for (const f of this._run) { try { f(); } catch (e) { /* never break */ } } }, 0);
    if (!this.unlocked) {
      // iOS needs one real sound inside the gesture
      const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
      s.buffer = b; s.connect(c.destination); s.start(0);
      this.unlocked = true;
    }
  },

  setVolumes(v) {
    Object.assign(this.vol, { master: v.master, sfx: v.sfx, voice: v.voice, bgm: v.bgm ?? 0.6 });
    this.muted = !!v.mute;
    this.apply();
  },
  apply() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.vol.master, t, 0.02);
    this.bus.sfx.gain.setTargetAtTime(this.vol.sfx, t, 0.02);
    this.bus.voice.gain.setTargetAtTime(this.vol.voice, t, 0.02);
    this.bus.bgm.gain.setTargetAtTime(this.vol.bgm, t, 0.05);
    this.bus.amb.gain.setTargetAtTime(this.vol.bgm * 0.9, t, 0.05);
  },

  // call fn whenever the context starts running (first tap, or coming back to the tab)
  onRunning(fn) { this._run.push(fn); },
  get ready() { return !!this.ctx && this.ctx.state === 'running'; },
  now() { return this.ctx ? this.ctx.currentTime : 0; },

  noise() {
    if (this._noise) return this._noise;
    const c = this.ctx, len = c.sampleRate * 1;
    const b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    let s = 1234567;
    for (let i = 0; i < len; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x3fffffff) - 1; }
    this._noise = b;
    return b;
  },
};
