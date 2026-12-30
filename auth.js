// =========================================================================
// 搶救期末考｜程式設計 (C/C++) Supabase 帳號驗證、受保護帳號面板與雲端進度同步
// 與計概平台共用同一個 Supabase Auth（同一組帳號兩邊互通），
// 程式設計進度獨立儲存於使用者本人的 user_metadata.cpp_progress，
// 100% 不會干擾或覆蓋計概平台的 user_progress 資料表。
// =========================================================================
(function () {
  'use strict';

  const SUPABASE_URL = 'https://orpnobqwzbdncrqsjdrl.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_T1Moc4B8me4uQVZ02Bcp1A_lSL78geK';

  const STORAGE_KEYS = {
    arr: 'cpp_prog_arr_v1',
    str: 'cpp_prog_str_v1',
    ptr: 'cpp_prog_ptr_v1',
    dyn: 'cpp_prog_dyn_v1',
    stc: 'cpp_prog_stc_v1',
    lab: 'cpp_prog_lab_v1',
    mock: 'cpp_mock_training_v1',
    lastUid: 'rescue_finals_cpp_last_uid'
  };

  const MODULE_LIST = [
    { key: 'arr', name: 'Ch6 數字陣列與矩陣', globalName: 'ArrayModule' },
    { key: 'str', name: 'Ch7 字元與字串', globalName: 'StringModule' },
    { key: 'ptr', name: 'Ch8（上）指標追蹤', globalName: 'PointerModule' },
    { key: 'dyn', name: 'Ch8（下）動態與雙重指標', globalName: 'DynMemModule' },
    { key: 'stc', name: 'Ch9 結構與自我參考', globalName: 'StructModule' },
    { key: 'lab', name: '期末上機實戰＆遞迴', globalName: 'FinalLabModule' }
  ];

  let sb = null;
  let currentUser = null;
  let currentDisplayName = '';
  let lastSyncedAt = null;
  let syncStatus = 'guest'; // 'guest' | 'syncing' | 'synced' | 'error'
  let syncTimer = null;
  let isApplyingRemote = false;
  let activePullPromise = null;
  let lastPulledUserId = null;
  let isAuthSubmitting = false;
  let isOpeningAccountPanel = false;
  let initialized = false;
  let authTab = 'login'; // 'login' | 'signup'
  let pendingResendEmail = '';

  const defaultProgress = () => ({ unlocked: 1, stars: {}, streak: 0 });
  const defaultMockStats = () => ({ attempted: 0, passed: 0, firstTryPass: 0, streak: 0, bestStreak: 0, weights: {} });

  function sanitizeProgress(raw) {
    if (!raw || typeof raw !== 'object') return defaultProgress();
    const stars = {};
    if (raw.stars && typeof raw.stars === 'object') {
      Object.entries(raw.stars).forEach(([k, v]) => {
        const lv = Number(k);
        const st = Math.max(0, Math.min(3, Math.floor(Number(v) || 0)));
        if (lv >= 1 && st > 0) stars[String(lv)] = st;
      });
    }
    const unlockedVal = Number(raw.unlocked != null ? raw.unlocked : raw.unlockedLevel);
    return {
      unlocked: Math.max(1, Math.floor(unlockedVal || 1)),
      stars,
      streak: Math.max(0, Math.floor(Number(raw.streak) || 0))
    };
  }

  function sanitizeMockStats(raw) {
    if (!raw || typeof raw !== 'object') return defaultMockStats();
    const weights = {};
    if (raw.weights && typeof raw.weights === 'object') {
      Object.entries(raw.weights).forEach(([k, v]) => {
        const num = Number(v);
        if (Number.isFinite(num) && num > 0) weights[k] = num;
      });
    }
    return {
      attempted: Math.max(0, Math.floor(Number(raw.attempted) || 0)),
      passed: Math.max(0, Math.floor(Number(raw.passed) || 0)),
      firstTryPass: Math.max(0, Math.floor(Number(raw.firstTryPass) || 0)),
      streak: Math.max(0, Math.floor(Number(raw.streak) || 0)),
      bestStreak: Math.max(0, Math.floor(Number(raw.bestStreak) || 0)),
      weights
    };
  }

  function readLocalProgress(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return sanitizeProgress(JSON.parse(raw));
    } catch (_) {}
    return defaultProgress();
  }

  function writeLocalProgress(key, prog) {
    try {
      localStorage.setItem(key, JSON.stringify(sanitizeProgress(prog)));
    } catch (_) {}
  }

  function readLocalMock() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.mock);
      if (raw) return sanitizeMockStats(JSON.parse(raw));
    } catch (_) {}
    return defaultMockStats();
  }

  function writeLocalMock(m) {
    try {
      localStorage.setItem(STORAGE_KEYS.mock, JSON.stringify(sanitizeMockStats(m)));
    } catch (_) {}
  }

  function mergeProgress(a, b) {
    const pa = sanitizeProgress(a);
    const pb = sanitizeProgress(b);
    const stars = Object.assign({}, pa.stars);
    Object.entries(pb.stars).forEach(([k, v]) => {
      stars[k] = Math.max(Number(stars[k]) || 0, Number(v) || 0);
    });
    return {
      unlocked: Math.max(pa.unlocked, pb.unlocked),
      stars,
      streak: Math.max(pa.streak, pb.streak)
    };
  }

  function mergeMockStats(a, b) {
    const ma = sanitizeMockStats(a);
    const mb = sanitizeMockStats(b);
    const weights = Object.assign({}, ma.weights);
    Object.entries(mb.weights).forEach(([k, v]) => {
      weights[k] = weights[k] !== undefined ? Math.min(weights[k], v) : v;
    });
    return {
      attempted: Math.max(ma.attempted, mb.attempted),
      passed: Math.max(ma.passed, mb.passed),
      firstTryPass: Math.max(ma.firstTryPass, mb.firstTryPass),
      streak: Math.max(ma.streak, mb.streak),
      bestStreak: Math.max(ma.bestStreak, mb.bestStreak),
      weights
    };
  }

  function totalStarsOf(prog) {
    return Object.values(prog.stars || {}).reduce((acc, s) => acc + (Number(s) || 0), 0);
  }

  function reloadAllModules() {
    isApplyingRemote = true;
    try {
      MODULE_LIST.forEach(m => {
        const mod = window[m.globalName];
        if (mod && typeof mod.reloadFromStorage === 'function') {
          mod.reloadFromStorage();
        }
      });
      if (window.MockTraining && typeof window.MockTraining.reloadFromStorage === 'function') {
        window.MockTraining.reloadFromStorage();
      }
    } finally {
      isApplyingRemote = false;
    }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function translateAuthError(err) {
    const msg = String((err && err.message) || err || '');
    const low = msg.toLowerCase();
    if (low.includes('invalid login credentials')) return '信箱或密碼錯誤，請再檢查一次。';
    if (low.includes('email not confirmed')) return '此信箱尚未完成驗證，請先至信箱點擊驗證連結，或按下方重寄驗證信。';
    if (low.includes('user already registered')) return '此信箱已經註冊過了（若您曾在計概網站註冊，直接切換至「登入帳號」即可共用登入！）。';
    if (low.includes('password should be at least')) return '密碼長度至少需要 6 個字元。';
    if (low.includes('unable to validate email') || low.includes('invalid email') || (low.includes('email address') && low.includes('is invalid'))) {
      return '此電子信箱格式不符或不受系統接受，請改用有效的常用信箱（例如 Gmail 或學校信箱）。';
    }
    if (low.includes('rate limit') || low.includes('over_email_send_rate_limit')) return '請求過於頻繁，請稍候約 1 分鐘再試。';
    if (low.includes('network') || low.includes('fetch')) return '網路連線失敗，請確認網路狀態後重試。';
    return msg || '驗證過程發生錯誤，請稍後再試。';
  }

  function formatSyncTime(d) {
    if (!d) return '尚未同步';
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function getUserLabel() {
    if (!currentUser) return '訪客模式';
    if (currentDisplayName && currentDisplayName.trim()) return currentDisplayName.trim();
    const metaName = currentUser.user_metadata && currentUser.user_metadata.display_name;
    if (metaName && String(metaName).trim()) return String(metaName).trim();
    return (currentUser.email || '已登入').split('@')[0];
  }

  // =========================================================
  // 雲端資料讀寫（儲存於本人 user_metadata.cpp_progress）
  // =========================================================
  async function pullAndMergeFromCloud(user) {
    if (!sb || !user) return;
    if (activePullPromise) return activePullPromise;
    activePullPromise = (async () => {
      syncStatus = 'syncing';
      renderAuthBar();
      try {
        const { data: freshData, error: userErr } = await sb.auth.getUser();
        const latestUser = (!userErr && freshData && freshData.user) ? freshData.user : user;
        currentUser = latestUser;

        const meta = latestUser.user_metadata || {};
        const cloud = (meta.cpp_progress && typeof meta.cpp_progress === 'object') ? meta.cpp_progress : null;
        const lastUid = localStorage.getItem(STORAGE_KEYS.lastUid) || '';
        const canMergeLocal = !lastUid || lastUid === latestUser.id;

        MODULE_LIST.forEach(m => {
          const localP = readLocalProgress(STORAGE_KEYS[m.key]);
          let finalP;
          if (cloud && cloud[m.key]) {
            const cloudP = sanitizeProgress(cloud[m.key]);
            finalP = canMergeLocal ? mergeProgress(localP, cloudP) : cloudP;
          } else {
            finalP = canMergeLocal ? localP : defaultProgress();
          }
          writeLocalProgress(STORAGE_KEYS[m.key], finalP);
        });

        const localMock = readLocalMock();
        const finalMock = (cloud && cloud.mock)
          ? (canMergeLocal ? mergeMockStats(localMock, cloud.mock) : sanitizeMockStats(cloud.mock))
          : (canMergeLocal ? localMock : defaultMockStats());
        writeLocalMock(finalMock);

        currentDisplayName = String((cloud && cloud.display_name) || meta.display_name || '').trim().slice(0, 40);
        lastPulledUserId = latestUser.id;
        localStorage.setItem(STORAGE_KEYS.lastUid, latestUser.id);

        reloadAllModules();
        await pushToCloudNow();
      } catch (err) {
        console.error('[CloudAuth] 讀取雲端進度失敗:', err);
        syncStatus = 'error';
        renderAuthBar();
        renderAccountPanel();
      } finally {
        activePullPromise = null;
      }
    })();
    return activePullPromise;
  }

  async function pushToCloudNow() {
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    if (!sb || !currentUser) return false;
    syncStatus = 'syncing';
    renderAuthBar();

    try {
      const cppPayload = {
        display_name: (currentDisplayName || '').slice(0, 40),
        updated_at: new Date().toISOString(),
        mock: readLocalMock()
      };
      MODULE_LIST.forEach(m => {
        cppPayload[m.key] = readLocalProgress(STORAGE_KEYS[m.key]);
      });

      const updateData = { cpp_progress: cppPayload };
      if (currentDisplayName) updateData.display_name = currentDisplayName.slice(0, 40);

      const { data, error } = await sb.auth.updateUser({ data: updateData });
      if (error) throw error;
      if (data && data.user) currentUser = data.user;

      lastSyncedAt = new Date();
      syncStatus = 'synced';
      renderAuthBar();
      renderAccountPanel();
      return true;
    } catch (err) {
      console.error('[CloudAuth] 同步至雲端失敗:', err);
      syncStatus = 'error';
      renderAuthBar();
      renderAccountPanel();
      return false;
    }
  }

  function scheduleSync() {
    if (isApplyingRemote || !currentUser || !sb) return;
    syncStatus = 'syncing';
    renderAuthBar();
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      pushToCloudNow();
    }, 500);
  }

  // =========================================================
  // 介面渲染（導覽列狀態、登入／註冊彈窗、受保護帳號總覽面板）
  // =========================================================
  function renderAuthBar() {
    const bar = document.getElementById('auth-nav-area');
    if (!bar) return;

    if (!currentUser) {
      bar.innerHTML = `
        <span class="auth-status-chip guest">訪客模式</span>
        <button type="button" id="btn-open-auth" class="auth-action-btn">登入 / 註冊</button>
      `;
      const openBtn = document.getElementById('btn-open-auth');
      if (openBtn) openBtn.addEventListener('click', () => openAuthModal('login'));
      return;
    }

    const statusLabel = syncStatus === 'syncing'
      ? '同步中...'
      : (syncStatus === 'error' ? '同步異常' : '已同步雲端');
    const statusCls = syncStatus === 'syncing' ? 'syncing' : (syncStatus === 'error' ? 'error' : 'synced');

    bar.innerHTML = `
      <span class="auth-status-chip ${statusCls}" title="關卡紀錄將自動同步至您的雲端帳號">${statusLabel}</span>
      <button type="button" id="btn-open-account" class="auth-user-btn" title="開啟受保護的帳號與雲端存檔總覽">${escapeHtml(getUserLabel())}</button>
    `;
    const acctBtn = document.getElementById('btn-open-account');
    if (acctBtn) acctBtn.addEventListener('click', openProtectedAccountPanel);
  }

  function setAuthMessage(text, type, showResend) {
    const box = document.getElementById('auth-form-msg');
    const resendWrap = document.getElementById('auth-resend-wrap');
    if (!box) return;
    if (!text) {
      box.className = 'auth-msg hidden';
      box.textContent = '';
      if (resendWrap) resendWrap.classList.add('hidden');
      return;
    }
    box.className = `auth-msg ${type || 'info'}`;
    box.textContent = text;
    if (resendWrap) resendWrap.classList.toggle('hidden', !showResend);
  }

  function switchAuthTab(tab) {
    authTab = tab === 'signup' ? 'signup' : 'login';
    const tabLogin = document.getElementById('auth-tab-login');
    const tabSignup = document.getElementById('auth-tab-signup');
    const nameField = document.getElementById('auth-name-field');
    const passInput = document.getElementById('auth-pass-input');
    const submitBtn = document.getElementById('btn-auth-submit');
    const subNote = document.getElementById('auth-sub-note');

    if (tabLogin) {
      tabLogin.classList.toggle('active', authTab === 'login');
      tabLogin.setAttribute('aria-selected', String(authTab === 'login'));
    }
    if (tabSignup) {
      tabSignup.classList.toggle('active', authTab === 'signup');
      tabSignup.setAttribute('aria-selected', String(authTab === 'signup'));
    }
    if (nameField) nameField.classList.toggle('hidden', authTab !== 'signup');
    if (passInput) passInput.autocomplete = authTab === 'signup' ? 'new-password' : 'current-password';
    if (submitBtn) submitBtn.textContent = authTab === 'signup' ? '建立帳號並開始同步' : '登入並載入雲端紀錄';
    if (subNote) {
      subNote.textContent = authTab === 'signup'
        ? '註冊後可跨電腦、跨手機自動保存「Ch6 陣列、Ch7 字串、Ch8 指標與動態配置、Ch9 結構、上機實戰與模擬訓練」進度（與計概帳號互通）。'
        : '登入後將自動同步您於各裝置保存的解鎖關卡與星數紀錄（可直接沿用計概平台已註冊帳號）。';
    }
    setAuthMessage('');
  }

  function openAuthModal(tab, notice) {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    switchAuthTab(tab || 'login');
    if (notice) setAuthMessage(notice, 'info', false);
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
      const inp = document.getElementById('auth-email-input');
      if (inp) inp.focus();
    });
  }

  function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.add('hidden');
    if (window.location.hash === '#account' && !currentUser) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  async function openProtectedAccountPanel() {
    if (!sb) {
      openAuthModal('login', '雲端連線尚未就緒，請稍候再試。');
      return;
    }
    if (isOpeningAccountPanel) return;
    isOpeningAccountPanel = true;
    try {
      const { data, error } = await sb.auth.getUser();
      if (error || !data || !data.user) {
        currentUser = null;
        lastPulledUserId = null;
        syncStatus = 'guest';
        renderAuthBar();
        openAuthModal('login', '此區域為受保護的帳號雲端存檔頁面，請先登入帳號。');
        return;
      }
      currentUser = data.user;
      if (window.location.hash !== '#account') {
        history.replaceState(null, '', '#account');
      }
      const panelMsg = document.getElementById('acct-panel-msg');
      if (panelMsg) {
        panelMsg.className = 'auth-msg hidden';
        panelMsg.textContent = '';
      }
      renderAccountPanel();
      const acctModal = document.getElementById('account-modal');
      if (acctModal) acctModal.classList.remove('hidden');
    } catch (err) {
      console.error('[CloudAuth] 驗證登入狀態失敗:', err);
      openAuthModal('login', '無法驗證登入狀態，請檢查網路連線後重試。');
    } finally {
      isOpeningAccountPanel = false;
    }
  }

  function closeAccountPanel() {
    const acctModal = document.getElementById('account-modal');
    if (acctModal) acctModal.classList.add('hidden');
    if (window.location.hash === '#account') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  function renderAccountPanel() {
    const modal = document.getElementById('account-modal');
    if (!modal || !currentUser) return;

    const emailEl = document.getElementById('acct-email');
    const nameInput = document.getElementById('acct-display-name');
    const syncTimeEl = document.getElementById('acct-sync-time');
    const statsEl = document.getElementById('acct-progress-summary');

    if (emailEl) emailEl.textContent = currentUser.email || '';
    if (nameInput && document.activeElement !== nameInput) {
      nameInput.value = currentDisplayName || '';
    }
    if (syncTimeEl) {
      const label = syncStatus === 'syncing'
        ? '同步中...'
        : (syncStatus === 'error' ? '上次同步失敗（請點擊立即同步）' : formatSyncTime(lastSyncedAt));
      syncTimeEl.textContent = label;
    }

    if (statsEl) {
      const mock = readLocalMock();
      const rowsHtml = MODULE_LIST.map(m => {
        const p = readLocalProgress(STORAGE_KEYS[m.key]);
        return `
          <div class="acct-stat-row">
            <div class="acct-stat-title">${escapeHtml(m.name)}</div>
            <div class="acct-stat-vals">
              <span>已解鎖第 <strong>${p.unlocked}</strong> 關</span>
              <span>★ <strong>${totalStarsOf(p)}</strong></span>
              <span>連勝 <strong>${p.streak}</strong></span>
            </div>
          </div>
        `;
      }).join('');
      const mockHtml = `
        <div class="acct-stat-row">
          <div class="acct-stat-title">模式 7・模擬訓練</div>
          <div class="acct-stat-vals">
            <span>通過 <strong>${mock.passed}</strong> / ${mock.attempted}</span>
            <span>最高連勝 <strong>${mock.bestStreak}</strong></span>
          </div>
        </div>
      `;
      statsEl.innerHTML = rowsHtml + mockHtml;
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    if (!sb) {
      setAuthMessage('Supabase SDK 尚未載入完成，請檢查網路後重新整理。', 'error');
      return;
    }

    const emailInput = document.getElementById('auth-email-input');
    const passInput = document.getElementById('auth-pass-input');
    const nameInput = document.getElementById('auth-name-input');
    const submitBtn = document.getElementById('btn-auth-submit');

    const email = (emailInput ? emailInput.value : '').trim();
    const password = passInput ? passInput.value : '';
    const displayName = (nameInput ? nameInput.value : '').trim().slice(0, 40);

    if (!email || !password) {
      setAuthMessage('請輸入電子信箱與密碼。', 'error');
      return;
    }
    if (password.length < 6) {
      setAuthMessage('密碼長度至少需要 6 個字元。', 'error');
      return;
    }

    submitBtn.disabled = true;
    isAuthSubmitting = true;
    setAuthMessage(authTab === 'signup' ? '正在建立帳號...' : '正在登入...', 'info');

    try {
      if (authTab === 'signup') {
        const redirectUrl = window.location.origin + window.location.pathname;
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectUrl,
            data: displayName ? { display_name: displayName } : {}
          }
        });
        if (error) throw error;

        if (passInput) passInput.value = '';
        if (data && data.session && data.user) {
          currentUser = data.user;
          currentDisplayName = displayName;
          closeAuthModal();
          await pullAndMergeFromCloud(data.user);
        } else {
          pendingResendEmail = email;
          setAuthMessage(
            '註冊成功！系統已寄送驗證信至您的信箱，請點擊信中連結完成驗證後即可登入同步紀錄。',
            'success',
            true
          );
        }
      } else {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
          const isUnconfirmed = String(error.message || '').toLowerCase().includes('email not confirmed');
          if (isUnconfirmed) pendingResendEmail = email;
          setAuthMessage(translateAuthError(error), 'error', isUnconfirmed);
          return;
        }
        if (passInput) passInput.value = '';
        if (data && data.user) {
          currentUser = data.user;
          closeAuthModal();
          await pullAndMergeFromCloud(data.user);
        }
      }
    } catch (err) {
      setAuthMessage(translateAuthError(err), 'error', false);
    } finally {
      isAuthSubmitting = false;
      submitBtn.disabled = false;
    }
  }

  async function handleResendEmail() {
    if (!sb || !pendingResendEmail) return;
    const btn = document.getElementById('btn-auth-resend');
    if (btn) btn.disabled = true;
    try {
      const { error } = await sb.auth.resend({
        type: 'signup',
        email: pendingResendEmail,
        options: { emailRedirectTo: window.location.origin + window.location.pathname }
      });
      if (error) throw error;
      setAuthMessage(`已重新寄送驗證信至 ${pendingResendEmail}，請留意收件匣或垃圾信件匣。`, 'success', true);
    } catch (err) {
      setAuthMessage(translateAuthError(err), 'error', true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function clearLocalAuthSessionState() {
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    currentUser = null;
    currentDisplayName = '';
    lastSyncedAt = null;
    lastPulledUserId = null;
    pendingResendEmail = '';
    syncStatus = 'guest';

    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
    const form = document.getElementById('auth-form');
    if (form) form.reset();

    closeAccountPanel();
    reloadAllModules();
    renderAuthBar();
  }

  async function handleSignOut() {
    if (!sb) return;
    const btn = document.getElementById('btn-acct-signout');
    if (btn) btn.disabled = true;
    try {
      if (syncTimer) {
        clearTimeout(syncTimer);
        syncTimer = null;
        await pushToCloudNow();
      }
      await sb.auth.signOut();
    } catch (err) {
      console.warn('[CloudAuth] 遠端登出失敗，改為清除本機登入狀態:', err);
    } finally {
      clearLocalAuthSessionState();
      if (btn) btn.disabled = false;
    }
  }

  function handleHashRouteGuard() {
    if (window.location.hash === '#account') {
      openProtectedAccountPanel();
    }
  }

  async function initCloudAuth() {
    if (initialized) return;
    initialized = true;
    renderAuthBar();

    const byId = id => document.getElementById(id);
    if (byId('auth-tab-login')) byId('auth-tab-login').addEventListener('click', () => switchAuthTab('login'));
    if (byId('auth-tab-signup')) byId('auth-tab-signup').addEventListener('click', () => switchAuthTab('signup'));
    if (byId('btn-auth-close')) byId('btn-auth-close').addEventListener('click', closeAuthModal);
    if (byId('auth-modal')) byId('auth-modal').addEventListener('click', e => { if (e.target.id === 'auth-modal') closeAuthModal(); });
    if (byId('auth-form')) byId('auth-form').addEventListener('submit', handleAuthSubmit);
    if (byId('btn-auth-resend')) byId('btn-auth-resend').addEventListener('click', handleResendEmail);

    if (byId('btn-acct-close')) byId('btn-acct-close').addEventListener('click', closeAccountPanel);
    if (byId('account-modal')) byId('account-modal').addEventListener('click', e => { if (e.target.id === 'account-modal') closeAccountPanel(); });
    if (byId('btn-acct-save-name')) {
      byId('btn-acct-save-name').addEventListener('click', async () => {
        const btn = byId('btn-acct-save-name');
        const inp = byId('acct-display-name');
        const msgEl = byId('acct-panel-msg');
        if (btn) btn.disabled = true;
        try {
          currentDisplayName = (inp ? inp.value : '').trim().slice(0, 40);
          const ok = await pushToCloudNow();
          if (msgEl) {
            msgEl.className = `auth-msg ${ok ? 'success' : 'error'}`;
            msgEl.textContent = ok ? '暱稱與六大主題進度已儲存至雲端。' : '同步失敗，請稍後再試。';
          }
        } finally {
          if (btn) btn.disabled = false;
        }
      });
    }
    if (byId('btn-acct-sync-now')) {
      byId('btn-acct-sync-now').addEventListener('click', async () => {
        const btn = byId('btn-acct-sync-now');
        const msgEl = byId('acct-panel-msg');
        if (btn) btn.disabled = true;
        try {
          const ok = await pushToCloudNow();
          if (msgEl) {
            msgEl.className = `auth-msg ${ok ? 'success' : 'error'}`;
            msgEl.textContent = ok ? '雲端進度同步完成。' : '同步失敗，請確認網路連線。';
          }
        } finally {
          if (btn) btn.disabled = false;
        }
      });
    }
    if (byId('btn-acct-signout')) byId('btn-acct-signout').addEventListener('click', handleSignOut);

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const am = byId('auth-modal');
        const pm = byId('account-modal');
        if (am && !am.classList.contains('hidden')) closeAuthModal();
        if (pm && !pm.classList.contains('hidden')) closeAccountPanel();
      }
    });
    window.addEventListener('hashchange', handleHashRouteGuard);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && syncTimer && currentUser && sb) {
        pushToCloudNow();
      }
    });
    window.addEventListener('pagehide', () => {
      if (syncTimer && currentUser && sb) {
        pushToCloudNow();
      }
    });

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      console.warn('[CloudAuth] 未偵測到 Supabase JS SDK，暫以本機訪客模式運作。');
      return;
    }

    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });

    try {
      const { data: { session } } = await sb.auth.getSession();
      if (session && session.user) {
        currentUser = session.user;
        await pullAndMergeFromCloud(session.user);
      } else {
        renderAuthBar();
      }
    } catch (err) {
      console.error('[CloudAuth] 讀取登入階段失敗:', err);
      renderAuthBar();
    }

    sb.auth.onAuthStateChange((event, sess) => {
      if (event === 'SIGNED_IN' && sess && sess.user) {
        currentUser = sess.user;
        renderAuthBar();
        if (!isAuthSubmitting && lastPulledUserId !== sess.user.id) {
          setTimeout(() => pullAndMergeFromCloud(sess.user), 0);
        }
      } else if (event === 'SIGNED_OUT') {
        if (currentUser || localStorage.getItem(STORAGE_KEYS.lastUid)) {
          clearLocalAuthSessionState();
        } else {
          renderAuthBar();
        }
      }
    });

    handleHashRouteGuard();
  }

  window.CloudAuth = {
    init: initCloudAuth,
    scheduleSync,
    pushNow: pushToCloudNow,
    openLogin: () => openAuthModal('login'),
    openSignup: () => openAuthModal('signup'),
    openAccount: openProtectedAccountPanel,
    getUser: () => currentUser
  };
})();
