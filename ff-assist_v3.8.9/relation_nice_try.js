// relation_app_script.js
console.log("ECFアシスト: relation_app_script.js --- スクリプト開始 ---");

// Updated to a palette of vivid colors
const VIVID_COLORS = [
  '#FF1493', // DeepPink
  '#FF0000', // Red
  '#FFA500', // Orange
  '#FFFF00', // Yellow
  '#00FF00', // Lime
  '#00FFFF', // Aqua
  '#0000FF', // Blue
  '#FF00FF', // Fuchsia
  '#7FFF00', // Chartreuse
  '#ADFF2F', // GreenYellow
  '#FF69B4', // HotPink
  '#1E90FF'  // DodgerBlue
];

function getRandomVividColor() {
  return VIVID_COLORS[Math.floor(Math.random() * VIVID_COLORS.length)];
}

function showFireworksEffect() {
  console.log("ECFアシスト: showFireworksEffect --- 開始 ---");
  const overlayId = 'ecf-fireworks-overlay';
  // Prevent multiple overlays if the button is somehow clicked rapidly
  if (document.getElementById(overlayId)) {
    console.log("ECFアシスト: Fireworks effect already in progress.");
    return;
  }

  const fireworksOverlay = document.createElement('div');
  fireworksOverlay.id = overlayId;
  fireworksOverlay.style.position = 'fixed';
  fireworksOverlay.style.top = '0';
  fireworksOverlay.style.left = '0';
  fireworksOverlay.style.width = '100vw';
  fireworksOverlay.style.height = '100vh';
  fireworksOverlay.style.pointerEvents = 'none'; // Allow clicks to pass through
  fireworksOverlay.style.zIndex = '2147483647'; // Max z-index to be on top
  fireworksOverlay.style.overflow = 'hidden'; // Prevent scrollbars if particles go off-screen
  document.body.appendChild(fireworksOverlay);

  const numBursts = 12 + Math.floor(Math.random() * 9); // 12-20 bursts
  const burstInitiationPeriod = 1500; // ms - Time over which new bursts are initiated
  const maxParticleFlightTime = 1200; // ms - Max time a particle is visible

  function createBurst() {
    const burstX = Math.random() * window.innerWidth * 0.8 + window.innerWidth * 0.1;
    const burstY = Math.random() * window.innerHeight * 0.7 + window.innerHeight * 0.15;
    const particlesPerBurst = 40 + Math.floor(Math.random() * 31); // 40-70 particles

    for (let i = 0; i < particlesPerBurst; i++) {
      const particle = document.createElement('div');
      particle.style.position = 'absolute';
      particle.style.left = burstX + 'px';
      particle.style.top = burstY + 'px';
      const size = (4 + Math.random() * 4) + 'px'; // Particle size: 4px to 8px
      particle.style.width = size;
      particle.style.height = size;
      particle.style.backgroundColor = getRandomVividColor();
      particle.style.borderRadius = '50%';
      particle.style.opacity = '1';

      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 120;
      const particleDuration = 700 + Math.random() * 500;

      const deltaX = Math.cos(angle) * distance;
      const deltaY = Math.sin(angle) * distance;

      particle.style.transition = `transform ${particleDuration}ms cubic-bezier(0.1, 0.7, 0.3, 1), opacity ${particleDuration}ms ease-out`;
      fireworksOverlay.appendChild(particle);
      void particle.offsetWidth;

      requestAnimationFrame(() => {
        particle.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.3)`;
        particle.style.opacity = '0';
      });

      setTimeout(() => {
        particle.remove();
      }, particleDuration);
    }
  }

  for (let i = 0; i < numBursts; i++) {
    setTimeout(createBurst, i * (burstInitiationPeriod / numBursts));
  }

  setTimeout(() => {
    fireworksOverlay.remove();
    console.log("ECFアシスト: Fireworks effect --- 終了 ---");
  }, burstInitiationPeriod + maxParticleFlightTime);
}


function initNiceTryExtension() {
  console.log("ECFアシスト (ナイストライ機能): initNiceTryExtension --- 関数開始 ---");

  const BUTTON_TEXT_TO_FIND = "適用";
  const BUTTON_CLASSES = ['v-btn', 'v-theme--relationTheme', 'bg-primary', 'base-btn'];
  let triggerButtonListenerAttached = false;

  function isNiceTryCheckboxChecked() {
    const TARGET_TEXTS = [
      "ナイストライ",
      "ナイストライ※テンプレ",
      "ナイストライCC様",
      "嬉しいお声【CC様】" // Added new condition
    ];
    const textSpans = document.querySelectorAll('span.text-overflow');

    for (const span of textSpans) {
      if (span.textContent) {
        const currentText = span.textContent.trim();
        if (TARGET_TEXTS.includes(currentText)) {
          const commonAncestor = span.closest('div.d-flex.align-center');
          if (commonAncestor) {
            const checkboxContainer = commonAncestor.querySelector('div.v-input.v-checkbox');
            if (checkboxContainer) {
              const checkbox = checkboxContainer.querySelector('input[type="checkbox"]');
              if (checkbox) {
                console.log(`ECFアシスト: 「${currentText}」チェックボックス発見:`, checkbox, "チェック状態:", checkbox.checked);
                if (checkbox.checked) {
                  return true; // If any of the target checkboxes is checked, return true
                }
              }
            }
          }
        }
      }
    }
    return false; // If none of the target checkboxes are checked
  }

  function attachListenerToButton(buttonElement) {
    if (triggerButtonListenerAttached) {
      return;
    }
    buttonElement.addEventListener('click', () => {
      console.log("ECFアシスト: 「適用」ボタンがクリックされました。");
      if (isNiceTryCheckboxChecked()) {
        showFireworksEffect();
        console.log("ECFアシスト: 条件に合致したため花火エフェクト表示");
      } else {
        console.log("ECFアシスト: 花火エフェクトの表示条件に合致しませんでした。");
      }
    });
    triggerButtonListenerAttached = true;
    console.log("ECFアシスト: 「適用」ボタンにイベントリスナーを設定しました:", buttonElement);
  }

  function findTriggerButton() {
    const candidateButtons = document.querySelectorAll('button.v-btn');
    for (const button of candidateButtons) {
      const hasAllClasses = BUTTON_CLASSES.every(cls => button.classList.contains(cls));
      if (hasAllClasses) {
        const contentSpan = button.querySelector('span.v-btn__content');
        if (contentSpan && contentSpan.textContent && contentSpan.textContent.trim() === BUTTON_TEXT_TO_FIND) {
          console.log("ECFアシスト: 「適用」ボタンを発見:", button);
          return button;
        }
      }
    }
    return null;
  }

  const observer = new MutationObserver((mutationsList, obs) => {
    if (triggerButtonListenerAttached) {
      return;
    }
    const triggerButton = findTriggerButton();
    if (triggerButton) {
      attachListenerToButton(triggerButton);
    }
  });

  function attemptToSetupListener() {
    console.log("ECFアシスト: attemptToSetupListener --- 関数開始 ---");
    if (triggerButtonListenerAttached) {
        console.log("ECFアシスト: attemptToSetupListener --- 既にリスナー設定済みのため終了 ---");
        return;
    }
    const initialTriggerButton = findTriggerButton();
    if (initialTriggerButton) {
      attachListenerToButton(initialTriggerButton);
    }
    if (!triggerButtonListenerAttached) {
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true
      });
      console.log("ECFアシスト: DOM変更の監視を開始します（「適用」ボタン検索のため）。");
    } else {
        console.log("ECFアシスト: attemptToSetupListener --- 初期チェックでリスナー設定完了 ---");
    }
  }

  console.log("ECFアシスト: initNiceTryExtension --- 実行タイミング設定前 ---");
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    console.log("ECFアシスト: document.readyState OK (" + document.readyState + "), attemptToSetupListener を setTimeout で呼び出し");
    setTimeout(attemptToSetupListener, 1000);
  } else {
    console.log("ECFアシスト: document.readyState NG (" + document.readyState + "), DOMContentLoaded リスナーを設定");
    document.addEventListener('DOMContentLoaded', () => {
      console.log("ECFアシスト: DOMContentLoaded イベント発生, attemptToSetupListener を setTimeout で呼び出し");
      setTimeout(attemptToSetupListener, 1000);
    });
  }
  console.log("ECFアシスト: initNiceTryExtension --- 関数終了 ---");
}

console.log("ECFアシスト: relation_app_script.js --- initNiceTryExtension 呼び出し準備 ---");
initNiceTryExtension();
console.log("ECFアシスト: relation_app_script.js --- スクリプト終了 ---");