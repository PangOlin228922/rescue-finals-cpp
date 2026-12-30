// =========================================================================
// 模式 5：Ch9 結構與自訂資料型別（struct、. vs ->、typedef、自我參考結構、日期比較）
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

  // 繪製 Linked List SVG
  function buildLinkedListSvg(values) {
    const stepX = 128;
    const width = Math.max(420, 90 + values.length * stepX + 70);
    let body = `
      <defs>
        <marker id="ll-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
        </marker>
      </defs>
      <text x="20" y="64" font-size="13" font-weight="800" fill="#1e3a8a">head</text>
      <line x1="56" y1="60" x2="86" y2="60" stroke="#2563eb" stroke-width="2.5" marker-end="url(#ll-arr)" />
    `;
    values.forEach((v, idx) => {
      const x = 90 + idx * stepX;
      body += `
        <rect x="${x}" y="36" width="54" height="48" rx="6" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2" />
        <rect x="${x + 54}" y="36" width="42" height="48" rx="6" fill="#ffffff" stroke="#1d4ed8" stroke-width="2" />
        <text x="${x + 27}" y="53" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">data</text>
        <text x="${x + 27}" y="73" text-anchor="middle" font-size="16" font-weight="900" fill="#0f172a">${v}</text>
        <text x="${x + 75}" y="53" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">next</text>
        <circle cx="${x + 75}" cy="68" r="4" fill="#2563eb" />
        <line x1="${x + 79}" y1="68" x2="${x + stepX - 4}" y2="68" stroke="#2563eb" stroke-width="2.2" marker-end="url(#ll-arr)" />
      `;
    });
    const endX = 90 + values.length * stepX + 4;
    body += `<text x="${endX}" y="72" font-size="14" font-weight="900" fill="#dc2626">NULL</text>`;
    return `<div class="svg-box"><svg viewBox="0 0 ${width} 112" width="${width}" height="112">${body}</svg></div>`;
  }

  // =========================================================================
  // 自由互動沙盒：Struct 成員存取語法檢查 ＋ Linked List 建構器 ＋ 日期比較器
  // =========================================================================
  function buildSandbox(container) {
    container.innerHTML = `
      <div class="sub-tabs" style="padding-top:0;border-top:none;">
        <button type="button" class="sub-tab-btn active" data-sb="ll">🔗 自我參考結構 Linked List 建構器</button>
        <button type="button" class="sub-tab-btn" data-sb="syntax">⚙️ . vs -> 與日期結構比較測試</button>
      </div>
      <div data-sb-body="ll"></div>
      <div data-sb-body="syntax" class="hidden"></div>
    `;

    const tabs = container.querySelectorAll('[data-sb]');
    tabs.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sb;
        tabs.forEach(t => t.classList.toggle('active', t === btn));
        container.querySelectorAll('[data-sb-body]').forEach(p => {
          p.classList.toggle('hidden', p.dataset.sbBody !== key);
        });
      });
    });

    // --- Tab 1: Linked List 建構器 ---
    const llBox = container.querySelector('[data-sb-body="ll"]');
    let llVals = [10, 25, 40];

    function renderLL() {
      const sum = llVals.reduce((a, b) => a + b, 0);
      llBox.innerHTML = `
        <div class="sandbox-panel">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <h3>自我參考結構：struct node { int data; struct node *next; };</h3>
            <div class="controls-group">
              <button type="button" class="btn primary" data-ll-add ${llVals.length >= 5 ? 'disabled' : ''}>＋ 新增尾端節點</button>
              <button type="button" class="btn danger" data-ll-pop ${llVals.length <= 1 ? 'disabled' : ''}>− 刪除尾端節點</button>
            </div>
          </div>
          ${buildLinkedListSvg(llVals)}
          <div class="code-shell"><pre>for (struct node *cur = head; cur != NULL; cur = cur->next)
    printf("%d -> ", cur->data);
// 輸出：${llVals.join(' -> ')} -> NULL  (總和 = ${sum})</pre></div>
        </div>
      `;
      llBox.querySelector('[data-ll-add]').addEventListener('click', () => {
        llVals.push((llVals[llVals.length - 1] || 0) + 15);
        renderLL();
      });
      llBox.querySelector('[data-ll-pop]').addEventListener('click', () => {
        if (llVals.length > 1) { llVals.pop(); renderLL(); }
      });
    }
    renderLL();

    // --- Tab 2: . vs -> 對照與日期比較器 ---
    const sxBox = container.querySelector('[data-sb-body="syntax"]');
    let d1 = { d: 15, m: 12, y: 2026 };
    let d2 = { d: 28, m: 12, y: 2026 };

    function cmpDate(a, b) {
      if (a.y !== b.y) return a.y < b.y ? 'Before' : 'After';
      if (a.m !== b.m) return a.m < b.m ? 'Before' : 'After';
      if (a.d !== b.d) return a.d < b.d ? 'Before' : 'After';
      return 'Same';
    }

    function renderSX() {
      const verdict = cmpDate(d1, d2);
      sxBox.innerHTML = `
        <div class="sandbox-grid">
          <div class="sandbox-panel">
            <h3>結構變數 vs 結構指標存取對照</h3>
            <table class="grid-table">
              <thead><tr><th>語法</th><th>狀態</th><th>說明</th></tr></thead>
              <tbody>
                <tr><td class="mono">r.l</td><td style="color:#15803d;font-weight:800;">✓ 合法</td><td>r 為 struct 實體變數</td></tr>
                <tr><td class="mono">p->l</td><td style="color:#15803d;font-weight:800;">✓ 合法</td><td>p 為 struct 指標（最常用）</td></tr>
                <tr><td class="mono">(*p).l</td><td style="color:#15803d;font-weight:800;">✓ 合法</td><td>先括號解參考再取成員</td></tr>
                <tr><td class="mono">*p.l</td><td style="color:#dc2626;font-weight:800;">✕ 錯誤</td><td>. 優先權高於 *，變 *(p.l)！</td></tr>
              </tbody>
            </table>
          </div>
          <div class="sandbox-panel">
            <h3>日期結構比較測試器（dd/mm/yyyy）</h3>
            <div style="font-size:12.5px;display:flex;flex-direction:column;gap:8px;">
              <div>日期 1 (d/m/y)：
                <input type="number" class="cell-input" style="width:54px;" data-d="1d" value="${d1.d}" /> /
                <input type="number" class="cell-input" style="width:54px;" data-d="1m" value="${d1.m}" /> /
                <input type="number" class="cell-input" style="width:72px;" data-d="1y" value="${d1.y}" />
              </div>
              <div>日期 2 (d/m/y)：
                <input type="number" class="cell-input" style="width:54px;" data-d="2d" value="${d2.d}" /> /
                <input type="number" class="cell-input" style="width:54px;" data-d="2m" value="${d2.m}" /> /
                <input type="number" class="cell-input" style="width:72px;" data-d="2y" value="${d2.y}" />
              </div>
            </div>
            <div class="pill-info" style="font-size:14px;">比較順序：先比年 y → 再比月 m → 最後比日 d ⇒ 結果：<strong>${verdict}</strong></div>
          </div>
        </div>
      `;
      sxBox.querySelectorAll('[data-d]').forEach(inp => {
        inp.addEventListener('change', e => {
          const val = Number(e.target.value) || 1;
          const k = inp.dataset.d;
          if (k === '1d') d1.d = val; else if (k === '1m') d1.m = val; else if (k === '1y') d1.y = val;
          if (k === '2d') d2.d = val; else if (k === '2m') d2.m = val; else if (k === '2y') d2.y = val;
          renderSX();
        });
      });
    }
    renderSX();
  }

  // =========================================================================
  // 關卡題庫（Ch9 全重點）
  // =========================================================================
  const STATIC_LEVELS = {
    1: () => ({
      type: 'choice',
      title: '結構基本特性與直接指派複製',
      prompt: '已知 struct Student { char name[20]; int score; } s1 = {"Amy", 95}, s2; 下列敘述何者「正確」？',
      options: [
        '可以直接寫 s2 = s1; 將 s1 所有成員的值一次複製給 s2',
        '結構定義尾端的右大括號 } 後面不需要分號 ;',
        '結構變數不可作為函式參數或回傳值',
        's1 == s2 可以直接比較兩個結構的所有成員是否相等'
      ],
      answer: 0,
      hint: '相同型態的結構可以用 = 直接整包複製，但不能用 == 直接比較！且 struct 定義結尾必須有分號 ;。',
      solutionHtml: '答案：(A)。相同結構型別支援直接指派 <code>s2 = s1;</code>，但不支援 <code>s1 == s2</code>。',
      explain: 'struct 定義末尾務必加分號；相同型別結構可直接用 = 複製所有成員。'
    }),
    2: () => ({
      type: 'match',
      title: '結構存取運算子 . vs -> vs (*p). vs *p. 語法判定',
      prompt: '已知 struct Rect { int l, w; } r = {5, 3}, *p = &r; 判斷下列四種寫法是否合法與其意義。',
      mockTitle: '結構指標成員存取語法判斷',
      mockPrompt: '已知 struct Rect { int l, w; } r = {5, 3}, *p = &r; 為每個表示式選擇正確判定。',
      choices: ['合法：透過變數存取 l（值為 5）', '合法：透過指標以 -> 存取 l（值為 5）', '合法：先解參考再以 . 存取 l（值為 5）', '編譯錯誤：. 優先權高於 *'],
      items: [
        { left: 'r.l', answer: '合法：透過變數存取 l（值為 5）' },
        { left: 'p->l', answer: '合法：透過指標以 -> 存取 l（值為 5）' },
        { left: '(*p).l', answer: '合法：先解參考再以 . 存取 l（值為 5）' },
        { left: '*p.l', answer: '編譯錯誤：. 優先權高於 *' }
      ],
      hint: '點運算子 . 的優先權高於 *，所以 *p.l 會被編譯器解讀成 *(p.l) 而報錯！',
      solutionHtml: 'r.l、p->l、(*p).l 皆合法（得 5）；<code>*p.l</code> 編譯錯誤！',
      explain: '透過指標存取結構成員，最推薦使用 p->field，或明確加括號 (*p).field。'
    }),
    3: () => ({
      type: 'code-blank',
      title: '巢狀結構（Nested Structure）與結構陣列存取',
      prompt: '存取第 i 位學生的「出生月份」以及「第 0 科成績」，並用 typedef 替 struct data 建立別名 SCORE。',
      code:
`struct date { int year, month, day; };
struct data {
    struct date birthday;
    int iScore[3];
};
__BLANK_0__ struct data SCORE;

SCORE stu[5];
// 讀取第 i 位學生的出生月份與第 0 科成績
int m = stu[i].__BLANK_1__;
int s0 = stu[i].__BLANK_2__;`,
      tokens: ['typedef', 'birthday.month', 'iScore[0]', 'date.month', 'birthday->month'],
      blanks: [
        { accept: ['typedef'], width: 10 },
        { accept: ['birthday.month'], width: 18 },
        { accept: ['iScore[0]'], width: 14 }
      ],
      hint: 'stu[i] 與 birthday 都是實體結構變數（非指標），所以一路使用 . 存取！',
      solutionHtml: '(1) <code>typedef</code>，(2) <code>birthday.month</code>，(3) <code>iScore[0]</code>。',
      explain: '巢狀結構依序由外而內使用成員名稱（而非型別名 date）存取：stu[i].birthday.month。'
    }),
    4: () => ({
      type: 'code-blank',
      title: '結構傳入函式三種寫法（傳值 / 傳參考 / 傳址）',
      prompt: '補完 Ch9 講義經典 Rectangle 體積計算的三個函式：傳值、C++ 傳參考、傳址指標。',
      mockTitle: '結構三種參數傳遞寫法填空',
      mockPrompt: '補完傳值、傳參考與傳址三種方式計算 struct Rectangle 體積的回傳敘述。',
      code:
`struct Rectangle { int l, w, h; };
int volume1(struct Rectangle a)  { return __BLANK_0__; } // 傳值
int volume2(struct Rectangle &a) { return __BLANK_1__; } // C++ 傳參考
int volume3(struct Rectangle *a) { return __BLANK_2__; } // 傳址指標`,
      tokens: ['a.l * a.w * a.h', 'a->l * a->w * a->h', '(*a).l * (*a).w * (*a).h'],
      blanks: [
        { accept: ['a.l*a.w*a.h'], width: 18 },
        { accept: ['a.l*a.w*a.h'], width: 18 },
        { accept: ['a->l*a->w*a->h', '(*a).l*(*a).w*(*a).h'], width: 22 }
      ],
      hint: '傳參考（&a）在函式內仍然當作一般變數使用 . 存取；只有傳址指標（*a）才用 ->！',
      solutionHtml: 'volume1: <code>a.l * a.w * a.h</code>；volume2: <code>a.l * a.w * a.h</code>；volume3: <code>a->l * a->w * a->h</code>。',
      explain: 'C++ 傳參考既省去複製大結構的開銷，又保留 . 的簡潔寫法；C 語言則用傳址搭配 ->。'
    }),
    5: () => ({
      type: 'choice',
      title: '自我參考結構（Self-Referential Structure）定義規則',
      prompt: '欲建立鏈結串列（Linked List）的節點結構，下列哪一個定義「合法」？',
      options: [
        'struct node { int data; struct node *next; };',
        'struct node { int data; struct node next; };',
        'struct node { int data; node next; };',
        'struct node { int data; int *next; }; // 無法直接指向下一個 struct node'
      ],
      answer: 0,
      hint: '結構不能包含「自身實體」（否則大小會無限大！），只能包含「指向自身型別的指標」！',
      solutionHtml: '答案：(A) <code>struct node { int data; struct node *next; };</code>。',
      explain: '指標大小固定（4 或 8 bytes），因此結構內可以宣告指向自身型別的指標 struct node *next。'
    }),
    6: () => ({
      type: 'code-blank',
      title: '動態配置結構與 scanf 讀入成員（Ch9 遊戲角色範例）',
      prompt: '使用 malloc 動態配置一個 struct CharacterInfo 結構，讀入其成員 iHP，最後釋放空間。',
      mockTitle: '動態配置結構與成員讀入',
      mockPrompt: '補完動態配置 struct CharacterInfo、以 scanf 讀入 iHP 並釋放記憶體的程式碼。',
      code:
`struct CharacterInfo { char name[20]; int iHP; };
struct CharacterInfo *pNPC;
pNPC = (struct CharacterInfo *)malloc(__BLANK_0__);
scanf("%d", __BLANK_1__);
free(__BLANK_2__);`,
      blanks: [
        { accept: ['sizeof(struct CharacterInfo)', 'sizeof(*pNPC)'], width: 28 },
        { accept: ['&pNPC->iHP', '&(pNPC->iHP)', '&((*pNPC).iHP)'], width: 16 },
        { accept: ['pNPC'], width: 10 }
      ],
      hint: '-> 優先權高於 &，所以取結構指標成員的位址寫 &pNPC->iHP（即 &(pNPC->iHP)）！',
      solutionHtml: '(1) <code>sizeof(struct CharacterInfo)</code>，(2) <code>&pNPC->iHP</code>，(3) <code>pNPC</code>。',
      explain: 'scanf 讀取結構指標的整數成員務必加上 &（&pNPC->iHP）；讀取字元陣列成員 pNPC->name 則不加 &。'
    }),
    7: () => ({
      type: 'code-blank',
      title: '鏈結串列走訪與加總（Linked List Traversal）',
      prompt: '給定串列首指標 head，補完走訪所有節點並累加 data 值的迴圈程式碼。',
      mockTitle: '鏈結串列走訪加總實作',
      mockPrompt: '補完走訪自我參考結構串列並加總所有節點 data 的程式碼。',
      visualHtml: buildLinkedListSvg([12, 30, 8]),
      code:
`int sum = 0;
struct node *cur = head;
while (__BLANK_0__) {
    sum += __BLANK_1__;
    cur = __BLANK_2__;
}`,
      blanks: [
        { accept: ['cur!=NULL', 'NULL!=cur', 'cur'], width: 14 },
        { accept: ['cur->data', '(*cur).data'], width: 14 },
        { accept: ['cur->next', '(*cur).next'], width: 14 }
      ],
      hint: '走訪直到 cur 變成 NULL 為止，每步用 cur->data 取值並往 cur->next 前進！',
      solutionHtml: '(1) <code>cur != NULL</code>，(2) <code>cur->data</code>，(3) <code>cur->next</code>。',
      explain: 'cur = cur->next 是所有鏈結串列演算法最核心的推進語法。'
    }),
    8: () => ({
      type: 'code-blank',
      title: '日期結構比較（dd/mm/yyyy → Before / After / Same）',
      prompt: '補完期末必考題：以 scanf 讀入兩組 dd/mm/yyyy 格式日期，依序比對年→月→日決定輸出。',
      mockTitle: '日期結構讀入與先後比較',
      mockPrompt: '補完日期結構 scanf 格式與年、月、日先後判斷條件。',
      code:
`struct Date { int d, m, y; } a, b;
scanf("%d/%d/%d %d/%d/%d", &a.d, &a.m, &a.y, &b.d, &b.m, &b.y);
if (a.y != b.y)
    printf("%s\\n", (__BLANK_0__) ? "Before" : "After");
else if (__BLANK_1__)
    printf("%s\\n", (a.m < b.m) ? "Before" : "After");
else if (a.d != b.d)
    printf("%s\\n", (__BLANK_2__) ? "Before" : "After");
else
    printf("Same\\n");`,
      blanks: [
        { accept: ['a.y<b.y', 'b.y>a.y'], width: 12 },
        { accept: ['a.m!=b.m', 'b.m!=a.m'], width: 12 },
        { accept: ['a.d<b.d', 'b.d>a.d'], width: 12 }
      ],
      hint: '日期比較口訣：先比年 y，年相同比月 m，月相同比日 d，若全相同則輸出 Same！',
      solutionHtml: '(1) <code>a.y < b.y</code>，(2) <code>a.m != b.m</code>，(3) <code>a.d < b.d</code>。',
      explain: '注意輸入順序是 dd/mm/yyyy（日/月/年），但比較順序必須反過來從年 y 開始比！'
    }),
    9: () => ({
      type: 'output-input',
      title: '結構指標串接節點輸出追蹤',
      prompt: '追蹤下方手動串接三個 struct node 的程式，寫出 printf 輸出的兩個數字（空白隔開）。',
      mockTitle: '自我參考結構串接追蹤',
      mockPrompt: '寫出下方串列程式 printf 輸出的兩個整數（空白隔開）。',
      code:
`struct node { int data; struct node *next; };
struct node n1 = {10, NULL}, n2 = {20, NULL}, n3 = {30, NULL};
n1.next = &n3;
n3.next = &n2;
struct node *p = &n1;
printf("%d %d\\n", p->next->data, p->next->next->data);`,
      fields: [{ label: '程式輸出（兩個整數以空白隔開）', accept: ['30 20'], mode: 'output' }],
      hint: '看清楚串接順序！n1.next 指向 n3 (30)，n3.next 才指向 n2 (20)！',
      solutionHtml: '順序為 n1(10) → n3(30) → n2(20)，故輸出 <code>30 20</code>。',
      explain: '連續使用 -> 可沿著鏈結指標一層層往下跳轉。'
    }),
    10: () => ({
      type: 'code-blank',
      title: '商品結構陣列找出最高與最低價商品',
      prompt: '已知 struct Product { char name[30]; int price; } p[100]; 補完找出最高價索引 maxIdx 與最低價索引 minIdx 的程式碼。',
      mockTitle: '結構陣列最大最小索引搜尋',
      mockPrompt: '補完尋找商品結構陣列中最高價與最低價索引之迴圈程式碼。',
      code:
`int maxIdx = 0, minIdx = 0;
for (int i = 1; i < n; i++) {
    if (p[i].price > __BLANK_0__) maxIdx = __BLANK_1__;
    if (p[i].price < __BLANK_2__) minIdx = i;
}
printf("%s %d\\n", p[maxIdx].name, p[maxIdx].price);`,
      blanks: [
        { accept: ['p[maxIdx].price'], width: 18 },
        { accept: ['i'], width: 8 },
        { accept: ['p[minIdx].price'], width: 18 }
      ],
      hint: '記錄索引 maxIdx / minIdx 比只記價格更方便，因為最後還要印出對應商品的 p[maxIdx].name！',
      solutionHtml: '(1) <code>p[maxIdx].price</code>，(2) <code>i</code>，(3) <code>p[minIdx].price</code>。',
      explain: '存索引值即可同時取得該結構的所有欄位（名稱與價格），非常適合期末上機題！'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pool = [STATIC_LEVELS[2], STATIC_LEVELS[4], STATIC_LEVELS[6], STATIC_LEVELS[7], STATIC_LEVELS[8], STATIC_LEVELS[9], STATIC_LEVELS[10]];
    return pool[(lv - 1) % pool.length]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'struct_ops') return STATIC_LEVELS[2]();
    if (id === 'struct_pass') return STATIC_LEVELS[4]();
    if (id === 'struct_malloc') return STATIC_LEVELS[6]();
    if (id === 'll_walk') return STATIC_LEVELS[7]();
    if (id === 'date_cmp') return STATIC_LEVELS[8]();
    if (id === 'll_trace') return STATIC_LEVELS[9]();
    return STATIC_LEVELS[10]();
  }

  const TAGS = ['結構複製', '.與->', '巢狀結構', '三種傳參', '自我參考', '動態結構', '串列走訪', '日期比較', '串列追蹤', '商品結構'];

  window.StructModule = E.createModule({
    id: 'stc',
    containerId: 'subject-stc',
    title: 'Ch9 結構、自訂型別與自我參考鏈結串列',
    subtitle: '互動建構 Linked List 節點圖與日期結構比較器，徹底掌握 . / ->、typedef 與動態結構配置！',
    storageKey: 'cpp_prog_stc_v1',
    worldNames: ['世界 1：結構與鏈結串列（Ch9）', '世界 2：結構應用大師'],
    levelTag: lv => TAGS[(lv - 1) % TAGS.length],
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });
})();
