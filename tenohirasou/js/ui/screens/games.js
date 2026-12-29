// The play corner: the list of games, and the shell every game runs in
// (how-to card -> 3, 2, 1 -> play -> result with medal and coins).
import { h, btn, dialog, confirmDialog, confetti, toast } from '../dom.js';
import { icon } from '../icons.js';
import { registerScreen, go } from '../router.js';
import { Stage } from '../../gfx/stage.js';
import { renderPortrait } from '../../gfx/studio.js';
import { Game } from '../../core/state.js';
import { sfx } from '../../audio/sfx.js';
import { Music } from '../../audio/music.js';
import { randomResident } from '../../model/resident.js';
import { GAMES, GAME_BY_ID, MEDAL_NAMES, RESULT_LINES, DAILY_COIN_CAP, FIRST_BONUS } from '../../data/games.js';
import { faceDot, yen, UNIT } from '../lifeui.js';
import { moneyChip, navBar } from './wardrobe.js';
import * as pairs from '../../games/pairs.js';
import * as catcher from '../../games/catch.js';
import * as wake from '../../games/wake.js';
import * as shadow from '../../games/shadow.js';
import * as dance from '../../games/dance.js';
import * as memo from '../../games/memo.js';

const MODULES = { pairs, catch: catcher, wake, shadow, dance, memo };
const MEDAL_CLS = ['none', 'bronze', 'silver', 'gold'];
export const medal = (tier, size = 26) => h('span', { class: 'medal ' + MEDAL_CLS[tier], 'aria-label': tier ? MEDAL_NAMES[tier] + 'メダル' : 'メダルなし', html: icon('star', Math.round(size * 0.62)), style: { width: size + 'px', height: size + 'px' } });

// who the caretaker plays with
function partnerOf() {
  const g = Game.state.games, all = Game.residents;
  return all.find((r) => r.id === g.partner) || all[0] || null;
}
// passers-by fill the seats when the island is still small
const guests = [];
function people(partner, n) {
  const out = [partner, ...Game.residents.filter((r) => r !== partner)];
  for (let i = 0; out.length < n; i++) { if (!guests[i]) { guests[i] = randomResident(77001 + i * 613); guests[i].id = 'guest' + i; } out.push(guests[i]); }
  return out;
}

// ------------------------------------------------------------------ the list
registerScreen('games', {
  cls: 'solid',
  mount(el) {
    Stage.setView(null);
    const g = Game.gamesToday(), all = Game.residents;
    const top = h('div', { class: 'topbar' }, h('div', { class: 'tbadge', html: icon('dice', 24) }), h('div', { class: 'ttl' }, 'あそびば', h('small', null, `メダル ${Game.medalCount()} / ${GAMES.length * 3}`)), moneyChip());
    const body = h('div', { class: 'hub-body games' });
    el.append(top, body, navBar('games'));
    if (!all.length) {
      body.appendChild(h('div', { class: 'empty' }, h('span', { class: 'bigic', html: icon('dice', 54) }), h('b', null, 'あそぶ あいてが いません'), h('p', null, 'さいしょの住人を 作ると、\nいっしょに ゲームで あそべます。'),
        btn('住人を つくる', { cls: 'leaf', ic: 'plus', sound: 'select', onclick: () => go('creator') })));
      return {};
    }
    let partner = partnerOf();
    const prow = h('div', { class: 'whorow' });
    const drawPartner = () => {
      prow.textContent = '';
      for (const r of all) {
        const b = h('button', { class: 'whochip tap' + (r === partner ? ' fav' : ''), type: 'button', dataset: { sfx: 'select' }, 'aria-pressed': r === partner ? 'true' : 'false' }, faceDot(r, 34), h('span', null, r.name));
        b.addEventListener('click', () => { partner = r; g.partner = r.id; Game.save(); drawPartner(); });
        prow.appendChild(b);
      }
    };
    drawPartner();
    const pct = Math.min(100, (g.earned / DAILY_COIN_CAP) * 100);
    body.append(
      h('div', { class: 'gpartner' }, h('small', { class: 'cap' }, 'いっしょに あそぶ人'), prow),
      h('div', { class: 'gtoday' }, h('span', { class: 'coin', html: icon('coin', 16) }), h('span', null, `きょうの ごほうび ${yen(g.earned)} / ${yen(DAILY_COIN_CAP)} ${UNIT}`), h('div', { class: 'mbar' }, h('i', { style: { width: Math.max(3, pct) + '%' } }))));
    GAMES.forEach((def, i) => {
      const info = Game.gameInfo(def.id);
      const card = h('button', { class: 'gcard tap', type: 'button', dataset: { sfx: 'select' }, style: { animationDelay: i * 0.05 + 's' } },
        h('span', { class: 'gic', style: { background: def.col }, html: icon(def.ic, 28) }),
        h('span', { class: 'gt' }, h('b', null, def.n), h('small', null, def.d),
          h('span', { class: 'gmeta' }, info.best ? `ベスト ${yen(info.best)}` : 'まだ あそんでいない', info.firstLeft ? h('em', null, `きょう はじめて +${FIRST_BONUS}`) : null)),
        h('span', { class: 'gmedals' }, ...[1, 2, 3].map((t) => medal(info.medal >= t ? t : 0, 22))));
      card.addEventListener('click', () => go('game', { game: def.id, partner: partner.id }));
      body.appendChild(card);
    });
    const ph = h('button', { class: 'gcard photo tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { class: 'gic', style: { background: '#4a3628' }, html: icon('camera', 28) }),
      h('span', { class: 'gt' }, h('b', null, 'しゃしんスタジオ'), h('small', null, 'ポーズ・かお・はいけいを えらんで、きねんしゃしんを とろう。'), h('span', { class: 'gmeta' }, `これまでに ${Game.state.stats.photos}まい`)),
      h('span', { class: 'go', html: icon('back', 20) }));
    ph.addEventListener('click', () => go('photo', { id: partner.id, from: 'games' }));
    body.appendChild(ph);
    return {};
  },
});

// ------------------------------------------------------------------ one game
registerScreen('game', {
  mount(el, params) {
    const def = GAME_BY_ID[params.game], partner = Game.resident(params.partner) || partnerOf();
    if (!def || !partner) { setTimeout(() => go('games', {}, { instant: true }), 0); return {}; }
    let alive = true, state = 'intro', score = 0, left = def.secs, raf = 0, last = 0, elapsed = 0;
    const frames = [], timers = new Set();
    el.classList.add('gamescr', 'g-' + def.id);
    Stage.setView(null);
    const scoreEl = h('b', null, '0'), noteEl = h('span', { class: 'gnote' });
    const timeBar = h('i'), timeNum = h('b', null, def.secs ? String(def.secs) : '');
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'close', aria: 'やめる', sound: 'back', onclick: () => quit() }),
      h('div', { class: 'ttl' }, def.n, h('small', null, `${partner.name} と`)), h('div', { class: 'gscore' }, h('small', null, 'とくてん'), scoreEl));
    const hud = h('div', { class: 'ghud' }, def.secs ? h('div', { class: 'gtime' }, h('span', { html: icon('clock', 15) }), h('div', { class: 'mbar' }, timeBar), timeNum) : h('div', { class: 'gtime free' }), noteEl);
    const stage = h('div', { class: 'gstage' });
    const pops = h('div', { class: 'gpops' });
    el.append(top, hud, stage, pops);
    const ctx = {
      el: stage, def, partner, people: (n) => people(partner, n), rnd: Math.random,
      get score() { return score; }, get left() { return left; }, get elapsed() { return elapsed; }, get running() { return state === 'run'; },
      alive: () => alive,
      // points, with an optional pop-up at a point of the stage (CSS px)
      add(n, pt = null, text = null) {
        score = Math.max(0, score + n); scoreEl.textContent = yen(score);
        scoreEl.classList.remove('bump'); scoreEl.getBoundingClientRect(); scoreEl.classList.add('bump');
        if (pt) ctx.pop(text || (n > 0 ? '+' + n : String(n)), pt, n < 0 ? 'bad' : n >= 30 ? 'big' : '');
      },
      pop(text, pt, cls = '') {
        const r = stage.getBoundingClientRect(), fr = el.getBoundingClientRect();
        const e = h('div', { class: 'gpop ' + cls, style: { left: r.left - fr.left + pt.x + 'px', top: r.top - fr.top + pt.y + 'px' } }, text);
        pops.appendChild(e); setTimeout(() => e.remove(), 800);
      },
      note(text) { noteEl.textContent = text; },
      frame(fn) { frames.push(fn); },
      after(ms, fn) {             // a timeout that belongs to this run (and waits while the game is paused)
        const run = () => { timers.delete(id); if (!alive || state === 'done') return; if (state === 'pause') { id = setTimeout(run, 150); timers.add(id); return; } fn(); };
        let id = setTimeout(run, ms); timers.add(id);
      },
      breath: () => new Promise((res) => requestAnimationFrame(() => res())),
      portrait(p, size, expression = 'smile') { return renderPortrait(p, size, { view: 'card', expression }); },
      end() { finish(); },
      setView(v) { Stage.setView(v); el.classList.toggle('solid', !v); },
      sfx,
    };
    el.classList.add('solid');
    const game = MODULES[def.id].create(ctx);
    window.__mini = { ctx, game, def };

    // ---- how to play
    const info = Game.gameInfo(def.id);
    const startBtn = btn('じゅんび中…', { cls: 'wide leaf', ic: 'play', sound: 'select', onclick: () => begin() });
    startBtn.disabled = true;
    const introCard = h('div', { class: 'gintro' },
      h('span', { class: 'gic big', style: { background: def.col }, html: icon(def.ic, 40) }), h('h3', null, def.n),
      h('ol', { class: 'ghow' }, ...def.how.map((t) => h('li', null, t))),
      game.intro ? game.intro() : null,
      h('div', { class: 'gbest' }, ...[1, 2, 3].map((t) => h('span', { class: 'gtier' + (info.medal >= t ? ' got' : '') }, medal(t, 24), yen(def.tiers[t - 1]))), h('span', { class: 'bst' }, info.best ? `ベスト ${yen(info.best)}` : '')),
      startBtn, h('button', { class: 'no tap', type: 'button', dataset: { sfx: 'back' }, onclick: () => go('games') }, 'やめる'));
    const veil = h('div', { class: 'gveil show' }, introCard);
    el.appendChild(veil);
    (async () => {
      try { if (game.prepare) await game.prepare(); } catch (e) { console.error(e); if (alive) { toast('ゲームを じゅんび できませんでした', 'bad'); go('games'); } return; }
      if (!alive) return;
      startBtn.disabled = false; startBtn.querySelector('span').textContent = 'スタート';
      startBtn.classList.add('ready');
    })();

    const loop = (now) => {
      if (!alive || state !== 'run') return;
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (document.hidden) return;
      elapsed += dt;
      if (def.secs) {
        const before = Math.ceil(left); left = Math.max(0, left - dt);
        timeBar.style.width = (left / def.secs) * 100 + '%'; const sec = Math.ceil(left);
        if (sec !== before) { timeNum.textContent = String(sec); if (sec <= 5 && sec > 0) { sfx('timer'); hud.classList.add('hurry'); } }
        if (left <= 0) { finish(); return; }
      }
      for (const f of frames) { try { f(dt, elapsed); } catch (e) { console.error(e); } }
    };
    const begin = () => {
      if (state !== 'intro' || startBtn.disabled) return;
      state = 'count';
      veil.textContent = ''; veil.classList.add('count');
      const big = h('div', { class: 'gcount' }); veil.appendChild(big);
      const say = (t, s) => { big.textContent = t; big.classList.remove('go'); big.getBoundingClientRect(); big.classList.add('go'); sfx(s); };
      let n = 3;
      say('3', 'count');
      const iv = setInterval(() => {
        if (!alive) { clearInterval(iv); return; }
        n--;
        if (n > 0) { say(String(n), 'count'); return; }
        clearInterval(iv);
        say('スタート！', 'start');
        setTimeout(() => { if (alive) veil.classList.remove('show'); }, 420);
        state = 'run'; last = performance.now();
        if (!MODULES[def.id].ownMusic) Music.play(def.music, { restart: true });
        try { game.start(); } catch (e) { console.error(e); }
        raf = requestAnimationFrame(loop);
      }, 650);
      timers.add(iv);
    };
    const finish = () => {
      if (state !== 'run') return;
      state = 'done'; cancelAnimationFrame(raf);
      for (const id of timers) { clearTimeout(id); clearInterval(id); } timers.clear();
      try { game.stop && game.stop(); } catch (e) { console.error(e); }
      sfx('timeup');
      const flag = h('div', { class: 'gcount go' }, 'おしまい！');
      veil.textContent = ''; veil.className = 'gveil show count'; veil.appendChild(flag);
      setTimeout(() => { if (alive) result(); }, 1100);
    };
    const result = async () => {
      const res = Game.finishGame(def.id, score, partner.id);
      Music.play('arcade');
      veil.classList.remove('show');
      const line = RESULT_LINES[res.tier][Math.floor(Math.random() * RESULT_LINES[res.tier].length)];
      const body = h('div', { class: 'gresult' },
        h('div', { class: 'gbig' }, res.tier ? medal(res.tier, 64) : null, h('div', null, h('small', null, 'とくてん'), h('b', null, yen(res.score)), res.newBest ? h('em', null, 'じこベスト！') : h('i', null, `ベスト ${yen(res.best)}`))),
        h('div', { class: 'whosay' }, faceDot(partner, 52), h('div', { class: 'bubble' }, line)),
        h('div', { class: 'gets' }, h('div', { class: 'get' }, h('span', { class: 'coin', html: icon('coin', 22) }), h('b', null, '+' + yen(res.coins)), h('small', null, UNIT)),
          res.heart ? h('div', { class: 'get rose' }, h('span', { html: icon('heart', 20) }), h('b', null, '+' + res.heart), h('small', null, 'なかよし')) : null),
        h('p', { class: 'note center' }, res.capped ? 'きょうの ごほうびは ここまで。あそぶのは いくらでも どうぞ。' : res.first ? `きょう はじめての ボーナス +${FIRST_BONUS} こみ` : res.tier < 3 ? `つぎの メダルまで あと ${yen(def.tiers[res.tier] - res.score)}` : 'きんメダル たっせい！'));
      const again = await dialog({ title: res.newMedal ? `${MEDAL_NAMES[res.tier]}メダル かくとく！` : res.tier === 3 ? 'おみごと！' : 'けっか', body, dismiss: false,
        buttons: [{ label: 'やめる', cls: 'paper', value: false }, { label: 'もういちど', cls: 'leaf', ic: 'reset', value: true }],
        onOpen(close, box) { setTimeout(() => { sfx(res.newMedal ? 'medal' : res.tier ? 'success' : 'select'); if (res.tier) confetti(box, 20 + res.tier * 14); if (res.coins) setTimeout(() => sfx('coins'), 500); }, 200); } });
      if (!alive) return;
      if (again) go('game', { game: def.id, partner: partner.id }); else go('games');
    };
    const quit = async () => {
      if (state === 'run' && !MODULES[def.id].ownMusic) {
        const was = last; state = 'pause';
        const ok = await confirmDialog('ゲームを やめる？', 'ここまでの とくてんは のこりません。', { ok: 'やめる', cancel: 'つづける' });
        if (!alive) return;
        if (!ok) { state = 'run'; last = performance.now() - 16; raf = requestAnimationFrame(loop); if (game.resume) game.resume(performance.now() - was); return; }
      }
      go('games');
    };
    return { leave() { alive = false; cancelAnimationFrame(raf); for (const id of timers) { clearTimeout(id); clearInterval(id); } try { game.stop && game.stop(); game.dispose && game.dispose(); } catch (e) { console.error(e); } if (window.__mini && window.__mini.ctx === ctx) window.__mini = null; } };
  },
});
