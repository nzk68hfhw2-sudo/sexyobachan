// Renderer, main loop, and snapshot (thumbnail / portrait) rendering.
import * as THREE from '../three.js';

const LUT = (() => {
  const t = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    const c = i / 255;
    t[i] = Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055));
  }
  return t;
})();

export const Stage = {
  renderer: null,
  canvas: null,
  view: null,        // active view: { scene, camera, update(dt), resize(w, h) }
  jobs: [],          // queued snapshot jobs (spread over frames)
  width: 1, height: 1,
  fps: 60, _fpsAcc: 0, _fpsN: 0,
  running: false,
  failed: false,

  init(canvas) {
    this.canvas = canvas;
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (e) {
      this.failed = true;
      return false;
    }
    const r = this.renderer;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.setClearColor('#efe3cf', 1);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.contextLost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.contextLost = false; });
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 250));
    return true;
  },

  resize() {
    if (!this.renderer) return;
    // the canvas is laid out by CSS (it fills the game frame); draw at exactly that size
    const r = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width) || window.innerWidth), h = Math.max(1, Math.round(r.height) || window.innerHeight);
    this.width = w; this.height = h;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    if (this.view && this.view.resize) this.view.resize(w, h);
  },

  setView(view) {
    if (this.view && this.view.leave) this.view.leave();
    this.view = view;
    if (view && view.resize) view.resize(this.width, this.height);
    if (view && view.enter) view.enter();
  },

  start() {
    if (this.running || !this.renderer) return;
    this.running = true;
    let last = performance.now();
    const tick = (now) => {
      requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      this._fpsAcc += dt; this._fpsN++;
      if (this._fpsAcc >= 1) { this.fps = this._fpsN / this._fpsAcc; this._fpsAcc = 0; this._fpsN = 0; }
      if (document.hidden || this.contextLost) return;
      // a couple of snapshot jobs per frame keeps the UI smooth
      let budget = 2;
      while (this.jobs.length && budget-- > 0) {
        const job = this.jobs.shift();
        try { job(); } catch (e) { console.error(e); }
      }
      if (this.view) {
        if (this.view.update) this.view.update(dt);
        this.renderer.render(this.view.scene, this.view.camera);
      }
    };
    requestAnimationFrame(tick);
  },

  queue(job) { this.jobs.push(job); },
  clearJobs() { this.jobs.length = 0; },

  // Render `scene` with `camera` into a 2D canvas (transparent background).
  snapshot(scene, camera, size, target = null, { ss = 2, shadows = false } = {}) {
    const r = this.renderer;
    const S = Math.round(size * ss); // supersample
    const key = '_rt' + S;
    const rt = this[key] || (this[key] = new THREE.WebGLRenderTarget(S, S, { depthBuffer: true }));
    const prevTarget = r.getRenderTarget();
    const prevColor = r.getClearColor(new THREE.Color()), prevAlpha = r.getClearAlpha();
    const prevShadow = r.shadowMap.enabled;
    r.shadowMap.enabled = shadows;
    r.setRenderTarget(rt);
    r.setClearColor(0x000000, 0);
    r.clear();
    r.render(scene, camera);
    const buf = this._buf && this._buf.length === S * S * 4 ? this._buf : (this._buf = new Uint8Array(S * S * 4));
    r.readRenderTargetPixels(rt, 0, 0, S, S, buf);
    r.setRenderTarget(prevTarget);
    r.setClearColor(prevColor, prevAlpha);
    r.shadowMap.enabled = prevShadow;
    const big = this._big || (this._big = document.createElement('canvas'));
    big.width = S; big.height = S;
    const bctx = big.getContext('2d');
    const img = bctx.createImageData(S, S);
    const d = img.data;
    for (let y = 0; y < S; y++) {
      const src = (S - 1 - y) * S * 4, dst = y * S * 4;
      for (let x = 0; x < S * 4; x += 4) {
        d[dst + x] = LUT[buf[src + x]]; d[dst + x + 1] = LUT[buf[src + x + 1]];
        d[dst + x + 2] = LUT[buf[src + x + 2]]; d[dst + x + 3] = buf[src + x + 3];
      }
    }
    bctx.putImageData(img, 0, 0);
    const out = target || document.createElement('canvas');
    out.width = size; out.height = size;
    const octx = out.getContext('2d');
    octx.clearRect(0, 0, size, size);
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(big, 0, 0, size, size);
    return out;
  },

  info() {
    const i = this.renderer.info;
    return { calls: i.render.calls, tris: i.render.triangles, geos: i.memory.geometries, tex: i.memory.textures, fps: Math.round(this.fps) };
  },
};

// Shared light rig so every scene has the same warm "desk lamp on a diorama" look.
export function addLights(scene, { shadows = true } = {}) {
  const hemi = new THREE.HemisphereLight('#fff3e0', '#9a7b63', 1.25);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#fff1dc', 2.1);
  key.position.set(-2.2, 4.2, 3.4);
  if (shadows) {
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    const c = key.shadow.camera;
    c.left = -2.2; c.right = 2.2; c.top = 3.2; c.bottom = -1; c.near = 0.5; c.far = 12;
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.025; key.shadow.radius = 5;
  }
  scene.add(key);
  const rim = new THREE.DirectionalLight('#cfe2ff', 0.75);
  rim.position.set(3, 2.2, -2.5);
  scene.add(rim);
  return { hemi, key, rim };
}
