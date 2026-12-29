// Character creator: the face of the game.
import { h, btn, slider, swatches, toast, dialog, confirmDialog, confetti, $layer } from '../dom.js';
import { icon } from '../icons.js';
import { NAMES } from '../../data/names.js';
import { registerScreen, go } from '../router.js';
import { Stage } from '../../gfx/stage.js';
import { Studio, renderPortrait } from '../../gfx/studio.js';
import { paintPartThumb } from '../../gfx/character/face.js';
import { EXPRESSIONS, EXPRESSION_LABELS } from '../../gfx/character/character.js';
import { PART_TABLES, PART_LABELS } from '../../data/faceparts.js';
import { SKIN, HAIR, EYE, LIP, GLASSES } from '../../data/colors.js';
import { AXES, classify } from '../../data/personality.js';
import { FOODS, foodName } from '../../data/foods.js';
import { Game } from '../../core/state.js';
import { randomResident, cloneResident, daysIn, MAX_NAME, MAX_PHRASE } from '../../model/resident.js';
import { speak, stopVoice, VOICE_PRESETS, SAMPLE_LINES } from '../../audio/voice.js';
import { sfx } from '../../audio/sfx.js';
import { hashStr } from '../../core/rng.js';

const MAIN_TABS = [
  { id: 'face', n: 'かお', ic: 'face' },
  { id: 'body', n: 'からだ', ic: 'body' },
  { id: 'voice', n: 'こえ', ic: 'voice' },
  { id: 'pers', n: 'せいかく', ic: 'heart' },
  { id: 'prof', n: 'プロフ', ic: 'card' },
];

const T_LABELS = [
  { n: 'たかさ', lo: 'うえ', hi: 'した' },
  { n: 'あいだ', lo: 'せまく', hi: 'ひろく' },
  { n: 'おおきさ', lo: 'ちいさく', hi: 'おおきく' },
  { n: 'かくど', lo: 'たれ', hi: 'つり' },
  { n: 'かたち', lo: 'たてなが', hi: 'よこなが' },
];

// k: face key, col: colour slot, T: transform key, sl: which transform sliders apply, view: 3D thumbnail view, yaw: where the model turns
const FACE_TABS = [
  { k: 'shape', col: 'skin', view: 'front' },
  { k: 'front', col: 'hair', view: 'fringe' },
  { k: 'back', col: 'hair', view: 'hair', yaw: 2.5 },
  { k: 'brow', col: 'brow', T: 'browT', sl: [0, 1, 2, 3, 4] },
  { k: 'eye', col: 'eye', T: 'eyeT', sl: [0, 1, 2, 3, 4] },
  { k: 'nose', T: 'noseT', sl: [0, 2, 3, 4], view: 'nose', yaw: -0.7, angle: { lo: 'したむき', hi: 'うわむき' } },
  { k: 'mouth', col: 'lip', T: 'mouthT', sl: [0, 2, 3, 4], angle: { lo: '左あがり', hi: '右あがり' } },
  { k: 'ear', view: 'side', yaw: -0.75 },
  { k: 'mark' },
  { k: 'makeup' },
  { k: 'beard' },
  { k: 'glasses', col: 'glasses', view: 'front' },
];

const thumbCache = new Map();
function cacheGet(key) { const v = thumbCache.get(key); if (v) { thumbCache.delete(key); thumbCache.set(key, v); } return v; }
function cachePut(key, canvas) {
  thumbCache.set(key, canvas);
  if (thumbCache.size > 260) thumbCache.delete(thumbCache.keys().next().value);
}

registerScreen('creator', {
  mount(el, params) {
    const editing = params.id ? Game.resident(params.id) : null;
    let draft;
    if (editing) draft = cloneResident(editing);
    else if (params.data) draft = cloneResident(params.data);
    else { draft = randomResident(); draft.name = ''; draft.nick = ''; draft.phrase = ''; }
    let edited = false;   // hand-made changes (the dice asks before throwing them away)
    let dirty = !!params.data; // anything unsaved (going back asks first)
    let tab = 'face', faceTab = 0;
    let exprIndex = 0;
    let alive = true;

    // ---- layout
    const back = btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back' });
    const dice = btn('', { cls: 'round mustard', ic: 'dice', aria: 'おまかせ', sound: 'none' });
    const done = btn('できた', { cls: 'leaf small', ic: 'check', sound: 'none' });
    const top = h('div', { class: 'topbar' }, back, h('div', { class: 'ttl' }, editing ? '作り直し' : '住人づくり'), dice, done);
    const exBtn = btn('', { cls: 'round paper', ic: 'smile', aria: 'ひょうじょう', sound: 'toggle' });
    const exBubble = h('div', { class: 'exbubble' });
    const zoomBtn = btn('', { cls: 'round paper', ic: 'zoom', aria: 'ズーム', sound: 'toggle' });
    const hint = h('div', { class: 'hint' }, 'ドラッグでまわす・ピンチでズーム');
    const gap = h('div', { class: 'gap' }, h('div', { class: 'float left' }, exBtn), exBubble, h('div', { class: 'float right' }, zoomBtn), hint);
    const tabs = h('div', { class: 'tabs', role: 'tablist' });
    const chips = h('div', { class: 'chips' });
    const body = h('div', { class: 'panel-body' });
    const panel = h('div', { class: 'panel', style: { height: '54%' } }, tabs, chips, body);
    el.append(top, gap, panel);
    // first visit: one line of coaching under the buttons it talks about
    if (params.first && !editing) {
      const coach = h('div', { class: 'coach up' }, h('b', null, 'すきなように つくろう'), h('span', null, 'できたら 右上の「できた」。', h('br'), 'サイコロは ぜんぶ おまかせ。'));
      el.appendChild(coach);
      const bye = () => { coach.classList.add('bye'); setTimeout(() => coach.remove(), 300); panel.removeEventListener('pointerdown', bye, true); top.removeEventListener('pointerdown', bye, true); };
      panel.addEventListener('pointerdown', bye, true); top.addEventListener('pointerdown', bye, true);
      setTimeout(() => { if (coach.isConnected) bye(); }, 9000);
    }
    setTimeout(() => hint.classList.add('gone'), 4500);

    // ---- 3D
    const ch = Studio.setCharacter(draft);
    Stage.setView(Studio);
    const layout = () => {
      const fr = el.getBoundingClientRect();
      const a = top.getBoundingClientRect().bottom - fr.top, b = panel.getBoundingClientRect().top - fr.top;
      Studio.setRect(a / fr.height, b / fr.height, !layout.done);
      layout.done = true;
    };
    layout();
    window.addEventListener('resize', layout);
    Studio.focus(1, true);
    Studio.yaw = 0; Studio.pitch = 0.06;
    ch.play('wave');

    const touch = (hint2) => { edited = true; dirty = true; ch.apply(draft); if (hint2 === 'pon') ch.play('pon'); };

    // ---- tabs
    for (const t of MAIN_TABS) {
      const b = h('button', { class: 'tab tap', type: 'button', role: 'tab', dataset: { sfx: 'tab', id: t.id }, html: icon(t.ic, 22) }, h('span', null, t.n));
      b.addEventListener('click', () => setTab(t.id));
      tabs.appendChild(b);
    }
    function setTab(id) {
      tab = id;
      for (const b of tabs.children) b.classList.toggle('on', b.dataset.id === id);
      chips.style.display = id === 'face' ? '' : 'none';
      stopVoice();
      Stage.clearJobs();
      body.scrollTop = 0;
      if (id === 'face') { renderFaceChips(); renderFace(); }
      else if (id === 'body') { Studio.focus(0); Studio.face(0); renderBody(); }
      else if (id === 'voice') { Studio.focus(0.75); Studio.face(0); renderVoice(); }
      else if (id === 'pers') { Studio.focus(0.3); Studio.face(0); renderPers(); }
      else { Studio.focus(0.55); Studio.face(0); renderProf(); }
    }

    function renderFaceChips() {
      chips.replaceChildren();
      FACE_TABS.forEach((ft, i) => {
        const c = h('button', { class: 'chip tap' + (i === faceTab ? ' on' : ''), type: 'button', dataset: { sfx: 'tab' } }, PART_LABELS[ft.k]);
        c.addEventListener('click', () => {
          faceTab = i;
          for (const x of chips.children) x.classList.toggle('on', x === c);
          c.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
          Stage.clearJobs(); body.scrollTop = 0; renderFace();
        });
        chips.appendChild(c);
      });
    }

    // ---- face tab
    function colorSig(ft) {
      const c = draft.col;
      if (ft.view) return hashStr(JSON.stringify({ ...draft.face, [ft.k]: 0 }) + JSON.stringify(c));
      return hashStr([c.skin, c.hair, c.brow, c.eye, c.lip].join('|'));
    }
    function drawTile(ft, i, canvas, tile) {
      const key = `${ft.k}|${i}|${colorSig(ft)}`;
      const hit = cacheGet(key);
      const ctx = canvas.getContext('2d');
      if (hit) { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(hit, 0, 0); tile.classList.remove('wait'); return; }
      tile.classList.add('wait');
      Stage.queue(() => {
        if (!alive || !canvas.isConnected) return;
        if (ft.view) {
          const d = cloneResident(draft);
          d.face[ft.k] = i;
          if (ft.k === 'shape') { d.face.front = 0; d.face.back = 0; }
          if (ft.k === 'ear') { d.face.back = Math.min(d.face.back, 1); d.face.front = 0; }
          if (ft.k === 'nose' || ft.k === 'glasses') { d.face.back = Math.min(d.face.back, 2); }
          renderPortrait(d, canvas.width, { view: ft.view, target: canvas });
        } else {
          paintPartThumb(canvas, ft.k, i, draft.face, draft.col);
        }
        const copy = document.createElement('canvas');
        copy.width = canvas.width; copy.height = canvas.height;
        copy.getContext('2d').drawImage(canvas, 0, 0);
        cachePut(key, copy);
        tile.classList.remove('wait');
      });
    }

    function renderFace() {
      const ft = FACE_TABS[faceTab];
      const table = PART_TABLES[ft.k];
      Studio.focus(1);
      Studio.face(ft.yaw || 0);
      body.replaceChildren();
      const grid = h('div', { class: 'grid' });
      const tiles = [];
      table.forEach((row, i) => {
        const size = ft.view ? 128 : 96;
        const canvas = h('canvas', { width: size, height: size });
        const tile = h('button', { class: 'tile tap' + (draft.face[ft.k] === i ? ' on' : ''), type: 'button', 'aria-label': row.n, dataset: { sfx: 'select' } }, canvas, h('span', { class: 'nm' }, row.n));
        tile.addEventListener('click', () => {
          draft.face[ft.k] = i;
          for (const t of tiles) t.tile.classList.toggle('on', t.tile === tile);
          touch('pon');
        });
        tiles.push({ tile, canvas, i });
        grid.appendChild(tile);
        drawTile(ft, i, canvas, tile);
      });
      const redraw = () => { Stage.clearJobs(); for (const t of tiles) drawTile(ft, t.i, t.canvas, t.tile); };
      body.appendChild(h('div', { class: 'sec' }, `${PART_LABELS[ft.k]}のかたち`, h('span', { class: 'mini' }, `${table.length}しゅるい`)));
      body.appendChild(grid);

      if (ft.col) {
        const slot = ft.col;
        const palettes = { skin: SKIN, hair: HAIR, brow: HAIR, eye: EYE, lip: LIP, glasses: GLASSES };
        const names = { skin: 'はだのいろ', hair: 'かみのいろ', brow: 'まゆのいろ', eye: 'めのいろ', lip: 'リップのいろ', glasses: 'フレームのいろ' };
        body.appendChild(h('div', { class: 'sec' }, names[slot]));
        body.appendChild(swatches({
          colors: palettes[slot], value: draft.col[slot],
          free: slot !== 'skin',
          none: slot === 'brow' ? 'かみと同じ' : slot === 'lip' ? 'しぜん' : null,
          onpick: (c) => { draft.col[slot] = c; touch(); redraw(); },
        }));
      }
      if (ft.T) {
        const T = draft.face[ft.T];
        const sliders = [];
        const resetBtn = h('button', { class: 'mini tap', type: 'button', dataset: { sfx: 'toggle' } }, 'もとにもどす');
        resetBtn.addEventListener('click', () => { for (const s of sliders) { T[s.i] = 0; s.el.set(0); } touch(); });
        body.appendChild(h('div', { class: 'sec' }, 'こまかく調整', resetBtn));
        for (const i of ft.sl) {
          const lab = { ...T_LABELS[i], ...(i === 3 && ft.angle ? ft.angle : {}) };
          const s = slider({ label: lab.n, lo: lab.lo, hi: lab.hi, value: T[i], reset: 0, oninput: (v) => { T[i] = Math.round(v * 100) / 100; touch(); } });
          sliders.push({ i, el: s });
          body.appendChild(s);
        }
      }
    }

    // ---- body tab
    function renderBody() {
      body.replaceChildren(
        h('div', { class: 'sec' }, 'からだつき'),
        slider({ label: 'しんちょう', lo: 'ちいさい', hi: 'おおきい', min: 0, max: 1, value: draft.body.h, reset: 0.5, oninput: (v) => { draft.body.h = Math.round(v * 100) / 100; touch(); } }),
        slider({ label: 'たいけい', lo: 'ほっそり', hi: 'どっしり', min: 0, max: 1, value: draft.body.w, reset: 0.5, oninput: (v) => { draft.body.w = Math.round(v * 100) / 100; touch(); } }),
        h('p', { class: 'note' }, 'スライダーをダブルタップすると、まんなかにもどります。服は入居したあとに着せかえできます。'),
      );
    }

    // ---- voice tab
    function talk(line) {
      ch.play('talk', { hold: true });
      speak(line, draft.voice, {
        onMouth: (o) => ch.setMouth(o),
        onEnd: () => { if (alive) ch.play('idle'); },
      });
    }
    function renderVoice() {
      const lineEl = h('div', { class: 'type-card' }, h('div', { class: 'badge', html: icon('bubble', 28) }), h('div', null, h('div', { class: 'tn' }, 'こえのテスト'), h('div', { class: 'td' }, 'ボタンをおすと、しゃべります。')));
      let n = 0;
      const sliders = {};
      const playBtn = btn('しゃべらせる', { cls: 'wide', ic: 'play', sound: 'none', onclick: () => {
        const lines = [...(draft.phrase ? [draft.phrase + '。'] : []), ...SAMPLE_LINES];
        const line = lines[n++ % lines.length];
        lineEl.querySelector('.td').textContent = '「' + line + '」';
        talk(line);
      } });
      const presets = h('div', { class: 'chips', style: { padding: '2px 0 6px' } });
      for (const p of VOICE_PRESETS) {
        const c = h('button', { class: 'chip tap', type: 'button', dataset: { sfx: 'select' } }, p.n);
        c.addEventListener('click', () => {
          Object.assign(draft.voice, p.v);
          for (const k in sliders) sliders[k].set(draft.voice[k]);
          edited = true;
          talk(SAMPLE_LINES[0]);
        });
        presets.appendChild(c);
      }
      const mk = (k, label, lo, hi) => (sliders[k] = slider({ label, lo, hi, min: 0, max: 1, value: draft.voice[k], reset: 0.5,
        oninput: (v) => { draft.voice[k] = Math.round(v * 100) / 100; edited = true; },
        onchange: () => talk('あいうえお、こんにちは！') }));
      body.replaceChildren(lineEl, playBtn, h('div', { class: 'sec' }, 'かんたんえらび'), presets, h('div', { class: 'sec' }, 'こまかく調整'),
        mk('pitch', 'たかさ', 'ひくい', 'たかい'), mk('speed', 'はやさ', 'ゆっくり', 'はやくち'), mk('tone', 'こえしつ', 'まるい', 'ビリビリ'), mk('lilt', 'よくよう', 'たいら', 'うたうよう'));
    }

    // ---- personality tab
    function renderPers() {
      const card = h('div', { class: 'type-card' }, h('div', { class: 'badge', html: icon('star', 28) }), h('div', null, h('div', { class: 'tn' }), h('div', { class: 'td' })));
      let last = null;
      const show = (react) => {
        const t = classify(draft.pers);
        card.querySelector('.tn').textContent = t.n;
        card.querySelector('.td').textContent = t.d;
        if (react && t.id !== last) { ch.setExpression(t.ex); ch.play(t.anim); sfx('pop'); card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); }
        last = t.id;
      };
      body.replaceChildren(card, h('div', { class: 'sec' }, '5つのものさし'));
      AXES.forEach((a, i) => body.appendChild(slider({ label: a.n, lo: a.lo, hi: a.hi, value: draft.pers[i], reset: 0,
        oninput: (v) => { draft.pers[i] = Math.round(v * 100) / 100; edited = true; show(true); } })));
      body.appendChild(h('p', { class: 'note' }, 'せいかくで、口ぶり・行動・だれと気が合うかが変わります。'));
      show(false);
    }

    // ---- profile tab
    function pickFood(title, currentId) {
      return new Promise((resolve) => {
        const grid = h('div', { class: 'foodgrid' });
        dialog({
          title, bottom: true, body: grid, buttons: [{ label: 'とじる', cls: 'paper', value: null }],
          onOpen: (close) => {
            for (const f of FOODS) {
              const c = h('button', { class: 'chip tap' + (f.id === currentId ? ' on' : ''), type: 'button', dataset: { sfx: 'select' } }, f.n);
              c.addEventListener('click', () => { close(f.id); });
              grid.appendChild(c);
            }
          },
        }).then(resolve);
      });
    }
    let nameField = null;
    function renderProf() {
      const text = (key, label, max, ph, req) => {
        const inp = h('input', { type: 'text', maxlength: max, placeholder: ph, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done' });
        inp.value = draft[key];
        inp.addEventListener('input', () => { draft[key] = inp.value.slice(0, max); dirty = true; f.classList.remove('bad'); });
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); });
        const f = h('div', { class: 'field' }, h('label', null, label, req ? h('b', null, 'ひつよう') : null), inp);
        if (key === 'name') {          // no idea for a name? roll one
          const roll = h('button', { class: 'namedice tap', type: 'button', 'aria-label': 'なまえを おまかせ', dataset: { sfx: 'dice' }, html: icon('dice', 20) });
          roll.addEventListener('click', () => { let nm = draft.name; for (let i = 0; i < 8 && nm === draft.name; i++) nm = NAMES[Math.floor(Math.random() * NAMES.length)]; inp.value = draft.name = nm.slice(0, max); dirty = true; f.classList.remove('bad', 'ask'); });
          f.classList.add('withdice'); f.appendChild(roll);
        }
        return f;
      };
      nameField = text('name', 'なまえ', MAX_NAME, 'れい：はるか', true);
      const month = h('select', { 'aria-label': '月' }), day = h('select', { 'aria-label': '日' });
      for (let m = 1; m <= 12; m++) month.appendChild(h('option', { value: m }, m + '月'));
      const fillDays = () => {
        const n = daysIn(+month.value);
        day.replaceChildren();
        for (let d = 1; d <= n; d++) day.appendChild(h('option', { value: d }, d + '日'));
        day.value = Math.min(draft.bday[1], n);
        draft.bday[1] = +day.value;
      };
      month.value = draft.bday[0]; fillDays();
      month.addEventListener('change', () => { draft.bday[0] = +month.value; fillDays(); dirty = true; sfx('select'); });
      day.addEventListener('change', () => { draft.bday[1] = +day.value; dirty = true; sfx('select'); });
      const foodBtn = (key, title) => {
        const b = h('button', { class: 'pick tap', type: 'button' }, foodName(draft[key]));
        b.addEventListener('click', async () => {
          const id = await pickFood(title, draft[key]);
          if (id) { draft[key] = id; b.firstChild.textContent = foodName(id); dirty = true; }
        });
        return b;
      };
      body.replaceChildren(
        nameField,
        text('nick', 'あだな', MAX_NAME, 'れい：はるちゃん'),
        h('div', { class: 'field' }, h('label', null, 'たんじょうび'), h('div', { class: 'two' }, month, day)),
        text('phrase', 'くちぐせ', MAX_PHRASE, 'れい：なるほどですね'),
        h('div', { class: 'field' }, h('label', null, 'すきなたべもの'), foodBtn('like', 'すきなたべもの')),
        h('div', { class: 'field' }, h('label', null, 'きらいなたべもの'), foodBtn('dislike', 'きらいなたべもの')),
      );
    }

    // ---- buttons
    exBtn.addEventListener('click', () => {
      const names = Object.keys(EXPRESSIONS);
      exprIndex = (exprIndex + 1) % names.length;
      ch.setExpression(names[exprIndex]);
      exBubble.textContent = EXPRESSION_LABELS[names[exprIndex]];
      exBubble.classList.add('show');
      clearTimeout(exBtn._t);
      exBtn._t = setTimeout(() => exBubble.classList.remove('show'), 1300);
    });
    zoomBtn.addEventListener('click', () => { Studio.focus(Studio.zoomTarget > 0.5 ? 0 : 1); });

    dice.addEventListener('click', async () => {
      if (edited && !(await confirmDialog('おまかせで作る？', 'いまの見た目は、あたらしいものに入れかわります。', { ok: 'おまかせ！', cancel: 'やめる' }))) return;
      sfx('dice');
      const keep = { id: draft.id, name: draft.name, nick: draft.nick, phrase: draft.phrase, bday: draft.bday, like: draft.like, dislike: draft.dislike, created: draft.created };
      const r = randomResident();
      Object.assign(draft, r);
      draft.id = keep.id; draft.created = keep.created;
      if (keep.name) { draft.name = keep.name; draft.nick = keep.nick; draft.phrase = keep.phrase; draft.bday = keep.bday; draft.like = keep.like; draft.dislike = keep.dislike; }
      else { draft.name = ''; draft.nick = ''; draft.phrase = ''; }
      ch.setExpression('neutral'); exprIndex = 0;
      ch.apply(draft); ch.play('pon');
      edited = false; dirty = true;
      setTab(tab);
    });

    back.addEventListener('click', async () => {
      if ((edited || dirty) && !(await confirmDialog('つくるのをやめる？', editing ? 'ここまでの変更は、もとにもどります。' : 'つくりかけの住人は、いなくなります。', { ok: 'やめる', cancel: 'つづける', danger: true }))) return;
      go(editing ? 'profile' : (Game.residents.length ? 'roster' : 'title'), editing ? { id: editing.id } : {});
    });

    done.addEventListener('click', () => {
      draft.name = draft.name.trim();
      if (!draft.name) {
        // not a mistake, just the last step: bring the name field up
        sfx('pop');
        if (tab !== 'prof') setTab('prof');
        nameField.classList.remove('ask'); void nameField.offsetWidth; nameField.classList.add('ask');
        if (!matchMedia('(pointer: coarse)').matches) nameField.querySelector('input').focus({ preventScroll: true });
        toast('さいごに なまえを つけてあげよう（サイコロで おまかせも できます）');
        return;
      }
      if (!draft.nick.trim()) draft.nick = draft.name;
      let saved;
      if (editing) saved = Game.updateResident(editing.id, draft);
      else saved = Game.addResident(draft);
      if (!saved) { sfx('error'); toast('これいじょう入居できません（30人まで）', 'bad'); return; }
      stopVoice();
      sfx('fanfare');
      ch.setExpression('joy'); ch.play('happy', { hold: true });
      Studio.focus(0.15); Studio.face(0);
      const ov = h('div', { class: 'celebrate' });
      const ok = btn(editing ? 'OK' : 'よろしくね', { cls: 'big leaf', sound: 'select', onclick: () => { ov.remove(); if (editing) go('profile', { id: saved.id }); else go('room', { id: saved.id, fresh: true }); } });
      ov.append(h('div', { class: 'ribbon' }, h('small', null, editing ? 'イメージチェンジ' : 'てのひら荘へようこそ'), editing ? `${saved.name} が変身！` : `${saved.name} がやってきた！`), ok);
      $layer().appendChild(ov);
      confetti(ov, 44);
      // clear the stage: slide the editor away so the new resident has the whole screen
      panel.style.transition = 'transform .45s cubic-bezier(.6,0,.4,1)';
      panel.style.transform = 'translateY(110%)';
      top.style.transition = 'opacity .3s'; top.style.opacity = '0'; top.style.pointerEvents = 'none';
      gap.style.visibility = 'hidden';
      Studio.setRect(0.04, 0.76);
    });

    setTab('face');

    return {
      leave() {
        alive = false;
        window.removeEventListener('resize', layout);
        stopVoice();
        Stage.clearJobs();
      },
    };
  },
});
