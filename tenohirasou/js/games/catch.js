// おやつキャッチ: snacks fall from the sky; run left and right and catch them on your head.
// The partner's favourite is worth three, the thing they cannot stand (and stray socks) cost points.
import * as THREE from '../three.js';
import { h } from '../ui/dom.js';
import { Diorama } from '../gfx/diorama.js';
import { Stage } from '../gfx/stage.js';
import { Character } from '../gfx/character/character.js';
import { Prop, box, cyl, ball, mat } from '../gfx/props.js';
import { OUT, at, SEASON_GRASS, seasonIndex } from '../gfx/outdoor.js';
import { propMaterial } from '../gfx/studio.js';
import { buildFood } from '../gfx/foodmodels.js';
import { FOODS, FOOD_BY_ID } from '../data/foods.js';
import { foodReaction } from '../model/home.js';
import { foodThumb } from '../ui/thumbs.js';

const HALF = 1.85, TOP = 5.3, SCALE = 0.92;
function sock() {
  const P = new Prop(['#fbf6ea']);
  P.add(cyl(0.07, 0.2, [0, 0.07, 0], { seg: 10 }), '#8fa6c9', 0.004); P.add(cyl(0.075, 0.05, [0, 0.24, 0], { seg: 10 }), '#fbf6ea', 0.002);
  P.add(ball(0.08, [0.05, 0.06, 0], { sx: 1.7, sy: 0.85 }), '#8fa6c9', 0.004); P.add(ball(0.045, [0.15, 0.06, 0]), '#e0605a', 0);
  for (let i = 0; i < 2; i++) P.add(cyl(0.072, 0.02, [0, 0.12 + i * 0.06, 0], { seg: 10 }), '#fbf6ea', 0);
  return P.build();
}
export function create(ctx) {
  const dio = new Diorama({ fov: 26, pitch: 0.1, yawRange: [0, 0], shadowBox: 4 });
  const season = seasonIndex(), r = ctx.partner;
  let ch = null, x = 0, tx = 0, on = false, next = 0.5, combo = 0, react = 0, lastDir = 0, keys = 0;
  const kinds = [], live = [], pool = [];
  const ring = new THREE.TorusGeometry(0.4, 0.04, 6, 22), shade = new THREE.CircleGeometry(0.24, 14);
  const ringMat = { good: new THREE.MeshBasicMaterial({ color: 0xf6c64a }), bad: new THREE.MeshBasicMaterial({ color: 0x7c5fa8 }) };
  const shadeMat = new THREE.MeshBasicMaterial({ color: 0x3a3028, transparent: true, opacity: 0.22, depthWrite: false });
  const _v = new THREE.Vector3(), _ray = new THREE.Raycaster(), _p = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();

  const love = [], bad = [], plain = [];
  for (const f of FOODS) { const k = foodReaction(r, f.id); (k === 'love' ? love : k === 'hate' ? bad : k === 'meh' ? bad : plain).push(f.id); }
  const shuffled = plain.slice().sort((a, b) => ((a + r.id).length * 7 + a.charCodeAt(0) * 3 + a.charCodeAt(a.length - 1)) % 11 - ((b + r.id).length * 7 + b.charCodeAt(0) * 3 + b.charCodeAt(b.length - 1)) % 11);
  const favs = [r.like].filter((id) => FOOD_BY_ID[id]), hates = [r.dislike].filter((id) => FOOD_BY_ID[id]), normal = shuffled.filter((id) => !favs.includes(id) && !hates.includes(id)).slice(0, 5);

  const toStage = (v) => { const p = dio.project(v), a = ctx.el.getBoundingClientRect(), c = Stage.canvas.getBoundingClientRect(); return { x: p.x + c.left - a.left, y: p.y + c.top - a.top }; };
  const aim = (cx, cy) => {
    const c = Stage.canvas.getBoundingClientRect(); if (!c.width) return;
    _p.set(((cx - c.left) / c.width) * 2 - 1, -((cy - c.top) / c.height) * 2 + 1); _ray.setFromCamera(_p, dio.camera);
    if (_ray.ray.intersectPlane(plane, hit)) tx = Math.max(-HALF, Math.min(HALF, hit.x));
  };
  const onMove = (e) => { if (on) aim(e.clientX, e.clientY); };
  const onKey = (e) => { const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!d) return; keys = e.type === 'keydown' ? d : keys === d ? 0 : keys; };

  const spawn = (t) => {
    const p = Math.min(1, t / 34), q = ctx.rnd();
    const k = q < 0.14 ? kinds.find((z) => z.type === 'love') : q < 0.14 + 0.16 + p * 0.08 ? kinds.filter((z) => z.pts < 0)[Math.floor(ctx.rnd() * kinds.filter((z) => z.pts < 0).length)] : kinds.filter((z) => z.type === 'ok')[Math.floor(ctx.rnd() * kinds.filter((z) => z.type === 'ok').length)];
    if (!k) return;
    let o = pool.pop();
    if (!o) {
      o = { g: new THREE.Group(), m: new THREE.Mesh(k.geo, propMaterial()), ring: new THREE.Mesh(ring, ringMat.good), sh: new THREE.Mesh(shade, shadeMat) };
      o.m.castShadow = false; o.m.userData.keep = o.ring.userData.keep = o.sh.userData.keep = true;
      o.g.add(o.m, o.ring); o.sh.rotation.x = -Math.PI / 2; o.sh.position.y = 0.05; o.sh.renderOrder = 1;
      dio.pivot.add(o.g, o.sh);
    }
    o.k = k; o.m.geometry = k.geo; o.m.scale.setScalar(k.s); o.m.position.y = -k.cy * k.s;
    o.ring.visible = k.type !== 'ok'; o.ring.material = k.pts < 0 ? ringMat.bad : ringMat.good; o.ring.scale.setScalar(k.type === 'love' ? 1.15 : 1);
    o.x = (ctx.rnd() * 2 - 1) * HALF; o.y = TOP; o.v = 1.75 + p * 1.5 + ctx.rnd() * 0.5; o.spin = (ctx.rnd() - 0.5) * 3; o.a = ctx.rnd() * 6;
    o.g.visible = o.sh.visible = true; o.g.position.set(o.x, o.y, 0); o.sh.position.x = o.x; o.sh.position.z = 0;
    live.push(o);
  };
  const drop = (o) => { o.g.visible = o.sh.visible = false; pool.push(o); };
  const caught = (o) => {
    const k = o.k; _v.set(o.x, o.y + 0.2, 0); const pt = toStage(_v);
    if (k.pts > 0) {
      combo++; const pts = k.pts + Math.min(10, combo - 1);
      ctx.sfx(k.type === 'love' ? 'great' : 'catch'); ctx.add(pts, pt, k.type === 'love' ? `だいこうぶつ！ +${pts}` : null);
      ch.setExpression(k.type === 'love' ? 'joy' : 'yum'); if (k.type === 'love') ch.play('jump', { hold: true }); react = k.type === 'love' ? 0.7 : 0.35;
      ctx.note(combo >= 3 ? `${combo} れんぞく！` : '');
    } else {
      combo = 0; ctx.sfx(k.type === 'sock' ? 'bonk' : 'yuck'); ctx.add(k.pts, pt, k.type === 'sock' ? `くつした… ${k.pts}` : `にがて… ${k.pts}`);
      ch.setExpression('yuck'); ch.play('shake', { hold: true }); react = 0.75; ctx.note('');
    }
    drop(o);
  };
  return {
    intro() {
      const row = (label, ids, cls) => h('div', { class: 'clegend ' + cls }, h('small', null, label), ...ids.map((id) => foodThumb(id)));
      return h('div', { class: 'clegends' }, favs.length ? row('だいこうぶつ ×3', favs, 'good') : null, hates.length ? row('にがて', hates, 'bad') : null);
    },
    async prepare() {
      // the meadow
      const G = new Prop(['#ffffff']); G.season = season;
      G.add(box(6.4, 0.5, 2.6, [0, -0.5, 0], { n: 6, b: 0.14 }), '#e6d2a6', 0.008); G.add(box(6.0, 0.08, 2.3, [0, -0.04, 0], { n: 6, b: 0.03 }), SEASON_GRASS[season], 0.008);
      for (let i = 0; i < 9; i++) G.add(mat(0.1 + (i % 3) * 0.04, 'circle', 0.012, [((i * 37) % 54) / 10 - 2.7, 0.04, ((i * 23) % 14) / 10 - 0.2], [1.6, 1, 1]), i % 2 ? '#b4d98a' : '#9cc974', 0);
      const S = new Prop(['#ffffff']); S.season = season;
      at(S, (Q) => OUT.tree(Q, { h: 1.7, r: 0.8, c: 0 }), [-2.45, 0, -0.75], 0, 1.25); at(S, (Q) => OUT.tree(Q, { kind: 'pine', h: 1.6, r: 0.6 }), [2.55, 0, -0.8], 0, 1.2);
      at(S, (Q) => OUT.bush(Q, { r: 0.34 }), [1.3, 0, -0.85]); at(S, (Q) => OUT.bush(Q, { r: 0.28, flower: '#f6c9d2' }), [-1.1, 0, -0.9]); at(S, (Q) => OUT.flowers(Q, { n: 6, r: 0.4 }), [0.2, 0, -0.85]);
      for (let i = 0; i < 3; i++) at(S, (Q) => OUT.fence(Q, { n: 4 }), [-2.5 + i * 1.7, 0, -1.1]);
      for (const [cx, cy, s] of [[-1.7, 4.3, 0.5], [1.5, 4.8, 0.62], [0.1, 3.7, 0.36]]) { S.add(ball(s, [cx, cy, -2.2], { sx: 1.7, sy: 0.6, sz: 0.6 }), '#ffffff', 0.02); S.add(ball(s * 0.7, [cx + s * 0.9, cy - 0.06, -2.2], { sx: 1.5, sy: 0.6, sz: 0.6 }), '#ffffff', 0.02); }
      const gm = new THREE.Mesh(G.build(), propMaterial()); gm.receiveShadow = true; const sm = new THREE.Mesh(S.build(), propMaterial()); sm.castShadow = true; sm.receiveShadow = true;
      dio.pivot.add(gm, sm);
      dio.setPhase(2); dio.scene.background.set('#cfe9f2');
      dio.frame = { w: 4.9, h: 5.6, cy: 2.55, cz: 0 };
      await ctx.breath(); if (!ctx.alive()) return;
      // the falling things
      const add = (id, type, pts) => { const geo = id === 'sock' ? sock() : buildFood(id); geo.computeBoundingBox(); const b = geo.boundingBox, size = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z); kinds.push({ id, type, pts, geo, s: 0.6 / size, cy: (b.max.y + b.min.y) / 2 }); };
      for (const id of favs) add(id, 'love', 30);
      for (const id of normal) { add(id, 'ok', 10); await ctx.breath(); if (!ctx.alive()) return; }
      for (const id of hates) add(id, 'hate', -20);
      add('sock', 'sock', -15);
      // the catcher
      ch = new Character(r, { detail: 1, faceRes: 256 }); ch.group.scale.setScalar(SCALE); ch.play('idle'); dio.pivot.add(ch.group);
      const ro = () => { const a = ctx.el.getBoundingClientRect(), H = window.innerHeight || 1; dio.setRect(a.top / H, a.bottom / H); };
      ro(); dio.tickers.push(() => ro());
      dio.tickers.push((dt) => { if (ch) ch.update(dt); });
      ctx.setView(dio);
      window.addEventListener('pointermove', onMove); window.addEventListener('pointerdown', onMove);
      window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    },
    start() {
      on = true;
      const headY = ch.totalHeight * SCALE;
      ctx.frame((dt, t) => {
        if (keys) tx = Math.max(-HALF, Math.min(HALF, x + keys * 0.6));
        const d = tx - x, step = Math.sign(d) * Math.min(Math.abs(d), 6.5 * dt); x += step;
        const moving = Math.abs(d) > 0.05, dir = moving ? Math.sign(d) : 0;
        ch.group.position.x = x; ch.group.rotation.y += ((dir * 0.95) - ch.group.rotation.y) * Math.min(1, dt * 12);
        if (react > 0) { react -= dt; if (react <= 0) { ch.setExpression('neutral'); lastDir = 9; } }
        else if (dir !== lastDir) { lastDir = dir; ch.play(dir ? 'walk' : 'idle'); }
        if (t > next) { next = t + 0.82 - Math.min(1, t / 34) * 0.42 + ctx.rnd() * 0.2; spawn(t); }
        for (let i = live.length - 1; i >= 0; i--) {
          const o = live[i]; o.y -= o.v * dt; o.a += o.spin * dt;
          o.g.position.y = o.y; o.g.rotation.y = o.a; o.ring.rotation.x = Math.PI / 2 + Math.sin(o.a * 2) * 0.3;
          const k = Math.max(0.3, 1 - o.y / TOP); o.sh.scale.setScalar(0.5 + k * 0.9);
          if (o.y < headY + 0.18 && o.y > headY - 0.45 && Math.abs(o.x - x) < 0.44) { live.splice(i, 1); caught(o); continue; }
          if (o.y < 0.12) { live.splice(i, 1); if (o.k.pts > 0) { combo = 0; ctx.note(''); ctx.sfx('drop'); } drop(o); }
        }
      });
    },
    stop() { on = false; if (ch) { ch.play('idle'); ch.setExpression('smile'); } },
    dispose() {
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey);
      ctx.setView(null);
      if (ch) { dio.pivot.remove(ch.group); ch.dispose(); }
      for (const o of [...live, ...pool]) { dio.pivot.remove(o.g); dio.pivot.remove(o.sh); }
      for (const k of kinds) k.geo.dispose();
      ring.dispose(); shade.dispose(); ringMat.good.dispose(); ringMat.bad.dispose(); shadeMat.dispose();
      dio.dispose();
    },
    debug: () => ({ live: live.map((o) => ({ x: o.x, y: o.y, pts: o.k.pts })), x, set: (v) => { tx = v; }, kinds: kinds.map((k) => k.id + ':' + k.type) }),
  };
}
