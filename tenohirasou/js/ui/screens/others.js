// Title, resident roster, resident profile, and settings.
import { h, btn, slider, toast, dialog, confirmDialog, alertDialog, copyText } from '../dom.js';
import { icon } from '../icons.js';
import { registerScreen, go } from '../router.js';
import { Stage } from '../../gfx/stage.js';
import { Studio, renderPortrait } from '../../gfx/studio.js';
import { EXPRESSIONS, EXPRESSION_LABELS } from '../../gfx/character/character.js';
import { classify } from '../../data/personality.js';
import { foodName } from '../../data/foods.js';
import { Game, MAX_RESIDENTS } from '../../core/state.js';
import { Save } from '../../core/save.js';
import { randomResident, residentToCode, residentFromCode } from '../../model/resident.js';
import { speak, stopVoice } from '../../audio/voice.js';
import { Audio } from '../../audio/engine.js';
import { sfx } from '../../audio/sfx.js';
import { moneyChip, navBar, yen, UNIT } from './wardrobe.js';
import { relRows } from '../social.js';
import { tasteOf, rentFor, STYLE_BY_ID } from '../../model/wardrobe.js';
import { roomTasteOf, MOOD_BY_ID } from '../../model/home.js';
import { statusOf, REQ_INFO } from '../../model/life.js';
import { statusChip, rentCheck } from '../lifeui.js';
import { guideSheet } from '../guide.js';

export const VERSION = '1.0.0';

function codeErrorText(e, what) {
  const k = e && e.kind;
  if (k === 'empty') return 'コードを入力してください。';
  if (k === 'prefix') return `これは${what}のコードではないようです。`;
  return 'コードがこわれているか、とちゅうで切れています。もういちどコピーしてみてください。';
}

function fitStudio(el, topEl, bottomEl, instant) {
  const fr = el.getBoundingClientRect();
  const a = topEl ? topEl.getBoundingClientRect().bottom - fr.top : 0;
  const b = bottomEl ? bottomEl.getBoundingClientRect().top - fr.top : fr.height;
  Studio.setRect(a / fr.height, b / fr.height, instant);
}

// ------------------------------------------------------------------ title
registerScreen('title', {
  cls: 'title-screen',
  mount(el) {
    const list = Game.residents;
    const data = list.length ? list[Math.floor(Math.random() * list.length)] : Object.assign(randomResident(), { id: 'guest' });
    const ch = Studio.setCharacter(data);
    Stage.setView(Studio);
    Studio.focus(0, true); Studio.yaw = -0.25; Studio.pitch = 0.1;
    ch.setExpression('smile');
    const logo = h('div', { class: 'logo' },
      h('div', { class: 'sub' }, 'ねんどの住人かんさつ'),
      h('div', { class: 'main', 'aria-label': 'てのひら荘' }, ...'てのひら荘'.split('').map((c) => h('span', null, c))));
    const start = btn(list.length ? 'つづきから' : 'はじめる', { cls: 'big pulse', sound: 'select', onclick: () => {
      if (list.length) go('island'); else if (!Game.state.flags.intro) go('intro'); else go('creator', { first: true });
    } });
    const actions = h('div', { class: 'title-actions' }, start,
      h('div', { class: 'row' },
        btn('せってい', { cls: 'small paper', ic: 'gear', onclick: () => go('settings', { from: 'title' }) }),
        btn('あそびかた', { cls: 'small paper', ic: 'book', onclick: () => go('help', { from: 'title' }) }),
        btn('クレジット', { cls: 'small paper', ic: 'star', onclick: () => go('credits', { from: 'title' }) })),
      h('div', { class: 'ver' }, `ver ${VERSION}`));
    const gap = h('div', { class: 'gap' });
    el.append(logo, gap, actions);
    fitStudio(el, logo, actions, true);
    const t = setInterval(() => { ch.play(['wave', 'nod', 'happy', 'bow'][Math.floor(Math.random() * 4)]); }, 4200);
    setTimeout(() => ch.play('wave'), 500);
    const onResize = () => fitStudio(el, logo, actions, false);
    window.addEventListener('resize', onResize);
    return { leave() { clearInterval(t); window.removeEventListener('resize', onResize); } };
  },
});

// ------------------------------------------------------------------ roster
function emptyArt() {
  // a small clay house with nobody home
  return `<svg class="art" viewBox="0 0 150 120" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="75" cy="106" rx="62" ry="9" fill="#e0cfb4"/>
    <path d="M34 60 75 24l41 36v40a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6Z" fill="#f3a27f" stroke="#4a3628" stroke-width="4"/>
    <path d="M26 62 75 20l49 42" stroke="#4a3628" stroke-width="6"/>
    <rect x="64" y="72" width="22" height="34" rx="6" fill="#fff8ee" stroke="#4a3628" stroke-width="4"/>
    <circle cx="81" cy="90" r="2" fill="#4a3628"/>
    <rect x="44" y="66" width="14" height="14" rx="4" fill="#f2d06b" stroke="#4a3628" stroke-width="3.5"/>
    <rect x="92" y="66" width="14" height="14" rx="4" fill="#f2d06b" stroke="#4a3628" stroke-width="3.5"/>
    <path d="M118 30c6-8 14-6 12 2M124 16c2-5 8-5 8 0" stroke="#b39c86" stroke-width="3"/>
  </svg>`;
}

async function importResidentFlow() {
  if (Game.isFull()) { sfx('error'); toast(`これいじょう入居できません（${MAX_RESIDENTS}人まで）`, 'bad'); return; }
  const ta = h('textarea', { class: 'code', placeholder: 'ここに共有コードをはりつけ', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const data = await dialog({
    title: 'コードで住人を呼ぶ',
    body: h('div', null, h('p', { class: 'note' }, 'ほかの人が作った住人の「共有コード」をはりつけると、そっくりさんが入居します。'), ta),
    buttons: [
      { label: 'やめる', cls: 'paper', value: null },
      { label: '呼ぶ', cls: 'leaf', value: true, keep: true, sound: 'none', onclick: (close) => {
        try { close(residentFromCode(ta.value)); }
        catch (e) { sfx('error'); toast(codeErrorText(e, '住人'), 'bad'); }
        return false;
      } },
    ],
  });
  if (!data) return;
  if (!data.name) data.name = 'ななし';
  sfx('select');
  go('creator', { data });
}

registerScreen('roster', {
  cls: 'solid',
  mount(el) {
    Stage.setView(null);
    let alive = true;
    const list = Game.residents;
    const money = moneyChip();
    const top = h('div', { class: 'topbar' },
      h('div', { class: 'tbadge', html: icon('door', 24) }),
      h('div', { class: 'ttl' }, 'てのひら荘', h('small', null, `入居 ${list.length} / ${MAX_RESIDENTS}人`)),
      money,
      btn('', { cls: 'round paper', ic: 'gear', aria: 'せってい', onclick: () => go('settings', { from: 'roster' }) }));
    const grid = h('div', { class: 'roster-list' });
    if (!list.length) {
      grid.appendChild(h('div', { class: 'empty' }, h('div', { html: emptyArt() }), h('b', null, 'まだ だれも住んでいません'), h('p', null, 'さいしょの住人を作って、\n部屋に入れてあげましょう。')));
    }
    // residents with something to ask come first
    const order = list.map((r, i) => ({ r, i, q: r.life && r.life.req ? 0 : 1 })).sort((a, b) => a.q - b.q || a.i - b.i);
    const chips = [];
    order.forEach(({ r, i: no }, i) => {
      const canvas = h('canvas', { width: 192, height: 192 });
      const st = h('div', { class: 'st' }), badge = h('span', { class: 'rbadge' });
      const card = h('button', { class: 'rcard tap', type: 'button', style: { animationDelay: Math.min(i * 0.035, 0.5) + 's' }, dataset: { sfx: 'select' } },
        h('span', { class: 'rno' }, `${101 + no + Math.floor(no / 5) * 95}`), canvas, badge, h('div', { class: 'nm' }, r.name), st);
      card.addEventListener('click', () => go('room', { id: r.id }));
      grid.appendChild(card);
      const sync = () => {
        const s2 = statusOf(r), q = r.life && r.life.req;
        st.textContent = ''; st.appendChild(statusChip(r, Date.now(), true));
        badge.innerHTML = q && s2.where === 'home' ? icon(REQ_INFO[q.type].ic, 16) : '';
        badge.classList.toggle('on', !!(q && s2.where === 'home'));
        card.classList.toggle('asks', !!(q && s2.where === 'home'));
        canvas.classList.toggle('dim', s2.key === 'out' || s2.key === 'sleep');
      };
      sync(); chips.push(sync);
      Stage.queue(() => { if (canvas.isConnected) renderPortrait(r, 192, { view: 'card', target: canvas, expression: r.life && r.life.req ? 'neutral' : 'smile' }); });
    });
    if (!Game.isFull()) {
      const add = h('button', { class: 'rcard add tap', type: 'button', dataset: { sfx: 'select' } }, h('div', { class: 'plus', html: icon('plus', 28) }), h('span', null, 'あたらしい住人'));
      add.addEventListener('click', () => go('creator'));
      const call = h('button', { class: 'rcard add code tap', type: 'button', dataset: { sfx: 'tap' } }, h('div', { class: 'plus', html: icon('download', 26) }), h('span', null, 'コードで呼ぶ'));
      call.addEventListener('click', importResidentFlow);
      grid.append(add, call);
    }
    el.append(top, grid, navBar('roster'));
    rentCheck(el, money);
    const onTick = () => { if (alive) for (const f of chips) f(); };
    window.addEventListener('life:tick', onTick); window.addEventListener('life:requests', onTick);
    return { leave() { alive = false; window.removeEventListener('life:tick', onTick); window.removeEventListener('life:requests', onTick); } };
  },
});

// ------------------------------------------------------------------ profile
const GREETINGS = ['こんにちは！', 'やあ、かんりにんさん。', 'きょうもいい日ですね。', 'なにかごようですか？', 'ふふふ。', 'おなかすいたなあ。', 'ここ、すみやすいです。'];

// who this resident gets on with (closest three)
function relSection(r) {
  const rows = relRows(r, { limit: 3 }), total = Game.relationsOf(r.id).length;
  return h('div', { class: 'relsec' }, h('div', { class: 'k' }, 'なかよし関係', total > 3 ? h('i', null, `ほか ${total - 3}人`) : null),
    rows.length ? rows : h('p', { class: 'note' }, Game.residents.length < 2 ? 'ほかの住人が くると、ここに 友だちが ならびます。' : 'まだ だれとも 話していません。ひろばに さそってみよう。'),
    rows.length ? btn('なかよし図で 見る', { cls: 'small paper', ic: 'web', sound: 'select', onclick: () => go('relations', { id: r.id, from: 'profile' }) }) : null);
}

registerScreen('profile', {
  mount(el, params) {
    const r = Game.resident(params.id);
    if (!r) { setTimeout(() => go('roster', {}, { instant: true }), 0); return {}; }
    let alive = true;
    const ch = Studio.setCharacter(r);
    Stage.setView(Studio);
    Studio.focus(0.12, true); Studio.yaw = -0.2; Studio.pitch = 0.08;
    const type = classify(r.pers);
    const taste = tasteOf(r), rtaste = roomTasteOf(r);
    ch.setExpression(params.fresh ? 'joy' : type.ex);
    setTimeout(() => { if (alive) ch.play(params.fresh ? 'happy' : type.anim); }, 450);

    const top = h('div', { class: 'topbar' },
      btn('', { cls: 'round paper', ic: 'back', aria: 'へやへ', sound: 'back', onclick: () => go('room', { id: r.id }) }),
      h('div', { class: 'ttl' }, '住人カード'),
      btn('', { cls: 'round paper', ic: 'smile', aria: 'ひょうじょう', sound: 'toggle', onclick: () => {
        const names = Object.keys(EXPRESSIONS);
        exIdx = (exIdx + 1) % names.length;
        ch.setExpression(names[exIdx]);
        showSay(EXPRESSION_LABELS[names[exIdx]], 1100);
      } }));
    let exIdx = 0;
    const say = h('div', { class: 'say' });
    const gap = h('div', { class: 'gap' }, say);
    let sayT = 0;
    const showSay = (text, ms) => { say.textContent = text; say.classList.add('show'); clearTimeout(sayT); sayT = setTimeout(() => say.classList.remove('show'), ms); };
    const talk = (line) => {
      ch.play('talk', { hold: true });
      const res = speak(line, r.voice, { onMouth: (o) => ch.setMouth(o), onEnd: () => { if (alive) ch.play('idle'); } });
      showSay(line, Math.max(1500, (res.duration || 1) * 1000 + 700));
    };
    let gi = Math.floor(Math.random() * GREETINGS.length);
    const fact = (k, v, full) => h('div', { class: 'fact' + (full ? ' full' : '') }, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v));
    const panel = h('div', { class: 'panel', style: { maxHeight: '56%' } },
      h('div', { class: 'panel-body' },
        h('div', { class: 'pname' }, h('div', { class: 'n' }, r.name), h('div', { class: 'k' }, r.nick && r.nick !== r.name ? `あだな：${r.nick}` : 'あだな：なし'),
          h('div', { class: 'hearts', 'aria-label': `なかよし度 ${r.heart}` }, h('span', { html: icon('heart', 16) }), `なかよし ${r.heart}`)),
        h('div', { class: 'type-card' }, h('div', { class: 'badge', html: icon('star', 28) }), h('div', null, h('div', { class: 'tn' }, type.n), h('div', { class: 'td' }, type.d))),
        h('div', { class: 'facts' },
          fact('たんじょうび', `${r.bday[0]}月${r.bday[1]}日`), fact('くちぐせ', r.phrase || 'とくになし'),
          fact('すき', foodName(r.like)), fact('きらい', foodName(r.dislike)),
          h('div', { class: 'fact full' }, h('div', { class: 'k' }, 'すきな服の系統'), h('div', { class: 'v tags' }, ...taste.fav.map((s) => h('span', { class: 'tg' }, h('i', { style: { background: STYLE_BY_ID[s].c } }), STYLE_BY_ID[s].n)),
            h('span', { class: 'tg dim' }, `にがて：${STYLE_BY_ID[taste.hate].n}`))),
          h('div', { class: 'fact full' }, h('div', { class: 'k' }, 'すきな部屋のふんいき'), h('div', { class: 'v tags' }, ...rtaste.fav.map((m) => h('span', { class: 'tg' }, h('i', { style: { background: MOOD_BY_ID[m].c } }), MOOD_BY_ID[m].n)),
            h('span', { class: 'tg dim' }, `にがて：${MOOD_BY_ID[rtaste.hate].n}`)))),
        relSection(r),
        btn('きせかえ', { cls: 'wide mustard', ic: 'hanger', sound: 'select', onclick: () => go('dressup', { id: r.id, from: 'profile' }) }),
        btn('はなしかける', { cls: 'wide gapt', ic: 'bubble', sound: 'none', onclick: () => {
          const lines = [...(r.phrase ? [r.phrase + '。'] : []), ...GREETINGS];
          talk(lines[gi++ % lines.length]);
        } }),
        h('div', { class: 'actions' },
          btn('作り直す', { cls: 'paper small', ic: 'pencil', onclick: () => go('creator', { id: r.id }) }),
          btn('共有コード', { cls: 'paper small', ic: 'share', onclick: () => shareFlow(r) }),
          btn('おわかれ', { cls: 'paper small', ic: 'trash', onclick: async () => {
            if (!(await confirmDialog(`${r.name} とおわかれする？`, 'この住人は てのひら荘から出ていきます。\nもとにはもどせません。', { ok: 'おわかれする', cancel: 'やめる', danger: true }))) return;
            sfx('bye');
            ch.setExpression('sad'); ch.play('wave');
            Game.removeResident(r.id);
            toast(`${r.name} は旅立っていきました`);
            setTimeout(() => go('roster'), 900);
          } }),
          btn('ポーズ', { cls: 'paper small', ic: 'star', sound: 'pop', onclick: () => {
            const a = ['wave', 'happy', 'nod', 'shake', 'surprise', 'bow', 'dance', 'think'][Math.floor(Math.random() * 8)];
            ch.play(a);
          } }))));
    el.append(top, gap, panel);
    fitStudio(el, top, panel, true);
    const onResize = () => fitStudio(el, top, panel, false);
    window.addEventListener('resize', onResize);
    if (params.fresh) setTimeout(() => { if (alive) talk(r.phrase ? `${r.phrase}。よろしくね！` : 'よろしくおねがいします！'); }, 900);
    return { leave() { alive = false; clearTimeout(sayT); stopVoice(); window.removeEventListener('resize', onResize); } };
  },
});

async function shareFlow(r) {
  const code = residentToCode(r);
  const ta = h('textarea', { class: 'code', readonly: true });
  ta.value = code;
  ta.addEventListener('focus', () => ta.select());
  await dialog({
    title: `${r.name} の共有コード`,
    body: h('div', null, h('p', { class: 'note' }, 'このコードをわたすと、ほかの人の「てのひら荘」にも同じ住人を呼べます。'), ta),
    buttons: [
      { label: 'とじる', cls: 'paper', value: null },
      { label: 'コピー', cls: 'leaf', ic: 'copy', keep: true, sound: 'none', onclick: () => {
        copyText(code).then((ok) => { if (ok) { sfx('copy'); toast('コピーしました'); } else { sfx('error'); ta.focus(); ta.select(); toast('コピーできませんでした。長押しでコピーしてください', 'bad'); } });
        return false;
      } },
    ],
  });
}

// ------------------------------------------------------------------ settings
registerScreen('settings', {
  cls: 'solid',
  mount(el, params) {
    Stage.setView(null);
    const s = Game.state.settings;
    const applyAudio = () => { Audio.setVolumes(s); Game.save(); };
    const vol = (key, label, test) => {
      const input = h('input', { type: 'range', min: 0, max: 1, step: 0.01, 'aria-label': label });
      input.value = s[key];
      input.addEventListener('input', () => { s[key] = +input.value; applyAudio(); });
      input.addEventListener('change', () => test());
      return h('div', { class: 'setrow' }, h('div', { class: 'lab' }, label), input);
    };
    const muteBtn = btn(s.mute ? '消音中' : '音あり', { cls: 'small ' + (s.mute ? 'paper' : 'leaf'), ic: s.mute ? 'mute' : 'sound', sound: 'none', onclick: () => {
      s.mute = !s.mute; applyAudio();
      muteBtn.className = 'btn small ' + (s.mute ? 'paper' : 'leaf');
      muteBtn.innerHTML = icon(s.mute ? 'mute' : 'sound', 22) + `<span>${s.mute ? '消音中' : '音あり'}</span>`;
      if (!s.mute) setTimeout(() => sfx('select'), 60);
    } });
    // rhythm game: shift the notes for headphones that play late
    const beatVal = h('span', { class: 'val' }), beatIn = h('input', { type: 'range', min: -200, max: 200, step: 10, 'aria-label': 'リズムの タイミング' });
    const beatText = () => { beatVal.textContent = s.beat === 0 ? 'ふつう' : `${s.beat > 0 ? 'おそく' : 'はやく'} ${Math.abs(s.beat)}`; };
    beatIn.value = s.beat; beatText();
    beatIn.addEventListener('input', () => { s.beat = +beatIn.value; beatText(); Game.save(); });
    const beatRow = h('div', null, h('div', { class: 'setrow' }, h('div', { class: 'lab' }, 'リズム'), beatIn, beatVal), h('p', { class: 'note' }, 'ひろばステップで おとが おくれて きこえるとき（ワイヤレスの イヤホンなど）は「おそく」に。'));
    const qualRow = h('div', { class: 'segrow' });
    const drawQual = () => { qualRow.textContent = ''; for (const [id, label] of [['auto', 'じどう'], ['high', 'きれい'], ['light', 'かるい']]) { const b = h('button', { class: 'chip tap' + (s.quality === id ? ' on' : ''), type: 'button', dataset: { sfx: 'toggle' }, 'aria-pressed': s.quality === id ? 'true' : 'false' }, label); b.addEventListener('click', () => { s.quality = id; Stage.setQuality(id); Game.save(); drawQual(); }); qualRow.appendChild(b); } };
    drawQual();
    const gf = Game.state.flags;
    const guideBtn = btn(gf.g_done ? 'はじめてガイドは おわりました' : gf.g_off ? 'はじめてガイドを 出す' : 'はじめてガイドを 見る', { cls: 'paper wide', ic: 'flag', onclick: () => {
      if (gf.g_done) { toast('ガイドは ぜんぶ おわっています'); return; }
      if (gf.g_off) { delete gf.g_off; Game.save(); toast('ガイドを 出しました（しまの 画面に 出ます）'); guideBtn.querySelector('span:last-child').textContent = 'はじめてガイドを 見る'; return; }
      guideSheet();
    } });
    const backendNote = { idb: 'ブラウザのデータベースに保存しています。', ls: 'ブラウザの保存領域に保存しています。', mem: 'このブラウザでは保存できません。タブを閉じるとデータが消えるので、下の「書き出し」でコードを控えてください。' }[Save.backendId()];

    const exportBtn = btn('セーブデータを書き出す', { cls: 'paper wide', ic: 'share', onclick: async () => {
      const code = Game.exportCode();
      const ta = h('textarea', { class: 'code', readonly: true });
      ta.value = code;
      ta.addEventListener('focus', () => ta.select());
      await dialog({
        title: 'セーブコード',
        body: h('div', null, h('p', { class: 'note' }, `いまのデータまるごとのコードです（${code.length.toLocaleString()}文字）。メモ帳などに保存しておくと、機種変更や消去のあとでも読みこめます。`), ta),
        buttons: [{ label: 'とじる', cls: 'paper', value: null }, { label: 'コピー', cls: 'leaf', ic: 'copy', keep: true, sound: 'none', onclick: () => {
          copyText(code).then((ok) => { if (ok) { sfx('copy'); toast('コピーしました'); } else { sfx('error'); ta.focus(); ta.select(); toast('コピーできませんでした。長押しでコピーしてください', 'bad'); } });
          return false;
        } }],
      });
    } });
    const importBtn = btn('セーブデータを読みこむ', { cls: 'paper wide', ic: 'download', onclick: async () => {
      const ta = h('textarea', { class: 'code', placeholder: 'ここにセーブコードをはりつけ', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      const text = await dialog({
        title: 'セーブデータを読みこむ',
        body: h('div', null, h('p', { class: 'note warn' }, '読みこむと、いまのデータはすべて置きかわります。'), ta),
        buttons: [{ label: 'やめる', cls: 'paper', value: null }, { label: '読みこむ', cls: 'leaf', value: true, keep: true, sound: 'none', onclick: (close) => {
          try { Save.importCode(ta.value); close(ta.value); }
          catch (e) { sfx('error'); toast(codeErrorText(e, 'セーブ'), 'bad'); }
          return false;
        } }],
      });
      if (!text) return;
      try {
        await Game.importCode(text);
        Audio.setVolumes(Game.state.settings);
        sfx('success');
        await alertDialog('読みこみました', `住人 ${Game.residents.length}人 のデータになりました。`);
        go(Game.residents.length ? 'roster' : 'title');
      } catch (e) { sfx('error'); toast(codeErrorText(e, 'セーブ'), 'bad'); }
    } });
    const wipeBtn = btn('データをぜんぶ消す', { cls: 'danger wide', ic: 'trash', onclick: async () => {
      if (!(await confirmDialog('ほんとうに消す？', `住人 ${Game.residents.length}人 と、これまでの記録がすべて消えます。`, { ok: '消す', cancel: 'やめる', danger: true }))) return;
      if (!(await confirmDialog('さいごの確認', '消したデータは もとにもどせません。\nほんとうによろしいですか？', { ok: 'ぜんぶ消す', cancel: 'やっぱりやめる', danger: true }))) return;
      await Game.wipe();
      Audio.setVolumes(Game.state.settings);
      sfx('bye');
      toast('データを消しました');
      go('title');
    } });

    const top = h('div', { class: 'topbar' },
      btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: () => go(['roster', 'island'].includes(params.from) ? params.from : 'title') }),
      h('div', { class: 'ttl' }, 'せってい'), h('div', { style: { width: '46px' } }));
    const bodyEl = h('div', { class: 'panel-body', style: { padding: '6px 16px 30px' } },
      h('div', { class: 'sec' }, 'おと'),
      h('div', { class: 'card stack' },
        h('div', { class: 'setrow' }, h('div', { class: 'lab' }, 'サウンド'), muteBtn),
        vol('master', 'ぜんたい', () => sfx('select')),
        vol('bgm', 'おんがく', () => {}),
        vol('sfx', 'こうかおん', () => sfx('success')),
        vol('voice', 'こえ', () => speak('こんにちは！', { pitch: 0.55, speed: 0.5, tone: 0.4, lilt: 0.6 })),
        beatRow),
      h('div', { class: 'sec' }, 'がめん'),
      h('div', { class: 'card stack' },
        h('div', { class: 'setrow' }, h('div', { class: 'lab' }, 'がしつ'), qualRow),
        h('p', { class: 'note' }, '「じどう」は うごきが おもいとき、じどうで かるくします。')),
      h('div', { class: 'sec' }, 'ガイド'),
      h('div', { class: 'card stack' }, btn('あそびかたを 見る', { cls: 'paper wide', ic: 'book', onclick: () => go('help', { back: params.from }) }), guideBtn),
      h('div', { class: 'sec' }, 'セーブデータ'),
      h('div', { class: 'card stack' },
        h('div', { class: 'kv' }, h('span', null, '保存のしかた'), h('span', null, 'じどう')),
        h('p', { class: 'note' + (Save.backendId() === 'mem' ? ' warn' : '') }, backendNote),
        h('div', { class: 'kv' }, h('span', null, '住人'), h('span', null, `${Game.residents.length} / ${MAX_RESIDENTS}人`)),
        exportBtn, importBtn),
      h('div', { class: 'sec' }, 'データの消去'),
      h('div', { class: 'card stack' }, h('p', { class: 'note' }, 'さいしょからやり直したいときに使います。'), wipeBtn),
      h('div', { class: 'sec' }, 'このゲームについて'),
      h('div', { class: 'card stack' },
        h('div', { class: 'kv' }, h('span', null, 'てのひら荘'), h('span', null, `ver ${VERSION}`)),
        btn('クレジット・おんがくしつ', { cls: 'paper wide', ic: 'star', onclick: () => go('credits', { back: params.from }) })));
    el.append(top, bodyEl);
    bodyEl.style.flex = '1 1 auto';
    return {};
  },
});
