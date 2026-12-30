// =========================================================================
// 第七模式：模擬訓練（Mock Training）
// 從模式 1~6 隨機抽 1 題最高規格考題：無提示、無多餘教學內容、可含中性混淆環境資訊
// 隱藏權重機制：每題預設權數 1，答對降低為當前 50%，抽題機率 = 該題權數 / 當前總權數
// =========================================================================
(function () {
  'use strict';

  const STORAGE_KEY = 'cpp_mock_training_v1';

  // 模式 1~6 最高規格獨立題目池（共 40 題，每題預設權數 = 1）
  const QUESTION_POOL = [
    // 模式 1：Ch6 數字陣列與矩陣
    { qid: 'arr:matmul_code',  mode: 'arr', spec: { id: 'matmul_code' } },
    { qid: 'arr:matmul_calc',  mode: 'arr', spec: { id: 'matmul_calc' } },
    { qid: 'arr:bsearch_code', mode: 'arr', spec: { id: 'bsearch_code' } },
    { qid: 'arr:bsearch_trace',mode: 'arr', spec: { id: 'bsearch_trace' } },
    { qid: 'arr:adj_matrix',   mode: 'arr', spec: { id: 'adj_matrix' } },
    { qid: 'arr:pass_addr',    mode: 'arr', spec: { id: 'pass_addr' } },
    { qid: 'arr:diag_row',     mode: 'arr', spec: { id: 'diag_row' } },

    // 模式 2：Ch7 字元與字串
    { qid: 'str:strcat_trace', mode: 'str', spec: { id: 'strcat_trace' } },
    { qid: 'str:caesar',       mode: 'str', spec: { id: 'caesar' } },
    { qid: 'str:palindrome',   mode: 'str', spec: { id: 'palindrome' } },
    { qid: 'str:mod11',        mode: 'str', spec: { id: 'mod11' } },
    { qid: 'str:bsearch_str',  mode: 'str', spec: { id: 'bsearch_str' } },
    { qid: 'str:distinct_sort',mode: 'str', spec: { id: 'distinct_sort' } },
    { qid: 'str:cpp_ss',       mode: 'str', spec: { id: 'cpp_ss' } },
    { qid: 'str:rev_fgets',    mode: 'str', spec: { id: 'rev_fgets' } },

    // 模式 3：Ch8（上）指標追蹤與參數傳遞
    { qid: 'ptr:ptr_table',    mode: 'ptr', spec: { id: 'ptr_table' } },
    { qid: 'ptr:three_call',   mode: 'ptr', spec: { id: 'three_call' } },
    { qid: 'ptr:ptr_arith_ex', mode: 'ptr', spec: { id: 'ptr_arith_expr' } },
    { qid: 'ptr:ptr_arith_ad', mode: 'ptr', spec: { id: 'ptr_arith_addr' } },
    { qid: 'ptr:arr_ptr_match',mode: 'ptr', spec: { id: 'arr_ptr_match' } },
    { qid: 'ptr:post_inc',     mode: 'ptr', spec: { id: 'post_inc' } },

    // 模式 4：Ch8（下）動態記憶體與雙重指標
    { qid: 'dyn:dyn_str',      mode: 'dyn', spec: { id: 'dyn_str' } },
    { qid: 'dyn:ptr_sort',     mode: 'dyn', spec: { id: 'ptr_sort' } },
    { qid: 'dyn:2d_match',     mode: 'dyn', spec: { id: '2d_match' } },
    { qid: 'dyn:change_pp',    mode: 'dyn', spec: { id: 'change_pp' } },
    { qid: 'dyn:dyn_2d_alloc', mode: 'dyn', spec: { id: 'dyn_2d_alloc' } },
    { qid: 'dyn:dyn_2d_free',  mode: 'dyn', spec: { id: 'dyn_2d_free' } },
    { qid: 'dyn:2d_deref',     mode: 'dyn', spec: { id: '2d_deref' } },

    // 模式 5：Ch9 結構與自我參考
    { qid: 'stc:struct_ops',   mode: 'stc', spec: { id: 'struct_ops' } },
    { qid: 'stc:struct_pass',  mode: 'stc', spec: { id: 'struct_pass' } },
    { qid: 'stc:struct_malloc',mode: 'stc', spec: { id: 'struct_malloc' } },
    { qid: 'stc:ll_walk',      mode: 'stc', spec: { id: 'll_walk' } },
    { qid: 'stc:date_cmp',     mode: 'stc', spec: { id: 'date_cmp' } },
    { qid: 'stc:ll_trace',     mode: 'stc', spec: { id: 'll_trace' } },
    { qid: 'stc:product_arr',  mode: 'stc', spec: { id: 'product_arr' } },

    // 模式 6：期末上機實戰與遞迴
    { qid: 'lab:lab_pow',      mode: 'lab', spec: { id: 'lab_pow' } },
    { qid: 'lab:lab_gcd',      mode: 'lab', spec: { id: 'lab_gcd' } },
    { qid: 'lab:lab_bsearch',  mode: 'lab', spec: { id: 'lab_bsearch' } },
    { qid: 'lab:lab_digsum',   mode: 'lab', spec: { id: 'lab_digsum' } },
    { qid: 'lab:lab_words',    mode: 'lab', spec: { id: 'lab_words' } },
    { qid: 'lab:lab_items',    mode: 'lab', spec: { id: 'lab_items' } }
  ];

  // 中性混淆評測環境資訊（絕不洩露解題提示）
  const DECOY_NOTES = {
    arr: [
      '評測環境：GCC 13.2 -O2 -Wall、執行時限 1.0 s、記憶體上限 256 MB、標準輸出緩衝區 4 KB。',
      '編譯環境：Dev-C++ / MinGW64、目標平台 x86_64、輸入測資皆為合法整數、忽略行尾多餘空白。',
      '考場紀錄：自動批改系統 v3.8、測試節點 Judge-04、CPU 時脈 3.4 GHz、系統編碼 UTF-8。'
    ],
    str: [
      '編譯環境：ISO C11 / C++17、終端字元集 UTF-8、單一測資檔大小上限 1 MB、逾時限制 2.0 s。',
      '考場紀錄：評測容器 Linux x86_64、標準輸入緩衝 8 KB、忽略系統語系設定。',
      '評測環境：GCC -Wall -Wextra、測試批次 #2026-F2、檔案描述符上限 1024。'
    ],
    ptr: [
      '系統環境：小端序 (Little-Endian) 架構、記憶體頁大小 4 KB、除錯符號已關閉 (-s)。',
      '考場紀錄：測試主機 RAM 16 GB、執行緒限制 1、堆疊上限 8 MB、不啟用 ASLR 輸出干擾。',
      '編譯環境：g++ -std=c++17 -O0、標準警告已開啟、評測腳本版本 v5.1。'
    ],
    dyn: [
      '系統環境：堆積配置器 glibc ptmalloc、記憶體監測門檻 128 MB、頁對齊 4096 Bytes。',
      '考場紀錄：評測節點 Judge-09、容器時區 UTC+8、系統平均負載 0.18、記錄保留 30 天。',
      '編譯環境：GCC 12.2、建置序號 #7741、禁止網路存取、標準錯誤流獨立導向。'
    ],
    stc: [
      '編譯環境：C/C++ 標準對齊模式、資料匯流排寬度 64-bit、評測時限 1.5 s。',
      '考場紀錄：期末上機考場 B302、考卷流水號 #9184、系統字型 Consolas、自動存檔已啟用。',
      '評測環境：g++ -O2、標準 I/O 同步開啟、忽略未引用標頭警告。'
    ],
    lab: [
      '考場紀錄：程式設計實習期末上機測驗、評測系統 OnlineJudge v4.0、單題時限 1.0 s。',
      '編譯環境：MinGW-w64 GCC、記憶體上限 256 MB、測試案例共 10 組隱藏測資。',
      '系統環境：x86_64 測試機、執行緒數 1、標準輸入輸出重新導向至評測管線。'
    ]
  };

  let stats = {
    attempted: 0,
    passed: 0,
    firstTryPass: 0,
    streak: 0,
    bestStreak: 0,
    weights: {} // 隱藏權重表：{ [qid]: number }，預設 1，答對乘 0.5
  };

  let active = false;
  let currentMode = null;
  let currentQid = null;
  let roundNo = 0;
  let roundAttempts = 0;
  let roundFinished = false;
  let startTimeMs = 0;
  let timerHandle = null;

  const el = {};

  function getWeight(qid) {
    const w = stats.weights && typeof stats.weights[qid] === 'number' ? stats.weights[qid] : 1;
    return (Number.isFinite(w) && w > 0) ? w : 1;
  }

  function decayWeightOnPass(qid) {
    if (!qid) return;
    if (!stats.weights || typeof stats.weights !== 'object') stats.weights = {};
    stats.weights[qid] = getWeight(qid) * 0.5;
  }

  // 抽題公式：P(i) = w_i / Σ w_j
  function pickWeightedQuestion(forceMode) {
    const pool = forceMode ? QUESTION_POOL.filter(q => q.mode === forceMode) : QUESTION_POOL;
    const list = pool.length ? pool : QUESTION_POOL;
    let totalWeight = 0;
    for (let i = 0; i < list.length; i++) {
      totalWeight += getWeight(list[i].qid);
    }
    if (!(totalWeight > 0)) return list[Math.floor(Math.random() * list.length)];

    let r = Math.random() * totalWeight;
    for (let i = 0; i < list.length; i++) {
      r -= getWeight(list[i].qid);
      if (r < 0) return list[i];
    }
    return list[list.length - 1];
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        const cleanWeights = {};
        if (p.weights && typeof p.weights === 'object') {
          Object.entries(p.weights).forEach(([k, v]) => {
            const num = Number(v);
            if (Number.isFinite(num) && num > 0) cleanWeights[k] = num;
          });
        }
        stats = {
          attempted: Math.max(0, Number(p.attempted) || 0),
          passed: Math.max(0, Number(p.passed) || 0),
          firstTryPass: Math.max(0, Number(p.firstTryPass) || 0),
          streak: Math.max(0, Number(p.streak) || 0),
          bestStreak: Math.max(0, Number(p.bestStreak) || 0),
          weights: cleanWeights
        };
      }
    } catch (_) {}
  }

  function saveStats() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)); } catch (_) {}
    if (window.CloudAuth && typeof window.CloudAuth.scheduleSync === 'function') {
      window.CloudAuth.scheduleSync();
    }
  }

  function reloadFromStorage() {
    stats = { attempted: 0, passed: 0, firstTryPass: 0, streak: 0, bestStreak: 0, weights: {} };
    loadStats();
    renderDashboard();
  }

  function formatDuration(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function startTimer() {
    stopTimer();
    startTimeMs = Date.now();
    if (el.bannerTimer) el.bannerTimer.textContent = '00:00';
    timerHandle = setInterval(() => {
      if (el.bannerTimer) el.bannerTimer.textContent = formatDuration(Date.now() - startTimeMs);
    }, 500);
  }

  function getDecoyNote(modeId) {
    const arr = DECOY_NOTES[modeId] || [];
    if (!arr.length) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function getModMap() {
    return {
      arr: window.ArrayModule,
      str: window.StringModule,
      ptr: window.PointerModule,
      dyn: window.DynMemModule,
      stc: window.StructModule,
      lab: window.FinalLabModule
    };
  }

  function endActiveModuleMock() {
    if (!currentMode) return;
    const mod = getModMap()[currentMode];
    if (mod && typeof mod.endMockChallenge === 'function') {
      mod.endMockChallenge();
    }
    currentMode = null;
    currentQid = null;
  }

  function renderDashboard() {
    if (!el.statAttempted) return;
    el.statAttempted.textContent = String(stats.attempted);
    el.statPassed.textContent = String(stats.passed);
    const rate = stats.attempted > 0 ? Math.round((stats.firstTryPass / stats.attempted) * 100) : 0;
    el.statFirstRate.textContent = `${rate}%`;
    el.statStreak.textContent = String(stats.streak);
    el.statBestStreak.textContent = String(stats.bestStreak);
  }

  function setBannerResult(type, msg, showNext) {
    if (!el.resultBar) return;
    if (!msg) {
      el.resultBar.className = 'mock-result-bar hidden';
      el.resultText.textContent = '';
      return;
    }
    el.resultBar.className = `mock-result-bar ${type}`;
    el.resultText.textContent = msg;
    if (el.btnNextMock) el.btnNextMock.classList.toggle('hidden', !showNext);
  }

  function handleMockResult(res) {
    if (!active || roundFinished) return;
    roundAttempts += 1;

    if (res && res.passed) {
      roundFinished = true;
      stopTimer();
      stats.attempted += 1;
      stats.passed += 1;
      if (roundAttempts === 1) stats.firstTryPass += 1;
      stats.streak += 1;
      if (stats.streak > stats.bestStreak) stats.bestStreak = stats.streak;
      // 隱藏權重機制：答對後該題權數降為當前 50%
      decayWeightOnPass(currentQid);
      saveStats();
      renderDashboard();
      const elapsed = formatDuration(Date.now() - startTimeMs);
      setBannerResult('success', `✓ 模擬訓練通過！耗時 ${elapsed}（嘗試 ${roundAttempts} 次）`, true);
      if (el.banner && el.banner.scrollIntoView) el.banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else if (res && res.final) {
      roundFinished = true;
      stopTimer();
      stats.attempted += 1;
      stats.streak = 0;
      saveStats();
      renderDashboard();
      const elapsed = formatDuration(Date.now() - startTimeMs);
      setBannerResult('error', `✕ 模擬訓練未通過（耗時 ${elapsed}）。請直接抽下一題繼續訓練。`, true);
    } else {
      setBannerResult('error', `✕ 第 ${roundAttempts} 次送出未通過（無提示模式不揭露錯誤位置，請自行排查或換抽一題）。`, false);
    }
  }

  function startRandomQuestion(forceMode, extraOpts) {
    endActiveModuleMock();

    const picked = pickWeightedQuestion(forceMode || null);
    const modeId = picked.mode;
    const mod = getModMap()[modeId];
    if (!mod || typeof mod.startMockChallenge !== 'function') return;

    active = true;
    currentMode = modeId;
    currentQid = picked.qid;
    roundNo += 1;
    roundAttempts = 0;
    roundFinished = false;

    const appEl = document.querySelector('.app');
    if (appEl) appEl.classList.add('mock-exam-active');
    if (el.banner) el.banner.classList.remove('hidden');
    if (el.bannerRound) el.bannerRound.textContent = `第 ${roundNo} 題`;
    if (el.decoyNote) el.decoyNote.textContent = getDecoyNote(modeId);
    setBannerResult('', '', false);
    startTimer();

    if (typeof window.switchSubject === 'function') {
      window.switchSubject(modeId, { keepMockTab: true });
    }

    mod.startMockChallenge(Object.assign({}, picked.spec, extraOpts || {}, {
      onResult: handleMockResult,
      decoyNote: el.decoyNote ? el.decoyNote.textContent : ''
    }));
  }

  function exitMock(switchToMockDashboard) {
    if (switchToMockDashboard === undefined) switchToMockDashboard = true;
    stopTimer();
    endActiveModuleMock();
    active = false;
    roundFinished = false;
    const appEl = document.querySelector('.app');
    if (appEl) appEl.classList.remove('mock-exam-active');
    if (el.banner) el.banner.classList.add('hidden');
    setBannerResult('', '', false);
    renderDashboard();
    if (switchToMockDashboard && typeof window.switchSubject === 'function') {
      window.switchSubject('mock');
    }
  }

  function init() {
    el.banner = document.getElementById('mock-exam-banner');
    el.bannerRound = document.getElementById('mock-round-badge');
    el.bannerTimer = document.getElementById('mock-timer-text');
    el.decoyNote = document.getElementById('mock-decoy-note');
    el.resultBar = document.getElementById('mock-result-bar');
    el.resultText = document.getElementById('mock-result-text');
    el.btnNextMock = document.getElementById('btn-mock-next-q');
    el.btnRerollMock = document.getElementById('btn-mock-reroll');
    el.btnExitMock = document.getElementById('btn-mock-exit');

    el.btnStart = document.getElementById('btn-mock-start');
    el.btnResetStats = document.getElementById('btn-mock-reset-stats');
    el.statAttempted = document.getElementById('mock-stat-attempted');
    el.statPassed = document.getElementById('mock-stat-passed');
    el.statFirstRate = document.getElementById('mock-stat-first-rate');
    el.statStreak = document.getElementById('mock-stat-streak');
    el.statBestStreak = document.getElementById('mock-stat-best-streak');

    loadStats();
    renderDashboard();

    if (el.btnStart) el.btnStart.addEventListener('click', () => startRandomQuestion());
    if (el.btnNextMock) el.btnNextMock.addEventListener('click', () => startRandomQuestion());
    if (el.btnRerollMock) el.btnRerollMock.addEventListener('click', () => startRandomQuestion());
    if (el.btnExitMock) el.btnExitMock.addEventListener('click', () => exitMock(true));
    if (el.btnResetStats) {
      el.btnResetStats.addEventListener('click', () => {
        if (!confirm('確定要重置模擬訓練戰績統計嗎？')) return;
        stats = { attempted: 0, passed: 0, firstTryPass: 0, streak: 0, bestStreak: 0, weights: {} };
        saveStats();
        renderDashboard();
      });
    }
  }

  window.MockTraining = {
    init,
    startRandomQuestion,
    exitMock,
    isActive: () => active,
    render: renderDashboard,
    reloadFromStorage
  };
})();
