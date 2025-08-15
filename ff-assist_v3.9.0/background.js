// background.js

// 拡張機能アイコンがクリックされたときのリスナーを追加
chrome.action.onClicked.addListener((tab) => {
  if (tab.url && (tab.url.startsWith("http:") || tab.url.startsWith("https:"))) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: copyCustomerInfoToClipboardForAction,
    });
  } else {
    console.error("Cannot execute script on this page:", tab.url);
  }
});

// Content Script としてタブ上で実行される関数 (拡張機能アイコンクリック時)
async function copyCustomerInfoToClipboardForAction() {
  const CUSTOMER_DATA_SELECTORS = {
    customerId: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(1) > td',
    name: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(5) > td',
    phone: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(9) > td',
    email: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(11) > td'
  };

  function getDataFromElement(selector) {
    const element = document.querySelector(selector);
    return element ? element.innerText.trim() : '';
  }

  // テーブルのヘッダー行から「受注番号」の列インデックスを取得する関数 (Action用)
  function findOrderNumberColumnIndexForAction() {
    const tableSelector = '#cs-customers-orders-index-view > div.card > div.card-body > div > table';
    const table = document.querySelector(tableSelector);

    if (!table) return -1;

    const headerRow = table.querySelector('thead tr');
    if (!headerRow) return -1;

    const headerCells = headerRow.querySelectorAll('th');
    for (let i = 0; i < headerCells.length; i++) {
      if (headerCells[i].textContent.trim() === '受注番号') {
        return i;
      }
    }
    return -1;
  }

  const currentUrl = window.location.href;
  const customerId = getDataFromElement(CUSTOMER_DATA_SELECTORS.customerId);
  const name = getDataFromElement(CUSTOMER_DATA_SELECTORS.name);
  const phone = getDataFromElement(CUSTOMER_DATA_SELECTORS.phone);
  let email = getDataFromElement(CUSTOMER_DATA_SELECTORS.email);

  // 受注番号を動的に取得
  let orderNumber = '';
  const orderNumberColumnIndex = findOrderNumberColumnIndexForAction();
  if (orderNumberColumnIndex >= 0) {
    const tableSelector = '#cs-customers-orders-index-view > div.card > div.card-body > div > table';
    const table = document.querySelector(tableSelector);
    if (table) {
      const firstDataRow = table.querySelector('tbody tr');
      if (firstDataRow) {
        const orderNumberCell = firstDataRow.querySelector(`td:nth-child(${orderNumberColumnIndex + 1})`);
        if (orderNumberCell) {
          orderNumber = orderNumberCell.textContent.trim();
        }
      }
    }
  }

  const unwantedEmailSuffixes = [
    "(メール送信する)",
    "(メール送信しない)"
  ];

  for (const suffix of unwantedEmailSuffixes) {
    if (email.endsWith(suffix)) {
      email = email.substring(0, email.length - suffix.length).trim();
      break;
    }
  }

  const textToCopy = `${currentUrl}\t${customerId}\t${name}\t${phone}\t${email}\t${orderNumber}`;

  try {
    await navigator.clipboard.writeText(textToCopy);
    alert(
      '顧客情報をTSV形式でクリップボードにコピーしました。\n\n' +
      'コピーされたデータ:\n' +
      `URL: ${currentUrl}\n` +
      `顧客ID: ${customerId}\n` +
      `お名前: ${name}\n` +
      `電話番号: ${phone}\n` +
      `メールアドレス: ${email}\n` +
      `受注番号: ${orderNumber}\n\n` +
      '(上記データがタブ区切りでクリップボードにコピーされています。スプレッドシートに直接貼り付けられます。)'
    );
  } catch (err) {
    console.error('クリップボードへのコピーに失敗しました:', err);
    alert('クリップボードへのコピーに失敗しました。\nエラー: ' + err.message);
  }
}

// ===== FF関係者通知機能のコード開始 =====
// FF関係者通知 Background Script v2.1.1
console.log('🚀 FF関係者通知 Background Script 起動');

// シンプルなバックグラウンドスクリプト

// ユーザーリストのキャッシュ（永続化対応）
const userListCache = {
  cacheExpiry: 12 * 60 * 60 * 1000, // 12時間キャッシュ（半日を通して高速表示）
  storageKey: 'userListCacheData',
  timestampKey: 'userListCacheTimestamp',
  
  // 簡易的なデータ難読化
  encode: (data) => btoa(encodeURIComponent(JSON.stringify(data))),
  decode: (data) => data ? JSON.parse(decodeURIComponent(atob(data))) : null,
  
  // キャッシュを保存
  async save(data) {
    const encoded = this.encode(data);
    const timestamp = Date.now();
    await chrome.storage.local.set({
      [this.storageKey]: encoded,
      [this.timestampKey]: timestamp
    });
    console.log('[BG] 💾 永続キャッシュに保存完了');
  },
  
  // キャッシュを取得
  async load() {
    const result = await chrome.storage.local.get([this.storageKey, this.timestampKey]);
    const data = result[this.storageKey];
    const timestamp = result[this.timestampKey];
    
    if (!data || !timestamp) {
      console.log('[BG] 永続キャッシュなし');
      return null;
    }
    
    const cacheAge = Date.now() - timestamp;
    if (cacheAge >= this.cacheExpiry) {
      console.log('[BG] 永続キャッシュ期限切れ');
      await this.clear();
      return null;
    }
    
    console.log('[BG] ✅ 永続キャッシュ有効 (年齢:', Math.round(cacheAge / 1000), '秒)');
    return this.decode(data);
  },
  
  // キャッシュをクリア
  async clear() {
    await chrome.storage.local.remove([this.storageKey, this.timestampKey]);
    console.log('[BG] 🧹 永続キャッシュクリア完了');
  }
};

// 拡張機能インストール時の処理
chrome.runtime.onInstalled.addListener(() => {
  console.log('📦 拡張機能インストール完了');
});


// メッセージリスナー
chrome.runtime.onMessage.addListener((req, sender, send) => {
  console.log('[BG] message:', JSON.stringify(req));

  switch (req.action) {
    case 'openOptions':
      console.log('[BG] openOptions 受信 → options page を開きます');
      chrome.runtime.openOptionsPage(() => {
        if (chrome.runtime.lastError) {
          console.warn('[BG] openOptionsPage 失敗, fallback tabs.create:', chrome.runtime.lastError);
          const url = chrome.runtime.getURL('relation_notice_popup.html');
          chrome.tabs.create({ url }, () => {
            const ok = !chrome.runtime.lastError;
            send({ ok, error: chrome.runtime.lastError && chrome.runtime.lastError.message });
          });
        } else {
          send({ ok: true });
        }
      });
      return true; // 非同期で send() を呼び出すことを示す

    case 'openPopup':
      chrome.action.openPopup();
      send({ ok: true });
      return;

    case 'getUserList':
      (async () => {
        try {
          console.log('[BG] getUserList要求受信');
          
          // 永続キャッシュから取得を試行
          const cachedData = await userListCache.load();
          if (cachedData) {
            console.log('[BG] ✅ 永続キャッシュから返却');
            send({ ok: true, data: cachedData });
            return;
          }
          
          // キャッシュがない場合は取得
          console.log('[BG] 📡 API呼び出し開始');
          const json = await fetchUserList(true);
          console.log('[BG] fetchUserList結果:', json);
          
          // 永続キャッシュに保存
          const dataToCache = json.data || {};
          await userListCache.save(dataToCache);
          console.log('[BG] 💾 永続キャッシュ保存完了. 次回有効期限:', new Date(Date.now() + userListCache.cacheExpiry).toLocaleTimeString());
          
          send({ ok: true, data: dataToCache });
        } catch (err) {
          console.error('[BG] getUserList失敗:', err);
          send({ ok: false, error: err.message });
        }
      })();
      return true;

    case 'sendNotificationDirect':
    case 'sendNotification':
      (async () => {
        try {
          const result = await postNotification(req.payload || req, true);
          // 通知送信後にキャッシュをクリア（次回は最新データを取得）
          await userListCache.clear();
          send({ ok: true, result });
        } catch (err) {
          send({ ok: false, error: err.message });
        }
      })();
      return true;
      
    case 'clearUserListCache':
      (async () => {
        await userListCache.clear();
        send({ ok: true });
      })();
      return true;

    // 必要なら他のアクションを追加
    default:
      send({ ok: false, error: 'unknown action' });
  }
});

// タブ更新時の処理
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    console.log(`📄 タブ更新完了: ${tab.url}`);
  }
});

// 通知送信処理
async function handleNotificationSend(data) {
  try {
    console.log('🌐 Apps Script通信開始:', data.webAppUrl);
    const { webAppUrl, apiToken, message, selectedUsers, pageUrl, pageTitle } = data;
    
    // Google Apps ScriptにPOSTリクエストを送信
    const response = await fetch(webAppUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        apiToken: apiToken,
        message: message,
        selectedUsers: selectedUsers,
        pageUrl: pageUrl,
        pageTitle: pageTitle
      })
    });

    console.log('📡 Apps Script応答:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Apps Script error response:', errorText);
      throw new Error(`Apps Script error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    console.log('📋 Apps Script結果:', result);
    
    if (!result.success) {
      throw new Error(result.error || '通知送信に失敗しました');
    }

    return {
      success: true,
      message: '通知を送信しました',
      data: result
    };

  } catch (error) {
    console.error('❌ Background notification error:', error);
    throw error;
  }
}

// ==== Execution API 用スクリプト ID ====
// セキュリティのため、実行時に設定
const SCRIPT_ID = 'AKfycbz6imqWeR32h9xq9qyjdSQjq9vsGsKH-xQ4zKlQ3Vhv6N9fdbYt1etJZT_bENlx9Gog_Q';
const OAUTH_CLIENT_ID = '269058122884-qh68inmo32j2t2893sl70f77m2lud07d.apps.googleusercontent.com'; // TODO: 新しい拡張機能ID用のクライアントIDに更新が必要
const OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/script.external_request',
  'https://www.googleapis.com/auth/script.projects',
  'https://www.googleapis.com/auth/script.deployments'
].join(' ');

// トークンキャッシュ
let cachedToken = null;
let tokenExpiry = null;

// アクセストークン取得（launchWebAuthFlow使用）
async function getAuthToken(interactive = false) {
  // キャッシュされたトークンが有効な場合は返す
  if (cachedToken && tokenExpiry && new Date() < tokenExpiry) {
    console.log('🔑 キャッシュされたトークンを使用');
    return cachedToken;
  }

  // ストレージから保存されたトークンを確認
  const stored = await chrome.storage.local.get(['authToken', 'tokenExpiry']);
  if (stored.authToken && stored.tokenExpiry && new Date(stored.tokenExpiry) > new Date()) {
    cachedToken = stored.authToken;
    tokenExpiry = new Date(stored.tokenExpiry);
    console.log('💾 保存されたトークンを使用');
    return cachedToken;
  }

  if (!interactive) {
    throw new Error('No valid token available');
  }

  console.log('🔐 新しいトークンを取得中...');
  
  // OAuth2認証フローを開始
  const redirectUrl = chrome.identity.getRedirectURL();
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
    `client_id=${OAUTH_CLIENT_ID}&` +
    `response_type=token&` +
    `redirect_uri=${encodeURIComponent(redirectUrl)}&` +
    `scope=${encodeURIComponent(OAUTH_SCOPES)}&` +
    `access_type=online`;

  try {
    const responseUrl = await chrome.identity.launchWebAuthFlow({
      url: authUrl,
      interactive: true
    });

    // トークンを抽出
    const url = new URL(responseUrl);
    const hashParams = new URLSearchParams(url.hash.slice(1));
    const token = hashParams.get('access_token');
    const expiresIn = hashParams.get('expires_in') || 3600;

    if (!token) {
      throw new Error('No access token received');
    }

    // トークンをキャッシュと保存
    cachedToken = token;
    tokenExpiry = new Date(Date.now() + (parseInt(expiresIn) - 60) * 1000); // 1分早めに期限切れ

    await chrome.storage.local.set({
      authToken: token,
      tokenExpiry: tokenExpiry.toISOString()
    });

    console.log('✅ トークン取得成功');
    return token;
  } catch (error) {
    console.error('❌ トークン取得エラー:', error);
    throw error;
  }
}

// Execution API 呼び出しヘルパー
async function callScript(functionName, parameters, interactive = false) {
  let token = await getAuthToken(interactive);

  // GAS Execution API へリクエストを送信する関数
  async function run(tokenToUse) {
    const res = await fetch(`https://script.googleapis.com/v1/scripts/${SCRIPT_ID}:run`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokenToUse}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ function: functionName, parameters, devMode: true })
    });
    return res;
  }

  let res = await run(token);

  // トークンが失効していた場合はキャッシュをクリアして再取得 (1 回だけ再試行)
  if (res.status === 401 && !interactive) {
    await new Promise((r) => chrome.identity.removeCachedAuthToken({ token }, () => r()));
    token = await getAuthToken(true); // UI 許可で再取得
    res = await run(token);
  }

  if (!res.ok) {
    const errorText = await res.text();
    console.error('[BG] Execution API エラー:', res.status, errorText);
    throw new Error(`HTTP ${res.status}`);
  }
  
  const json = await res.json();
  console.log('[BG] Execution API レスポンス:', JSON.stringify(json));
  
  if (json.error) {
    console.error('[BG] Execution API エラー詳細:', json.error);
    throw new Error(json.error.message);
  }
  
  console.log('[BG] Execution API 結果:', json.response?.result);
  return json.response?.result;
}

// ユーザーリスト取得
async function fetchUserList(interactive = false) {
  console.log('[BG] fetchUserList呼び出し開始');
  try {
    // apiRouter関数を呼び出す（修正版GASに対応）
    const result = await callScript('apiRouter', [{ action: 'getUserList' }], interactive);
    console.log('[BG] fetchUserList成功:', result);
    
    // GASからの応答をチェック
    if (result && result.success === false) {
      console.error('[BG] GASエラー:', result.error);
      throw new Error(result.error || 'ユーザーリストの取得に失敗しました');
    }
    
    // ユーザーデータを正しい形式で返す（複数シート対応）
    return {
      success: true,
      data: result.data || {}
    };
  } catch (error) {
    console.error('[BG] fetchUserList エラー:', error);
    throw error;
  }
}

// 通知送信
async function postNotification(data, interactive = true) {
  console.log('[BG] postNotification呼び出し開始:', data);
  try {
    // apiRouter関数を呼び出す（修正版GASに対応）
    const result = await callScript('apiRouter', [{
      action: 'sendNotification',
      message: data.message,
      selectedUsers: data.selectedUsers,
      pageUrl: data.messageUrl || data.pageUrl,
      pageTitle: data.pageTitle,
      senderName: data.senderName
    }], interactive);
    
    console.log('[BG] postNotification成功:', result);
    return result;
  } catch (error) {
    console.error('[BG] postNotification エラー:', error);
    throw error;
  }
}

// 認証キャッシュをクリアする関数
async function clearAuthCache() {
  cachedToken = null;
  tokenExpiry = null;
  await chrome.storage.local.remove(['authToken', 'tokenExpiry']);
  console.log('🧹 認証キャッシュをクリアしました');
}

// ======= デバッグ: 取得したトークンがどのアカウントか確認 =======
// 初回起動時のデバッグコードは削除（エラーの原因になるため）

console.log('🎯 Background Script 初期化完了');