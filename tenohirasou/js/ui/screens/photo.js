// しゃしんスタジオ: up to three residents, a pose and a face for each, a backdrop (plain, patterned,
// or one of the island's places at any time of day), then a framed picture to keep.
import * as THREE from '../../three.js';
import { h, btn, toast, slider } from '../dom.js';
import { icon } from '../icons.js';
import { registerScreen, go } from '../router.js';
import { Stage } from '../../gfx/stage.js';
import { Diorama, Actor } from '../../gfx/diorama.js';
import { buildPlace } from '../../gfx/islandscene.js';
import { seasonIndex } from '../../gfx/outdoor.js';
import { EXPRESSIONS, EXPRESSION_LABELS } from '../../gfx/character/character.js';
import { Game } from '../../core/state.js';
import { sfx } from '../../audio/sfx.js';
import { pickFrom } from '../../model/life.js';
import { THANKS } from '../../data/requests.js';
import { faceDot, rewardDialog } from '../lifeui.js';
import { pickResident } from '../social.js';
import { showPhoto } from './wardrobe.js';

import { PHOTO_POSES, PHOTO_COLORS, PHOTO_PATTERNS, PHOTO_PLACES, PHOTO_TIMES, PHOTO_DECOR, PHOTO_FRAMES } from '../../data/photo.js';

const FONT = '"Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Meiryo", sans-serif';
function patternTexture(kind, bg, fg) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, S, S); x.fillStyle = fg; x.strokeStyle = fg;
  const star = (cx, cy, r, n = 5) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n - Math.PI / 2, q = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); };
  const heart = (cx, cy, r) => { x.beginPath(); x.moveTo(cx, cy + r * 0.9); x.bezierCurveTo(cx - r * 1.5, cy - r * 0.1, cx - r * 0.7, cy - r * 1.1, cx, cy - r * 0.35); x.bezierCurveTo(cx + r * 0.7, cy - r * 1.1, cx + r * 1.5, cy - r * 0.1, cx, cy + r * 0.9); x.fill(); };
  if (kind === 'dots') for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(i * 64 + (j % 2 ? 32 : 0), j * 64, 15, 0, 6.3); x.fill(); }
  else if (kind === 'stripe') { x.globalAlpha = 0.75; for (let i = -8; i < 16; i++) { x.save(); x.translate(i * 64, 0); x.rotate(0.5); x.fillRect(0, -100, 26, S * 1.6); x.restore(); } }
  else if (kind === 'check') { x.globalAlpha = 0.55; for (let i = 0; i < 8; i++) { x.fillRect(i * 64, 0, 30, S); x.fillRect(0, i * 64, S, 30); } }
  else if (kind === 'stars') for (let i = 0; i < 46; i++) { x.globalAlpha = 0.5 + ((i * 37) % 50) / 100; star((i * 197) % S, (i * 113) % S, 5 + ((i * 7) % 12)); }
  else if (kind === 'hearts') for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { x.globalAlpha = 0.6; heart(i * 84 + (j % 2 ? 42 : 0), j * 84 + 20, 15); }
  else if (kind === 'rays') { x.globalAlpha = 0.5; for (let i = 0; i < 16; i += 2) { x.beginPath(); x.moveTo(S / 2, S * 0.62); x.arc(S / 2, S * 0.62, S, (i * Math.PI) / 8, ((i + 1) * Math.PI) / 8); x.closePath(); x.fill(); } }
  else if (kind === 'waves') { x.lineWidth = 12; x.globalAlpha = 0.8; for (let j = 0; j < 9; j++) { x.beginPath(); for (let i = 0; i <= S; i += 8) x.lineTo(i, j * 60 + 20 + Math.sin(i / 26 + j) * 12); x.stroke(); } }
  else { const cols = [fg, '#f2cd45', '#4fb3d9', '#7fae7a', '#e58a9a']; for (let i = 0; i < 90; i++) { x.fillStyle = cols[i % cols.length]; x.save(); x.translate((i * 211) % S, (i * 127) % S); x.rotate(i); x.fillRect(-9, -4, 18, 8); x.restore(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// the finished picture: the square shot inside one of five frames
export function composePhoto(shot, { names, style = 'polaroid' }) {
  const d = new Date(), date = `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`, who = names.join('・');
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const grain = (W, H, n = 900) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(120, 90, 60, ${0.015 + Math.random() * 0.03})`; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 3, 1 + Math.random() * 2); } };
  const picture = (px, py, s, r) => { x.save(); x.beginPath(); x.roundRect(px, py, s, s, r); x.clip(); x.drawImage(shot, px, py, s, s); x.restore(); };
  x.textBaseline = 'middle';
  if (style === 'plain') {
    c.width = c.height = 1000; x.drawImage(shot, 0, 0, 1000, 1000);
    x.font = `900 30px ${FONT}`; x.textAlign = 'right'; x.lineWidth = 7; x.strokeStyle = 'rgba(74,54,40,.55)'; x.fillStyle = '#fff8ee'; x.lineJoin = 'round';
    x.strokeText(`てのひら荘  ${date}`, 972, 960); x.fillText(`てのひら荘  ${date}`, 972, 960);
  } else if (style === 'news') {
    c.width = 1000; c.height = 1280; x.fillStyle = '#f3ead6'; x.fillRect(0, 0, 1000, 1280); grain(1000, 1280, 1400);
    x.fillStyle = '#3a2c22'; x.textAlign = 'center'; x.font = `900 86px ${FONT}`; x.fillText('てのひら新聞', 500, 92);
    x.fillRect(50, 150, 900, 6); x.fillRect(50, 162, 900, 2);
    x.font = `700 26px ${FONT}`; x.textAlign = 'left'; x.fillText(date + '　ごうがい', 54, 196); x.textAlign = 'right'; x.fillText('しまの できごと', 946, 196);
    x.filter = 'grayscale(.55) sepia(.3) contrast(1.05)'; picture(50, 226, 900, 0); x.filter = 'none';
    x.lineWidth = 4; x.strokeStyle = '#3a2c22'; x.strokeRect(50, 226, 900, 900);
    x.textAlign = 'center'; x.font = `900 58px ${FONT}`; x.fillText(names.length > 1 ? `${who}、ならんで パチリ` : `${who}、きめがおで パチリ`, 500, 1196, 900);
    x.font = `700 24px ${FONT}`; x.fillStyle = '#6b5444'; x.fillText('しゃしんスタジオにて。ほんにんは「わるくない」と はなしている。', 500, 1250, 900);
  } else if (style === 'film') {
    c.width = 1000; c.height = 1180; x.fillStyle = '#2f2622'; x.fillRect(0, 0, 1000, 1180);
    x.fillStyle = '#f3ead6'; for (let i = 0; i < 12; i++) { x.beginPath(); x.roundRect(40 + i * 80, 30, 44, 56, 10); x.fill(); x.beginPath(); x.roundRect(40 + i * 80, 1094, 44, 56, 10); x.fill(); }
    picture(60, 118, 880, 18);
    x.fillStyle = '#edbb3c'; x.font = `900 34px ${FONT}`; x.textAlign = 'left'; x.fillText(who, 66, 1046, 560); x.textAlign = 'right'; x.fillText(`てのひら荘 ${date}`, 934, 1046);
  } else if (style === 'stamp') {
    c.width = 1000; c.height = 1180; x.fillStyle = '#fbf4e6'; x.fillRect(0, 0, 1000, 1180); grain(1000, 1180);
    picture(50, 50, 900, 34); x.lineWidth = 6; x.strokeStyle = '#dccaae'; x.beginPath(); x.roundRect(50, 50, 900, 900, 34); x.stroke();
    x.fillStyle = '#4a3628'; x.textAlign = 'left'; x.font = `900 60px ${FONT}`; x.fillText(who, 64, 1040, 560);
    x.font = `700 30px ${FONT}`; x.fillStyle = '#8a7260'; x.fillText('きょうの きねんに', 66, 1112);
    x.save(); x.translate(800, 960); x.rotate(-0.22); x.globalAlpha = 0.86; x.strokeStyle = '#cf5a4c'; x.fillStyle = '#cf5a4c'; x.lineWidth = 9;
    x.beginPath(); x.arc(0, 0, 128, 0, 6.3); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 110, 0, 6.3); x.stroke();
    x.textAlign = 'center'; x.font = `900 44px ${FONT}`; x.fillText('てのひら荘', 0, -36); x.fillRect(-96, -4, 192, 4); x.font = `900 34px ${FONT}`; x.fillText(date, 0, 30); x.font = `900 24px ${FONT}`; x.fillText('きねん', 0, 74);
    x.restore();
  } else {
    c.width = 1000; c.height = 1180; x.fillStyle = '#fbf4e6'; x.fillRect(0, 0, 1000, 1180); grain(1000, 1180);
    picture(50, 50, 900, 34); x.lineWidth = 6; x.strokeStyle = '#dccaae'; x.beginPath(); x.roundRect(50, 50, 900, 900, 34); x.stroke();
    x.fillStyle = '#4a3628'; x.textAlign = 'left'; x.font = `900 64px ${FONT}`; x.fillText(who, 64, 1040, 600);
    x.font = `700 30px ${FONT}`; x.fillStyle = '#8a7260'; x.fillText(date, 66, 1112);
    x.textAlign = 'right'; x.fillStyle = '#b9562f'; x.font = `900 38px ${FONT}`; x.fillText('てのひら荘', 936, 1104);
  }
  return c;
}

const SPOT = { park: [-0.2, 0.9], cafe: [0.3, 2.1], plaza: [0.3, 1.45] }, GAP = 1.06;
registerScreen('photo', {
  cls: 'photoscr',
  mount(el, params) {
    const first = Game.resident(params.id) || Game.residents[0];
    if (!first) { setTimeout(() => go('games', {}, { instant: true }), 0); return {}; }
    let alive = true, tab = 'pose', sel = 0, zoom = 1, frameStyle = 'polaroid', busy = false;
    const bg = { mode: 'color', color: 0, pattern: 0, place: 'park', time: 2, decor: null };
    const cast = [{ r: first, pose: 'wave', ex: 'smile', actor: null }];
    const dio = new Diorama({ fov: 26, pitch: 0.16, yawRange: [-0.75, 0.75], shadowBox: 5 });
    const textures = {}, map = { rx: 1, ry: 1, ox: 0, oy: 0 };
    let floor = null;
    // a pattern is drawn square inside the finder (the screen is tall, the picture is not)
    const mapPattern = (square = false) => { const t = dio.scene.background; if (!t || !t.isTexture) return; if (square) { t.repeat.set(1, 1); t.offset.set(0, 0); } else { t.repeat.set(map.rx, map.ry); t.offset.set(map.ox, map.oy); } };
    const back = () => go(['room', 'profile', 'dressup'].includes(params.from) ? params.from : 'games', { id: first.id });

    // ---- the 3D set
    const frameFor = () => {
      const n = cast.length, tall = Math.max(...cast.map((c) => (c.actor ? c.actor.char.totalHeight * c.actor.scale : 1.5)));
      const side = Math.max(tall + 0.5, n * GAP + 0.75) / zoom, s = bg.mode === 'place' ? SPOT[bg.place] : [0, 0];
      dio.frame = { w: side, h: side, cy: Math.min(tall * 0.52, side * 0.5 - 0.06) + (zoom > 1 ? (zoom - 1) * tall * 0.3 : 0), cz: s[1] };
      dio.pivot.position.set(-s[0], 0, 0);
    };
    const arrange = () => {
      const n = cast.length, s = bg.mode === 'place' ? SPOT[bg.place] : [0, 0];
      cast.forEach((c, i) => {
        const off = (i - (n - 1) / 2) * GAP, order = n === 3 ? [1, 0, 2][i] : i, x = s[0] + (n === 3 ? (order - 1) * GAP : off);
        c.actor.place({ x, z: s[1] + (n === 3 && order !== 1 ? -0.12 : 0), yaw: n > 1 ? -Math.sign(x - s[0]) * 0.16 : 0, anim: c.pose, ex: c.ex });
        c.actor.baseEx = c.ex;
      });
      frameFor();
    };
    const buildSet = () => {
      const keep = cast.map((c) => c.actor);
      for (const a of keep) if (a) { const i = dio.actors.indexOf(a); if (i >= 0) dio.actors.splice(i, 1); dio.pivot.remove(a.root); }
      dio.clear(); floor = null;
      dio.scene.background = new THREE.Color('#efe3cf');       // setPhase paints a colour, so never leave a texture here
      if (bg.mode === 'place') {
        dio.setPhase(bg.time);
        // a photographer's lamp: night scenes keep their mood but faces stay readable
        if (bg.time === 0) { dio.lights.hemi.intensity *= 2.1; dio.lights.key.intensity *= 1.8; dio.lights.key.color.set('#e6dcff'); dio.lights.rim.intensity += 0.6; }
        else if (bg.time === 3) dio.lights.hemi.intensity *= 1.15;
        dio.scene.background = new THREE.Color(['#3f4266', '', '#cfe6ee', '#f2cfa6'][bg.time]);
        buildPlace(dio, bg.place, bg.time, seasonIndex(), bg.decor);
        dio.yawRange = [-0.6, 0.6];
      } else {
        dio.setPhase(2);
        const dark = bg.mode === 'color' && bg.color === 7;
        if (bg.mode === 'color') dio.scene.background = new THREE.Color(PHOTO_COLORS[bg.color][0]);
        else { const p = PHOTO_PATTERNS[bg.pattern]; dio.scene.background = textures[p[0]] || (textures[p[0]] = patternTexture(p[0], p[2], p[3])); }
        // a soft round floor to stand on and catch the shadows
        floor = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), new THREE.ShadowMaterial({ opacity: dark ? 0.35 : 0.16 }));
        floor.userData.ownMat = true; floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; dio.pivot.add(floor);
        dio.yawRange = [-1.1, 1.1];
      }
      for (const c of cast) { if (!c.actor) c.actor = new Actor(c.r, { detail: 1, faceRes: 320, scale: 0.9 }); dio.addActor(c.actor); }
      mapPattern();
      arrange();
    };

    // ---- layout
    const top = h('div', { class: 'topbar' }, btn('', { cls: 'round paper', ic: 'back', aria: 'もどる', sound: 'back', onclick: back }), h('div', { class: 'ttl' }, 'しゃしんスタジオ', h('small', null, 'ドラッグで まわす・ピンチで ズーム')),
      btn('', { cls: 'round paper', ic: 'reset', aria: 'カメラを もどす', sound: 'toggle', onclick: () => { dio.yawTarget = 0; zoom = 1; zs.querySelector('input').value = 1; frameFor(); } }));
    const finder = h('div', { class: 'finder' }, h('i'), h('i'), h('i'), h('i'));
    const gap = h('div', { class: 'gap' }, finder);
    const flash = h('div', { class: 'flash' });
    const castRow = h('div', { class: 'whorow pcast' });
    const tabs = h('div', { class: 'tabs ptabs' });
    const body = h('div', { class: 'panel-body pbody' });
    const zs = slider({ min: 0.7, max: 2.4, step: 0.01, value: 1, reset: 1, label: 'ズーム', oninput: (v) => { zoom = v; frameFor(); } });
    const shutter = h('button', { class: 'shutter tap', type: 'button', 'aria-label': 'シャッター', dataset: { sfx: 'none' } }, h('i'));
    const panel = h('div', { class: 'panel pstudio' }, castRow, tabs, body, h('div', { class: 'pfoot' }, h('div', { class: 'pzoom' }, h('span', { html: icon('zoom', 18) }), zs), shutter));
    el.append(top, gap, panel, flash);

    const fit = () => {
      const fr = el.getBoundingClientRect(), g = gap.getBoundingClientRect(), side = Math.max(120, Math.min(g.width - 16, g.height - 10));
      const t = g.top + (g.height - side) / 2;
      finder.style.width = finder.style.height = side + 'px'; finder.style.top = t - g.top + 'px';
      dio.setRect((t - fr.top) / fr.height, (t + side - fr.top) / fr.height);
      const W = fr.width, H = fr.height, left = (W - side) / 2, bottom = H - (t - fr.top) - side;
      map.rx = W / side; map.ry = H / side; map.ox = -left / side; map.oy = -bottom / side; mapPattern();
    };
    const drawCast = () => {
      castRow.textContent = '';
      cast.forEach((c, i) => {
        const b = h('button', { class: 'whochip tap' + (i === sel ? ' fav' : ''), type: 'button', dataset: { sfx: 'select' }, 'aria-pressed': i === sel ? 'true' : 'false' }, faceDot(c.r, 34), h('span', null, c.r.name),
          cast.length > 1 ? h('i', { class: 'x', html: icon('close', 12), role: 'button', 'aria-label': `${c.r.name} を はずす` }) : null);
        b.addEventListener('click', (e) => {
          if (e.target.closest('.x')) { dio.removeActor(c.actor); cast.splice(i, 1); sel = Math.min(sel, cast.length - 1); sfx('back'); arrange(); drawCast(); drawBody(); return; }
          sel = i; drawCast(); drawBody(); c.actor.react('jump', null, 0.5);
        });
        castRow.appendChild(b);
      });
      if (cast.length < 3 && Game.residents.length > cast.length) {
        const add = h('button', { class: 'whochip add tap', type: 'button', dataset: { sfx: 'select' } }, h('span', { class: 'plus', html: icon('plus', 16) }), h('span', null, 'いっしょに'));
        add.addEventListener('click', async () => {
          const id = await pickResident('だれと とる？', Game.residents.filter((r) => !cast.some((c) => c.r === r)), { note: '3人まで ならべます' });
          const r = id && Game.resident(id); if (!alive || !r || cast.length >= 3) return;
          const c = { r, pose: 'wave', ex: 'smile', actor: new Actor(r, { detail: 1, faceRes: 320, scale: 0.9 }) };
          cast.push(c); dio.addActor(c.actor); sel = cast.length - 1; arrange(); drawCast(); drawBody(); sfx('pop');
        });
        castRow.appendChild(add);
      }
    };
    const TABS = [['pose', 'ポーズ', 'star'], ['face', 'かお', 'smile'], ['bg', 'はいけい', 'island'], ['frame', 'わく', 'card']];
    const drawTabs = () => {
      tabs.textContent = '';
      for (const [id, label, ic] of TABS) {
        const b = h('button', { class: 'tab tap' + (tab === id ? ' on' : ''), type: 'button', dataset: { sfx: 'tab' }, 'aria-selected': tab === id ? 'true' : 'false' }, h('span', { html: icon(ic, 22) }), label);
        b.addEventListener('click', () => { tab = id; drawTabs(); drawBody(); });
        tabs.appendChild(b);
      }
    };
    const chip = (label, on, fn, cls = '') => { const b = h('button', { class: 'chip tap ' + cls + (on ? ' on' : ''), type: 'button', dataset: { sfx: 'tick' } }, label); b.addEventListener('click', fn); return b; };
    const drawBody = () => {
      body.textContent = ''; body.scrollTop = 0;
      const c = cast[sel];
      if (tab === 'pose') {
        body.appendChild(h('div', { class: 'pgridc' }, ...PHOTO_POSES.map(([id, label]) => chip(label, c.pose === id, () => { c.pose = id; c.actor.spot.anim = id; c.actor.hold = 0; c.actor.char.play(id, { hold: true }); drawBody(); }))));
      } else if (tab === 'face') {
        body.appendChild(h('div', { class: 'pgridc' }, ...Object.keys(EXPRESSIONS).map((id) => chip(EXPRESSION_LABELS[id] || id, c.ex === id, () => { c.ex = id; c.actor.spot.ex = id; c.actor.baseEx = id; c.actor.char.setExpression(id); drawBody(); }))));
      } else if (tab === 'bg') {
        const sw = (col, on, fn, label, img) => { const b = h('button', { class: 'sw tap' + (on ? ' on' : ''), type: 'button', style: img ? { backgroundImage: `url(${img})`, backgroundSize: '150%' } : { background: col }, 'aria-label': label, title: label, dataset: { sfx: 'tick' } }); b.addEventListener('click', fn); return b; };
        const set = (patch) => { Object.assign(bg, patch); buildSet(); drawBody(); };
        body.append(
          h('small', { class: 'plabel' }, 'むじ'),
          h('div', { class: 'pswrow' }, ...PHOTO_COLORS.map(([col, n], i) => sw(col, bg.mode === 'color' && bg.color === i, () => set({ mode: 'color', color: i }), n))),
          h('small', { class: 'plabel' }, 'もよう'),
          h('div', { class: 'pswrow' }, ...PHOTO_PATTERNS.map(([k, n, a, b2], i) => { const t = textures[k] || (textures[k] = patternTexture(k, a, b2)); return sw(a, bg.mode === 'pattern' && bg.pattern === i, () => set({ mode: 'pattern', pattern: i }), n, t.image.toDataURL('image/png')); })),
          h('small', { class: 'plabel' }, 'しまの ばしょ'),
          h('div', { class: 'pgridc three' }, ...PHOTO_PLACES.map(([k, n]) => chip(n, bg.mode === 'place' && bg.place === k, () => set({ mode: 'place', place: k })))));
        if (bg.mode === 'place') body.append(
          h('div', { class: 'pgridc three' }, ...PHOTO_TIMES.map(([k, n]) => chip(n, bg.time === k, () => set({ time: k }), 'soft'))),
          h('div', { class: 'pgridc four' }, ...PHOTO_DECOR.map(([k, n]) => chip(n, bg.decor === k, () => set({ decor: k }), 'soft'))));
      } else {
        body.appendChild(h('div', { class: 'pframes' }, ...PHOTO_FRAMES.map(([id, label]) => {
          const b = h('button', { class: 'pframe tap' + (frameStyle === id ? ' on' : ''), type: 'button', dataset: { sfx: 'tick' } }, h('span', { class: 'fr ' + id }, h('i')), label);
          b.addEventListener('click', () => { frameStyle = id; drawBody(); });
          return b;
        })));
      }
    };

    // ---- pinch and wheel zoom on the picture itself
    const pts = new Map(); let pinch = 0;
    const setZoom = (v) => { zoom = Math.max(0.7, Math.min(2.4, v)); zs.querySelector('input').value = zoom; frameFor(); };
    const pd = (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; };
    const pm = (e) => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) setZoom(zoom * (d / pinch)); pinch = d; dio.yawTarget = dio.yaw; }
    };
    const pu = (e) => { pts.delete(e.pointerId); pinch = 0; };
    const wheel = (e) => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.08 : 0.93)); };
    const cvs = Stage.canvas;
    cvs.addEventListener('pointerdown', pd); cvs.addEventListener('pointermove', pm); cvs.addEventListener('pointerup', pu); cvs.addEventListener('pointercancel', pu); cvs.addEventListener('wheel', wheel, { passive: false });

    shutter.addEventListener('click', () => {
      if (busy) return; busy = true;
      sfx('shutter'); flash.classList.remove('go'); flash.getBoundingClientRect(); flash.classList.add('go');
      // the same square the finder shows, rendered on its own
      const w = dio.w, hh = dio.h, rect = dio.rect;
      dio.w = dio.h = 1; dio.rect = { top: 0, bottom: 1 }; dio._place(); mapPattern(true);
      let shot = null;
      try { shot = Stage.snapshot(dio.scene, dio.camera, 900, document.createElement('canvas'), { ss: 2, shadows: true }); } catch (e) { console.error(e); }
      dio.w = w; dio.h = hh; dio.rect = rect; dio._place(); mapPattern();
      if (!shot) { toast('写真を作れませんでした', 'bad'); busy = false; return; }
      Game.state.stats.photos++;
      const rewards = cast.map((c) => [c.r, Game.photoRequest(c.r.id)]).filter((x) => x[1]);
      Game.save();
      for (const c of cast) c.actor.char.play(c.pose, { hold: true });
      setTimeout(async () => {
        if (!alive) return;
        await showPhoto(composePhoto(shot, { names: cast.map((c) => c.r.name), style: frameStyle }), cast[0].r);
        for (const [r, rw] of rewards) { if (!alive) break; await rewardDialog(r, rw, { line: pickFrom(THANKS, r, r.life.done) }); }
        busy = false;
      }, 260);
    });

    buildSet(); drawCast(); drawTabs(); drawBody(); fit();
    Stage.setView(dio);
    const onResize = () => fit();
    window.addEventListener('resize', onResize);
    const t = setTimeout(fit, 60);
    window.__photo = { dio, cast, bg, set: (patch) => { Object.assign(bg, patch); buildSet(); drawBody(); }, shoot: () => shutter.click(), frame: (id) => { frameStyle = id; } };
    return { leave() {
      alive = false; clearTimeout(t); window.removeEventListener('resize', onResize);
      cvs.removeEventListener('pointerdown', pd); cvs.removeEventListener('pointermove', pm); cvs.removeEventListener('pointerup', pu); cvs.removeEventListener('pointercancel', pu); cvs.removeEventListener('wheel', wheel);
      Stage.setView(null); dio.scene.background = new THREE.Color('#efe3cf'); dio.dispose();
      for (const k in textures) textures[k].dispose();
      window.__photo = null;
    } };
  },
});
