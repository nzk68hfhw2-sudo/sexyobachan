// The opening, the how-to-play book and the credits.
import { h, btn } from '../dom.js';
import { icon } from '../icons.js';
import { registerScreen, go } from '../router.js';
import { Stage } from '../../gfx/stage.js';
import { IslandView } from '../../gfx/islandscene.js';
import { Game } from '../../core/state.js';
import { sfx } from '../../audio/sfx.js';
import { Music, TRACKS } from '../../audio/music.js';
import { INTRO, HELP, CREDITS } from '../../data/guide.js';
import { guideMark } from '../guide.js';

import { VERSION } from './others.js';

// ------------------------------------------------------------------ opening (first start only)
registerScreen('intro', {
  mount(el) {
    const now = Date.now(), dio = IslandView.open([], now);
    Stage.setView(dio);
    el.classList.add('introscr');
    let page = 0;
    const title = h('h2'), text = h('p'), dots = h('div', { class: 'idots' }, ...INTRO.map(() => h('i')));
    const next = btn('つぎへ', { cls: 'leaf wide', sound: 'select', onclick: () => { if (page < INTRO.length - 1) { page++; draw(); } else finish(); } });
    const skip = h('button', { class: 'iskip tap', type: 'button', dataset: { sfx: 'back' } }, 'スキップ');
    skip.addEventListener('click', () => finish());
    const card = h('div', { class: 'icard2' }, title, text, dots, next);
    const gap = h('div', { class: 'gap' });
    el.append(h('div', { class: 'itop' }, skip), gap, card);
    const finish = () => { guideMark('intro'); go('creator', { first: true }); };
    const draw = () => {
      const p = INTRO[page];
      title.textContent = p.t; text.textContent = p.d; dio.yawTarget = p.yaw;
      [...dots.children].forEach((d, i) => d.classList.toggle('on', i === page));
      next.querySelector('span:last-child').textContent = page === INTRO.length - 1 ? '住人を つくる' : 'つぎへ';
      card.classList.remove('in'); card.getBoundingClientRect(); card.classList.add('in');
    };
    const fit = () => { const fr = el.getBoundingClientRect(); dio.setRect(0.06, (card.getBoundingClientRect().top - fr.top) / fr.height); };
    draw(); fit();
    window.addEventListener('resize', fit);
    return { leave() { window.removeEventListener('resize', fit); } };
  },
});

// ------------------------------------------------------------------ how to play
registerScreen('help', {
  cls: 'solid',
  mount(el, params) {
    Stage.setView(null);
    let open = 0;
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: () => go(params.from === 'title' ? 'title' : 'settings', { from: params.back }) }),
      h('div', { class: 'ttl' }, 'あそびかた'), h('div', { style: { width: '46px' } }));
    const body = h('div', { class: 'hub-body helpbook' });
    const draw = () => {
      body.textContent = '';
      HELP.forEach((p, i) => {
        const head = h('button', { class: 'hhead tap', type: 'button', dataset: { sfx: 'tab' }, 'aria-expanded': i === open ? 'true' : 'false' }, h('span', { class: 'hic', html: icon(p.ic, 22) }), h('b', null, p.t), h('span', { class: 'harrow', html: icon('back', 16) }));
        head.addEventListener('click', () => { open = open === i ? -1 : i; draw(); });
        body.appendChild(h('section', { class: 'hpage' + (i === open ? ' open' : '') }, head, i === open ? h('ul', null, ...p.d.map((t) => h('li', null, t))) : null));
      });
    };
    draw();
    el.append(top, body);
    return {};
  },
});

// ------------------------------------------------------------------ credits (with a little music room)
registerScreen('credits', {
  cls: 'solid',
  mount(el, params) {
    Stage.setView(null);
    const was = Music.id;
    let playing = null;
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: () => go(params.from === 'title' ? 'title' : 'settings', { from: params.back }) }),
      h('div', { class: 'ttl' }, 'クレジット'), h('div', { style: { width: '46px' } }));
    const logo = h('div', { class: 'logo small' }, h('div', { class: 'main', 'aria-label': 'てのひら荘' }, ...'てのひら荘'.split('').map((c) => h('span', null, c))), h('div', { class: 'sub' }, `ver ${VERSION}`));
    const rows = CREDITS.map(([head, lines]) => h('div', { class: 'crow' }, h('small', null, head), ...lines.map((t) => h('p', null, t))));
    const tracks = h('div', { class: 'ctracks' });
    const drawTracks = () => {
      tracks.textContent = '';
      Object.keys(TRACKS).forEach((id, i) => {
        const on = playing === id;
        const b = h('button', { class: 'ctrack tap' + (on ? ' on' : ''), type: 'button', dataset: { sfx: 'none' }, 'aria-pressed': on ? 'true' : 'false' }, h('em', null, String(i + 1).padStart(2, '0')), h('span', null, TRACKS[id].n), h('i', { html: icon(on ? 'sound' : 'play', 16) }));
        b.addEventListener('click', () => { playing = id; Music.play(id, { restart: true }); sfx('tick'); drawTracks(); });
        tracks.appendChild(b);
      });
    };
    drawTracks();
    const body = h('div', { class: 'hub-body credits' }, logo, ...rows.slice(0, 3),
      h('div', { class: 'crow' }, h('small', null, `おんがくしつ（${Object.keys(TRACKS).length}きょく・タップで きけます）`), tracks),
      ...rows.slice(3),
      h('p', { class: 'cfine' }, 'この さくひんは フィクションです。\n住人が なにを 言っても、たいてい 深い いみは ありません。'),
      h('p', { class: 'cfine' }, `© ${new Date().getFullYear()} てのひら荘 せいさくしつ`));
    el.append(top, body);
    return { leave() { if (playing && was && was !== playing) Music.play(was); } };
  },
});
