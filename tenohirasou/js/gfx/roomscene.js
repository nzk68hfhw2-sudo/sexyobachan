// One resident's room as a little open box: walls, floor, ten pieces of furniture, and the places
// where the resident can stand, sit or lie to do things.
import * as THREE from '../three.js';
import { clayMaterial } from './clay.js';
import { blob, jitter, tint, merge, xform } from './geo.js';
import { box } from './props.js';
import { buildFurniture } from './props2.js';
import { buildFood } from './foodmodels.js';
import { propMaterial } from './studio.js';
import { surfaceTexture } from './surfaces.js';
import { PHASE_LOOK } from './diorama.js';
import { FURNI_BY_ID, SURF_BY_ID, fcolors } from '../data/interior.js';

export const ROOM = { W: 4.0, D: 3.2, H: 2.5, T: 0.14 };
const hw = ROOM.W / 2, hd = ROOM.D / 2;
// where each slot goes. snap: push the piece against a wall after rotating (x: -1 left wall, z: -1 back wall)
export const ANCHOR = {
  bed: { x: -1.45, z: -0.58, rot: -Math.PI / 2, snap: { x: -1, z: -1 } },
  storage: { x: -0.35, z: -1.3, snap: { z: -1 } },
  plant: { x: 0.36, z: -1.26 },
  seat: { x: 1.22, z: -1.2, snap: { z: -1 } },
  table: { x: 1.05, z: 0.72 },
  lamp: { x: 1.72, z: -0.3 },
  rug: { x: -0.2, z: 0.45 },
  hobby: { x: -1.5, z: 0.98, rot: Math.PI / 3 },
  window: { x: -1.4, y: 1.62, wall: 1 },
  wall: { x: 1.22, y: 1.78, wall: 1 },
};
const SHELL = '#efe2c8', TRIM = '#e2d0ae';

function plane(w, h, tile, flipV = false) {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / tile[0]), tile[1] ? uv.getY(i) * (h / tile[1]) : uv.getY(i));
  return g;
}

export class RoomScene {
  constructor(dio) {
    this.dio = dio;
    this.group = new THREE.Group();
    this.slots = {};        // slot -> { mesh, meta, pos: {x, z}, rot }
    this.room = null;
    this.mats = { wall: clayMaterial('#ffffff', { amp: 0.0025, mottle: 0.04 }), floor: clayMaterial('#ffffff', { amp: 0.002, mottle: 0.04, rough: 0.8 }), shell: clayMaterial(SHELL, { amp: 0.004 }) };
    dio.frame = { w: ROOM.W + 1.0, h: 4.15, cy: 1.02, cz: 0.1 };
    dio.pivot.add(this.group);
  }
  build(room, phase = 2) {
    this.room = JSON.parse(JSON.stringify(room)); this.phase = phase;
    const g = this.group;
    // the clay shell: floor slab and three walls
    const T = ROOM.T;
    const shell = merge([
      jitter(box(ROOM.W + T * 2, 0.16, ROOM.D + T, [0, -0.16, -T / 2], { n: 9, b: 0.03 }), 0.004, 2, 1),
      jitter(box(ROOM.W + T * 2, ROOM.H, T, [0, 0, -hd - T / 2], { n: 9, b: 0.03 }), 0.004, 2, 2),
      jitter(box(T, ROOM.H, ROOM.D, [-hw - T / 2, 0, 0], { n: 9, b: 0.03 }), 0.004, 2, 3),
      jitter(box(T, ROOM.H, ROOM.D, [hw + T / 2, 0, 0], { n: 9, b: 0.03 }), 0.004, 2, 4),
    ]);
    const sm = new THREE.Mesh(shell, this.mats.shell); sm.castShadow = true; sm.receiveShadow = true; g.add(sm);
    const base = merge([box(ROOM.W, 0.09, 0.03, [0, 0, -hd + 0.015], { b: 0.008 }), box(0.03, 0.09, ROOM.D, [-hw + 0.015, 0, 0], { b: 0.008 }), box(0.03, 0.09, ROOM.D, [hw - 0.015, 0, 0], { b: 0.008 })]);
    const bm = new THREE.Mesh(base, clayMaterial(TRIM, { amp: 0.003 })); bm.userData.ownMat = true; bm.receiveShadow = true; g.add(bm);
    this.wallMeshes = [];
    this._surfaces();
    for (const slot in ANCHOR) this.setFurni(slot, this.room.f[slot]);
    // a blanket bump that appears while someone sleeps in the bed
    const mg = blob(0.47, 0.3, 0.76, [0, 0, 0], null, 14, 8); jitter(mg, 0.012, 3, 5);
    this.mound = new THREE.Mesh(mg, clayMaterial('#ffffff', { amp: 0.004 })); this.mound.userData.ownMat = true; this.mound.castShadow = true; this.mound.visible = false; g.add(this.mound);
    this._mound();
    // lamp glow for evenings and nights
    this.lampLight = new THREE.PointLight('#ffd9a0', 0, 5.5, 1.6); g.add(this.lampLight);
    this.setPhase(phase);
  }
  _surfaces() {
    const g = this.group;
    for (const m of this.wallMeshes) { g.remove(m); m.geometry.dispose(); m.material.dispose(); }
    this.wallMeshes = [];
    const w = surfaceTexture(SURF_BY_ID[this.room.wall]), f = surfaceTexture(SURF_BY_ID[this.room.floor]);
    const add = (geo, base, tex, pos, rot) => { const mat = base.clone(); mat.map = tex; mat.onBeforeCompile = base.onBeforeCompile; mat.customProgramCacheKey = base.customProgramCacheKey; const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.receiveShadow = true; m.userData.ownMat = true; g.add(m); this.wallMeshes.push(m); return m; };
    add(plane(ROOM.W, ROOM.H, w.tile), this.mats.wall, w.tex, [0, ROOM.H / 2, -hd + 0.004], [0, 0, 0]);
    add(plane(ROOM.D, ROOM.H, w.tile), this.mats.wall, w.tex, [-hw + 0.004, ROOM.H / 2, 0], [0, Math.PI / 2, 0]);
    add(plane(ROOM.D, ROOM.H, w.tile), this.mats.wall, w.tex, [hw - 0.004, ROOM.H / 2, 0], [0, -Math.PI / 2, 0]);
    this.floorMesh = add(plane(ROOM.W, ROOM.D, f.tile), this.mats.floor, f.tex, [0, 0.004, 0], [-Math.PI / 2, 0, 0]);
  }
  setSurface(kind, id) { this.room[kind] = id; this._surfaces(); }
  setFurni(slot, pick) {
    const a = ANCHOR[slot], it = FURNI_BY_ID[pick[0]], g = this.group;
    const old = this.slots[slot];
    if (old) { g.remove(old.mesh); old.mesh.geometry.dispose(); this.dio.picks = this.dio.picks.filter((p) => p.object !== old.mesh); }
    this.room.f[slot] = [pick[0], pick[1]];
    const L = PHASE_LOOK[this.phase] || PHASE_LOOK[2];
    const { geo, meta } = buildFurniture(it.tpl, it.p, fcolors(it.pal, pick[1]), { sky: L.sky, night: this.phase === 0 });
    const rot = a.rot || 0;
    if (rot) geo.rotateY(rot);
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    let x = a.x, z = a.z || 0, y = a.y || 0;
    if (a.wall) z = -hd + 0.006;
    if (a.snap) { if (a.snap.x < 0) x = -hw + 0.03 - bb.min.x; if (a.snap.z < 0) z = -hd + 0.03 - bb.min.z; }
    const mesh = new THREE.Mesh(geo, propMaterial());
    mesh.position.set(x, y, z); mesh.castShadow = slot !== 'rug'; mesh.receiveShadow = true;
    g.add(mesh);
    this.slots[slot] = { mesh, meta: meta || {}, pos: { x, z, y }, rot, it, pick: [pick[0], pick[1]] };
    this.dio.addPick(mesh, { slot });
    if (slot === 'bed' && this.mound) this._mound();
    if (slot === 'lamp' && this.lampLight) this.setPhase(this.phase);
    return this.slots[slot];
  }
  _mound() {
    const b = this.slots.bed; if (!b) return;
    this.mound.position.set(b.pos.x, (b.meta.top || 0.45) + 0.05, b.pos.z + 0.3);
    this.mound.material.color.set(fcolors(b.it.pal, b.pick[1])[0]);
  }
  setPhase(phase) {
    this.phase = phase;
    const l = this.slots.lamp;
    if (l && this.lampLight) { this.lampLight.position.set(l.pos.x - 0.1, (l.meta.light || 1.2) + 0.1, l.pos.z + 0.15); this.lampLight.intensity = phase === 0 ? 9 : phase === 3 ? 4 : 0; }
  }
  // a quick squash when a piece is tapped or swapped
  bounce(slot) { const s = this.slots[slot]; if (s) s.bounce = 0.35; }
  update(dt) {
    for (const k in this.slots) { const s = this.slots[k]; if (s.bounce > 0) { s.bounce -= dt; const t = Math.max(0, s.bounce) / 0.35, q = Math.sin(t * Math.PI * 3) * t * 0.08; s.mesh.scale.set(1 + q, 1 - q, 1 + q); if (s.bounce <= 0) s.mesh.scale.set(1, 1, 1); } }
  }
  // put a dish on the table (returns the mesh; remove with clearFood)
  showFood(id) {
    this.clearFood();
    const t = this.slots.table, geo = buildFood(id);
    this.food = new THREE.Mesh(geo, propMaterial()); this.food.castShadow = true;
    this.food.position.set(t.pos.x, (t.meta.top || 0.62) + 0.005, t.pos.z - 0.12); this.food.scale.setScalar(1.25);
    this.group.add(this.food);
    return this.food;
  }
  clearFood() { if (this.food) { this.group.remove(this.food); this.food.geometry.dispose(); this.food = null; } }

  // ---- where the resident can be. Every spot has a standing point; some add a seat or a bed.
  spots(char) {
    const S = this.slots, out = {};
    const t = S.table, st = S.seat, bd = S.bed, sg = S.storage, pl = S.plant, hb = S.hobby, rg = S.rug;
    const cz = t.pos.z + (t.meta.chairZ ?? -0.64);
    out.chair = { id: 'chair', x: t.pos.x - 0.58, z: cz + 0.12, yaw: 0, sit: { x: t.pos.x, z: cz, h: t.meta.seat ?? 0.4, yaw: 0 } };
    st.mesh.geometry.computeBoundingBox();
    const sb = st.mesh.geometry.boundingBox, sc = st.pos.z + (sb.min.z + sb.max.z) / 2;
    out.sofa = { id: 'sofa', x: st.pos.x - 0.25, z: st.pos.z + sb.max.z + 0.38, yaw: 0, sit: { x: st.pos.x, z: sc + 0.1, h: st.meta.seat ?? 0.36, yaw: 0 }, act: st.it.act };
    const hh = (char ? char.headHeight : 1.2) * 0.8, rz = (char ? char.rig.dims.rz : 0.2) * 0.8;      // actors are drawn at 0.8
    out.bed = { id: 'bed', x: bd.pos.x + 0.82, z: bd.pos.z + 0.25, yaw: -Math.PI / 2, lie: { x: bd.pos.x, z: bd.pos.z - 0.74 + hh, y: (bd.meta.top || 0.45) + rz * 0.6, yaw: 0 } };
    sg.mesh.geometry.computeBoundingBox();
    out.storage = { id: 'storage', x: sg.pos.x + 0.34, z: sg.pos.z + sg.mesh.geometry.boundingBox.max.z + 0.34, yaw: Math.PI + 0.78 };
    out.plant = { id: 'plant', x: pl.pos.x - 0.36, z: pl.pos.z + 0.5, yaw: Math.PI - 0.82 };
    out.window = { id: 'window', x: -0.72, z: -0.95, yaw: -2.3 };
    const hs = hb.meta.stand || [0, 0.62], c = Math.cos(hb.rot), s = Math.sin(hb.rot);
    const hx = hb.pos.x + hs[0] * c + hs[1] * s, hz = hb.pos.z - hs[0] * s + hs[1] * c;
    out.hobby = { id: 'hobby', x: Math.max(-hw + 0.4, Math.min(hw - 0.4, hx)), z: Math.min(hd - 0.2, hz), yaw: Math.atan2(hb.pos.x - hx, hb.pos.z - hz), act: hb.it.act };
    out.rug = { id: 'rug', x: rg.pos.x, z: rg.pos.z, yaw: 0 };
    out.front = { id: 'front', x: -0.15, z: 1.22, yaw: 0 };
    out.hub = { x: -0.2, z: 0.4 };
    return out;
  }
  dispose() {
    this.clearFood();
    for (const m of this.wallMeshes) m.material.dispose();
    for (const k in this.mats) this.mats[k].dispose();
  }
}
