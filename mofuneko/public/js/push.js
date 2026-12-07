// つうち: Web Push subscription, per-type settings, iPhone install guide, app badge.
import { h, openSheet, modal, toast } from './ui.js';
import { sfx } from './audio.js';
import { Store } from './store.js';
import { loadConfig } from './chat.js';

let app = null;
let installPrompt = null;   // Android/desktop Chrome "beforeinstallprompt"

const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return 'Asia/Tokyo'; } };
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const TYPES = [
  { k: 'hungry', ico: '🍚', name: 'おなかすいた', desc: 'おなかがぺこぺこになったら' },
  { k: 'walk', ico: '👣', name: 'おさんぽからかえった', desc: 'おみやげをもってかえってきたら' },
  { k: 'lonely', ico: '🥺', name: 'さみしい', desc: '1日いじょうあえていないとき' },
  { k: 'morning', ico: '🌅', name: 'おはよう', desc: 'あさ8時ごろのあいさつ' },
];

function b64uToBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
function sameKey(sub, key) {
  try {
    const a = new Uint8Array(sub.options.applicationServerKey);
    const b = b64uToBytes(key);
    return a.length === b.length && a.every((x, i) => x === b[i]);
  } catch { return true; } // older browsers don't expose it; assume same
}
async function post(path, payload) {
  const r = await fetch(path, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: app.s.id, tz: tz(), ...payload }),
  });
  let j = {};
  try { j = await r.json(); } catch {}
  return { ok: r.ok, status: r.status, ...j };
}

async function currentSub() {
  if (!supported()) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return reg ? reg.pushManager.getSubscription() : null;
}

async function sendSubscription(sub) {
  const s = app.s;
  // make sure the server has the latest save, so "おなかすいた" timing is right
  await Store.sync();
  const r = await post('/api/subscribe', { subscription: sub.toJSON(), origin: location.origin, prefs: s.settings.notif });
  return r.ok;
}

// Must be called from a tap (iOS only allows the permission prompt after a user gesture).
async function enable() {
  const s = app.s;
  if (!supported()) { toast('このブラウザは通知に対応していないみたい'); return false; }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') {
    toast(perm === 'denied' ? '通知がブロックされています（せっていアプリからオンにしてね）' : '通知はオフのままです', 3200);
    return false;
  }
  const cfg = await loadConfig(true);
  if (!cfg?.vapidPublicKey) { toast('サーバーの通知のじゅんびがまだみたい（VAPIDキー未設定）', 3600); return false; }
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub && !sameKey(sub, cfg.vapidPublicKey)) { await sub.unsubscribe(); sub = null; }
    sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(cfg.vapidPublicKey) });
    if (!(await sendSubscription(sub))) throw new Error('subscribe failed');
    s.settings.pushOn = true;
    s.settings.pushSyncedDay = new Date().toDateString();
    app.afterChange();
    sfx.sparkle();
    app.say(s.cat.personality === 'tsun' ? 'べ、べつに…でも、よぶからね' : 'これで、おしらせできるにゃ♡', 'happy');
    return true;
  } catch (e) {
    console.warn(e);
    toast('通知のとうろくにしっぱいしました。もういちどためしてね', 3200);
    return false;
  }
}

async function disable() {
  const s = app.s;
  try { const sub = await currentSub(); await sub?.unsubscribe(); } catch {}
  try { await post('/api/unsubscribe', {}); } catch {}
  s.settings.pushOn = false;
  app.afterChange();
}

async function testPush() {
  const r = await post('/api/test-push', { type: ['hungry', 'walk', 'lonely', 'morning'][Math.floor(Math.random() * 4)] }).catch(() => ({ ok: false }));
  if (r.ok) toast('テスト通知をおくったよ。ホーム画面にもどってまってね', 3400);
  else if (r.status === 429) toast('テストはきょうはもうおしまい');
  else if (r.status === 404) toast('通知のとうろくがみつからない…いちどオフ→オンにしてみてね', 3400);
  else toast(`おくれなかった…（${r.error || r.status || 'オフライン'}）`, 3400);
}

const shareIcon = () => h('span', { class: 'share-ico', html: '<svg viewBox="0 0 20 22" width="20" height="22" fill="none" stroke="#3b82f6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13V2M6 5.5 10 1.8l4 3.7"/><path d="M6.5 8H4.5a1.5 1.5 0 0 0-1.5 1.5v9A1.5 1.5 0 0 0 4.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 15.5 8h-2"/></svg>' });
const step = (n, ...t) => h('div', { class: 'guide-step' }, h('div', { class: 'n' }, n), h('div', { class: 't' }, ...t));

function iosGuide() {
  return h('div', {},
    h('div', { style: { textAlign: 'center' } }, h('div', { class: 'big-ico' }, '📲')),
    h('p', { class: 'note', style: { textAlign: 'center' } }, 'iPhoneでは、もふねこを「ホーム画面に追加」すると通知がとどくようになるよ。'),
    h('div', { class: 'list', style: { marginTop: '10px' } },
      step(1, 'Safariでこのページをひらく（ほかのアプリの中のブラウザではできないよ）'),
      step(2, '画面下の ', shareIcon(), '（共有ボタン）をタップ'),
      step(3, 'メニューをすこし下へスクロールして「ホーム画面に追加」をタップ'),
      step(4, '右上の「追加」をタップ'),
      step(5, 'ホーム画面にふえた「もふねこ」アイコンからひらいて、もういちど「つうち」→「通知をオンにする」')),
    h('p', { class: 'note', style: { marginTop: '10px' } }, '※ iOS 16.4 以降が必要です。ねこのデータは、ホーム画面のアプリにはひきつがれないことがあります。そのときは「せってい」の「ひきつぎコード」をつかってね。'),
    h('div', { style: { marginTop: '10px' } }, h('button', { class: 'btn block white', onclick: () => { navigator.clipboard?.writeText(app.s.id).then(() => toast('ひきつぎコードをコピーしたよ')); } }, 'ひきつぎコードをコピー')));
}

async function openSettings(a) {
  app = a;
  const s = app.s;
  let sheet;
  const sw = (checked, onchange) => h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked, onchange: (e) => onchange(e.target.checked) }), h('i'));

  const render = async () => {
    const parts = [];
    const sub = await currentSub().catch(() => null);
    const on = !!sub && Notification.permission === 'granted';
    if (s.settings.pushOn !== on) { s.settings.pushOn = on; app.afterChange(); }

    if (!supported() && isIOS() && !isStandalone()) {
      parts.push(iosGuide());
    } else if (!supported()) {
      parts.push(h('p', { class: 'note' }, 'このブラウザは通知に対応していないみたい。iPhoneはSafari、AndroidはChromeでひらいてね。'));
    } else if (Notification.permission === 'denied') {
      parts.push(h('div', { style: { textAlign: 'center' } }, h('div', { class: 'big-ico' }, '🔕')),
        h('p', { class: 'note' }, '通知がブロックされています。'),
        h('p', { class: 'note' }, isIOS() ? 'iPhoneの「設定」→「通知」→「もふねこ」で「通知を許可」をオンにしてね。' : 'ブラウザのアドレスバーの🔒（またはアプリ情報）→「通知」→「許可」にしてね。'));
    } else if (on) {
      parts.push(h('div', { class: 'row' }, h('div', { class: 'ico' }, '🔔'), h('div', { class: 'main' }, h('div', { class: 'ttl' }, '通知はオンです'), h('div', { class: 'desc' }, '1日さいだい4回。よる23時〜あさ7時はおやすみ'))),
        h('div', { style: { display: 'flex', gap: '8px', marginTop: '10px' } },
          h('button', { class: 'btn mint', style: { flex: 1 }, onclick: () => { sfx.tap(); testPush(); } }, 'テスト通知'),
          h('button', { class: 'btn white', style: { flex: 1 }, onclick: async () => { sfx.tap(); await disable(); sheet.set(await render()); } }, 'オフにする')));
    } else {
      parts.push(h('div', { style: { textAlign: 'center' } }, h('div', { class: 'big-ico' }, '🐾')),
        h('p', { class: 'note', style: { textAlign: 'center' } }, `${s.cat.name}がおなかをすかせたときや、おさんぽからかえったときに、おしらせがとどくよ。`),
        h('button', { class: 'btn block pink', onclick: async (e) => {
          e.currentTarget.disabled = true;
          await enable();
          sheet.set(await render());
        } }, '通知をオンにする'));
      if (isIOS() && !isStandalone()) parts.push(h('p', { class: 'note', style: { marginTop: '8px' } }, 'うまくいかないときは、ホーム画面に追加してからためしてね。'));
      if (installPrompt) parts.push(h('div', { style: { marginTop: '8px' } }, h('button', { class: 'btn block white', onclick: async () => { installPrompt.prompt(); installPrompt = null; } }, '📲 ホーム画面に追加する')));
    }

    parts.push(h('div', { class: 'section-title' }, 'とどける通知'),
      h('div', { class: 'list' }, TYPES.map((t) => h('div', { class: 'row' },
        h('div', { class: 'ico' }, t.ico),
        h('div', { class: 'main' }, h('div', { class: 'ttl' }, t.name), h('div', { class: 'desc' }, t.desc)),
        sw(s.settings.notif[t.k] !== false, async (v) => {
          s.settings.notif[t.k] = v;
          app.afterChange();
          post('/api/prefs', { prefs: s.settings.notif }).catch(() => {});
        })))),
      h('p', { class: 'note', style: { marginTop: '10px' } }, 'アプリのアイコンには、まだみていない通知の数がでるよ（対応している端末のみ）。'));
    return h('div', {}, parts);
  };
  sheet = openSheet('つうち', h('div', { class: 'note' }, 'よみこみ中…'));
  sheet.set(await render());
}

// A gentle one-time suggestion after the first walk. The permission prompt itself
// only appears if the user taps the button.
async function suggest(reason) {
  const s = app.s;
  if (s.flags.pushSuggested || s.settings.pushOn || !supported() && !(isIOS() && !isStandalone())) return;
  if (supported() && Notification.permission !== 'default') return;
  s.flags.pushSuggested = true;
  app.afterChange();
  const r = await modal({
    title: 'おしらせしてもいい？',
    body: h('div', {}, h('div', { class: 'big-ico' }, '🔔'),
      h('p', {}, reason === 'walk' ? 'おさんぽからかえってきたら、つうちでおしらせできるよ。' : 'ねこのようすを、つうちでおしらせできるよ。'),
      h('p', { class: 'note' }, 'あとから「もっと → つうち」でもかえられます')),
    buttons: [{ label: '通知をオンにする', value: 'yes' }, { label: 'あとで', cls: 'white', value: 'no' }],
  });
  if (r !== 'yes') return;
  if (supported()) await enable();
  else openSettings(app);
}

async function onOpen() {
  if (!app) return;
  try { navigator.clearAppBadge?.(); } catch {}
  post('/api/opened', {}).catch(() => {});
  // keep the server copy of the subscription fresh (it can rotate), once a day
  const s = app.s;
  if (!s.settings.pushOn || !supported() || Notification.permission !== 'granted') return;
  const day = new Date().toDateString();
  if (s.settings.pushSyncedDay === day) return;
  const sub = await currentSub().catch(() => null);
  if (!sub) { s.settings.pushOn = false; app.afterChange(); return; }
  if (await sendSubscription(sub).catch(() => false)) { s.settings.pushSyncedDay = day; app.afterChange(); }
}

export const Push = {
  init(a) {
    app = a;
    addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; });
    navigator.serviceWorker?.addEventListener('message', (e) => {
      if (e.data?.type === 'push') app.say?.(e.data.body || 'にゃ', 'surprised');
    });
    setTimeout(onOpen, 1500);
  },
  onOpen,
  openSettings,
  suggest,
  unsubscribe: async () => { if (app) await disable(); },
};
