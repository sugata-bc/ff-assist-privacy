// Chrome拡張機能「FF関係者通知」用 Google Apps Script
// OAuth2 (Execution API) 経由で呼び出される

// =========================
// 定数設定（環境に応じて変更）
// =========================
const SPREADSHEET_ID = '1gylvSC8dDAEu5_4lCfQhmOMUB_swTKa5DB-cMbJTB1Y';
const CHATWORK_ROOM_ID = '188526326';
const CHATWORK_API_TOKEN = PropertiesService.getScriptProperties().getProperty('TOKEN');

// セキュリティ設定（必要に応じて）
const ALLOWED_DOMAINS = [
  'yahoo.co.jp',
  'fanfare2.relationapp.jp',
  'localhost'
];

// =========================
// 権限チェック関数
// =========================
function checkUserPermission() {
  try {
    console.log('Checking user permission...');
    
    // 現在のユーザーを取得
    const userEmail = Session.getActiveUser().getEmail();
    console.log('Current user:', userEmail);
    
    // 匿名ユーザーの場合は拒否
    if (!userEmail) {
      return { allowed: false, user: 'anonymous', error: 'ユーザー認証が必要です' };
    }
    
    // スプレッドシートへのアクセス権限をチェック
    try {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      // スプレッドシートにアクセスできるかテスト
      const testAccess = spreadsheet.getName();
      
      console.log(`User ${userEmail} has access to spreadsheet: ${testAccess}`);
      return { allowed: true, user: userEmail };
    } catch (spreadsheetError) {
      console.error(`User ${userEmail} cannot access spreadsheet:`, spreadsheetError);
      return { 
        allowed: false, 
        user: userEmail, 
        error: 'スプレッドシートへのアクセス権限がありません。管理者に権限付与を依頼してください。' 
      };
    }
    
  } catch (error) {
    console.error('Permission check error:', error);
    return { 
      allowed: false, 
      user: 'unknown', 
      error: '権限チェック中にエラーが発生しました: ' + error.message 
    };
  }
}

// =========================
// Execution API エントリーポイント
// =========================
function doGet(e) {
  return ContentService.createTextOutput('This script is designed to be called via Execution API only.');
}

// Execution API経由で呼び出されるルーター関数
function apiRouter(payload) {
  console.log('apiRouter called with payload:', JSON.stringify(payload));
  
  if (!payload || !payload.action) {
    return { success: false, error: 'No action specified' };
  }
  
  try {
    switch (payload.action) {
      case 'getUserList':
        return getUserListRaw();
        
      case 'sendNotification':
        if (!payload.message || !payload.selectedUsers) {
          return { success: false, error: 'Missing required parameters' };
        }
        return sendNotification(
          payload.message,
          payload.selectedUsers,
          payload.pageUrl,
          payload.pageTitle,
          payload.senderName
        );
        
      default:
        return { success: false, error: 'Unknown action: ' + payload.action };
    }
  } catch (error) {
    console.error('apiRouter error:', error);
    return { 
      success: false, 
      error: error.message || 'Unknown error occurred',
      details: error.toString()
    };
  }
}

// =========================
// ユーザーリスト取得（修正版）
// =========================
function getUserListRaw() {
  console.log('getUserListRaw called');
  
  // まず権限チェックを実行
  const permissionCheck = checkUserPermission();
  console.log('Permission check result:', permissionCheck);
  
  if (!permissionCheck.allowed) {
    return {
      success: false,
      error: permissionCheck.error,
      user: permissionCheck.user
    };
  }
  
  // 権限がある場合のみユーザーリストを取得
  const output = getUserList();
  try {
    const json = JSON.parse(output.getContent());
    // ユーザー情報を追加
    json.user = permissionCheck.user;
    return json;
  } catch (e) {
    console.error('Parse error in getUserListRaw:', e);
    return { success: false, error: 'parse_error: ' + e.message };
  }
}

// ドメインチェック機能
function isAllowedDomain(url) {
  if (!url) return true; // URLが指定されていない場合は許可
  
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;
    
    // 許可されたドメインのチェック
    return ALLOWED_DOMAINS.some(domain => 
      hostname === domain || hostname.endsWith('.' + domain)
    );
  } catch (error) {
    console.error('Invalid URL:', url);
    return false;
  }
}

// =========================
// 通知送信
// =========================
function sendNotification(message, selectedUsers, pageUrl, pageTitle, senderName) {
  console.log('sendNotification called');
  
  // 権限チェック
  const permissionCheck = checkUserPermission();
  if (!permissionCheck.allowed) {
    return {
      success: false,
      error: permissionCheck.error,
      user: permissionCheck.user
    };
  }
  
  // ChatworkAPIトークンの確認
  if (!CHATWORK_API_TOKEN) {
    return {
      success: false,
      error: 'Chatwork APIトークンが設定されていません。スクリプトプロパティでTOKENを設定してください。'
    };
  }
  
  // 必要なパラメータをチェック
  if (!message) {
    return { success: false, error: 'メッセージが指定されていません' };
  }
  
  if (!selectedUsers) {
    return { success: false, error: '通知対象者が指定されていません' };
  }
  
  // ドメインチェック（セキュリティ）
  if (pageUrl && !isAllowedDomain(pageUrl)) {
    console.warn('Request from unauthorized domain:', pageUrl);
    // 警告のみで処理は続行（必要に応じて厳格化）
  }
  
  try {
    // Chatwork通知を送信
    const chatworkResult = sendChatworkNotification(message, selectedUsers, pageUrl, pageTitle, senderName);
    
    if (chatworkResult.success) {
      return {
        success: true,
        message: '通知を送信しました',
        sentTo: selectedUsers.length,
        roomId: CHATWORK_ROOM_ID
      };
    } else {
      return { success: false, error: `Chatwork送信エラー: ${chatworkResult.error}` };
    }
    
  } catch (error) {
    console.error('sendNotification error:', error);
    return { success: false, error: error.message };
  }
}


function sendChatworkNotification(message, selectedUsers, pageUrl, pageTitle, senderName) {
  try {
    // メンション文字列を作成（通知者名を含める）
    const mentions = selectedUsers.map(user => `[To:${user.id}] ${user.name}`).join(' ');
    
    // 通知者名を含めるかどうかを判断
    const senderInfo = senderName ? `  From：${senderName}` : '';
    
    // 通知メッセージを構築
    const notificationMessage = `${mentions}${senderInfo}
${message}

${pageUrl || 'URL不明'}`;
    
    // Chatwork APIに送信
    const url = `https://api.chatwork.com/v2/rooms/${CHATWORK_ROOM_ID}/messages`;
    const payload = {
      'body': notificationMessage
    };
    
    const options = {
      'method': 'POST',
      'headers': {
        'X-ChatWorkToken': CHATWORK_API_TOKEN,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      'payload': Object.keys(payload).map(key => `${key}=${encodeURIComponent(payload[key])}`).join('&')
    };
    
    const response = UrlFetchApp.fetch(url, options);
    const responseCode = response.getResponseCode();
    
    if (responseCode === 200) {
      console.log('Chatwork notification sent successfully');
      return { success: true };
    } else {
      console.error('Chatwork API error:', responseCode, response.getContentText());
      return { success: false, error: 'Chatwork API returned status: ' + responseCode };
    }
    
  } catch (error) {
    console.error('Chatwork notification error:', error);
    return { success: false, error: error.message };
  }
}

// =========================
// ユーザーリスト取得（複数シート対応）
// =========================
function getUserList() {
  try {
    console.log('Getting user list from all sheets');
    
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    // 全てのシートを取得して、シート名のリストを作成
    const sheets = spreadsheet.getSheets();
    const sheetNames = sheets.map(sheet => sheet.getName());
    console.log('Available sheets:', sheetNames);
    
    const allUserLists = {};
    let totalUserCount = 0;
    
    // 各シートからユーザーリストを取得
    for (const sheetName of sheetNames) {
      try {
        const sheet = spreadsheet.getSheetByName(sheetName);
        if (!sheet) {
          console.log(`Sheet '${sheetName}' not found, skipping...`);
          allUserLists[sheetName] = [];
          continue;
        }
        
        const data = sheet.getDataRange().getValues();
        const users = [];
        
        console.log(`${sheetName} sheet has ${data.length} rows`);
        
        // ヘッダー行（1行目）をスキップして処理
        for (let i = 1; i < data.length; i++) {
          const row = data[i];
          const id = row[0];     // A列: ID
          const name = row[1];   // B列: 名前
          
          // IDと名前が両方存在する場合のみ追加
          if (id && name) {
            const userId = id.toString().trim();
            const userName = name.toString().trim();
            
            // 重複チェック
            if (userId && userName && !users.find(user => user.id === userId)) {
              users.push({
                name: userName,
                id: userId
              });
              console.log(`[${sheetName}] Added user: ${userName} (ID: ${userId})`);
            }
          }
        }
        
        console.log(`Found ${users.length} users in ${sheetName} sheet`);
        allUserLists[sheetName] = users;
        totalUserCount += users.length;
        
      } catch (error) {
        console.error(`Error reading ${sheetName} sheet:`, error);
        allUserLists[sheetName] = [];
      }
    }
    
    console.log(`Total users across all sheets: ${totalUserCount}`);
    
    return ContentService
      .createTextOutput(JSON.stringify({
        success: true,
        data: allUserLists,
        message: `全シートから${totalUserCount}人のユーザーを取得しました`,
        timestamp: new Date().toISOString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    console.error('Error getting user list:', error);
    return createErrorResponse(`ユーザーリスト取得エラー: ${error.message}`);
  }
}

// エラーレスポンス作成
function createErrorResponse(message) {
  return ContentService
    .createTextOutput(JSON.stringify({
      success: false,
      error: message,
      timestamp: new Date().toISOString()
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

// =========================
// テスト関数
// =========================
function testGetUserList() {
  const result = getUserListRaw();
  console.log('Test result:', JSON.stringify(result, null, 2));
}

function testCheckPermission() {
  const result = checkUserPermission();
  console.log('Permission check result:', JSON.stringify(result, null, 2));
}

function testSendNotification() {
  const testPayload = {
    action: 'sendNotification',
    message: 'これはテストメッセージです',
    selectedUsers: [
      { id: '123456789', name: 'テストユーザー' }
    ],
    pageUrl: 'https://example.com',
    pageTitle: 'テストページ'
  };
  
  const result = apiRouter(testPayload);
  console.log('Test notification result:', JSON.stringify(result, null, 2));
}