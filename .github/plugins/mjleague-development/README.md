# MJLeague Development Plugin

MJLeague App の現状調査からGitHub Issueの作成、差分確認、コミット、push、プルリク作成までを支援する Agent Pluginです。

## ローカル登録

VS Code のコマンドパレットから `Chat: Install Plugin from Source` を実行し、このディレクトリを選択してください。

または、Agent Customizations の `Plugins` から `+` を選び、このディレクトリをローカルソースとして追加できます。

インストール後は Agent Customizations で `mjleague-development` が有効になっていることを確認し、新しい Copilot セッションを開始してください。

## GitHubマーケットプレイスから登録

このリポジトリには `.claude-plugin/marketplace.json` のカタログがあります。マーケットプレイスのソースとして次を登録し、Browse から `mjleague-development` をインストールしてください。

```text
HagisawaYuki/MJLeague_App#develop/agent-plugins
```

VS Code の `settings.json` で登録する場合:

```json
"chat.plugins.marketplaces": [
	"HagisawaYuki/MJLeague_App#develop/agent-plugins"
]
```

## 含まれる内容

- `issue-creator` スキルとカスタムエージェント
- `create-pr` スキルとカスタムエージェント

Issue作成エージェントはコード根拠と既存Issueの重複を確認し、候補への承認後にGitHubへ登録します。プルリク作成エージェントもコミット、push、PR作成前に内容を確認し、ユーザー承認後に実行します。
