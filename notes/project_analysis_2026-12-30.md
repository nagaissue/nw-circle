# nw-circle プロジェクト分析

- 分析日: 2026-12-30
- 分析方法: ファイルの読み取りと git の確認のみ（ファイルの編集はなし）
- 対象: `main` ブランチ（`origin/main` と同期済み、作業ツリーはクリーン）

## 1. プロジェクトの概要

**能開大ネットワークサークル（能開大学）の活動資料リポジトリ**です。実態は「アプリ」ではなく、**静的サイトとして公開するコンテンツリポジトリ**です。

- 公開先: [https://nw-circle.vercel.app/](https://nw-circle.vercel.app/)（Vercel で静的公開）
- リポジトリ: `github.com/nagaissue/nw-circle`
- 依存パッケージは `zenn-cli ^0.5.4` のみ。ビルド処理・CI・テストは存在しない（`npm test` はデフォルトのエラー文のみ）

## 2. ディレクトリ構成

| ディレクトリ | 内容 |
|---|---|
| `index.html` | リポジトリトップ（丸いアイコンのグリッドで資料へ導線） |
| `docs/` | 公開資料（HTML、PDF、PPTX、drawio）。`aws_plan_2026.html`、`networkCirclePlan2026.html`、`circle-paper.html` など |
| `docs_html/` | スライド資料本体（HTML 15枚）+ `assets/{資料名}/slide_*.png`（PNG が241枚）+ 共通の `viewer.js` / `viewer.css` |
| `articles/` | Zenn 記事の Markdown 10本（AWS、Cisco IOS コマンド、Git/GitHub、NAS、AI利用など） |
| `notes/` | 管理者個人メモ・公開保留資料 |
| `archive/` | 旧版の NAS マニュアル、活動計画 Ver.1.0/1.1 など |
| `tests/` | 検証用 HTML の実験場（自動テストではなくプロトタイプ置き場。`osi-model.html`、`study_portal.html` など） |
| `pkt/` | Packet Tracer の演習ファイル（3個） |
| `course/` `books/` `images/` | 講義メモ、書籍資料（空）、記事用画像 |
| `.agents/` `.claude/` `.opencode/` | 各種 AI エージェント用スキル・設定 |
| `AGENTS.md` | 全エージェント共通の作業ガイドライン本体 |

`GEMINI.md` と `.github/copilot-instructions.md` は**ただのリンク1行**（`AGENTS.md` へ参照）で、指示を1箇所に集約する構成です。

## 3. コンテンツの状況

- **Zenn 記事10本**。ボリュームは `aws_for_nwcircle.md`（25KB）と `cisco_ios_cmd_guide.md`（18KB）が大半。`ai_usage_guide.md`、`editors_guide.md`、`self-made_keyboad.md` は0.1〜0.2KBの未執筆ハルク
- **スライド資料**は回号付き（`6_`〜`20_`）で、同一資料の修正版が併存（例: `6_...導入.html` と `_修正版`、`20_...改` と `改ver.2`）
- `HANDOVER.md` は通常の引き継ぎに加え、**「なぜなぜ質問記録」の Q&A 29問（活動計画の意思決定記録）**が同居している

## 4. 運用ルール（AGENTS.md）

- 日本語執筆、表記統一（「サーバ」「ルータ」）、出典付き記述
- 公開コンテンツの変更はブランチ（`種類/内容`）→ PR、細かい文書修正は `main` 直コミット可
- コミットは Conventional Commits、AI は Author を明示指定
- 編集後は `HANDOVER.md` に未完了・次回作業を記録（新しい順）

## 5. 気になった点（分析時点・未修正）

1. **`zenn.config.json` がリポジトリに存在しない**。`AGENTS.md` は `npx zenn preview` を手順としているが、設定ファイルが無いためプレビューが動くかは未確認（HANDOVER にも「プレビューで確かめる」が残存）。
2. **`fix/index-links` ブランチの5コミットが未取り込み**（HANDOVER 12/20 記載）。zenn-cli のバージョン下げ（0.5.4）との兼ね合いで保留中。
3. **ローカルブランチが11本滞留**（`feat/site-redesign`、`docs/aws-*` など）。PR #8 用の `pr-8-docs-articles-aws` が別ワークツリーでチェックアウト中。
4. **トップページの HTML 重複**。ルート `index.html` と `docs/index.html` が同じ「アイコングリッド」デザインを別実装で持っている（片方の変更がもう片方へ波及しない）。
5. **`README.md` のリポジトリ構成の説明が HTML コメントアウトされたまま**（8〜35行）。
6. **CI が無い**。`.github/` には `copilot-instructions.md` しかないため、リンク切れ・HTML の妥当性の自動検証がない。
7. **`tests/` の名称が実態とずれている**（手動確認用 HTML の置き場で、自動テストではない）。
8. スライドの修正版ファイル（`_修正版`、`改ver.2`）が**旧版ごと残存**しており、一覧からどれが最新か読み手に伝わりにくい可能性がある。
9. 機械的な秘密情報スキャン（AWS キー・トークン・秘密鍵のパターン）は**該当なし**。ただし `docs/` 内の PDF や PPTX などのバイナリは中身未確認。

## 6. まとめ

「**AIエージェントのガイドライン（AGENTS.md + HANDOVER.md）で運用する、Vercel 公開の静的資料サイト**」という性格のリポジトリ。コードよりコンテンツが主体で、品質管理はルール（AGENTS.md）と人手の確認に依存している。直近の課題は HANDOVER に記録済みの未マージブランチの取り込みと、Zenn プレビュー環境の確認。
