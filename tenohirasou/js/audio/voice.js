// "Talking-ish" voice: every kana becomes one short synthesised syllable whose vowel colour
// follows the text, so each resident babbles in their own pitch, speed, timbre and melody.
import { Audio } from './engine.js';
import { hashStr, makeRng, lerp } from '../core/rng.js';

// vowel -> [F1, F2, mouth openness]
const VOWELS = { a: [820, 1250, 1.0], i: [310, 2350, 0.35], u: [360, 1250, 0.3], e: [540, 1950, 0.6], o: [520, 900, 0.75], n: [280, 1100, 0.12] };

// kana rows -> vowel, and a rough consonant class (0 none, 1 plosive, 2 fricative, 3 nasal/soft)
const ROWS = [
  ['a', 'あかさたなはまやらわがざだばぱぁゃアカサタナハマヤラワガザダバパァャ'],
  ['i', 'いきしちにひみりぎじぢびぴぃイキシチニヒミリギジヂビピィ'],
  ['u', 'うくすつぬふむゆるぐずづぶぷぅゅウクスツヌフムユルグズヅブプゥュヴ'],
  ['e', 'えけせてねへめれげぜでべぺぇエケセテネヘメレゲゼデベペェ'],
  ['o', 'おこそとのほもよろをごぞどぼぽぉょオコソトノホモヨロヲゴゾドボポォョ'],
];
const PLOSIVE = 'かきくけこたちつてとぱぴぷぺぽがぎぐげごだぢづでどばびぶべぼカキクケコタチツテトパピプペポガギグゲゴダヂヅデドバビブベボ';
const FRIC = 'さしすせそはひふへほざじずぜぞサシスセソハヒフヘホザジズゼゾ';
const SMALL = 'ゃゅょぁぃぅぇぉャュョァィゥェォ';
const KANA = new Map();
for (const [v, chars] of ROWS) for (const ch of chars) KANA.set(ch, v);

// text -> [{v, cons, pause, long}]
export function syllables(text) {
  const out = [];
  for (const ch of String(text)) {
    if (ch === 'ん' || ch === 'ン') { out.push({ v: 'n', cons: 3 }); continue; }
    if (ch === 'っ' || ch === 'ッ') { out.push({ pause: 0.6 }); continue; }
    if (ch === 'ー' || ch === '〜' || ch === '～') { if (out.length && out[out.length - 1].v) out[out.length - 1].long = (out[out.length - 1].long || 0) + 1; continue; }
    if ('、,，'.includes(ch)) { out.push({ pause: 1.2 }); continue; }
    if ('。.．！!…'.includes(ch)) { out.push({ pause: 2, end: ch === '！' || ch === '!' ? 'up' : 'down' }); continue; }
    if ('？?'.includes(ch)) { out.push({ pause: 2, end: 'ask' }); continue; }
    if (ch === ' ' || ch === '　') { out.push({ pause: 0.8 }); continue; }
    const v = KANA.get(ch);
    if (v) {
      if (SMALL.includes(ch) && out.length && out[out.length - 1].v) { out[out.length - 1].v = v; continue; }
      out.push({ v, cons: PLOSIVE.includes(ch) ? 1 : FRIC.includes(ch) ? 2 : 0 });
    } else if (/[\u3400-\u9fff]/.test(ch)) {
      // kanji: usually two beats; pick stable pseudo-random vowels
      const h = ch.codePointAt(0);
      out.push({ v: 'aiueo'[h % 5], cons: h % 3 }, { v: 'aiueo'[(h >> 3) % 5], cons: 0 });
    } else if (/[A-Za-z0-9]/.test(ch)) {
      const h = ch.codePointAt(0);
      out.push({ v: 'aiueo'[h % 5], cons: h % 3 });
    }
  }
  return out;
}

let current = null;

export function stopVoice() {
  if (!current) return;
  const c = current; current = null;
  for (const id of c.timers) clearTimeout(id);
  try {
    const t = Audio.ctx.currentTime;
    c.out.gain.cancelScheduledValues(t);
    c.out.gain.setTargetAtTime(0, t, 0.01);
    for (const n of c.nodes) n.stop(t + 0.08);
  } catch (e) { /* already stopped */ }
  if (c.onEnd) c.onEnd();
}

// voice: { pitch, speed, tone, lilt } each 0..1
// opts: onMouth(openness 0..1), onEnd()
export function speak(text, voice, opts = {}) {
  stopVoice();
  const ctx = Audio.ensure();
  const syl = syllables(text);
  if (!ctx || !Audio.ready || !syl.length) {
    // no audio available: still animate the mouth so the character "talks"
    return silentTalk(syl, voice, opts);
  }
  const rng = makeRng(hashStr(text) ^ 0x51f3);
  const f0 = 92 * Math.pow(2, voice.pitch * 2.15);             // 92 .. ~410 Hz
  const rate = lerp(5.2, 13.5, voice.speed);                    // syllables per second
  const beat = 1 / rate;
  const formant = lerp(0.86, 1.32, voice.pitch) * lerp(0.94, 1.08, voice.tone);
  const lilt = voice.lilt;
  const tone = voice.tone;

  const out = ctx.createGain();
  out.gain.value = 0.9;
  out.connect(Audio.bus.voice);
  // source: three waveforms cross-faded by "tone" (round -> bright -> buzzy)
  const mix = ctx.createGain(); mix.gain.value = 1;
  const oscs = [['triangle', Math.max(0, 1 - tone * 2.2)], ['sawtooth', 1 - Math.abs(tone - 0.5) * 1.8], ['square', Math.max(0, tone * 2 - 1) * 0.55]];
  const nodes = [];
  const freqParams = [];
  for (const [type, g] of oscs) {
    if (g <= 0.01) continue;
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = type; og.gain.value = g * (type === 'triangle' ? 1.6 : 0.55);
    o.connect(og); og.connect(mix);
    nodes.push(o); freqParams.push(o.frequency);
  }
  // vibrato for warmth
  const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
  lfo.frequency.value = 5.5 + voice.speed * 2; lfoG.gain.value = f0 * 0.012;
  lfo.connect(lfoG); for (const p of freqParams) lfoG.connect(p);
  nodes.push(lfo);
  // two formant band-passes + a little dry signal
  const f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), dry = ctx.createGain(), env = ctx.createGain();
  f1.type = 'bandpass'; f2.type = 'bandpass';
  f1.Q.value = lerp(4, 7, tone); f2.Q.value = lerp(5, 9, tone);
  const g1 = ctx.createGain(), g2 = ctx.createGain();
  g1.gain.value = 1.0; g2.gain.value = 0.7; dry.gain.value = 0.1;
  mix.connect(f1); mix.connect(f2); mix.connect(dry);
  f1.connect(g1); f2.connect(g2);
  g1.connect(env); g2.connect(env); dry.connect(env);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = lerp(3200, 6500, tone);
  env.connect(lp); lp.connect(out);
  env.gain.value = 0;
  // consonant noise
  const ns = ctx.createBufferSource(); ns.buffer = Audio.noise(); ns.loop = true;
  const nf = ctx.createBiquadFilter(); nf.type = 'highpass'; nf.frequency.value = 2600;
  const ng = ctx.createGain(); ng.gain.value = 0;
  ns.connect(nf); nf.connect(ng); ng.connect(out);
  nodes.push(ns);

  let t = ctx.currentTime + 0.04;
  const t0 = t;
  const timers = [];
  const voiced = syl.filter((s) => s.v).length;
  let idx = 0, phraseStart = 0;
  // find phrase ends so the melody can fall (or rise for questions)
  const endKind = (from) => { for (let i = from; i < syl.length; i++) if (syl[i].end) return syl[i].end; return 'down'; };
  const phraseLen = (from) => { let n = 0; for (let i = from; i < syl.length && !syl[i].end; i++) if (syl[i].v) n++; return Math.max(1, n); };
  let pLen = phraseLen(0), pEnd = endKind(0), pIdx = 0;
  let melody = 0;
  for (let i = 0; i < syl.length; i++) {
    const s = syl[i];
    if (s.pause) {
      t += beat * s.pause * 0.55;
      if (s.end) { pLen = phraseLen(i + 1); pEnd = endKind(i + 1); pIdx = 0; melody = 0; phraseStart = i + 1; }
      continue;
    }
    const V = VOWELS[s.v];
    const dur = beat * (1 + (s.long || 0) * 0.9) * (0.9 + rng.next() * 0.2);
    // melody: random walk scaled by lilt + phrase contour
    melody = melody * 0.5 + (rng.next() * 2 - 1) * 0.5;
    const pos = pIdx / pLen;
    let contour = -0.12 * pos;                                   // gentle declination
    if (pIdx === pLen - 1) contour += pEnd === 'ask' ? 0.42 : pEnd === 'up' ? 0.2 : -0.22;
    const semis = (melody * 5.5 * lilt) + contour * 12 * (0.35 + lilt * 0.65);
    const f = f0 * Math.pow(2, semis / 12);
    const glide = Math.min(0.03, dur * 0.3);
    for (const p of freqParams) {
      p.setTargetAtTime(f, t, glide / 3);
      if (pIdx === pLen - 1 && pEnd === 'ask') p.linearRampToValueAtTime(f * 1.22, t + dur);
    }
    f1.frequency.setTargetAtTime(V[0] * formant, t, 0.012);
    f2.frequency.setTargetAtTime(V[1] * formant, t, 0.012);
    const start = s.cons === 1 ? t + 0.012 : t;
    const peak = s.v === 'n' ? 0.5 : 0.95;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, start + (s.cons === 1 ? 0.006 : 0.018));
    env.gain.setTargetAtTime(peak * 0.7, start + 0.03, dur * 0.25);
    env.gain.setTargetAtTime(0.0001, t + dur * 0.78, dur * 0.07);
    if (s.cons === 2) { ng.gain.setValueAtTime(0.09, t); ng.gain.setTargetAtTime(0, t + 0.02, 0.012); }
    else if (s.cons === 1) { ng.gain.setValueAtTime(0.14, t); ng.gain.setTargetAtTime(0, t + 0.006, 0.006); }
    if (opts.onMouth) {
      const open = V[2];
      timers.push(setTimeout(() => opts.onMouth(open), Math.max(0, (t - ctx.currentTime) * 1000)));
    }
    t += dur;
    idx++; pIdx++;
  }
  const endT = t + 0.08;
  for (const n of nodes) { n.start(t0 - 0.02); n.stop(endT + 0.05); }
  const me = { nodes, out, timers, onEnd: opts.onEnd };
  timers.push(setTimeout(() => { if (current === me) { current = null; if (opts.onMouth) opts.onMouth(0); if (opts.onEnd) opts.onEnd(); } }, (endT - ctx.currentTime) * 1000));
  current = me;
  return { duration: endT - t0, syllables: voiced };
}

function silentTalk(syl, voice, opts) {
  const beat = 1 / lerp(5.2, 13.5, voice.speed);
  let t = 0;
  const timers = [];
  for (const s of syl) {
    if (s.pause) { t += beat * s.pause * 0.55; continue; }
    const open = VOWELS[s.v][2];
    if (opts.onMouth) timers.push(setTimeout(() => opts.onMouth(open), t * 1000));
    t += beat * (1 + (s.long || 0) * 0.9);
  }
  const me = { nodes: [], out: { gain: { cancelScheduledValues() {}, setTargetAtTime() {} } }, timers, onEnd: opts.onEnd };
  timers.push(setTimeout(() => { if (current === me) { current = null; if (opts.onEnd) opts.onEnd(); } }, t * 1000 + 80));
  current = me;
  return { duration: t, syllables: syl.filter((s) => s.v).length };
}

export const VOICE_PRESETS = [
  { n: 'ふつう', v: { pitch: 0.5, speed: 0.5, tone: 0.4, lilt: 0.5 } },
  { n: 'たかめ', v: { pitch: 0.82, speed: 0.6, tone: 0.3, lilt: 0.7 } },
  { n: 'ひくめ', v: { pitch: 0.16, speed: 0.4, tone: 0.5, lilt: 0.35 } },
  { n: 'はやくち', v: { pitch: 0.6, speed: 0.95, tone: 0.5, lilt: 0.6 } },
  { n: 'のんびり', v: { pitch: 0.4, speed: 0.1, tone: 0.15, lilt: 0.75 } },
  { n: 'ロボ', v: { pitch: 0.45, speed: 0.45, tone: 1, lilt: 0 } },
  { n: 'ささやき', v: { pitch: 0.65, speed: 0.35, tone: 0, lilt: 0.4 } },
  { n: 'おんち', v: { pitch: 0.55, speed: 0.55, tone: 0.6, lilt: 1 } },
];

export const SAMPLE_LINES = [
  'こんにちは、きょうもいいてんきですね。', 'おなかがすいたなあ。なにかたべたい！', 'えっ、ほんとうに？', 'きのうみたゆめのはなし、きく？',
  'ねぐせがなおらないんです。', 'さんぽにいってきます。たぶんかえってきます。',
];
