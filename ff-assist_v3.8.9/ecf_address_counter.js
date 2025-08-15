(function() {
    'use strict';

    // 文字数制限の定義
    const ADDRESS_LIMITS = {
        // 既存のorder編集ページ用
        'order_billing_address_attributes_addr01': 12,
        'order_billing_address_attributes_addr02': 16,
        'order_billing_address_attributes_addr03': 16,
        // 顧客編集ページ用（基本情報）
        'customer_billing_address_attributes_addr01': 12,
        'customer_billing_address_attributes_addr02': 16,
        'customer_billing_address_attributes_addr03': 16,
        // 顧客編集ページ用（お届け先住所）
        'customer_shipping_address_attributes_addr01': 12,
        'customer_shipping_address_attributes_addr02': 16,
        'customer_shipping_address_attributes_addr03': 16
    };

    // 全角・半角を考慮した文字数カウント関数
    function countCharacters(text) {
        if (!text) return 0;
        
        let count = 0;
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            // 全角文字の判定（ASCII以外の文字を全角とする）
            if (char.match(/[^\x00-\x7F]/)) {
                count += 1; // 全角文字は1文字
            } else {
                count += 0.5; // 半角文字は0.5文字
            }
        }
        
        // 小数点以下切り上げ
        return Math.ceil(count);
    }

    // メッセージ表示用のスパン要素を作成
    function createMessageSpan(inputElement) {
        const messageSpan = document.createElement('span');
        messageSpan.style.marginLeft = '10px';
        messageSpan.style.fontWeight = 'bold';
        messageSpan.style.fontSize = '12px';
        messageSpan.className = 'address-counter-message';
        
        // input要素の親要素に追加（col-md-10 または form-group）
        const parentDiv = inputElement.parentElement;
        if (parentDiv) {
            parentDiv.appendChild(messageSpan);
        }
        
        return messageSpan;
    }

    // 文字数チェックとメッセージ更新
    function updateCharacterCountMessage(inputElement, messageSpan) {
        const inputId = inputElement.id;
        const currentValue = inputElement.value;
        const charCount = countCharacters(currentValue);
        const limit = ADDRESS_LIMITS[inputId];
        
        if (!limit) return;
        
        if (charCount > limit) {
            const overCount = charCount - limit;
            messageSpan.textContent = `${overCount}文字オーバー`;
            messageSpan.style.color = 'red';
        } else {
            messageSpan.textContent = 'OK';
            messageSpan.style.color = 'green';
        }
    }

    // 対象のinput要素を監視
    function setupAddressMonitoring() {
        console.log('Address counter: setupAddressMonitoring called');
        
        // 対象のinput要素を取得
        const targetInputs = Object.keys(ADDRESS_LIMITS).map(id => {
            const element = document.getElementById(id);
            if (element) {
                console.log('Address counter: Found target element:', id);
            }
            return element;
        }).filter(element => element !== null);

        console.log('Address counter: Target inputs found:', targetInputs.length);

        targetInputs.forEach(inputElement => {
            // 既に監視済みかチェック
            const parentDiv = inputElement.parentElement;
            if (parentDiv && parentDiv.querySelector('.address-counter-message')) {
                console.log('Address counter: Already monitored:', inputElement.id);
                return; // 既に監視済み
            }

            console.log('Address counter: Setting up monitoring for:', inputElement.id);

            // メッセージ表示用のspan要素を作成
            const messageSpan = createMessageSpan(inputElement);
            
            // 初期表示
            updateCharacterCountMessage(inputElement, messageSpan);
            
            // input イベントでリアルタイム更新
            inputElement.addEventListener('input', function() {
                updateCharacterCountMessage(inputElement, messageSpan);
            });
            
            // change イベントでも更新（フォーカス外れた時など）
            inputElement.addEventListener('change', function() {
                updateCharacterCountMessage(inputElement, messageSpan);
            });
        });
    }

    // ページ読み込み完了後に実行
    function initialize() {
        // URLの確認（orders編集ページ、customers編集ページ、customers詳細ページ）
        const currentUrl = window.location.href;
        const orderUrlPattern = /\/admin\/orders\/\d+\/edit/;
        const customerEditUrlPattern = /\/admin\/customers\/\d+\/edit/;
        const customerDetailUrlPattern = /\/admin\/cs\/customers\/\d+/;
        
        console.log('Address counter: Current URL:', currentUrl);
        console.log('Address counter: URL patterns check:', {
            order: orderUrlPattern.test(currentUrl),
            customerEdit: customerEditUrlPattern.test(currentUrl),
            customerDetail: customerDetailUrlPattern.test(currentUrl)
        });
        
        if (!orderUrlPattern.test(currentUrl) && 
            !customerEditUrlPattern.test(currentUrl) && 
            !customerDetailUrlPattern.test(currentUrl)) {
            console.log('Address counter: Not a target page, exiting');
            return; // 対象ページでない場合は何もしない
        }

        console.log('Address counter: Initializing on', currentUrl);

        // DOM読み込み完了を待つ
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', setupAddressMonitoring);
        } else {
            // 少し遅延を入れてから実行（iframe内のコンテンツ読み込み完了を待つ）
            setTimeout(setupAddressMonitoring, 500);
        }
        
        // 動的なコンテンツ変更にも対応（MutationObserver）
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'childList') {
                    // 新しい要素が追加された場合、対象のinput要素がないかチェック
                    const targetIds = Object.keys(ADDRESS_LIMITS);
                    let shouldReinitialize = false;
                    
                    targetIds.forEach(id => {
                        const element = document.getElementById(id);
                        if (element) {
                            // すでに監視されていないかチェック
                            const parentDiv = element.parentElement;
                            if (parentDiv && !parentDiv.querySelector('.address-counter-message')) {
                                console.log('Address counter: New target element detected:', id);
                                shouldReinitialize = true;
                            }
                        }
                    });
                    
                    if (shouldReinitialize) {
                        console.log('Address counter: Reinitializing due to DOM changes');
                        setTimeout(setupAddressMonitoring, 100);
                    }
                }
            });
        });
        
        // document全体の変更を監視（モーダルも含む）
        observer.observe(document, {
            childList: true,
            subtree: true
        });
        
        console.log('Address counter: MutationObserver set up');
    }

    // 初期化実行
    initialize();

})();