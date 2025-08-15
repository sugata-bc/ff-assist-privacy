// content_script.js

// [C1] 取得したいデータのセレクタ定義
const CUSTOMER_DATA_SELECTORS = {
  customerId: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(1) > td',
  name: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(5) > td',
  phone: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(9) > td',
  email: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(11) > td'
};

// 発送キャンセルリスト用のセレクタ定義
const CANCEL_LIST_SELECTORS = {
  name: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(5) > td'
};

// 配送止めFAXリスト用のセレクタ定義
const FAX_LIST_SELECTORS = {
  name: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(5) > td',
  address: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(8) > td',
  phone: '#header-view > div > div:nth-child(1) > div > div.panel-body > table > tbody > tr:nth-child(9) > td'
};

// 共通で使用するテーブルのヘッダー行から「受注番号」の列インデックスを取得する関数
function findOrderNumberColumnIndex() {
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

// 共通で使用する受注番号取得ロジック
function getOrderNumberFromTable() {
  let orderNumber = '';
  const orderNumberColumnIndex = findOrderNumberColumnIndex();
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
  return orderNumber;
}


// 顧客情報を取得してクリップボードにコピーする関数 (返品リスト用)
async function copyCustomerInfoToClipboard() {
  function getDataFromElement(selector) {
    const element = document.querySelector(selector);
    return element ? element.innerText.trim() : '';
  }

  const currentUrl = window.location.href;
  const customerId = getDataFromElement(CUSTOMER_DATA_SELECTORS.customerId);
  const name = getDataFromElement(CUSTOMER_DATA_SELECTORS.name);
  const phone = getDataFromElement(CUSTOMER_DATA_SELECTORS.phone);
  let email = getDataFromElement(CUSTOMER_DATA_SELECTORS.email);
  const orderNumber = getOrderNumberFromTable(); // 動的に受注番号を取得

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

// 発送キャンセルリスト用の情報をコピーする関数
async function copyCancelListInfoToClipboard() {
  function getDataFromElement(selector) {
    const element = document.querySelector(selector);
    return element ? element.innerText.trim() : '';
  }

  const name = getDataFromElement(CANCEL_LIST_SELECTORS.name);
  const orderNumberForCancelList = getOrderNumberFromTable(); // 動的に受注番号を取得

  const textToCopy = `${orderNumberForCancelList}\t${name}`;

  try {
    await navigator.clipboard.writeText(textToCopy);
    alert(
      '発送キャンセルリスト用情報をTSV形式でクリップボードにコピーしました。\n\n' +
      'コピーされたデータ:\n' +
      `受注番号: ${orderNumberForCancelList}\n` +
      `お名前: ${name}\n\n` +
      '(上記データがタブ区切りでクリップボードにコピーされています。スプレッドシートに直接貼り付けられます。)'
    );
  } catch (err) {
    console.error('クリップボードへのコピーに失敗しました:', err);
    alert('クリップボードへのコピーに失敗しました。\nエラー: ' + err.message);
  }
}

// 配送止めFAXリスト用の情報をコピーする関数
async function copyFaxListInfoToClipboard() {
  function getDataFromElement(selector) {
    const element = document.querySelector(selector);
    return element ? element.innerText.trim() : '';
  }

  const name = getDataFromElement(FAX_LIST_SELECTORS.name);
  const address = getDataFromElement(FAX_LIST_SELECTORS.address);
  const phone = getDataFromElement(FAX_LIST_SELECTORS.phone);
  const orderNumber = getOrderNumberFromTable(); // 動的に受注番号を取得

  const textToCopy = `${name}\t${address}\t${phone}\t${orderNumber}`;

  try {
    await navigator.clipboard.writeText(textToCopy);
    alert(
      '配送止めFAXリスト用情報をTSV形式でクリップボードにコピーしました。\n\n' +
      'コピーされたデータ:\n' +
      `お名前: ${name}\n` +
      `住所: ${address}\n` +
      `電話番号: ${phone}\n` +
      `受注番号: ${orderNumber}\n\n` +
      '(上記データがタブ区切りでクリップボードにコピーされています。スプレッドシートに直接貼り付けられます。)'
    );
  } catch (err) {
    console.error('クリップボードへのコピーに失敗しました:', err);
    alert('クリップボードへのコピーに失敗しました。\nエラー: ' + err.message);
  }
}


// 「コピー」ボタンを指定箇所に追加する関数
function addCopyButtonToPage() {
  const targetParentSelector = '#heading-view > div';
  const h1ElementSelector = `${targetParentSelector} h1.display-1`;
  const h1Element = document.querySelector(h1ElementSelector);

  if (!h1Element) {
    console.info('ボタンの追加対象となるH1要素が見つかりません。セレクタ:', h1ElementSelector);
    return;
  }

  const buttonWrapperId = 'customCopyButtonsWrapper';
  let buttonWrapper = document.getElementById(buttonWrapperId);
  if (!buttonWrapper) {
      buttonWrapper = document.createElement('div');
      buttonWrapper.id = buttonWrapperId;
      buttonWrapper.style.marginTop = '10px'; // H1要素との間に少しマージン
      // ボタンを横並びにするためのスタイル
      buttonWrapper.style.display = 'flex';
      buttonWrapper.style.flexWrap = 'wrap'; // ボタンが多い場合に折り返す
      buttonWrapper.style.gap = '10px'; // ボタン間のスペース

      // h1要素の後にボタンラッパーを挿入
      if (h1Element.nextSibling) {
          h1Element.parentNode.insertBefore(buttonWrapper, h1Element.nextSibling);
      } else {
          h1Element.parentNode.appendChild(buttonWrapper);
      }
  }


  // 通常の返品リスト用コピーボタン
  const buttonId = 'customCustomerInfoCopyButton';
  if (!document.getElementById(buttonId)) {
    const copyButton = document.createElement('button');
    copyButton.innerText = '返品リスト用コピー';
    copyButton.id = buttonId;
    copyButton.className = 'btn btn-info btn-xs';
    // copyButton.style.marginLeft = '10px'; // 個別のマージンはgapで代替
    // copyButton.style.marginBottom = '5px';

    copyButton.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      await copyCustomerInfoToClipboard();
    });

    buttonWrapper.appendChild(copyButton); // ラッパーに追加
    console.log('「返品リスト用コピー」ボタンをページに追加しました。');
  }

  // 発送キャンセルリスト用コピーボタン
  const cancelButtonId = 'customCancelListCopyButton';
  if (!document.getElementById(cancelButtonId)) {
    const cancelButton = document.createElement('button');
    cancelButton.innerText = '発送キャンセルリスト用コピー';
    cancelButton.id = cancelButtonId;
    cancelButton.className = 'btn btn-warning btn-xs';
    // cancelButton.style.marginLeft = '10px';
    // cancelButton.style.marginBottom = '5px';

    cancelButton.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      await copyCancelListInfoToClipboard();
    });

    buttonWrapper.appendChild(cancelButton); // ラッパーに追加
    console.log('「発送キャンセルリスト用コピー」ボタンをページに追加しました。');
  }

  // 配送止めFAXリスト用コピーボタン
  const faxButtonId = 'customFaxListCopyButton';
  if (!document.getElementById(faxButtonId)) {
    const faxButton = document.createElement('button');
    faxButton.innerText = '配送止めFAXリスト用コピー';
    faxButton.id = faxButtonId;
    faxButton.className = 'btn btn-success btn-xs';
    // faxButton.style.marginLeft = '10px';
    // faxButton.style.marginBottom = '5px';

    faxButton.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      await copyFaxListInfoToClipboard();
    });

    buttonWrapper.appendChild(faxButton); // ラッパーに追加
    console.log('「配送止めFAXリスト用コピー」ボタンをページに追加しました。');
  }
}

// ページの読み込み状態に応じてボタン追加処理を実行
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  addCopyButtonToPage();
} else {
  document.addEventListener('DOMContentLoaded', addCopyButtonToPage);
}