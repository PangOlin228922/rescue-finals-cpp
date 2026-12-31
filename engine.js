// =========================================================================
// 搶救期末考｜程式設計 (C/C++) 共用互動闖關與沙盒核心引擎 (ProgEngine)
// 支援：
//   - 憤怒鳥風格無限關卡選關地圖（每世界 15 關、嚴格依序解鎖、1~3 星）
//   - 輔助漸消機制（Lv 1-2 完整引導 → Lv 3-4 有限提示 → Lv 5-6 模糊提示 → Lv 7-9 嚴格考驗 → Lv 10+ 無提示大師）
//   - 四大教授實戰紙筆＆上機答題元件：
//       1. code-blank    : C/C++ 程式片段部分挖空填空（低關卡含可點擊候選詞庫，高關卡／模擬訓練自動隱藏）
//       2. output-input  : 程式片段執行結果追蹤、記憶體位址輸出、或找錯改錯填答（含逐行 // 筆記）
//       3. multi-choice  : 5～8 選項多選複選題（勾選所有正確／錯誤敘述或合法寫法，全對才過關）
//       4. choice        : 程式觀念／語法陷阱單選題（支援最多 8 個選項 A–H）
//   - 第七模式模擬訓練無縫掛載（正課純紙筆 / 實習上機＋紙筆 / 全範圍盲改）
// =========================================================================
(function () {
  'use strict';

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getLobbyUrl() {
    if (window.location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname)) {
      return '../../搶救期末考大廳/index.html';
    }
    return 'https://pangolin228922.github.io/rescue-finals-hub/';
  }

  // 清除不可見字元（零寬字元、BOM、NBSP、全形空白與非換行控制字元）
  function stripInvisible(str) {
    return String(str == null ? '' : str)
      .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/[\u00A0\u3000]/g, ' ');
  }

  // 移除最外層成對且多餘的小括號，例如 "((a+b))" -> "a+b"
  function stripOuterParens(s) {
    let cur = s;
    while (cur.startsWith('(') && cur.endsWith(')')) {
      let depth = 0;
      let wrapsAll = true;
      for (let i = 0; i < cur.length; i++) {
        if (cur[i] === '(') depth++;
        else if (cur[i] === ')') {
          depth--;
          if (depth === 0 && i < cur.length - 1) {
            wrapsAll = false;
            break;
          }
        }
      }
      if (wrapsAll && depth === 0) cur = cur.slice(1, -1).trim();
      else break;
    }
    return cur;
  }

  // C/C++ 表達式寬鬆正規化（去除不可見字元與多餘空白，保留關鍵字間單一空格）
  function normalizeCode(str) {
    let s = stripInvisible(str).trim();
    s = s.replace(/\s+/g, ' ');
    // 符號周圍空白移除，讓 "a[i] % 2 == 0" 與 "a[i]%2==0" 等價
    s = s.replace(/\s*([+\-*/%=!<>&|^,;:()[\]{}.?])\s*/g, '$1');
    // 修正箭頭與雙符號
    s = s.replace(/-\s+>/g, '->');
    // 還原型態轉換或關鍵字必要空白如 "struct node", "int *", "return 1"
    s = s.replace(/\b(struct|typedef|return|const|unsigned|long|short|signed|int|char|float|double|void|else|case|sizeof)\s*/g, '$1 ');
    // 去掉 "sizeof (" 多餘空白回 "sizeof(" 以及 "return ;" -> "return;"
    s = s.replace(/sizeof\s+\(/g, 'sizeof(');
    s = s.replace(/\s+([);,\[])/g, '$1');
    s = s.replace(/\s+\*/g, '*');
    s = s.replace(/\*+/g, m => m);
    return s.trim();
  }

  // 輸出文字寬鬆切詞（忽略多餘換行、空白、Tab、全形空白與不可見字元，保留對應順序與位置）
  function tokenizeOutput(str) {
    const cleaned = stripInvisible(str)
      .replace(/\\r\\n|\\n|\\r|\\t/g, ' ')
      .replace(/\r\n|\r|\n|\t/g, ' ')
      .trim();
    if (!cleaned) return [];
    return cleaned.split(/\s+/).filter(Boolean);
  }

  // 輸出文字正規化（多個空白／換行／不可見字元統一摺疊為單一空白）
  function normalizeOutput(str) {
    return tokenizeOutput(str).join(' ');
  }

  // 寬鬆 AC 測資比對：只要每個對應位置印出正確內容即判定 AC（多印換行、空白、Tab、不可見字元不影響）
  function compareOutputLoose(actualStr, expectedStr) {
    const actTokens = tokenizeOutput(actualStr);
    const expTokens = tokenizeOutput(expectedStr);
    const tokenEqual = (a, b) => {
      if (a === b || a.toLowerCase() === b.toLowerCase()) return true;
      if (a !== '' && b !== '' && !isNaN(Number(a)) && !isNaN(Number(b))) {
        return Number(a) === Number(b);
      }
      return false;
    };

    if (actTokens.length === expTokens.length && expTokens.length > 0) {
      for (let i = 0; i < expTokens.length; i++) {
        if (!tokenEqual(actTokens[i], expTokens[i])) {
          return {
            ok: false,
            actualCount: actTokens.length,
            expectedCount: expTokens.length,
            mismatchIdx: i,
            expectedToken: expTokens[i],
            actualToken: actTokens[i]
          };
        }
      }
      return { ok: true, actualCount: actTokens.length, expectedCount: expTokens.length, mismatchIdx: -1 };
    }

    // 找出第一個位置不符處回報（供上機測資檢驗器定位）
    const minLen = Math.min(actTokens.length, expTokens.length);
    for (let i = 0; i < minLen; i++) {
      if (!tokenEqual(actTokens[i], expTokens[i])) {
        return {
          ok: false,
          actualCount: actTokens.length,
          expectedCount: expTokens.length,
          mismatchIdx: i,
          expectedToken: expTokens[i],
          actualToken: actTokens[i]
        };
      }
    }
    return {
      ok: false,
      actualCount: actTokens.length,
      expectedCount: expTokens.length,
      mismatchIdx: minLen,
      expectedToken: expTokens[minLen] || '(無多餘輸出)',
      actualToken: actTokens[minLen] || '(缺少輸出)'
    };
  }

  function matchAnswer(userVal, acceptedList, mode) {
    const list = Array.isArray(acceptedList) ? acceptedList : [acceptedList];
    if (mode === 'output') {
      const u = normalizeOutput(userVal);
      if (!u) return false;
      return list.some(acc => {
        if (acc instanceof RegExp) return acc.test(u);
        if (compareOutputLoose(userVal, acc).ok) return true;
        const a = normalizeOutput(acc);
        return u === a || u.toLowerCase() === a.toLowerCase();
      });
    }
    if (mode === 'hex') {
      const u = stripInvisible(userVal).trim().toUpperCase().replace(/^0X/, '');
      return list.some(acc => String(acc).trim().toUpperCase().replace(/^0X/, '') === u);
    }
    if (mode === 'num') {
      const tokens = tokenizeOutput(userVal);
      const u = tokens.length === 1 ? tokens[0] : stripInvisible(userVal).trim();
      return list.some(acc => String(acc).trim() === u || (u !== '' && !isNaN(Number(u)) && Number(u) === Number(acc)));
    }
    // 預設 code 模式：允許忽略多餘空白、不可見字元、非必要尾端分號與多餘外層括號
    const uNorm = normalizeCode(userVal);
    if (!uNorm) return false;
    const uNoSemi = uNorm.replace(/;+$/, '');
    const uUnwrap = stripOuterParens(uNoSemi);
    return list.some(acc => {
      if (acc instanceof RegExp) return acc.test(uNorm) || acc.test(uNoSemi);
      const aNorm = normalizeCode(acc);
      const aNoSemi = aNorm.replace(/;+$/, '');
      const aUnwrap = stripOuterParens(aNoSemi);
      return uNorm === aNorm || uNoSemi === aNoSemi || uUnwrap === aUnwrap;
    });
  }

  function getAssistProfile(level) {
    if (level <= 2) {
      return {
        tierLabel: '新手暖身', tierClass: '',
        assistText: '完整引導', dots: 4, low: false,
        showTokens: true, allowHint: true, allowSolution: true, hintLimit: 99
      };
    }
    if (level <= 4) {
      return {
        tierLabel: '基礎進階', tierClass: '',
        assistText: '有限提示', dots: 3, low: false,
        showTokens: true, allowHint: true, allowSolution: true, hintLimit: 2
      };
    }
    if (level <= 6) {
      return {
        tierLabel: '實戰強化', tierClass: 'tier-hard',
        assistText: '模糊提示', dots: 2, low: true,
        showTokens: false, allowHint: true, allowSolution: true, hintLimit: 1
      };
    }
    if (level <= 9) {
      return {
        tierLabel: '高壓考驗', tierClass: 'tier-hard',
        assistText: '嚴格考驗', dots: 1, low: true,
        showTokens: false, allowHint: false, allowSolution: true, hintLimit: 0
      };
    }
    return {
      tierLabel: '期末無提示大師', tierClass: 'tier-extreme',
      assistText: '無提示大師', dots: 0, low: true,
      showTokens: false, allowHint: false, allowSolution: false, hintLimit: 0
    };
  }

  function renderAssistMeter(profile) {
    let dots = '';
    for (let i = 0; i < 4; i++) {
      const cls = i < profile.dots ? (profile.low ? 'assist-dot on low' : 'assist-dot on') : 'assist-dot';
      dots += `<span class="${cls}"></span>`;
    }
    return `<span>輔助：${escHtml(profile.assistText)}</span><span class="assist-dots">${dots}</span>`;
  }

  function renderStarsText(stars) {
    const n = Math.max(0, Math.min(3, Number(stars) || 0));
    return '★'.repeat(n) + '☆'.repeat(3 - n);
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // 建立模組主體（同時支援自由互動沙盒、無限闖關地圖與模式 7 模擬訓練）
  function createModule(cfg) {
    // cfg: { id, containerId, title, subtitle, storageKey, worldNames, buildSandbox, generateLevel, getMockPuzzle }
    const LEVELS_PER_WORLD = 15;
    let state = { unlocked: 1, stars: {}, streak: 0 };
    let view = 'challenge'; // 'challenge' | 'free'
    let subView = 'map';    // 'map' | 'play'
    let worldPage = 0;
    let activeLevel = 1;
    let currentPuzzle = null;
    let attempts = 0;
    let usedHint = false;
    let usedSolution = false;
    let passedCurrent = false;
    let mockMode = false;
    let mockCallback = null;
    let lastFocusedBlank = null;

    const root = () => document.getElementById(cfg.containerId);

    function loadProgress() {
      try {
        const raw = localStorage.getItem(cfg.storageKey);
        if (raw) {
          const p = JSON.parse(raw);
          state.unlocked = Math.max(1, Number(p.unlocked) || 1);
          state.stars = (p.stars && typeof p.stars === 'object') ? p.stars : {};
          state.streak = Math.max(0, Number(p.streak) || 0);
        }
      } catch (_) {}
    }

    function saveProgress() {
      try { localStorage.setItem(cfg.storageKey, JSON.stringify(state)); } catch (_) {}
      if (window.CloudAuth && typeof window.CloudAuth.scheduleSync === 'function') {
        window.CloudAuth.scheduleSync();
      }
    }

    function reloadFromStorage() {
      state = { unlocked: 1, stars: {}, streak: 0 };
      loadProgress();
      worldPage = Math.floor((state.unlocked - 1) / LEVELS_PER_WORLD);
      renderMap();
      const c = root();
      if (c && subView === 'play' && !mockMode) {
        const sEl = c.querySelector('[data-role="streak"]');
        const uEl = c.querySelector('[data-role="unlocked"]');
        const bEl = c.querySelector('[data-role="best-stars"]');
        if (sEl) sEl.textContent = String(state.streak);
        if (uEl) uEl.textContent = String(state.unlocked);
        if (bEl) bEl.textContent = renderStarsText(state.stars[activeLevel] || 0);
      }
    }

    function getTotalStars() {
      return Object.values(state.stars).reduce((acc, v) => acc + (Number(v) || 0), 0);
    }

    function getWorldName(pageIdx) {
      if (Array.isArray(cfg.worldNames) && cfg.worldNames[pageIdx]) {
        return cfg.worldNames[pageIdx];
      }
      return `世界 ${pageIdx + 1}：無限極限試煉`;
    }

    function renderShell() {
      const container = root();
      if (!container) return;
      container.innerHTML = `
        <div class="card header-card">
          <div class="header-top">
            <div class="title-group">
              <h1>${escHtml(cfg.title)}</h1>
              <p>${escHtml(cfg.subtitle)}</p>
            </div>
            <div class="mode-switcher" role="tablist">
              <button type="button" class="mode-btn challenge-active" data-role="tab-challenge">闖關模式（無限關 ∞）</button>
              <button type="button" class="mode-btn" data-role="tab-free">自由互動沙盒</button>
            </div>
          </div>
        </div>

        <!-- 選關地圖 -->
        <div class="card map-card" data-role="map-panel">
          <div class="map-header">
            <div class="map-world-title">
              <h2 data-role="world-heading"></h2>
              <p>由第 1 關依序過關解鎖，已解鎖關卡可隨時重玩衝 3 星，不可跳關！</p>
            </div>
            <div class="map-summary-bar">
              <span class="star-counter-pill">★ <span data-role="total-stars">0</span></span>
              <button type="button" class="btn primary" data-role="btn-continue">▶ 挑戰第 1 關</button>
              <button type="button" class="btn danger" data-role="btn-reset">重置進度</button>
              <a class="btn lobby-back-btn" href="${getLobbyUrl()}">← 返回大廳</a>
            </div>
          </div>
          <div class="map-toast" data-role="map-toast"></div>
          <div class="map-grid" data-role="map-grid"></div>
          <div class="map-footer">
            <div class="world-pager">
              <button type="button" class="btn" data-role="btn-prev-world">‹ 上一世界</button>
              <span class="world-page-label" data-role="world-page-label"></span>
              <button type="button" class="btn" data-role="btn-next-world">下一世界 ›</button>
            </div>
            <div class="hint-roadmap">
              <span>輔助漸消規則：</span>
              <span class="roadmap-pill">Lv 1–2 完整引導</span>
              <span class="roadmap-pill">Lv 3–4 有限提示</span>
              <span class="roadmap-pill">Lv 5–6 模糊提示</span>
              <span class="roadmap-pill">Lv 7–9 嚴格考驗</span>
              <span class="roadmap-pill">Lv 10+ 無提示大師</span>
            </div>
          </div>
        </div>

        <!-- 闖關遊玩面板 -->
        <div class="card challenge-card hidden" data-role="play-panel">
          <div class="challenge-top">
            <div class="level-badges">
              <button type="button" class="btn" data-role="btn-back-map">☰ 選關地圖</button>
              <span class="level-pill" data-role="level-badge">第 1 關</span>
              <span class="tier-pill" data-role="tier-badge">新手暖身</span>
              <span class="assist-meter" data-role="assist-meter"></span>
            </div>
            <div class="challenge-metrics">
              <span>連勝：<strong data-role="streak">0</strong></span>
              <span>已解鎖：<strong data-role="unlocked">1</strong> 關</span>
              <span>本關最佳：<strong data-role="best-stars">☆☆☆</strong></span>
            </div>
          </div>

          <div class="puzzle-head">
            <h2 class="puzzle-title" data-role="puzzle-title"></h2>
            <p class="puzzle-prompt" data-role="puzzle-prompt"></p>
          </div>

          <div class="puzzle-hint-box hidden" data-role="hint-box"></div>
          <div class="puzzle-solution-box hidden" data-role="solution-box"></div>

          <div class="feedback-banner" data-role="feedback-banner">
            <div data-role="feedback-text"></div>
            <div data-role="feedback-actions" class="controls-group"></div>
          </div>
        </div>

        <!-- 闖關答題工作區 -->
        <div class="card work-card hidden" data-role="work-card">
          <div class="toolbar-row">
            <div style="font-size:13px;font-weight:800;color:var(--text-muted);" data-role="work-caption">請完成下方題目並送出檢查</div>
            <div class="controls-group">
              <button type="button" class="btn primary" data-role="btn-check">✓ 送出答案檢查</button>
              <button type="button" class="btn btn-mod-hint" data-role="btn-hint">💡 提示</button>
              <button type="button" class="btn btn-mod-solution" data-role="btn-solution">檢視解答</button>
              <button type="button" class="btn btn-mod-reroll" data-role="btn-reroll">🎲 換一題</button>
              <button type="button" class="btn danger" data-role="btn-clear-ans">清空重填</button>
              <button type="button" class="btn success btn-mod-next hidden" data-role="btn-next-lv">下一關 →</button>
            </div>
          </div>
          <div data-role="puzzle-body" style="display:flex;flex-direction:column;gap:14px;"></div>
        </div>

        <!-- 自由互動沙盒面板 -->
        <div class="card work-card hidden" data-role="sandbox-panel"></div>
      `;

      const q = sel => container.querySelector(sel);

      q('[data-role="tab-challenge"]').addEventListener('click', () => {
        view = 'challenge';
        syncVisibility();
      });
      q('[data-role="tab-free"]').addEventListener('click', () => {
        view = 'free';
        syncVisibility();
      });
      q('[data-role="btn-continue"]').addEventListener('click', () => startLevel(state.unlocked));
      q('[data-role="btn-reset"]').addEventListener('click', () => {
        if (!confirm(`確定要重置「${cfg.title}」的闖關進度與星星嗎？`)) return;
        state = { unlocked: 1, stars: {}, streak: 0 };
        worldPage = 0;
        saveProgress();
        renderMap();
      });
      q('[data-role="btn-prev-world"]').addEventListener('click', () => {
        if (worldPage > 0) { worldPage--; renderMap(); }
      });
      q('[data-role="btn-next-world"]').addEventListener('click', () => {
        worldPage++;
        renderMap();
      });
      q('[data-role="btn-back-map"]').addEventListener('click', () => {
        subView = 'map';
        renderMap();
        syncVisibility();
      });

      q('[data-role="btn-check"]').addEventListener('click', handleCheck);
      q('[data-role="btn-hint"]').addEventListener('click', handleHint);
      q('[data-role="btn-solution"]').addEventListener('click', handleSolution);
      q('[data-role="btn-reroll"]').addEventListener('click', () => startLevel(activeLevel));
      q('[data-role="btn-clear-ans"]').addEventListener('click', () => renderPuzzleBody());
      q('[data-role="btn-next-lv"]').addEventListener('click', () => startLevel(activeLevel + 1));

      const sbPanel = q('[data-role="sandbox-panel"]');
      if (typeof cfg.buildSandbox === 'function') {
        cfg.buildSandbox(sbPanel);
      }
      if (sbPanel) {
        sbPanel.insertAdjacentHTML('afterbegin', `
          <div class="sandbox-lobby-bar" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:10px;border-bottom:1px solid #eceff4;">
            <span style="font-size:12.5px;font-weight:800;color:var(--text-muted);">自由互動沙盒</span>
            <a class="btn lobby-back-btn" href="${getLobbyUrl()}">← 返回大廳</a>
          </div>
        `);
      }
    }

    function syncVisibility() {
      const c = root();
      if (!c) return;
      const q = sel => c.querySelector(sel);
      const tabCh = q('[data-role="tab-challenge"]');
      const tabFr = q('[data-role="tab-free"]');
      if (tabCh) tabCh.className = view === 'challenge' ? 'mode-btn challenge-active' : 'mode-btn';
      if (tabFr) tabFr.className = view === 'free' ? 'mode-btn active' : 'mode-btn';

      const showMap = view === 'challenge' && subView === 'map' && !mockMode;
      const showPlay = (view === 'challenge' && subView === 'play') || mockMode;
      const showFree = view === 'free' && !mockMode;

      q('[data-role="map-panel"]').classList.toggle('hidden', !showMap);
      q('[data-role="play-panel"]').classList.toggle('hidden', !showPlay);
      q('[data-role="work-card"]').classList.toggle('hidden', !showPlay);
      q('[data-role="sandbox-panel"]').classList.toggle('hidden', !showFree);
    }

    function showMapToast(msg) {
      const el = root()?.querySelector('[data-role="map-toast"]');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('visible');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('visible'), 2400);
    }

    function renderMap() {
      const c = root();
      if (!c) return;
      const q = sel => c.querySelector(sel);
      const startLv = worldPage * LEVELS_PER_WORLD + 1;
      const endLv = startLv + LEVELS_PER_WORLD - 1;

      q('[data-role="world-heading"]').textContent = getWorldName(worldPage);
      q('[data-role="total-stars"]').textContent = String(getTotalStars());
      q('[data-role="btn-continue"]').textContent = `▶ 挑戰第 ${state.unlocked} 關`;
      q('[data-role="world-page-label"]').textContent = `世界 ${worldPage + 1}（第 ${startLv}–${endLv} 關）`;
      q('[data-role="btn-prev-world"]').disabled = worldPage === 0;

      const grid = q('[data-role="map-grid"]');
      grid.innerHTML = '';

      for (let lv = startLv; lv <= endLv; lv++) {
        const isCleared = (Number(state.stars[lv]) || 0) > 0;
        const isCurrent = lv === state.unlocked;
        const isLocked = lv > state.unlocked;
        const stars = Number(state.stars[lv]) || 0;
        const tag = typeof cfg.levelTag === 'function' ? cfg.levelTag(lv) : `Lv ${lv}`;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'level-tile ' + (isLocked ? 'locked' : (isCurrent ? 'current' : 'cleared'));
        btn.innerHTML = `
          <span class="tile-tag">${escHtml(tag)}</span>
          ${isLocked ? '<span class="tile-lock">🔒</span>' : `<span class="tile-number">${lv}</span>`}
          <span class="tile-stars">${[1, 2, 3].map(s => `<span class="${s <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</span>
        `;

        btn.addEventListener('click', () => {
          if (isLocked) {
            btn.classList.remove('shake');
            void btn.offsetWidth;
            btn.classList.add('shake');
            showMapToast(`第 ${lv} 關尚未解鎖！請先通過第 ${state.unlocked} 關。`);
            return;
          }
          startLevel(lv);
        });
        grid.appendChild(btn);
      }
    }

    function setFeedback(type, msg, showNextBtn) {
      const c = root();
      if (!c) return;
      const fb = c.querySelector('[data-role="feedback-banner"]');
      const txt = c.querySelector('[data-role="feedback-text"]');
      const actions = c.querySelector('[data-role="feedback-actions"]');
      const nextBtn = c.querySelector('[data-role="btn-next-lv"]');
      if (!msg) {
        fb.className = 'feedback-banner';
        txt.textContent = '';
        actions.innerHTML = '';
        if (nextBtn) nextBtn.classList.add('hidden');
        return;
      }
      fb.className = `feedback-banner visible ${type}`;
      txt.innerHTML = msg;
      actions.innerHTML = '';
      if (nextBtn) nextBtn.classList.toggle('hidden', !showNextBtn || mockMode);
    }

    function renderPuzzleBody() {
      const c = root();
      if (!c || !currentPuzzle) return;
      const body = c.querySelector('[data-role="puzzle-body"]');
      const caption = c.querySelector('[data-role="work-caption"]');
      body.innerHTML = '';
      lastFocusedBlank = null;

      const p = currentPuzzle;
      const profile = getAssistProfile(activeLevel);
      const showTokens = !mockMode && profile.showTokens && Array.isArray(p.tokens) && p.tokens.length > 0;

      // 唯讀程式碼區塊（附逐行 // 註解筆記，題目本體維持唯讀不可修改）
      function createAnnotatableCodeEl(codeText) {
        const card = document.createElement('div');
        card.className = 'trace-code-card';

        const bar = document.createElement('div');
        bar.className = 'trace-code-bar';
        bar.innerHTML = `
          <div class="trace-code-bar-left">
            <span class="trace-ro-badge">🔒 唯讀程式碼</span>
            <span>可在每行右側寫 <code>//</code> 追蹤註解（僅供筆記，不影響評分）</span>
          </div>
          <button type="button" class="trace-clear-btn">🧹 清空註解</button>
        `;
        card.appendChild(bar);

        const linesWrap = document.createElement('div');
        linesWrap.className = 'trace-code-lines';
        const linesInner = document.createElement('div');
        linesInner.className = 'trace-lines-inner';
        const lines = String(codeText || '').replace(/\r\n/g, '\n').split('\n');
        const inputs = [];

        lines.forEach((lineStr, idx) => {
          const row = document.createElement('div');
          row.className = 'trace-row';
          row.dataset.lineIdx = String(idx);

          const ln = document.createElement('span');
          ln.className = 'trace-ln';
          ln.textContent = String(idx + 1);

          const codeSpan = document.createElement('code');
          codeSpan.className = 'trace-code-text';
          codeSpan.textContent = lineStr === '' ? ' ' : lineStr;

          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.className = 'trace-note-toggle';
          toggleBtn.textContent = '+ //';
          toggleBtn.title = '在此行寫註解';

          const noteWrap = document.createElement('div');
          noteWrap.className = 'trace-note-wrap';
          const slash = document.createElement('span');
          slash.className = 'trace-note-slash';
          slash.textContent = '//';
          const inp = document.createElement('input');
          inp.type = 'text';
          inp.className = 'trace-note-input';
          inp.autocomplete = 'off';
          inp.spellcheck = false;
          inp.placeholder = '寫註解...';
          inp.setAttribute('aria-label', `第 ${idx + 1} 行註解`);

          inp.addEventListener('input', () => {
            row.classList.toggle('has-note', inp.value.trim().length > 0);
          });
          inp.addEventListener('blur', () => {
            if (!inp.value.trim()) row.classList.remove('note-open');
          });
          inp.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              const nextInp = inputs[idx + 1];
              if (nextInp) {
                const nextRow = nextInp.closest('.trace-row');
                if (nextRow) nextRow.classList.add('note-open');
                nextInp.focus();
              } else {
                inp.blur();
              }
            }
          });

          toggleBtn.addEventListener('click', () => {
            row.classList.add('note-open');
            inp.focus();
          });

          noteWrap.appendChild(slash);
          noteWrap.appendChild(inp);
          row.appendChild(ln);
          row.appendChild(codeSpan);
          row.appendChild(toggleBtn);
          row.appendChild(noteWrap);
          linesInner.appendChild(row);
          inputs.push(inp);
        });

        linesWrap.appendChild(linesInner);

        bar.querySelector('.trace-clear-btn').addEventListener('click', () => {
          inputs.forEach(inp => {
            inp.value = '';
            const r = inp.closest('.trace-row');
            if (r) r.classList.remove('has-note', 'note-open');
          });
        });

        card.appendChild(linesWrap);
        return card;
      }

      // 選用視覺化前置區塊（SVG 或陣列/結構示意圖）
      if (p.visualHtml) {
        const vis = document.createElement('div');
        vis.className = 'visual-stage';
        vis.innerHTML = p.visualHtml;
        body.appendChild(vis);
      }

      if (p.type === 'code-blank') {
        caption.textContent = mockMode ? '填入空白處完整程式碼後送出檢查' : '在程式碼空欄填入正確 C/C++ 敘述（空白鍵不影響評分）';
        if (showTokens) {
          const bank = document.createElement('div');
          bank.className = 'token-bank';
          bank.innerHTML = `<span class="token-bank-label">參考詞庫（點擊填入目前游標格）：</span>`;
          shuffleArray(p.tokens).forEach(tok => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'token-chip';
            chip.textContent = tok;
            chip.addEventListener('click', () => {
              const inputs = Array.from(body.querySelectorAll('.code-blank-input'));
              let target = lastFocusedBlank && body.contains(lastFocusedBlank)
                ? lastFocusedBlank
                : inputs.find(inp => !inp.value.trim()) || inputs[0];
              if (target) {
                target.value = tok;
                target.classList.remove('is-ok', 'is-bad');
                const idx = inputs.indexOf(target);
                const nextEmpty = inputs.slice(idx + 1).find(inp => !inp.value.trim());
                lastFocusedBlank = nextEmpty || target;
                target.focus();
              }
            });
            bank.appendChild(chip);
          });
          body.appendChild(bank);
        }

        const shell = document.createElement('div');
        shell.className = 'code-shell';
        let html = escHtml(p.code);
        p.blanks.forEach((b, idx) => {
          const placeholder = mockMode ? `(${idx + 1})` : (b.placeholder || `(${idx + 1})`);
          const widthCh = Math.max(10, Math.min(28, (b.width || 14)));
          const inputHtml = `<input type="text" class="code-blank-input" data-blank-idx="${idx}" autocomplete="off" spellcheck="false" autocapitalize="off" style="width:${widthCh}ch" placeholder="${escHtml(placeholder)}" />`;
          html = html.replace(`__BLANK_${idx}__`, inputHtml);
        });
        shell.innerHTML = `<pre>${html}</pre>`;
        body.appendChild(shell);

        body.querySelectorAll('.code-blank-input').forEach(inp => {
          inp.addEventListener('focus', () => { lastFocusedBlank = inp; });
          inp.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleCheck();
            }
          });
        });
      } else if (p.type === 'table-fill') {
        caption.textContent = mockMode ? '填寫表格中所有空欄後送出檢查' : '依題目逐步計算並填寫表格中的所有空白欄位';
        if (p.code) {
          body.appendChild(createAnnotatableCodeEl(p.code));
        }
        const wrap = document.createElement('div');
        wrap.className = 'table-scroll';
        let html = '<table class="grid-table"><thead><tr>';
        p.headers.forEach(h => { html += `<th>${escHtml(h)}</th>`; });
        html += '</tr></thead><tbody>';
        let cellIdx = 0;
        p.rows.forEach(row => {
          html += '<tr>';
          row.forEach((cell, cIdx) => {
            if (cell && typeof cell === 'object' && cell.blank) {
              const cls = cell.wide ? 'cell-input wide' : 'cell-input';
              const ph = mockMode ? '?' : (cell.placeholder || '?');
              html += `<td><input type="text" class="${cls}" data-cell-idx="${cellIdx}" autocomplete="off" spellcheck="false" placeholder="${escHtml(ph)}" /></td>`;
              cellIdx++;
            } else if (cIdx === 0 && p.firstColHead) {
              html += `<td class="row-head mono">${escHtml(cell)}</td>`;
            } else {
              html += `<td class="mono">${escHtml(cell)}</td>`;
            }
          });
          html += '</tr>';
        });
        html += '</tbody></table>';
        wrap.innerHTML = html;
        body.appendChild(wrap);
      } else if (p.type === 'multi-choice') {
        caption.textContent = mockMode
          ? '複選題：勾選所有符合題意的選項（全對給分，模擬訓練一次定勝負）'
          : '複選題：勾選所有符合題意的選項後送出檢查（多選或漏選皆不算過關）';
        if (p.code) {
          body.appendChild(createAnnotatableCodeEl(p.code));
        }
        const banner = document.createElement('div');
        banner.className = 'multi-banner';
        const badgeText = mockMode
          ? `☑️ 多選複選題（共 ${p.options.length} 個選項・全對給分・一次定勝負）`
          : `☑️ 多選複選題（共 ${p.options.length} 個選項${p.multiBadge ? '・' + p.multiBadge : '・請勾選所有正確選項'}）`;
        banner.textContent = badgeText;
        body.appendChild(banner);

        const list = document.createElement('div');
        list.className = 'choice-list';
        const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        p.options.forEach((opt, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'choice-opt is-multi';
          btn.dataset.optIdx = String(idx);
          btn.innerHTML = `<span class="opt-check" aria-hidden="true">☐</span><span class="opt-letter">${letters[idx] || String(idx + 1)}</span><span>${escHtml(opt)}</span>`;
          btn.addEventListener('click', () => {
            if (passedCurrent && !mockMode) return;
            if (mockMode && btn.disabled) return;
            const nowSel = !btn.classList.contains('is-selected');
            btn.classList.toggle('is-selected', nowSel);
            btn.classList.remove('is-correct', 'is-wrong');
            const chk = btn.querySelector('.opt-check');
            if (chk) chk.textContent = nowSel ? '☑' : '☐';
          });
          list.appendChild(btn);
        });
        body.appendChild(list);
      } else if (p.type === 'choice') {
        caption.textContent = mockMode ? '選擇唯一正確選項（模擬訓練單選題一次定勝負）' : '選擇最正確的選項後送出檢查';
        if (p.code) {
          body.appendChild(createAnnotatableCodeEl(p.code));
        }
        const list = document.createElement('div');
        list.className = 'choice-list';
        const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        p.options.forEach((opt, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'choice-opt';
          btn.dataset.optIdx = String(idx);
          btn.innerHTML = `<span class="opt-letter">${letters[idx] || String(idx + 1)}</span><span>${escHtml(opt)}</span>`;
          btn.addEventListener('click', () => {
            if (passedCurrent && !mockMode) return;
            if (mockMode && btn.disabled) return;
            list.querySelectorAll('.choice-opt').forEach(el => el.classList.remove('is-selected'));
            btn.classList.add('is-selected');
          });
          list.appendChild(btn);
        });
        body.appendChild(list);
      } else if (p.type === 'match') {
        caption.textContent = mockMode ? '為每個項目選擇對應結果後送出檢查' : '請為左側每個 C/C++ 表示式或語法選擇正確的對應意義';
        if (p.code) {
          body.appendChild(createAnnotatableCodeEl(p.code));
        }
        const list = document.createElement('div');
        list.className = 'match-list';
        const optsHtml = `<option value="">-- 請選擇 --</option>` +
          p.choices.map(ch => `<option value="${escHtml(ch)}">${escHtml(ch)}</option>`).join('');
        p.items.forEach((it, idx) => {
          const row = document.createElement('div');
          row.className = 'match-row';
          row.innerHTML = `
            <span class="match-left">${escHtml(it.left)}</span>
            <select class="match-select" data-match-idx="${idx}">${optsHtml}</select>
          `;
          list.appendChild(row);
        });
        body.appendChild(list);
      } else if (p.type === 'output-input') {
        caption.textContent = p.subkind === 'debug'
          ? (mockMode ? '找出程式錯誤並填入正確修正後送出檢查' : '🔍 找錯改錯題：對照行號揪出 Bug 並寫出正確修正（空白鍵不影響程式碼比對）')
          : (mockMode ? '追蹤程式後輸入精確結果並送出檢查' : '追蹤程式執行結果，填入各欄位答案（可在右側寫 // 註解輔助追蹤）');
        if (p.code) {
          body.appendChild(createAnnotatableCodeEl(p.code));
        }
        const wrap = document.createElement('div');
        wrap.className = 'output-box-wrap';
        p.fields.forEach((f, idx) => {
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;flex-direction:column;gap:4px;';
          row.innerHTML = `
            <label style="font-size:13px;font-weight:800;color:#334155;">${escHtml(f.label)}</label>
            <input type="text" class="output-input" data-field-idx="${idx}" autocomplete="off" spellcheck="false" placeholder="${escHtml(mockMode ? '請輸入結果' : (f.placeholder || '請輸入結果'))}" />
          `;
          wrap.appendChild(row);
        });
        body.appendChild(wrap);
        body.querySelectorAll('.output-input').forEach(inp => {
          inp.addEventListener('paste', e => {
            const text = (e.clipboardData || window.clipboardData)?.getData('text');
            if (text && /[\r\n]/.test(text)) {
              e.preventDefault();
              const clean = normalizeOutput(text);
              const start = inp.selectionStart ?? inp.value.length;
              const end = inp.selectionEnd ?? inp.value.length;
              inp.value = inp.value.slice(0, start) + clean + inp.value.slice(end);
            }
          });
          inp.addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); handleCheck(); }
          });
        });
      }
    }

    function startLevel(lv) {
      mockMode = false;
      mockCallback = null;
      activeLevel = lv;
      subView = 'play';
      attempts = 0;
      usedHint = false;
      usedSolution = false;
      passedCurrent = false;
      currentPuzzle = cfg.generateLevel(lv);

      const c = root();
      const q = sel => c.querySelector(sel);
      const profile = getAssistProfile(lv);

      q('[data-role="level-badge"]').textContent = `第 ${lv} 關`;
      const tier = q('[data-role="tier-badge"]');
      tier.textContent = profile.tierLabel;
      tier.className = 'tier-pill ' + profile.tierClass;
      q('[data-role="assist-meter"]').innerHTML = renderAssistMeter(profile);
      q('[data-role="streak"]').textContent = String(state.streak);
      q('[data-role="unlocked"]').textContent = String(state.unlocked);
      q('[data-role="best-stars"]').textContent = renderStarsText(state.stars[lv] || 0);

      q('[data-role="puzzle-title"]').textContent = currentPuzzle.title;
      q('[data-role="puzzle-prompt"]').textContent = currentPuzzle.prompt;
      q('[data-role="hint-box"]').classList.add('hidden');
      q('[data-role="solution-box"]').classList.add('hidden');

      const btnHint = q('[data-role="btn-hint"]');
      const btnSol = q('[data-role="btn-solution"]');
      btnHint.disabled = !profile.allowHint;
      btnHint.title = profile.allowHint ? '顯示解題提示' : '本關卡已進入高階無提示區段';
      btnSol.disabled = !profile.allowSolution;
      btnSol.title = profile.allowSolution ? '檢視標準解答（本關最多 1 星）' : 'Lv 10+ 無提示大師禁止檢視解答';

      setFeedback('', '', false);
      renderPuzzleBody();
      syncVisibility();
    }

    function evaluateCurrent() {
      const c = root();
      const body = c.querySelector('[data-role="puzzle-body"]');
      const p = currentPuzzle;
      let allOk = true;
      let wrongCount = 0;
      let emptyCount = 0;

      if (p.type === 'code-blank') {
        const inputs = Array.from(body.querySelectorAll('.code-blank-input'));
        inputs.forEach((inp, idx) => {
          const b = p.blanks[idx];
          const val = inp.value.trim();
          if (!val) emptyCount++;
          const ok = matchAnswer(val, b.accept, b.mode || 'code');
          if (!ok) { allOk = false; wrongCount++; }
          if (!mockMode) {
            inp.classList.toggle('is-ok', ok);
            inp.classList.toggle('is-bad', !ok);
          }
        });
      } else if (p.type === 'table-fill') {
        const expectedCells = [];
        p.rows.forEach(row => row.forEach(cell => {
          if (cell && typeof cell === 'object' && cell.blank) expectedCells.push(cell);
        }));
        const inputs = Array.from(body.querySelectorAll('.cell-input'));
        inputs.forEach((inp, idx) => {
          const cell = expectedCells[idx];
          const val = inp.value.trim();
          if (!val) emptyCount++;
          const ok = matchAnswer(val, cell.accept, cell.mode || 'output');
          if (!ok) { allOk = false; wrongCount++; }
          if (!mockMode) {
            inp.classList.toggle('is-ok', ok);
            inp.classList.toggle('is-bad', !ok);
          }
        });
      } else if (p.type === 'multi-choice') {
        const btns = Array.from(body.querySelectorAll('.choice-opt'));
        const chosenSet = new Set();
        btns.forEach(btn => {
          if (btn.classList.contains('is-selected')) chosenSet.add(Number(btn.dataset.optIdx));
        });
        if (chosenSet.size === 0) {
          return { allOk: false, noSelection: true, isMulti: true };
        }
        const answerSet = new Set(Array.isArray(p.answers) ? p.answers : []);
        let extraWrong = 0;
        let missedRight = 0;
        chosenSet.forEach(i => { if (!answerSet.has(i)) extraWrong++; });
        answerSet.forEach(i => { if (!chosenSet.has(i)) missedRight++; });
        allOk = extraWrong === 0 && missedRight === 0;
        if (!mockMode) {
          btns.forEach((btn, idx) => {
            btn.classList.remove('is-correct', 'is-wrong');
            if (chosenSet.has(idx)) {
              btn.classList.add(answerSet.has(idx) ? 'is-correct' : 'is-wrong');
            }
          });
        } else {
          btns.forEach(btn => { btn.disabled = true; });
        }
        return { allOk, wrongCount: extraWrong + missedRight, emptyCount: 0, extraWrong, missedRight, isMulti: true };
      } else if (p.type === 'choice') {
        const selected = body.querySelector('.choice-opt.is-selected');
        if (!selected) {
          return { allOk: false, noSelection: true };
        }
        const chosen = Number(selected.dataset.optIdx);
        allOk = chosen === p.answer;
        if (!mockMode) {
          body.querySelectorAll('.choice-opt').forEach((btn, idx) => {
            btn.classList.remove('is-correct', 'is-wrong');
            if (idx === chosen) btn.classList.add(allOk ? 'is-correct' : 'is-wrong');
          });
        } else {
          // 模擬訓練單選題：一次定勝負，鎖定選項
          body.querySelectorAll('.choice-opt').forEach(btn => { btn.disabled = true; });
        }
      } else if (p.type === 'match') {
        const sels = Array.from(body.querySelectorAll('.match-select'));
        sels.forEach((sel, idx) => {
          const val = sel.value;
          if (!val) emptyCount++;
          const ok = val === p.items[idx].answer;
          if (!ok) { allOk = false; wrongCount++; }
          if (!mockMode) {
            sel.classList.toggle('is-ok', ok);
            sel.classList.toggle('is-bad', !ok);
          }
        });
      } else if (p.type === 'output-input') {
        const inputs = Array.from(body.querySelectorAll('.output-input'));
        inputs.forEach((inp, idx) => {
          const f = p.fields[idx];
          const val = inp.value.trim();
          if (!val) emptyCount++;
          const ok = matchAnswer(val, f.accept, f.mode || 'output');
          if (!ok) { allOk = false; wrongCount++; }
          if (!mockMode) {
            inp.classList.toggle('is-ok', ok);
            inp.classList.toggle('is-bad', !ok);
          }
        });
      }

      return { allOk, wrongCount, emptyCount };
    }

    function handleCheck() {
      if (!currentPuzzle) return;
      const res = evaluateCurrent();
      if (res.noSelection) {
        setFeedback('error', res.isMulti ? '請至少勾選一個選項再送出！' : '請先點選一個選項再送出！', false);
        return;
      }

      if (mockMode) {
        const isFinalChoice = (currentPuzzle.type === 'choice' || currentPuzzle.type === 'multi-choice') && !res.allOk;
        if (typeof mockCallback === 'function') {
          mockCallback({ passed: res.allOk, final: isFinalChoice });
        }
        if (res.allOk) {
          setFeedback('success', '✓ 作答正確！', false);
        } else if (isFinalChoice) {
          setFeedback('error', currentPuzzle.type === 'multi-choice'
            ? '✕ 複選答案未完全正確（模擬訓練選擇題一次定勝負）。'
            : '✕ 答案未正確（模擬訓練單選題一次定勝負）。', false);
        } else {
          setFeedback('error', '答案尚未正確（模擬訓練無提示，不揭露錯誤位置，請自行排查）。', false);
        }
        return;
      }

      if (passedCurrent) return;

      attempts++;
      if (res.allOk) {
        passedCurrent = true;
        let earnedStars = 3;
        if (usedSolution) earnedStars = 1;
        else if (usedHint || attempts >= 2) earnedStars = 2;

        const prev = Number(state.stars[activeLevel]) || 0;
        if (earnedStars > prev) state.stars[activeLevel] = earnedStars;
        if (activeLevel >= state.unlocked) state.unlocked = activeLevel + 1;
        state.streak += 1;
        saveProgress();

        const c = root();
        c.querySelector('[data-role="streak"]').textContent = String(state.streak);
        c.querySelector('[data-role="unlocked"]').textContent = String(state.unlocked);
        c.querySelector('[data-role="best-stars"]').textContent = renderStarsText(state.stars[activeLevel]);

        const explainHtml = currentPuzzle.explain ? `<br><span style="font-weight:600;color:#166534;">觀念解析：${escHtml(currentPuzzle.explain)}</span>` : '';
        setFeedback('success', `✓ 過關成功！獲得 ${renderStarsText(earnedStars)}（已解鎖第 ${state.unlocked} 關）${explainHtml}`, true);

        // 過關後自動強制彈出章節考點抽考（須作答完畢才能關閉或進入下一關）
        if (window.StageQuiz && typeof window.StageQuiz.openFor === 'function') {
          const clearedLv = activeLevel;
          const actions = c.querySelector('[data-role="feedback-actions"]');
          const quizBtn = document.createElement('button');
          quizBtn.type = 'button';
          quizBtn.className = 'btn primary';
          quizBtn.textContent = '📝 再做一次過關抽考';
          quizBtn.addEventListener('click', () => {
            window.StageQuiz.openFor(cfg.id, {
              level: clearedLv,
              mandatory: false,
              onNextLevel: () => startLevel(clearedLv + 1),
              onBackMap: () => { subView = 'map'; renderMap(); syncVisibility(); }
            });
          });
          actions.appendChild(quizBtn);

          setTimeout(() => {
            if (!mockMode && subView === 'play' && activeLevel === clearedLv && passedCurrent) {
              window.StageQuiz.openFor(cfg.id, {
                level: clearedLv,
                mandatory: true,
                onNextLevel: () => startLevel(clearedLv + 1),
                onBackMap: () => { subView = 'map'; renderMap(); syncVisibility(); }
              });
            }
          }, 260);
        }
      } else {
        state.streak = 0;
        saveProgress();
        root().querySelector('[data-role="streak"]').textContent = '0';
        let detail = '';
        if (currentPuzzle.type === 'multi-choice') {
          if (res.extraWrong > 0 && res.missedRight > 0) {
            detail = `複選尚未完全正確：您多選了 ${res.extraWrong} 個錯誤選項（紅框），且漏選了 ${res.missedRight} 個正確選項，請重新核對！`;
          } else if (res.extraWrong > 0) {
            detail = `複選尚未完全正確：已勾選的選項中有 ${res.extraWrong} 個錯誤（紅框），請取消勾選後再送出！`;
          } else {
            detail = `目前已勾選的項目皆正確，但還漏選了 ${res.missedRight} 個正確選項，請再仔細檢查其餘選項！`;
          }
        } else if (res.emptyCount > 0) {
          detail = `尚有 ${res.emptyCount} 格未填，共有 ${res.wrongCount} 處需要修正（紅框標示）。`;
        } else if (currentPuzzle.type === 'choice') {
          detail = '選項不正確，請再檢查程式碼與觀念陷阱！';
        } else {
          detail = `共有 ${res.wrongCount} 處不正確（已用紅框標示），請修正後再次送出！`;
        }
        setFeedback('error', `✕ ${detail}`, false);
      }
    }

    function handleHint() {
      if (mockMode || !currentPuzzle) return;
      const profile = getAssistProfile(activeLevel);
      if (!profile.allowHint) return;
      usedHint = true;
      const box = root().querySelector('[data-role="hint-box"]');
      box.textContent = `💡 提示：${currentPuzzle.hint || '請仔細檢查邊界條件、索引與型態！'}`;
      box.classList.remove('hidden');
    }

    function handleSolution() {
      if (mockMode || !currentPuzzle) return;
      const profile = getAssistProfile(activeLevel);
      if (!profile.allowSolution) return;
      usedSolution = true;
      const box = root().querySelector('[data-role="solution-box"]');
      box.innerHTML = `<strong>標準解答：</strong><br>${currentPuzzle.solutionHtml || escHtml(currentPuzzle.explain || '')}`;
      box.classList.remove('hidden');
    }

    function startMockChallenge(spec) {
      mockMode = true;
      mockCallback = spec && spec.onResult ? spec.onResult : null;
      view = 'challenge';
      subView = 'play';
      activeLevel = 15;
      attempts = 0;
      usedHint = false;
      usedSolution = false;
      passedCurrent = false;

      currentPuzzle = typeof cfg.getMockPuzzle === 'function'
        ? cfg.getMockPuzzle(spec)
        : cfg.generateLevel(15);

      const c = root();
      const q = sel => c.querySelector(sel);
      q('[data-role="puzzle-title"]').textContent = currentPuzzle.mockTitle || currentPuzzle.title;
      q('[data-role="puzzle-prompt"]').textContent = currentPuzzle.mockPrompt || currentPuzzle.prompt;
      q('[data-role="hint-box"]').classList.add('hidden');
      q('[data-role="solution-box"]').classList.add('hidden');

      setFeedback('', '', false);
      renderPuzzleBody();
      syncVisibility();
    }

    function endMockChallenge() {
      if (!mockMode) return;
      mockMode = false;
      mockCallback = null;
      subView = 'map';
      renderMap();
      syncVisibility();
    }

    function init() {
      loadProgress();
      worldPage = Math.floor((state.unlocked - 1) / LEVELS_PER_WORLD);
      renderShell();
      renderMap();
      syncVisibility();
    }

    return { init, startMockChallenge, endMockChallenge, startLevel, reloadFromStorage };
  }

  window.ProgEngine = {
    escHtml,
    stripInvisible,
    normalizeCode,
    tokenizeOutput,
    normalizeOutput,
    compareOutputLoose,
    matchAnswer,
    getAssistProfile,
    shuffleArray,
    createModule
  };
})();
