// The room on screen: a diorama, the room in it, and the resident living their life.
import * as THREE from '../three.js';
import { Diorama, Actor } from './diorama.js';
import { RoomScene } from './roomscene.js';
import { dayPhase, statusOf } from '../model/life.js';

const REQ_ANIM = { hungry: ['hungry', 'hungry'], crave: ['think', 'hungry'], clothes: ['think', 'neutral'], hat: ['think', 'neutral'], goods: ['think', 'neutral'], room: ['peer', 'think'], photo: ['wave', 'smile'], talk: ['mope', 'sad'], lost: ['search', 'surprised'], outing: ['peer', 'smile'], pet: ['idle', 'shy'] };
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const _h = new THREE.Vector3();

export const RoomView = {
  dio: null, room: null, actor: null, resident: null,
  onActor: null, onFurni: null, away: false,

  open(resident, now = Date.now()) {
    if (!this.dio) { this.dio = new Diorama({ pitch: 0.5, yawRange: [-0.27, 0.27] }); this.dio.onTap = (hit) => this._tap(hit); }
    const d = this.dio;
    this.close();
    this.resident = resident;
    const phase = dayPhase(now);
    d.setPhase(phase);
    d.yaw = d.yawTarget = 0;
    this.room = new RoomScene(d);
    this.room.build(resident.room, phase);
    d.tickers.push((dt) => this.room.update(dt));
    const st = statusOf(resident, now);
    this.away = st.where !== 'home';
    if (!this.away) {
      const a = this.actor = d.addActor(new Actor(resident, { detail: 1 }));
      a.mound = this.room.mound;
      this._spots();
      a.next = () => this._next();
      const first = this._next(true);
      a.place(first);
    }
    return d;
  },
  close() {
    if (!this.dio) return;
    if (this.room) { this.room.dispose(); this.room = null; }
    this.dio.clear();
    this.actor = null; this.last = null; this.eating = null; this._eatTick = false; this._eatT = 0; this._eatDone = null;
  },
  _spots() { this.S = this.room.spots(this.actor.char); this.actor.hub = this.S.hub; },
  // after furniture moved: new standing places; drop what they were doing if it no longer exists
  relayout() { if (!this.actor) return; this._spots(); this.actor.call(this._next()); },
  // go and have a look at the piece that just changed (sleepers stay in bed)
  inspect(slot) {
    const a = this.actor; if (!a) return;
    this._spots();
    if (statusOf(this.resident).key === 'sleep') { a.place(this._next(true)); return; }
    const key = { bed: 'bed', table: 'chair', seat: 'sofa', storage: 'storage', plant: 'plant', rug: 'rug', window: 'window', hobby: 'hobby' }[slot] || 'front';
    const s = this.S[key];
    this.last = null;
    a.call({ id: 'look', x: s.x, z: s.z, yaw: s.yaw, anim: slot === 'wallpaper' || slot === 'floor' || slot === 'wall' || slot === 'lamp' ? 'search' : 'peer', ex: 'surprised', dur: [2.4, 3.6] });
  },

  _next(first = false) {
    const r = this.resident, a = this.actor, S = this.S;
    const st = statusOf(r).key, q = r.life.req;
    const mk = (base, anim, ex, dur, more) => ({ ...base, anim, ex, dur, ...more });
    a.gait = st === 'hungry' || st === 'sad' ? 'trudge' : st === 'happy' ? 'skip' : 'walk';
    a.baseEx = st === 'happy' ? 'smile' : st === 'sad' ? 'sad' : st === 'hungry' ? 'hungry' : 'neutral';
    if (st === 'sleep') return mk(S.bed, 'sleep', 'asleep', [50, 90]);
    if (st === 'req') {
      this.turn = (this.turn || 0) + 1;
      const [anim, ex] = REQ_ANIM[q.type] || ['idle', 'neutral'];
      if (q.type === 'lost' && this.turn % 2 === 0) { const k = pick(['storage', 'plant', 'rug', 'hobby', 'window']); return mk(S[k], 'search', 'surprised', [2.5, 4.5]); }
      if (first || this.turn % 3 !== 0) return mk(S.front, anim, ex, [5, 9]);
    }
    let opts;
    if (st === 'hungry') opts = [mk(S.front, 'hungry', 'hungry', [4, 7]), mk(S.chair, 'sit', 'hungry', [6, 10]), mk(S.storage, 'search', 'hungry', [3, 5]), mk(S.rug, 'mope', 'hungry', [3, 6])];
    else if (st === 'sad') opts = [mk(S.sofa, 'sit', 'sad', [8, 14]), mk(S.rug, 'mope', 'sad', [4, 7]), mk(S.window, 'zone', 'sad', [5, 9]), mk(S.bed, 'sleep', 'sad', [10, 18])];
    else {
      const happy = st === 'happy';
      opts = [
        mk(S.chair, pick(['sitRead', 'sit', 'sitNod']), null, [7, 13]), mk(S.sofa, S.sofa.act || pick(['sit', 'sitRead', 'sitNod', 'sitTalk']), S.sofa.act === 'swing' ? 'joy' : null, [7, 14]),
        mk(S.storage, pick(['fiddle', 'search']), null, [3, 6]), mk(S.plant, pick(['water', 'peer']), 'smile', [3.5, 6]), mk(S.window, pick(['zone', 'peer']), null, [4, 8]),
        mk(S.hobby, S.hobby.act || 'fiddle', S.hobby.act === 'sitRead' ? null : 'smile', [7, 13], S.hobby.act === 'sitRead' ? { sit: { x: S.hobby.x, z: S.hobby.z, h: 0.02, yaw: S.hobby.yaw + Math.PI } } : null),
        mk(S.rug, pick(happy ? ['dance', 'jump', 'cheer'] : ['stretch', 'zone', 'think', 'dance', 'sweep']), happy ? 'joy' : null, [4, 8]),
        mk(S.front, pick(['idle', 'wave', 'zone']), null, [2.5, 4.5]),
      ];
      if (happy) opts.push(mk(S.hobby, S.hobby.act || 'fiddle', 'joy', [7, 12]), mk(S.rug, 'dance', 'laugh', [5, 9]));
      else if (Math.random() < 0.12) opts.push(mk(S.bed, 'sleep', 'asleep', [12, 22]));     // a nap
    }
    opts = opts.filter((o) => o.id !== this.last);
    const s = pick(opts);
    this.last = s.id;
    return s;
  },
  // state changed (fed, request solved or new): pick something fitting right away
  refresh() { if (this.actor && !this.eating) { this.turn = 0; this.actor.call(this._next(true)); } },
  // sit down and eat; `done` runs when the plate is empty
  eat(food, done) {
    const a = this.actor; if (!a) { done && done(); return; }
    this.eating = food;
    this.room.showFood(food);
    a.hold = 0;
    a.go({ ...this.S.chair, anim: 'sitEat', ex: 'neutral', dur: [3.2, 3.2], gait: 'walk', onArrive: () => { this._eatT = 3.0; } });
    this._eatDone = done;
    if (!this._eatTick) { this._eatTick = true; this.dio.tickers.push((dt) => { if (this._eatT > 0) { this._eatT -= dt; if (this._eatT <= 0) { this.room.clearFood(); this.eating = null; const f = this._eatDone; this._eatDone = null; f && f(); } } }); }
  },
  react(anim, ex, dur) { if (this.actor) this.actor.react(anim, ex, dur); },
  // screen position of the top of the resident's head (CSS px), or null when nobody is home
  headPoint() { if (!this.actor) return null; return this.dio.project(this.actor.headTop(_h)); },
  slotPoint(slot) { const s = this.room && this.room.slots[slot]; if (!s) return null; s.mesh.geometry.computeBoundingBox(); const b = s.mesh.geometry.boundingBox; _h.set(s.pos.x + (b.min.x + b.max.x) / 2, (s.pos.y || 0) + b.max.y, s.pos.z + (b.min.z + b.max.z) / 2); this.dio.pivot.localToWorld(_h); return this.dio.project(_h); },
  _tap(hit) {
    if (!hit) return;
    if (hit.kind === 'actor') { this.onActor && this.onActor(); }
    else if (hit.kind === 'pick' && hit.data.slot) { this.room.bounce(hit.data.slot); this.onFurni && this.onFurni(hit.data.slot); }
  },
};
