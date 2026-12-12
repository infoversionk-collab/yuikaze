# YUIKAZE GitHub更新

## 内容
- `company/index.html`：代表あいさつ・会社情報・問い合わせフォーム
- `assets/images/representative-kento.jpg`：帽子のロゴを除いた代表写真
- トップページのスーツ・清掃画像を差し替え
- `contact-form-gas.gs`：問い合わせ受付API
- `privacy.html`：個人情報の取り扱いページ

## GitHub Pages
ZIPを展開し、`yuikaze-main`フォルダ内のファイルとフォルダをリポジトリの同じ階層へアップロードして上書きしてください。

## 問い合わせメールの設定（必須）
1. https://script.google.com/ で新しいApps Scriptプロジェクトを作成。
2. `contact-form-gas.gs` のコードを貼り付けて保存。
3. `setup` 関数を一度実行し、Googleの権限を承認。
4. 「デプロイ」→「新しいデプロイ」→「ウェブアプリ」。
5. 実行ユーザー「自分」、アクセス「全員」でデプロイ。
6. 発行された `/exec` URLをコピー。
7. `company/index.html` の `const GAS_ENDPOINT = "GAS_WEB_APP_URLをここに貼り付け";` を発行URLに置換。
8. `company/index.html` をGitHubへ再アップロード。

## 送信後
- `info@yuikaze.net` に通知メール
- 送信者に受付確認メール
- Googleスプレッドシート「YUIKAZE_お問い合わせ管理」に記録

GASを設定するまではフォームは送信できず、設定案内が表示されます。公開前にテスト送信し、メール受信とシート記録を確認してください。
