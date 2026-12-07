ピンキー・プロミス ～恐怖のネイルサロン～  公開手順

1. pinky_promise.zip を解凍し、中のフォルダ一式を Netlify に「新しいサイト」としてドラッグ＆ドロップでアップロードします（ほかのゲームのサイトには上書きしないでください）。
2. Netlify の Site configuration → Change site name で、サイト名を「pinky-promise-nail」にします。
   ※その名前が使えない場合は、好きな名前にして、loader_prompt.txt の中の
     https://pinky-promise-nail.netlify.app/game.js
     の「pinky-promise-nail」の部分を、自分のサイト名に書き換えてから使ってください。
3. Safari で https://（サイト名）.netlify.app/ を開き、ゲームが動くか確認します。
   https://（サイト名）.netlify.app/game.js を開いて、文字がずらっと出ればOKです。
4. Gravity の AI には loader_prompt.txt の中身をそのまま渡し、ローダーだけ作らせます（script方式）。
   https://（サイト名）.netlify.app/?loader を開くと、ローダープロンプトをコピーできます。
5. 更新するときは Netlify の Deploys → 「browse to upload」で新しいフォルダをアップロードします。

BGMを差し替えたいとき：audio フォルダを作り、title.m4a / salon_a.m4a / salon_b.m4a / salon_night.m4a / strange.m4a / result.m4a / ending.m4a を入れてアップロードすると、自動でそちらが使われます（無いものは内蔵BGMのまま）。

注意：営業モードにはホラー演出・大きな音があります（起動時に警告を表示します）。セーブは端末・ブラウザごとです。
ジャンプスケア画像は、いただいた画像のうち 07・08・19 以外を使用しています。
