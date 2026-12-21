# 検索で見つけてもらう（SEO）

## 前提

- 「スモウルビー」の検索では、**1 番目は smalruby.app**。smalruby.jp は 2 番目以降でよい。smalruby.jp が smalruby.app を追い越したら問題として扱う。
- smalruby.jp で狙う語は、読み手ごとに分ける。
  - 先生: 「スモウルビー 授業」「スモウルビー 教材」「スモウルビー 導入」
    - 名前を知らない先生の言葉（2026-12 から）: 「プログラミング 授業 ワークシート」「プログラミング 教材 小学校」「技術 D(3) 計測・制御 ワークシート」「情報I プログラミング 教材」。
      `/teachers/` の題名・説明文・教材の欄を、この語に合わせた（標準課題の小・中・高の 3 つへの入口を足した。押された数は `teachers_assignments_es|jhs|hs`）。
      効いたかは、毎月のループで `/teachers/` の検索の表示（名前を含まない語）と、標準課題へのクリックで見る。
  - 保護者: 「松江 プログラミング教室」「CoderDojo 島根」「松江 子ども プログラミング」
  - 支援者: 法人名
- Search Console に `smalruby.jp` と `smalruby.app` をドメインで登録している（DNS の TXT を消さない）。GA4 は smalruby.jp 用のプロパティがある。
  - smalruby.jp の `sitemap.xml` は送信済み（読み込みは「成功しました」）。
  - GA4 と Search Console は、どちらのドメインもリンクしている（smalruby.jp のプロパティ ↔ `smalruby.jp`、smalruby.app のプロパティ ↔ `smalruby.app`）。
    GA4 の「Search Console」のレポート（Google のオーガニック検索の語・ランディング ページ）で、検索から来た人のその後を見られる。

## 入れた・入れる案

| # | 案 | だれがする |
|---|---|---|
| S1 | coderdojo.jp の一覧に CoderDojo しまねを載せてもらう | 人間（連絡）・AI（文の下書き） |
| S2 | 題名と説明文を、ページごとに狙う語で書く | AI |
| S3 | ページを分ける（`/teachers/`・`/coderdojo/`・`/support/`。トップは入口） | AI |
| S4 | 構造化データ（トップに Organization、`/coderdojo/` に Event と FAQPage、`/teachers/` に Book） | AI |
| S5 | `sitemap.xml` と `canonical`。Search Console に sitemap を出す | AI（ファイル）・人間（送信） |
| S6 | smalruby.app から smalruby.jp へのリンク（「開発：NPO 法人 Ruby プログラミング少年団」） | smalruby3-editor の Issue |
| S7 | 地域のリンクと掲載を頼む（松江市・Ruby City MATSUE・松江オープンソースラボなど） | 人間（依頼）・AI（文の下書き） |
| S8 | 毎月のレポートを `/coderdojo/` に足す（更新が続くページにする） | progshou の毎月の手順 |
| S9 | og:image・画像を軽く・スマホの表示の速さ | AI |
| S10 | Google ビジネスプロフィールに CoderDojo しまねを出す（会場が自前でないので、出せるかを確かめてから） | 人間 |

## 毎月のループ（1 年）

毎月 1 日に、smalruby3-editor の autopilot の定期タスクが「SEO の月次（YYYY-MM）」の人間待ちの Issue を作る。

1. **測る**: ホストの Claude が、Search Console（語・ページごとの表示・クリック・順位）と GA4（検索から来た人・申し込みや教材のリンクの押された数）を読み、Issue に書く。対象は smalruby.jp と smalruby.app。数は公開の Issue に書いてよい（個人を特定する値は書かない）。
2. **読む**: 先月の直しが効いたか。めあてとの差。
3. **決める**: 次に入れる案を 1〜3 個（新しい案も出す）。人間は採否だけを決める。
4. **直す**: smalruby.jp はこのリポジトリの PR、smalruby.app は smalruby3-editor の Issue。

案は、なるべく多く採用して、効いたかを測り、さらに直す（人間の方針）。
