/**
 * Viewport tracking: keeps #clinic-root exactly the size of the visible page
 * (portrait, landscape, desktop), exposes the safe insets in pixels, and tells
 * listeners when anything changes (resize / orientationchange / visualViewport).
 */

/**
 * @typedef {Object} SafeInsets
 * @property {number} top    px reserved at the top (110 when embedded in Gravity)
 * @property {number} right
 * @property {number} bottom
 * @property {number} left
 */

/**
 * @typedef {Object} ClinicViewport
 * @property {number} width  CSS px of the root (= canvas) area
 * @property {number} height
 * @property {number} dpr    window.devicePixelRatio
 * @property {'portrait'|'landscape'} orientation
 * @property {SafeInsets} safe
 * @property {number} keyboardInset px covered by the on-screen keyboard (0 when closed)
 * @property {(cb: (vp: ClinicViewport) => void) => (() => void)} onChange subscribe; returns unsubscribe
 * @property {() => void} refresh re-measure now
 * @property {() => void} dispose
 */

/**
 * @param {import('./dom.js').ClinicDom} dom
 * @returns {ClinicViewport}
 */
export function createViewport(dom) {
  const listeners = new Set();
  const timers = new Set();

  const vp = {
    width: 0,
    height: 0,
    dpr: 1,
    orientation: /** @type {'portrait'|'landscape'} */ ('portrait'),
    safe: { top: 0, right: 0, bottom: 0, left: 0 },
    keyboardInset: 0,
    onChange(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    refresh: measure,
    dispose,
  };

  function readSafe() {
    try {
      const cs = getComputedStyle(dom.safeProbe);
      const px = (v) => Math.round(parseFloat(v) || 0);
      return { top: px(cs.paddingTop), right: px(cs.paddingRight), bottom: px(cs.paddingBottom), left: px(cs.paddingLeft) };
    } catch (e) {
      return { top: 110, right: 0, bottom: 0, left: 0 };
    }
  }

  let lastKey = '';
  function measure() {
    const de = document.documentElement;
    const w = Math.max(1, Math.round(window.innerWidth || de.clientWidth || 1));
    const h = Math.max(1, Math.round(window.innerHeight || de.clientHeight || 1));
    dom.root.style.setProperty('--app-w', w + 'px');
    dom.root.style.setProperty('--app-h', h + 'px');

    // On iOS the keyboard shrinks only the *visual* viewport.
    const vv = window.visualViewport;
    const kb = vv ? Math.max(0, Math.round(h - vv.height - vv.offsetTop)) : 0;
    const keyboardInset = kb > 60 ? kb : 0; // ignore small toolbar jitters
    dom.root.style.setProperty('--kb-inset', keyboardInset + 'px');

    const safe = readSafe();
    const dpr = window.devicePixelRatio || 1;
    const key = [w, h, dpr, keyboardInset, safe.top, safe.right, safe.bottom, safe.left].join(',');
    vp.width = w;
    vp.height = h;
    vp.dpr = dpr;
    vp.orientation = w > h ? 'landscape' : 'portrait';
    vp.safe = safe;
    vp.keyboardInset = keyboardInset;
    if (key === lastKey) return;
    lastKey = key;
    listeners.forEach((cb) => {
      try {
        cb(vp);
      } catch (e) {
        console.error('[clinic] viewport listener failed', e);
      }
    });
  }

  // iOS reports stale sizes right after a rotation, so measure again a few times.
  function measureSoon() {
    measure();
    [60, 250, 600].forEach((ms) => {
      const t = setTimeout(() => {
        timers.delete(t);
        measure();
      }, ms);
      timers.add(t);
    });
  }

  // After the keyboard closes iOS can leave the page scrolled; put it back.
  function resetScroll() {
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    measureSoon();
  }

  window.addEventListener('resize', measureSoon);
  window.addEventListener('orientationchange', measureSoon);
  window.addEventListener('pageshow', measureSoon);
  document.addEventListener('visibilitychange', measureSoon);
  document.addEventListener('focusout', resetScroll);
  const vv = window.visualViewport;
  if (vv) {
    vv.addEventListener('resize', measure);
    vv.addEventListener('scroll', measure);
  }

  function dispose() {
    window.removeEventListener('resize', measureSoon);
    window.removeEventListener('orientationchange', measureSoon);
    window.removeEventListener('pageshow', measureSoon);
    document.removeEventListener('visibilitychange', measureSoon);
    document.removeEventListener('focusout', resetScroll);
    if (vv) {
      vv.removeEventListener('resize', measure);
      vv.removeEventListener('scroll', measure);
    }
    timers.forEach((t) => clearTimeout(t));
    timers.clear();
    listeners.clear();
  }

  measure();
  return vp;
}
