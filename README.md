# 受験英語 完全攻略ノート（仮称）

長文を解く前に「記号・文法・構文・論理」のルールを全部わかっておき、同時に「ここまでは不要」の線引きも示す静的Webサイト。
対象は共通テスト〜MARCH・地方国公立。収益化は当面なし（無料公開）。

## 構成
公開しているのは `reference/`（総合文法書）・`map.html`（構文マップ）・`privacy.html`。以前の攻略ノートの URL（`p-*.html` など）は、総合文法書の同じ項目への転送ページ。
- `reference/figures.js` 時間の流れの図（`FIGURES`：項目 id）と例文のイラスト（`ILLUST`：英文）
- `reference/index.html` `main.js`（項目・索引）`study.js`（問題・復習・理解した・トップ・NEWS）`howto.js`（使い方）`practice.js`（文型判別）`style.css`
- `reference/curriculum.json` `quiz.json` `pos.js`、`assets/marks.js`、`map.html`、転送ページは**自動生成**
- `assets/book.js` 見開き表示。`assets/that.css` that の章の図。`assets/map.js` `assets/style.css` は構文マップとプライバシーポリシー用

## 元データ（`tools/`）
- `source/*.html` 項目の本文。`symbols / grammar / that / before-reading / score-tips / skip-list` は手書き。`basics` と `p-*` は自動生成
- `basics_items.py` `reference.psv` 文の基本。`content/*.py` 構文8分野・131項目
- `structures.psv` 例文の分解。`examples_ja.psv` 表や注意書きから取った例文の訳。`pos.psv` 語ごとの品詞。`marks.txt` 節・句の記号。`item_quiz.psv` 項目ごとの問題
- 例文を足したら structures・pos（位置 `t` なら examples_ja も）に足す。抜けがあるとビルドが止まる
- 構文マップの枝と葉は `build_all.py` の `MINDMAP`

## ビルドとテスト
```
python3 tools/build_all.py
python3 -m http.server 8000
node tools/test-reference.cjs   # 全項目の表示・品詞・訳・見開き
node tools/test-study.cjs       # 問題・復習・記録・転送
```
- 改善したら `reference/study.js` の `NEWS` の先頭に1行足す
- CSS・JS・JSON を変えたら、`reference/index.html` と `main.js` の `?v=` を上げる

## 記録
localStorage の `eiko:done:<id>`（理解した）、`eiko:rev`（復習の予定）、`eiko:quiz`（できた問題）、`eiko:days`、`eiko:lastItem`。問題のキー（項目 id、`ページ名:順番`）は変えない。復習は 1・3・7・14・30日後。

## 項目の書き方
`<article class="item" data-tier="must|core|skip" id="...">` を1項目とする。`id` と `data-id` はサイト全体で重複させない。必須の項目には `item_quiz.psv` の問題が要る。

## 制作方針
- 定評ある英文解釈・構文・文法・長文の参考書に共通する「考え方」（技術を番号で整理／着眼点→図解→訳／前から読む／用法を表で／確認問題／設問別の手順）を取り入れる。
- **例文と文章はすべて独自に書く。既存の参考書の本文・例文・解説文は転載しない。**
- 「不要」の線引きは、共通テスト〜MARCH・地方国公立の一般的な傾向にもとづく目安。志望校の過去問3年分で2回以上出た項目は「必要」に格上げする。
- 特定の生徒名・個人情報は載せない。

