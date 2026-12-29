// The island newspaper, the "who gets on with whom" chart, and the little plays (confession, apology, introduction).
import { h, btn, confetti } from '../dom.js';
import { icon } from '../icons.js';
import { registerScreen, go } from '../router.js';
import { Stage } from '../../gfx/stage.js';
import { PlaceView } from '../../gfx/islandscene.js';
import { Actor } from '../../gfx/diorama.js';
import { Game } from '../../core/state.js';
import { stopVoice } from '../../audio/voice.js';
import { sfx } from '../../audio/sfx.js';
import { dayPhase, PLACE_NAMES, TRIP_PLACES } from '../../model/life.js';
import { socialIndex, isLo } from '../../model/relations.js';
import { upcomingEvents, EVENTS, EVENT_BY_ID } from '../../data/events.js';
import { rewardDialog, headBubble, faceDot, floaty } from '../lifeui.js';
import { newsRow, relRows, runChat } from '../social.js';

// ------------------------------------------------------------------ news
const dayLabel = (t, now) => {
  const d = new Date(t), a = new Date(now); a.setHours(0, 0, 0, 0);
  const diff = Math.round((a - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  return diff <= 0 ? 'きょう' : diff === 1 ? 'きのう' : `${d.getMonth() + 1}月${d.getDate()}日`;
};
registerScreen('news', {
  cls: 'solid',
  mount(el, params) {
    Stage.setView(null);
    const now = new Date(), seenAt = Game.state.newsSeen;
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: () => go(params.from || 'island') }),
      h('div', { class: 'ttl' }, 'てのひら新聞', h('small', null, `${now.getMonth() + 1}月${now.getDate()}日号`)), h('div', { class: 'tbadge', html: icon('news', 24) }));
    const body = h('div', { class: 'newsbody' });
    // what is on, and what is coming
    const fest = Game.festToday(now);
    const stamps = Object.values(Game.state.stamps).reduce((a, b) => a + b, 0), kinds = Object.keys(Game.state.stamps).filter((k) => EVENT_BY_ID[k]).length;
    const cal = h('div', { class: 'calcard' });
    if (fest) {
      const e = fest.e, when = fest.active ? `${PLACE_NAMES[e.place]}で かいさい中` : now.getHours() < e.hours[0] ? `${e.hours[0]}時から ${PLACE_NAMES[e.place]}で` : 'きょうの ぶんは おわりました';
      cal.appendChild(h('div', { class: 'festtoday' + (fest.active ? ' on' : '') }, h('span', { class: 'fic', html: icon(e.ic, 26) }),
        h('div', { class: 'ft' }, h('small', null, 'きょうの イベント・' + when), h('b', null, e.n), h('p', null, e.d)),
        fest.active ? btn(fest.joined ? '見にいく' : 'さんか', { cls: 'small' + (fest.joined ? ' paper' : ''), sound: 'select', onclick: () => go('place', { kind: e.place }) }) : null));
    } else cal.appendChild(h('div', { class: 'festtoday quiet' }, h('span', { class: 'fic', html: icon('calendar', 24) }), h('div', { class: 'ft' }, h('small', null, 'きょうの イベント'), h('b', null, 'とくに なし'), h('p', null, 'なにもない日も、島では だいじな 一日です。'))));
    const coming = upcomingEvents(now, 3).map((u) => ({ t: u.date, n: u.e.n, ic: u.e.ic, in: u.in }));
    for (const r of Game.residents) {          // birthdays in the next 30 days
      for (let i = 1; i <= 30; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); if (r.bday[0] === d.getMonth() + 1 && r.bday[1] === d.getDate()) coming.push({ t: d, n: `${r.name} の たんじょうび`, ic: 'cake', in: i }); }
    }
    coming.sort((a, b) => a.in - b.in);
    if (coming.length) cal.appendChild(h('div', { class: 'upc' }, h('small', { class: 'cap' }, 'これからの よてい'), ...coming.slice(0, 4).map((u) => h('div', { class: 'uprow' }, h('span', { html: icon(u.ic, 15) }), h('b', null, u.n), h('i', null, u.in === 1 ? 'あした' : `あと${u.in}日`)))));
    cal.appendChild(h('div', { class: 'stampline' }, h('span', { html: icon('flag', 14) }), `イベントスタンプ ${stamps}こ（${kinds} / ${EVENTS.length}しゅるい）`));
    body.appendChild(cal);
    // the stories, newest first
    const list = Game.news.slice().reverse();
    if (!list.length) {
      body.appendChild(h('div', { class: 'empty' }, h('span', { class: 'bigic', html: icon('news', 54) }), h('b', null, 'まだ ニュースは ありません'),
        h('p', null, Game.residents.length < 2 ? '住人が 2人いじょうに なると、\nであいや ケンカが ニュースに なります。' : '住人たちが であったり ケンカしたり すると、\nここに のります。すこし まってみましょう。')));
    } else {
      let last = '';
      for (const it of list) {
        const lab = dayLabel(it.t, now.getTime());
        if (lab !== last) { body.appendChild(h('div', { class: 'newsday' }, lab)); last = lab; }
        body.appendChild(newsRow(it, it.t > seenAt));
      }
    }
    el.append(top, body);
    return { leave() { Game.readNews(); } };
  },
});

// ------------------------------------------------------------------ who gets on with whom
const LINE = { acq: '#c9b8a2', friend: '#7fae7a', best: '#e2a93b', lover: '#e56f8e', fight: '#d05a4a', crush: '#e58a9a' };
registerScreen('relations', {
  cls: 'solid',
  mount(el, params) {
    Stage.setView(null);
    const all = Game.residents, rels = Game.rels, idx = socialIndex(rels);
    let sel = all.find((r) => r.id === params.id) ? params.id : null;
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: () => (params.from === 'profile' && params.id ? go('profile', { id: params.id, from: 'room' }) : go(params.from || 'island')) }),
      h('div', { class: 'ttl' }, 'なかよし図', h('small', null, 'だれと だれが どんな なか？')), h('div', { class: 'tbadge', html: icon('web', 24) }));
    const body = h('div', { class: 'relbody' });
    el.append(top, body);
    if (all.length < 2) {
      body.appendChild(h('div', { class: 'empty' }, h('span', { class: 'bigic', html: icon('web', 54) }), h('b', null, 'まだ せんが ひけません'), h('p', null, '住人が 2人いじょうに なると、\nここに ふたりの なかが あらわれます。'),
        btn('住人を つくる', { cls: 'leaf', ic: 'plus', sound: 'select', onclick: () => go('creator') })));
      return {};
    }
    const map = h('div', { class: 'relmap' }), cv = h('canvas', { class: 'relcanvas' }), focus = h('div', { class: 'relfocus' });
    map.appendChild(cv);
    const legend = h('div', { class: 'rellegend' }, ...[['acq', 'しりあい'], ['friend', '友だち'], ['best', 'しんゆう'], ['lover', 'こいびと'], ['crush', 'かたおもい'], ['fight', 'ケンカ中']].map(([k, n]) => h('span', null, h('i', { class: k, style: { background: LINE[k] } }), n)));
    body.append(map, legend, focus);
    const n = all.length, size = n <= 6 ? 54 : n <= 10 ? 46 : n <= 16 ? 38 : n <= 22 ? 32 : 27;
    const faces = {}, pos = {};
    for (const r of all) {
      const b = h('button', { class: 'relface tap', type: 'button', dataset: { sfx: 'select' }, 'aria-label': r.name, style: { width: size + 'px', height: size + 'px' } }, faceDot(r, size));
      b.addEventListener('click', () => { sel = sel === r.id ? null : r.id; draw(); });
      map.appendChild(b); faces[r.id] = b;
    }
    const draw = () => {
      const W = map.clientWidth, H = map.clientHeight, R = Math.min(W, H) / 2 - size / 2 - 6, cx = W / 2, cy = H / 2;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr;
      const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = 'round';
      all.forEach((r, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
        pos[r.id] = { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R };
        const f = faces[r.id]; f.style.left = pos[r.id].x + 'px'; f.style.top = pos[r.id].y + 'px';
        f.classList.toggle('sel', sel === r.id);
        f.classList.toggle('dim', !!sel && sel !== r.id && !rels[isLo(sel, r.id) ? sel + '|' + r.id : r.id + '|' + sel]);
      });
      const keys = Object.keys(rels).sort((p, q) => rels[p].s - rels[q].s);
      for (const k of keys) {
        const [ia, ib] = k.split('|'), v = rels[k], p = pos[ia], q = pos[ib]; if (!p || !q) continue;
        const mine = !sel || ia === sel || ib === sel;
        if (!mine && n > 8) continue;
        const kind = v.f ? 'fight' : v.s === 3 ? 'lover' : ['acq', 'friend', 'best'][v.s];
        if (kind === 'acq' && !sel && n > 6) continue;                    // big islands: acquaintances only show for the chosen one
        x.globalAlpha = mine ? 1 : 0.18;
        x.strokeStyle = LINE[kind]; x.lineWidth = kind === 'acq' ? 1.5 : 2 + v.a / 34; x.setLineDash(kind === 'fight' ? [3, 7] : []);
        // a soft curve through a point pulled towards the middle
        const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, kx = mx + (cx - mx) * 0.22, ky = my + (cy - my) * 0.22;
        x.beginPath(); x.moveTo(p.x, p.y); x.quadraticCurveTo(kx, ky, q.x, q.y); x.stroke(); x.setLineDash([]);
        const tx = (p.x + 2 * kx + q.x) / 4, ty = (p.y + 2 * ky + q.y) / 4;
        if (kind === 'lover') heart(x, tx, ty, 7, LINE.lover);
        if (kind === 'fight') bolt(x, tx, ty, LINE.fight);
        // a crush is an arrow from the one who longs
        for (const [from, to, bit] of [[p, q, 1], [q, p, 2]]) if (v.c & bit && v.s < 3) {
          x.strokeStyle = LINE.crush; x.fillStyle = LINE.crush; x.lineWidth = 2; x.setLineDash([2, 5]);
          const ang = Math.atan2(to.y - from.y, to.x - from.x), off = 7;
          const sx = from.x - Math.sin(ang) * off, sy = from.y + Math.cos(ang) * off, ex = to.x - Math.sin(ang) * off - Math.cos(ang) * (size / 2 + 6), ey = to.y + Math.cos(ang) * off - Math.sin(ang) * (size / 2 + 6);
          x.beginPath(); x.moveTo(sx, sy); x.lineTo(ex, ey); x.stroke(); x.setLineDash([]);
          x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex - Math.cos(ang - 0.5) * 9, ey - Math.sin(ang - 0.5) * 9); x.lineTo(ex - Math.cos(ang + 0.5) * 9, ey - Math.sin(ang + 0.5) * 9); x.closePath(); x.fill();
          heart(x, (sx + ex) / 2, (sy + ey) / 2, 5, LINE.crush);
        }
      }
      x.globalAlpha = 1;
      focus.textContent = '';
      if (!Object.keys(rels).length) { focus.appendChild(h('div', { class: 'empty small' }, h('b', null, 'まだ だれも であっていません'), h('p', null, 'おなじ ばしょに いると、しぜんに 話しはじめます。\nひろばや こうえんに さそってみよう。'))); return; }
      if (!sel) { focus.appendChild(h('p', { class: 'note center' }, 'かおを タップすると、その人の なかよし関係が 見られます。')); return; }
      const r = Game.resident(sel), rows = relRows(r, { onPick: (o) => { sel = o.id; draw(); } });
      const lover = idx.lover[sel] && Game.resident(idx.lover[sel]);
      focus.appendChild(h('div', { class: 'relhead' }, faceDot(r, 44), h('div', null, h('b', null, r.name), h('small', null, lover ? `こいびと：${lover.name}` : rows.length ? `しりあい ${rows.length}人` : 'まだ だれとも 話していない')),
        btn('へやへ', { cls: 'small paper', sound: 'select', onclick: () => go('room', { id: r.id }) })));
      if (!rows.length) focus.appendChild(h('div', { class: 'empty small' }, h('p', null, 'まだ だれとも 話していません。')));
      else focus.append(...rows);
    };
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    requestAnimationFrame(draw);
    return { leave() { window.removeEventListener('resize', onResize); } };
  },
});
function heart(x, cx, cy, s, col) {
  x.save(); x.fillStyle = col; x.strokeStyle = '#fff'; x.lineWidth = 2; x.setLineDash([]);
  x.beginPath(); x.moveTo(cx, cy + s * 0.9); x.bezierCurveTo(cx - s * 1.7, cy - s * 0.3, cx - s * 0.7, cy - s * 1.4, cx, cy - s * 0.45); x.bezierCurveTo(cx + s * 0.7, cy - s * 1.4, cx + s * 1.7, cy - s * 0.3, cx, cy + s * 0.9); x.closePath();
  x.stroke(); x.fill(); x.restore();
}
function bolt(x, cx, cy, col) {
  x.save(); x.fillStyle = col; x.strokeStyle = '#fff'; x.lineWidth = 2; x.setLineDash([]); x.lineJoin = 'round';
  x.beginPath(); x.moveTo(cx + 2, cy - 9); x.lineTo(cx - 6, cy + 1); x.lineTo(cx - 1, cy + 1); x.lineTo(cx - 3, cy + 9); x.lineTo(cx + 6, cy - 2); x.lineTo(cx + 1, cy - 2); x.closePath();
  x.stroke(); x.fill(); x.restore();
}

// ------------------------------------------------------------------ the little plays
const SPOT = { park: [0, 1.0], cafe: [0, 2.25], plaza: [0, 1.5] };
const PLAY = {
  confess: { n: '告白', ok: ['告白 だいせいこう！', (a, b) => `${a} と ${b} は こいびとに なりました。`], ng: ['ざんねん…', (a) => `${a} は しょんぼり。でも、きもちは つたえられました。`], thanks: ['おうえん してくれて ありがとう！ しあわせです！', 'きいてくれて ありがとう。言えて よかった。'] },
  apology: { n: 'なかなおり さくせん', ok: ['なかなおり できた！', (a, b) => `${a} と ${b} は もとどおり。まえより なかよく なったかも。`], ng: ['まだ ゆるして もらえなかった…', () => 'じかんが かいけつ してくれるかも。べつの さくせんも ためせます。'], thanks: ['おかげで なかなおり できたよ。ありがとう！', 'いっしょに 考えてくれて ありがとう。また がんばる。'] },
  intro: { n: 'しょうかい', ok: ['いきとうごう！', (a, b) => `${a} と ${b} は 友だちに なりました。`], mid: ['いい かんじ', (a, b) => `${a} と ${b} は すこし なかよく なりました。`], ng: ['ちょっと きまずい…', () => 'あいしょうは ふたりしだい。こんどは べつの人も しょうかい できます。'], thanks: ['しょうかい してくれて ありがとう！', 'しょうかい ありがとう。つぎは もっと うまく 話すね。'] },
};
// params: { kind, id, other, place, script, result (true/false or 0..2), reward, final }
registerScreen('scene', {
  mount(el, p) {
    const A = Game.resident(p.id), B = Game.resident(p.other), def = PLAY[p.kind];
    if (!A || !B || !def || !Array.isArray(p.script)) { setTimeout(() => go(A ? 'room' : 'island', A ? { id: A.id } : {}, { instant: true }), 0); return {}; }
    let alive = true, chat = null, ended = false;
    const place = TRIP_PLACES.includes(p.place) ? p.place : 'park', S = SPOT[place];
    const dio = PlaceView.open(place, []);
    Stage.setView(dio);
    el.classList.toggle('night', dayPhase() === 0);
    PlaceView.onActor = null;
    dio.frame = { w: 5.8, h: 5.4, cy: 0.8, cz: S[1] - 1.0 };          // closer than the usual view: this is about the two of them
    const b = dio.addActor(new Actor(B, { detail: 1 })), a = dio.addActor(new Actor(A, { detail: 1 }));
    const sulk = p.kind === 'apology';
    b.place({ id: 'sb', x: S[0] + 0.62, z: S[1], yaw: sulk ? Math.PI / 2 : 0, anim: sulk ? 'idle' : 'peer', ex: sulk ? 'angry' : null, dur: [999, 999] });
    a.setPos(Math.max(-3.2, S[0] - 2.9), Math.min(2.4, S[1] + 0.9), Math.PI / 2);
    a.gait = p.kind === 'apology' ? 'trudge' : 'walk';
    a.go({ id: 'sa', x: S[0] - 0.62, z: S[1], yaw: Math.PI / 2, anim: 'idle', ex: p.kind === 'confess' ? 'shy' : null, dur: [999, 999], direct: true });
    const layer = h('div', { class: 'labels' });
    const bubs = { a: headBubble(layer), b: headBubble(layer) };
    dio.tickers.push(() => { bubs.a.place(); bubs.b.place(); });
    const skip = btn('スキップ', { cls: 'small paper', sound: 'tick', onclick: () => { if (!ended) { if (chat) chat.cancel(); else finish(); } } });
    const top = h('div', { class: 'topbar' }, h('div', { class: 'tbadge', html: icon(p.kind === 'confess' ? 'letter' : p.kind === 'apology' ? 'hand' : 'people', 24) }),
      h('div', { class: 'ttl' }, def.n, h('small', null, PLACE_NAMES[place])), skip);
    const gap = h('div', { class: 'gap' });
    const foot = h('div', { class: 'scenefoot' }, h('div', { class: 'duo' }, faceDot(A, 40), h('b', null, A.name), h('span', { class: 'arrow', html: icon(p.kind === 'confess' ? 'heart' : 'chat', 18) }), h('b', null, B.name), faceDot(B, 40)),
      h('p', { class: 'note center' }, 'そっと 見まもりましょう…'));
    el.append(top, gap, foot, layer);
    const fit = () => { const fr = el.getBoundingClientRect(); dio.setRect((top.getBoundingClientRect().bottom - fr.top) / fr.height, (foot.getBoundingClientRect().top - fr.top) / fr.height); };
    fit();
    window.addEventListener('resize', fit);
    const good = p.kind === 'intro' ? p.result >= 1 : !!p.result;
    const finish = () => {
      if (ended || !alive) return; ended = true;
      stopVoice(); bubs.a.hide(); bubs.b.hide(); skip.remove();
      const res = p.kind === 'intro' ? (p.result === 2 ? def.ok : p.result === 1 ? def.mid : def.ng) : good ? def.ok : def.ng;
      // the two of them show how it went
      a.yawTarget = good ? 0.25 : a.yawTarget; b.yawTarget = good ? -0.25 : b.yawTarget;
      a.hold = 0; b.hold = 0;
      a.char.play(good ? (p.kind === 'confess' ? 'jump' : 'happy') : 'mope', { hold: true }); a.char.setExpression(good ? 'joy' : 'sad');
      b.char.play(good ? (p.kind === 'confess' ? 'happy' : 'wave') : sulk ? 'idle' : 'bow', { hold: true }); b.char.setExpression(good ? (p.kind === 'confess' ? 'shy' : 'smile') : sulk ? 'angry' : 'sad');
      sfx(good ? 'fanfare' : 'back');
      if (good) { confetti(gap, p.kind === 'confess' ? 60 : 30); if (p.kind === 'confess') hearts(); }
      let text = res[1](A.name, B.name);
      if (p.kind === 'confess' && !good && p.final) text = `${A.name} は この こいに くぎりを つけるようです。`;
      foot.textContent = '';
      foot.appendChild(h('div', { class: 'scenecard ' + (good ? 'good' : 'bad') }, h('span', { class: 'ric', html: icon(good ? (p.kind === 'confess' ? 'heart' : 'smile') : 'zzz', 26) }),
        h('div', { class: 'rt' }, h('b', null, res[0]), h('small', null, text)),
        btn('つぎへ', { cls: 'small leaf', sound: 'select', onclick: async () => { if (p.reward) await rewardDialog(A, p.reward, { line: def.thanks[good ? 0 : 1], title: good ? 'おねがい かいけつ！' : 'おつかれさま' }); go('room', { id: A.id }); } })));
      fit();
    };
    let hz = 0;
    const hearts = () => { let k = 0; hz = setInterval(() => { if (!alive || k++ > 14) { clearInterval(hz); return; } floaty(layer, PlaceView.headPoint(k % 2 ? a : b), icon('heart', 22), 'heart'); }, 260); };
    const t0 = performance.now();
    const wait = setInterval(() => {
      if (!alive) return;
      if (a.state !== 'stay' && performance.now() - t0 < 9000) return;
      clearInterval(wait);
      if (ended) return;
      chat = runChat(p.script, { a, b, bubs, headPoint: (x) => PlaceView.headPoint(x), alive: () => alive, gather: false, pace: 1.12,
        onLine(i, L) {
          if (L.beat === 'say') sfx('heart');
          if (L.beat === 'wait') sfx('tick');
          if (L.beat === 'yes') { sfx('success'); if (sulk) b.yawTarget = -Math.PI / 2; }
          if (L.beat === 'no') sfx('back');
        },
        onEnd() { chat = null; setTimeout(finish, 350); } });
    }, 120);
    return { leave() { alive = false; clearInterval(wait); clearInterval(hz); if (chat) chat.cancel(); stopVoice(); bubs.a.dispose(); bubs.b.dispose(); window.removeEventListener('resize', fit); } };
  },
});
