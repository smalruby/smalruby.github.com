# ページの一覧と作り

## ページ

| URL | 読み手 | 中身 |
|---|---|---|
| `/` | だれでも（入口） | ビジョン・入口のボタン（学校の先生へ・CoderDojo）・信頼の根拠・活動・次の CoderDojo・私たちについて（法人情報・公告）・ご支援の入口・お問い合わせ |
| `/teachers/` | P2 先生 | プログラミングの授業で使える教材・学校で使うための準備・教員研修と授業のサポート・書籍 |
| `/teachers/course-of-study/` | P2 先生 | 学習指導要領でのプログラミング教育・情報教育の要点（いまの版と、次の版の答申）と、スモウルビーの教材で学べるところ・足りないところ。下の「学習指導要領のページ」の手順で直す |
| `/coderdojo/` | P1 保護者 | 次の開催日・会場・どんなところ・1 日の流れ・作品・よくある質問・毎月のようす・メンター |
| `/support/` | P3 支援者 | 賛助会員・1 年の費用・ご寄付・メンター・会員の種類・エンジニアの方へ |
| `/en/` | P4 英語圏の開発者 | 英語の紹介。ブロックと Ruby が入れかわる動画・仕組み・授業での使われ方・オープンソース・私たちについて |
| `/blog/` ほか | 昔の記録 | 2010〜2017 年のブログと資料（直さない）。例外: 検索でよく出る `/blog/2014/06/09/release.html` だけ、頭にいまのスモウルビーと標準課題への案内（`data-ga` は `blog2014_app`・`blog2014_assignments`・`blog2014_teachers`）と GTM を足し、説明文を直した。保存の一覧（`_tools/preserved-files.sha256`）の値も合わせて更新した |

## 共通のもの

- **CSS**: `assets/2026/site.css`（トークンと部品。[design-system.md](design-system.md)）
- **スクリプト**: `assets/2026/site.js`
  - `#events` があれば、CoderDojo の開催日を出す。まず `data/dojo-schedule.json` から、人が見ているときだけ公開の Google カレンダーからも読んで上書きする。
    `data-max` で出す回数、`data-ld` があれば構造化データの Event を足す。
    申し込みは 1 つのフォーム（会場はフォームの中で選ぶ）で、URL は `site.js` の `FORM`。フォームを替えたら、`data/dojo-schedule.json` と一緒に直す。
  - シマラビとシマネコ（`#rabi` `#cat`）。スマホと「動きを減らす」設定では動かない。
- **頭と足**: どのページも同じ形（GTM・フォント・CSS・ナビ・足・スクリプト）。ナビは「学校の先生へ・CoderDojo しまね・ご支援・私たちについて・お問い合わせ」と黄の「スモウルビーを使う」。
- **相談のフォーム**: 「NPO へのご相談」（Google フォーム。progshou が持つ）。ボタンは `data-ga="consult_form"`。URL を変えるときは全ページを直す。メールアドレスも「メールでも受け付けています」として残す。
- **計測**: GTM（`GTM-NSWL8QGH`）→ GA4（smalruby.jp）。押された数を数えたいリンクには `data-ga="<名前>"` を付ける。GTM を直す必要はない。
  - 昔のページ（保存の検査の対象。ブログなど 100 ページあまり）には、2014 年ごろの計測のコード（`analytics.js` の `UA-49814248-1`）が残っている。Google がこれを GA4 の `G-W7P7WQK8MZ` へ送るので、昔のページを開くと、その番号へも `page_view` が送られる。
    これは**直さない・指摘しない**（人間の判断・2026-12-21）。昔の記録は直さない決まりで、送り先は別のプロパティなので、smalruby.jp の数（GTM の GA4・`G-7YNR3K9K1D`）は二重にならない。smalruby.jp の数は、いつも GTM の GA4 で見る。
  - GTM のトリガー「Click - data-ga のリンク」（リンクのクリック。変数「CTA - data-ga」が空でないとき）が、タグ「GA4 - cta_click」を動かし、GA4 にイベント `cta_click` を送る。パラメータは `cta`（`data-ga` の値）・`link_url`・`link_text`。
  - GA4 では、カスタム ディメンション `cta`（イベントの範囲）で、ボタンごとの数を見る（レポートの「イベント」→ `cta_click`、または探索で `cta` を行に置く）。
  - 名前は `<ページ>_<何>` の英小文字と `_`（例 `dojo_apply`・`teachers_book`）。同じ行き先でもページで分けたいときは名前を分ける。個人を特定する値は入れない。
  - いまの名前: `consult_form`・`dojo_apply`・`dojo_line`・`dojo_map`・`support_join`・`en_try`・`en_star`・`en_issues`・`en_ja`・`teachers_assignments`・`teachers_assignments_es`・`teachers_assignments_jhs`・`teachers_assignments_hs`・`teachers_book`・`top_assignments`（トップの最初の画面）・`top_assignments_card`（トップの「授業のサポート」のカード）・`teachers_school_setup`・`teachers_artec_rental`（/teachers/ の準備の手順から、アーテック社のロボットの学校向けのレンタルへ）。
    足の X へのリンクは、どのページでも `footer_x`（どのページで押されたかは、GA4 のページの場所で分ける。X の使い方は [x.md](x.md)）。
    スモウルビー（smalruby.app）を開くリンクは、頭の「スモウルビーを使う」がどのページでも `nav_app`、足がどのページでも `footer_app`。/teachers/ の中は `teachers_app`（「smalruby.app を開く」のボタン）と `teachers_app_text`（準備の手順の文の中）。英語のページの頭は `en_try`。
    smalruby.app へのリンクを足すときは、必ず `data-ga` を付ける（どこからスモウルビーへ進んだかを数えるため）。
- **どこまで読まれたか**: 節（`section`）に `data-ga-section="<ページ>_<節>"` を付けると、`site.js` が、その節が初めて画面に入ったとき（節の半分、または画面の 4 割を節が占めたとき）に 1 回だけ、dataLayer に `{event: 'section_view', section: <名前>}` を送る。
  - GTM のトリガー「CE - section_view」（カスタム イベント）が、タグ「GA4 - section_view」を動かし、GA4 にイベント `section_view` を送る。パラメータは `section`（データレイヤー変数「DLV - section」）。
  - GA4 では、カスタム ディメンション `section`（イベントの範囲）で、節ごとの数を見る。頭の節（`<ページ>_top`）の数を分母にすると、どこで読むのをやめたかが分かる。
  - いまの名前: `teachers_top`・`teachers_materials`・`teachers_setup`・`teachers_support`・`teachers_book`。

## 催しで配る URL と QR

研修・研究会・大会で配る資料には、教材の置き場への直接のリンクではなく、UTM を付けた `/teachers/` の URL を載せる。何人が開いたかと、そのあと何を押したかを数えるため。
`/teachers/` からは、標準課題（smalruby.app/assignments/）と「学校で導入する」（smalruby.app/school/）へ進める。

- 形: `https://smalruby.jp/teachers/?utm_source=<主催>&utm_medium=event&utm_campaign=<催しと年>`
  - どれも英小文字と数字だけにする。GA4 は大文字と小文字を別のものとして数える。
  - 催しごとに `utm_campaign` を変える。配ったあとは変えない（紙の QR は直せない）。

| 催し | URL | QR |
|---|---|---|
| 第 53 回 全日本教育工学研究協議会 全国大会（相模原大会・2027 年 11 月 5〜6 日） | `https://smalruby.jp/teachers/?utm_source=jaet&utm_medium=event&utm_campaign=jaet2027` | [SVG](qr/jaet2027.svg)（印刷用）・[PNG](qr/jaet2027.png)（スライド用） |

- **QR の作り方**: `npx qrcode@1.5.4 -t svg -o _docs/qr/<utm_campaign>.svg "<URL>"`（PNG は `-t png -w 1200`）。まわりの白い余白は消さない。配る前に、スマホで読んで `/teachers/` が開くことを確かめる。
- **数の見方**（GA4 の smalruby.jp。期間は催しの日から 2 週間ほど）:
  1. 来た数: レポートの「トラフィック獲得」で、行を「セッションのキャンペーン」にし、`jaet2027` の行のセッションを見る。
  2. そのあとに押したリンク: 探索（自由形式）で、フィルタを「セッションのキャンペーン = `jaet2027`」と「イベント名 = `cta_click`」、行を `cta`、値を「イベント数」にする。
  3. 確かめのために自分で開いた分も入るので、配る前に開いた数は引いて考える。

## 新しいページを足すとき

1. 既にあるページ（例: `teachers/index.html`）を写して、`<title>`・`description`・`canonical`・`og:*` を直す。
   - 題名は「何のページか｜だれ向けか（狙う語）」。説明文は 120 字ほどで、狙う語を頭に入れる。
2. ナビの `aria-current="page"` を、そのページのリンクに付ける。4 つのページのナビにも足すかを決める。
3. 中身は [design-system.md](design-system.md) の部品で組む。新しい部品が要るときは、`site.css` に足し、design-system.md にも書く。
4. `sitemap.xml` に URL を足す。
5. 構造化データ（JSON-LD）が合うものがあれば足す（Organization・Event・FAQPage・Book など）。中身はページの文とそろえる。

## 学習指導要領のページ（`/teachers/course-of-study/`）

- **`teachers/course-of-study/index.html` は手で直さない。** 中身は `_tools/course-of-study/data.json`、形は `_tools/course-of-study/template.html` を直し、
  `node _tools/course-of-study/build.mjs` で作り直す。そろっているかは `node _tools/course-of-study/build.mjs --check` で確かめる。
- 判定（`state`）は `full`（授業の資料とレッスン）・`lesson`（レッスンがある）・`part`（一部だけ）・`prep`（準備中）・`none`（まだ無い）。
  公開している教材だけで決め、準備中のものを「できた」に数えない。`part` は、足りないことを `note` に必ず書く。
- **判定を変えるときは、`history` の先頭に 1 件足す。** `changes` に `{"id": "<項目の id>", "from": "<前の判定>"}` を書くと、
  表の横に「○ 年 ○ 月に『…』から変更」が出る。「○ 年 ○ 月 ○ 日 時点の状況です」も、先頭の日付から作る。
  - `text` には、何を・なぜ変えたかを書く。判定を下げたとき・まちがいを直したときも書く。誤字の直しは書かない。
  - 項目の `id` は変えない・使い回さない（履歴が指しているため）。
- 判定は、AI が下調べをし、スモウルビーの開発者が確かめてから載せる（ページにもそう書いてある）。
- 見直すのは、教材を公開したときと、国の文書が変わったとき。次の学習指導要領が告示されたら、答申をもとにした版を作り直す。
- 計測の名前: `teachers_course_of_study`（/teachers/ からの入口）・`cos_material`・`cos_source`・`cos_assignments`・`cos_contact`。
  節は `cos_top`・`cos_points`・`cos_coverage`・`cos_schedule`・`cos_sources`・`cos_about`。

## 英語のページ（`/en/`）

- `<html lang="en">`。トップ（`/`）と `<link rel="alternate" hreflang="ja|en|x-default">` で結ぶ（どちらのページにも書く）。
- 本文の書体は `system-ui`（`html[lang="en"] body`）。
- ナビは英語のページの中の節へのリンクと「日本語」（`/`）と「Try Smalruby」。日本語のページのナビは変えていない。
- 主の行動は「Try Smalruby」（`https://smalruby.app/?locale=en`）、2 番手は GitHub の ★（[personas.md](personas.md) の P4）。
- docs・教材が日本語であることを隠さずに書く。

### Scratch の名前の使い方（商標）

- 「Scratch」の名前・ロゴ・キャラクターは Scratch Foundation の商標で、許可なく派生した製品の宣伝に使えない（scratch-editor の `packages/scratch-gui/TRADEMARK`）。
- smalruby.jp のページは、スモウルビーを紹介する LP なので、そこに書けば宣伝になる（2026-12-20 に人間が決めた）。
  そのため、**どのページにも、スモウルビーの説明として「Scratch」の名前を書かない**。題名・見出し・説明文（description・og）・本文・謝辞・フッターのどこにもである。
  「ブロック」「blocks」「block-based editor」と書く。
- もとにしたソフトウェアの出典と謝辞は、リポジトリの README など、スモウルビーの説明の場所に書き、LP からはそこへリンクする（`/en/` の Credits）。
- 構造化データの `isBasedOn` の URL は、名前を出さない機械向けの出典なので残してよい。
- CoderDojo しまねのページの作品の紹介（参加者が Scratch のサイトで公開した作品へのリンク）は、Scratch そのものを使った活動の事実で、スモウルビーの宣伝ではないので残している。

## 準備中のもの（公開の前に外すか、つなぐ）

- 毎月のようす（レポート）: データの置き場を決めて、`/coderdojo/#report` に出す。
