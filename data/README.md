# data/

## dojo-schedule.json — CoderDojo しまねの開催日（正本）

CoderDojo しまねの開催日は、このファイルを正本にする。毎月、次の開催日が決まったら、このファイルを直してから、
ほかの場所（Google カレンダー・申し込みフォーム）をこのファイルに合わせる。手で直接カレンダーやフォームを直さない。

| 項目 | 意味 |
|---|---|
| `updatedAt` | このファイルを最後に直した日 |
| `calendar.id` | 公開の Google カレンダー。トップページはこのカレンダーを Calendar API で読んで開催日を出す |
| `venues.<key>` | 会場。`matsue`（松江会場）と `online`（オンライン） |
| `venues.<key>.form.id` | 申し込みフォームの id（編集の URL の `/forms/d/<id>/edit`） |
| `venues.<key>.form.url` | 申し込みフォームの公開の URL（トップの「申し込む」のリンク） |
| `venues.<key>.form.dateItemId` | フォームの「開催日時」の質問の itemId。選択肢をこのファイルから作り直す |
| `events[]` | 開催日。日付の古い順 |
| `events[].date` / `start` / `end` | 日付（YYYY-MM-DD）と時刻（HH:MM、日本時間） |
| `events[].venues` | その日に開く会場の key |
| `events[].status` | `scheduled`（開く）か `cancelled`（中止） |

### ほかの場所への写し方

- **Google カレンダー**: `status: scheduled` の各日に、`calendar.id` へ 1 件の予定（`start`〜`end`）を置く。
  `cancelled` の日は予定を消すか「中止」にする。
- **申し込みフォーム**: 各会場の `dateItemId` の選択肢を、その会場を含む `scheduled` の日のうち今日より先のものだけにする。
  選択肢の文は `YYYY/MM/DD (曜) HH:MM-HH:MM`（例: `2027/01/30 (土) 09:30-11:30`）。
  過去の日を選択肢から消しても、それまでの回答は消えない。
- **トップページ**: カレンダーを読むので、カレンダーを直せば最大 1 時間でトップにも出る（ブラウザに 1 時間覚えるため）。
