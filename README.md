# ねこすけ物語　森の開拓日記

千葉の森でテントひとつから暮らしを始める、PC向けの3D開拓ゲームです。昼は資源を集めて拠点を作り、夜は灯りを頼りに白い影から逃げます。

## 遊び方

[Ver.0.3 のゲーム本体をダウンロード](https://raw.githubusercontent.com/takenoko-kun/tanukinomori/main/release/Forest-Days-v03.zip)

ZIPを展開し、中のHTMLを、WebGL 2 対応の Chrome または Edge で開きます。オフラインで遊べます。ゲームの起動には展開した HTML だけで十分です。

WASD で移動、左クリックで採集、右クリックで使用・設置、E で所持品、C でクラフト、K で建築、F5 で視点変更。詳しくは[操作ガイド](遊び方.txt)をご覧ください。

更新前に P → 自動保存を出力 でセーブを保管してください。新しい版のタイトル画面から「保存ファイルを読む」で引き継げます。

## 開発

- [game/src](game/src) にゲームロジックと描画処理、[game/assets](game/assets) に人物・建物のGLB、テクスチャと環境音を収録
- [game/index.html](game/index.html) はビルド用テンプレート
- [アイコン一覧](icons.png) と [SVG素材](icons)
- [クレジット](game/Credits.txt)

Node.js 24 系で次のコマンドを実行すると、release に単体 HTML が生成されます。

```sh
cd game
npm ci
npm run build
```

自動テストにはヘッドレス WebGL が動作する環境を使います。game 内で実行してください。

```sh
npm install --no-save @drawcall/webgl@0.1.0 sharp@0.34.5
npm test
```
