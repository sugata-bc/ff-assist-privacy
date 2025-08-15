# FFアシスト プライバシーポリシー

最終更新日: 2025年8月15日

## 1. はじめに

FFアシスト（以下「本拡張機能」）は、ユーザーのプライバシーを尊重し、個人情報の保護に努めています。このプライバシーポリシーは、本拡張機能がどのような情報を収集し、どのように使用するかを説明するものです。

## 2. 収集する情報

本拡張機能は以下の情報を収集・処理します：

### 2.1 個人を特定できる情報
- **顧客情報**: ECサイト管理画面から顧客の名前、メールアドレス、電話番号、住所を読み取ります
- **Googleアカウント情報**: OAuth認証時にメールアドレスを取得します
- **通知者名**: ユーザーが入力した送信者名を保存します

### 2.2 認証に関する情報
- **Google OAuth認証トークン**: Google APIs呼び出しのための認証トークン
- **トークン有効期限**: 認証トークンの有効期限情報

### 2.3 ウェブサイトのコンテンツ
- **ECサイトのページ内容**: fanfare-shop.comの管理画面に表示される情報
- **Chatworkメッセージ**: メッセージ装飾のため一時的に読み取ります
- **RelationAppのチケット情報**: 通知機能のためのページ情報

## 3. 情報の使用目的

収集した情報は以下の目的にのみ使用されます：

- **顧客情報コピー機能**: 顧客情報をクリップボードにコピーし、業務効率化を支援
- **通知機能**: ChatworkへのFF関係者通知送信
- **認証**: Google Apps Script APIへのアクセス
- **表示最適化**: バージョン履歴のカード表示、文字数チェック機能
- **メッセージ装飾**: Chatworkメッセージの視覚的改善

## 4. データの保存と管理

### 4.1 保存場所
- すべてのデータはユーザーのブラウザ内（Chrome Local Storage）にのみ保存されます
- 外部サーバーへのデータ送信は行いません（Google APIs認証を除く）

### 4.2 データの保持期間
- **認証トークン**: 有効期限まで（通常1時間）
- **通知者名**: ユーザーが削除するまで
- **キャッシュデータ**: 12時間
- **その他の一時データ**: セッション終了時に自動削除

### 4.3 データの削除
- 拡張機能をアンインストールすると、すべてのローカルデータが自動的に削除されます
- ユーザーはブラウザの設定から個別にデータを削除することも可能です

## 5. データの共有

本拡張機能は以下の場合を除き、第三者とデータを共有しません：

- **Google APIs**: 認証とGoogle Apps Script実行のため
- **クリップボード**: ユーザーの明示的な操作によるコピー機能

## 6. セキュリティ

本拡張機能は以下のセキュリティ対策を実施しています：

- OAuth 2.0による安全な認証
- HTTPS通信の使用
- 最小権限の原則に基づく権限設定
- 機密情報のハードコーディング禁止

## 7. ユーザーの権利

ユーザーは以下の権利を有します：

- **アクセス権**: 保存されているデータの確認
- **削除権**: 拡張機能のアンインストールによるデータ削除
- **拒否権**: 拡張機能を使用しない選択

## 8. 子供のプライバシー

本拡張機能は13歳未満の子供を対象としていません。13歳未満の子供から意図的に個人情報を収集することはありません。

## 9. プライバシーポリシーの変更

本プライバシーポリシーは必要に応じて更新される場合があります。重要な変更がある場合は、拡張機能の更新情報でお知らせします。

## 10. お問い合わせ

プライバシーに関するご質問やご懸念がある場合は、Chrome Web Storeのサポートセクションからお問い合わせください。

## 11. 準拠法

本プライバシーポリシーは、日本国の法律に準拠し、解釈されるものとします。

---

# FF Assist Privacy Policy

Last Updated: August 15, 2025

## 1. Introduction

FF Assist (hereinafter referred to as "this extension") respects user privacy and is committed to protecting personal information. This privacy policy explains what information this extension collects and how it is used.

## 2. Information We Collect

This extension collects and processes the following information:

### 2.1 Personally Identifiable Information
- **Customer Information**: Names, email addresses, phone numbers, and addresses from EC site management screens
- **Google Account Information**: Email addresses obtained during OAuth authentication
- **Notifier Name**: Sender names entered by users

### 2.2 Authentication Information
- **Google OAuth Authentication Tokens**: Authentication tokens for Google APIs calls
- **Token Expiration**: Authentication token expiration information

### 2.3 Website Content
- **EC Site Page Content**: Information displayed on fanfare-shop.com management screens
- **Chatwork Messages**: Temporarily read for message decoration
- **RelationApp Ticket Information**: Page information for notification features

## 3. Purpose of Use

Collected information is used only for the following purposes:

- **Customer Information Copy Function**: Copy customer information to clipboard for improved work efficiency
- **Notification Function**: Send FF-related notifications to Chatwork
- **Authentication**: Access to Google Apps Script API
- **Display Optimization**: Version history card display, character count checking
- **Message Decoration**: Visual improvement of Chatwork messages

## 4. Data Storage and Management

### 4.1 Storage Location
- All data is stored only in the user's browser (Chrome Local Storage)
- No data is sent to external servers (except for Google APIs authentication)

### 4.2 Data Retention Period
- **Authentication Tokens**: Until expiration (typically 1 hour)
- **Notifier Name**: Until deleted by user
- **Cache Data**: 12 hours
- **Other Temporary Data**: Automatically deleted at session end

### 4.3 Data Deletion
- Uninstalling the extension automatically deletes all local data
- Users can also delete data individually through browser settings

## 5. Data Sharing

This extension does not share data with third parties except in the following cases:

- **Google APIs**: For authentication and Google Apps Script execution
- **Clipboard**: Copy function by explicit user action

## 6. Security

This extension implements the following security measures:

- Secure authentication using OAuth 2.0
- Use of HTTPS communication
- Permission settings based on principle of least privilege
- Prohibition of hardcoding sensitive information

## 7. User Rights

Users have the following rights:

- **Right of Access**: Confirm stored data
- **Right to Delete**: Delete data by uninstalling the extension
- **Right to Refuse**: Choose not to use the extension

## 8. Children's Privacy

This extension is not intended for children under 13 years of age. We do not intentionally collect personal information from children under 13.

## 9. Changes to Privacy Policy

This privacy policy may be updated as necessary. In case of significant changes, we will notify users through extension update information.

## 10. Contact Us

If you have any questions or concerns about privacy, please contact us through the Chrome Web Store support section.

## 11. Governing Law

This privacy policy shall be governed by and construed in accordance with the laws of Japan.