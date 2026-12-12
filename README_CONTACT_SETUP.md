# YUIKAZE お問い合わせフォーム設定

## 接続先スプレッドシート
既存のGoogleスプレッドシートを使用します。新しいスプレッドシートは作成しません。

- URL: https://docs.google.com/spreadsheets/d/1-5CsZOsPLrL6lI6VHt0tv7bwGokWzadeFJD5j3yoXEI/edit
- ID: `1-5CsZOsPLrL6lI6VHt0tv7bwGokWzadeFJD5j3yoXEI`
- 受付シート名: `お問い合わせ`

## GASの設定手順
1. https://script.google.com/ を開き、新しいApps Scriptプロジェクトを作成します。
2. `contact-form-gas.gs` の内容を `コード.gs` に貼り付けて保存します。
3. 関数一覧から `setup` を選び、1回実行します。
   - 指定した既存スプレッドシートを開きます。
   - `お問い合わせ` シートがなければ既存の先頭シートを利用します。
   - 受付シートが空の場合のみ見出し行を作成します。既存データは削除しません。
4. Googleの権限確認が出たら許可します。
5. 「デプロイ」→「新しいデプロイ」→「ウェブアプリ」を選びます。
6. 実行ユーザーを「自分」、アクセスできるユーザーを「全員」にしてデプロイします。
7. 発行された `/exec` URLをコピーします。
8. `company/index.html` の `const GAS_ENDPOINT = "https://script.google.com/macros/s/AKfycbydaVWY2SIR4rFvwYx63b3k_ePAZyOms_VvVGBcdTcv3TZfkOpLvjeaYsbek0u-SLk/exec";` を、発行URLに置き換えます。
9. `company/index.html` をGitHubへアップロードします。

## メール・保存先
- 管理者通知: `info@yuikaze.net`
- 送信者への自動受付メール: 送信されたメールアドレス
- 問い合わせ履歴: 上記の既存Googleスプレッドシートの `お問い合わせ` シート

## 注意
GASのデプロイと `GAS_ENDPOINT` の設定が完了するまでは、HPのフォーム送信は有効になりません。公開前にテスト送信し、メール受信とスプレッドシートへの記録を確認してください。


## デプロイ済みGAS URL

HPの `company/index.html` には、指定されたGASウェブアプリURLを設定済みです。GAS側のコードを更新した場合は、Apps Scriptの「デプロイを管理」から既存デプロイを新バージョンに更新してください。
