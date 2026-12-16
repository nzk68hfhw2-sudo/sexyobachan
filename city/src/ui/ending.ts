// The ending: a full-screen card shown once, when the last story chapter is finished for the first time
// (remembered in the save as progress.ending). The city keeps running behind it; the button — or E / Enter / Esc —
// closes it and play goes on.
import { t } from '../i18n/i18n';

let root: HTMLElement | null = null;
export function endingOpen(): boolean { return root !== null; }
export function closeEnding(): void { if (root) { root.remove(); root = null; removeEventListener('keydown', onKey, true); } }
function onKey(e: KeyboardEvent): void {
  if (e.code !== 'KeyE' && e.code !== 'Enter' && e.code !== 'Escape') return;
  if (e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); } // Esc closes this instead of opening the pause menu
  closeEnding();
}
export function showEnding(): void {
  if (root) return;
  if (!document.getElementById('endingCss')) {
    const st = document.createElement('style'); st.id = 'endingCss';
    st.textContent = `#ending{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,rgba(27,33,80,.9),rgba(122,90,154,.9) 55%,rgba(240,160,126,.92));color:#fff;text-align:center;padding:20px;animation:endIn .8s ease-out}
#ending .box{max-width:min(620px,94vw)}#ending h2{margin:0 0 18px;font-family:var(--fd);font-size:clamp(28px,6vw,48px);font-weight:900;letter-spacing:.04em;color:#ffe14a;text-shadow:0 3px 0 rgba(0,0,0,.35)}
#ending p{margin:10px 0;font-size:clamp(15px,2.4vw,19px);font-weight:700;line-height:1.7}#ending p.th{margin-top:22px;color:#ffe14a;font-size:clamp(17px,2.8vw,22px)}
#ending button{margin-top:22px;padding:14px 30px;border:0;border-radius:14px;background:linear-gradient(180deg,#ffd75e,#ffab3d);color:#2a1a08;font:inherit;font-family:var(--fd);font-size:18px;font-weight:900;min-height:50px;cursor:pointer}
@keyframes endIn{from{opacity:0}to{opacity:1}}`;
    document.head.appendChild(st);
  }
  const r = document.createElement('div'); r.id = 'ending';
  const box = document.createElement('div'); box.className = 'box';
  const h = document.createElement('h2'); h.textContent = t('end.title'); box.appendChild(h);
  for (const k of ['end.1', 'end.2', 'end.3'] as const) { const p = document.createElement('p'); p.textContent = t(k); box.appendChild(p); }
  const th = document.createElement('p'); th.className = 'th'; th.textContent = t('end.thanks'); box.appendChild(th);
  const b = document.createElement('button'); b.id = 'endingGo'; b.type = 'button'; b.textContent = t('end.go'); b.addEventListener('click', closeEnding); box.appendChild(b);
  r.appendChild(box); document.body.appendChild(r); root = r;
  addEventListener('keydown', onKey, true);
}
