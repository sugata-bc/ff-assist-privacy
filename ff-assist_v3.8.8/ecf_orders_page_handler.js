(function() {
    'use strict';

    // iframe内のコンテンツが読み込まれるのを監視
    function monitorIframeContent() {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'childList') {
                    // 新しく追加されたiframe要素をチェック
                    mutation.addedNodes.forEach(function(node) {
                        if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'IFRAME') {
                            const src = node.getAttribute('src');
                            if (src && src.includes('/admin/orders/') && src.includes('/edit')) {
                                console.log('Address counter: iframe detected with src:', src);
                                // iframe内のコンテンツが読み込まれるまで待機
                                node.addEventListener('load', function() {
                                    console.log('Address counter: iframe loaded');
                                });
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

        // 既存のiframe要素もチェック
        const existingIframes = document.querySelectorAll('iframe');
        existingIframes.forEach(function(iframe) {
            const src = iframe.getAttribute('src');
            if (src && src.includes('/admin/orders/') && src.includes('/edit')) {
                console.log('Address counter: existing iframe detected with src:', src);
            }
        });
    }

    // 初期化
    function initialize() {
        const currentUrl = window.location.href;
        if (currentUrl.includes('/admin/cs/customers/') && currentUrl.includes('/orders')) {
            console.log('Address counter: parent page initialized');
            monitorIframeContent();
        }
    }

    // DOM読み込み完了後に実行
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }

})();