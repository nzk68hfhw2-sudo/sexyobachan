/* たのしいアイス屋さん：Supabase 接続テスト（Gravity の中で Supabase と通信できるかを調べるだけの小さなページ）
   - ゲーム本体ではありません。ログインもデータ保存もしません。パスワードも送りません。
   - 通信先は Supabase のプロジェクト 1つと、この nettest.js を置いた Netlify サイトだけです。
   - ローダー側で window.NT_SB_URL / window.NT_SB_KEY を入れておくと、そのプロジェクトと公開用キーで試します。 */
(function () {
  'use strict';
  var SB = String(window.NT_SB_URL || 'https://tzccnrnwexewlwogrkuk.supabase.co').replace(/\/+$/, '');
  var KEY = String(window.NT_SB_KEY || '');
  var HOME = '';
  try { HOME = new URL(document.currentScript.src).origin; } catch (e) { HOME = ''; }
  var TIMEOUT = 9000;

  // ---- CSP の違反イベントを ひろう（ブロックの理由が わかる）----
  var csp = [];
  document.addEventListener('securitypolicyviolation', function (e) {
    csp.push({ d: e.effectiveDirective || e.violatedDirective || '?', u: String(e.blockedURI || ''), p: String(e.originalPolicy || '') });
  });
  function cspSince(since) { // この テストの あいだに 出た CSP 違反（テストは 1つずつ じゅんばんに 走る）
    var d = []; for (var i = since; i < csp.length; i++) if (d.indexOf(csp[i].d) < 0) d.push(csp[i].d);
    return d.join(',');
  }

  // ---- 画面 ----
  var css = '#nt{position:fixed;left:0;top:0;right:0;bottom:0;overflow:auto;-webkit-overflow-scrolling:touch;background:#fff7fa;color:#4a3340;font:14px/1.5 -apple-system,"Hiragino Sans",sans-serif;z-index:2147483000;' +
    'padding:calc(env(safe-area-inset-top,0px) + 14px) 14px calc(env(safe-area-inset-bottom,0px) + 24px);box-sizing:border-box;-webkit-text-size-adjust:100%}' +
    '#nt h1{font-size:18px;margin:0 0 4px;color:#ff5c93}#nt .sub{font-size:12px;color:#8a6f7c;margin:0 0 10px}' +
    '#nt .box{background:#fff;border:2px solid #ffc2d6;border-radius:14px;padding:10px 12px;margin:0 0 10px}' +
    '#nt .big{font-size:17px;font-weight:bold}#nt .ok{color:#1f9d55}#nt .ng{color:#d6336c}#nt .un{color:#b7791f}' +
    '#nt .row{display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-top:1px dashed #ffd9e5}#nt .row:first-child{border-top:0}' +
    '#nt .mk{flex:0 0 26px;font-size:18px;font-weight:bold;text-align:center}#nt .nm{font-weight:bold}#nt .dt{font-size:11px;color:#8a6f7c;word-break:break-all}' +
    '#nt .code{font:bold 20px/1.3 ui-monospace,Menlo,monospace;letter-spacing:.06em;word-break:break-all;color:#333}' +
    '#nt textarea{width:100%;height:120px;box-sizing:border-box;font:11px/1.4 ui-monospace,Menlo,monospace;border:1px solid #ffc2d6;border-radius:8px;padding:6px}' +
    '#nt button{min-height:46px;padding:0 18px;border:0;border-radius:23px;background:#ff7aa8;color:#fff;font:bold 15px sans-serif}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var old = document.getElementById('icl'); if (old) old.style.display = 'none';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var root = el('div'); root.id = 'nt';
  root.appendChild(el('h1', '', 'Supabase せつぞくテスト'));
  root.appendChild(el('p', 'sub', 'Gravity の中から Supabase と つうしん できるかを しらべます（ログインや ほぞんは しません）'));
  var verdictBox = el('div', 'box'); var verdict = el('div', 'big un', 'しらべています…'); var codeEl = el('div', 'code', '');
  verdictBox.appendChild(verdict); verdictBox.appendChild(el('div', 'sub', 'けっかコード（これを つたえてください）')); verdictBox.appendChild(codeEl);
  root.appendChild(verdictBox);
  var list = el('div', 'box'); root.appendChild(list);
  var envBox = el('div', 'box'); root.appendChild(envBox);
  var ta = el('textarea'); ta.readOnly = true; root.appendChild(el('div', 'sub', 'くわしい きろく（ぜんぶ えらんで コピーできます）')); root.appendChild(ta);
  var again = el('button', '', 'もういちど しらべる'); again.style.marginTop = '10px'; again.onclick = function () { run(); }; root.appendChild(again);
  window.__ntReady = false;
  (document.body || document.documentElement).appendChild(root);

  var rows = {}, log = [];
  function addRow(id, name) {
    var r = el('div', 'row'), mk = el('div', 'mk un', '…'), b = el('div'); var nm = el('div', 'nm', id + '. ' + name), dt = el('div', 'dt', '');
    b.appendChild(nm); b.appendChild(dt); r.appendChild(mk); r.appendChild(b); list.appendChild(r);
    rows[id] = { mk: mk, dt: dt, res: '?', name: name };
  }
  function setRow(id, res, detail) { // res: 'o' できた / 'x' できない / '?' はんていできない
    var r = rows[id]; r.res = res;
    r.mk.textContent = res === 'o' ? '○' : res === 'x' ? '×' : '？';
    r.mk.className = 'mk ' + (res === 'o' ? 'ok' : res === 'x' ? 'ng' : 'un');
    r.dt.textContent = detail || '';
    log.push(id + ' ' + r.mk.textContent + ' ' + r.name + ' :: ' + (detail || ''));
  }
  function errText(e) { return (e && (e.name || '') + ': ' + (e.message || e)) || String(e); }
  function withTimeout(p) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error('timeout ' + TIMEOUT + 'ms')); }, TIMEOUT);
      p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }
  function hdr(json) { var h = {}; if (KEY) h.apikey = KEY; else h.apikey = 'nettest'; if (json) h['Content-Type'] = 'application/json'; return h; }

  // ---- それぞれの テスト ----
  var tests = [
    ['N', 'fetch（Netlify の じぶんの サイト）', function () {
      if (!HOME) return Promise.resolve(['?', 'nettest.js の おきばしょが わかりません']);
      var t0 = Date.now();
      return withTimeout(fetch(HOME + '/index.html?nt=' + t0, { cache: 'no-store' })).then(function (r) { return ['o', 'HTTP ' + r.status + ' / ' + (Date.now() - t0) + 'ms']; });
    }],
    ['A', 'fetch（Supabase に とどくか・中身は よまない）', function () {
      var t0 = Date.now();
      return withTimeout(fetch(SB + '/auth/v1/health', { mode: 'no-cors', cache: 'no-store' })).then(function (r) { return ['o', 'type=' + r.type + ' / ' + (Date.now() - t0) + 'ms']; });
    }],
    ['B', 'fetch GET（Supabase の へんじを よむ）', function () {
      var t0 = Date.now();
      return withTimeout(fetch(SB + '/auth/v1/settings', { headers: hdr(false), cache: 'no-store' })).then(function (r) {
        return r.text().then(function (tx) { return ['o', 'HTTP ' + r.status + ' / ' + (Date.now() - t0) + 'ms / ' + tx.slice(0, 70)]; });
      });
    }],
    ['C', 'fetch POST（JSON を おくる・ログインと おなじ かたち）', function () {
      var t0 = Date.now(); // にせの あてさき・にせの キーで かたちだけ ためす（ログインは しない）
      return withTimeout(fetch(SB + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: hdr(true), body: JSON.stringify({ refresh_token: 'nettest' }), cache: 'no-store' })).then(function (r) {
        return r.text().then(function (tx) { return ['o', 'HTTP ' + r.status + ' / ' + (Date.now() - t0) + 'ms / ' + tx.slice(0, 70)]; });
      });
    }],
    ['D', 'XMLHttpRequest GET', function () {
      return withTimeout(new Promise(function (res, rej) {
        var t0 = Date.now(), x = new XMLHttpRequest(); x.open('GET', SB + '/auth/v1/settings'); x.setRequestHeader('apikey', KEY || 'nettest');
        x.onload = function () { res(['o', 'HTTP ' + x.status + ' / ' + (Date.now() - t0) + 'ms']); };
        x.onerror = function () { rej(new Error('XHR error (status ' + x.status + ')')); };
        x.send();
      }));
    }],
    ['E', 'script タグ（さんこう）', function () {
      var n0 = csp.length;
      return withTimeout(new Promise(function (res) {
        var s = document.createElement('script'); s.src = SB + '/auth/v1/health?nt=' + Date.now();
        s.onload = function () { res(['o', 'よみこめた']); };
        s.onerror = function () { setTimeout(function () { var d = cspSince(n0); res(d ? ['x', 'CSP で ブロック: ' + d] : ['?', 'CSP では とめられていない（JS ではない へんじ なので エラーは ふつう）']); }, 400); };
        document.head.appendChild(s);
      }));
    }],
    ['F', 'フォーム送信（POST・かくれた iframe へ）（さんこう）', function () {
      var n0 = csp.length;
      return new Promise(function (res) {
        var name = 'ntf' + Date.now(), fr = document.createElement('iframe'); fr.name = name; fr.style.cssText = 'position:absolute;width:1px;height:1px;left:-9px;top:-9px;border:0;opacity:0';
        document.body.appendChild(fr);
        setTimeout(function () {
          var done = false, sent = Date.now();
          fr.onload = function () {
            if (done) return;
            var moved = false; try { moved = String(fr.contentWindow.location.href) !== 'about:blank'; } catch (e) { moved = true; } // べつオリジンの ページに かわると よめなくなる
            if (!moved) return;
            done = true; var ms = Date.now() - sent;
            setTimeout(function () { var d = cspSince(n0); res(d ? ['x', 'CSP で ブロック: ' + d] : ['o', 'iframe が よみこまれた / ' + ms + 'ms']); }, 400);
          };
          var f = document.createElement('form'); f.method = 'POST'; f.action = SB + '/auth/v1/token?grant_type=refresh_token'; f.target = name; f.style.display = 'none';
          var i = document.createElement('input'); i.type = 'hidden'; i.name = 'nt'; i.value = '1'; f.appendChild(i); document.body.appendChild(f);
          try { f.submit(); } catch (e) { done = true; res(['x', errText(e)]); return; }
          setTimeout(function () { if (done) return; done = true; var d = cspSince(n0); res(['x', d ? 'CSP で ブロック: ' + d : 'へんじが かえってこない（サンドボックスで フォーム禁止 かも）']); }, 6000);
        }, 300);
      });
    }],
    ['W', 'WebSocket（さんこう）', function () {
      var n0 = csp.length;
      return new Promise(function (res) {
        var done = false, t0 = Date.now(), ws;
        function fin(v) { if (done) return; done = true; try { ws && ws.close(); } catch (e) { /* */ } res(v); }
        try { ws = new WebSocket(SB.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(KEY || 'nettest') + '&vsn=1.0.0'); } catch (e) { fin(['x', errText(e)]); return; }
        ws.onopen = function () { fin(['o', 'ひらいた / ' + (Date.now() - t0) + 'ms']); };
        ws.onerror = function () { setTimeout(function () { var d = cspSince(n0); fin(d ? ['x', 'CSP で ブロック: ' + d] : ['?', 'ひらけない（キーなしでは ことわられるのが ふつう）/ ' + (Date.now() - t0) + 'ms']); }, 300); };
        setTimeout(function () { fin(['?', 'timeout']); }, 7000);
      });
    }]
  ];

  function envInfo() {
    var o = [];
    function add(k, v) { o.push(k + ': ' + v); }
    var ls = '×'; try { localStorage.setItem('__nt', '1'); ls = localStorage.getItem('__nt') === '1' ? '○' : '×'; localStorage.removeItem('__nt'); } catch (e) { ls = '× (' + e.name + ')'; }
    add('localStorage', ls);
    add('cookie', navigator.cookieEnabled ? '○' : '×');
    add('origin', String(window.origin || (location && location.origin)));
    add('protocol', location.protocol + ' / host ' + (location.host || '(なし)'));
    var inFrame = '?'; try { inFrame = window.self !== window.top ? 'はい' : 'いいえ'; } catch (e) { inFrame = 'はい（おやが べつオリジン）'; }
    add('iframe の中', inFrame);
    add('secure context', window.isSecureContext ? '○' : '×');
    add('crypto.subtle', (window.crypto && window.crypto.subtle) ? '○' : '×');
    add('online', navigator.onLine ? '○' : '×');
    var metas = document.querySelectorAll('meta[http-equiv]'), m = [];
    for (var i = 0; i < metas.length; i++) if (/content-security-policy/i.test(metas[i].httpEquiv)) m.push(metas[i].content);
    add('CSP meta', m.length ? m.join(' || ').slice(0, 300) : '(なし)');
    add('Supabase', SB + (KEY ? ' / キーあり(' + KEY.slice(0, 16) + '…)' : ' / キーなし'));
    add('Netlify', HOME || '?');
    add('UA', navigator.userAgent.slice(0, 120));
    return o;
  }

  var running = false;
  function run() {
    if (running) return; running = true; window.__ntReady = false;
    list.textContent = ''; rows = {}; log = []; csp.length = 0;
    verdict.textContent = 'しらべています…'; verdict.className = 'big un'; codeEl.textContent = '';
    for (var i = 0; i < tests.length; i++) addRow(tests[i][0], tests[i][1]);
    var k = 0;
    function next() {
      if (k >= tests.length) { finish(); return; }
      var t = tests[k++], n0 = csp.length, p;
      try { p = t[2](); } catch (e) { p = Promise.reject(e); }
      p.then(function (v) { setRow(t[0], v[0], v[1]); }, function (e) {
        return new Promise(function (res) { setTimeout(function () { // CSP 違反の しらせは すこし おくれて とどく
          var d = cspSince(n0); setRow(t[0], 'x', errText(e) + (d ? ' / CSP で ブロック: ' + d : '')); res();
        }, 350); });
      }).then(function () { setTimeout(next, 150); });
    }
    next();
  }
  function finish() {
    var r = function (id) { return rows[id].res; }, mark = function (id) { return id + (r(id) === 'o' ? '○' : r(id) === 'x' ? '×' : '？'); };
    var code = ['N', 'A', 'B', 'C', 'D', 'E', 'F', 'W'].map(mark).join(' ');
    codeEl.textContent = code;
    var v, cls;
    if (r('B') === 'o' && r('C') === 'o') { v = '○ fetch で Supabase と つうしん できます'; cls = 'ok'; }
    else if (r('B') === 'o' || r('C') === 'o' || r('D') === 'o') { v = '△ いちぶの つうしんだけ できます（くわしくは コードを つたえてください）'; cls = 'un'; }
    else if (r('A') === 'o') { v = '△ Supabase には とどくけれど、へんじが よめません'; cls = 'un'; }
    else if (r('F') === 'o') { v = '× fetch は つかえません（フォーム送信は とおります）'; cls = 'ng'; }
    else { v = '× Supabase と つうしん できません'; cls = 'ng'; }
    verdict.textContent = v; verdict.className = 'big ' + cls;
    var env = envInfo();
    envBox.textContent = '';
    envBox.appendChild(el('div', 'nm', 'かんきょう'));
    for (var i = 0; i < env.length; i++) envBox.appendChild(el('div', 'dt', env[i]));
    var cs = [], seen = {};
    for (var j = 0; j < csp.length; j++) { var key = csp[j].d + ' ' + csp[j].u; if (!seen[key]) { seen[key] = 1; cs.push('CSP違反 ' + key); } }
    if (csp.length) cs.push('CSP: ' + csp[0].p.slice(0, 600));
    for (var q = 0; q < cs.length; q++) envBox.appendChild(el('div', 'dt', cs[q]));
    ta.value = ['けっかコード: ' + code, v].concat(log, env, cs).join('\n');
    running = false; window.__ntReady = true; window.__ntCode = code;
  }
  run();
})();
