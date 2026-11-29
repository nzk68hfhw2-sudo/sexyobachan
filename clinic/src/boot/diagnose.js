/**
 * Turns low-level failures into readable Japanese explanations WITH THE CAUSE.
 * Pure functions (no DOM): they only build FatalInfo objects for showFatal().
 *
 * A <script>/<img> load gives no HTTP status, so the cause is narrowed down
 * from what we can observe: online/offline, whether the element fired `load`
 * or `error`, whether a tiny probe image on the same host still loads, and
 * whether the checksum of the content matched.
 */

/**
 * @typedef {Object} AssetFailure
 * @property {'unreachable'|'timeout'|'bad-content'|'checksum'|'decode'|'image'|'not-in-manifest'|'aborted'} code
 * @property {string} name   asset name in the manifest
 * @property {string} url    URL that failed (last attempt)
 * @property {number} [attempts] how many times it was tried
 * @property {string} [detail]   extra low-level text
 * @property {boolean} online    navigator.onLine at the time of failure
 * @property {boolean|null} [hostReachable] result of the same-host probe (null = not tested)
 * @property {string} base       asset base URL
 * @property {'script'|'BASE_URL'|'page'} baseSource
 * @property {boolean} [isFile]  page runs from file://
 */

function originOf(url) {
  const m = /^([a-z][a-z0-9+.-]*:\/\/[^/]+)/i.exec(url || '');
  return m ? m[1] : url || '';
}

/**
 * @param {AssetFailure} f
 * @returns {import('./errors.js').FatalInfo}
 */
export function explainAssetFailure(f) {
  const causes = [];
  const hints = [];
  let title = '素材の読み込みに失敗しました';
  const host = originOf(f.url) || originOf(f.base);
  const placeholder = f.baseSource === 'BASE_URL' && /CHANGE-ME/i.test(f.base);

  if (placeholder) {
    causes.push('game.js の先頭にある BASE_URL が、まだ仮の値（CHANGE-ME）のままです。');
    hints.push('config/site.json の baseUrl（または game.js 先頭の BASE_URL）を、公開した Netlify の URL に書きかえてください。');
  } else if (f.code === 'not-in-manifest') {
    title = '素材の一覧にないファイルが要求されました';
    causes.push('プログラムが要求した素材「' + f.name + '」が、素材の一覧（マニフェスト）にありません。');
    hints.push('ゲームを作り直して（ビルドし直して）アップロードし直してください。');
  } else if (!f.online) {
    causes.push('端末がオフラインです（通信が切れています）。');
    hints.push('電波や Wi-Fi を確認してから「再読み込み」を押してください。');
  } else if (f.code === 'timeout') {
    causes.push('時間内に読み込みが終わりませんでした（回線が遅いか、途中で止まっています）。');
    if (f.hostReachable === false) causes.push('ゲームの置き場所（' + host + '）に、いまは届きません。');
    hints.push('通信の良い場所で「再読み込み」を押してください。');
  } else if (f.code === 'unreachable' || f.code === 'image') {
    if (f.hostReachable === true) {
      causes.push('ゲームの置き場所には届きますが、このファイルだけが読めません（「ページが見つかりません（404）」に相当）。');
      causes.push('アップロードのときに素材（assets フォルダ）が欠けたか、game.js と素材の版が合っていない可能性があります。');
      hints.push('作者の方へ：zip の中身をすべて上書きアップロードし直してください。');
    } else if (f.hostReachable === false) {
      causes.push('ゲームの置き場所（' + host + '）に届きません。');
      causes.push('URL のまちがい・サイトの停止・通信のブロックのいずれかです。');
      hints.push('時間をおいて「再読み込み」を押してください。');
    } else {
      causes.push('ファイルを読み込めませんでした（見つからない・ブロックされた・通信が切れた のいずれか）。');
      hints.push('「再読み込み」を押してください。');
    }
    if (f.isFile) {
      causes.push('このページはファイルから直接開かれています（file://）。ブラウザの制限で読めないファイルがあります。');
    }
  } else if (f.code === 'bad-content') {
    causes.push('ファイルは届きましたが、中身が素材データではありませんでした。');
    causes.push('サーバーがエラーページを返したか、別の版のファイルが混ざっています。');
    hints.push('「再読み込み」を押してください。直らない場合は、作者がアップロードをやり直す必要があります。');
  } else if (f.code === 'checksum' || f.code === 'decode') {
    causes.push('ファイルの中身が壊れているか、古い版と新しい版が混ざっています（チェックサム不一致）。');
    hints.push('ゲームが更新された直後に起きることがあります。「再読み込み」を押してください。');
  } else {
    causes.push('読み込みが中断されました。');
    hints.push('「再読み込み」を押してください。');
  }

  /** @type {Array<[string, string]>} */
  const tech = [
    ['素材', f.name],
    ['URL', f.url],
    ['種類', f.code + (f.detail ? ' (' + f.detail + ')' : '')],
  ];
  if (f.attempts) tech.push(['試行回数', String(f.attempts)]);
  tech.push(['置き場所への到達', f.hostReachable === true ? 'できる' : f.hostReachable === false ? 'できない' : '未確認']);

  return {
    code: 'asset-' + f.code,
    title,
    message: '「' + f.name + '」を読み込めなかったため、ゲームを始められません。',
    causes,
    hints,
    tech,
  };
}

/**
 * @typedef {Object} WebGLFailure
 * @property {boolean} hasApi   window.WebGL2RenderingContext exists
 * @property {boolean} webgl1   a WebGL1 context could be created
 * @property {string} [statusMessage] browser's own reason, when given
 * @property {string} [detail]  exception text from three.js, when it failed later
 */

/**
 * @param {WebGLFailure} f
 * @returns {import('./errors.js').FatalInfo}
 */
export function explainWebGLFailure(f) {
  const causes = [];
  const hints = [];
  if (!f.hasApi) {
    causes.push('このブラウザは WebGL2（3D 表示の機能）に対応していません。');
    hints.push('iPhone / iPad は iOS 15 以上に更新してください。パソコンは最新の Chrome / Safari / Edge / Firefox を使ってください。');
  } else if (f.webgl1) {
    causes.push('古い方式の 3D（WebGL1）は使えますが、このゲームに必要な WebGL2 が使えません。');
    hints.push('OS とブラウザを最新に更新してください。');
  } else {
    causes.push('この端末・アプリでは、いま 3D 表示（WebGL）が使えません。');
    causes.push('ブラウザの設定で無効になっている、グラフィック機能が一時的に止まっている、または同時に開いている 3D のページが多すぎる可能性があります。');
    hints.push('ほかのタブやアプリを閉じて「再読み込み」を押してください。');
    hints.push('直らない場合は、Safari（または別のブラウザ）で開き直してください。');
  }
  /** @type {Array<[string, string]>} */
  const tech = [
    ['WebGL2RenderingContext', f.hasApi ? 'あり' : 'なし'],
    ['WebGL1', f.webgl1 ? '使える' : '使えない'],
  ];
  if (f.statusMessage) tech.push(['ブラウザの説明', f.statusMessage]);
  if (f.detail) tech.push(['詳細', f.detail]);
  return {
    code: 'webgl2-unavailable',
    title: '3D 表示（WebGL2）が使えません',
    message: 'このゲームはフル 3D のため、WebGL2 が使えない環境では動きません。',
    causes,
    hints,
    tech,
  };
}
