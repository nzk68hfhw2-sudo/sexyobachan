# 画面の前後比較

同じ視点のスクリーンショットを2つのビルドから撮り、差を数値にする。

```sh
npx http-server <前のビルドのフォルダ> -p 8124 -c-1 -s &
npx http-server dist -p 8123 -c-1 -s &
node tools/visual/shots.cjs http://localhost:8124 /tmp/cmp/before
node tools/visual/shots.cjs http://localhost:8123 /tmp/cmp/after
node tools/visual/compare.cjs /tmp/cmp/before /tmp/cmp/after 0gate 1login 2title 3start 4road 5sky
```

ゲームは止まっていない（背景が動く・乱数がフレーム時間に左右される）ので、同じビルドを2回撮っても差は出る。
必ず「同じビルド同士の差（誤差）」も測って、それと比べること。
