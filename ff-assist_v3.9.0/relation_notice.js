// FF関係者通知 Chrome拡張機能 - Content Script v2.1.0 (Secure)
console.log('🚀 FF関係者通知 Content Script 読み込み完了');

// URLチェック - 指定されたURLパターンでのみ動作
if (!window.location.href.match(/^https:\/\/fanfare2\.relationapp\.jp\/tickets\/.*/)) {
  console.log('⚠️ このページでは拡張機能は動作しません:', window.location.href);
  // 指定されたURL以外では何もしない
} else {
  console.log('✅ 拡張機能を有効化します:', window.location.href);

// Execution API を使用するため URL 定数は不要になりました。

// 通知ボタンを作成・表示
function createNotificationButton() {
  // 既存のボタンがあれば削除
  const existingButton = document.getElementById('ff-notification-btn');
  if (existingButton) {
    existingButton.remove();
  }

  // ターゲット要素を探す（チケット詳細その他メニューボタン）
  const targetButton = document.querySelector('button[aria-label="チケット詳細その他メニュー"]');
  if (!targetButton) {
    console.log('⚠️ ターゲット要素が見つかりません。ページが完全に読み込まれるのを待機中...');
    // ターゲット要素が見つからない場合は、少し待ってから再試行
    setTimeout(createNotificationButton, 1000);
    return;
  }

  // ボタンを作成
  const button = document.createElement('button');
  button.id = 'ff-notification-btn';
  button.innerHTML = '📢 コメント通知';
  button.style.cssText = `
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-left: 0;
    margin-bottom: 0;
    text-align: center;
    white-space: nowrap;
    vertical-align: middle;
    touch-action: manipulation;
    cursor: pointer;
    background-image: none;
    border: 1px solid transparent;
    text-decoration: none !important;
    user-select: none;
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    line-height: 1.5;
    border-radius: 0.15rem;
    box-shadow: 0 0.075rem 0.1rem rgba(0,0,0,0.1);
    font-weight: 700;
    color: #fff;
    background-color: #d37070;
    font-family: inherit;
    -webkit-font-smoothing: antialiased;
    box-sizing: border-box;
    overflow: visible;
    text-transform: none;
    -webkit-appearance: button;
    height: 32px;
  `;

  // ホバー効果
  button.addEventListener('mouseenter', () => {
    button.style.opacity = '0.9';
  });

  button.addEventListener('mouseleave', () => {
    button.style.opacity = '1';
  });

  // クリックイベント
  button.addEventListener('click', showNotificationModal);

  // ターゲット要素の親要素（div.h-8.ml-4）を取得
  let containerDiv = targetButton.parentNode;
  while (containerDiv && !containerDiv.classList.contains('h-8')) {
    containerDiv = containerDiv.parentNode;
  }
  
  if (containerDiv && containerDiv.parentNode) {
    // div.h-8.ml-4の後に新しいdivを作成して挿入
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'h-8 ml-2';
    buttonContainer.appendChild(button);
    
    // containerDivの次の要素として挿入
    containerDiv.parentNode.insertBefore(buttonContainer, containerDiv.nextSibling);
  } else {
    // フォールバック: ターゲット要素の後に直接挿入
    targetButton.parentNode.insertBefore(button, targetButton.nextSibling);
  }
  
  console.log('✅ 通知ボタンを作成しました');
}

// メッセージIDを取得してURLを生成
function getMessageIdAndGenerateUrl() {
  // message-で始まるIDを持つ要素を検索
  const messageElement = document.querySelector('div[id^="message-"]');
  
  if (messageElement) {
    const messageId = messageElement.id.replace('message-', '');
    const messageUrl = `https://fanfare2.relationapp.jp/messages/${messageId}`;
    console.log('📋 メッセージID取得成功:', messageId);
    console.log('🔗 生成したURL:', messageUrl);
    return { messageId, messageUrl };
  } else {
    console.log('⚠️ メッセージIDが見つかりませんでした');
    return null;
  }
}

// 通知モーダルを表示
function showNotificationModal() {
  console.log('🔔 ユーザーリスト取得 → 通知モーダル表示');

  // ローディング表示
  showStatusOverlay('ユーザーリスト取得中...');

  // メッセージIDとURLを取得
  const messageData = getMessageIdAndGenerateUrl();
  
  // 現在のページ情報
  const pageInfo = {
    title: document.title,
    url: window.location.href,
    messageUrl: messageData ? messageData.messageUrl : null
  };

  // 背景にユーザーリスト取得を依頼
  chrome.runtime.sendMessage({ action: 'getUserList' }, (res) => {
    hideStatusOverlay();
    console.log('📊 getUserList応答:', res);
    
    if (chrome.runtime.lastError || !res || !res.ok) {
      console.error('❌ ユーザーリスト取得失敗:', chrome.runtime.lastError || (res && res.error));
      showErrorMessage('ユーザーリストの取得に失敗しました。拡張機能を再認証してください。');
      return;
    }
    
    console.log('📊 res.data の内容:', res.data);
    console.log('📊 res.data の型:', typeof res.data);
    console.log('📊 res.data のキー:', Object.keys(res.data || {}));
    
    const allUserLists = res.data || {};
    const totalUsers = Object.values(allUserLists).reduce((sum, users) => sum + (Array.isArray(users) ? users.length : 0), 0);
    console.log('📊 総ユーザー数:', totalUsers);
    
    if (totalUsers === 0) {
      showErrorMessage('通知対象ユーザーが設定されていません');
      return;
    }
    // モーダル表示
    createNotificationModal(allUserLists, pageInfo);
  });
}

// 画面右上に簡易ステータスを出すヘルパー
function showStatusOverlay(text) {
  let overlay = document.getElementById('ff-status-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'ff-status-overlay';
    overlay.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 10002; padding: 10px 15px;
      background: #333; color: #fff; border-radius: 8px; font-size: 12px; opacity: 0.9;
      font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
    `;
    document.body.appendChild(overlay);
  }
  overlay.textContent = text;
}

function hideStatusOverlay() {
  const overlay = document.getElementById('ff-status-overlay');
  if (overlay) overlay.remove();
}

// 設定画面を開くよう案内するモーダル
function showOpenSettingsModal() {
  const modal = document.createElement('div');
  modal.id = 'ff-open-settings-modal';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.7);
    z-index: 10001;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;

  const modalContent = document.createElement('div');
  modalContent.style.cssText = `
    background: white;
    padding: 30px;
    border-radius: 15px;
    width: 90%;
    max-width: 400px;
    text-align: center;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  `;

  modalContent.innerHTML = `
    <h2 style="margin: 0 0 20px 0; color: #333; font-size: 24px;">📢 コメント通知</h2>
    
    <p style="margin: 0 0 20px 0; color: #666; line-height: 1.5;">
      通知を送信するために、拡張機能の設定画面を開いてください。
    </p>
    
    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px; text-align: left;">
      <p style="margin: 0; font-size: 14px; color: #666;">
        <strong>messageURL:</strong> ${(() => {
          const messageData = getMessageIdAndGenerateUrl();
          return messageData ? escapeHtml(messageData.messageUrl) : 'メッセージIDが見つかりません';
        })()}
      </p>
    </div>
    
    <div style="display: flex; gap: 10px; justify-content: center;">
      <button id="open-settings-btn" style="padding: 12px 24px; border: none; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold;">
        ⚙️ 設定画面を開く
      </button>
      <button id="cancel-open-settings" style="padding: 12px 24px; border: 2px solid #ddd; background: white; color: #666; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold;">
        キャンセル
      </button>
    </div>
  `;

  modal.appendChild(modalContent);
  document.body.appendChild(modal);

  // イベントリスナー
  document.getElementById('open-settings-btn').addEventListener('click', () => {
    // background にオプションページを開くよう依頼
    chrome.runtime.sendMessage({action: 'openOptions'}, (res) => {
      if (chrome.runtime.lastError) {
        console.error('❌ openOptions メッセージ送信エラー:', chrome.runtime.lastError);
        showErrorMessage('設定画面を開けませんでした。拡張機能をリロードしてください。');
      } else if (!res || !res.ok) {
        console.error('❌ openOptions 処理失敗:', res && res.error);
        showErrorMessage('設定画面を開けませんでした。');
      } else {
        console.log('✅ openOptions メッセージ送信完了');
      }
    });
    modal.remove();
  });

  document.getElementById('cancel-open-settings').addEventListener('click', () => {
    // 保存したデータをクリア
    chrome.storage.local.remove(['pendingNotification', 'notificationRequested']);
    modal.remove();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      chrome.storage.local.remove(['pendingNotification', 'notificationRequested']);
      modal.remove();
    }
  });
}

// エラーメッセージを表示
function showErrorMessage(message) {
  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10001;
    background: #dc3545;
    color: white;
    padding: 15px 20px;
    border-radius: 8px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
    max-width: 300px;
  `;
  errorDiv.textContent = message;
  
  document.body.appendChild(errorDiv);
  
  // 5秒後に自動削除
  setTimeout(() => {
    if (errorDiv.parentNode) {
      errorDiv.parentNode.removeChild(errorDiv);
    }
  }, 5000);
}

// この関数は不要になったため削除
// 通知処理は設定画面（popup.js）に移譲



// 設定が必要な場合のモーダル
function showSettingsRequiredModal() {
  const modal = document.createElement('div');
  modal.id = 'ff-settings-required-modal';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.7);
    z-index: 10001;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;

  const modalContent = document.createElement('div');
  modalContent.style.cssText = `
    background: white;
    padding: 30px;
    border-radius: 15px;
    width: 90%;
    max-width: 400px;
    text-align: center;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  `;

  modalContent.innerHTML = `
    <h2 style="margin: 0 0 20px 0; color: #333; font-size: 24px;">⚙️ 設定が必要です</h2>
    
    <p style="margin: 0 0 20px 0; color: #666; line-height: 1.5;">
      FF関係者通知を使用するには、通知対象者リストの設定が必要です。
    </p>
    
    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px; text-align: left;">
      <h3 style="margin: 0 0 10px 0; color: #333; font-size: 16px;">📋 必要な設定:</h3>
      <ul style="margin: 0; padding-left: 20px; color: #666;">
        <li>通知対象者リスト</li>
      </ul>
      <p style="margin: 10px 0 0 0; font-size: 12px; color: #999;">
        ※ ChatWork APIトークンはGAS側で管理されます
      </p>
    </div>
    
    <div style="display: flex; gap: 10px; justify-content: center;">
      <button id="open-settings" style="padding: 12px 24px; border: none; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold;">
        ⚙️ 設定を開く
      </button>
      <button id="close-settings-modal" style="padding: 12px 24px; border: 2px solid #ddd; background: white; color: #666; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold;">
        キャンセル
      </button>
    </div>
  `;

  modal.appendChild(modalContent);
  document.body.appendChild(modal);

  // イベントリスナー
  document.getElementById('open-settings').addEventListener('click', () => {
    chrome.runtime.sendMessage({action: 'openPopup'});
    modal.remove();
  });

  document.getElementById('close-settings-modal').addEventListener('click', () => {
    modal.remove();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });
}

// 通知モーダルを作成（APIトークン不要）
function createNotificationModal(allUserLists, pageInfo) {
  // 既存のモーダルがあれば削除
  const existingModal = document.getElementById('ff-notification-modal');
  if (existingModal) {
    existingModal.remove();
  }

  // モーダルを作成
  const modal = document.createElement('div');
  modal.id = 'ff-notification-modal';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.7);
    z-index: 10001;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;

  const modalContent = document.createElement('div');
  modalContent.style.cssText = `
    background: white;
    padding: 30px;
    border-radius: 15px;
    width: 95%;
    max-width: 700px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  `;

  // 最初のタブをデフォルトとして設定
  const tabNames = Object.keys(allUserLists);
  const defaultTab = tabNames[0] || 'FF';
  
  modalContent.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h2 style="margin: 0; color: #333; font-size: 24px;">📢 コメント通知</h2>
      <button id="close-modal" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #999;">×</button>
    </div>
    
    <div style="margin-bottom: 20px;">
      <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">
        🔗 <strong>messageURL:</strong> ${pageInfo.messageUrl ? escapeHtml(pageInfo.messageUrl) : 'メッセージIDが見つかりません'}
      </p>
    </div>

    <div style="margin-bottom: 20px;">
      <div style="display: flex; align-items: center; margin-bottom: 8px;">
        <label style="font-weight: bold; color: #333; margin-right: 16px;">
          👥 通知対象者:
        </label>
        <button id="refresh-userlist-btn" style="padding: 4px 12px; border: 1px solid #ddd; background: #f8f9fa; color: #666; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: normal;">
          🔄 リスト更新
        </button>
      </div>
      
      <!-- タブナビゲーション -->
      <div id="tab-navigation" style="display: flex; border-bottom: 2px solid #e1e5e9; margin-bottom: 0;">
        ${tabNames.map(tabName => `
          <button class="tab-button" data-tab="${tabName}" 
            style="padding: 10px 20px; border: none; background: ${tabName === defaultTab ? '#f8f9fa' : 'transparent'}; 
            border-bottom: ${tabName === defaultTab ? '2px solid #667eea' : 'none'}; 
            margin-bottom: ${tabName === defaultTab ? '-2px' : '0'};
            cursor: pointer; font-size: 14px; font-weight: ${tabName === defaultTab ? 'bold' : 'normal'}; 
            color: ${tabName === defaultTab ? '#667eea' : '#666'}; transition: all 0.2s;">
            ${escapeHtml(tabName)}
          </button>
        `).join('')}
      </div>
      
      <!-- タブコンテンツ -->
      <div id="tab-content" style="border: 2px solid #e1e5e9; border-top: none; border-radius: 0 0 8px 8px; padding: 5px 15px; max-height: 300px; overflow-y: auto;">
        ${generateUserListHTML(allUserLists[defaultTab] || [])}
      </div>
    </div>

    <div style="margin-bottom: 20px;">
      <div style="display: flex; align-items: center; margin-bottom: 8px;">
        <label style="font-weight: bold; color: #333; margin-right: 16px;">
          👤 通知者名:
        </label>
      </div>
      <input id="notification-sender" type="text" placeholder="あなたの名前を入力してください..." 
        style="width: 100%; padding: 12px; border: 2px solid #e1e5e9; border-radius: 8px; font-size: 14px; box-sizing: border-box; margin-bottom: 16px;">
    </div>

    <div style="margin-bottom: 20px;">
      <div style="display: flex; align-items: center; margin-bottom: 8px;">
        <label style="font-weight: bold; color: #333; margin-right: 16px;">
          💬 通知メッセージ:
        </label>
        <div style="display: flex; gap: 8px;">
          <button id="confirm-request-btn" style="padding: 4px 8px; border: 1px solid #667eea; background: #f8f9fa; color: #667eea; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: normal;">
            確認依頼
          </button>
          <button id="approval-btn" style="padding: 4px 8px; border: 1px solid #667eea; background: #f8f9fa; color: #667eea; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: normal;">
            承認依頼
          </button>
          <button id="send-request-btn" style="padding: 4px 8px; border: 1px solid #667eea; background: #f8f9fa; color: #667eea; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: normal;">
            発信依頼
          </button>
        </div>
      </div>
      <textarea id="notification-message" placeholder="通知したい内容を入力してください..." 
        style="width: 100%; height: 100px; padding: 12px; border: 2px solid #e1e5e9; border-radius: 8px; font-size: 14px; resize: vertical; box-sizing: border-box;"></textarea>
    </div>

    <div style="display: flex; gap: 10px; justify-content: flex-end;">
      <button id="cancel-btn" style="padding: 12px 24px; border: 2px solid #ddd; background: white; color: #666; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold;">
        キャンセル
      </button>
      <button id="send-btn" style="padding: 12px 24px; border: none; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold;">
        📤 通知送信
      </button>
    </div>
  `;
  
  // 現在のユーザーリストを保持
  modalContent.dataset.currentUserLists = JSON.stringify(allUserLists);
  modalContent.dataset.currentTab = defaultTab;

  modal.appendChild(modalContent);
  document.body.appendChild(modal);

  // 保存されたユーザー名を読み込み
  chrome.storage.local.get(['notificationSender'], function(result) {
    if (result.notificationSender) {
      document.getElementById('notification-sender').value = result.notificationSender;
    } else {
      // 初回利用時は通知者名フィールドにフォーカスを当てる
      setTimeout(() => {
        document.getElementById('notification-sender').focus();
      }, 100);
    }
  });

  // イベントリスナーを設定
  document.getElementById('close-modal').addEventListener('click', closeModal);
  document.getElementById('cancel-btn').addEventListener('click', closeModal);
  document.getElementById('send-btn').addEventListener('click', sendNotification);
  document.getElementById('refresh-userlist-btn').addEventListener('click', refreshUserList);
  
  // 通知者名の変更時に保存
  document.getElementById('notification-sender').addEventListener('input', function() {
    const senderName = this.value;
    chrome.storage.local.set({'notificationSender': senderName});
  });
  
  // ボタンのイベントリスナーを設定
  document.getElementById('confirm-request-btn').addEventListener('click', () => {
    document.getElementById('notification-message').value = 'コメントを残しているので確認お願いします。';
  });
  document.getElementById('approval-btn').addEventListener('click', () => {
    document.getElementById('notification-message').value = '承認依頼だしてます。';
  });
  document.getElementById('send-request-btn').addEventListener('click', () => {
    document.getElementById('notification-message').value = '発信をお願いします。';
  });

  // タブ切り替えのイベントリスナー
  const tabButtons = document.querySelectorAll('.tab-button');
  tabButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      const tabName = e.target.dataset.tab;
      // modalContentを正しく取得（モーダル内の白い背景のdiv）
      const modal = document.getElementById('ff-notification-modal');
      const modalContent = modal.querySelector('div[style*="background: white"]');
      
      if (!modalContent || !modalContent.dataset.currentUserLists) {
        console.error('モーダルコンテンツまたはユーザーリストが見つかりません');
        return;
      }
      
      const allUserLists = JSON.parse(modalContent.dataset.currentUserLists);
      console.log('タブ切り替え:', tabName, 'ユーザー数:', allUserLists[tabName]?.length || 0);
      
      // すべてのタブボタンのスタイルをリセット
      tabButtons.forEach(btn => {
        btn.style.background = 'transparent';
        btn.style.borderBottom = 'none';
        btn.style.marginBottom = '0';
        btn.style.fontWeight = 'normal';
        btn.style.color = '#666';
      });
      
      // アクティブなタブのスタイルを設定
      e.target.style.background = '#f8f9fa';
      e.target.style.borderBottom = '2px solid #667eea';
      e.target.style.marginBottom = '-2px';
      e.target.style.fontWeight = 'bold';
      e.target.style.color = '#667eea';
      
      // タブコンテンツを更新
      const tabContent = document.getElementById('tab-content');
      tabContent.innerHTML = generateUserListHTML(allUserLists[tabName] || []);
      
      // 現在のタブを記録
      modalContent.dataset.currentTab = tabName;
    });
  });

  // モーダル外クリックで閉じる
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });
}

// ユーザーリストのHTMLを生成
function generateUserListHTML(users) {
  if (!users || users.length === 0) {
    return `
      <div style="text-align: center; color: #999; padding: 20px;">
        📋 ユーザーが登録されていません
      </div>
    `;
  }

  let html = '';

  users.forEach((user) => {
    html += `
      <label style="display: flex; align-items: center; padding: 8px 0; cursor: pointer; border-bottom: 1px solid #f0f0f0;">
        <input type="checkbox" class="user-checkbox" data-user='${JSON.stringify(user)}' style="margin-right: 12px; transform: scale(1.1);">
        <div>
          <div style="font-weight: bold; color: #333; font-size: 14px;">${escapeHtml(user.name)}</div>
        </div>
      </label>
    `;
  });


  return html;
}

// 通知を送信（APIトークン不要）
function sendNotification() {
  console.log('📤 通知送信を開始します');
  
  const message = document.getElementById('notification-message').value.trim();
  const senderName = document.getElementById('notification-sender').value.trim();
  const selectedCheckboxes = document.querySelectorAll('.user-checkbox:checked');

  // バリデーション
  if (!message) {
    alert('❌ メッセージを入力してください');
    return;
  }

  if (!senderName) {
    alert('❌ 通知者名を入力してください');
    return;
  }

  if (selectedCheckboxes.length === 0) {
    alert('❌ 通知対象者を選択してください');
    return;
  }

  // 選択されたユーザーを取得
  const selectedUsers = Array.from(selectedCheckboxes).map(cb => 
    JSON.parse(cb.getAttribute('data-user'))
  );

  console.log('📋 選択されたユーザー:', selectedUsers);

  // 送信ボタンを無効化
  const sendBtn = document.getElementById('send-btn');
  const originalText = sendBtn.innerHTML;
  sendBtn.innerHTML = '📡 送信中...';
  sendBtn.disabled = true;

  // メッセージURLを再取得
  const messageData = getMessageIdAndGenerateUrl();
  
  // 背景に送信依頼
  const payload = {
    action: 'sendNotification',
    message: message,
    senderName: senderName,
    selectedUsers: selectedUsers,
    pageUrl: window.location.href,
    pageTitle: document.title,
    messageUrl: messageData ? messageData.messageUrl : null
  };

  chrome.runtime.sendMessage(payload, (res) => {
    sendBtn.innerHTML = originalText;
    sendBtn.disabled = false;

    if (chrome.runtime.lastError || !res || !res.ok) {
      console.error('❌ 通知送信失敗:', chrome.runtime.lastError || (res && res.error));
      alert('❌ 通知送信に失敗しました。再度お試しください。');
      return;
    }

    alert('✅ 通知を送信しました！');
    closeModal();
  });
}

// モーダルを閉じる
function closeModal() {
  const modal = document.getElementById('ff-notification-modal');
  if (modal) {
    modal.remove();
    console.log('🔒 モーダルを閉じました');
  }
}

// HTMLエスケープ
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ユーザーリストを事前取得
function prefetchUserList() {
  console.log('📋 ユーザーリストを事前取得開始');
  chrome.runtime.sendMessage({ action: 'getUserList' }, (res) => {
    if (chrome.runtime.lastError || !res || !res.ok) {
      console.error('❌ ユーザーリスト事前取得失敗:', chrome.runtime.lastError || (res && res.error));
    } else {
      console.log('✅ ユーザーリスト事前取得成功');
    }
  });
}

// キャッシュを強制的にクリアする関数
function clearUserListCache() {
  console.log('🧹 ユーザーリストキャッシュをクリア');
  chrome.runtime.sendMessage({ action: 'clearUserListCache' }, (res) => {
    if (res && res.ok) {
      console.log('✅ キャッシュクリア成功');
    }
  });
}

// リスト更新ボタンの処理
function refreshUserList() {
  console.log('🔄 ユーザーリスト更新開始');
  
  const refreshBtn = document.getElementById('refresh-userlist-btn');
  const originalText = refreshBtn.innerHTML;
  
  // ボタンを更新中状態に
  refreshBtn.innerHTML = '⏳ 更新中...';
  refreshBtn.disabled = true;
  refreshBtn.style.opacity = '0.7';
  
  // キャッシュをクリアして新しいデータを取得
  chrome.runtime.sendMessage({ action: 'clearUserListCache' }, () => {
    chrome.runtime.sendMessage({ action: 'getUserList' }, (res) => {
      // ボタンを元に戻す
      refreshBtn.innerHTML = originalText;
      refreshBtn.disabled = false;
      refreshBtn.style.opacity = '1';
      
      if (chrome.runtime.lastError || !res || !res.ok) {
        console.error('❌ ユーザーリスト更新失敗:', chrome.runtime.lastError || (res && res.error));
        showStatusOverlay('リスト更新に失敗しました');
        setTimeout(hideStatusOverlay, 3000);
        return;
      }
      
      console.log('✅ ユーザーリスト更新成功');
      
      // モーダルのユーザーリストを更新
      updateModalUserList(res.data);
      
      // 成功メッセージを表示
      showStatusOverlay('リストを更新しました');
      setTimeout(hideStatusOverlay, 2000);
    });
  });
}

// モーダル内のユーザーリストを更新する関数
function updateModalUserList(newUserLists) {
  const modal = document.getElementById('ff-notification-modal');
  if (!modal) return;
  
  const modalContent = modal.querySelector('div[style*="background: white"]');
  if (!modalContent) return;
  
  // 新しいユーザーリストデータを保存
  modalContent.dataset.currentUserLists = JSON.stringify(newUserLists);
  
  // 現在のタブを取得
  const currentTab = modalContent.dataset.currentTab || Object.keys(newUserLists)[0];
  
  // タブナビゲーションを更新
  const tabNavigation = document.getElementById('tab-navigation');
  const tabNames = Object.keys(newUserLists);
  
  tabNavigation.innerHTML = tabNames.map(tabName => `
    <button class="tab-button" data-tab="${tabName}" 
      style="padding: 10px 20px; border: none; background: ${tabName === currentTab ? '#f8f9fa' : 'transparent'}; 
      border-bottom: ${tabName === currentTab ? '2px solid #667eea' : 'none'}; 
      margin-bottom: ${tabName === currentTab ? '-2px' : '0'};
      cursor: pointer; font-size: 14px; font-weight: ${tabName === currentTab ? 'bold' : 'normal'}; 
      color: ${tabName === currentTab ? '#667eea' : '#666'}; transition: all 0.2s;">
      ${escapeHtml(tabName)}
    </button>
  `).join('');
  
  // タブコンテンツを更新
  const tabContent = document.getElementById('tab-content');
  tabContent.innerHTML = generateUserListHTML(newUserLists[currentTab] || []);
  
  // 新しいタブボタンにイベントリスナーを再設定
  const newTabButtons = document.querySelectorAll('.tab-button');
  newTabButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      const tabName = e.target.dataset.tab;
      const allUserLists = JSON.parse(modalContent.dataset.currentUserLists);
      
      // すべてのタブボタンのスタイルをリセット
      newTabButtons.forEach(btn => {
        btn.style.background = 'transparent';
        btn.style.borderBottom = 'none';
        btn.style.marginBottom = '0';
        btn.style.fontWeight = 'normal';
        btn.style.color = '#666';
      });
      
      // アクティブなタブのスタイルを設定
      e.target.style.background = '#f8f9fa';
      e.target.style.borderBottom = '2px solid #667eea';
      e.target.style.marginBottom = '-2px';
      e.target.style.fontWeight = 'bold';
      e.target.style.color = '#667eea';
      
      // タブコンテンツを更新
      tabContent.innerHTML = generateUserListHTML(allUserLists[tabName] || []);
      
      // 現在のタブを記録
      modalContent.dataset.currentTab = tabName;
    });
  });
}

// ページの変更を監視
let observer = null;

function startObserving() {
  // 既存のオブザーバーがあれば停止
  if (observer) {
    observer.disconnect();
  }

  // MutationObserverで動的な変更を監視
  observer = new MutationObserver(() => {
    // ボタンがまだ存在しない、またはターゲット要素が存在するがボタンがない場合
    const existingButton = document.getElementById('ff-notification-btn');
    const targetButton = document.querySelector('button[aria-label="チケット詳細その他メニュー"]');
    
    if (targetButton && !existingButton) {
      createNotificationButton();
    }
  });

  // body全体を監視
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// ページ読み込み完了後にボタンを作成
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    createNotificationButton();
    startObserving();
    // ユーザーリストを事前取得（バックグラウンドで）
    prefetchUserList();
  });
} else {
  createNotificationButton();
  startObserving();
  // ユーザーリストを事前取得（バックグラウンドで）
  prefetchUserList();
}

// キーボードショートカットでキャッシュクリア（Ctrl+Shift+C）
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.key === 'C') {
    console.log('🔄 キーボードショートカットでキャッシュクリア');
    clearUserListCache();
    showStatusOverlay('キャッシュをクリアしました');
    setTimeout(hideStatusOverlay, 2000);
  }
});

console.log('🎯 FF関係者通知システム v2.1.0 (Secure) 初期化完了');

} // URLチェックの閉じ括弧