**仕様書: chronosd (社内向け)**

**1. はじめに**

chronosd は、社内および社外の参加者の予定を調整するための Web アプリケーションです。Google Calendar と連携し、空き時間に基づいて最適な日時を提案することで、予定調整の効率化を目指します。社内利用に特化し、シンプルさを追求します。

**2. 用語定義 (ユビキタス言語)**

- **Event:** 予定、会議、タスクなど、時間と内容を持つもの全般。
- **Organizer:** Event を主催し、調整を行うユーザー。chronosd アカウント必須。
- **Participant:** Event に参加するユーザー。chronosd アカウントは任意。
- **日時:** Event が開始・終了する具体的な時間。
- **所要時間:** Event に必要な時間。
- **候補日時:** Organizer が提案する Event の候補となる日時。
- **回答:** 候補日時に対する Participant の参加可否。
- **確定:** 最終的に決定された Event の日時。
- **招待リンク:** Participant に Event を通知するための URL。
- **chronosd カレンダー:** Google Calendar 上に自動作成される、仮押さえ用のカレンダー。
- **空き時間:** Organizer が Event を登録する際に、カレンダーから自動的に抽出される空いている時間。
- **仮押さえ:** Event の候補日時が選択されている状態。それぞれのユーザーの chronosd カレンダーに仮の Event が作成される。
- **尊重するカレンダー:** Organizer が chronosd アカウント設定で指定する、Event の重複を避けるべきカレンダー。
- **デフォルト受付曜日/時間:** Organizer が chronosd アカウント設定で指定する、Event を受け付けやすい曜日と時間帯。
- **終日 Event の扱い:** Organizer が chronosd アカウント設定で指定する、終日 Event を終日不可とするか無視するか。
- **Event の状態:** 候補、回答待ち、仮押さえ、確定、キャンセルなどの Event の状態。
- **回答期限:** Organizer が設定する、Participant が候補日時に対する回答を行う期限。

**3. 主要機能**

**3.1. Organizer 向け機能**

- **Event の作成:**
  - Event のタイトル、詳細、所要時間を入力する。
  - Event の候補日時を自動または手動で設定する。
    - 自動設定の場合、Organizer の Google Calendar から空き時間を抽出する。
    - 尊重するカレンダー、デフォルト受付曜日/時間、終日 Event の扱いを設定に基づいて空き時間を抽出する。
  - Participant を招待するための招待リンクを生成する。メール送信機能は搭載しない。
  - 候補日時に対する回答期限を設定する。
- **候補日時の管理:**
  - 提案した候補日時を編集・削除する。
  - Participant の回答状況を確認する。
- **Event の確定:**
  - Participant の回答に基づいて、Event の日時を確定する。
  - 確定された Event を自身の Google Calendar に登録する。
- **Event のキャンセル:**
  - Event をキャンセルする。
  - Participant にキャンセルの通知を行う (口頭またはチャットツール)。
- **アカウント設定:**
  - Google アカウントとの連携。
  - 尊重するカレンダーの設定。
  - デフォルト受付曜日/時間の設定。
  - 終日 Event の扱いの設定。

**3.2. Participant 向け機能**

- **招待された Event の確認:**
  - 招待リンクから Event の詳細を確認する。
- **候補日時の選択と回答:**
  - 候補日時の中から参加可能な日時を選択する。
  - 参加可否を回答する。
- **Event の確認:**
  - 確定された Event の日時を確認する。
  - (chronosd アカウントを持っている場合) 確定された Event が自身の Google Calendar に自動的に登録される。
- **Event のキャンセル:**
  - Event をキャンセルする。
  - Organizer にキャンセルの通知を行う (口頭またはチャットツール)。

**4. 画面仕様 (UI/UX)**

- **カレンダービュー:**
  - Event をカレンダー形式で表示する。
  - Google Calendar のスケジュールビューのような UI を想定。
- **リストビュー:**
  - Event をリスト形式で表示する。
  - Event のタイトル、日時、場所などを表示する。
- **Event 詳細画面:**
  - Event の詳細情報を表示する。
  - 候補日時の選択、回答を行うための UI を提供する。
  - UI は極限までシンプルにし、直感的な操作を可能にする。

**5. 技術仕様**

- **フロントエンド:** Next.js
- **バックエンド:** Next.js API Routes
- **データベース:** Firestore
- **認証:** Firebase Authentication (Google アカウント連携)
- **カレンダー連携:** Google Calendar API
- **デプロイ:** Cloudflare Pages
- **テスト:** Vitest (ユニットテスト), Storybook + Vitest (スナップショットテスト)

**6. Google Calendar 連携**

- Organizer と Participant は、それぞれ自身の Google Calendar アカウントを chronosd に連携する。
- Event の候補日時が選択されると、それぞれの chronosd カレンダーに仮押さえの Event が自動的に作成される。
- Event が確定すると、Organizer の指定した Google Calendar に Event が自動的に作成される。
- Participant が chronosd アカウントを持っている場合、確定された Event が自身の Google Calendar に自動的に作成される。
- 確定後の Event を Google Calendar 上で編集しても、chronosd には反映されない (双方向連携は行わない)。
- タイムゾーンに関する処理は実装時に考慮する。

**7. Event の状態遷移**

- **初期状態:** (なし)
- **Event 作成:** Organizer が Event を作成し、候補日時を提案する (Event の状態: 候補)。
- **回答待ち:** Participant に招待リンクが共有され、回答を待つ (Event の状態: 回答待ち)。
- **仮押さえ:** Participant が候補日時を選択し、仮押さえ Event が作成される (Event の状態: 仮押さえ)。
- **確定:** Organizer が Event の日時を確定する (Event の状態: 確定)。
- **キャンセル:** Organizer または Participant が Event をキャンセルする (Event の状態: キャンセル)。

**開発時の注意**

lint のエラーは`pnpm lint --fix`で修正すること。手動修正は基本しない

`pnpm dev`で開発サーバーを起動する。が起動しっぱなしになるので AI がコーディングをする際は`pnpm build`でトランスパイルエラーがないかをチェックする。もし開発サーバーでテストをしたければ開発者本人に問うこと
