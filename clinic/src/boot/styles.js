/**
 * All CSS the boot layer needs, injected as one <style id="clinic-style">.
 * Nothing here depends on index.html: in Gravity the host page is not ours.
 *
 * Layer model (bottom to top, all children of #clinic-root):
 *   #clinic-canvas-host  full-bleed WebGL canvas (may extend under the top 110px)
 *   #clinic-backdrop     full-bleed, decoration only (solid fills, dimming). No text, no buttons.
 *   #clinic-ui           the SAFE rectangle: starts at --top-safe. Every piece of UI goes here.
 *   #clinic-overlay      same safe rectangle, above the UI (loading screen, notices).
 * Because #clinic-ui/#clinic-overlay themselves start below --top-safe, UI
 * cannot end up under Gravity's buttons by accident.
 *
 * The two safe layers ignore pointer events themselves (so drags reach the
 * canvas); their direct children get pointer-events:auto through a zero-
 * specificity :where() rule, so any class can still switch it off again.
 */

export const FONT_UI = '"BIZ UDPGothic","Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic UI","Meiryo",system-ui,sans-serif';
export const FONT_FIXED = '"BIZ UDGothic","Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic UI","Meiryo",monospace';
export const FONT_NUM = '"IBM Plex Mono","BIZ UDGothic",ui-monospace,Menlo,Consolas,monospace';

/** Google Fonts stylesheet (the only external host the game may use). */
export const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=BIZ+UDGothic:wght@400;700&family=BIZ+UDPGothic:wght@400;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap';

export const BASE_CSS = `
html.clinic-lock,body.clinic-lock{margin:0;padding:0;width:100%;height:100%;overflow:hidden;overscroll-behavior:none;background:#1d2329;-webkit-text-size-adjust:100%;text-size-adjust:100%}
#clinic-root{
  position:fixed;left:0;top:0;width:var(--app-w,100%);height:var(--app-h,100%);overflow:hidden;z-index:2147480000;
  --top-safe:110px;
  --bottom-safe:env(safe-area-inset-bottom,0px);
  --left-safe:env(safe-area-inset-left,0px);
  --right-safe:env(safe-area-inset-right,0px);
  --kb-inset:0px;
  --font-ui:${FONT_UI};
  --font-fixed:${FONT_FIXED};
  --font-num:${FONT_NUM};
  --c-bg:#e6eaed;--c-panel:#f6f8f9;--c-line:#9aa6b0;--c-ink:#1b2733;--c-ink-sub:#52606c;
  --c-accent:#1f5f8b;--c-accent-ink:#ffffff;--c-warn:#a03a1b;--c-ok:#2c6e49;
  background:#1d2329;color:var(--c-ink);
  font-family:var(--font-ui);font-size:15px;line-height:1.5;font-weight:400;text-align:left;letter-spacing:0;
  touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;
  -webkit-font-smoothing:antialiased;
}
#clinic-root.clinic-standalone{--top-safe:max(env(safe-area-inset-top,0px),8px)}
#clinic-root *,#clinic-root *::before,#clinic-root *::after{box-sizing:border-box}
#clinic-canvas-host{position:absolute;left:0;top:0;right:0;bottom:0}
#clinic-canvas{display:block;width:100%;height:100%;touch-action:none;outline:none}
#clinic-backdrop{position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden;pointer-events:none}
#clinic-ui,#clinic-overlay{position:absolute;left:var(--left-safe);right:var(--right-safe);top:var(--top-safe);bottom:var(--bottom-safe);pointer-events:none}
:where(#clinic-ui,#clinic-overlay)>*{pointer-events:auto}
#clinic-safe-probe{position:absolute;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;
  padding:var(--top-safe) var(--right-safe) var(--bottom-safe) var(--left-safe)}

/* opt-in helpers for game UI */
#clinic-root .clinic-scroll{overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;overscroll-behavior:contain}
#clinic-root .clinic-selectable,#clinic-root input,#clinic-root textarea{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
#clinic-root input,#clinic-root textarea,#clinic-root select,#clinic-root button{font:inherit;color:inherit;touch-action:manipulation}
#clinic-root input,#clinic-root textarea,#clinic-root select{font-size:16px}
#clinic-root .clinic-num{font-family:var(--font-num);font-variant-numeric:tabular-nums}
#clinic-root .clinic-fixed{font-family:var(--font-fixed)}

/* loading screen */
#clinic-loading-bg{position:absolute;left:0;top:0;right:0;bottom:0;background:var(--c-bg);transition:opacity .28s linear}
#clinic-loading{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;padding:12px 20px;transition:opacity .28s linear}
#clinic-loading.clinic-out,#clinic-loading-bg.clinic-out{opacity:0;pointer-events:none}
.clinic-ld-box{width:100%;max-width:340px;max-height:100%;overflow:hidden;background:var(--c-panel);border:1px solid var(--c-line);border-top:4px solid var(--c-accent);padding:16px 18px 12px}
.clinic-ld-title{font-size:19px;font-weight:700;letter-spacing:.06em;line-height:1.3}
.clinic-ld-phase{margin-top:6px;font-size:14px;color:var(--c-ink-sub);min-height:1.5em}
.clinic-ld-bar{margin-top:10px;height:12px;background:#d3dae0;border:1px solid var(--c-line);overflow:hidden}
.clinic-ld-fill{height:100%;width:0%;background:var(--c-accent);transition:width .18s linear}
.clinic-ld-count{margin-top:8px;font-family:var(--font-num);font-size:13px;display:flex;justify-content:space-between;gap:8px}
.clinic-ld-file{margin-top:2px;font-family:var(--font-num);font-size:11px;color:var(--c-ink-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:1.5em}
.clinic-ld-ver{margin-top:8px;padding-top:6px;border-top:1px solid #d3dae0;font-family:var(--font-num);font-size:11px;color:var(--c-ink-sub);text-align:right}

/* small non-fatal notice (e.g. WebGL context lost) */
#clinic-notice{position:absolute;left:12px;right:12px;top:12px;margin:0 auto;max-width:420px;background:#fff8e1;border:1px solid #b08900;color:#3d3000;padding:10px 12px;font-size:14px}
`;
