---
description: 変更内容を自動的に分析し、関連する変更ごとにグループ化して適切なcommitを作成
targets:
  - '*'
---

# Smart Commit Command

変更内容を自動的に分析し、関連する変更ごとにグループ化して適切なコミットを作成します。

## 実行手順

1. `git status` と `git diff --staged` を実行して、ステージングされている変更内容を確認。すでに staged されているファイルがあれば、それを優先的に処理
2. 変更内容とファイルタイプに基づいて、ファイルのディレクトリ構造やファイル名、変更内容を参考にグループ化します。
3. 変更内容に基づいて、.github/.COMMIT_TEMPLATEに従ってcommitメッセージを作成
4. `git commit -m "<message>"` でcommitを作成

## 重要な制約

- エラーが発生しているファイルはcommitしない
- リモートへのpushは**行わない**
- commitメッセージにClaude Codeの署名は**追加しない**
- ghコマンドが使用できない場合は、`gh`コマンドの有無の確認と`gh auth login`コマンドの実行を促してください。