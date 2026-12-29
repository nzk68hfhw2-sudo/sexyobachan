// ひろばステップ: a rhythm game on the plaza stage. The notes are the melody of the tune itself,
// read from the same track data the sequencer plays, and timed on the audio clock.
import * as THREE from '../three.js';
import { h } from '../ui/dom.js';
import { Diorama, Actor } from '../gfx/diorama.js';
import { buildPlace } from '../gfx/islandscene.js';
import { seasonIndex } from '../gfx/outdoor.js';
import { Audio } from '../audio/engine.js';
import { Game } from '../core/state.js';
import { Music, trackInfo } from '../audio/music.js';

export const ownMusic = true;
const LEAD = 2.6, FALL = 1.35;              // seconds before the first note / seconds a note is on screen
const WIN = { great: 0.075, good: 0.15 };
export function create(ctx) {
  const dio = new Diorama({ fov: 28, pitch: 0.3, yawRange: [0, 0], shadowBox: 5 });
  const info = trackInfo('rhythm'), notes = [];
  let on = false, t0 = null, start = 0, combo = 0, maxCombo = 0, great = 0, good = 0, miss = 0, dancer = null, head = 0, done = false;
  const cv = h('canvas', { class: 'dlanes' }), fb = h('div', { class: 'dfeed' });
  const pads = [h('button', { class: 'dpad l', type: 'button', dataset: { sfx: 'none' }, 'aria-label': 'ひだり' }, h('span')), h('button', { class: 'dpad r', type: 'button', dataset: { sfx: 'none' }, 'aria-label': 'みぎ' }, h('span'))];
  const root = h('div', { class: 'dance' }, h('div', { class: 'dview' }), h('div', { class: 'dboard' }, cv, fb, h('div', { class: 'dpads' }, ...pads)));
  // chart: every melody note; lower notes on the left, higher on the right (a held note keeps its side)
  const sorted = info.onsets.map((o) => o.midi).sort((a, b) => a - b), mid = sorted[Math.floor(sorted.length / 2)];
  let prev = null, side = 0, run = 0;
  for (const o of info.onsets) {
    let lane = o.midi === prev ? side : o.midi > mid ? 1 : o.midi < mid ? 0 : 1 - side;
    if (lane === side) { run++; if (run >= 4) { lane = 1 - lane; run = 0; } } else run = 0;
    side = lane; prev = o.midi;
    notes.push({ t: o.t * info.stepDur, lane, state: 0 });
  }
  const lag = (Game.state.settings.beat || 0) / 1000;       // the caretaker's own timing correction (settings)
  const songT = () => (t0 != null && Audio.ready ? Audio.ctx.currentTime - t0 - (Audio.ctx.outputLatency || 0) : (performance.now() - start) / 1000 - LEAD) - lag;
  const feed = (text, cls) => { fb.textContent = text; fb.className = 'dfeed ' + cls; fb.getBoundingClientRect(); fb.classList.add('go'); };
  const press = (lane) => {
    if (!on) return;
    const t = songT(), pad = pads[lane]; pad.classList.remove('hit'); pad.getBoundingClientRect(); pad.classList.add('hit');
    let best = null, bd = 9;
    for (let i = head; i < notes.length; i++) { const n = notes[i]; if (n.t - t > WIN.good) break; if (n.state || n.lane !== lane) continue; const d = Math.abs(n.t - t); if (d < bd) { bd = d; best = n; } }
    const a = pad.getBoundingClientRect(), s = ctx.el.getBoundingClientRect(), pt = { x: a.left - s.left + a.width / 2, y: a.top - s.top - 18 };
    if (!best || bd > WIN.good) { ctx.sfx('tick'); return; }
    best.state = 1; combo++; maxCombo = Math.max(maxCombo, combo);
    const isGreat = bd <= WIN.great, pts = (isGreat ? 30 : 15) + Math.min(20, combo);
    if (isGreat) great++; else good++;
    ctx.add(pts, pt); feed(isGreat ? 'ぴったり！' : 'いいね', isGreat ? 'great' : 'good');
    ctx.sfx(isGreat ? 'hit' : 'tick');
    ctx.note(combo >= 4 ? `${combo} コンボ` : '');
    if (dancer && combo && combo % 10 === 0) dancer.react('jump', 'joy', 0.7);
  };
  const draw = () => {
    const w = cv.clientWidth, hh = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, hh);
    const t = songT(), lineY = hh - 30, lx = [w * 0.27, w * 0.73], R = Math.min(30, w * 0.085);
    for (let l = 0; l < 2; l++) {
      x.fillStyle = l ? 'rgba(224,122,77,.13)' : 'rgba(79,179,217,.13)'; x.beginPath(); x.roundRect(lx[l] - R - 12, 6, R * 2 + 24, hh - 12, 22); x.fill();
      x.lineWidth = 5; x.strokeStyle = l ? '#e07a4d' : '#4fb3d9'; x.beginPath(); x.arc(lx[l], lineY, R + 3, 0, 6.3); x.stroke();
    }
    // beat pulse on the line
    const beat = ((t / (info.stepDur * 2)) % 1 + 1) % 1; x.globalAlpha = 0.35 * (1 - beat); x.fillStyle = '#4a3628'; x.fillRect(lx[0] - R - 12, lineY - 2, lx[1] - lx[0] + R * 2 + 24, 4); x.globalAlpha = 1;
    for (let i = head; i < notes.length; i++) {
      const n = notes[i], dt = n.t - t; if (dt > FALL) break;
      if (n.state === 1) continue;
      const y = lineY - (dt / FALL) * (lineY + R);
      if (y > hh + R) continue;
      x.globalAlpha = n.state === 2 ? 0.3 : 1;
      x.fillStyle = '#4a3628'; x.beginPath(); x.arc(lx[n.lane], y + 4, R, 0, 6.3); x.fill();
      x.fillStyle = n.lane ? '#e07a4d' : '#4fb3d9'; x.beginPath(); x.arc(lx[n.lane], y, R, 0, 6.3); x.fill();
      x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(lx[n.lane] - R * 0.3, y - R * 0.32, R * 0.26, 0, 6.3); x.fill();
      x.globalAlpha = 1;
    }
  };
  const onKey = (e) => { if (e.repeat) return; if (e.key === 'ArrowLeft' || e.key === 'f' || e.key === 'F') press(0); else if (e.key === 'ArrowRight' || e.key === 'j' || e.key === 'J') press(1); };
  return {
    intro() { return h('p', { class: 'note center' }, Audio.ready && !Audio.muted ? 'おとを 出して あそぶのが おすすめ。' : 'おとが なくても、まるの うごきで あそべます。'); },
    async prepare() {
      ctx.el.appendChild(root);
      const hour = new Date().getHours(), phase = hour < 5 || hour >= 19 ? 0 : hour >= 16 ? 3 : 2;
      dio.setPhase(phase);
      buildPlace(dio, 'plaza', phase, seasonIndex(), 'flags');
      dio.pivot.position.x = 1.45;
      dio.frame = { w: 4.5, h: 3.7, cy: 1.2, cz: -1.3 };
      await ctx.breath(); if (!ctx.alive()) return;
      const ppl = ctx.people(3);
      dancer = dio.addActor(new Actor(ppl[0], { detail: 1, faceRes: 256, scale: 0.84 }));
      dancer.place({ x: -1.45, z: -1.7, y: 0.25, yaw: 0, anim: 'idle', ex: 'smile' });
      await ctx.breath(); if (!ctx.alive()) return;
      [[-2.95, -0.95, 2.2, 'clap'], [0.05, -0.9, -2.2, 'cheer']].forEach(([px, pz, yaw, anim], i) => { const a = dio.addActor(new Actor(ppl[i + 1], { detail: 0, faceRes: 128, scale: 0.78 })); a.place({ x: px, z: pz, yaw, anim: 'idle' }); a._anim = anim; });
      const view = root.querySelector('.dview');
      const ro = () => { const a = view.getBoundingClientRect(), H = window.innerHeight || 1; dio.setRect(a.top / H, a.bottom / H); };
      ro(); dio.tickers.push(ro);
      ctx.setView(dio);
      pads.forEach((p, i) => p.addEventListener('pointerdown', (e) => { e.preventDefault(); press(i); }));
      window.addEventListener('keydown', onKey);
      ctx.note(`${notes.length} この おと`);
      draw();
    },
    start() {
      on = true; start = performance.now();
      t0 = Music.play('rhythm', { restart: true, delay: LEAD, once: true });
      dancer.spot.anim = 'dance'; dancer.char.play('dance', { hold: true }); dancer.char.setExpression('joy'); dancer.spot.ex = 'joy';
      for (const a of dio.actors) if (a._anim) { a.spot.anim = a._anim; a.char.play(a._anim, { hold: true }); }
      const end = notes[notes.length - 1].t + 1.6;
      ctx.frame(() => {
        const t = songT();
        while (head < notes.length && (notes[head].state === 1 || notes[head].t < t - WIN.good)) {
          const n = notes[head]; if (!n.state) { n.state = 2; miss++; if (combo >= 4) feed('おっと', 'miss'); combo = 0; ctx.note(''); }
          head++;
        }
        // notes that were skipped over stay visible (faded) a moment longer: handled by state 2 + head, so nothing else to do
        draw();
        if (!done && t > end) { done = true; if (!miss) { ctx.add(300, { x: ctx.el.clientWidth / 2, y: ctx.el.clientHeight * 0.4 }, 'フルコンボ +300'); ctx.sfx('great'); } ctx.after(500, () => ctx.end()); }
      });
    },
    stop() { on = false; if (dancer) { dancer.spot.anim = 'bow'; dancer.char.play('bow', { hold: true }); } },
    dispose() { window.removeEventListener('keydown', onKey); ctx.setView(null); dio.dispose(); },
    debug: () => ({ notes: notes.map((n) => [Math.round(n.t * 1000), n.lane]), t: songT(), press, great, good, miss, maxCombo, t0 }),
  };
}
