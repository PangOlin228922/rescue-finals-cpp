// =========================================================================
// 搶救期末考｜程式設計 (C/C++) 過關考點抽考引擎 (StageQuiz)
// 涵蓋 Ch6 數字陣列、Ch7 字元字串、Ch8 指標與動態記憶體、Ch9 結構與自我參考、遞迴與上機題庫
// =========================================================================
(function () {
  'use strict';

  const SUBJECT_META = {
    arr: { tag: 'Ch6 數字陣列考點抽考' },
    str: { tag: 'Ch7 字元字串考點抽考' },
    ptr: { tag: 'Ch8 指標與參數考點抽考' },
    dyn: { tag: 'Ch8 動態與雙重指標抽考' },
    stc: { tag: 'Ch9 結構與鏈結串列抽考' },
    lab: { tag: '期末上機＆遞迴考點抽考' }
  };

  const BANK = {
    arr: [
      {
        sec: 'Ch6 一維陣列初始化',
        q: '宣告 int a[5] = {2}; 則 a[1] 的值為何？',
        options: ['0（未指定之元素自動補 0）', '2（複製第一個元素）', '無法預測的垃圾值', '編譯錯誤'],
        answer: 0,
        explain: '給定部分初始值時，後方未指定元素一律自動補 0。'
      },
      {
        sec: 'Ch6 陣列邊界',
        q: '宣告 int a[10]; 若程式不小心存取 a[10]，在 C 語言中會發生什麼事？',
        options: ['編譯器不會報錯，但執行時期會越界存取（Runtime Error / 未定義行為）', '編譯階段一定會報錯阻止編譯', '系統會自動擴充陣列為 11 格', '固定回傳 0'],
        answer: 0,
        explain: 'C 語言不對陣列索引做邊界檢查，a[0..9] 之外的 a[10] 屬越界錯誤。'
      },
      {
        sec: 'Ch6 二分搜尋法',
        q: '使用二分搜尋法（Binary Search）搜尋陣列前，資料必須滿足什麼前提？',
        options: ['陣列資料必須已經排序完成', '陣列長度必須是 2 的次方', '陣列中不能包含負數', '陣列必須是二維陣列'],
        answer: 0,
        explain: '二分搜尋依賴大小順序捨棄一半區間，因此資料必須先排序！'
      },
      {
        sec: 'Ch6 二維陣列參數',
        q: '將二維陣列 int m[3][6] 傳入函式時，參數列中哪一個維度「必須」填寫？',
        options: ['第二維（行數 6），例如 int m[][6]', '第一維（列數 3），例如 int m[3][]', '兩個維度都可以留空 int m[][]', '只能用一維 int m[] 接收'],
        answer: 0,
        explain: '編譯器計算 m[i][j] 記憶體偏移需乘上每列元素數（第二維寬度）。'
      },
      {
        sec: 'Ch6 無向圖相鄰矩陣',
        q: '在無向圖的相鄰矩陣 A[n][n] 中，頂點 i 的分支度（degree）等於什麼？',
        options: ['第 i 列所有元素的總和（或第 i 行總和）', '矩陣對角線的總和', '整個矩陣所有 1 的總數', 'n - 1'],
        answer: 0,
        explain: '無向圖 A[i][j]=1 代表 i 與 j 相連，故第 i 列總和即為頂點 i 連接的邊數（分支度）。'
      }
    ],
    str: [
      {
        sec: 'Ch7 字串結束字元',
        q: '宣告 char s[] = "Hi"; 則 sizeof(s) 與 strlen(s) 分別為何？',
        options: ['sizeof(s) = 3, strlen(s) = 2', 'sizeof(s) = 2, strlen(s) = 2', 'sizeof(s) = 3, strlen(s) = 3', 'sizeof(s) = 2, strlen(s) = 3'],
        answer: 0,
        explain: '"Hi" 在記憶體含 H, i, \\0 共 3 bytes，strlen 不計 \\0 故為 2。'
      },
      {
        sec: 'Ch7 fgets 與 gets',
        q: '用 fgets(a, 20, stdin) 讀入 "cat" 後按 Enter，為何 strlen(a) 等於 4？',
        options: ['因為 fgets 會把換行字元 \\n 也存進字串中', '因為 strlen 會把 \\0 算進去', '因為 fgets 會自動在開頭補一個空白', '因為 EOF 佔 1 byte'],
        answer: 0,
        explain: 'fgets 保留換行符 \\n，故實作上常寫 if(a[len-1]==\'\\n\') a[len-1]=\'\\0\';。'
      },
      {
        sec: 'Ch7 字串比較',
        q: '在 C 語言中，當字串 s1 與 s2 內容完全相同時，strcmp(s1, s2) 回傳值為何？',
        options: ['0', '1', '-1', '字串長度'],
        answer: 0,
        explain: 'strcmp 逐字元相減，完全相同差值為 0；切勿誤以為回傳 1 (true)！'
      },
      {
        sec: 'Ch7 緩衝區大小',
        q: '在 UTF-8 編碼下（每個中文字佔 3 bytes），宣告 char name[7]; 最多可存放幾個中文字？',
        options: ['2 個中文字（6 bytes + 1 byte 給 \\0）', '3 個中文字', '6 個中文字', '7 個中文字'],
        answer: 0,
        explain: '需保留 1 byte 給結束字元 \\0，剩餘 6 bytes ÷ 3 = 2 個中文字。'
      },
      {
        sec: 'Ch7 C++ string',
        q: '在 C++ 中，string s = "ABCDEF"; 則 s.substr(2, 3) 的結果為何？',
        options: ['"CDE"（從索引 2 開始取長度 3）', '"CD"（從索引 2 取到索引 3）', '"BCD"', '"CDEF"'],
        answer: 0,
        explain: 'C++ string::substr(pos, len) 的第二個參數是「字元長度」，不是結束索引！'
      }
    ],
    ptr: [
      {
        sec: 'Ch8 指標大小',
        q: '在同一台 64 位元電腦上，sizeof(int *) 與 sizeof(char *) 的關係為何？',
        options: ['兩者完全相等（皆為 8 bytes）', 'sizeof(int *) 是 sizeof(char *) 的 4 倍', 'sizeof(char *) 永遠為 1 byte', '視所指陣列長度而定'],
        answer: 0,
        explain: '所有型別的指標本身都是儲存記憶體位址，故大小完全相同；只有 sizeof(*p) 才不同。'
      },
      {
        sec: 'Ch8 參數傳遞三法',
        q: '下列哪一種參數傳遞方式屬於 C++ 專屬語法，標準 C 語言不支援？',
        options: ['Call by Reference（傳參考，例如 void f(int &x)）', 'Call by Value（傳值）', 'Call by Address（傳址，例如 void f(int *x)）', '陣列傳入函式'],
        answer: 0,
        explain: '標準 C 語言只有傳值與傳址（指標），傳參考 int &x 是 C++ 專屬語法。'
      },
      {
        sec: 'Ch8 指標算術',
        q: '若 double *pd 指向位址 2000（sizeof(double)=8），則 pd + 3 的位址為何？',
        options: ['2024', '2003', '2012', '2006'],
        answer: 0,
        explain: '指標加 k 等於位址增加 k × sizeof(*pd) = 3 × 8 = 24 → 2024。'
      },
      {
        sec: 'Ch8 陣列與指標',
        q: '已知 int a[5] = {10, 20, 30, 40, 50}; 則 (*a + 2) 與 *(a + 2) 的值各為何？',
        options: ['(*a + 2) = 12，*(a + 2) = 30', '兩者皆為 30', '兩者皆為 12', '(*a + 2) = 30，*(a + 2) = 12'],
        answer: 0,
        explain: '*a 是 a[0]=10，加 2 得 12；*(a+2) 是 a[2]=30。'
      },
      {
        sec: 'Ch8 const 指標',
        q: '宣告 const int *p = &a; 後，下列敘述何者「會編譯錯誤」？',
        options: ['*p = 20;（透過 p 修改所指內容）', 'p = &b;（讓 p 改指向另一個 int 變數 b）', 'int x = *p;（讀取 *p）', 'printf("%d", *p);'],
        answer: 0,
        explain: 'const int *p 代表所指內容唯讀，不能改 *p，但指標 p 本身可以改指別處。'
      }
    ],
    dyn: [
      {
        sec: 'Ch8 動態配置標頭檔',
        q: '使用 malloc() 與 free() 函式時，應該引入哪一個標準標頭檔？',
        options: ['<stdlib.h>', '<string.h>', '<ctype.h>', '<math.h>'],
        answer: 0,
        explain: '動態記憶體配置函式 malloc / calloc / realloc / free 皆定義於 <stdlib.h>。'
      },
      {
        sec: 'Ch8 懸置指標',
        q: '為何函式不可寫 int* f() { int m = 5; return &m; }？',
        options: ['區域變數 m 隨函式結束被回收，回傳其位址會變成懸置指標（Dangling Pointer）', 'C 語言禁止函式回傳指標型別', 'int 變數沒有記憶體位址', '編譯器會強制轉成 void*'],
        answer: 0,
        explain: '區域變數位於堆疊 (Stack)，函式返回即失效；需改用 malloc 或傳入外部指標。'
      },
      {
        sec: 'Ch8 指標陣列 vs 二維陣列',
        q: 'char *name[4] = {"Rat","Tiger","Ox","Horse"}; 與 char arr[4][6] 相比，下列何者正確？',
        options: ['name[0] = "Cat"; 合法，但 name[0][0] = \'C\'; 會修改唯讀字串常數而錯誤', '兩者皆可直接修改 name[0][0] = \'C\'', 'char *name[4] 必須把所有字串放在完全連續的記憶體中', '排序時 char *name[4] 必須用 strcpy 搬移字串內容'],
        answer: 0,
        explain: '指標陣列指向字串常數，不可改動字元內容，但可更換指標指向且排序時僅需交換指標！'
      },
      {
        sec: 'Ch8 二維動態陣列釋放',
        q: '釋放雙重指標動態配置的二維陣列 int **a（共 rows 列），正確順序為何？',
        options: ['先用迴圈 free(a[i]) 釋放每一列，最後才 free(a)', '先 free(a)，再用迴圈 free(a[i])', '只需要呼叫一次 free(a) 系統就會全部回收', '呼叫 free(**a)'],
        answer: 0,
        explain: '若先 free(a) 會遺失所有列的指標造成 Memory Leak，必須由內而外釋放！'
      },
      {
        sec: 'Ch8 二維指標表示法',
        q: '已知 int num[3][4]; 下列哪一個表示式等價於 &num[2][1]（元素位址）？',
        options: ['*(num + 2) + 1', '*(*(num + 2) + 1)', 'num + 2 + 1', '*(num + 2 + 1)'],
        answer: 0,
        explain: '*(num+i) 等價 num[i]，再加 j 即 &num[i][j]；再多加一層 * 才是值 num[i][j]。'
      }
    ],
    stc: [
      {
        sec: 'Ch9 結構指標運算子',
        q: '已知 struct Node *p; 下列哪種寫法存取成員 data 會「編譯錯誤」？',
        options: ['*p.data', 'p->data', '(*p).data', '(&(*p))->data'],
        answer: 0,
        explain: '點運算子 . 優先權高於 *，*p.data 會被解讀為 *(p.data) 而報錯！'
      },
      {
        sec: 'Ch9 自我參考結構',
        q: '關於自我參考結構（Self-Referential Structure），下列何者正確？',
        options: ['結構內不可包含自身實體成員，只能包含指向自身結構型別的指標（如 struct node *next）', '結構內可以直接宣告 struct node next; 實體成員', '自我參考結構無法搭配 malloc 使用', '自我參考結構只能有兩個節點'],
        answer: 0,
        explain: '包含自身實體會導致結構大小無限遞迴，故必須使用指標 struct node *next。'
      },
      {
        sec: 'Ch9 結構複製與比較',
        q: '已知同型別結構變數 s1、s2，在標準 C 語言中下列何者合法？',
        options: ['s2 = s1;（整包複製所有成員）', 'if (s1 == s2)（直接比較所有成員）', 'if (s1 > s2)', 's1 + s2'],
        answer: 0,
        explain: 'C 語言允許同型別結構直接用 = 指派複製，但不支援直接用 == 比較，必須逐欄位比對。'
      },
      {
        sec: 'Ch9 scanf 與結構指標',
        q: '若 pNPC 為指向 struct CharacterInfo { int iHP; char name[20]; } 的指標，使用 scanf 讀入 iHP 應怎麼寫？',
        options: ['scanf("%d", &pNPC->iHP);', 'scanf("%d", pNPC->iHP);', 'scanf("%d", *pNPC->iHP);', 'scanf("%d", &pNPC.iHP);'],
        answer: 0,
        explain: '-> 優先權高於 &，&pNPC->iHP 取得成員 iHP 的位址。'
      }
    ],
    lab: [
      {
        sec: '期末上機・遞迴次方',
        q: '撰寫遞迴函式計算 x^y（y >= 0）時，最關鍵的終止條件（Base Case）為何？',
        options: ['if (y == 0) return 1;', 'if (x == 0) return 1;', 'if (y == 1) return 0;', 'if (y < 0) return x;'],
        answer: 0,
        explain: 'y 每次減 1 最終會降到 0，當 y == 0 時回傳 1 才能正確終止遞迴。'
      },
      {
        sec: '期末上機・GCD 遞迴',
        q: '歐幾里得輾轉相除法遞迴式 gcd(p, q)：當 p % q != 0 時，下一步應遞迴呼叫什麼？',
        options: ['gcd(q, p % q)', 'gcd(p, q % p)', 'gcd(p - 1, q - 1)', 'gcd(p / q, q)'],
        answer: 0,
        explain: '輾轉相除法核心定理：gcd(p, q) = gcd(q, p % q)，直到餘數為 0 回傳 q。'
      },
      {
        sec: '期末上機・動態字串總和',
        q: '用 scanf("%d", &n) 讀入長度後，若緊接著要讀入含空白的一行字串，必須先做什麼處理？',
        options: ['呼叫 getchar()（或 cin.get()）吃掉殘留的換行字元 \\n', '立即呼叫 free()', '把 n 減 1', '不需任何處理'],
        answer: 0,
        explain: 'scanf("%d") 會把換行符留在緩衝區，不先吃掉會導致後續 gets/fgets/getline 直接讀到空行！'
      },
      {
        sec: '期末上機・大數 11 倍數',
        q: '為何 CPE 10460（You can say 11）最多 1000 位數的輸入不能用 long long 讀入？',
        options: ['64 位元 long long 最多只能表示約 19 位十進位數字，超過會溢位（Overflow）', 'scanf 不支援 %lld', 'long long 不能做 % 11 運算', '11 的倍數只能用浮點數算'],
        answer: 0,
        explain: 'long long 上限約 9.22 × 10^18（19 位數），大數必須以 char 陣列讀入逐位處理。'
      }
    ]
  };

  let overlay, badgeEl, progEl, secEl, qEl, optsEl, expEl, nextBtn, closeBtn;
  let sessionQs = [];
  let idx = 0;
  let correctCount = 0;
  let answered = false;
  let isMandatory = false;
  let completed = false;
  let sessionOpts = {};

  function pickQuestions(subjectId) {
    const pool = BANK[subjectId] || BANK.arr;
    const copy = pool.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(2, copy.length));
  }

  function renderSummary() {
    completed = true;
    const total = sessionQs.length;
    const isPerfect = correctCount === total;
    progEl.textContent = `抽考完成（${correctCount} / ${total}）`;
    secEl.textContent = isPerfect ? '★ 考點全數命中！' : '觀念複習完成！';
    qEl.textContent = `本次過關抽考答對 ${correctCount} / ${total} 題`;
    expEl.className = `quiz-explain ${isPerfect ? 'ok' : 'bad'}`;
    expEl.textContent = isPerfect
      ? '太棒了！這關的核心觀念與陷阱都已完全掌握，繼續往下一關邁進！'
      : '剛才答錯的觀念務必記起來，期末考很常出這些細節陷阱！';

    optsEl.innerHTML = '';
    const actionsWrap = document.createElement('div');
    actionsWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:4px;';

    if (typeof sessionOpts.onBackMap === 'function') {
      const mapBtn = document.createElement('button');
      mapBtn.type = 'button';
      mapBtn.className = 'btn';
      mapBtn.textContent = '☰ 返回選關地圖';
      mapBtn.addEventListener('click', () => {
        const fn = sessionOpts.onBackMap;
        close(true);
        fn();
      });
      actionsWrap.appendChild(mapBtn);
    }

    const doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'btn';
    doneBtn.textContent = '留在本關查看解析';
    doneBtn.addEventListener('click', () => close(true));
    actionsWrap.appendChild(doneBtn);

    if (typeof sessionOpts.onNextLevel === 'function') {
      const lvNext = (Number(sessionOpts.level) || 1) + 1;
      const nextLvBtn = document.createElement('button');
      nextLvBtn.type = 'button';
      nextLvBtn.className = 'btn primary';
      nextLvBtn.textContent = `▶ 挑戰第 ${lvNext} 關`;
      nextLvBtn.addEventListener('click', () => {
        const fn = sessionOpts.onNextLevel;
        close(true);
        fn();
      });
      actionsWrap.appendChild(nextLvBtn);
    }

    optsEl.appendChild(actionsWrap);
    nextBtn.classList.add('hidden');
    if (closeBtn) {
      closeBtn.classList.remove('hidden');
      closeBtn.textContent = '關閉';
    }
  }

  function renderQuestion() {
    const item = sessionQs[idx];
    if (!item) { renderSummary(); return; }
    answered = false;
    progEl.textContent = `第 ${idx + 1} / ${sessionQs.length} 題` + (isMandatory ? '（過關必答）' : '');
    secEl.textContent = item.sec || '';
    qEl.textContent = item.q;
    expEl.className = 'quiz-explain hidden';
    expEl.textContent = '';
    nextBtn.classList.add('hidden');

    if (closeBtn) {
      closeBtn.classList.toggle('hidden', isMandatory && !completed);
      closeBtn.textContent = '關閉';
    }

    // 打亂選項順序同時追蹤正解
    const indexed = item.options.map((text, origIdx) => ({ text, isRight: origIdx === item.answer }));
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }

    const letters = ['A', 'B', 'C', 'D'];
    optsEl.innerHTML = '';
    indexed.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-opt';
      btn.innerHTML = `<span class="opt-letter">${letters[i]}</span><span>${window.ProgEngine.escHtml(opt.text)}</span>`;
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        if (opt.isRight) correctCount += 1;
        optsEl.querySelectorAll('.choice-opt').forEach((b, bi) => {
          b.disabled = true;
          if (indexed[bi].isRight) b.classList.add('is-correct');
          else if (bi === i) b.classList.add('is-wrong');
        });
        expEl.className = `quiz-explain ${opt.isRight ? 'ok' : 'bad'}`;
        expEl.textContent = (opt.isRight ? '✓ 答對！' : '✕ 答錯了！') + ' ' + item.explain;
        nextBtn.textContent = idx + 1 < sessionQs.length ? '下一題 →' : '查看抽考結果 →';
        nextBtn.classList.remove('hidden');
      });
      optsEl.appendChild(btn);
    });
  }

  function openFor(subjectId, opts) {
    if (!overlay) return;
    const meta = SUBJECT_META[subjectId] || { tag: '考點抽考' };
    sessionOpts = (opts && typeof opts === 'object') ? opts : { level: Number(opts) || 1 };
    isMandatory = sessionOpts.mandatory !== false;
    completed = false;
    correctCount = 0;
    badgeEl.textContent = meta.tag;
    sessionQs = pickQuestions(subjectId);
    idx = 0;
    overlay.classList.remove('hidden');
    renderQuestion();
  }

  function close(force) {
    if (!force && isMandatory && !completed) return;
    if (overlay) overlay.classList.add('hidden');
  }

  function init() {
    overlay = document.getElementById('stage-quiz-overlay');
    badgeEl = document.getElementById('quiz-subject-badge');
    progEl = document.getElementById('quiz-progress-text');
    secEl = document.getElementById('quiz-sec-label');
    qEl = document.getElementById('quiz-q-text');
    optsEl = document.getElementById('quiz-options');
    expEl = document.getElementById('quiz-explain');
    nextBtn = document.getElementById('btn-quiz-next');
    closeBtn = document.getElementById('btn-quiz-close');

    if (closeBtn) closeBtn.addEventListener('click', () => close(false));
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        idx++;
        if (idx < sessionQs.length) renderQuestion();
        else renderSummary();
      });
    }
    if (overlay) {
      overlay.addEventListener('click', e => {
        if (e.target === overlay && (!isMandatory || completed)) close(false);
      });
    }
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && overlay && !overlay.classList.contains('hidden')) {
        if (!isMandatory || completed) close(false);
      }
    });
  }

  window.StageQuiz = { init, openFor, maybeTrigger: () => true };
})();
