// =============================================================================
// Voice (speechSynthesis): best Japanese voice, per-character pitch/rate,
// boundary callbacks for subtitle sync, BGM ducking. Subtitles-only fallback.
// =============================================================================
var VOICE = {
  ok: false, voice: null, voices: [], primed: false, cur: null,
  init: function () {
    var ss = window.speechSynthesis; if (!ss || !window.SpeechSynthesisUtterance) return;
    VOICE.ok = true;
    function pickBest() {
      var vs = ss.getVoices() || []; VOICE.voices = vs;
      var ja = vs.filter(function (v) { return /^ja/i.test(v.lang) || /日本|Japanese/i.test(v.name); });
      if (!ja.length) { VOICE.voice = null; return; }
      function score(v) {
        var n = v.name || '', s = 0;
        if (/Premium|プレミアム/i.test(n)) s += 60; if (/Enhanced|拡張|高品質/i.test(n)) s += 50; if (/Siri/i.test(n)) s += 45;
        if (/Kyoko|O-?ren|Hattori|Ayumi|Haruka|Nanami|Mizuki|Sayaka/i.test(n)) s += 15; if (/Google/i.test(n)) s += 20; if (/Natural|Neural/i.test(n)) s += 40;
        if (v.localService) s += 5; if (/compact|eloquence/i.test(n)) s -= 30;
        return s;
      }
      ja.sort(function (a, b) { return score(b) - score(a); });
      VOICE.voice = ja[0]; VOICE.jaList = ja;
    }
    pickBest();
    try { ss.addEventListener ? ss.addEventListener('voiceschanged', pickBest) : (ss.onvoiceschanged = pickBest); } catch (e) { }
    setTimeout(pickBest, 600); setTimeout(pickBest, 2000);
  },
  prime: function () {
    // must be called inside a user gesture on iOS
    if (!VOICE.ok || VOICE.primed) return; VOICE.primed = true;
    try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'ja-JP'; speechSynthesis.speak(u); } catch (e) { }
  },
  enabled: function () { return VOICE.ok && SAVE.settings.tts !== false && !!VOICE.voice; },
  speak: function (text, o, onEnd, onBoundary, onStart, noCancel) {
    if (!VOICE.enabled()) return null;
    o = o || {};
    try {
      var clean = String(text).replace(/[♡♪☆★…]/g, '、').replace(/〜/g, 'ー').replace(/ｗ/g, '');
      var u = new SpeechSynthesisUtterance(clean);
      u.voice = VOICE.voice; u.lang = 'ja-JP';
      u.rate = clamp((o.rate || 1) * (SAVE.settings.ttsRate || 1), 0.5, 1.8);
      u.pitch = clamp(o.pitch == null ? 1 : o.pitch, 0, 2);
      u.volume = clamp((o.vol == null ? 1 : o.vol) * (SAVE.settings.voice == null ? 1 : SAVE.settings.voice), 0, 1);
      var ended = false;
      u.onstart = function () { duck(true); onStart && onStart(); };
      u.onend = u.onerror = function () { if (ended) return; ended = true; duck(false); onEnd && onEnd(); };
      u.onboundary = function (e) { if (onBoundary && e.charIndex != null) onBoundary(e.charIndex); };
      speechSynthesis.speak(u);
      // safety: some engines never fire onend
      setTimeout(function () { if (!ended) { ended = true; duck(false); onEnd && onEnd(); } }, (clean.length / (6 * u.rate) + 4) * 1000);
      return u;
    } catch (e) { return null; }
  },
  stop: function () { if (!VOICE.ok) return; try { speechSynthesis.cancel(); } catch (e) { } AUD.duckN = 0; if (AUD.ctx) AUD.bgmDuck.gain.setTargetAtTime(1, AUD.ctx.currentTime, 0.2); },
  mirurVoice: function () { var o = GAME.mirurOdd || 0; return { pitch: [1.75, 1.5, 1.0, 0.45][o], rate: [1.08, 1.0, 0.92, 0.8][o] }; }
};
