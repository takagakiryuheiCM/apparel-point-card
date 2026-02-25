# LINE ミニアプリ フロントエンド

## フォルダ構成

```
src
|
+-- assets            # 画像、フォントなどのすべての静的ファイル
|
+-- components        # アプリケーション全体で使用される共有コンポーネント
|
+-- generated         # APIドキュメントから生成された型定義
|
+-- hooks             # アプリケーション全体で使用される共有フック
|
+-- pages             # 各ページのコンポーネント
|
+-- routes            # ルート設定
|
+-- schemas           # 入力フォームに対するスキーマ関数
|
+-- support           # アプリケーションをサポートするライブラリ
|
+-- testingUtils      # テスト時のみ利用されるユーティリティ関数
|
+-- utils             # 共有ユーティリティ関数
```

## ローカルサーバ起動

以下全てのコマンドはプロジェクトのルートディレクトリで実行されることを想定しています。

```bash
npm ci
npm run start -w web
```

`https://locahost:3000` にアクセス。

## テスト

以下全てのコマンドはプロジェクトのルートディレクトリで実行されることを想定しています。

### テスト実行

```bash
npm run test -w web
```

## snapshot テスト

以下全てのコマンドはプロジェクトのルートディレクトリで実行されることを想定しています。

### 事前準備

```bash
npx playwright install #playwright 依存関係インストール
npm run start:test -w web #ローカルサーバーの起動
```

### SnapShot テスト実行

```bash
npm run test:snapshot -w web
```

### SnapShot テスト実行結果確認

```bash
npm run test:snapshot-report -w web
```
