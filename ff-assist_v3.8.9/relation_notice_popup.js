// リレーションコメント通知 設定画面 v2.1.0 (セキュア版)
console.log('🔧 セキュア版設定画面を初期化中...');

// Execution API 経由で通知するため URL 定数は不要になりました。

// DOM要素
let userListDiv, saveSettingsBtn, statusDiv, addUserBtn;

// ユーザーリスト
let userList = [];

// content.jsからの通知処理要求を受信
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 設定画面: メッセージ受信:', request);
  
  if (request.action === 'processNotificationFromContent') {
    console.log('🔔 content.jsからの通知処理要求を受信:', request.pageInfo);
    
    // ユーザーリストを取得して通知モーダルを表示
    autoLoadUserListForNotification(request.pageInfo);
    sendResponse({success: true});
    return true;
  }
});

// 通知用のユーザーリスト取得
async function autoLoadUserListForNotification(pageInfo) {
  console.log('🔄 通知用ユーザーリスト取得 (background 経由)...', pageInfo);

  chrome.runtime.sendMessage({ action: 'getUserList' }, (response) => {
    if (chrome.runtime.lastError) {
      console.error('❌ runtime error:', chrome.runtime.lastError);
      showStatus('⚠️ 拡張機能内部エラーが発生しました。', 'error');
      return;
    }

    if (!response || !response.ok) {
      console.warn('⚠️ getUserList 失敗:', response && response.error);
      showStatus('⚠️ ユーザーリスト取得に失敗しました。権限を確認してください。', 'error');
      return;
    }

    const users = response.data || [];
    if (users.length === 0) {
      showStatus('📋 ユーザーデータがありません。手動でユーザーを追加してください。', 'error');
      return;
    }

    console.log(`✅ 通知用ユーザーリスト取得成功: ${users.length}人`);
    createNotificationModal(users, pageInfo);
  });
}

// 通知モーダルを作成
function createNotificationModal(userList, pageInfo) {
  // 既存のモーダルがあれば削除
  const existingModal = document.getElementById('notification-modal');
  if (existingModal) {
    existingModal.remove();
  }

  // モーダルを作成
  const modal = document.createElement('div');
  modal.id = 'notification-modal';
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

  modalContent.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h2 style="margin: 0; color: #333; font-size: 24px;">📢 コメント通知</h2>
      <button id="close-notification-modal" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #999;">×</button>
    </div>
    
    <div style="margin-bottom: 20px;">
      <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">
        📄 <strong>対象ページ:</strong> ${escapeHtml(pageInfo.title)}<br>
        🔗 <strong>URL:</strong> ${escapeHtml(pageInfo.url)}
      </p>
    </div>

    <div style="margin-bottom: 20px;">
      <label style="display: block; margin-bottom: 8px; font-weight: bold; color: #333;">
        👥 通知対象者:
      </label>
      <div id="notification-user-list" style="border: 2px solid #e1e5e9; border-radius: 8px; padding: 5px 15px; max-height: 300px; overflow-y: auto;">
        ${generateUserListHTML(userList)}
      </div>
    </div>

    <div style="margin-bottom: 20px;">
      <div style="display: flex; align-items: center; margin-bottom: 8px;">
        <label style="font-weight: bold; color: #333; margin-right: 16px;">
          💬 通知メッセージ:
        </label>
        <div style="display: flex; gap: 8px;">
          <button id="comment-btn" style="padding: 4px 8px; border: 1px solid #667eea; background: #f8f9fa; color: #667eea; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: normal;">
            コメント
          </button>
          <button id="approval-btn" style="padding: 4px 8px; border: 1px solid #667eea; background: #f8f9fa; color: #667eea; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: normal;">
            承認依頼
          </button>
          <button id="confirm-btn" style="padding: 4px 8px; border: 1px solid #667eea; background: #f8f9fa; color: #667eea; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: normal;">
            確認
          </button>
        </div>
      </div>
      <textarea id="notification-message" placeholder="通知したい内容を入力してください..." 
        style="width: 100%; height: 100px; padding: 12px; border: 2px solid #e1e5e9; border-radius: 8px; font-size: 14px; resize: vertical; box-sizing: border-box;"></textarea>
    </div>

    <div style="display: flex; gap: 10px; justify-content: flex-end;">
      <button id="cancel-notification" style="padding: 12px 24px; border: 2px solid #ddd; background: white; color: #666; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold;">
        キャンセル
      </button>
      <button id="send-notification" style="padding: 12px 24px; border: none; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold;">
        📤 通知送信
      </button>
    </div>
  `;

  modal.appendChild(modalContent);
  document.body.appendChild(modal);

  // イベントリスナーを設定
  document.getElementById('close-notification-modal').addEventListener('click', () => modal.remove());
  document.getElementById('cancel-notification').addEventListener('click', () => modal.remove());
  document.getElementById('send-notification').addEventListener('click', () => sendNotificationFromModal(pageInfo));
  
  // ボタンのイベントリスナーを設定
  document.getElementById('comment-btn').addEventListener('click', () => {
    document.getElementById('notification-message').value = 'コメントを残しています。';
  });
  document.getElementById('approval-btn').addEventListener('click', () => {
    document.getElementById('notification-message').value = '承認依頼だしてます。';
  });
  document.getElementById('confirm-btn').addEventListener('click', () => {
    document.getElementById('notification-message').value = '確認お願いします。';
  });


  // モーダル外クリックで閉じる
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });

  console.log('✅ 通知モーダルを表示しました');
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

  users.forEach((user, index) => {
    html += `
      <label style="display: flex; align-items: center; padding: 8px 0; cursor: pointer; border-bottom: 1px solid #f0f0f0;">
        <input type="checkbox" class="notification-user-checkbox" data-user='${JSON.stringify(user)}' style="margin-right: 12px; transform: scale(1.1);">
        <div>
          <div style="font-weight: bold; color: #333; font-size: 14px;">${escapeHtml(user.name)}</div>
        </div>
      </label>
    `;
  });

  return html;
}

// 通知送信処理
function sendNotificationFromModal(pageInfo) {
  const message = document.getElementById('notification-message').value.trim();
  if (!message) {
    alert('メッセージを入力してください。');
    return;
  }

  const selectedCheckboxes = document.querySelectorAll('.notification-user-checkbox:checked');
  if (selectedCheckboxes.length === 0) {
    alert('通知対象者を選択してください。');
    return;
  }

  const selectedUsers = Array.from(selectedCheckboxes).map(checkbox => 
    JSON.parse(checkbox.getAttribute('data-user'))
  );

  console.log('📤 通知送信開始:', { message, selectedUsers, pageInfo });

  // 送信ボタンを無効化
  const sendBtn = document.getElementById('send-notification');
  sendBtn.disabled = true;
  sendBtn.textContent = '📤 送信中...';

  // Background に送信依頼
  chrome.runtime.sendMessage({
    action: 'sendNotification',
    message,
    selectedUsers,
    pageUrl: pageInfo.url,
    pageTitle: pageInfo.title,
    messageUrl: pageInfo.messageUrl
  }, (res) => {
    sendBtn.disabled = false;
    sendBtn.textContent = '📤 通知送信';

    if (chrome.runtime.lastError || !res || !res.ok) {
      console.error('❌ 通知送信失敗:', chrome.runtime.lastError || (res && res.error));
      alert('❌ 通知送信に失敗しました。権限を確認してください。');
      return;
    }

    alert(`✅ 通知を送信しました！\n対象者: ${selectedUsers.length}人`);
    document.getElementById('notification-modal').remove();
  });
}

// 初期化
document.addEventListener('DOMContentLoaded', function() {
  console.log('📱 セキュア版設定画面DOM読み込み完了');
  
  // DOM要素を取得
  userListDiv = document.getElementById('user-list');
  saveSettingsBtn = document.getElementById('save-settings');
  statusDiv = document.getElementById('status-message');
  addUserBtn = document.getElementById('add-user');
  
  console.log('🎯 DOM要素取得結果:', {
    userListDiv: !!userListDiv,
    saveSettingsBtn: !!saveSettingsBtn,
    statusDiv: !!statusDiv,
    addUserBtn: !!addUserBtn
  });
  
  if (!userListDiv || !saveSettingsBtn || !statusDiv || !addUserBtn) {
    console.error('❌ 必要なDOM要素が見つかりません');
    return;
  }
  
  // イベントリスナーを設定
  addUserBtn.addEventListener('click', addUser);
  saveSettingsBtn.addEventListener('click', saveSettings);
  
  // 保存された設定を読み込み
  loadSavedSettings();
  
  // 自動でユーザーリストを取得
  autoLoadUserList();
  
  // 通知要求があるかチェック
  checkForPendingNotification();
  
  showStatus('🔐 セキュア版: APIトークンはGAS側で管理されます', 'info');
});

// 保留中の通知要求をチェック
function checkForPendingNotification() {
  chrome.storage.local.get(['pendingNotification', 'notificationRequested'], function(result) {
    if (result.notificationRequested && result.pendingNotification) {
      console.log('🔔 保留中の通知要求を発見:', result.pendingNotification);
      
      // データをクリア
      chrome.storage.local.remove(['pendingNotification', 'notificationRequested'], function() {
        // 少し待ってから通知モーダルを表示（DOM読み込み完了後）
        setTimeout(() => {
          autoLoadUserListForNotification(result.pendingNotification);
        }, 1000);
      });
    }
  });
}

// 保存された設定を読み込み（削除 - セキュリティ上の理由）
function loadSavedSettings() {
  console.log('📂 セキュリティ上の理由によりローカル保存は使用しません');
  showStatus('🔐 セキュリティ強化: 毎回スプレッドシートから取得します', 'info');
  displayEmptyUserList();
}

// 自動でユーザーリストを取得
function autoLoadUserList() {
  console.log('🔄 ユーザーリスト自動取得 (background 経由)...');

  chrome.runtime.sendMessage({ action: 'getUserList' }, (response) => {
    if (chrome.runtime.lastError) {
      console.error('❌ runtime error:', chrome.runtime.lastError);
      displayEmptyUserList();
      return;
    }

    if (!response || !response.ok) {
      console.warn('⚠️ getUserList 失敗:', response && response.error);
      displayEmptyUserList();
      return;
    }

    userList = response.data || [];
    if (userList.length === 0) {
      displayEmptyUserList();
      return;
    }

    console.log(`✅ ユーザーリスト取得成功: ${userList.length}人`);
    displayUserList();
  });
}

// ユーザーリストをストレージに保存（削除）
// function saveUserListToStorage() {
//   // セキュリティ上の理由により個人情報の永続化を停止
// }

// ユーザーを追加
function addUser() {
  const name = prompt('👤 ユーザー名を入力してください:');
  if (!name || name.trim() === '') {
    return;
  }
  
  const id = prompt('🆔 ChatWork ID（数字のみ）を入力してください:');
  if (!id || id.trim() === '') {
    return;
  }
  
  // IDが数字のみかチェック
  if (!/^\d+$/.test(id.trim())) {
    alert('❌ ChatWork IDは数字のみ入力してください');
    return;
  }
  
  // 重複チェック
  const existingUser = userList.find(user => user.id === id.trim());
  if (existingUser) {
    alert('❌ 同じIDのユーザーが既に登録されています');
    return;
  }
  
  // ユーザーを追加
  const newUser = {
    name: name.trim(),
    id: id.trim()
  };
  
  userList.push(newUser);
  displayUserList();
  
  showStatus(`✅ ${newUser.name} を追加しました`, 'success');
  
  console.log('➕ ユーザー追加:', newUser);
}

// ユーザーを削除
function removeUser(index) {
  if (confirm(`❓ ${userList[index].name} を削除しますか？`)) {
    const removedUser = userList.splice(index, 1)[0];
    displayUserList();
    showStatus(`🗑️ ${removedUser.name} を削除しました`, 'success');
    console.log('🗑️ ユーザー削除:', removedUser);
  }
}

// グローバルスコープに関数を追加（念のため）
window.removeUser = removeUser;

// ユーザーリストを表示
function displayUserList() {
  console.log(`👥 ${userList.length}人のユーザーリストを表示`);
  
  if (!userList || userList.length === 0) {
    displayEmptyUserList();
    return;
  }
  
  // 既存の要素をクリア
  userListDiv.innerHTML = '';
  
  userList.forEach((user, index) => {
    const userItem = document.createElement('div');
    userItem.className = 'user-item';
    userItem.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;';
    
    const userInfo = document.createElement('div');
    userInfo.innerHTML = `
      <div class="user-name">${escapeHtml(user.name)}</div>
    `;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '🗑️';
    deleteBtn.style.cssText = `
      background: #dc3545; 
      color: white; 
      border: none; 
      border-radius: 4px; 
      padding: 4px 8px; 
      cursor: pointer; 
      font-size: 12px;
    `;
    deleteBtn.addEventListener('click', () => removeUser(index));
    
    userItem.appendChild(userInfo);
    userItem.appendChild(deleteBtn);
    userListDiv.appendChild(userItem);
  });
}

// 空のユーザーリストを表示
function displayEmptyUserList() {
  userListDiv.innerHTML = `
    <div style="text-align: center; color: #999; padding: 20px;">
      📋 ユーザーが登録されていません<br>
      <small>「➕ ユーザーを追加」ボタンでユーザーを追加してください</small>
    </div>
  `;
}

// 設定を保存
function saveSettings() {
  console.log('💾 設定を保存中...');
  
  if (!userList || userList.length === 0) {
    showStatus('❌ 通知対象者を追加してください', 'error');
    return;
  }
  
  // 個人情報保護のため、ローカル保存は行わない
  showStatus(`ℹ️ セキュリティ上の理由により、ユーザーリストはローカル保存されません。毎回スプレッドシートから取得します。`, 'info');
}

// ステータスメッセージを表示
function showStatus(message, type = 'info') {
  console.log(`📢 ステータス [${type}]:`, message);
  
  statusDiv.innerHTML = `<div class="status ${type}">${escapeHtml(message)}</div>`;
  
  // 3秒後に自動で消去（エラーメッセージ以外）
  if (type !== 'error') {
    setTimeout(() => {
      statusDiv.innerHTML = '';
    }, 3000);
  }
}

// HTMLエスケープ
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// グローバル関数として定義（HTMLから呼び出し用）
window.removeUser = removeUser;

console.log('🎯 セキュア版設定画面初期化完了'); 