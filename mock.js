// =========================================================================
// 第七模式：模擬訓練（Mock Training）
// 支援三種分流：正課純紙筆模擬（Ch6–Ch9）/ 實習課模擬（上機＋精簡紙筆）/ 全範圍模擬
// 題庫全面對齊教授真實考法：執行結果追蹤、找錯改錯、片段挖空填空、5~8 選項多選複選
// 隱藏權重機制：每題預設權數 1，答對降低為當前 50%，抽題機率 = 該題權數 / 當前總權數
// =========================================================================
(function () {
  'use strict';

  const STORAGE_KEY = 'cpp_mock_training_v1';

  // 高規格獨立題目池（48 題，已移除無向圖相鄰矩陣與不合教授風格的手算填表）
  const QUESTION_POOL = [
    // 模式 1：Ch6 數字陣列與二維矩陣（正課純紙筆）
    { qid: 'arr:pass_addr',     mode: 'arr', track: 'paper', spec: { id: 'pass_addr' } },
    { qid: 'arr:max_neg_debug', mode: 'arr', track: 'paper', spec: { id: 'max_neg_debug' } },
    { qid: 'arr:bsearch_code',  mode: 'arr', track: 'paper', spec: { id: 'bsearch_code' } },
    { qid: 'arr:bsearch_multi', mode: 'arr', track: 'paper', spec: { id: 'bsearch_multi' } },
    { qid: 'arr:sales_2d_code', mode: 'arr', track: 'paper', spec: { id: 'sales_2d_code' } },
    { qid: 'arr:twod_multi',    mode: 'arr', track: 'paper', spec: { id: 'twod_multi' } },
    { qid: 'arr:diag_row',      mode: 'arr', track: 'paper', spec: { id: 'diag_row' } },
    { qid: 'arr:matmul_code',   mode: 'arr', track: 'paper', spec: { id: 'matmul_code' } },
    { qid: 'arr:sort_trace',    mode: 'arr', track: 'paper', spec: { id: 'sort_trace' } },

    // 模式 2：Ch7 字元與字串（正課純紙筆）
    { qid: 'str:str_multi',     mode: 'str', track: 'paper', spec: { id: 'str_multi' } },
    { qid: 'str:strcat_trace',  mode: 'str', track: 'paper', spec: { id: 'strcat_trace' } },
    { qid: 'str:mystery_trace', mode: 'str', track: 'paper', spec: { id: 'mystery_trace' } },
    { qid: 'str:str_debug',     mode: 'str', track: 'paper', spec: { id: 'str_debug' } },
    { qid: 'str:caesar',        mode: 'str', track: 'paper', spec: { id: 'caesar' } },
    { qid: 'str:palindrome',    mode: 'str', track: 'paper', spec: { id: 'palindrome' } },
    { qid: 'str:mod11',         mode: 'str', track: 'paper', spec: { id: 'mod11' } },
    { qid: 'str:bsearch_str',   mode: 'str', track: 'paper', spec: { id: 'bsearch_str' } },
    { qid: 'str:distinct_sort', mode: 'str', track: 'paper', spec: { id: 'distinct_sort' } },
    { qid: 'str:cpp_multi',     mode: 'str', track: 'paper', spec: { id: 'cpp_multi' } },
    { qid: 'str:cpp_ss',        mode: 'str', track: 'paper', spec: { id: 'cpp_ss' } },

    // 模式 3：Ch8（上）指標追蹤與參數傳遞（正課純紙筆）
    { qid: 'ptr:mem_diagram',   mode: 'ptr', track: 'paper', spec: { id: 'mem_diagram' } },
    { qid: 'ptr:dual_ptr',      mode: 'ptr', track: 'paper', spec: { id: 'dual_ptr' } },
    { qid: 'ptr:ptr_concepts',  mode: 'ptr', track: 'paper', spec: { id: 'ptr_concepts_multi' } },
    { qid: 'ptr:three_call',    mode: 'ptr', track: 'paper', spec: { id: 'three_call' } },
    { qid: 'ptr:swap_debug',    mode: 'ptr', track: 'paper', spec: { id: 'swap_debug' } },
    { qid: 'ptr:ptr_arith_ad',  mode: 'ptr', track: 'paper', spec: { id: 'ptr_arith_addr' } },
    { qid: 'ptr:ptr_arith_ex',  mode: 'ptr', track: 'paper', spec: { id: 'ptr_arith_expr' } },
    { qid: 'ptr:arr_ptr_multi', mode: 'ptr', track: 'paper', spec: { id: 'arr_ptr_multi' } },
    { qid: 'ptr:post_inc',      mode: 'ptr', track: 'paper', spec: { id: 'post_inc' } },
    { qid: 'ptr:const_multi',   mode: 'ptr', track: 'paper', spec: { id: 'const_multi' } },

    // 模式 4：Ch8（下）動態記憶體與雙重指標（正課純紙筆）
    { qid: 'dyn:dyn_str',       mode: 'dyn', track: 'paper', spec: { id: 'dyn_str' } },
    { qid: 'dyn:dyn_multi',     mode: 'dyn', track: 'paper', spec: { id: 'dyn_concepts_multi' } },
    { qid: 'dyn:ptrarr_sizeof', mode: 'dyn', track: 'paper', spec: { id: 'ptrarr_sizeof' } },
    { qid: 'dyn:ptrarr_multi',  mode: 'dyn', track: 'paper', spec: { id: 'ptrarr_multi' } },
    { qid: 'dyn:ptr_sort',      mode: 'dyn', track: 'paper', spec: { id: 'ptr_sort' } },
    { qid: 'dyn:pp_trace',      mode: 'dyn', track: 'paper', spec: { id: 'pp_trace' } },
    { qid: 'dyn:2d_multi',      mode: 'dyn', track: 'paper', spec: { id: '2d_multi' } },
    { qid: 'dyn:2d_deref',      mode: 'dyn', track: 'paper', spec: { id: '2d_deref' } },
    { qid: 'dyn:change_pp',     mode: 'dyn', track: 'paper', spec: { id: 'change_pp' } },
    { qid: 'dyn:dyn_2d_alloc',  mode: 'dyn', track: 'paper', spec: { id: 'dyn_2d_alloc' } },
    { qid: 'dyn:dyn_2d_free',   mode: 'dyn', track: 'paper', spec: { id: 'dyn_2d_free' } },

    // 模式 5：Ch9 結構與自我參考（正課純紙筆）
    { qid: 'stc:struct_ops',    mode: 'stc', track: 'paper', spec: { id: 'struct_ops' } },
    { qid: 'stc:struct_debug',  mode: 'stc', track: 'paper', spec: { id: 'struct_debug' } },
    { qid: 'stc:struct_pass',   mode: 'stc', track: 'paper', spec: { id: 'struct_pass' } },
    { qid: 'stc:pass_trace',    mode: 'stc', track: 'paper', spec: { id: 'struct_pass_trace' } },
    { qid: 'stc:self_ref_dbg',  mode: 'stc', track: 'paper', spec: { id: 'self_ref_debug' } },
    { qid: 'stc:struct_malloc', mode: 'stc', track: 'paper', spec: { id: 'struct_malloc' } },
    { qid: 'stc:ll_walk',       mode: 'stc', track: 'paper', spec: { id: 'll_walk' } },
    { qid: 'stc:ll_trace',      mode: 'stc', track: 'paper', spec: { id: 'll_trace' } },
    { qid: 'stc:date_cmp',      mode: 'stc', track: 'paper', spec: { id: 'date_cmp' } },
    { qid: 'stc:ll_multi',      mode: 'stc', track: 'paper', spec: { id: 'll_multi' } },

    // 模式 6：程式設計實習（上機 8 題核心＋精簡紙筆）
    { qid: 'lab:lab_bsearch',   mode: 'lab', track: 'lab', spec: { id: 'lab_bsearch' } },
    { qid: 'lab:lab_digsum',    mode: 'lab', track: 'lab', spec: { id: 'lab_digsum' } },
    { qid: 'lab:lab_words',     mode: 'lab', track: 'lab', spec: { id: 'lab_words' } },
    { qid: 'lab:lab_items',     mode: 'lab', track: 'lab', spec: { id: 'lab_items' } },
    { qid: 'lab:lab_date',      mode: 'lab', track: 'lab', spec: { id: 'lab_date' } },
    { qid: 'lab:lab_pow',       mode: 'lab', track: 'lab', spec: { id: 'lab_pow' } },
    { qid: 'lab:lab_gcd',       mode: 'lab', track: 'lab', spec: { id: 'lab_gcd' } },
    { qid: 'lab:lab_pow_trace', mode: 'lab', track: 'lab', spec: { id: 'lab_pow_trace' } },
    { qid: 'lab:lab_gcd_trace', mode: 'lab', track: 'lab', spec: { id: 'lab_gcd_trace' } },
    { qid: 'lab:lab_debug',     mode: 'lab', track: 'lab', spec: { id: 'lab_debug' } },
    { qid: 'lab:lab_multi',     mode: 'lab', track: 'lab', spec: { id: 'lab_multi' } }
  ];

  // 中性考場卷頭資訊（絕不洩露解題提示）
  const DECOY_NOTES = {
    arr: [
      '考場試卷：程式設計正課期末紙筆測驗（閉書、不得使用編譯器）｜試卷代號 CS-101A。',
      '作答提醒：請將程式碼逐行紙上追蹤並留意邊界與型別，所有空白皆須精確填答。'
    ],
    str: [
      '考場試卷：程式設計正課期末紙筆測驗（字串與緩衝區單元）｜假設標準 ASCII / UTF-8 環境。',
      '作答提醒：請注意跳脫字元、結束字元與標頭檔函式回傳值定義。'
    ],
    ptr: [
      '考場試卷：程式設計正課期末紙筆測驗（指標與記憶體位址單元）｜設 sizeof(int)=4、64 位元位址。',
      '作答提醒：請善用上方程式碼右側 // 欄位記錄各變數與指標的即時指向。'
    ],
    dyn: [
      '考場試卷：程式設計正課期末紙筆測驗（動態配置與雙重指標）｜設 64 位元系統 sizeof(ptr)=8。',
      '作答提醒：複選題多選或漏選皆不給分，送出前請逐項檢查合法性。'
    ],
    stc: [
      '考場試卷：程式設計正課期末紙筆測驗（結構與自訂資料型別）｜試卷代號 CS-101E。',
      '作答提醒：請仔細核對運算子優先權與結構傳遞方式。'
    ],
    lab: [
      '考場紀錄：程式設計實習期末測驗（上機實作＋精簡紙筆）｜GCC / Visual Studio 標準環境。',
      '作答提醒：實習上機請特別留意多重測資、緩衝區換行與輸出格式完全一致。'
    ]
  };

  let stats = {
    attempted: 0,
    passed: 0,
    firstTryPass: 0,
    streak: 0,
    bestStreak: 0,
    weights: {}
  };

  let active = false;
  let activeScope = 'all'; // 'all' | 'paper' | 'lab'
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

  function filterPoolByScope(scope, forceMode) {
    if (forceMode) return QUESTION_POOL.filter(q => q.mode === forceMode);
    if (scope === 'paper') return QUESTION_POOL.filter(q => q.track === 'paper');
    if (scope === 'lab') return QUESTION_POOL.filter(q => q.track === 'lab');
    return QUESTION_POOL;
  }

  // 抽題公式：P(i) = w_i / Σ w_j
  function pickWeightedQuestion(forceMode) {
    const list = filterPoolByScope(activeScope, forceMode);
    const pool = list.length ? list : QUESTION_POOL;
    let totalWeight = 0;
    for (let i = 0; i < pool.length; i++) {
      totalWeight += getWeight(pool[i].qid);
    }
    if (!(totalWeight > 0)) return pool[Math.floor(Math.random() * pool.length)];

    let r = Math.random() * totalWeight;
    for (let i = 0; i < pool.length; i++) {
      r -= getWeight(pool[i].qid);
      if (r < 0) return pool[i];
    }
    return pool[pool.length - 1];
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

  function getScopeLabel() {
    if (activeScope === 'paper') return '正課純紙筆';
    if (activeScope === 'lab') return '實習課';
    return '全範圍';
  }

  function startRandomQuestion(forceMode, extraOpts) {
    if (extraOpts && extraOpts.scope) activeScope = extraOpts.scope;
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
    if (el.bannerRound) el.bannerRound.textContent = `${getScopeLabel()}・第 ${roundNo} 題`;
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
    el.btnStartPaper = document.getElementById('btn-mock-start-paper');
    el.btnStartLab = document.getElementById('btn-mock-start-lab');
    el.btnResetStats = document.getElementById('btn-mock-reset-stats');
    el.statAttempted = document.getElementById('mock-stat-attempted');
    el.statPassed = document.getElementById('mock-stat-passed');
    el.statFirstRate = document.getElementById('mock-stat-first-rate');
    el.statStreak = document.getElementById('mock-stat-streak');
    el.statBestStreak = document.getElementById('mock-stat-best-streak');

    loadStats();
    renderDashboard();

    if (el.btnStartPaper) el.btnStartPaper.addEventListener('click', () => startRandomQuestion(null, { scope: 'paper' }));
    if (el.btnStartLab) el.btnStartLab.addEventListener('click', () => startRandomQuestion(null, { scope: 'lab' }));
    if (el.btnStart) el.btnStart.addEventListener('click', () => startRandomQuestion(null, { scope: 'all' }));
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
