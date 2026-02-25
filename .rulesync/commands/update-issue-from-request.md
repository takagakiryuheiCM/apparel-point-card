---
description: ユーザから要求された課題を更新
targets:
  - '*'
---
ユーザから要求された「$ARGUMENTS」に対して以下の手順で課題を更新します。

- GitHub CLIで既存のissueを確認する
- ユーザとのやり取りでissueの内容を調整する
- 必要に応じてラベルを追加・削除する

## 手順詳細

### GitHub CLIで既存のissueを確認する

まず、更新対象のissue番号を確認します。ユーザが指定していない場合は、`gh issue list`コマンドで一覧を表示して確認してください。

issueの現在の内容を確認するには、`gh issue view [issue番号]`コマンドを使用してください。

### ユーザとのやり取りでissueの内容を調整する

ユーザから追加の要求や修正依頼があった場合は、`gh issue edit`コマンドを使用してissueの内容を更新してください。

更新可能な項目：
- タイトル: `gh issue edit [issue番号] --title "新しいタイトル"`
- 本文: `gh issue edit [issue番号] --body "新しい本文"`
- タイトルと本文の両方: `gh issue edit [issue番号] --title "タイトル" --body "本文"`

issueの内容は日本語で書いてください。

### 必要に応じてラベルを追加・削除する

`gh label list`コマンドを使用して利用可能なラベル一覧を取得し、issueの内容に応じて適切なラベルを選択してください。

ラベルの操作：
- 追加: `gh issue edit [issue番号] --add-label "ラベル1,ラベル2"`
- 削除: `gh issue edit [issue番号] --remove-label "ラベル1,ラベル2"`
- 置き換え: `gh issue edit [issue番号] --label "ラベル1,ラベル2"`

例：
- インフラ・環境関連 → infrastructure
- 依存パッケージの更新 → dependencies
- フロントエンド関連 → frontend
- バックエンド関連 → backend
- 新機能や改善 → enhancement

## その他

- 想定外の作業が発生したり、エラーが見つかった場合はユーザに相談してください。
- なおissueの内容にClaude Codeによるものであることがわかる署名は不要です。
- 既存のissueの内容を大幅に変更する場合は、ユーザに確認を取ってから実行してください。
- ghコマンドが使用できない場合は、`gh`コマンドの有無の確認と`gh auth login`コマンドの実行を促してください。


