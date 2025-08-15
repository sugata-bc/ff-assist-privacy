// versions_layout.js
// 特定のページでテーブル表示をカード形式に変換する機能

(function() {
  'use strict';

  // URLがversionsページかチェック
  function isVersionsPage() {
      return window.location.pathname.includes('/versions') && 
             window.location.hostname === 'fanfare-shop.com';
  }

  // メイン処理
  function convertTableToCardLayout() {
      const table = document.querySelector('#versions_table');
      if (!table) {
          console.log('❌ テーブルが見つかりません');
          return;
      }

      // 既存のカードレイアウトがあれば削除
      const existingCards = document.querySelector('#card-layout');
      if (existingCards) {
          existingCards.remove();
      }

      // テーブル構造を解析
      function analyzeTableStructure() {
          const rows = Array.from(table.querySelectorAll('tbody tr'));
          const dataRows = [];
          rows.forEach((row, rowIndex) => {
              const cells = Array.from(row.querySelectorAll('td'));
              const rowData = {
                  index: rowIndex,
                  cells: [],
                  processingDate: null,
                  actor: null,
                  actorIp: null,
                  executionView: null,
                  processingData: null,
                  column: null,
                  before: null,
                  after: null
              };
              cells.forEach((cell, cellIndex) => {
                  const className = cell.className;
                  const text = cell.textContent.trim();
                  const rowspan = parseInt(cell.getAttribute('rowspan')) || 1;
                  const isHidden = cell.style.display === 'none';
                  rowData.cells.push({
                      index: cellIndex,
                      text: text,
                      className: className,
                      rowspan: rowspan,
                      isHidden: isHidden
                  });
                  if (className.includes('versions-processing-date') && !isHidden) {
                      rowData.processingDate = text;
                  } else if (className === 'versions-actor' && !isHidden) {
                      rowData.actor = text;
                  } else if (className === 'versions-actor-ip' && !isHidden) {
                      rowData.actorIp = text;
                  } else if (className.includes('versions-execution-view') && !isHidden) {
                      rowData.executionView = text;
                  } else if (className.includes('versions-processing-data') && !isHidden) {
                      rowData.processingData = text;
                  }
              });
              // 「カラム」「変更前」「変更後」を左から順に割り当て
              const nonDataCells = rowData.cells.filter(cell => 
                  !cell.className.includes('versions-processing-date') &&
                  !cell.className.includes('versions-actor') &&
                  !cell.className.includes('versions-actor-ip') &&
                  !cell.className.includes('versions-execution-view') &&
                  !cell.className.includes('versions-processing-data')
              );
              rowData.column = nonDataCells[0]?.text || '';
              rowData.before = nonDataCells[1]?.text || '';
              rowData.after = nonDataCells[2]?.text || '';
              dataRows.push(rowData);
          });
          return dataRows;
      }

      // データをグループ化
      function organizeData(dataRows) {
          const groups = [];
          let currentGroup = null;
          let activeProcessingData = '';
          const processingDataStack = [];
          dataRows.forEach((rowData) => {
              if (rowData.processingDate) {
                  if (currentGroup) {
                      groups.push(currentGroup);
                  }
                  currentGroup = {
                      processingDate: rowData.processingDate,
                      actor: rowData.actor,
                      actorIp: rowData.actorIp,
                      executionView: rowData.executionView,
                      changes: []
                  };
                  processingDataStack.length = 0;
              }
              if (rowData.processingData) {
                  const processingDataCell = rowData.cells.find(cell => 
                      cell.className.includes('versions-processing-data') && !cell.isHidden
                  );
                  if (processingDataCell) {
                      activeProcessingData = rowData.processingData;
                      processingDataStack.push({
                          text: activeProcessingData,
                          remaining: processingDataCell.rowspan
                      });
                  }
              } else if (processingDataStack.length > 0) {
                  activeProcessingData = processingDataStack[processingDataStack.length - 1].text;
              }
              processingDataStack.forEach(item => {
                  if (item.remaining > 0) item.remaining--;
              });
              for (let i = processingDataStack.length - 1; i >= 0; i--) {
                  if (processingDataStack[i].remaining <= 0) {
                      processingDataStack.splice(i, 1);
                  }
              }
              if (rowData.column && currentGroup) {
                  currentGroup.changes.push({
                      processingData: activeProcessingData,
                      column: rowData.column,
                      before: rowData.before,
                      after: rowData.after
                  });
              }
          });
          if (currentGroup) {
              groups.push(currentGroup);
          }
          return groups;
      }

      // 処理データでグループ化
      function groupChangesByProcessingData(changes) {
          const grouped = [];
          let currentGroup = null;
          for (const change of changes) {
              if (!currentGroup || currentGroup.processingData !== change.processingData) {
                  currentGroup = {
                      processingData: change.processingData,
                      changes: [change]
                  };
                  grouped.push(currentGroup);
              } else {
                  currentGroup.changes.push(change);
              }
          }
          return grouped;
      }

      // ここでデータを抽出・グループ化
      const dataRows = analyzeTableStructure();
      const extractedGroups = organizeData(dataRows);

      // 列幅の定義
      const WIDTHS = {
          processingData: 100,
          column: 80,
          before: 120,
          after: 120
      };

      // カード形式レイアウト作成
      const cardContainer = document.createElement('div');
      cardContainer.id = 'card-layout';
      cardContainer.style.cssText = `
          max-width: 100%;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      `;

      extractedGroups.forEach((group) => {
          const card = document.createElement('div');
          card.style.cssText = `
              border: 2px solid #dee2e6;
              margin-bottom: 25px;
              background: white;
              border-radius: 12px;
              overflow: hidden;
          `;

          // ヘッダー部分
          let headerHTML = `
              <div style="
                  display: grid;
                  grid-template-columns: 200px 180px 1fr;
                  gap: 10px;
                  padding: 15px;
                  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                  border-bottom: 2px solid #dee2e6;
                  font-size: 13px;
                  font-weight: bold;
              ">
                  <div style="padding: 10px; background: white; border: 2px solid #e9ecef; border-radius: 6px; text-align: center; white-space: nowrap; min-width: 200px;">
                      ${group.processingDate}
                  </div>
                  <div style="padding: 10px; background: white; border: 2px solid #e9ecef; border-radius: 6px; text-align: center;">
                      ${group.actor || ''}
                  </div>
                  <div style="padding: 10px; background: white; border: 2px solid #e9ecef; border-radius: 6px; text-align: center;">
                      ${group.executionView}
                  </div>
              </div>
          `;

          // 処理データでグループ化
          const processedGroups = groupChangesByProcessingData(group.changes);

          // 変更項目部分（テーブル形式でrowspanを使う、全セルvertical-align: middle;を追加）
          let changesHTML = `<table style="width:100%; border-collapse:separate; border-spacing:0; table-layout:fixed; margin-bottom: 0rem;">
              <colgroup>
                  <col style="width: ${WIDTHS.processingData}px;">
                  <col style="width: ${WIDTHS.column}px;">
                  <col style="width: ${WIDTHS.before}px;">
                  <col style="width: ${WIDTHS.after}px;">
              </colgroup>
              <tbody>
          `;
          processedGroups.forEach((processedGroup) => {
              processedGroup.changes.forEach((change, changeIndex) => {
                  changesHTML += `<tr>`;
                  // 1列目: 処理データ（最初の行のみ表示、rowspanで結合）
                  if (changeIndex === 0) {
                      changesHTML += `
                          <td rowspan="${processedGroup.changes.length}" style="background: #e8f5e8; font-weight:bold; text-align:center; border-right:2px solid #dee2e6; vertical-align: middle; white-space:nowrap;">
                              ${change.processingData || '(処理データなし)'}
                          </td>
                      `;
                  }
                  // 2列目: カラム
                  changesHTML += `
                      <td style="background: #f1f3f4; font-weight:bold; border-right:2px solid #dee2e6; vertical-align: middle; white-space:nowrap;">
                          ${change.column}
                      </td>
                  `;
                  // 3列目: 変更前
                  changesHTML += `
                      <td style="background: #fff3cd; border-right:2px solid #dee2e6; vertical-align: middle;">
                          <div style="font-size:11px; font-weight:bold; color:#856404;">変更前</div>
                          <div>${change.before || '&nbsp;'}</div>
                      </td>
                  `;
                  // 4列目: 変更後
                  changesHTML += `
                      <td style="background: #d1ecf1; vertical-align: middle;">
                          <div style="font-size:11px; font-weight:bold; color:#0c5460;">変更後</div>
                          <div>${change.after || '&nbsp;'}</div>
                      </td>
                  `;
                  changesHTML += `</tr>`;
              });
          });
          changesHTML += '</tbody></table>';

          card.innerHTML = headerHTML + changesHTML;
          cardContainer.appendChild(card);
      });

      // レイアウト置換
      table.style.display = 'none';
      table.parentNode.insertBefore(cardContainer, table);

      console.log(`\n=== 変換完了 ===`);
      console.log(`✅ ${extractedGroups.length}グループを変換`);
  }

  // 初期化処理
  function initialize() {
      if (!isVersionsPage()) {
          return;
      }

      // DOMの読み込みを待ってから実行
      if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => {
              setTimeout(convertTableToCardLayout, 500);
          });
      } else {
          setTimeout(convertTableToCardLayout, 500);
      }
  }

  // ページ初期化
  initialize();

  // SPA対応: URLが変更された場合に再実行
  let currentUrl = window.location.href;
  setInterval(() => {
      if (window.location.href !== currentUrl) {
          currentUrl = window.location.href;
          if (isVersionsPage()) {
              setTimeout(convertTableToCardLayout, 500);
          }
      }
  }, 1000);

})();