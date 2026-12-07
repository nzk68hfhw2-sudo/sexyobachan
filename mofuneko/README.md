# 🐾 もふねこ

ふわふわの猫をそだてる、ホーム画面に追加できるWebアプリ（PWA）です。
お世話・おさんぽ・ずかん・ミニゲーム・AIおしゃべり・えにっき・プッシュ通知に対応しています。

- 画像ファイルは使わず、猫も部屋もすべてコード（Canvas）で描いています
- ビルド不要（HTML / CSS / JavaScript だけ）。一度ひらけばオフラインでも動きます
- サーバーは Cloudflare Workers ひとつ（画面・API・通知の定期チェック）＋ D1 データベース。無料枠で動きます
- AI の APIキーはサーバー側だけに置き、画面（ブラウザ）には一切出しません

```
mofuneko/
├─ public/            画面（PWA）。ここがそのまま配信されます
│  ├─ index.html, css/, js/   … アプリ本体
│  ├─ js/shared/rules.js       … ステータスの減り方など（画面とサーバーで共通）
│  ├─ sw.js                    … Service Worker（オフライン・通知の受信）
│  └─ manifest.webmanifest, icons/
├─ src/               サーバー（Cloudflare Worker）
│  ├─ worker.js       … /api/* の入口と5分ごとの定期実行
│  ├─ ai.js           … AIおしゃべり・えにっき（Claude API）
│  ├─ notify.js       … いつ・どの通知をおくるかの判定
│  └─ webpush.js      … Web Push の暗号化と送信
├─ schema.sql         データベースの表
├─ wrangler.toml      Cloudflare の設定
└─ tools/             テスト・鍵の生成・アイコン生成
```

---

## ✅ あなたがやること（まとめ）

| # | やること | どこで |
|---|---|---|
| 1 | Node.js（v20以上）をパソコンに入れる | https://nodejs.org |
| 2 | Cloudflare のアカウントをつくる（無料） | https://dash.cloudflare.com/sign-up |
| 3 | Claude Console のアカウントをつくり、APIキーを発行する（AIおしゃべり用・有料／使った分だけ） | https://platform.claude.com |
| 4 | Claude Console で **月の利用上限（Spend limit）** を決めておく（使いすぎ防止） | Claude Console の Billing / Limits |
| 5 | 下の「デプロイ手順」をコマンドで実行する | パソコンのターミナル |
| 6 | iPhone で「ホーム画面に追加」→ 通知をオンにしてテストする | iPhone の Safari |

> APIキーと VAPID の秘密鍵は、**だれにも見せない・GitHubにあげない・チャットにはりつけない**でください。

---

## 🚀 デプロイ手順（はじめての人向け）

ターミナル（Mac は「ターミナル」、Windows は「PowerShell」）で、1つずつ実行してください。

### 0. コードをパソコンに入れる（はじめにいちど）

1. GitHub のリポジトリを開き、左上のブランチ名のところで **`claude/cat-raising-pwa-7mn31h`** を選びます（`main` のままだと入っていません）
2. 緑の **「Code」→「Download ZIP」** を押し、ダウンロードしたZIPを右クリック →「すべて展開」
3. できたフォルダの中の **`mofuneko`** フォルダ（`package.json` が見える場所）を開く
4. フォルダの何もない所で右クリック →「**ターミナルで開く**」（Mac は、フォルダを右クリック →「フォルダに新規ターミナル」）

> `cd : パス 'C:\Users\USER\mofuneko' が存在しないため…` と出るのは、ここまでをやる前に `cd mofuneko` を実行したときです。
> ターミナルを上の4でひらけば、`cd mofuneko` は不要です。

### 1. 必要なものを入れる

ターミナルで、`mofuneko` フォルダの中にいることを確認して実行します。

```bash
npm install
```

> Windows で `npm : このシステムではスクリプトの実行が無効になっているため…` と出たときは、
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` を実行（「Y」→ Enter）してから、やりなおしてください。

### 2. Cloudflare にログイン

```bash
npx wrangler login
```

ブラウザがひらくので「Allow（許可）」を押します。

### 3. データベースをつくる

```bash
npx wrangler d1 create mofuneko
```

画面に `database_id = "xxxxxxxx-xxxx-..."` のような行が出ます。
その値をコピーして、`wrangler.toml` の

```toml
database_id = "00000000-0000-0000-0000-000000000000"
```

を書きかえて保存します。つづけて、表をつくります。

```bash
npm run db:init
```

（「Ok to proceed?」ときかれたら `y` を押します）

### 4. 通知用の鍵（VAPID）をつくる

```bash
npm run vapid
```

2つの鍵が表示されます。

- **VAPID_PUBLIC_KEY**（公開してOK）→ `wrangler.toml` の `VAPID_PUBLIC_KEY = ""` の `""` の中にはりつけて保存
- **VAPID_PRIVATE_KEY**（ひみつ）→ 次のコマンドで登録します（はりつけて Enter）

```bash
npx wrangler secret put VAPID_PRIVATE_KEY
```

> 鍵を作りなおすと、いままでの通知登録は使えなくなります（アプリで通知をオフ→オンすれば直ります）。

### 5. AI の APIキーを登録する

Claude Console（https://platform.claude.com ）の「API Keys」でキーを作り、次のコマンドで登録します。

```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

> APIキーを登録しなくてもアプリは動きます。その場合、おしゃべりは「かんたんなおへんじモード」（アプリ内の決まった返事）になります。

### 6. 公開する

```bash
npm run deploy
```

最後に `https://mofuneko.<あなたのサブドメイン>.workers.dev` のようなURLが表示されます。これがアプリのアドレスです 🎉

（はじめての場合、workers.dev のサブドメイン名をきかれることがあります。好きな英数字を入れてください）

---

## 📱 iPhone で通知をためす

iPhone の通知は **「ホーム画面に追加」したアプリからだけ** 使えます（iOS 16.4 以降）。

1. iPhone の **Safari** で、デプロイしたURLをひらく
2. 画面下の **共有ボタン**（□に↑のマーク）をタップ
3. 下へスクロールして **「ホーム画面に追加」** →「追加」
4. ホーム画面の **もふねこ** アイコンからひらく
5. ねこを作ったら、下の「もっと」→「つうち」→ **「通知をオンにする」** → 「許可」
6. **「テスト通知」** を押して、すぐにホーム画面へもどる
7. 数秒で「🐾 ねこの名前」から通知がとどけば成功！アイコンに数字（バッジ）もつきます

> Safari で先に遊んでいたねこは、ホーム画面のアプリにはひきつがれないことがあります。
> そのときは Safari 側で「もっと → せってい → ひきつぎコード」をコピーし、ホーム画面のアプリで「ひきつぎコードでよびだす」に入れてください。

### Android の場合

Chrome でURLをひらき、「もっと」→「つうち」→「通知をオンにする」でOKです（ホーム画面への追加は「⋮」メニュー →「ホーム画面に追加」／「アプリをインストール」）。

### 通知がとどかないとき

- iPhone の「設定」→「通知」→「もふねこ」で通知が許可されているか
- 集中モード（おやすみモードなど）になっていないか
- アプリの「つうち」画面で「オフにする」→「通知をオンにする」をやりなおす
- サーバーのログを見る: `npx wrangler tail`（テスト通知を押したときのエラーが表示されます）

### ふだんの通知のルール

| 通知 | いつ |
|---|---|
| 🍚 おなかすいた | おなかゲージが25をきったとき（ごはん1回につき1回まで） |
| 👣 おさんぽからかえった | おさんぽが終わったとき |
| 🥺 さみしい | 24時間いじょうアプリをひらいていないとき |
| 🌅 おはよう | あさ8〜10時（その日まだひらいていなければ） |

- 1日さいだい4回（`wrangler.toml` の `NOTIF_DAILY_LIMIT` でかえられます）
- 夜23時〜朝7時はおくりません（端末のタイムゾーン基準）
- 通知どうしは45分いじょうあけます。アプリをひらいている間はおくりません
- 種類ごとに、アプリの「つうち」画面でオン・オフできます

---

## 💻 パソコンで動かしてみる（ローカル確認）

```bash
npm install
npm run db:init:local
cp .dev.vars.example .dev.vars     # Windows は copy .dev.vars.example .dev.vars
# .dev.vars をテキストエディタでひらき、APIキーと VAPID の鍵を書く（なくても動きます）
npm run dev
```

ブラウザで http://localhost:8787 をひらきます。

- 通知の定期チェックを手動で動かす: 別のターミナルで `curl "http://localhost:8787/__scheduled?cron=*/5+*+*+*+*"`
- テスト: `npm test`（通知のタイミング判定・暗号化・送信の流れをチェックします）

---

## 🤖 AI について

- モデル: `claude-haiku-5-5`（いちばん安くて速いモデル）。`src/ai.js` の `MODEL` でかえられます
- 1台あたり1日30回まで（`CHAT_DAILY_LIMIT`）、えにっきは1日3回まで（`DIARY_DAILY_LIMIT`）、全員の合計で1日1500回まで（`AI_GLOBAL_DAILY_LIMIT`）。上限をこえたり、AIにつながらないときは、アプリ内のかんたんな返事に自動できりかわります
- ねこは、おしゃべりの中でおぼえたこと（「かいぬしは〜がすき」など）を最大30こ覚えます。「もっと → おぼえたこと」でいつでも見たり消したりできます
- えにっき: 1日1回「かいてもらう」ボタンでその日の日記を、前の日のぶんは次にひらいたときに自動で書きます。絵はクレヨン風に自動で描かれます

## 💾 セーブデータ

- 端末の IndexedDB にほぞんし、サーバー（D1）にも自動でコピーします（ログイン不要・端末ごとのランダムID）
- 「せってい」のひきつぎコードで、べつの端末に同じねこをよびだせます

## 🔧 設定を変えたあと

`wrangler.toml` やコードを変えたら、もういちど `npm run deploy` するだけで反映されます。
アイコンを作りなおす場合は `npm run icons`（Playwright が必要）。
