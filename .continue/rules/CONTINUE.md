# CONTINUE.md - Project Guide for nw-circle

## 1. Project Overview
能開大ネットワークサークル（nw-circle）の学習資料、技術記事、および運営ドキュメントを管理するリポジトリです。
- **目的:** ネットワーク技術（Cisco等）やクラウド（AWS）の知見共有と教育。
- **主要技術:** Zenn (Markdown), HTML/CSS/JS (スライド資料), Mermaid.js (構成図), Node.js.
- **アーキテクチャ:** 静的コンテンツベース。`docs_html/index.html` がポータルサイトとして機能します。

## 2. Getting Started
### 前提条件
- Node.js (LTS推奨)
- npm

### セットアップ
```bash
npm install
```

### 基本操作
- **Zenn記事のプレビュー:** `npx zenn preview`
- **新規記事作成:** `npx zenn new:article`
- **HTML資料の閲覧:** `docs_html/` 内のファイルをブラウザで開く

## 3. Project Structure
- `articles/`: Zenn公式形式の技術記事。
- `docs/`: URL公開されるMarkdown資料。
- `docs_html/`: HTML形式のスライド・対話型資料。
- `notes/`: 公開保留中のメモ・管理者用資料。
- `AGENTS.md`: **重要**。AIエージェントおよび開発者の行動指針。
- `HANDOVER.md`: 作業の引き継ぎ記録。

## 4. Development Workflow
### 規約 (Coding Standards)
- **用語:** `AGENTS.md` に従い、「サーバ」「ルータ」等の表記を厳守（「サーバー」等はNG）。
- **言語:** 原則日本語。専門用語は初学者向けに解説を付与。

### Gitワークフロー
- **ブランチ名:** `種類/内容` (例: `feat/aws-article`, `fix/broken-link`)
- **コミットメッセージ:** [Conventional Commits](https://www.conventionalcommits.org/ja/v1.0.0/) 準拠。
- **AIコミット:** `AGENTS.md` に記載の `git -c user.name...` コマンドを使用。

### 引き継ぎ
作業終了時には必ず `HANDOVER.md` に未完了タスクと次回予定を記録してください。

## 5. Key Concepts
- **責任共有モデル:** AWS記事等で扱う、クラウド事業者と利用者の責任分担の概念。
- **学習設計:** 基礎から応用へ段階的に説明し、読み手を迷子にしない技術解説を重視。

## 6. Common Tasks
- **資料の追加:** `docs_html/` に追加後、必ず `docs_html/index.html` のリンク一覧を更新してください。
- **画像の配置:** HTML用は `docs_html/assets/{資料名}/`、Zenn用は `images/`（または指定フォルダ）へ配置。

## 7. Troubleshooting
- **リンク切れ:** ファイル名の大文字小文字や相対パスが正しいか確認してください。
- **Zennプレビューが表示されない:** `npx zenn preview` 実行時にポート競合がないか確認してください。

## 8. References
- [Zenn CLI ドキュメント](https://zenn.dev/zenn/articles/zenn-cli-guide)
- リポジトリ内 `AGENTS.md` (詳細な執筆・作業ルール)