// Small feedback that makes actions land: the hit marker on the crosshair, the arc that shows where damage came from,
// and a few synthesised sounds (steps, landing, a kill). Nothing here knows about the game's files: callers pass in
// what is needed. The marks are DOM elements made here (index.html is not touched) and are moved by the compositor
// (Web Animations), so they cost no script time per frame.

let made = false, mark = null, arc = null;
function make() {
  if (made) return; made = true;
  const hud = document.getElementById('hud'), cross = document.getElementById('cross'); if (!hud || !cross) return;
  const st = document.createElement('style');
  st.textContent = '#hitMk{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px;opacity:0;pointer-events:none;color:#fff}'
    + '#hitMk::before,#hitMk::after{content:"";position:absolute;left:0;top:50%;width:100%;height:3px;margin-top:-1.5px;border-radius:2px;'
    + 'background:linear-gradient(90deg,currentColor 0 30%,transparent 30% 70%,currentColor 70%);filter:drop-shadow(0 0 1px #000)}'
    + '#hitMk::before{transform:rotate(45deg)}#hitMk::after{transform:rotate(-45deg)}#hitMk.k{color:#ff4a4a}'
    + '#dmgDir{position:fixed;left:50%;top:50%;width:min(58vh,58vw);height:min(58vh,58vw);margin:max(-29vh,-29vw) 0 0 max(-29vh,-29vw);opacity:0;pointer-events:none;z-index:3;'
    + 'border-radius:50%;border:9px solid transparent;border-top-color:rgba(255,70,60,.95);box-sizing:border-box;filter:drop-shadow(0 0 6px rgba(255,40,30,.8))}';
  document.head.appendChild(st);
  mark = document.createElement('div'); mark.id = 'hitMk'; cross.appendChild(mark);
  arc = document.createElement('div'); arc.id = 'dmgDir'; hud.appendChild(arc);
}
const anim = (el, frames, ms) => { if (el && el.animate) el.animate(frames, { duration: ms, easing: 'ease-out' }); };
/** the shot hurt an enemy (kill: it was the last of it) */
export function hitMark(kill) {
  make(); if (!mark) return;
  mark.classList.toggle('k', !!kill);
  anim(mark, kill ? [{ opacity: 1, transform: 'scale(1.9)' }, { opacity: 1, transform: 'scale(1.35)', offset: 0.5 }, { opacity: 0, transform: 'scale(1.2)' }] : [{ opacity: 1, transform: 'scale(1.25)' }, { opacity: 0, transform: 'scale(0.9)' }], kill ? 420 : 170);
}
/** the player was hurt from this direction: radians clockwise from straight ahead on screen */
export function hurtFrom(rel) {
  make(); if (!arc) return;
  const r = `rotate(${rel.toFixed(3)}rad)`;
  arc.style.transform = r;
  anim(arc, [{ opacity: 1, transform: r + ' scale(1.06)' }, { opacity: 0.85, transform: r, offset: 0.25 }, { opacity: 0, transform: r }], 900);
}

// ---------- sounds ----------
let noise = null;
function noiseOf(ac) { if (!noise || noise.sampleRate !== ac.sampleRate) { noise = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } return noise; }
/** a burst of filtered noise: type/f0→f1 of the filter, loudness, length; `at` seconds from now */
export function hiss(ac, out, type, f0, f1, vol, dur, at = 0) {
  const t = ac.currentTime + at, n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noiseOf(ac); f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random() * 0.2); n.stop(t + dur + 0.03);
}
/** one tone sliding from f0 to f1 */
export function tone(ac, out, type, f0, f1, vol, dur, at = 0) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.03);
}
/** a foot on the ground (run: louder and brighter) */
export function stepSound(ac, out, run) { hiss(ac, out, 'lowpass', run ? 1500 : 1000, 300, run ? 0.075 : 0.045, 0.07); }
/** landing from a height: k = 0…1 how hard */
export function thud(ac, out, k) { tone(ac, out, 'sine', 110, 42, 0.25 + 0.35 * k, 0.16 + 0.1 * k); hiss(ac, out, 'lowpass', 900, 180, 0.12 + 0.2 * k, 0.14); }
/** an enemy went down */
export function killSound(ac, out) { tone(ac, out, 'triangle', 1320, 1980, 0.11, 0.09); tone(ac, out, 'triangle', 1980, 2640, 0.09, 0.12, 0.07); }
/**
 * What makes each class of gun sound like itself, on top of the basic shot (main.js gunSound):
 * 'tail' an echo off the buildings (revolver, sniper), 'pump' the slide of a shotgun, 'whoosh' a rocket leaving,
 * 'zap' a second voice for energy weapons, 'boom' a cannon.
 */
export function gunLayer(ac, out, kind, f) {
  if (kind === 'tail') hiss(ac, out, 'lowpass', f * 2.2, f * 0.5, 0.16, 0.55, 0.07);
  else if (kind === 'pump') { hiss(ac, out, 'bandpass', 2400, 1500, 0.1, 0.05, 0.3); hiss(ac, out, 'bandpass', 1700, 2600, 0.1, 0.05, 0.42); }
  else if (kind === 'whoosh') hiss(ac, out, 'bandpass', 500, 2600, 0.22, 0.55);
  else if (kind === 'zap') tone(ac, out, 'square', f * 1.5, f * 0.2, 0.05, 0.12);
  else if (kind === 'boom') { tone(ac, out, 'sine', 70, 28, 0.7, 0.7); hiss(ac, out, 'lowpass', 500, 80, 0.4, 0.9, 0.05); }
}
