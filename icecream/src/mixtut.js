// Cold plate (まぜる) demonstration: 4 looping SVG scenes in a bottom sheet
import { ui, el, button } from './ui.js';
import { S, hooks, saveNow } from './state.js';

const CSS = `
#ti-mt{background:rgba(120,70,95,.3);display:flex;align-items:flex-end;pointer-events:auto;padding:0 10px calc(env(safe-area-inset-bottom,0px) + 12px)}
#ti-mt>div{background:#fffaf2;border:5px solid #fff;border-radius:26px;flex:1;margin:0 auto;max-width:430px;padding:10px 12px 12px;text-align:center;box-shadow:0 8px 0 rgba(120,70,95,.25);animation:ti-pop .28s both}
#ti-mt svg{display:block;width:100%;max-height:30vh;background:#e6f5f1;border-radius:16px}
#ti-mt p{font-size:15px;margin:8px 0}
#ti-mt b{color:#ff6f9f}
#ti-mt .ti-foot{padding:0}
#ti-mt .ti-btn{flex:1;min-height:50px}
.ti-ma,.ti-md,.ti-mx,.ti-mw,.ti-mg{animation:ti-ma 3s infinite}
.ti-mr{animation:ti-mr 3s linear infinite}
.ti-md{animation-name:ti-md}.ti-mx{animation-name:ti-mx}.ti-mw{animation-name:ti-mw}
.ti-mg{animation-name:ti-mg;transform-box:fill-box;transform-origin:50% 100%}
@keyframes ti-ma{0%{transform:translateY(-100px)}25%,100%{transform:none}}
@keyframes ti-mr{to{transform:rotate(1turn)}}
@keyframes ti-md{0%,40%{stroke-dashoffset:1}90%,100%{stroke-dashoffset:0}}
@keyframes ti-mx{0%,40%{transform:translate(60px,66px)}90%,100%{transform:translate(142px,66px)}}
@keyframes ti-mw{0%,24%,48%{transform:translate(72px,68px)}12%,36%,60%{transform:translate(128px,68px)}72%,100%{transform:translate(100px,68px)}}
@keyframes ti-mg{0%{transform:scale(0)}70%,100%{transform:scale(1)}}
`;
const A = '#ff9fb8', B = '#a3c26b', C = '#3d2414';
const PLATE = '<ellipse cx="100" cy="64" rx="80" ry="24" fill="#cfe3ea" stroke="#9fbccb" stroke-width="3"/>';
const BLOB = `<g transform="translate(100 62) scale(1 .34)"><g class="ti-mr"><path d="M-46 0a46 46 0 0 1 92 0z" fill="${A}"/><path d="M-46 0a46 46 0 0 0 92 0z" fill="${B}"/></g></g>`;
const STILL = BLOB.replace('ti-mr', '');
const FINGER = '<rect x="-9" y="-6" width="18" height="50" rx="9" fill="#fff" stroke="#ff6f9f" stroke-width="3"/>';
const drop = (x, y, r, c, d) => `<circle class="ti-ma" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const STEPS = [
  ['すくった アイスを プレートの うえで<br>はなして、<b>2しゅるい</b> のせよう。', drop(78, 46, 18, A, 0) + drop(122, 46, 18, B, 0.7)],
  ['<b>へら</b>を えらんで、プレートの うえで<br>ゆびを ぐるぐる すると まざるよ。', BLOB + `<g><animateMotion dur="1.5s" repeatCount="indefinite" path="M62 64a38 12 0 1 1 76 0a38 12 0 1 1-76 0"/>${FINGER}</g>`],
  ['<b>ぐざい</b>は タップで いれて、<br><b>リボン</b>は えらんでから ゆびで かこう。', STILL + drop(84, 56, 4, C, 0) + drop(104, 67, 4, C, 0.1) + drop(120, 55, 4, C, 0.2) + `<path class="ti-md" d="M62 62q10-12 20 0t20 0 20 0 20 0" pathLength="1" stroke-dasharray="1" fill="none" stroke="#c8802a" stroke-width="5" stroke-linecap="round"/><g class="ti-mx">${FINGER}</g>`],
  ['さいごに <b>すくう</b>に もちかえて<br>ごしごし こすり、うつわに のせよう！', STILL + `<circle class="ti-mg" cx="100" cy="40" r="20" fill="#d9b08f"/><g class="ti-mw">${FINGER}</g>`],
];
let box = null, css = 0;

export function mixTut(done) {
  if (box) return;
  if (!css) { css = el('style'); css.textContent = CSS; document.head.appendChild(css); }
  let i = 0; const card = el('div');
  box = el('div', 'ti-layer'); box.id = 'ti-mt'; box.appendChild(card); ui.root.appendChild(box);
  const close = () => { box.remove(); box = null; S.save.tutMix = 1; saveNow(); if (done) done(); };
  const draw = () => {
    card.innerHTML = `<svg viewBox="0 0 200 112">${PLATE}${STEPS[i][1]}</svg><p><b>${i + 1}/4</b> ${STEPS[i][0]}</p>`;
    const f = el('div', 'ti-foot'); card.appendChild(f);
    f.appendChild(button('とばす', 'cream', close, 'close'));
    f.appendChild(button(i < 3 ? 'つぎへ' : 'やってみる！', i < 3 ? '' : 'mint', () => { if (++i < 4) draw(); else close(); }));
  };
  draw();
  // it can open by itself right where a thumb is heading for the まぜる tab: the first moment, taps do nothing
  card.style.pointerEvents = 'none'; setTimeout(() => { card.style.pointerEvents = ''; }, 700);
}
hooks.mixTut = mixTut; // for game.js
