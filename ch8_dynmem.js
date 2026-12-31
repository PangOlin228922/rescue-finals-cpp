// =========================================================================
// 模式 4：Ch8（下）動態記憶體、指標陣列與雙重指標（正課純紙筆實戰）
// 題型對齊教授考法：執行結果追蹤、找錯改錯（懸置指標/釋放順序/change(**q)）、
// 程式片段挖空填空、6~7 選項多選複選（已移除下拉配對）
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // =========================================================================
  // 自由互動沙盒：char[4][6] vs char *ptr[4] 比較器 ＋ 二維指標表示法檢視器
  // =========================================================================
  function buildSandbox(container) {
    container.innerHTML = `
      <div class="sub-tabs" style="padding-top:0;border-top:none;">
        <button type="button" class="sub-tab-btn active" data-sb="ptrarr">📊 char[4][6] vs char *ptr[4] 索引排序</button>
        <button type="button" class="sub-tab-btn" data-sb="dptr">🧩 二維指標 *(num+i)+j 與 int **a 配置</button>
      </div>
      <div data-sb-body="ptrarr"></div>
      <div data-sb-body="dptr" class="hidden"></div>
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

    const paBox = container.querySelector('[data-sb-body="ptrarr"]');
    const words = ['Peter', 'Tom', 'John', 'David'];
    let ptrOrder = [0, 1, 2, 3];
    let sorted = false;

    function renderPA() {
      const wasted = words.reduce((acc, w) => acc + (6 - (w.length + 1)), 0);
      const twoDRows = words.map((w, i) => {
        const cells = [];
        for (let c = 0; c < 6; c++) {
          if (c < w.length) cells.push(`<td class="mono">${w[c]}</td>`);
          else if (c === w.length) cells.push(`<td class="mono" style="color:#dc2626;font-weight:800;">\\0</td>`);
          else cells.push(`<td class="mono" style="background:#fee2e2;color:#b91c1c;">浪費</td>`);
        }
        return `<tr><td class="row-head">name[${i}]</td>${cells.join('')}</tr>`;
      }).join('');

      const ptrRows = ptrOrder.map((origIdx, i) => `
        <tr>
          <td class="row-head">ptr[${i}]</td>
          <td class="mono" style="color:#1d4ed8;font-weight:800;">→ 指向 name[${origIdx}]</td>
          <td class="mono" style="font-weight:800;color:#15803d;">"${words[origIdx]}"</td>
        </tr>
      `).join('');

      paBox.innerHTML = `
        <div class="sandbox-panel">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <h3>二維字元陣列 vs 指標陣列（只交換指標不搬動原陣列！）</h3>
            <div class="controls-group">
              <button type="button" class="btn primary" data-pa-sort>${sorted ? '↺ 還原指標順序' : '⇅ 執行指標陣列字典排序'}</button>
            </div>
          </div>
          <div class="sandbox-grid">
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#334155;margin-bottom:6px;">
                char name[4][6]（固定 24 bytes，紅格共浪費 ${wasted} bytes；原陣列永遠不動！）
              </div>
              <div class="table-scroll">
                <table class="grid-table"><tbody>${twoDRows}</tbody></table>
              </div>
            </div>
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#1e3a8a;margin-bottom:6px;">
                char *ptr[4]（排序時只執行 temp=ptr[i]; ptr[i]=ptr[j]; ptr[j]=temp;）
              </div>
              <div class="table-scroll">
                <table class="grid-table">
                  <thead><tr><th>指標元素</th><th>目前指向</th><th>字串內容</th></tr></thead>
                  <tbody>${ptrRows}</tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      `;
      paBox.querySelector('[data-pa-sort]').addEventListener('click', () => {
        if (!sorted) {
          ptrOrder = [0, 1, 2, 3].sort((a, b) => words[a].localeCompare(words[b]));
          sorted = true;
        } else {
          ptrOrder = [0, 1, 2, 3];
          sorted = false;
        }
        renderPA();
      });
    }
    renderPA();

    const dpBox = container.querySelector('[data-sb-body="dptr"]');
    const num = [[10, 20, 30, 40], [50, 60, 70, 80], [90, 100, 110, 120]];
    let selI = 1, selJ = 2;

    function renderDP() {
      const base = 1000;
      const rowAddr = base + selI * 4 * 4;
      const cellAddr = rowAddr + selJ * 4;
      dpBox.innerHTML = `
        <div class="sandbox-panel">
          <h3>int num[3][4] 二維指標表示法檢視器（點擊任意格子查看 4 種表示式）</h3>
          <div class="table-scroll">
            <table class="grid-table">
              <thead><tr><th>列 \\ 行</th><th>j=0</th><th>j=1</th><th>j=2</th><th>j=3</th></tr></thead>
              <tbody>
                ${num.map((row, i) => `
                  <tr>
                    <td class="row-head">i = ${i} (起始 ${base + i * 16})</td>
                    ${row.map((v, j) => `<td><button type="button" class="adj-toggle-btn ${i === selI && j === selJ ? 'is-one' : ''}" style="width:58px;" data-dp="${i},${j}">${v}</button></td>`).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;">
            <div class="mock-stat-card"><span class="mock-stat-label">num + ${selI}  (等價 &num[${selI}])</span><span class="mono" style="font-weight:800;color:#1d4ed8;">第 ${selI} 列位址 = ${rowAddr}</span></div>
            <div class="mock-stat-card"><span class="mock-stat-label">*(num + ${selI})  (等價 num[${selI}])</span><span class="mono" style="font-weight:800;color:#1d4ed8;">&num[${selI}][0] = ${rowAddr}</span></div>
            <div class="mock-stat-card"><span class="mock-stat-label">*(num + ${selI}) + ${selJ}  (等價 &num[${selI}][${selJ}])</span><span class="mono" style="font-weight:800;color:#6d28d9;">元素位址 = ${cellAddr}</span></div>
            <div class="mock-stat-card"><span class="mock-stat-label">*(*(num + ${selI}) + ${selJ})</span><span class="mono" style="font-weight:900;color:#15803d;font-size:17px;">元素值 = ${num[selI][selJ]}</span></div>
          </div>
        </div>
      `;
      dpBox.querySelectorAll('[data-dp]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [i, j] = btn.dataset.dp.split(',').map(Number);
          selI = i; selJ = j;
          renderDP();
        });
      });
    }
    renderDP();
  }

  // =========================================================================
  // 動態題目產生器
  // =========================================================================
  function makeDoublePtrTracePuzzle(useExact) {
    const a0 = useExact ? 10 : randInt(6, 18);
    const b0 = useExact ? 35 : randInt(25, 45);
    const addA = useExact ? 5 : randInt(3, 9);
    const subB = useExact ? 10 : randInt(4, 12);
    const finA = a0 + addA;
    const finB = b0 - subB;
    return {
      type: 'output-input',
      title: '寫出執行結果：雙重指標 int **pp 追蹤（Ch8 講義 p.104）',
      prompt: '追蹤 *pp 改指向與 **pp 改數值的過程，寫出最後 printf 印出的三個整數。',
      mockTitle: '執行結果追蹤：雙重指標 int **pp',
      mockPrompt: '寫出 printf 印出的 a、b、*p 三個整數。',
      code:
`int a = ${a0}, b = ${b0};
int *p = &a;
int **pp = &p;
**pp += ${addA};
*pp = &b;
**pp -= ${subB};
printf("%d %d %d\\n", a, b, *p);`,
      fields: [
        { label: 'a b *p（三個整數以空白隔開）', accept: [`${finA} ${finB} ${finB}`], mode: 'output', placeholder: '例如 15 25 25' }
      ],
      hint: `一開始 *pp 就是 p（指向 a），**pp += ${addA} 把 a 改成 ${finA}；接著 *pp = &b 讓 p 改指 b；最後 **pp -= ${subB} 把 b 改成 ${finB}。`,
      solutionHtml: `a = <code>${finA}</code>, b = <code>${finB}</code>, *p = <code>${finB}</code> → <code>${finA} ${finB} ${finB}</code>`,
      explain: 'pp 指向 p、p 指向目標變數：*pp 代表指標 p 本身（可改指向），**pp 代表最終整數變數（可改值）！'
    };
  }

  function make2DDerefPuzzle() {
    const start = randInt(1, 5);
    const num = [
      [start, start + 2, start + 4, start + 6],
      [start + 10, start + 12, start + 14, start + 16],
      [start + 20, start + 22, start + 24, start + 26]
    ];
    const r = randInt(1, 2);
    const c = randInt(1, 3);
    const base = 1000;
    const addr = base + (r * 4 + c) * 4;
    const val = num[r][c];
    const rowSum = num[r][0] + num[r][c];
    return {
      type: 'output-input',
      title: '寫出執行結果：二維陣列 *(*(num + i) + j) 取值與位址計算',
      prompt: `假設 int num[3][4] 起始位址為 ${base} 且 sizeof(int) = 4，追蹤下方程式寫出兩行結果。`,
      mockTitle: '執行結果追蹤：二維陣列雙重指標取值與位址',
      mockPrompt: `假設 num 起始位址為 ${base}、sizeof(int) = 4，填寫元素值與位址。`,
      code:
`int num[3][4] = {
    {${num[0].join(', ')}},
    {${num[1].join(', ')}},
    {${num[2].join(', ')}}
}; // 設 &num[0][0] = ${base}, sizeof(int) = 4
printf("%d\\n", *(*(num + ${r}) + ${c}));
printf("%d\\n", **(num + ${r}) + *(*(num + ${r}) + ${c}));`,
      fields: [
        { label: `第 1 行輸出：*(*(num + ${r}) + ${c})`, accept: [String(val)], mode: 'num', placeholder: '整數' },
        { label: `第 2 行輸出：**(num + ${r}) + *(*(num + ${r}) + ${c})`, accept: [String(rowSum)], mode: 'num', placeholder: '整數' },
        { label: `請問 *(num + ${r}) + ${c} 所代表的十進位記憶體位址為何？`, accept: [String(addr)], mode: 'num', placeholder: '例如 1024' }
      ],
      hint: `*(num + ${r}) + ${c} = &num[${r}][${c}] = ${base} + (${r}×4 + ${c})×4 = ${addr}；**(num + ${r}) 等價於 num[${r}][0] = ${num[r][0]}！`,
      solutionHtml: `第 1 行：<code>${val}</code>；第 2 行：${num[r][0]} + ${val} = <code>${rowSum}</code>；位址：<code>${addr}</code>。`,
      explain: 'num[3][4] 每列佔 4×4 = 16 bytes；**(num+r) 是第 r 列第 0 格，*(*(num+r)+c) 是第 r 列第 c 格。'
    };
  }

  // =========================================================================
  // 靜態精選關卡（Ch8 下紙筆必考 15 關）
  // =========================================================================
  const STATIC_LEVELS = {
    1: () => ({
      type: 'code-blank',
      title: '程式填空：malloc 動態配置整數陣列、NULL 檢查與 free（Ch8 講義 p.56 & p.60）',
      prompt: '補完向系統動態要求 n 個 int 空間、檢查配置失敗、以及釋放記憶體的四處關鍵寫法。',
      code:
`#include <stdlib.h>
int *piNum = (__BLANK_0__)malloc(__BLANK_1__ * n);
if (piNum == __BLANK_2__) {
    printf("記憶體空間不足\\n");
    return 0;
}
// ... 使用 *(piNum + i) ...
__BLANK_3__(piNum);`,
      tokens: ['int *', 'sizeof(int)', 'NULL', 'free', 'malloc', 'sizeof(int *)'],
      blanks: [
        { accept: ['int*'], width: 10 },
        { accept: ['sizeof(int)', 'sizeof(*piNum)'], width: 14 },
        { accept: ['NULL', '0'], width: 10 },
        { accept: ['free'], width: 10 }
      ],
      hint: 'malloc 定義於 <stdlib.h>，大小應寫 sizeof(int) * n，失敗回傳 NULL，最後用 free(piNum) 歸還。',
      solutionHtml: '(1) <code>int *</code>，(2) <code>sizeof(int)</code>，(3) <code>NULL</code>，(4) <code>free</code>。',
      explain: '動態配置一律「有借有還」，配置後檢查 NULL、用完呼叫 free()。'
    }),

    2: () => ({
      type: 'code-blank',
      title: '程式填空：動態配置字串、清換行與指標加總數字（Ch8 講義 p.63–65 原題）',
      prompt: '補完主程式的動態字元陣列配置（需含 \\0）、吃掉 scanf 殘留換行，以及 digit_sum_3 函式中純指標移動的寫法。',
      mockTitle: '程式填空：動態字串配置與指標走訪加總（Ch8 p.63–65）',
      mockPrompt: '補完動態配置 n 字元字串、清緩衝區換行與純指標累加阿拉伯數字的 5 處空白。',
      code:
`int digit_sum_3(char *a) {
    int sum = 0;
    while (*a != '\\0') {
        if (isdigit(__BLANK_0__))
            sum = sum + (__BLANK_1__);
        __BLANK_2__;
    }
    return sum;
}
int main() {
    int n; char *p;
    scanf("%d", &n);
    p = (char *)malloc(sizeof(char) * (__BLANK_3__));
    __BLANK_4__;
    gets(p);
    printf("%d\\n", digit_sum_3(p));
    free(p);
    return 0;
}`,
      tokens: ['*a', "*a - '0'", 'a++', 'n + 1', 'getchar()', 'n', '*a++'],
      blanks: [
        { accept: ['*a'], width: 8 },
        { accept: ["*a-'0'", '*a-48'], width: 12 },
        { accept: ['a++', '++a', 'a=a+1', 'a+=1'], width: 10 },
        { accept: ['n+1'], width: 9 },
        { accept: ['getchar()', 'getchar();'], width: 13 }
      ],
      hint: '字串須多留 1 byte 給 \\0（故 n + 1）；scanf("%d") 後面接 gets(p) 前一定要 getchar() 吃掉換行符！',
      solutionHtml: '(1) <code>*a</code>，(2) <code>*a - \'0\'</code>，(3) <code>a++</code>，(4) <code>n + 1</code>，(5) <code>getchar()</code>。',
      explain: 'Ch8 p.63–65 講義原題同時也是實習期末考第 2 題核心：動態配置 (n+1) + getchar() + 指標走訪單一數字加總！'
    }),

    3: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: 'malloc、free 與懸置指標（Dangling Pointer）觀念（6 選複選題，Ch8 p.53–76）',
      prompt: '關於動態記憶體存取與函式回傳指標，下列哪些敘述「正確」？（複選）',
      mockTitle: '複選題：動態記憶體配置與懸置指標觀念',
      mockPrompt: '請勾選所有正確的敘述（全對給分）。',
      options: [
        '使用 malloc() 與 free() 時，需引入標準標頭檔 <stdlib.h>',
        '若系統目前沒有足夠記憶體，malloc() 會回傳 NULL',
        '以 int a[10]; 靜態配置的陣列，程式結束前可以使用 free(a); 釋放空間',
        '若函式寫 int* Sum(int n) { int m = 0; ... return &m; }，回傳區域變數 m 的位址是錯誤示範，會成為懸置指標',
        '透過 malloc 配置 n 個 int 後，絕對不可存取超出 p[0] ~ p[n-1] 的範圍',
        '若函式接收外部傳入的字元陣列 char* reverse(char b[])，將其原地反轉後 return b; 是合法的'
      ],
      answers: [0, 1, 3, 4, 5],
      hint: '只有一項錯！Ch8 p.55 紅字提醒：靜態配置的變數與陣列「不能」使用 free() 釋放！',
      solutionHtml: '正確答案：<strong>A、B、D、E、F</strong>（僅 C 錯誤，靜態記憶體不可呼叫 free）。',
      explain: 'Ch8 p.55 與 p.75–76 重點：只有 malloc/calloc/realloc 來的堆積空間才可 free；區域變數在函式結束即銷毀，不可 return &local。'
    }),

    4: () => ({
      type: 'output-input',
      title: '寫出執行結果：指標陣列各自配置動態記憶體（Ch8 講義 p.81 原題）',
      prompt: '追蹤下方指標陣列 int *p[3] 搭配 malloc 的執行過程，寫出 printf 印出的三個整數。',
      code:
`#include <stdio.h>
#include <stdlib.h>
int main() {
    int *p[3], i;
    for (i = 0; i < 3; i++) {
        p[i] = (int *)malloc(sizeof(int));
        *p[i] = (i + 2) * 4;
    }
    for (i = 0; i < 3; i++)
        printf("%d ", *p[i]);
    for (i = 0; i < 3; i++) free(p[i]);
    return 0;
}`,
      fields: [
        { label: '完整輸出結果（3 個整數，以空白隔開）', accept: ['8 12 16'], mode: 'output', placeholder: '例如 8 12 16' }
      ],
      hint: 'i = 0 → (0+2)*4 = 8；i = 1 → (1+2)*4 = 12；i = 2 → (2+2)*4 = 16。',
      solutionHtml: '輸出：<code>8 12 16</code>',
      explain: 'int *p[3] 是「存有 3 個 int* 指標的陣列」，[] 優先權高於 *，故 *p[i] 等價 *(p[i])。'
    }),

    5: () => ({
      type: 'output-input',
      title: '寫出執行結果：二維字元陣列 vs 指標陣列 sizeof 與存取（Ch8 講義 p.86 & p.95 原題）',
      prompt: '假設為 64 位元作業系統（每個指標佔 8 bytes），寫出下方程式輸出的 4 個結果。',
      mockTitle: '執行結果追蹤：char[][6] vs char *ptr[4]（Ch8 p.95）',
      mockPrompt: '假設為 64 位元系統（指標佔 8 bytes），寫出兩行 printf 的四個輸出項目。',
      code:
`// 假設為 64 位元系統（sizeof(char *) == 8）
char name[][6] = {"Peter", "Tom", "John", "David"};
const char *ptr[4] = {"Peter", "Tom", "John", "David"};
printf("%zu %zu\\n", sizeof(name), sizeof(ptr));
printf("%c %s\\n", ptr[0][2], ptr[1]);`,
      fields: [
        { label: 'sizeof(name) 的值（bytes）', accept: ['24'], mode: 'num', placeholder: '整數' },
        { label: 'sizeof(ptr) 的值（64 位元系統，bytes）', accept: ['32'], mode: 'num', placeholder: '整數' },
        { label: 'ptr[0][2] 印出的字元', accept: ['t'], mode: 'output', placeholder: '單一字元' },
        { label: 'ptr[1] 印出的字串', accept: ['Tom'], mode: 'output', placeholder: '字串' }
      ],
      hint: 'name 是 4×6 的 char 陣列 = 24 bytes；ptr 是 4 個指標 = 4×8 = 32 bytes；ptr[0] 是 "Peter"，索引 2 為字元 t。',
      solutionHtml: '<code>sizeof(name)=24</code>、<code>sizeof(ptr)=32</code>、<code>ptr[0][2]=t</code>、<code>ptr[1]=Tom</code>。',
      explain: 'Ch8 p.95 講義習題原題！指標陣列本身的 sizeof 只算指標大小（不含所指字串常數的長度），存取方式與二維陣列相同。'
    }),

    6: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: '指標陣列 const char *b[3] vs 二維字元陣列 char a[3][8]（7 選複選題，Ch8 p.84–93）',
      prompt: '已知 char a[3][8] = {"hello", "welcome", "fine"}; 與 const char *b[3] = {"hello", "welcome", "fine"}; 下列哪些敘述「正確」？（複選）',
      mockTitle: '複選題：指標陣列 vs 二維字元陣列（Ch8 p.87）',
      mockPrompt: '比較 char a[3][8] 與 const char *b[3]，勾選所有正確敘述。',
      options: [
        'b[2][1] = \'x\'; 會造成編譯錯誤（指標陣列指向唯讀字串常數，不可修改內容）',
        'b[0] = "apple"; 是合法的（可更換指標陣列元素所指向的字串）',
        'a[2][1] = \'x\'; 是合法的（二維字元陣列存放在可讀寫的區域記憶體）',
        'a[0] = "apple"; 是合法的',
        '讀取單一字元或整列字串時，a[1][3] 與 b[1][3] 都印出 \'c\'，a[2] 與 b[2] 都印出 "fine"',
        '使用指標陣列存不等長字串較不浪費固定列寬空間，且各字串不須佔用連續記憶體',
        '以指標陣列輔助排序原陣列時，只需交換指標指向（temp = ptr[i]），不須用 strcpy 搬移原陣列資料'
      ],
      answers: [0, 1, 2, 4, 5, 6],
      hint: '只有一項錯！a[0] 是二維陣列第 0 列的陣列名稱（常數指標），不能寫 a[0] = "apple";（必須用 strcpy(a[0], "apple")）！',
      solutionHtml: '正確答案：<strong>A、B、C、E、F、G</strong>（僅 D 錯誤，字元陣列列名稱不可直接 = 指定字串）。',
      explain: 'Ch8 p.87 & p.92–95 完整考點一題涵蓋！牢記：a 可改字元不可改指向；b 可改指向不可改字串常數內容。'
    }),

    7: () => ({
      type: 'code-blank',
      title: '程式填空：指標陣列排序十二生肖（Ch8 講義 p.93 原題）',
      prompt: '讓指標陣列 ptr[0..11] 指向 zodiac 各字串，排序時只交換指標而不更動原陣列 zodiac 的順序。',
      mockTitle: '程式填空：指標陣列索引排序（Ch8 p.93）',
      mockPrompt: '補完指標初始化、字典序比較與交換指標的三處空白。',
      code:
`char zodiac[12][40] = {"rat","ox","tiger","hare","dragon","snake",
                       "horse","sheep","monkey","rooster","dog","pig"};
char *ptr[12], *temp = NULL;
for (int i = 0; i < 12; i++)
    __BLANK_0__;
for (int i = 0; i < 11; i++)
    for (int j = i + 1; j < 12; j++)
        if (__BLANK_1__) {
            temp = ptr[i];
            __BLANK_2__;
            ptr[j] = temp;
        }`,
      tokens: ['ptr[i] = zodiac[i]', 'strcmp(ptr[i], ptr[j]) > 0', 'ptr[i] = ptr[j]', 'strcpy(ptr[i], ptr[j])', 'ptr[i] > ptr[j]'],
      blanks: [
        { accept: ['ptr[i]=zodiac[i]', 'ptr[i]=&zodiac[i][0]'], width: 18 },
        { accept: ['strcmp(ptr[i],ptr[j])>0', 'strcmp(ptr[j],ptr[i])<0'], width: 25 },
        { accept: ['ptr[i]=ptr[j]'], width: 15 }
      ],
      hint: '比較字串內容仍須用 strcmp(ptr[i], ptr[j]) > 0；但交換時只要交換指標變數（千萬別用 strcpy 搬移原字串！）。',
      solutionHtml: '(1) <code>ptr[i] = zodiac[i]</code>，(2) <code>strcmp(ptr[i], ptr[j]) > 0</code>，(3) <code>ptr[i] = ptr[j]</code>。',
      explain: '執行完畢後，依序印出 ptr[0..11] 為排序後順序，而原陣列 zodiac[0..11] 完全維持原本順序！'
    }),

    8: () => makeDoublePtrTracePuzzle(true),

    9: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的等價敘述',
      title: '二維陣列 int num[3][4] 雙重指標等價判斷（7 選複選題，Ch8 p.106–108）',
      prompt: '宣告 int num[3][4]; 關於二維陣列名稱作為雙重指標的表示法，下列哪些敘述「正確」？（複選）',
      mockTitle: '複選題：int num[3][4] 二維指標等價表示法',
      mockPrompt: '宣告 int num[3][4]; 勾選所有正確的指標等價敘述。',
      options: [
        'num + 1 等價於 &num[1]，代表第 1 列（第二列）的起始位址',
        '*(num + 1) 等價於 num[1]，其值同樣是第 1 列起始位址（&num[1][0]）',
        '*(num + 1) + 2 等價於 &num[1][2]，代表第 1 列第 2 行元素的位址',
        '*(*(num + 1) + 2) 等價於 num[1][2]，代表該元素的整數值',
        '*(num + 1) 會直接取出整數元素 num[1][0] 的數值',
        '*(num + 1 + 2) 等價於 num[1][2]',
        'num[1] + 2 等價於 &num[1][2]'
      ],
      answers: [0, 1, 2, 3, 6],
      hint: '二維陣列必須解參考「兩次」才取得到元素值！*(num + 1) 只有一次 *，仍是第 1 列起始位址；*(num + 1 + 2) 則是 *(num + 3)（越界位址）！',
      solutionHtml: '正確答案：<strong>A、B、C、D、G</strong>。<br>E 錯（*(num+1) 仍是位址，要 **(num+1) 才是值）；F 錯（等價 num[3] 而非 num[1][2]）。',
      explain: 'Ch8 p.106 四大黃金公式：num+i=&num[i]、*(num+i)=num[i]、*(num+i)+j=&num[i][j]、*(*(num+i)+j)=num[i][j]。'
    }),

    10: () => make2DDerefPuzzle(),

    11: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '找錯改錯：函式修改外部指標必須傳雙重指標（Ch8 講義 p.111 原題）',
      prompt: '下方程式希望呼叫 change 後讓 main 的指標 p 改指向變數 b (20)，但目前只傳單一指標失敗了！請回答目前輸出並修正成雙重指標版本。',
      mockTitle: '找錯與改錯：change(int *q) 改為雙重指標（Ch8 p.111）',
      mockPrompt: '寫出目前會印出的數值，並修正第 1、3、8 行使 *p 成功印出 20。',
      code:
`void change(int *q) {
    static int b = 20;
    q = &b;
}
int main() {
    int a = 10;
    int *p = &a;
    change(p);
    printf("%d\\n", *p);
    return 0;
}`,
      fields: [
        { label: '(1) 尚未修正前，程式執行會印出什麼數值？', accept: ['10'], mode: 'num', placeholder: '整數' },
        { label: '(2) 將第 1 行參數改為雙重指標（如 void change(...)）', accept: ['void change(int **q) {', 'void change(int **q)'], mode: 'code', placeholder: 'void change(...)' },
        { label: '(3) 將第 3 行改為透過雙重指標修改外部指標 p 的指向', accept: ['*q = &b;', '*q = &b'], mode: 'code', placeholder: '例如 *q = ...;' },
        { label: '(4) 將第 8 行呼叫端改為傳入指標 p 本身的位址', accept: ['change(&p);', 'change(&p)'], mode: 'code', placeholder: 'change(...);' }
      ],
      hint: '單一指標傳入時 q 只是 p 的複本，改 q = &b 不會動到外面的 p！必須傳入 &p，參數接 int **q，內部寫 *q = &b！',
      solutionHtml: '(1) <code>10</code>；(2) <code>void change(int **q)</code>；(3) <code>*q = &b;</code>；(4) <code>change(&p);</code>。',
      explain: 'Ch8 p.111 壓軸範例：想改動呼叫端的「一般變數」要傳指標 (*p)；想改動呼叫端的「指標本身」就要傳雙重指標 (**q)！'
    }),

    12: () => ({
      type: 'code-blank',
      title: '程式填空：以雙重指標動態配置 3×4 二維陣列（Ch8 講義 p.112 原題）',
      prompt: '先動態配置 3 個 int* 列指標，再為每一列配置 4 個 int 空間，最後由內而外釋放記憶體。',
      mockTitle: '程式填空：雙重指標動態配置 3×4 二維陣列',
      mockPrompt: '補完二維動態陣列的配置與釋放的四處空白。',
      code:
`int **a = (__BLANK_0__)malloc(__BLANK_1__ * 3);
for (int i = 0; i < 3; i++) {
    a[i] = (int *)malloc(sizeof(int) * 4);
}
// ... 使用 a[i][j] ...
for (int i = 0; i < 3; i++) {
    __BLANK_2__;
}
__BLANK_3__;`,
      tokens: ['int **', 'sizeof(int *)', 'free(a[i])', 'free(a)', 'int *', 'sizeof(int)'],
      blanks: [
        { accept: ['int**'], width: 10 },
        { accept: ['sizeof(int*)'], width: 15 },
        { accept: ['free(a[i])'], width: 13 },
        { accept: ['free(a)'], width: 10 }
      ],
      hint: '外層配置 3 個「指標」大小為 sizeof(int *) * 3（回傳轉型 int **）；釋放時必須先 free(a[i]) 再 free(a)！',
      solutionHtml: '(1) <code>int **</code>，(2) <code>sizeof(int *)</code>，(3) <code>free(a[i])</code>，(4) <code>free(a)</code>。',
      explain: '最容易寫錯的是把第一行的 sizeof(int *) 誤寫成 sizeof(int)（在 64 位元下指標 8 bytes ≠ int 4 bytes）！'
    }),

    13: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '找錯改錯：動態二維陣列釋放順序顛倒（Use-After-Free）',
      prompt: '下方程式在釋放動態二維陣列時寫反順序導致存取已釋放記憶體！請指出錯誤並說明正確順序。',
      mockTitle: '找錯與改錯：二維動態陣列釋放順序錯誤',
      mockPrompt: '找出過早釋放的行號，並寫出正確釋放時迴圈內與迴圈外應呼叫的敘述。',
      code:
`int **a = (int **)malloc(sizeof(int *) * 3);
for (int i = 0; i < 3; i++)
    a[i] = (int *)malloc(sizeof(int) * 4);
free(a);
for (int i = 0; i < 3; i++)
    free(a[i]);`,
      fields: [
        { label: '(1) 過早釋放外層指標陣列導致後續 a[i] 失效的行號', accept: ['4'], mode: 'num', placeholder: '行號' },
        { label: '(2) 正確釋放時，for 迴圈內應先執行的釋放敘述為何？', accept: ['free(a[i]);', 'free(a[i])'], mode: 'code', placeholder: '例如 free(...);' },
        { label: '(3) 待所有列釋放完畢後，最後才執行的敘述為何？', accept: ['free(a);', 'free(a)'], mode: 'code', placeholder: '例如 free(...);' }
      ],
      hint: '先 free(a) 就把存著各列位址的指標陣列拆掉了，接著第 6 行再去讀 a[i] 會存取到已釋放記憶體（Use-After-Free）！',
      solutionHtml: '(1) 第 <code>4</code> 行；(2) 先在迴圈內執行 <code>free(a[i]);</code>；(3) 最後才執行 <code>free(a);</code>。',
      explain: '動態配置二維陣列的釋放口訣：「由內而外、跟 malloc 順序完全相反」。'
    }),

    14: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '找錯改錯：字串指標陣列唯讀區與非法 free（Ch8 p.55 & p.87）',
      prompt: '檢查下方程式第 5～7 行，揪出「修改唯讀字串常數」與「對靜態陣列呼叫 free」兩處錯誤。',
      code:
`#include <stdio.h>
#include <stdlib.h>
int main() {
    const char *b[3] = {"hello", "welcome", "fine"};
    b[0] = "apple";
    b[2][1] = 'x';
    free(b);
    return 0;
}`,
      fields: [
        { label: '(1) 試圖修改唯讀字串常數導致編譯錯誤的行號', accept: ['6'], mode: 'num', placeholder: '行號' },
        { label: '(2) 對靜態配置的指標陣列非法呼叫 free 的行號', accept: ['7'], mode: 'num', placeholder: '行號' },
        { label: '(3) 第 5 行 b[0] = "apple"; 是否合法？（填 合法 或 錯誤）', accept: ['合法', '對', '是', 'ok'], mode: 'output', placeholder: '合法 / 錯誤' }
      ],
      hint: 'b[0] = "apple" 只是更換指標指向（合法）；b[2][1] = \'x\' 試圖改寫唯讀常數區（錯誤）；b 本身非 malloc 配置不可 free(b)！',
      solutionHtml: '(1) 第 <code>6</code> 行；(2) 第 <code>7</code> 行；(3) <code>合法</code>。',
      explain: '同時檢驗 Ch8 兩大易錯點：字串常數不可改字元、非 malloc 空間不可 free。'
    }),

    15: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: 'Ch8（下）動態記憶體與雙重指標綜合大總檢（7 選複選題）',
      prompt: '綜合檢驗動態配置、指標陣列與雙重指標觀念，下列哪些敘述「正確」？（複選）',
      options: [
        '動態配置能存放 n 個字元的 C 字串時，應寫 malloc(sizeof(char) * (n + 1)) 以預留 \\0 空間',
        '用 int **a 動態配置二維陣列時，外層必須配置 sizeof(int *) * rows 而非 sizeof(int) * rows',
        '釋放動態二維陣列 int **a 時，只需呼叫一次 free(a) 系統就會自動釋放所有 a[i]',
        '欲在副函式內改變呼叫端指標 p 所指向的位址，參數必須宣告為雙重指標 int **q 並傳入 &p',
        '在 int num[3][4] 中，num + 2 與 *(num + 2) 的數值（位址）相同，皆為第 2 列起始位址',
        'char *name[4] 在排序字串時，只需交換指標即可完成，原本存放字串的資料不須搬動',
        '在函式內宣告區域陣列 int buf[10]; 並直接 return buf; 給呼叫端使用是安全且推薦的做法'
      ],
      answers: [0, 1, 3, 4, 5],
      hint: '檢查兩項錯誤：(C) 只 free(a) 會讓所有 a[i] 成為 Memory Leak；(G) buf 是區域變數，函式返回即銷毀，回傳其位址會變成懸置指標！',
      solutionHtml: '正確答案：<strong>A、B、D、E、F</strong>。<br>C 錯（須先逐列 free(a[i])）；G 錯（不可回傳區域陣列位址）。',
      explain: '完整複習 Ch8 下半所有紙筆高頻陷阱！'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pick = lv % 5;
    if (pick === 0) return makeDoublePtrTracePuzzle(false);
    if (pick === 1) return make2DDerefPuzzle();
    if (pick === 2) return STATIC_LEVELS[11]();
    if (pick === 3) return STATIC_LEVELS[9]();
    return STATIC_LEVELS[12]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'dyn_str') return STATIC_LEVELS[2]();
    if (id === 'dyn_concepts_multi') return STATIC_LEVELS[3]();
    if (id === 'ptrarr_sizeof') return STATIC_LEVELS[5]();
    if (id === 'ptrarr_multi') return STATIC_LEVELS[6]();
    if (id === 'ptr_sort') return STATIC_LEVELS[7]();
    if (id === 'pp_trace') return makeDoublePtrTracePuzzle(false);
    if (id === '2d_multi') return STATIC_LEVELS[9]();
    if (id === '2d_deref') return make2DDerefPuzzle();
    if (id === 'change_pp') return STATIC_LEVELS[11]();
    if (id === 'dyn_2d_alloc') return STATIC_LEVELS[12]();
    if (id === 'dyn_2d_free') return STATIC_LEVELS[13]();
    return make2DDerefPuzzle();
  }

  function levelTag(lv) {
    const tags = {
      1: 'malloc填', 2: '動態字串', 3: '6選複選', 4: '輸出追蹤', 5: 'sizeof',
      6: '7選複選', 7: '指標排序', 8: '雙重指標', 9: '7選複選', 10: '二維取值',
      11: 'change錯', 12: '二維配置', 13: 'free改錯', 14: '常數改錯', 15: '7選複選'
    };
    return tags[lv] || '紙筆綜合';
  }

  const mod = E.createModule({
    id: 'dyn',
    containerId: 'subject-dyn',
    title: 'Ch8（下）動態記憶體、指標陣列與雙重指標（正課純紙筆）',
    subtitle: 'malloc/free、懸置指標與釋放改錯、char *b[] vs char[][]、二維指標與 int **q 複選及輸出追蹤',
    storageKey: 'cpp_prog_dyn_v1',
    worldNames: [
      '世界 1：Ch8（下）動態配置與雙重指標紙筆精選（15 關）',
      '世界 2：Ch8（下）無限變體實戰演練'
    ],
    levelTag,
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });

  window.DynMemModule = mod;
})();
