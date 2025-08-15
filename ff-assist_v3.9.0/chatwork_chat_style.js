// chatwork_script.js - チャットワークメッセージ装飾機能（ネストリスト対応版・URL保護版）

// メッセージ装飾のスタイルを定義
const MESSAGE_STYLES = {
  h1: {
    fontSize: '1.7em',
    fontWeight: 'bold',
    marginTop: '8px',
  },
  h2: {
    fontSize: '1.5em',
    fontWeight: 'bold',
    marginTop: '4px',
    marginBottom: '2px'
  },
  h3: {
    fontSize: '1.3em',
    fontWeight: 'bold',
    marginTop: '3px',
    marginBottom: '1px'
  }
};

// メッセージ装飾用のCSSクラスを動的に追加
function addMessageStyles() {
  const styleId = 'chatwork-message-decorator-styles-v10';
  
  // 既にスタイルが追加されている場合は削除して再追加
  const existingStyle = document.getElementById(styleId);
  if (existingStyle) {
    existingStyle.remove();
  }

  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .cw-message-h1 {
      font-size: 1.7em !important;
      font-weight: bold !important;
      margin: 0 !important;
      padding: 0 !important;
      display: inline !important;
      line-height: 1.5 !important;
    }
    
    .cw-message-h2 {
      font-size: 1.5em !important;
      font-weight: bold !important;
      margin: 0 0 5px 0 !important;
      padding: 0 !important;
      display: inline-block !important;
      line-height: 1.5 !important;
      width: 100% !important;
    }
    
    .cw-message-h3 {
      font-size: 1.3em !important;
      font-weight: bold !important;
      margin: 0 0 3px 0 !important;
      padding: 0 !important;
      display: inline-block !important;
      line-height: 1.5 !important;
      width: 100% !important;
    }

    /* リスト項目のスタイル */
    .cw-list-item {
      display: inline !important;
      margin: 0 !important;
      padding: 0 !important;
      line-height: 1.5 !important;
    }

    .cw-list-item::before {
      content: "• " !important;
      font-weight: bold !important;
    }

    /* ネストしたリスト項目のスタイル（レベル1） */
    .cw-nested-list-item-1 {
      display: inline !important;
      margin: 0 !important;
      padding: 0 !important;
      line-height: 1.5 !important;
    }

    .cw-nested-list-item-1::before {
      content: "    ◦ " !important;
      font-weight: bold !important;
    }

    /* ネストしたリスト項目のスタイル（レベル2） */
    .cw-nested-list-item-2 {
      display: inline !important;
      margin: 0 !important;
      padding: 0 !important;
      line-height: 1.5 !important;
    }

    .cw-nested-list-item-2::before {
      content: "        ▪ " !important;
      font-weight: bold !important;
    }

    /* ネストしたリスト項目のスタイル（レベル3以上） */
    .cw-nested-list-item-3 {
      display: inline !important;
      margin: 0 !important;
      padding: 0 !important;
      line-height: 1.5 !important;
    }

    .cw-nested-list-item-3::before {
      content: "            ‣ " !important;
      font-weight: bold !important;
    }

    /* ボールドテキストのスタイル */
    .cw-bold-text {
      font-weight: bold !important;
      margin: 0 !important;
      padding: 0 !important;
      display: inline !important;
    }

    /* 数字付きリストのスタイル */
    .cw-numbered-list-item {
      display: inline !important;
      margin: 0 !important;
      padding: 0 !important;
      line-height: 1.5 !important;
    }

    /* ネストした数字付きリストのスタイル */
    .cw-nested-numbered-list-item-1 {
      display: inline !important;
      margin: 0 !important;
      padding: 0 !important;
      line-height: 1.5 !important;
    }

    .cw-nested-numbered-list-item-2 {
      display: inline !important;
      margin: 0 !important;
      padding: 0 !important;
      line-height: 1.5 !important;
    }

    .cw-nested-numbered-list-item-3 {
      display: inline !important;
      margin: 0 !important;
      padding: 0 !important;
      line-height: 1.5 !important;
    }

    /* コピーボタンのスタイル */
    .cw-copy-button {
      position: absolute !important;
      top: 30px !important;
      right: 5px !important;
      background: #007acc !important;
      color: white !important;
      border: none !important;
      border-radius: 4px !important;
      padding: 4px 8px !important;
      font-size: 11px !important;
      cursor: pointer !important;
      opacity: 0.7 !important;
      transition: opacity 0.2s !important;
      z-index: 1000 !important;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    }

    .cw-copy-button:hover {
      opacity: 1 !important;
      background: #005a9e !important;
    }

    .cw-copy-button:active {
      background: #004080 !important;
    }

    /* メッセージコンテナの相対位置設定 */
    .cw-message-container {
      position: relative !important;
    }

    /* コピー成功時のフィードバック */
    .cw-copy-success {
      background: #28a745 !important;
    }
  `;
  
  document.head.appendChild(style);
}

// 元のマークダウンテキストを抽出する関数
function extractOriginalMarkdown(messageElement) {
  // 装飾前の元のテキストを取得
  const originalText = messageElement.getAttribute('data-original-markdown');
  if (originalText) {
    return originalText;
  }
  
  // 装飾されたHTMLから元のマークダウンを復元
  let text = messageElement.textContent || messageElement.innerText;
  return text;
}

// コピーボタンを作成する関数
function createCopyButton(messageElement, originalMarkdown) {
  const copyButton = document.createElement('button');
  copyButton.className = 'cw-copy-button';
  copyButton.textContent = 'コピー';
  copyButton.title = 'マークダウン形式でコピー';
  
  copyButton.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await navigator.clipboard.writeText(originalMarkdown);
      
      // 成功フィードバック
      const originalText = copyButton.textContent;
      copyButton.textContent = '✓';
      copyButton.classList.add('cw-copy-success');
      
      setTimeout(() => {
        copyButton.textContent = originalText;
        copyButton.classList.remove('cw-copy-success');
      }, 1500);
      
    } catch (err) {
      console.error('コピーに失敗しました:', err);
      
      // フォールバック: テキストエリアを使用
      const textArea = document.createElement('textarea');
      textArea.value = originalMarkdown;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      // 成功フィードバック
      const originalText = copyButton.textContent;
      copyButton.textContent = '✓';
      copyButton.classList.add('cw-copy-success');
      
      setTimeout(() => {
        copyButton.textContent = originalText;
        copyButton.classList.remove('cw-copy-success');
      }, 1500);
    }
  });
  
  return copyButton;
}

// HTMLエンティティをエスケープする関数
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// HTMLエンティティをアンエスケープする関数
function unescapeHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

// インデントレベルを計算する関数
function getIndentLevel(line) {
  const match = line.match(/^(\s*)/);
  if (!match) return 0;
  
  const spaces = match[1];
  // 4スペースまたは1タブを1レベルとして計算
  const spaceCount = spaces.replace(/\t/g, '    ').length;
  return Math.floor(spaceCount / 4);
}

// URLが含まれているかチェックする関数
function containsUrl(text) {
  const urlPattern = /https?:\/\/[^\s]+/i;
  return urlPattern.test(text);
}

// HTMLからテキスト部分のみを抽出して装飾処理を行う関数
function decorateTextNodes(element) {
  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: function(node) {
        // リンク要素内のテキストノードは除外
        if (node.parentElement && node.parentElement.tagName === 'A') {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  const textNodes = [];
  let node;
  while (node = walker.nextNode()) {
    textNodes.push(node);
  }

  textNodes.forEach(textNode => {
    const text = textNode.textContent;
    if (!text.trim()) return;

    const lines = text.split('\n');
    let hasChanges = false;
    let processedLines = [];

    lines.forEach(line => {
      const trimmedLine = line.trim();
      let processedLine = line;
      
      // URLが含まれる行は装飾しない
      if (containsUrl(line)) {
        processedLines.push(processedLine);
        return;
      }
      
      // H1パターン（# で始まる）
      if (trimmedLine.match(/^# .+$/)) {
        const headerText = trimmedLine.substring(2).trim();
        processedLine = line.replace(trimmedLine, `<span class="cw-message-h1">${escapeHtml(headerText)}</span>`);
        hasChanges = true;
      }
      // H2パターン（## で始まる）
      else if (trimmedLine.match(/^## .+$/)) {
        const headerText = trimmedLine.substring(3).trim();
        processedLine = line.replace(trimmedLine, `<span class="cw-message-h2">${escapeHtml(headerText)}</span>`);
        hasChanges = true;
      }
      // H3パターン（### で始まる）
      else if (trimmedLine.match(/^### .+$/)) {
        const headerText = trimmedLine.substring(4).trim();
        processedLine = line.replace(trimmedLine, `<span class="cw-message-h3">${escapeHtml(headerText)}</span>`);
        hasChanges = true;
      }
      // 数字付きリスト項目パターン（1. で始まる）
      else if (trimmedLine.match(/^\d+\. .+$/)) {
        const indentLevel = getIndentLevel(line);
        let listClass = 'cw-numbered-list-item';
        
        if (indentLevel > 0) {
          const level = Math.min(indentLevel, 3);
          listClass = `cw-nested-numbered-list-item-${level}`;
        }
        
        processedLine = line.replace(trimmedLine, `<span class="${listClass}">${escapeHtml(trimmedLine)}</span>`);
        hasChanges = true;
      }
      // リスト項目パターン（- または * で始まる）
      else if (trimmedLine.match(/^[-*] .+$/)) {
        const listContent = trimmedLine.substring(2).trim();
        const indentLevel = getIndentLevel(line);
        let listClass = 'cw-list-item';
        
        if (indentLevel > 0) {
          const level = Math.min(indentLevel, 3);
          listClass = `cw-nested-list-item-${level}`;
        }
        
        processedLine = line.replace(trimmedLine, `<span class="${listClass}">${escapeHtml(listContent)}</span>`);
        hasChanges = true;
      }
      
      processedLines.push(processedLine);
    });

    if (hasChanges) {
      let processedText = processedLines.join('\n');
      
      // ボールドテキストパターン（**text**）を処理
      const boldPattern = /\*\*([^*\n]+)\*\*/g;
      processedText = processedText.replace(boldPattern, (match, boldText) => {
        if (!containsUrl(boldText)) {
          return `<span class="cw-bold-text">${escapeHtml(boldText)}</span>`;
        }
        return match;
      });

      // 新しいHTMLでテキストノードを置換
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = processedText;
      
      const fragment = document.createDocumentFragment();
      while (tempDiv.firstChild) {
        fragment.appendChild(tempDiv.firstChild);
      }
      
      textNode.parentNode.replaceChild(fragment, textNode);
    }
  });
}

// より確実なマークダウン装飾関数
function decorateMessageMarkdown(messageElement) {
  if (!messageElement) return;

  // 処理済みかチェック
  if (messageElement.hasAttribute('data-markdown-decorated-v10')) {
    return;
  }

  const textContent = messageElement.textContent || messageElement.innerText;
  if (!textContent) {
    messageElement.setAttribute('data-markdown-decorated-v10', 'true');
    return;
  }

  // 元のマークダウンテキストを保存
  if (!messageElement.hasAttribute('data-original-markdown')) {
    messageElement.setAttribute('data-original-markdown', textContent);
  }

  // マークダウンパターンが含まれているかチェック
  const hasMarkdown = /^(#{1,3} .+|\s*[-*] .+|\s*\d+\. .+|\*\*.+\*\*)$/m.test(textContent);
  
  if (!hasMarkdown) {
    messageElement.setAttribute('data-markdown-decorated-v10', 'true');
    return;
  }

  // リンクを避けてテキストノードのみを装飾
  decorateTextNodes(messageElement);
  
  // メッセージコンテナに相対位置を設定
  const messageContainer = messageElement.closest('[class*="message"]') || messageElement.parentElement;
  if (messageContainer) {
    messageContainer.classList.add('cw-message-container');
    
    // 既存のコピーボタンがない場合のみ追加
    if (!messageContainer.querySelector('.cw-copy-button')) {
      const copyButton = createCopyButton(messageElement, textContent);
      messageContainer.appendChild(copyButton);
    }
  }
  
  // 処理済みマークを付ける
  messageElement.setAttribute('data-markdown-decorated-v10', 'true');
}

// チャットワークのメッセージ要素を監視して装飾を適用
function observeAndDecorateMessages() {
  // 既存のメッセージを装飾
  const messageElements = document.querySelectorAll('pre[class*="sc-"]');
  messageElements.forEach(element => {
    decorateMessageMarkdown(element);
  });

  // 新しいメッセージの追加を監視
  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          // 新しく追加されたメッセージ要素を装飾
          const newMessages = node.querySelectorAll ? node.querySelectorAll('pre[class*="sc-"]') : [];
          newMessages.forEach(element => {
            decorateMessageMarkdown(element);
          });

          // 追加されたノード自体がメッセージ要素の場合
          if (node.matches && node.matches('pre[class*="sc-"]')) {
            decorateMessageMarkdown(node);
          }
        }
      });

      // 既存要素の内容変更も監視
      if (mutation.type === 'childList' || mutation.type === 'characterData') {
        const targetElement = mutation.target;
        if (targetElement.nodeType === Node.ELEMENT_NODE) {
          const messageElement = targetElement.closest('pre[class*="sc-"]');
          if (messageElement && !messageElement.hasAttribute('data-markdown-decorated-v10')) {
            decorateMessageMarkdown(messageElement);
          }
        }
      }
    });
  });

  // チャットエリア全体を監視
  const chatArea = document.body;
  if (chatArea) {
    observer.observe(chatArea, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }
}

// ページ読み込み完了後に初期化
function initializeChatworkDecorator() {
  // スタイルを追加
  addMessageStyles();
  
  // 初期メッセージを装飾
  observeAndDecorateMessages();
  
  console.log('チャットワークメッセージ装飾機能が初期化されました（ネストリスト対応版・URL保護版 v10.0）');
}

// DOMContentLoadedイベントで初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeChatworkDecorator);
} else {
  initializeChatworkDecorator();
}

// ページ遷移後の再初期化（SPAの場合）
let currentUrl = location.href;
const urlObserver = new MutationObserver(() => {
  if (location.href !== currentUrl) {
    currentUrl = location.href;
    setTimeout(initializeChatworkDecorator, 1000); // 少し遅延させて確実に初期化
  }
});

urlObserver.observe(document, {
  subtree: true,
  childList: true
});

// 定期的な再装飾（フォールバック）
setInterval(() => {
  const unprocessedMessages = document.querySelectorAll('pre[class*="sc-"]:not([data-markdown-decorated-v10])');
  if (unprocessedMessages.length > 0) {
    console.log(`未処理のメッセージを発見: ${unprocessedMessages.length}件`);
    unprocessedMessages.forEach(element => {
      decorateMessageMarkdown(element);
    });
  }
}, 3000); // 3秒ごとにチェック

// 強制的な再装飾機能（デバッグ用）
function forceRedecorateAll() {
  const allMessages = document.querySelectorAll('pre[class*="sc-"]');
  allMessages.forEach(element => {
    element.removeAttribute('data-markdown-decorated-v10');
    element.removeAttribute('data-original-markdown');
    decorateMessageMarkdown(element);
  });
  console.log(`${allMessages.length}件のメッセージを強制的に再装飾しました`);
}

// グローバルに関数を公開（デバッグ用）
window.forceRedecorateAll = forceRedecorateAll;