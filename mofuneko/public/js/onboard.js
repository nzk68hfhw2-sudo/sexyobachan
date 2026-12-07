// First-run: choose name, fur colour and personality.
import { $, h } from './ui.js';
import { FUR_COLORS, STARTER_COLORS } from './data.js';
import { PERSONALITIES } from './shared/rules.js';
import { CatRenderer, renderCatTo } from './catdraw.js';
import { sfx, unlockAudio, meow } from './audio.js';

export function runOnboarding() {
  return new Promise((resolve) => {
    const root = $('#onboard');
    root.hidden = false;
    const pick = { name: '', color: 'shiro', personality: 'amae' };
    let step = 0;

    // live preview
    const preview = h('canvas', { class: 'preview', width: 400, height: 400 });
    const r = new CatRenderer({ quality: 0.9 });
    let raf, t0 = performance.now();
    const draw = (now) => {
      const ctx = preview.getContext('2d');
      r.setup(pick.color, 3);
      ctx.clearRect(0, 0, 400, 400);
      const g = ctx.createRadialGradient(200, 230, 20, 200, 230, 200);
      g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 400, 400);
      const t = (now - t0) / 1000;
      const blink = (t % 4) > 3.85 ? 1 : 0;
      const expr = step === 2 ? { amae: 'heart', tsun: 'sulky', nonbiri: 'sleepy', yancha: 'happy', kuishin: 'happy' }[pick.personality] : 'normal';
      r.draw(ctx, 200, 385, 330, t, { expr, blink, tailWag: 0.35, tailSpeed: 2, fluff: 0.95 });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const steps = () => h('div', { class: 'steps' }, [0, 1, 2].map((i) => h('i', { class: i === step ? 'on' : '' })));

    const render = () => {
      let body;
      if (step === 0) {
        const input = h('input', { class: 'name', maxlength: 10, placeholder: 'なまえ（10もじまで）', value: pick.name, enterkeyhint: 'done' });
        const next = () => {
          pick.name = input.value.trim() || 'みるく';
          step = 1; sfx.pop(); render();
        };
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') next(); });
        body = [
          h('h1', {}, 'もふねこ'),
          h('p', { class: 'lead' }, 'ふわふわの子ねこがやってきた！', h('br'), 'なまえをつけてあげてね'),
          preview,
          input,
          h('div', { class: 'note' }, 'おすすめ: ', ['みるく', 'もち', 'こむぎ', 'ここあ', 'まろ'].map((n) => h('button', { class: 'btn small white', style: { margin: '3px' }, onclick: () => { input.value = n; sfx.tap(); } }, n))),
          h('button', { class: 'btn block', onclick: next }, 'つぎへ'),
        ];
      } else if (step === 1) {
        body = [
          h('h1', {}, 'けいろをえらぼう'),
          preview,
          h('div', { class: 'swatches' }, STARTER_COLORS.map((id) => {
            const c = h('canvas', { width: 120, height: 120 });
            renderCatTo(c, { colorId: id, level: 3, expr: 'normal', zoom: 1.15, yOff: 0.03 });
            return h('button', { class: id === pick.color ? 'on' : '', onclick: () => { pick.color = id; sfx.tap(); render(); } }, c, FUR_COLORS[id].name);
          })),
          h('button', { class: 'btn block', onclick: () => { step = 2; sfx.pop(); render(); } }, 'つぎへ'),
          h('button', { class: 'btn block white', onclick: () => { step = 0; render(); } }, 'もどる'),
        ];
      } else {
        body = [
          h('h1', {}, 'せいかくは？'),
          preview,
          h('div', { class: 'persona' }, Object.values(PERSONALITIES).map((p) => h('button', {
            class: p.id === pick.personality ? 'on' : '',
            onclick: () => { pick.personality = p.id; sfx.tap(); unlockAudio(); meow({ pitch: p.pitch }); render(); },
          }, h('b', {}, p.name), h('small', {}, p.desc)))),
          h('button', { class: 'btn block', onclick: () => { sfx.fanfare(); cancelAnimationFrame(raf); root.hidden = true; root.replaceChildren(); resolve(pick); } }, `${pick.name}をおむかえする`),
          h('button', { class: 'btn block white', onclick: () => { step = 1; render(); } }, 'もどる'),
        ];
      }
      root.replaceChildren(h('div', { class: 'ob' }, steps(), ...body));
    };
    render();
  });
}
