// =========================================================================
// 搶救期末考｜程式設計 (C/C++) 過關考點抽考引擎 (StageQuiz)
// 對齊教授紙筆與實習觀念考點（已移除無向圖相鄰矩陣，補強 Ch6–Ch9 觀念與實習 PDF 陷阱）
// =========================================================================
(function () {
  'use strict';

  const SUBJECT_META = {
    arr: { tag: 'Ch6 數字陣列觀念抽考' },
    str: { tag: 'Ch7 字元字串觀念抽考' },
    ptr: { tag: 'Ch8 指標與參數觀念抽考' },
    dyn: { tag: 'Ch8 動態與雙重指標抽考' },
    stc: { tag: 'Ch9 結構與鏈結串列抽考' },
    lab: { tag: '實習上機＆紙筆觀念抽考' }
  };

  const BANK = {
    arr: [
      {
        sec: 'Ch6 一維陣列初始化',
        q: '宣告 int a[5] = {2}; 則 a[1] 的值為何？',
        options: ['0（未指定之元素自動補 0）', '2（複製第一個元素）', '無法預測的垃圾值', '編譯錯誤'],
        answer: 0,
        explain: '給定部分初始值時，後方未指定元素一律自動補 0；切勿以為 int a[6]={1} 會全變 1！'
      },
      {
        sec: 'Ch6 陣列邊界',
        q: '宣告 int a[10]; 若程式不小心存取 a[10]，在 C 語言中會發生什麼事？',
        options: ['編譯器通常不會報錯，但執行時期會越界存取（未定義行為）', '編譯階段一定會報錯阻止編譯', '系統會自動擴充陣列為 11 格', '固定回傳 0'],
        answer: 0,
        explain: 'C 語言不對陣列索引做邊界檢查，a[0..9] 之外的 a[10] 屬越界錯誤。'
      },
      {
        sec: 'Ch6 求最大值陷阱（講義 p.10）',
        q: '找陣列最大值時若把初值寫成 int max = 0;，在什麼情況下會算出錯誤答案？',
        options: ['當陣列裡所有元素都是負數時（會錯印出 0）', '當陣列裡有 0 的時候', '當陣列長度為奇數時', '永遠不會出錯'],
        answer: 0,
        explain: '全負數陣列沒有任何元素 > 0，故 max 會停留在 0！正確寫法是設初值 max = a[0]。'
      },
      {
        sec: 'Ch6 陣列傳參 vs 單一元素傳參（講義 p.43）',
        q: '呼叫 funcA(a, 5) 與 funcB(a[3]) 時，兩者對主程式陣列 a 的影響為何？',
        options: ['funcA(a, 5) 傳起始位址會改原陣列；funcB(a[3]) 是傳值不會改原陣列', '兩者都會直接修改主程式的陣列 a', '兩者都不會修改主程式的陣列 a', 'funcB(a[3]) 會編譯錯誤'],
        answer: 0,
        explain: '整包傳陣列是傳位址（可修改元素），但傳單一元素 a[3] 只是把整數值複製進去（Call by Value）！'
      },
      {
        sec: 'Ch6 二分搜尋法',
        q: '對 1023 筆「已排序」資料使用二分搜尋法，最壞情況最多需要比較幾次？',
        options: ['10 次（⌊log₂ 1023⌋ + 1）', '512 次', '1023 次', '11 次'],
        answer: 0,
        explain: '二分搜尋每次排除一半區間：1023 筆最多 10 次，1048576 筆最多 20 次！'
      },
      {
        sec: 'Ch6 二維陣列參數',
        q: '將二維陣列 int m[3][6] 傳入函式時，參數列中哪一個維度「必須」填寫？',
        options: ['第二維（行數 6），例如 int m[][6]', '第一維（列數 3），例如 int m[3][]', '兩個維度都可以留空 int m[][]', '只能用一維 int m[] 接收'],
        answer: 0,
        explain: '編譯器計算 m[i][j] 記憶體偏移需乘上每列元素數（第二維寬度）。'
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
        q: '用 fgets(a, 10, stdin) 讀入 "Hi, Jo!" 後按 Enter，為何 strlen(a) 等於 8？',
        options: ['因為 fgets 會把換行字元 \\n 也存進字串中', '因為 strlen 會把 \\0 算進去', '因為 fgets 會自動在開頭補一個空白', '因為 EOF 佔 1 byte'],
        answer: 0,
        explain: 'gets 會捨棄 \\n（strlen 為 7），fgets 保留 \\n（strlen 為 8），實作常寫 if(a[len-1]==\'\\n\') a[len-1]=\'\\0\';。'
      },
      {
        sec: 'Ch7 字串比較',
        q: '在 C 語言中，當字串 s1 與 s2 內容完全相同時，strcmp(s1, s2) 回傳值為何？',
        options: ['0', '1', '-1', '字串長度'],
        answer: 0,
        explain: 'strcmp 逐字元相減，完全相同差值為 0；不可寫 if (s1 == s2)（那是在比位址）！'
      },
      {
        sec: 'Ch7 緩衝區大小',
        q: '在 UTF-8 編碼下（每個中文字佔 3 bytes），宣告 char name[7]; 最多可存放幾個中文字？',
        options: ['2 個中文字（6 bytes + 1 byte 給 \\0）', '3 個中文字', '6 個中文字', '7 個中文字'],
        answer: 0,
        explain: '需保留 1 byte 給結束字元 \\0，剩餘 6 bytes ÷ 3 = 2 個中文字。'
      },
      {
        sec: 'Ch7 C++ string 轉換（講義 p.96）',
        q: '在 C++ 中，已知 char cstr[20] = "hi"; string s = "ok"; 下列哪個指派「會編譯錯誤」？',
        options: ['cstr = s;（將 string 直接指定給字元陣列）', 's = cstr;（將字元陣列指定給 string）', 's = s + "!";', 's[0] = \'O\';'],
        answer: 0,
        explain: 'C 字串可指定給 C++ string（s = cstr 合法），但不可把 string 直接指定給 char[]！'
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
        sec: 'Ch8 指標宣告陷阱',
        q: '宣告 int *p1, p2; 後，變數 p1 與 p2 的資料型別分別為何？',
        options: ['p1 是 int 指標，p2 是一般 int 變數', 'p1 與 p2 都是 int 指標', 'p1 是一般 int 變數，p2 是 int 指標', '編譯錯誤'],
        answer: 0,
        explain: '* 只會結合緊鄰其後的單一變數名稱！若都要宣告為指標須寫 int *p1, *p2;。'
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
        sec: 'Ch8 括號優先權',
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
        sec: 'Ch8 動態配置規則',
        q: '關於 malloc() 與 free()，下列敘述何者「錯誤」？',
        options: ['可以用 free() 釋放以 int a[10]; 宣告的靜態陣列', '使用 malloc 與 free 需引入 <stdlib.h>', '系統記憶體不足時 malloc 會回傳 NULL', '配置完畢用完應呼叫 free 避免 Memory Leak'],
        answer: 0,
        explain: 'Ch8 p.55 紅字提醒：靜態配置的記憶體絕對不能用 free() 釋放！'
      },
      {
        sec: 'Ch8 懸置指標（講義 p.76）',
        q: '為何函式不可寫 int* Sum(int n) { int m = 0; ... return &m; }？',
        options: ['區域變數 m 隨函式結束被回收，回傳其位址會變成懸置指標（Dangling Pointer）', 'C 語言禁止函式回傳指標型別', 'int 變數沒有記憶體位址', '編譯器會強制轉成 void*'],
        answer: 0,
        explain: '區域變數位於堆疊 (Stack)，函式返回即失效；需改用 malloc 或直接傳值回傳。'
      },
      {
        sec: 'Ch8 指標陣列 vs 二維陣列',
        q: 'const char *b[3] = {"hello", "welcome", "fine"}; 下列何者「合法」？',
        options: ['b[0] = "apple";（更換指標指向）', 'b[2][1] = \'x\';（修改字串常數內單一字元）', 'free(b);', 'sizeof(b) 等於三個字串總字元數'],
        answer: 0,
        explain: '指標陣列指向唯讀字串常數不可改字元，但可更換指標指向！'
      },
      {
        sec: 'Ch8 雙重指標改外部指標（講義 p.111）',
        q: '想在副函式 change() 內讓 main() 的指標 int *p 改指向別的變數，change 的參數型別應宣告為何？',
        options: ['int **q（並在呼叫端傳入 &p）', 'int *q（並在呼叫端傳入 p）', 'int q（並在呼叫端傳入 *p）', 'void *q'],
        answer: 0,
        explain: '傳入單一指標 p 只是複製位址值，改 q = &b 不影響外部 p；必須傳入 &p 並以 int **q 接收！'
      },
      {
        sec: 'Ch8 二維動態陣列釋放',
        q: '釋放雙重指標動態配置的二維陣列 int **a（共 rows 列），正確順序為何？',
        options: ['先用迴圈 free(a[i]) 釋放每一列，最後才 free(a)', '先 free(a)，再用迴圈 free(a[i])', '只需要呼叫一次 free(a) 系統就會全部回收', '呼叫 free(**a)'],
        answer: 0,
        explain: '若先 free(a) 會遺失所有列指標導致 Use-After-Free 與 Memory Leak，必須由內而外釋放！'
      }
    ],
    stc: [
      {
        sec: 'Ch9 結構指標運算子（講義 p.20）',
        q: '已知 struct data *st; 下列哪種寫法存取成員 math 會「編譯錯誤」？',
        options: ['*st.math', 'st->math', '(*st).math', '(&(*st))->math'],
        answer: 0,
        explain: '點運算子 . 優先權高於 *，*st.math 會被解讀為 *(st.math) 而報錯！'
      },
      {
        sec: 'Ch9 自我參考結構（講義 p.25）',
        q: '關於自我參考結構（Self-Referential Structure），下列何者正確？',
        options: ['結構內不可包含自身實體成員，只能包含指向自身結構型別的指標（如 struct node *next）', '結構內可以直接宣告 struct node next; 實體成員', '自我參考結構無法搭配 malloc 使用', '走訪節點時可直接寫 cur++ 移到下一節點'],
        answer: 0,
        explain: '包含自身實體會導致結構大小無限遞迴，故必須使用指標 struct node *next，走訪須用 cur = cur->next。'
      },
      {
        sec: 'Ch9 結構複製與比較',
        q: '已知同型別結構變數 s1、s2，在標準 C 語言中下列何者合法？',
        options: ['s2 = s1;（整包複製所有成員）', 'if (s1 == s2)（直接比較所有成員）', 'if (s1 > s2)', 's1 + s2'],
        answer: 0,
        explain: 'C 語言允許同型別結構直接用 = 指派複製，但不支援直接用 == 比較，必須逐欄位比對。'
      },
      {
        sec: 'Ch9 scanf 與結構指標（講義 p.30）',
        q: '若 pNPC 為指向 struct CharacterInfo { int iHP; char cName[20]; } 的指標，使用 scanf 讀入 iHP 應怎麼寫？',
        options: ['scanf("%d", &pNPC->iHP);', 'scanf("%d", pNPC->iHP);', 'scanf("%d", *pNPC->iHP);', 'scanf("%d", &pNPC.iHP);'],
        answer: 0,
        explain: '-> 優先權高於 &，&pNPC->iHP 取得成員 iHP 的位址。'
      }
    ],
    lab: [
      {
        sec: '實習題 2・動態字串數字和',
        q: '官方實習題 2 測資輸入 "23*T6 &62% r75" 要求輸出 31，程式應如何計算？',
        options: ['用指標走訪每個字元，遇到 \'0\'~\'9\' 就累加單一數字 (*p - \'0\')', '把連續數字組合成 23+6+62+75 相加', '直接對字串呼叫 atoi()', '只加偶數索引的字元'],
        answer: 0,
        explain: '2+3+6+6+2+7+5 = 31！且題目規定主程式必須 malloc、副函式必須用指標運算。'
      },
      {
        sec: '實習題 2・清換行陷阱',
        q: '用 scanf("%d", &n) 讀入長度後，若緊接著要讀入含空白的一行字串，必須先做什麼處理？',
        options: ['呼叫 getchar() 吃掉殘留的換行字元 \\n', '立即呼叫 free()', '把 n 減 1', '不需任何處理'],
        answer: 0,
        explain: 'scanf("%d") 會把換行符留在緩衝區，不先吃掉會導致後續 gets/fgets 直接讀到空行！'
      },
      {
        sec: '實習題 6・遞迴次方',
        q: '呼叫遞迴函式 power(6, 3)（終止條件為 y == 0 回傳 1），power() 總共會被呼叫幾次？',
        options: ['4 次（y = 3, 2, 1, 0）', '3 次', '6 次', '7 次'],
        answer: 0,
        explain: '從 y=3 遞減至 y=0 共進入函式 y + 1 = 4 次。'
      },
      {
        sec: '實習題 7・GCD 遞迴',
        q: '歐幾里得輾轉相除法遞迴式 gcd(p, q)：當 p % q != 0 時，下一步應遞迴呼叫什麼？',
        options: ['gcd(q, p % q)', 'gcd(p, q % p)', 'gcd(p - 1, q - 1)', 'gcd(p / q, q)'],
        answer: 0,
        explain: '輾轉相除法核心定理：gcd(p, q) = gcd(q, p % q)，直到餘數為 0 回傳 q。'
      },
      {
        sec: '實習題 8・大數 11 倍數',
        q: '為何 CPE 10460（11 的倍數）最多 1000 位數的輸入不能用 long long 讀入？',
        options: ['64 位元 long long 最多只能表示約 19 位十進位數字，超過會溢位（Overflow）', 'scanf 不支援 %lld', 'long long 不能做 % 11 運算', '11 的倍數只能用浮點數算'],
        answer: 0,
        explain: '大數必須以 char a[1001] 讀入，再逐字元轉成 a[i] - \'0\' 累加奇偶位差！'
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
      : '剛才答錯的觀念務必記起來，教授紙筆考很常出這些細節陷阱！';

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
