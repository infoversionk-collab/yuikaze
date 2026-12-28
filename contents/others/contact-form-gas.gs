/**
 * YUIKAZE お問い合わせフォーム受付API
 *
 * 接続先: 既存のGoogleスプレッドシート
 * https://docs.google.com/spreadsheets/d/1-5CsZOsPLrL6lI6VHt0tv7bwGokWzadeFJD5j3yoXEI/edit
 *
 * 初回設定:
 * 1) setup() を1回実行して、指定スプレッドシートに受付シートと見出しを準備
 * 2) ウェブアプリとしてデプロイ（実行ユーザー: 自分 / アクセス: 全員）
 * 3) 発行URLを company/index.html の GAS_ENDPOINT に設定
 */
const CONFIG = {
  notificationEmail: 'info@yuikaze.net',
  spreadsheetId: '1-5CsZOsPLrL6lI6VHt0tv7bwGokWzadeFJD5j3yoXEI',
  sheetName: 'お問い合わせ'
};

const HEADERS = [
  '受付日時',
  'お名前',
  '会社名・団体名',
  'メールアドレス',
  '電話番号',
  'お問い合わせ項目',
  'お問い合わせ内容',
  'ページURL'
];

/**
 * 初回のみ手動実行。
 * 指定済みの既存スプレッドシートを開き、「お問い合わせ」シートを準備します。
 * 同名シートがなければ既存の先頭シートを利用し、空のシートなら見出しを追加します。
 */
function setup() {
  const ss = SpreadsheetApp.openById(CONFIG.spreadsheetId);
  let sheet = ss.getSheetByName(CONFIG.sheetName);

  if (!sheet) {
    const sheets = ss.getSheets();
    if (sheets.length > 0) {
      sheet = sheets[0];
      // デフォルト名の空シートだけを「お問い合わせ」に変更。既存データは消しません。
      if (sheet.getName() === 'シート1' && sheet.getLastRow() === 0) {
        sheet.setName(CONFIG.sheetName);
      }
    }
  }

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.sheetName);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#e9e2d2');
    sheet.autoResizeColumns(1, HEADERS.length);
  }

  Logger.log('接続先スプレッドシート: ' + ss.getUrl());
  Logger.log('受付シート: ' + sheet.getName());
  return ss.getUrl();
}

/** HPからのPOSTを受け付けます。 */
function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    // Honeypot: botが隠し欄に入力した場合は何もせず正常終了
    if (data.website) return json_({ok: true});

    const name = clean_(data.name, 80);
    const company = clean_(data.company, 120);
    const email = clean_(data.email, 160);
    const phone = clean_(data.phone, 40);
    const category = clean_(data.category, 100);
    const message = clean_(data.message, 5000);
    const page = clean_(data.page, 500);

    if (!name || !email || !category || !message) {
      return json_({ok: false, error: 'required'});
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json_({ok: false, error: 'email'});
    }

    const ss = SpreadsheetApp.openById(CONFIG.spreadsheetId);
    const sheet = ss.getSheetByName(CONFIG.sheetName) || ss.getSheets()[0];
    if (!sheet) throw new Error('受付シートがありません。先にsetup()を実行してください。');

    const receivedAt = new Date();
    sheet.appendRow([
      receivedAt,
      name,
      company,
      email,
      phone,
      category,
      message,
      page
    ]);

    const subject = '【YUIKAZE】お問い合わせを受信しました';
    const body = [
      '合同会社YUIKAZE お問い合わせフォームから新しいお問い合わせがありました。',
      '',
      '受付日時: ' + Utilities.formatDate(receivedAt, 'Asia/Tokyo', 'yyyy/MM/dd HH:mm:ss'),
      'お名前: ' + name,
      '会社名・団体名: ' + (company || '未入力'),
      'メールアドレス: ' + email,
      '電話番号: ' + (phone || '未入力'),
      'お問い合わせ項目: ' + category,
      '',
      'お問い合わせ内容:',
      message,
      '',
      '送信元ページ: ' + page
    ].join('\n');

    MailApp.sendEmail({
      to: CONFIG.notificationEmail,
      subject: subject,
      body: body,
      replyTo: email,
      name: 'YUIKAZE お問い合わせフォーム'
    });

    // 入力者への自動受付メール
    MailApp.sendEmail({
      to: email,
      subject: '【合同会社YUIKAZE】お問い合わせを受け付けました',
      body: name + ' 様\n\n' +
        'この度は合同会社YUIKAZEへお問い合わせいただき、ありがとうございます。\n' +
        '以下の内容で受け付けました。担当者より順次ご連絡いたします。\n\n' +
        'お問い合わせ項目: ' + category + '\n' +
        'お問い合わせ内容:\n' + message + '\n\n' +
        '合同会社YUIKAZE\ninfo@yuikaze.net\nhttps://yuikaze.net/'
    });

    return json_({ok: true});
  } catch (err) {
    console.error(err);
    return json_({ok: false, error: 'server'});
  }
}

function clean_(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max);
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
