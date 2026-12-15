// =====================================================================
// VOICE — the browser's speech synthesiser reads the banners aloud, in the game's language (off until switched on)
// =====================================================================
import './30_life.js'; // load order: the previous file first
import { settings } from './settings/settings.ts';
import { $, tryPlay } from './main.js';
import { lang, onLang, tr } from './i18n/i18n.ts';
export const voice = { ok: typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined', on: false, v: null, chat: 8, n: 0 };
try { voice.on = localStorage.getItem('gc_voice') === '1'; } catch (e) { voice.on = false; } // off until the player switches it on
function pickVoice() { try { const re = lang() === 'en' ? /^en/i : /^ja/i; voice.v = speechSynthesis.getVoices().find((v) => re.test(v.lang)) || null; } catch (e) { /* ignore */ } }
if (voice.ok) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { /* ignore */ } }
export function denpaSay(text, force) {
  if (!voice.ok || !voice.on || !text) return;
  try {
    if (speechSynthesis.speaking || speechSynthesis.pending) { if (!force) return; speechSynthesis.cancel(); }
    let s = String(text);
    s = s.replace(/[（(]/g, '、').replace(/[）)【】★◆◇「」]/g, ' ').replace(/[…・：]/g, '、').trim();
    if (!s) return;
    const u = new SpeechSynthesisUtterance(s.slice(0, 64));
    u.lang = lang() === 'en' ? 'en-US' : 'ja-JP'; if (voice.v) u.voice = voice.v;
    u.pitch = 1; u.rate = 1; u.volume = 0.85 * settings.get().volVoice;
    u.onstart = u.onend = u.onerror = () => tryPlay(); // a voice line must not leave the music stopped (phones pause it when speech starts)
    speechSynthesis.speak(u); voice.n++;
  } catch (e) { voice.ok = false; }
}
export function updateVoice(dt) { voice.chat -= dt; }
if (voice.ok) {
  const b = document.createElement('button'); b.className = 'pill'; b.id = 'btnVoice'; $('btnRow').appendChild(b);
  const lab = () => { b.textContent = tr('ボイス', 'Voice') + (voice.on ? ' ON' : ' OFF'); };
  onLang(() => { lab(); pickVoice(); });
  b.addEventListener('click', () => {
    voice.on = !voice.on; lab();
    try { localStorage.setItem('gc_voice', voice.on ? '1' : '0'); } catch (e) { /* ignore */ }
    if (voice.on) denpaSay(tr('ボイスをオンにしました', 'Voice is on'), true); else { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
  });
  // the first utterance has to come from a tap on some phones
  $('startBtn').addEventListener('click', () => denpaSay(tr('グランドシティへようこそ', 'Welcome to Grand City'), true));
}
