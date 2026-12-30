# nw-circle プロジェクト分析

> **執筆者:** Auto（Cursor の AI エージェント）  
> このファイルの本文は、2026-12-30 の会話で Auto が書いた分析結果です。リポジトリの事実（ファイル構成、公開 URL、git の状態など）は Auto が確認した内容を、Auto の文章でまとめています。利用者本人が書いた原稿ではありません。

- 分析日: 2026-12-30
- 執筆: Auto
- 分析方法: ファイルの読み取り、git の確認、公開 URL の取得（分析時点ではファイルの編集なし）
- 対象: `main` ブランチ（`origin/main` と同期済み）
- 補足: 同日付の `notes/project_analysis_2026-12-30.md` は別セッションの分析メモ。このファイルは本会話で Auto が行った分析の記録

## 1. プロジェクトの概要

`nw-circle` はアプリではなく、能開大ネットワークサークルの活動資料を静的公開するリポジトリです。

- 目的: サークルのスライド、配布資料、Zenn 記事をメンバーが見られるようにする
- ビルドも CI もない。GitHub の公開リポジトリ `nagaissue/nw-circle` の静的ファイルをそのまま配っている
- 公開先は次の2つで、どちらも同じトップページを返す
  - [https://nw-circle.vercel.app/](https://nw-circle.vercel.app/)（README が案内している側）
  - [https://nagaissue.github.io/nw-circle/](https://nagaissue.github.io/nw-circle/)（GitHub の homepage に設定されている側）
- 記事は [Zenn の nagaissue](https://zenn.dev/nagaissue) に出ている
- 依存は `zenn-cli` だけ。`package.json` と lockfile は `0.5.4`、分析時点の `node_modules` は `0.5.20`
- `npm test` は既定のエラー文だけ

## 2. 公開の流れ

トップの `index.html` から3系統に分かれる。

| 入口 | 中身 |
|---|---|
| スライド | `docs_html/` の資料ライブラリ。活動回ごとの HTML と、`assets/{資料名}/slide_*.png` |
| 配布資料 | `docs/` の紹介・計画・AWS計画・Cisco CLI一覧 |
| Zennの記事 | 外部の Zenn プロフィール |

スライド閲覧は `docs_html/assets/viewer.js` と `viewer.css` が共通。スライド表示とドキュメント表示の切り替え、目次、拡大、キー操作、スワイプ、全画面、テーマ切替がある。トップと配布資料一覧も同じ見た目を使っている。

`docs/` は「URLで公開する資料」、`notes/` は「個人メモと公開保留」と `AGENTS.md` に書いてある。ただしリポジトリが公開で、Vercel も GitHub Pages もルート全体を配るため、一覧に載っていないファイルも URL を知っていれば読める。分析時点で、`notes/circle_memo.md`、`archive/nas_guide.html`、`tests/nas-manual.html`、`docs/git.path.txt` は公開 URL から取得できた。

## 3. リポジトリに入っているもの

公開スライドは一覧上 **15資料・172スライド** で、一覧の枚数と HTML・PNG の数は一致している。ファイルとしては、一覧に無い `20_ネットワークの歴史・改.html`（16枚）もあり、PNG 合計は 188 枚。このファイルは `20_ネットワークのいろは・改.html` とほぼ同じ内容で、画像パスだけ違う。

記事は10本。Zenn に出ているのは6本（Cisco コマンド2本、Git/GitHub、Portable Git、NAS、AWS）。活動計画と、本文がほぼ空の AI・エディタ・自作キーボードは `published: false`。

そのほか、Packet Tracer の演習が3つ、検証用 HTML の `tests/`、旧版の `archive/`、後期計画の下書きが `notes/` にある。`HANDOVER.md` は引き継ぎに加えて、後期計画のなぜなぜ質問29問の記録も持っている。`AGENTS.md` が執筆・公開・git の共通ルールで、`GEMINI.md` と Copilot 用の指示はそこへの参照だけ。

## 4. 計画と資料のずれ

公開中の年間計画 `docs/networkCirclePlan2026.html` は **2026年10月8日時点**。後期は通信ネットワークと、10–11月の AI・Git/GitHub、12–1月のクラウドが中心で、OS は表に出ていない。

一方、`HANDOVER.md` の質問記録では、後期の必須は通信ネットワークと OS、AWS は発展。`notes/network_circle_plan_2026_merged.md` は 12月に実機 VLAN、1月に VLAN と OS と書いてあり、公開計画とも質問記録とも一致しない。12月以降の実態は、公開済みの `docs/aws_plan_2026.html`（AWS Academy Cloud Foundations、12/21〜2/22）に近い。

## 5. 優先して見るべき点

### 認証情報が公開されている

`AGENTS.md` は NAS の接続情報や共有ドライブ URL を書かない、としている。公開スライドの第14回には NAS のアドレスとログイン情報が載っており、`archive/nas_guide.html` にも同じ情報がコピー用に書かれている。どちらも Vercel と GitHub Pages で取得できる。`tests/nas-manual.html` は画面上は伏せているが、ソースの JavaScript にアドレスと解除用の値が入っている。共有ドライブの URL も第9回などのスライドと一覧の説明文にある。学校内の共有でも、公開リポジトリに載っている状態。

### 一覧に出ていない資料がある

`docs/` の PDF、PowerPoint、概要図、`git.path.txt` は配布資料一覧にない。`git.path.txt` は中身が VS Code 設定で、ローカルの `D:\` パスが含まれたまま公開されている。

### 同じ種類の資料が複数残っている

Packet Tracer 導入は第6回、修正版、第3版がある。ネットワークのいろはは第20回の改、一覧外の「歴史・改」、第21回の ver.2 がある。Cisco コマンドも、配布資料の詳細一覧、スライド側の途中までの `command_doc.html`、Zenn の2記事が並んでいる。`command_doc.html` はユーザ EXEC と `configure terminal` 程度で、配布資料の一覧が示す RIP・OSPF・DHCP までは揃っていない。

### 計画と `HANDOVER.md` が追いついていない

AWS の1回目（12/21）は過ぎている。`HANDOVER.md` には、マージ後に push された `fix/index-links` の5コミット取り込み、AWS 計画の未確認点、AWS 記事の TODO と出典確認、Zenn プレビュー確認が残っている。`fix/index-links` の差分はブックマーク、`.gitignore`、`mcp.json`、`zenn-cli` 更新など。`zenn.config.json` はリポジトリにない。

### 公開サイトを自動で確かめる仕組みがない

`.github/` は Copilot 用の1ファイルだけ。リンク切れ、秘密情報、HTML の妥当性は人手確認に依存している。`README.md` の構成説明はコメントアウトされたまま。`HANDOVER.md` は AGENTS.md が求める「未完了と次回予定」に加え、計画の Q&A が長く同居している。

## 6. うまく回っている点

- トップ、配布資料、スライド一覧の導線は揃っている
- スライドは画像と短い説明が対になっていて、閲覧用の操作も一式ある
- AWS 計画と AWS 記事は、対象読者、出典、日程まで書いてあり、最近の資料の中では読みやすい
- Zenn に出ている6記事とフロントマターの公開状態も一致している
- 12月の更新は PR 経由が多く、直近のマージは #13〜#15

## 7. 次に手を付けるなら

1. 公開中の NAS 接続情報の扱いを決める
2. 年間計画のどれを正とするかを決める
3. 一覧に無い資料と重複スライドを整理する

---

このファイルの第1章から第7章までの記述は、すべて Auto が書いたものです。
