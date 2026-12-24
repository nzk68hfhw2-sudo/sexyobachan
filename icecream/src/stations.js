// Work stations: every step of making an ice cream is a finger gesture handled here
import * as THREE from 'three';
import { G, rig, input, setRay, ray, toScreen, panOf, panOfWorld, std, mesh } from './core.js';
import { shop, CT, setTubPage } from './shop.js';
import { Stack, Scoop, Swirl, SR, SW } from './ice.js';
import { S, hooks, has, hasMachine, owned, saveSoon } from './state.js';
import { ui } from './ui.js';
import { sfx } from './audio.js';
import { byId, mixinById, MAX_MIXINS } from './data.js';
import { buildTopping, buildTool, buildMixinJar, buildRibbonBottle, buildMixin, buildSprinkle } from './toppings3d.js';
import { FS, mkCanvas, canvasTex, paintBase, paintMixins, paintRibbonStroke, smudge, blendLevel, iceNormal } from './tex.js';
import { tween, after, ease, clamp, lerp, rand, TAU, mixHex, rgbCss, RNG, damp, pick } from './util.js';
import { addDebris, steam, sparkle, spawnSprite } from './fx.js';
import { getIcon, colorOf } from './pics.js';
import { ZN, zoneOf } from './butt.js';
import { poopNote } from './texts.js';
import './sndbook.js'; // the sound book registers itself (zukan tab + "heard" hook)

export const ST = { stack: null, cur: '', carry: null, plate: null, topSel: null, topCat: 'sprinkle', mixCat: 'm', softSel: 0, tool: 'hera', ribbonSel: null, lastMake: 'scoop', flames: [], chatter: [] };
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0);
const plane = new THREE.Plane();
const T = {}; // tool meshes
let handlers = {};

// ---------------------------------------------------------------------------
export function initStations() {
  const st = (ST.stack = new Stack());
  st.root.position.copy(shop.WORK);
  st.onTopple = (lost) => { sfx.play('topple', { pan: panOfWorld(st.root.position) }); rig.shake = 0.012; ui.toast(lost.length > 1 ? 'あああっ！ くずれた！' : 'あっ… おちた！'); if (hooks.onChange) hooks.onChange(); };
  st.onSplat = (o) => { sfx.play('splat', { pan: panOfWorld(o.position) }); };
  st.onDrip = (pos) => { sfx.play('drip', { pan: panOfWorld(pos), vol: 0.7 }); };
  st.onWobble = (a) => { sfx.play('wobble', { pan: panOfWorld(st.root.position), v: clamp(a * 3, 0.2, 1), vol: 0.6 }); };
  // disher
  const d = (T.disher = new THREE.Group()); const chrome = std(0xe8ecef, 0.16, 1);
  // The bowl is clearly smaller than the ball and sits low under it: its rim stays inside the ice (the craggy
  // surface dips to ~0.85 SR in places, so a bowl of the ball's own radius poked through as grey "holes").
  const bowl = mesh(new THREE.SphereGeometry(SR * 0.8, 28, 16, 0, TAU, Math.PI * 0.5, Math.PI * 0.5), chrome, 0, -SR * 0.25, 0); bowl.material.side = THREE.DoubleSide; d.add(bowl);
  // neck and grip lie on one line that rises away from the bowl's rim (they used to be two parallel, separate pieces)
  const neck = mesh(new THREE.CylinderGeometry(0.01, 0.008, 0.1, 8), chrome, 0.108, -0.01, 0); neck.rotation.z = 0.25 - Math.PI / 2; d.add(neck);
  const grip = mesh(new THREE.CapsuleGeometry(0.02, 0.13, 4, 12), new THREE.MeshPhysicalMaterial({ color: 0xff8fb3, roughness: 0.35, clearcoat: 0.6 }), 0.23, 0.021, 0); grip.rotation.z = 0.25 - Math.PI / 2; d.add(grip);
  T.ballHolder = new THREE.Group(); d.add(T.ballHolder);
  d.visible = false; G.scene.add(d);
  // drop guide
  T.guide = mesh(new THREE.RingGeometry(0.03, 0.04, 28), new THREE.MeshBasicMaterial({ color: 0xff6f9f, transparent: true, opacity: 0.8, depthTest: false }), 0, 0, 0, 0); T.guide.rotation.x = -Math.PI / 2; T.guide.renderOrder = 30; T.guide.visible = false; G.scene.add(T.guide);
  // paddles for mixing
  const pg = (T.hera = new THREE.Group());
  const bladeM = new THREE.MeshPhysicalMaterial({ color: 0xf4f7f9, roughness: 0.25, metalness: 0.55, clearcoat: 0.6 }), gripM = new THREE.MeshPhysicalMaterial({ color: 0xff8fb3, roughness: 0.35, clearcoat: 0.6 });
  for (const s of [-1, 1]) { // two little spatulas, blades down on the ice, handles up toward the hand
    const p = new THREE.Group(), tilt = new THREE.Group(); p.add(tilt);
    const blade = mesh(new THREE.BoxGeometry(0.05, 0.0035, 0.07), bladeM, 0, 0, 0.035); tilt.add(blade);
    const tang = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 8), bladeM, 0, 0.0, 0.09); tang.rotation.x = Math.PI / 2; tilt.add(tang);
    const grip = mesh(new THREE.CapsuleGeometry(0.011, 0.07, 4, 10), gripM, 0, 0, 0.16); grip.rotation.x = Math.PI / 2; tilt.add(grip);
    tilt.rotation.x = -0.75; p.position.set(s * 0.04, 0.004, 0); p.rotation.y = s * 0.45; pg.add(p);
  }
  pg.visible = false; G.scene.add(pg);
  T.held = new THREE.Group(); T.held.visible = false; G.scene.add(T.held); // sprinkle shaker / sauce bottle / ribbon bottle
  // stream (soft / poop coming out of a nozzle)
  T.stream = mesh(new THREE.CylinderGeometry(1, 0.85, 1, 12, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.6, sheen: 0.4 }), 0, 0, 0, 1); T.stream.visible = false; G.scene.add(T.stream);
  // sauce stream
  T.pour = mesh(new THREE.CylinderGeometry(0.0035, 0.0028, 1, 6), new THREE.MeshPhysicalMaterial({ color: 0x3f2110, roughness: 0.2, clearcoat: 0.8 }), 0, 0, 0, 0); T.pour.visible = false; G.scene.add(T.pour);
  initPlate();
  handlers = { vessel: vesselSt, scoop: scoopSt, work: workSt, mix: mixSt, soft: swirlSt('soft'), butt: swirlSt('poop'), top: topSt };
}

export function stackHome() { // put the stack on its stand at the front counter
  const st = ST.stack; st.root.position.copy(shop.WORK); st.floorY = CT;
  shop.stand.visible = !!st.vessel && st.vessel.kind === 'cone'; shop.stand.position.copy(shop.WORK);
}
function topPose() {
  const st = ST.stack, hgt = st.vessel ? st.topY() + 0.08 : 0.3, W = shop.WORK;
  return { t: new THREE.Vector3(W.x, CT + Math.max(0.16, hgt * 0.56), W.z), h: Math.max(0.2, hgt * 0.62), w: 0.17 };
}
export function goStation(name, opts = {}) {
  const prev = ST.cur, h = handlers[name]; if (!h) return;
  if (handlers[prev] && handlers[prev].leave) handlers[prev].leave(name);
  ST.cur = name; S.station = name;
  T.held.visible = false; T.hera.visible = false; T.guide.visible = false; T.pour.visible = false;
  if (name !== 'work') T.disher.visible = false;
  input.handler = h;
  stackHome();
  cancelNext(); if (hooks.nudge) hooks.nudge(null);
  ui.activeTab(name === 'work' ? null : name); // carrying / looking at the result is not one of the tabs
  if (!opts.quiet && prev !== name) sfx.play('whoosh', { vol: 0.5 });
  if (h.enter) h.enter(opts);
  if (hooks.onStation) hooks.onStation(name);
}
// A piece was just finished (ball landed, swirl closed). Stay where the result can be seen and say what the order
// still needs; only when something is missing, and only after a moment in which every tap already works, move on.
let nextTimer = null;
function cancelNext() { if (nextTimer) { nextTimer.cancel(); nextTimer = null; } }
function pieceDone(here, ctx) {
  cancelNext();
  const g = hooks.guide ? hooks.guide(ctx) : null; if (!g) return null;
  ui.setHint(g.hint); if (hooks.nudge) hooks.nudge(g.to === here ? null : g.to);
  if (g.auto && g.to && g.to !== here && handlers[g.to]) nextTimer = after(1.6, () => { nextTimer = null; if (ST.cur === here && !ST.carry && !handlers[here].f && !S.busy) goStation(g.to); });
  return g;
}
export function leaveStations() { if (handlers[ST.cur] && handlers[ST.cur].leave) handlers[ST.cur].leave(''); cancelNext(); if (hooks.nudge) hooks.nudge(null); ST.cur = ''; input.handler = null; T.held.visible = false; T.hera.visible = false; T.guide.visible = false; T.disher.visible = false; T.pour.visible = false; T.stream.visible = false; }

// ---------------------------------------------------------------------------
// うつわ: tap a vessel on the shelf
// ---------------------------------------------------------------------------
const vesselSt = {
  enter() {
    rig.go('vessel', 0.8); ui.setTray(null); ui.setHint(ST.stack.hasContent ? 'うつわを えらびなおすと さいしょから つくれるよ' : 'たなの うつわを タップ！');
    for (const s of shop.shelfSlots) s.userData.cover.visible = !has('vessel', s.userData.id);
  },
  down(p) {
    setRay(p.x, p.y);
    const hits = ray.intersectObjects(shop.shelfSlots.map((s) => s.userData.hit), false); if (!hits.length) return;
    const slot = hits[0].object.parent, id = slot.userData.id, def = byId[id];
    if (!has('vessel', id)) { sfx.play('locked', { pan: panOf(p.x) }); ui.toast('「' + def.name + '」は しいれで かえるよ'); wiggle(slot.userData.cover); return; }
    const pickIt = () => {
      sfx.play('vessel', { mat: def.mat, pan: panOf(p.x) });
      const vg = slot.userData.ves, by = slot.userData.baseY;
      tween(0.45, (e, k) => { vg.position.y = by + Math.sin(k * Math.PI) * 0.09; vg.rotation.y = e * TAU; }, { ease: ease.outCubic });
      ST.stack.setVessel(id); ST.stack.maxPieces = hasMachine('triple') ? 3 : 2; clearPlate();
      if (hooks.onChange) hooks.onChange();
      after(0.5, () => { if (ST.cur !== 'vessel') return; const g = hooks.guide ? hooks.guide() : null; goStation(g && g.auto && handlers[g.to] ? g.to : ST.lastMake === 'soft' || ST.lastMake === 'butt' ? ST.lastMake : 'scoop'); });
    };
    if (ST.stack.hasContent) ui.confirm('いまの アイスを すてて\nうつわを とりかえる？', 'とりかえる', pickIt); else pickIt();
  },
};
function wiggle(o) { const r = o.rotation.z; tween(0.4, (e, k) => { o.rotation.z = r + Math.sin(k * 20) * 0.08 * (1 - k); }, { ease: ease.lin }); }
function needVessel() { if (ST.stack.vessel) return false; ui.toast('さきに うつわを えらんでね'); sfx.play('error'); goStation('vessel'); return true; }

// ---------------------------------------------------------------------------
// すくう: rub a tub with the disher until a ball forms
// ---------------------------------------------------------------------------
const NEED = 0.46;
let scrape = null;
// what the order still needs -------------------------------------------------
// the piece of the order that is made next (null in free mode / when the order's pieces are all there)
function nextPiece() { const o = S.order; return (o && o.pieces && o.pieces[ST.stack.pieces.length]) || null; }
// flavour to fetch from the case next: for a two-flavour scoop the first one still missing on the cold plate
function wantBase() {
  const op = nextPiece(), P = ST.plate; if (!op || op.type !== 'scoop') return null;
  if (!hasMachine('plate') || !(op.b || op.ribbon || (op.mixins && op.mixins.length))) return op.a;
  if (P.locked) return null;
  const n = (id) => P.bases.filter((x) => x === id).length;
  if (n(op.a) < (op.b && op.ratio === 0 ? 2 : 1)) return op.a;
  return op.b && n(op.b) < (op.ratio === 2 ? 2 : 1) ? op.b : null;
}
// mix-ins / ribbon of the next piece that are not on the plate yet
function wantMix() {
  const op = nextPiece(), P = ST.plate, sc = op && op.type === 'scoop' && !P.locked;
  return { m: sc && op.mixins ? op.mixins.filter((id) => !P.mixins.includes(id)) : [], r: sc && op.ribbon && op.ribbon !== P.ribbon ? op.ribbon : null };
}
// ordered toppings that are not on the ice yet
function wantTops() { const o = S.order; if (!o || !o.toppings) return []; const have = ST.stack.toppings(); return o.toppings.filter((id) => !have[id]); }

const scoopSt = {
  s: null, sw: null, autoFor: null, autoKey: '',
  enter() {
    ST.lastMake = 'scoop'; rig.go('scoop', 0.75);
    // order mode: open the page that holds the flavour needed next (once per piece, so paging away by hand is respected)
    const w = wantBase(), t = w && shop.tubs.find((x) => x.userData.base === w), key = w + ST.stack.pieces.length;
    if (t && (this.autoFor !== S.order || this.autoKey !== key)) { this.autoFor = S.order; this.autoKey = key; if (t.userData.page !== shop.tubPage) setTubPage(t.userData.page); }
    this.tray();
    const g = hooks.guide ? hooks.guide() : null; // in order mode: name the flavour that is needed next
    ui.setHint(this.full() ? 'もう これいじょうは のらないよ' : g && g.auto && g.to === 'scoop' && g.flavor ? (g.plate ? g.hint : byId[g.flavor].name + 'を ごしごし こすって すくおう') : 'アイスを ゆびで ごしごし こすって すくおう');
  },
  full() { const st = ST.stack; return !!st.vessel && !st.canAdd() && !hasMachine('plate'); },
  tray() {
    if (shop.tubPages <= 1) { ui.setTray(null); return; }
    const w = wantBase(), pages = [];
    for (const t of shop.tubs) { const u = t.userData, pg = pages[u.page] || (pages[u.page] = { cols: [] }); pg.cols.push(byId[u.base].c); if (u.base === w) pg.mark = 1; }
    ui.setTray([ui.pager(pages, shop.tubPage, (d, i) => this.page(d, i))]);
  },
  page(d, i) { const n = shop.tubPages, p = d ? (shop.tubPage + d + n) % n : i; if (p === shop.tubPage) return; setTubPage(p); this.tray(); },
  tubAt(p) {
    setRay(p.x, p.y);
    const hs = ray.intersectObjects(shop.tubs.filter((t) => t.visible).map((t) => t.userData.surf), false);
    return hs.length ? { tub: hs[0].object.parent, point: hs[0].point } : null;
  },
  down(p) {
    if (this.s || ST.carry) return; if (needVessel()) return;
    const h = this.tubAt(p); if (!h) { this.sw = p; return; } // not on a tub: maybe a page swipe
    if (this.full()) { ui.toast(hasMachine('triple') ? 'これいじょうは のらない！' : '三段は「三段スタンド」が いるよ'); sfx.play('error'); return; }
    const piece = new Scoop({ a: h.tub.userData.base });
    piece.group.scale.setScalar(0.001); T.ballHolder.add(piece.group); piece.group.position.set(0, 0, 0);
    T.disher.visible = true; T.disher.position.copy(h.point); T.disher.rotation.set(0, 0, 0);
    this.s = { tub: h.tub, piece, dist: 0, last: h.point.clone(), t: p.t, dir: 0 };
    scrape = sfx.loop('scrape', { v: 0, pan: panOf(p.x) });
  },
  move(p) {
    const sw = this.sw, dx = sw ? p.x - sw.x : 0;
    if (sw && Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(p.y - sw.y)) { this.sw = null; if (shop.tubPages > 1) { sfx.play('page', { pan: panOf(p.x) }); this.page(dx < 0 ? 1 : -1); } }
    const s = this.s; if (!s) return;
    s.tub.getWorldPosition(v1); const sy = v1.y + 0.13;
    plane.set(UP, -sy); setRay(p.x, p.y); if (!ray.ray.intersectPlane(plane, v2)) return;
    const lx = v2.x - v1.x, lz = v2.z - v1.z, inside = Math.hypot(lx, lz) < 0.128;
    const dd = Math.min(0.07, v2.distanceTo(s.last)), dt = Math.max(0.008, p.t - s.t), speed = dd / dt;
    if (inside && dd > 0.0005) {
      s.dist += dd;
      // carve a groove into the tub picture
      const ud = s.tub.userData, ctx = ud.ctx, base = byId[ud.base], k = FS / 0.262;
      const ax = (s.last.x - v1.x) * k + FS / 2, ay = (s.last.z - v1.z) * k + FS / 2, bx = lx * k + FS / 2, by = lz * k + FS / 2;
      ctx.save(); ctx.beginPath(); ctx.arc(FS / 2, FS / 2, FS / 2, 0, TAU); ctx.clip(); ctx.lineCap = 'round';
      ctx.strokeStyle = rgbCss(mixHex(base.c, 0x3a2018, 0.22), 0.5); ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.strokeStyle = rgbCss(mixHex(base.c, 0xffffff, 0.5), 0.45); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax - 3, ay - 5); ctx.lineTo(bx - 3, by - 5); ctx.stroke();
      ctx.restore(); ud.tex.needsUpdate = true;
      s.dir = Math.atan2(v2.x - s.last.x, v2.z - s.last.z);
    }
    const prog = clamp(s.dist / NEED, 0, 1), sc = Math.pow(prog, 0.5);
    s.piece.group.scale.setScalar(Math.max(0.001, sc)); s.piece.group.rotation.x -= dd * 14;
    T.disher.position.set(v2.x, sy + 0.012 + sc * SR * 0.4, v2.z); T.disher.rotation.y = lerp(T.disher.rotation.y, s.dir + Math.PI / 2, 0.3); T.disher.rotation.z = -0.3;
    if (scrape) scrape.set({ v: inside ? clamp(speed * 1.6, 0, 1) : 0, pan: panOf(p.x), pitch: 0.9 + prog * 0.35 });
    s.last.copy(v2); s.t = p.t;
    if (prog >= 1) this.done(p);
  },
  done(p) {
    const s = this.s; this.s = null; if (scrape) { scrape.stop(0.06); scrape = null; }
    sfx.play('scoopDone', { pan: panOf(p.x) }); sparkle(T.disher.position, 5, 0xffffff, 0.05);
    s.piece.group.scale.setScalar(1); s.piece.group.rotation.set(0, 0, 0);
    ST.carry = { piece: s.piece, from: 'scoop' };
    goStation('work', { quiet: true });
  },
  up() {
    this.sw = null;
    const s = this.s; if (!s) return; this.s = null; if (scrape) { scrape.stop(0.1); scrape = null; }
    const g = s.piece.group, s0 = g.scale.x;
    tween(0.25, (e) => g.scale.setScalar(Math.max(0.001, s0 * (1 - e))), { done: () => { T.ballHolder.remove(g); s.piece.dispose(); T.disher.visible = false; } });
    if (s.dist > 0.05) ui.setHint('もうすこし！ まるく なるまで こすってね');
  },
  leave() { if (this.s) this.up(); },
};

// ---------------------------------------------------------------------------
// はこぶ: carry the ball over the cone (or the cold plate) and let go
// ---------------------------------------------------------------------------
const workSt = {
  target: new THREE.Vector3(), armed: false, fall: null, vx: 0,
  enter() {
    const st = ST.stack, plateOn = hasMachine('plate');
    shop.plate.visible = plateOn; this.armed = false; this.fall = null; ui.setTray(null);
    if (!ST.carry) { this.settle('stack'); return; } // nothing in the disher: just look at the ice cream
    rig.go(plateOn ? 'workPlate' : 'work', 0.6, { t: new THREE.Vector3(plateOn ? (shop.WORK.x + shop.PLATE.x) / 2 + 0.02 : shop.WORK.x, CT + Math.max(0.24, st.topY() * 0.5 + 0.14), shop.WORK.z), h: Math.max(0.36, st.topY() * 0.5 + 0.26) });
    this.enterT = performance.now() / 1000;
    const y = CT + st.topY() + 0.24;
    this.target.set(shop.WORK.x + rand(-0.07, 0.07), y, shop.WORK.z);
    T.disher.visible = true; T.disher.rotation.set(0, Math.PI, 0.0);
    if (ST.carry) { T.ballHolder.add(ST.carry.piece.group); ST.carry.piece.group.position.set(0, 0, 0); if (rig.name !== 'workPlate' && rig.name !== 'work') T.disher.position.copy(this.target); }
    ui.setHint(!plateOn ? 'うつわの まうえで ゆびを はなす！' : st.canAdd() ? 'うつわか プレートの うえで ゆびを はなす！' : 'プレートの うえで ゆびを はなす！');
    // the finger that just finished scooping is usually still down: keep carrying with it, no second touch needed
    this.moved = false; this.ex = input.x; this.ey = input.y;
    if (input.down && ST.carry) this.armed = true;
  },
  aim(p) {
    const st = ST.stack; plane.set(v1.set(0, 0, -1), shop.WORK.z); setRay(p.x, p.y);
    if (!ray.ray.intersectPlane(plane, v2)) return;
    this.target.set(clamp(v2.x, shop.WORK.x - 0.3, shop.PLATE.x + 0.24), clamp(v2.y + 0.1, CT + st.topY() + 0.13, CT + 0.85), shop.WORK.z);
  },
  down(p) {
    if (!ST.carry) { if (nextTimer && !this.fall) { const g = hooks.guide ? hooks.guide() : null; if (g && g.auto && handlers[g.to]) goStation(g.to); } return; } // looking at the result: a tap moves on at once
    if (this.fall) return; this.armed = true; this.moved = true; this.aim(p);
  },
  move(p) {
    if (!ST.carry || this.fall || !this.armed) return;
    if (!this.moved) { if (Math.hypot(p.x - this.ex, p.y - this.ey) < 34) return; this.moved = true; } // a real drag, not just a resting finger
    this.aim(p);
  },
  up() {
    if (!ST.carry || this.fall || !this.armed) return; this.armed = false;
    if (!this.moved || performance.now() / 1000 - this.enterT < 0.5) return; // lifted right after scooping: the ball just waits in the disher
    const c = ST.carry, g = c.piece.group, st = ST.stack;
    g.getWorldPosition(v1); T.ballHolder.remove(g); G.scene.add(g); g.position.copy(v1); g.rotation.set(0, 0, 0);
    // where will it land?
    st.topXZ(v2); const sx = st.root.position.x + v2.x, supR = st.supportR(), dx = v1.x - sx;
    let kind = 'counter', ty = CT + c.piece.bottom;
    if (Math.abs(dx) < supR * 1.75 + 0.01) { kind = 'stack'; ty = CT + st.topY() + c.piece.bottom; }
    else if (hasMachine('plate') && Math.abs(v1.x - shop.PLATE.x) < shop.PLATE_R) { kind = 'plate'; ty = shop.PLATE.y + 0.04; }
    this.fall = { g, vy: 0, ty, kind, dx, piece: c.piece, from: c.from };
    T.guide.visible = false;
    tween(0.25, (e) => { T.disher.rotation.z = e * 2.2; }, { ease: ease.outBack });
  },
  update(dt) {
    const st = ST.stack;
    if (ST.carry && !this.fall) {
      if (this.armed && this.moved && input.down) this.aim(input);
      const d = T.disher, px = d.position.x;
      d.position.x = damp(d.position.x, this.target.x, 13, dt); d.position.y = damp(d.position.y, this.target.y, 13, dt); d.position.z = this.target.z;
      this.vx = damp(this.vx, (d.position.x - px) / Math.max(0.001, dt), 10, dt);
      d.rotation.z = clamp(-this.vx * 0.5, -0.5, 0.5); d.rotation.y = Math.PI;
      // landing guide ring
      st.topXZ(v2); const sx = st.root.position.x + v2.x, supR = st.supportR(), dx = d.position.x - sx;
      T.guide.visible = true;
      if (Math.abs(dx) < supR * 1.75 + 0.01) { T.guide.position.set(d.position.x, CT + st.topY() + 0.004, shop.WORK.z); T.guide.material.color.setHex(Math.abs(dx) < supR * 0.45 ? 0x4fd18a : 0xffb23f); }
      else if (hasMachine('plate') && Math.abs(d.position.x - shop.PLATE.x) < shop.PLATE_R) { T.guide.position.set(d.position.x, shop.PLATE.y + 0.012, shop.WORK.z); T.guide.material.color.setHex(0x6fb7ff); }
      else { T.guide.position.set(d.position.x, CT + 0.004, shop.WORK.z); T.guide.material.color.setHex(0xff5f6f); }
    }
    const f = this.fall;
    if (f) {
      f.vy -= 7.5 * dt; f.g.position.y += f.vy * dt;
      if (f.g.position.y <= f.ty) { f.g.position.y = f.ty; this.land(f); }
    }
  },
  land(f) {
    this.fall = null; ST.carry = null;
    const st = ST.stack, pan = panOfWorld(f.g.position), piece = f.piece;
    T.disher.visible = false;
    let res = 'miss';
    if (f.kind === 'stack') {
      res = 'stack';
      if (!st.canAdd()) {
        sfx.play('plop', { pan }); ui.toast(hasMachine('triple') ? 'これいじょうは のらない！' : '三段は「三段スタンド」が いるよ');
        addDebris(f.g, v1.set(rand(-0.5, 0.5) > 0 ? 0.45 : -0.45, 0.9, rand(-0.1, 0.1)), CT, { radius: SR, onLand: (o) => sfx.play('splat', { pan: panOfWorld(o.position) }) });
        st.stats.dropped++; after(4.5, () => piece.dispose());
      } else {
        G.scene.remove(f.g);
        const first = st.pieces.length === 0, supR = st.supportR();
        st.addPiece(piece, clamp(f.dx, -supR * 1.75, supR * 1.75), rand(-0.005, 0.005));
        st.bounce(piece, 2.6); st.kick((f.dx / supR) * 1.6 + rand(-0.3, 0.3), rand(-0.5, 0.5));
        if (first) sfx.play('land', { mat: st.vessel.def.mat, pan }); else sfx.play('plop', { pan });
        if (Math.abs(f.dx) < supR * 0.3) { sparkle(f.g.getWorldPosition(v1), 6, 0xfff2a8, 0.06); ui.float('ぴったり！', toScreen(v1).x, toScreen(v1).y - 40, '#4fbf8a'); }
        if (hooks.onChange) hooks.onChange();
      }
    } else if (f.kind === 'plate') {
      G.scene.remove(f.g);
      const ok = plateAdd(piece);
      if (ok) { sfx.play('slabDrop', { pan }); piece.dispose(); res = 'plate'; }
      else { G.scene.add(f.g); addDebris(f.g, v1.set(0.3, 0.8, -0.2), CT, { radius: SR, onLand: (o) => sfx.play('splat', { pan: panOfWorld(o.position) }) }); after(4.5, () => piece.dispose()); }
    } else {
      sfx.play('splat', { pan }); ui.toast('べちゃっ…'); st.stats.dropped++;
      f.g.scale.set(1.35, 0.4, 1.35); f.g.position.y = CT + SR * 0.15;
      after(2.2, () => tween(0.4, (e) => f.g.scale.setScalar(Math.max(0.001, 1 - e)), { done: () => { G.scene.remove(f.g); piece.dispose(); } }));
    }
    if (ST.cur !== 'work') return; // the player already went elsewhere while it fell
    if (res === 'miss') { ui.setHint('もういちど すくおう'); nextTimer = after(0.9, () => { nextTimer = null; if (ST.cur === 'work' && !ST.carry) goStation(f.from === 'mix' && ST.plate.n ? 'mix' : 'scoop'); }); }
    else this.settle(res);
  },
  // The ball is where it belongs. Stay and show it (camera on the stack); the hint and the glowing tab / bell say what
  // the order still needs. Every tab works at once; a tap on the picture skips the short wait.
  settle(res) {
    const st = ST.stack, W = shop.WORK;
    if (res === 'stack') { const hgt = st.vessel ? st.topY() + 0.07 : 0.3; rig.go('work', 0.55, { t: new THREE.Vector3(W.x, CT + Math.max(0.17, hgt * 0.55), W.z), h: Math.max(0.24, hgt * 0.66), w: 0.2 }); }
    T.guide.visible = false;
    pieceDone('work', res);
  },
  leave() {
    if (ST.carry && !this.fall) { const p = ST.carry.piece; T.ballHolder.remove(p.group); p.dispose(); ST.carry = null; }
    T.guide.visible = false;
  },
};

// ---------------------------------------------------------------------------
// まぜる: the cold plate. Fingers really smear the picture that becomes the scoop's texture.
// ---------------------------------------------------------------------------
function initPlate() {
  const cv = mkCanvas(FS), ctx = cv.getContext('2d'), tex = canvasTex(cv);
  // dome with planar UVs matching canvas x/z
  const N = 40, Rr = 8, pos = [], uv = [], idx = [];
  for (let i = 0; i <= Rr; i++) for (let j = 0; j <= N; j++) {
    const r = i / Rr, a = (j / N) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r, y = Math.sqrt(Math.max(0, 1 - Math.pow(r, 2.4))) * 0.34 + 0.02 * (1 - r);
    pos.push(x, y, z); uv.push(x / 2 + 0.5, 1 - (z / 2 + 0.5));
  }
  for (let i = 0; i < Rr; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  geo.userData.base = Float32Array.from(pos);
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, normalMap: iceNormal(), normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.7, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide });
  const m = mesh(geo, mat, shop.PLATE.x, shop.PLATE.y + 0.008, shop.PLATE.z); m.visible = false; G.scene.add(m);
  ST.plate = { cv, ctx, tex, mesh: m, n: 0, bases: [], mixins: [], mixCount: {}, ribbon: null, var0: 1, r: 0.1, rT: 0.1, wob: 0, locked: null, strokes: 0, popT: 0 };
}
export function clearPlate() { const P = ST.plate; if (!P) return; P.n = 0; P.bases = []; P.mixins = []; P.mixCount = {}; P.ribbon = null; P.locked = null; P.mesh.visible = false; P.ctx.clearRect(0, 0, FS, FS); P.tex.needsUpdate = true; P.strokes = 0; }
function plateAdd(piece) {
  const P = ST.plate, rc = piece.recipe;
  const ids = rc.b ? [rc.a, rc.b] : [rc.a];
  const distinct = Array.from(new Set(P.bases.concat(ids)));
  if (P.n >= 4) { ui.toast('プレートが いっぱい！'); sfx.play('error'); return false; }
  if (distinct.length > 2) { ui.toast('まぜられるのは 2しゅるいまで'); sfx.play('error'); return false; }
  if (P.locked) { // returning a mixed scoop to the plate
    P.n++; P.rT = 0.07 + 0.033 * P.n; return true;
  }
  P.n++; P.bases.push(rc.a);
  const ctx = P.ctx, i = P.n - 1, c = FS / 2;
  ctx.save(); ctx.beginPath();
  if (P.n === 1) ctx.arc(c, c, c, 0, TAU);
  else { const a0 = i * 2.399, span = TAU / P.n; ctx.moveTo(c, c); ctx.arc(c, c, c, a0, a0 + span); ctx.closePath(); }
  ctx.clip();
  if (piece.canvas) ctx.drawImage(piece.canvas, 0, 0, FS, FS); else paintBase(ctx, rc.a, c, c, c, P.n * 7 + 1);
  ctx.restore();
  P.tex.needsUpdate = true; P.mesh.visible = true; P.rT = 0.07 + 0.033 * P.n; if (P.n === 1) P.r = 0.03;
  P.var0 = Math.max(4, blendLevel(P.cv)); P.wob = 1;
  if (hooks.onChange) hooks.onChange();
  return true;
}
function plateRecipe() {
  const P = ST.plate; if (P.locked) return P.locked;
  const cnt = {}; for (const b of P.bases) cnt[b] = (cnt[b] || 0) + 1;
  const ids = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x]);
  const a = ids[0], b = ids[1] || null, fa = cnt[a] / P.bases.length;
  const lvl = blendLevel(P.cv);
  return { a, b, ratio: b ? (fa >= 0.66 ? 0 : 1) : 1, mix: b && lvl < P.var0 * 0.52 ? 1 : 0, mixins: P.mixins.slice(0, MAX_MIXINS), ribbon: P.ribbon };
}
import { mixTut } from './mixtut.js'; // first-time demonstration (kept next to its only caller)
const mixSt = {
  s: null, loop: null,
  enter() {
    ST.lastMake = 'mix'; rig.go('mix', 0.75); shop.plate.visible = true;
    const w = wantMix(); if (w.m.length) ST.mixCat = 'm'; else if (w.r) ST.mixCat = 'r'; // open what the order still needs
    if (ST.mixCat !== 'r' && ST.tool === 'ribbon') ST.tool = 'hera';
    this.tray(true);
    const P = ST.plate; ui.setHint(P.n ? 'へらで ぐるぐる まぜよう。ディッシャーで すくう！' : 'まず「すくう」で アイスを プレートに のせよう');
    if (!S.save.tutMix) mixTut();
  },
  // fixed bar: [へら][すくう] tools, [リボン][ぐざい] categories, [すてる]; the cards below belong to the open category
  tray(show) {
    const P = ST.plate, w = wantMix(), ORD = 'ちゅうもん';
    const items = [
      { id: 't:hera', label: 'へら', ic: 'hera', pin: 'l', sel: ST.tool === 'hera' },
      { id: 't:disher', label: 'すくう', ic: 'scoop', pin: 'l', sel: ST.tool === 'disher' },
      { id: 't:clear', label: 'すてる', ic: 'trash', pin: 'r', gray: 1, sound: 'close' },
    ];
    for (const r of owned('ribbon')) items.push({ id: 'r:' + r.id, cat: 'r', label: r.name, icon: getIcon('ribbon', r.id), color: r.c, sel: ST.tool === 'ribbon' && ST.ribbonSel === r.id, neta: r.neta, badge: w.r === r.id ? ORD : P.ribbon === r.id ? 'かけた' : '', badgeK: w.r === r.id ? 1 : 2 });
    for (const m of owned('mixin')) items.push({ id: 'm:' + m.id, cat: 'm', label: m.name, icon: getIcon('mixin', m.id), color: m.c, neta: m.neta, badge: w.m.includes(m.id) ? ORD : P.mixCount[m.id] ? '×' + P.mixCount[m.id] : '', badgeK: w.m.includes(m.id) ? 1 : 0, sound: null });
    ui.setTray(items, (id) => this.pick(id), {
      cats: [{ id: 'r', label: 'リボン', dot: !!w.r }, { id: 'm', label: 'ぐざい', dot: w.m.length > 0 }], cat: ST.mixCat, onCat: (c) => this.cat(c),
      show: show && (ST.mixCat === 'r' ? w.r && 'r:' + w.r : w.m[0] && 'm:' + w.m[0]),
    });
  },
  cat(c) {
    ST.mixCat = c;
    if (c !== 'r' && ST.tool === 'ribbon') { ST.tool = 'hera'; ui.setHint('プレートの うえで ゆびを ぐるぐる！'); } // its card is no longer on screen: back to the paddle
    this.tray(true);
  },
  pick(id) {
    const P = ST.plate, k = id.slice(0, 1), v = id.slice(2);
    if (k === 't') {
      if (v === 'clear') { if (P.n) { clearPlate(); ui.toast('プレートを きれいにした'); this.tray(); } return; }
      ST.tool = v; ui.setHint(v === 'hera' ? 'プレートの うえで ゆびを ぐるぐる！' : 'アイスを こすって すくおう');
    } else if (k === 'r') { ST.tool = 'ribbon'; ST.ribbonSel = v; ui.setHint('アイスの うえに ゆびで ソースの すじを かこう'); }
    else if (k === 'm') this.addMixin(v);
    this.tray();
  },
  addMixin(id) {
    const P = ST.plate, def = mixinById[id];
    if (!P.n) { ui.toast('さきに アイスを のせてね'); sfx.play('error'); return; }
    if (P.locked) { ui.toast('すくいはじめたら もう いれられないよ'); sfx.play('error'); return; }
    if (!P.mixins.includes(id)) { if (P.mixins.length >= MAX_MIXINS) { ui.toast('ぐざいは 2しゅるいまで'); sfx.play('error'); return; } P.mixins.push(id); }
    if ((P.mixCount[id] || 0) >= 3) { ui.toast('もう じゅうぶん はいってる！'); sfx.play('error'); return; }
    P.mixCount[id] = (P.mixCount[id] || 0) + 1;
    // jar tips over the plate and chunks tumble out
    const jar = buildMixinJar(id); jar.position.set(shop.PLATE.x + 0.13, shop.PLATE.y + 0.2, shop.PLATE.z + 0.02); G.scene.add(jar);
    tween(0.3, (e) => { jar.rotation.z = e * 2.1; }, { ease: ease.outBack });
    const s = buildMixin(id), rng = RNG((Math.random() * 1e6) | 0);
    after(0.18, () => {
      sfx.play('mixin', { mat: def.mat, pan: panOfWorld(jar.position) });
      for (let i = 0; i < 9; i++) {
        const c = new THREE.Mesh(s.geometry, s.material.clone()); c.material.color.setHex(rng.pick(s.colors)); const sc = s.size * rng.range(0.9, 1.3); c.scale.setScalar(sc); c.castShadow = true;
        c.position.set(shop.PLATE.x + 0.06 + rng.range(-0.02, 0.02), shop.PLATE.y + 0.17, shop.PLATE.z + rng.range(-0.02, 0.02)); G.scene.add(c);
        addDebris(c, v1.set(rng.range(-0.25, -0.05), rng.range(0, 0.3), rng.range(-0.12, 0.12)), shop.PLATE.y + 0.03, { radius: sc, squash: false, life: 0.25 });
      }
      const ctx = P.ctx; ctx.save(); ctx.beginPath(); ctx.arc(FS / 2, FS / 2, FS / 2, 0, TAU); ctx.clip(); paintMixins(ctx, [id], rng, FS / 2, FS / 2, FS / 2, 0.45); ctx.restore(); P.tex.needsUpdate = true; P.wob = 0.6;
      if (id === 'popcandy') P.popT = 4;
      if (hooks.onChange) hooks.onChange();
    });
    after(0.75, () => tween(0.25, (e) => { jar.scale.setScalar(Math.max(0.001, 1 - e)); }, { done: () => G.scene.remove(jar) }));
  },
  uv(p, out) { // pointer -> canvas coords on the blob (null if off)
    const P = ST.plate; plane.set(UP, -(shop.PLATE.y + 0.03)); setRay(p.x, p.y); if (!ray.ray.intersectPlane(plane, v2)) return null;
    const lx = (v2.x - shop.PLATE.x) / P.r, lz = (v2.z - shop.PLATE.z) / P.r;
    out.x = (lx / 2 + 0.5) * FS; out.y = (lz / 2 + 0.5) * FS; out.inside = Math.hypot(lx, lz) < 1.02; out.w = v2.clone(); return out;
  },
  down(p) {
    const P = ST.plate; if (!P.n || this.s) return;
    const u = this.uv(p, {}); if (!u) return;
    this.s = { x: u.x, y: u.y, t: p.t, tool: ST.tool, dist: 0, w: u.w.clone(), pts: [[u.x, u.y]] };
    if (ST.tool === 'hera') { T.hera.visible = true; T.hera.position.copy(u.w); this.loop = sfx.loop('mixSquish', { v: 0, pan: panOf(p.x) }); }
    else if (ST.tool === 'ribbon') {
      if (P.locked) { ui.toast('すくいはじめたら もう かけられないよ'); this.s = null; return; }
      T.held.clear(); const b = buildRibbonBottle(ST.ribbonSel); b.rotation.z = Math.PI * 0.85; b.position.y = 0.16; T.held.add(b); T.held.visible = true; T.held.position.copy(u.w);
      this.loop = sfx.loop('ribbon', { v: 0.6, pan: panOf(p.x) });
    } else if (ST.tool === 'disher') {
      if (needVessel()) { this.s = null; return; }
      const rc = plateRecipe(), cv = mkCanvas(FS); cv.getContext('2d').drawImage(P.cv, 0, 0);
      const piece = new Scoop(rc, cv); piece.group.scale.setScalar(0.001); T.ballHolder.add(piece.group); piece.group.position.set(0, 0, 0);
      T.disher.visible = true; T.disher.position.copy(u.w); T.disher.rotation.set(0, 0, -0.3);
      this.s.piece = piece; this.s.rc = rc; this.loop = sfx.loop('scrape', { v: 0, pan: panOf(p.x) });
    }
  },
  move(p) {
    const s = this.s, P = ST.plate; if (!s) return;
    const u = this.uv(p, {}); if (!u) return;
    const dpx = Math.hypot(u.x - s.x, u.y - s.y), dw = Math.min(0.06, u.w.distanceTo(s.w)), dt = Math.max(0.008, p.t - s.t), speed = dw / dt;
    if (s.tool === 'hera') {
      T.hera.position.copy(u.w); T.hera.rotation.y = Math.atan2(u.w.x - s.w.x, u.w.z - s.w.z);
      if (u.inside && dpx > 0.5 && !P.locked) {
        smudge(P.ctx, s.x, s.y, u.x, u.y, FS * 0.17, 0.62);
        s.dist += dpx; P.strokes += dpx;
        if (s.dist > 26) { s.dist = 0; P.ctx.save(); P.ctx.globalAlpha = 0.07; P.ctx.drawImage(P.cv, -3, -3, FS + 6, FS + 6); P.ctx.restore(); }
        P.tex.needsUpdate = true; P.wob = Math.min(1, P.wob + dw * 6);
      }
      if (this.loop) this.loop.set({ v: u.inside ? clamp(speed * 1.8, 0, 1) : 0, pan: panOf(p.x) });
    } else if (s.tool === 'ribbon') {
      T.held.position.copy(u.w);
      if (u.inside && dpx > 1.2) { paintRibbonStroke(P.ctx, [[s.x, s.y], [u.x, u.y]], byId[ST.ribbonSel].c, FS * 0.05); P.tex.needsUpdate = true; P.ribbon = ST.ribbonSel; s.drew = true; }
      else if (dpx <= 1.2) return;
      if (this.loop) this.loop.set({ v: clamp(0.4 + speed, 0, 1), pan: panOf(p.x) });
    } else if (s.tool === 'disher') {
      if (u.inside) s.dist += dw;
      const prog = clamp(s.dist / 0.34, 0, 1), sc = Math.pow(prog, 0.5);
      s.piece.group.scale.setScalar(Math.max(0.001, sc)); s.piece.group.rotation.x -= dw * 14;
      T.disher.position.set(u.w.x, shop.PLATE.y + 0.03 + sc * SR * 0.4, u.w.z);
      if (this.loop) this.loop.set({ v: u.inside ? clamp(speed * 1.6, 0, 1) : 0, pan: panOf(p.x), pitch: 0.9 + prog * 0.3 });
      if (prog >= 1) {
        this.end(); sfx.play('scoopDone', { pan: panOf(p.x) }); sparkle(T.disher.position, 5, 0xffffff, 0.05);
        s.piece.group.scale.setScalar(1); s.piece.group.rotation.set(0, 0, 0);
        P.locked = s.rc; P.n--; P.rT = 0.07 + 0.033 * P.n; if (P.n <= 0) clearPlate();
        this.s = null; ST.carry = { piece: s.piece, from: 'mix' }; goStation('work', { quiet: true }); return;
      }
    }
    s.x = u.x; s.y = u.y; s.t = p.t; s.w.copy(u.w);
  },
  end() { if (this.loop) { this.loop.stop(0.1); this.loop = null; } T.hera.visible = false; T.held.visible = false; },
  up() {
    const s = this.s; if (!s) return; this.s = null; this.end();
    if (s.tool === 'disher' && s.piece) { const g = s.piece.group, s0 = g.scale.x; tween(0.2, (e) => g.scale.setScalar(Math.max(0.001, s0 * (1 - e))), { done: () => { T.ballHolder.remove(g); s.piece.dispose(); T.disher.visible = false; } }); }
    if (s.tool === 'ribbon' && s.drew) { this.tray(); if (hooks.onChange) hooks.onChange(); } // tray: the ribbon's card now says かけた / the order mark goes
    if (s.tool === 'hera' && ST.plate.bases.length && new Set(ST.plate.bases).size > 1) { const rc = plateRecipe(); ui.setHint(rc.mix ? 'よく まざった！ このまま すくおう' : 'マーブルもよう。もっと まぜても OK'); }
  },
  update(dt) {
    const P = ST.plate; if (!P.mesh.visible) return;
    P.r = damp(P.r, P.rT, 8, dt); P.wob = Math.max(0, P.wob - dt * 2.2);
    const w = P.wob, t = G.time;
    P.mesh.scale.set(P.r * (1 + Math.sin(t * 17) * 0.03 * w), P.r * (1 + Math.sin(t * 23 + 1) * 0.1 * w), P.r * (1 + Math.cos(t * 19) * 0.03 * w));
    if (P.popT > 0) { P.popT -= dt; if (Math.random() < dt * 5) sfx.play('popcandy', { pan: panOfWorld(P.mesh.position), vol: 0.7 }); }
  },
  leave() { if (this.s) this.up(); },
};

// ---------------------------------------------------------------------------
// ソフト / おく: hold the cone and circle your finger — the swirl follows your motion
// ---------------------------------------------------------------------------
const swirlStep = () => Math.max(6, Math.min(G.w, G.h) * 0.02); // px the finger must travel before its heading counts
// First use: a ring with a dot running round it, next to the vessel — "circle your finger like this (anywhere is fine)".
// Pure decoration in the 3D scene: it is never hit-tested, so it cannot swallow a touch. It fades as the player
// completes about one lap, and that is remembered in the save.
const SG = { g: null, mat: null, turn: 0, op: 0, ang: 0, on: false };
function swirlGuideShow(pos) {
  if (S.save.swirlTip) return;
  if (!SG.g) { // ring + comet tail + dot, merged into one small mesh (one draw call) that spins as a whole
    const parts = [[new THREE.RingGeometry(0.05, 0.056, 32), 0xffa9c6, 0], [new THREE.RingGeometry(0.0475, 0.0585, 10, 1, 0, 1.3), 0xff4f8b, 0], [new THREE.CircleGeometry(0.0165, 14), 0xff4f8b, 0.053], [new THREE.CircleGeometry(0.0105, 12), 0xffffff, 0.053]];
    const pos3 = [], col = [], c = new THREE.Color();
    for (const [g0, hex, x] of parts) { const ng = g0.toNonIndexed(), at = ng.attributes.position; c.setHex(hex); for (let i = 0; i < at.count; i++) { pos3.push(at.getX(i) + x, at.getY(i), 0); col.push(c.r, c.g, c.b); } g0.dispose(); ng.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos3, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    SG.mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
    SG.g = new THREE.Mesh(geo, SG.mat); SG.g.renderOrder = 32; G.scene.add(SG.g);
  }
  SG.g.position.copy(pos); SG.g.visible = true; SG.on = true;
}
function swirlGuideHide() { SG.on = false; if (SG.g) SG.g.visible = false; SG.op = 0; }
function swirlGuideTurn(a) { if (SG.on) SG.turn += a; }
function swirlGuideUpdate(dt, speed) {
  if (!SG.on || !SG.g) return;
  const left = 1 - clamp((SG.turn / TAU - 0.5) / 0.5, 0, 1); // fades over the second half of the first lap
  SG.op = damp(SG.op, left, 8, dt); SG.mat.opacity = 0.92 * SG.op;
  SG.ang -= speed * dt; SG.g.quaternion.copy(G.camera.quaternion); SG.g.rotateZ(SG.ang); // faces the camera; clockwise on screen, at a good winding pace
  if (SG.turn >= TAU && SG.op < 0.03) { // learnt: remember it and free the mesh
    S.save.swirlTip = 1; saveSoon(); SG.on = false; G.scene.remove(SG.g); SG.g.geometry.dispose(); SG.mat.dispose(); SG.g = null; SG.mat = null;
  }
}
// ---- the machine in the back: small gags ------------------------------------------------------------------------
// Stroke the cheeks: it giggles and sways, the gauge creeps up, and too much of it ends in a pastel puff.
// Tap it quickly again and again: it blushes, puffs up, and after the 6th tap turns away with the lever locked.
// Left alone it twitches now and then. (The gauge zones themselves are handled in the station below.)
const BG = { g: null, taps: 0, lastTap: -9, idle: 5, cool: 0, sulking: false };
const BUTT_HINT = 'ながおし… メーターが みどりで ぐるぐる！';
const PUFF_COL = [0xffc4dc, 0xc9f2e3, 0xe2d9ff, 0xfff3b0, 0xc8e9ff];
function buttPuff(x) {
  const b = shop.butt; b.state.tick = 0; BG.cool = 1.4; b.jiggle(1.5); b.setOpen(1); after(0.35, () => { if (!b.state.flow) b.setOpen(0); });
  b.nozzleWorld(v1);
  for (let i = 0; i < 9; i++) spawnSprite('puff', v2.set(v1.x + rand(-0.02, 0.02), v1.y - 0.01, v1.z + 0.03), { size: rand(0.05, 0.085), life: rand(1.1, 1.9), vel: v3.set(rand(-0.12, 0.12), rand(-0.08, 0.12), rand(0.1, 0.28)), grow: 2.6, alpha: 0.85, color: PUFF_COL[i % 5], wob: 0.03 });
  sfx.play('buttPuff', { pan: panOf(x) }); rig.shake = 0.012;
  ui.toast(pick(['ぷぅ。……しつれい しました', 'ぷぅ。（きかいの おと です）', 'ぷぅ。……なにも でて ません']));
}
function buttStroke(p) {
  const g = BG.g, b = shop.butt, s = b.state, dx = p.x - g.lx, d = Math.hypot(dx, p.y - g.ly);
  if (d < 3) return; g.lx = p.x; g.ly = p.y; g.dist += d;
  if (g.dist < 16 || s.sulkT > 0) return; // (a short touch is a tap; a sulking machine does not react)
  setRay(p.x, p.y); if (!ray.intersectObject(b.butt, false).length) return; // only on the cheeks
  b.stroke(dx / G.w, (d / G.w) * 2.2);
  if (BG.cool > 0) return;
  s.tick = Math.min(1, s.tick + d / (G.w * 2.4)); g.gig += d;
  if (g.gig > G.w * 0.2) {
    g.gig = 0; g.n++; b.giggle(0.7 + s.tick * 0.6); sfx.play('buttGiggle', { v: s.tick, pan: panOf(p.x) });
    if (g.n % 2) ui.float(s.tick > 0.7 ? 'うひゃひゃ！' : s.tick > 0.35 ? 'うひひ' : 'くすっ', p.x, p.y - 70, '#e0648d');
  }
  if (s.tick >= 1) buttPuff(p.x);
}
function buttTap(g) {
  const b = shop.butt, s = b.state; if (s.sulkT > 0) return;
  BG.taps = G.time - BG.lastTap < 0.55 ? BG.taps + 1 : 1; BG.lastTap = G.time;
  const n = BG.taps; if (n < 3) return;
  s.mad = Math.min(1, (n - 1) / 5);
  if (n < 6) { sfx.play('buttHmph', { v: (n - 3) / 3, pan: panOf(g.x) }); ui.float(['むっ', 'むむっ', 'むむむ…！'][n - 3], g.x, g.y - 70, '#d9507f'); return; }
  BG.taps = 0; BG.sulking = true; s.sulkT = 2.6; s.mad = 1; s.tick = 0; b.jiggle(1.2); rig.shake = 0.012;
  sfx.play('buttSulk', { pan: panOf(g.x) }); ui.toast('ぷいっ。……すねた'); ui.setHint('…しばらく そっと して おこう');
}
// the nozzle that gives the swirl the order asks for next: 0 / 1 / 2, -1 = a tank has to be refilled first, null = no wish
function wantNozzle() {
  const p = nextPiece(); if (!p || p.type !== 'soft' || !p.a) return null; const A = S.save.softA, B = S.save.softB;
  if (p.b) return hasMachine('twist') && ((A === p.a && B === p.b) || (A === p.b && B === p.a)) ? 1 : -1;
  return A === p.a ? 0 : B === p.a ? 2 : -1;
}
// How big a swirl comes out, and how far above the seat it starts: [scale, lift]. On top of other pieces it is a little
// smaller. Straight into a vessel it follows the mouth, and in a cup it never gets wider than the inside of the wall
// (it used to poke through). k: shape overrides of the back machine; over: "far too much" keeps its size, and when
// that cannot fit into the cup it sits on the rim and hangs over it.
function swirlFit(st, kind, mul = 1, k, over) {
  if (st.pieces.length) return [0.9 * mul, 0];
  const v = st.vessel, K = SW[kind], s = Math.min(1.08, v.mouthR / 0.066) * mul;
  const fit = v.inR ? (v.inR * 0.97) / (((k && k.R0) || K.R0) + 0.003 + ((k && k.tr) || K.tr) * (kind === 'poop' ? 1.1 : 1)) : 9;
  return s <= fit ? [s, 0] : over ? [s, v.h - v.seatY + 0.004] : [fit, 0];
}
const BIGK = { tr: 0.041, H: 0.128 };
function swirlSt(kind) {
  const poop = kind === 'poop';
  const st8 = {
    f: null, hum: null, flowL: null, rest: new THREE.Vector3(),
    nozzle(out) { return poop ? shop.butt.nozzleWorld(out) : shop.soft.nozzleWorld(ST.softSel, out); },
    place(instant) {
      const st = ST.stack; this.nozzle(v1);
      const gap = poop ? 0.06 : 0.035;
      const tp = st.top, horn = tp && tp.height ? Math.max(0, tp.height - tp.top) : 0; // a finished swirl's horn must clear the nozzle
      this.rest.set(v1.x, v1.y - gap - st.topY() - horn, v1.z);
      const floor = poop ? shop.BUTT.y + 0.07 : shop.SOFT.y + 0.075; st.floorY = floor;
      if (this.rest.y < floor - 0.02) this.rest.y = floor - 0.02;
      if (instant) st.root.position.copy(this.rest);
      shop.stand.visible = false;
    },
    enter() {
      ST.lastMake = poop ? 'butt' : 'soft';
      if (!poop) { shop.soft.hidden[1] = !hasMachine('twist'); if (ST.softSel === 1 && !hasMachine('twist')) ST.softSel = 0; const wn = wantNozzle(); if (wn >= 0 && wn != null) ST.softSel = wn; shop.soft.sel = ST.softSel; refreshSoftLabels(); }
      if (poop) rig.go('butt', 0.85); else rig.go('soft', 0.85, this.pose());
      this.place(true); this.tray(); this.guide();
      const st = ST.stack, tip = !S.save.swirlTip;
      ui.setHint(st.vessel && !st.canAdd() ? 'もう これいじょうは のらないよ' : poop ? (BG.sulking ? '…しばらく そっと して おこう' : BUTT_HINT) : this.refill() || (tip ? 'おしたまま ぐるぐる！ どこで まわしても OK' : 'おしたまま ゆびを ぐるぐる まわして まこう'));
      if (!poop) this.hum = sfx.loop('softHum', { v: 0.5, pan: 0 });
      else {
        BG.idle = rand(3.5, 5); // it moves by itself soon after you arrive: an invitation to poke it
        if (!S.save.buttTip) { S.save.buttTip = 1; saveSoon(); after(1.1, () => { if (ST.cur === 'butt') ui.toast('なでたり つついたり… メーターも みてね'); }); }
      }
    },
    // the ordered flavour is in neither tank: say how to get it there ('' when there is nothing to say)
    refill() { if (poop || wantNozzle() !== -1) return ''; const p = nextPiece(), miss = [p.a, p.b].filter((id) => id && id !== S.save.softA && id !== S.save.softB); return miss.length ? miss.map((id) => byId[id].name).join('と ') + 'は 「かえる」の ボタンで いれよう' : ''; },
    guide() { const st = ST.stack; if (st.vessel && st.canAdd()) swirlGuideShow(v2.set(this.rest.x, this.rest.y + st.topY() - 0.085, this.rest.z + 0.03)); else swirlGuideHide(); },
    // close-up on the chosen nozzle
    pose() { this.nozzle(v1); return { t: new THREE.Vector3(v1.x, v1.y - 0.1, v1.z + 0.04), w: 0.19, h: 0.29 }; },
    select(i) {
      if (this.f || i === ST.softSel) return;
      ST.softSel = i; shop.soft.sel = i; this.place(false);
      const from = ST.stack.root.position.clone(), to = this.rest.clone(); tween(0.3, (e) => ST.stack.root.position.lerpVectors(from, to, e), { ease: ease.outCubic });
      rig.go('soft', 0.4, this.pose()); this.tray(); this.guide();
    },
    tray() {
      if (poop) { ui.setTray(null); return; }
      const a = byId[S.save.softA], b = byId[S.save.softB], items = [];
      items.push({ id: 'n0', label: a.name, icon: getIcon('base', a.id), color: a.c, neta: a.neta, sel: ST.softSel === 0, badge: 'ひだり', badgeK: 1, sound: 'lever' });
      if (hasMachine('twist')) items.push({ id: 'n1', label: 'ミックス', color: mixHex(a.c, b.c, 0.5), sel: ST.softSel === 1, badge: 'まんなか', badgeK: 2, sound: 'lever' });
      items.push({ id: 'n2', label: b.name, icon: getIcon('base', b.id), color: b.c, neta: b.neta, sel: ST.softSel === 2, badge: 'みぎ', badgeK: 1, sound: 'lever' });
      items.push({ id: 'A', label: 'ひだりの あじ', color: a.c, badge: 'かえる', badgeK: 3, sound: 'tap' }, { id: 'B', label: 'みぎの あじ', sound: 'tap', color: b.c, badge: 'かえる', badgeK: 3 });
      ui.setTray(items, (id) => {
        if (id[0] === 'n') { this.select(+id[1]); return; }
        if (hooks.pickSoftFlavor) hooks.pickSoftFlavor(id, () => { // (a tank now holds what was ordered: its nozzle is chosen, and the hint moves on)
          refreshSoftLabels(); const wn = wantNozzle(), can = ST.stack.vessel && ST.stack.canAdd();
          if (wn >= 0 && wn != null && wn !== ST.softSel && !this.f) this.select(wn); else this.tray();
          if (can && wn != null) ui.setHint(this.refill() || 'おしたまま ゆびを ぐるぐる まわして まこう');
        });
      });
    },
    down(p) {
      if (this.f) return; const st = ST.stack;
      setRay(p.x, p.y);
      if (poop) {
        BG.idle = rand(8, 13);
        const h = ray.intersectObject(shop.butt.butt, false);
        if (h.length) { shop.butt.jiggle(1); sfx.play('buttJiggle', { pan: panOf(p.x), v: 0.9 }); BG.g = { x: p.x, y: p.y, lx: p.x, ly: p.y, dist: 0, gig: 0, n: 0, t: G.time }; return; }
        if (BG.sulking) { shop.butt.rattle(); sfx.play('locked', { pan: panOf(p.x) }); ui.toast('すねてて うごかない…'); return; }
      } else {
        const hs = ray.intersectObjects(shop.soft.levers.filter((l) => l.visible).map((l) => l.userData.knob), false);
        if (hs.length) { const i = hs[0].object.parent.userData.idx; if (i !== ST.softSel) { sfx.play('lever', { pan: panOf(p.x) }); this.select(i); } return; }
      }
      if (needVessel()) return;
      if (!st.canAdd()) { ui.toast(hasMachine('triple') ? 'これいじょうは のらない！' : '三段は「三段スタンド」が いるよ'); sfx.play('error'); return; }
      this.nozzle(v1); const sc = toScreen(v2.set(v1.x, v1.y - 0.08, v1.z));
      // (cx,cy) is only where sounds and pop-up words come from; the winding is read from the finger's own path (see move)
      this.f = { phase: poop ? 'charge' : 'flow', charge: 0, cx: sc.x, cy: sc.y, sw: null, topY0: st.topY(), t: 0, lastX: p.x, steamT: 0, ax: p.x, ay: p.y, dir: null, prevD: 0, pend: 0, span: 0, evT: G.time };
      cancelNext(); if (hooks.nudge) hooks.nudge(null); // making another one here: forget the "go there next" offer
      // the gauge climbs while the lever is held; it comes out when the finger sets off (or when the gauge is full)
      if (poop) { const dur = hasMachine('turbo') ? 1.6 : 2.3, f = this.f; f.chargeDur = dur; f.ox = p.x; f.oy = p.y; f.zone = 0; this.chg = sfx.play('buttCharge', { dur, pan: panOf(sc.x) }); shop.butt.setLever(1); shop.butt.setZone(0); }
      else this.begin();
    },
    begin() {
      const f = this.f, st = ST.stack, turbo = poop && hasMachine('turbo');
      // gauge zone -> what comes out: 1 thin and runny, 2 just right (glossy), 3 far too much (oversized)
      const z = poop ? zoneOf(f.charge) || 1 : 0, big = z === 3;
      let sp;
      if (poop) { sp = { gold: Math.random() < 1 / 14, z }; if (z === 1) sp.k = { tr: 0.0235, squash: 0.7, H: 0.1, R0: 0.055 }; else if (big) sp.k = BIGK; }
      else { const a = S.save.softA, b = S.save.softB; sp = ST.softSel === 0 ? { a } : ST.softSel === 2 ? { a: b } : { a, b }; }
      sp.phi0 = -Math.PI / 2; f.pend = 0; f.span = 0; f.fresh = true; f.hold = 0; f.back = 0;
      const fit = swirlFit(st, kind, (turbo ? 1.12 : 1) * (big ? 1.28 : 1), sp.k, big), sw = (f.sw = new Swirl(kind, sp, fit[0])); sw.bottom = fit[1]; st.addPiece(sw, 0, 0); f.phase = 'flow';
      if (poop) {
        sfx.stop(this.chg, 0.12); this.chg = null; shop.butt.state.held = f.charge;
        if (!sp.gold) { // colours and material numbers only (same shader as every other one)
          const m = sw.body.material;
          if (z === 2) { m.roughness = 0.3; m.clearcoat = 0.3; m.clearcoatRoughness = 0.12; m.envMapIntensity = 0.4; sw.cB.lerp(sw.cA, 0.35); } // (a thinner coat: the brown under it comes out brighter, the highlights sharper)
          else if (z === 1) { m.roughness = 0.3; sw.cA.lerp(sw.cB, 0.6); sw.cB.offsetHSL(0.012, 0, 0.07); }
        }
        f.fv = z === 1 ? 0.55 : big ? 1.25 : 1; f.fp = z === 1 ? 1.5 : big ? 0.8 : 1; f.zs = z === 1 ? 1.2 : big ? 1.3 : 1;
        sfx.play(z === 1 ? 'buttThin' : 'buttStart', { pan: panOf(f.cx), v: turbo || big ? 1 : 0.8 }); if (big) sfx.play('buttBurst', { pan: panOf(f.cx) });
        shop.butt.setOpen(1); shop.butt.setFlow(1); shop.butt.setCharge(0); shop.butt.jiggle(big ? 1.4 : 0.7);
        this.flowL = sfx.loop('buttFlow', { v: 0.8 * f.fv, pan: panOf(f.cx), turbo: turbo || big }); rig.shake = big ? 0.03 : turbo ? 0.02 : 0.01;
        T.stream.material.color.setHex(sp.gold ? 0xf2c230 : 0x6e431f); T.stream.material.roughness = 0.4;
      } else {
        sfx.play('lever', { pan: panOf(f.cx) }); sfx.play('softStart', { pan: panOf(f.cx) }); shop.soft.flow = 1;
        this.flowL = sfx.loop('softFlow', { v: 0.7, pan: panOf(f.cx) });
        T.stream.material.color.setHex(byId[sp.a].c); T.stream.material.roughness = 0.6;
      }
      T.stream.visible = true;
    },
    // The winding comes from the finger's path itself: every time the finger has travelled a little, the change of
    // its heading is added up (signed, so both ways work). No centre is involved, so circles of any size anywhere on
    // the screen wind the same. A resting or jittering finger never gets far enough to count, a straight stroke has
    // no change of heading, and the hairpin at the end of a back-and-forth wiggle is thrown away. (A bend of 2..2.6 rad
    // in one step is taken for a circle only when the step before bent the same way just as hard, i.e. the pointer
    // events are very sparse; anything nearer to a full reversal cannot be told from a wiggle and never counts.)
    move(p) {
      if (poop && BG.g) { buttStroke(p); return; }
      const f = this.f; if (!f) return; f.lastX = p.x;
      if (f.phase === 'charge' && !f.go && Math.hypot(p.x - f.ox, p.y - f.oy) > swirlStep() * 2.5) f.go = true; // the finger sets off
      const dx = p.x - f.ax, dy = p.y - f.ay;
      if (dx * dx + dy * dy < swirlStep() ** 2) return;
      const th = Math.atan2(dy, dx);
      if (f.dir !== null) {
        let d = th - f.dir; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
        const a = Math.abs(d), ok = a < 2 || (a < 2.6 && f.prevD * d > 0 && Math.abs(f.prevD) > 1.2); f.prevD = d;
        if (ok && f.phase === 'flow') {
          f.pend += d; f.fresh = false; f.span = clamp(G.time - f.evT, 0, 0.25); swirlGuideTurn(a);
        }
      }
      f.dir = th; f.ax = p.x; f.ay = p.y; f.evT = G.time;
    },
    up() {
      if (poop && BG.g) { const g = BG.g; BG.g = null; if (g.dist < 16 && G.time - g.t < 0.4) buttTap(g); return; }
      const f = this.f; if (!f) return;
      if (f.phase === 'charge') { this.uncharge(); sfx.play('buttEnd', { pitch: 1.5, vol: 0.4 }); ui.setHint(f.charge < ZN[0] ? '…ひっこんだ。もっと ながく おさえて！' : '…ひっこんだ。おしたまま ゆびを ぐるぐる！'); return; }
      this.finish(false);
    },
    uncharge() { this.f = null; sfx.stop(this.chg, 0.1); this.chg = null; shop.butt.setCharge(0); shop.butt.setLever(0); shop.butt.setZone(0); },
    finish(over) {
      const f = this.f; if (!f || !f.sw) return; this.f = null;
      const st = ST.stack, sw = f.sw, pan = panOf(f.cx);
      if (this.flowL) { this.flowL.stop(0.1); this.flowL = null; }
      T.stream.visible = false;
      if (poop) { shop.butt.setOpen(0); shop.butt.setFlow(0); shop.butt.setLever(0); shop.butt.setZone(0); shop.butt.state.held = 0; shop.butt.jiggle(1); } else shop.soft.flow = 0;
      if (sw.t < 0.07) { // just a dab: take it back
        st.pieces.pop(); sw.group.parent && sw.group.parent.remove(sw.group); sw.dispose(); st.hasContent = st.pieces.length > 0;
        sfx.play(poop ? 'buttEnd' : 'softEnd', { pan, vol: 0.5, pitch: 1.3 });
      } else {
        // the winding score counts for the judging; the gauge zone moves it: runny -45 %, just right closes 60 % of the gap to perfect, oversized -20 %
        const z = poop ? sw.sp.z : 0, q0 = sw.quality(), q = z === 1 ? q0 * 0.55 : z === 2 ? q0 + (1 - q0) * 0.6 : z === 3 ? q0 * 0.8 : q0;
        sw.finish(); sw.zq = q; st.stats.swirlQ.push(q); st.bounce(sw, z === 3 ? 2 : 1.2);
        sfx.play(poop ? 'buttEnd' : 'softEnd', { pan });
        if (poop) {
          sw.steamT = z === 2 ? 30 : z === 1 ? 5 : 14; S.save.poops = (S.save.poops || 0) + 1; poopNote.z = z;
          sfx.play('steam', { pan, delay: 0.35 });
          sw.group.getWorldPosition(v1);
          if (z === 2) { sfx.play('buttGloss', { pan, delay: 0.25 }); steam(v2.set(v1.x, v1.y + sw.height * 0.8, v1.z), 4, { alpha: 0.5 }); if (!sw.sp.gold) sparkle(v2.set(v1.x, v1.y + 0.1, v1.z), 9, 0xfff6c8, 0.1); }
          else if (z === 3) { // lands with a splat
            sfx.play('splat', { pan, delay: 0.06 }); rig.shake = 0.03; shop.butt.jiggle(1.6);
            for (let i = 0; i < 7; i++) { const a = rand(0, TAU), sp = rand(0.25, 0.6); spawnSprite('puff', v2.set(v1.x, v1.y + 0.03, v1.z), { size: rand(0.018, 0.034), life: rand(0.45, 0.8), vel: v3.set(Math.cos(a) * sp, rand(0.5, 1.1), Math.sin(a) * sp * 0.5), grow: 0.7, alpha: 0.95, color: sw.sp.gold ? 0xf2c230 : 0x7a4a22, grav: 3.2 }); }
          }
          if (sw.sp.gold) { sfx.play('gold', { pan, delay: 0.2 }); sparkle(v2.set(v1.x, v1.y + 0.1, v1.z), 16, 0xffe680, 0.12); ui.toast('き、金の……！！'); }
        }
        if (over) { sfx.play('overflow', { pan }); ui.toast(poop ? 'だしすぎ！！' : 'あふれた！'); }
        else if (z === 1) ui.float('ゆるい…', f.cx, f.cy - 120, '#b08a4e');
        else if (z === 3) { if (!sw.sp.gold) ui.toast('どばぁっ… でっかい！！'); }
        else if (z === 2) ui.float(q0 > 0.8 && sw.t > 0.7 ? 'つやつや！ みごとな とぐろ！' : 'つやつや！', f.cx, f.cy - 120, '#2fae6c');
        else if (q0 > 0.8 && sw.t > 0.7) { ui.float('きれいに まけた！', f.cx, f.cy - 120, '#4fbf8a'); }
        if (hooks.onChange) hooks.onChange();
      }
      this.place(false); const from = st.root.position.clone(), to = this.rest.clone();
      tween(0.4, (e) => st.root.position.lerpVectors(from, to, e), { ease: ease.outBack });
      // stay at the machine with the result in view; say what the order still needs (and go there only if something is missing)
      const here = poop ? 'butt' : 'soft';
      if (poop && ST.cur === here) ui.setHint(BUTT_HINT);
      if (sw.t >= 0.07 && ST.cur === here) { pieceDone(here, 'swirl'); this.guide(); }
    },
    update(dt) {
      const f = this.f, st = ST.stack;
      if (ST.cur === (poop ? 'butt' : 'soft')) swirlGuideUpdate(dt, poop ? 5.2 : 7.4);
      if (poop) for (const p of st.pieces) if (p.steamT > 0) { p.steamT -= dt; p.steamAcc = (p.steamAcc || 0) + dt; if (p.steamAcc > 0.28) { p.steamAcc = 0; p.group.getWorldPosition(v1); v1.y += (p.height || 0.1) * 0.9; steam(v1, 1, { alpha: 0.35 * Math.min(1, p.steamT / 5) }); } }
      if (poop) {
        const b = shop.butt; if (BG.cool > 0) BG.cool -= dt;
        if (BG.sulking && b.state.sulkT <= 0) { // in a good mood again
          BG.sulking = false; b.jiggle(0.8); G.wake(0.9);
          if (ST.cur === 'butt') { sfx.play('buttOk', { vol: 0.8 }); ui.setHint(BUTT_HINT); }
        }
        if (ST.cur === 'butt' && !f && !BG.g && !BG.sulking && !ui.modalOpen && !S.busy && (BG.idle -= dt) <= 0) { // an idle twitch, now and then
          BG.idle = rand(9, 16); b.twitch(); sfx.play('buttIdle', { vol: 0.55 }); G.wake(0.9);
        }
      }
      if (!f) return;
      f.t += dt;
      if (f.phase === 'charge') {
        f.charge = Math.min(1, f.charge + dt / f.chargeDur); shop.butt.setCharge(f.charge); rig.shake = 0.003 + 0.007 * f.charge * f.charge;
        const z = zoneOf(f.charge);
        if (z !== f.zone) { f.zone = z; shop.butt.setZone(z); sfx.play('gauge', { z, pan: panOf(f.cx) }); ui.setHint(z === 1 ? 'まだ ゆるい… もうすこし ためる？' : z === 2 ? 'いまだ！ ぐるぐる！' : 'ためすぎ！！'); }
        if (f.charge >= 1 || (f.go && z > 0)) this.begin();
        return;
      }
      const sw = f.sw, K = sw.K, turbo = poop && hasMachine('turbo');
      // hand the turning over evenly across the time between two pointer events (they can be sparse), not in one lump
      let dPhi = 0; if (f.pend) { dPhi = f.span > dt ? f.pend * (dt / f.span) : f.pend; f.pend -= dPhi; f.span = Math.max(0, f.span - dt); }
      // The very first moment: which way and how fast the hand turns is only known once the finger has travelled two
      // short stretches. Squeezing out a straight stub meanwhile and then bending it sharply made a ragged start, so
      // the ice hangs back for that moment (0.2 s for a resting finger, at most 0.5 s for one on its way) and then
      // catches up at double speed, wound the way the hand turns by then.
      let dT = (dt / K.sec) * (turbo ? 1.5 : 1) * (f.zs || 1), r = 0;
      if (f.fresh && (f.hold < 0.2 || (f.hold < 0.5 && f.dir !== null && G.time - f.evT < 0.3))) { f.hold += dt; f.back += dT; }
      else {
        if (f.back > 0) { const ex = Math.min(f.back, dT); f.back -= ex; dPhi *= (dT + ex) / dT; dT += ex; }
        r = sw.feed(dT, dPhi);
      }
      if (r === 2) { if (poop) { sfx.play('buttLand', { pan: panOf(f.cx) }); shop.butt.jiggle(0.35); } }
      // keep the growing head right under the nozzle: the cone circles and sinks
      this.nozzle(v1); const gap = poop ? 0.045 : 0.03;
      v2.set(v1.x - sw.head.x, v1.y - gap - (f.topY0 + sw.head.y + sw.tubeR(sw.t) * 0.6), v1.z - sw.head.z);
      st.root.position.lerp(v2, 1 - Math.exp(-30 * dt));
      // stream from the nozzle to the head
      sw.group.getWorldPosition(v3); v3.add(v2.copy(sw.head)); const len = Math.max(0.004, v1.y - v3.y), tr = Math.max(sw.tubeR(sw.t), sw.tubeR(0.03) * Math.min(1, f.hold / 0.15)) * 0.82;
      T.stream.position.set(v1.x, v1.y - len / 2, v1.z); T.stream.scale.set(tr * (1 + Math.sin(G.time * 40) * 0.05), len, tr);
      if (this.flowL) this.flowL.set({ v: (0.55 + Math.min(0.45, Math.abs(sw.phiAbs) * 0.002 + Math.sin(G.time * 9) * 0.1)) * (f.fv || 1), pan: panOf(f.lastX), pitch: (1 + sw.t * 0.15) * (f.fp || 1) });
      if (poop) rig.shake = Math.max(rig.shake, f.zs > 1.25 ? 0.009 : turbo ? 0.006 : 0.003);
      if (sw.full) { f.over = (f.over || 0) + dt; if (f.over > 0.45) this.finish(true); }
    },
    leave() {
      if (this.f) { if (this.f.phase === 'charge') this.uncharge(); else this.finish(false); }
      if (poop) BG.g = null;
      if (this.hum) { this.hum.stop(0.2); this.hum = null; }
      T.stream.visible = false; swirlGuideHide();
    },
  };
  return st8;
}
export function refreshSoftLabels() {
  const a = byId[S.save.softA], b = byId[S.save.softB];
  shop.soft.setLabel(0, a.name, a.neta); shop.soft.setLabel(1, 'ミックス', false); shop.soft.setLabel(2, b.name, b.neta);
  shop.soft.labels[1].visible = hasMachine('twist');
}

// ---------------------------------------------------------------------------
// トッピング: sprinkle / place / stick / pour
// ---------------------------------------------------------------------------
const KIND_LABEL = { sprinkle: 'ふる', place: 'のせる', stick: 'さす', pour: 'かける' };
const air = []; // grains in flight
const runners = []; // sauce running down
const topSt = {
  s: null, loop: null, emit: 0, mem: {}, wantKey: '', poll: 0,
  enter() {
    const tp = topPose(); rig.go('top', 0.75, tp);
    const w = wantTops(); if (w.length && !w.some((id) => byId[id].kind === ST.topCat)) ST.topCat = byId[w[0]].kind; // open what the order still needs
    this.cat(ST.topCat);
    if (!ST.stack.hasContent) ui.setHint('さきに アイスを つくろう');
  },
  // fixed bar: [ふる][のせる][さす][かける] categories + [まわす]; the cards below belong to the open category
  tray(show) {
    const w = wantTops(); this.wantKey = w.join();
    const items = [{ id: '_spin', label: 'まわす', ic: 'spin', pin: 'r', sound: 'tap' }];
    for (const t of owned('topping')) items.push({ id: t.id, cat: t.kind, label: t.name, icon: getIcon('topping', t.id), color: colorOf('topping', t.id), sel: ST.topSel === t.id, neta: t.neta, badge: w.includes(t.id) ? 'ちゅうもん' : '', badgeK: 1 });
    ui.setTray(items, (id) => this.pick(id), {
      cats: Object.keys(KIND_LABEL).map((k) => ({ id: k, label: KIND_LABEL[k], dot: w.some((id) => byId[id].kind === k) })), cat: ST.topCat, onCat: (k) => this.cat(k),
      show: show && (w.find((id) => byId[id].kind === ST.topCat) || ST.topSel),
    });
  },
  // open a category; the selection follows it (what was last used there, or nothing) so the lit card is always on screen
  cat(k) {
    ST.topCat = k; let id = ST.topSel;
    if (id && (byId[id].kind !== k || !has('topping', id))) id = ST.topSel = this.mem[k] && has('topping', this.mem[k]) ? this.mem[k] : null;
    this.tray(true); this.hint(id);
  },
  hint(id) {
    const k = id && byId[id].kind;
    ui.setHint(!k ? 'したの トレーから えらんで、アイスに タッチ！' : k === 'sprinkle' ? 'アイスの うえで ゆびを ふりふり！' : k === 'pour' ? 'アイスの うえで ゆびを うごかして かけよう' : k === 'stick' ? 'さしたい ところに タッチ！' : 'のせたい ところに タッチして はなす');
  },
  pick(id) {
    if (id === '_spin') { const sw = ST.stack.sway, r0 = sw.rotation.y; tween(0.5, (e) => { sw.rotation.y = r0 + e * (Math.PI / 2); }, { ease: ease.outBack }); return; }
    ST.topSel = id; this.mem[byId[id].kind] = id; ui.traySelect(id); this.hint(id);
  },
  // finger -> point on the vertical plane through the stack axis
  planePt(p, out) { plane.set(v1.set(0, 0, -1), shop.WORK.z); setRay(p.x, p.y); return ray.ray.intersectPlane(plane, out); },
  down(p) {
    if (this.s) return; const st = ST.stack, id = ST.topSel;
    if (!st.hasContent) { ui.toast('さきに アイスを つくろう'); sfx.play('error'); return; }
    if (!id) { ui.toast('したの トレーから えらんでね'); return; }
    const def = byId[id];
    const s = (this.s = { id, def, kind: def.kind, t: p.t, x: p.x, y: p.y, speed: 0, n: 0 });
    if (def.kind === 'place' || def.kind === 'stick') {
      let count = 0; for (const pc of st.pieces) count += pc.tops.length;
      if (count >= 26) { ui.toast('もう のせる ばしょが ない！'); sfx.play('error'); this.s = null; return; }
      s.obj = buildTopping(id); s.spin = rand(0, TAU); G.scene.add(s.obj); sfx.play('pickup', { pan: panOf(p.x) });
      this.follow(p);
    } else {
      T.held.clear(); const tool = buildTool(id); T.held.add(tool); T.held.visible = true; T.held.rotation.set(0, 0, 0);
      if (def.kind === 'sprinkle') this.loop = sfx.loop('shake', { v: 0, mat: def.mat, pan: panOf(p.x) });
      else { this.loop = sfx.loop('pour', { v: 0.7, mat: def.mat, pan: panOf(p.x) }); T.pour.material.color.setHex(def.c); }
      this.hold(p);
    }
  },
  follow(p) { // place / stick preview
    const s = this.s, st = ST.stack; setRay(p.x, p.y);
    const h = st.hit(ray); s.hit = h;
    if (h) {
      s.obj.position.copy(h.point);
      const n = s.kind === 'stick' ? v1.copy(h.normal).lerp(UP, 0.35).normalize() : h.normal;
      q1.setFromUnitVectors(UP, n); q2.setFromAxisAngle(UP, s.spin); s.obj.quaternion.copy(q1).multiply(q2);
      s.obj.scale.setScalar(1.12);
    } else if (this.planePt(p, v2)) { s.obj.position.copy(v2); s.obj.position.z -= 0.09; s.obj.quaternion.setFromAxisAngle(UP, s.spin); s.obj.scale.setScalar(1.25); }
  },
  hold(p) { // sprinkle / pour tool follows the finger, above the ice
    const s = this.s; if (!this.planePt(p, v2)) return;
    const top = CT + ST.stack.topY();
    s.px = v2.x; s.py = Math.max(v2.y + 0.07, Math.min(top + 0.05, v2.y + 0.2)); s.pz = shop.WORK.z - 0.035;
    T.held.position.set(s.px, s.py, s.pz);
  },
  move(p) {
    const s = this.s; if (!s) return;
    const dt = Math.max(0.008, p.t - s.t), d = Math.hypot(p.x - s.x, p.y - s.y);
    s.speed = lerp(s.speed, d / dt, 0.5); s.x = p.x; s.y = p.y; s.t = p.t;
    if (s.obj) this.follow(p); else this.hold(p);
  },
  up(p) {
    const s = this.s; if (!s) return; this.s = null;
    if (this.loop) { this.loop.stop(0.1); this.loop = null; }
    T.held.visible = false; T.pour.visible = false;
    if (!s.obj) { if (hooks.onChange) hooks.onChange(); return; }
    const st = ST.stack, h = s.hit, pan = panOf(p.x);
    if (h && h.piece) {
      const piece = h.piece, o = s.obj;
      piece.group.attach(o); piece.tops.push({ id: s.id, obj: o });
      piece.group.getWorldPosition(v1); st.addWeight(piece, s.def.w, h.point.x - v1.x, h.point.z - v1.z);
      const sc0 = o.scale.x / 1.12; tween(0.35, (e) => o.scale.setScalar(sc0 * (1.12 + (1 - e) * 0.25 - 0.12 * e)), { ease: ease.outElastic });
      st.bounce(piece, 0.5 + s.def.w * 2); st.kick(((h.point.x - st.root.position.x) / 0.08) * s.def.w * 1.2, rand(-0.2, 0.2) * s.def.w);
      sfx.play(s.kind === 'stick' ? 'stick' : 'place', { mat: s.def.mat, pan });
      if (s.id === 'ireba' && o.userData.jaw) ST.chatter.push({ jaw: o.userData.jaw, t: 1.1 });
      if (s.id === 'candle' && o.userData.flame) ST.flames.push(o.userData.flame);
      if (hooks.onChange) hooks.onChange();
    } else {
      sfx.play('miss', { pan }); const o = s.obj;
      addDebris(o, v1.set(rand(-0.2, 0.2), 0.3, -0.3), CT, { radius: 0.02, squash: false, bounce: 0.4, life: 1.2 });
    }
  },
  update(dt) {
    const s = this.s, st = ST.stack;
    // falling grains
    for (let i = air.length - 1; i >= 0; i--) {
      const a = air[i]; a.vy -= 5.5 * dt; a.m.position.y += a.vy * dt; a.m.rotation.x += dt * 9;
      if (a.m.position.y <= a.ty) {
        G.scene.remove(a.m); air.splice(i, 1);
        if (a.piece && st.pieces.includes(a.piece)) {
          const g = a.piece.group; g.updateWorldMatrix(true, false);
          v1.copy(a.hp); g.worldToLocal(v1); q1.copy(g.getWorldQuaternion(q2)).invert(); v2.copy(a.hn).applyQuaternion(q1);
          if (a.piece.addGrain(a.id, v1, v2, 1.25)) { g.getWorldPosition(v3); st.addWeight(a.piece, a.def.w * 0.1, a.hp.x - v3.x, a.hp.z - v3.z); sfx.play('sprinkleHit', { mat: a.def.mat, pan: panOfWorld(a.hp), vol: 0.6 }); }
        }
      }
    }
    // sauce runners creep downhill
    for (let i = runners.length - 1; i >= 0; i--) {
      const r = runners[i]; r.t -= dt; if (r.t > 0) continue; r.t = 0.045;
      if (!st.pieces.includes(r.piece) || r.steps-- <= 0) { runners.splice(i, 1); continue; }
      // tangent of gravity on the surface
      v1.copy(DOWN).addScaledVector(r.n, -DOWN.dot(r.n)); if (v1.lengthSq() < 0.01) { runners.splice(i, 1); continue; } v1.normalize();
      v2.copy(r.p).addScaledVector(v1, r.size * 0.9).addScaledVector(r.n, 0.03);
      ray.set(v2, v3.copy(r.n).negate()); ray.far = 0.08; const h = st.hit(ray); ray.far = Infinity;
      if (!h || h.piece !== r.piece) { runners.splice(i, 1); continue; }
      r.p.copy(h.point); r.n.copy(h.normal); r.size *= 0.93; addSauceAt(r.piece, r.id, h.point, h.normal, r.size);
    }
    for (let i = ST.chatter.length - 1; i >= 0; i--) { const c = ST.chatter[i]; c.t -= dt; c.jaw.rotation.x = c.t > 0 ? -0.42 * (0.5 + 0.5 * Math.sin(c.t * 46)) : -0.42; if (c.t <= 0) ST.chatter.splice(i, 1); }
    for (const fl of ST.flames) fl.scale.set(1 + Math.sin(G.time * 23) * 0.12, 1 + Math.sin(G.time * 17 + 1) * 0.18, 1);
    if (!s && S.order && ST.cur === 'top' && (this.poll -= dt) < 0) { this.poll = 0.4; if (wantTops().join() !== this.wantKey) this.tray(); } // a wanted topping landed: update the marks
    if (!s || s.obj) return;
    s.speed = Math.max(0, s.speed - dt * 900);
    if (s.kind === 'sprinkle') {
      const v = clamp(s.speed / 600, 0, 1); if (this.loop) this.loop.set({ v, pan: panOf(s.x) });
      T.held.rotation.z = Math.sin(G.time * 38) * 0.35 * v; T.held.position.y = s.py + Math.abs(Math.sin(G.time * 38)) * 0.012 * v;
      this.emit += dt * v * 46;
      while (this.emit >= 1) {
        this.emit -= 1;
        v1.set(s.px + rand(-0.028, 0.028), s.py, s.pz + rand(-0.05, 0.04)); ray.set(v1, DOWN); const h = st.hit(ray);
        const g = buildSprinkleCached(s.id);
        const m = new THREE.Mesh(g.geometry, g.matFor()); m.scale.setScalar(g.size * 1.25); m.position.copy(v1); m.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3)); G.scene.add(m);
        air.push({ m, vy: -0.2, ty: h ? h.point.y : CT, piece: h ? h.piece : null, hp: h ? h.point : null, hn: h ? h.normal : null, id: s.id, def: s.def });
        if (air.length > 70) { const o = air.shift(); G.scene.remove(o.m); }
      }
    } else if (s.kind === 'pour') {
      T.held.rotation.z = 0.5;
      v1.set(s.px, s.py, s.pz); ray.set(v1, DOWN); const h = st.hit(ray), ty = h ? h.point.y : CT;
      T.pour.visible = true; const len = Math.max(0.005, v1.y - ty); T.pour.position.set(v1.x, v1.y - len / 2, v1.z); T.pour.scale.set(1 + Math.sin(G.time * 30) * 0.15, len, 1);
      s.acc = (s.acc || 0) + dt;
      if (h && h.piece && s.acc > 0.035) {
        s.acc = 0; const size = rand(0.0075, 0.0105);
        addSauceAt(h.piece, s.id, h.point, h.normal, size);
        h.piece.group.getWorldPosition(v3); st.addWeight(h.piece, s.def.w * 0.2, h.point.x - v3.x, h.point.z - v3.z);
        if (runners.length < 14 && Math.random() < 0.5) runners.push({ piece: h.piece, id: s.id, p: h.point.clone(), n: h.normal.clone(), size, steps: 4 + Math.floor(Math.random() * (s.def.mat === 'thin' ? 16 : s.def.mat === 'mayo' ? 3 : 9)), t: 0.05 });
      }
      if (this.loop) this.loop.set({ v: 0.6 + clamp(s.speed / 900, 0, 0.4), pan: panOf(s.x) });
    }
  },
  leave() { if (this.s) this.up({ x: G.w / 2, y: G.h / 2 }); for (const a of air) G.scene.remove(a.m); air.length = 0; runners.length = 0; },
};
function buildSprinkleCached(id) {
  const c = ST._sp || (ST._sp = {});
  if (c[id]) return c[id];
  const src = buildSprinkle(id);
  const mats = src.colors.map((col) => { const m = src.material.clone(); m.color.setHex(col); return m; });
  return (c[id] = { geometry: src.geometry, size: src.size, matFor: () => mats[Math.floor(Math.random() * mats.length)] });
}
function addSauceAt(piece, id, wp, wn, size) {
  const g = piece.group; g.updateWorldMatrix(true, false);
  v1.copy(wp); g.worldToLocal(v1); q1.copy(g.getWorldQuaternion(q2)).invert(); v2.copy(wn).applyQuaternion(q1);
  piece.addSauce(id, v1, v2, size / Math.max(0.5, g.scale.x));
}

export function updateStations(dt) {
  const h = handlers[ST.cur];
  ST.stack.update(dt);
  for (const k in handlers) { const o = handlers[k]; if (o.update && (o === h || k === 'mix' || k === 'butt' || k === 'top' || k === 'work')) o.update(dt); }
}
// build an ice cream automatically (tests / debug / previews)
export function autoBuild(spec) {
  const st = ST.stack; st.setVessel(spec.vessel || 'cone'); st.maxPieces = 3;
  for (const p of spec.pieces || []) {
    if (p.type === 'scoop') st.addPiece(new Scoop(p), 0, 0);
    else { // the same size and seat as one made by hand (z: 3 = the oversized one of the back machine)
      const kind = p.type === 'soft' ? 'soft' : 'poop', big = p.z === 3, k = big ? BIGK : null, fit = swirlFit(st, kind, big ? 1.28 : 1, k, big);
      const sw = new Swirl(kind, kind === 'soft' ? { a: p.a, b: p.b } : { gold: !!p.gold, k }, fit[0]); sw.bottom = fit[1]; st.addPiece(sw.auto(1), 0, 0);
    }
  }
  stackHome();
  const tops = Array.isArray(spec.toppings) ? spec.toppings : Object.keys(spec.toppings || {});
  st.root.updateMatrixWorld(true);
  tops.forEach((id, i) => {
    const def = byId[id], top = st.top; if (!top) return;
    const a = i * 2.4 + 0.5, wp = top.group.getWorldPosition(new THREE.Vector3());
    const from = new THREE.Vector3(wp.x + Math.cos(a) * 0.03, wp.y + 0.4, wp.z + Math.sin(a) * 0.03);
    ray.set(from, DOWN); const h = st.hit(ray); if (!h) return;
    if (def.kind === 'place' || def.kind === 'stick') { const o = buildTopping(id); o.position.copy(h.point); o.quaternion.setFromUnitVectors(UP, h.normal); G.scene.add(o); h.piece.group.attach(o); h.piece.tops.push({ id, obj: o }); }
    else if (def.kind === 'sprinkle') { for (let k = 0; k < 30; k++) { ray.set(new THREE.Vector3(wp.x + rand(-0.05, 0.05), wp.y + 0.4, wp.z + rand(-0.05, 0.05)), DOWN); const hh = st.hit(ray); if (!hh) continue; const g = hh.piece.group; const lp = g.worldToLocal(hh.point.clone()); hh.piece.addGrain(id, lp, hh.normal, 1.25); } }
    else { for (let k = 0; k < 24; k++) { ray.set(new THREE.Vector3(wp.x + rand(-0.04, 0.04), wp.y + 0.4, wp.z + rand(-0.04, 0.04)), DOWN); const hh = st.hit(ray); if (hh) addSauceAt(hh.piece, id, hh.point, hh.normal, 0.01); } }
  });
  if (hooks.onChange) hooks.onChange();
}
