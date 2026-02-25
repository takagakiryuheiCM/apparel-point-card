# 会員証ミニアプリ テンプレートリポジトリ

## Requirements

- Node.js 20.x
- npm 10.x
- Volta

## Docs

プロジェクトのドキュメントは以下の場所で参照できます：

- **GitHub Wiki**: https://github.com/classmethod-internal/mach-membership-card-template/wiki
- **ローカル**: `docs/wiki/` ディレクトリ（Git submoduleとして管理）

### Wikiの更新方法

```bash
# 初回クローン時にWikiを含める場合
git clone --recurse-submodules git@github.com:classmethod-internal/mach-membership-card-template.git

# 既にクローン済みの場合、Wikiを初期化
git submodule update --init --recursive

# 上記でうまくいかない場合は、以下を実行
git submodule add -f git@github.com:classmethod-internal/mach-membership-card-template.wiki.git docs/wiki
```