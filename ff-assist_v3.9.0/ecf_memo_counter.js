(function() {
    'use strict';

    console.log('Memo counter: Script loaded on', window.location.href);

    // メモフィールドの文字数制限
    const MEMO_LIMIT = 16;

    // 全角・半角を考慮した文字数カウント関数
    // 改行は全角1文字としてカウント
    function countCharacters(text) {
        if (!text) return 0;
        
        let count = 0;
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            if (char === '\n' || char === '\r') {
                count += 1; // 改行は全角1文字として扱う
            } else if (char.match(/[^\x00-\x7F]/)) {
                count += 1; // 全角文字は1文字
            } else {
                count += 0.5; // 半角文字は0.5文字
            }
        }
        
        // 小数点以下切り上げ
        return Math.ceil(count);
    }

    // メッセージ表示用のdiv要素を作成
    function createMessageDiv(textareaElement) {
        const messageDiv = document.createElement('div');
        messageDiv.style.marginTop = '5px';
        messageDiv.style.fontWeight = 'bold';
        messageDiv.style.fontSize = '12px';
        messageDiv.className = 'memo-counter-message';
        
        // textarea要素の親要素に追加
        const parentDiv = textareaElement.parentElement;
        if (parentDiv) {
            parentDiv.appendChild(messageDiv);
        }
        
        return messageDiv;
    }

    // 文字数チェックとメッセージ更新
    function updateCharacterCountMessage(textareaElement, messageDiv) {
        const currentValue = textareaElement.value;
        const charCount = countCharacters(currentValue);
        
        if (charCount > MEMO_LIMIT) {
            const overCount = charCount - MEMO_LIMIT;
            messageDiv.textContent = `${overCount}文字オーバー (現在: ${charCount}文字 / 制限: ${MEMO_LIMIT}文字)`;
            messageDiv.style.color = 'red';
            textareaElement.style.borderColor = 'red';
            textareaElement.style.borderWidth = '2px';
        } else {
            messageDiv.textContent = `OK (${charCount}文字 / ${MEMO_LIMIT}文字)`;
            messageDiv.style.color = 'green';
            textareaElement.style.borderColor = '';
            textareaElement.style.borderWidth = '';
        }
    }

    // メモフィールドのセレクターを定義
    const MEMO_SELECTORS = [
        '#order_memo01',
        '#order_memo02',
        '#subs_order_memo01',
        '#subs_order_memo02'
    ];

    // 対象のtextarea要素を監視
    function setupMemoMonitoring(targetDocument) {
        console.log('Memo counter: setupMemoMonitoring called');
        
        // 対象のtextarea要素を取得
        const targetTextareas = [];
        MEMO_SELECTORS.forEach(selector => {
            const element = targetDocument.querySelector(selector);
            if (element) {
                console.log('Memo counter: Found target element:', selector);
                targetTextareas.push(element);
            }
        });

        console.log('Memo counter: Target textareas found:', targetTextareas.length);

        targetTextareas.forEach(textareaElement => {
            // 既に監視済みかチェック
            const parentDiv = textareaElement.parentElement;
            if (parentDiv && parentDiv.querySelector('.memo-counter-message')) {
                console.log('Memo counter: Already monitored:', textareaElement.id);
                return; // 既に監視済み
            }

            console.log('Memo counter: Setting up monitoring for:', textareaElement.id);

            // メッセージ表示用のdiv要素を作成
            const messageDiv = createMessageDiv(textareaElement);
            
            // 初期表示
            updateCharacterCountMessage(textareaElement, messageDiv);
            
            // input イベントでリアルタイム更新
            textareaElement.addEventListener('input', function() {
                updateCharacterCountMessage(textareaElement, messageDiv);
            });
            
            // change イベントでも更新（フォーカス外れた時など）
            textareaElement.addEventListener('change', function() {
                updateCharacterCountMessage(textareaElement, messageDiv);
            });
        });
    }

    // iframe内のコンテンツを監視
    function monitorIframeContent(iframe) {
        try {
            const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
            if (iframeDoc && iframeDoc.readyState === 'complete') {
                console.log('Memo counter: Processing iframe content');
                setupMemoMonitoring(iframeDoc);
            } else {
                // iframe読み込み完了まで待機
                iframe.addEventListener('load', function() {
                    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                    console.log('Memo counter: iframe loaded, processing content');
                    setupMemoMonitoring(iframeDoc);
                });
            }
        } catch (e) {
            console.log('Memo counter: Cannot access iframe content (cross-origin?):', e);
        }
    }

    // iframe要素を監視
    function checkForIframes() {
        console.log('Memo counter: Checking for iframes...');
        const iframes = document.querySelectorAll('iframe');
        console.log('Memo counter: Found', iframes.length, 'iframes');
        
        iframes.forEach(iframe => {
            const src = iframe.getAttribute('src');
            console.log('Memo counter: Checking iframe with src:', src);
            
            if (src && (
                (src.includes('/admin/orders/') && src.includes('/edit')) ||
                (src.includes('/admin/subs_orders/') && src.includes('/edit'))
            )) {
                console.log('Memo counter: Detected relevant iframe:', src);
                monitorIframeContent(iframe);
            }
        });
        
        // iframeが見つからない場合、少し待って再試行
        if (iframes.length === 0) {
            console.log('Memo counter: No iframes found, retrying in 1 second...');
            setTimeout(checkForIframes, 1000);
        }
    }

    // ページ読み込み完了後に実行
    function initialize() {
        const currentUrl = window.location.href;
        const isInIframe = window !== window.parent;
        
        console.log('Memo counter: Current URL:', currentUrl);
        console.log('Memo counter: Is in iframe:', isInIframe);
        
        // URLパターンの定義
        const patterns = [
            /\/admin\/cs\/customers\/\d+\/orders/,      // ページ1（親ページ）
            /\/admin\/cs\/customers\/\d+\/subs_orders/,  // ページ2（親ページ）
            /\/admin\/orders\/\d+\/edit/,                // ページ3（直接またはiframe内）
            /\/admin\/subs_orders\/\d+\/edit/            // ページ4（直接またはiframe内）
        ];
        
        // 対象ページかチェック
        const isTargetPage = patterns.some(pattern => pattern.test(currentUrl));
        
        if (!isTargetPage) {
            console.log('Memo counter: Not a target page, exiting');
            return;
        }
        
        console.log('Memo counter: Initializing on target page');
        
        // iframe内で実行されている場合（orders/edit, subs_orders/editページがiframe内）
        if (isInIframe && (currentUrl.includes('/admin/orders/') || currentUrl.includes('/admin/subs_orders/'))) {
            console.log('Memo counter: Running inside iframe, setting up monitoring directly');
            
            // iframe内で直接監視を設定
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', function() {
                    setupMemoMonitoring(document);
                });
            } else {
                setTimeout(function() {
                    setupMemoMonitoring(document);
                }, 500);
            }
            
            // 動的なコンテンツ変更にも対応（iframe内）
            const observer = new MutationObserver(function(mutations) {
                let shouldReinitialize = false;
                
                mutations.forEach(function(mutation) {
                    if (mutation.type === 'childList') {
                        // 新しいメモフィールドが追加されたかチェック
                        MEMO_SELECTORS.forEach(selector => {
                            const element = document.querySelector(selector);
                            if (element) {
                                const parentDiv = element.parentElement;
                                if (parentDiv && !parentDiv.querySelector('.memo-counter-message')) {
                                    console.log('Memo counter: New memo field detected in iframe:', selector);
                                    shouldReinitialize = true;
                                }
                            }
                        });
                    }
                });
                
                if (shouldReinitialize) {
                    console.log('Memo counter: Reinitializing in iframe due to DOM changes');
                    setTimeout(function() {
                        setupMemoMonitoring(document);
                    }, 100);
                }
            });
            
            // document全体の変更を監視
            observer.observe(document, {
                childList: true,
                subtree: true
            });
        }
        // 親ページ（customers/orders, customers/subs_orders）の場合
        else if (currentUrl.includes('/admin/cs/customers/')) {
            console.log('Memo counter: Customer page detected, monitoring iframes');
            
            // 既存のiframeをチェック（少し遅延を入れる）
            setTimeout(checkForIframes, 500);
            
            // 新しいiframeの追加を監視
            const observer = new MutationObserver(function(mutations) {
                mutations.forEach(function(mutation) {
                    if (mutation.type === 'childList') {
                        mutation.addedNodes.forEach(function(node) {
                            if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'IFRAME') {
                                const src = node.getAttribute('src');
                                if (src && (
                                    (src.includes('/admin/orders/') && src.includes('/edit')) ||
                                    (src.includes('/admin/subs_orders/') && src.includes('/edit'))
                                )) {
                                    console.log('Memo counter: New iframe detected:', src);
                                    monitorIframeContent(node);
                                }
                            }
                        });
                    }
                });
            });
            
            // body要素の変更を監視
            if (document.body) {
                observer.observe(document.body, {
                    childList: true,
                    subtree: true
                });
            }
        } 
        // 直接アクセスページ（ページ3, 4）の場合
        else if (!isInIframe && (currentUrl.includes('/admin/orders/') || currentUrl.includes('/admin/subs_orders/'))) {
            console.log('Memo counter: Direct edit page detected');
            
            // DOM読み込み完了を待つ
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', function() {
                    setupMemoMonitoring(document);
                });
            } else {
                // 少し遅延を入れてから実行
                setTimeout(function() {
                    setupMemoMonitoring(document);
                }, 500);
            }
            
            // 動的なコンテンツ変更にも対応
            const observer = new MutationObserver(function(mutations) {
                let shouldReinitialize = false;
                
                mutations.forEach(function(mutation) {
                    if (mutation.type === 'childList') {
                        // 新しいメモフィールドが追加されたかチェック
                        MEMO_SELECTORS.forEach(selector => {
                            const element = document.querySelector(selector);
                            if (element) {
                                const parentDiv = element.parentElement;
                                if (parentDiv && !parentDiv.querySelector('.memo-counter-message')) {
                                    console.log('Memo counter: New memo field detected:', selector);
                                    shouldReinitialize = true;
                                }
                            }
                        });
                    }
                });
                
                if (shouldReinitialize) {
                    console.log('Memo counter: Reinitializing due to DOM changes');
                    setTimeout(function() {
                        setupMemoMonitoring(document);
                    }, 100);
                }
            });
            
            // document全体の変更を監視
            observer.observe(document, {
                childList: true,
                subtree: true
            });
        }
    }

    // 初期化実行
    initialize();

})();