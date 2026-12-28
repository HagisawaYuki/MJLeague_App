# MJLeague Development Plugin

MJLeague App の差分確認、コミット、push、GitHubプルリク作成を支援するローカル Agent Pluginです。

## ローカル登録

VS Code のコマンドパレットから `Chat: Install Plugin from Source` を実行し、このディレクトリを選択してください。

または、Agent Customizations の `Plugins` から `+` を選び、このディレクトリをローカルソースとして追加できます。

インストール後は Agent Customizations で `mjleague-development` が有効になっていることを確認し、新しい Copilot セッションを開始してください。

## 含まれる内容

- `create-pr` スキル
- `create-pr` カスタムエージェント

エージェントはコミット、push、PR作成前に対象ファイル、ブランチ、メッセージ、本文を確認し、ユーザー承認後に実行します。
