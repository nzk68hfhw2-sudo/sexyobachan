// =====================================================================
// DENPA VOICE — the browser's speech synthesiser reads the city's announcements, at a random pitch
// =====================================================================
import './30_life.js'; // load order: the previous file first
import { settings } from './settings/settings.ts';
import { $, tryPlay } from './main.js';
export const voice = { ok: typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined', on: true, v: null, chat: 8, n: 0 };
try { if (localStorage.getItem('gc_voice') === '0') voice.on = false; } catch (e) { /* ignore */ }
function pickVoice() { try { voice.v = speechSynthesis.getVoices().find((v) => /^ja/i.test(v.lang)) || null; } catch (e) { /* ignore */ } }
if (voice.ok) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { /* ignore */ } }
export function denpaSay(text, force) {
  if (!voice.ok || !voice.on || !text) return;
  try {
    if (speechSynthesis.speaking || speechSynthesis.pending) { if (!force) return; speechSynthesis.cancel(); }
    let s = String(text);
    const m = s.match(/^[^「]{0,10}「([^」]+)」/); if (m) s = m[1]; // ビル「…」 → only what was said
    s = s.replace(/[（(]/g, '、').replace(/[）)【】★◆◇「」]/g, ' ').replace(/[…・：]/g, '、').trim();
    if (!s) return;
    const u = new SpeechSynthesisUtterance(s.slice(0, 64));
    u.lang = 'ja-JP'; if (voice.v) u.voice = voice.v;
    u.pitch = 0.3 + Math.random() * 1.7; u.rate = 0.85 + Math.random() * 0.65; u.volume = 0.85 * settings.get().volVoice;
    u.onstart = u.onend = u.onerror = () => tryPlay(); // a voice line must not leave the music stopped (phones pause it when speech starts)
    speechSynthesis.speak(u); voice.n++;
  } catch (e) { voice.ok = false; }
}
export function updateVoice(dt) { voice.chat -= dt; }
if (voice.ok) {
  const b = document.createElement('button'); b.className = 'pill'; b.id = 'btnVoice'; $('btnRow').appendChild(b);
  const lab = () => { b.textContent = voice.on ? 'ボイス ON' : 'ボイス OFF'; };
  lab();
  b.addEventListener('click', () => {
    voice.on = !voice.on; lab();
    try { localStorage.setItem('gc_voice', voice.on ? '1' : '0'); } catch (e) { /* ignore */ }
    if (voice.on) denpaSay('電波、受信しました', true); else { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
  });
  // the first utterance has to come from a tap on some phones
  $('startBtn').addEventListener('click', () => denpaSay('ようこそ。ここは、だいたい街です', true));
}
