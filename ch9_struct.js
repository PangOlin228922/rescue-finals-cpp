// =========================================================================
// 模式 5：Ch9 結構、typedef 與自我參考鏈結串列（正課純紙筆實戰）
// 題型對齊教授考法：結構複製與鏈結串列輸出追蹤、*st.math 與自我參考改錯、
// Rectangle 四種參數傳遞/malloc/日期比對填空、6~7 選項多選複選
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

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
  // 自由互動沙盒：Linked List 建構器 ＋ . vs -> 與日期結構比較器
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
  // 動態題目產生器
  // =========================================================================
  function makeLinkedListTracePuzzle() {
    const v1 = randInt(5, 18);
    const v2 = randInt(10, 28);
    const v3 = randInt(12, 35);
    const sum = v1 + v2 + v3;
    return {
      type: 'output-input',
      title: '寫出執行結果：鏈結串列節點走訪與指標取值',
      prompt: '根據下方鏈結串列圖示與程式碼，追蹤並填入三項執行結果。',
      mockTitle: '執行結果追蹤：鏈結串列走訪',
      mockPrompt: '依據鏈結串列結構寫出三次 printf 輸出之整數。',
      visualHtml: buildLinkedListSvg([v1, v2, v3]),
      code:
`struct node *p = head;
printf("%d\\n", p->next->data);
int sum = 0;
while (p != NULL) {
    sum += p->data;
    p = p->next;
}
printf("%d\\n", sum);
printf("%d\\n", head->next->next->data);`,
      fields: [
        { label: '第 1 行輸出：p->next->data', accept: [String(v2)], mode: 'num', placeholder: '整數' },
        { label: '第 2 行輸出：所有節點總和 sum', accept: [String(sum)], mode: 'num', placeholder: '整數' },
        { label: '第 3 行輸出：head->next->next->data', accept: [String(v3)], mode: 'num', placeholder: '整數' }
      ],
      hint: `head->data=${v1}，head->next->data=${v2}，head->next->next->data=${v3}，總和 = ${v1}+${v2}+${v3} = ${sum}。`,
      solutionHtml: `第 1 行：<code>${v2}</code>；第 2 行：<code>${sum}</code>；第 3 行：<code>${v3}</code>。`,
      explain: '鏈結串列中 p->next 取得下一個節點指標，可連續串接 head->next->next->data；走訪結束時 p 變成 NULL，head 仍指著第 1 節點。'
    };
  }

  function makeStructPassTracePuzzle() {
    const w0 = randInt(4, 12);
    const h0 = randInt(3, 9);
    const addV = randInt(3, 7);
    const addA = randInt(4, 8);
    // f1(by value) does not change box.w; f2(by address) adds addA to box.w
    const afterF1 = w0;
    const afterF2 = w0 + addA;
    const area = afterF2 * h0;
    return {
      type: 'output-input',
      title: '寫出執行結果：結構傳值 (by value) vs 傳址 (by address)',
      prompt: '追蹤下方程式呼叫 f1(b) 與 f2(&b) 後，寫出印出的三個整數結果。',
      mockTitle: '執行結果追蹤：結構傳值 vs 傳址',
      mockPrompt: '寫出 main() 執行後印出的三個整數。',
      code:
`struct Box { int w; int h; };
void f1(struct Box x) { x.w += ${addV}; }
void f2(struct Box *x) { x->w += ${addA}; }
int main() {
    struct Box b = {${w0}, ${h0}};
    f1(b);
    printf("%d\\n", b.w);
    f2(&b);
    printf("%d %d\\n", b.w, b.w * b.h);
    return 0;
}`,
      fields: [
        { label: '第 1 行輸出（呼叫 f1(b) 後的 b.w）', accept: [String(afterF1)], mode: 'num', placeholder: '整數' },
        { label: '第 2 行輸出（呼叫 f2(&b) 後的 b.w 與面積，以空白隔開）', accept: [`${afterF2} ${area}`], mode: 'output', placeholder: '例如 14 70' }
      ],
      hint: `結構預設傳入 f1(b) 是「傳值複製整份結構」，函式內改 x.w 不影響外部 b.w (${afterF1})；f2(&b) 傳址才會把 b.w 改成 ${w0}+${addA}=${afterF2}！`,
      solutionHtml: `第 1 行：<code>${afterF1}</code><br>第 2 行：<code>${afterF2} ${area}</code>`,
      explain: '結構不同於陣列！結構變數直接傳給函式是「傳值（複製一份）」，想修改原結構必須傳位址 &b（或 C++ 傳參考 &x）。'
    };
  }

  // =========================================================================
  // 靜態精選關卡（Ch9 紙筆必考 15 關）
  // =========================================================================
  const STATIC_LEVELS = {
    1: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: '結構（struct）定義、直接複製與基本觀念（6 選複選題，Ch9 p.4–12）',
      prompt: '已知 struct Student { char name[20]; int score; } s1 = {"Amy", 95}, s2; 下列哪些敘述「正確」？（複選）',
      options: [
        '結構定義尾端的右大括號 } 後面必須加上分號 ;',
        '相同型別的結構變數可直接寫 s2 = s1; 將所有成員的值一次複製過去',
        '在標準 C 語言中，可以直接寫 if (s1 == s2) 比較兩個結構是否完全相等',
        '結構內部可以包含不同資料型別的成員（如 char[]、int、double 甚至另一個 struct）',
        '結構變數直接作為參數傳給函式時（如 f(s1)），屬於 Call by Value（傳值複製）',
        '宣告陣列時每個元素必須同型別，而結構則可把不同型別資料打包成一筆紀錄'
      ],
      answers: [0, 1, 3, 4, 5],
      hint: '只有一項錯！標準 C 語言允許 s2 = s1 複製，但「不支援」直接用 == 比較兩個結構（須逐成員比較）！',
      solutionHtml: '正確答案：<strong>A、B、D、E、F</strong>（僅 C 錯誤，不可寫 s1 == s2）。',
      explain: 'Ch9 紙筆高頻複選題：分號 ;、= 合法、== 不合法、結構傳參預設傳值。'
    }),

    2: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「合法可編譯」的寫法',
      title: '結構存取運算子 . vs -> vs (*st). vs *st. 合法性（7 選複選題，Ch9 p.20）',
      prompt: '已知 struct data { char name[10]; int math; } s1 = {"Tom", 90}, *st = &s1; 下列哪些寫法「合法可編譯」？（複選）',
      mockTitle: '複選題：結構變數與指標成員存取語法',
      mockPrompt: '已知 struct data s1, *st = &s1; 勾選所有合法可編譯的存取寫法。',
      options: [
        's1.math',
        'st->math',
        '(*st).math',
        '*st.math',
        '(&s1)->math',
        'st.math',
        'scanf("%d", &st->math);'
      ],
      answers: [0, 1, 2, 4, 6],
      hint: '兩處編譯錯誤：*st.math 因 . 優先權高於 * 變成 *(st.math) 報錯；st 是指標不可直接用點運算子 st.math！而 -> 優先權高於 &，故 &st->math 合法！',
      solutionHtml: '正確答案：<strong>A、B、C、E、G</strong>。<br>D 錯（少括號，應為 (*st).math）；F 錯（指標須用 ->）。',
      explain: 'Ch9 p.20 教授紅字特別標註：*st.math // error！因為 . 與 -> 優先權皆高於 * 與 &。'
    }),

    3: () => ({
      type: 'output-input',
      title: '寫出執行結果：結構直接複製 s2 = s1 與巢狀結構（Ch9 講義 p.10 & p.12 原題）',
      prompt: '追蹤下方巢狀結構複製與修改過程，寫出兩行 printf 的精確輸出結果。',
      code:
`struct Date { int month; int day; };
struct Student { char name[10]; int score; struct Date bd; };
int main() {
    struct Student s1 = {"Amy", 88, {5, 12}}, s2;
    s2 = s1;
    s2.score = 95;
    s2.bd.day = 20;
    printf("%s %d %d/%d\\n", s1.name, s1.score, s1.bd.month, s1.bd.day);
    printf("%s %d %d/%d\\n", s2.name, s2.score, s2.bd.month, s2.bd.day);
    return 0;
}`,
      fields: [
        { label: '第 1 行輸出（s1 的資料）', accept: ['Amy 88 5/12'], mode: 'output', placeholder: '例如 Amy 88 5/12' },
        { label: '第 2 行輸出（s2 的資料）', accept: ['Amy 95 5/20'], mode: 'output', placeholder: '例如 Amy 95 5/20' }
      ],
      hint: 's2 = s1 會將 s1 所有成員（包含 name 字元陣列與巢狀 bd）完整深拷貝一份給 s2，之後改動 s2 完全不會影響 s1！',
      solutionHtml: '第 1 行：<code>Amy 88 5/12</code><br>第 2 行：<code>Amy 95 5/20</code>',
      explain: '結構間的 = 指派是獨立複製所有欄位（連內含的 char name[10] 與巢狀 struct Date 也一起複製），s1 與 s2 互不干擾。'
    }),

    4: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '找錯改錯：struct 漏分號與 *st.math 優先權錯誤（Ch9 講義 p.20 原題）',
      prompt: '下方程式存在 2 處編譯錯誤（分別在第 4 行與第 6 行）。請指出漏掉的符號並寫出修正後的寫法。',
      mockTitle: '找錯與改錯：struct 定義與 *st.math 錯誤（Ch9 p.20）',
      mockPrompt: '找出第 4 行與第 6 行的編譯錯誤並修正。',
      code:
`struct data {
    char name[10];
    int math;
}
void display(struct data *st) {
    printf("%s %d\\n", st->name, *st.math);
}`,
      fields: [
        { label: '(1) 第 4 行右大括號後漏掉了哪一個必要符號？', accept: [';'], mode: 'output', placeholder: '單一符號' },
        { label: '(2) 第 6 行造成編譯錯誤的表示式為何？', accept: ['*st.math'], mode: 'code', placeholder: '寫出該表示式' },
        { label: '(3) 將該錯誤表示式修正為合法寫法（兩種等價寫法任選其一）', accept: ['(*st).math', 'st->math'], mode: 'code', placeholder: '例如 st->math 或 (*st).math' }
      ],
      hint: 'struct 結尾必加分號 ;；*st.math 因為 . 先算導致編譯錯誤，須改為 (*st).math 或 st->math！',
      solutionHtml: '(1) <code>;</code>；(2) <code>*st.math</code>；(3) <code>(*st).math</code> 或 <code>st->math</code>。',
      explain: 'Ch9 p.20 講義直接用註解標出 /* *st.math error */，是最經典的紙筆改錯題！'
    }),

    5: () => ({
      type: 'code-blank',
      title: '程式填空：typedef 自訂資料型別別名（Ch9 講義 p.17–18 原題）',
      prompt: '使用 typedef 將 struct data 定義為新型別別名 SCORE，並在函式與主程式中使用該別名。',
      code:
`struct data {
    char name[10];
    int math;
};
__BLANK_0__ struct data __BLANK_1__;

void show(__BLANK_2__ *st) {
    printf("%s: %d\\n", st->name, __BLANK_3__);
}`,
      tokens: ['typedef', 'SCORE', 'st->math', '(*st).math', 'define', '*st.math'],
      blanks: [
        { accept: ['typedef'], width: 10 },
        { accept: ['SCORE'], width: 10 },
        { accept: ['SCORE', 'struct data'], width: 12 },
        { accept: ['st->math', '(*st).math'], width: 12 }
      ],
      hint: '語法為 typedef 原型別 新別名;，宣告後即可直接寫 SCORE *st 取代冗長的 struct data *st！',
      solutionHtml: '(1) <code>typedef</code>，(2) <code>SCORE</code>，(3) <code>SCORE</code>，(4) <code>st->math</code>（或 <code>(*st).math</code>）。',
      explain: 'typedef 不是產生新記憶體，而是替既有資料型別取一個更簡短好讀的別名。'
    }),

    6: () => ({
      type: 'code-blank',
      title: '程式填空：Rectangle 傳參考與傳址四種寫法（Ch9 講義 p.22–23 原題）',
      prompt: '補完計算長方體體積的三種參數傳遞寫法（傳參考、傳址 ->、傳址 (*a).）與主程式呼叫方式。',
      mockTitle: '程式填空：Rectangle 傳參考與傳址（Ch9 p.23）',
      mockPrompt: '補完 call_by_reference、call_by_address 與 call_by_address_2 的四處空白。',
      code:
`struct Rectangle { int l, w, h; };
int call_by_reference(Rectangle __BLANK_0__) {
    return a.l * a.w * a.h;
}
int call_by_address(Rectangle *a) {
    return __BLANK_1__;
}
int call_by_address_2(Rectangle *a) {
    return __BLANK_2__;
}
// 主程式呼叫 call_by_address 傳入結構變數 r：
int v = call_by_address(__BLANK_3__);`,
      tokens: ['&a', 'a->l * a->w * a->h', '(*a).l * (*a).w * (*a).h', '&r', '*a', 'r'],
      blanks: [
        { accept: ['&a'], width: 8 },
        { accept: ['a->l*a->w*a->h'], width: 20 },
        { accept: ['(*a).l*(*a).w*(*a).h'], width: 24 },
        { accept: ['&r'], width: 8 }
      ],
      hint: 'C++ 傳參考參數為 &a；傳址可用 a->l 或 (*a).l，呼叫端必須加取址符號 &r！',
      solutionHtml: '(1) <code>&a</code>，(2) <code>a->l * a->w * a->h</code>，(3) <code>(*a).l * (*a).w * (*a).h</code>，(4) <code>&r</code>。',
      explain: 'Ch9 p.23 講義經典對照表：傳址呼叫傳遞指標僅佔 8 bytes，遠比傳值複製整個大型結構更省記憶體與時間！'
    }),

    7: () => makeStructPassTracePuzzle(),

    8: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '找錯改錯：自我參考結構不可包含自身實體（Ch9 講義 p.25 原題）',
      prompt: '下方自我參考結構會導致編譯錯誤（結構大小無限遞迴）。請指出錯誤行號並修正為合法指標成員。',
      mockTitle: '找錯與改錯：自我參考結構錯誤（Ch9 p.25）',
      mockPrompt: '指出錯誤行號並修正為合法自我參考指標宣告。',
      code:
`struct employee2 {
    char firstName[20];
    struct employee2 person;
};`,
      fields: [
        { label: '(1) 造成編譯錯誤的行號是第幾行？', accept: ['3'], mode: 'num', placeholder: '行號' },
        { label: '(2) 將第 3 行修正為合法的自我參考指標宣告', accept: ['struct employee2 *person;', 'struct employee2 *person', 'struct employee2 *ePtr;', 'struct employee2 *ePtr'], mode: 'code', placeholder: '例如 struct employee2 *person;' }
      ],
      hint: '結構不能在內部直接塞入另一個完整自身實體（編譯器無法決定 sizeof），必須改為「指向自身結構的指標」*person！',
      solutionHtml: '(1) 第 <code>3</code> 行；(2) <code>struct employee2 *person;</code>（加上指標星號 <code>*</code>）。',
      explain: 'Ch9 p.25 原題！指標的大小固定（4 或 8 bytes），因此包含自身型別指標完全合法，這也是鏈結串列的基礎。'
    }),

    9: () => ({
      type: 'code-blank',
      title: '程式填空：malloc 動態配置結構與 scanf 讀成員（Ch9 講義 p.30 原題）',
      prompt: '動態配置一個 struct CharacterInfo 空間，讀入名稱與血量 iHP，最後釋放記憶體。',
      mockTitle: '程式填空：malloc 動態結構與 &pNPC->iHP（Ch9 p.30）',
      mockPrompt: '補完動態配置結構、讀取成員與釋放的四處空白。',
      code:
`struct CharacterInfo { char cName[20]; int iHP; };
struct CharacterInfo *pNPC;
pNPC = (struct CharacterInfo *)malloc(__BLANK_0__);
scanf("%s", __BLANK_1__);
scanf("%d", __BLANK_2__);
printf("%s HP=%d\\n", pNPC->cName, pNPC->iHP);
__BLANK_3__(pNPC);`,
      tokens: ['sizeof(struct CharacterInfo)', 'pNPC->cName', '&pNPC->iHP', 'free', 'pNPC->iHP', '&pNPC->cName'],
      blanks: [
        { accept: ['sizeof(struct CharacterInfo)', 'sizeof(*pNPC)'], width: 27 },
        { accept: ['pNPC->cName', '(*pNPC).cName'], width: 15 },
        { accept: ['&pNPC->iHP', '&(pNPC->iHP)', '&(*pNPC).iHP'], width: 15 },
        { accept: ['free'], width: 8 }
      ],
      hint: 'cName 是字元陣列本身即位址（不加 &）；iHP 是整數必須取址 &pNPC->iHP（-> 優先權高於 &）！',
      solutionHtml: '(1) <code>sizeof(struct CharacterInfo)</code>，(2) <code>pNPC->cName</code>，(3) <code>&pNPC->iHP</code>，(4) <code>free</code>。',
      explain: 'Ch9 p.30 講義原題：牢記 &pNPC->iHP 等價於 &(pNPC->iHP)，是讀取結構指標內一般成員的標準寫法。'
    }),

    10: () => ({
      type: 'code-blank',
      title: '程式填空：鏈結串列節點定義與走訪加總（Ch9 講義 p.26–27）',
      prompt: '補完鏈結串列自我參考節點定義與走訪所有節點計算總和的 while 迴圈。',
      mockTitle: '程式填空：鏈結串列節點與走訪迴圈',
      mockPrompt: '補完自我參考指標成員與走訪累加的四處空白。',
      code:
`struct node {
    int data;
    __BLANK_0__;
};
int sumList(struct node *head) {
    int sum = 0;
    struct node *cur = head;
    while (__BLANK_1__) {
        sum += __BLANK_2__;
        cur = __BLANK_3__;
    }
    return sum;
}`,
      tokens: ['struct node *next', 'cur != NULL', 'cur->data', 'cur->next', 'struct node next', 'cur++'],
      blanks: [
        { accept: ['struct node *next'], width: 19 },
        { accept: ['cur!=NULL', 'cur!=0', 'cur'], width: 13 },
        { accept: ['cur->data', '(*cur).data'], width: 12 },
        { accept: ['cur->next', '(*cur).next'], width: 12 }
      ],
      hint: '鏈結串列各節點不保證在連續記憶體中，絕對不能寫 cur++，必須寫 cur = cur->next 跳到下一節點！',
      solutionHtml: '(1) <code>struct node *next</code>，(2) <code>cur != NULL</code>，(3) <code>cur->data</code>，(4) <code>cur->next</code>。',
      explain: '走訪鏈結串列三大固定句型：cur != NULL、讀 cur->data、移動 cur = cur->next。'
    }),

    11: () => makeLinkedListTracePuzzle(),

    12: () => ({
      type: 'code-blank',
      title: '程式填空：兩筆日期結構比較 Before / After / Same（Ch9 講義 p.32 原題）',
      prompt: '比較日期 A 與日期 B 的先後順序（先比年 y、再比月 m、最後比日 d），補完 check 函式條件式。',
      mockTitle: '程式填空：日期結構先後比對 check(A, B)',
      mockPrompt: '依據先年、次月、後日順序，補完日期比較函式的四個判斷條件。',
      code:
`typedef struct { int d, m, y; } Date;
void check(Date A, Date B) {
    if (__BLANK_0__) printf("Before\\n");
    else if (__BLANK_1__) printf("After\\n");
    else if (__BLANK_2__) printf("Before\\n");
    else if (A.m > B.m) printf("After\\n");
    else if (__BLANK_3__) printf("Before\\n");
    else if (A.d > B.d) printf("After\\n");
    else printf("Same\\n");
}`,
      tokens: ['A.y < B.y', 'A.y > B.y', 'A.m < B.m', 'A.d < B.d', 'A < B', 'A.y == B.y'],
      blanks: [
        { accept: ['A.y<B.y', 'B.y>A.y'], width: 12 },
        { accept: ['A.y>B.y', 'B.y<A.y'], width: 12 },
        { accept: ['A.m<B.m', 'B.m>A.m'], width: 12 },
        { accept: ['A.d<B.d', 'B.d>A.d'], width: 12 }
      ],
      hint: '結構不能寫 A < B，必須依序先比年份 A.y、平手再比月份 A.m、再平手最後比日期 A.d！',
      solutionHtml: '(1) <code>A.y < B.y</code>，(2) <code>A.y > B.y</code>，(3) <code>A.m < B.m</code>，(4) <code>A.d < B.d</code>。',
      explain: 'Ch9 p.32 原題同時也是實習期末考第 5 題！讀入 dd/mm/yyyy 時搭配 scanf("%d/%d/%d", &A.d, &A.m, &A.y) 即可。'
    }),

    13: () => ({
      type: 'code-blank',
      title: '程式填空：struct Product 陣列找最貴與最便宜商品（實習題庫第 4 題）',
      prompt: '補完走訪 5 項產品結構陣列 items[5]，記錄最貴索引 maxIdx 與最便宜索引 minIdx 的關鍵敘述。',
      mockTitle: '程式填空：結構陣列搜尋最貴與最便宜商品',
      mockPrompt: '補完 struct Product 陣列比對價格與印出名稱的四處空白。',
      code:
`struct Product { char name[15]; int price; };
int maxIdx = 0, minIdx = 0;
for (int i = 1; i < 5; i++) {
    if (__BLANK_0__) maxIdx = i;
    if (__BLANK_1__) minIdx = i;
}
printf("最貴:%s %d\\n", __BLANK_2__, items[maxIdx].price);
printf("最便宜:%s %d\\n", __BLANK_3__, items[minIdx].price);`,
      tokens: ['items[i].price > items[maxIdx].price', 'items[i].price < items[minIdx].price', 'items[maxIdx].name', 'items[minIdx].name', 'items[i] > items[maxIdx]'],
      blanks: [
        { accept: ['items[i].price>items[maxIdx].price', 'items[maxIdx].price<items[i].price'], width: 28 },
        { accept: ['items[i].price<items[minIdx].price', 'items[minIdx].price>items[i].price'], width: 28 },
        { accept: ['items[maxIdx].name'], width: 18 },
        { accept: ['items[minIdx].name'], width: 18 }
      ],
      hint: '結構陣列第 i 格的價格成員為 items[i].price，名稱成員為 items[maxIdx].name。',
      solutionHtml: '(1) <code>items[i].price > items[maxIdx].price</code>，(2) <code>items[i].price < items[minIdx].price</code>，(3) <code>items[maxIdx].name</code>，(4) <code>items[minIdx].name</code>。',
      explain: '使用結構陣列可把每筆商品的名稱與單價綁定在一起，比平行陣列更不易出錯。'
    }),

    14: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: '陣列 vs 鏈結串列與自我參考結構觀念（7 選複選題，Ch9 p.24–30）',
      prompt: '比較靜態陣列與動態鏈結串列（Linked List），下列哪些敘述「正確」？（複選）',
      mockTitle: '複選題：陣列 vs 鏈結串列與自我參考結構',
      mockPrompt: '請勾選所有正確的結構與鏈結串列觀念。',
      options: [
        '自我參考結構內部不能包含自身結構實體，只能包含指向自身結構型別的指標（如 struct node *next）',
        '陣列元素在記憶體中佔用連續空間，可用 a[k] 直接隨機存取任意位置',
        '鏈結串列各節點可分散於記憶體不同位置，靠指標 next 彼此串接',
        '鏈結串列在已知位置插入或刪除節點時，只需更改指標指向，不須搬移大量後續資料',
        '鏈結串列尾端節點的 next 指標通常設為 NULL，代表串列結束',
        '走訪鏈結串列時，可以寫 cur++ 讓指標自動移動到下一個節點',
        '使用 malloc 配置鏈結串列節點時，用完後應逐一釋放各節點避免記憶體洩漏'
      ],
      answers: [0, 1, 2, 3, 4, 6],
      hint: '只有一項錯！鏈結串列節點不是連續記憶體，絕不可用 cur++ 移動，必須用 cur = cur->next！',
      solutionHtml: '正確答案：<strong>A、B、C、D、E、G</strong>（僅 F 錯誤，須用 cur = cur->next）。',
      explain: 'Ch9 p.24–27 核心觀念：陣列連續快查、鏈結串列動態好插刪且以 NULL 收尾。'
    }),

    15: () => ({
      type: 'output-input',
      title: '寫出執行結果：鏈結串列指標改接與刪除中間節點追蹤',
      prompt: '追蹤三個節點 n1(10) → n2(20) → n3(30) 經過指標改接與修改欄位後的最終輸出結果。',
      code:
`struct node { int data; struct node *next; };
struct node n3 = {30, NULL};
struct node n2 = {20, &n3};
struct node n1 = {10, &n2};
struct node *head = &n1;
head->next->data += 5;
head->next = head->next->next;
for (struct node *p = head; p != NULL; p = p->next)
    printf("%d ", p->data);
printf("\\n%d\\n", n2.data);`,
      fields: [
        { label: '第 1 行輸出（for 迴圈印出的節點資料，以空白隔開）', accept: ['10 30'], mode: 'output', placeholder: '例如 10 30' },
        { label: '第 2 行輸出（n2.data 的數值）', accept: ['25'], mode: 'num', placeholder: '整數' }
      ],
      hint: 'head->next->data += 5 先把 n2.data 從 20 改成 25；接著 head->next = head->next->next 讓 n1.next 直接連到 n3（跳過 n2）！',
      solutionHtml: '第 1 行：<code>10 30</code><br>第 2 行：<code>25</code>',
      explain: '這就是鏈結串列刪除中間節點的核心動作：prev->next = target->next，原節點 n2 雖被跳過但本身資料已被改成 25。'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pick = lv % 5;
    if (pick === 0) return makeLinkedListTracePuzzle();
    if (pick === 1) return makeStructPassTracePuzzle();
    if (pick === 2) return STATIC_LEVELS[2]();
    if (pick === 3) return STATIC_LEVELS[12]();
    return STATIC_LEVELS[14]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'struct_ops') return STATIC_LEVELS[2]();
    if (id === 'struct_debug') return STATIC_LEVELS[4]();
    if (id === 'struct_pass') return STATIC_LEVELS[6]();
    if (id === 'struct_pass_trace') return makeStructPassTracePuzzle();
    if (id === 'self_ref_debug') return STATIC_LEVELS[8]();
    if (id === 'struct_malloc') return STATIC_LEVELS[9]();
    if (id === 'll_walk') return STATIC_LEVELS[10]();
    if (id === 'll_trace') return makeLinkedListTracePuzzle();
    if (id === 'date_cmp') return STATIC_LEVELS[12]();
    if (id === 'product_arr') return STATIC_LEVELS[13]();
    if (id === 'll_multi') return STATIC_LEVELS[14]();
    return makeLinkedListTracePuzzle();
  }

  function levelTag(lv) {
    const tags = {
      1: '6選複選', 2: '7選複選', 3: '複製追蹤', 4: '改錯原題', 5: 'typedef',
      6: '傳參四法', 7: '傳值傳址', 8: '自我參考', 9: 'malloc填', 10: '走訪填空',
      11: '串列追蹤', 12: '日期比對', 13: '商品結構', 14: '7選複選', 15: '改接追蹤'
    };
    return tags[lv] || '紙筆綜合';
  }

  const mod = E.createModule({
    id: 'stc',
    containerId: 'subject-stc',
    title: 'Ch9 結構、typedef 與自我參考鏈結串列（正課純紙筆）',
    subtitle: 'struct 複製追蹤、*st.math 與自我參考改錯、Rectangle 傳參與日期填空、6～7 選項複選題',
    storageKey: 'cpp_prog_stc_v1',
    worldNames: [
      '世界 1：Ch9 結構與鏈結串列紙筆精選（15 關）',
      '世界 2：Ch9 無限變體實戰演練'
    ],
    levelTag,
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });

  window.StructModule = mod;
})();
