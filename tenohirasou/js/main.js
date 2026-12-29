// Boot: storage -> renderer -> screens.
import { Stage } from './gfx/stage.js';
import { Game } from './core/state.js';
import { Save } from './core/save.js';
import { Audio } from './audio/engine.js';
import { h, btn, installPressFeedback, toast } from './ui/dom.js';
import { go } from './ui/router.js';
import './ui/screens/creator.js';
import './ui/screens/others.js';
import './ui/screens/wardrobe.js';
import './ui/screens/room.js';
import './ui/screens/island.js';
import './ui/screens/shops.js';
import './ui/screens/social.js';
import './ui/screens/games.js';
import './ui/screens/photo.js';
import { startLifeClock } from './ui/lifeui.js';

// roundRect is missing on older Safari: add a small stand-in so drawing code can rely on it.
function polyfillRoundRect(proto) {
  if (!proto || proto.roundRect) return;
  proto.roundRect = function (x, y, w, hh, r) {
    const rr = Math.min(Array.isArray(r) ? r[0] : r || 0, Math.abs(w) / 2, Math.abs(hh) / 2);
    this.moveTo(x + rr, y);
    this.lineTo(x + w - rr, y); this.quadraticCurveTo(x + w, y, x + w, y + rr);
    this.lineTo(x + w, y + hh - rr); this.quadraticCurveTo(x + w, y + hh, x + w - rr, y + hh);
    this.lineTo(x + rr, y + hh); this.quadraticCurveTo(x, y + hh, x, y + hh - rr);
    this.lineTo(x, y + rr); this.quadraticCurveTo(x, y, x + rr, y);
    this.closePath();
  };
}
polyfillRoundRect(window.Path2D && Path2D.prototype);
polyfillRoundRect(window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype);

function fatal(title, text) {
  const boot = document.getElementById('boot');
  if (boot) boot.classList.add('hide');
  const box = h('div', { class: 'fatal' }, h('b', null, title), h('p', null, text),
    btn('もういちど開く', { cls: 'leaf', onclick: () => location.reload() }));
  document.getElementById('frame').appendChild(box);
}

async function boot() {
  const q = new URLSearchParams(location.search);
  installPressFeedback(document);
  // iOS: stop pinch-zooming / double-tap zooming of the page itself
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', (e) => { if (!(e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement)) e.preventDefault(); });

  try {
    const disable = q.get('nostore') ? q.get('nostore').split(',') : null; // testing aid: ?nostore=idb,ls
    await Game.boot(disable ? { disable } : undefined);
  } catch (e) {
    console.error(e);
  }
  Audio.setVolumes(Game.state.settings);

  if (!Stage.init(document.getElementById('stage'))) {
    fatal('3Dの画面を表示できません', 'このブラウザでは WebGL が使えないようです。\nブラウザを最新にするか、ほかのブラウザでおためしください。');
    return;
  }
  Stage.start();

  Save.onChange((ev) => {
    if (ev.type === 'fallback') toast(ev.backend === 'mem' ? '保存できなくなりました。せっていからコードを書き出してください' : '保存のしかたを切りかえました', ev.backend === 'mem' ? 'bad' : '');
    if (ev.type === 'error') toast('保存に失敗しました', 'bad');
  });

  try { Game.catchUp(); } catch (e) { console.error(e); }
  startLifeClock();

  await go('title', {}, { instant: true });
  window.__booted = true;
  const bootEl = document.getElementById('boot');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    bootEl.classList.add('hide');
    setTimeout(() => bootEl.remove(), 600);
  }));
  if (Game.recovered) toast('セーブデータが読めなかったため、新しくはじめます', 'bad');
  else if (Save.backendId() === 'mem') toast('このブラウザでは保存ができません（せっていを見てね）', 'bad');
}

window.addEventListener('error', (e) => { if (!window.__booted) fatal('うまく起動できませんでした', 'ページを開きなおしてみてください。\n（' + (e.message || 'エラー') + '）'); });
window.addEventListener('unhandledrejection', (e) => { console.error(e.reason); });

boot();

// handles for automated tests
window.__game = { Game, Stage, Save, go };
